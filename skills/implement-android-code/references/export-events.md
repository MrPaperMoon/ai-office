# Drawing export events

In this example, an editor displays export progress. The last event from a previous attempt may arrive after a new attempt starts. The export continues when the user navigates to another screen. The drawing list and the details screen use the same command to start an export.

## From handler to event

The SDK adapter translates a numeric status into an app event. Each attempt gets a new number. The handler captures that number at registration. Looking up the current number when the callback arrives would let an old result mark the new attempt as complete.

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

In this example, 100 percent alone does not confirm that the file is ready. Only the `Done` event lets the user open it. The example contract covers progress and successful completion. If the SDK returns an error, describe it as a separate outcome.

## Who owns the work

For the lifetime of the editor session, the manager keeps one command handler per drawing. When an export starts, the handler first publishes `Export(attempt, 0, false)`, then calls the adapter. Even a synchronous response enters the queue after the start command. Commands from both screens and events from the adapter go through a single queue in the drawing’s actor. Guarantee delivery of the completion event. When the session ends, the manager removes SDK handlers and closes the queue.

The screen subscribes to the current snapshot, sends the command to the manager, and displays the result. When the user reopens the details screen, just restore the subscription. There is no need to restart the export.

## Verification

Start attempt 8 after attempt 7. Send progress values of 60 and then 40 for attempt 8, followed by the completion event for attempt 7. The state remains `Export(8, 60, false)`. Send 100 for attempt 8 and verify that the user still cannot open the file. Once attempt 8 completes, both screens let the user open the file. Late progress events no longer change the snapshot.
