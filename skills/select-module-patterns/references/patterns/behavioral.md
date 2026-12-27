# Behavioral patterns

[All categories](catalog.md)

Follow a command, event, or state change from its source to the code that handles it. Use Strategy to switch between cache policies, State to vary behavior as an object changes state, and Observer to notify several subscribers of one change.

| Pattern | Scenario |
|---|---|
| [Chain of Responsibility](chain-of-responsibility.md) | A note must pass a sequence of checks before it can be sent. |
| [Command](command.md) | The user chooses a track now, but the playback queue editor adds it later. |
| [Iterator](iterator.md) | Two readers need to move through the same archive independently. |
| [Mediator](mediator.md) | Selecting an episode in a list should update the details panel. |
| [Memento](memento.md) | An editor saves a draft before an edit so the user can undo the change. |
| [Observer](observer.md) | A player notifies subscribers when an episode title changes. |
| [State](state.md) | The same button starts or pauses playback depending on the player’s current state. |
| [Strategy](strategy.md) | A repository takes a network client, a local database client, and a cache policy in its constructor. |
| [Template Method](template-method.md) | A note importer always trims leading and trailing whitespace before decoding the input. |
| [Visitor](visitor.md) | A document editor needs to format both text and numeric cells for a preview. |
