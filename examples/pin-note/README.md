# Important notes

This sample project shows how a user pins important notes during a local session and receives feedback after each command.

The active feature is [Pin](docs/features/pin-note.md). Its [current status and next step](docs/features/pin-note.md#status) are recorded alongside the feature description.

## How the rule works

1. The [requirements](docs/requirements.md) define the scope and three acceptance criteria. The [six BDD examples](docs/requirements.md#bdd-examples) specify the expected message and note order for each action.
2. Follow the [command model](docs/features/pin-note.md#command-model) and [pseudocode](docs/features/pin-note.md#pseudocode) to see which condition determines the outcome in each example.
3. The [notes module](notes/README.md) describes the proposed operations. The [relationships between operations](docs/features/pin-note.md#relationships-between-operations) show who maintains the order, determines the outcome, and selects the message.
4. The [manual walkthrough](docs/features/pin-note.md#manual-walkthrough) traces all six examples. It shows how the list can be correct while the message is wrong, and vice versa.
