# Behavioral patterns

[All categories](catalog.md)

Trace a command, event, or state change from its source to its recipient. For example, Strategy suits interchangeable cache read policies, State suits behavior that depends on internal state transitions, and Observer suits multiple subscribers.

| Pattern | Scenario |
|---|---|
| [Chain of Responsibility](chain-of-responsibility.md) | Several rules check the text of a note in sequence before it is sent. |
| [Command](command.md) | The playback queue editor defers adding a track. |
| [Iterator](iterator.md) | An archive contains several entries. |
| [Mediator](mediator.md) | Selecting an episode in a list must update the details panel. |
| [Memento](memento.md) | An editor saves the current draft before an edit. |
| [Observer](observer.md) | A player notifies subscribers when an episode title changes. |
| [State](state.md) | The same button starts or pauses playback depending on the player’s current mode. |
| [Strategy](strategy.md) | A repository receives a network client, a local database client, and a cache policy through its constructor. |
| [Template Method](template-method.md) | A note importer always trims leading and trailing whitespace and then decodes the value. |
| [Visitor](visitor.md) | A document editor contains text and numeric cells. |
