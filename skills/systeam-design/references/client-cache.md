# When to read the local copy and when to contact the server

Choose a read strategy for each piece of data the app displays. A cache entry must match both the resource and the requested representation. Include the user in the cache key for personal data and the language for translated content.

## Which result should the app show first?

| Strategy | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Cache First | The app can reuse a fresh entry, for example when displaying reference data that rarely changes | A cache hit returns immediately without a network request | A server-side change may go unnoticed until the entry expires or is invalidated. On a cache miss the user waits for the network |
| Network First | The latest data matters, but the last known value is acceptable if the server is unreachable | The app shows the response on success. On a connectivity failure it can display cached data and its age | Even with a cached entry, the user waits for the request. Never fall back to cached data if the server explicitly denies access |
| Stale While Revalidate | Users can start with stale data and see corrections on the same screen | The app displays an entry within the allowed staleness window immediately, revalidates it in the background, and shows any changes | The value can change during use. Define how stale the data may be. On a cache miss there is nothing to show immediately |

The same product screen may need several strategies. Show a cached description immediately. If checkout requires the server to confirm the price, the app can still display the cached price offline as an estimate, but it cannot use that price to confirm the order.

## When is the local copy no longer usable?

| Mechanism | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Time to live (TTL) | The client can reuse a result for a fixed interval after fetching or validating it | The device can determine freshness locally | Data can change before the TTL expires. Expiration alone neither triggers a request nor refreshes an open screen |
| Event-driven invalidation | A write response or server event tells the client that data has changed | The client can mark affected entries stale before their TTL expires | It must identify all affected keys. Updating one product can invalidate several lists |

If an update returns the complete product representation, replace its cached entry without another GET. The same response may lack the information needed to reorder a product collection. In that case, mark the collection stale and fetch it again on the next read.

## When is a conditional GET worthwhile?

If the client still has the response body and the server supports validators, a conditional GET can avoid retransmitting an unchanged representation. It still requires a round trip to the server.

| Validator | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [ETag → If-None-Match](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2) | The server supplied an entity tag for the cached representation | A server that changes the tag on each update can distinguish multiple edits within one second | Store the tag with the exact representation it identifies. The tag does not indicate the age of the data |
| [Last-Modified → If-Modified-Since](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.3) | The server supplied a last-modified timestamp but no ETag | The client can reuse the timestamp from the response | One-second resolution can hide multiple changes within a second. If both conditions are present, If-None-Match takes precedence |

On [304 Not Modified](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.4), the client keeps the existing body and updates the cache metadata. On `200 OK` with a new representation, it replaces both the data and the validators.

The app’s read strategy and [HTTP caching rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2) apply at different layers. Even when the app chooses Network First, its HTTP cache can satisfy the request with a fresh response without contacting the server. To require revalidation before reuse, the client can send [`Cache-Control: no-cache`](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.1.4). The [stale-while-revalidate](https://www.rfc-editor.org/rfc/rfc5861.html#section-3) directive specifies how long an HTTP cache may serve a stale response while revalidating it in the background.
