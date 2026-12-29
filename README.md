# AI Office

**A senior developer’s playbook for vibe coding.** Describe an idea in plain language. Seven skills guide your coding agent through product decisions, design, implementation and review. You decide what to build and can follow progress in chat or on the [local dashboard](#local-dashboard).

[Get the skills on Agensi](https://www.agensi.io/skills/ai-office) · [Install in Codex](#install-in-codex) · [Explore all seven skills](#team-roles)

![The AI Office team turns a request for a party game into Invisible Ink. A pencil moves across a blank page. At zero, a hand-drawn cat appears.](docs/ai-office.png)

## Try Invisible Ink

Give your coding agent this prompt.

> Make a party game for my friends. We have one phone, ten seconds per turn and absolutely no drawing skills. Give me a twist that will make us laugh. Walk me through one round before writing code.

One possible answer is **Invisible Ink**. Draw a cat in ten seconds. You can see the tip of the pencil, but the page stays blank until every line appears at once.

When should the clock start? If it starts as soon as the last player finishes, passing the phone across the table costs the next player half a turn. **Start on the first stroke.** Pass the phone around for five seconds and check that the next player still gets all ten.

## Install in Codex

1. Download the **Codex plugin ZIP** for your operating system from [GitHub Releases](https://github.com/MrPaperMoon/ai-office/releases/latest). Choose the plugin build with the bundled dashboard.
2. Extract the entire ZIP into a dedicated folder you can keep. Include the hidden `.agents` folder. The plugin folder should contain `plugin.json`, `skills/` and `.agents/plugins/marketplace.json`.
3. Open a terminal in the extracted folder containing `plugin.json`. Use [Codex CLI](https://github.com/openai/codex#quickstart) to register the local marketplace, install AI Office and check its status.

   ```sh
   codex plugin marketplace add .
   codex plugin add modern-android-patterns@ai-office
   codex plugin list --marketplace ai-office
   ```

4. Look for `installed, enabled` next to `modern-android-patterns@ai-office`. Start a new Codex chat in the same local profile, type `$` and choose `modern-android-patterns:define-business-requirements` to try the [Invisible Ink prompt](#try-invisible-ink).

**Using v2.2.0?** That ZIP predates the bundled marketplace. Before step 3, save the [marketplace file](.agents/plugins/marketplace.json) as `.agents/plugins/marketplace.json` inside the extracted folder. Create both directories if needed.

## Start with your own idea

Ask `$define-business-requirements` to clarify one decision at a time, `$creative-design` to explore a concept, or `$design-product-ux` to review an existing screen. You can try these steps in chat without writing code.

For a working Android or Kotlin Multiplatform demo, give `$implement-android-code` access to your project and build tools. One agent can work through the roles in sequence. Independent reviews need a host that supports multiple agents.

The Agensi download includes the seven skills, guides and templates. The GitHub plugin release also includes the local dashboard. Existing installations and archive names use the identifier `modern-android-patterns`.

## What the reader gets

Each feature guide follows the structure of the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API). It introduces the feature and its key concepts, walks you through a task, and links to the API reference and related resources. The [developer guide](skills/implement-android-code/references/documentation.md) explains how to write KDoc, capture screenshots, and package the generated reference in an archive.

## How the team is formed

First, [Grill Me interviews the Product Owner](skills/implement-android-code/references/grill-me.md) (PO). The PO answers the questions using your request, previous decisions, and project materials. The PO asks you only for decisions that are still missing. The analyst receives the full set of questions and answers before writing the requirements specification. To try just this step, add “Show me the interview with the PO and stop before drafting the requirements specification” to your request.

You set the goal and scope. The Product Owner (PO) maintains the shared product context, works through open questions with you, and shows you the result. Each Product Manager (PM) asks the PO for the team they need and manages its work. A Team Lead (TL) assigns technical work within their team. [Glossary](skills/implement-android-code/references/glossary.md)

The [team structure](skills/implement-android-code/references/agent-team.md#who-owns-the-product-and-the-team) supports as many PMs, TLs, and nested subteams as the task needs. One agent is enough for a local change that requires no screen design. You can bring an agent back in the same role to [revise the same assignment](skills/implement-android-code/references/agent-team.md#revisions-and-new-assignments).

Only the PO updates the shared team chart in `.codex-agents/team.md`, using reports from the team’s managers. The chart, assignments, and [review materials](skills/implement-android-code/references/agent-team.md#review-materials) stay on your machine. The team reports the review order and verification results in chat or in the pull request description.

## Local dashboard

AI Office uses English for controls and dates. Existing project logs, replies, and personal examples keep their original language.

Open “Team” to see who is working on each task. “Board” groups tasks by status. “Dependencies” shows what blocks progress, and “Timeline” shows when work stopped. In “Decisions”, compare the consequences of each option and send your choice to the PO.

To help agents reuse a solution, open the agent’s card and click **Praise**. Review what the agent did and how to verify it. Remove project-specific details and save the example. A medal marks that particular contribution. Open **Team → My examples** to see your library across all projects on this computer. Agents using this skill search the library before tackling a similar task. If you remove an example, it no longer appears in searches.

To [propose an example for the shared catalog](skills/implement-android-code/references/team-dashboard.md#how-to-praise-an-agent), click **Prepare for PR**. Review the separate copy, which omits the agent’s name and your private note. Translate that copy into English if needed, then download the patch. AI Office does not publish anything.

> Use $implement-android-code. Open AI Office for this project. Show me who is waiting for my decision and who can keep working.

In Codex, AI Office opens in the right pane of the current chat. To start it manually, extract the entire plugin archive. It includes Python, SQLite, and Peewee. On Windows, run [team-dashboard.cmd](skills/implement-android-code/scripts/team-dashboard.cmd) and choose your project folder, or run the following command from the root of the extracted plugin.

```powershell
./skills/implement-android-code/scripts/ai-office.exe --project "path to project" --open
```

On macOS and Linux, the executable is named `ai-office`. To run from source, use Python 3.10 or later with the `sqlite3` module. For projects in Git repositories, you also need Git to verify that local replies are ignored. The source distribution includes Peewee.

```sh
python -B skills/implement-android-code/scripts/team_dashboard.py --project "path to project" --open
```

The `--open` flag opens the dashboard in your default browser. To stop the server, press Ctrl+C in the terminal.

AI Office runs on your machine. While the tab is visible, it checks for updates every three seconds. Task statuses come from the PO’s entries in `team.md`. The dashboard does not start agents or call a model.

In “Decisions”, select an option and click **Confirm choice**. Your reply is saved in the project and remains available after a restart. At the next check-in, the PO [reads your reply and updates the task](skills/implement-android-code/references/team-dashboard.md#how-to-process-a-reply). You can change your choice until then. Sending a reply does not reopen a closed chat.

## Team roles

You can invoke each skill independently.

| Skill | Responsibility |
| --- | --- |
| [`define-business-requirements`](skills/define-business-requirements/SKILL.md) | The business analyst turns your request into a requirements specification, checks the user journey, and records the expected outcomes as BDD scenarios. The analyst also checks whether the mockup is feasible and meets the requirements. |
| [`creative-design`](skills/creative-design/SKILL.md) | The creative designer explores visual concepts that show the product’s value at a glance. |
| [`ui-ux-design`](skills/ui-ux-design/SKILL.md) | The UI/UX designer creates screens that help people interpret data, take action, and see the result. |
| [`design-product-ux`](skills/design-product-ux/SKILL.md) | Evaluate input, feedback, loading, and error recovery from a description, mockup, or code. |
| [`systeam-design`](skills/systeam-design/SKILL.md) | The architect documents modules, contracts, and dependencies in the project and module READMEs. |
| [`select-module-patterns`](skills/select-module-patterns/SKILL.md) | The Team Lead assigns operations to developers, explains the choice of patterns, and checks each solution personally before independent technical review. |
| [`implement-android-code`](skills/implement-android-code/SKILL.md) | This skill guides the work from analyzing the request to delivering a working scenario, a demo, documentation, and an independent review. |

## How requirements, documentation, and code fit together

The [Jira workflows](skills/implement-android-code/references/jira-flow.md) show how features, bug fixes, and research tasks move between statuses and when to send work back for revision. Each bug fix [links directly to the affected feature](skills/implement-android-code/references/jira-flow.md#registering-a-bug-fix). If the feature has no ticket, identify the scenario that failed and the source of the expected behavior.

1. **Requirements specification and BDD.** Write a Given/When/Then example for each acceptance criterion. Derive the expected outcome from the agreed product rule.
2. **README.** The project README links to requirements, features, and modules. Each module’s README identifies who provides each operation and what that operation guarantees to callers.
3. **DDD (Documentation-Driven Development).** Describe the business operation in the [feature document](skills/implement-android-code/assets/feature-template.md) using annotated pseudocode. Link each branch to its contracts, criteria, and examples. Before implementation, show the user a key branch in chat, the input from the BDD scenario, and how the result compares with the expected outcome in the “Then” step.
4. **Implementation.** Implement the rule in Kotlin, document the contract in KDoc, and verify the flow end to end. [New automated tests](skills/implement-android-code/references/feature-workflow.md#when-is-an-automated-test-needed) are needed only when existing checks miss a significant risk in stable core business logic. For UI changes and prototypes, you can build the app, run existing checks, and try the flow manually.
5. **[Demo](skills/implement-android-code/references/feature-workflow.md#demo) and [Funnel](skills/implement-android-code/references/agent-team.md#funnel).** The PO shows you the first working scenario. In parallel, a new agent tries the interactive demo without hints. The agent’s actions and feedback can show where they got stuck and what they found useful.
6. **[Deliverables](skills/implement-android-code/references/feature-workflow.md#deliverables).** Each completed task comes with a result you can try or inspect. For an Android app, you get an APK. For the product documentation of a Kotlin feature, you get the API reference generated by Dokka as a ZIP file. The project README includes [screenshots](skills/implement-android-code/references/documentation.md#screenshots) of the key actions and their results.
7. **[Independent review](skills/implement-android-code/references/agent-team.md#independent-review).** Before handoff, two new independent reviewers receive the same revision and the original task materials. The technical reviewer assigned by the TL checks the implementation against its contracts. The product reviewer assigned by the PM checks the behavior against your request, the requirements specification, and the BDD examples. The PO shares both assessments with you.
8. **[Final presentation in Markdown](skills/implement-android-code/references/feature-workflow.md#final-presentation).** Use one example to show how to run the product, what to do, where to find the result, and how to verify it independently. Explain an important limitation. For a complex flow, link to a `.md` guide with screenshots. Prepare slides only on explicit request.

## When the user needs to make a decision

If the requirements specification or your earlier answers already settle a question, the team follows that decision. The PO can also decide [a specific question you delegated](skills/implement-android-code/references/agent-team.md#decision-boundaries). For other open product questions, the PO shows how the options play out in the same example and recommends one. Only the work that depends on your answer pauses. The PO [relays the decision to every agent working on a related task](skills/implement-android-code/references/agent-team.md#how-to-share-a-decision) through the PMs of all affected teams.

When you say “continue” after a break, the team resumes the agreed task. Check the active feature’s status against the request and the actual result. Keep unresolved questions open and distinguish team proposals from approved work. [How to choose the next step](skills/implement-android-code/references/feature-workflow.md#how-to-choose-the-next-step)

## Examples by topic

| Task | Where to start | How to verify the solution |
| --- | --- | --- |
| Sleep timer | [Acceptance criteria and BDD examples](skills/define-business-requirements/references/sleep-timer.md) | [Player modules](skills/systeam-design/references/sleep-timer.md) and [pattern choices](skills/select-module-patterns/references/sleep-timer.md) |
| Template editor | [Scope of the MVP](skills/define-business-requirements/references/template-editor-mvp.md) | [Previewing a template and saving it to the list](skills/systeam-design/references/template-list.md) |
| Android mesh network | [Public and internal operations](skills/define-business-requirements/references/android-mesh-server.md) | [Calls between nodes](skills/systeam-design/references/android-mesh-server.md) and [Nearby Connections events](skills/implement-android-code/references/mesh-connections.md) |
| Watching a video together | [Clarifying WebRTC signaling requirements](skills/define-business-requirements/references/webrtc-signaling.md) | [Applying SDP and resending an offer](skills/implement-android-code/references/webrtc.md) |

## Sample prompts

**Set up a project team**

> Use $implement-android-code. Assess how changing the rule for resuming playback would affect the shared module and both clients. Set up the project team. Show me who is responsible for each part and how they will verify it. Stop before launching the agents assigned to the project tasks.

**Resume work in a new chat**

> Use $implement-android-code. Find the active feature in the README, check its current status, and choose the next step. Show me the example that led you to that decision. Stop before writing code.

**Clarify requirements**

> Use $define-business-requirements. I want a sleep timer for an audio player. What happens when the listener extends the timer? Where should playback resume after the timer stops it? Identify the open questions and write BDD scenarios.

**Check how two rules interact**

> Use $define-business-requirements. Find two rules in the requirements specification that apply to the same action. Clarify which rule takes precedence and write acceptance examples.

**Choose a designer for the task**

> Use $creative-design. Show how invitations help people work together in a product demo. Propose distinct concepts for the Android contacts screen.

> Use $ui-ux-design. Design an Android contacts screen where I can quickly tell who has already received an invitation and who I can still invite.

**Review UX from a description, mockup, or code**

> Use $design-product-ux. Users can already choose a contact by name, but the screen waits for every photo to load. Work out how the list should load and refresh so users keep their selection and scroll position.

**Review a catalog with deferred loading**

> Use $design-product-ux. In our fabric catalog, names and SKUs are ready immediately, but color swatches load later. How can users pick a fabric by SKU and keep their place when the list refreshes? Leave the code unchanged for now.

**Implement screen behavior**

> Use $design-product-ux and $implement-android-code. In the cart, two quick taps on “+” must increase the quantity by two. Provide immediate feedback and check that a late server response does not undo the latest change.

Once the PO shares the wireframe and design system source, the PM [chooses one designer for the task](skills/implement-android-code/references/agent-team.md#screen-design-and-review). The designer creates the screen and tries the user journey. The business analyst checks feasibility and compares the mockup with the requirements. Together with the PM, they accept the mockup or decide what to revise.

On its own, `implement-android-code` still covers basic checks for user feedback. The detailed interaction guidelines and examples live in `design-product-ux`.

## Building the archive

Build the standalone plugin on the target operating system. From the repository root, use a dedicated Python 3.11–3.14 virtual environment with SQLite and Tk support. You only need to install dependencies at build time.

```sh
python -m pip install --only-binary=:all: -r tools/requirements-build.txt
python tools/build_plugin.py
```

The build writes `dist/modern-android-patterns-<platform>-<revision>.zip`. The revision is the short Git commit ID. The ZIP includes both manifests and all seven skills from `HEAD`. Before packaging, the build checks that AI Office can read the sample project with a local SQLite database. The archive includes libgit2 so the dashboard can check which files Git ignores even when the `git` command is unavailable.

To package the plugin source without the bundled Python runtime, use Git.

```sh
git archive --format=zip --output=modern-android-patterns.zip HEAD plugin.json .agents/plugins/marketplace.json skills
```

This archive includes the [plugin manifest](plugin.json), the [local marketplace](.agents/plugins/marketplace.json) and all seven skills in `skills/`. To try uncommitted changes, use Python to package the working tree separately.

```sh
python -m zipfile -c modern-android-patterns-local.zip plugin.json skills
python -c "import zipfile; z = zipfile.ZipFile('modern-android-patterns-local.zip', 'a'); z.write('.agents/plugins/marketplace.json'); z.close()"
```
