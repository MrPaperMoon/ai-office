# A client for generating thumbnails

In this example, the SDK renders a thumbnail for a given sketch number. If the first call returns `Busy`, the app may retry once after a short delay. Selecting another sketch cancels the previous request.

## The SDK boundary

Each SDK call takes a single result callback and returns a cancellation handle. `Ready` carries the thumbnail, `Busy` indicates that the SDK is temporarily busy, and `Invalid` signals an input error. Assume that cancellation is thread-safe and that the SDK releases the callback when the call completes or is canceled.

```kotlin
suspend fun PreviewClient.render(sketch: Int): Reply =
    suspendCancellableCoroutine { continuation ->
        val handle = start(sketch) { reply -> continuation.resume(reply) }
        continuation.invokeOnCancellation { handle.cancel() }
    }
```

This example uses `kotlin.coroutines.resume`. The SDK invokes the callback once on completion and at most once overall. If cancellation takes effect before the SDK delivers a result, the callback may never run. If the SDK also reports progress, use an API that can deliver multiple events.

## Who handles retries?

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

`PreviewClient.render` wraps a single SDK call in a suspending function. The loading operation decides when to retry the call. In production, `pause` uses a cancellable delay. In a debug build, you can extend the delay manually. When the selection changes, the screen’s state owner cancels the previous job and accepts only results for the current request.

## Verification with a fake client

| SDK replies or event | SDK calls | Result |
| --- | --- | --- |
| `Ready` on the first call | 1 | Show the thumbnail immediately |
| `Invalid` | 1 | Report an input error without retrying |
| `Busy`, then `Ready` | 2 | Show the thumbnail after one delay |
| `Busy` on both calls | 2 | Return the second `Busy` response and stop |
| User selects another sketch during the delay | 1 for the original sketch | Cancel the pending retry for the original sketch |

Separately, cancel the operation during the first call and verify that the client uses the cancellation handle. Replacing the whole `render` function with a fake lets you observe only the retry policy. Check the SDK integration in the working client.
