# Pinning notes

This sample follows the Pin command through a single local session. It shows how the user can tell whether a note was pinned, was already on the list, or could not be added because the list was full.

Start with the [Pin feature](docs/features/pin-note.md). Its [status and next step](docs/features/pin-note.md#status) explain where to resume development.

## How the rule works

1. The [requirements](docs/requirements.md) define the scope and three acceptance criteria. The [six BDD examples](docs/requirements.md#bdd-examples) specify the expected message and note order for each action.
2. Follow the [command model](docs/features/pin-note.md#command-model) and [pseudocode](docs/features/pin-note.md#pseudocode) to see which condition determines the outcome in each example.
3. The [notes module](notes/README.md) defines the proposed API. The [call flow](docs/features/pin-note.md#how-the-operations-work-together) shows how the session, the pinning rule, and the message function divide responsibility for storing the list, deciding the outcome, and displaying the right text.
4. The [manual walkthrough](docs/features/pin-note.md#manual-walkthrough) traces all six examples. It shows how the list can be correct while the message is wrong, and vice versa.
