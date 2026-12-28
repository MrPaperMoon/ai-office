---
name: design-product-ux
description: Design, implement, or review mobile UI behavior. Use this skill to choose feedback for user actions, load content progressively, design skeletons, preserve context during refreshes, handle repeated taps, decide when to disable controls, and validate forms.
---

# How to keep users moving through a task

If the user invokes the plugin directly, act as the Product Owner (PO) and [run Grill Me](../implement-android-code/references/grill-me.md) first. If the PO has already conducted the interview for this task, use the existing interview record.

As the research and design team, map each significant user action to its acceptance criterion and BDD scenario, if available. Separate observations from hypotheses. If different outcomes produce the same UI state, identify which distinction matters to the user and what information the UI needs to respond appropriately.

When using this skill as part of the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). For delegated work, tell your direct manager what the observable outcome is and how to verify it.

Use the [Funnel usability check](../implement-android-code/references/agent-team.md#funnel) to assess a first encounter with an interactive demo. The PM gives a new agent access to the demo without explaining its purpose or suggesting steps. Wait until the agent has tried it unaided before comparing the observed behavior with the intended user journey. Report agent feedback separately from research with real users.

Within the agreed user journey, choose the layout, labels, and visual feedback yourself. If a design adds a step or restriction, changes the consequences of an action, or conflicts with the requirements specification, compare two outcomes for the same input and recommend one. On a team, route the question [to the PO](../implement-android-code/references/agent-team.md#decision-boundaries) through your manager immediately. When working independently, ask the user directly. Continue any work that does not depend on the answer. Once the question is settled, tell the PM which scenarios are affected so they can pass that information on to the analyst and other contributors.

Start with the user’s goal. Trace one scenario through the description, mockup, or code and assume the operation is slow. What does the user see immediately after taking action? What can they do while they wait? What remains on screen if the operation fails?

Give clear feedback for every action. Display independent parts of the screen as soon as each is ready. During a refresh, keep usable content visible and preserve the user’s place. Before adding a progress indicator or disabling a control, identify which step must wait and what the user can still do.

In a review, pinpoint where users lose time, lose data, or get stuck. Suggest a change and explain how to test it. If the user asked only for an assessment, leave the code unchanged. When implementing a change, follow the requirements and the project’s established interaction patterns. Apply the examples below to the specific flow you are changing.

<a name="что-можно-показать-сразу"></a>

## What can the UI show immediately?

Identify the first action that moves the user toward their goal and the minimum data it requires. If a name and phone number are enough to identify a contact, enable search and selection while photos load. Match each incoming photo to its contact ID so sorting the list cannot update the wrong row. If users choose fabrics by SKU, show the catalog as soon as the names and SKUs arrive. Let users search and select a fabric while the swatches load.

Trace the data from its source to the UI. A skeleton cannot speed up selection if the UI state holder waits for every swatch before emitting the list. Show usable rows immediately, then update each swatch in its own row as it arrives. When values make sense only together, display them as a consistent group. For example, the price and currency on screen must refer to the same offer.

When the delay is noticeable and the layout is known, show a skeleton that matches the position and dimensions of the missing elements. Reserve space for each image so the row stays under the user’s finger as it loads. If a thumbnail is available, show it while the full image loads. Replace each placeholder as soon as its content is ready.

## What to preserve during a refresh

- **Refreshing the same list.** Keep usable data visible. If new rows appear at the top, keep the same item in view. Restoring a scroll position by index alone can take the user to a different item. Preserve selection, focus, and unfinished input.
- **Loading the next page.** Let users read and open items already loaded. If the request fails, offer a retry at the end of the list without reloading earlier pages.
- **Changing context.** When a filter changes, prevent a late response for the old filter from overwriting the new results. When the user switches accounts, remove the previous account’s data from the screen immediately.
- **Some data is unavailable.** Remove the skeleton from the affected section. If a photo fails to load, the contact’s initials may suffice. If the missing data blocks the next step, explain why and let the user retry in place.
- **No search results.** Suggest changing the query or clearing the filters.

## What does a tap mean?

Respond immediately. A switch changing state, a new row appearing, or a transition to the next step can make the outcome clear on its own. Avoid repeating that information in a message. If the operation takes time, indicate next to the affected item that the app accepted the action. A touch ripple alone cannot convey that. Expose the change to screen readers.

Distinguish an accepted command from a confirmed outcome. A message can appear immediately in a conversation with the status “Sending”. Show “Delivered” only after receiving confirmation of delivery. If sending fails, keep the text and offer “Retry” when it is safe to send again.

If you display a change before the server responds, decide in advance how to handle a failure. For example, if adding a product to favorites fails, explain the failure next to the product and restore the previous state of its favorite indicator. Before rolling back, verify that the response still corresponds to the user’s latest choice.

## Can the user tap again?

Decide what a second tap means before choosing how the button should behave.

- **Repeating the same command.** If repeating the command would create a duplicate submission, suppress the second request in the component that owns the operation. Show that submission is in progress. Keep all other actions available unless they interfere with submission.
- **Expressing a new intent.** For example, if the quantity of an item in the cart starts at one, tapping “+” twice must bring it to three. Apply both increments even if the first request is still in flight. Check that a late response cannot overwrite the user’s latest choice.

## How to help users complete a form

Keep a button enabled if tapping it can help users correct an error. On tap, take them to the first invalid field and explain next to the field what they need to correct. Preserve all other values. Make sure the button looks enabled.

If an action is unavailable, state the prerequisite beside the button, for example “Choose an address to calculate shipping.” Disable only the action that depends on the missing prerequisite. Hide an option if it does not apply and users have no reason to know about it.

Use appropriate autofill and safe defaults. In a multistep form with a known number of steps, show the user’s position, such as “Step 2 of 3”. For autosave, match each acknowledgment to the draft revision it confirms. If the user has made another edit, an acknowledgment for the previous revision must not trigger “All changes saved”.

## When do users really need to wait?

Look for work you can do in advance. For example, you can prepare a local preview while the user types a photo caption. If sending requires confirmation, wait for it. Let users move to the next step as soon as the data it depends on is ready. If a task can safely continue in the background, let them leave the screen and return to the result.

The `isLoading` flag alone does not require a spinner, a blocked screen, or `enabled = false`. When users have to wait, tell them what they are waiting for and whether they can leave the screen.

- For a fast response, show the result immediately without flashing an indicator. Never delay the result just to finish an animation.
- For measurable work, show actual progress, such as “3 of 8 files uploaded”. Give a time estimate only when the prediction is reliable.
- When the duration is unknown, name the current stage. If you need a progress indicator, show it only in the part of the screen that is waiting. On failure, give the user a clear way to proceed.

## What to check on Android

- **Compose code structure.** Do not declare local functions inside a `@Composable` function or any of its slot lambdas. Define the screen’s components at file scope and pass data and actions explicitly. Short event lambdas and nested calls to UI components are allowed.
- **Startup.** Prepare the first screen while the [splash screen](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate) is visible. Separate the brief local check that selects the start destination from network requests. Dismiss the splash screen as soon as the UI can safely appear. Do not hold it open for a network response or a decorative animation. When optimizing startup, measure [time to initial display (TTID) and time to full display (TTFD)](https://developer.android.com/topic/performance/issues/launch-time) on the target device.
- **Skeletons in Compose.** If only the color animates, read the animated value during the [drawing phase](https://developer.android.com/develop/ui/compose/performance/bestpractices). For example, use `Modifier.drawBehind { drawRect(color.value) }` where `color` is a `State<Color>`. Reading `color.value` while constructing `Modifier.background(...)` during composition causes color updates to invalidate that composition scope. Verify that the animation stops when the content appears.

## How to verify the solution

Exercise the changed action with a fast response, a noticeable delay, and a failure. Verify that feedback appears promptly, independent actions remain available, and users can recover from an error without losing input. If requests can overlap, deliver the responses in reverse order and check that the UI still reflects the user’s latest intent. Report observed behavior separately from assumptions based on the mockup or source code.
