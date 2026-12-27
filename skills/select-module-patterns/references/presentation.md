# Choosing a presentation layer design

## How to choose

1. Start with a confirmed acceptance criterion. List the event sources, the owner of each piece of state, the transitions that depend on event order, and what must survive screen recreation. Identify where dependencies are created and how long they and their subscriptions live.
2. Consider a screen with local state, UDF with a state holder, MVVM, and MVI. In this guide, use MVC and MVP only to describe existing code.
3. Compare the benefits and costs using a scenario from the requirements. If several options meet the requirements and their tradeoffs pull in different directions, choose the simpler one. Estimate how many state owners, contracts, transitions, and subscriptions need coordination. If a simple option violates a criterion, show the specific scenario that justifies the extra complexity.
4. Name the chosen approach, its closest viable alternative, the benefit, and the cost. Trace the path from an event to the new state and identify a check with an observable outcome.

## Available approaches

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| Monolithic screen | Minimal glue code. The local interaction and its rendering are visible in one place. | The main cost is coupling. The screen knows about widgets, rules, and specific services. Individual pieces of logic are hard to replace, reuse, or run with a different lifetime. If the screen creates services, caches, and subscriptions on startup, they consume memory and time before first use. Check when the objects are actually created. | A starting point for local behavior with simple state and no expensive dependencies. |
| MVC | The model can be tested independently and displayed in several views. Input and rendering can change independently. | The View knows the model contract. Rendering logic can be duplicated across views, and notification handling needs to be traced. | Compared with a monolithic screen, MVC separates the model, rendering, and input handling. |
| MVP (Passive View) | You can check responses to input, data, and errors with a test double for the View. The Presenter decides what to display. | The View’s command interface grows. When the View reattaches, the current display must be restored and the lifetime of the reference managed. | Compared with MVC, the Presenter coordinates screen updates. |
| MVVM | The View displays the latest state from the ViewModel. Data mapping and action handling can be tested without widgets. A recreated View can obtain the current snapshot if the ViewModel survived. | Independent updates can produce an inconsistent snapshot. With several writers, define who can change the state and when. To survive process death, explicitly persist the necessary data. | Compared with Passive View MVP, MVVM exposes readable screen state in place of a protocol of update commands. |
| MVI | Processing events sequentially through a reducer can produce a consistent `ViewState` from several asynchronous processes. You can check each transition using the previous state and the event. | You must model events, effects, and how replies match requests. Define separate rules for cancellation and stale results. | Compared with MVVM with independent handlers, MVI provides a common path for state transitions. You can implement it inside a ViewModel. |
| UDF | The owner of state changes is clear. UI components can be tested with supplied data and stand-in handlers. | Passing state and callbacks through a deep tree adds parameters. Flow direction alone leaves concurrent updates and effects unresolved. | Captures a principle central to MVI and compatible with MVVM. State flows to the UI and events return to the owner. Values and callbacks are enough for a simple flow. |

A monolithic screen can work for a local flag that expands a hint. If an input field and a preview must show the same draft, start with UDF and a shared state owner. If the owner needs to survive view recreation, consider MVVM with UDF. [UI architecture in Compose](https://developer.android.com/develop/ui/compose/architecture)

When analyzing existing MVC code, use [Observer](patterns/observer.md) if the model notifies multiple views of changes.

## When a reducer helps coordinate updates

When user input, loading, cache updates, or background events overlap, identify the `ViewState` fields that must belong to one snapshot. On a cart screen, for example, the address, total, and recalculation status must all refer to the same cart version. Change the address and check that a late response for the previous address cannot show the old total as current.

With a reducer, UI events and the results of asynchronous operations reach one state owner. The owner applies the transition `current state + event → new ViewState` sequentially and publishes related fields in a single snapshot. The reducer computes the transition. The handler enforces ordering. A version or request ID check determines whether a result is current. For a single late response, cancellation or an ID check in the ViewModel may be enough. A reducer is justified when the rules for several interacting transitions are easier to express and check in one place. [Reducer example with several event streams](https://hannesdorfmann.com/android/mosby3-mvi-3/)

If event order affects a business invariant beyond one screen, consider `actor + use_cases` as described in the [domain guide](domain.md). The actor coordinates business state, and the reducer keeps the displayed snapshot consistent. If both mechanisms are needed, state both expected outcomes in the check.
