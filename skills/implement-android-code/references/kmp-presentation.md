# Shared transitions and native ViewModels

When preparing an app for a second platform, identify which decisions must be consistent across clients. Trace what happens when the user edits a value locally, an operation returns a response, and the user leaves the screen. Separate transition rules from the way each platform observes state and manages subscription lifetimes.

If both platforms already use a single state owner, keep it as long as it meets the requirements. When you need native ViewModels with shared rules, move transitions and the code that runs operations into KMP. The example below shows this option. For one screen, tracing its flow is enough. For the entire app, also check the root state, shared scenarios, dependency graph, factories, and tests.

## Platform boundary

- Keep plain state models, input events, operation results, effects, reducers, and actors in `commonMain`. You must be able to verify transition rules without Android, SwiftUI, or a real ViewModel.
- The native ViewModel holds observable state and controls how long work for the screen runs. It receives the Actor through the project’s dependency injection mechanism, creates a Reducer with access to the ViewModel’s state and scope, and forwards each event with a single call. The Reducer checks events and decides when to start work. Repeating this short setup on the second platform is acceptable.
- Scope dependencies according to the data they retain. If the component that runs an operation stores its ID, check retries in one screen instance and behavior with two different instances. Extract route arguments in the native factory and pass them as typed values. For shared resources, check whether creation and publication are atomic and how long references are retained.
- On Android, check how different entry points obtain dependencies. Casting `application` directly to the app’s concrete class ties consumers to a specific manifest configuration and can break when tests replace the Application. Use an available DI entry point or a typed factory. If the graph lives for the entire process, retain only the application context.
- On Android, the ViewModel provides `MutableStateFlow` with read-only public access through `StateFlow`, along with `viewModelScope`. In SwiftUI, a property of a native `@Observable` model with changes isolated to the main actor can fulfill the same contract. Check how the platform supports synchronous reads, writes, and cancellation. Do not claim the Swift bridge is ready solely because the Kotlin code compiles.
- Move lifecycle dependencies, SavedState, the native factory, and adapters along with their consumers. Check the shared module’s dependencies after moving the last consumer. Do not add a shared ViewModel base class just to avoid repeating a few lines of setup.

## How an event flows through the system

`View → ViewModel → Reducer → [Actor → Reducer] → ViewModel state → View`

1. The screen turns a gesture or lifecycle event into an input `Event`. Pass the data the user saw at the time of the action. If it can become stale, check that it is still current when processing the event. The ViewModel delegates with `onEvent(event) = reducer(event)`.
2. In `reduce(event: Event)`, check whether the event applies, the action is available, and the input is complete. A local transition, such as dismissing a message, ends here. To start work, explicitly call `act(event)` or pass an immutable snapshot when the request depends on editable data. The method returns `Unit`. Do not encode the decision in an `Event?`, a comparison of snapshots, or a mandatory `Command`.
3. The Actor checks business rules and interacts with dependencies inside a cold `Flow`. Each accepted request gets a separate stream of zero or more `InternalEvent` values. The Actor neither holds the screen’s ViewState nor reads the ViewModel.
4. `onResult(request, result)` applies each emission to a fresh snapshot or sets an effect. The chain ends here. Do not call `act`, `reduce`, or `onEvent` again when handling a result. Further work for the same request stays inside its stream. The next user or platform action starts a new sequence. If a message must survive a period without a subscriber, retain the effect until the UI confirms that it displayed the message.

Check for indirect ways of starting work as well. If an operation waits for a dependency to become ready, put the wait in the operation’s own stream. The operation has a single lifetime from the start of the wait to completion. Canceling the request must also cancel the wait. If the screen observes the dependency itself, its subscription remains independent. Do not store a pending command, callback, or `CompletableDeferred` in the reducer to unblock the next request from `onResult`.

### State access

Preserve type safety for the state. Keep the marker interfaces for inputs and results independent. If the platforms already send a common `Event`, keep that input and a single `Actor` contract for different requests. The reducer checks the event type. Repeat the check in the component that runs the operation only to select an operation or protect its own contract. An extra type parameter is justified when it actually prevents an invalid call by a consumer. Put each independent contract in its own file.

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

Place the state storage adapter alongside the platform utilities. Each retry of an atomic update checks the condition again. Do not launch coroutines, perform I/O, log messages, or register deferred calls inside the transformation. Suppose the first attempt passed the check but another thread locked input before the write. The retry must return `false` and no work may start.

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

### Ordering, load, and cancellation

Atomically replacing a snapshot and ordering different events solve separate problems. If the owner already processes transitions sequentially, use that mechanism. When concurrent inputs and results must be ordered, serialize short transitions in the reducer. A long-running subscription must leave the reducer free to accept new input.

| Operation property | How to handle it |
|---|---|
| The operation cannot start again while a request is in progress | Mark the operation as busy with `updateIf` and call `act` only after a successful update. Check that the operation becomes available again on failure. |
| The user can keep typing | Pass a snapshot and match the response to the submitted revision. Preserve later edits. |
| A new request makes the previous one obsolete | Limit `collectLatest` to this group of requests. Account for results already queued and external operations already performed. |
| Every accepted action matters | Guarantee delivery and the required order. Decide separately whether the operation must continue after the user leaves the screen. |
| Sources are independent | Separate subscription lifetimes. Parallel work is acceptable when the results can be applied independently. |

The following example uses a bounded queue for nonblocking input when the caller can handle rejection. The owner provides a positive capacity and a rejection handler. For input that must be delivered, choose a suspending send or another mechanism that guarantees delivery. The size of the transition queue alone places no limit on concurrent operations.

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

Input enters the queue before any state changes. In diagnostics, distinguish a full queue from a closed one. Do not log event contents. The result of an accepted operation waits for space using `send`. Otherwise, the screen could remain in a loading state. When the owner shuts down, it cancels collection and any waiting senders. For interchangeable requests, call `collectResults` directly inside `collectLatest`. Calling `act` there would start work in another scope and break cancellation.

### Refreshing data

Distinguish model creation, the screen becoming visible, a new subscriber, and an explicit user request. They happen for different reasons and at different frequencies. Choose triggers based on how fresh the data needs to be and what a request costs. For a one-time refresh, send an event and make one request. For a subscription to changing data, define when observation starts and ends. Polling requires a reason, an interval, and a stopping condition. Do not use the subscriber count as a substitute for these decisions.

When refreshing, check what the user sees before the first response, after an empty response, while reloading, and on failure. Examine overlapping triggers and what happens to data already on screen. Do not infer the visible state from the initial value of the stream alone.

### Errors

Handle expected failures in the component that runs the operation. Propagate coroutine cancellation and fatal errors. For diagnostics, pass the original exception and a lazy message of type `() -> String` all the way to the logger. If the handler needs the cause, preserve the same exception instance in the internal result. Expose a safe error category in observable state.

Two features can perform the same operation through different platform implementations. When the input, error handling, and result are identical, extract that logic into a shared handler that depends on a contract. Each screen still decides when the action is available and how to display feedback.

## Checking the boundary

Send events through the public entry point. With a controllable Actor, check a local action that starts no work, the agreed policy for repeated requests, multiple results, and an independent operation during a subscription. Simulate a retry of the atomic transformation in two cases. If the condition for starting work still holds, expect one start. If it no longer holds, expect none. For a bounded queue, check ordering, overflow behavior, delivery of a result that is already available once space opens up, and cancellation of the owner.

In a debug build, trace the Actor, platform adapter, and factory across several instances of one screen. When replacing a request, check cancellation during the wait and during the operation itself, cleanup of subscriptions, and handling of a late result. Compare the old and new entry points, including positional and named arguments, extension functions, and type visibility from another module. Identify all affected targets from the build configuration and compile their test sources as well. State which checks actually ran and what remains unverified.
