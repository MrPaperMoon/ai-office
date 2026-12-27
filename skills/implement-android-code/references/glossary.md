# Glossary

[Team](#team) · [Tasks](#working-on-a-task) · [Requirements](#requirements) · [User interface](#user-interface) · [Architecture and data](#architecture-and-data) · [State and events](#state-and-events) · [Verification and handoff](#verification-and-handoff)

## Team

| Term | Meaning in this plugin |
|---|---|
| CEO | The user who sets the product goal, scope, and priorities. |
| PO · Product Owner | Owns the product and maintains the shared product context. Manages the backlog and team chart. |
| PM · Product Manager | Manages a team responsible for one area of the product. Tracks tasks and dependencies and communicates decisions. |
| TL · Team Lead | Leads an engineering team, assigns implementation work, and oversees technical review. |
| Reporting tree | A manager and all the agents who report to them directly or through subteam leads form a subtree. Agents at level C-2 report directly to the PO. C-3 is the next level down. [Example team chart](agent-team.md#who-owns-the-product-and-the-team) |

## Working on a task

| Term | How to tell the concepts apart |
|---|---|
| Jira-flow | The plugin’s [issue workflow](jira-flow.md). Each transition between statuses has a name. You can track tasks locally without a Jira connection. |
| [Status and transition](jira-flow.md#sending-tasks-back-for-rework) | A status tells you where a task is in the workflow. A transition is a named action on an arrow. “Fix implementation” sends a feature from review back to development. “Revise after demo” keeps it in development for another iteration. |
| Task | A unit of work with a stable ID, [type](jira-flow.md#task-types), owner, and [links to related tasks](jira-flow.md#task-links). A feature changes behavior, a bug fix restores agreed behavior, and research answers a question. |
| [Defect and new request](jira-flow.md#after-task-completion) | A defect violates agreed behavior. A bug fix linked to the feature corrects it. A new request changes the expectation itself and gets its own feature. |
| Assignment | One agent’s part of a task, performed in a single role. A task may have several assignments. |
| Agent run | One period of execution. An agent can resume the same assignment in a later run to [address feedback](agent-team.md#revisions-and-new-assignments). |
| Rework | For an open task, go back to [the stage where the cause can be addressed](jira-flow.md#rework-transitions-by-cause). If a closed defect recurs, reopen its original bug fix under the same ID. |

## Requirements

| Term | Meaning in this plugin |
|---|---|
| Requirements specification | Defines what the product must do for the user and how to verify it against acceptance criteria. |
| [User journey and prerequisite](../../define-business-requirements/references/map-scale.md) | A journey is a sequence of steps from an initial situation to a goal. A prerequisite is a condition for a specific step. Measuring a distance on a floor plan in meters requires a scale. The journey description states where the scale comes from. |
| MVP in requirements and architecture | In [product requirements](../../define-business-requirements/references/template-editor-mvp.md#where-the-agreed-user-journey-ends), Minimum Viable Product is the smallest version that delivers the intended value. In [presentation architecture](../../select-module-patterns/references/presentation.md#overview-of-the-options), Model–View–Presenter describes how the model, view, and presenter share responsibilities. |
| BDD · Behavior-Driven Development | The team describes expected behavior with Given / When / Then examples. |
| [Acceptance criterion and BDD example](../../define-business-requirements/references/mirror-paint.md#acceptance-criteria) | A criterion defines a verifiable rule. An example demonstrates it with specific data. In the mosaic, C3 blocks the whole stroke if any target is locked. E3 checks what happens when the mirror cell is locked and E4 when the center cell is locked. |
| DDD · Documentation-Driven Development | In this plugin, DDD means writing the business rule in pseudocode and tracing BDD scenarios through it before implementation. |
| [Pseudocode and manual walkthrough](feature-workflow.md#ddd--describe-how-the-business-layer-makes-the-decision) | Pseudocode expresses the algorithm independently of any programming language. For a manual walkthrough, take the initial state from Given and the action from When. Work through the algorithm without running the app, then compare the computed outcome with Then. |

## User interface

| Term | What it means for the user |
|---|---|
| [First useful step](../../design-product-ux/SKILL.md#what-can-be-shown-right-away) | The first action that moves the user toward their goal using data already available. Users can find and select a contact by name and number while photos load. |
| [Skeleton](../../design-product-ux/SKILL.md#what-can-be-shown-right-away) | A temporary placeholder matching the shape and dimensions of the content being loaded. For example, it reserves space for a photo so the contact row stays under the user’s finger. |

## Architecture and data

| Term | How to tell the concepts apart |
|---|---|
| [Module, package, and build boundary](../../systeam-design/references/ribbon-cut.md#one-feature-and-two-packages) | A module is a unit of the build. A package groups related declarations. The Gradle dependency `:app → :cut` crosses a module boundary. Importing a type from `cut.rule` into `cut.form` connects packages within `:cut`. |
| [Contract, guarantee, and consumer](../../systeam-design/references/mirror-paint.md#owners-and-contracts) | A contract defines an operation’s input and possible outcomes. A guarantee is a property the operation promises its consumer. In the mosaic, the screen is the consumer. It can keep the previous drawing because `paint` leaves every cell unchanged when it rejects a stroke. |
| [Port, implementation, and composition root](../../systeam-design/references/rainfall.md#application-build-graph) | A port describes the required operations. An implementation performs them. The composition root selects the implementation and passes it to the consumer. In the rainfall example, `RainStore` is declared in the domain layer, implemented in the data layer, and wired up in `:rain:entry`. |
| [Use case and Interactor](../../select-module-patterns/references/domain.md#overview-of-the-options) | In this plugin, a use case encapsulates one repository operation and takes the dependencies it needs. An Interactor groups several methods that share setup logic and dependencies. |
| [Idempotency key and retry after a lost response](score-retry.md#simulating-a-lost-response) | An idempotency key identifies one logical operation across retries. If the response for attempt 17 is lost, the scoreboard recognizes the same key and avoids recording the score twice. Attempt 18 gets its own key even if the score is identical. |

## State and events

| Term | How to tell the concepts apart |
|---|---|
| [MVVM, UDF, and MVI](presentation.md#where-does-state-change) | MVVM (Model–View–ViewModel) separates responsibilities. UDF (unidirectional data flow) describes direction. State flows to the UI and actions flow back to the state owner. In MVI (Model–View–Intent), events drive a state transition loop that can run inside a ViewModel. |
| [Reducer, event, and effect](kmp-presentation.md#how-an-event-flows-through-the-system) | An event reports an action or the result of an operation. A Reducer uses the event and current state to determine the next state and required effects. An effect is a one-time action, such as showing an error message. |
| Actor in domain logic and in the KMP presentation layer | In the [domain layer example](../../select-module-patterns/references/domain.md#coordinating-asynchronous-operations), an actor processes one cart’s commands in order and rejects totals calculated for an earlier cart version. In the [Kotlin Multiplatform screen example](kmp-presentation.md#how-an-event-flows-through-the-system), the Actor runs each request in its own cold flow and emits events. The native ViewModel owns the screen state. |

## Verification and handoff

| Term | Meaning in this plugin |
|---|---|
| [Stable core business logic](feature-workflow.md#when-is-an-automated-test-needed) | Agreed rules that produce the same output for the same input even if the UI, storage, or transport changes. Adding an automated test also requires a significant risk that existing checks miss. |
| [KDoc](documentation.md#kdoc) and [Dokka](documentation.md#building-and-delivering-the-dokka-reference) | A KDoc comment alongside the code describes an operation’s contract. Dokka generates an API reference from these comments. |
| [`region` and code folding](code-style.md#when-to-use-a-folding-region) | A `region` is a named section of code between `//region Name` and `//endregion` comments. You can collapse and expand it in the editor. Its boundaries leave declaration visibility unchanged. |
| [Demo](feature-workflow.md#demo) | The PO shows the user the first working end-to-end scenario and asks for feedback. |
| [Funnel](agent-team.md#funnel) | A UX check during the first interactive demo. A new agent tries the product without being told what it is meant to do. The team uses the agent’s actions and feedback to find out what they understood, where they got stuck, and what benefit they saw. |
| [Independent review](agent-team.md#independent-review) | Two new agents receive the original task materials and the same version to review. The TL’s technical reviewer checks the implementation against its contracts. The PM’s product reviewer checks behavior against the user’s request, requirements, and BDD scenarios. Anyone who participated in the Funnel is ineligible to review the result. |
| [Deliverable](feature-workflow.md#deliverables) | A result the recipient can verify. For an app, provide the APK, build variant, and steps to verify the change. For product documentation about a Kotlin feature, provide the Dokka API reference as a ZIP and a link to the guide. Before handing off the feature, also check the [screenshots in the root README](documentation.md#screenshots). |
