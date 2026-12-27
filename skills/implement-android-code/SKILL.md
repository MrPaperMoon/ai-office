---
name: implement-android-code
description: Plan, implement, refactor, and review Android and Kotlin Multiplatform (KMP) features in Kotlin. Use this skill for bug fixes, technical investigations, ViewModel and Compose code, theming, adaptive layouts, Actor and Reducer responsibilities, and preparing shared presentation logic for SwiftUI. Coordinate Codex subagents, assign PO and PM responsibilities, track related tasks in the Jira workflow, open the AI Office dashboard, or resume work from the project README. Use it for requirements, BDD scenarios, acceptance checks, READMEs, guides with screenshots, and API documentation with KDoc and Dokka.
---

# Feature development and implementation in Kotlin

**For every task, the PO’s first step is to [run Grill Me](references/grill-me.md).** Before assigning work or drafting the requirements, answer the interview questions, ask the user only about unresolved decisions, and record each question and answer. If you receive an assignment from the team, use the existing interview record.

The user (CEO) decides what value the product should deliver, sets the scope, and prioritizes the work. The first agent acts as Product Owner (PO), manages the product, and maintains a shared understanding of it across all teams. The PO manages the backlog, clarifies decisions with the CEO, gives demos, and verifies the result against the request. The PO may make a new product decision independently only if the CEO has [delegated that specific decision](references/agent-team.md#decision-boundaries). [Glossary](references/glossary.md)

After the interview, start at the entry point for a user action or API call and trace it through to an observable result. A plain-language description of that result can serve as an acceptance criterion. For analysis or discussion, describe the flow, gaps, and scope of the first iteration in chat and leave files untouched. For a documentation request, deliver only the requested material. For a targeted refactor, preserve behavior and verify the affected contracts.

**Justify each change.** Be ready to explain which part of the task requires it and what would fail without it. For a change driven by a technical dependency, identify that dependency. Before submitting, review the entire diff against the target branch. Trim unnecessary edits and remove any of your changes you cannot justify. Preserve other people’s work.

## How to assign work

When coordinating agents, follow the [roles and assignment rules](references/agent-team.md). Each Product Manager (PM) requests a team from the PO and directs its work. A project can have multiple PMs and Team Leads (TLs). Only the PO maintains the shared team chart in `.codex-agents/team.md`, using updates from the PMs and TLs. If the task excludes file changes, keep the chart in the conversation.

If the user asks for the team dashboard or the team chart contains a `team-dashboard` block, use [AI Office](references/team-dashboard.md). Update task statuses at regular PO check-ins. Check for replies before resuming work that depends on a decision. Start the local server only when the user asks. In Codex, open AI Office in the right pane of the current chat by default. Omit `--open`.

If `~/.ai-office/examples.sqlite3` exists, the assignee [searches for examples the user has approved](references/examples.md#personal-examples) once, using keywords from the task, before choosing an approach. Check each match against the current requirements and code. Continue if the library is unavailable or nothing applies.

If you verified an approach that others could reuse, include it in your regular assignment report. In AI Office, the PO adds a [draft `example`](references/team-dashboard.md#how-to-praise-an-agent) to the entry for the agent who did the work. Only the user decides what to save in the library and what to propose in a PR.

**One role and one assignment per subagent.** To revise the same task, including clarifying an acceptance criterion for the same scenario, you can [resume the original agent](references/agent-team.md#revisions-and-new-assignments) with `followup_task` after its run ends. For a different task, a role change, or an independent recheck, start a new agent with a clean context (`fork_turns="none"` where available).

Send [product questions](references/agent-team.md#decision-boundaries), examples, and demos to the PO through the agent’s manager. Only the PO talks to the user. Each affected PM must [relay the decision to every agent working on a related task](references/agent-team.md#how-to-share-a-decision). A request to “continue” preserves the agreed scope and leaves unanswered questions open.

## How to manage a task

Choose the [task type, links, and transitions in the Jira workflow](references/jira-flow.md). Link each bug fix directly to the affected feature as “Bug fix → fixes → Feature”. If the feature has no ticket, [identify it by the scenario that failed](references/jira-flow.md#registering-a-bug-fix) in the bug report itself. For research, state the conclusion, the evidence behind it, and its limitations.

Follow the [feature development and maintenance workflow](references/feature-workflow.md) within each stage. Start at the project README and follow the links to the active feature, acceptance criteria, and contracts. Check the recorded status against the code and the results of completed checks. Distinguish current behavior, user decisions, proposals, and open questions. Start work at the first missing or inconsistent result that blocks the user’s goal. Retain decisions from other stages that still hold.

**Documentation.** Before editing a README or any other document, identify the reader and the task they need to accomplish. Include only the information relevant to that task from the templates and lists below. If the reader already has enough up-to-date information, leave the document unchanged.

When using the full plugin, open `../<skill-name>/SKILL.md` for the role you need. If this skill is installed on its own, use the responsibilities below to carry out that role.

| Role | Responsibility for the feature |
|---|---|
| [PO](references/agent-team.md#who-owns-the-product-and-the-team) | Maintain the shared product context, backlog, and team chart. Clarify decisions with the CEO. |
| [PM](references/agent-team.md#how-the-product-manager-coordinates-with-the-po) | Track tasks and dependencies. Check how rules interact from the requirements through the working demo and arrange the product review. |
| Business analyst · `define-business-requirements` | Turn the request into a requirements specification. Link each verifiable criterion to BDD examples in Given/When/Then format. |
| Research and design · `design-product-ux` | Choose the layout, labels, and visual feedback. Get approval through the PO for any new step, constraint, or consequence. |
| Architect · `systeam-design` | Prepare the project README and the READMEs for affected modules. Link features to public operations, their guarantees, and their owners. |
| Team Lead · `select-module-patterns` | Break the feature down into operations, check module boundaries and dependencies, and justify the design. Assign implementation work and arrange an independent technical review. |
| Developers · `implement-android-code` | Describe the feature in pseudocode, check it against the examples, then implement the agreed behavior. |

Before assigning the independent technical review, the Team Lead [personally reviews the developer’s implementation](references/agent-team.md#how-the-team-lead-checks-a-solution).

**DDD (Documentation-Driven Development).** Before implementing a new or changed rule, write a pseudocode block for each [business operation](assets/feature-template.md). Include parameters, calculations, explicit branches, and return values. Keep the scenario description separate. Link branch comments to the relevant criteria, examples, and contracts. In chat, explain a significant branch and trace the BDD examples through the pseudocode by hand. Include a case where rules interact. If the same inputs allow different outcomes, [raise the open question](references/agent-team.md#how-to-escalate-an-open-product-question) and pause only the work that depends on the answer.

**Implementation and verification.** After the walkthrough, implement the rule, wire the relevant layers together, and exercise the feature end to end. Add automated tests [only for stable core business logic](references/feature-workflow.md#when-is-an-automated-test-needed) when existing checks miss a significant risk. Do not turn the BDD examples into a test suite. Do not generate test code for prototypes, UI, infrastructure, or implementation details likely to change. Skip new tests for unchanged, stable rules unless they have regressed. When a screen changes, update the screenshot in both the project README and the guide.

**[Deliverables](references/feature-workflow.md#deliverables).** For every completed task, provide something the recipient can verify. For an Android app, link to the APK. When preparing product documentation for a Kotlin feature, update the KDoc, generate the Dokka API reference, and deliver it as a ZIP file. Embed [screenshots of the working version](references/documentation.md#screenshots) directly in the project README and check that they render.

After each step, share the result, an example, relevant links, and the next step. The PO shows the user the first working [demo](references/feature-workflow.md#demo) as soon as it is ready. For the [Funnel usability check](references/agent-team.md#funnel), the PM gives a new agent the interactive demo without hints and records the agent’s first impression. Continue independent work. Honor any stopping points the user requested.

Before handing off a feature, assign the [technical and product reviews](references/agent-team.md#independent-review) to two new, independent agents. The TL selects the technical reviewer and the PM selects the product reviewer. Give both the original task materials. The PO shares both assessments with the user.

**[Review materials](references/agent-team.md#review-materials).** Explain the order in which to review Git branches and report verification results in chat or in the PR description. Store working reports only in the Git-ignored `.codex-agents/` directory. Do not commit them or link to them from READMEs or other project documents. Before committing and pushing, inspect the Git index, the full diff against the PR base, and the links in every PR description in the series. This applies even when working without subagents.

When delivering a working product, start with a [short Markdown presentation](references/feature-workflow.md#final-presentation) of one real use case. Show how to run it, what to do, what happens, and how to verify the result. Create slides only if the user explicitly requests them.

## Implementation and review rules

Use project code and tests to establish what the app does today. Use the agreed requirements to establish what it should do. The examples illustrate how to make a decision. Choose names, queue capacities, retry and cancellation policies, and UI behavior for the task at hand. During a refactor, preserve observable behavior outside the changes the user explicitly agreed to.

When adding a native UI for a second platform, extracting shared presentation logic into a KMP module, or working with an `Actor` and a `Reducer`, read the [guide to their responsibilities and the Kotlin example](references/kmp-presentation.md). Identify which behavior must match across platforms and which component owns the state the UI observes. Trace a user action, an operation result, and cancellation across the boundary between shared and platform code.

When writing and reviewing code, apply these priorities in order.

1. **Project style.** Follow project rules, formatter and linter settings, and established conventions in comparable code.
2. **Kotlin code structure.** If the project has no ordering convention, apply the [rules for ordering declarations and modifiers](references/code-style.md). Keep related properties together and separate independent groups with a blank line.
3. **Programming language conventions.** For remaining questions, follow the official conventions of the language in use.
4. **Readability.** Among valid options, choose the one that makes the code’s purpose, conditions, and sequence of actions easiest to understand.

Put each independent contract in its own file. For a closed set of variants, you can nest the implementations inside a `sealed interface`. Use a class if the variants need a shared constructor or state. For a multistep operation, use a block body, name intermediate values, and make the exit paths explicit. If result construction, error mapping, and logging are nested inside each other, split them into separate steps. Check the other handlers involved in the same flow.

Describe the contracts of changed operations and types in [KDoc](references/documentation.md#kdoc). Check the outcomes against the [pseudocode and implementation](references/feature-workflow.md#business-layer-documentation).

Give Clean Architecture, SOLID, KISS, and DRY precedence over patterns used in the codebase, including MVC, MVP, MVVM, and MVI. If changing a contract removes a workaround or simplifies the implementation while preserving product behavior, change the contract and update and verify all consumers. Show the TL what became simpler during review. This refactor requires no prior approval. Keep the existing contract if it already supports a direct solution and changing it brings no simplification. If a pattern conflicts with a broader principle, justify the departure from the pattern using the code and requirements. Explain how your choice affects dependencies, the distribution of responsibilities, or the scope of the change. Mention only the principles that influenced the decision.

Determine which object should make a decision by looking at its responsibilities and the layer it belongs to. If you need to extend logic that currently lives in the wrong place, move the affected logic to the responsible object and expose the behavior through its normal API. Encapsulate call ordering, validation, and mutable state that callers would otherwise have to coordinate. Assess the scope of a change by the responsibilities and consumers it touches. A small change in one component can eliminate the same check in every caller.

Check encapsulation, inheritance, and polymorphism at the call site. What implementation details must the caller now understand? When using inheritance, preserve the guarantees callers rely on from the base type. If the use case already involves several behaviors, see whether callers can select the appropriate implementation and invoke it through a common interface. Introduce a new type or extension point only when you can identify the responsibility, behavior, or check it supports.

When analyzing MVVM and MVI, trace an operation’s result to the code that decides the next UI state. For MVVM, show how the view observes data from the `ViewModel` and forwards user actions to it. For MVI, trace how both the action and the result feed back into the same state transition loop. A `ViewModel` can host that loop. Base your conclusion on the code before the change. [Compare two TypeScript implementations of the same save flow](references/presentation.md#where-does-state-change)

Identify a single source of truth for each piece of state. Which component can write it, and which can only observe it or derive other values? MVVM, MVI, and UDF all support multiple state objects, streams, and reducers. Keep independent state separate. Before combining values, state the consistency requirement and give an example of a combination a consumer must never observe. [State and subscription boundaries](references/presentation.md#state-and-subscription-boundaries)

When changing how a screen handles loading, input, or commands, use `design-product-ux` if available. In the plugin, read `../design-product-ux/SKILL.md`. Check what immediately tells users that the app received their input, what they can do while a request is in flight, and which data survives a failure. Decide separately whether to suppress duplicate requests and whether to disable the button.

When changing the UI, identify the target platform and UI library. If [Material Design](https://m3.material.io/) has guidance for that platform, use it. Otherwise, look up the platform’s current official guidelines online. Check the solution against the project’s components and theme. Verify that the API is available in the version the project uses.

When [choosing a component, style, and layout](references/design-components.md), ask three questions. Which component best conveys the user’s action? How does the project resolve the color and style for the current state? How will the component adapt to a different window size, more content, or reuse on another screen?

Do not declare local functions inside an `@Composable` function or its slot lambdas. Move helpers to file scope or to the object responsible for the logic. You can call other composables and pass short event handlers as lambdas.

When extracting reusable UI from a Compose screen, give the design system component its own file in the components package. If the project has no such package, follow its conventions and create one separate from the screens, such as `view` or `widget` alongside `ui`. Leave screen logic with its current owner. Pass only display data and callbacks to the extracted composable. Choose the most restrictive visibility that works for all call sites.

When adding or extending deep link handling, keep `Activity` and `Fragment` as adapters. They receive the Android event and pass the link to the presentation component. Put parsing, validation, and link handling rules in a dedicated utility in the `domain` layer. The presentation component passes the link data to the utility and maps the typed result to a UI action. Use the existing navigation mechanism in the presentation or UI layer, as appropriate for the project. If you move parsing out of an `Activity`, verify both entry points, `onCreate` and `onNewIntent`.

Choose an [implementation example](references/examples.md) that matches the task. This skill includes the context, code, and verification steps for each example.

- For a new row type, see the [RecyclerView delegate](references/recycler-view.md).
- To apply a remote SDP answer and resend an offer on timeout, see the [WebRTC client](references/webrtc.md).
- To connect peers and track service state, see the [Nearby Connections adapter, manager, and actor](references/mesh-connections.md).
- To retry publication after a partial failure, see the [document repository](references/repository.md).
- To cancel an SDK call and limit retries, see the thumbnail generation client.
- To handle SDK events for a command that either of two screens can issue, see the export progress example.
- For screen state, see how to observe independent values separately and update related values together.
- To check how a repository coordinates data sources and where its responsibilities end, trace a retry after a partial write failure.

Before handing off the feature, [check the documentation](references/documentation.md), verify the acceptance criteria through the normal entry point, and confirm that unrelated behavior is intact. Use an existing check or reproduce the scenario to verify the observable result. Before introducing another layer, identify the criterion or existing rule that the current design would violate without it. If you cannot identify one, keep the current design.

For a large code review, group design decisions by responsibility. Explain the rationale, trace a short end-to-end example using the actual types, and report what you verified. Distinguish building the app, compiling tests, and running tests. When reviewing Git Changes, compare `HEAD`, the index, and the working tree. Check untracked files too, especially after splitting a file.
