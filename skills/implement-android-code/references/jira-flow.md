# Jira workflows for project tasks

The PO maintains the product backlog, [team chart](agent-team.md#save-the-team-chart-in-the-working-project), and [shared design research](agent-team.md#design-handoff-from-po-to-pm). For all other tasks, the responsible PM tracks status and dependencies. For each transition, the PM reports the task ID, previous status, action, rationale, new status, and task owner to the PO. Keep the task ID when reassigning work or sending it back for revision.

In the diagrams, rectangles represent workflow stages, diamonds separate or combine checks, and arrow labels name the transitions. Choose the workflow for a [bug fix](#bug-fix-workflow), [research task](#research-workflow), or [feature](#main-feature-workflow). For a small, isolated change, follow only the stages it affects. For analysis or discussion, a diagram in chat is sufficient. [Glossary](glossary.md#working-on-a-task)

<a name="типы-задач"></a>

## Task types

Select one type based on the expected outcome. To complete each task, provide [its deliverable](feature-workflow.md#deliverables). Include the task ID in every [assignment](glossary.md#working-on-a-task), including work on individual platforms and independent reviews.

| Type | When to choose it | Completion criteria |
|---|---|---|
| Feature | Introduce or change user-visible behavior | Verify the acceptance criteria and BDD scenarios. Both [reviews](agent-team.md#independent-review) must cover the current version. |
| Bug fix | The observed outcome violates the feature’s agreed behavior | Link the fix directly to the feature. Reproduce the defect before the fix, then check the same case and any affected scenarios after the fix. |
| Research | A decision requires a verifiable answer to a question | Record the question, method, observations, conclusion, and limitations. Distinguish the recommendation from the decision actually made. |

**Every bug fix needs a direct `fixes` link to the affected feature.** This includes defects found during demos and reviews. [If the feature has no ticket](#registering-a-bug-fix), identify the scenario that failed and the source of the expected behavior.

<a name="связи-задач"></a>

## Task links

The PM sends both task IDs, the link type, and the rationale to the PO for recording. Read each link from left to right. You must be able to find both incoming and outgoing links from each ticket. The reverse view of the same link requires no second entry.

| Link | From → to | Rule |
|---|---|---|
| `fixes` | Bug fix → Feature | Required when registering the bug. Identify the violated criterion or confirmed scenario. A feature can have several bug fixes. |
| `investigates` | Research → Feature or bug fix | Identify the question that affects the decision in each linked task. Research can start independently. Link any resulting task to the research. |
| `blocks` | Any type → any type | Identify the specific transition blocked on the target task and what would unblock it. Continue independent work. The PM lifts the block after verifying that the condition has been met. |
| `relates to` | Any two tasks | A symmetric link for shared context, such as two features that share state. This link leaves both statuses unchanged and imposes no order. |

Two tasks can have multiple link types. Verify that both tasks exist and that the link direction is valid for their types. Reject self-links, duplicates, and cycles of `blocks` links. Transfer active links before moving a ticket, merging tickets, or changing a ticket’s type. Keep the link to the feature after closing a bug fix. When a decision changes, [notify everyone working on a related task](agent-team.md#how-to-share-a-decision).

```mermaid
flowchart LR
    R["NAV-9 · Research · Cause of the filter reset"] -->|investigates| B["NAV-8 · Bug fix · Filter reset"]
    B -->|fixes C2| F["NAV-7 · Feature · Return to the list"]
    B -->|blocks handoff| F
```

`NAV-8` blocks handoff of `NAV-7` until the check for returning to the list passes. The `fixes` link remains after the block is lifted. Research on `NAV-9` can proceed in parallel.

<a name="регистрация-багфикса"></a>

## Registering a bug fix

**Link a bug fix to a feature as soon as you register it.** If the feature has a ticket, use its ID. Otherwise, assign the feature a local ID and record the action, the agreed expectation, and its source in the same entry. Do not reconstruct the requirements history or wait for a ticket to be created in an external system.

> A user reports that the app resets the selected filter when they return to the list. The filter should remain selected.
>
> ```text
> NAV-7 · Feature · Return to the list · preserve the selected filter · source — user message · Verification and documentation
> NAV-8 · Bug fix · Filter resets on Android · Defect analysis
> NAV-8 → fixes → NAV-7 · Selected “Favorites”, opened a detail screen, returned to the list, and saw “All”
> NAV-8 → blocks → NAV-7 · Hold handoff until the filter check passes on the fixed build
> ```

- **If the outcome is in dispute**, reproduce the issue and continue any investigation that can proceed independently. Seek clarification through the PO only for the rule that is unknown. Track the work as research while it is unclear whether the behavior is a defect. Do not invent a feature or an expected outcome.
- **If the defect is already known**, update the open bug fix or [reopen the existing one](#after-task-completion) with the same ID. Create a separate bug fix for an independent cause. If you later find the original feature ticket, point the existing link to it in place of the local entry.
- **If the defect violates an acceptance criterion for the current delivery**, add a `blocks` link for that handoff. If the feature has already been handed off, leave its status unchanged. Track the fix through its own workflow.

<a name="процесс-багфикса"></a>

## Bug fix workflow

Reproduce the failure, then use the [rework table](#rework-transitions-by-cause) to choose the stage that addresses the cause. If the algorithm is correct and the code diverges from it, go directly to development. If the defect originated earlier, fix it at that stage and repeat only the affected downstream steps before verifying the fix. For interaction or mockup changes, follow [screen design and review](agent-team.md#screen-design-and-review).

```mermaid
flowchart TD
    B["Bug fix in backlog"] -->|Reproduce| A["Defect analysis"]
    A -->|Clarify<br/>rule| R["Requirements<br/>analysis"]
    A -->|Change interaction<br/>or fix mockup| G{"Foundation accepted?"}
    G -->|No| O["Research · PO’s designer<br/>Grid and design system source"]
    O -->|PO hands over foundation| L
    G -->|Yes| L
    A -->|Fix<br/>contract| S["Architecture"]
    A -->|Revise<br/>algorithm| D["Technical design"]
    A -->|Fix<br/>implementation| I["Development"]
    A -->|Extend<br/>verification| M["Verification and<br/>documentation"]
    R -->|Apply<br/>rule| V["Fix verification"]
    subgraph PD["Screen design and review"]
        L["Selected designer<br/>Mockup and design system"] -->|Walk through scenario| U["Designer’s self-review"]
        L -->|Share same mockup| E["Business analyst<br/>Feasibility and requirements"]
        U -->|Check user journey| Q{"Both checks cover<br/>the same version"}
        E -->|Check against requirements| Q
        Q -->|Discuss findings| H{"Acceptance by PM,<br/>designer, and analyst"}
    end
    H -->|Accept mockup and update app| I
    H -->|Accept mockup-only fix| V
    H -.->|Return to designer| L
    S -->|Update<br/>consumers| V
    D -->|Implement<br/>algorithm| V
    I -->|Submit<br/>fix| V
    M -->|Prepare<br/>example| V
    V -.->|Repeat<br/>analysis| A
    V -->|Confirm<br/>scenario| Z["Bug fix complete"]
```

Verify the feature link, affected version, reproduction steps, expected behavior, and actual behavior. Repeat those steps and check all affected scenarios on the fixed build. For an intermittent failure, describe the conditions under which you retried and what remains unverified. If you find a discrepancy, return the same bug fix to defect analysis. Once the fix is verified, remove only the `blocks` link for this defect, keep the `fixes` link, and check for other blockers. Repeat any affected reviews before handing over a feature that is still open.

<a name="таблица-возвратов"></a>

### Rework transitions by cause

Use the same table when [sending a feature back](#sending-tasks-back-for-rework). Only the selected task changes status. Linked tasks stay in their current states.

| Cause | Transition → stage | Who fixes what |
|---|---|---|
| A condition is missing from the requirements or a BDD example is missing | Clarify rule → Requirements analysis | The analyst clarifies the criterion and example. The PM checks comparison cases that differ in just one condition. |
| The rule is correct, but the action or feedback makes the scenario hard to complete | Change interaction → Design | The designer shows the corrected feedback on the current or a new mockup and tries the scenario. The analyst checks that version against requirements. Together with the PM, they decide whether to accept the change. |
| The mockup conflicts with the design system | Fix mockup → Design | The designer corrects the screen or component. Repeat both checks and joint acceptance on the updated mockup. If the foundation is at fault, the PM returns it to the PO. |
| A contract omits information a consumer needs | Fix contract → Architecture | When a module boundary changes, the architect clarifies responsibilities. When only the contract changes, the developer independently updates it and all consumers, and the TL checks the result. |
| The contract is sufficient, but the algorithm is wrong | Revise algorithm → Technical design | The TL and developer trace the pseudocode again by hand. |
| The algorithm is correct but the app behaves differently | Fix implementation → Development | The developer fixes the code and repeats the original case. |
| A check cannot be reproduced, a screenshot is outdated, or KDoc is incomplete | Extend verification → Verification and documentation | The assignee updates the materials and identifies the verified version. |

<a name="процесс-исследования"></a>

## Research workflow

```mermaid
flowchart TD
    R["Research in backlog"] -->|Pose question| H["Hypothesis testing"]
    H -->|Present observations| C["Evaluate the conclusion"]
    C -.->|Refine hypothesis| H
    C -->|Record conclusion| D["Research complete"]
```

Use `Research` when the PO asks a designer to choose or revise the shared grid and design system source. Check the proposed layout against the project’s requirements. Record the findings and limitations, then [hand the wireframe and source to the PMs](agent-team.md#design-handoff-from-po-to-pm). Keep the same research ID for revisions.

Research ends with a conclusion, which may disprove the hypothesis. Record any resulting behavior change or fix as a separate linked task. Before implementation, identify the original assignment or [approved decision](agent-team.md#decision-boundaries) that authorizes the work.

<a name="основной-процесс-фичи"></a>

## Main feature workflow

```mermaid
flowchart TD
    B["Backlog · PO"] -->|Start work| A["Requirements analysis · analyst"]
    A -->|No UI change| S["Architecture · architect"]
    A -->|New foundation needed| O["Research · PO’s designer<br/>Grid and design system source"]
    O -->|PO hands over foundation| L
    A -->|Foundation already accepted| L
    subgraph PD["Screen design and review"]
        L["Selected designer<br/>Mockup and design system"] -->|Walk through scenario| U["Designer’s self-review"]
        L -->|Share same mockup| E["Business analyst<br/>Feasibility and requirements"]
        U -->|Check user journey| Q{"Both checks cover<br/>the same version"}
        E -->|Check against requirements| Q
        Q -->|Discuss findings| H{"Acceptance by PM,<br/>designer, and analyst"}
    end
    H -->|Accept mockup| S
    S -->|Hand over contracts| D["Technical design · TL"]
    D -->|Check algorithm against BDD| I["Development · assignee"]
    I -->|Submit build| V["Verification and documentation"]
    V -->|Start review| F{"Two reviews"}
    F -->|Check implementation| T["Technical review · TL’s team"]
    F -->|Check product| P["Product review · PM’s team"]
    T -->|Confirm implementation| J{"Both assessments available"}
    P -->|Confirm scenario| J
    J -->|Check version| R["Ready for handoff · PO"]
    R -->|Present result| Z["Done"]
```

| Workflow stage | Who hands off the work and under what conditions |
|---|---|
| Backlog | The PO sets out the value, scope, and priority based on the CEO’s decisions. The PM identifies contributors and links related tasks. |
| Requirements analysis | The PM gives the analyst the [Grill Me questions and answers](grill-me.md). The analyst links decisions to acceptance criteria and BDD scenarios and records open questions. The PM checks how the conditions interact. If the UI is unchanged, go directly to the architect. |
| [Research](#research-workflow) | The PO shares the existing wireframe and design system source or assigns a designer to research them. While open, this research blocks other design work, including revisions. |
| [Screen design and review](agent-team.md#screen-design-and-review) | The PM [chooses one designer](agent-team.md#choose-a-designer). The designer creates the mockup and walks through the user journey. The business analyst checks feasibility and compliance with requirements. Together with the PM, they accept the mockup or request revisions. The PM records the [decision and supporting checks](feature-workflow.md#deliverables). |
| Architecture | The architect maps each acceptance criterion to an operation, its owner, its contract, and its consumers. |
| Technical design | The TL identifies the operations and dependencies. The developer writes [pseudocode](feature-workflow.md#ddd--describe-how-the-business-layer-makes-the-decision) for new or changed business rules. The PM checks how the rules interact. Before implementation, show a manual walkthrough of the BDD scenarios to the user through the PO. For unchanged rules, verify the existing contract. |
| Development | The assignee connects the required layers and reproduces the result through the normal entry point. |
| Verification and documentation | The team verifies the scenario, checks for regressions, and checks the affected materials. It verifies the deliverables and the screenshots in the project README. Before independent review, the Team Lead [personally checks the solution](agent-team.md#how-the-team-lead-checks-a-solution) and sends it back for revision if needed. The PM records which version both independent reviewers will check. |
| Technical review and product review | [The TL and the PM responsible for the task](agent-team.md#independent-review) each start one independent review agent on their own team. The PM verifies that both reviews cover the same version and that no blockers remain for handoff. |
| Ready for handoff | The PO checks the result against the goal, shows how to reproduce the scenario, and shares both reviewers’ findings and any limitations. If a discrepancy is found, the PM sends the task back to the stage that can address the cause. |

**Demo feedback.** As soon as the first scenario works, [show it to the CEO](feature-workflow.md#demo) and run the [Funnel usability check](agent-team.md#funnel). Feedback alone leaves the task’s status unchanged. For a confirmed defect, the PM [registers a bug fix](#registering-a-bug-fix). Use “Revise after demo” while the feature is in development and “Fix implementation” once it reaches verification. If the product rule changes, [relay the decision](agent-team.md#how-to-share-a-decision) and return the feature to requirements analysis.

<a name="возвраты"></a>

## Sending tasks back for rework

A dotted arrow sends a task back to an earlier stage or starts another pass through the current stage. [Identify the cause](#rework-transitions-by-cause) by locating the first point where the result diverges from the expected behavior. The PM records the cause and a concrete example. The relevant manager assigns the revision. If the expected behavior is unclear, first establish [who can decide](agent-team.md#decision-boundaries).

```mermaid
flowchart TD
    L["Design"] -.->|Clarify rule| A["Requirements analysis"]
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
    P -.->|Change<br/>interaction| L
    P -.->|Fix mockup| L
    H["Acceptance by PM,<br/>designer, and analyst"] -.->|Return to designer| L
    H -.->|Clarify rule| A
    L -.->|Revise grid or source| O["Reopen research · PO’s designer"]
    P -.->|Clarify rule| A
    P -.->|Extend verification| V
```

If you discover the cause at a later stage, even during handoff, use the [rework table](#rework-transitions-by-cause) to select the transition that addresses it directly. After the fix, repeat the affected stages of the main workflow. Keep earlier decisions that still apply. Assign a new independent reviewer to each part that needs another review.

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

<a name="после-завершения-задачи"></a>

### After task completion

```mermaid
flowchart TD
    Z["Feature complete"] -->|Register new defect| F["Bug fix linked to feature"]
    Z -->|Identify new request| B["New feature in backlog"]
    D["Bug fix complete"] -.->|Reopen same defect| A["Defect analysis"]
```

If the defect recurs, keep the bug fix ID and feature link. Attach new reproduction steps and check which transitions are blocked again. For a new requirement, the PO adds a separate linked feature to the backlog. The original feature remains complete.

### Example of sending a task back

In [`NAV-7`](#registering-a-bug-fix), criterion `C2` requires the list to retain the selected filter. The pseudocode meets the criterion, but an agent on the PM’s team discovers that the filter resets on Android while checking `E3`. The PM links bug fix `NAV-8` to feature `NAV-7` and returns the open feature from product review to development. On `NAV-8`, the “Fix implementation” transition takes the bug fix directly from defect analysis to development. After the fix, rerun `E3` and repeat the affected reviews on the new build.
