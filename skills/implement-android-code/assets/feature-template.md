# [Feature name]

[Describe the task the participant needs to accomplish. Link to the relevant acceptance criteria in the requirements specification and the corresponding BDD scenarios. Use relative links to existing sections of the project documentation.]

## How to use the feature

[State the prerequisites and walk the reader from a specific input through the action or call to the actual result. If the operation is rejected, explain what remains and how to proceed.]

[Use Markdown to embed actual screenshots from the repository next to the relevant steps. Give each screenshot a relative path, descriptive alt text, and a caption. For a library, show a sample you ran or its page in Dokka. Do not fabricate screenshots before implementation. Remove the template instructions before handoff.]

## API reference

[Group links to the KDoc for changed operations and types by task. Include a short example call and its result. Give the command to build and package the Dokka HTML reference, the ZIP filename, and the path from `index.html` to the documented symbol. Link to the archive if it has a stable URL.]

## Rule

- **Input.** [The triggering event, who initiated it, and the relevant state before the operation.]
- **Result.** [What the participant observes and what the next call receives.]
- **Invariant.** [A condition that must hold for every outcome.]

## Business layer pseudocode

[Identify who owns the decision and link to the contract. Separate the rule from calls to the UI, network, and storage. Include only the branches that exist in this operation.]

```text
FUNCTION operation(event, state)
    // [Explain why this check runs first. Identify the criterion and BDD scenario.]
    IF [precise condition on event and state] THEN
        RETURN (state, [reason for rejection])
    END IF
    // [Explain why changing just one condition changes the outcome. Identify the criterion and BDD scenario.]
    next ← [compute the new state from state and event]
    RETURN (next, [outcome])
END FUNCTION
```

[Replace all placeholders with the algorithm. Describe any traversal, bounds, and side effects that apply. Add a separate function for each additional independent rule.]

## Operation dependencies

| Step and operation | Owner and contract | Required guarantee | Where it is used and how to verify it |
|---|---|---|---|
| [Step] | [Relative link to a README section or component] | [Required data or behavior] | [Consumer and an example that distinguishes the outcomes] |

## Checking the results

[For overlapping rules, include an input to which all the rules apply and a comparison case that differs in just one condition. Show intermediate values, any early return, the state change, and the visible reason for the outcome. Identify an example that would reveal an error in rule precedence.]

| Criterion and BDD scenario | Input, branch taken, and computed result | Comparison with the `Then` step |
|---|---|---|
| [Link to the scenario] | [Condition that matched, return value, and state change] | [What matched the expected result and what still needs a decision] |

## How to verify behavior

[Specify the preconditions, action, and expected outcome for the main case and the boundary case. Give the command or steps to reproduce the check. If an automated test exists, identify the risk it covers. Report the results of this run and the review findings in chat or in the PR description.]

## Status

[Record the current decision and its basis. State what users can do and which limitations remain. Link to any open questions in the requirements specification.]
