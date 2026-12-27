# A shared REST API for services on Android devices

The same app runs on several phones. The user discovers nearby devices, connects them, and selects one as the gateway. On the other devices, the user configures services by choosing from a set of built-in handlers. External clients need only the gateway’s address. Some operations are available only to services inside the network.

## From setup to the first response

Take a book catalog as an example. Phone A acts as the gateway. B stores book titles and C stores shelf numbers. Assume stable connections between A and B and between B and C. A and C do not need a direct connection for this lookup.

1. On B, open the network screen, connect to both peers, and select A as the gateway.
2. On C, tap “+” to create a service that tracks book locations. Keep shelf lookups internal.
3. On B, tap “+”, select the book details handler, allow external reads, and publish the service description. Once registration completes, A exposes a route for retrieving book details.
4. Request the details of book B12 through A. B looks up the title in its own database and asks C for the shelf number. The client receives both values in a single response from A.

## Acceptance criteria and BDD examples

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Discovery and gateway selection | B has discovered A and C | Confirm both connections and select A as the gateway | B shows two connected peers and identifies A as the gateway |
| C2. Publishing a service | The book details handler is available on B | Use the “+” form to enable external reads, save the settings, and wait for registration | The gateway on A exposes the route for retrieving book details |
| C3. Looking up the shelf as part of a book request | B lists the title of B12 as “Atlas” and C lists its shelf as 3. The lookup is configured to read directly from the data source | Request the details of B12, change its shelf to 5 on C, and repeat the request | Both responses contain “Atlas”. The shelf number changes from 3 to 5 without republishing the service |
| C4. Operation visibility | Only internal services can look up shelf numbers | Request the shelf number from outside the network, then request the details of B12 | The gateway rejects the direct shelf lookup. The book details handler on B retrieves the shelf number through an internal call |

## What these scenarios cover

These acceptance scenarios cover reads only. Choose who can call each operation and how it accesses data. Permission to read a record does not grant permission to create or update it. Write separate examples for those operations.

The example assumes stable connections and a local Room database backed by SQLite on each node. If the system needs an external data source, agree on who owns writes and how the local cache should behave. Forwarding arbitrary packets across multiple hops in a mesh network requires a separate test.

[Calls between devices and module dependencies within a single APK](../../systeam-design/references/android-mesh-server.md)
