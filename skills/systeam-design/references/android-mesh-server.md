# Designing the modules of an Android mesh server

[Criteria C1–C4](../../define-business-requirements/references/android-mesh-server.md) trace a single client request across three phones. All three run the same app and offer the same set of handlers. Each node has its own database. In the “+” form, the user configures an instance of a built-in service.

## How the phones handle a request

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

A handles the incoming HTTP request and asks B for the book details over Nearby. B makes a separate call to C for the shelf number and correlates the reply with the original request. The A ↔ B and B ↔ C connections are sufficient. Testing whether nodes can forward arbitrary packets would require a separate transport scenario.

## Module dependencies within one APK

Each arrow points from the module that imports a type to the module that defines it. The nested groups represent the rings of Clean Architecture. This is one possible way to divide the app into modules.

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

The entity module defines node IDs, roles, and the structure of a service definition. The next ring contains the application use cases and their input and output contracts. The network screen, the service editor, and the repositories depend on those contracts. Platform drivers connect the app to Nearby, Room, and HTTP. The Ktor controller maps an HTTP request to a command for the public facade and converts the result back into an HTTP response.

## Composition and object lifetimes

In `:app`, open a session with `MeshRuntime.open` and wire up two navigation destinations. Pass `runtime.networkEntry` to the network screen and `runtime.editorEntry` to the service editor. Each feature defines its own public entry point type. A change to the start destination affects the app shell. A change to an index on the peers table stays within the Room module.

The session owner in `:mesh:runtime` creates the store and the communication channel for this device. It constructs the repositories and use cases and passes them to the factories for the two feature entry points. Each ViewModel lives until its screen closes. The session keeps receiving events even when the editor is closed. When the device becomes the gateway, the session owner starts `RestGateway` with an instance of `PublicApi`.

| Consumer | Entry point and expected result |
| --- | --- |
| Network screen | Observes the current session’s peers and their roles via `ObserveNetwork`. Calls `SelectGateway` to designate a gateway |
| Service editor | Calls `ReadDefinition` with the service key. Once the user confirms the changes, the editor passes the new settings to `PublishService` |
| HTTP client | Calls a route on the gateway. `PublicApi` checks whether the operation is public before contacting the node that handles it |

## Port owners and implementations

| Module that defines the port | Contract and implementation | How the session uses the binding |
| --- | --- | --- |
| `:application:network` | `MeshNetworkRepository` implements `NetworkRepository` | Observing the network and selecting a gateway use the same view of connection state |
| `:application:services` | `MeshServiceRepository` implements `ServiceRepository`. `MeshPeerCalls` implements `PeerCalls` | The editor, local service, and REST API share one catalog per node and apply the same visibility rules |
| `:data:mesh` | `NearbyLink` implements `MeshLink` and `RoomMeshStore` implements `MeshStore` | Both repositories share the transport and database. The transport adapter encapsulates the SDK types and the store hides the DAO |

At session startup, a handler subscribes to connection events. It distinguishes peer status changes, operation announcements, and calls to published services. Replies to incoming calls travel over the same transport and carry the request ID. The peer ID alone cannot distinguish concurrent requests from the same node.

## Reads and writes by key

### C1. Discover peers and select a gateway

- **Write.** The Nearby adapter converts a callback into an event on `MeshLink.events`. The network repository calls `MeshStore.upsertPeer` with the key `(sessionId, nodeId)`. The DAO writes the new status. Discovery and connection confirmation arrive as separate events.
- **Read.** Through `ObserveNetwork` and `NetworkRepository.observePeers`, the screen subscribes to `MeshStore.observePeers(sessionId)`. Room emits an initial snapshot and subsequent updates. A peer listed in a previous session may no longer be connected.
- **Gateway selection.** `SelectGateway` calls `NetworkRepository.selectGateway`. The repository persists the selection via `MeshStore.setGateway` and broadcasts it to the other peers. Each recipient updates its local view. Once all three phones have received the update, they should identify the same gateway and A should be serving REST requests.

### C2. The “+” form and route registration

1. On B, the editor passes the service definition to `PublishService`. The call goes through `ServiceRepository.saveDefinition` and `MeshStore.saveDefinition`, which stores the definition in a local table keyed by `serviceId`.
2. When the form reopens, `ReadDefinition` reads the same row through `ServiceRepository.readDefinition` and `MeshStore.readDefinition`. Verify that the form shows the updated access mode.
3. The repository sends an announcement. On A, the registration use case calls `ServiceRepository.registerRoute`. Its implementation then updates the catalog through `MeshStore.upsertRoute`. The route belongs to the active session. The local definition survives a restart.
4. Test what happens between steps 1 and 3. The form may already show the saved settings while the route is still unavailable on the gateway.

### C3 and C4. Reads and access restrictions

The Ktor controller passes a command to `PublicApi`. The facade looks up the operation in the catalog and checks that it is public before `PeerCalls` sends the request to B. The book details handler reads the title from its own repository and asks C for the shelf number. On C, the read goes through `ServiceRepository.readRecord`, `MeshServiceRepository`, `MeshStore.readRecord`, and the local DAO.

To check C3, have the record owner on C change the shelf number from 3 to 5. The handler checks permissions, computes the update, and calls `ServiceRepository.updateRecord`, which delegates to `MeshStore.updateRecord`. In this design, the DAO updates the record and invalidates the cache in a single transaction. The repository repopulates the cache on the next read. Once the transaction commits, a direct read must return 5 even if B still has an older copy.

To check C4, request a shelf number from outside the network. The gateway must reject the request before calling C. The public book details route still works for the same key. Keeping the record fixed and changing only the entry point isolates the visibility check from the question of whether the record exists.

## Verify dependencies that form a diamond

| Two paths from the same module | Shared dependency | What to check |
| --- | --- | --- |
| Runtime → network screen and runtime → data | `:application:network` | Both paths use the same observation port and the same store for peer status within the session |
| Runtime → REST and runtime → data | `:application:services` | The facade applies the same access rules as the service handlers |
| Runtime → Nearby and runtime → Room | `:data:mesh` | Both drivers implement ports defined in this module. The code that writes peer status and the code that observes it use the same database |
| Data → network use cases and data → service use cases | `:entity:mesh` | Both paths use the same `NodeId` type |

At build time, compare direct imports with the module graph. At runtime, inspect the instances the factory actually creates. The storage and transport modules ship in the same APK. B and C are separate devices in the sequence diagram.
