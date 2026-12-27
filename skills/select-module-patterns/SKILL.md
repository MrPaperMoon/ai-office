---
name: select-module-patterns
description: Use when you have requirements and a module diagram for an Android/Kotlin project and need to choose each module’s internal architecture. Choose presentation, domain, and data patterns that fit the module’s scope and layer. Explain the benefits and costs, and show how to verify the choice against a scenario.
---

# Choose the architecture of each module

As Team Lead, divide the feature into operations that can be verified. If the project has module READMEs, open the sections for the contracts you need. For a local revision, limit the diagram to the changed operation, its dependencies, and affected consumers. Preserve the decisions already made for other modules.

When working as part of the plugin, follow the [rules for managing subagents](../implement-android-code/references/agent-team.md). [Check the developer’s solution yourself](../implement-android-code/references/agent-team.md#how-the-team-lead-checks-a-solution) before independent review. If the work was delegated to you, report the assignment of operations and the verification results to your direct manager.

Start with the outputs of `define-business-requirements` (criteria, BDD examples, open questions) and `systeam-design` (diagram, responsibilities, public types, dependencies, and entry points), or equivalent material. Preserve module names, criterion IDs, and ownership of ports and state. If code exists, distinguish the current design from the proposal. If a fact is missing for a particular decision, say which answer would change your choice and continue with the other modules.

If the design specifies behavior that is still an open question in the requirements, highlight the discrepancy and link to both sources. Choose the architecture for the confirmed criteria first. Mark decisions that would become necessary if the scope expands as conditional and name the question each depends on. Keep the original criterion numbers.

Coordinate dependencies with the PM and assign implementation work within your branch. At feature handoff, assign the [technical review](../implement-android-code/references/agent-team.md#technical-review-under-the-team-lead) to an independent reviewer in your branch. Give the PM the verdict and the exact version reviewed. You can return revisions to the original assignee. Use a new reviewer for an independent recheck.

## Assess complexity from behavior

Go through the nodes in the diagram. For a module with mixed responsibilities, give each responsibility its own row while retaining the module’s build boundary. If a composition root, type library, or platform mechanism needs no choice from the three layers below, state its role and explain why. Consider `no_domain` for a simple path with no independent business rules. If the diagram already assigns domain responsibility, identify its owner. Propose any boundary change separately and give the reason.

| Layer | What to look for in the requirements and diagram |
|---|---|
| Presentation | Which states does the user see? What besides the UI changes them? Which transitions depend on response order? What must survive screen recreation? |
| Domain | Which decisions have their own invariants? Which entry points use the same rule? Which commands can change the same object concurrently, and how long does it live? |
| Data | Where is a given fact read and written? Who reconciles versions, handles formats, and deals with partial failures? How many clients must a consumer know about for one operation? |

Describe the complexity in words and cite facts from the scenario. A single screen where editing overlaps a background refresh may need stricter transition rules than several help screens. Class count and overall app size tell you little about that difference.

## Choose an approach and justify it

Clean Architecture, SOLID, KISS, and DRY take precedence over local patterns, including MVC, MVP, MVVM, and MVI. First establish responsibilities, dependency direction, and the owner of each rule. Use the layer reference to choose the simplest option that respects those boundaries and meets the acceptance criteria. Cite a principle when you can show how it changes the choice between options in this task.

- [Presentation](references/presentation.md) — choose the screen structure and the owner of `ViewState`. If concurrent asynchronous processes can produce an inconsistent snapshot, check whether you need a sequential event handler with a reducer. Use MVC and MVP only when analyzing existing code.
- [Domain](references/domain.md) — in UI modules, design domain operations as `use_cases`, or as `actor + use_cases` when shared business state requires sequential command processing. For business modules, choose a `manager` or a dedicated client wired through DI at the composition root. If several options meet the requirements and their tradeoffs favor different choices, choose the simpler one.
- [Data](references/data.md) — choose a client for direct access to a source or a repository for a shared contract and data access policy. Extract an internal operation for a complex refresh algorithm and a facade for a protocol involving several clients.

Compare your choice with the closest viable alternative using one acceptance criterion. Explain who receives the event, who makes the decision, and who performs the effect. Identify the benefit and the specific cost of the chosen structure. Factor in the module’s existing architecture and migration cost when assessing complexity. If you combine approaches, state the role of each.

If a separate design problem arises within the solution, choose a pattern by its intent in the local catalog. Name the participants using project types, explain the cost, and link to the local pattern reference. For example, incompatible port and SDK interfaces may justify Adapter, while a complex protocol involving several clients may justify Facade. A class name alone cannot establish that the class implements the pattern. [Local pattern catalog](references/patterns/catalog.md)

## Result

| Module / role | Layer, complexity, and evidence from requirements | Choice and participants | Benefits and costs | Closest alternative and when to reconsider | Verification scenario |
|---|---|---|---|---|---|
| Path from the diagram | Criterion, states / rules / sources | Pattern, owner, dependency | What becomes simpler and what needs maintenance | Which change would justify another option | Event → observable result |

Check that the rows cover every module in the diagram. Trace one end-to-end BDD scenario through the participants, preserving import direction and state lifetime. Mark open decisions next to the affected criteria. In the [sleep timer example](references/sleep-timer.md), compare the designs for session state and for resuming a recording. In the [mosaic editor](references/mirror-paint.md), check whether a synchronous operation is sufficient.

For the feature document, prepare the sequence of operations, links to the owners’ contracts, and examples covering every significant branch. If pseudocode exists, walk through the scenario with it. If a contract loses a meaningful distinction between outcomes, demonstrate the problem with an example. When product behavior stays the same, the developer updates the contract and all its consumers independently. Recheck the affected scenarios during review. If ownership of the operation or a module boundary changes, involve the architect. If changing the call order is enough, revisit only that step. Explain which operation can be verified next and why.
