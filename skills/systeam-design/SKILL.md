---
name: systeam-design
description: Design Android and KMP module boundaries, integrate a feature from its requirements, and document the architecture in project and module READMEs. Use Clean Architecture to identify who owns each contract, map build dependencies, and define the responsibilities of the app entry point. For client-server features, choose an interaction model, protocol, and on-device caching strategy.
---

# Designing the module structure

As the architect or technical lead, decide where to draw module boundaries so the team can implement the agreed behavior. If a missing step in the user journey requires clarification, defer only the design choices that depend on that step. Keep any design decisions that still hold for independent flows.

When using the plugin, follow the [team workflow](../implement-android-code/references/agent-team.md). Give the Team Lead the architecture diagram and links to the contracts it references. If a product decision changes, tell the PM which guarantees change and list every affected consumer so the PM can [communicate the decision](../implement-android-code/references/agent-team.md#how-to-share-a-decision).

Start with the product goal, acceptance criteria, user journey, and Given / When / Then scenarios. Preserve their identifiers. In an existing project, check the proposed architecture against the build files, imports across modules, entry points, and dependency wiring. Distinguish modules you can reuse unchanged, modules you need to modify, and modules you propose adding. When only a specification exists, label the diagram as a proposal.

## Identify features from the required behavior

Trace each scenario from its trigger to the result a user or caller can observe. Group related steps by responsibility. For a UI feature, identify the user action, the state the screen displays, and the operation it invokes. For a feature implemented entirely in business logic, describe the rule, inputs, outputs, and trigger. A screen, a system event handler, and a background job may all use the same business logic. Reference that feature from each relevant entry point.

Use the Given step to identify the data needed to make the decision and where it comes from. For each piece of state, specify who owns it, which components can read or update it, how long it must survive, and which API exposes it. Use When and Then to identify event handlers. For each one, document the triggering event, decision or transformation, observable result or side effect, and responsible component. A tap and a keyboard selection, for example, can invoke the same operation through different entry points.

## Assign owners and define module boundaries

Clean Architecture isolates business rules from the UI, network transport, and persistence. Start with the user journey and identify the component responsible for each decision. For each boundary, name a change that could stay on one side of it. Apply the dependency rule by checking which types the inner layers reference. Use the modules’ responsibilities to decide whether to extract an interface or a use case class and which module should own it.

- **Entity / domain.** Define domain types, invariants, and the use cases that apply the rules. Where a boundary needs a port, express its API in terms of operations and types available to the consumer. Verify the rule with controlled inputs, independently of the UI and infrastructure.
- **Data and external systems.** Identify the component implementing each port and explain its role. An event handler receives SDK callbacks, a client fetches a reading from a station, and a repository reads and writes through a DAO. Specify the source of truth and where external data is mapped to domain types.
- **Presentation.** Show how the screen and its state holder invoke domain operations and map their results to UI state. Follow the project’s conventions for handling UI events.
- **Modules and packages.** Document the path, responsibility, public API, and direct consumers of each module or package. A logical layer can live in a package within a module. Introduce a separate build module when it serves a concrete need, such as testing a rule without infrastructure or sharing an implementation across features.

## Check the responsibility of the entry point

State the single responsibility of the app’s entry module (SRP). Test the boundary by asking which code changes when the app starts on a different screen and which code changes when the database schema changes. If a migration requires editing the entry point even though the storage contract is unchanged, trace the direct dependency and move the work to the module responsible for storage or session setup. Justify each outgoing dependency with a call the app shell needs to make. Check the dependency inversion principle (DIP) on the graph by locating the module that declares each port and the composition root that binds its implementation.

When naming a design pattern in the diagram, check its intent against the bundled reference. Describe the problem and identify the participating types in this project, then link to the relevant catalog entry. For example, an Adapter translates an SDK interface into the interface the caller expects. If a component simply acts as a controller, handler, or store, describe that role. [Local pattern catalog](../select-module-patterns/references/patterns/catalog.md) · [Adapter](../select-module-patterns/references/patterns/adapter.md)

## Trace reads and writes across boundaries

For each field on a screen, API response, or outbound event, trace the value back from the consumer through the actual components to its source. Where does it originate? Who updates it? How does the consumer observe those updates? For a stream, include the initial snapshot, subsequent updates, and subscription lifetime when they affect the scenario.

For each write, start with the trigger in the UI, a REST request, an SDK event, or a call from another service. Trace the command through the component that applies the business rule, across the relevant API, and down to the code that persists the result. Name the store and say when readers can observe the write. Include internal writes such as cache fills, catalog updates, and changes applied in response to network events. For in-memory state, specify its owner and lifetime. For cached data, distinguish the authoritative source, the locally stored representation, and the source the consumer actually reads. The domain entity computes the new value. The data layer persists it through a data source.

## Choose a client-server interaction model and a read strategy

The architect makes these decisions per operation. Consult the reference that matches the design question.

- [Interaction models](references/client-server-interactions.md) · Is one response enough? Can the client poll, or does it need a stream of updates?
- [APIs, communication channels, and transports](references/network-protocols.md) · Which combinations do the device and server support, and what constraints do they impose?
- [Local caching and remote data](references/client-cache.md) · What can the app show immediately? When should it contact the server, and how can it validate a cached response?

For a request limited to one of these decisions, compare the trade-offs of the viable options using the user’s scenario. Explain which change in requirements or operating conditions would make you choose differently.

## Identify entry points and build the dependency graph

For each external trigger, trace the initiating actor or system, the first application component to receive the event, the handler it invokes, and the resulting effect. Choose where to wire dependencies based on which component owns the use case and how long each dependency must live. A self-contained feature can hide its wiring behind its public entry point. A session shared across features may need its own lifecycle owner. Check whether an event handler must outlive the screen that started the operation.

Draw Clean Architecture as concentric rings. Work outward from entities and invariants to application use cases and ports, then to presentation and data access, and finally to platform code and the composition root. Place the project’s actual modules or packages on the diagram. In the build dependency graph, `A → B` means that code in A directly references a public type from B. Dependencies across rings point inward. Label each edge with the types the caller uses. Mark package boundaries where layers share a module. Overlay the graph on the rings if both remain readable.

For each output port, name the module that declares it, the implementation, and the place where the two are bound. Suppose a screen observes state through a use case and a repository connects an event source to a local store. The runtime diagram should show the repository interacting with both sources. The build dependency graph should show which module imports each interface. Verify that every step on the read and write paths has both a contract and an implementation.

For each direct dependency, name the operation in the consuming module and the type it references in the providing module. Distinguish invoking an operation, constructing an object, and reading data. Packaging a library transitively in the app does not by itself give the entry module a direct dependency on it. Check which module actually creates the driver and manages its lifecycle.

Document how the consumer reads the result and how an event leads to a write. Identify the data key and scope shared by both paths. In the rainfall example, the refresh handler writes to the same plot and date that the screen observes.

Check for diamond dependencies. If A reaches D through both B and C, list the two paths, the types each path uses, and why both depend on D. Verify that B and C share one compatible definition of the contract and that each requested dependency injection (DI) key resolves to an unambiguous binding in the selected build. If the two paths must share mutable state, specify its scope. When B and C request different versions of an external library, inspect Gradle’s resolved dependency graph to find the version actually selected. Analyze any conflict or explain why sharing D is intentional. If there are no diamonds, say so briefly.

## Check the design against the requirements

For each agreed acceptance criterion, identify an entry point, the component responsible for the behavior, and a check with an observable result. Verify that the build dependency graph has no cycles, that dependencies follow the documented contracts, and that domain code is independent of frameworks, UI, and concrete storage implementations. Consider swapping one implementation without changing its contract. Which modules would need edits? List unresolved business questions and the design choices they affect. For instance, you can verify which cells change color even while the counter rule is undecided.

Present the design using the [module design template](assets/module-design-template.md). The [mirror stroke example](references/mirror-paint.md) traces acceptance criteria to module dependencies and checks what happens when two rules apply at once.

The [ribbon calculator](references/ribbon-cut.md) hides its dependency wiring behind one feature entry point. In the [rainfall example](references/rainfall.md), follow a background write and the read that follows a screen change. Compare the runtime call to the weather station with the application’s build dependencies.

Compare the lifetimes of the screen, sleep timer, and saved playback position in the [audio player](references/sleep-timer.md). Follow the dependency wiring inside the [template list feature](references/template-list.md). For the [Android mesh](references/android-mesh-server.md), compare the calls between three devices at runtime with the build dependencies of a single APK.

## Project and module READMEs

When the task includes documentation, put each part of the design in the README where readers will look for it. For a discussion, show the proposed boundaries and links in chat. For a targeted change, check the operations and consumers it affects.

- In the project README, describe the purpose, entry points, module map, and relationships between modules. Use relative links to the requirements, feature documents, and module READMEs. For unfinished work, say where to find its current status.
- For an implemented feature, lead readers from their task to a working example with screenshots, the API reference, and instructions for generating the Dokka HTML archive. When using the plugin, follow the [documentation guidelines](../implement-android-code/references/documentation.md). Limit a design proposal to material you can substantiate.
- In each affected module’s README, use stable section headings for operations or components. Describe inputs, results, guarantees, constraints, state ownership, dependencies, and consumers. Distinguish planned work from existing behavior.
- Prepare links to specific sections for use in the pseudocode. Check that the data available to the consumer lets it distinguish the required outcomes. If you had to change a contract, find its consumers in both documentation and code and recheck the affected scenarios.

When the team needs to choose the internal design of each module, pass both the architecture diagram and the original specification to the [pattern selection skill](../select-module-patterns/SKILL.md).
