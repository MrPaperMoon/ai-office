# Presentation layer — pattern selection criteria

## How to choose

1. Start with a confirmed acceptance criterion. Identify the event sources, who owns each piece of state, which transitions depend on event order, and what must survive screen recreation. Find out where dependencies are created and how long they and their subscriptions live.
2. Consider keeping state local to the screen, using unidirectional data flow (UDF) with a state holder, or adopting MVVM or MVI. In this guide, use MVC and MVP only to describe existing code.
3. Compare the trade-offs using a scenario from the requirements. Count the state owners, contracts, transitions, and subscriptions you would need to coordinate. If several designs meet the requirements and none has a clear advantage, choose the simpler one. If the simplest design fails an acceptance criterion, show the sequence of events that justifies a more complex approach.
4. Name your choice and its closest viable alternative. Explain what you gain and what it costs. Trace an event through to the next state and describe how to verify the result.

## Overview of the options

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| Monolithic screen | The interaction and the code that renders it live in one place, with little glue code. | Coupling the screen to widgets, business rules, and specific services makes it hard to replace or reuse one piece of logic or give it a different lifetime. Eagerly creating services, caches, and subscriptions can slow startup and consume memory before first use. Check when those objects are actually created. | A starting point for local behavior with simple state and no expensive dependencies. |
| MVC | You can test the Model separately and display its data in several Views. Input handling and rendering can change independently. | Each View depends on the Model’s contract. Views may duplicate rendering logic, and you need to trace how each handles change notifications. | Splits a monolithic screen into a model, a view that renders it, and a controller that handles input. |
| MVP (Passive View) | The Presenter decides what to display. Use a test double for the View to check how the Presenter responds to input, data, and errors. | The View needs more update methods as the screen grows. Manage how long the Presenter holds a reference to the View and restore the current display when the View reattaches. | Moves responsibility for coordinating updates from the MVC View into the Presenter. |
| MVVM | The View renders the latest state from the ViewModel. You can test data mapping and action handling without widgets. If the ViewModel survives recreation, the new View can read the current snapshot. | Independent updates can leave related fields out of sync. If several components write state, define who can change it and when. Persist the data you need to restore after process death. | In Passive View MVP the Presenter issues update commands. In MVVM the View reads screen state. |
| MVI | Processing events one at a time through a reducer can produce a consistent `ViewState` from several asynchronous sources. You can test a transition given the previous state and an event. | Model events and effects, match responses to requests, and define how to handle cancellation and stale results. | Brings state transitions that separate MVVM handlers might perform into a single path. You can implement it inside a ViewModel. |
| UDF | It is clear who owns each state change. You can test UI components by passing in data and fake event handlers. | Passing state and callbacks through a deep UI tree adds parameters. You still need to decide how to coordinate concurrent updates and effects. | State flows down to the UI and events flow back to the owner. This principle underlies MVI and works with MVVM. Values and callbacks suffice for a simple interaction. |

A screen can manage a local flag that shows or hides a hint. If an input field and its preview must show the same draft, start with UDF and a shared state owner. If that owner must survive view recreation, consider MVVM with UDF. [UI architecture in Compose](https://developer.android.com/develop/ui/compose/architecture)

When analyzing existing MVC code, use [Observer](patterns/observer.md) if the model notifies multiple views of changes.

## When is a reducer needed to keep state in sync?

When user input overlaps a load, a cache update, or a background event, identify which fields of `ViewState` must change together. On a cart screen, the delivery address, total, and recalculation status must all refer to the same cart version. Change the address and let the calculation for the previous address finish last. Verify that the screen never presents the old total as the price for the new address.

In a design that uses a reducer, UI events and the results of asynchronous operations go to a single state owner. For each event, the owner applies `current state + event → new ViewState` and publishes all related fields in a single snapshot. The reducer computes the next state. The event handler processes events one at a time. A version or request ID check tells you whether a response still applies. If a single late response is the only risk, cancellation or an ID check in the ViewModel may suffice. A reducer earns its place when several transitions interact and it is easier to express and test their rules together. [Reducer example with multiple event streams](https://hannesdorfmann.com/android/mosby3-mvi-3/)

If event order affects a business invariant that spans more than one screen, consider `actor + use_cases` as described in the [domain layer guidelines](domain.md). The actor coordinates changes to shared business state. The reducer keeps the fields shown on screen consistent. If you need both, specify what to verify in the business state and what the user should see.
