# From product decision to verification

Use the [Jira workflow](jira-flow.md) to select the task type, identify its owner and links, and choose the next transition. The sections below describe the work within each stage. For a confirmed defect, first [link the bug fix to the feature](jira-flow.md#registering-a-bug-fix). If a research task uncovers a defect, record the findings on that task and include them in the linked bug fix.

When working independently, communicate directly with the user. On a team, route requests to “show the user” or “ask the CEO” through the Product Owner (PO). Send each [open question, recommendation, and example](agent-team.md#how-to-escalate-an-open-product-question) to your manager immediately. Managers check proposals against the requirements and escalate only unresolved questions. Route demos through the same chain to the PO. The PO records the decision and its rationale. The Product Manager (PM) [relays the decision to every agent working on a related task](agent-team.md#how-to-share-a-decision).

## Restore project context

For a new feature, record the goal, scope, acceptance criteria, and BDD scenarios before writing the project and module READMEs. For existing work, follow the README links to the affected feature. When the user clarifies a rule, compare the old and new outcomes for the same input. Update the rule where it is defined and identify its consumers.

When the user asks you to “continue” after a break, recover the agreed goal, the last verified result, the unfinished step, and any open questions. Cross-check the agents’ notes against the user’s request. Resume at the first unfinished step within the agreed scope. If only new proposals remain, report what you completed and list the proposals separately. An item in your own plan does not authorize a change in scope.

Preserve the project’s established structure. If none exists yet, use the following paths.

| Document | What to look for and update |
|---|---|
| `README.md` | Product purpose, entry points, embedded screenshots of the working result, and links to the requirements, features, and modules. Show where to resume work. |
| `docs/requirements.md` | User journey, constraints, agreed rules, open questions, and BDD examples with stable identifiers. |
| `<module>/README.md` | Owners of data and decisions, operations and their guarantees, consumers, and links to related components. |
| `docs/features/<feature>.md` | [Feature guide](../assets/feature-template.md) with screenshots, an entry point to the API reference, pseudocode, dependencies, a walkthrough, and the current status. |

Document each fact where its owner maintains it. Link to that section from other documents using relative paths. Mark proposed operations as pending implementation. When resuming work, check that the contracts still apply and identify the version of the behavior that was last verified.

The PO restores the shared product context and [team chart](agent-team.md#save-the-team-chart-in-the-working-project). Each PM checks the status of their tasks against the decisions that affect them. Record the decisions, reproduction steps, and expected results in the project documentation. Keep assignments, agent run status, and [review materials](agent-team.md#review-materials) local. Readers must be able to repeat the verification from a clean checkout.

## Define the expected behavior first

Choose one acceptance criterion, a specific initial state, and one action. Specify what the user should see and which state matters after the operation. Check boundary values and combinations of conditions. Which input would make two plausible implementations produce different results? Which part of the `Then` step would distinguish them?

If no rule settles a choice that affects the user, describe both outcomes for the same input and [identify who decides](agent-team.md#decision-boundaries). Keep the confirmed part of the scenario and state what depends on the answer. A passing test or a convenient implementation alone cannot validate a product hypothesis.

## DDD — describe how the business layer makes the decision

Before implementing a change to a business rule, describe the operation in the feature document. Separate the decision from screen navigation, network calls, and persistence. Identify the component that owns the decision, its inputs, current state, invariants, and possible outcomes. Specify the order of the checks, boundary conditions, state transitions, and reason for each return. Comment each branch to explain why it differs from the others and cite the relevant criterion and example. A reader must be able to compute the outcome without consulting the Kotlin implementation or the expected result in the BDD scenario.

Write each operation in its own `FUNCTION name(inputs) ... END FUNCTION` block. Use `←` for assignment, `IF ... THEN ... ELSE ... END IF` for branching, and `FOR EACH ... DO ... END FOR` for iteration over a collection. Specify the exact exit condition and a `RETURN` for each outcome. Define every value before its first use. Identify the data you modify in place and the data you copy. If a helper makes a business decision, describe its algorithm or link to its existing contract.

A user journey, a call sequence, or a step such as “check constraints” can leave the decision unspecified. Verify that a reader can evaluate every condition and compute the result by hand for a concrete input. Explain in a comment why the order of checks matters and what would change if you reordered them.

Link operations to specific contract sections in the step descriptions or in a table. If an experiment reveals a new constraint that affects the result, revisit the criterion, example, and pseudocode before introducing it. When analyzing existing code, clearly label any description reconstructed from the implementation.

Follow each link. Identify the provider, the guarantee the caller needs, and how the caller uses it. Compare the data the caller receives for each outcome it must distinguish. If two outcomes look identical to the caller, identify the missing information and the component that can supply it. Distinguish between calling an operation, owning its contract, and importing a type. A reverse link in the documentation creates no build dependency.

Start with the state in `Given` and the action in `When`. Trace the relevant branches by hand and compare the computed result with `Then`. When rules interact, the [PM reviews the combined case with the PO](agent-team.md#when-to-check-in). Before coding, include a short, commented excerpt of the pseudocode, the input, and the result of the comparison in the message to the user. Link to the full document. Report the manual walkthrough separately from any code you ran. If the agreed rule is unambiguous, proceed without waiting for approval.

## How to choose the next step

After each change, compare the expected and observed results. Trace the discrepancy to the nearest decision that conflicts with its underlying rule or evidence. If several causes are plausible, choose a check that distinguishes them.

| Observation | Targeted action |
|---|---|
| The expected outcome is undefined or two rules conflict | [Identify who can resolve the question](agent-team.md#decision-boundaries) and ask them. Update the criterion and any examples that depend on the answer. |
| The rule is clear, but an example misstates it or misses a combination of conditions | Correct the BDD scenario. Check the related code paths and verification steps. |
| The BDD scenario is unambiguous, but the pseudocode produces a different result | Correct the decision in the pseudocode. Trace the same example and the adjacent branches again. |
| A component does not guarantee what its caller needs | Check the call site and review the contract with its owner. Follow documentation links and search the code for other consumers. |
| The test and example express different expectations | Compare the test data, action, and assertions with the BDD example. |
| The test reproduces the agreed example, but the result is wrong | Isolate the fault in the business logic, data layer, presentation layer, or integration between layers. |
| Repeating the same change yielded no new evidence | Revisit the hypothesis, request the missing information, or run a different experiment. |

If the chosen approach violates a confirmed constraint, record why you rejected it. Try a different implementation of the same operation and check it against the original example. Extend the review to neighboring components when their guarantees change.

## Implementation and verification

Implement the agreed rule in Kotlin. Connect the required data and presentation components, then run the scenario through its normal entry point. For parts that are still changing, build the project, run relevant existing checks, try the scenario manually, and give a demo. Distinguish results observed with test doubles from those reproduced with the real implementation. Keep the project’s existing checks in place and enabled.

### When is an automated test needed?

After implementation, add a test only when all three conditions hold.

1. The team has agreed on a core business rule. Its inputs and observable outcomes are stable enough for the test to remain meaningful through the next changes, even if the UI, storage, or transport is replaced. A file’s location in `domain` or `shared` alone does not establish that the rule is stable.
2. A specific, consequential failure is possible, such as charging twice, computing the wrong amount, or accepting an action that a higher-priority rule prohibits. The public contract of the business logic lets you verify the expected behavior without asserting an internal call sequence.
3. Existing checks miss this risk. First see whether you can cover it by refining a case in an existing test.

Choose the smallest example that distinguishes the outcomes. Avoid adding a test for every branch, class, BDD example, or change. If any condition is missing, add no tests. The absence of a new test is not a defect in itself. Do not write automated tests, including screenshot and one-off tests, for experimental rules, code due for a rewrite, Compose, `ViewModel` classes, screen reducers, navigation, DI, DTOs, DAOs, SDKs, network adapters, or temporary stubs.

## Business layer documentation

For the same input, compare the result you computed from the pseudocode, the actual return value, and the contract in the generated HTML. If readers cannot predict the result from the documentation, clarify the contract. If the behavior violates the acceptance criterion, fix the cause and repeat the check. Follow the [documentation guide](documentation.md) to build and deliver the reference.

For a library without a UI, show a usage example in the generated API reference.

## Demo

As soon as the first agreed end-to-end scenario works, give the user access to the demo and explain how to reproduce the result. Do this before final packaging. State the input, the outcome you observed, and the limits of the check. Ask whether the result meets the user’s needs in practice. If their feedback changes a rule, compare the alternatives using the same input. Show the updated example whenever the result changes materially.

The PM runs the [Funnel usability check](agent-team.md#funnel) during an interactive demo. Keep the participant’s unaided feedback separate from the user’s decision.

Continue independent checks while the user looks at the demo. The demo itself requires no pause or approval. An open product choice blocks only the work that depends on it. Respect explicit user preferences for feedback.

## Deliverables

For each completed task, deliver a result the recipient can open, run, or verify. Match the deliverable to the work, including individual assignments, research, and bug fixes.

| Completed work | What to deliver |
|---|---|
| Requirements analysis | A requirements specification with acceptance criteria, BDD scenarios, and open questions. |
| Research | A conclusion with observations, the verification method, and limitations. |
| UX | A scenario with actions, interface states, and responses to errors. |
| Technical design | A diagram of modules and contracts or a description of the operations and the rationale for the design. |
| Android feature or bug fix | The APK containing the change, its build variant, and a short set of steps to verify the behavior. |
| Library development | A library build in the project’s usual format and an example call. |
| Product documentation for a Kotlin feature | A [verified ZIP archive of the Dokka API reference](documentation.md#building-and-delivering-the-dokka-reference) and a link to the guide. |
| Review | Findings and supporting evidence for each criterion, shared in chat or in the PR description. [Internal reports](agent-team.md#review-materials) stay local. |

Link directly to each file you prepared and identify what to check in it. For work without edits, the analysis or diagram in chat is the result. If you could not produce a deliverable, state what is missing, why, and what you verified. Leave that part incomplete.

**Check the project README separately.** Before handing over an implemented feature, open the root README and verify that it displays [screenshots of the working feature](documentation.md#screenshots) inline. The screenshots must show the key actions and their results. A link to the guide alone is insufficient.

## Completion

Record current decisions, product limitations, and open questions in the feature document. For a local change, check the affected material. Before handing over a feature, confirm that the deliverables match the verified version. Open the README with its screenshots and the operation’s API page in the extracted Dokka archive.

The Team Lead and PM give the same version and source materials to two different agents for [independent technical and product reviews](agent-team.md#independent-review) before handoff. The PO reports both conclusions, the limits of verification, and the next steps in chat or in the PR description. Check that someone can resume work from the README without the chat history.

## Final presentation

When handing over a working product, the PO shows one complete journey from the user’s perspective. The PM provides a verified example and its limitations. Contributors provide the materials needed to reproduce it. Use concrete data from the current version.

1. Explain the goal, what to open or install, and what is needed to run it.
2. Walk through one example from input to visible result. Show what the person does, what the system does automatically, which data passes between stages, and where to find the result.
3. Explain how to repeat the example and recognize success. Link to the [deliverables](#deliverables) and README with screenshots, and give the rebuild command. If there are multiple modes, explain when and how to switch between them.
4. Show a meaningful edge case, what happens when the operation is rejected, and how the user can recover. Distinguish observed behavior from expectations and future plans. Then report which acceptance criteria were met.

Use Markdown by default. A short walkthrough can go directly in chat. For a more involved workflow, link to a `.md` guide with screenshots of the working product. Reuse an existing guide if it already covers the workflow. Prepare PowerPoint or other slides only on explicit request. Check that the reader can reproduce the example without the chat history. Keep the earlier demo and request for feedback separate from the final walkthrough.
