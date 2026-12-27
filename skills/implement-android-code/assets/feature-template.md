# [Feature name]

[Describe what the user or API caller needs to accomplish. Link to the corresponding acceptance criteria and BDD scenarios. Use relative links to existing sections of the project documentation.]

## How to use it

[List the prerequisites. Start with a concrete input, show the user action or API call, and walk the reader through the actual result. If the operation is rejected, explain what stays intact and how to proceed.]

[Place screenshots of the working version next to the steps they illustrate. Use Markdown with relative paths to repository files, descriptive alt text, and captions. For a library, show the output of a sample you ran or its page in the generated Dokka reference. Do not fabricate screenshots before the implementation exists. Remove these instructions before handoff.]

## API reference

[Group links to the KDoc for changed functions and types by the task each API supports. Include a short call and its result. Provide the command that packages the Dokka HTML, the ZIP filename, how to navigate from index.html to the symbol, and a stable artifact link if available.]

## Rule

- **Input.** [What triggers the operation, who initiates it, and which state matters before it runs.]
- **Result.** [What the user or caller observes and what state the next call sees.]
- **Invariant.** [What must hold for every outcome.]

## Pseudocode for the business logic

[Identify the component responsible for the decision and link to its contract. Keep UI updates, network calls, and persistence separate from the rule itself. Show only the control flow that applies to this operation.]

```text
FUNCTION operation(event, state)
    // [Why this check comes first. Criterion and BDD example]
    IF [precise condition on event and state] THEN
        RETURN (state, [reason for rejection])
    END IF
    // [Why changing one condition changes the outcome. Criterion and BDD example]
    next ← [compute the new state from state and event]
    RETURN (next, [outcome])
END FUNCTION
```

[Replace all placeholders with the algorithm. Describe iteration, bounds, and side effects where applicable. Add a separate function for each additional independent rule.]

## Operation dependencies

| Step and operation | Owner and contract | Required guarantee | Where it is used and how to check it |
|---|---|---|---|
| [Step] | [Relative link to the README section or component] | [Data or behavior the caller relies on] | [Caller and an example that distinguishes the outcomes] |

## Walkthrough

[When rules overlap, trace an input that triggers both and a second case that differs by one condition. Show intermediate values, any early return, the state change, and the reason shown to the user. Identify a scenario that would fail if the checks ran in the wrong order.]

| Criterion and BDD example | Input, path through the algorithm, and computed result | Does it match the Then step? |
|---|---|---|
| [Link to the example] | [Which check triggered, what was returned, and what changed] | [What matched or needs a decision] |

## How to verify behavior

[Give the conditions, action, and expected result for the main and boundary cases. Provide a command or steps to reproduce the check. If an automated test exists, identify the risk it covers. Report the results of the current run and the review verdicts in chat or in the PR description.]

## Status

[State which decision applies and why, what the user can do, and which limitations remain. Link to open questions in the requirements.]
