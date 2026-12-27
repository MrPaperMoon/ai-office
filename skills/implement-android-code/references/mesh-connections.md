# How the Nearby adapter, manager, and actor work together in UDF

In the [Android device network example](../../systeam-design/references/android-mesh-server.md), the user starts an exchange and sees its status. Separate three responsibilities. The adapter handles the SDK, the manager routes events to the right peer, and the actor processes commands and reports state to the ViewModel.

## How a callback becomes an event

The Nearby adapter receives the connection result. Discovering a peer alone does not establish a connection.

```kotlin
override fun onConnectionResult(endpointId: String, result: ConnectionResolution) {
    if (result.status.isSuccess) {
        publish(LinkEvent.Connected(endpointId, isHost))
    } else {
        publish(LinkEvent.Rejected(endpointId))
    }
}
```

In this exercise, the first subscription starts discovery and advertising. When the last subscriber leaves, the adapter releases the connections. In the example below, `listeners` holds the delivery functions. Registration, removal, and calls to `publish` run on one dispatcher. The snippet illustrates the lifetime of a registration. Choose a delivery policy for buffer overflow separately.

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

In this version, the manager’s subscription handler puts events into the `events` stream. The manager dispatches them sequentially. The screen’s subscription to service state has a lifetime independent of the manager’s SDK subscription.

## Who owns an individual exchange

Each `endpointId` has one active handler. The function that sends data captures its recipient’s ID.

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

Late data after disconnection does not recreate a handler. If the SDK can reuse an ID before it finishes delivering old events, include the connection generation in the key.

## How a screen command becomes state

The ViewModel queues a start command and observes `StateFlow`. The `send` method reports whether the queue accepted the command so the caller can handle a closed or full queue. Launch long-running work separately from the command processing loop.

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

Under this contract, the manager confirms readiness once the adapter starts successfully, keeps listening for events, and unsubscribes on cancellation. The callback remains valid only until the session ends. Setting `Ready` after `run` returns would leave the screen waiting for the entire session.

## Verification

1. Delay confirmation. A second start command in `Starting` must not create another session. After confirmation, the state is already `Ready` while the manager is still running.
2. Connect two peers. Check the destination of each response, end the exchange with the first peer, and deliver data to the second.
3. Remove one of two subscriptions to the adapter. Discovery remains active. After removing the last subscription, check that discovery stops and the exchange table is cleared.
4. Distinguish a startup error from normal cancellation. In the first case, the screen sees `Failed`. In the second, the stop command restores `Idle`.
