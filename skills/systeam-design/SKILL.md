---
name: systeam-design
description: Design Android and KMP module boundaries, integrate a feature from its requirements specification, and write project and module READMEs. Identify the owner of each contract, map dependencies according to Clean Architecture, and define the responsibilities of the app’s entry point. For each client-server operation, choose an interaction model, a protocol, and an on-device caching strategy.
---

# Designing the module structure

If the user invokes the plugin directly, act as the Product Owner (PO) and [run Grill Me](../implement-android-code/references/grill-me.md) first. If the PO has already conducted the interview for this task, use the existing interview record.

As the architect or technical lead, define the module boundaries needed to implement the agreed behavior. If the team sends the specification back for revision because a step is missing from the user journey, defer decisions that depend on that transition. Retain any design decisions that still apply to independent scenarios.

When using this skill as part of the plugin, follow the [team workflow](../implement-android-code/references/agent-team.md). Give the Team Lead the architecture diagram and links to the contracts. If a product decision changes, identify the affected guarantees and all consumers that rely on them so the PM can [communicate the decision](../implement-android-code/references/agent-team.md#how-to-share-a-decision).

Start with the product goal, acceptance criteria, user journey, and `Given` / `When` / `Then` scenarios. Keep their original identifiers. For an existing codebase, check the design against the build configuration, cross-module imports, entry points, and the code that constructs and wires dependencies. Identify existing modules, flag those that need changes, and list proposed additions. If you have only a requirements specification, label the diagram as a proposed design.

## Identify features from the required behavior

Trace each scenario from the initial event to an outcome the user or caller can observe. Group the steps by responsibility. For each UI feature, identify the user action, the UI state the screen displays, and the operation it invokes. For a feature that implements a business rule without a UI, document the rule, its inputs and result, and the conditions that trigger it. A screen, a system event handler, and a background job can all invoke the same business operation. Reference the feature from each applicable entry point.

Use `Given` to identify the inputs to each decision and their sources. For each item of state, document its owner, readers, writers, lifetime, and access contract. Derive the internal event handlers from `When` and `Then`. For each handler, identify the component that owns it, the triggering event, the decision or transformation, and the observable result or side effect. A tap and a keyboard selection can invoke the same operation through different entry points.

## Assign owners and define module boundaries

Clean Architecture isolates business rules from the UI, transport, and storage. Follow the user journey and identify the component that makes each decision. For each boundary, name a concrete implementation change that can stay on one side of it. The dependency rule limits which types the code in an inner layer can reference. Use the modules’ responsibilities to decide whether you need a separate interface or use case class and which module should own it.

- **Entity / domain.** Define the domain types, their invariants, and the use cases that apply the business rules. If a boundary requires a port, define its contract in terms of operations and types available to the consumer. Verify the business rule with controlled inputs, independently of the UI and infrastructure.
- **Data and external systems.** Identify the component that implements each port by the role it plays. An event handler receives SDK callbacks, a client fetches a reading from a weather station, and a repository reads and writes data through a DAO. Identify the source of truth and the component that maps external models to domain types.
- **Presentation.** Show how the screen and its UI state holder interact with domain operations and how the state holder maps the results to UI state. Follow the project’s conventions for handling UI events.
- **Modules and packages.** Document the path, responsibility, public contract, and direct consumers of each module or package. A package within a module can represent a logical layer. Justify a separate build module with a concrete need, such as testing a rule independently of the infrastructure or sharing one implementation across features.

## Check the responsibility of the entry point

Apply the single responsibility principle (SRP) to the app’s entry module. State its responsibility, then check it against two changes. Which module selects a new start destination? Which module changes the storage schema? If a migration requires editing the entry point while the storage contract stays the same, trace the direct dependency and move the work to the module that owns storage or session setup. For each outgoing edge from the entry module, identify the call the app shell needs to make. To verify the dependency inversion principle (DIP), locate the module that declares each port and the code that binds its implementation, then check the direction of the dependencies in the graph.

If the diagram names a design pattern, check its intent against the corresponding entry in the bundled catalog. Describe the problem, map the pattern’s participants to types in the project, and link to that entry. For example, an Adapter converts an SDK interface into the interface the client expects. For a controller, handler, or store, identifying its role is sufficient. [Local pattern catalog](../select-module-patterns/references/patterns/catalog.md) · [Adapter](../select-module-patterns/references/patterns/adapter.md)

## Trace reads and writes across boundaries

For each observable result, such as a UI field, API response, or outbound event, trace the read path from the consumer through the actual components to the data source. Identify where the value originates, which component updates it, and how the consumer observes the result. For an event stream, show the initial snapshot, subsequent updates, and subscription lifetime when they affect the scenario.

For each change to persistent data, identify the trigger, such as a UI action, REST request, SDK event, or call from another service. Trace the command to the component that makes the business decision, the operation it calls across the boundary, the component that writes the data, and the backing store. Specify when readers can observe the change. Include internal writes that populate a cache, refresh a catalog, or apply a network event. For in-memory state, identify the owner and lifetime. For cached data, distinguish the authoritative source, the stored projection, and the source the consumer reads. The domain entity computes the new value. The data layer writes it through a data source.

## Choose a client-server interaction model and a read strategy

The architect chooses how each operation communicates with the server and where it reads data. Consult the reference that addresses the decision at hand.

- [Interaction models](references/client-server-interactions.md) · When is one response sufficient? When can the client poll? Which side needs a stream of messages?
- [APIs, communication channels, and transports](references/network-protocols.md) · Which options work together? How do device and server capabilities constrain the choice?
- [Local caching and remote data](references/client-cache.md) · What can the app display immediately? When should it contact the server, and how can it validate a cached representation?

If the request concerns only this choice, compare the benefits and costs of the viable options in the user’s scenario. Explain what would have to change for you to recommend a different option.

## Identify entry points and build the dependency graph

For each external trigger, identify the caller or event source, the first app component to receive the event, the handler it invokes, and the resulting effect. Choose a composition root based on which component owns the use case and how long its dependencies must live. A feature that owns an entire flow can wire its dependencies behind a public entry point. If a session spans multiple features, give it a separate owner when its lifecycle requires one. Check the handler’s lifetime if the user can close the screen before the operation completes.

Draw the layers of Clean Architecture as concentric rings. Start with entities and invariants at the center. Work outward through application use cases and their ports, then presentation and data access, and finally platform code and the composition root. Place the project’s modules or packages in the appropriate rings. In the build dependency graph, `A → B` means that source code in `A` directly references a public type from `B`. Arrows that cross rings point inward. Label each edge with the types the consumer uses. If several layers share a module, mark the package boundaries. You can overlay the graph on the rings if both remain legible.

For each output port, identify the module that declares it, the component that implements it, and the code that binds the two. For example, a screen observes state through a use case, and a repository connects an event source to a local store. Show the repository’s interactions with both sources in the runtime diagram. In the build dependency graph, show which module imports the interface for each interaction. Verify that every step on each read and write path has a concrete contract and an implementation.

For each direct edge, identify the operation in the source module and the type it uses from the target module. Distinguish starting an operation, constructing an object, and consuming data. Packaging a library as a transitive dependency does not, by itself, justify a direct edge from the entry module. Check which module actually creates the driver and manages its lifecycle.

Document both paths for each observable result. Trace the read from the consumer to the source and the write from the triggering event to the store. Identify the key and scope shared by the write and the subscription. In the rainfall example, both paths use `ReadingKey(plot, date)` for the same plot and date.

Check for diamond dependencies. If `A` depends on `D` through independent branches `B` and `C`, list both paths, the types each uses, and why they converge on `D`. Verify that both branches use a single definition of the shared contract at a compatible version. Check that each requested dependency injection (DI) key resolves to exactly one binding in the selected configuration. If the branches must share mutable state, specify its scope. If they request different versions of an external library, inspect the resolved dependency graph to see which version Gradle selected. Investigate any conflict or explain why both paths need `D`. If the graph contains no diamonds, say so briefly.

## Check the design against the requirements

Map each agreed acceptance criterion to an entry point, the component that owns the behavior, and a check with an observable outcome. Verify that the build dependency graph is acyclic, that dependencies follow the documented contracts, and that domain code is independent of frameworks, UI, and concrete storage implementations. Consider replacing one implementation while keeping its contract intact. List the modules that would need changes. Identify open business questions and the design decisions they affect.

Document the design using the [module design template](assets/module-design-template.md).

The [ribbon cutting calculator](references/ribbon-cut.md) wires its dependencies behind a single feature entry point. In the [rainfall example](references/rainfall.md), trace a background write and a read after the user switches screens. Compare the runtime request path to the weather station with the app’s build dependency graph.

In the [audio player example](references/sleep-timer.md), compare the lifetimes of the player screen, the timer in the background playback session, and the saved playback position. Trace how the [template list feature](references/template-list.md) wires its own dependencies. In the [Android mesh example](references/android-mesh-server.md), compare the sequence of calls across three devices with the build dependency graph for a single APK.

## Project and module READMEs

When preparing project documentation, distribute the design across the project and module READMEs. If the user asked only to discuss the design, present the proposed boundaries and links in chat. For a local change, check the affected operations and their consumers.

- In the project README, describe the app’s purpose and entry points. Map the modules and their dependencies. Use relative links to the requirements specification, feature documentation, and module READMEs. For work in progress, tell readers where to find the current status.
- For an implemented feature, guide readers from the task they need to perform to a working example with screenshots, the API reference, and instructions for building the Dokka HTML archive. When using the plugin, follow the [documentation guidelines](../implement-android-code/references/documentation.md). For a proposed design, include only confirmed information.
- In each affected module’s README, use stable section headings for operations or components. Document inputs, results, guarantees, constraints, state ownership, dependencies, and consumers. Distinguish planned behavior from what the module already implements.
- Prepare links to the relevant README sections for use in pseudocode. Verify that consumers can distinguish the required outcomes using the data the contract exposes. If you change a contract, locate its consumers in both documentation and code and recheck the affected scenarios.

When the team is ready to choose the internal architecture of each module, pass the design and the original requirements specification to the [pattern selection skill](../select-module-patterns/SKILL.md).
