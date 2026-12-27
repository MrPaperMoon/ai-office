# When to read the local copy and when to contact the server

Choose a read strategy for each value the app needs. A cache entry must match both the resource and the requested representation. For user-specific data, include the user ID in the cache key. For translated content, include the language.

## Which result should the app show first?

| Strategy | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Cache First | The app can reuse a cached value while it remains fresh, as with reference data that rarely changes | A fresh cache hit satisfies the read without a network request | The app may miss server-side changes until the entry expires or the client invalidates it. Without a usable entry, the user must wait for a response |
| Network First | The user needs the latest value but can work with the last known value if the server is unreachable | The app displays the response as soon as the request succeeds. If connectivity fails, it can show the cached value and its age | The user waits for the request even when the app has a cached value. If the server explicitly denies access, the app must never fall back to that value |
| Stale While Revalidate | The user can start with stale data and see updates on the same screen | The client immediately displays a cached value within the allowed staleness window, revalidates it in the background, and displays any changes | The value may change while the user is working. Define how stale the data can be. On a cache miss, the user must wait for a response |

Different fields of the same product can call for different read strategies. The app can display the cached description immediately. If checkout requires the server to confirm the price, the app can display a cached price as an estimate while offline. It must wait for confirmation before placing the order.

## When is the local copy no longer usable?

| Mechanism | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| Time to live (TTL) | The client may reuse a value for a fixed interval after fetching or validating it | The client can determine freshness on the device | The data may change before the TTL expires. Expiration alone does not trigger a request or refresh an open screen |
| Event-driven invalidation | A command response or a server event tells the client that data has changed | The client can mark affected entries stale before their TTL expires | The client must identify every affected cache key. A change to one product may invalidate several product lists |

If a write returns the complete, updated product representation, the client can replace the cached product without another read. That response may be insufficient to recompute the product’s position in a collection. In that case, the client can mark the collection stale and refetch it on the next read.

## When is a conditional GET worthwhile?

A conditional `GET` can save bandwidth when the client still has the response body and the server supports validators. The client still makes a round trip to the server, but the server can omit the body if the representation is unchanged.

| Validator | When to use it | Benefits | Costs and limitations |
|---|---|---|---|
| [`ETag` → `If-None-Match`](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2) | The server returned an entity tag for the cached representation | The client can distinguish multiple updates within one second if the server changes the tag for each update | The client must store the tag with the corresponding representation. The tag conveys nothing about the age of the data |
| [`Last-Modified` → `If-Modified-Since`](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.3) | The server returned a modification timestamp without an `ETag` | The client can use the timestamp from the response as the condition for the next request | One-second resolution can hide multiple changes within a second. If both conditions are present, `If-None-Match` takes precedence |

On [`304 Not Modified`](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.4), the client reuses the stored response body and updates the cache metadata. On `200 OK` with a new representation, the client replaces the cached body and validators.

The app’s read strategy and [HTTP caching rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2) operate at different layers. Even with Network First, the HTTP cache can satisfy a request with a fresh response without contacting the server. The client can send [`Cache-Control: no-cache`](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.1.4) to ask the cache to validate the stored response with the origin server before reuse. The [`stale-while-revalidate`](https://www.rfc-editor.org/rfc/rfc5861.html#section-3) directive limits how long an HTTP cache may serve a stale response while revalidating it in the background.
