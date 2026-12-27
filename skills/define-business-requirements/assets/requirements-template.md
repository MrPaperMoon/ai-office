# [Feature name]

[If no user journey can be completed without clarification, fill in only the “Clarification needed” section. If a journey can proceed independently, start with “Goal” and flag the part that still requires a decision.]

## Clarification needed

**The requirements are incomplete.** [Describe the user’s goal and the last step they can complete under the current requirements.]

**Where the user journey breaks down.** [Describe the next required action, the missing prerequisite, and the impact on the user’s goal.]

**What needs to be added.** [Ask the author one specific question about who provides the missing input, where it comes from, and which action makes it available at this step.]

## Goal

[What needs to improve or be fixed? If several changes serve the same goal, state that goal and list each change separately.]

## Acceptance criteria

[Would meeting all the criteria below be enough to consider the task complete?]

- **C1.** [Specify the conditions, expected behavior, and which rule takes precedence when several apply.]

[For related criteria, give one input to which all the rules apply. State which rule takes precedence and cite the basis for that decision. Link to two BDD examples in which changing one condition changes the outcome. If precedence is unclear, record the alternatives and the open question.]

## User journey

1. [Initial state.]
2. [What the user or client does and the result they observe.]
3. [How the user knows they have reached the goal.]

## Requirements review for completeness and consistency

- **[Ambiguous requirement and affected criterion or step].** [Show the possible outcomes for a single input.] [Identify what cannot be verified during acceptance.] [Ask which outcome the user expects.]

[Check each participant’s questions against the acceptance criteria. For each question, state what remains open or link to the rule that resolves it. Cite the user’s answer or their explicit delegation of that decision. Distinguish the team’s recommendations from the agreed scope.]

[If the uncertainty affects the scope of the first iteration, propose deferring the items in question and describe a complete user journey within the remaining scope. If the user wants to keep those items, ask them to revise the relevant part of the specification. Identify the conditions and outcomes they need to clarify.]

## BDD examples for business logic

### E1. What to verify — [business rule] (C1)

- **Given** [a specific initial state].
- **When** [an action or event occurs].
- **Then** [the observable outcome and any relevant state after the operation].
