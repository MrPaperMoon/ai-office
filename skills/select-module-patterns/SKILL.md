---
name: select-module-patterns
description: Use this skill when you have a requirements specification and a module diagram for an Android/Kotlin project and need to choose each module’s internal architecture. It matches presentation, domain, and data patterns to the layer and complexity, explains the benefits and costs, and shows how to verify the choice against a scenario.
---

# Choosing an architecture for each module

If the user invokes the plugin directly, act as the Product Owner (PO) and [run Grill Me](../implement-android-code/references/grill-me.md) first. If the PO has already conducted the interview for this task, use the existing interview record.

As Team Lead, decompose the feature into verifiable operations. If the project has module READMEs, open the sections for the relevant contracts. For a local design review, limit the diagram to the operation that changed, its dependencies, and the affected consumers. Preserve the architectural decisions for the remaining modules.

When using this skill as part of the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). Before requesting an independent review, [check the developer’s solution yourself](../implement-android-code/references/agent-team.md#how-the-team-lead-checks-a-solution). If the task was delegated to you, report the operation assignments and verification results to your immediate manager.

Use the acceptance criteria, BDD scenarios, and open questions from `define-business-requirements` together with the module diagram, responsibilities, public types, dependencies, and entry points from `systeam-design`. Equivalent inputs are sufficient. Preserve module names, criterion IDs, and ownership of ports and state. If an implementation exists, distinguish its current structure from the proposed changes. If a decision depends on missing information, identify which answer would change your choice and continue with the other modules.

If the module diagram specifies behavior that the requirements leave open, document the discrepancy and link to both sources. Select an architecture for the confirmed criteria first. Mark decisions that depend on an increase in scope as conditional and identify the open question behind each decision. Keep the original criterion numbers.

Coordinate dependencies with the PM and assign implementation work within your team. At feature handoff, assign the [technical review](../implement-android-code/references/agent-team.md#technical-review-under-the-team-lead) to an independent reviewer on your team. Report the reviewer’s conclusion and the exact revision reviewed to the PM. You can send the work back to the original assignee for revision. Assign the independent review of the revised implementation to a new reviewer.

## Assess complexity from the required behavior

Account for every module in the diagram. If a module combines several responsibilities, give each one a separate row and preserve the module’s build boundary. A module devoted to composition, a library of types, or a platform component may need none of the patterns for the three layers below. In that case, describe its role and explain why. Consider `no_domain` for a simple execution path with no business rules of its own. If the diagram already assigns a domain responsibility, identify the component that owns it. Propose any change to a module boundary separately and explain what requires it.

| Layer | Questions for assessing complexity from the requirements and module diagram |
|---|---|
| Presentation | Which UI states can the user see? Which components outside the UI can change them? Which transitions depend on the order in which responses arrive? Which state must survive screen recreation? |
| Domain | Which business decisions enforce invariants? Which entry points share a rule? Which commands can modify the same object concurrently? What is that object’s lifetime? |
| Data | For a given value, which sources serve reads and which accept writes? Which component reconciles versions, maps formats, and handles partial failures? How many clients must a consumer know to perform one operation? |

Describe the complexity in words and cite facts from the scenario. For example, a single screen that allows editing during a background refresh may need stricter rules for state transitions than several help screens. Class counts and overall application size reveal little about that difference.

## Choose an approach and justify it

Clean Architecture, SOLID, KISS, and DRY take precedence over individual patterns such as MVC, MVP, MVVM, and MVI. Identify the boundaries of each responsibility, the direction of dependencies, and the owner of each rule. Consult the guide for the relevant layer and choose the simplest approach that respects those boundaries and meets the acceptance criteria. Cite a principle when you can show how it affects the choice between viable designs for this scenario.

- [Presentation](references/presentation.md) — choose a screen architecture and identify the owner of `ViewState`. If asynchronous updates can produce an inconsistent snapshot, assess whether the screen needs a handler to serialize events and a reducer to compute each transition. Use MVC and MVP only to analyze existing code.
- [Domain](references/domain.md) — in a UI module, model business operations as `use_cases`. Choose `actor + use_cases` if commands that affect shared business state require sequential processing. In a business module, choose a `manager` or a dedicated client provided through dependency injection at the composition root. If several designs meet the requirements but the benefits and costs point to different choices, choose the simpler one.
- [Data](references/data.md) — choose a client for direct access to a data source or a repository for a shared contract and a uniform data access policy. Extract a complex refresh algorithm into an internal operation. Use a facade to encapsulate a protocol that spans multiple clients.

Evaluate your choice and the closest viable alternative against the same acceptance criterion. Identify which component receives the event, which makes the decision, and which performs the side effect. Describe the benefit and the specific cost of the chosen design. When assessing complexity, account for the module’s existing architecture and the cost of migration. If you combine approaches, describe each one’s responsibility.

If a distinct design problem arises within the solution, select a pattern from the local catalog by its intent. Map its participants to project types, explain the cost, and link to the pattern entry. For example, incompatible port and SDK interfaces may justify an Adapter, and a complex protocol involving several clients may justify a Facade. A class name matching a pattern name proves nothing on its own. [Local pattern catalog](references/patterns/catalog.md)

## Result

| Module / role | Layer, complexity, and evidence from the requirements | Design and participants | Benefits and costs | Closest alternative and when to reconsider | Verification scenario |
|---|---|---|---|---|---|
| Module path from the diagram | Criterion and relevant states, rules, or data sources | Pattern, owner, and dependencies | What the design simplifies and what the team must maintain | Change that would justify the alternative | Event → observable result |

Check the table against the complete module diagram. Trace one BDD scenario through the participating components from entry point to observable outcome. Preserve the direction of imports and the lifetime of each piece of state. Record open decisions alongside the affected criteria. In the [sleep timer example](references/sleep-timer.md), compare managing state within a playback session with resuming a recording in a later session.

For the feature document, list the operations in execution order, link to each owner’s contract, and provide an example that exercises each significant branch. If the design includes pseudocode, trace the scenario through it. If a contract makes two relevant outcomes indistinguishable, demonstrate the ambiguity with an example. When product behavior stays the same, the developer updates the contract and all its consumers directly. Verify the affected scenarios during review. Involve the architect if the change transfers ownership of an operation or changes a module boundary. If reordering the calls suffices, revisit only that step. Identify the next operation you can verify and explain why.
