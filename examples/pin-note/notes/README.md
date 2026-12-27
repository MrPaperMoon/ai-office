# Notes module

This module design for the [Pin command](../docs/features/pin-note.md#pseudocode) is awaiting implementation. The module owns the ordered list of pinned notes [for the duration of a local session](../docs/requirements.md#scope) and supplies a message for each command.

## Notes session

The public “Pin” operation takes one selected note. The caller receives an ordered snapshot of the pinned notes and a message to display. Future checks of the command’s behavior can use the same public operation.

The session retains the list between calls. It passes the current snapshot and selected note to the [pinning rule](#pinning-rule), which returns a [decision](#model-types). The session stores the resulting snapshot and passes the outcome to the [message function](#message). When the call returns, the stored order matches the snapshot the caller receives. Subsequent calls cannot change any snapshot already returned.

## Pinning rule

The internal “Decide” operation takes the current order and the selected note. It returns the decision described in [step 2](../docs/features/pin-note.md#pseudocode), choosing which branch to take and determining the new order. Given the same inputs, it always returns the same decision and leaves the input snapshot intact. Only the session calls it.

## Message

The internal “Select message” operation receives only the current command’s outcome from the session. It returns the exact text specified for Added in [C1](../docs/requirements.md#c1), Repeat in [C2](../docs/requirements.md#c2), or Full in [C3](../docs/requirements.md#c3). [Examples E3, E5, and E6](../docs/features/pin-note.md#relationships-between-operations) show why the final snapshot alone cannot determine the message.

## Model types

A note identifies an existing item. A snapshot captures the pinned notes in order. The internal decision pairs the resulting snapshot with one of three [outcomes](#message). The public result pairs that same snapshot with the message to display.
