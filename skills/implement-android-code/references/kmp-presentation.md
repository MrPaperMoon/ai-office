# Shared state transitions and native ViewModels

When adding a second platform to an app, identify which decisions must be consistent across clients. Trace a local edit, a request and its response, and what happens when the user leaves the screen. Separate the state transition rules from the way each platform observes state and manages subscription lifetimes.

Keep an existing shared state owner if it meets both platforms’ requirements. If each platform needs its own native ViewModel, you can still share state transitions and operation execution in Kotlin Multiplatform (KMP), as shown below. For a change to one screen, trace that screen’s event flow. For an app-wide change, also inspect the app’s root state, shared use cases, dependency graph, factories, and tests.

## The platform boundary

- Keep plain state models, input events, operation results, effects, reducers, and actors in `commonMain`. You should be able to verify state transitions without Android, SwiftUI, or a real ViewModel.
- The native ViewModel owns the observable UI state and the lifetime of screen-level work. Inject the `Actor` through the project’s existing dependency injection mechanism. Create the reducer with access to the ViewModel’s state and coroutine scope. Forward each event in a single call. The reducer validates the event and decides whether to start an operation. You can repeat this small amount of setup on the second platform.
- Scope each dependency according to the data it retains. If an operation handler holds a request ID, check retries on one screen instance and requests from two different instances. Read navigation arguments in the native factory and pass them to the shared code as typed values. For shared resources, verify that creation and publication are atomic and check how long each reference is retained.
- On Android, trace how each entry point obtains its dependencies. Casting `application` to a specific `Application` subclass couples callers to the manifest configuration. The cast can fail when a test substitutes a different `Application`. Use an existing DI entry point or a typed factory. A graph scoped to the process should retain only the application context.
- On Android, keep a `MutableStateFlow` in the `ViewModel`, expose it as a read-only `StateFlow`, and run screen-level work in `viewModelScope`. In SwiftUI, a property on a native `@Observable` model can implement the same contract, with mutations isolated to the main actor. Verify synchronous reads, writes, and cancellation on the target platform. A successful Kotlin build alone cannot verify the Swift bridge.
- Move lifecycle and `SavedState` dependencies, native factories, and adapters with their consumers. Check the dependencies of the shared module after moving the last consumer. A few repeated lines of setup do not justify introducing a shared ViewModel base class.

## How an event flows through the system

`View → ViewModel → Reducer → [Actor → Reducer] → ViewModel state → View`

1. The screen maps a gesture or lifecycle callback to an `Event`. Include the data the user saw when they acted. If the data can go stale, recheck it when processing the event. The ViewModel delegates the event directly with `onEvent(event) = reducer(event)`.
2. In `reduce(event: Event)`, check whether the event applies to the current state, the action is available, and the input is complete. A local transition, such as dismissing a message, ends here. To start an operation, call `act(event)` explicitly. If the request depends on editable data, pass an immutable snapshot. The method returns `Unit`. Avoid signaling that work should start by returning an `Event?`, comparing snapshots, or requiring a `Command` for every event.
3. The `Actor` checks business rules and calls its dependencies inside a cold `Flow`. Each accepted request gets its own flow, which emits zero or more `InternalEvent` values. The `Actor` neither stores the screen’s `ViewState` nor reads from the ViewModel.
4. In `onResult(request, result)`, apply each emission to the latest state snapshot or set a UI effect. End the chain here. Do not call `act`, `reduce`, or `onEvent` from the result handler. Keep all follow-up work for this request inside the same flow. The next user action or platform event starts a new sequence. If a message must survive a period with no subscribers, retain the effect until the UI acknowledges displaying it.

Check for indirect calls that start work from a result handler. If a request depends on a resource becoming available, wait inside that request’s flow. The wait and the operation then share a lifetime, so canceling the request also cancels the wait. The screen can observe the resource independently. Avoid storing a pending command, callback, or `CompletableDeferred` in the reducer to unblock another request from `onResult`.

### Access to state

Parameterize `StateAccess<S>` by the state type. Use separate marker interfaces for inputs and results. If the platforms already send a common `Event`, keep that entry point and one `Actor` contract for the different requests. Check the event type in the reducer. Repeat the check in the actor only to select an operation or enforce the actor’s own contract. Introduce another type parameter only if it rules out an invalid call by a consumer. Define each independent contract in its own file.

```kotlin
interface Event
interface InternalEvent

fun interface Actor {
    fun act(event: Event): Flow<InternalEvent>
}

fun interface Provider<out D> : () -> D

/** Reads the native owner's snapshot. Only a committed update may trigger work. */
class StateAccess<S>(
    private val read: () -> S,
    internal val updateIf: (condition: (S) -> Boolean, transform: (S) -> S) -> Boolean,
) : Provider<S> {
    override fun invoke(): S = read()

    internal fun update(transform: (S) -> S) {
        updateIf({ true }, transform)
    }
}
```

Keep the state adapter alongside the platform utilities. `MutableStateFlow.update` can evaluate its transformation more than once. Recheck the condition on every attempt. Keep the transformation free of side effects, including coroutine launches, I/O, logging, and callback registration. Suppose the first attempt passes the check, but another thread disables input before the write commits. On retry, `updateIf` must return `false` and the operation must never start.

```kotlin
internal fun <S> MutableStateFlow<S>.asStateAccess(): StateAccess<S> =
    StateAccess(read = { value }, updateIf = ::updateIf)

internal fun <S> MutableStateFlow<S>.updateIf(
    condition: (S) -> Boolean,
    transform: (S) -> S,
): Boolean {
    update { current ->
        if (!condition(current)) return false
        transform(current)
    }
    return true
}
```

### Event ordering, load management, and cancellation

An atomic state update protects one snapshot. Ordering transitions from different events is a separate concern. If the state owner already processes transitions one at a time, use that mechanism. When concurrent inputs and results require ordering, serialize the short state transitions in the reducer. Keep long-lived subscriptions from blocking new input.

| Operation characteristic | How to choose a handling strategy |
|---|---|
| A second request is forbidden while the first is in flight | Mark the operation as busy with `updateIf`. Call `act` only if the update succeeds. Verify that a failure allows the user to retry. |
| The user can keep typing | Send a snapshot, match the response to the submitted revision, and preserve edits made since submission. |
| A new request supersedes the previous one | Apply `collectLatest` only to this group of requests. Account for results already in the queue and external side effects that have already occurred. |
| Every accepted action matters | Guarantee delivery and the required order. Decide separately whether the operation must continue after the user leaves the screen. |
| Event sources are independent | Give each subscription its own lifetime. Operations can run concurrently if you can apply their results independently. |

The following `EventReducer` uses a bounded `Channel` and `trySend` for nonblocking input. The owner supplies a positive capacity and an `onRejected` handler. Use this approach when the caller can handle rejection. When every input must be delivered, use a suspending send or another mechanism that guarantees delivery. The capacity limits queued transitions. It does not bound the number of operations in flight.

```kotlin
abstract class EventReducer<S>(
    protected val state: StateAccess<S>,
    private val actor: Actor,
    private val scope: CoroutineScope,
    capacity: Int,
    private val onRejected: (event: Event, closed: Boolean) -> Unit,
) {
    private val events: Channel<() -> Unit>

    init {
        require(capacity in 1 until Channel.UNLIMITED)
        events = Channel(capacity)
        scope.launch {
            for (handle in events) {
                ensureActive()
                handle()
            }
        }.invokeOnCompletion { events.cancel() }
    }

    operator fun invoke(event: Event) {
        val admission = events.trySend { reduce(event) }
        if (admission.isFailure) onRejected(event, admission.isClosed)
    }

    protected abstract fun reduce(event: Event)

    protected fun act(event: Event) {
        scope.launch { collectResults(event) }
    }

    protected suspend fun collectResults(request: Event) {
        actor.act(request).collect { result ->
            events.send { onResult(request, result) }
        }
    }

    protected abstract fun onResult(request: Event, result: InternalEvent)
}
```

Enqueue each input before changing state. In diagnostics, distinguish a full queue from a closed one and omit the event payload. For an accepted operation, `send` suspends until there is room for the result. Dropping that result could leave the screen in a loading state. Canceling the owner’s scope stops collection and cancels suspended senders. When a new request supersedes an earlier one, call `collectResults` directly inside `collectLatest`. Calling `act` there would launch collection in the owner’s scope, outside the action that `collectLatest` cancels.

### Refreshing data

Creating a model, making a screen visible, adding a subscriber, and receiving a refresh request from the user are distinct events. They occur for different reasons and at different rates. Choose refresh triggers based on the required freshness and the cost of each request. For a one-time refresh, send an event and make one request. For a live subscription, specify when to start and stop observing. For polling, justify the need, specify the interval, and define a stopping condition. Subscriber count alone cannot determine this policy.

Check what the user sees before the first response, after an empty response, during a refresh, and on failure. Trace what happens to data already on screen when several triggers overlap. The initial value of a flow alone cannot tell you what the UI displays.

### Errors

Handle expected failures in the `Actor`. Propagate coroutine cancellation and fatal errors. Pass the original exception and a lazy message of type `() -> String` all the way to the logger. If the result handler needs the cause, preserve the same exception instance in the internal result. Expose only a safe error category in observable UI state.

Two features can perform the same operation through different platform implementations. When the input, error handling, and result are identical, extract the common logic into a shared handler that depends on a contract. Each screen still decides when the action is available and how to display feedback.

## Verifying the platform boundary

Send events through the public entry point and use an `Actor` whose emissions you control. Check a local action that starts no work, the agreed policy for repeated requests, a request that emits several results, and an independent operation while a subscription is active. Force an atomic update to retry. If the condition still holds on retry, the operation must start exactly once. If it no longer holds, the operation must never start. For a bounded queue, check ordering, overflow, delivery of a waiting result when capacity becomes available, and cancellation of the owner.

In a debug build, trace the `Actor`, platform adapter, and factory with several instances of the same screen. Replace a request while it is waiting, then repeat while it is running. Check cancellation, subscription cleanup, and handling of late results in both cases. Compare the old and new entry points, including positional and named arguments, extension functions, and type visibility across modules. Identify every affected target in the build configuration and compile the test sources for those targets as well. Report which checks ran and what remains unverified.
