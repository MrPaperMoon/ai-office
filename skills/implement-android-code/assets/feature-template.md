# [Feature name]

[Describe the task the participant is trying to accomplish. Link to the relevant acceptance criteria in the requirements and to their BDD examples. Use relative links to existing project sections.]

## How to use it

[State the prerequisites and guide the reader from a specific input through an action or call to the actual result. Explain what remains after a rejection and how to continue.]

[Use Markdown to place real screenshots from the repository next to the steps, with relative paths, informative alt text, and captions. For a library, show an example you ran or its Dokka page. Do not invent screenshots before implementation. Remove template instructions before handoff.]

## API reference

[Group links to changed operations and types with KDoc by task. Give a short example call and its result. Include the command for building the Dokka HTML archive, the ZIP filename, the path from index.html to the symbol, and a stable link to the artifact if available.]

## Rule

- **Input.** [Event, initiator, and relevant state before the action.]
- **Result.** [What the participant observes and what the next call receives.]
- **Invariant.** [What must hold across outcomes.]

## Business layer pseudocode

[Identify the decision owner and link to the contract. Separate the rule from calls to the UI, network, and storage. Keep only the branches that exist in this operation.]

```text
FUNCTION operation(event, state)
    // [Why this check comes first. Criterion and BDD example]
    IF [precise condition on event and state] THEN
        RETURN (state, [reason for rejection])
    END IF
    // [Why a similar case has a different outcome. Criterion and BDD example]
    next ← [compute the new state from state and event]
    RETURN (next, [outcome])
END FUNCTION
```

[Replace all placeholders with the algorithm. Describe iteration, bounds, and side effects where applicable. Add a separate function for each additional independent rule.]

## Operation dependencies

| Step and operation | Owner and contract | Required guarantee | Where it is used and how to check it |
|---|---|---|---|
| [Step] | [Relative link to a README section or component] | [Required data or behavior] | [Consumer and an example that distinguishes the outcomes] |

## Walkthrough

[For overlapping rules, include an input that triggers both and a comparable case that differs by one condition. Show intermediate values, early returns, changes of state, and the reason the user sees. Identify an example that exposes incorrect precedence.]

| Criterion and BDD example | Input, selected branch, and computed result | Comparison with Then |
|---|---|---|
| [Link to the example] | [Which check triggered, what was returned, and what changed] | [What matched or needs a decision] |

## How to verify behavior

[Give the conditions, action, and expected result for the main and boundary cases. Provide a command or steps to reproduce the check. If an automated test exists, identify the risk it covers. Report the results of the current run and the review verdicts in chat or in the PR description.]

## Status

[State which decision applies and why, what the user can do, and which limitations remain. Link to open questions in the requirements.]
