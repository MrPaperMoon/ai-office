---
name: systeam-design
description: Use to design a modular structure, integrate a feature based on its requirements, and prepare project and module READMEs. Identify contract owners, map dependencies in Clean Architecture, and define the responsibility of the application entry point. For client-server operations, choose an interaction model, a protocol, and an on-device caching strategy.
---

# Design a modular structure

As the architect or technical lead, define the boundaries needed to implement the agreed behavior. If the requirements were sent back because of a gap in the user journey, defer decisions that depend on the missing transition. Keep decisions that still work for independent scenarios.

When working as part of the plugin, follow the [team rules](../implement-android-code/references/agent-team.md). Give the Team Lead the diagram and links to the contracts. If a product decision changes, identify the affected guarantees and every affected consumer for the PM so they can [share the answer](../implement-android-code/references/agent-team.md#how-to-share-a-decision).

Start with the goal, acceptance criteria, user journey, and Given / When / Then scenarios. Preserve their IDs. If code exists, check the design against the build configuration, cross-module imports, entry points, and the places where objects are wired together. Identify existing modules, the ones that will change, and any you propose adding. If you have only the requirements, label the diagram as a design proposal.

## Derive features from behavior

Trace each scenario from its first event to the observable result. Group steps by responsibility. For each UI feature, name the user action, the state shown, and the operation invoked. For a feature that consists entirely of business logic, describe the rule, its input, its result, and what triggers it. One business feature can serve a screen, a system event, and a background job. Reference it from each relevant entry point.

From Given, extract the data needed for the decision and its sources. Identify who owns the state, who reads or changes it, how long it must live, and which contract exposes it. Derive the internal handlers from When and Then. For each handler, specify the event, the decision or transformation, the observable result or side effect, and the responsible component. A tap and a keyboard selection can invoke the same operation through different entry points.

## Assign ownership and draw boundaries

Clean Architecture isolates business rules from the UI, transport, and storage. Start with the user journey and the owner of each decision. Identify the technical change each boundary would contain. The dependency rule limits which types the inner code can know about. Use module responsibilities to decide whether you need a separate interface or use case class and which module should own it.

- **Entity / domain.** Put domain types, invariants, and use cases that apply the rules here. If a boundary needs a port, express it in operations and types available to the consumer. Verify the business rule with controlled inputs independently of the UI and infrastructure.
- **Data and external systems.** Identify the implementation of each port by its role. An event handler receives an SDK callback, a client requests a reading from a station, and a repository reads and writes data through a DAO. Specify the source of truth and where the external model is mapped to the domain model.
- **Presentation.** Connect the screen and the owner of UI state to domain operations. Show how a result becomes screen state. Follow the project’s conventions for handling UI events.
- **Modules and packages.** For each one, specify the path, responsibility, public contract, and direct consumers. A logical layer can be a package inside a module. Justify a separate build boundary with a concrete need, such as testing a rule independently of the infrastructure or using one implementation across several features.

## Check the responsibility of the entry point

State the single responsibility of the entry point module (SRP). Test it against two changes in the task. Who changes the initial route? Who changes the storage schema? If a migration leaves the storage contract intact but requires a source change in the entry point, find the direct dependency and move the work to the module that owns storage or session setup. For every edge leaving the entry point module, name the call the app shell needs. Check dependency direction on the graph by identifying the port owner and where the implementation is bound (DIP).

When the diagram names a design pattern, check its intent against the local pattern reference. Describe the problem and participants using project types and link to the corresponding entry in the bundled catalog. For example, Adapter fits when a component converts an SDK interface into one the client expects. For a controller, handler, or store, naming its role is sufficient. [Local pattern catalog](../select-module-patterns/references/patterns/catalog.md) · [Adapter](../select-module-patterns/references/patterns/adapter.md)

## Trace reads and writes across boundaries

For each observable result (a screen field, API response, or outbound event), trace the path from the consumer through the actual components to a specific source. State where the value originates, who updates it, and how the consumer observes the result. For an event stream, show the initial snapshot, subsequent changes, and lifetime of the subscription when they affect the scenario.

For every change to persisted data, specify the initiator (UI, REST, an SDK event, or another service), command, owner of the business decision, operation at the boundary, writer, storage location, and point when the result becomes visible. Include internal writes such as populating a cache, updating a catalog, or applying a network event. For in-memory values, name the owner and lifetime. If there is a cache, distinguish the original source of the fact, the stored projection, and the source used for reads. The business entity computes the new value. The data layer writes it through a data source.

## Choose how to communicate with the server and read data

The architect owns this decision. Open the reference for the choice the specific operation requires.

- The [guide to interaction models](references/client-server-interactions.md) covers when one response is enough, when polling works, and who needs a stream of messages.
- The [guide to APIs, communication channels, and transports](references/network-protocols.md) explains which options can be combined and what constrains the choice on the device and server.
- The [guide to local caching and remote data](references/client-cache.md) covers what to show immediately, when to contact the server, and how to validate the stored copy.

If the user is asking only about this choice, use their scenario to show the benefits and costs of the viable options. State which change in conditions would lead you to prefer another option.

## Identify entry points and build the graph

For each external trigger, name the initiator, the first application component, the handler it calls, and the final effect. Choose the composition root based on who owns the scenario and how long its dependencies live. A feature that owns a complete journey can wire its dependencies behind a public entry point. If several features share a session, give the session a separate owner when its lifecycle requires one. Account for the handler’s lifetime when the screen can close before the operation finishes.

Draw Clean Architecture as concentric rings. From the center outward, place entities and invariants, application use cases and their ports, presentation and data access, then platform mechanisms and the composition root. Map the project’s actual modules or packages onto the rings. In the build dependency graph, `A → B` means the source code in A depends directly on a public type in B. Arrows crossing ring boundaries point inward. Label the types each module consumes. If multiple rings share a module, mark the package boundaries. You can overlay the graph on the rings if the result stays readable.

For each output port, identify the owner, implementation, and binding site. For example, a screen gets state through a use case, while a repository connects an event source to local storage. Show both connections to data sources on the runtime diagram. On the build graph, show who imports the interface for each connection. Check that every step on each read and write path has a concrete contract and implementation.

For every direct edge, name the operation in the source module and the type it uses from the target module. Distinguish starting an operation, creating an object, and consuming data. Shipping a library as a transitive dependency alone does not justify a direct edge from the entry point. Find the module that actually creates the driver and manages its lifetime.

Document both paths for the observable result, from the reader to the source and from the event to the write. Specify the data key and lifetime shared by the write and the observation. In the rainfall example, the same plot and date form the key for both writing and observing the reading.

Check for diamond dependencies. Look for a shared module D reachable from A through independent branches B and C. List both paths, the types used, and why the paths converge. Verify that both branches use the same definition of the shared contract at a compatible version and that each requested DI key has an unambiguous binding in the selected configuration. If the branches need to share mutable state, specify its scope. If they request different versions of an external library, check which version the build actually selected in the resolved dependency graph. Analyze any conflict or explain why the convergence is justified. In a simple project, noting the absence of diamonds is enough.

## Check the design against the requirements

Map each settled criterion to an entry point, the owner of the behavior, and a check with an observable outcome. Verify that the graph is acyclic, the dependencies match the documented contracts, and the domain is independent of frameworks, UI, and specific storage implementations. Imagine replacing one technical detail while keeping its contract intact and list the modules that would need to change. Identify open business questions and the decisions they affect. For example, while the formula for a counter is under discussion, verify separately which cells change color.

Use the [module design template](assets/module-design-template.md) to present the result. [Mirror stroke](references/mirror-paint.md) shows how to move from criteria to a graph and verify a rule when conditions overlap.

In the [example of cutting ribbon to length](references/ribbon-cut.md), the feature wires its dependencies behind a single entry point. In the [rainfall example](references/rainfall.md), trace a background write and a read after switching screens. Compare the path of a request to the station with the application’s build graph.

For a background session, compare the lifetimes of the screen, timer, and saved position in the [audio player example](references/sleep-timer.md). In the [template list](references/template-list.md), trace how the feature wires its own dependencies. In [Android mesh](references/android-mesh-server.md), compare the sequence of calls across three devices with the build graph of one APK.

## Project and module READMEs

When writing project documentation, distribute the material across the relevant READMEs. If the user asked only for a discussion, show the proposed boundaries and links in chat. For a local change, check the affected operations and their consumers.

- In the project README, describe the purpose, entry points, module map, and relationships between modules. Use relative links to the requirements, feature documents, and module READMEs. For unfinished work, say where to find its current status.
- For an implemented feature, guide the reader from the task to a working example with screenshots, a reference for the operations, and instructions for building a Dokka HTML archive. When working as part of the plugin, follow the [documentation rules](../implement-android-code/references/documentation.md). For a design proposal, include only confirmed material.
- In each affected module’s README, use stable section headings for operations or components. Describe inputs, results, guarantees, constraints, state ownership, dependencies, and consumers. Distinguish planned work from existing behavior.
- Prepare links to specific sections for use in the pseudocode. Check that the data available to the consumer lets it distinguish the required outcomes. If you had to change a contract, find its consumers in both documentation and code and recheck the affected scenarios.

When the module boundaries are ready and you need to choose each module’s internal architecture, pass the diagram and the original requirements to the [pattern selection skill](../select-module-patterns/SKILL.md).
