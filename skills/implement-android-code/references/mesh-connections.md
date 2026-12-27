# Unidirectional data flow with Nearby

In the [Android mesh network example](../../systeam-design/references/android-mesh-server.md), the user starts a data exchange and watches its progress. The adapter wraps the Nearby SDK. The manager routes each event to the handler for the corresponding peer. The actor processes commands and exposes the current state to the ViewModel.

## How a callback becomes an event

The Nearby adapter waits for the connection result. A discovery callback tells you that a peer is nearby. Only a successful connection result warrants emitting the connected event.

```kotlin
override fun onConnectionResult(endpointId: String, result: ConnectionResolution) {
    if (result.status.isSuccess) {
        publish(LinkEvent.Connected(endpointId, isHost))
    } else {
        publish(LinkEvent.Rejected(endpointId))
    }
}
```

In this example, the first subscriber starts discovery and advertising. When the last subscriber leaves, the adapter releases the connections. The `listeners` map holds the callbacks. Register and unregister listeners and call `publish` on the same dispatcher. This snippet shows when a listener is active. Decide separately how to deliver events if the buffer fills up.

```kotlin
suspend fun observe(listener: (LinkEvent) -> Unit) {
    val token = Any()
    listeners[token] = listener
    try {
        if (listeners.size == 1) startConnections()
        awaitCancellation()
    } finally {
        listeners.remove(token)
        if (listeners.isEmpty()) stopConnections()
    }
}
```

The manager’s listener forwards each event to the `events` stream. The manager processes these events one at a time. The screen can stop observing service state while the manager remains subscribed to the SDK.

## Route events to the right peer

Keep one active exchange handler per `endpointId`. The send lambda captures that peer’s ID so each reply goes to the correct recipient.

```kotlin
private suspend fun routeEvents() {
    try {
        events.collect { event ->
            val id = event.endpointId
            when (event) {
                is LinkEvent.Connected -> {
                    val exchange = exchanges.getOrPut(id) {
                        Exchange { bytes -> adapter.send(id, bytes) }
                    }
                    exchange.onEvent(event)
                }
                is LinkEvent.Rejected, is LinkEvent.Disconnected -> {
                    exchanges.remove(id)?.close()
                }
                is LinkEvent.Payload -> exchanges[id]?.onEvent(event)
            }
            if (exchanges[id]?.isComplete == true) {
                exchanges.remove(id)?.close()
            }
        }
    } finally {
        exchanges.values.forEach { it.close() }
        exchanges.clear()
    }
}
```

Only a connection event creates a handler. If a payload arrives after disconnection, the manager ignores it. If the SDK can reuse an ID while events from an earlier connection are still in flight, include a connection generation number in the key.

## Turn a command from the UI into observable state

The ViewModel enqueues a start command and observes the actor’s `StateFlow`. The `send` method reports whether the queue accepted the command so the caller can handle a closed or full queue. Launch the long-running session in a separate coroutine so the actor can keep processing commands.

```kotlin
private val current = MutableStateFlow(ServiceState.Idle)
val state = current.asStateFlow()
private var session: Job? = null

fun send(command: ServiceAction) = actions.trySend(command)

private fun startService() {
    if (session?.isActive == true) return
    current.value = ServiceState.Starting
    session = scope.launch {
        try {
            manager.run(onReady = { current.value = ServiceState.Ready })
            current.value = ServiceState.Idle
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (failure: Exception) {
            current.value = ServiceState.Failed
        }
    }
}

private suspend fun stopService() {
    session?.cancelAndJoin()
    session = null
    current.value = ServiceState.Idle
}
```

The manager calls the readiness callback as soon as the adapter starts successfully. It then keeps listening for events until cancellation, when it unsubscribes. The callback is valid only for the lifetime of the session. If the actor waited for `run` to return before setting `Ready`, the screen would show the service as starting until the session ended.

## Test the session lifecycle

1. Delay the readiness callback. A second start command while the state is `Starting` must not create another session. Once the callback fires, the state must be `Ready` even though the manager is still running.
2. Connect two peers. Check the destination of each response, end the exchange with the first peer, and deliver data to the second.
3. Cancel one of two subscriptions to the adapter. Discovery should continue. Cancel the last subscription and verify that discovery stops and the manager clears its map of active exchanges.
4. Test startup failure and normal cancellation separately. A startup failure should put the screen in `Failed`. A stop command should return it to `Idle`.
