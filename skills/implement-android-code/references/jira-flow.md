# Jira-flow for tasks

The PO maintains the product backlog and [team chart](agent-team.md#save-the-team-chart-in-the-working-project). The PM responsible for a task tracks its status and dependencies. For each transition, report the task ID, previous status, action taken, reason, new status, and assignee to the PO. Keep the same ID when reassigning a task or sending it back for rework.

Each rectangle represents a workflow stage. Diamonds show where reviews split or converge. The label on each arrow names a transition. Choose the workflow for a [bug fix](#bug-fix-workflow), [research task](#research-workflow), or [feature](#main-feature-workflow). For a localized change, follow only the stages it affects. For analysis or discussion, a diagram in chat is sufficient. [Glossary](glossary.md#working-on-a-task)

## Task types

Choose one type based on the expected outcome. To complete each task, provide [its deliverable](feature-workflow.md#deliverables). Include the task ID in every [assignment](glossary.md#working-on-a-task), including work on different platforms and independent checks.

| Type | When to choose it | Completion criteria |
|---|---|---|
| Feature | Introduce or change user-visible behavior | The feature meets the acceptance criteria and passes the BDD scenarios. Both [reviews](agent-team.md#independent-review) cover the current version. |
| Bug fix | Restore the agreed behavior of a feature | Link the fix directly to the feature. Reproduce the defect on the original build, then verify the same case and any affected scenarios on the fixed build. |
| Research | Answer a question that requires evidence | Record the question, method, observations, conclusion, and limitations. Distinguish recommendations from decisions the team can act on. |

**Every bug fix needs a direct “fixes” link to the affected feature.** This includes defects found during demos and reviews. [If the feature has no ticket](#registering-a-bug-fix), identify it by the scenario that failed and the source of the expected behavior.

## Task links

The PM gives the PO both task IDs, the link type, and the reason for the link. Read each relationship from left to right. Record it once and make it discoverable from either ticket, as an outgoing link on one and an incoming link on the other.

| Link | From → to | Rule |
|---|---|---|
| Fixes | Bug fix → Feature | Required as soon as the bug is registered. Identify the violated criterion or confirmed scenario. A feature can have several bug fixes. |
| Investigates | Research → Feature or Bug fix | Identify the question that affects the decision in each linked task. Research can start independently. Link any resulting task to the research. |
| Blocks | Any type → any type | Name the transition that cannot proceed and the condition that will unblock it. Continue any independent work. The PM removes the link once they verify that the condition is satisfied. |
| Relates to | Any two tasks | A symmetric link for shared context, such as two features that share state. The link alone leaves the status unchanged and imposes no order. |

Two tasks can have more than one type of link. Check that both tasks exist and that the link points in the right direction for their types. Reject self-links, duplicates, and cycles of “blocks” links. Preserve active links when moving, merging, or changing the type of a ticket. Even a closed bug fix must remain linked to its feature. When a decision changes, [notify everyone working on a related task](agent-team.md#how-to-share-a-decision).

```mermaid
flowchart LR
    R["NAV-9 · Research · Cause of the filter reset"] -->|investigates| B["NAV-8 · Bug fix · Filter reset"]
    B -->|fixes C2| F["NAV-7 · Feature · Return to the list"]
    B -->|blocks handoff| F
```

NAV-8 prevents the team from handing off NAV-7 until the filter survives the return trip to the list. Remove the “blocks” link once that check passes. Keep the “fixes” link so the defect remains traceable to the feature. The team can investigate NAV-9 in parallel.

## Registering a bug fix

**Link a bug fix to a feature as soon as you register it.** If the feature has a ticket, use its ID. Otherwise, give the feature a local ID and include the action, the confirmed expectation, and its source in the same record. Do not reconstruct the history of the requirements or wait for an external ticket.

> A user reports that the app resets the selected filter when they navigate back to the list. They confirm that the filter should stay selected.
>
> `NAV-7 · Feature · Return to list · preserve the filter · source — user message`
>
> `NAV-8 · Bug fix · fixes → NAV-7 · Android · selected Favorites, opened a detail screen, navigated back, and saw All`

- **If the expected behavior is unclear**, reproduce the issue and continue any investigation that does not depend on the answer. Ask the PO to clarify only the missing rule. Track the work as research until you can establish that a defect exists. Do not invent a feature or an expected outcome.
- **If the defect is already known**, update the open bug fix or [reopen the existing one](#after-task-completion) under its original ID. Open a separate bug fix for a different root cause. If you later find the original feature ticket, point the existing link to it in place of the local entry.
- **If the defect violates an acceptance criterion for the current delivery**, add a “blocks” link for the handoff transition. If the feature has already shipped, leave its status unchanged. Track the fix through its own workflow.

## Bug fix workflow

Reproduce the failure, then use the [root cause table](#rework-transitions-by-cause) to decide where to fix it. If the algorithm is correct and the code diverges from it, go straight to development. If the defect originated earlier, fix it at that stage and repeat only the downstream work affected by the change before verifying the fix.

```mermaid
flowchart TD
    B["Bug fix in backlog"] -->|Reproduce| A["Defect analysis"]
    A -->|Clarify<br/>rule| R["Requirements<br/>analysis"]
    A -->|Change<br/>interaction| U["UX"]
    A -->|Fix<br/>contract| S["Architecture"]
    A -->|Revise<br/>algorithm| D["Technical design"]
    A -->|Fix<br/>implementation| I["Development"]
    A -->|Extend<br/>verification| M["Verification and<br/>documentation"]
    R -->|Apply<br/>rule| V["Fix verification"]
    U -->|Update<br/>scenario| V
    S -->|Update<br/>consumers| V
    D -->|Implement<br/>algorithm| V
    I -->|Submit<br/>fix| V
    M -->|Prepare<br/>example| V
    V -.->|Repeat<br/>analysis| A
    V -->|Confirm<br/>scenario| Z["Bug fix complete"]
```

Verify the feature link, affected version, reproduction steps, expected behavior, and actual behavior. Repeat those steps and check all affected scenarios on the fixed build. For an intermittent failure, describe the conditions under which you retried and what remains unverified. If the issue persists, move the same ticket back to defect analysis. Once the fix is verified, remove only the “blocks” link for this defect, keep the “fixes” link, and check for other blockers. Repeat any affected reviews before handing off a feature that is still open.

### Rework transitions by cause

Use the same table when [sending a feature back](#sending-tasks-back-for-rework). Only the selected task changes status. Linked tasks stay in their current states.

| Cause | Transition → stage | Who fixes what |
|---|---|---|
| A condition is missing from the requirements or a BDD example is missing | Clarify rule → Requirements analysis | The analyst clarifies the criterion and example. The PM checks related cases. |
| The rule is correct, but the action or feedback makes the scenario hard to complete | Change interaction → UX | The designer changes the action or feedback and checks the user journey against the BDD examples. |
| A contract omits information a consumer needs | Fix contract → Architecture | When a module boundary changes, the architect clarifies responsibilities. When only the contract changes, the developer independently updates it and all consumers, and the TL checks the result. |
| The contract provides everything the caller needs, but the algorithm is wrong | Revise algorithm → Technical design | The TL and developer trace the pseudocode again by hand. |
| The algorithm is correct but the app behaves differently | Fix implementation → Development | The developer fixes the code and repeats the original case. |
| A check cannot be reproduced, a screenshot is outdated, or KDoc is incomplete | Extend verification → Verification and documentation | The assignee updates the materials and identifies the verified version. |

## Research workflow

```mermaid
flowchart TD
    R["Research in backlog"] -->|Pose question| H["Hypothesis testing"]
    H -->|Present observations| C["Review findings"]
    C -.->|Refine hypothesis| H
    C -->|Record conclusion| D["Research complete"]
```

A research task is complete when the team can draw a conclusion, even if the evidence disproves the hypothesis. Track each proposed feature or fix in a separate linked task. Before implementing it, point to the original assignment or an [approved decision](agent-team.md#decision-boundaries) that authorizes the work.

## Main feature workflow

```mermaid
flowchart TD
    B["Backlog · PO"] -->|Start work| A["Requirements analysis · analyst"]
    A -->|Describe interaction| U["UX · designer"]
    A -->|Keep existing UX| S["Architecture · architect"]
    U -->|Hand over scenario| S
    S -->|Hand over contracts| D["Technical design · TL"]
    D -->|Check algorithm against BDD| I["Development · developer"]
    I -->|Submit build| V["Verification and documentation"]
    V -->|Start review| F{"Two independent reviews"}
    F -->|Check implementation| T["Technical review · reports to TL"]
    F -->|Check product| P["Product review · reports to PM"]
    T -->|Confirm implementation| J{"Both reviews complete"}
    P -->|Confirm scenario| J
    J -->|Check version| R["Ready for handoff · PO"]
    R -->|Present result| Z["Done"]
```

| Workflow stage | Who hands off the work and under what conditions |
|---|---|
| Task selection | The PO sets out the value, scope, and priority based on the CEO’s decisions. The PM identifies contributors and links related tasks. |
| Requirements analysis | The analyst links criteria to BDD examples. The PM checks conditions that can apply together. Changes to the interaction require UX design. If behavior stays the same, “Keep existing UX” leads straight to the architect. |
| UX design | The designer describes the action, feedback, what happens while the user waits, and how the user can recover. If a new rule is needed, the designer sends the task back to requirements analysis. |
| System design | The architect maps each acceptance criterion to an operation, its owner, its contract, and its consumers. |
| Technical design | The TL identifies the operations and dependencies. The developer writes [pseudocode](feature-workflow.md#ddd--describe-how-the-business-layer-makes-the-decision) for new or changed business rules. The PM checks how the rules interact. Before coding, have the PO show the user how the pseudocode handles the BDD scenarios step by step. For unchanged rules, check the existing contract. |
| Development | The developer wires the relevant layers together and reproduces the expected behavior through the normal entry point. |
| Verification and documentation | The team verifies the scenario, checks for regressions, and reviews the affected documentation, deliverables, and screenshots in the project README. Before independent review, the Team Lead [personally checks the solution](agent-team.md#how-the-team-lead-checks-a-solution) and sends it back for revision if needed. The PM records which version both independent reviewers will check. |
| Independent review | [The TL and the PM responsible for the task](agent-team.md#independent-review) each appoint a separate independent reviewer. The PM verifies that both findings apply to the same version and that no blockers remain for handoff. |
| Product handoff | The PO checks the result against the goal, shows how to reproduce the scenario, and shares both reviewers’ findings and any limitations. If the result differs from the agreed behavior, the PM routes the task back to the stage responsible for the discrepancy. |

**Demo feedback.** As soon as one end-to-end scenario works, [show it to the CEO](feature-workflow.md#demo) and run the [Funnel usability check](agent-team.md#funnel). Feedback alone does not change the task’s status. For a confirmed defect, the PM [logs a bug fix](#registering-a-bug-fix). Use “Revise after demo” while the feature is in development and “Fix implementation” once it reaches verification. If the product rule changes, [communicate the decision](agent-team.md#how-to-share-a-decision) and return the feature to requirements analysis.

## Sending tasks back for rework

A dotted arrow sends work back to an earlier stage or starts another pass through the current stage. [Find the root cause](#rework-transitions-by-cause) by locating the first point where the result diverges from the expected behavior. The PM records the cause and a concrete example. The manager responsible for that part of the work assigns the revision. If the expected behavior is unclear, first establish [who can decide](agent-team.md#decision-boundaries).

```mermaid
flowchart TD
    U["UX"] -.->|Clarify rule| A["Requirements analysis"]
    S["Architecture"] -.->|Clarify rule| A
    D["Technical design"] -.->|Fix contract| S
    D -.->|Clarify rule| A
    I["Development"] -.->|Revise<br/>algorithm| D
    I -.->|Revise after<br/>demo| I
    V["Verification and documentation"] -.->|Fix implementation| I
    T["Technical review"] -.->|Fix contract| S
    T -.->|Fix implementation| I
    T -.->|Extend verification| V
    P["Product review"] -.->|Fix implementation| I
    P -.->|Change<br/>interaction| U
    P -.->|Clarify rule| A
    P -.->|Extend verification| V
```

If you discover the problem later, even during handoff, use the [root cause table](#rework-transitions-by-cause) to go directly to the appropriate stage. After the fix, repeat only the affected stages of the main workflow. Keep earlier decisions that still apply. Assign a new independent reviewer to each part that needs another review.

## Waiting for a decision and reopening a task

```mermaid
flowchart TD
    X["Any active stage"] -->|Request decision| W["Awaiting CEO decision"]
    W -->|Confirm previous outcome| Y["Interrupted stage"]
    W -.->|Change feature criterion| A["Requirements analysis"]
    W -.->|Clarify failure condition| B["Defect analysis"]
    W -.->|Clarify question| H["Hypothesis testing"]
```

- **Request a decision.** Move a task to “Awaiting CEO decision” only if [checking the proposal against the requirements](agent-team.md#how-to-escalate-an-open-product-question) shows that a new product choice is needed and the CEO has not delegated that specific question to the PO. Record the original stage and the question. The PO shows the CEO two outcomes for the same example and makes a recommendation. Only dependent work waits. “Continue” leaves the decision pending.
- **Receive an answer.** The PO records the decision. All affected PMs relay it to agents with related tasks and check which results are outdated. If the expected outcome stays the same, resume the interrupted stage. If it changes, choose a transition by task type. After clarifying the same scenario, you can [assign the revision to the previous contributor](agent-team.md#revisions-and-new-assignments).

### After task completion

```mermaid
flowchart TD
    Z["Feature complete"] -->|Register new defect| F["Bug fix linked to feature"]
    Z -->|Identify new request| B["New feature in backlog"]
    D["Bug fix complete"] -.->|Reopen same defect| A["Defect analysis"]
```

If the defect recurs, keep the bug fix ID and feature link. Attach new steps to reproduce it and check which transitions are blocked again. For a new requirement, the PO adds a separate linked feature to the backlog. The original feature remains complete.

### Example of sending a task back

In [NAV-7](#registering-a-bug-fix), criterion C2 requires the list to retain the selected filter. The pseudocode does so, but the PM’s independent product reviewer reproduces a filter reset on Android in E3. The PM links bug fix NAV-8 to feature NAV-7 and moves the still-open feature from product review back to development. On NAV-8, the “Fix implementation” transition takes the bug fix straight from defect analysis to development. After the fix, rerun E3 and repeat the affected reviews on the new build.
