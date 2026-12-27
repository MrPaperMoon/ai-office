# Glossary

[Team](#team) · [Tasks](#working-on-a-task) · [Requirements](#requirements) · [User interface](#user-interface) · [Architecture and data](#architecture-and-data) · [State and events](#state-and-events) · [Verification and handoff](#verification-and-handoff)

## Team

| Term | Meaning in this plugin |
|---|---|
| CEO | The user who sets the product goal, scope, and priorities. |
| PO · Product Owner | Owns the product and shared context. Manages the backlog and maintains a single team chart. |
| PM · Product Manager | Manages the team in one area. Tracks tasks and dependencies and communicates decisions. |
| TL · Team Lead | Leads a technical branch. Assigns development work and is responsible for technical review. |
| Team branch | A manager and everyone who reports to them, including nested subteams. People at level C-2 report directly to the PO. C-3 is the next level. [Example structure](agent-team.md#who-owns-the-product-and-the-team) |

## Working on a task

| Term | How to tell them apart |
|---|---|
| Jira-flow | A [workflow diagram](jira-flow.md) with named transitions between stages. You can maintain it locally without connecting to Jira. |
| [Status and transition](jira-flow.md#sending-work-back) | Status is a task’s current stage. A transition is an action shown by an arrow in the diagram. “Fix implementation” sends a feature from review back to development, while “Revise after demo” keeps it in development. |
| Task | An outcome with a stable ID, [type](jira-flow.md#task-types), owner, and [links](jira-flow.md#task-links). A feature changes behavior, a bug fix restores it, and research answers a question. |
| [Defect and new request](jira-flow.md#after-task-completion) | A defect violates agreed behavior. A bug fix linked to the feature corrects it. A new request changes the expectation itself and gets its own feature. |
| Assignment | Part of a task for one agent in one role. A task may have several assignments. |
| Run | A period of agent activity. A [revision](agent-team.md#revisions-and-new-assignments) can continue an existing assignment after the run ends. |
| Return | Moving an open task back to [the stage where the cause can be fixed](jira-flow.md#return-transitions-by-cause). Reopening a closed defect preserves the bug fix ID. |

## Requirements

| Term | Meaning in this plugin |
|---|---|
| Requirements specification | Describes what the user should receive and the criteria for verifying it. |
| [User journey and prerequisite](../../define-business-requirements/references/map-scale.md) | A journey is a sequence of steps from an initial situation to a goal. A prerequisite is a condition for a specific step. Measuring a distance on a floor plan in meters requires a scale. The journey description states where the scale comes from. |
| MVP in requirements and architecture | In [requirements](../../define-business-requirements/references/template-editor-mvp.md#where-the-agreed-journey-ends), Minimum Viable Product is the smallest viable version of a product. In [screen architecture](../../select-module-patterns/references/presentation.md#available-approaches), Model–View–Presenter divides responsibilities among the model, view, and presenter. |
| BDD · Behavior-Driven Development | The team describes expected behavior with Given / When / Then examples. |
| [Acceptance criterion and BDD example](../../define-business-requirements/references/mirror-paint.md#acceptance-criteria) | A criterion defines a verifiable rule. An example demonstrates it with specific data. In the mosaic, C3 blocks the whole stroke if any target is locked. E3 checks what happens when the mirror cell is locked and E4 when the center cell is locked. |
| DDD · Documentation-Driven Development | Before implementation, the team describes a business rule in pseudocode and checks it against BDD examples. |
| [Pseudocode and manual walkthrough](feature-workflow.md#document-business-logic-with-ddd) | Pseudocode expresses an algorithm independently of a programming language. In a manual walkthrough, take the data from Given and When, compute the result step by step, and compare it with Then without running the app. |

## User interface

| Term | What it means for the user |
|---|---|
| [First useful step](../../design-product-ux/SKILL.md#what-to-show-immediately) | The first action that moves the user toward their goal using data already available. Users can find and select a contact by name and number while photos load. |
| [Skeleton](../../design-product-ux/SKILL.md#what-to-show-immediately) | A temporary placeholder matching the shape and dimensions of the content being loaded. For example, it reserves space for a photo so the contact row stays under the user’s finger. |

## Architecture and data

| Term | How to tell them apart |
|---|---|
| [Module, package, and build boundary](../../systeam-design/references/ribbon-cut.md#one-feature-and-two-packages) | A module is a build unit. A package groups code. The `:app → :cut` dependency crosses a build boundary, while an import from `cut.rule` in `cut.form` connects two packages within `:cut`. |
| [Contract, guarantee, and consumer](../../systeam-design/references/mirror-paint.md#owners-and-contracts) | A contract defines an operation’s input and possible outcomes. A guarantee is a property the operation promises its consumer. In the mosaic, the screen is the consumer. It can keep the previous drawing because `paint` leaves every cell unchanged when it rejects a stroke. |
| [Port, implementation, and composition root](../../systeam-design/references/rainfall.md#application-build-graph) | A port describes the required operations. An implementation performs them. The composition root selects the implementation and passes it to the consumer. In the rainfall example, `RainStore` is declared in the domain layer, implemented in the data layer, and wired up in `:rain:entry`. |
| [Use case and Interactor](../../select-module-patterns/references/domain.md#available-approaches) | In this plugin, a use case handles a single repository operation and receives its dependencies. An Interactor groups several methods that share setup and dependencies. |
| [Operation key and retry after a lost response](score-retry.md#how-to-reproduce-a-lost-response) | A key uniquely identifies one operation. If a response is lost, the client retries with the same key. The scoreboard recognizes attempt 17 and avoids a duplicate entry. It counts attempt 18 separately even if the score is the same. |

## State and events

| Term | How to tell them apart |
|---|---|
| [MVVM, UDF, and MVI](presentation.md#where-state-changes) | MVVM (Model–View–ViewModel) describes roles. In UDF (Unidirectional Data Flow), state flows to the screen and actions go to the state owner. MVI (Model–View–Intent) describes a loop of event-driven transitions. It can run inside a ViewModel. |
| [Reducer, event, and effect](kmp-presentation.md#how-an-event-flows-through-the-system) | An event reports an action or the result of an operation. A Reducer uses the event and current state to determine the next state and required effects. An effect is a one-time action, such as showing an error message. |
| Actor in the domain layer and KMP | In the [domain layer example](../../select-module-patterns/references/domain.md#synchronize-asynchronous-operations), an Actor processes commands for one cart in order and discards stale calculations. In the [Kotlin Multiplatform screen example](kmp-presentation.md#how-an-event-flows-through-the-system), an Actor runs a request and returns an event stream. The ViewModel holds the screen state. |

## Verification and handoff

| Term | Meaning in this plugin |
|---|---|
| [Stable business core](feature-workflow.md#when-to-add-an-automated-test) | Agreed rules that produce the same result for the same input even after replacing the UI, storage, or transport. A new automated test also requires a significant risk that existing checks miss. |
| [KDoc](documentation.md#kdoc) and [Dokka](documentation.md#build-and-deliver-the-dokka-reference) | A KDoc comment alongside the code describes an operation’s contract. Dokka generates an API reference from these comments. |
| [`region` and code folding](code-style.md#when-to-use-a-region) | A `region` is a named section of code between `//region Name` and `//endregion` comments. You can collapse and expand it in the editor. Its boundaries leave declaration visibility unchanged. |
| [Demo](feature-workflow.md#demo) | The PO shows the user the first working end-to-end scenario and asks for feedback. |
| [Funnel](agent-team.md#funnel) | A UX check during the first interactive demo. A new agent tries the product without an explanation of the intent. The agent’s actions and feedback reveal what they understood, where they stopped, and what value they saw. |
| [Independent review](agent-team.md#independent-review) | Two new agents receive the source materials and the same version of the result. The reviewer in the TL branch checks the implementation against the contracts. The reviewer in the PM branch checks behavior against the user’s request, requirements, and BDD examples. A Funnel participant cannot be a reviewer. |
| [Deliverable](feature-workflow.md#deliverables) | A verifiable result for each completed task. For an app, provide the APK, the build variant, and a verification scenario. For product documentation of a Kotlin feature, provide the Dokka reference as a ZIP and a link to the guide. Feature handoff includes a separate check of [screenshots in the root README](documentation.md#screenshots). |
