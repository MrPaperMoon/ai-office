# Handling events when exporting a drawing

In this example, a drawing editor shows export progress in the list of drawings and on the details screen. Both screens issue the same command to start an export. Navigating away leaves the export running. If the user tries again, the final callback from the previous attempt may arrive after the new attempt starts.

## From callback to event

The SDK adapter maps a numeric status to an application event. Assign a unique `attempt` number to each export and capture it when registering the callback. Reading the current attempt number when the callback fires could let a late result mark a newer export as complete.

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

A progress update of 100% still leaves `finished` set to `false`. Only the `Done` event makes the file available to open. This example covers progress and successful completion. If the SDK can report a failure, model it as a separate outcome.

## Who owns the export operation?

For the lifetime of the editor session, the manager keeps one command handler per drawing. The actor for that drawing processes commands from both screens and events from the adapter on a single queue. On start, the handler publishes `Export(attempt, 0, false)` before calling the adapter. Even a synchronous callback enqueues its event after the start command. Guarantee delivery of the completion event. When the session ends, the manager unregisters the SDK callbacks and closes the queue.

Each screen observes the current export state, sends commands to the manager, and renders the result. When the user reopens the details screen, subscribe to the existing state without starting another export.

## Verification

Start attempt 7, then attempt 8. Report 60% progress for attempt 8, followed by 40%. Deliver `Update.Done` for attempt 7. The state should still be `Export(8, 60, false)`. Report 100% for attempt 8 and verify that the file is still unavailable. Once `Update.Done` arrives for attempt 8, both screens should let the user open the file. Late progress events must leave the state unchanged.
