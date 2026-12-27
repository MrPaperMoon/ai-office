# From product decision to verification

Use [Jira-flow](jira-flow.md) to choose the task type, links, owner, and transition. The sections below describe the work within each stage. For a confirmed bug, first [link the bug fix to the feature](jira-flow.md#registering-a-bug-fix). If research reveals a defect, keep the research conclusion and include it in the linked bug fix.

When working independently, communicate directly with the user. On a team, go through the PO whenever an instruction says to “show the user” or “ask the CEO”. Contributors immediately send each [question with a proposal and an example](agent-team.md#how-to-escalate-an-open-product-question) to their manager. Managers check proposals against the requirements and pass on only unresolved questions. Demos go through the manager to the PO. The PO records the decision and its basis. The PM [relays the decision to every agent with a related task](agent-team.md#how-to-share-a-decision).

## Restore project context

For a new feature, start with the goal, scope, acceptance criteria, and BDD scenarios. Then prepare the project and module READMEs. For existing work, follow the README links to the affected feature. When the user clarifies a rule, compare the old and new outcomes for the same input. Update the rule where it is defined and identify everything that depends on it.

When the user asks you to “continue” after a break, recover the agreed goal, the last verified result, the unfinished step, and any unanswered questions. Compare the agents’ notes with the user’s request. Resume the next unfinished part within the agreed scope. If only new team proposals remain, show them separately and finish reporting the completed work. Adding an item to your own plan does not authorize you to expand the scope.

Preserve the project’s established structure. If none exists yet, use the following paths.

| Document | What to look for and update |
|---|---|
| `README.md` | Product purpose, entry points, embedded screenshots of the working result, and links to the requirements, features, and modules. Show where to resume work. |
| `docs/requirements.md` | User journey, constraints, agreed rules, open questions, and BDD examples with stable identifiers. |
| `<module>/README.md` | Owners of data and decisions, operations and their guarantees, consumers, and links to related components. |
| `docs/features/<feature>.md` | [Feature guide](../assets/feature-template.md) with screenshots, an entry point to the API reference, pseudocode, dependencies, a walkthrough, and the current status. |

Document each fact in one authoritative place and use relative links from other documents. Mark proposed APIs as pending implementation. When resuming work, check that the contracts still apply and establish which version of the behavior was last verified.

The PO reconstructs the shared product context and [team chart](agent-team.md#save-the-team-chart-in-the-working-project). Each PM reconciles the current status of their tasks with the decisions that affect them. Put the decisions, reproduction steps, and expected results in the project documentation. Keep assignments, agent run status, and [review materials](agent-team.md#review-materials) local. Readers must be able to repeat the verification from a clean checkout.

## Define the expected behavior first

Choose one acceptance criterion, a specific initial state, and a single action. Specify what the user should see and which state must persist after the operation. Check boundary cases and combinations of conditions. What input would cause two plausible implementations to behave differently? Which assertion in the Then step would expose the difference?

If there is no agreed rule and the choice changes the outcome for the user, describe both outcomes for the same input and [identify who decides](agent-team.md#decision-boundaries). Keep the confirmed part of the scenario and specify what depends on the answer. Neither an existing test nor a convenient implementation is enough to confirm a product hypothesis.

## DDD — describe how the business layer makes the decision

Before changing a rule, describe the business operation in the feature document. Keep it separate from navigation, network calls, and persistence. Identify the component that makes the decision, its inputs, current state, invariants, and possible outcomes. Spell out the order of checks, boundary conditions, state transitions, and reason for each return. Explain each conditional branch in a comment that points to the relevant criterion and example. A reader must be able to compute the outcome without looking at the Kotlin implementation or the expected result in the BDD scenario.

Write each operation as a separate `FUNCTION name(inputs) ... END FUNCTION` block. Use assignment `←` for calculations, `IF ... THEN ... ELSE ... END IF` for decisions, and `FOR EACH ... DO ... END FOR` when you need to iterate over a collection. Specify the exact exit condition and a `RETURN` for each outcome. Define values before reading them. State what changes in place and what gets copied. If a helper operation makes a business decision, explain its algorithm or link to its existing contract.

A user journey, a list of calls, or an instruction to “check constraints” can still leave the business decision up to the reader. Include enough detail to evaluate every condition and compute the result by hand for a concrete input. Explain in a comment why the order of the checks matters and what would change if they ran in a different order.

Link operations to specific contract sections in the step descriptions or in a table. If an experiment reveals a new constraint that affects the result, revisit the criterion, example, and pseudocode before introducing it. When analyzing existing code, clearly label any description reconstructed from the implementation.

Follow each link. Identify which component provides the operation, what it guarantees, and how the caller uses that guarantee. Compare the data the caller receives for outcomes it must distinguish. If two outcomes look identical to the caller, identify the missing information and which component can supply it. Calling an operation, owning its contract, and importing a type are distinct relationships. A link back to the caller in the documentation creates no build dependency.

Start with the initial state in Given and the action in When. Trace the pseudocode by hand, then compare your result with Then. When rules interact, the [PM walks the PO through the combined case](agent-team.md#when-to-check-in). Before coding, include a short, commented excerpt of the pseudocode, the input, and the result of that comparison in the message to the user. Link to the full document. Report the walkthrough separately from any code you ran. If the agreed rule leaves no ambiguity, proceed without waiting for approval.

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

| Observation | Targeted action |
|---|---|
| The expected outcome is undefined or two rules conflict | Route the question [according to the decision rules](agent-team.md#decision-boundaries). After the answer, update the criterion and dependent examples. |
| The rule is clear, but an example misstates it or misses a combination of conditions | Correct the BDD scenario. Check the related code paths and verification steps. |
| The BDD scenario is unambiguous, but the pseudocode gives a different result | Fix the decision that caused the mismatch in the pseudocode. Trace the same example and the alternative paths through that decision. |
| A component does not guarantee what its caller needs | Check the call site and review the contract with its owner. Follow documentation links and search the code for other consumers. |
| The test and example express different expectations | Compare the test data, action, and assertions with the BDD example. |
| The test reproduces the agreed example, but the result is wrong | Isolate the fault in the business logic, data layer, presentation layer, or wiring between them. |
| Repeating the same edit explained nothing | Reconsider the hypothesis, request the missing information, or run a different experiment. |

If the chosen approach violates a confirmed constraint, record why you rejected it. Try a different implementation of the same operation and check it against the original example. Extend the review to neighboring components when their guarantees change.

## Implementation and verification

Implement the agreed rule in Kotlin and wire in the necessary data and presentation components. Exercise the feature through its normal entry point. For parts that are still evolving, build the project, run relevant existing checks, try the scenario manually, and demo it. Distinguish results observed with test doubles from those reproduced with the real implementation. Keep the project’s existing checks enabled even if the guidance for adding new tests differs.

### When is an automated test needed?

After implementation, add a test only when all three conditions hold.

1. The business rule is agreed and stable. The same input and observable outcome will remain meaningful through the next changes, even if the UI, storage, or transport is replaced. A file’s location in `domain` or `shared` alone does not establish that the rule is stable.
2. A specific, consequential failure is possible, such as charging twice, computing the wrong amount, or accepting an action that another rule should veto. You can verify the expected behavior through the public contract of the business logic without asserting the internal call sequence.
3. Existing checks miss this risk. First see whether you can cover it by refining a case in an existing test.

Choose the smallest example that distinguishes the outcomes. Do not create a test for every branch, class, BDD row, or edit. If any condition is missing, add no tests. The absence of a new test is not a defect in itself. Do not write automated tests, including screenshot or one-off tests, for experimental rules, code about to be rewritten, Compose, ViewModel, screen reducers, navigation, DI, DTOs, DAOs, SDKs, network adapters, or temporary stubs.

In the [mosaic editor](#mirror-stroke), a bug could paint the tapped cell even though its mirror cell is locked. If existing tests miss that risk, one call to `paint` with the input from E3 is enough. Verify that the stroke is rejected and the entire strip stays unchanged. Leave the counter question open. If the change only moves a button, open the screen, apply a stroke, and update the screenshot.

## Business layer documentation

For one concrete input, compare the result predicted by the pseudocode, the return value of the actual call, and the contract in the generated HTML. If readers cannot predict the result, clarify the contract. If the behavior violates the acceptance criterion, fix the cause and repeat the check. Follow the [documentation guide](documentation.md) to build and deliver the reference.

The following KDoc and signature describe [the same rule](#mirror-stroke). All types belong to the rules module.

```kotlin
/**
 * Paints the selected cell and its mirror image in one stroke.
 *
 * The center cell counts once. If any target is locked, [paint] returns [Blocked] without painting any cells.
 * Applying the same color again to an unlocked pair leaves [Applied.changed] empty.
 *
 * @param strip the input strip, which this function never modifies.
 * @param position the selected cell’s one-based position, counted from the left (1 to 5).
 * @param color the color to apply to every target.
 * @return [Applied] with a new strip, or [Blocked] if at least one target is locked.
 * @throws IllegalArgumentException if [position] is out of range.
 */
fun paint(strip: Strip, position: Int, color: Color): PaintResult
```

Show a call for position 2 in the guide and explain what happens when cell 4 is locked. Include a screenshot of the result showing the entire strip. For a library without a screen, show the example in the generated reference.

## Demo

As soon as the first agreed end-to-end scenario works, show it to the user before final packaging. Provide access to the demo and explain how to repeat the example. Identify the input, observed result, and limits of verification. Ask whether the result fits the user’s real scenario. If the answer changes a rule, show the options using the same example. Show an updated example if the result changes significantly.

The PM runs the [Funnel usability check](agent-team.md#funnel) during an interactive demo. Keep the participant’s unaided feedback separate from the user’s decision.

Continue independent checks while the user looks at the demo. The demo itself requires no pause or approval. An open product choice blocks only the work that depends on it. Respect explicit user preferences for feedback.

## Deliverables

For every completed task, deliver a result the recipient can open, run, or verify. Match the deliverable to the work itself, including individual assignments, research, and bug fixes.

| Completed work | What to deliver |
|---|---|
| Requirements analysis | A requirements specification with criteria, BDD examples, and open questions. |
| Research | A conclusion with observations, the verification method, and limitations. |
| UX | A scenario with actions, interface states, and responses to errors. |
| Technical design | A diagram of modules and contracts or a description of the operations and the rationale for the design. |
| Android feature or bug fix | The APK containing the change, its build variant, and a short set of steps to verify the behavior. |
| Library development | A library build in the project’s usual format and an example call. |
| Product documentation for a Kotlin feature | A [verified ZIP of the Dokka reference](documentation.md#building-and-delivering-the-dokka-reference) and a link to the guide. |
| Review | Findings and supporting evidence for each criterion, shared in chat or in the PR description. [Internal reports](agent-team.md#review-materials) stay local. |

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
4. Show a meaningful edge case, what happens when the operation is rejected, and how the user can recover. Distinguish observed behavior from expectations and future plans. Then report which acceptance criteria were met.

Use Markdown by default. A short walkthrough can go directly in chat. For a more involved workflow, link to a `.md` guide with screenshots of the working product. Reuse an existing guide if it already covers the workflow. Prepare PowerPoint or other slides only on explicit request. Check that the reader can reproduce the example without the chat history. Keep the earlier demo and request for feedback separate from the final walkthrough.
