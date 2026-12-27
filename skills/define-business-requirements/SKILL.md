---
name: define-business-requirements
description: Use when analyzing a request, drafting a requirements specification, or reviewing an existing one. Check that the user journey is complete, clarify conflicting rules, and record acceptance criteria and BDD scenarios that let reviewers verify the pseudocode and the implementation independently.
---

# Define business requirements

As the business analyst, identify the outcome the user expects and the basis for that expectation. If the task calls for writing to the project, save the requirements specification and BDD examples in the project’s usual location, defaulting to `docs/requirements.md`. For a discussion, present the result in chat.

When working as part of the plugin, follow the [rules for managing subagents](../implement-android-code/references/agent-team.md). When working on your own, ask the user directly. On a team, immediately route questions through your direct manager to the PO. Once you have an answer, update the criteria and examples. Tell the PM which scenarios are affected so they can [relay the decision to all agents working on related tasks](../implement-android-code/references/agent-team.md#how-to-share-a-decision). Report the status of the questions to your manager and link to the affected sections.

If several rules affect the same action, write a BDD example in which they apply together and a second example that differs by just one condition. Explain what establishes precedence. On a team, send the examples through your manager to the [Product Manager](../implement-android-code/references/agent-team.md#how-the-product-manager-coordinates-with-the-po) for review. If nothing establishes precedence, leave the disputed outcome open as a question for the user.

Work from the request, the examples provided, and decisions already made. Keep the author’s terminology. When the user clarifies something, update the affected criteria, journey steps, and scenarios. From the [requirements template](assets/requirements-template.md), select what the requester and implementer need to agree on the behavior and verify it at acceptance. Keep the discussion history and implementation plan out of the requirements. In the [mosaic exercise](references/mirror-paint.md), you can verify how cell locks work while the team is still discussing how to count changes.

If the request combines a product vision with a request for a first release, see the [example of cutting ribbon to length](references/ribbon-cut.md). It separates an assumption about the material from a proposal for the scope of the MVP.

In the [rainfall example](references/rainfall.md), one refresh flow distinguishes missing data, a reading of zero, and a response for a different plot.

For mobile scenarios, choose an example based on the question holding up acceptance.

- [Sleep timer](references/sleep-timer.md) shows what you can verify before choosing the exact formula for extending the timer.
- [Template editor](references/template-editor-mvp.md) shows where a preview demo ends and persistence begins.
- [Android mesh](references/android-mesh-server.md) shows how to verify one public request and the limits of internal access.
- [WebRTC signaling](references/webrtc-signaling.md) shows how to find a missing step before the first data exchange.

## First, check whether the main journey is possible

State the goal and walk through the journey from the initial state to the first useful outcome. At each required transition, check how the participant obtains the necessary data, access, or state. Pay particular attention to handoffs between people or systems. What has one participant already received, and what agreed action gets it to the other?

If the request omits a prerequisite for a required transition and the choice would change what participants do, what infrastructure is available, or what the product covers, **send that transition back for clarification**. Identify the last reachable step, the first blocked step, and the impact on the goal. Ask the author to supply the missing part of the requirements. Do not fill the gap with an invented solution or assume the missing state in the Given step. If no independent journey is possible without an answer, stop the analysis there. Otherwise, continue with the independent part. Once the author clarifies the transition, walk through it again before working on any criteria, BDD examples, or architecture that depend on it. [Example of a question about a floor plan’s scale](references/map-scale.md).

If the main journey is already possible, record open questions about secondary paths in the requirements review. For example, you can verify cell colors after a stroke while the counter rules are still under discussion. Routine implementation choices within a well-defined transition belong in design.

## Identify the three parts of the request

1. **Goal or idea.** Identify the problem and express the goal as the desired change. If the request includes several related goals, summarize their common purpose and describe the individual improvements below it. If the request gives only a solution, such as “add a button”, and the underlying problem is unclear, include “What problem should this change solve?” in the requirements review.
2. **Acceptance criteria.** Ask whether meeting every item on the list would be enough to consider the task complete. List the smallest set of verifiable outcomes that together cover the requested scope. Label them C1, C2, and so on. For each one, state what must work and under what conditions.
3. **User journey.** Trace one complete journey from the starting situation to the point where the user gets value. At each significant step, state what the user or client does and the result available to them. For a software client, describe the request and observable response. Include branches where they change the outcome. If the interaction is still undecided, use the language of the domain.

## Review the requirements for gaps and inconsistencies

Compare the goal, criteria, and journey. Look for steps that rely on missing rules, statements that imply different outcomes, and results that cannot be verified. Identify the unknowns specific to this task. For each issue, point to the disputed wording, use one example to show the outcomes it currently permits, explain how that affects acceptance, and ask a question that lets the user choose the expected behavior.

Ask about the observable outcome first. Tie the question to the relevant criterion or step. If the requirements are already unambiguous, say so in one line.

If a topic leaves too many important decisions open for the team to accept the first iteration, tell the user directly and propose deferring it. Name the specific items to set aside and show the complete journey that would remain. Write criteria and BDD examples for that proposed scope. Until the user responds, describe the scope as a proposal.

If the user insists on including the disputed topic, explain which interpretations produce different outcomes and ask them to reword the relevant part of the specification. Identify the conditions and outcomes they need to state. Continue analyzing the parts that are already clear. After clarification, update the user journey, acceptance criteria, and relevant BDD scenarios.

## Write BDD examples before implementation

Derive Then from the agreed criterion and record it before working on pseudocode. Give each example a stable ID such as E1. Identify the rule under test, the criterion, and the **Given / When / Then** steps. A table works well for several variations of one action. Keep the IDs of unchanged examples when revising the document.

- In the Given step, describe the state of the domain. Use a specific number for a threshold and a specific role for access rights.
- In the When step, specify the participant’s action or one event that matters to the business.
- In the Then step, state a verifiable outcome. Where it matters, also check the observable state after the operation. Keep class names, DAO calls, and Compose details out of the criterion.
- Cover each settled criterion with at least one example. Add another if a different input leads to a materially different outcome. If an open decision affects a scenario, identify which scenario awaits clarification. Bring deferred topics back into acceptance once they are clear and their scope is agreed.

Check for overlapping conditions. When two rules apply at once, which one determines the outcome? If the answer is missing, show the possible results for one input and ask which rule takes precedence. Keep the parts of Then that are already known. When a requirement changes, show how the new outcome differs from the old one and identify which parts of the documentation and existing checks need review.

Read the result from the requester’s perspective. Is the goal clear? Can the reader follow the journey and recognize success? BDD examples serve as a specification and a basis for manual acceptance. Do not present them as a plan for generating automated tests.
