---
name: select-module-patterns
description: Use this skill to choose the internal architecture of each Android or Kotlin module once the requirements and module diagram are available. Match presentation, domain, and data patterns to the responsibilities and complexity of each module. Explain the trade-offs and test the choice against an acceptance scenario.
---

# Choosing an architecture for each module

As Team Lead, break the feature down into operations you can verify individually. If the project maintains a README for each module, read the sections that define the relevant contracts. For a change to one operation, focus on that part of the diagram, its dependencies, and the consumers it affects. Keep existing decisions for the other modules intact.

When using this skill as part of the plugin, follow the [subagent coordination rules](../implement-android-code/references/agent-team.md). [Check the developer’s work yourself](../implement-android-code/references/agent-team.md#how-the-team-lead-checks-a-solution) before requesting an independent review. If you received the task from another lead, report back to that lead with the assignment for each operation and the results of your checks.

Start with the outputs of `define-business-requirements` (acceptance criteria, BDD scenarios, and open questions) and `systeam-design` (module diagram, responsibilities, public types, dependencies, and entry points), or equivalent material. Preserve module names, criterion IDs, and ownership of ports and state. If there is existing code, distinguish the current implementation from the proposed design. When one choice depends on missing information, explain how the answer would affect it and continue with the other modules.

If the design assumes an answer to a question the requirements leave open, flag the discrepancy and link to both sources. Choose a design for the confirmed criteria first. Mark any decisions that apply only if the scope expands as conditional and state which open question each depends on. Keep the original criterion numbers.

Coordinate dependencies with the PM and assign implementation work within your team. Before handing the feature back to the PM, ask an independent reviewer on your team to perform the [technical review](../implement-android-code/references/agent-team.md#technical-review-under-the-team-lead). Give the PM the verdict and the exact revision reviewed. The original developer can make the fixes. Assign the next independent review to a fresh reviewer.

## Assess complexity from the required behavior

Account for every module in the diagram. If a module spans layers or has several responsibilities, give each responsibility its own row and keep the existing build module intact. A composition root, a library of shared types, or a platform component may need none of the patterns below. In that case, explain what it does and why. Consider `no_domain` for a simple operation with no business rules of its own. If the diagram already assigns a domain responsibility, identify its owner. Propose any change to a module boundary separately and explain why it is needed.

| Layer | What to look for in the requirements and module diagram to assess complexity |
|---|---|
| Presentation | Which states does the user see? What besides the UI changes them? Which transitions depend on response order? What must survive screen recreation? |
| Domain | Which decisions have their own invariants? Which entry points use the same rule? Which commands can change the same object concurrently, and how long does it live? |
| Data | For a given record, where do reads come from and where do writes go? Who reconciles versions, converts formats, and handles partial failures? How many clients must the caller use to complete one operation? |

Describe the complexity in terms of actual behavior. A single screen where a background refresh can overlap an edit may need stricter transition rules than several help screens. Neither the class count nor the size of the app tells you how those updates interact.

## Choose an approach and justify it

Clean Architecture, SOLID, KISS, and DRY take precedence over individual patterns such as MVC, MVP, MVVM, and MVI. First establish who owns each rule, where responsibilities end, and which way dependencies point. Use the guide for each layer to find the simplest approach that respects those boundaries and meets the acceptance criteria. Cite a principle when you can show how it affects the choice in this particular case.

- [Presentation](references/presentation.md) — decide how to structure the screen and who owns `ViewState`. If concurrent updates can leave related fields out of sync, consider a handler that processes events one at a time and uses a reducer to compute each transition. Use MVC and MVP only to analyze existing code.
- [Domain](references/domain.md) — for business operations in a UI module, choose `use_cases`. Choose `actor + use_cases` when commands that affect shared business state must run in sequence. For a business module, choose a `manager` or a dedicated client wired up through dependency injection at the composition root. If several designs meet the requirements and the trade-offs give no clear winner, choose the simpler one.
- [Data](references/data.md) — use a client to access a source directly, or a repository when consumers need a common contract and a consistent data access policy. Extract a complex refresh algorithm into an internal operation. Use a facade to hide a sequence of calls to multiple clients.

Compare your choice with the closest viable alternative using the same acceptance criterion. Trace who receives the event, who makes the decision, and who performs the side effect. Show what becomes easier and what the design costs in this module, including the cost of migrating existing code. When combining approaches, explain what each contributes.

If you encounter a more specific design problem, use the local catalog to find a pattern that addresses it. Map its participants to actual project types, explain the cost, and link to the pattern’s reference page. Incompatible interfaces between a port and an SDK may call for an Adapter. A complex sequence of calls across several clients may warrant a Facade. A matching class name alone tells you little about the role the class plays. [Local pattern catalog](references/patterns/catalog.md)

## Result

| Module / role | Layer, complexity, and rationale from the requirements | Choice and participants | Benefits and costs | Closest alternative and when to reconsider | Verification scenario |
|---|---|---|---|---|---|
| Module path from the diagram | Criterion and relevant states, rules, or data sources | Pattern, owner, and dependencies | What gets simpler and what needs maintenance | A change that would justify switching designs | Event → observable result |

Check that the table covers every module in the diagram. Walk through one BDD scenario end to end, tracking which components call each other, the direction of imports, and how long each piece of state lives. Note unresolved decisions beside the affected criteria. In the [sleep timer example](references/sleep-timer.md), compare managing a running timer with resuming a recording in a new session. In the [mosaic editor](references/mirror-paint.md), check whether a single synchronous operation suffices.

In the feature document, list the operations in order, link to the contracts maintained by their owners, and give examples that exercise each significant branch of the logic. If the design includes pseudocode, step through it with a scenario. If a contract conflates two outcomes that matter to the caller, show where that happens. When the product behavior stays the same, the developer can update the contract and all its consumers directly. Review every affected scenario. Involve the architect if the change moves an operation to a different owner or alters a module boundary. If reordering the calls is enough, revisit only that step. Explain which operation you can verify next and why.
