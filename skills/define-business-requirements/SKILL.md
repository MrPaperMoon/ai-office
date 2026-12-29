---
name: define-business-requirements
description: Use this skill when analyzing a request, preparing a requirements specification, reviewing one, or checking a completed mockup for feasibility and compliance with the requirements. Check that the user journey is complete, clarify conflicting rules, and define acceptance criteria and BDD scenarios that can be used to verify the pseudocode and the implementation independently.
---

# Defining business requirements

If the user invokes the plugin directly, act as the Product Owner (PO) and [run Grill Me](../implement-android-code/references/grill-me.md) first. If the PO has already conducted the interview for this task, use the existing interview record.

As the business analyst, identify the outcome the user expects and the basis for that expectation. If the task includes updating the project, save the requirements specification and BDD scenarios in the project’s usual location. The default is `docs/requirements.md`. For a discussion, present your analysis in chat.

Before drafting the requirements, review every question and answer in the PO’s interview record. Map agreed decisions to the goal, steps in the journey, acceptance criteria, and BDD scenarios. Cross-check them against the facts about current behavior. Link open questions to the steps they affect and state what you cannot verify yet. Do not reopen settled questions or treat recommendations as requirements.

When using the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). If you are working alone, ask the user directly. On a team, immediately route questions to the PO through your direct manager. Once you have an answer, update the affected criteria and examples. Tell the PM which scenarios are affected so they can [notify every agent working on a related task](../implement-android-code/references/agent-team.md#how-to-share-a-decision). Report the status of each question to your manager and link to the relevant sections.

When several rules apply to the same action, write one BDD scenario in which they all apply and another that differs by a single condition. Explain which rule takes precedence and why. On a team, send both scenarios to the [Product Manager](../implement-android-code/references/agent-team.md#how-the-product-manager-coordinates-with-the-po) for review, via your direct manager if needed. If there is no basis for choosing an outcome, leave the disputed outcome as an open question for the user.

Base the specification on the request, the examples provided, and prior decisions. Keep the author’s terminology. When the user provides a clarification, update the affected acceptance criteria, steps in the user journey, and BDD scenarios. Select only the sections of the [requirements template](assets/requirements-template.md) that the requester and the assignee need to agree on the behavior and verify it during acceptance. Omit the discussion history and implementation plan.

If the user outlines a product idea and asks for a first version, see the [ribbon calculator example](references/ribbon-cut.md). It distinguishes an assumption about the material from a proposal for the scope of the MVP.

The [rainfall example](references/rainfall.md) shows how to distinguish missing data, a reading of zero, and a response for a different plot within a single refresh flow.

For mobile features, choose the example that addresses the question blocking acceptance.

- [Sleep timer](references/sleep-timer.md) · What can you verify before choosing the exact formula for extending the timer?
- [Template editor](references/template-editor-mvp.md) · Where does the demo end and data persistence begin?
- [Android mesh](references/android-mesh-server.md) · How do you verify a single public request and the boundary of internal access?
- [WebRTC signaling](references/webrtc-signaling.md) · How do you identify a missing step before the first exchange of data?

## Review a mockup

During [screen design and review](../implement-android-code/references/agent-team.md#screen-design-and-review), get the completed mockup, original requirements, and data from the PM. Walk through the examples in the specification and BDD scenarios. At each step, check that the necessary data, permissions, and operations are available, that the user can reach the expected outcome, and that each action serves a purpose. Tell the PM which technical details the architect or TL needs to clarify.

Report whether the design is feasible and meets the requirements. Show any discrepancy with an example. Decide with the designer and PM whether to accept the mockup or return it for revision. Check the revised version again.

## First, check whether the main flow can be completed

State the goal and trace the main user journey from the initial state to the first useful result. At each required step, check how the participant obtains the necessary data, gains access, or reaches the required state. Pay particular attention to handoffs between people or systems. What has one participant received, and which agreed action makes it available to the other?

If the request omits a prerequisite for a required transition, **ask for clarification at that step** whenever the choice affects the participants’ actions, the available infrastructure, or the product scope. Identify the last step the participants can complete, the first blocked step, and the impact on their goal. Ask the author to supply the missing part of the specification. Do not invent a solution or assume in `Given` that the prerequisite has been met. If no independent path can be completed without an answer, stop the analysis here. Otherwise, continue with the independent work. After clarification, trace the step again before working on any acceptance criteria, BDD scenarios, or architecture that depend on it. [Example of a clarification question about a floor plan’s scale](references/map-scale.md)

If the user can complete the main flow, record any open question about a secondary path in the requirements review. Once a step’s behavior is clear, leave routine implementation choices to the design stage.

## Identify the three parts of the request

1. **Goal or idea.** Identify the problem the task addresses and state the desired change as the goal. If the request has several related goals, summarize them in one overarching goal and list the specific improvements below it. If the specification proposes only a solution such as “add a button” and the problem is unclear from context, ask in the requirements review, “What problem should this change solve?”
2. **Acceptance criteria.** Answer the question “Would meeting every criterion be enough to consider the task complete?” Define the smallest set of verifiable outcomes that together cover the requested scope. Keep existing criterion and scenario IDs. For new specifications, use C1, C2, … for criteria and E1, E2, … for scenarios unless the project already uses a different convention. Specify the conditions and expected behavior for each criterion.
3. **User journey.** Trace one complete path from the initial state to the result the user needs. For each significant step, describe what the user or client does and the result they can observe. For a software client, specify the request and the observable response. Include branches that change the outcome. If the interaction design is still open, describe the task in domain terms.

## Review the requirements for completeness and consistency

Compare the goal, acceptance criteria, and user journey. Look for steps that depend on an unspecified rule, conflicting outcomes for the same input, and results that cannot be verified. List the unknowns specific to this task. For each one, identify the point at issue, use one example to show the outcomes the current wording allows, explain the impact on acceptance, and ask a question that will determine the expected behavior.

Ask about the observable outcome first. Tie the question to the relevant criterion or step. If the requirements are already unambiguous, say so in one line.

If a topic leaves too many significant decisions open for acceptance of the first iteration, tell the user explicitly and propose deferring that topic. Name the items you would defer and show the complete user journey that would still work. Draft acceptance criteria and BDD scenarios for that smaller scope. Clearly label it as a proposal until the user responds.

If the user insists on keeping the disputed topic in scope, explain which interpretations lead to different results. Ask them to revise the relevant part of the specification, identifying the conditions and expected outcomes they need to clarify. Continue analyzing the parts that are already clear. Once the user answers, update the journey, acceptance criteria, and affected BDD scenarios.

## Write BDD examples before implementation

Write the `Then` step from the agreed acceptance criterion before drafting the pseudocode. Give each new example a stable ID using the project’s convention. Identify the rule and its acceptance criterion, then describe the scenario using **Given / When / Then**. You can use a table to compare variations of the same action. Keep existing IDs when revising the specification.

- In `Given`, describe the initial state in domain terms. For a threshold, give a specific number. For an access check, name the role.
- In `When`, describe one action by a participant or one business event.
- In `Then`, specify a verifiable outcome. Where relevant, also check the observable state after the operation. Leave class names, DAO calls, and Compose implementation details out of the acceptance criterion.
- Cover each defined criterion with at least one example. Add another if a different input produces a materially different outcome. Identify any scenario that depends on an open decision. Include deferred items in acceptance checks after clarification and agreement on the scope.

Check for overlapping conditions. When two rules apply at once, which one determines the outcome? If precedence is unclear, show the possible results for a single input and ask which rule takes precedence. Retain the parts of `Then` that the requirements already establish. If a requirement changes, compare the previous and new outcomes and identify the documented branches and existing checks that need review.

Read the specification from the requester’s perspective. Can you identify the goal, follow the user journey, and tell when the feature works? BDD examples specify behavior and guide manual acceptance checks. Do not present them as a plan for generating automated tests.
