# Choosing how the app and server exchange data

In every model below, the app initiates the exchange. The device needs no public address for incoming requests. The choice depends on how long the user needs the result, who produces new data, and how long the user can wait for the next update.

## When individual responses are enough

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Single request and response (unary RPC in gRPC) | You need a snapshot at read time or the result of one command | There is no ongoing subscription. If the server returns all required fields, the client can display them immediately | A change on another device goes unnoticed until the next read or a separate notification |
| Short polling | A delay until the next poll is acceptable. The server already exposes the current state | You can reuse the existing read operation and poll only while the screen is visible | The client sends requests even when nothing changes. It may miss intermediate states between reads |
| Long polling | Changes are rare but need to appear quickly. The server can wait for an event | The client can learn of a change immediately even if the gateway forwards only complete responses | A pending request consumes resources. The timeout must fit within the gateway’s limit |
| [Asynchronous job](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) | The user may close the screen before a long operation such as exporting a recording finishes | The client can use the job ID to retrieve the result later without keeping the original call open | Acknowledging the job only confirms receipt. Retrieving the status or result requires a separate operation |

With [long polling](https://www.rfc-editor.org/rfc/rfc6202.html#section-2), a change can occur between requests. If the server waits only for the next event, the screen will keep showing the old value. When the current value matters, it helps to have an operation that responds immediately if the server’s version differs from the one the client knows.

## When a stream is needed

| Model | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Server streaming | The app selects an object once and observes successive changes, such as a match score | New values arrive as they become available. Infrequent user commands can remain separate calls | The call stays open throughout observation. A gateway that buffers the entire response defeats the purpose of streaming |
| Client streaming | The device sends a series of readings and the user needs one final calculation | The server can start processing before the last reading arrives. The client can avoid keeping the entire set in memory | A single final response cannot show intermediate results for each reading |
| Bidirectional streaming | Both sides send messages independently within one session, as in voice input with partial transcripts | The user sees partial results while continuing to provide input | Both sides must agree on which part of the input a response refers to and how each side signals that it has finished sending |

**What the user sees on opening the screen.** A feed of new events may need only messages sent after subscription. A scoreboard also needs the current score, even if nobody scores again. Receiving the score in the first message is convenient. Whether that happens depends on the contract of the specific [streaming method](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition).

A screen that observes a local table sees someone else’s edit after the change is written to that table. If the message contains the full value, the client can write it immediately. An invalidation signal only tells the client that it may need to [read the data again](client-cache.md).
