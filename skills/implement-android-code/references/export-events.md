# Tracking export progress across screens

A drawing editor shows export progress on both the drawing list and the details screen. Both screens use the same command to start an export. Navigating away leaves the export running. If the user tries again, the final callback from the previous attempt may arrive after the new one has started.

## Map SDK callbacks to events for the correct attempt

The SDK adapter maps a numeric status to an application event. Assign each export attempt a new ID and capture it when registering the callback. Looking up the active ID when the callback fires would let a late result mark the wrong export as complete.

```kotlin
data class Export(val attempt: Long, val percent: Int, val finished: Boolean)

sealed interface Update {
    val attempt: Long
    data class Progress(override val attempt: Long, val percent: Int) : Update
    data class Done(override val attempt: Long) : Update
}

fun reduce(current: Export, event: Update): Export {
    if (event.attempt != current.attempt || current.finished) return current
    return when (event) {
        is Update.Progress -> current.copy(
            percent = event.percent.coerceIn(current.percent, 100)
        )
        is Update.Done -> current.copy(percent = 100, finished = true)
    }
}
```

A progress report of 100% still leaves the file unavailable. Only `Done` means it is ready to open. This example models progress and successful completion. If the SDK can report a failure, give that outcome its own representation.

## Keep the export alive when the user changes screens

During an editor session, the manager keeps one command handler per drawing. The actor for that drawing processes commands from both screens and events from the adapter on the same queue. On start, the handler publishes `Export(attempt, 0, false)` before invoking the adapter. Even if the SDK calls back synchronously, its event is queued after the start command. Make sure the completion event cannot be dropped. When the session ends, the manager unregisters the SDK callbacks and closes the queue.

Each screen observes the current export state, sends commands to the manager, and renders the result. When the user reopens the details screen, resubscribe to the existing state without starting another export.

## Test out-of-order events

Start attempt 7, then attempt 8. Report 60% progress for attempt 8, followed by 40%. Deliver the completion event for attempt 7. The state should still be `Export(8, 60, false)`. Report 100% for attempt 8 and verify that the file is still unavailable. Once the completion event for attempt 8 arrives, both screens should let the user open the file. Further progress events must leave the state unchanged.
