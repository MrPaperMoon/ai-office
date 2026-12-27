# Important notes

This sample project shows how a user pins important notes in a local session and gets feedback after each command.

The current feature is [Pin](docs/features/pin-note.md). Its [status and next step](docs/features/pin-note.md#status) are recorded alongside the feature description.

## How the rule works

1. The [requirements](docs/requirements.md) define the scope and three acceptance criteria. The [six BDD examples](docs/requirements.md#bdd-examples) specify the expected message and note order for each action.
2. The [command model](docs/features/pin-note.md#command-model) and [pseudocode](docs/features/pin-note.md#pseudocode) show which branch applies to each example.
3. The [notes module](notes/README.md) describes the proposed operations. The [relationships between operations](docs/features/pin-note.md#relationships-between-operations) show which operation maintains the order, which determines the outcome, and which selects the message.
4. The [manual walkthrough](docs/features/pin-note.md#manual-walkthrough) shows the result of each example and two errors you can catch independently by checking the message and the order.
