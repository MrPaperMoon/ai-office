---
name: define-business-requirements
description: Analyze a request and write or review a requirements specification. Trace the end-to-end user journey, clarify conflicting rules, and define acceptance criteria and BDD scenarios that reviewers can use to verify the pseudocode and the implementation independently.
---

# Defining business requirements

If the user invokes the plugin directly, act as the Product Owner (PO) and [run Grill Me](../implement-android-code/references/grill-me.md) first. If the PO has already conducted the interview for this task, use the existing interview record.

As the business analyst, identify the outcome the user expects and the requirement, example, or decision that establishes it. If the task includes updating the project, save the requirements specification and BDD scenarios in the project’s usual location. The default is `docs/requirements.md`. For a discussion, present your analysis in chat.

Before drafting the requirements, review every question and answer in the PO’s interview record. Map agreed decisions to the goal, user actions, acceptance criteria, and BDD scenarios. Check your understanding against the app’s current behavior. Link open questions to the steps they affect and state what you cannot verify yet. Do not reopen settled questions or treat recommendations as requirements.

When using the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). If you are working alone, ask the user directly. On a team, promptly route questions to the PO through your manager. Once you have an answer, update the affected criteria and examples. Tell the PM which scenarios changed so they can [notify every agent working on a related task](../implement-android-code/references/agent-team.md#how-to-share-a-decision). Report the status of each question to your manager and link to the relevant sections.

When several rules apply to the same action, write one BDD scenario in which they all apply and another that differs by a single condition. Explain which rule takes precedence and why. On a team, send both scenarios through your manager to the [Product Manager](../implement-android-code/references/agent-team.md#how-the-product-manager-coordinates-with-the-po) for review. If the requirements and prior decisions leave precedence open, ask the user which outcome they expect.

Base the specification on the request, the examples provided, and prior decisions. Keep the author’s terminology. When the user clarifies a rule, update the affected acceptance criteria, steps in the user journey, and BDD scenarios. Select only the sections of the [requirements template](assets/requirements-template.md) that the requester and developer need to agree on the behavior and verify it during acceptance. Omit the discussion history and implementation plan.

When a request describes both a long-term product vision and a first release, see the [ribbon calculator example](references/ribbon-cut.md). It distinguishes an assumption about material lost in cutting from a proposal to limit the MVP to a single roll.

The [rainfall example](references/rainfall.md) shows how a single refresh operation handles a missing reading, a valid reading of zero, and a late response for a previously selected plot.

For mobile features, choose the example that addresses the question blocking acceptance.

- [Sleep timer](references/sleep-timer.md) · What can you verify before choosing the exact formula for extending the timer?
- [Template editor](references/template-editor-mvp.md) · Is a live preview enough for the demo, or must the app also save the template?
- [Android mesh](references/android-mesh-server.md) · How do you verify a public request and check that internal operations stay inaccessible to external clients?
- [WebRTC signaling](references/webrtc-signaling.md) · Which step is missing before the peers can exchange their first message over the data channel?

## First, check whether the main flow can be completed

State the goal and trace the main user journey from the initial state to the first useful result. At each required step, check how the participant obtains the necessary data, gains access, or reaches the required state. Pay particular attention to handoffs between people or systems. What has one participant received, and which agreed action makes it available to the other?

If a required step lacks a prerequisite, **ask for clarification at that step** whenever the choice affects the participants’ actions, the available infrastructure, or the product scope. Identify the last step the participants can complete, the first blocked step, and the impact on their goal. Ask the author to supply the missing part of the specification. Do not invent a solution or assume in `Given` that the prerequisite has been met. If every use case depends on the answer, stop the analysis here. Otherwise, continue with the independent use cases. After clarification, trace the step again before working on any acceptance criteria, BDD scenarios, or architecture that depend on it. [Example of a clarification question about a floor plan’s scale](references/map-scale.md)

If the user can complete the main flow, record any open question about a secondary path in the requirements review. Once a step’s behavior is clear, leave routine implementation choices to the design stage.

## Identify the three parts of the request

1. **Goal or idea.** Identify the problem and describe the improvement the user wants. If several changes serve the same purpose, state that purpose once and list the individual improvements below it. If the request proposes a solution such as “add a button” without explaining the problem, ask in the review, “What problem should this change solve?”
2. **Acceptance criteria.** Would meeting every criterion be enough to consider the task complete? Define the smallest set of verifiable outcomes that together cover the requested scope. Label them C1, C2, and so on. Specify the conditions and expected behavior for each criterion.
3. **User journey.** Trace one complete path from the initial state to the result the user needs. For each significant step, describe what the user or client does and the result they can observe. For a software client, specify the request and the observable response. Include branches that change the outcome. If the interaction design is still open, describe the task in domain terms.

## Review the requirements for completeness and consistency

Compare the goal, acceptance criteria, and user journey. Look for steps that depend on an unspecified rule, conflicting outcomes for the same input, and results that cannot be verified. For each gap in this request, identify the relevant wording and use a single input to demonstrate the possible outcomes. Explain what the team cannot verify until the ambiguity is resolved, then ask which behavior the user expects.

Ask about the observable outcome first. Tie the question to the relevant criterion or step. If the requirements are already unambiguous, say so in one line.

If too many product decisions remain open to define acceptance for the first iteration, explain the problem and propose deferring the affected work. Name the items you would defer and show the complete user journey that would still work. Draft acceptance criteria and BDD scenarios for that smaller scope. Clearly label it as a proposal until the user agrees.

If the user wants to keep those items in scope, use examples to show which interpretations lead to different results. Ask them to revise the relevant part of the specification, identifying the conditions and expected outcomes they need to clarify. Continue analyzing the parts that are already clear. Once the user answers, update the journey, acceptance criteria, and affected BDD scenarios.

## Write BDD examples before implementation

Write the `Then` step from the agreed acceptance criterion before drafting the pseudocode. Give each example a stable ID such as E1. Identify the rule and its acceptance criterion, then describe the scenario using **Given / When / Then**. You can use a table to compare variations of the same action. Keep the IDs of unchanged examples when revising the specification.

- In `Given`, describe the initial state in domain terms. For a threshold, give a specific value. For an access check, name the role.
- In `When`, describe one action by a participant or one business event.
- In `Then`, specify the observable outcome. When the resulting state matters, describe what the user or client can verify after the operation. Leave class names, DAO calls, and Compose implementation details out of the acceptance criterion.
- Cover each defined criterion with at least one example. Add another if a different input produces a materially different outcome. Identify any scenario that depends on an open decision. Include deferred items in acceptance checks once their behavior is clear and the user has agreed to the scope.

Check for overlapping conditions. When two rules apply at once, which one determines the outcome? If precedence is unclear, show the possible results for a single input and ask which rule takes precedence. Retain the parts of `Then` that the requirements already establish. If a requirement changes, compare the previous and new outcomes and identify the documented branches and existing checks that need review.

Read the specification from the requester’s perspective. Can you identify the goal, follow the user journey, and tell when the feature works? BDD examples specify behavior and guide manual acceptance checks. Do not present them as a plan for generating automated tests.
