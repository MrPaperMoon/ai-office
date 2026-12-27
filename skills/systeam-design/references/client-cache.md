# When to read a local copy and when to contact the server

Choose a strategy for each result. The copy must match both the resource and the variant requested. Include the user in the key for personal data and the language for a translation.

## Which result to show first

| Strategy | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Cache First | A local copy is sufficient while it is considered fresh, as with a directory that changes rarely | A suitable copy is available immediately without a server request | A remote edit can go unnoticed until the copy expires or is explicitly invalidated. Without a usable copy, the user must wait for a response |
| Network First | A current response matters, but the last known value is acceptable if the server is unreachable | On success, the user sees the result of the request right away. On a connection failure, you can show a copy and indicate its age | The user waits for a response even if a copy exists. Never fall back to the copy after an explicit denial of access |
| Stale While Revalidate | The user can start with a stale copy and see an update on the same screen | A copy within the allowed age limit appears immediately. The client checks it in the background and displays changes | The displayed value can change while the user is working. You need a limit on staleness. Without a copy, there is nothing to show immediately |

Different fields of the same product may need different strategies. You can show the cached description immediately. If the price must be confirmed before an order, a saved price is suitable only for a preview when the server is unavailable.

## When a copy stops being usable

| Mechanism | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Freshness lifetime (TTL) | The result can be reused for a set time after retrieval or validation | The device can decide whether to reuse the result | The data may change sooner. Expiration alone neither triggers a request nor refreshes an open screen |
| Event-based invalidation | A command response or a server message tells the client that something changed | The client can immediately mark affected values as stale, even before their TTL expires | The client must know all affected keys. A change to one product may affect several lists |

If the response to a write contains the full updated product details, the client can replace the cached copy without another read. A single product may provide too little information to recalculate the order of a collection. In that case, mark the collection as stale and fetch it again on the next access.

## When a conditional GET pays off

If the client still has the response body and the server supports version validation, unchanged data need not be transferred again. The client still contacts the server.

| Validator | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [ETag → If-None-Match](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2) | The server returned a tag for the stored representation | A new tag for each change can distinguish several changes within one second | Store the tag with the matching copy. The tag does not tell you how old the data is |
| [Last-Modified → If-Modified-Since](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.3) | The server provides the last modification time but no ETag | The date from the server’s response is sufficient for validation | One-second precision can hide frequent changes. If both conditions are present, If-None-Match takes precedence |

On [304 Not Modified](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.4), the client keeps the existing body and updates the cache metadata. On `200 OK` with a new representation, it replaces both the data and the validators.

The application strategy and [HTTP caching rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2) operate at different levels. Even with Network First, an HTTP cache can return a fresh response without contacting the server. To validate a copy with the server, the client can send [`Cache-Control: no-cache`](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.1.4) in the request. The [stale-while-revalidate](https://www.rfc-editor.org/rfc/rfc5861.html#section-3) directive limits how long an HTTP cache can serve a stale response while validating it in the background.
