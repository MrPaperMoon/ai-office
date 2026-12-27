# Task workflows in Jira-flow

The PO manages the product backlog and [shared team chart](agent-team.md#save-the-team-chart-in-the-working-project). The responsible PM tracks task status and dependencies. At each transition, the PM sends the PO the task ID, previous stage, action, rationale, new stage, and assignee. Keep the ID when sending work back or changing assignees.

In the diagrams, rectangles represent stages, diamonds split or join checks, and arrows carry transition names. Choose the [bug fix](#bug-fix-workflow), [research](#research-workflow), or [feature](#main-feature-workflow) workflow. For a local change, go through only the affected stages. For analysis and discussion, a diagram in chat is enough. [Glossary](glossary.md#working-on-a-task)

## Task types

Choose one type based on the expected outcome. To complete each task, provide [its deliverable](feature-workflow.md#deliverables). Include the task ID in every [assignment](glossary.md#working-on-a-task), including work on different platforms and independent checks.

| Type | When to choose it | Completion criteria |
|---|---|---|
| Feature | The user gets new or changed behavior | The team has verified the criteria and BDD examples, and both [review](agent-team.md#independent-review) conclusions are current |
| Bug fix | The observed result violates the agreed behavior of a feature | The bug fix links directly to the feature. The team has reproduced the problem before the fix and checked the same case and affected scenarios after the fix. |
| Research | A decision requires a verifiable answer to a question | The record includes the question, method, observations, conclusion, and limitations. It distinguishes a recommendation from an approved decision. |

**Every bug fix must link directly to the corresponding feature through “fixes”.** This includes bugs found in demos and reviews. [If there is no feature ticket](#registering-a-bug-fix), naming the affected scenario and its source is enough to identify the feature.

## Task links

The PM gives the PO both IDs, the link type, and the rationale to record. Read the direction from left to right. Each ticket must let you find both incoming and outgoing links. Viewing a link in reverse requires no second record.

| Link | From → to | Rule |
|---|---|---|
| Fixes | Bug fix → Feature | Required as soon as the bug is registered. Identify the violated criterion or confirmed scenario. A feature can have several bug fixes. |
| Investigates | Research → Feature or Bug fix | Identify the question that affects the decision in each linked task. Research can start independently. Link any resulting task to the research. |
| Blocks | Any type → any type | Specify the exact transition the target task cannot make and the condition for unblocking it. Continue independent work. The PM removes the block after verifying the condition. |
| Relates to | Any two tasks | A symmetric link for shared context, such as two features that share state. The link alone leaves the status unchanged and imposes no order. |

You can combine links. Verify that both tasks exist and check their types and the direction of the link. Prevent self-links, duplicate links, and cycles of blocking dependencies. Before changing a ticket’s type, moving it, or merging it with another ticket, transfer its active links. A bug fix must stay linked to a feature even after closure. When a decision changes, [notify all affected contributors](agent-team.md#how-to-share-a-decision).

```mermaid
flowchart LR
    R["NAV-9 · Research why the filter resets"] -->|investigates| B["NAV-8 · Fix the filter reset"]
    B -->|fixes C2| F["NAV-7 · Return to the list"]
    B -->|blocks handoff| F
```

NAV-8 blocks handoff of NAV-7 until the check for returning to the list passes. The “fixes” link remains after the block is removed. Research task NAV-9 can run in parallel.

## Registering a bug fix

**Link a bug fix to a feature as soon as you register it.** If the feature has a ticket, use its ID. Otherwise, give the feature a local ID and include the action, the confirmed expectation, and its source in the same record. Do not reconstruct the history of the requirements or wait for an external ticket.

> The user reported that returning to the list resets the selected filter. The selection must be preserved.
>
> `NAV-7 · Feature · Return to list · preserve the filter · source — user message`
>
> `NAV-8 · Bug fix · fixes → NAV-7 · Android · selected “Favorites”, opened a details screen, returned, and saw “All”`

- **If the outcome is disputed**, reproduce the failure and continue any independent investigation. Ask the PO to clarify only the unknown rule. If it is unclear whether the behavior violates a rule, treat the task as research. Do not invent a feature or expected behavior.
- **If the defect is already known**, update the open bug fix or [reopen the previous one](#after-task-completion) with the same ID. An independent cause needs a separate bug fix. If an existing feature ticket turns up later, replace the local reference while preserving the link.
- **If a criterion for the current handoff is violated**, add a “blocks” link for that handoff. A feature already delivered retains its status. The bug fix follows its own workflow.

## Bug fix workflow

Reproduce the failure and use the [table of return transitions](#return-transitions-by-cause) to choose a stage. If the code differs from a correct algorithm, go straight to development. If the error arose earlier, correct it at that stage and repeat only the stages that depend on the correction before verifying the fix.

```mermaid
flowchart TD
    B["Bug fix in backlog"] -->|Reproduce| A["Defect analysis"]
    A -->|Clarify<br/>rule| R["Requirements<br/>analysis"]
    A -->|Change<br/>interaction| U["UX"]
    A -->|Fix<br/>contract| S["Architecture"]
    A -->|Revise<br/>algorithm| D["Design"]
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

Check the feature link, version, steps, and expected and actual outcomes. Repeat the original example and affected scenarios on the fixed version. For an intermittent failure, describe the conditions under which you repeated the check and the limits of what you could verify. If the result still differs, send the same bug fix back to defect analysis. Once you confirm the fix, remove the block associated with this defect, keep the “fixes” link, and check for remaining blocks. Repeat affected reviews before handing over an open feature.

### Return transitions by cause

This table also applies when [sending a feature back](#sending-work-back). A transition changes the stage of only the selected task. Related tasks retain their statuses.

| Cause | Transition → stage | Who fixes what |
|---|---|---|
| A condition is missing from the requirements or a BDD example is missing | Clarify rule → Requirements analysis | The analyst clarifies the criterion and example. The PM checks related cases. |
| The rule is correct, but the action or feedback makes the scenario hard to complete | Change interaction → UX | The designer changes the action or feedback and checks the user journey against the BDD examples. |
| A contract omits information a consumer needs | Fix contract → Architecture | When a module boundary changes, the architect clarifies responsibilities. When only the contract changes, the developer independently updates it and all consumers, and the TL checks the result. |
| The contract is sufficient, but the algorithm is wrong | Revise algorithm → Design | The TL and developer walk through the pseudocode by hand again. |
| The algorithm is correct but the app behaves differently | Fix implementation → Development | The developer fixes the code and repeats the original case. |
| A check cannot be reproduced, a screenshot is outdated, or KDoc is incomplete | Extend verification → Verification and documentation | The assignee updates the materials and identifies the verified version. |

## Research workflow

```mermaid
flowchart TD
    R["Research in backlog"] -->|Pose question| H["Hypothesis testing"]
    H -->|Present observations| C["Evaluation of the conclusion"]
    C -.->|Refine hypothesis| H
    C -->|Record conclusion| D["Research complete"]
```

Research ends with a conclusion, which may disprove the hypothesis. Create a separate linked task for any new behavior or fix that follows from the research. Before moving to implementation, identify what authorizes that work in the original assignment or an [approved decision](agent-team.md#decision-boundaries).

## Main feature workflow

```mermaid
flowchart TD
    B["Backlog · PO"] -->|Start work| A["Requirements analysis · analyst"]
    A -->|Describe interaction| U["UX · designer"]
    A -->|Keep existing UX| S["Architecture · architect"]
    U -->|Hand over scenario| S
    S -->|Hand over contracts| D["Design · TL"]
    D -->|Check algorithm against BDD| I["Development · assignee"]
    I -->|Hand over build| V["Verification and documentation"]
    V -->|Start review| F{"Two checks"}
    F -->|Check implementation| T["Technical review · TL branch"]
    F -->|Check product| P["Product review · PM branch"]
    T -->|Confirm implementation| J{"Both conclusions"}
    P -->|Confirm scenario| J
    J -->|Check version| R["Ready for handoff · PO"]
    R -->|Present result| Z["Done"]
```

| Process | Who hands off the result and under what conditions |
|---|---|
| Task selection | The PO states the value, scope, and priority based on the CEO’s decisions. The PM identifies contributors and task links. |
| Requirements analysis | The analyst links criteria to BDD examples. The PM checks conditions that can apply together. Changes to the interaction require UX design. If behavior stays the same, “Keep existing UX” leads straight to the architect. |
| UX design | The designer describes the action, feedback, what happens while the user waits, and how the user can recover. If a new rule is needed, the designer sends the task back to analysis. |
| System design | The architect connects the criterion to the operation’s owner, contract, and consumers. |
| Technical design | The Team Lead identifies operations and dependencies. The developer describes new or changed business rules in [pseudocode](feature-workflow.md#document-business-logic-with-ddd). The PM checks how the rules interact. Before development, have the PO show a manual walkthrough of the BDD examples. For an unchanged rule, check the existing contract. |
| Implementation | The assignee connects the required layers and reproduces the result through the usual entry point. |
| Verification and documentation | The team verifies the scenario, checks for regressions, and reviews the affected materials. It checks the completed deliverables and the screenshots in the project README. Before independent review, the Team Lead [personally checks the solution](agent-team.md#how-the-team-lead-checks-a-solution) and sends it back for revision if needed. The PM records which version both independent reviewers will check. |
| Independent review | [The TL and the responsible PM](agent-team.md#independent-review) each start one independent reviewer in their own team branch. The PM checks that both conclusions apply to the same version and that nothing blocks handoff. |
| Product handoff | The PO checks the result against the goal and shows a reproducible scenario, both conclusions, and any limitations. If there is a discrepancy, the PM sends the task back to the stage where the cause can be fixed. |

**Demo feedback.** The [demo for the CEO](feature-workflow.md#demo) and the [Funnel](agent-team.md#funnel) take place as soon as the first scenario works. Feedback alone leaves the stage unchanged. If a bug is confirmed, the PM [registers a bug fix](#registering-a-bug-fix). While the feature is in development, use “Revise after demo”. Once it moves to verification, use “Fix implementation”. When a rule changes, [share the decision](agent-team.md#how-to-share-a-decision) and return the feature to requirements analysis.

## Sending work back

A dotted arrow indicates a return to a previous stage or another pass through the same stage. [Identify the cause](#return-transitions-by-cause) by finding the first deviation from the expected result. The PM records the cause and an example. The relevant branch manager assigns the revision. If the expected outcome is unknown, first find out [who decides](agent-team.md#decision-boundaries).

```mermaid
flowchart TD
    U["UX"] -.->|Clarify rule| A["Requirements analysis"]
    S["Architecture"] -.->|Clarify rule| A
    D["Design"] -.->|Fix contract| S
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

If you find the cause at a later stage, including handoff, choose the transition directly from the [table of return transitions](#return-transitions-by-cause). After the fix, repeat the affected stages of the main workflow. Keep confirmed decisions that the change does not affect. Each affected part of the review requires a new independent reviewer.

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

### Example of sending a feature back

In the [NAV-7 example](#registering-a-bug-fix), criterion C2 requires the filter to persist. The pseudocode satisfies the criterion, but an agent in the PM branch found that Android reset the filter when checking example E3. The PM links NAV-8 to NAV-7 and sends the open feature from product review back to development. For NAV-8, “Fix implementation” leads directly from defect analysis to development. After the fix, repeat E3 and the affected reviews on the new build.
