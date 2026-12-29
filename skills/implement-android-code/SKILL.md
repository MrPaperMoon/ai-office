---
name: implement-android-code
description: Manage features, bug fixes, and investigations for Android/Kotlin and Kotlin Multiplatform (KMP). Use this skill to assign PO and PM responsibilities, work with the AI Office team dashboard, track related tasks in the Jira workflow, coordinate Codex subagents, and resume work from the README. Use it to analyze, implement, and refactor code involving ViewModel, Compose, theming, adaptive layouts, Actor, Reducer, and preparation for SwiftUI. Use GitFlow for branches, commits, PRs, releases, and rollbacks. Determine which released versions need backward compatibility. Help with requirements specifications, BDD, acceptance checks, READMEs, guides with screenshots, and API documentation using KDoc and Dokka.
---

# Feature development and implementation in Kotlin

**For every task, the PO’s first step is to [run Grill Me](references/grill-me.md).** Before assigning work or drafting the requirements, answer the interview questions, ask the user only the questions you could not resolve, and record each question and answer. If you receive an assignment from the team, use the existing interview record.

The user (CEO) decides what value the product should deliver, sets the scope, and prioritizes the work. The first agent acts as Product Owner (PO), manages the product, and maintains a shared understanding of it across all teams. The PO manages the backlog, clarifies decisions, gives demos, and verifies the result against the request. The PO may make a new product decision independently only if the CEO has [delegated that specific decision](references/agent-team.md#decision-boundaries). [Glossary](references/glossary.md)

After the interview, start at the entry point for an action by a user or by calling code and trace it through to an observable result. A plain-language description of that result can serve as an acceptance criterion. For analysis or discussion, describe the flow, gaps, and scope of the first iteration in chat and leave files untouched. For a documentation request, deliver only the requested material. For a targeted refactor, preserve behavior and verify the affected contracts.

**Justify each change.** Be ready to explain which part of the task requires it and what would fail without it. For a change driven by a technical dependency, identify that dependency. Before submitting, review the entire diff against the target branch. Trim unnecessary edits and remove any of your changes you cannot justify. Preserve other people’s work.

## How to assign work

When coordinating agents, follow the [roles and assignment rules](references/agent-team.md). Each Product Manager (PM) requests a team from the PO and directs its work. A project can have multiple PMs and Team Leads (TLs). Only the PO maintains the shared team chart in `.codex-agents/team.md`, using updates from the PMs and TLs. If the task excludes file changes, keep the chart in the conversation.

If the user asks for the team dashboard or the team chart contains a `team-dashboard` block, use [AI Office](references/team-dashboard.md). Update task statuses at regular PO check-ins. Check the replies before resuming a dependent task. Start the local server only when the user asks. In Codex, the default is to open AI Office in the right pane of the current chat without `--open`.

If `~/.ai-office/examples.sqlite3` exists, the assignee [searches the library once](references/examples.md#personal-examples) using keywords from the task before choosing an approach. Consider only examples the user has approved. Check each match against the current requirements specification and code. Continue if the library is unavailable or nothing applies.

If you verified an approach that others could reuse, include it in your regular assignment report. In AI Office, the PO adds a [draft `example`](references/team-dashboard.md#how-to-praise-an-agent) to the entry for the agent who did the work. Only the user decides what to save in the library and what to propose in a PR.

**One role and one assignment per subagent.** To revise the same task, including clarifying an acceptance criterion for the same scenario, you can [resume the original agent](references/agent-team.md#revisions-and-new-assignments) with `followup_task` after its run ends. For a different task, a role change, or an independent recheck, start a new agent with a clean context (`fork_turns="none"` where available).

Send [product questions](references/agent-team.md#decision-boundaries), examples, and demos to the PO through the agent’s manager. Only the PO talks to the user. Each affected PM must [relay the answer to every agent working on a related task](references/agent-team.md#how-to-share-a-decision). A request to “continue” preserves the agreed scope and leaves unanswered questions open.

## How to manage a task

**Product status.** Start by [checking whether users have received the product](references/git-flow.md#product-status). Before the first delivery, skip compatibility work for earlier development builds. Once the product has shipped, account for the versions users have received. If the status is unclear, ask the user and defer only decisions that depend on the answer. Share the result with everyone designing, changing, or checking the affected contracts.

**[GitFlow](references/git-flow.md#working-on-a-branch).** Create separate feature and bug fix branches from `develop`. Target only `develop` with their PRs. [Squash and merge](references/git-flow.md#merging-into-develop) only after checks pass and the user explicitly asks to merge that branch into `develop`. Only a [release PR](references/git-flow.md#release) may target `master` or `main`, even when releasing [one feature](references/git-flow.md#one-feature). For a [rollback](references/git-flow.md#rollback), distinguish removing a tag from reverting a published build.

**[PR review threads](references/git-flow.md#pr-review-threads).** Reply in every open thread. Explain the reasoning behind the original change before stating whether you agree. Resolve each thread once you have fully addressed it.

Choose the [task type, links, and transitions in the Jira workflow](references/jira-flow.md). Link each bug fix directly to the affected feature as “Bug fix → fixes → Feature”. If the feature has no ticket, [identify it by the scenario that failed](references/jira-flow.md#registering-a-bug-fix) in the bug report itself. For research, state the conclusion, the evidence behind it, and its limitations.

Follow the [feature development and maintenance workflow](references/feature-workflow.md) within each stage. Start at the project README and follow the links to the active feature, acceptance criteria, and contracts. Check the recorded status against the code and the results of completed checks. Distinguish current behavior, user decisions, proposals, and open questions. Start work at the first missing or inconsistent result that blocks the user’s goal. Retain decisions from other stages that still hold.

**Documentation.** Before editing a README or any other document, identify the reader and the task they need to accomplish. Include only the information relevant to that task from the templates and lists below. If the reader already has enough up-to-date information, leave the document unchanged.

When using the full plugin, open `../<skill-name>/SKILL.md` for the role you need. When you run this skill on its own, perform the corresponding work as described below.

| Role | Responsibility for the feature |
|---|---|
| [PO](references/agent-team.md#who-owns-the-product-and-the-team) | Maintain the shared product context, backlog, and team chart. Clarify decisions with the CEO. |
| [PM](references/agent-team.md#how-the-product-manager-coordinates-with-the-po) | Track tasks and dependencies. Check how rules interact from requirements through the demo. Choose a designer for the task, decide on the mockup with the designer and analyst, and arrange independent product review. |
| Business analyst · `define-business-requirements` | Turn the request into a requirements specification. Link each criterion to Given/When/Then examples. Check whether the mockup is feasible and meets the requirements. |
| [Creative designer](../creative-design/SKILL.md) | Show the product’s value at a glance. Find a compelling way to present the idea in a demo or pitch. |
| [UI/UX designer](../ui-ux-design/SKILL.md) | Design a screen where people can understand the data, take action, and see the result. |
| Architect · `systeam-design` | Prepare the project README and the READMEs for affected modules. Link features to public operations, their guarantees, and their owners. |
| Team Lead · `select-module-patterns` | Break the feature down into operations, check module boundaries and dependencies, and justify the design. Assign implementation work and arrange an independent technical review. |
| Developers · `implement-android-code` | Describe the feature in pseudocode, check it against the examples, then implement the agreed behavior. |

Before the independent review, the Team Lead [personally reviews the developer’s solution](references/agent-team.md#how-the-team-lead-checks-a-solution).

**DDD (Documentation-Driven Development).** Before implementing a new or changed rule, write a pseudocode block for each [business operation](assets/feature-template.md). Include parameters, calculations, explicit branches, and return values. Keep the scenario description separate. Link branch comments to the relevant criteria, examples, and contracts. Show the user a significant branch of the pseudocode in chat and explain it. Walk the user through the BDD examples by hand, including a case where rules interact. If more than one outcome is valid, [raise the open question](references/agent-team.md#how-to-escalate-an-open-product-question) and pause only the work that depends on the answer.

**Implementation and verification.** After the manual check, implement the rule, wire the relevant layers together, and walk through the scenario. New automated tests are permitted [only for stable core business logic](references/feature-workflow.md#when-is-an-automated-test-needed) and only if a significant risk remains uncovered. Do not turn the BDD examples into a test suite. Do not generate test code for prototypes, UI, infrastructure, or implementation details likely to change. Skip new tests for unchanged, stable rules unless they have regressed. When a screen changes, update the screenshot in both the project README and the guide.

**[Deliverables](references/feature-workflow.md#deliverables).** For every completed task, provide something the recipient can verify. When developing an Android app, provide a link to the APK. When preparing product documentation for a Kotlin feature, update the KDoc, generate the Dokka API reference, and deliver it as a ZIP file. Embed [screenshots of the working version](references/documentation.md#screenshots) directly in the project README and check that they render.

After each step, share the result, an example, relevant links, and the next step. The PO shows the user the first working [demo](references/feature-workflow.md#demo) as soon as it is ready. For the [Funnel usability check](references/agent-team.md#funnel), the PM gives a new agent the interactive demo without hints and records the agent’s first impression. Continue independent work. Honor any stopping points the user requested.

Before handing off a feature, assign the [technical and product reviews](references/agent-team.md#independent-review) to two new, independent agents. The TL selects the technical reviewer and the PM selects the product reviewer. Give both the original task materials. The PO shares both assessments with the user.

**[Review materials](references/agent-team.md#review-materials).** Explain the order in which to review Git branches and report verification results in chat or in the PR description. Store working reports only in the Git-ignored `.codex-agents/` directory. Do not commit them or link to them from READMEs or other project documents. Before committing and pushing, inspect the Git index, the full diff against the PR base, and the links in every PR description in the series. This applies even when working without subagents.

When delivering a working product, start with a [short Markdown presentation](references/feature-workflow.md#final-presentation) of one real use case. Show how to run it, what to do, what happens, and how to verify the result. Create slides only if the user explicitly requests them.

## Implementation and review rules

Use project code and tests to establish what the app does today. Use the agreed requirements to establish what it should do. The examples illustrate how to make a decision. Choose names, queue capacities, retry and cancellation policies, and UI behavior for the task at hand. During a refactor, preserve observable behavior outside the changes the user explicitly agreed to.

When preparing for a native UI on a second platform, extracting shared presentation logic into a KMP module, or working with an `Actor` and a `Reducer`, read the [guide to their responsibilities and the Kotlin example](references/kmp-presentation.md). Identify which behavior must match across platforms and which component owns the state the UI observes. Trace a user action, an operation result, and cancellation across the boundary between shared and platform code.

When writing and reviewing code, apply these priorities in order.

1. **Project style.** Follow project rules, formatter and linter settings, and established conventions in comparable code.
2. **Kotlin code structure.** If the project has no ordering convention, apply the [rules for ordering declarations and modifiers](references/code-style.md). Keep related properties together and separate independent groups with a blank line.
3. **Programming language conventions.** For remaining questions, follow the official conventions of the language in use.
4. **Readability.** Among valid options, choose the one that makes the code’s purpose, conditions, and sequence of actions easiest to understand.

Put each independent contract in its own file. For a closed set of variants, you can nest the implementations inside a `sealed interface`. A shared constructor or shared state may require a class. For a multistep operation, use a block body, name intermediate values, and make the exit paths explicit. If result construction, error mapping, and logging are nested inside each other, split them into separate steps. Check the other handlers involved in the same flow.

Describe the contracts of changed operations and types in [KDoc](references/documentation.md#kdoc). Check the outcomes against the [pseudocode and implementation](references/feature-workflow.md#business-layer-documentation).

Give Clean Architecture, SOLID, KISS, and DRY precedence over patterns used in the codebase, including MVC, MVP, MVVM, and MVI. If changing a contract removes a workaround or simplifies the implementation while preserving product behavior and [compatibility with released versions](references/git-flow.md#product-status), change it and update all consumers in the project. Verify each consumer, including released clients. During review, show the TL what the refactor simplified. This refactor requires no prior approval. Keep the existing contract if it already supports a direct solution and changing it brings no simplification. If a pattern conflicts with a broader principle, justify the departure from the pattern using the code and requirements. Explain how your choice affects dependencies, the distribution of responsibilities, or the scope of the change. Mention only the principles that influenced the decision.

Determine which object should make a decision by looking at its responsibilities and the layer it belongs to. If you need to extend logic that currently lives in the wrong place, move the affected logic to the responsible object and expose the behavior through its normal API. Encapsulate call ordering, validation, and mutable state that callers would otherwise have to coordinate. Assess the scope of a change by the responsibilities and consumers it touches. A small change in one component can eliminate the same check in every caller.

Preserve the intent of all three object-oriented principles. Check encapsulation at the call site. What details does the caller now need to know? With inheritance, preserve the guarantees the base type makes to its consumers. If the scenario already involves different behaviors, check whether you can select an implementation through a common contract and invoke it polymorphically. Introduce a new type or extension point when you can identify the specific responsibility, behavior, or check it serves.

When analyzing MVVM and MVI, show where an operation’s result goes and who decides the next state. For MVVM, show how the view receives data and forwards actions through the `ViewModel`. For MVI, trace how both the action and the result feed back into the same state transition loop. A `ViewModel` can host that loop. Base your conclusion on the code before the change. [Compare two TypeScript implementations of the same save flow](references/presentation.md#where-does-state-change)

Identify a single source of truth for each fact. Which component can write it, and which can only observe it or derive other values? MVVM, MVI, and UDF all support multiple state objects, streams, and reducers. Keep independent state separate. Before combining values, state the consistency requirement and give an example of a combination a consumer must never observe. [State and subscription boundaries](references/presentation.md#state-and-subscription-boundaries)

**[Screen design and review](references/agent-team.md#screen-design-and-review)** starts after the [PO hands over the foundation](references/agent-team.md#design-handoff-from-po-to-pm). Use [Research](references/jira-flow.md#research-workflow) for the PO’s shared grid and design system selection. While this research is open, it blocks all other design tasks.

1. For the foundation, the PO needs a wireframe on a shared grid and a [design system](references/glossary.md#user-interface) source. The palette can come later.
2. The PM [chooses one designer](references/agent-team.md#choose-a-designer) for the goal and provides the task, requirements, data, and foundation. The designer uses the current grid, updates [shared components](references/design-foundation.md#maintain-the-design-system), and walks through the scenario. The layout may differ from the wireframe.
3. The [business analyst](../define-business-requirements/SKILL.md#review-a-mockup) independently checks the same version for feasibility and compliance with the requirements. The PM, designer, and analyst accept the mockup together or return it for revision. Repeat both checks and the joint decision after changes.

For a separate review of interaction behavior, use [design-product-ux](../design-product-ux/SKILL.md). Check what immediately tells users that the app accepted their action, what they can do while a request is in flight, and which data survives a failure. Decide separately whether to suppress duplicate requests and whether to disable the button. If the user asks you to work alone or you cannot delegate, perform both mockup checks yourself and identify them as self-review.

When implementing the UI, check the target platform, the guidelines in the design system, and the project’s UI library. Verify that the API is available in the version the project uses.

When [choosing a component, style, and layout](references/design-components.md), ask three questions. Which component best conveys the user’s action? How does the project resolve the color and style for the current state? How will the component adapt to a different window size, more content, or reuse on another screen?

Do not declare local functions inside a `@Composable` function or its slot lambdas. Move helpers to file scope or to the object responsible for the logic. Nested component calls and short event lambdas are allowed.

When extracting reusable UI from a Compose screen, give the design system component its own file in the components package. If the project has no such package, follow its conventions and create one separate from the screens, such as `view` or `widget` alongside `ui`. Keep screen logic with the component responsible for the screen. Pass display data and callbacks to the extracted composable. Choose the most restrictive visibility that works for all call sites.

When adding or extending deep link handling, keep `Activity` and `Fragment` as view adapters. They receive the Android event and pass the link to the presentation component. Put parsing, validation, and link handling rules in a dedicated utility in the `domain` layer. Its contract accepts link data and returns a typed result. The presentation component calls this operation and maps the result to a UI action. Use the existing navigation mechanism in the presentation or UI layer, as appropriate for the project. If you move parsing out of an `Activity`, verify both entry points, `onCreate` and `onNewIntent`.

Choose an [implementation example](references/examples.md) that matches the task. This skill includes the context, code, and verification steps for each example.

- For a new row type, see the [RecyclerView delegate](references/recycler-view.md).
- For SDP handling and offer retries, see the [WebRTC client](references/webrtc.md).
- To connect peers and track service state, see the [Nearby Connections adapter, manager, and actor](references/mesh-connections.md).
- For a partial failure during publication, see the [document repository](references/repository.md).
- To cancel an SDK call and limit retries, see the thumbnail generation client.
- For SDK events and a single command issued from multiple screens, see the export progress example.
- For screen state, see how to observe independent values separately and update related values together.
- To coordinate data sources and assess the architectural boundary, see how to verify a repeated write after a partial failure.

Before handing off the feature, [check the documentation](references/documentation.md), verify the acceptance criteria through the normal entry point, and confirm that unrelated behavior is intact. Use an existing check or reproduce the scenario to verify the observable result. Before introducing another layer, identify the criterion or existing rule that the current design would violate without it. If you cannot identify one, keep the current design.

For a large code review, group design decisions by responsibility. Explain the rationale, show a short, typed example of an end-to-end scenario, and report what you verified. Distinguish building the project, compiling tests, and running tests. When reviewing Git Changes, compare `HEAD`, the index, and the working tree. Check untracked files too, especially after splitting a file.
