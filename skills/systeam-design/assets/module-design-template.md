# Module design — [application or change]

**Design inputs.** [Goal, link to the requirements, existing modules, and constraints. Mark assumptions.]

## Feature map

| Feature | Kind (UI / business) | Criteria and journey step | Action or rule | Observable outcome |
|---|---|---|---|---|
| [Name] | [Kind] | [C…, step …] | [What triggers the feature and what it does] | [How to recognize success or rejection] |

## Data and handlers

| Data | Source of truth and lifetime | Consumer | Read / update contract | Implementation |
|---|---|---|---|---|
| [Domain type] | [Owner] | [Who needs the data] | [Operation] | [Repository, DAO, or SDK client and its source] |

| Internal handler and layer | Event and input | Decision or transformation | Result / effect |
|---|---|---|---|
| [Component] | [Trigger] | [Rule] | [State change or command] |

## Modules and contracts

| Module or package and status | Layers and responsibilities | Public types | Consumers | Why the boundary is needed |
|---|---|---|---|---|
| [Path] | [Presentation, entity/domain, data, or composition] | [Types] | [Modules] | [Reason] |

## Entry points and composition

| Initiator / event | First component | Business operation | Observable result |
|---|---|---|---|
| [User, OS, or client] | [Screen, service, controller, or event handler] | [Handler] | [Outcome] |

**Object wiring.** [Who owns the scenario and manages the lifetimes of its dependencies? Where are the selected implementations passed to their consumers?]

**Entry point responsibility.** [Which change requires an edit to the app shell? Which module handles a change of transport or storage when the contract stays the same?]

**Direct edge check.** [For every outgoing edge from the app shell and composition root, identify the usage site and imported type. Identify separately which feature or external client consumes the result.]

| Criterion, screen field / API response | Original source and read source | Read path to the source | Who updates the value and how the consumer sees it |
|---|---|---|---|
| [Field] | [SDK, database, cache, or session memory] | [Specific methods] | [Event, subscription, or response] |

| Initiator and domain change | Write path to storage | When the result becomes visible and what can be verified |
|---|---|---|
| [User action, API, or internal event] | [Trace to the DAO, SDK, or owner of in-memory state] | [What the reader sees and when] |

**Criterion walkthrough.** [Read path, write path, selected port implementations, where the paths meet, and the shared data key.]

## Build dependency graph

[Draw concentric rings for entities, use cases and ports, presentation and data, then platform and composition. Place the modules and their packages on the diagram. Draw direct dependencies A → B and label each imported contract. For calls that use dependency inversion, show port → implementation → binding site.]

| Shared module / contract D | Two paths from A via independent branches | Compatibility and binding in this build |
|---|---|---|
| [D or no diamond] | [A → B → D and A → C → D] | [Type owner, version if relevant, implementation, and scope of shared state] |

## Requirements coverage

| Criterion / BDD scenario | Entry point | Rule owner | Where to check it and what to observe |
|---|---|---|---|
| [C…] | [Event] | [Component] | [Verification level, input, and expected outcome] |

**Impact of a change.** [Which technical detail can be replaced while keeping the contract intact? List the affected modules and the reason for each change.]

**Open decisions.** [Question from the requirements, affected handler or contract, and the part of the scenario that can already be verified.]
