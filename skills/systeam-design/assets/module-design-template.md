# Module structure — [application or change]

**Design inputs.** [State the goal, link to the requirements specification, and list existing modules and constraints. Identify any assumptions.]

## Feature map

| Feature | Type (UI or business logic) | Acceptance criteria and step in the user journey | Action or rule | Observable outcome |
|---|---|---|---|---|
| [Name] | [Type] | [C…, step …] | [Trigger and behavior] | [How to recognize success or rejection] |

## Data and handlers

| Data | Source of truth and lifetime | Consumer | Contract for reading or changing the data | Implementation |
|---|---|---|---|---|
| [Domain type] | [Owner] | [Who needs the data] | [Operation] | [Repository, DAO, or SDK client and its data source] |

| Internal handler and layer | Triggering event and input | Decision or transformation | Result or side effect |
|---|---|---|---|
| [Component] | [Trigger] | [Rule] | [State change or command] |

<a name="модули-и-контракты"></a>

## Modules and contracts

| Module or package and status | Layers and responsibilities | Public types | Consumers | Rationale for the boundary |
|---|---|---|---|---|
| [Path] | [Presentation, entity/domain, data, or composition] | [Types] | [Modules] | [Reason] |

## Entry points and composition

| Initiator or event | First app component | Business operation | Observable outcome |
|---|---|---|---|
| [User, OS, or client] | [Screen, service, controller, or event handler] | [Handler] | [Outcome] |

**Object composition.** [Which component owns this flow and manages the lifetimes of its dependencies? Where does each consumer receive the selected implementation?]

**Entry point responsibility.** [What change would require editing the app shell? Which module owns a change to the transport or storage implementation if the contract stays the same?]

**Direct dependency check.** [For each outgoing edge from the app shell or composition root, identify the imported type and where the code uses it. Separately, name the feature or external client that consumes the result.]

| Acceptance criterion and UI field or API response | Authoritative source and source used for reads | Read path to the source | Which component updates the value and how the consumer observes it |
|---|---|---|---|
| [Field] | [SDK, database, cache, or in-memory session state] | [Specific methods] | [Event, subscription, or response] |

| Trigger and change to domain data | Write path to the store | When readers can observe the change and what to verify |
|---|---|---|
| [User action, API call, or internal event] | [Path to the DAO, SDK, or in-memory state holder] | [What readers observe and when] |

**Acceptance criterion walkthrough.** [Trace the read and write paths. Identify the implementation bound to each port, where the paths meet, and the data key both paths use.]

## Build dependency graph

[Draw concentric rings from the center outward. Place entities at the center, followed by use cases and ports, then presentation and data access, and finally platform code and the composition root. Map the modules and their packages to these rings. Label each direct dependency `A → B` with the contract `A` imports from `B`. For calls that use dependency inversion, show the relationship as port → implementation → binding site.]

| Shared module or contract `D` | Two paths from `A` through independent branches | Compatibility and binding in this build |
|---|---|---|
| [`D` or a statement that the graph has no diamonds] | [`A → B → D` and `A → C → D`] | [Type owner, version if relevant, implementation, and scope of any shared state] |

## Requirements coverage

| Acceptance criterion or BDD scenario | Entry point | Rule owner | Where to verify the behavior and what to observe |
|---|---|---|---|
| [C…] | [Event] | [Component] | [Verification level, input, and expected outcome] |

**Impact of an implementation change.** [What implementation detail can you replace while preserving the contract? List the affected modules and explain why each needs to change.]

**Open decisions.** [Identify the open question in the requirements specification, the handler or contract it affects, and the part of the scenario you can already verify.]
