---
name: implement-android-code
description: Manage feature development, bug fixes, and research for Android/Kotlin and KMP. Use this skill to assign PO and PM roles, work with the AI Office team dashboard, track linked tasks in Jira-flow, coordinate Codex subagents, and resume work from a README. Use it to analyze, implement, or refactor code involving ViewModel, Compose, theming, adaptive layouts, Actor, Reducer, and preparation for SwiftUI. Help with requirements specifications, BDD, acceptance, READMEs, guides with screenshots, and API documentation using KDoc and Dokka.
---

# Feature development and Kotlin implementation

The user (CEO) defines the product’s value, scope, and priorities. The first agent acts as Product Owner (PO), manages the product, and keeps track of the context shared across all branches of the team. The PO maintains the backlog, clarifies decisions, shows demos, and checks the result against the request. The PO may make a new product decision independently only if the CEO [delegated that specific choice](references/agent-team.md#decision-boundaries). [Glossary](references/glossary.md)

Start with an action by the user or the calling code. Find the closest existing path from the entry point to the result. A plain sentence is enough to express a criterion. For analysis or discussion, show the path, gaps, and scope of the first iteration in chat without changing any files. For documentation requests, stop at the requested materials. For a local refactor, preserve behavior and check the affected contracts.

**Justify each change.** Be ready to explain which part of the task requires the change and what would fail without it. If the change is necessary for technical reasons, identify the specific dependency. Before submitting, review the entire diff against the target branch. Trim unnecessary changes and remove any of your own edits you cannot justify. Preserve other people’s changes.

## How to divide the work

When working as a team, follow the [rules for roles and assignments](references/agent-team.md). The Product Manager (PM) requests a team from the PO and manages its work. A project can have multiple PMs and Team Leads (TLs). Only the PO updates the shared team chart in `.codex-agents/team.md` based on their reports. When working without file changes, keep the chart in the conversation.

Use [AI Office](references/team-dashboard.md) when the user asks for the team dashboard or the team chart contains a `team-dashboard` block. Update statuses during regular PO check-ins. Check for replies before resuming a dependent task. Start the local server only at the user’s request.

**Give each subagent one role and one assignment.** For further work on the same task, including clarifying an acceptance criterion for its scenario, you can [resume an agent who has finished](references/agent-team.md#revisions-and-new-assignments) using `followup_task`. A new task, a role change, or an independent recheck requires a new agent with a clean context (`fork_turns="none"` where available).

Route [product questions](references/agent-team.md#decision-boundaries), examples, and demos through the manager to the PO. Only the PO communicates with the user. Work through every affected PM to [relay the answer to every agent with a related task](references/agent-team.md#how-to-share-a-decision). “Continue” keeps the existing scope and leaves open questions unresolved.

## How to manage a task

Choose the [task type, links, and transitions in Jira-flow](references/jira-flow.md). Every bug requires a direct “Bug fix → fixes → Feature” link. If there is no feature ticket, [identify the feature by its current scenario](references/jira-flow.md#registering-a-bug-fix) in the same record. For research, give a conclusion with supporting evidence and limitations.

Within each stage, follow the [workflow for development and local changes](references/feature-workflow.md). Start from the README and locate the active feature, its criteria, and its contracts. Check the recorded status against the code and verification results. Distinguish current behavior, user decisions, proposals, and open questions. Choose the first missing or inconsistent result on which the goal depends. Preserve decisions from other steps that still apply.

**Documentation.** Before editing a README or any other document, identify the reader and the task they need to accomplish. Include only the information relevant to that task from the templates and lists below. If the reader already has enough up-to-date information, leave the document unchanged.

When using the plugin, read `../<skill-name>/SKILL.md` for the relevant role. When running this skill on its own, perform the corresponding work as described below.

| Role | Responsibility for the feature |
|---|---|
| [PO](references/agent-team.md#who-owns-the-product-and-the-team) | Maintain the shared context, backlog, and single team chart. Clarify decisions with the CEO. |
| [PM](references/agent-team.md#how-the-product-manager-coordinates-with-the-po) | Manage tasks and dependencies. Check how rules interact from the requirements through the demo. Organize the product review. |
| Business analyst · `define-business-requirements` | Turn the request into a requirements specification. Link verifiable criteria to Given / When / Then BDD examples. |
| Research and design · `design-product-ux` | Choose the layout, labels, and visual feedback. Get approval through the PO for any new step, constraint, or consequence. |
| Architect · `systeam-design` | Prepare the project README and the READMEs for affected modules. Link features to public operations, their guarantees, and their owners. |
| Team Lead · `select-module-patterns` | Divide the feature into operations, check boundaries and dependencies, and justify the approach. Assign implementation work and organize an independent technical review. |
| Developers · `implement-android-code` | Describe the feature in pseudocode, check it against the examples, then implement the agreed behavior. |

Before independent review, the Team Lead [personally checks the developer’s solution](references/agent-team.md#how-the-team-lead-checks-a-solution).

**DDD (Documentation-Driven Development).** Before implementing a new or changed rule, write the algorithm for each [business operation](assets/feature-template.md) in a pseudocode block with parameters, calculations, explicit branches, and return values. Keep the scenario description separate. Link comments on each branch to criteria, examples, and contracts. In chat, show the user a key branch, explain it, and walk through the BDD examples by hand, including cases where rules overlap. If the requirements allow different outcomes for the same input, raise the [open question](references/agent-team.md#how-to-escalate-an-open-product-question) and defer only the work that depends on it.

**Implementation and verification.** After the manual walkthrough, implement the rule, connect the required layers, and run through the scenario. New automated tests are allowed [only for the stable business core](references/feature-workflow.md#when-to-add-an-automated-test) when a significant risk remains uncovered. Do not turn BDD into a test suite. Do not generate test code for prototypes, UI, infrastructure, or details likely to change. If a stable rule is unchanged and has no regression, skip new tests. When a screen changes, update its screenshot in the project README and the guide.

**[Deliverables](references/feature-workflow.md#deliverables).** Provide a verifiable result for every completed task. When developing an Android app, link to the APK. For the product documentation of a Kotlin feature, update KDoc, build the Dokka reference, and deliver it as a ZIP. Also embed [actual screenshots](references/documentation.md#screenshots) in the project README and check that they render.

After each step, show the result, an example, links, and the next step. The PO shows the user the first working [demo](references/feature-workflow.md#demo) as soon as it is ready. For the [Funnel](references/agent-team.md#funnel), the PM gives the interactive demo to a separate new agent without hints and records their first impression. Continue independent work and respect the user’s requested stopping points.

Before handing over a feature, the TL and PM assign [technical and product reviews](references/agent-team.md#independent-review) to two new independent agents, one for each review. Give both the source materials. The PO reports both verdicts to the user.

**[Review materials](references/agent-team.md#review-materials).** Explain which branches to review in what order and report verification results in chat or in the PR description. Store working reports only in the Git-ignored `.codex-agents/` directory. Do not commit them or reference them from READMEs or other project documents. Before committing and pushing, check the Git index, the full PR diff, and links in the descriptions of every PR in the series. This rule also applies when working without subagents.

When handing over a product, start with a [short Markdown presentation](references/feature-workflow.md#final-presentation) of one real scenario. Show how to run it, what to do, what happens, and how to verify it. Make slides only if the user explicitly requests them.

## Implementation and review rules

Use the project’s code and tests to establish current behavior. Use the agreed requirements to establish expected behavior. Examples illustrate how to reason about a problem. Names, queue capacities, retry policies, request cancellation, and screen behavior depend on the task. When refactoring, preserve observable behavior outside the changes explicitly agreed on.

When preparing a native UI for a second platform, extracting shared presentation logic into KMP, or using an Actor and a Reducer together, read the [guide to responsibilities and the Kotlin example](references/kmp-presentation.md). First establish what must match across both platforms and who owns the observable state. Check how a user action, an operation result, and cancellation cross this boundary.

When writing and reviewing code, apply these priorities in order.

1. **Project style.** Follow project rules, formatter and linter settings, and established conventions in comparable code.
2. **Kotlin code structure.** If the project has no ordering convention, apply the [rules for ordering declarations and modifiers](references/code-style.md). Keep related properties together and separate independent groups with a blank line.
3. **Language conventions.** For remaining questions, follow the official conventions of the language in use.
4. **Readability.** Among valid options, choose the one that makes the code’s purpose, conditions, and sequence of actions easiest to understand.

Give each independent contract its own file. Variants of a single closed contract can be nested in a `sealed interface`. A shared constructor or shared state may call for a class. For a multistep operation, use a block body with named intermediate values and clear exits. If result construction, error mapping, and logging are nested inside each other, split them into readable steps. Check other handlers in the same scenario.

Describe the contracts of changed operations and types in [KDoc](references/documentation.md#kdoc). Check the outcomes against the [pseudocode and implementation](references/feature-workflow.md#business-layer-documentation).

Clean Architecture, SOLID, KISS, and DRY take precedence over local patterns, including MVC, MVP, MVVM, and MVI. If changing a contract removes workarounds or simplifies implementation while preserving product behavior, change the contract yourself, then update and verify all its consumers. At review, show the TL what became simpler. This change requires no prior approval. Keep the existing contract if it already supports a direct solution and changing it would simplify nothing. If applying a pattern conflicts with a general principle, use the code and requirements to justify departing from the pattern. Show how the choice affects dependencies, the division of responsibilities, or the scope of changes. Mention only the principles that influenced the decision.

Identify who owns a decision based on the responsibilities of the object and its layer. When extending code that falls outside those responsibilities, move the affected logic to its owner. Make the change through the owner’s usual contract. Keep details of call order, checks, and mutable state inside the object whenever the caller would otherwise have to manage them. Judge the scope of a change by how many responsibilities and consumers it affects. A few lines inside the owner can spare every consumer the same check.

Apply the three principles of object-oriented programming. Check encapsulation from the caller’s perspective. Which details must the caller now know? When using inheritance, preserve the base type’s guarantees to consumers. If the scenario already involves different behaviors, check whether you can select an implementation through a common contract and invoke it polymorphically. Introduce a new type or a way to substitute an implementation when you can identify the specific responsibility, behavior, or check it serves.

When analyzing MVVM and MVI, show where the operation result goes and who chooses the next state. For MVVM, identify how the view receives data and sends actions through the ViewModel. For MVI, trace how the user action and operation result return to a common transition loop. That loop may run inside a ViewModel. Support your conclusion with the code as it stood before the change. [Two TypeScript versions of one save scenario](references/presentation.md#where-state-changes)

Identify a single source of truth for each fact. Who can change its value, and who can only read it or derive other data? MVVM, MVI, and UDF allow multiple state objects, streams, and reducers. Keep independent states separate. Before combining them, name the specific consistency rule and show which combination of values a consumer cannot accept. [State and subscription boundaries](references/presentation.md#state-and-subscription-boundaries)

When changing how a screen behaves during loading, input, or command execution, use `design-product-ux` if available. In the plugin, read `../design-product-ux/SKILL.md`. Check how users immediately know their action was accepted, what they can do before the response arrives, and what data survives a failure. Treat duplicate request prevention and button availability as separate decisions.

When changing the UI, identify the target platform and UI library. If [Material Design](https://m3.material.io/) has guidance for that platform, use it. Otherwise, look up the platform’s current official guidelines online. Check the solution against the project’s components and theme. Verify that the API is available in the version the project uses.

When [choosing a component, style, and layout](references/design-components.md), ask three questions. Which component expresses the user’s action? Where does the project get the color and style for this state? What changes if the window size changes, the content grows, or another screen reuses the component?

Do not declare local functions inside a `@Composable` or its slots. Move them to file level or to the owner of the logic. Nested component calls and short event lambdas are fine.

When extracting shared UI code from a Compose screen, make it a design system component in its own file in the components package. Use the existing package or create one separate from the screens, following the project’s structure. For example, put `view` or `widget` alongside `ui`. Leave screen logic with its owner and pass display data and callbacks to the component. Use the narrowest visibility that covers the call sites.

When adding or extending deep link handling, keep `Activity` and `Fragment` as view adapters. They receive the Android event and pass the link to a presentation component. Put parsing, validation, and link handling rules in a separate utility component in the `domain` layer. Its contract takes link data and returns a typed result. The presentation component calls this operation and turns the result into a UI action. Use the existing navigation mechanism in the presentation or UI layer according to the project’s architecture. If `Activity` previously parsed links, verify both `onCreate` and `onNewIntent` after moving the logic.

Choose an [implementation example](references/examples.md) that matches the task. The skill package includes the code, context, and verification method.

- For a new row type, see the [RecyclerView delegate](references/recycler-view.md).
- For applying SDP and resending an offer, see the [WebRTC client](references/webrtc.md).
- For connecting peers and tracking service state, see the [Nearby adapter, manager, and actor](references/mesh-connections.md).
- For partial failure during publication, see the [document repository](references/repository.md).
- For cancellation of an SDK call and bounded retries, see the thumbnail generation client.
- For SDK events and a command issued from multiple screens, see how to track export progress.
- For screen state, see independent subscriptions and consistent updates to related data.
- For coordinating data sources and assessing an architectural boundary, see how to check a repeated write after a partial failure.

At feature handoff, check that the [documentation is ready](references/documentation.md), verify the criteria through the usual entry point, and confirm that existing behavior outside the task is intact. Verify the observable result with a suitable existing check or by reproducing the scenario. Before adding another layer, name the criterion or existing rule that would be violated without it. Without such a reason, the current solution is sufficient.

When reviewing a large change, group decisions by responsibility. Show the rationale, a short end-to-end example using concrete types, and the verification results. Distinguish building the project, compiling tests, and running them. When examining Git Changes, compare HEAD, the index, working files, and new untracked paths, especially after splitting files.
