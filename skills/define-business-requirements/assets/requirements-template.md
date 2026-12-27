# [Feature name]

[If no independent journey is possible without clarification, use only “Return for clarification”. For independent journeys, start with “Goal” and identify the part that needs a decision.]

## Return for clarification

**The requirements are incomplete.** [Describe the user’s goal and the last step the current requirements allow.]

**The journey stops here.** [Name the next required action, the missing prerequisite, and the consequence.]

**What the author needs to clarify.** [Ask one specific question about who will make this transition possible, where the necessary input comes from, and what action provides it.]

## Goal

[What needs to improve or be fixed? If several changes serve the same goal, state that goal and list each change separately.]

## Acceptance criteria

[Would meeting all the criteria below be enough to consider the task complete?]

- **C1.** [State what must work, under what conditions, and which decision determines the outcome when rules overlap.]

[For related criteria, specify an input where both rules apply, the order of precedence and its basis, and links to two BDD examples where one condition changes the result. If precedence is unknown, record the alternatives and the open question.]

## User journey

1. [Starting situation.]
2. [What the user or client does and what result they get.]
3. [How the user knows they have reached the goal.]

## Review for gaps and inconsistencies

- **[Issue and related criterion or step].** [A specific case and possible outcomes.] [What this prevents you from accepting.] [What does the user need to decide?]

[Check the participants’ questions against the criteria. For each question, say what remains open or link to the agreed rule and the user’s answer or explicit delegation that supports it. Keep team recommendations separate from confirmed scope.]

[If the uncertainty affects the scope of the first iteration, explicitly propose deferring the disputed items and describe a complete journey within the remaining scope. If the user wants to include the topic, ask them to reword the affected requirements. Specify which conditions and outcomes they need to describe.]

## BDD examples for business logic

### E1. Rule under test — [business rule] (C1)

- **Given** [a specific initial state].
- **When** [an action or event occurs].
- **Then** [the observable outcome and any significant state after the operation].
