# Thumbnail generation client

The sample SDK renders a thumbnail from a sketch number. The first call may return “Busy”. This example allows one retry after a short pause. Selecting another sketch cancels the previous operation.

## SDK boundary

The SDK takes one result handler per call and returns a cancellation handle. `Ready` contains the finished thumbnail, `Busy` means the SDK is temporarily busy, and `Invalid` signals an input error. Assume that cancellation is thread-safe and that the SDK releases the handler on completion or cancellation.

```kotlin
suspend fun PreviewClient.render(sketch: Int): Reply =
    suspendCancellableCoroutine { continuation ->
        val handle = start(sketch) { reply -> continuation.resume(reply) }
        continuation.invokeOnCancellation { handle.cancel() }
    }
```

This example uses `kotlin.coroutines.resume`. The SDK contract guarantees a single call to the handler. If the actual SDK also reports progress, use a different contract that supports multiple events.

## Who owns the retry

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

The client wraps the SDK call in a suspending function. The loading operation decides when to retry. In production code, `pause` uses a cancellable delay. In a debug build, you can extend the pause manually. The screen owner cancels the previous work when the selection changes and accepts results only for the current request.

## Verification with a test double

| Responses or event | SDK calls | Result |
| --- | --- | --- |
| Ready immediately | 1 | Thumbnail without waiting |
| Invalid sketch | 1 | Error without retry |
| Busy, then ready | 2 | Thumbnail after one pause |
| Busy twice | 2 | Busy, no further attempts |
| Selection changes during the pause | 1 for the previous sketch | The retry for the previous sketch is canceled |

As a separate check, stop work during the first call and verify that the client cancels it through the handle. Replacing the entire `render` function lets you check only the retry policy. Verify SDK integration in a running client.
