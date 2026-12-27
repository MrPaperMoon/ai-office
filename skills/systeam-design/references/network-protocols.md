# How to choose an API, communication channel, and transport

REST and RPC describe how the API exposes an operation. Both can run over HTTP/2 on TCP. Decide whether to use [a single response or a stream](client-server-interactions.md) for each operation based on how the client uses the result.

## How to express the operation in the API

| Approach | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) | Several clients need representations of the same resources, such as a product catalog and individual products | A uniform interface works across resources. HTTP GET supports standard [cache validation](client-cache.md) | For an action spanning multiple resources, you must also model the operation and its result |
| [RPC](https://grpc.io/docs/what-is-grpc/introduction/) | A single method call with arguments expresses the intent, such as calculating a fare | The method contract specifies the action and its result. The calculation stays on the server | Clients depend on the service’s methods. Decide separately for each method whether a caller can reuse a previous result |
| [gRPC as an implementation of RPC](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition) | Clients and servers can share an RPC service definition and need typed methods or streaming | Generate client and server code from the same schema. Methods can be unary, server-streaming, client-streaming, or bidirectional streaming | Integrate code generation into the build, keep the schema compatible with released clients, and verify that gateways support the selected gRPC call type |

## What the channel must support

| Protocol | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html#section-2) | The app makes independent requests to one server, mixing long-running calls with short requests | Multiplexing lets requests share one connection. A short response can complete while a longer one is still in flight | Packet loss on the shared TCP connection can stall several streams at once |
| [WebSocket](https://www.rfc-editor.org/rfc/rfc6455.html#section-1.9) | Both peers send messages frequently and independently. The service already supports WebSocket or the app needs a custom message format | One full-duplex connection can carry several types of messages | The client and server must agree on message types, subscription semantics, and how to correlate replies with commands |

For bidirectional streaming in an existing gRPC service, consider extending its service definition. If the server already exposes the messages you need over WebSocket, the client can consume them directly. In either case, opening a connection alone does not subscribe the client to a particular user’s events.

If the client and server support [WebSocket over HTTP/2](https://www.rfc-editor.org/rfc/rfc8441.html#section-5), messages and ordinary HTTP requests can share a connection. Both sides must support extended `CONNECT`.

## When the app chooses the transport directly

If the application protocol already specifies the transport, the choice is made for you. For a custom protocol, first ask what happens if a message is lost.

| Transport | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [TCP](https://www.rfc-editor.org/rfc/rfc9293.html#section-2.2) | The receiver needs every byte in order, as in a file transfer | The app receives an ordered byte stream | Missing bytes delay delivery of later data until recovery. The application must define its own message framing |
| [UDP](https://www.rfc-editor.org/rfc/rfc768.html) | Each update stands on its own and quickly becomes obsolete, as with the coordinates of a moving object | Datagram boundaries are preserved. Losing one datagram does not hold up the next | Datagrams may be lost, duplicated, or reordered. The receiver needs a way to identify stale updates |
