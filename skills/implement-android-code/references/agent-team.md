# The Codex subagent team

## Who owns the product and the team

**The Product Owner (PO) maintains a shared understanding of the product** across teams, tasks, and agent runs. The PO tracks how the original request, goals, constraints, and decisions made or delegated by the CEO translate into acceptance criteria, open questions, and each team’s deliverables. When work resumes, the PO checks those records against the project and briefs each team on what it needs to know. The PO also manages the backlog, gives demos, and verifies that the result meets the goal.

**Each Product Manager (PM) leads a team** responsible for one area of the product. The PM requests the necessary roles from the PO, coordinates work across teams, tracks dependencies, and sends tasks back for rework when needed. Each Team Lead (TL) assigns developers on their team to implement specific operations. [Glossary of roles and reporting levels](glossary.md#team)

```text
CEO · user
└── PO · shared product context and team chart
    ├── PM 1 … PM N                                    C-2
    │   ├── Analysts, UX, and their subteams …         C-3 …
    │   ├── First-time demo participant (Funnel)       C-3
    │   └── Independent product reviewer               C-3
    ├── Architects …                                   C-2
    └── TL 1 … TL M                                    C-2
        ├── Developers and their subteams …            C-3 …
        └── Independent technical reviewer             C-3
```

The number of PMs and TLs can vary independently. Two PMs might share three engineering teams, for example. You can add teams at any level and divide them into subteams. The reporting structure imposes no fixed limit on team size or depth. Each agent reports to one manager. Product reviewers report to the PM and technical reviewers to the TL. If the runtime limits concurrency or nesting depth, schedule assignments sequentially or route them through an available manager. Keep the reviews independent in either case.

## How the PM requests a team from the PO

One agent can handle a localized change. Involve a PM before writing detailed requirements whenever the work requires a team or several product rules interact. If the user asks only for a staffing plan, show the team chart and stop before launching any agents.

1. The PM checks the goal against the README, modules, target platforms, and tests, then asks the PO to staff specific [tasks](jira-flow.md#task-types). The request identifies the roles, scope, dependencies, and independently verifiable deliverables. Each TL tells the PM what their team needs.
2. The PO reconciles the requests, assigns existing teams or sets up new ones, and [records the reporting structure](#save-the-team-chart-in-the-working-project). For each task, name one accountable PM, list the teams involved, and specify which files or directories each team may modify. If several TLs contribute, name the person responsible for integrating their work.
3. PMs and TLs assign work to the agents they manage. The PM reports any staffing changes to the PO. Moving a task to the next workflow status does not require a new staffing request.

**Overlapping requests.** If multiple PMs need the same deliverable, such as a shared API for checking permissions, create one assignment under one manager and link it to all affected tasks. Create separate assignments for distinct deliverables. PMs agree on the order of work based on dependencies and existing priorities. Serialize edits to the same file. Independent changes can proceed in parallel.

## How the Product Manager coordinates with the PO

The PO gives the PM the product goal, constraints, and the user’s answers. The analyst maintains the requirements and BDD scenarios. The developer writes the algorithm in pseudocode and implements it. As well as coordinating the team, the PM checks that the algorithm satisfies the requirements wherever rules interact along the user journey.

1. Group acceptance criteria that apply to the same operation, state, or observable effect. Identify conditions that can hold at the same time and those that affect the outcome of the next action. Determine which combinations the user can actually reach.
2. For each significant interaction, find an input for which changing the order of the checks or returning early would change the outcome. Compare it with a case that differs by just one condition. Trace the pseudocode to work out the resulting state, which actions run and which must be skipped, what message the user sees, and how they can recover. Check each outcome against the relevant requirement. If the order makes no difference, explain why.
3. Before implementation, require a BDD scenario that exercises both rules together and a manual walkthrough of the relevant code paths in the pseudocode. If precedence is defined, send any discrepancy to the author of the affected document. Otherwise, immediately present both outcomes to the PO for a [decision](#decision-boundaries). Keep the affected part of the task open. Use the same input in the demo and record any differences or gaps in verification.

In the [mosaic editor](feature-workflow.md#mirror-stroke), E2 tests the single target at the center of the strip. E3 tests a locked mirror cell. An implementation that immediately returns success for every tap on the center would pass both. In E4, the center cell is locked. Returning success before checking the lock would violate C3. Compare this case with E2 and verify the entire strip, the number of cells changed, and the reason the stroke was rejected.

### When to check in

| Event | PM sends to PO | PO sends to PM |
|---|---|---|
| Starting or resuming work | Related criteria, gaps, and the next verifiable example | Current scope, priorities, and the CEO’s answers |
| Pre-implementation DDD walkthrough | Input, order of checks, computed result, and the BDD scenario covering both rules | The rule that determines the expected result or the choice the CEO still needs to make |
| New answer, contradiction, or behavior change | Changed outcomes, consequences, and the open question | Decision, rationale, and affected criterion |
| First demo and review preparation | Actual result for the same example, evidence, deviations, and limitations | CEO feedback or confirmation that it is still pending, plus the scope of any revisions |

Combine check-ins when they cover the same ground, but escalate unresolved questions immediately. The PO should neither repeat the PM’s analysis nor hold up the demo. Product decisions and approval of technical experiments fall outside the PM’s remit. The PM cannot serve as the independent reviewer of their own work.

Record the rationale for each decision in the requirements specification and the step-by-step calculation in the feature document. Keep internal status reports with the relevant team’s local working files.

## How the Team Lead checks a solution

Before assigning an independent reviewer, the Team Lead must inspect the code and personally answer five questions.

1. Has the root cause of the problem been fixed?
2. What complexity did we introduce solely to preserve existing code?
3. Could changing an existing contract simplify the solution?
4. Which parts of the old implementation are now redundant and safe to remove?
5. How would we implement this change if we were writing the affected component from scratch today?

If you find a workaround, point the developer to the specific code and explain what can be simplified.

## Decision boundaries

Check the original request, the CEO’s answers, and the agreed acceptance criteria. If they determine the outcome, apply the rule and cite its source. Continue to apply the existing rule while a proposed change awaits approval. If the same input could lead to different actions, restrictions, or user-visible outcomes, use the table below to identify who can decide.

| Role | What they can decide independently | When to seek input and from whom |
|---|---|---|
| CEO | Sets the goal, priorities, required scenarios, and acceptance criteria. Decides what can be left out of the release or simplified. | Can delegate a specific question to the PO and set constraints. |
| PO | Manages the backlog and applies agreed rules. May resolve an open question only if the CEO has specifically delegated it to the PO. | Shows the CEO the options and a recommendation for every other open product question. |
| PM | Assigns work, coordinates dependencies, and checks how rules interact. | Requests a team from the PO. Sends the PO an example when rules lead to different product outcomes and precedence is unknown. |
| Analyst | Turns decisions into criteria and BDD examples and corrects examples that conflict with an unambiguous rule. | If the rule itself is missing or contradictory, routes the question through the manager to the PO. |
| UX | Chooses the layout, labels, and visual feedback within an agreed scenario. | Seeks approval through the PO for a new step, constraint, or consequence. For example, UX can choose a button label independently but must seek approval before making confirmation mandatory for deletion. |
| Architect | Defines module boundaries, identifies operation owners, and specifies guarantees for consumers. | Checks technical dependencies with the TL. Sends options to the PO if a technical constraint changes the promised outcome. |
| TL | Assigns implementation work by operation and reviews the resulting code. | Sends technical feedback directly to the developer. If a proposal affects product behavior, sends it to the PM responsible for the task along with a technical assessment. |
| Developer | Chooses the implementation and runs technical experiments. May revise a contract and update all its callers to remove a workaround or simplify the implementation while preserving product behavior. | Checks every consumer and shows the TL what became simpler during review. No prior approval is required for that refactor. If the change could affect what users experience, [proposes an approach](#how-to-escalate-an-open-product-question) and walks the TL through the impact using an example. |
| Independent reviewer | Determines whether the result meets the criteria and records discrepancies or limits of verification. | Reports the conclusion to the relevant TL or PM. Fixes and requirement changes remain with their owners. |

**Limits of delegation.** “Choose which of these two scenarios to implement first” lets the PO choose the order. It does not authorize dropping the second scenario or changing the criteria. Record the CEO’s original wording and the decision made. A different open question requires a separate delegation.

In the [mosaic editor](feature-workflow.md#mirror-stroke), a stroke targets two cells, but one already has the selected color. If the specification calls for the number of cells that changed color, the answer is **1**. If it just says “counter,” the team needs a decision. Should it show **2 targets** or **1 change**? While waiting, the team can still compute both values and verify that the stroke respects cell locks.

### How to escalate an open product question

1. Immediately show your manager the original requirement and two possible results for the same input. Recommend an option, explain why, and identify which work depends on the decision. When working independently, ask the user directly.
2. The TL checks the developer’s proposal against technical contracts. If product behavior may change, the TL sends the example and their assessment to the responsible PM.
3. The PM checks the proposal against the requirements, criteria, BDD examples, and related scenarios. If the question remains open, the PM sends it to the PO with the proposal and the team’s findings.
4. The PO checks the proposal against the product goal, constraints, and the CEO’s previous answers. If a new product choice is needed, the PO checks whether the CEO delegated that specific question. If so, the PO decides within the given limits. Otherwise, the PO immediately shows the CEO the options and a recommendation.

Whenever an agreed rule unambiguously determines the outcome, identify the rule and [relay the conclusion to the affected teams](#how-to-share-a-decision). If the requirements leave the technical approach open and the agreed behavior stays intact, the developer chooses the approach independently.

The analyst or the person maintaining the requirements records the question alongside the affected criterion. Also track it in the team’s working notes under `.codex-agents/`. If the task excludes file changes, use the conversation instead. Pause only the work that depends on the answer. Silence, a break, passing tests, and a request to continue all leave the question open.

### How to share a decision

1. If an existing rule resolves the question, send the PM and PO the conclusion and a link to that rule. For a new choice, the PO records the CEO’s answer or the PO’s own decision with a reference to the CEO’s specific delegation. The PO shows the outcome for the example and informs every PM whose tasks are affected. The analyst updates the criterion and BDD examples as needed.
2. Each PM follows [task links](jira-flow.md#task-links) in both directions and checks which teams or components depend on the affected criteria, scenarios, and contracts. Send the decision to **every agent working on a related task**, including the person who raised the question, other teams, and reviewers. Wait until the [Funnel](#funnel) participant’s first impression has been recorded before sharing the decision with them, so they can try the demo without hints. If another team is affected, involve its PM and notify the PO.
3. Ask each recipient to state what they will change and verify again, or why their existing result is still valid. The PM confirms receipt for each task. For assignments that have finished or have yet to start, save the decision for the next run and recheck any existing result. Discard earlier sign-offs for any outcome that changed.
4. PMs report back to the PO for each team. When work resumes and again at review, the PO checks every team’s questions against the requirements, including those from interrupted runs. Each question needs a link to a decision or an “open” marker. Restore any missing question before resuming the work that depends on it.

Suppose the Android developer asks what should happen when the user returns to the list from a detail screen. The CEO confirms that both clients must retain the selected filter. The PM shares the answer with the Android developer, analyst, UX designer, Team Lead, developer responsible for list state, iOS developer, and relevant reviewers. Even if the iOS assignment is complete, verify the same scenario on iOS.

## Revisions and new assignments

Each subagent, including a subteam manager, has one role and one assignment. Send only materials relevant to that assignment. One assignment may involve several rounds of revision.

- **Revision.** If the role and task stay the same, the manager can resume a finished agent through `followup_task` with the same ID. Clarifying a criterion in the same scenario counts as a revision. Send the feedback, current decisions, changed files, and an example for verification. If the agent is still running, send the clarification directly. If the original agent is unavailable, confirm it has stopped before assigning the work to a new one.
- **New assignment.** For a different task, a change of role, a separate deliverable, or a new independent check, start a new agent with a unique name and a clean context (`spawn_agent` with `fork_turns="none"` where available). Do not copy the conversation history of the parent or the previous contributor.
- **Assignment materials.** Give the [Funnel participant](#funnel) only access to the demo and the conditions for the session. Give [reviewers](#independent-review) the original materials for the task. For other agents, specify the goal, constraints, files they may edit, decisions already made, links to the relevant files and role instructions, how to verify the result, and when to stop.
- **Documentation.** The PM assigns ownership of the [guide, screenshots, and Dokka archive](documentation.md) so teams do not duplicate each other’s work.
- **Environment limits.** If all slots are occupied, continue independent work while waiting for one to open. If delegation is unavailable, explicitly state which duties you performed yourself. Identify any self-checks and say which independent assessments are missing.

## Save the team chart in the working project

**Only the PO writes and updates `.codex-agents/team.md`** at the root of the working project. PMs are responsible for the accuracy of the information about their tasks. They report changes in team composition, statuses, and dependencies to the PO, who combines the updates in the shared chart. During discussions or when you lack write access, keep the chart in the conversation and leave project files and `.gitignore` unchanged.

Before writing, run `git ls-files -- .codex-agents/` from the repository root. If Git already tracks those files or the path contains someone else’s data, leave the files and index untouched, report the conflict, and keep the chart in the conversation.

Add `/.codex-agents/` to the working project’s root `.gitignore` if the exclusion is missing. Preserve existing rules. Use `git check-ignore -v -- .codex-agents/team.md` to confirm that Git ignores the path. Do not write any internal files until the rule takes effect. In a new project without Git, prepare `.gitignore` before creating the chart.

Keep team assignments, drafts, logs, and other internal files only in `.codex-agents/`. Do not ignore the entire `.codex/` directory, `AGENTS.md`, source code, or documentation. After making changes, confirm that no team files appear in `git status --short --untracked-files=all` or in the index.

Record the goal, relevant facts about the project, and the rationale for the team structure. Give each task a stable ID and record its type, [current status and last transition](jira-flow.md), acceptance criteria or research question, decisions, and open questions. For each link, record the two task IDs, the relationship, and the reason for it. The PM checks for blockers before a transition and ensures every bug fix has a [“fixes” link](jira-flow.md#registering-a-bug-fix). A local entry is enough to identify a feature that has no ticket.

For each assignment, record the task ID, the assignee’s path in the reporting tree, their role, what they may change, the expected deliverable, and how to verify it. Add the actual agent ID at launch. Track task status separately from agent run status. Record demo observations and each reviewer’s findings separately. When work needs revision, add a new round to the same task and record the feedback and the assignee.

When resuming work, check the chart against the project and actual agent runs. After a failure, record what was preserved, who verified it, and how. If a run’s status is unknown, first confirm that it has stopped to prevent concurrent writes. If the chart is missing, reconstruct it from the task and project files.

### Example log entry for a task sent back for revision

```text
NAV-7 · Feature · return to list · C2 / E3 · Development
NAV-8 · Bug fix · filter resets on Android · Defect analysis
NAV-9 · Research · where the selected filter is lost · Hypothesis testing
NAV-8 → fixes → NAV-7 · C2 · “Favorites” changed to “All” on return
NAV-8 → blocks → NAV-7 · handoff · remove after confirming E3 on the fixed build
NAV-9 → investigates → NAV-8 · compare list state before and after closing the details screen
NAV-7 · “Fix implementation” transition from product review
NAV-8 · po/lead/android · Android · app/ · repeat E3 and check the filter
```

## Manage execution

- Delegate only part of your own assignment. Prevent simultaneous writes to the same file. Account for the overall agent limit and available nesting depth.
- Use [Codex tools](https://learn.chatgpt.com/docs/agent-configuration/subagents) to start agents, clarify assignments, wait for agents, and stop them. Immediately report confirmed starts and completions up the tree.
- While the agents you manage work on their assignments, continue any work that does not depend on them. Collect the [deliverable](feature-workflow.md#deliverables), links to changes, checks performed, and open questions for each assignment. Compare the results with the brief and report back to your manager. Before handing over your team’s work, verify that each question is recorded and that every decision has a documented basis.

## Review materials

Keep product documentation separate from the report on a specific task. Document the rules, product limitations, reproducible examples, commands, and expected results that will remain useful after the branches merge.

- Use chat or the relevant PR description to explain which Git branches to review in what order, how the PRs depend on one another, how test counts compare, what a particular run verified, and what demo participants and reviewers reported. If you need a working file, keep it in the ignored `.codex-agents/` directory of the current worktree.
- A request to split changes for easier review does not itself authorize adding a report to the repository. Do not create a page in `docs/` or a section in the README for it. Do not publish links to a local report or to a copy from an old commit. Preserve existing project guides and documents the user explicitly requested.
- Before committing, check `git status --short --untracked-files=all` and `git diff --cached`. Before pushing, compare the entire branch with the PR base using `git diff <base>...HEAD`. Check the purpose of new documents and the links in the README, documentation, and related PR descriptions. A `.gitignore` rule has no effect on a tracked file.
- If your changes include an internal report, move it to the local team directory, remove it and any links to it from the changes, and repeat the check. If you have already pushed the branch, use a regular follow-up commit to correct it. Do not modify other people’s files or rewrite history.

## Funnel

Use the first [interactive demo](feature-workflow.md#demo) to see whether someone trying the product without guidance can work out what it does and why it helps. Follow the participant through the **first impression → action → result → perceived value** funnel. Note where they stop or interpret the product differently than intended.

1. The PO privately records the product’s intent and intended audience in advance. The PM invites a new agent who has not worked on the product. Start that agent with a clean context (`fork_turns="none"`). Provide only access to the interface, the conditions for getting started, safe test data, and the limits on what the agent may do. Withhold the request, requirements specification, BDD examples, code, guide, team decisions, and intended effect.
2. Invite the participant to try the product. Give no hints about which steps to take. Record the actions you observe and the feedback in the participant’s own words.

   > Open the demo and try using it. What did you decide to do first? What worked, and where did you hesitate or stop? How would you explain to someone else who this product is for and how it helps?

3. Only after the participant responds does the PO compare the observations with the intended experience. For example, the participant drew a line but missed that the other half of the drawing appeared automatically. Check whether the effect was noticeable in this version of the demo. Share the observation with the designer and CEO. To test first impressions again, use a new participant.

Distinguish agent feedback from research with real people. You cannot infer conversion rates from a single run. If you lack access to the demo or a clean context, say so. Do not simulate a participant’s experience by reading the code. Feedback alone neither changes the criteria nor blocks handoff. [Register a confirmed violation as a bug fix](jira-flow.md#registering-a-bug-fix) and forward new proposals to the PO.

## Independent review

Before handing over a feature, assign **two new agents, one per review**. The TL appoints a technical reviewer who reports to the TL. The PM appoints a product reviewer who reports to the PM. Give both the same version to review. Each works in a clean context without modifying files. Neither contributors nor Funnel participants may review the result. The reviews can run concurrently or in sequence. If the user asked only for requirements analysis or asked you to stop before coding, respect that scope.

Give both reviewers the original request, the user’s clarifications and explicit delegations, the questions each team raised in its reports and the answers it received, and the examples shown to the user. Link to the requirements, BDD scenarios, feature description, code, and a reproducible build or other result they can inspect. Omit the full chat history, hints about the desired verdict, and other reviewers’ conclusions. For any missing material, state which finding you cannot substantiate without it.

**Trace every significant expectation in both directions** within the scope of your review.

- From the request, the CEO’s answer, or the PO’s decision under a specific delegation, trace the criterion, BDD example, rule, and contract through to the implementation and observable result. Identify gaps and any reduction in scope.
- Trace each behavior change back to the rule, criterion, and basis for the decision. For a PO decision, check the limits of the CEO’s delegation. Flag new conditions that lack confirmation.

### Technical review under the Team Lead

Compare the pseudocode, contracts, dependencies, and actual implementation. Check the main case and a boundary case. Distinguish manual walkthroughs, builds, and checks actually run. For an Android app, verify that the delivered APK matches the tested version. For a Kotlin feature, open the index in the extracted Dokka archive, navigate to the operation, and check its KDoc against its behavior. Check the [scope of changes and review materials](#review-materials).

### Product review under the PM

Reproduce the scenario through the normal entry point. Check the main flow, edge cases, interactions between rules, and resulting state. Can the user tell why the app chose that outcome? Compare the questions each team raised with what the user actually saw. Open the project README, inspect the embedded screenshots, and follow the guide’s example. Flag missing steps, irrelevant detail, and any contract duplicated outside its owning module.

### How to accept the result

For each expectation, send your manager a verdict of “confirmed”, “discrepancy”, “decision needed”, or “unverified” with brief supporting evidence. For a discrepancy, include the input and both the expected and actual behavior. The Team Lead sends the technical assessment to the PM. The PM [links each confirmed defect to the feature](jira-flow.md#registering-a-bug-fix), [sends tasks back according to the cause](jira-flow.md#rework-transitions-by-cause), escalates [open product questions](#decision-boundaries) to the PO, and sends the PO the two review conclusions separately.

After a fix, the manager responsible for each affected review appoints a new independent reviewer. Carry a finding forward only if you can show that the part it covers has not changed. Both reviewers must have confirmed the current result before handoff. If verification is incomplete, the PO explains the limitation to the user and leaves the disputed criterion open.

## Disband a team and its subteams from the bottom up

1. When canceling work, replacing a manager, or disbanding a team, stop issuing assignments to that manager and everyone reporting to them. Check the reporting tree against active runs, including nested agents. Other teams can keep working.
2. Finish or interrupt the deepest nested runs first and work up to the manager. Each parent agent must confirm that its children have stopped before it exits. If a manager is unavailable, the nearest active ancestor takes over. Until shutdown is confirmed, mark the affected agents in the team chart and do not reassign their work to another agent.
3. Once all affected agents have stopped, hand their results and unfinished tasks to the remaining manager. Report the shutdown through the PM. The PO removes the disbanded team and its descendants from the chart. Delete only that team’s internal working files. Preserve project changes and files belonging to others. Check that every remaining subagent has a manager and that no agent from the disbanded team is still running.

For example, to close `po/lead`, stop the developers and technical reviewer first, then the Team Lead. The PM’s team stays active. On normal task completion, collect results from every team, stop agents in the same order, and send the PO the information needed to update the chart.
