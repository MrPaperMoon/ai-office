# Presentation layer — pattern selection criteria

## How to choose

1. Start with a confirmed acceptance criterion. Identify the event sources and the owner of each piece of state. Determine which transitions depend on event order and which state must survive screen recreation. Check where the application creates dependencies and how long those dependencies and their subscriptions remain active.
2. Consider a screen that manages its own state, unidirectional data flow (UDF) with a state holder, MVVM, and MVI. In this guide, use MVC and MVP only to describe existing implementations.
3. Compare the designs using a scenario from the requirements specification. If several designs meet the requirements but their benefits and costs point to different choices, choose the simpler one. Estimate how many state owners, contracts, transitions, and subscriptions the design must coordinate. If a simpler design violates a criterion, show the sequence of events that justifies the additional complexity.
4. Identify your choice and its closest viable alternative. Explain the benefits and costs. Trace an event through the transition to the next UI state and describe a check with an observable outcome.

<a name="знания-о-вариантах"></a>

## Overview of the options

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| Monolithic screen | Interaction logic and rendering share one implementation, with little coordination code. | The screen depends directly on widgets, business rules, and concrete services. This makes individual operations hard to substitute, reuse, or run with a different lifetime. Eager initialization of services, caches, and subscriptions consumes memory and can delay startup before the screen needs them. Check when the screen actually creates these objects. | A starting point for behavior confined to one screen with simple state and no expensive dependencies. |
| MVC | You can test the Model in isolation and display its data in several Views. Input handling and rendering can evolve independently. | Each View depends on the Model’s contract. Views can duplicate rendering logic, and you need to trace how each View handles change notifications. | Divides a monolithic screen into a Model, a View that renders the data, and a Controller that handles input. |
| MVP (Passive View) | The Presenter decides what to display. A test double for the View lets you verify how the Presenter handles user input, incoming data, and errors. | The View’s command interface grows. Manage the lifetime of the Presenter’s reference to the View and restore the current display when the View reattaches. | Compared with MVC, Passive View MVP centralizes UI update coordination in the Presenter. |
| MVVM | The View renders the latest state exposed by the ViewModel. You can test data mapping and action handling independently of widgets. If the ViewModel survives recreation, the new View can read the current snapshot. | Independent updates to related fields can produce an inconsistent snapshot. With multiple writers, specify which components can update state and when. If state must survive process death, explicitly save the data needed to restore it. | In Passive View MVP, the Presenter issues commands to update the View. In MVVM, the View reads the screen state exposed by the ViewModel. |
| MVI | Processing events sequentially through a reducer can produce a consistent `ViewState` from several asynchronous sources. You can verify a transition given the previous state and an event. | Model events and effects, correlate responses with requests, and define how to handle cancellation and stale results. | Routes state transitions through a single path, compared with independent handlers in MVVM. You can implement this path inside a ViewModel. |
| UDF | The direction of data flow makes state ownership explicit. You can test UI components with supplied state and test doubles for event handlers. | Passing state and callbacks down a deep UI tree adds parameters. The design still needs rules for concurrent updates and effects. | State flows down to the UI, and events flow back to the state holder. This principle underlies MVI and is compatible with MVVM. Values and callbacks suffice for a simple interaction. |

A monolithic screen can keep a local flag that controls whether a hint is visible. If an input field and a preview must display the same draft, start with UDF and a shared state holder. If that state holder must survive recreation of the view, consider MVVM with UDF. [UI architecture in Compose](https://developer.android.com/develop/ui/compose/architecture)

When analyzing an existing MVC implementation, use [Observer](patterns/observer.md) if the Model notifies multiple Views of changes.

## When is a reducer needed to keep state in sync?

When user input, loading, cache updates, or background events overlap, identify which fields of `ViewState` must describe the same snapshot. For example, on a cart screen, the address, total, and recalculation status must all refer to the same cart version. After an address change, verify that a response for the old address does not cause the screen to display the old total as current.

In a design with a reducer, UI events and asynchronous operation results go to one state holder. For each event, the holder applies `current state + event → new ViewState` and publishes the related fields in a single snapshot. The reducer computes the next state. The event handler serializes transitions. A version or request ID check determines whether a result still applies. If the only risk is one late response, cancellation or a request ID check in the ViewModel may suffice. Use a reducer when the rules for several interacting transitions are easier to express and verify together. [Reducer example with multiple event streams](https://hannesdorfmann.com/android/mosby3-mvi-3/)

If event order affects a business invariant beyond the scope of one screen, consider `actor + use_cases` as described in the [domain layer guidelines](domain.md). The actor coordinates updates to shared business state. The reducer keeps the UI snapshot consistent. If the design requires both, specify the expected business state and the expected result on screen.
