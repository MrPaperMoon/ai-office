# Modern Android Patterns

Modern Android Patterns helps you turn an idea into a working feature for Android or Kotlin Multiplatform. Describe what you want to do in your own words. Work through examples to settle how the feature should behave, try the first demo, and check whether it solves your problem. You can also start with a single question, a bug fix, or a review of an existing project.

## Try the mirror painting example

In the [mirror stroke guide](examples/mirror-paint/README.md), run the Kotlin sample to paint a cell and its mirror image. Paint the same pair again with the same color. The stroke still targets two cells, but neither changes. The `Applied` page in the generated Dokka API reference shows how to tell the two sets apart.

![Dokka explains which cells a stroke targeted and which cells changed color](examples/mirror-paint/docs/images/applied.png)

The guide follows the structure of the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API). It introduces the key concepts, walks you through a task, and links to the API reference and related resources. The [documentation guide for developers](skills/implement-android-code/references/documentation.md) explains how to write KDoc, capture screenshots, and package the reference.

## How the plugin organizes the team

You set the goal and scope. The Product Owner (PO) keeps the teams aligned on your requirements, brings open questions to you, and shows you the result. Each Product Manager (PM) asks the PO for the roles needed in their area and coordinates that team’s work. A Team Lead (TL) assigns technical work to developers on an engineering team. [Glossary](skills/implement-android-code/references/glossary.md)

The [team structure](skills/implement-android-code/references/agent-team.md#who-owns-the-product-and-the-team) adapts to the task. One agent may be enough for a small change. Larger projects can have several PMs, TLs, and subteams. An agent who has finished an assignment can return in the same role to [make revisions to that task](skills/implement-android-code/references/agent-team.md#revisions-and-new-assignments).

Only the PO updates the shared team chart in `.codex-agents/team.md`, using reports from the team’s managers. The chart, assignments, and [review materials](skills/implement-android-code/references/agent-team.md#review-materials) stay on your machine. In chat or in the pull request description, the team recommends a review order and reports what it verified.

## AI Office

Open **Team** to see who is working on what. The **Board** groups tasks by status. **Dependencies** shows what blocks each task, and **Timeline** shows when work stalled. In **Decisions**, compare what each option would mean for the same example and send your choice to the PO.

> Use $implement-android-code. Open AI Office for this project. Show me who is waiting for my decision and who can keep working.

The standalone ZIP includes Python, SQLite, and Peewee. Extract the entire plugin. On Windows, run [team-dashboard.cmd](skills/implement-android-code/scripts/team-dashboard.cmd) and choose your project folder. To try the demo without a project, run this command from the root of the extracted plugin.

```powershell
./skills/implement-android-code/scripts/ai-office.exe --demo --open
```

The macOS and Linux builds use an executable named `ai-office`. To run from source, you need Python 3.10 or later with the `sqlite3` module. In Git repositories, the dashboard also uses Git to check that local replies are ignored. The source distribution includes Peewee.

```sh
python -B skills/implement-android-code/scripts/team_dashboard.py --demo --open
```

To open your own project, replace `--demo` with `--project "path to project"`. Press Ctrl+C in the terminal to stop the server.

AI Office runs locally. While the tab is visible, it checks for updates every three seconds. The statuses reflect what the PO has recorded in `team.md`. The dashboard saves your reply on your machine. It does not start agents, call a model, or reopen a closed chat. At the next check-in, the PO [reads your reply and updates the task](skills/implement-android-code/references/team-dashboard.md#process-a-reply).

## Which skill to use

You can use any of the five skills on its own.

| Skill | What it does |
| --- | --- |
| [`define-business-requirements`](skills/define-business-requirements/SKILL.md) | The business analyst turns your request into a specification, walks through the user journey, and captures expected outcomes in BDD examples. |
| [`design-product-ux`](skills/design-product-ux/SKILL.md) | The research and design team works out how screens respond to input, load content, and help users recover from errors. |
| [`systeam-design`](skills/systeam-design/SKILL.md) | The architect documents modules, contracts, and dependencies in the project and module READMEs. |
| [`select-module-patterns`](skills/select-module-patterns/SKILL.md) | The Team Lead assigns operations to developers, explains the design choices, and personally checks the implementation before independent technical review. |
| [`implement-android-code`](skills/implement-android-code/SKILL.md) | Takes a task from the initial request through implementation, a working demo, documentation, and independent review. |

## From requirements to working code

[Jira-flow](skills/implement-android-code/references/jira-flow.md) describes how features, bug fixes, and research tasks move through the workflow, including when to send work back. Each bug fix [links to the feature it affects](skills/implement-android-code/references/jira-flow.md#registering-a-bug-fix). If the feature has no ticket, the team can establish that link by identifying the broken scenario and its source.

1. **Requirements and BDD.** For each acceptance criterion, the analyst writes a Given / When / Then example. The expected outcome follows from the agreed product rule.
2. **READMEs.** The project README links to requirements, features, and modules. Each module’s README explains which operations it provides and what callers can rely on.
3. **Documentation-Driven Development (DDD).** The developer writes pseudocode for each business operation in the [feature document](skills/implement-android-code/assets/feature-template.md). Comments link each branch of the algorithm to its contracts, criteria, and examples. Before coding, the developer walks you through a key decision in chat, using the BDD inputs and comparing the result with the Then step.
4. **Implementation.** The developer implements the rule in Kotlin, documents the contract in KDoc, and checks the feature end to end. The team adds [automated tests](skills/implement-android-code/references/feature-workflow.md#when-to-add-an-automated-test) only for significant risks in stable core business logic that existing checks miss. For UI changes and prototypes, the team can build the app, run existing checks, and try the flow manually.
5. **[Demo](skills/implement-android-code/references/feature-workflow.md#demo) and [Funnel usability check](skills/implement-android-code/references/agent-team.md#funnel).** The PO shows you the first working flow. In parallel, a new agent tries the interactive demo without hints. The agent’s actions and feedback help the team understand where the agent got stuck and what they found useful.
6. **[Deliverables](skills/implement-android-code/references/feature-workflow.md#deliverables).** You get a result you can try or inspect for each completed task. For an Android app, you get an APK. For the API documentation of a Kotlin feature, you get the generated Dokka reference as a ZIP file. The project README shows [screenshots](skills/implement-android-code/references/documentation.md#screenshots) of the key actions and their results.
7. **[Independent review](skills/implement-android-code/references/agent-team.md#independent-review).** Two new agents receive the same revision and the original task materials. The technical reviewer assigned by the TL checks the implementation against its contracts. The product reviewer assigned by the PM checks the behavior against your request, the requirements, and the BDD examples. The PO shares both assessments with you.
8. **[Final walkthrough in Markdown](skills/implement-android-code/references/feature-workflow.md#final-presentation).** The team uses one example to show how to run the product, what to do, where to find the result, and how to verify it yourself. The walkthrough also covers an important limitation. For a complex task, it links to a `.md` guide with screenshots. The team prepares slides only if you ask for them.

## When the team needs your decision

If the requirements or your earlier answers already settle a question, the team follows that decision. The PO can also decide [a specific question you delegated](skills/implement-android-code/references/agent-team.md#decision-boundaries). For other open product questions, the PO shows how the options play out in the same example and recommends one. Only the work that depends on your answer pauses. The PO [shares the decision with everyone affected](skills/implement-android-code/references/agent-team.md#how-to-share-a-decision) through the PMs.

When you say “Continue” after a break, the team picks up the agreed task. It checks the active feature’s status against your request and the current implementation, keeps unresolved questions open, and distinguishes proposals from work you approved. [How the team chooses the next step](skills/implement-android-code/references/feature-workflow.md#how-to-choose-the-next-step)

### What a walkthrough can catch before coding

In the [notes example](examples/pin-note/README.md), the same three notes can be on screen after a successful pin, a duplicate pin, or an attempt to exceed the limit. The [six BDD examples](examples/pin-note/docs/requirements.md#bdd-examples) show why the [pinning rule](examples/pin-note/notes/README.md#pinning-rule) must return the outcome as well as the list. The [pseudocode and walkthrough](examples/pin-note/docs/features/pin-note.md) show how to fix the order of the checks without changing the requirements. This teaching example lives outside the installable skills.

## Examples by topic

| Feature | Where to start | How to verify the design |
| --- | --- | --- |
| Sleep timer | [Acceptance criteria and BDD examples](skills/define-business-requirements/references/sleep-timer.md) | [Player modules](skills/systeam-design/references/sleep-timer.md) and [pattern choices](skills/select-module-patterns/references/sleep-timer.md) |
| Template editor | [Scope of the MVP](skills/define-business-requirements/references/template-editor-mvp.md) | [Previewing a template and saving it to the list](skills/systeam-design/references/template-list.md) |
| Android mesh network | [Public and internal operations](skills/define-business-requirements/references/android-mesh-server.md) | [Calls between devices](skills/systeam-design/references/android-mesh-server.md) and [Nearby events](skills/implement-android-code/references/mesh-connections.md) |
| Synchronized video playback | [Clarifying WebRTC signaling](skills/define-business-requirements/references/webrtc-signaling.md) | [Applying an SDP answer and retrying an offer](skills/implement-android-code/references/webrtc.md) |

## Sample prompts

Follow a single stroke in the sample mosaic editor through the [acceptance criteria](skills/define-business-requirements/references/mirror-paint.md), [module diagram](skills/systeam-design/references/mirror-paint.md), [pattern choices](skills/select-module-patterns/references/mirror-paint.md), [pseudocode and walkthrough](skills/implement-android-code/references/feature-workflow.md#mirror-stroke), and [KDoc for the operation](skills/implement-android-code/references/feature-workflow.md#business-layer-documentation).

**Set up a project team**

> Use $implement-android-code. What would changing the rule for pinning a note affect in the shared module and both clients? Set up the project team and show me who will do what and how each person will verify the result. Stop before launching any agents.

**Resume work in a new chat**

> Use $implement-android-code. Find the active feature in the README, check its current status, and choose the next step. Show me the example that led you to that decision. Stop before writing code.

**Clarify requirements**

> Use $define-business-requirements. I want a sleep timer for an audio player. What happens when the listener extends the timer? Where should playback resume after the timer stops it? Identify the open questions and write BDD scenarios.

**Check how two rules interact**

> Use $define-business-requirements. In my mosaic editor, tapping a cell paints both that cell and its mirror image. Locked cells must stay unchanged. Help me decide what happens to the pair when only one cell is locked, then write acceptance examples.

**Review UX from a description, mockup, or code**

> Use $design-product-ux. A name is enough to pick a contact, but the screen waits for every photo to load. Work out how the list should load and refresh so users keep their selection and scroll position.

**Review a catalog that loads in stages**

> Use $design-product-ux. In our fabric catalog, names and SKUs are ready immediately, but color swatches load later. How can users pick a fabric by SKU and keep their place when the list refreshes? Leave the code unchanged for now.

**Implement an interaction**

> Use $design-product-ux and $implement-android-code. Two quick taps on “+” in the cart must increase the quantity by two. Update the display immediately and check that a late server response cannot undo the second tap.

When both skills are installed as part of the plugin, `implement-android-code` consults `design-product-ux` for changes to screen behavior. On its own, `implement-android-code` still covers basic checks for user feedback. The detailed interaction guidelines and examples live in `design-product-ux`.

## Build the plugin ZIP

Build the standalone plugin on the operating system where it will run. From the repository root, use a dedicated Python 3.11–3.14 virtual environment with SQLite and Tk support. You only need to install dependencies at build time.

```sh
python -m pip install --only-binary=:all: -r tools/requirements-build.txt
python tools/build_plugin.py
```

The build writes a platform-specific ZIP to `dist/`. It includes the manifest and all five skills from `HEAD`. Before packaging, the build checks that AI Office can read the sample project with a local SQLite database. The archive includes libgit2 so the dashboard can check which files Git ignores even when the `git` command is unavailable.

To package the plugin source without the bundled Python runtime, use Git.

```sh
git archive --format=zip --output=modern-android-patterns.zip HEAD plugin.json skills
```

This archive includes the [manifest](plugin.json) and all five skills in `skills/`. To try uncommitted changes, use Python to package the working tree separately.

```sh
python -m zipfile -c modern-android-patterns-local.zip plugin.json skills
```
