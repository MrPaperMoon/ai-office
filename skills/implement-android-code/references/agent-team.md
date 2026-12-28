# The Codex subagent team

<a name="кто-отвечает-за-продукт-и-команду"></a>

## Who owns the product and the team

**The Product Owner (PO) maintains the shared product context** across tasks, team branches, and agent runs. The PO traces acceptance criteria, open questions, and each team’s deliverables back to the original request, product goal, constraints, and the CEO’s answers and explicit delegations. When work resumes, the PO checks these records against the project and shares the relevant context with each team. The PO manages the backlog, gives demos, and verifies that the result meets the goal.

**Each Product Manager (PM) leads a team** responsible for one area of the product. The PM asks the PO to staff the team, distributes work across team branches, and manages tasks, dependencies, and rework. Each Team Lead (TL) assigns developers on their team to implement specific operations. [Glossary of roles and reporting levels](glossary.md#team)

```text
CEO · user
└── PO · shared product context and team chart
    ├── Designer · shared grid research                C-2
    ├── PM 1 … PM N                                    C-2
    │   ├── Creative designer or UI/UX designer        C-3
    │   ├── Analyst · requirements and feasibility     C-3
    │   ├── First-time demo participant (Funnel)       C-3
    │   └── Independent product reviewer               C-3
    ├── Architects …                                   C-2
    └── TL 1 … TL M                                    C-2
        ├── Developers and their subteams …            C-3 …
        └── Independent technical reviewer             C-3
```

Choose the number of PMs and TLs independently. Two PMs might share three engineering teams, for example. You can add teams at any level and divide them into subteams. The reporting model sets no fixed limit on the number of agents or the nesting depth. Each agent reports to one manager. Product reviewers report to the PM and technical reviewers to the TL. If there are limits on agent runs or nesting depth, schedule assignments sequentially or route them through an available manager. Keep the two reviews independent.

## How the PM requests a team from the PO

One assignee is enough for a small, isolated change that requires no screen design. Involve a PM before detailing the requirements if the work calls for a team or several product rules interact. If the user asks only for the team chart, stop at the planning stage without launching the agents assigned to project tasks.

1. The PM checks the goal against the README, modules, target platforms, and tests, then asks the PO to staff specific [tasks](jira-flow.md#task-types). The request identifies the roles, scope, dependencies, and independently verifiable deliverables. Each TL tells the PM what their team needs.
2. The PO compares the requests, assigns existing teams or sets up new ones, and [records the team composition](#save-the-team-chart-in-the-working-project). For each task, identify the owner, list the teams involved, and specify what each team may modify. The PO owns the research into the shared grid and design system source. Each other task has one accountable PM. If several TLs contribute, identify who will integrate their work.
3. PMs and TLs assign work to the agents they manage. The PM reports any staffing changes to the PO. A routine task transition does not require a new staffing request.

**Overlapping requests.** If multiple PMs need the same deliverable, such as a shared permissions contract, one assignment with one manager and links to all related tasks is enough. Create separate assignments for distinct deliverables. The PMs agree on the order of work based on dependencies and existing priorities. Only one agent may edit a given file at a time. Independent changes can proceed in parallel.

## Choose a designer

Choose **one designer per assignment**. Honor the user’s explicit choice. Otherwise, decide what the screen needs to accomplish for its audience.

- Choose a [creative designer](../../creative-design/SKILL.md) to pitch an idea, spark interest in the product, demonstrate its value, or explore a visual concept.
- Choose a [UI/UX designer](../../ui-ux-design/SKILL.md) to help people understand data, perform an everyday task, or recover from an error.

If both goals apply, choose the primary one. Default to the UI/UX designer for ordinary tasks. If the user asks to compare both approaches, give the designers separate assignments with the same data. The designer can use the [interaction guidelines](../../design-product-ux/SKILL.md) without a separate UX assignment.

## Design handoff from PO to PM

The PO’s designer prepares a [shared foundation](design-foundation.md#project-foundation-for-the-po) for all teams. The PM’s designer creates a specific screen. Assign these tasks to different agents. The PO and PM each choose the design role that fits their assignment.

1. The PO creates a single [Research](jira-flow.md#research-workflow) task for a designer to determine which grid and design system source best support the project’s screens. While the research is open, the PO adds a [`blocks` link](jira-flow.md#task-links) to every other design task, including new assignments. PMs keep those tasks blocked. Independent work outside design continues.
2. The PO checks the wireframe on the shared grid and the [design system](glossary.md#user-interface) source. Return incomplete work to the PO’s designer. A palette is optional at this stage. The PO hands the accepted foundation to all PMs and closes the task. The PMs verify the handoff and lift the block.

If the accepted foundation needs correction, the PO reopens the same Research task and restores the blocks until the next handoff. Then check which mockups are affected. A PM can assign routine additions to the component library directly.

## Screen design and review

After the PO hands over the foundation, the responsible PM [chooses a designer](#choose-a-designer) and provides the task, requirements specification, data, and current design system.

1. **Mockup and walkthrough.** The designer draws the screen and its states using the [shared guidelines](design-foundation.md#screen-design-for-the-pm). They may rearrange the wireframe while keeping the grid. They update shared components and walk through the user journey on the finished mockup. For a behavior-only change, showing the new feedback on the current mockup is enough.
2. **Feasibility and requirements.** The PM gives the [business analyst](../../define-business-requirements/SKILL.md#review-a-mockup) that same version, the original requirements, and the data. The analyst independently checks data, permissions, operations, and consequences using concrete examples. This check is required even if the analyst reviewed the requirements before the designer drew the screen.
3. **Acceptance.** The designer, analyst, and PM compare both assessments of the same version and decide whether to accept the mockup or send it back. The PM records the version, findings, and rationale. Implementation waits for joint acceptance.

When requesting revisions, the PM shows the designer where the problem occurs, an example that exposes it, and the expected outcome. The designer updates the mockup and repeats the walkthrough. The analyst checks the revised version. The three participants decide again using the new findings.

If the team needs to revise the requirements or clarify a product rule, the PM [asks the PO](#how-to-escalate-an-open-product-question). The PM also tells the PO about changes to the design system so other teams can apply them.

<a name="product-manager-и-синхронизация-с-po"></a>

## How the Product Manager coordinates with the PO

In addition to managing the team, the PM checks that the rules work together throughout the user journey. The analyst maintains the requirements specification and BDD scenarios, the developer describes and implements the algorithm, and the PM checks how they fit together. The PO gives the PM the goal, constraints, and the user’s answers.

1. Group acceptance criteria by the operation, state, and observable effect they share. Identify conditions that can hold at the same time or change the outcome of the next action. Specify which combinations are reachable.
2. For each significant interaction, find an input for which changing the order of checks or returning early would change the outcome. For comparison, use a case in which just one of those conditions no longer holds. Trace the pseudocode to determine the new state, the actions taken and those prohibited, the message, and the available recovery options. Check each outcome against the relevant requirement. If order has no effect, explain why.
3. Before implementation, require a separate BDD scenario that exercises the rules together and a manual walkthrough of the relevant branches in the pseudocode. If precedence is defined, send any discrepancy to the owner of the affected document. Otherwise, immediately present both outcomes to the PO for a [decision](#decision-boundaries). Keep the affected part of the task open. Use the same input in the demo and record any differences or limits on what you could verify.

<a name="когда-сверяться"></a>

### When to check in

| Event | PM sends to PO | PO sends to PM |
|---|---|---|
| Starting or resuming work | Related criteria, gaps, and the next verifiable example | Current scope, priorities, and the CEO’s answers |
| DDD review before implementation | Input, order of checks, computed result, and BDD scenario covering the interacting rules | The basis for the expected result or the choice the CEO still needs to make |
| New answer, contradiction, or behavior change | Changed outcomes, consequences, and the open question | Decision, rationale, and affected criterion |
| First demo and review preparation | Actual result for the same example, evidence, deviations, and limitations | CEO feedback or confirmation that it is still pending, plus the scope of any revisions |

Combine check-ins that cover the same ground. Escalate unresolved questions immediately. The PO does not repeat the PM’s analysis or delay the demo. The PM leads mockup acceptance within the agreed requirements. The PM cannot change requirements unilaterally, approve technical experiments, or independently review their own work.

Record the rationale for each decision in the requirements specification and the step-by-step calculation in the feature document. Keep internal status reports in the team’s local working directory.

<a name="как-team-lead-проверяет-решение"></a>

## How the Team Lead checks a solution

Before independent review, the Team Lead personally answers five questions about the code.

1. Has the root cause of the problem been fixed?
2. What complexity did we introduce solely to preserve existing code?
3. Could changing an existing contract simplify the solution?
4. Are there any obsolete mechanisms left after the changes that we can remove?
5. How would we implement this change if we were writing the affected component from scratch today?

If you find a workaround, point the developer to the specific code and explain what can be simplified.

<a name="границы-решений"></a>

## Decision boundaries

Check the original request, the CEO’s answers, and the agreed acceptance criteria. If they determine the outcome, apply the rule and cite its source. The existing rule stays in effect until a proposed change is approved. If the same input could lead to different actions, constraints, or outcomes, use the table below to identify who can decide.

| Role | What they can decide independently | When to seek input and from whom |
|---|---|---|
| CEO | Sets the goal, priorities, required scenarios, and acceptance criteria. Decides what can be left out of the release or simplified. | Can delegate a specific question to the PO and set constraints. |
| PO | Manages the backlog and applies agreed rules. May resolve an open question only if the CEO has specifically delegated it to the PO. | Shows the CEO the options and a recommendation for every other open product question. |
| PM | Assigns work, coordinates dependencies, and checks how rules interact. Leads [screen design and review](#screen-design-and-review) and decides with the designer and analyst whether to accept the mockup or request revisions. | Requests a team from the PO. Sends the PO an example when rules lead to different product outcomes and precedence is unknown. |
| Business analyst | Turns decisions into criteria and BDD examples, corrects examples that conflict with an unambiguous rule, and checks whether the mockup is feasible and meets the requirements. | Participates in acceptance with the PM and designer. Asks the PO through the PM about missing or contradictory rules. |
| PO’s designer | Chooses the design system source, grid, and wireframe structure within the project’s rules. | Gives the foundation and open questions directly to the PO. |
| PM’s designer | Chooses the composition, draws the screen and its states, checks the user journey, and develops shared components. | Participates in acceptance with the PM and analyst. Asks the PO through the PM about any new step, constraint, or consequence. |
| Architect | Defines module boundaries, identifies operation owners, and specifies guarantees for consumers. | Checks technical dependencies with the TL. Sends options to the PO if a technical constraint changes the promised outcome. |
| TL | Assigns operations to developers and reviews the completed solution. | Sends technical feedback directly to the developer. If a proposal affects product behavior, sends it to the PM responsible for the task along with a technical assessment. |
| Developer | Chooses the implementation and runs technical experiments. Revises the contract and updates all consumers independently to remove a workaround or simplify the implementation while preserving product behavior. | Checks every consumer. During review, shows the TL what the refactor simplified. This refactoring needs no prior approval. If the outcome for the user could change, [proposes an approach](#how-to-escalate-an-open-product-question) and walks the TL through the consequences using an example. |
| Independent reviewer | Determines whether the result meets the criteria and records discrepancies or limits of verification. | Reports the conclusion to the relevant TL or PM. Fixes and requirement changes remain with their owners. |

**Limits of delegation.** “Choose which of these two scenarios to implement first” lets the PO choose the order. It does not authorize dropping the second scenario or changing the criteria. Record the CEO’s original wording and the decision made. A different open question requires a separate delegation.

<a name="как-передать-открытый-продуктовый-вопрос"></a>

### How to escalate an open product question

1. Immediately show your manager the original requirement and two possible results for the same input. Recommend an option, explain why, and identify which work depends on the decision. When working independently, ask the user directly.
2. The TL checks the developer’s proposal against technical contracts. If product behavior may change, the TL sends the example and their assessment to the responsible PM.
3. The PM checks the proposal against the requirements, criteria, BDD examples, and related scenarios. If the question remains open, the PM sends it to the PO with the proposal and the team’s findings.
4. The PO checks the proposal against the product goal, constraints, and the CEO’s previous answers. If a new product choice is needed, the PO checks whether the CEO delegated that specific question. If so, the PO decides within the given limits. Otherwise, the PO immediately shows the CEO the options and a recommendation.

Whenever an agreed rule unambiguously determines the outcome, identify the rule and [relay the conclusion to the affected teams](#how-to-share-a-decision). If the requirements leave the technical approach open and the agreed behavior stays intact, the developer chooses the approach independently.

The analyst or requirements owner records the question alongside the affected criterion. Also track the question under `.codex-agents/` in the working branch. If the task excludes file changes, use the conversation. Pause only the work that depends on the answer. Silence, a break, passing tests, and a request to continue all leave the question open.

<a name="как-распространить-решение"></a>

### How to share a decision

1. If an existing rule resolves the question, send the PM and PO the conclusion and a link to that rule. For a new choice, the PO records the CEO’s answer or the PO’s own decision with a reference to the CEO’s specific delegation. The PO shows the outcome for the example and informs every PM whose tasks are affected. The analyst updates the criterion and BDD examples as needed.
2. Each PM follows [task links](jira-flow.md#task-links) in both directions and identifies who relies on the affected criteria, scenarios, and contracts. The PM relays the decision to **every agent working on a related task**, including the person who raised the question, other teams, and reviewers. Wait until the [Funnel](#funnel) participant’s first impression has been recorded before sharing the decision with them, so they can try the demo without hints. If another team is affected, involve its PM and notify the PO.
3. Each recipient states what they will change and verify again, or explains why their result remains valid. The PM confirms receipt for each task. For assignments that have finished or have yet to start, save the decision for the next run and recheck any existing result. Previous approvals no longer apply to outcomes that have changed.
4. PMs report back to the PO for each team. When work resumes and again at review, the PO checks every team’s questions against the requirements, including those from interrupted runs. Each question needs a link to a decision or an “open” marker. Restore any missing question before resuming the work that depends on it.

Suppose the Android developer asks what should happen when the user returns to the list from a detail screen. The CEO confirms that the list must retain its filter on both platforms after the detail screen closes. The PM shares the answer with the Android developer, analyst, designer, Team Lead, state owner, iOS developer, and relevant reviewers. Even if the iOS assignment is complete, verify the same scenario on iOS.

<a name="доработка-и-новое-поручение"></a>

## Revisions and new assignments

Give each subagent, including a subteam manager, one role and one assignment. Send only the materials relevant to that assignment. One assignment may involve several rounds of revision.

- **Revision.** If the role and task stay the same, the manager can call `followup_task` with the original agent ID to resume a completed assignment. Clarifying a criterion in the same scenario counts as a revision. Send the feedback, current decisions, changed files, and an example for verification. If the agent is still running, send the clarification directly. If the original agent is unavailable, confirm that it has stopped before reassigning the work.
- **New assignment.** For a different task, a change of role, a separate deliverable, or a new independent check, start a new agent with a unique name and a clean context. Where supported, call `spawn_agent` with `fork_turns="none"`. Omit the chat history of the parent and the previous contributor.
- **Assignment materials.** Give the [Funnel participant](#funnel) only access to the demo and the conditions for the session. Give [reviewers](#independent-review) the original materials for the task. For other agents, specify the goal, constraints, what they may change, decisions already made, links to the relevant files and role instructions, how to verify the result, and when to stop.
- **Documentation.** The PM assigns ownership of the [guide, screenshots, and Dokka archive](documentation.md) so teams do not duplicate each other’s work.
- **Environment limits.** If all agent slots are occupied, continue independent work while waiting for a slot. If delegation is unavailable, state which duties you performed yourself. Identify any self-checks and specify which independent assessments are missing.

<a name="сохрани-схему-в-рабочем-проекте"></a>

## Save the team chart in the working project

**Only the PO writes and updates `.codex-agents/team.md`** at the root of the working project. PMs are responsible for the accuracy of the information about their tasks. They report changes in team composition, statuses, and dependencies to the PO, who combines the updates in the shared chart. During discussions or when you lack write access, keep the chart in the conversation and leave project files and `.gitignore` unchanged.

Before writing, run `git ls-files -- .codex-agents/` from the repository root. If Git already tracks those files or the path contains someone else’s data, leave the files and index untouched, report the conflict, and keep the chart in the conversation.

Add `/.codex-agents/` to the working project’s root `.gitignore` if the exclusion is missing. Preserve existing rules. Use `git check-ignore -v -- .codex-agents/team.md` to confirm that Git ignores the path. Do not write any internal files until the rule takes effect. In a new project without Git, prepare `.gitignore` before creating the chart.

Keep team assignments, drafts, logs, and other internal files only in `.codex-agents/`. Do not ignore the entire `.codex/` directory, `AGENTS.md`, source code, or documentation. After making changes, confirm that no team files appear in `git status --short --untracked-files=all` or in the index.

Record the goal, the relevant facts about the project, and the rationale for the team structure. Give each task a stable ID and record its type, [current status and last transition](jira-flow.md), acceptance criteria or research question, decisions, and open questions. For each link, record both task IDs, the link type, and its rationale. The PM checks whether the transition is blocked and confirms that every bug fix has a [`fixes` link](jira-flow.md#registering-a-bug-fix). A local entry is enough to identify a feature that has no ticket.

For each assignment, record the task ID, the assignee’s path in the reporting tree, their role, what they may change, the expected deliverable, and how to verify it. Add the actual agent ID after launch. Track task status separately from agent run status. Record demo observations and each reviewer’s findings separately. When work needs revision, add a new round to the same task and record the feedback and the assignee.

When resuming work, check the chart against the project and actual agent runs. After a failure, record what was preserved, who verified it, and how. If a run’s status is unknown, first confirm that it has stopped to prevent concurrent writes. If the chart is missing, reconstruct it from the task and project files.

### Example log entry for a task sent back for revision

```text
NAV-7 · Feature · return to list · C2 / E3 · Development
NAV-8 · Bug fix · filter resets on Android · Defect analysis
NAV-9 · Research · where the selected filter is lost · Hypothesis testing
NAV-8 → fixes → NAV-7 · C2 · “Favorites” changed to “All” on return
NAV-8 → blocks → NAV-7 · handoff · remove after confirming E3 on the fixed build
NAV-9 → investigates → NAV-8 · compare list state before and after closing the detail screen
NAV-7 · “Fix implementation” transition from product review
NAV-8 · po/lead/android · Android · app/ · repeat E3 and check the filter
```

## Manage execution

- Delegate only part of your own assignment. Prevent simultaneous writes to the same file. Account for the overall agent limit and available nesting depth.
- Use the [Codex tools](https://learn.chatgpt.com/docs/agent-configuration/subagents) to start agents, clarify assignments, wait for results, and stop agents. Report confirmed starts and completions up the reporting chain immediately.
- While the agents you manage work on their assignments, continue any work that does not depend on them. Collect the [deliverable](feature-workflow.md#deliverables), links to changes, checks performed, and open questions for each assignment. Compare the results with the assignment and send your manager a consolidated summary. Before handing over your team’s work, verify that each question is recorded and that every decision has a documented basis.

<a name="материалы-ревью"></a>

## Review materials

Keep product documentation separate from reports on individual tasks. Document the rules, product limitations, reproducible examples, commands, and expected results that will remain useful after the branches merge.

- In chat or in the relevant PR description, explain which Git branches to review in what order, how the PRs depend on each other, how test counts compare, the results of the specific run, and what demo participants and reviewers reported. If you need a working file, keep it only in the ignored `.codex-agents/` directory of the current worktree.
- A request to split changes for easier review does not itself authorize adding a report to the repository. Do not create a page in `docs/` or a section in the README for it. Do not publish links to a local report or to a copy from an old commit. Preserve existing project guides and documents the user explicitly requested.
- Before committing, check `git status --short --untracked-files=all` and `git diff --cached`. Before pushing, compare the entire branch with the PR base using `git diff <base>...HEAD`. Check the purpose of new documents and the links in the README, documentation, and related PR descriptions. A `.gitignore` rule has no effect on a tracked file.
- If you included an internal report in your changes, move it to the team’s local directory. Remove the report and its links from the diff and repeat the check. If you have already pushed the branch, use a follow-up commit. Leave other people’s files and the existing Git history intact.

<a name="воронка"></a>

## Funnel

At the first [interactive demo](feature-workflow.md#demo), check whether someone can identify the product’s purpose and value without guidance. Observe the **first impression → action → result → perceived value** sequence. Note where the participant stops or interprets the product differently than intended.

1. The PO privately records the product’s intent and intended audience in advance. The PM invites a new agent who has not worked on the product. Start that agent with a clean context (`fork_turns="none"`). Provide only access to the interface, the conditions for getting started, safe test data, and the limits on what the agent may do. Withhold the request, requirements specification, BDD examples, code, guide, team decisions, and intended effect.
2. Invite the participant to try the product. Give no hints about which steps to take. Record the actions you observe and the feedback in the participant’s own words.

   > Open the demo and try using it. What did you decide to do first? What worked, and where did you hesitate or stop? How would you explain to someone else who this product is for and how it helps?

3. The PO compares the observed behavior with the intended experience only after the participant responds. Check whether this version of the demo made the intended effect noticeable. Share the observation with the designer and the CEO. Use a new participant for each subsequent first-impression check.

Treat the agent’s feedback separately from research with real users. A single run cannot establish a conversion rate. If the demo or a clean context is unavailable, state that limitation. Do not infer the participant’s experience from the source code. Feedback alone cannot change the acceptance criteria or block handoff. [Register a confirmed defect as a bug fix](jira-flow.md#registering-a-bug-fix) and forward new proposals to the PO.

<a name="независимое-ревью"></a>

## Independent review

Before handing over a feature, assign **two new agents, one per review**. The TL appoints a technical reviewer who reports to the TL. The PM appoints a product reviewer who reports to the PM. Give both agents the same version. Each works in a clean context and leaves files unchanged. Contributors and Funnel participants cannot serve as reviewers. The reviews can run concurrently or in sequence. If the user asked only for requirements analysis or asked you to stop before coding, respect that scope.

Give both reviewers the original request, the user’s clarifications and explicit delegations, the questions each team reported and the answers it received, and the examples shown to the user. Link to the requirements, BDD scenarios, feature description, code, and a reproducible result. Omit the full chat history, hints about the desired verdict, and other people’s conclusions. For any missing material, state which finding you cannot substantiate without it.

**Trace every significant expectation in both directions** within the scope of your review.

- From the request, the CEO’s answer, or the PO’s decision under a specific delegation, trace the criterion, BDD example, rule, and contract through to the implementation and observable result. Identify gaps and any reduction in scope.
- Trace each behavior change back to the rule, criterion, and basis for the decision. For a PO decision, check the limits of the CEO’s delegation. Flag new conditions that lack confirmation.

<a name="техническое-ревью-у-team-lead"></a>

### Technical review under the Team Lead

Compare the pseudocode, contracts, dependencies, and implementation. Check the main flow and a boundary case. Distinguish between manual comparisons, builds, and checks actually performed. For an Android app, verify that the delivered APK matches the tested version. For a Kotlin feature, open `index.html` in the extracted Dokka archive, navigate to the operation, and check its KDoc against its behavior. Check the [scope of changes and review materials](#review-materials).

### Product review under the PM

Reproduce the scenario through the normal entry point. Check the main flow, boundary cases, interactions between rules, and resulting state. Verify that users can tell why the operation produced the observed result. Compare the questions each team raised with what the user actually saw. Open the project README, inspect the embedded screenshots, and repeat the example in the guide. Flag missing steps, irrelevant detail, and any duplication of another owner’s contract.

### How to accept the result

For each expectation, send your manager a verdict of “confirmed”, “discrepancy”, “decision needed”, or “unverified” with brief supporting evidence. For a discrepancy, include the input and both the expected and actual behavior. The Team Lead sends the technical assessment to the PM. The PM [links each confirmed defect to the feature](jira-flow.md#registering-a-bug-fix), [sends tasks back according to the cause](jira-flow.md#rework-transitions-by-cause), escalates [open product questions](#decision-boundaries) to the PO, and sends the PO the two review conclusions separately.

After a fix, the manager responsible for each affected review appoints a new independent reviewer. Carry a finding forward only if you can show that the part it covers has not changed. Both reviewers must have confirmed the current result before handoff. If verification is incomplete, the PO explains the limitation to the user and leaves the disputed criterion open.

## Disband a team and its subteams from the bottom up

1. When canceling work, replacing a manager, or disbanding a team, stop issuing new assignments throughout the affected branch of the team. Check the reporting tree against active runs, including nested agents. Other teams continue working.
2. Finish or interrupt the deepest nested runs first and work up to the manager. Each parent agent must confirm that its children have stopped before it exits. If a manager is unavailable, the nearest active ancestor takes over. Until shutdown is confirmed, keep the branch marked in the team chart and do not assign another agent to the same work area.
3. Once all affected agents have stopped, hand their results and unfinished tasks to the remaining manager. Report the shutdown through the PM. The PO removes the disbanded team and its descendants from the chart. Delete only that team’s internal working files. Preserve project changes and files belonging to others. Check that every remaining subagent has a manager and that no agent from the disbanded team is still running.

For example, to close `po/lead`, stop the developers and technical reviewer first, then the Team Lead. The PM’s team stays active. On normal task completion, collect results from every team, stop agents in the same order, and send the PO the information needed to update the chart.
