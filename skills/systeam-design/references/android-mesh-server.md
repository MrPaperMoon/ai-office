# Modules of an Android mesh server

[Criteria C1–C4](../../define-business-requirements/references/android-mesh-server.md) describe a single external request to services running on three phones. Each node has its own local database, though all three run the same app with the same set of available handlers. The “+” form lets the user configure an instance of a predefined service.

## What happens between phones

```mermaid
sequenceDiagram
    participant C as External client
    participant A as A · gateway
    participant B as B · catalog
    participant S as C · shelves
    S->>B: Announce the internal shelf lookup operation
    B->>A: Register the public book details operation
    C->>A: GET /books/B12
    A->>B: Read the details of B12
    B->>B: Look up the title in the local catalog
    B->>S: Find the shelf for B12
    S->>S: Read the location from the local database
    S-->>B: Shelf 3
    B-->>A: Atlas, shelf 3
    A-->>C: 200 OK, book details
```

The HTTP request terminates at A. Node B receives the request for book details over Nearby and initiates a second operation on C. B associates the result with the original request. The A ↔ B and B ↔ C connections are sufficient here. Testing arbitrary packet forwarding between nodes would require a separate transport scenario.

## How a single APK is built

Arrows point from the consumer to the owner of the imported type. The groups represent the rings of Clean Architecture. The modules illustrate one possible implementation.

```mermaid
flowchart TB
  subgraph outer["4 · Platform and composition"]
    app[":app · startup and navigation"]
    session[":mesh:runtime · session composition"]
    nearby[":transport:nearby · Nearby SDK"]
    room[":data:room · SQLite and DAO"]
    gateway[":gateway:rest · Ktor and REST controller"]
    subgraph adapters["3 · Presentation and data"]
      net[":feature:network · neighbors and roles"]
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

The entity module defines node identifiers, roles, and the service definition. The next ring contains operations and their input and output contracts. The network screen, editor, and repositories depend on those contracts. Platform drivers connect the app to Nearby, Room, and HTTP. The Ktor controller converts the request into a command for the public facade and translates the result into an HTTP response.

## Composition and object lifetimes

All `:app` needs to do is open a session via `MeshRuntime.open` and connect two routes. The network screen receives `runtime.networkEntry` and the settings form receives `runtime.editorEntry`. The features own the public entry types. Changing the initial route affects the app shell. Changing an index on the neighbors table stays within the Room module.

An object in `:mesh:runtime` creates the store and communication channel for the current device. It constructs the repositories and use cases and passes them to both features’ entry factories. Each ViewModel lives until its screen closes. The session continues to receive events even when the form is closed. When the device becomes the gateway, the session owner starts `RestGateway` with an instance of `PublicApi`.

| Consumer | Entry point and expected result |
| --- | --- |
| Network screen | Uses `ObserveNetwork` to get the current session’s neighbors and their roles. Calls `SelectGateway` to assign the gateway |
| Editor | Calls `ReadDefinition` with the service key. Once the user confirms, sends the new settings to `PublishService` |
| HTTP client | Uses a gateway route. `PublicApi` checks operation visibility before contacting the node that runs it |

## Port owners and implementations

| Owner | Contract and implementation | Binding at session creation |
| --- | --- | --- |
| `:application:network` | `NetworkRepository` is implemented by `MeshNetworkRepository` | Network observation and gateway selection use the same projection of connections |
| `:application:services` | `ServiceRepository` is implemented by `MeshServiceRepository`. The `PeerCalls` port is implemented by `MeshPeerCalls` | The editor, local service, and REST entry points share visibility rules and a single catalog per node |
| `:data:mesh` | `MeshLink` binds to `NearbyLink` and `MeshStore` to `RoomMeshStore` | The two repositories share the transport and database. SDK types stay inside the communication adapter, and the store hides the DAO |

At session startup, a handler subscribes to connection events. It distinguishes peer status changes, operation announcements, and calls to published services. Replies to incoming calls travel over the same transport and carry the request ID. The peer ID alone cannot distinguish concurrent requests from the same node.

## Reads and writes by key

### C1. Discover neighbors and select a gateway

- **Write.** The Nearby adapter converts a callback into an event on `MeshLink.events`. The network repository calls `MeshStore.upsertPeer` with the key `(sessionId, nodeId)`. The DAO writes the new status. Discovery and connection confirmation arrive as separate events.
- **Read.** Through `ObserveNetwork` and `NetworkRepository.observePeers`, the screen subscribes to `MeshStore.observePeers(sessionId)`. Room returns an initial snapshot and updates after writes. A list from a previous session is no evidence of a current connection.
- **Role assignment.** The `SelectGateway` command reaches `NetworkRepository.selectGateway`. The repository saves the choice through `MeshStore.setGateway` and broadcasts it to the neighbors. Each recipient updates its own projection. Once the message arrives, all three phones should show the same gateway, and the REST entry point should be running on A.

### C2. The “+” form and route registration

1. On B, the editor passes the definition to `PublishService`. Through `ServiceRepository.saveDefinition` and `MeshStore.saveDefinition`, it reaches the local table keyed by `serviceId`.
2. When the form reopens, `ReadDefinition` reads the same row through `ServiceRepository.readDefinition` and `MeshStore.readDefinition`. Verify that the form shows the updated access mode.
3. The repository sends an announcement. On A, the registration use case calls `ServiceRepository.registerRoute`. Its implementation then updates the catalog through `MeshStore.upsertRoute`. The route belongs to the active session. The local definition survives a restart.
4. Check the interval between steps 1 and 3. Saving the form alone does not guarantee that the gateway has learned the route.

### C3 and C4. Reads and access restrictions

The Ktor entry point passes a command to `PublicApi`. The facade looks up the public operation in the catalog and checks its visibility. Only then does `PeerCalls` send the request to B. The book details handler reads the title from its own repository and requests the shelf number from C. On C, the read path runs through `ServiceRepository.readRecord`, `MeshServiceRepository`, `MeshStore.readRecord`, and the local DAO.

To check C3, the owner on C changes the shelf number from 3 to 5. The handler checks permissions, computes the change, and passes the write through `ServiceRepository.updateRecord` to `MeshStore.updateRecord`. In this design, the DAO commits the change and invalidates the cache in one transaction. The repository repopulates the cache on the next read. A direct request after the commit must return 5 even if B still has an older copy.

To check C4, request a shelf number from outside the network. The gateway must reject the request before calling C. Reading the public book details for the same key is allowed. Varying only the entry point lets you check the visibility of the operation independently of the record’s existence.

## Check for diamond dependencies

| Paths from a common starting point | Where they meet | What to check |
| --- | --- | --- |
| From runtime through the network screen and through data | `:application:network` | One observation port and one status store per session |
| From runtime through REST and through data | `:application:services` | The facade uses the same access rules as the service handlers |
| From runtime through Nearby and through Room | `:data:mesh` | Both drivers implement ports owned by the same module. Status writes and observations use the same database |
| From data through the network and service use cases | `:entity:mesh` | Both paths use the same `NodeId` type |

When checking the build, compare direct imports with the graph. At runtime, check the instances the factory actually created. The storage and transport modules belong to the same APK. Devices B and C appear as separate participants in the sequence diagram.
