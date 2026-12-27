# The message template editor and the scope of the MVP

A user frequently sends similar messages. They want to create a template once, find it by name and color in a list, and reuse its text. The first-run flow explains how to open the editor and preview a card. It leaves one question unanswered. What happens to the draft when the user closes the editor?

## What the first iteration can demonstrate

For this walkthrough, assume the first release only needs a live preview. Confirm that scope with the user. Reusing a saved template requires a separate acceptance scenario.

1. The user opens the app for the first time and chooses guest mode.
2. They tap “Create” in the empty list. A dialog opens with input fields and a card.
3. They choose green and enter “Books” as the name. The card reflects both changes immediately.
4. They enter “Returning the books” as the subject and “I’ll bring the books back on Saturday” as the message. The card should still be named “Books”.

## Acceptance criteria

- **C1.** The user can get started without registering.
- **C2.** A new guest starts with an empty collection and can open the template editor from there.
- **C3.** In the editor, the user can choose a color and edit the name shown in the list, the subject, and the message body independently.
- **C4.** The preview in the open dialog updates whenever the color or name changes.

## BDD examples

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The app is installed and no one has signed in on this device since installation | Open the app | Guest mode is available |
| E2 · C1, C2 | The first screen is open | Continue as a guest | The list contains no cards and the “Create” action is visible |
| E3 · C3 | The guest tapped “Create” | Fill in the three fields with the values from steps 3 and 4 | Each field holds its own value. Changing the subject preserves the message and name |
| E4 · C4 | The dialog is open with the name “Books” | Choose green | The card turns green, the name stays the same, and the dialog stays open |
| E5 · C4 | The preview card is green | Rename the template to “Library” | The preview immediately shows “Library” and stays green. No confirmation is required |

## Where the agreed user journey ends

Close the dialog after E5. If the list is empty, the user has seen the live preview but cannot reuse the template. Which outcome is required in the first release? Is previewing the card enough, should the user be able to save it, or must they also be able to send a message from it?

If saving is required, ask whether the guest should still see the card after restarting the app. For the preview, clarify whether the subject and body fields are enough or the user needs a preview of the message as the recipient would see it. For KMP, agree on which clients must pass acceptance.

**Proposal.** Let the guest save a template and find it again after reopening the list. That would give them one complete workflow. The [module design for the template list](../../systeam-design/references/template-list.md) assumes this proposal has been accepted.
