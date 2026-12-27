# The message template editor and the scope of the MVP

A user frequently sends similar messages. They want to create a template once, find it by name and color in a list, and reuse its text. The requirements for the first launch explain how to open the editor and preview a card. What happens to the draft when the user closes the editor remains unspecified.

## What the first iteration can demonstrate

For this walkthrough, assume a live preview is enough for the first iteration. The user still needs to confirm that scope. Reusing the template requires a separate acceptance check.

1. The user opens the app for the first time and chooses guest mode.
2. The guest taps “Create” in the empty list. A dialog opens with input fields and a preview card.
3. The guest selects green and enters “Books” as the template name. The preview card reflects both changes immediately.
4. The guest enters “Returning the books” as the subject and “I’ll bring the books back on Saturday” as the message body, then checks that the card still displays “Books”.

## Acceptance criteria

- **C1.** The user can get started without registering.
- **C2.** A new guest sees an empty template list and can open the template editor from there.
- **C3.** In the editor, the user can choose a color and edit the name shown in the list, the subject, and the message body independently.
- **C4.** While the dialog is open, the preview card reflects every change to the template’s color or name.

## BDD examples

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | No one has signed in since the app was installed | The user opens the app | Guest mode is available |
| E2 · C1, C2 | The first screen is open | The user continues as a guest | The list contains no cards, and the “Create” action is visible |
| E3 · C3 | The guest has tapped “Create” | The guest fills in the three fields with the values from steps 3 and 4 | Each field displays the value entered for it. Changing the subject leaves the name and message body intact |
| E4 · C4 | The dialog is open with the template name “Books” | The guest selects green | The card turns green, still displays “Books”, and remains visible in the open dialog |
| E5 · C4 | The preview card is green | The guest renames the template to “Library” | The card immediately displays “Library” and stays green without a separate confirmation step |

## Where the agreed user journey ends

Close the dialog after E5. If the list is empty, the guest has seen the live preview but cannot select the template again. Which outcome is required in the first release? Does the user need to preview the card, save it, or send a message using the template?

If saving is required, ask whether the guest must still see the card after restarting the app. For the preview, clarify whether the subject and body fields are sufficient or the user needs to see how the sent message will look. For Kotlin Multiplatform (KMP), agree on which clients to include in acceptance checks.

**Proposal.** Let the guest save a template and find it again after reopening the list. That would give the guest one complete user journey. The [module design for the template list](../../systeam-design/references/template-list.md) assumes the user has accepted this proposal.
