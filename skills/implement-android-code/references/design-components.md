# Components, styles, and screen layout

## How to choose the right guidelines

Identify which UI toolkit renders the screen. Check the imports, the module’s dependencies, and the most similar screen in the project. A single KMP project can use Compose on Android and SwiftUI on iOS.

1. Open [Material 3 → Develop](https://m3.material.io/develop). If Material covers the target platform, use its guidance. On the component page, check **Availability & resources** for your stack, then verify that the API is available in the version the project uses. Support may differ between a standard button and its M3 Expressive variant.
2. If the library lacks a specific variant, check whether you can build it with the tools in the project and the available Material components. Preserve behavior, semantics, and theming. A library upgrade or migration from M2 to M3 requires its own justification.
3. If Material has no guidance for the target platform or interaction, look up the official guidelines and relevant SDK documentation online. For example, for a “Receive notifications” setting, use a [Switch](https://developer.android.com/develop/ui/compose/components/switch) in Android Compose, check [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/toggles) and [SwiftUI Toggle](https://developer.apple.com/documentation/swiftui/toggle) for native iOS, and see [ToggleSwitch](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/toggles) for WinUI. Cite the source that informed your choice.

If material.io only asks you to enable JavaScript, open the page in a browser or check the corresponding section of the official documentation for the implementation. A blank page tells you nothing about platform support.

## Which component to use

Complete the sentence “The user … and then …”. A “button” in a mockup can represent a command, a selection, or navigation. Find the component family that serves this purpose in the [Material catalog](https://m3.material.io/components). Compare it with how the project already handles a similar task.

For example, ask what changes when the user taps “Notifications”. If it enables message delivery, use a `Switch`. If it opens settings, use a row that navigates there. If it narrows the feed to notifications, use a `FilterChip`.

| Expected outcome | What to look for in Material and Compose | What guides the choice |
|---|---|---|
| Create an object or confirm input | [FAB](https://m3.material.io/components/floating-action-button/overview), [Buttons](https://m3.material.io/components/buttons/overview) | A prominent “Create” action can stay visible above a scrolling list. In a form, “Confirm” completes the input, so a filled `Button` is a good fit. |
| Select options | `RadioButton`, `Checkbox`, [FilterChip](https://developer.android.com/develop/ui/compose/components/chip) | Use radio buttons to choose one option from a group, checkboxes for independent items, and chips to filter results. |
| Enter and correct a value | [Text fields](https://m3.material.io/components/text-fields/overview) | For a field-specific error, check `isError` and `supportingText`. Explain what to correct. Place an error affecting multiple fields near the group. |
| Display an object | `ListItem`, `Card`, `Surface` | A list needs rows that are easy to compare. A card groups information about one object. A screen reader should never announce a noninteractive preview as a button. |
| Report a result | [Snackbar](https://developer.android.com/develop/ui/compose/components/snackbar), [Dialog](https://developer.android.com/develop/ui/compose/components/dialog) | Use a Snackbar for a brief message with an undo option. Consider a dialog if the user must make a decision before continuing. |
| Change section or step | `NavigationBar`, `NavigationRail`, tabs, [progress indicator](https://m3.material.io/components/progress-indicators/overview) | App sections, related views within a section, and progress through one operation serve different purposes. If users can select steps directly, keep separate accessible actions for navigation. |

### How to read a component page

Consider the “Confirm” action in a wizard for creating a button. Start with its purpose and work toward a specification you can verify.

| Section of the Buttons page | What to decide |
|---|---|
| [Overview](https://m3.material.io/components/buttons/overview) | “Confirm” sends one command per tap. A standard button fits. A toggle would retain a selection state after a tap. |
| [Guidelines](https://m3.material.io/components/buttons/guidelines) | Choose the visual priority and placement. “Confirm” is the primary action on the form. “Back” has lower priority. A filled button works well for the primary action. |
| [Specs](https://m3.material.io/components/buttons/specs) | For the selected variant, find the component parts, dimensions, shape, padding, label and icon styles, and colors for each state. By default, an enabled filled button uses `primary` for the background and `onPrimary` for the label. Check these values against [ButtonDefaults](https://developer.android.com/reference/kotlin/androidx/compose/material3/ButtonDefaults). |
| [Accessibility](https://m3.material.io/components/buttons/accessibility) | Check the accessible name, role, focus, activation, and behavior with larger text. On Android, check for a [touch target of at least 48 × 48 dp](https://developer.android.com/develop/ui/compose/accessibility/api-defaults). The visible element can be shorter. |

Use a project component with this behavior. If none exists, start with a [standard button](https://developer.android.com/develop/ui/compose/components/button). Rely on the library for the pressed, focused, and hovered states. Decide what a repeated tap means. What changed after the first tap? What will happen on the second? Check that the button’s appearance and availability match its actual behavior.

## Where to find a color in the project

In [Styles](https://m3.material.io/styles), find the role of the color, text, or shape. In [Customization](https://m3.material.io/foundations/customization), check what changes with the theme. A token is a named style value. For example, a filled button’s background uses the `primary` role. In light and dark schemes, [the same role](https://m3.material.io/styles/color/system/overview) can have different values.

For a button, identify whether you need the background, text, or icon color and in which state. Start at the call site and trace the value back to its source in the UI library.

1. **Call site.** Find the component, its wrapper, and the arguments passed to it. Trace `colors`, `containerColor`, `contentColor`, `Text(color = …)`, `Icon(tint = …)`, and the `enabled` branch. If the call supplies no value, open the implementation and its `*Defaults`. Text and icons can inherit `LocalContentColor`.
2. **Theme.** For [Compose M3](https://developer.android.com/develop/ui/compose/designsystems/material3), find the nearest `MaterialTheme` or app theme. Trace `colorScheme` back to where the app selects a light, dark, or dynamic scheme and defines the role. Common locations include `Theme.kt`, `Color.kt`, the design system package, and its extensions. Check `typography` and `shapes` the same way.
3. **Android Views.** For [XML and Views](https://developer.android.com/develop/ui/views/theming/themes), trace the element’s attribute and style. If they reference `?attr/colorPrimary`, find its value in the active theme, accounting for local overrides. Check `values`, `values-night`, and state selectors in `res/color`. Searching for a hex value will miss dynamic colors.

### Three sources of color

Identify who sets the value and which elements will change with it.

| Visible element | Where to look | What affects the result |
|---|---|---|
| Selected step label | `MaterialTheme.colorScheme.primary` and the color scheme of the nearest theme | Changing the role affects its other consumers. Check light, dark, and dynamic schemes. |
| Enabled button background | The `colors` parameter at the call site and `ButtonDefaults.buttonColors` | A locally defined color can be independent of `primary`. Check how the color is selected and which colors apply when the button is disabled. |
| Preview background | A value from the model being edited, such as `Color(draft.color)` | The user sets the color. Preserve it and check the contrast of the text on top. |

Check how a gray button behaves. If tapping it with incomplete input triggers validation and shows an error, replacing the gray background with `enabled = false` will prevent the user from seeing that error. When the action really is disabled, check `disabledContainerColor` and `disabledContentColor`.

Check contrast as well. A white label on `Color.Gray` (`#888888`) has a contrast ratio of about 3.54∶1. For regular 14 sp text, [Android recommends at least 4.5∶1](https://developer.android.com/guide/topics/ui/accessibility/apps). When improving readability, choose a contrasting color pair for the enabled action and keep the text that explains the error.

## How to style a simple component

For standard styling, keep the library defaults. To restyle the same role throughout the app, change the theme and check the other places that use it. For a special role such as a warning, first look for an existing pair of background and content colors. If necessary, [extend the theme](https://developer.android.com/develop/ui/compose/designsystems/custom) with `warningContainer` and `onWarningContainer` and define them in the supported schemes.

**Example.** Several forms need an error message that stays next to the affected fields until the user corrects the problem. Supporting text is enough for one field. For a group, build `FormError` from `Surface` and `Text`. This example uses the `errorContainer` / `onErrorContainer` pair, the `bodyMedium` style, and the `medium` shape. The 16 dp padding is an example value. In your implementation, use a value from the project’s spacing scale if it has one.

```kotlin
@Composable
internal fun FormError(
    message: String,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    Surface(
        modifier = modifier.semantics { liveRegion = LiveRegionMode.Polite },
        color = colors.errorContainer,
        contentColor = colors.onErrorContainer,
        shape = MaterialTheme.shapes.medium,
    ) {
        Text(
            text = message,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.padding(16.dp),
        )
    }
}
```

You can put the shared component in its own file, `widget/FormError.kt`. The screen passes a localized message and controls visibility and external spacing. The component handles internal styling and [announces changes to the message](https://developer.android.com/develop/ui/compose/accessibility/semantics). Use TalkBack to check that it neither repeats the message nor reads it aloud on every keystroke.

## How to lay out components and adapt the screen

Use the [Layout overview](https://m3.material.io/foundations/layout/layout-overview/overview) to examine the screen hierarchy. What must users see at the same time? What scrolls? Which action must remain available? Position the navigation, main content, and supporting panes. Then set margins, columns, alignment, and gaps between adjacent elements.

Choose a [layout pattern](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) based on the relationships between items. Use **list-detail** for a list with a selected item, a **supporting pane** for an editor with a preview, and a **feed** with a variable number of columns for a collection of equally important cards.

### Example of an adaptive wizard

Suppose users need a preview as they type. Here is one option for Android. Use the [window size class](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) as a starting point. Also check the height and width available to the pane itself after accounting for navigation and margins.

| Available window width | How to place the form and preview |
|---|---|
| Compact, below 600 dp | One scrolling column. Put the step heading above the fields and the preview after them. If the action is pinned to the bottom, leave room for it and the on-screen keyboard. |
| Medium, 600 ≤ width < 840 dp | Limit the form width and center it. Place the preview alongside if both parts fit with legible text. |
| Expanded, 840 ≤ width < 1200 dp | Place the editor and preview side by side. Both read the same draft. Keep the action in the editor pane. |
| Large and Extra-large, starting at 1200 and 1600 dp respectively | Limit content width according to [Desktop Layout](https://m3.material.io/foundations/desktop/layout). Center the form if it is all you need. Check mouse input, visible focus, and Tab order. |

In Compose, check [Scaffold](https://developer.android.com/develop/ui/compose/components/scaffold), apply the supplied padding to the content, and account for [system bars and the keyboard](https://developer.android.com/develop/ui/compose/system/insets) without applying padding twice. If the app has top-level sections, [a navigation rail may replace the navigation bar](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation). Preserve the selected section. Keep the wizard’s steps within its own flow.

### What happens as the project grows

- **Another step is added.** If the offset equals the row height multiplied by the number of steps, three 56 dp rows give 168 dp and four give 224 dp. Let the parent container position the steps and the form based on the actual height of the step list. Allow scrolling or use a separate pane for long content.
- **Another screen uses the same element.** Check that `FormError` fits both a narrow column and a side pane without knowing which screen contains it. The theme controls color and style, the component controls its internal structure, and the parent controls width and position. Draft validation stays with the state owner.
- **The window changes size during input.** Enter a long string of text, open the keyboard, widen the window, and narrow it again. Make sure the current step, draft, and error are preserved, the action is available, and the preview has not created a second form. Check the affected states again with light and dark themes, larger text, and a long translation. For supported right-to-left languages, check order and spacing.
