# UI components, styles, and screen layout

## How to choose the right guidelines

Identify the UI toolkit used by the screen you are changing. Check its imports, the module’s dependencies, and a similar screen in the project. A single KMP project can use Compose on Android and SwiftUI on iOS.

1. Start with [Material 3 → Develop](https://m3.material.io/develop). If Material covers the target platform, follow its guidance. Check **Availability & resources** on the component page for your toolkit, then verify the API against the library version the project uses. A version that includes the standard button may lack its M3 Expressive variant.
2. If the library lacks the variant you need, see whether existing project code and available Material components can reproduce its behavior, semantics, and theming. A library upgrade or a migration from M2 to M3 needs a separate justification.
3. If Material has no guidance for the platform or interaction, look up the official platform guidelines and SDK documentation online. For a “Receive notifications” setting, for example, use a [Switch](https://developer.android.com/develop/ui/compose/components/switch) in Compose on Android. For native iOS, check the [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/toggles) and [SwiftUI Toggle](https://developer.apple.com/documentation/swiftui/toggle). For WinUI, see [ToggleSwitch](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/toggles). Cite the source that informed your choice.

If material.io only shows a prompt to enable JavaScript, open it in a browser or consult the toolkit’s official documentation for that component. A blank page tells you nothing about platform support.

## Which component should you use?

Complete the sentence “The user … and the app …”. A control labeled “button” in a mockup might execute a command, change a selection, or open another screen. Find the component family that fits the interaction in the [Material catalog](https://m3.material.io/components), then check how the project handles similar cases.

Consider a control labeled “Notifications”. What changes when the user taps it? Use a `Switch` to turn notification delivery on or off, a clickable row to open notification settings, or a `FilterChip` to show only notifications in a mixed feed.

| What should happen | What to look for in Material and Compose | What determines the choice |
|---|---|---|
| Create an item or confirm input | [Floating action button](https://m3.material.io/components/floating-action-button/overview), [buttons](https://m3.material.io/components/buttons/overview) | A floating Create action can remain visible as the list scrolls. A filled `Button` works well for Confirm when it submits a form. |
| Select options | `RadioButton`, `Checkbox`, [FilterChip](https://developer.android.com/develop/ui/compose/components/chip) | Use radio buttons to choose one option from a group, checkboxes for independent items, and chips to filter results. |
| Enter or correct a value | [Text fields](https://m3.material.io/components/text-fields/overview) | For an error in one field, check `isError` and `supportingText`. Explain what to fix alongside that field. If the error involves several fields, show it next to the group. |
| Inspect an item | `ListItem`, `Card`, `Surface` | Use consistent rows to make list items easy to compare. Use a card to group details about one item. A screen reader should never announce a noninteractive preview as a button. |
| Report a result | [Snackbar](https://developer.android.com/develop/ui/compose/components/snackbar), [Dialog](https://developer.android.com/develop/ui/compose/components/dialog) | Use a Snackbar for a brief message with an undo option. Consider a dialog if the user must make a decision before continuing. |
| Switch sections or move between steps | `NavigationBar`, `NavigationRail`, tabs, [progress indicator](https://m3.material.io/components/progress-indicators/overview) | Distinguish top-level navigation, switching between related views in a section, and progress through a single task. If users can jump to a step, give each destination its own accessible action. |

### How to read a component page

Suppose a wizard lets the user create a custom button. Work through the documentation for the wizard’s Confirm button, starting with what it does and ending with details you can verify.

| Section of the Buttons page | What to decide |
|---|---|
| [Overview](https://m3.material.io/components/buttons/overview) | Confirm issues one command per tap, so a standard button fits. A toggle would retain a selected state after the tap. |
| [Guidelines](https://m3.material.io/components/buttons/guidelines) | Choose placement and visual emphasis. Confirm is the primary action on the form, so use a filled button. Give Back less emphasis. |
| [Specs](https://m3.material.io/components/buttons/specs) | Look up the selected variant’s anatomy, dimensions, shape, padding, label and icon styles, and colors for each state. By default, an enabled filled button uses `primary` for its container and `onPrimary` for its label. Check both against [ButtonDefaults](https://developer.android.com/reference/kotlin/androidx/compose/material3/ButtonDefaults). |
| [Accessibility](https://m3.material.io/components/buttons/accessibility) | Check the accessible name, role, focus, activation, and behavior with larger text. On Android, check for a [touch target of at least 48 × 48 dp](https://developer.android.com/develop/ui/compose/accessibility/api-defaults). The visible element can be shorter. |

Reuse an existing project component that provides this behavior. If there is none, start with a [standard button](https://developer.android.com/develop/ui/compose/components/button). Use the library’s built-in handling of press, focus, and hover. Decide what a second tap should do given the effect of the first. Verify that the button looks and behaves consistently with whether the action is available.

## Where to find a color in the project

Check [Styles](https://m3.material.io/styles) for the relevant color, type, or shape role and [Customization](https://m3.material.io/foundations/customization) for what changes with the theme. A design token gives a style value a name. For example, a filled button uses the `primary` role for its background. Light and dark color schemes can assign different values to [the same role](https://m3.material.io/styles/color/system/overview).

First identify the button state and which part you are inspecting, such as the container, label, or icon. Start at the call site and trace the color back through the UI toolkit.

1. **Call site.** Inspect the component, any wrapper around it, and the arguments passed to both. Trace `colors`, `containerColor`, `contentColor`, `Text(color = …)`, `Icon(tint = …)`, and any conditional logic based on `enabled`. If no value is supplied, inspect the implementation and its `*Defaults` object. Text and icons may inherit `LocalContentColor`.
2. **Theme.** For [Compose Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3), find the closest enclosing `MaterialTheme` or app theme. Trace `colorScheme` back to where the app selects a light, dark, or dynamic scheme and defines the role. Look in `Theme.kt`, `Color.kt`, the design system package, and its extensions. Trace `typography` and `shapes` the same way.
3. **Android Views.** For [XML layouts and Views](https://developer.android.com/develop/ui/views/theming/themes), inspect the view’s attributes and style. If they reference `?attr/colorPrimary`, resolve it against the active theme, including local overrides. Check `values`, `values-night`, and color state lists in `res/color`. Searching for a hex value will miss dynamic colors.

### Three sources of color

Identify where the color is set and which other elements a change there would affect.

| Visible element | Where to look | What affects the result |
|---|---|---|
| Label for the selected step | `MaterialTheme.colorScheme.primary` and the color scheme of the nearest theme | Changing the role affects every component that uses it. Check light, dark, and dynamic schemes. |
| Background of an enabled button | The `colors` argument at the call site and `ButtonDefaults.buttonColors` | A local override can bypass `primary`. Check how the app selects a color and which colors apply when the button is disabled. |
| Preview background | A value from the draft being edited, such as `Color(draft.color)` | The user chose this color. Preserve it and check the contrast of any text drawn over it. |

Tap a gray button with the form incomplete. If the tap validates the form and reveals an error, setting `enabled = false` would take that feedback away. When the action really is disabled, check `disabledContainerColor` and `disabledContentColor`.

Check contrast too. A white label on `Color.Gray` (`#888888`) has a contrast ratio of about 3.54∶1. For regular 14 sp text, [Android recommends at least 4.5∶1](https://developer.android.com/guide/topics/ui/accessibility/apps). To improve legibility, choose a pair of colors with sufficient contrast for the enabled button and keep the text explaining the error.

## How to style a simple component

Keep the library defaults when the standard style fits. To change the same role across the app, update the theme and check other components that use it. For a distinct role such as a warning, first look for an existing pair of container and content colors. If needed, [extend the theme](https://developer.android.com/develop/ui/compose/designsystems/custom) with `warningContainer` and `onWarningContainer` and define both in every supported color scheme.

**Example.** Several forms need to keep an error visible next to a group of fields until the user fixes it. For one field, supporting text is enough. For a group, build a `FormError` component from `Surface` and `Text`. This example pairs `errorContainer` with `onErrorContainer` and uses the `bodyMedium` text style and `medium` shape. The 16 dp of padding is illustrative. Use the project’s spacing scale if it has one.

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

Put a shared component like this in its own file, such as `widget/FormError.kt`. The screen supplies the localized message, decides when to show it, and sets the spacing around the component. The component controls its own styling and [announces changes to the message](https://developer.android.com/develop/ui/compose/accessibility/semantics). Verify with TalkBack that users hear the error once, without duplicate announcements or repetition on every keystroke.

## How to arrange components and adapt the screen layout

Use the [Layout overview](https://m3.material.io/foundations/layout/layout-overview/overview) to map out the screen hierarchy. What must be visible at the same time? What scrolls? Which action must stay within reach? Place navigation, main content, and supporting panes first. Then set margins, columns, alignment, and spacing between adjacent elements.

Choose a [layout pattern](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) based on how the data fits together. Use **list-detail** for a list and the selected item, a **supporting pane** for an editor and its preview, and a **feed** with a variable number of columns for equally important cards.

### Example of adapting a wizard to different window sizes

Suppose users need to see a preview as they type. Here is one layout for Android. Start with the [window size class](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes), then measure the width and height available to the pane itself after accounting for navigation and margins.

| Available window width | How to place the form and preview |
|---|---|
| Compact, below 600 dp | One scrolling column. Put the step heading above the fields and the preview after them. If the action is pinned to the bottom, leave room for it and the on-screen keyboard. |
| Medium, 600 ≤ width < 840 dp | Limit the form’s width and center it. Move the preview alongside the form if both fit without compromising legibility. |
| Expanded, 840 ≤ width < 1200 dp | Place the editor and preview side by side. Both read the same draft. Keep the action in the editor pane. |
| Large from 1200 dp and extra large from 1600 dp | Limit the content width as described in [Desktop Layout](https://m3.material.io/foundations/desktop/layout). Center the form if it is the only content. Check mouse interaction, visible keyboard focus, and Tab order. |

In Compose, apply the padding provided by [Scaffold](https://developer.android.com/develop/ui/compose/components/scaffold) to its content. Account for [system bars and the keyboard](https://developer.android.com/develop/ui/compose/system/insets) without applying the same insets twice. For top-level sections, [a navigation rail may replace the navigation bar](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation). Keep the same section selected and keep navigation between steps local to the wizard.

### What happens as the project grows?

- **A step is added.** An offset based on the number of steps grows from 168 dp for three 56 dp rows to 224 dp for four. Let the parent lay out the step list and form using the list’s measured height. For longer content, allow scrolling or use a separate pane.
- **A second screen uses the same component.** Check that `FormError` fits both a narrow column and a side pane without knowing which screen contains it. The theme controls color and style, the component controls its internal structure, and the parent controls width and placement. Draft validation stays with the state owner.
- **The window size changes while the user is typing.** Enter a long string, bring up the keyboard, widen the window, and narrow it again. Verify that the current step, draft, and error survive, the action is still available, and the preview has not created a second form. Repeat with light and dark themes, larger text, and a long localized string. For supported right-to-left languages, check layout order and spacing.
