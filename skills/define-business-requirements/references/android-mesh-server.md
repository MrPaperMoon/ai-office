# A shared REST API for services on Android devices

Several Android phones run the same app. The user sees nearby devices, connects them, and designates one as the gateway. On the other nodes, the user configures services from built-in handlers. External clients need only the gateway’s address. Some operations are permitted only within the network.

## From setup to the first response

In this sample book catalog, node A acts as the gateway. Node B stores book titles, and node C stores shelf numbers. Assume stable connections between A and B and between B and C. This lookup works without a direct connection between A and C.

1. On B, open the network screen, connect to both peers, and select A as the gateway.
2. On C, tap “+” to create a service that tracks book locations. Keep the shelf lookup operation internal.
3. On B, tap “+”, select the book details handler, enable public read access, and publish the service description. Once the service registers with A, the gateway exposes a route for retrieving book details.
4. Request book `B12` through A. Node B reads the title from its own database and initiates the shelf lookup on C. The client receives a single book record through A with the title and shelf number.

## Acceptance criteria and BDD examples

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Peer discovery and gateway selection | B has discovered A and C | The user confirms both connections and selects A as the gateway | B shows two connected peers and identifies A as the gateway |
| C2. Publishing a service | The book details handler is available on B | The user enables public read access in the “+” form, saves the settings, and waits for registration | A exposes the route for retrieving book details |
| C3. Nested lookup | For book `B12`, B stores the title “Atlas” and C stores shelf number 3. The lookup is configured to read directly from the data source | The client requests the book details, the shelf number on C changes to 5, and the client repeats the request | Both responses contain “Atlas”. The shelf number changes from 3 to 5 without republishing the service |
| C4. Operation visibility | Only internal services can look up shelf numbers | An external client calls the shelf lookup directly, then requests the details of book `B12` | The direct call is rejected. The book details handler on B retrieves the shelf number through an internal call |

## Scope of verification

These acceptance criteria cover read operations only. Configure visibility and the data access method separately for each operation. Do not infer permission to create or update a record from read access. Those operations need their own examples.

This example assumes stable connections and a local Room database backed by SQLite on each node. If the system needs an external data source, agree separately on who owns the record and how the local cache behaves. Routing arbitrary packets across multiple hops in the mesh requires separate verification.

[Calls between devices and module dependencies within a single APK](../../systeam-design/references/android-mesh-server.md)
