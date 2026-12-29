# Android mesh server modules

[Acceptance criteria C1–C4](../../define-business-requirements/references/android-mesh-server.md) trace one external request across services running on three phones. Each node has its own local database. All three run the same app and support the same set of handlers. The “+” form lets the user configure an instance of a built-in service.

## What happens between the phones?

```mermaid
---
config:
  sequence:
    messageAlign: left
---
sequenceDiagram
    participant Client as External client
    participant A as A · gateway
    participant B as B · catalog
    participant C as C · shelves
    C->>B: Announce the internal<br/>shelf lookup
    B->>A: Register the public<br/>book details route
    Client->>A: GET /books/B12
    A->>B: Get details for B12
    B->>B: Look up the title<br/>in the local catalog
    B->>C: Find the shelf for B12
    C->>C: Read the location<br/>from the local database
    C-->>B: Shelf 3
    B-->>A: Atlas, shelf 3
    A-->>Client: 200 OK, book details
```

The HTTP request terminates at `A`. Node `B` receives the request for book details over Nearby and initiates a second operation on `C`. Node `B` correlates the result with the original request. This flow requires only the `A ↔ B` and `B ↔ C` links. Verifying that nodes can forward arbitrary packets across the mesh would require a separate transport scenario.

## How a single APK is built

Each arrow points from a consumer to the module that declares the type or function it imports. The numbers identify the rings of Clean Architecture in this example. The arrows from `:mesh:runtime` show the modules it wires together when it opens a session.

```mermaid
flowchart TB
  app["4 · Startup<br/>:app"]
  session["4 · Session<br/>:mesh:runtime"]
  nearby["4 · Nearby SDK<br/>:transport:nearby"]
  room["4 · Room<br/>:data:room"]
  gateway["4 · REST controller<br/>:gateway:rest"]
  net["3 · Peers and roles<br/>:feature:network"]
  edit["3 · Service settings<br/>:feature:service-editor"]
  data["3 · Repositories<br/>:data:mesh"]
  network["2 · Network<br/>:application:network"]
  services["2 · Services<br/>:application:services"]
  model["1 · Entities<br/>:entity:mesh"]
  app -->|MeshRuntime.open| session
  app -->|networkDestination| net
  app -->|serviceEditorDestination| edit
  session --> net
  session --> edit
  session --> gateway
  session --> nearby
  session --> room
  session --> data
  session --> network
  session --> services
  net -->|ObserveNetwork<br/>SelectGateway| network
  edit -->|ReadDefinition<br/>PublishService| services
  gateway -->|PublicApi| services
  data -->|NetworkRepository| network
  data -->|ServiceRepository<br/>PeerCalls| services
  nearby -->|MeshLink| data
  room -->|MeshStore| data
  network -->|NodeId<br/>NodeRole| model
  services -->|NodeId<br/>ServiceDefinition| model
```

Ring 1 defines node identifiers, roles, service definitions, and their invariants. Ring 2 contains the application use cases and their ports. The network screen, service editor, and repositories in ring 3 depend on those contracts. Ring 4 handles composition and integrates Nearby, Room, and HTTP. Room DAOs access the SQLite database. The Ktor controller maps an HTTP request to a command for the `PublicApi` facade and maps the result to an HTTP response.

## Composition and object lifetimes

In `:app`, opening a session with `MeshRuntime.open` and connecting two routes is sufficient. The network screen receives `runtime.networkEntry`, and the service editor receives `runtime.editorEntry`. Each feature declares its own public entry point type. A change to the start destination affects `:app`. A change to an index on the peers table affects only `:data:room`.

On each device, `:mesh:runtime` creates a `RoomMeshStore` and a `NearbyLink` for the session. It uses them to construct `MeshNetworkRepository`, `MeshServiceRepository`, and `MeshPeerCalls`. The session owner passes `ObserveNetwork` and `SelectGateway` to the `NetworkEntry` factory and `ReadDefinition` and `PublishService` to the `EditorEntry` factory. When the device becomes the gateway, it starts `RestGateway` with an instance of `PublicApi`.

Each `ViewModel` lives until its screen closes. The session continues to receive events even when the form is closed.

| Consumer | Input and expected result |
| --- | --- |
| Network screen | Observes the current session’s peers and their roles through `ObserveNetwork`. Calls `SelectGateway` to designate a gateway |
| Service editor | Calls `ReadDefinition` with the service key. When the user confirms the changes, the editor passes the updated settings to `PublishService` |
| HTTP client | Sends a request to a gateway route. `PublicApi` checks whether the operation is public before calling the node that handles it |

## Who defines the ports and who implements them?

| Owner | Contract and implementation | Binding at session creation |
| --- | --- | --- |
| `:application:network` | `MeshNetworkRepository` implements `NetworkRepository` | `ObserveNetwork` and `SelectGateway` use the same local projection of connection state |
| `:application:services` | `MeshServiceRepository` implements `ServiceRepository`. `MeshPeerCalls` implements `PeerCalls` | The editor, local service, and REST entry points share one catalog per node and apply the same visibility rules |
| `:data:mesh` | The session binds `MeshLink` to `NearbyLink` and `MeshStore` to `RoomMeshStore` | Both repositories share the same transport and database. The transport adapter encapsulates the SDK types, and the store hides the DAO |

At session startup, a handler subscribes to transport events. It distinguishes peer status changes, operation announcements, and calls to published services. The handler sends each reply over the same transport with the original request ID. The peer ID alone cannot distinguish concurrent calls from the same node.

## Writes and reads by key

### C1. Peer discovery and gateway selection

- **Write.** The Nearby adapter maps an SDK callback to an event on `MeshLink.events`. The network repository calls `MeshStore.upsertPeer` with the key `(sessionId, nodeId)`. The DAO writes the new peer status. Discovery and connection confirmation are separate events.
- **Read.** The network screen subscribes to `MeshStore.observePeers(sessionId)` through `ObserveNetwork` and `NetworkRepository.observePeers`. Room emits an initial snapshot and subsequent updates after writes. A list from a previous session does not confirm that a connection exists now.
- **Role assignment.** The `SelectGateway` command reaches `NetworkRepository.selectGateway`. The repository persists the selection through `MeshStore.setGateway` and sends it to peers. Each recipient updates its local projection. After delivery, all three phones must show the same gateway, and `A` must accept REST requests.

### C2. The “+” form and route registration

1. On `B`, the editor passes the service definition to `PublishService`. The write goes through `ServiceRepository.saveDefinition` to `MeshStore.saveDefinition`, which saves the definition in a local table keyed by `serviceId`.
2. When the user reopens the form, `ReadDefinition` retrieves the same row through `ServiceRepository.readDefinition` and `MeshStore.readDefinition`. Verify that the form shows the updated access mode.
3. The repository on `B` announces the operation. On `A`, the registration use case calls `ServiceRepository.registerRoute`. The repository implementation updates the route catalog through `MeshStore.upsertRoute`. The route on `A` is scoped to the active session. The local service definition on `B` survives a restart.
4. Check the interval between steps 1 and 3. Saving the form does not guarantee that the gateway already knows the route.

### C3 and C4. Reads and access restrictions

The Ktor controller passes a command to `PublicApi`. The facade looks up the operation in the catalog and verifies that it is public. Only then does `PeerCalls` send the request to `B`. The book details handler on `B` reads the title from its own repository and queries `C` for the shelf number. On `C`, the read path goes through `ServiceRepository.readRecord`, `MeshServiceRepository`, `MeshStore.readRecord`, and the local DAO.

To verify C3, have the record owner on `C` change the shelf number for `B12` from `3` to `5`. The handler checks permissions, computes the change, and submits the write through `ServiceRepository.updateRecord` to `MeshStore.updateRecord`. In this design, the DAO updates the record and invalidates the cache in a single transaction. The repository repopulates the cache on the next read. Once the transaction commits, a direct read must return `5` even if `B` still has the old value cached.

To verify C4, request the shelf number from outside the mesh. The gateway must reject the request before calling `C`. The public book details route must still accept a request for the same key. Varying only the entry point lets you check operation visibility independently of whether the record exists.

## Checking for diamond dependencies

| Two dependency paths from a common module | Shared dependency | What to verify |
| --- | --- | --- |
| `:mesh:runtime → :feature:network` and `:mesh:runtime → :data:mesh` | `:application:network` | Verify that the screen reaches `NetworkRepository` through `ObserveNetwork` and that both paths share the same session-scoped store for peer status |
| `:mesh:runtime → :gateway:rest` and `:mesh:runtime → :data:mesh` | `:application:services` | The `PublicApi` facade applies the same access rules as the service handlers |
| `:mesh:runtime → :transport:nearby` and `:mesh:runtime → :data:room` | `:data:mesh` | Both drivers implement ports declared in this module. Writes and subscriptions for peer status use the same database |
| `:data:mesh → :application:network` and `:data:mesh → :application:services` | `:entity:mesh` | Both paths use the same `NodeId` type |

To check the build dependencies, compare direct imports with the module graph. To check runtime behavior, inspect the instances the session factory creates. The storage and transport modules ship in one APK. Phones `B` and `C` appear as separate participants in the sequence diagram.
