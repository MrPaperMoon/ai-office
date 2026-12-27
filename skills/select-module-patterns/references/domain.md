# Choosing a domain layer design

## How to choose

1. Start with a confirmed acceptance criterion. List the command and its initiators, the business decision and invariant, the state and its lifetime, the operations at each boundary, and the observable outcome. If two initiators change the same object, check whether command order affects the result. If it does, give a pair of commands and the expected outcome.
2. Find the simplest role that fits. For a direct read or write with no separate business decision, `no_domain` may be enough. For a group of commands, check whether you need to own state that persists between calls, coordinate multiple ports, isolate independent intents, or process messages from several senders in sequence.
3. Compare the benefits and costs using a scenario from the requirements. If several options meet the requirements and their tradeoffs pull in different directions, choose the simpler one. Consider the number of contracts and state owners, synchronization, lifetimes, and failure handling. Justify added complexity with a specific outcome the simpler option cannot deliver.
4. Name your choice and its closest alternative. Show who receives the command, who protects the invariant, and who performs the external effect. Give a check with an observable result. If one module needs several roles, specify each responsibility and the common owner of the invariant.

## Approaches for new designs

| Module type | Domain design |
|---|---|
| UI module with business operations | Use `use_cases` for the operations the screen needs. Choose `actor + use_cases` if several asynchronous sources change shared business state and either command order or the freshness of results affects an acceptance criterion. Use cases retain independent contracts and pass the actor any commands or results that change shared state. |
| Business module | Choose a `manager` when consumers need a common API to manage a subsystem, resource, or session. If a dedicated client with a specific responsibility is sufficient, describe its contract and wire it through DI without assigning an extra architectural role. Consider a structural pattern at the client boundary if integration requires adapting interfaces, simplifying access to a subsystem, or adding behavior. |

In a UI module, this choice determines the business operations. Use the [presentation guide](presentation.md) to decide how to structure the screen and synchronize `ViewState`. Preserve the boundaries and import directions in the diagram.

## Available approaches

The names in this guide describe component roles. Check them against the contracts. For example, Android Developers uses `interactor` and `use case` as synonyms. Here the distinction helps you choose the granularity of operations. [Android Developers on the domain layer](https://developer.android.com/topic/architecture/domain-layer)

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| `no_domain` | A short path to an existing read or write operation with little glue code. | A monolithic design for business logic. Dependencies of the consumer and the business operation become intertwined, making the operation hard to replace, test, or reuse independently. Objects created alongside the consumer may occupy memory before first use. A rule can spread across multiple entry points. | A starting point for a path without its own business decision. For example, a screen saves the theme through a settings contract. |
| `controller` | Accepts related commands and directs actions from one place. Processing rules are easy to check independently of the caller. | Unrelated commands add branches and dependencies as they accumulate. | Compared with `no_domain`, it separates command handling and coordination of the action. The Controller in MVC is a familiar example of this role. |
| `manager` | Provides a shared API for a resource, session, or subsystem. Consumers can use it independently of the underlying implementations. | An overly broad contract couples independent operations. A manager that runs a session needs a defined lifetime and a way to coordinate changes. | Compared with a `controller`, it focuses on the access boundary of a subsystem or resource and its related operations. Inspect the implementation to determine who owns the state. |
| `interactor` | One class built on a repository centralizes shared preparation and additional dependencies for a group of methods. This works well when the methods are used together. | The class needs the combined dependencies of all its methods. A consumer or a test of one operation may receive dependencies needed only by other operations. | Compared with a `manager`, it organizes work around a specific repository API and supplies the dependencies that work requires. For example, `PurchaseInteractor` receives `PurchaseRepository`, authorization, a cache, execution facilities, and analytics. |
| `use_cases` | Each use case serves a specific repository method and receives the dependencies for that operation. This makes the operation easier to test, reuse, and instantiate separately. | More classes and wiring. Concurrent changes to one object still need a shared owner for its invariant. | Compared with an `interactor`, each use case narrows the contract and dependency graph to one operation. For example, purchase history needs authorization and a cache, while checkout needs authorization and analytics. |
| `actor` | Synchronizes changes to shared business state from multiple asynchronous processes. A single actor processes messages for its resource in sequence and checks the invariant before changing state. | You must define the queue’s lifetime and capacity, shutdown behavior, and failure handling. A long-running effect inside the handler delays subsequent commands. An I/O result obtained outside the handler may become stale. | Adds a queue and an owner of shared state to independent use cases. Each use case remains responsible for its operation’s contract. |

To assess allocations, identify which dependencies are actually created with the operation. A narrowly scoped use case can defer creation of dependencies needed by another method, provided the DI container or repository has not already created them.

## Recognize a role from the implementation

- **Controller.** Trace the commands or events it accepts and where it passes control. Examples at different boundaries include `StatusBarController`, `NavigationBarController`, `MediaController`, and `NavController`. On a screen, an `Activity`, `Fragment`, or `UIViewController` can fill this role. [AOSP NavigationBarController](https://android.googlesource.com/platform/frameworks/base/+/38f8607d5a2aa53d4d4a83c3b81449ada5541b06/packages/SystemUI/src/com/android/systemui/navigationbar/NavigationBarController.java) · [Android NavController](https://developer.android.com/reference/androidx/navigation/NavController) · [UIKit UIViewController](https://developer.apple.com/documentation/uikit/displaying-and-managing-views-with-a-view-controller)
- **Manager.** Identify the subsystem it exposes and the boundary it hides. Android managers obtained through `Context.getSystemService` illustrate the API between an app and the system. Examples include `BluetoothManager`, `WifiManager`, `ConnectivityManager`, `AudioManager`, `WindowManager`, `InputMethodManager`, `ClipboardManager`, `AlarmManager`, and `DownloadManager`. For instance, `WifiManager` connects an app call to the system Wi-Fi service through Binder. Use that chain to determine the role and check state ownership separately. [Android getSystemService](https://developer.android.com/reference/android/content/Context#getSystemService(java.lang.Class)) · [AOSP WifiManager](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/heads/android16-release/framework/java/android/net/wifi/WifiManager.java)

## Synchronize asynchronous operations

Show a sequence that breaks the invariant. For instance, applying a promo code and changing the address both trigger cart recalculations. The response for the old address arrives after the current one. An actor for that cart orders incoming commands and compares the response version with the current cart version. This check lets it reject stale results. The queue determines processing order. The business rule determines whether a result is still valid.

Choose a simpler implementation if delivery is already sequential, a brief critical section can protect the transition, or an atomic write is enough. If you need an actor, specify the resource key, queue lifetime, and expected outcome of conflicting commands. Describe priority, message durability, and coordination of external effects with state when an acceptance criterion depends on them. [Actor model and message processing](https://doc.akka.io/libraries/akka-core/current/typed/guide/actors-intro.html)

## Wire a dedicated client

Name the contract the consumer uses, the concrete client, and the composition root. Bind an existing implementation of the contract through DI and choose its lifetime to fit the scenario. For example, `PickupPointsAdapter` implements the `PickupPoints` port over `CarrierClient`, and the composition root binds the port to the adapter. Choose a structural pattern based on the problem at the boundary. [Structural pattern catalog](patterns/structural.md)

- Reconcile different client and port interfaces. [Adapter](patterns/adapter.md)
- Hide several clients behind one convenient operation. [Facade](patterns/facade.md)
- Add behavior to an existing contract, such as call metrics. [Decorator](patterns/decorator.md)
- Control access to an implementation, for example by creating an expensive client on first use. [Proxy](patterns/proxy.md)
- Let the abstraction and implementation evolve independently when both vary in this task. [Bridge](patterns/bridge.md)

If a command must be passed as an object, for example to store it for later execution, consider [Command](patterns/command.md). A business operation named `Execute` tells you nothing by itself about how the command is passed.
