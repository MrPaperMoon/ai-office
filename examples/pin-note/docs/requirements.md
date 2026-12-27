# Pinning important notes

In this exercise, the user wants to keep up to three important notes handy and know immediately whether the Pin command changed their order.

## Scope

The user works with existing notes in one local session. Each action starts after the previous one finishes. The user selects a note and invokes Pin once. After the command, the user sees a message and the current list of pinned notes in order.

The Android screen, persistence across restarts, and unpinning are outside this iteration’s scope.

## Acceptance criteria

The exercise specifies which rule takes precedence. First check whether the selected note is already pinned. Available space matters only when adding a new note.

### C1

If the selected note is absent and fewer than three notes are pinned, append it to the list. Preserve the relative order of the other notes and show “Pinned”.

### C2

If the note is already pinned, leave the list unchanged and show “Already pinned”. This also applies when three notes are pinned.

### C3

If the selected note is absent and three notes are pinned, leave the list unchanged and show “No space left”.

## BDD examples

A, B, C, and D represent distinct existing notes. Each letter always refers to the same note. Lists run from first to last. Each row describes one action. The Then columns also specify the order the session will use for the next action.

| Example | Given · pinned | When | Then · message | Then · pinned | Criterion |
| --- | --- | --- | --- | --- | --- |
| E1 | Empty | Pin C | “Pinned” | C | [C1](#c1) |
| E2 | C | Pin A | “Pinned” | C, A | [C1](#c1) |
| E3 | C, A | Pin B | “Pinned” | C, A, B | [C1](#c1) |
| E4 | C, A | Pin C | “Already pinned” | C, A | [C2](#c2) |
| E5 | C, A, B | Pin A | “Already pinned” | C, A, B | [C2](#c2) |
| E6 | C, A, B | Pin D | “No space left” | C, A, B | [C3](#c3) |

## Feedback and next actions

After E4 the user can immediately pin another note, as in E3. In E5 and E6 the list is full. The command ends with a message, and all previously pinned notes remain available. This iteration provides no way to free up space.
