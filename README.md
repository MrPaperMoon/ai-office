# Modern Android Patterns

Modern Android Patterns helps you turn an idea into a working Android or Kotlin Multiplatform feature. Describe what you want to achieve. Use concrete examples to clarify the behavior, try the first demo, and check whether the result solves your problem. You can also start with a single question, a bug fix, or a review of an existing project.

## What the guide gives you

In the [mirror stroke guide](examples/mirror-paint/README.md), you can run the sample and see how the cells targeted by a stroke differ from the ones that actually change. Here is part of the `Applied` page from the generated Dokka reference.

![Dokka shows the properties of a stroke result and explains the difference between targets and changed](examples/mirror-paint/docs/images/applied.png)

The guide follows the structure of the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API). It takes you from an overview and key concepts through a practical task to the API reference and related resources. The [developer instructions](skills/implement-android-code/references/documentation.md) explain how to prepare KDoc, screenshots, and the archive.

## How the team is formed

You set the goal and scope. The Product Owner (PO) maintains a shared understanding of the product, clarifies open decisions, and shows you the result. The Product Manager (PM) requests the team they need from the PO and manages its work. The Team Lead (TL) assigns technical work within their branch of the team. [Glossary](skills/implement-android-code/references/glossary.md)

The [team structure](skills/implement-android-code/references/agent-team.md#who-owns-the-product-and-the-team) supports as many PMs, TLs, and nested subteams as the task needs. One contributor is enough for a local change. An agent who has finished can return in the same role for [further work on the same task](skills/implement-android-code/references/agent-team.md#revisions-and-new-assignments).

Only the PO updates the shared team chart in `.codex-agents/team.md`, using reports from the managers. The chart, assignments, and [review materials](skills/implement-android-code/references/agent-team.md#review-materials) stay local. The team explains what to review first and reports the results of its checks in chat or in the PR description.

## AI Office

**Team** shows who is working on what. **Board** groups tasks by status, **Dependencies** shows what is blocking progress, and **Timeline** shows when work stopped. In **Decisions**, you can compare the consequences of the options and send your choice to the PO.

> Use $implement-android-code. Open AI Office for this project. Show me who is waiting for my decision and who can keep working.

The standalone archive includes Python, SQLite, and Peewee. Extract the entire plugin. On Windows, open [team-dashboard.cmd](skills/implement-android-code/scripts/team-dashboard.cmd) and select the project folder. To try the demo without a project, run this command from the root of the extracted plugin.

```powershell
./skills/implement-android-code/scripts/ai-office.exe --demo --open
```

In macOS and Linux builds, the executable is named `ai-office`. To run from source, you need Python 3.10+ with the `sqlite3` module and Git to check that replies stay private in repositories. The source includes Peewee.

```sh
python -B skills/implement-android-code/scripts/team_dashboard.py --demo --open
```

For a real project, replace `--demo` with `--project "path to project"`. To stop the server, press Ctrl+C in the terminal.

The dashboard runs on this computer. The browser tab checks for updates every three seconds while visible. Statuses come from the PO’s entries in `team.md`. The dashboard neither starts agents nor calls a model. It saves your reply locally. At the next check-in, the PO [reads your reply and updates the task](skills/implement-android-code/references/team-dashboard.md#process-a-reply). A closed conversation will not resume on its own.

## Team roles

You can invoke each skill individually.

| Skill | Responsibility |
| --- | --- |
| [`define-business-requirements`](skills/define-business-requirements/SKILL.md) | The business analyst turns a request into a requirements specification, checks the user journey, and records expected outcomes in BDD examples. |
| [`design-product-ux`](skills/design-product-ux/SKILL.md) | The research and design team plans feedback, loading, input, and error recovery. |
| [`systeam-design`](skills/systeam-design/SKILL.md) | The architect documents modules, contracts, and dependencies in the project and module READMEs. |
| [`select-module-patterns`](skills/select-module-patterns/SKILL.md) | The Team Lead assigns operations to developers, explains the pattern choices, and personally checks the solutions before independent technical review. |
| [`implement-android-code`](skills/implement-android-code/SKILL.md) | Guides the task from the initial request through a working scenario, demo, documentation, and independent review. |

## How requirements, documentation, and code fit together

[Jira-flow](skills/implement-android-code/references/jira-flow.md) shows how features, bug fixes, and research tasks move forward or return to an earlier stage. Every bug fix [links directly to a feature](skills/implement-android-code/references/jira-flow.md#registering-a-bug-fix). If there is no feature ticket, identifying the affected scenario and its source is enough to establish the link.

1. **Requirements and BDD.** Record a Given / When / Then example for each criterion. Derive the expected outcome from the agreed product rule.
2. **README.** The root README leads to the requirements, features, and modules. Each module README specifies who provides an operation and what it guarantees.
3. **DDD (Documentation-Driven Development).** In the [feature document](skills/implement-android-code/assets/feature-template.md), describe the business operation in pseudocode with comments. Link branches to contracts, criteria, and examples. Before implementation, show the user in chat how the key branch handles the BDD input and how the computed result compares with the Then step.
4. **Implementation.** Implement the rule in Kotlin, document the contract in KDoc, and verify the full path. Add [new automated tests](skills/implement-android-code/references/feature-workflow.md#when-to-add-an-automated-test) only for significant risks in the stable business core that existing checks miss. You can verify UI changes and prototypes with a build, existing checks, and a manual walkthrough.
5. **[Demo](skills/implement-android-code/references/feature-workflow.md#demo) and [Funnel](skills/implement-android-code/references/agent-team.md#funnel).** The PO shows you the first working scenario. In parallel, a new agent tries the interactive demo without instructions. Their actions and feedback reveal where they stopped and what value they saw in the product.
6. **[Deliverables](skills/implement-android-code/references/feature-workflow.md#deliverables).** You receive the result of each completed task. For an Android app, that means an APK. For the product documentation of a Kotlin feature, you get a ZIP of the Dokka reference. The project README displays [screenshots](skills/implement-android-code/references/documentation.md#screenshots) of the key actions and the result.
7. **[Independent review](skills/implement-android-code/references/agent-team.md#independent-review).** Before handoff, two other agents receive the same version and source materials. The reviewer in the TL’s branch compares the implementation with the contracts. The reviewer in the PM’s branch checks the behavior against your request, the requirements, and the BDD examples. The PO shares both verdicts with you.
8. **[Final presentation in Markdown](skills/implement-android-code/references/feature-workflow.md#final-presentation).** Use one example to show how to start the product, what to do, where to find the result, and how to verify it independently. Show an important limitation too. For a complex journey, link to a `.md` guide with screenshots. Prepare slides only on explicit request.

## When the team needs your decision

If your answers or the requirements already determine the outcome, the team follows that rule. The PO may decide [a specific question you delegated to them](skills/implement-android-code/references/agent-team.md#decision-boundaries). For any other open product question, the PO uses one example to show you the consequences of each option and recommends a choice. Only work that depends on the answer waits. Through the PMs in each area, the PO [relays the decision to all agents with related tasks](skills/implement-android-code/references/agent-team.md#how-to-share-a-decision).

After a break, “Continue” returns to the agreed task. Check the active feature’s status against the request and the actual result. Keep open questions visible and distinguish team proposals from agreed work. [How to choose the next step](skills/implement-android-code/references/feature-workflow.md#how-to-choose-the-next-step)

### Example before implementation

In the [notes project](examples/pin-note/README.md), three different outcomes of the Pin command can produce the same list. [Six BDD examples](examples/pin-note/docs/requirements.md#bdd-examples) show why the [pinning rule](examples/pin-note/notes/README.md#pinning-rule) needs to return the reason for its decision. The [pseudocode and walkthrough](examples/pin-note/docs/features/pin-note.md) show how to fix the order of checks without revising the requirements. This sample project lives outside the skills.

## Examples by topic

| Task | Where to start | How to verify the design |
| --- | --- | --- |
| Sleep timer | [Criteria and BDD](skills/define-business-requirements/references/sleep-timer.md) | [Player modules](skills/systeam-design/references/sleep-timer.md) and [pattern choices](skills/select-module-patterns/references/sleep-timer.md) |
| Template editor | [MVP scope](skills/define-business-requirements/references/template-editor-mvp.md) | [Previewing and saving to a list](skills/systeam-design/references/template-list.md) |
| Android mesh | [Public and internal operations](skills/define-business-requirements/references/android-mesh-server.md) | [Calls between nodes](skills/systeam-design/references/android-mesh-server.md) and [Nearby events](skills/implement-android-code/references/mesh-connections.md) |
| Watching together | [Clarifying WebRTC signaling](skills/define-business-requirements/references/webrtc-signaling.md) | [Applying SDP and resending an offer](skills/implement-android-code/references/webrtc.md) |

## Sample prompts

In a sample mosaic editor, one scenario connects the [acceptance criteria](skills/define-business-requirements/references/mirror-paint.md), [module diagram](skills/systeam-design/references/mirror-paint.md), [pattern choices](skills/select-module-patterns/references/mirror-paint.md), [pseudocode with a manual walkthrough](skills/implement-android-code/references/feature-workflow.md#mirror-stroke), and [KDoc for the operation](skills/implement-android-code/references/feature-workflow.md#business-layer-documentation).

**Set up a project team**

> Use $implement-android-code. Assess how changing the rule for pinning a note would affect the shared module and both clients. Set up the team in the project. Show who is responsible for what and how each person will verify the result. Stop before starting any agents.

**Resume work in a new chat**

> Use $implement-android-code. Find the active feature in the README, check its status, and choose the next step. Show me the example behind your decision. Stop before writing code.

**Clarify requirements**

> Use $define-business-requirements. My audio player needs a sleep timer. Work through what happens when the listener extends the timer and where playback resumes after the timer stops it. Identify open questions and write BDD scenarios.

**Check overlapping rules**

> Use $define-business-requirements. In a mosaic, one tap paints a cell and its mirror image. Locked cells must stay unchanged. Clarify what should happen to the pair when only one cell is locked and write acceptance examples.

**Review UX from a description, mockup, or code**

> Use $design-product-ux. Users can already choose contacts by name, but the screen waits for all photos to load. Work out how to load and refresh the list while preserving the selection and scroll position.

**Review a catalog that loads in stages**

> Use $design-product-ux. In a fabric catalog, names and item numbers are available immediately, but color swatches load later. Suggest how to let users select fabric by item number and keep their place during a refresh. Leave the code unchanged for now.

**Implement screen behavior**

> Use $design-product-ux and $implement-android-code. In the cart, two quick taps on “+” must increase the quantity by two. Give the user immediate feedback and check that a late server response cannot undo the latest change.

In the plugin, `implement-android-code` consults `design-product-ux` when a task changes screen behavior. If you install `implement-android-code` alone, the basic feedback checks remain available. The detailed guidance and examples are part of `design-product-ux`.

## Build the archive

Build the standalone plugin on the target operating system from the repository root. Use a separate Python 3.11–3.14 virtual environment with SQLite and Tk. The dependencies are needed only at build time.

```sh
python -m pip install --only-binary=:all: -r tools/requirements-build.txt
python tools/build_plugin.py
```

The build produces a ZIP in `dist/` for the current platform, containing the manifest and all five skills from `HEAD`. Before packaging, it checks that the example can be read with a local database. The archive includes libgit2 so the dashboard can check ignored files even when the `git` command is unavailable.

To build a source archive without the embedded Python runtime, use Git.

```sh
git archive --format=zip --output=modern-android-patterns.zip HEAD plugin.json skills
```

The archive contains the [manifest](plugin.json) and the `skills/` directory with all five skills. To test local changes before committing, use Python to create a separate archive from the working copy.

```sh
python -m zipfile -c modern-android-patterns-local.zip plugin.json skills
```
