# How to choose an API, communication channel, and transport

REST and RPC are two ways to express an operation in an API. Both can use HTTP/2 over TCP. For each operation, choose between [a single response and a stream](client-server-interactions.md) based on what that operation requires.

## How to express the operation in the API

| Approach | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) | Multiple clients need representations of the same resources, such as a catalog and individual products | A uniform interface simplifies working with different resources. HTTP reads support standard [cache validation](client-cache.md) | For a complex action that spans multiple resources, you must also design representations for the operation and its result |
| [RPC](https://grpc.io/docs/what-is-grpc/introduction/) | A single method call with arguments captures the client’s intent, for example to calculate a fare | The contract explicitly names the operation and its result. The server encapsulates the steps of the calculation | Clients depend on the service’s set of methods. For each method, the client needs to know whether it can reuse an earlier result |
| [gRPC as an RPC implementation](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition) | The client and server can share a service definition and need typed methods or streaming calls | A single schema supports code generation for both sides. Each method defines a unary, server streaming, client streaming, or bidirectional streaming RPC | The build must include code generation. Schema changes must remain compatible with released clients, and gateways must support the chosen RPC type |

## What the channel must support

| Protocol | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html#section-2) | The app sends independent requests to the same server, including short requests while a long-running call is in progress | HTTP/2 multiplexes streams over one connection, so a short response can complete before a longer one | Packet loss on the shared TCP connection can stall multiple streams at once |
| [WebSocket](https://www.rfc-editor.org/rfc/rfc6455.html#section-1.9) | Both peers send messages frequently and independently. The service already supports WebSocket or the app needs a custom message format | A single full-duplex connection can carry several message types | The client and server must agree on message types, subscription semantics, and how to correlate responses with commands |

For bidirectional streaming in an existing gRPC service, consider extending its service definition. If the server already supports the required messages over WebSocket, the client can use them directly. In both cases, an open connection alone does not imply a subscription to a specific user’s events.

With [WebSocket over HTTP/2](https://www.rfc-editor.org/rfc/rfc8441.html#section-5), a WebSocket stream can share a connection with ordinary HTTP requests. Both the client and the server must support the extended `CONNECT` method.

## When the app chooses the transport directly

If the application protocol specifies the transport, the app has no separate transport decision to make. For a custom protocol, consider the consequences of losing a single message.

| Transport | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [TCP](https://www.rfc-editor.org/rfc/rfc9293.html#section-2.2) | The receiver needs every byte in order, as in a file transfer | TCP delivers a reliable, ordered byte stream | A gap in the stream delays delivery of subsequent bytes until TCP recovers the missing data. The application must define its own message framing |
| [UDP](https://www.rfc-editor.org/rfc/rfc768.html) | Each update is independent and newer values quickly supersede older ones, as with the coordinates of a moving object | UDP preserves datagram boundaries. Loss of one datagram does not block delivery of the next | Datagrams may be lost, duplicated, or reordered. The receiver needs a way to distinguish a new value from a late arrival |
