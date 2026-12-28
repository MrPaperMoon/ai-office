# Glossary

[Team](#team) · [Tasks](#working-on-a-task) · [Git and releases](#git-and-releases) · [Requirements](#requirements) · [User interface](#user-interface) · [Architecture and data](#architecture-and-data) · [State and events](#state-and-events) · [Verification and handoff](#verification-and-handoff)

<a name="команда"></a>

## Team

| Term | Meaning in this plugin |
|---|---|
| CEO | The user who sets the product goal, scope, and priorities. |
| PO · Product Owner | Owns the product, maintains the shared context across teams, and manages the backlog and team chart. |
| PM · Product Manager | Leads the team for one area of the product. Manages tasks and dependencies, communicates decisions, and chooses a designer for each goal. Decides with the designer and business analyst whether to accept a mockup or request revisions. |
| [Creative designer](../../creative-design/SKILL.md) | Creates a distinctive visual concept that makes the product’s value clear at a glance. |
| [UI/UX designer](../../ui-ux-design/SKILL.md) | Designs how a screen looks and behaves so people can interpret data, take action, and understand the feedback. |
| TL · Team Lead | Leads an engineering team, assigns implementation work, and takes responsibility for technical review. |
| Team branch | A manager and the agents who report to that manager, including nested subteams. Agents at level C-2 report directly to the PO. C-3 is the next level down. [Example team chart](agent-team.md#who-owns-the-product-and-the-team) |

<a name="работа-над-задачей"></a>

## Working on a task

| Term | How to tell the concepts apart |
|---|---|
| Jira workflow (Jira-flow) | The plugin’s [task workflow](jira-flow.md) defines named transitions between statuses. Teams can track it locally without connecting to Jira. |
| [Status and transition](jira-flow.md#sending-tasks-back-for-rework) | A status identifies the current stage of a task. A transition is the action shown on an arrow in the workflow diagram. “Fix implementation” returns a feature from review to development. “Revise after demo” keeps it in development for another iteration. |
| Task | A unit of work with a defined outcome, a stable ID, a [type](jira-flow.md#task-types), an owner, and [links to related tasks](jira-flow.md#task-links). Choose Feature, Bug fix, or Research based on the expected outcome. |
| [Feature](jira-flow.md#main-feature-workflow) | New or changed product behavior. For example, `NAV-7` retains the selected filter when the user returns to the list from a detail screen. |
| [Bug fix](jira-flow.md#registering-a-bug-fix) | A change that restores a feature’s agreed behavior. If returning resets the filter from “Favorites” to “All”, link the fix directly to the feature with `NAV-8 fixes NAV-7`. |
| [Research](jira-flow.md#research-workflow) | Answers an open question with evidence and limitations. For example, the PO’s designer checks which grid and design system source fit the project and illustrates the findings with a wireframe. |
| [Defect and new request](jira-flow.md#after-task-completion) | A defect violates agreed behavior. A bug fix linked to the feature corrects it. A new request changes the expectation itself and gets its own feature. |
| Assignment | One agent’s part of a task, performed in a single role. A task may have several assignments. |
| [Screen design and review](agent-team.md#screen-design-and-review) | After the PO hands over the foundation, one designer creates the mockup and tries the user journey. The analyst checks feasibility and compliance with requirements. Together with the PM, they accept the mockup or request revisions. |
| Agent run | One period of execution. A later run can [resume the same assignment](agent-team.md#revisions-and-new-assignments) to address feedback. |
| Rework | A transition that takes an open task back to [the stage where the cause can be addressed](jira-flow.md#rework-transitions-by-cause). When a closed defect is reopened, the bug fix keeps its ID. |

## Git and releases

| Term | Meaning in this plugin |
|---|---|
| [GitFlow](git-flow.md) | The branching and release workflow. Feature and bug fix PRs target `develop`. Only a release PR may target the release branch (`master` or `main`). |
| [Commit](git-flow.md#working-on-a-branch) | A snapshot of the project in Git with an identifier (SHA) and a message. The first line summarizes the intent. The body explains the technical changes. |
| [Git branch](git-flow.md#working-on-a-branch) | A named line of development. For example, `feature/NAV-7` points to the feature’s latest commit. A [team branch](#team) in the organization chart refers to a manager and their team. |
| [PR · Pull request](git-flow.md#merging-into-develop) | A proposal to merge changes from one branch into another. Even after approval, squash a verified feature into `develop` only at the user’s explicit request. |
| Tag | A name for a specific commit. For example, `v1.2.0-rc.1` stays on the verified commit even when another feature lands on `develop`. |
| [RC · Release candidate](git-flow.md#all-changes-from-develop) | A version proposed for release after final verification. When releasing all of `develop`, tag the verified commit on that branch. If the contents change, verify them again and create a new tag. |
| [Release](git-flow.md#publishing-and-synchronizing) | A version delivered to users. A release tag such as `v1.2.0` marks the commit used for a build ready to publish. [Backward compatibility](git-flow.md#product-status) depends on the versions users actually received. |

<a name="требования"></a>

## Requirements

| Term | Meaning in this plugin |
|---|---|
| Requirements specification | Describes the outcome the user needs and the acceptance criteria for verifying it. |
| [User journey and prerequisite](../../define-business-requirements/references/map-scale.md) | A journey is the sequence of steps from an initial situation to a goal. A prerequisite is a condition that must hold before a particular step. For example, measuring a distance on a floor plan in meters requires a scale. The journey must explain where that scale comes from. |
| MVP in requirements and architecture | In [product requirements](../../define-business-requirements/references/template-editor-mvp.md#where-the-agreed-user-journey-ends), Minimum Viable Product is the smallest version that delivers the intended value. In [presentation architecture](../../select-module-patterns/references/presentation.md#overview-of-the-options), Model–View–Presenter describes how the model, view, and presenter share responsibilities. |
| BDD · Behavior-Driven Development | The team expresses expected behavior in scenarios with `Given`, `When`, and `Then` steps. |
| [Acceptance criterion and BDD example](../../define-business-requirements/assets/requirements-template.md#acceptance-criteria) | An acceptance criterion states a verifiable rule. A BDD example illustrates that rule with concrete data. |
| DDD · Documentation-Driven Development | Before implementation, the team describes the business rule in pseudocode and checks it against BDD examples. |
| [Pseudocode and manual walkthrough](feature-workflow.md#ddd--describe-how-the-business-layer-makes-the-decision) | Pseudocode expresses an algorithm independently of any programming language. For a manual walkthrough, use the data from `Given` and `When`, compute the result step by step, and compare it with `Then` without running the app. |

<a name="интерфейс"></a>

## User interface

| Term | Meaning in the project |
|---|---|
| [UX · User experience](../../design-product-ux/SKILL.md) | How people complete a task, understand the results of their actions, and recover from errors. |
| UX scenario | What people see, what they can do, and how the screen changes. The designer walks through this scenario on their own mockup. |
| UI · User interface | How a screen presents data, actions, and states. |
| [Design system](design-foundation.md#maintain-the-design-system) | Shared project rules and a component library. Covers platform guidelines, the adaptive grid, spacing, typography, icons, shapes, palette, and component variants, states, usage, and accessibility. |
| [Project palette](../../ui-ux-design/SKILL.md#maintain-a-shared-palette) | A shared set of color tokens. Each token pairs a purpose with a value. UI/UX designers maintain one palette across screens. The PO can hand over the foundation before the palette is ready. |
| [Grid](design-foundation.md#project-foundation-for-the-po) | A shared component that defines margins, columns, spacing, and alignment guides for different window sizes. |
| Wireframe | A monochrome sketch on the grid showing reading order and groups of data. It can show where an agreed action belongs. The finished layout may differ. |
| Mockup | A representation of the screen with content, styling, and component states. The team uses it to check the user journey and adherence to the design system. |
| [First useful step](../../design-product-ux/SKILL.md#what-can-the-ui-show-immediately) | The first action that moves the user toward their goal using data already available. Users can find and select a contact by name and number while photos load. |
| [Skeleton](../../design-product-ux/SKILL.md#what-can-the-ui-show-immediately) | A temporary placeholder matching the shape and dimensions of the content being loaded. For example, it reserves space for a photo so the contact row stays under the user’s finger. |

<a name="архитектура-и-данные"></a>

## Architecture and data

| Term | How to tell the concepts apart |
|---|---|
| [Module, package, and build boundary](../../systeam-design/references/ribbon-cut.md#one-feature-and-two-packages) | A module is a unit of the build. A package groups related declarations. The Gradle dependency `:app → :cut` crosses a build boundary. Importing a declaration from `cut.rule` into `cut.form` connects two packages within `:cut`. |
| [Contract, guarantee, and consumer](../../systeam-design/assets/module-design-template.md#modules-and-contracts) | A contract specifies the inputs and possible outcomes of an operation. A guarantee is a property the operation promises to its consumer. The consumer relies on that guarantee when calling the operation. |
| [Port, implementation, and composition root](../../systeam-design/references/rainfall.md#application-build-graph) | A port defines the operations a consumer needs. An implementation provides those operations. The composition root selects the implementation and passes it to the consumer. In the rainfall example, the domain layer declares `RainStore`, the data layer implements it, and `:rain:entry` connects the two. |
| [Use case and interactor](../../select-module-patterns/references/domain.md#overview-of-the-options) | In this plugin, a use case encapsulates one repository operation and receives the dependencies for that operation. An interactor groups methods that share setup logic and dependencies. |
| [Idempotency key and retry after a lost response](score-retry.md#simulating-a-lost-response) | An idempotency key uniquely identifies a logical operation. If the response is lost, the client retries the request with the same key. The scoreboard recognizes attempt 17 and does not duplicate its entry. It counts attempt 18 separately even if the score is identical. |

<a name="состояние-и-события"></a>

## State and events

| Term | How to tell the concepts apart |
|---|---|
| [MVVM, UDF, and MVI](presentation.md#where-does-state-change) | MVVM (Model–View–ViewModel) defines how the model, view, and `ViewModel` divide responsibilities. In UDF (unidirectional data flow), state flows to the UI and actions flow back to the state owner. In MVI (Model–View–Intent), events drive a state transition loop that can run inside a `ViewModel`. |
| [Reducer, event, and effect](kmp-presentation.md#how-an-event-flows-through-the-system) | An event reports an action or the result of an operation. A reducer uses the current state and an event to determine the next state and any effects. An effect is a one-time action, such as displaying an error message. |
| Actors in the domain layer and in KMP | In the [domain layer example](../../select-module-patterns/references/domain.md#coordinating-asynchronous-operations), an actor processes one cart’s commands in order and discards stale calculations. In the [Kotlin Multiplatform screen example](kmp-presentation.md#how-an-event-flows-through-the-system), the `Actor` executes a request and returns a `Flow` of events. The `ViewModel` stores the screen state. |

<a name="проверка-и-сдача"></a>

## Verification and handoff

| Term | Meaning in this plugin |
|---|---|
| [Stable core business logic](feature-workflow.md#when-is-an-automated-test-needed) | Agreed rules that produce the same output for the same input even if the UI, storage, or transport changes. Adding an automated test also requires a significant risk that existing checks miss. |
| [KDoc](documentation.md#kdoc) and [Dokka](documentation.md#building-and-delivering-the-dokka-reference) | A KDoc comment next to an operation describes its contract. Dokka generates an API reference from these comments. |
| [`region` and code folding](code-style.md#when-to-use-a-folding-region) | A `region` is a named section of code between `//region Name` and `//endregion` comments. You can collapse and expand it in the editor. Region boundaries do not change the visibility of declarations. |
| [Demo](feature-workflow.md#demo) | The PO shows the user the first working end-to-end scenario and asks for feedback. |
| [Funnel](agent-team.md#funnel) | A usability check during the first interactive demo. A new agent tries the product without an explanation of its purpose. The team observes what the agent does and asks for feedback to learn what the agent understood, where they got stuck, and what value they saw in the product. |
| [Independent review](agent-team.md#independent-review) | Two new agents receive the original task materials and the same version to review. The TL’s technical reviewer checks the implementation against its contracts. The PM’s product reviewer checks behavior against the user’s request, requirements, and BDD scenarios. The Funnel participant cannot serve as a reviewer. |
| [Deliverable](feature-workflow.md#deliverables) | A result the recipient can verify. For an Android app, provide the APK, build variant, and steps to verify the change. For product documentation of a Kotlin feature, provide the Dokka API reference as a ZIP and a link to the guide. Before handing over the feature, also check the [screenshots in the root README](documentation.md#screenshots). |
