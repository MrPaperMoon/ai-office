# The Pin command

An important note must take its place in the list. Selecting it again must neither move it nor create a copy. The [requirements](../requirements.md#acceptance-criteria) specify the rules and the exact messages.

## Command model

- The inputs are an existing note the user selected and the current order of pinned notes in this session.
- Each action returns a new snapshot of the order and one message. The next action uses the order from that result.
- Before and after each command, the list contains zero to three distinct notes. Existing entries keep their relative order.

## Pseudocode

1. The [session](../../notes/README.md#notes-session) passes in the current order and the selected note.

```text
FUNCTION Session.pin(note)
    // The next action reads the new order. The previous snapshot stays intact. C1 · E2, E3
    (snapshot, outcome) ← decide(self.pinned, note)
    self.pinned ← snapshot
    // Different outcomes can produce the same order. C2, C3 · E5, E6
    RETURN (snapshot, message(outcome))
END FUNCTION
```

Here `self` is the current session. Its `pinned` field holds an immutable snapshot. The list is empty when the session starts.

2. The [pinning rule](../../notes/README.md#pinning-rule) takes the first matching branch.

```text
FUNCTION decide(pinned, note)
    // A full list can still contain the selected note. Check for a repeat first. C2 · E4, E5
    IF note IN pinned THEN
        RETURN (pinned, Repeat)
    END IF
    // The limit applies only to a new note. C3 · E6
    IF LENGTH(pinned) ≥ 3 THEN
        RETURN (pinned, Full)
    END IF
    // The new snapshot preserves the order and leaves the previous list intact. C1 · E1–E3
    next ← CONCAT(pinned, [note])
    RETURN (next, Added)
END FUNCTION
```

3. The session adopts the new order and passes the outcome to the [message selection operation](../../notes/README.md#message-selection). It returns the order and the message together.

```text
FUNCTION message(outcome)
    // Adding a note and pinning it again can produce the same order. C1, C2 · E3, E5
    IF outcome = Added THEN
        RETURN "Pinned"
    END IF
    IF outcome = Repeat THEN
        RETURN "Already pinned"
    END IF
    // Of the three outcomes from decide, only Full remains. C3 · E6
    RETURN "No space left"
END FUNCTION
```

[C2](../requirements.md#c2) gives repeat attempts priority. Checking for space when pinning a new note distinguishes [C3](../requirements.md#c3) from [C1](../requirements.md#c1). The E numbers refer to the [BDD table](../requirements.md#bdd-examples).

## Relationships between operations

| Step | Provider and relationship | What the command needs | How to check it with an example |
| --- | --- | --- | --- |
| 1 and 3 | The [notes session](../../notes/README.md#notes-session) owns the order and runs the command | The next action sees the previous result, and earlier snapshots stay intact | E3 receives C, A from E2. After E3, the result of E2 still contains C, A |
| 2 | The session calls the [pinning rule](../../notes/README.md#pinning-rule) to choose a branch | Both the order and the reason for the decision | E5 and E6 produce the same order for different reasons |
| 3 | The session calls the [message selection operation](../../notes/README.md#message-selection) | The exact text for the outcome without checking the list again | Both E3 and E5 end with C, A, B pinned. They require different messages |
| 2 and 3 | Both operations use the [model types](../../notes/README.md#model-types) | The same outcome must reach message selection from the rule | E5 passes a repeat outcome even though the list is full |

All operations belong to one module. Sharing a type does not imply that the rule and message selection call each other. No imports across modules are required.

**Why the outcome matters.** E3, E5, and E6 all end with C, A, B pinned. Selecting a message from the final list alone would give the operation three identical inputs. Yet one command added a note, one repeated a pin, and one was rejected. The rule therefore returns both the order and the reason for its decision.

## Manual walkthrough

Each row starts with just the Given and When from the [BDD examples](../requirements.md#bdd-examples). After selecting a branch and a message, compare both results with the Then.

| Example | Decision at step 2 | Order after step 3 | Message | Check |
| --- | --- | --- | --- | --- |
| E1 | C is absent, 0 slots used → added | C | “Pinned” | Match |
| E2 | A is absent, 1 slot used → added | C, A | “Pinned” | Match |
| E3 | B is absent, 2 slots used → added | C, A, B | “Pinned” | Match |
| E4 | C is first → repeat | C, A | “Already pinned” | Match |
| E5 | A is second → repeat | C, A, B | “Already pinned” | Match |
| E6 | D is absent, 3 slots used → full | C, A, B | “No space left” | Match |

The proposed contracts cover these examples. In the sequence E1 → E2 → E4 → E3, the session passes on the same order, C, A, after E4. In E5 and E6, the rule distinguishes two outcomes with the same order. The messages preserve that distinction.

## Local fix

Checking for space first would give E5 the correct order but the message “No space left”. [C2](../requirements.md#c2) already defines the outcome for a repeat. Swap the two checks in the rule, then verify E4 and E5 for repeat attempts and E6 for a new note.

If E3 inserts B at the front, the message “Pinned” is still correct, but the order becomes B, C, A. Checking the order against [C1](../requirements.md#c1) catches this error.

## Status

The rule is ready to implement. [C2](../requirements.md#c2) establishes the priority of repeat attempts. There are no open product questions within this iteration’s scope.

All six examples were checked manually against the pseudocode and proposed contracts. Both order and message matched. This sample stops before implementation and test execution.

Next, implement the [public command](../../notes/README.md#notes-session), document it in KDoc, and show the results of E5 and E6 in the guide with a screenshot. Build the Dokka reference. If existing checks do not cover the risk of checking capacity before a repeat, one check of the rule on a full list is enough. Keep all six examples in the specification.
