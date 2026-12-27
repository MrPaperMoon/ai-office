# Android mesh server modules

[Acceptance criteria C1–C4](../../define-business-requirements/references/android-mesh-server.md) trace one external request across services running on three phones. Each node has its own local database. All three run the same app and support the same set of handlers. The “+” form lets the user configure an instance of a built-in service.

## What happens between the phones?

```mermaid
sequenceDiagram
    participant C as External client
    participant A as A · gateway
    participant B as B · catalog
    participant S as C · shelves
    S->>B: Announce the internal shelf lookup
    B->>A: Register the public book details route
    C->>A: GET /books/B12
    A->>B: Get details for B12
    B->>B: Look up the title in the local catalog
    B->>S: Find the shelf for B12
    S->>S: Read the location from the local database
    S-->>B: Shelf 3
    B-->>A: Atlas, shelf 3
    A-->>C: 200 OK, book details
```

The HTTP request `GET /books/B12` terminates at the gateway on `A`. Over Nearby, `A` asks `B` for the book details. The handler on `B` initiates a separate shelf lookup on `C` and correlates the result with the original request. This flow requires only the `A ↔ B` and `B ↔ C` links. Verifying that nodes can forward arbitrary packets across the mesh would require a separate transport scenario.

## How a single APK is built

Each arrow points from the consuming module to the module that declares the imported type. The nested groups represent the rings of Clean Architecture. The graph shows one possible decomposition of the app into modules.

```mermaid
flowchart TB
  subgraph outer["4 · Platform and composition"]
    app[":app · startup and navigation"]
    session[":mesh:runtime · session composition"]
    nearby[":transport:nearby · Nearby SDK"]
    room[":data:room · SQLite and DAO"]
    gateway[":gateway:rest · Ktor and REST controller"]
    subgraph adapters["3 · Presentation and data"]
      net[":feature:network · peers and roles"]
      edit[":feature:service-editor · operation settings"]
      data[":data:mesh · repositories and data source ports"]
      subgraph application["2 · Application use cases and repository ports"]
        network[":application:network"]
        services[":application:services"]
        subgraph entities["1 · Entities and invariants"]
          model[":entity:mesh"]
        end
      end
    end
  end
  app -->|MeshRuntime.open| session
  app -->|networkDestination| net
  app -->|serviceEditorDestination| edit
  session -->|NetworkEntry factory| net
  session -->|EditorEntry factory| edit
  session -->|RestGateway| gateway
  session -->|NearbyLink| nearby
  session -->|RoomMeshStore| room
  session -->|MeshNetworkRepository, MeshServiceRepository, and MeshPeerCalls| data
  session -->|ObserveNetwork and SelectGateway| network
  session -->|ReadDefinition, PublishService, and PublicApi| services
  net -->|ObserveNetwork and SelectGateway| network
  edit -->|ReadDefinition and PublishService| services
  gateway -->|PublicApi| services
  data -->|NetworkRepository| network
  data -->|ServiceRepository and PeerCalls| services
  nearby -->|MeshLink| data
  room -->|MeshStore| data
  network -->|NodeId and NodeRole| model
  services -->|NodeId and ServiceDefinition| model
```

The `:entity:mesh` module defines `NodeId`, `NodeRole`, and `ServiceDefinition`. The next ring contains the application use cases and their input and output contracts. The network screen, service editor, and repositories depend on those contracts. Platform drivers integrate the app with Nearby, Room, and HTTP. The Ktor controller maps an HTTP request to a command for the `PublicApi` facade and maps the result to an HTTP response.

## Composition and object lifetimes

The app shell in `:app` opens a session with `MeshRuntime.open` and registers two navigation destinations. The network screen receives `runtime.networkEntry`, and the service editor receives `runtime.editorEntry`. Each feature declares its own public entry point type. A change to the start destination affects `:app`. A change to an index on the peers table affects only `:data:room`.

For the current device, the session owner in `:mesh:runtime` creates the store and the communication channel. It constructs the repositories and use cases and passes them to the `NetworkEntry` and `EditorEntry` factories. Each ViewModel is scoped to its screen. The session continues to receive events after the editor closes. When the device becomes the gateway, the session owner starts `RestGateway` with an instance of `PublicApi`.

| Consumer | Input and expected result |
| --- | --- |
| Network screen | Observes the current session’s peers and their roles through `ObserveNetwork`. Calls `SelectGateway` to designate a gateway |
| Service editor | Calls `ReadDefinition` with the service key. When the user confirms the changes, the editor passes the updated settings to `PublishService` |
| HTTP client | Sends a request to a gateway route. `PublicApi` checks whether the operation is public before calling the node that handles it |

## Who defines the ports and who implements them?

| Module that declares the port | Contract and implementation | Binding at session creation |
| --- | --- | --- |
| `:application:network` | `MeshNetworkRepository` implements `NetworkRepository` | `ObserveNetwork` and `SelectGateway` use the same local projection of connection state |
| `:application:services` | `MeshServiceRepository` implements `ServiceRepository`. `MeshPeerCalls` implements `PeerCalls` | The editor, local service, and REST entry points share one catalog per node and apply the same visibility rules |
| `:data:mesh` | The session binds `MeshLink` to `NearbyLink` and `MeshStore` to `RoomMeshStore` | Both repositories share the same transport and database. The transport adapter encapsulates the SDK types, and the store hides the DAO |

At session startup, a handler subscribes to transport events. It distinguishes peer status changes, operation announcements, and calls to published services. The handler sends each reply over the same transport with the original request ID. The peer ID alone cannot distinguish concurrent calls from the same node.

## Writes and reads by key

### C1. Peer discovery and gateway selection

- **Write.** The Nearby adapter maps an SDK callback to an event on `MeshLink.events`. The network repository calls `MeshStore.upsertPeer` with the key `(sessionId, nodeId)`. The DAO writes the new peer status. Discovery and connection confirmation are separate events.
- **Read.** The network screen subscribes to `MeshStore.observePeers(sessionId)` through `ObserveNetwork` and `NetworkRepository.observePeers`. Room emits an initial snapshot and subsequent updates after writes. A peer listed in a previous session may no longer be connected.
- **Role assignment.** `SelectGateway` calls `NetworkRepository.selectGateway`. The repository persists the selection through `MeshStore.setGateway` and broadcasts it to peers. Each recipient updates its local projection. After delivery, all three phones must show the same gateway, and `A` must accept REST requests.

### C2. The “+” form and route registration

1. On `B`, the editor passes the service definition to `PublishService`. The write goes through `ServiceRepository.saveDefinition` to `MeshStore.saveDefinition`, which saves the definition in a local table keyed by `serviceId`.
2. When the user reopens the form, `ReadDefinition` retrieves the same row through `ServiceRepository.readDefinition` and `MeshStore.readDefinition`. Verify that the form shows the updated access mode.
3. The repository on `B` announces the operation. On `A`, the registration use case calls `ServiceRepository.registerRoute`. The repository implementation updates the route catalog through `MeshStore.upsertRoute`. The route on `A` is scoped to the active session. The local service definition on `B` survives a restart.
4. Check the interval between steps 1 and 3. The editor on `B` may already show the saved settings while the gateway on `A` still has no route for the operation.

### C3 and C4. Reads and access restrictions

The Ktor controller passes a command to `PublicApi`. The facade looks up the operation in the catalog and verifies that it is public. Only then does `PeerCalls` send the request to `B`. The book details handler on `B` reads the title from its own repository and queries `C` for the shelf number. On `C`, `MeshServiceRepository` implements `ServiceRepository.readRecord` and delegates the read to `MeshStore.readRecord`, which calls the local DAO.

To verify C3, have the record owner on `C` change the shelf number for `B12` from `3` to `5`. The handler checks permissions, computes the change, and submits the write through `ServiceRepository.updateRecord` to `MeshStore.updateRecord`. In this design, the DAO updates the record and invalidates the cache in a single transaction. The repository repopulates the cache on the next read. Once the transaction commits, a direct read must return `5` even if `B` still has the old value cached.

To verify C4, request the shelf number from outside the mesh. The gateway must reject the request before calling `C`. The public book details route must still accept a request for the same key. Keeping the record fixed and varying only the entry point lets you check operation visibility independently of whether the record exists.

## Checking for diamond dependencies

| Two dependency paths from a common module | Shared dependency | What to verify |
| --- | --- | --- |
| `:mesh:runtime → :feature:network` and `:mesh:runtime → :data:mesh` | `:application:network` | Both paths use the same `NetworkRepository` port and the same session-scoped store for peer status |
| `:mesh:runtime → :gateway:rest` and `:mesh:runtime → :data:mesh` | `:application:services` | The `PublicApi` facade applies the same access rules as the service handlers |
| `:mesh:runtime → :transport:nearby` and `:mesh:runtime → :data:room` | `:data:mesh` | Both drivers implement ports declared in this module. Writes and subscriptions for peer status use the same database |
| `:data:mesh → :application:network` and `:data:mesh → :application:services` | `:entity:mesh` | Both paths use the same `NodeId` type |

To check the build dependencies, compare direct imports with the module graph. To check runtime behavior, inspect the instances the session factory creates. The storage and transport modules ship in one APK. Phones `B` and `C` appear as separate participants in the sequence diagram.
