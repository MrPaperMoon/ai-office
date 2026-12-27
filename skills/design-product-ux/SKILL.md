---
name: design-product-ux
description: Use when designing, implementing, or reviewing how mobile app screens behave. Choose feedback for user actions, plan progressive loading and skeleton screens, preserve context during refreshes, and handle repeated taps, unavailable actions, and form validation.
---

# Help users keep their place

As the research and design team, tie each significant action to its acceptance criterion and BDD example when available. Distinguish observations from hypotheses. If different outcomes can leave the screen in the same state, find out which difference matters to the user and what information the UI needs to give the right feedback.

When working as part of the plugin, follow the [rules for managing subagents](../implement-android-code/references/agent-team.md). If someone delegates work to you, report the observable result and how to verify it to your direct manager.

Use the [Funnel](../implement-android-code/references/agent-team.md#funnel) to check first impressions of an interactive demo. The PM gives the demo to a separate agent without explaining the intent or the steps. Wait until the agent has tried it unaided before comparing the observations with the intended journey. Keep agent feedback separate from research with real users.

Within an agreed scenario, choose the layout, labels, and visual feedback yourself. If a design adds a step, imposes a restriction, changes the consequences of an action, or conflicts with the requirements, show two outcomes for the same input and give a recommendation. On a team, immediately route the question through your manager [to the PO](../implement-android-code/references/agent-team.md#decision-boundaries). When working independently, ask the user directly. Continue any work that does not depend on the answer. Once a decision is made, tell the PM which scenarios it affects so they can inform the analyst and the other contributors.

Start with what the user wants to do. Use the description, mockup, or code to trace one scenario with a slow response. What will the user see immediately after acting? What can they do while they wait? What will stay on screen if the operation fails?

Give clear feedback for every action. Show independent parts of the screen as they become available. During a refresh, preserve useful content and the user’s place. Before adding an indicator or disabling a button, identify which part of the scenario actually requires a wait and whether the user can keep working in the meantime.

In a review, point out where users lose time, data, or the ability to act. Suggest a change and explain how to verify it. If the request is for analysis only, leave the code unchanged. During implementation, follow the requirements and the project’s established interaction patterns. Apply the examples below to the scenario you are changing.

## What to show immediately

Find the first useful step and the minimum data it needs. If users can choose a contact by name and phone number, enable search and selection before photos load. Update avatars by contact ID so sorting cannot put a photo in the wrong row. If users can choose fabric by item number, show the catalog as soon as names and item numbers arrive. Let them search and select fabric while color swatches load.

Trace the data all the way to the screen. If the screen model withholds the list until all the swatches load, a skeleton will do nothing to speed up selection. Deliver each row as soon as it is ready, then update the image in the matching row. Show values that make sense only together, such as the price and currency of one offer, as a consistent pair.

If the delay is noticeable and the layout is known, show a skeleton where the missing content will appear. Match the size and position of the main elements. Reserve space for images so a row cannot move under the user’s finger. If a thumbnail is available, show it while the full image loads. Replace each placeholder as soon as its content is ready.

## What to preserve during a refresh

- **Refreshing the same list.** Keep usable data visible. If new rows appear at the top, keep the same item in view. Restoring the previous index can take the user to a different entry. Preserve selection, focus, and unfinished input.
- **Loading the next page.** Let users read and open the rows already loaded. If the request fails, offer a retry at the end of the list without reloading earlier pages.
- **Changing context.** After a filter change, prevent a late response from replacing the new results. When the user switches accounts, remove the previous account’s data immediately.
- **Some data is unavailable.** Remove the skeleton from the affected section. Initials can stand in for an avatar that failed to load. If the user needs that section to continue, explain why it is unavailable and offer a retry in place.
- **No search results.** Suggest changing the query or clearing the filters.

## What a tap tells the user

Respond immediately. A switch changing state, a new row appearing, or a move to the next step already communicates the result. Avoid an extra message for an obvious outcome. If the result will come later, show next to the affected item that the action was accepted. A touch ripple alone is insufficient. Make the change accessible to screen readers.

Distinguish accepting a command from confirming its outcome. A message can appear in the conversation immediately as “Sending”. Mark it “Delivered” only once delivery is confirmed. On failure, keep the text and offer “Retry” if repeating the action is safe.

If you show a change before the server replies, decide in advance what to do if it rejects the action. For example, if adding an item to favorites fails, explain the failure next to the item and restore the previous state of its favorite icon. Before rolling back, check that the reply refers to the user’s latest choice.

## Should the user be able to tap again?

Decide what a second tap means before choosing how the button should behave.

- **Repeating the same command.** If the second tap would create a duplicate application, prevent a second request in the component that owns the operation. Show that submission is in progress. Keep other actions available if they do not interfere with submission.
- **Expressing a new intent.** If a cart contains one unit of an item, tapping “+” twice must bring the quantity to three. Preserve both increments even if the first request is still in flight. Check that a late response cannot overwrite the latest choice.

## Help users finish a form

If tapping the button can help users correct their input, keep it enabled. On tap, take them to the first invalid field and explain next to it what needs fixing. Preserve all other values. An enabled button should look enabled.

If the action is genuinely unavailable, explain the prerequisite next to the button, for example “Choose an address to calculate shipping”. Restrict only the action that depends on it. If an option does not apply and the user has no reason to know about it, hide it.

Use appropriate autofill and safe defaults. In a wizard with a known number of steps, show the current position, such as “Step 2 of 3”. If the form saves automatically, tie confirmation to a specific draft version. A reply for an earlier version cannot justify showing “All changes saved” while the user is editing the next version.

## When waiting is necessary

Identify work you can do in advance. For example, prepare a local preview while the user types a photo caption. If sending requires confirmation, wait for it. Let users advance as soon as the next step has the data it needs. If the task can safely continue in the background, let them leave the screen and return to see the result.

An `isLoading` flag alone is no reason to show a spinner, block the screen, or set `enabled = false`. If a wait is unavoidable, say what the user is waiting for and whether they can leave.

- For a fast response, show the result immediately without flashing an indicator. Never delay the result just to finish an animation.
- For measurable work, show actual progress, such as “3 of 8 files uploaded”. Give a time estimate only when the prediction is reliable.
- If the duration is unknown, name the current stage. If an indicator is necessary, show it only in the busy part of the screen. Make sure users can see an available next step after an error.

## What to check on Android

- **Compose code structure.** Do not declare local functions inside a `@Composable` or its slots. Move screen components to file level and pass data and actions explicitly. Short event lambdas and nested component calls are fine.
- **Startup.** Prepare the first screen while the [splash screen](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate) is visible. Separate the brief local check that selects the initial screen from network loading. Dismiss the splash screen as soon as it is safe to show the UI. Do not keep it visible while waiting for the network or a decorative animation to finish. When optimizing, measure [time to initial display and time to full display](https://developer.android.com/topic/performance/issues/launch-time) on the target device.
- **Compose skeletons.** If only the color changes, read it during the [drawing phase](https://developer.android.com/develop/ui/compose/performance/bestpractices), for example in `Modifier.drawBehind { drawRect(color.value) }`, where `color` has type `State<Color>`. Reading `color.value` when constructing `Modifier.background(...)` subscribes the composition to color changes. Check that the animation stops once the content appears.

## How to verify the design

For the action you changed, compare a quick response, a noticeable delay, and a failure. Verify that feedback arrives in time, independent actions remain available, and users can continue after an error with their input intact. If requests can overlap, reproduce responses arriving in reverse order and check that the user’s latest intent wins. Distinguish observed behavior from assumptions based on a mockup or the code.
