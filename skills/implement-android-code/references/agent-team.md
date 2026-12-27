# Codex subagent team

## Who owns the product and the team

**The Product Owner (PO) maintains shared product context** across tasks, team branches, and runs. The PO connects the original request, goal, constraints, and the CEO’s answers and explicit delegations to the criteria, open questions, and results from every team. When work resumes, the PO checks them against the project and gives each branch the context it needs. The PO manages the backlog, shows demos, and checks the result against the goal.

**The Product Manager (PM) manages the team** in their area. The PM asks the PO for the team they need, divides work among branches, and tracks tasks, dependencies, and returns to earlier stages. The Team Lead (TL) assigns operations to developers in their branch. [Glossary of roles and levels](glossary.md#team)

```text
CEO · user
└── PO · shared product context and team chart
    ├── PM 1 … PM N                                    C-2
    │   ├── Analysts, UX, and their subteams …         C-3 …
    │   ├── Funnel participant in the demo             C-3
    │   └── Independent product reviewer               C-3
    ├── Architects …                                   C-2
    └── TL 1 … TL M                                    C-2
        ├── Developers and their subteams …            C-3 …
        └── Independent technical reviewer             C-3
```

Decide how many PMs and how many TLs you need independently. For example, two PMs might share three technical teams. You can repeat any branch and divide it into subteams. The model itself sets no limit on agent count or nesting depth. Each contributor has one manager. Product reviewers report to their PM and technical reviewers to their TL. If the environment limits concurrent runs or nesting depth, run assignments in sequence or through an available manager while keeping reviews independent.

## How the PM requests a team from the PO

One contributor is enough for a local change that needs no team. Involve a PM before detailing the requirements if the work calls for a team or if product rules overlap. If the request is for a team chart only, stop at the plan without starting any agents.

1. The PM checks the goal against the README, modules, platforms, and tests. The PM asks the PO for a team for specific [tasks](jira-flow.md#task-types), identifying roles, scope, dependencies, and outcomes that can be verified separately. The TL tells the PM what their branch needs.
2. The PO compares the requests, allocates existing or new branches, and [records the team](#save-the-team-chart-in-the-working-project). For each task, the chart lists one responsible PM, the participating branches, and where each may write. If several TLs are involved, specify who integrates the technical work.
3. PMs and TLs assign work in their own branches. When the team changes, the PM reports what changed to the PO. A routine task transition requires no new staffing request.

**Overlapping requests.** If several PMs need the same result, such as a common permissions contract, one assignment with one manager and links to all related tasks is enough. Different results require separate assignments. PMs coordinate the order of work based on dependencies and established priorities. Take turns editing the same file. Independent parts can proceed in parallel.

## How the Product Manager coordinates with the PO

In addition to managing the team, the PM checks that the rules work together throughout the user journey. The analyst maintains the requirements and BDD examples. The developer describes and implements the algorithm. The PM verifies that the two fit together. The PO gives the PM the goal, constraints, and the user’s answers.

1. Group criteria by shared operation, state, and observable effect. Find conditions that can apply together or change the outcome of the next action. Identify which combinations are reachable.
2. For each significant overlap, choose an input where reordering checks or returning early would change the outcome. Compare it with the same case after removing one condition. Walk through the pseudocode to determine the new state, which actions occur, which are prevented, what message appears, and how the user can recover. Check those results against the relevant requirement. If order has no effect, show why.
3. Before implementation, make sure the combined case has its own BDD example and the branches have been checked by hand. If precedence is known, send any discrepancy to the document owner. If it is unknown, immediately give the PO both outcomes for a [decision](#decision-boundaries). Leave the dependent branch open. Repeat the same input in the demo and record any differences or limits on what you could verify.

In the [mosaic example](feature-workflow.md#mirror-stroke), E2 confirms that the center counts as one target, and E3 checks what happens when the mirror cell is locked. Even together, they would miss an incorrect early return that reports success for the center. In E4, the center is locked. Returning success before checking the lock would violate C3. Compare this case with E2 and check the whole strip, the change count, and the reason for blocking the stroke.

### When to check in

| Event | PM sends to PO | PO sends to PM |
|---|---|---|
| Starting or resuming work | Related criteria, gaps, and the next verifiable example | Current scope, priorities, and the CEO’s answers |
| DDD check before implementation | Input, order of checks, computed result, and the BDD example for the combined case | Basis for the expected outcome or the choice still awaiting the CEO’s decision |
| New answer, contradiction, or behavior change | Changed outcomes, consequences, and the open question | Decision, rationale, and affected criterion |
| First demo and review preparation | Actual result for the same example, evidence, deviations, and limitations | CEO feedback or confirmation that it is still pending, plus the scope of any revisions |

Combine overlapping check-ins and pass on open questions immediately. The PO does not repeat the PM’s analysis or delay the demo. The PM does not approve product decisions, sign off on technical experiments, or independently review their own work.

Keep the rationale for decisions in the requirements, the calculation steps in the feature document, and internal summaries in the team’s local branch.

## How the Team Lead checks a solution

Before independent review, the Team Lead personally answers five questions about the code.

1. Has the root cause of the problem been fixed?
2. What complexity did we introduce solely to preserve existing code?
3. Could changing an existing contract simplify the solution?
4. Which obsolete mechanisms, if any, can we remove after this change?
5. How would we implement this task if we were writing the affected component from scratch today?

If you find a workaround, point the developer to the specific code and explain what can be simplified.

## Decision boundaries

Check the request, the CEO’s answers, and the agreed criteria. If they determine the outcome, apply the rule and cite its source. A proposed change leaves the existing rule in effect until approved. When the same input allows different actions, constraints, or consequences, identify who decides.

| Role | What they decide independently | When and whom to consult |
|---|---|---|
| CEO | Sets the goal, priorities, required scenarios, and acceptance criteria. Decides what can be left out of the release or simplified. | Can delegate a specific question to the PO and set constraints. |
| PO | Manages the backlog and applies agreed rules. May resolve an open question only if the CEO has specifically delegated it to the PO. | Shows the CEO the options and a recommendation for every other open product question. |
| PM | Assigns work, coordinates dependencies, and checks how rules interact. | Requests a team from the PO. Sends the PO an example when rules lead to different product outcomes and precedence is unknown. |
| Analyst | Turns decisions into criteria and BDD examples and corrects examples that conflict with an unambiguous rule. | If the rule itself is missing or contradictory, routes the question through the manager to the PO. |
| UX | Chooses the layout, labels, and visual feedback within an agreed scenario. | Seeks approval through the PO for a new step, constraint, or consequence. For example, UX can choose a button label independently but must seek approval before making confirmation mandatory for deletion. |
| Architect | Defines module boundaries, identifies operation owners, and specifies guarantees for consumers. | Checks technical dependencies with the TL. Sends options to the PO if a technical constraint changes the promised outcome. |
| TL | Divides operations among developers and reviews the completed solution. | Sends technical feedback to the developer. If a proposal affects product behavior, sends it with an assessment to the responsible PM. |
| Developer | Chooses the implementation and runs experiments. Independently changes a contract and updates all consumers when doing so removes workarounds or simplifies the solution while preserving behavior. | Verifies the consumers and shows the TL during review what became simpler. This requires no prior permission. If the user’s result might change, [proposes a solution](#how-to-escalate-an-open-product-question) and shows the TL the consequences using an example. |
| Independent reviewer | Determines whether the result meets the criteria and records discrepancies or limits of verification. | Reports the conclusion to the relevant TL or PM. Fixes and requirement changes remain with their owners. |

**Limits of delegation.** “Choose which of these two scenarios to implement first” lets the PO choose the order. It does not authorize dropping the second scenario or changing the criteria. Record the CEO’s original wording and the decision made. A different open question requires a separate delegation.

In the [mosaic example](feature-workflow.md#mirror-stroke), a stroke targets two cells but changes the color of only one. If the requirements say “number of changed cells”, the answer is already **1**. If they say only “counter”, the choice between **2 targets** and **1 change** affects the meaning of the result. While that question remains open, you can calculate both values and check that locked cells are protected.

### How to escalate an open product question

1. Immediately show your manager the original requirement and two possible results for the same input. Recommend an option, explain why, and identify which work depends on the decision. When working independently, ask the user directly.
2. The TL checks the developer’s proposal against technical contracts. If product behavior may change, the TL sends the example and their assessment to the responsible PM.
3. The PM checks the proposal against the requirements, criteria, BDD examples, and related scenarios. If the question remains open, the PM sends it to the PO with the proposal and the team’s findings.
4. The PO checks the proposal against the product goal, constraints, and the CEO’s previous answers. If a new product choice is needed, the PO checks whether the CEO delegated that specific question. If so, the PO decides within the given limits. Otherwise, the PO immediately shows the CEO the options and a recommendation.

Whenever an agreed rule unambiguously determines the outcome, identify the rule and [relay the conclusion to the affected teams](#how-to-share-a-decision). If the requirements leave the technical approach open and the agreed behavior stays intact, the developer chooses the approach independently.

The analyst or requirements owner records the question next to the criterion. In the working branch, also note it in `.codex-agents/`. When working without edits, track it in the conversation. Pause only the dependent work until a decision is made. Silence, a break, passing tests, and “continue” all leave the question open.

### How to share a decision

1. If an existing rule resolves the question, send the PM and PO the conclusion and a link to that rule. For a new choice, the PO records the CEO’s answer or the PO’s own decision with a reference to the CEO’s specific delegation. The PO shows the outcome for the example and informs every PM whose tasks are affected. The analyst updates the criterion and BDD examples as needed.
2. Each PM checks [task links](jira-flow.md#task-links) in both directions and identifies consumers through criteria, scenarios, and contracts. The PM sends the decision to **every agent with a related task**, including the originator, neighboring teams, and reviewers. To avoid giving away the product intent, wait until the [Funnel](#funnel) participant’s first impression has been recorded before sharing the decision with them. If another branch is affected, involve its PM and tell the PO.
3. Each recipient states what they will change and recheck or why the existing result is still valid. The PM confirms receipt for each task. For completed assignments and those that have yet to start, save the decision for the next run and verify that the result still applies. Earlier confirmations no longer apply to outcomes that have changed.
4. PMs report the status of each branch to the PO. When work resumes and during review, the PO checks questions from every branch, including interrupted ones, against the requirements. Each question needs a link to a decision or an “open” marker. Recover any lost question before resuming work that depends on it.

For example, an Android developer asked what should happen when returning from a details screen. The CEO clarified that both platforms must preserve the list filter after the user closes that screen. The PM also sends the answer to the analyst, UX designer, Team Lead, state owner, iOS developer, and relevant reviewers. Check the completed iOS assignment against the same example.

## Revisions and new assignments

Each subagent, including a subteam manager, has one role and one assignment. Send only materials relevant to that assignment. One assignment may involve several rounds of revision.

- **Revision.** If the role and task stay the same, the manager can resume a finished agent through `followup_task` with the same ID. Clarifying a criterion in the same scenario counts as a revision. Send the feedback, current decisions, changed files, and an example for verification. If the agent is still running, send the clarification directly. If the original agent is unavailable, confirm it has stopped before assigning the work to a new one.
- **New assignment.** For a different task, a change of role, a separate deliverable, or a new independent check, start a new agent with a unique name and a clean context (`spawn_agent` with `fork_turns="none"` where available). Do not copy the conversation history of the parent or the previous contributor.
- **Materials.** Give the [Funnel participant](#funnel) only access to the demo and the conditions for trying it. Give [reviewers](#independent-review) the source materials. Give everyone else the goal, constraints, permitted write locations, decisions, links to files and role instructions, verification method, and stopping condition.
- **Documentation.** The PM assigns responsibility for the [guide, screenshots, and Dokka archive](documentation.md) to avoid duplicating work across branches.
- **Environment limits.** If all slots are occupied, continue independent work while waiting for one to open. If delegation is unavailable, explicitly state which duties you performed yourself. Identify any self-checks and say which independent assessments are missing.

## Save the team chart in the working project

**Only the PO writes and updates `.codex-agents/team.md`** at the root of the working project. PMs are responsible for the accuracy of the information about their tasks. They report changes in team composition, statuses, and dependencies to the PO, who combines the updates in the shared chart. During discussions or when you lack write access, keep the chart in the conversation and leave project files and `.gitignore` unchanged.

Before writing, run `git ls-files -- .codex-agents/` from the repository root. If Git already tracks those files or the path contains someone else’s data, leave the files and index untouched, report the conflict, and keep the chart in the conversation.

Add `/.codex-agents/` to the working project’s root `.gitignore` if the exclusion is missing. Preserve existing rules. Use `git check-ignore -v -- .codex-agents/team.md` to confirm that Git ignores the path. Do not write any internal files until the rule takes effect. In a new project without Git, prepare `.gitignore` before creating the chart.

Keep team assignments, drafts, logs, and other internal files only in `.codex-agents/`. Do not ignore the entire `.codex/` directory, `AGENTS.md`, source code, or documentation. After making changes, confirm that no team files appear in `git status --short --untracked-files=all` or in the index.

Record the goal, the facts about the project, and why you chose this team. For each task, include a stable ID, type, [stage and most recent transition](jira-flow.md), acceptance criteria or research question, decisions, and open questions. For each link, record both IDs, the link name, and the reason. The PM checks whether the transition is blocked and whether every bug fix has a [“fixes” link](jira-flow.md#registering-a-bug-fix). A local record is enough for a feature without a ticket.

For each assignment, record the task ID, the assignee’s path in the tree, their role, the scope of changes, the expected result, and how to verify it. Once the agent starts, add its actual ID. Keep task status, run status, demo observations, and the two review conclusions separate. Record each revision as a new round of the same task and include the feedback and the assignee.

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
- Continue your independent work while the agents you manage carry out their assignments. For each assignment, collect the [deliverable](feature-workflow.md#deliverables), links to changes, checks performed, and open questions. Check the results against the assignment and send your manager a summary. When handing over a team branch, check where each question was recorded and what supports the decision.

## Review materials

Keep product documentation separate from the report on a specific task. Document the rules, product limitations, reproducible examples, commands, and expected results that will remain useful after the branches merge.

- Share the order in which to review branches, dependencies between PRs, comparisons of test counts, results of specific runs, demo feedback, and review conclusions in chat or in the relevant PR description. If you need a working file, keep it only in the ignored `.codex-agents/` directory of the current worktree.
- A request to split changes for easier review does not itself authorize adding a report to the repository. Do not create a page in `docs/` or a section in the README for it. Do not publish links to a local report or to a copy from an old commit. Preserve existing project guides and documents the user explicitly requested.
- Before committing, check `git status --short --untracked-files=all` and `git diff --cached`. Before pushing, compare the entire branch with the PR base using `git diff <base>...HEAD`. Check the purpose of new documents and the links in the README, documentation, and related PR descriptions. A `.gitignore` rule has no effect on a tracked file.
- If your changes include an internal report, move it to the local team directory, remove it and any links to it from the changes, and repeat the check. If you have already pushed the branch, use a regular follow-up commit to correct it. Do not modify other people’s files or rewrite history.

## Funnel

At the first [interactive demo](feature-workflow.md#demo), find out whether the product’s purpose and value are clear without explanation. Trace the path **first impression → action → result → perceived value**. Note where the participant stopped or interpreted something differently.

1. The PO privately records the product’s intent and intended audience in advance. The PM invites a new agent who has not worked on the product. Start that agent with a clean context (`fork_turns="none"`). Provide only access to the interface, the conditions for getting started, safe test data, and the limits on what the agent may do. Withhold the request, requirements specification, BDD examples, code, guide, team decisions, and intended effect.
2. Invite the participant to try the product. Give no hints about which steps to take. Record the actions you observe and the feedback in the participant’s own words.

   > Open the demo and try using it. What did you decide to do first? What worked, and where did you hesitate or stop? How would you explain to someone else who this product is for and how it helps?

3. Only after the participant responds does the PO compare the observations with the intended experience. For example, the participant drew a line but missed that the other half of the drawing appeared automatically. Check whether the effect was noticeable in this version of the demo. Share the observation with the designer and CEO. To test first impressions again, use a new participant.

Distinguish agent feedback from research with real people. You cannot infer conversion rates from a single run. If you lack access to the demo or a clean context, say so. Do not simulate a participant’s experience by reading the code. Feedback alone neither changes the criteria nor blocks handoff. [Register a confirmed violation as a bug fix](jira-flow.md#registering-a-bug-fix) and forward new proposals to the PO.

## Independent review

Before handing over a feature, choose **two different new agents**. The responsible TL assigns the technical review in their team branch, and the responsible PM organizes the product review in theirs. Give both agents the same version of the result. Each works with a clean context and makes no edits. Anyone who contributed to the result or participated in the Funnel is ineligible to review it. Run the reviews in parallel or in sequence. If the user asks for requirements analysis or wants you to stop before coding, respect that boundary.

Give both agents the original request, the user’s clarifications and explicit delegations, the original questions from team reports and their answers, examples shown to the user, and links to the requirements, BDD examples, feature description, code, and reproducible result. Exclude the full conversation history, hints about the desired verdict, and other people’s conclusions. If any material is missing, state which conclusion you cannot draw without it.

**Trace every significant expectation in both directions** within the scope of your review.

- From the request, the CEO’s answer, or the PO’s decision under a specific delegation, trace the criterion, BDD example, rule, and contract through to the implementation and observable result. Identify gaps and any reduction in scope.
- Trace each behavior change back to the rule, criterion, and basis for the decision. For a PO decision, check the limits of the CEO’s delegation. Flag new conditions that lack confirmation.

### Technical review under the Team Lead

Compare the pseudocode, contracts, dependencies, and actual implementation. Check the main case and a boundary case. Distinguish manual walkthroughs, builds, and checks actually run. For an Android app, verify that the delivered APK matches the tested version. For a Kotlin feature, open the index in the extracted Dokka archive, navigate to the operation, and check its KDoc against its behavior. Check the [scope of changes and review materials](#review-materials).

### Product review under the PM

Reproduce the scenario through the usual entry point. Check the main case, boundary cases, interactions between rules, state, and whether the reason for the decision is visible. Compare the questions from every team branch with what the user saw. Open the project README, check the embedded screenshots, and repeat the example in the guide. Identify missing steps, unnecessary detail, and any duplication of a contract owned elsewhere.

### How to accept the result

For each expectation, send your manager a verdict of “confirmed”, “discrepancy”, “decision needed”, or “unverified” with brief supporting evidence. For a discrepancy, include the input and both the expected and actual behavior. The Team Lead sends the technical assessment to the PM. The PM [links each confirmed defect to the feature](jira-flow.md#registering-a-bug-fix), [sends tasks back according to the cause](jira-flow.md#return-transitions-by-cause), escalates [open product questions](#decision-boundaries) to the PO, and sends the PO the two review conclusions separately.

After a fix, the manager responsible for each affected review appoints a new independent reviewer. A previous conclusion may carry over to a new version only for a part you can show has remained unchanged. Handoff requires both confirmations for the current version. If verification is incomplete, the PO tells the user about the limitation and leaves the disputed criterion open.

## Shut down a team branch and its descendants

1. When canceling work, replacing a manager, or closing an area of work, stop issuing assignments throughout the selected branch. Check its membership against actual runs, including nested ones. Other branches continue working.
2. Finish or interrupt work from the deepest descendants up to the manager. Each parent verifies that its children have stopped before it finishes. If a manager is unavailable, the nearest active ancestor takes over the shutdown. If a stop is unconfirmed, keep the branch in the chart, mark its status, and do not reassign the affected area to another agent.
3. Once the shutdown is confirmed, hand over the results and unfinished tasks to the remaining manager. Report the shutdown through the PM. The PO removes the closed subtree from the chart. Delete only that subtree’s own internal files. Preserve project changes and other people’s files. Check that every remaining subagent has a manager and that nobody is working in the closed branch.

For example, when closing `po/lead`, end the runs of the contributors and technical reviewer first, then the Team Lead’s run. The PM branch remains. When a task finishes normally, collect results from every branch, end the runs in the same order, and send the PO the information needed to update the chart.
