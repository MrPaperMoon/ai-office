# Module structure — [application or change]

**Design inputs.** [Goal, link to the requirements, existing modules, and constraints. Mark assumptions.]

## Feature map

| Feature | Type (UI or business logic) | Acceptance criteria and step in the user journey | Action or rule | Observable outcome |
|---|---|---|---|---|
| [Name] | [Kind] | [C…, step …] | [What triggers the feature and what it does] | [How to recognize success or rejection] |

## Data and handlers

| Data | Source of truth and lifetime | Consumer | Read and write contracts | Implementation |
|---|---|---|---|---|
| [Domain type] | [Owning component and scope] | [Component that needs the data] | [Operations] | [Repository, DAO, or SDK client and its data source] |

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

**Object composition.** [Which component owns this flow and manages the lifetimes of its dependencies? Where does the composition root pass concrete implementations to consumers?]

**Entry point responsibility.** [Which changes require edits to the app shell? Which module changes when you swap the transport or storage implementation without changing the contract?]

**Checking direct dependencies.** [For every outgoing edge from the app shell and composition root, identify the imported type and where the code uses it. Separately, name the feature or external client that consumes the result.]

| Criterion, UI field, or API response | Where the value originates and where the app reads it | Read path to the source | Who updates the value and how the consumer observes it |
|---|---|---|---|
| [Field] | [SDK, database, cache, or session memory] | [Specific methods] | [Event, subscription, or response] |

| Initiator and domain change | Write path to storage | When the result becomes visible and what can be verified |
|---|---|---|
| [User action, API call, or internal event] | [Trace the write to a DAO, SDK, or in-memory state holder] | [What becomes visible to readers and when] |

**Trace one acceptance criterion.** [Follow both read and write paths. Identify the implementation bound to each port, the point where the paths meet, and the key used by both.]

## Build dependency graph

[Draw concentric rings for entities, use cases and ports, presentation and data access, then platform code and dependency wiring. Place the modules and packages on the diagram. Label each direct dependency A → B with the contract A imports from B. For calls that use dependency inversion, show the binding as port → implementation → composition root.]

| Shared module / contract D | Two paths from A via independent branches | Compatibility and binding in this build |
|---|---|---|
| [D, or indicate that there are no diamonds] | [A → B → D and A → C → D] | [Module that declares the type, version where relevant, implementation, and scope of any shared state] |

## Requirements coverage

| Criterion / BDD scenario | Entry point | Rule owner | Where to check it and what to observe |
|---|---|---|---|
| [C…] | [Event] | [Component] | [Verification level, input, and expected outcome] |

**Localizing the impact of a change.** [Which technical detail can change without altering its contract? List the modules that would need edits and explain why.]

**Open decisions.** [Question from the requirements, affected handler or contract, and the part of the scenario that can already be verified.]
