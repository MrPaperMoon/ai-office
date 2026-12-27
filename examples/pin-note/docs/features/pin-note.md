# The Pin command

Pinning a note adds it to the end of the pinned list. Pinning the same note again must neither move it nor add a duplicate. The [requirements](../requirements.md#acceptance-criteria) define the rules and specify the exact message for each outcome.

## Command model

- The command takes the selected note and the session’s current list of pinned notes in display order.
- It returns a snapshot of the resulting list and one message. The next command starts with the list in that snapshot.
- Before and after each command, the list contains zero to three distinct notes. Existing entries keep their relative order.

## Pseudocode

1. The [session](../../notes/README.md#notes-session) supplies the pinning rule with the current list and the selected note.

```text
FUNCTION Session.pin(note)
    // The next action reads the new order. The previous snapshot stays intact. C1 · E2, E3
    (snapshot, outcome) ← decide(self.pinned, note)
    self.pinned ← snapshot
    // The same list can result from a duplicate pin or a full list. C2, C3 · E5, E6
    RETURN (snapshot, message(outcome))
END FUNCTION
```

Here `self` is the current session. Its `pinned` field holds an immutable snapshot. The list is empty when the session starts.

2. The [pinning rule](../../notes/README.md#pinning-rule) evaluates the conditions in order and returns on the first match.

```text
FUNCTION decide(pinned, note)
    // A note can already be pinned even when the list is full. Check membership first. C2 · E4, E5
    IF note IN pinned THEN
        RETURN (pinned, Repeat)
    END IF
    // Only a new pin needs a free slot. C3 · E6
    IF LENGTH(pinned) ≥ 3 THEN
        RETURN (pinned, Full)
    END IF
    // The new snapshot preserves the order and leaves the previous list intact. C1 · E1–E3
    next ← CONCAT(pinned, [note])
    RETURN (next, Added)
END FUNCTION
```

3. The session saves the returned snapshot, passes the outcome to the [message function](../../notes/README.md#message), and returns the snapshot and the message to the caller.

```text
FUNCTION message(outcome)
    // A successful pin and a duplicate pin can leave identical lists. C1, C2 · E3, E5
    IF outcome = Added THEN
        RETURN "Pinned"
    END IF
    IF outcome = Repeat THEN
        RETURN "Already pinned"
    END IF
    // Full is the only remaining outcome of decide. C3 · E6
    RETURN "Pin limit reached"
END FUNCTION
```

[C2](../requirements.md#c2) requires the duplicate check to run first. Only an unpinned note reaches the capacity check, which distinguishes a full list ([C3](../requirements.md#c3)) from one with a free slot ([C1](../requirements.md#c1)). The E identifiers refer to rows in the [BDD table](../requirements.md#bdd-examples).

## Relationships between operations

| Step | Provider and type of relationship | What the command needs | How to verify it with an example |
| --- | --- | --- | --- |
| 1 and 3 | The [notes session](../../notes/README.md#notes-session) runs the command and owns the ordered list | Each call sees the previous result. Earlier snapshots remain immutable | After E2, the input to E3 is C, A. After E3, the snapshot returned by E2 still contains C, A |
| 2 | The session calls the [pinning rule](../../notes/README.md#pinning-rule), which selects the branch to take | Both the resulting order and the reason for the decision | E5 and E6 leave the same list but return different outcomes |
| 3 | The session calls the [message function](../../notes/README.md#message) | The function maps the outcome to the exact message without inspecting the list again | E3 and E5 both leave C, A, B pinned but require different messages |
| 2 and 3 | The rule and the message function share the same [model types](../../notes/README.md#model-types) | The session forwards the outcome unchanged | In E5 the message function receives Repeat even though all slots are taken |

All three operations live in the same module. The session calls both functions. They share an outcome type without calling each other or importing anything from another module.

**Why the operation needs an outcome.** E3, E5, and E6 all leave C, A, B pinned. Choosing the message from the final list alone would give the message function identical inputs in all three cases. Yet one command added a note, one repeated a pin, and one was rejected. The rule therefore returns the outcome alongside the ordered snapshot.

## Manual walkthrough

For each row, use only the Given and When columns in the [BDD table](../requirements.md#bdd-examples) as input. Trace the condition that determines the outcome, then derive the message. Compare the resulting order and message with both Then columns.

| Example | Decision at step 2 | Order after step 3 | Message | Check |
| --- | --- | --- | --- | --- |
| E1 | C is unpinned, 0 slots used → Added | C | “Pinned” | Match |
| E2 | A is unpinned, 1 slot used → Added | C, A | “Pinned” | Match |
| E3 | B is unpinned, 2 slots used → Added | C, A, B | “Pinned” | Match |
| E4 | C is already first → Repeat | C, A | “Already pinned” | Match |
| E5 | A is already second → Repeat | C, A, B | “Already pinned” | Match |
| E6 | D is unpinned, 3 slots used → Full | C, A, B | “Pin limit reached” | Match |

The proposed contracts cover these examples. In the sequence E1 → E2 → E4 → E3, the session passes on the same list, C, A, after E4. In E5 and E6, the rule distinguishes two outcomes for the same final order, and the message function preserves that distinction in the text.

## A targeted fix

Checking the limit first would leave the list in E5 in the correct order but display “Pin limit reached”. [C2](../requirements.md#c2) already tells us what to do when the note is pinned. Fix the order of the two checks and rerun E4 and E5 for duplicate pins and E6 for a new pin.

If E3 inserts B at the front, the message “Pinned” is still correct, but the order becomes B, C, A. Checking the order against [C1](../requirements.md#c1) catches this error.

## Status

The rule is ready to implement. [C2](../requirements.md#c2) requires checking for a duplicate before enforcing the pin limit. No product decisions remain open within this iteration.

All six examples were checked manually against the pseudocode and proposed contracts. Both order and message matched. This sample stops before implementation and test execution.

Next, implement the [public command](../../notes/README.md#notes-session), document its contract in KDoc, and illustrate E5 and E6 in the guide with a screenshot. Generate the Dokka API reference. If existing tests could miss a change in check order, a single test for an already pinned note on a full list is enough. Keep all six examples in the specification.
