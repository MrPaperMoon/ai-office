# How to choose a client-server interaction model

The app initiates every exchange described here. The device therefore needs no public address for inbound requests. Choose an interaction model based on how long the user needs the result, which side produces new data, and how much latency the user can tolerate between a change and the next update.

## When are individual responses enough?

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Single request and response (unary RPC in gRPC) | The client needs a snapshot at the time of the read or the result of one command | The client has no subscription to maintain. If the response includes every required field, the app can render the result immediately | The app learns of changes on another device only on the next read or through a separate notification |
| Short polling | The server already exposes the current state and the user can wait until the next poll | The client can reuse the existing read operation and poll only while the screen is visible | The client sends requests even when nothing changes and can miss intermediate states between polls |
| Long polling | Changes are infrequent but must reach the UI promptly. The server can hold a request open until an event occurs | The client can receive each update promptly even if a gateway forwards only complete responses | Pending requests consume resources. The server’s long polling timeout must fit within the gateway timeout |
| [Asynchronous request-reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) | The user may leave the screen before a long-running job, such as a recording export, finishes | The client can retrieve the result later by job ID without keeping the original request open | The initial response acknowledges the job. The client needs a separate operation to check its status or retrieve the completed result |

With [long polling](https://www.rfc-editor.org/rfc/rfc6202.html#section-2), an update can occur between one response and the next request. If the server waits only for the next event, the screen can keep showing the old value. For a screen that needs the current state, consider a read operation that accepts the client’s last known version and responds immediately if it differs from the server’s version.

## When do you need a stream?

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Server streaming | The client selects a resource once and subscribes to changes, such as updates to a match score | The server sends each update as it becomes available. The client can issue infrequent commands in separate calls | The call stays open for the duration of the subscription. A gateway that buffers the entire response prevents incremental delivery |
| Client streaming | The device sends a sequence of readings and the user needs one aggregate result | The server can process readings as they arrive. The client can send them without buffering the full set in memory | A single final response cannot provide intermediate results for individual readings |
| Bidirectional streaming | The client and server send messages independently within a session, as in speech recognition with partial transcripts | The user sees the partial transcript while still speaking | The protocol must specify which input segment each response covers and how each side signals the end of its stream |

**What users see when they open the screen.** An event feed may need only events that occur after the client subscribes. A scoreboard must also show the current score, even if neither team scores again. The server can send an initial snapshot as the first message. Whether the client receives that snapshot depends on the contract of the [streaming method](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition).

If the screen observes a local database table, it sees a change from another device only after the client writes the update to that table. The client can persist a complete value directly from a message. An invalidation event carries no replacement value. It signals that the client may need to [refresh the data](client-cache.md).
