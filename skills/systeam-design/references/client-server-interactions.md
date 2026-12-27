# How to choose a client-server interaction model

In all of these models the app initiates communication, so the device needs no publicly reachable address. Choose a model based on how long the user needs updates, which side produces new data, and how much delay the user can tolerate.

## When are individual responses enough?

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Request-response (unary RPC in gRPC) | The client needs a snapshot of current state or the result of one command | No ongoing subscription. If the response includes all the required fields, the app can render it immediately | Changes made on another device remain invisible until the next read or a separate notification |
| Short polling | A delay until the next poll is acceptable. The server already exposes the current state | You can reuse the existing read operation and poll only while the screen is visible | The client sends requests even when nothing changes. It may miss intermediate states between reads |
| Long polling | Changes are infrequent but must reach the UI quickly. The server can hold a request open until an event occurs | The app can receive updates promptly even through a gateway that buffers complete responses | Pending requests consume resources. The server’s wait time must fit within the gateway timeout |
| [Asynchronous job](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) | The user may leave the screen before a long operation, such as exporting a recording, finishes | The client can retrieve the result later by job ID without holding the original request open | Acceptance of a job only confirms receipt. The client needs a separate operation to fetch its status or result |

In [long polling](https://www.rfc-editor.org/rfc/rfc6202.html#section-2), an update can occur after one response and before the next request. If the server only waits for a future event, the UI can stay stale indefinitely. For a current-state view, let the client send its last known version and have the server respond immediately if that version is out of date.

## When do you need a stream?

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Server streaming | The client selects a resource once and follows changes, such as the score of a match | Updates arrive as they happen. Infrequent user commands can use separate calls | The call stays open for the duration of the subscription. A gateway that buffers the entire response defeats the purpose of streaming |
| Client streaming | The device sends a sequence of readings and the user needs a single aggregate result | The server can process readings as they arrive. The client need not buffer the entire set in memory | A single final response cannot provide intermediate results for individual readings |
| Bidirectional streaming | Both sides send messages independently, as in speech recognition with partial transcripts | The user sees the transcript take shape while still speaking | The protocol must correlate each response with the right segment of input and define how each side signals the end of its stream |

**What users see when they open the screen.** An event feed may only need events that occur after the client subscribes. A scoreboard must also show the current score, even if neither team scores again. One option is to send the score as the first message. Specify this behavior in the [streaming method’s contract](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition).

If the UI observes a local database table, it sees an update from another device only after the client writes it to that table. A message containing the full value can be persisted immediately. An invalidation event tells the client to [fetch fresh data](client-cache.md) without supplying the replacement value.
