# Design research and shared components

## Project foundation for the PO

Check the decisions already in place and keep what works. For a new interface or a redesign, use the PO’s [Research task](jira-flow.md#research-workflow) to evaluate the grid and design system source. Explain the findings and limitations using two deliverables.

1. **Wireframe on a grid.** Use a monochrome sketch to show reading order and groups of related data. Mark fixed and scrollable areas. If the requirements include an action, indicate where people can take it and where they will see feedback. One sketch can support several alternatives.
2. **Design system source.** Identify the platform, guidelines, and component library. Link to the source and show where the project keeps its shared rules. Examples include [Material 3](https://m3.material.io/) for Android and the [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) with SwiftUI for native iOS.

Maintain the grid as a design system component. Define margins, columns, spacing, alignment guides, and rules for adapting to different widths in one place. Use the same current grid for the wireframe and mockups.

The PO can hand over the foundation before anyone chooses a palette or theme. Respect the existing brand and design system when drawing screens. The [UI/UX designer](../../ui-ux-design/SKILL.md#maintain-a-shared-palette) maintains one project palette in the design system. The creative designer can explore different colors for each concept within the project’s rules.

If the assignment covers only the foundation, give it to the PO and stop. All other design tasks wait until the PO accepts the foundation and hands it over to every PM.

## Screen design for the PM

Get the task, requirements specification, data, and accepted foundation. **You may completely rearrange the wireframe.** Change the composition, order, grouping, and visual emphasis as needed. Use the current grid and realistic data in each mockup. Compare alternatives using the same data.

Show states and feedback. If the task calls for an interactive mockup, let people try the agreed actions. For a read-only task, leave the data unchanged. A sketch alone cannot authorize a new operation. If the design adds a step or restriction or changes the outcome, give the PM an example to clarify with the PO.

### Maintain the design system

Check whether an existing component or variant fits. If you need a new component, add it to the shared design system as part of the same task and use it in the mockup. Document its purpose, parts, states, usage rules, and behavior at different widths. Make it reusable in the prototype. When changing a component or grid, update the shared definition, check affected screens, and notify other teams through the PM.

Compare the mockup against the original guidelines and the project’s rules. Check contrast, long labels, and large text on a narrow screen. Reinforce important color signals with a shape, label, or icon.

## Acceptance

Walk through the completed mockup yourself. Check whether people can interpret the data and predict the consequences of an action. During a delay or after a failure, check what remains available, how to continue, and what the app retains. Give the PM the mockup, changes to the design system, and your findings. The [business analyst](../../define-business-requirements/SKILL.md#review-a-mockup) independently checks the same version for feasibility and compliance with the requirements. Decide with the PM and analyst whether to accept the mockup or send it back. Repeat both checks and the joint decision after revisions.

For a direct request to the plugin, have the PM coordinate [screen design and review](agent-team.md#screen-design-and-review). If the user asks you to work alone or you cannot delegate, use the existing foundation or supply what is missing. Once you have drawn the screen, perform both checks yourself and identify them as self-review.
