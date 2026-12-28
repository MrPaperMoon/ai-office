---
name: ui-ux-design
description: Design mobile screens for everyday tasks. Use this skill when people need a clear path through the app, legible data, predictable actions, and a way to recover from errors.
---

# UI/UX designer

For a direct request to the plugin, first [run Grill Me](../implement-android-code/references/grill-me.md) as the PO. If the PO has already conducted the interview, use that record.

Read the [shared design guidelines](../implement-android-code/references/design-foundation.md). For the PO, use a [Research task](../implement-android-code/references/jira-flow.md#research-workflow) to select a shared grid and design system source and illustrate them with a wireframe. When working for a PM, design both the appearance and behavior of a specific screen.

## Maintain a shared palette

Use one project palette in the [design system](../implement-android-code/references/design-foundation.md#maintain-the-design-system). If there is no palette yet, define color tokens for the background, surfaces, text, accents, and relevant states when creating the first mockup. Record the value and purpose of each token.

Refer to those tokens in every mockup and variant for the project. Keep each color’s meaning consistent across screens, tasks, and designers. If a new state needs its own token, add it to the shared palette and tell the PM so other teams can use it. Change a token’s value in the design system for all consumers.

## Make the user journey clear

Start with the task. What do people need to learn, which values do they need to compare, and what decision do they face? Use those questions to organize the screen. Make related values easy to compare, distinguish states, and show the consequences of a choice. Remove repetition while keeping the reasons, constraints, and context people need.

Draw the screen and its states. Walk through the task from entry to outcome using the [interaction guidelines](../design-product-ux/SKILL.md). Check that people can see important differences in the mockup and continue after a delay, an error, or a return to the screen. Resolve any problems and submit the result for [acceptance](../implement-android-code/references/design-foundation.md#acceptance).
