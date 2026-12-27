# From product decision to verification

Use [Jira-flow](jira-flow.md) to choose the task type, links, owner, and transition. The sections below describe the work within each stage. For a confirmed bug, first [link the bug fix to the feature](jira-flow.md#registering-a-bug-fix). If research reveals a defect, keep the research conclusion and include it in the linked bug fix.

When working independently, communicate directly with the user. On a team, go through the PO whenever an instruction says to “show the user” or “ask the CEO”. Contributors immediately send each [question with a proposal and an example](agent-team.md#how-to-escalate-an-open-product-question) to their manager. Managers check proposals against the requirements and pass on only unresolved questions. Demos go through the manager to the PO. The PO records the decision and its basis. The PM [relays the decision to every agent with a related task](agent-team.md#how-to-share-a-decision).

## Restore project context

For a new feature, first record the goal, scope, criteria, and BDD examples. Then prepare the project and module READMEs. For existing work, follow links from the README to the relevant area. If the user clarifies a decision, compare the old and new outcomes for the same input. Update the record of that decision and identify its consumers.

When the user asks you to “continue” after a break, recover the agreed goal, the last verified result, the unfinished step, and any unanswered questions. Compare the agents’ notes with the user’s request. Resume the next unfinished part within the agreed scope. If only new team proposals remain, show them separately and finish reporting the completed work. Adding an item to your own plan does not authorize you to expand the scope.

Preserve the project’s established structure. If none exists yet, use the following paths.

| Document | What to look for and update |
|---|---|
| `README.md` | Product purpose, entry points, embedded screenshots of the working result, and links to the requirements, features, and modules. Show where to resume work. |
| `docs/requirements.md` | User journey, constraints, agreed rules, open questions, and BDD examples with stable identifiers. |
| `<module>/README.md` | Owners of data and decisions, operations and their guarantees, consumers, and links to related components. |
| `docs/features/<feature>.md` | [Feature guide](../assets/feature-template.md) with screenshots, an entry point to the API reference, pseudocode, dependencies, a walkthrough, and the current status. |

Keep each fact with its owner. Elsewhere, use a relative link to the relevant section. Mark a proposed operation as pending implementation. When resuming, check whether contracts still apply and which version of the behavior was last verified.

The PO restores the shared context and [team chart](agent-team.md#save-the-team-chart-in-the-working-project). Each PM checks the stages of their tasks and the related decisions. Keep decisions, steps to reproduce the result, and expected outcomes in the project documents. Store assignments, run statuses, and [review materials](agent-team.md#review-materials) locally. Make sure readers can repeat the check from a clean copy of the repository.

## Record the expectation first

Take one criterion, a specific initial state, and one action. Identify the visible result and the relevant state after the operation. Check boundary cases and overlapping conditions. For which input would two plausible solutions give different answers? Which part of the Then step would distinguish them?

If there is no agreed rule and the choice changes the outcome for the user, describe both outcomes for the same input and [identify who decides](agent-team.md#decision-boundaries). Keep the confirmed part of the scenario and specify what depends on the answer. Neither an existing test nor a convenient implementation is enough to confirm a product hypothesis.

## Document business logic with DDD

Before implementing a rule change, describe the business operation in the feature document separately from screen transitions, network calls, and storage. Identify the decision owner, input, state, invariant, and possible outcomes. Show the order of checks, significant boundaries, state changes, and the reason for each return. In comments on the branches, explain why they differ and cite the criterion and example. Another person must be able to work out the outcome from this description without consulting Kotlin code or the expected result in the BDD example.

Write each operation as a separate `FUNCTION name(inputs) ... END FUNCTION` block. Use assignment `←` for calculations, `IF ... THEN ... ELSE ... END IF` for decisions, and `FOR EACH ... DO ... END FOR` when you need to iterate over a collection. Specify the exact exit condition and a `RETURN` for each outcome. Define values before reading them. State what changes in place and what gets copied. If a helper operation makes a business decision, explain its algorithm or link to its existing contract.

A user journey, a list of calls, or a phrase such as “check constraints” leaves the decision to the reader. Verify that a reader can evaluate every condition and compute the result by hand for a specific input. Explain in a comment why the steps occur in this order and how that affects the result.

Link operations to specific contract sections in the step descriptions or in a table. If an experiment reveals a new constraint that affects the result, revisit the criterion, example, and pseudocode before introducing it. When analyzing existing code, clearly label any description reconstructed from the implementation.

Open every link. Identify the provider, the required guarantee, and how the consumer uses it. For different outcomes, compare the data the consumer receives. If the consumer cannot distinguish its inputs, identify the missing information and the owner who can provide it. Distinguish calling an operation, owning a contract, and importing a type. A backlink in documentation alone creates no build dependency.

Follow the branches using the Given and When steps and compare the computed result with the recorded Then step. For interacting rules, the [PM checks the combined case with the PO](agent-team.md#when-to-check-in). Before implementation, show the user a short commented excerpt of the pseudocode, the input, and the result of the walkthrough directly in the message. Link to the full document. Report a manual walkthrough separately from running code. If the agreed rule is unambiguous, continue without waiting for approval.

### Mirror stroke

In this example, a mosaic editor has five cells numbered 1 through 5. The `paint` operation in the `:paint:rules` module decides whether a cell and its mirror image can be painted. The screen receives the complete result.

```text
FUNCTION paint(strip, position, color)
    // A set counts the center once. C2 · E2
    targets ← {position, 6 − position}
    // A lock on any target blocks the entire stroke before the first write. C3 · E3, E4
    FOR EACH i IN targets DO
        IF strip[i].protected THEN
            RETURN Blocked
        END IF
    END FOR

    // The number of targets can differ from the number of changes. C1 · E1
    result ← DEEP_COPY(strip)
    changed ← ∅
    FOR EACH i IN targets DO
        IF strip[i].color ≠ color THEN
            result[i].color ← color
            changed ← changed ∪ {i}
        END IF
    END FOR
    RETURN Applied(result, targets, changed)
END FUNCTION
```

Start the manual walkthrough with a white strip and a different color selected. In E1, tapping cell 2 changes only cells 2 and 4. In E2, tapping the unlocked center gives one target and one change. In E3, cell 4 is locked when the user taps cell 2. The operation returns `Blocked`, all five cells stay white, and the screen shows the reason and zero changes. Checking only cell 4 would miss an erroneous change to cell 2.

In E4, C2 and C3 apply together. With `position = 3`, we get `targets = {3}`, then find that `strip[3].protected = true`. The operation returns `Blocked` before copying the strip. The strip stays white, and the screen shows zero changes and the reason for rejection. This matches E4. Returning success early for the center would fail this example.

If the meaning of the counter is undefined, ask the decision maker, “Cell 2 already has the selected color and cell 4 is still white. After a tap on cell 2, both cells have the selected color. Should the counter show two targets or one change?” Check both sets while waiting. Defer only the choice of which value to display in this case.

## How to choose the next step

After each change, compare the expected and observed results. Find the first decision that conflicts with the rule or evidence behind it. If several causes are plausible, choose a check that distinguishes them.

| Observation | Local action |
|---|---|
| The expected outcome is undefined or two rules conflict | Route the question [according to the decision rules](agent-team.md#decision-boundaries). After the answer, update the criterion and dependent examples. |
| The rule is clear, but an example misrepresents it or misses a combination | Refine the BDD example. Check related branches and verification steps. |
| The example is unambiguous, but the pseudocode gives a different result | Correct the specific decision in the DDD pseudocode. Repeat the example and check adjacent branches. |
| A component does not guarantee the necessary behavior | Check usage and the contract with the owner. Find consumers through links and code. |
| The test and example express different expectations | Compare the test data, action, and assertions with the BDD example. |
| The test reproduces the agreed example, but the result is wrong | Locate the error in the business logic, data, presentation, or the connections between them. |
| Repeating the same edit explained nothing | Reconsider the hypothesis, request the missing information, or run a different experiment. |

If the chosen approach violates a confirmed constraint, record why you rejected it. Try a different implementation of the same operation and check it against the original example. Extend the review to neighboring components when their guarantees change.

## Implementation and verification

Implement the agreed rule in Kotlin. Connect the necessary implementations in the data and presentation layers. Verify the result through the usual entry point. For parts that are still changing, build the project, run suitable existing checks, walk through the scenario manually, and show a demo. State what you observed with test doubles and what you reproduced with the real implementation. Keep the project’s existing checks. Do not remove or disable them to comply with a new policy.

### When to add an automated test

After implementation, add a test only when all three conditions hold.

1. The team has agreed on the rule in the business core. Its input and observable outcome are stable enough for the check to remain useful through upcoming changes. Replacing the UI, storage, or transport would leave the rule intact. Placing code in `domain` or `shared` alone guarantees nothing.
2. There is a specific risk of a significant error, such as a double charge, an incorrect calculation, or a failure to give a blocking rule precedence. You can check the expectation through the core’s contract without specifying internal calls.
3. Existing checks miss this risk. First see whether refining an existing test example would suffice.

Choose the smallest example that distinguishes the outcomes. Do not create a test for every branch, class, BDD row, or edit. If any condition is missing, add no tests. The absence of a new test is not a defect in itself. Do not write automated tests, including screenshot or one-off tests, for experimental rules, code about to be rewritten, Compose, ViewModel, screen reducers, navigation, DI, DTOs, DAOs, SDKs, network adapters, or temporary stubs.

In the [mosaic example](#mirror-stroke), a single call to `paint` in E3 checks for a partial stroke when the mirror cell is locked. If existing checks miss this case, verify that the operation rejects the stroke and leaves the entire strip unchanged. The question about the counter remains open. If you move a button, just open the screen, apply a stroke, and update the screenshot.

## Business layer documentation

For the same input, compare the pseudocode, the actual call, and the description in the generated HTML. If a reader cannot predict the result from the documentation, expand the contract. If the result differs from the criterion, fix the cause and repeat the check. Follow the [documentation guide](documentation.md) to build and deliver the reference.

The following KDoc and signature describe [the same rule](#mirror-stroke). All types belong to the rules module.

```kotlin
/**
 * Paints the selected cell and its mirror image in one stroke.
 *
 * The center counts as one target. A lock on any target blocks the entire stroke.
 * Repeating the same color on an unlocked pair leaves [Applied.changed] empty.
 *
 * @param strip the original strip. Its colors stay unchanged regardless of the outcome.
 * @param position the selected cell’s position from left to right, from 1 to 5.
 * @param color the color to apply to both targets.
 * @return [Applied] with a new strip, or [Blocked] if at least one target is locked.
 * @throws IllegalArgumentException if [position] is out of range.
 */
fun paint(strip: Strip, position: Int, color: Color): PaintResult
```

Show a call for position 2 in the guide and explain what happens when cell 4 is locked. Include a screenshot of the result showing the entire strip. For a library without a screen, show the example in the generated reference.

## Demo

As soon as the first agreed end-to-end scenario works, show it to the user before final packaging. Provide access to the demo and explain how to repeat the example. Identify the input, observed result, and limits of verification. Ask whether the result fits the user’s real scenario. If the answer changes a rule, show the options using the same example. Show an updated example if the result changes significantly.

The PM runs the [Funnel](agent-team.md#funnel) during an interactive demo. Keep the participant’s unprompted feedback separate from the user’s answer.

Continue independent checks while the user looks at the demo. The demo itself requires no pause or approval. An open product choice blocks only the work that depends on it. Respect explicit user preferences for feedback.

## Deliverables

For every completed task, deliver a result the recipient can open, run, or verify. Match the deliverable to the work itself, including individual assignments, research, and bug fixes.

| Completed work | What to deliver |
|---|---|
| Requirements analysis | A requirements specification with criteria, BDD examples, and open questions. |
| Research | A conclusion with observations, the verification method, and limitations. |
| UX | A scenario with actions, interface states, and responses to errors. |
| Design | A diagram of modules and contracts or a description of operations with the rationale for decisions. |
| Developing or fixing an Android app | The APK containing the change, the build variant, and a short verification scenario. |
| Library development | A library build in the project’s usual format and an example call. |
| Product documentation for a Kotlin feature | A [verified ZIP of the Dokka reference](documentation.md#build-and-deliver-the-dokka-reference) and a link to the guide. |
| Review | A conclusion and evidence for each criterion in chat or in the PR description. [Internal reports](agent-team.md#review-materials) stay local. |

Link directly to each file you prepared and identify what to check in it. For work without edits, the analysis or diagram in chat is the result. If you could not produce a deliverable, state what is missing, why, and what you verified. Leave that part incomplete.

**Check the project README separately.** When handing over an implemented feature, open the root README and make sure [actual screenshots](documentation.md#screenshots) of the key actions and result appear directly on the page. A link to the guide alone is insufficient.

## Completion

Keep current decisions, product limitations, and open questions in the feature document. For a local change, check the affected materials. Before handing over a feature, make sure the deliverables match the verified version. Open the README with its screenshots and the operation page in the extracted Dokka archive.

Before handing over a feature, the Team Lead and PM give the same version and source materials to different reviewers for [independent technical and product reviews](agent-team.md#independent-review). The PO communicates both conclusions, the limits of verification, and the next steps in chat or in the PR description. Check that work can resume from the README without the chat history.

## Final presentation

When handing over a working product, the PO shows one complete journey from the user’s perspective. The PM provides a verified example and its limitations. Contributors provide the materials needed to reproduce it. Use concrete data from the current version.

1. Explain the goal, what to open or install, and what is needed to run it.
2. Walk through one example from input to visible result. Show what the person does, what the system does automatically, which data passes between stages, and where to find the result.
3. Explain how to repeat the example and recognize success. Link to the [deliverables](#deliverables) and README with screenshots, and give the rebuild command. If there are multiple modes, explain when and how to switch between them.
4. Show a significant boundary case, a refusal, and how the user can recover. Distinguish observations from expectations and plans. Then report the acceptance results.

Use Markdown by default. A chat response is enough for a short example. For a complex path, put the presentation in a `.md` guide with actual screenshots and give a direct link. Avoid duplicating an existing guide. Create PowerPoint or other slides only if the user explicitly requests them. Check that a person can repeat the path without the chat history. An early demo requesting feedback remains a separate stage.
