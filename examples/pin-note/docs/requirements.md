# Pinning important notes

The user wants to keep up to three important notes within easy reach. After each Pin command, they need to know immediately whether the order of the pinned notes changed.

## Scope

In this exercise, the user selects an existing note and invokes Pin once. Commands run sequentially within a single local session. Each command finishes by showing a message and the updated list of pinned notes in order. Only then can the next command begin.

The Android screen, persistence across restarts, and unpinning are outside this iteration’s scope.

## Acceptance criteria

The duplicate check takes precedence over the pin limit. Always check whether the note is already pinned before checking whether the list has room for another note.

### C1

If the note is not pinned and the list contains fewer than three notes, append the note. Keep the existing notes in their original order and show “Pinned”.

### C2

If the note is already pinned, show “Already pinned” and leave the list unchanged. This rule still applies when the list is full.

### C3

If three notes are pinned and the selected note is not one of them, leave the list unchanged and show “Pin limit reached”.

## BDD examples

A, B, C, and D identify four existing notes. The same letter always refers to the same note. Read each list from first to last. Each row describes one command. The order in the final Then column becomes the starting state for the next command in that session.

| Example | Given · pinned notes | When | Then · message | Then · pinned notes | Criterion |
| --- | --- | --- | --- | --- | --- |
| E1 | Empty | Pin C | “Pinned” | C | [C1](#c1) |
| E2 | C | Pin A | “Pinned” | C, A | [C1](#c1) |
| E3 | C, A | Pin B | “Pinned” | C, A, B | [C1](#c1) |
| E4 | C, A | Pin C | “Already pinned” | C, A | [C2](#c2) |
| E5 | C, A, B | Pin A | “Already pinned” | C, A, B | [C2](#c2) |
| E6 | C, A, B | Pin D | “Pin limit reached” | C, A, B | [C3](#c3) |

## Feedback and next actions

After E4 the list still has room for another note, so the user can pin B as in E3. In E5 and E6, all three slots are taken. Each command displays its own message and leaves the existing pins accessible. Unpinning is out of scope, so the user cannot free a slot in this iteration.
