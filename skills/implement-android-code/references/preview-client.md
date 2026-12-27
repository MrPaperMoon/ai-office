# Wrapping a thumbnail SDK in a cancellable client

The sample SDK takes a sketch number and renders a thumbnail. If the first call returns “Busy”, the app can retry once after a short delay. Selecting another sketch cancels the previous request.

## Adapt a single callback to a suspending function

Each SDK call takes a result callback and returns a cancellation handle. A `Ready` response carries the thumbnail. `Busy` means the SDK is temporarily unavailable, and `Invalid` means the input is invalid. Assume that cancellation is thread-safe and that the SDK releases the callback when the call completes or is canceled.

```kotlin
suspend fun PreviewClient.render(sketch: Int): Reply =
    suspendCancellableCoroutine { continuation ->
        val handle = start(sketch) { reply -> continuation.resume(reply) }
        continuation.invokeOnCancellation { handle.cancel() }
    }
```

The client uses `kotlin.coroutines.resume` because the SDK promises to invoke the callback only once. If the real SDK also reports progress, use a contract that can deliver multiple events.

## Decide when to retry

```kotlin
suspend fun loadPreview(
    sketch: Int,
    render: suspend (Int) -> Reply,
    pause: suspend () -> Unit,
): Reply {
    val first = render(sketch)
    if (first != Reply.Busy) return first
    pause()
    return render(sketch)
}
```

The client exposes the SDK call as a suspending function. The loading operation retries only when the first reply indicates that the SDK is busy. In production, `pause` uses a cancellable delay. In a debug build, you can extend that delay manually. When the selection changes, the screen’s state owner cancels the previous job and accepts only results for the current request.

## Test the retry policy with a fake client

| SDK replies or user action | SDK calls | Expected outcome |
| --- | --- | --- |
| Ready on the first call | 1 | Show the thumbnail immediately |
| Invalid sketch | 1 | Report an error without retrying |
| Busy, then ready | 2 | Show the thumbnail after one delay |
| Busy on both calls | 2 | Return the second busy response and stop |
| User selects another sketch during the delay | 1 for the original sketch | Cancel the pending retry for the original sketch |

Test cancellation separately in the real client. Cancel the coroutine while the first call is in progress and verify that the SDK receives cancellation through the handle. Replacing `render` with a fake tests the retry policy but bypasses that integration.
