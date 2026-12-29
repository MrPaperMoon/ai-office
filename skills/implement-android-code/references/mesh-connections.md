# Nearby Connections and UDF — the adapter, manager, and actor

In the [Android mesh network example](../../systeam-design/references/android-mesh-server.md), the user starts a data exchange and monitors its status. Three components handle the flow. The adapter wraps the Nearby Connections SDK. The manager routes events to the handler for each peer. The actor processes commands and exposes the current state to the `ViewModel`.

## How a callback becomes an event

The Nearby adapter receives the connection result. Discovering a peer alone does not establish that it is connected.

```kotlin
override fun onConnectionResult(endpointId: String, result: ConnectionResolution) {
    if (result.status.isSuccess) {
        publish(LinkEvent.Connected(endpointId, isHost))
    } else {
        publish(LinkEvent.Rejected(endpointId))
    }
}
```

In this example, the first subscription starts discovery and advertising. When the last subscriber leaves, the adapter releases the connections. The `listeners` map stores one callback per subscription. Listener registration, removal, and calls to `publish` all run on the same dispatcher. This snippet shows how long each listener stays registered. Decide separately how to deliver events if the buffer overflows.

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

In this example, the manager’s subscription handler forwards events to the `events` stream. Events are dispatched sequentially. The screen’s subscription to service state has a lifetime independent of the manager’s subscription to the SDK.

## Who owns each exchange?

Each `endpointId` has one active handler. The send lambda captures the peer’s ID so each reply goes to the correct recipient.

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

A late payload after a disconnect does not recreate the handler. If the SDK can reuse an ID while events from an earlier connection are still in flight, include a connection generation number in the key.

## How a UI command becomes state

The `ViewModel` enqueues a start command and observes the actor’s `StateFlow`. The actor’s `send` method returns the result of enqueueing the command so the caller can handle a closed or full queue. Long-running work starts outside the command processing loop.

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

Under this contract, the manager signals readiness once the adapter starts successfully. It keeps listening for events and unsubscribes on cancellation. The callback is valid only for the lifetime of the session. If the actor waited for `run` to return before publishing `Ready`, the screen would display `Starting` for the entire session.

## Verification

1. Delay `onReady`. A second start command while the state is `Starting` must not create another session. Once the callback fires, the state must be `Ready` even though the manager is still running.
2. Connect two peers and check the destination of each reply. End the exchange with the first peer and verify that data still reaches the second.
3. Cancel one of two subscriptions to the adapter. Discovery should continue. Cancel the last subscription and verify that discovery stops and the manager clears `exchanges`.
4. Distinguish a startup failure from normal cancellation. The screen should show `Failed` if startup fails and return to `Idle` in response to a normal stop command.
