# Sharing state transitions across native ViewModels with Kotlin Multiplatform

When adding a second platform to an app, identify which decisions must be the same on both platforms. Trace a local edit, a request and its response, and what happens when the user leaves the screen. Separate the rules for changing state from how each platform observes it and manages subscriptions.

If both platforms already share a state owner that meets the requirements, keep it. The design below is for apps that need native ViewModels but share transition rules and the code that runs operations in KMP. For a single screen, trace just that screen’s event flow. For an app-wide change, also inspect state at the root of the app, shared use cases, the dependency graph, factories, and tests.

## Decide what belongs on each platform

- Keep plain state models, input events, results, effects, reducers, and actors in `commonMain`. You should be able to test state transitions without Android, SwiftUI, or a real ViewModel.
- The native ViewModel owns the observable state and the lifetime of work scoped to the screen. Inject the Actor using the project’s existing DI mechanism. Create a Reducer with access to the ViewModel’s state and coroutine scope, then forward each event in a single call. The Reducer validates the event and decides whether to start work. It is fine to repeat these few lines of setup on the second platform.
- Scope each dependency according to the data it retains. If an operation handler holds a request ID, test retries on one screen instance as well as requests from two separate instances. Extract navigation arguments in the native factory and pass them on as typed values. For shared resources, check that creation and publication are atomic and find out how long each reference is held.
- On Android, trace how each entry point obtains its dependencies. Casting `application` to the app’s concrete Application class ties callers to a particular manifest configuration. That cast can fail when tests substitute another Application. Use an existing DI entry point or a typed factory. If the graph lives for the lifetime of the process, retain only the application context.
- On Android, keep a `MutableStateFlow` in the ViewModel, expose it as a read-only `StateFlow`, and run screen work in `viewModelScope`. In SwiftUI, a property on a native `@Observable` model can serve the same purpose, with mutations isolated to the main actor. Verify synchronous reads, writes, and cancellation on the platform itself. Compiling Kotlin alone does not establish that the Swift bridge works.
- Move lifecycle and SavedState dependencies, native factories, and adapters with the code that uses them. Check the shared module’s dependencies again after moving the last consumer. A few repeated lines of setup do not justify introducing a shared ViewModel base class.

## Follow one event from the UI back to the UI

`View → ViewModel → Reducer → [Actor → Reducer] → ViewModel state → View`

1. The screen turns a gesture or lifecycle callback into an `Event`. Include the data the user saw when they acted. If that data can go stale, check it again when processing the event. The ViewModel delegates directly with `onEvent(event) = reducer(event)`.
2. In `reduce(event: Event)`, check whether the event applies to the current state, the action is available, and the input is complete. A local change such as dismissing a message ends here. To start work, call `act(event)` explicitly. If a request depends on data the user can edit, pass an immutable snapshot. The reducer method returns `Unit`. Do not signal that work should start by returning an `Event?`, comparing snapshots, or requiring a `Command` for every event.
3. The Actor checks business rules and calls its dependencies inside a cold `Flow`. Each accepted request gets its own flow, which emits zero or more `InternalEvent` values. The Actor neither stores the screen’s ViewState nor reads from the ViewModel.
4. In `onResult(request, result)`, apply each emission to the latest state or set a UI effect. End the chain there. Do not call `act`, `reduce`, or `onEvent` again from the result handler. Any follow-up work for this request belongs in the same flow. The next user action or platform event starts a new sequence. If a message must survive a gap in subscriptions, retain the effect until the UI acknowledges displaying it.

Watch for work started indirectly from a result handler. If a request depends on a resource becoming ready, wait inside that request’s flow. The wait and the operation then share a lifetime, so canceling the request also cancels the wait. The screen can observe the same resource through an independent subscription. Do not keep a pending command, callback, or `CompletableDeferred` in the reducer to release a waiting request from `onResult`.

### Give the reducer typed access to state

Keep state access generic over the state type. Use separate marker interfaces for inputs and results. If the platforms already send a common `Event`, keep that entry point and one `Actor` contract for the different requests. Check the event type in the reducer. Repeat that check in the Actor only to select the operation or enforce the Actor’s own contract. Add a type parameter only when it prevents a caller from making an invalid call. Put each independent contract in its own file.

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

Keep the state adapter alongside the platform utilities. An atomic update can retry its transformation. Recheck the condition on every attempt and keep the transformation free of side effects, including launching coroutines, doing I/O, logging, and registering callbacks for later. Suppose the first attempt passes the check and another thread disables input before the write commits. The retry must return `false` and the operation must never start.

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

### Event ordering, backpressure, and cancellation

Replacing a snapshot atomically does not determine the order in which different events are handled. If the state owner already runs transitions one at a time, use that mechanism. Otherwise, when concurrent inputs and results require ordering, serialize the short state transitions in the reducer. A long-lived subscription must leave the reducer free to accept new input.

| Requirement | How to handle it |
|---|---|
| A second request is forbidden while the first is in flight | Mark the operation as busy with `updateIf`. Call `act` only if the update succeeds. Check that the user can try again after a failure. |
| The user can keep typing | Send a snapshot, match the response to the submitted revision, and preserve edits made since submission. |
| A new request supersedes the previous one | Apply `collectLatest` only to this group of requests. Account for results already in the queue and external side effects that have already occurred. |
| Every accepted action matters | Guarantee delivery and the required order. Decide separately whether the operation must continue after the user leaves the screen. |
| Event sources are independent | Give each subscription its own lifetime. Operations can run concurrently if you can apply their results independently. |

This example uses a bounded queue and a nonblocking send for callers that can handle rejection. The owner supplies a positive capacity and a rejection handler. When every input must be delivered, use a suspending send or another mechanism that guarantees delivery. Limiting the number of queued transitions does not limit how many operations can run concurrently.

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

Queue the input before changing state. In diagnostics, distinguish a full queue from a closed one and omit the event payload. Once an operation has been accepted, use `send` to wait for room to deliver its result. Dropping that result could leave the screen stuck in a loading state. Canceling the owner stops collection and cancels suspended senders. When a new request supersedes an older one, call `collectResults` directly inside `collectLatest`. Calling `act` there would launch work in a separate scope, so canceling the previous collection would no longer cancel that work.

### Choose when to refresh

Creating a model, showing a screen, gaining a subscriber, and receiving a refresh request from the user are distinct events. They occur for different reasons and at different rates. Choose refresh triggers based on the required freshness and the cost of a request. For a one-time refresh, send an event and make one request. For a live subscription, define when to start and stop observing. For polling, justify the need, specify the interval, and define a stopping condition. Subscriber count alone cannot answer these questions.

Check what the user sees before the first response, after an empty response, during a refresh, and on failure. Trace what happens to data already on screen when several triggers overlap. The initial value of a flow alone tells you little about what the UI actually displays.

### Handle failures

Handle expected failures where the operation runs. Propagate coroutine cancellation and fatal errors. Pass the original exception and a lazy message of type `() -> String` all the way to the logger. If the result handler needs the cause, keep that same exception instance in the internal result. Expose only a safe error category in observable state.

Two features can perform the same operation through different platform implementations. When the input, error handling, and result are identical, extract that logic into a shared handler that depends on a contract. Each screen still decides when the action is available and how to display feedback.

## Test the boundary between shared and native code

Send events through the public entry point and use an Actor you can control in the test. Exercise a local action that starts no work, the agreed policy for repeated requests, a request that emits several results, and a separate operation while a subscription is active. Force an atomic update to retry. If the condition still holds on retry, the operation must start exactly once. If it no longer holds, the operation must never start. For a bounded queue, check ordering, overflow, delivery of a waiting result when capacity becomes available, and cancellation of the owner.

In a debug build, trace the Actor, platform adapter, and factory with several instances of the same screen. Supersede one request with another, first while the original is waiting and then while it is running. Check cancellation, subscription cleanup, and handling of late results. Compare the old and new entry points, including positional and named arguments, extension functions, and type visibility across modules. Identify every affected target in the build configuration and compile the test sources for those targets too. Report which checks actually ran and what remains unverified.
