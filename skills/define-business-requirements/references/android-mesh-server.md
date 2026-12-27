# A shared REST API for services on Android devices

Several phones run the same app. The user can see nearby devices, connect them, and choose a gateway. On the other nodes, the user sets up services from predefined handlers. An external client needs only the gateway address. Some operations are available only within the network.

## From setup to the first response

Consider a sample book catalog. Node A will be the gateway. B stores titles and C stores shelf numbers. The connections between A and B and between B and C are stable. This flow does not require a direct connection between A and C.

1. On B, open the network screen, connect both neighbors, and select A as the gateway.
2. On C, use “+” to create a book location service. Keep the operation for reading shelf numbers internal.
3. On B, use “+” to select the book details handler, allow external reads, and publish the service description. Once registration completes, A exposes a route for reading book details.
4. Request book B12 through A. Node B reads the title from its own database and calls the operation on C itself. The client gets a single response through A containing the title and shelf number.

## Criteria and BDD examples

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Discovery and roles | B has discovered A and C | Confirm the connections and choose A as the gateway | B shows two connected neighbors and identifies A as the gateway |
| C2. Publication | B has a book details handler on the network | Save the public read operation in the “+” form and wait for registration | The route for reading book details is available through A |
| C3. Nested read | B has the title “Atlas” for B12 and C lists shelf 3. The read operation uses direct data access | Request the book details, move the book to shelf 5 on C, and request the details again | Both responses contain “Atlas”. The shelf number changes from 3 to 5 without republishing |
| C4. Operation visibility | Only internal services can read shelf numbers | Call the shelf operation externally, then read the details of B12 | The direct call is rejected. The book details handler on B receives the shelf number through an internal call |

## Scope of verification

Acceptance here covers reads. Choose visibility and the data access method separately for each operation. Read permission implies no permission to create or update records. Those operations need their own examples.

This analysis assumes local Room databases backed by SQLite on each node and stable connections. If the system needs an external data source, agree separately on who owns the record and how the local cache behaves. Routing arbitrary packets across multiple hops in a mesh network also needs separate verification.

[Call flow and module dependencies within a single APK](../../systeam-design/references/android-mesh-server.md)
