# Message template editor and MVP scope

A user often writes similar messages. They want to fill in a template once, find it in a list by name and color, and reuse the text. The first-launch description explains how to open the editor and see the card. What happens to the completed form after the editor closes is still unclear.

## What the first iteration can demonstrate

For this analysis, assume a preview is enough. That scope still needs confirmation. Reusing the template needs a separate check.

1. The user opens the app for the first time and chooses guest mode.
2. They tap “Create” in the empty list. A dialog opens with input fields and a card.
3. They choose green and enter “Books” as the name. The card reflects both changes immediately.
4. They enter “Returns” in the subject field and “I’ll bring the books back on Saturday” in the message field. They check that the card still has the same name.

## Acceptance criteria

- **C1.** The user can get started without registering.
- **C2.** A new guest starts with an empty collection and can open the template editor from there.
- **C3.** In the editor, the user can choose a color and edit the name shown in the list, the subject, and the message body independently.
- **C4.** The preview in the open dialog updates whenever the color or name changes.

## BDD examples

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | No one has signed in on this installation | Open the app | Guest mode is available |
| E2 · C1, C2 | The first screen is open | Continue as a guest | The list contains no cards and the “Create” action is visible |
| E3 · C3 | The guest tapped “Create” | Fill in the three fields with the values from steps 3 and 4 | Each field holds its own value. Changing the subject preserves the message and name |
| E4 · C4 | The dialog is open with the name “Books” | Choose green | The card turns green, the name stays the same, and the dialog stays open |
| E5 · C4 | A green preview is visible | Change the name to “Library” | The card shows “Library” in the same color without a separate confirmation |

## Where the agreed journey ends

Close the dialog after E5. If the list is empty, the preview has been demonstrated, but the user still cannot select the template again. What must the first release let them do — check the appearance, save the card, or send a message using it?

If saving is required, ask whether the guest should see the card after restarting the app. For the preview, decide whether showing the subject and message in their fields is enough or whether the user needs to see how the sent message would look. For KMP, agree separately on which clients are in scope for acceptance.

**Proposal.** Include saving and reopening the list as the first complete journey. The [module analysis for the list](../../systeam-design/references/template-list.md) explores the case where that decision has already been made.
