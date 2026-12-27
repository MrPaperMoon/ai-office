---
name: define-business-requirements
description: Analyze feature requests and write or review requirements specifications. Trace the end-to-end user journey, surface missing prerequisites and conflicting rules, and define acceptance criteria and BDD scenarios that reviewers can use to check the pseudocode and implementation independently.
---

# Defining business requirements

As the business analyst, establish what the user expects to happen and which requirement or decision supports that expectation. If the task includes updating the project, write the specification and BDD scenarios in the project’s usual location, defaulting to `docs/requirements.md`. For a discussion, present your analysis in chat.

When using the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). If you are working alone, ask the user directly. On a team, promptly route questions to the PO through your manager. Once you have an answer, update the affected criteria and examples. Tell the PM which scenarios changed so they can [notify every agent working on a related task](../implement-android-code/references/agent-team.md#how-to-share-a-decision). Report the status of each question to your manager and link to the relevant sections.

When several rules apply to the same action, write one BDD scenario that triggers them together and another that differs by a single condition. Identify the rule that takes precedence and cite the decision that establishes it. On a team, send both scenarios through your manager to the [Product Manager](../implement-android-code/references/agent-team.md#how-the-product-manager-coordinates-with-the-po) for review. If the requirements do not establish precedence, ask the user which outcome they expect.

Base the specification on the request, supplied examples, and decisions already made. Preserve the author’s domain terminology. When the user clarifies a rule, update the affected acceptance criteria, steps, and scenarios. Use only the sections of the [requirements template](assets/requirements-template.md) that help the stakeholder and developer agree on the behavior and verify it at acceptance. Omit discussion history and implementation plans. In the [mosaic editor](references/mirror-paint.md), for example, you can verify that a locked cell blocks the stroke while the team is still deciding what the counter should display.

When a request describes both a long-term product vision and a first release, see the [ribbon calculator example](references/ribbon-cut.md). It distinguishes an assumption about material lost in cutting from a proposal to limit the MVP to a single roll.

The [rainfall example](references/rainfall.md) uses one refresh operation to distinguish a missing reading, a valid reading of zero, and a response for the wrong plot.

For mobile features, choose the example that best matches the unresolved acceptance question.

- [Sleep timer](references/sleep-timer.md) · What behavior can you verify before the user decides how an extension affects the deadline?
- [Template editor](references/template-editor-mvp.md) · Does the demo end at preview, or must the app save the template?
- [Android mesh](references/android-mesh-server.md) · Which requests can an external client make, and which operations are internal to the network?
- [WebRTC signaling](references/webrtc-signaling.md) · How do the peers establish a channel before sending the first playback command?

## First, check whether the main flow can be completed

State the goal, then walk through the primary use case from the initial state to the first result the user can use. At each required step, identify how the person or system acting next gets the data, permissions, or state it needs. Pay particular attention to handoffs. What does one party already have, and which agreed step makes it available to the other?

If a required step lacks a prerequisite and filling the gap would change the user’s actions, available infrastructure, or product scope, **ask for clarification at that step**. Show the last step that works, the first one that cannot proceed, and how the gap affects the goal. Ask the author to complete that part of the specification. Do not invent a solution or assume the missing prerequisite in the Given step. If every use case depends on the answer, stop the analysis here. Otherwise, continue with the independent flows. Once the author answers, walk through the step again before defining any acceptance criteria, BDD scenarios, or architecture that depend on it. [Example of a clarification question about a floor plan’s scale](references/map-scale.md)

If the primary flow works, list unresolved questions about alternative paths in the requirements review. For instance, you can verify the colors after a stroke before settling the counter rule. Leave routine implementation choices for the design stage when the behavior of the step is already clear.

## Identify the three parts of the request

1. **Goal or idea.** Identify the problem and describe the improvement the user wants. If several changes serve the same purpose, state that purpose once and list the individual improvements below it. If the request proposes a solution such as “add a button” without explaining the problem, ask in the review, “What problem should this change solve?”
2. **Acceptance criteria.** Would meeting every criterion be enough to call the work complete? Define the smallest set of independently verifiable outcomes that together cover the requested scope. Label them C1, C2, and so on. Specify the conditions and expected behavior for each one.
3. **User journey.** Trace one complete flow from the initial situation to the user’s goal. At each significant step, name the action and what the user or client can observe afterward. For an API client, specify the request and observable response. Include alternative paths when they change the outcome. If the interaction design is still open, describe the task in domain terms.

## Review the requirements for completeness and consistency

Compare the goal, criteria, and user journey. Look for steps that depend on an unspecified rule, conflicting expectations for the same input, and outcomes that cannot be verified. For each gap in this particular request, quote or identify the wording in question. Use one concrete example to show the different outcomes it allows, explain what that prevents the team from verifying, and ask which behavior the user expects.

Ask about the observable outcome first. Tie the question to the relevant criterion or step. If the requirements are already unambiguous, say so in one line.

If too many product decisions remain open to define acceptance for the first iteration, explain the problem and propose deferring the affected work. Name the items you would defer and show the complete user journey that would still work. Draft acceptance criteria and BDD scenarios for that smaller scope. Clearly label it as a proposal until the user agrees.

If the user wants to keep those items in scope, use examples to show which interpretations lead to different results. Ask them to revise the relevant part of the specification, identifying the conditions and expected outcomes they need to clarify. Continue analyzing the parts that are already clear. Once the user answers, update the journey, acceptance criteria, and affected BDD scenarios.

## Write BDD examples before implementation

Derive the Then step from the agreed acceptance criterion before writing the pseudocode. Give each scenario a stable ID such as E1. Identify the business rule, link it to the criterion, and specify **Given / When / Then**. Use a table for variations of the same action. Preserve the IDs of unchanged scenarios across revisions.

- Given establishes the initial domain state. Use an actual number for a threshold or a specific role for a permission check.
- When describes a single user action, client request, or business event.
- Then states the observable outcome, including the resulting state when it matters. Leave class names, DAO calls, and Compose implementation details out of the acceptance criterion.
- Cover each agreed criterion with at least one example. Add another when a different input produces a materially different outcome. Mark any scenario that depends on an unresolved decision. Include deferred items in acceptance once their behavior and scope have been agreed.

Check for overlapping conditions. When two rules apply at once, which one determines the outcome? If the answer is missing, show the possible results for one input and ask which rule takes precedence. Keep the parts of Then that are already known. When a requirement changes, show how the new outcome differs from the old one and identify which parts of the documentation and existing checks need review.

Read the specification as the person who requested the feature. Can you identify the goal, follow the steps, and tell when the feature works? BDD scenarios specify behavior and guide manual acceptance. Do not treat them as instructions to generate automated tests.
