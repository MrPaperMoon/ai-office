# Notes module

This is a proposal for the [Pin command](../docs/features/pin-note.md#pseudocode). The operations have yet to be implemented. The module maintains the order of pinned notes [within a local session](../docs/requirements.md#scope) and provides the message after each action.

## Notes session

The public Pin operation takes one selected note. The caller receives a snapshot of the pinned notes in order and the text to display. A future check of the command’s behavior can use this same operation.

The session maintains the current order across successive calls. On each call, it passes the order and the note to the [rule](#pinning-rule). From the [decision](#model-types) it receives, the session stores the snapshot as the current order and passes the outcome to [message selection](#message-selection). When the operation finishes, the session order matches the returned snapshot. Later commands leave earlier snapshots unchanged.

## Pinning rule

The internal Decide operation takes the current order and the selected note. It returns the decision described in [step 2](../docs/features/pin-note.md#pseudocode). It determines the branch and the new order. Identical inputs yield the same decision and leave the original snapshot intact. Only the session calls this operation.

## Message selection

The internal Select message operation takes only the outcome of the current command from the session and returns the exact text the criterion specifies. [C1](../docs/requirements.md#c1) covers an addition, [C2](../docs/requirements.md#c2) a repeat, and [C3](../docs/requirements.md#c3) a full list. [Examples E3, E5, and E6](../docs/features/pin-note.md#relationships-between-operations) show why the final snapshot alone cannot determine the message.

## Model types

A note represents a particular existing note. A snapshot captures an ordered list of notes. An internal decision contains the snapshot after the command and one of three [outcomes](#message-selection). The public result contains the snapshot and the message.
