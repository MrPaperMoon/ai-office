# Behavioral patterns

[All groups](catalog.md)

Trace a command, event, or state change from its source to its recipient. For example, use Strategy for interchangeable cache read policies, State for behavior governed by internal state transitions, and Observer for multiple subscribers.

| Pattern | Scenario |
|---|---|
| [Chain of Responsibility](chain-of-responsibility.md) | Several rules check the text of a note in sequence before it is sent. |
| [Command](command.md) | A playback queue editor defers adding a track. |
| [Iterator](iterator.md) | Several readers browse entries in an archive. |
| [Mediator](mediator.md) | Selecting an episode in a list should update the details panel. |
| [Memento](memento.md) | An editor saves the current draft before an edit. |
| [Observer](observer.md) | A player tells subscribers that an episode title has changed. |
| [State](state.md) | One player button starts or pauses playback depending on the current state. |
| [Strategy](strategy.md) | A repository receives a network client, a local database client, and a cache policy through its constructor. |
| [Template Method](template-method.md) | Importing a note always trims leading and trailing whitespace before decoding the value. |
| [Visitor](visitor.md) | A document editor contains text and numeric cells. |
