---
name: design-product-ux
description: Use this skill to design, implement, or review interactions in a mobile app. It covers feedback after a tap, progressive loading, skeleton placeholders, preserving the user’s place during refreshes, repeated taps, disabled controls, and form validation.
---

# How to keep users moving through a task

As the research and design team, connect each significant user action to its acceptance criterion and BDD example, where available. Separate observations from hypotheses. If different outcomes leave the screen looking identical, find out which distinction matters to the user and what the UI needs to know to convey it.

When using this skill as part of the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). If the task was delegated to you, report what you observed and how to reproduce it to the person who assigned the work.

Use the [Funnel usability check](../implement-android-code/references/agent-team.md#funnel) to assess a first encounter with an interactive demo. The PM gives a separate agent the demo without explaining its purpose or telling the agent what to do. Let the agent try it unaided before comparing the observed behavior with the intended user journey. Report agent feedback separately from research with real users.

Within the agreed user journey, choose the layout, labels, and visual feedback yourself. If a design adds a step, imposes a restriction, changes the consequences of an action, or conflicts with the requirements, show how the same input would produce two different outcomes and recommend one. On a team, promptly raise the question [with the PO](../implement-android-code/references/agent-team.md#decision-boundaries) through your manager. When working independently, ask the user directly. Continue any work that does not depend on the answer. Once the question is settled, tell the PM which scenarios are affected so the analyst and other contributors can act on the decision.

Start with the user’s goal. Using the description, mockup, or code, walk through one task assuming a slow response. What will the user see immediately after taking action? What can they do while they wait? What will stay on screen if the operation fails?

Give clear feedback for every action. Display independent parts of the screen as soon as each is ready. During a refresh, keep useful content visible and preserve the user’s place. Before adding a progress indicator or disabling a button, identify which step actually has to wait and what the user can still do.

In a review, pinpoint where users lose time, lose data, or get stuck. Suggest a change and explain how to test it. If the user asked only for an assessment, leave the code unchanged. When implementing a change, follow the requirements and the project’s established interaction patterns. Apply the examples below to the specific flow you are changing.

## What can be shown right away?

Find the first action that moves the user toward their goal. What data does it require? If a name and phone number are enough to identify a contact, enable search and selection while photos load. Match each photo to a contact ID so sorting the list cannot put it in the wrong row. If users can choose fabric by SKU, show the catalog as soon as names and SKUs arrive. Let people search for and select a fabric while the color swatches load.

Trace when data reaches the UI. If the screen’s state holder waits for every swatch before emitting the list, a skeleton will do nothing to speed up selection. Emit the rows as soon as they are usable and fill in each swatch as it arrives. Keep values that only make sense together, such as the price and currency of an offer, in the same update.

When a delay is noticeable and the layout is known, show a skeleton that matches the size and position of the missing elements. Reserve space for each image so the row stays under the user’s finger as it loads. Show a thumbnail while the full image loads if one is available. Replace each placeholder as soon as its content is ready.

## What to preserve during a refresh

- **Refreshing the same list.** Keep useful data visible. If new rows appear at the top, keep the same item in view. Restoring the previous scroll index can leave the user looking at a different item. Preserve selection, focus, and unfinished input.
- **Loading the next page.** Let users read and open items already loaded. If the request fails, offer a retry at the end of the list without reloading earlier pages.
- **Changing context.** When a filter changes, prevent a late response for the old filter from overwriting the new results. When the user switches accounts, remove the previous account’s data immediately.
- **Some data is unavailable.** Remove the skeleton from the affected section. If a photo fails to load, the contact’s initials may suffice. If the missing data blocks the next step, explain why and let the user retry in place.
- **No search results.** Suggest changing the query or clearing the filters.

## What does a tap mean?

Respond immediately. A switch changing state, a new row appearing, or a move to the next step may already make the outcome clear. Avoid repeating it in a message. If the result will take time, place an acknowledgment next to the affected item. A touch ripple alone cannot tell users that the app accepted the action. Make the change accessible to screen readers.

Acknowledge the action without claiming a result that is still pending. A new message can appear immediately in a conversation with the status “Sending”. Show “Delivered” only once delivery is confirmed. If sending fails, keep the text and offer “Retry” when it is safe to send again.

If the UI updates optimistically, decide how to handle a server rejection. For example, when adding an item to favorites fails, explain the failure next to the item and restore the icon’s previous state. Before rolling back, check that the response still corresponds to the user’s latest choice.

## Can the user tap again?

Choose the button’s behavior based on whether the second tap repeats a request or expresses another intent.

- **Repeating the same command.** If another tap on Submit would create a duplicate submission, prevent the second request in the component that owns the operation. Show that submission is in progress. Keep unrelated actions available.
- **A new user intent.** If the quantity in a cart starts at one, tapping “+” twice must bring it to three. Apply both increments even if the first request is still in flight. Check that a late response cannot overwrite the latest quantity.

## How to help users complete a form

Keep the button enabled when tapping it can help users correct an error. On tap, take them to the first invalid field, explain what to fix alongside it, and preserve the other values. Make sure the button looks enabled.

If an action really is unavailable, state the prerequisite beside the button. For example, “Choose an address to calculate shipping.” Disable only the action that depends on the missing prerequisite. Hide an option if it does not apply and the user has no reason to know about it.

Use appropriate autofill and safe defaults. In a multistep form with a known length, show the user’s position, such as “Step 2 of 3”. For autosave, match each acknowledgment to the draft revision it confirms. If the user has already made another edit, an acknowledgment for the previous revision must not trigger “All changes saved”.

## When do users really need to wait?

Look for work you can do in advance. For example, generate a local preview while the user types a photo caption. If sending requires confirmation, wait for it. Let users move to the next step as soon as the data it depends on is ready. If a task can safely continue in the background, let them leave the screen and return to the result.

Setting `isLoading` alone does not justify showing a spinner, blocking the screen, or setting `enabled = false`. When users have to wait, tell them what is happening and whether they can leave.

- For a fast response, show the result immediately without flashing an indicator. Never delay the result just to finish an animation.
- For measurable work, show actual progress, such as “3 of 8 files uploaded”. Give a time estimate only when the prediction is reliable.
- When the duration is unknown, name the current stage. If you need a progress indicator, put it in the part of the screen that is waiting. On failure, give the user a clear way to proceed.

## What to check on Android

- **Compose code structure.** Do not declare local functions inside a `@Composable` function or any of its slot lambdas. Move screen components to file scope and pass data and actions explicitly. Short event lambdas and calls to other composables are fine.
- **Startup.** Prepare the first screen while the [splash screen](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate) is visible. Separate the brief local check that chooses the start destination from network requests. Dismiss the splash screen as soon as it is safe to show the UI. Do not wait for a network response or a decorative animation to finish. When optimizing startup, measure [time to initial display and time to full display](https://developer.android.com/topic/performance/issues/launch-time) on the target device.
- **Skeletons in Compose.** If only the color animates, read it during the [drawing phase](https://developer.android.com/develop/ui/compose/performance/bestpractices). For example, use `Modifier.drawBehind { drawRect(color.value) }` where `color` is a `State<Color>`. Reading `color.value` when building `Modifier.background(...)` subscribes the composition to color changes. Check that the animation stops once the content appears.

## How to verify the solution

Exercise the changed action with a fast response, a noticeable delay, and a failure. Check that the user gets feedback promptly, can still perform independent actions, and can continue after an error without losing input. If requests can overlap, deliver the responses in reverse order and verify that the UI reflects the user’s latest intent. Report what you observed separately from what you inferred from the mockup or code.
