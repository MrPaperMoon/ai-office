# [Feature name]

[Identify the person or system using the feature and the task they need to complete. Use relative links to the relevant acceptance criteria and BDD scenarios in the project documentation.]

## How to use the feature

[List the prerequisites. Start with a specific input, show the user action or API call, and describe the result you observed. If the operation is rejected, explain which data remains unchanged and how to proceed.]

[Place screenshots of the working feature next to the steps they illustrate. Embed the files from the repository with relative Markdown paths, descriptive alt text, and captions. For a library, show the output of a sample you ran or its page in the generated Dokka reference. Use screenshots only from a working implementation. Remove the template instructions before handoff.]

## API reference

[Group links to the KDoc for changed operations and types by task. Include a short example call and its result. Give the command to build and package the Dokka HTML reference, the ZIP filename, and the path from `index.html` to the documented symbol. Link to the archive if it has a stable URL.]

## Rule

- **Input.** [The triggering event, who initiated it, and the relevant state before the operation.]
- **Result.** [What the user observes, what the caller receives, and what the next call can read.]
- **Invariant.** [A condition that must hold for every outcome.]

## Business layer pseudocode

[Name the component that owns the decision and link to its contract. Isolate the business rule from UI updates, network calls, and storage. Include only the branches that the operation can take.]

```text
FUNCTION operation(event, state)
    // [Explain why this check runs first. Give the criterion and BDD scenario IDs.]
    IF [precise condition on event and state] THEN
        RETURN (state, [reason for rejection])
    END IF
    // [Explain why the related case has a different outcome. Give the criterion and BDD scenario IDs.]
    next ← [compute the new state from state and event]
    RETURN (next, [outcome])
END FUNCTION
```

[Replace the placeholders with the actual algorithm. Specify how to iterate over the input, which bounds apply, and what side effects occur, if any. Define each independent rule in its own function.]

## Operation dependencies

| Step and operation | Owner and contract | Required guarantee | Consumer and verification |
|---|---|---|---|
| [Step and operation] | [Relative link to the relevant README section or component] | [Data or behavior the caller relies on] | [Caller and a case that distinguishes the possible outcomes] |

## Checking the results

[For interacting rules, trace one input that triggers both rules and another that differs by a single condition. Show the intermediate values, any early return, the resulting state, and the reason the user sees. Identify a scenario that would fail if the checks ran in the wrong order.]

| Criterion and BDD scenario | Input, branch taken, and computed result | Comparison with the `Then` step |
|---|---|---|
| [Link to the scenario] | [Condition that matched, return value, and state change] | [What matched the expected result and what still needs a decision] |

## How to verify behavior

[Specify the initial state, action, and expected outcome for the main flow and its boundary cases. Give the command or steps to reproduce the check. If an automated test exists, identify the risk it covers. Report the results of this run and the review findings in chat or in the PR description.]

## Status

[Record the current decision and its basis. State what users can do and which limitations remain. Link to any open questions in the requirements.]
