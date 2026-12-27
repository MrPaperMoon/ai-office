# [Feature name]

[If every flow depends on a missing prerequisite, fill in only “Clarification needed”. If any flow can proceed independently, start with “Goal” and flag only the work that still needs a decision.]

## Clarification needed

**The requirements are incomplete.** [Describe the user’s goal and the last step the current requirements allow.]

**Where the user journey breaks down.** [Describe the next required action, the missing prerequisite, and the impact on the user’s goal.]

**What needs to be added.** [Ask the author one specific question about who will provide the missing input, where it will come from, and what action will make it available at this step.]

## Goal

[What needs to improve or be fixed? If several changes serve the same goal, state that goal and list each change separately.]

## Acceptance criteria

[Would meeting all the criteria below be enough to consider the task complete?]

- **C1.** [Specify the conditions, expected behavior, and which rule takes precedence when several apply.]

[For rules that can apply together, give a concrete input, explain which rule takes precedence and why, and link to two BDD scenarios where changing one condition changes the outcome. If precedence is unclear, record the alternatives and ask which should apply.]

## User journey

1. [Starting situation.]
2. [What the user or client does and what result they get.]
3. [How the user knows they have reached the goal.]

## Requirements review for completeness and consistency

- **[Ambiguity and affected criterion or step].** [Show the possible outcomes for a single input.] [Identify what cannot be verified.] [Ask which behavior the user expects.]

[Check the participants’ questions against the criteria. For each question, say what remains open or link to the agreed rule and the user’s answer or explicit delegation that supports it. Keep team recommendations separate from confirmed scope.]

[If the uncertainty affects the scope of the first iteration, explicitly propose deferring the disputed items and describe a complete journey within the remaining scope. If the user wants to include the topic, ask them to reword the affected requirements. Specify which conditions and outcomes they need to describe.]

## BDD examples for business logic

### E1. What to verify — [business rule] (C1)

- **Given** [a specific initial state].
- **When** [an action or event occurs].
- **Then** [the observable outcome and any significant state after the operation].
