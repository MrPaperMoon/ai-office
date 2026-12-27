# Behavioral patterns

[All categories](catalog.md)

Trace a command, event, or state change from its source to the component that handles it. For example, use Strategy for interchangeable cache read policies, State for behavior that varies with an object’s internal state, and Observer to notify multiple subscribers of a change.

| Pattern | Scenario |
|---|---|
| [Chain of Responsibility](chain-of-responsibility.md) | Before sending a note, the editor validates its text against an ordered set of rules. |
| [Command](command.md) | The playback queue editor defers adding a track until the invoker executes the request. |
| [Iterator](iterator.md) | Readers need independent positions as they traverse the entries in an archive. |
| [Mediator](mediator.md) | Selecting an episode in a list must update the details panel. |
| [Memento](memento.md) | An editor saves a snapshot of the draft before an edit to support undo. |
| [Observer](observer.md) | A player notifies the screen and system panel when an episode title changes. |
| [State](state.md) | The same button starts or pauses playback depending on the player’s current mode. |
| [Strategy](strategy.md) | A repository receives a network client, a local database client, and a cache policy through its constructor. |
| [Template Method](template-method.md) | A note importer always trims leading and trailing whitespace before invoking the decoder. |
| [Visitor](visitor.md) | A document editor generates a preview from text and numeric cells. |
