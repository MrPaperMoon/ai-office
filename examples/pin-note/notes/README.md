# Notes module

This module design for the [Pin command](../docs/features/pin-note.md#pseudocode) is awaiting implementation. The module owns the ordered list of pinned notes [for the duration of a local session](../docs/requirements.md#scope) and supplies a message for each command.

## Notes session

The public operation `Session.pin(note)` takes one selected note and returns an ordered snapshot of the pinned notes and a message to display. Future behavioral checks can call the same public API.

The session retains the list between calls. It passes the current snapshot and selected note to the [pinning rule](#pinning-rule), which returns a [decision](#model-types). The session stores the resulting snapshot and passes the outcome to the [message function](#message-selection). When the call returns, the stored order matches the snapshot the caller receives. Subsequent calls cannot change any snapshot already returned.

## Pinning rule

Only the session calls `decide(pinned, note)`. This internal function applies the checks in [step 2](../docs/features/pin-note.md#pseudocode) and determines both the outcome and the new order. Given the same inputs, it always returns the same decision and never mutates the input snapshot.

## Message selection

The session passes just the outcome to `message(outcome)`. This internal function returns the exact text specified for Added in [C1](../docs/requirements.md#c1), Repeat in [C2](../docs/requirements.md#c2), or Full in [C3](../docs/requirements.md#c3). [Examples E3, E5, and E6](../docs/features/pin-note.md#how-the-operations-work-together) show why inspecting the final list would be insufficient.

## Model types

A note identifies an existing item. A snapshot captures the pinned notes in order. The internal decision pairs the resulting snapshot with one of three [outcomes](#message-selection). The public result pairs that same snapshot with the message to display.
