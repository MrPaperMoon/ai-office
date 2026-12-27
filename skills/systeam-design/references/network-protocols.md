# Choosing an API, communication channel, and transport

REST and RPC define how to express an operation. Both work with HTTP/2 over TCP. Choose between [a single response and a stream](client-server-interactions.md) according to what each operation needs to do.

## How to express the operation in the API

| Approach | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) | Different clients need representations of the same resources, such as a catalog and product details | A uniform interface simplifies access to different resources. HTTP reads support standard [cache validation](client-cache.md) mechanisms | A complex action spanning several resources requires a separate design for representing the operation and its result |
| [RPC](https://grpc.io/docs/what-is-grpc/introduction/) | One parameterized call naturally expresses the intent, such as calculating a fare | The contract explicitly names the action and result. The calculation steps remain on the server | The client depends on the service’s set of methods. Whether a previous result can be reused must be considered for each method |
| [gRPC as an implementation of RPC](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition) | The client and server can share a service definition and need typed methods or streaming calls | A single schema can generate code for both sides. Each method can be unary, server-streaming, client-streaming, or bidirectional | The build must include code generation. The schema must remain compatible with released clients, and gateways must support the chosen gRPC mode |

## What the communication channel needs to support

| Protocol | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html#section-2) | The app runs several independent HTTP operations against one server, including long calls alongside short ones | Multiple requests can share a connection. A short response can finish before a long one | Data loss on the shared TCP connection can delay several streams at once |
| [WebSocket](https://www.rfc-editor.org/rfc/rfc6455.html#section-1.9) | Both sides frequently send messages independently, and the service already supports this kind of session or needs a custom message format | One session carries traffic in both directions. Different message types can share the same channel | The app and server must agree on message types, subscriptions, and how to match replies to commands |

For bidirectional communication within an existing gRPC service, extending the schema is often convenient. If the server already supports the required messages over WebSocket, the client can use them directly. In either case, opening a connection alone does not subscribe the client to a particular user’s events.

If the client and server support [WebSocket over HTTP/2](https://www.rfc-editor.org/rfc/rfc8441.html#section-5), messages and ordinary HTTP requests can share a connection. Both sides must support extended `CONNECT`.

## When the app chooses the transport directly

When the application protocol specifies the transport, there is no separate choice for the app. For a custom exchange, consider the cost of missing a single message.

| Transport | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [TCP](https://www.rfc-editor.org/rfc/rfc9293.html#section-2.2) | Every byte matters and must arrive in order, as in a file transfer | The app receives an ordered byte stream | If part of the stream is missing, later data must wait for recovery. The app defines message boundaries |
| [UDP](https://www.rfc-editor.org/rfc/rfc768.html) | Messages are independent and new values quickly supersede older ones, as with the coordinates of a moving object | Datagram boundaries are preserved. The next datagram can arrive even if the previous one was lost | Datagrams may be lost, duplicated, or reordered. The receiver needs a way to distinguish a new value from a late one |
