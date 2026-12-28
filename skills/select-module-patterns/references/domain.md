# Domain layer — pattern selection criteria

## How to choose

1. Start with a confirmed acceptance criterion. Identify the command, its initiators, the business decision it triggers, and the invariant that decision must preserve. Specify the affected state, its lifetime, the operations at each boundary, and the observable outcome. If two initiators modify the same object, check whether command order affects the result. If it does, give a pair of commands and the expected outcome.
2. Choose the simplest role that meets the criterion. For a direct read or write with no separate business decision, consider `no_domain`. For a group of commands, determine whether a component needs to own state that persists between calls, coordinate several ports, separate independent intents, or process messages from multiple senders sequentially.
3. Compare the benefits and costs using a scenario from the requirements. If several designs meet the requirements but their benefits and costs point to different choices, choose the simpler one. Account for the number of contracts and state owners, synchronization, lifetimes, and failure handling. Justify additional complexity with a specific outcome the simpler design cannot deliver.
4. Identify the selected design and its closest alternative. Trace the command to its handler, the component that enforces the invariant, and the component that performs the external side effect. Describe a check with an observable result. If a module combines several roles, specify each role’s responsibility and identify the single owner of the shared invariant.

## Approaches for new designs

| Module type | Choice for the domain layer |
|---|---|
| UI module with business operations | Choose `use_cases` for the business operations the screen invokes. Choose `actor + use_cases` if multiple asynchronous sources update shared business state and an acceptance criterion depends on command order or on whether a result is still valid when it arrives. Each use case retains its own contract and sends the actor any commands or results that change the shared state. |
| Business module | Choose a `manager` when consumers need a common API to manage a subsystem, resource, or session. If a dedicated client can fulfill the responsibility, describe its contract and inject it without introducing an additional architectural role. At the client boundary, choose a structural pattern if you need to reconcile interfaces, simplify access to a subsystem, or extend existing behavior. |

In a UI module, this decision applies to the screen’s business operations. Use the [presentation layer guidelines](presentation.md) to choose the screen architecture and determine how to keep `ViewState` consistent. Preserve the module boundaries and the direction of imports in the module diagram.

<a name="знания-о-вариантах"></a>

## Overview of the options

The terms in this guide describe component roles. Check them against the contracts. For example, Android Developers uses `interactor` and `use case` as synonyms. Here, the distinction helps you choose the granularity of operations. [Android Developers guide to the domain layer](https://developer.android.com/topic/architecture/domain-layer)

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| `no_domain` | The caller invokes an existing read or write operation directly, with minimal coordination code. | This approach makes the business logic monolithic. Embedding the rules in the caller couples its dependencies to those of the operation. This makes the operation harder to substitute, test, or reuse independently. Dependencies created with the caller can occupy memory before first use. Multiple entry points can implement the same rule inconsistently. | Use this as a starting point for a path with no business decision of its own. For example, a screen saves the selected theme through the settings API. |
| `controller` | A controller accepts related commands and coordinates their execution in one place. You can test command handling independently of the caller. | Unrelated commands add branches and dependencies to the controller. | A controller extracts command handling and coordination from the caller in a `no_domain` design. The Controller in MVC illustrates this role. |
| `manager` | A manager exposes a common API for a resource, session, or subsystem. Consumers depend on that API regardless of which components implement the operations. | An overly broad contract couples unrelated operations. If the manager controls a session, define the session’s lifetime and how the manager coordinates updates. | A `controller` coordinates commands. A manager defines the access boundary for a resource or subsystem and the operations available through it. Inspect the implementation to determine which component owns the state. |
| `interactor` | An interactor groups methods that call the same repository and share setup logic and additional dependencies. This works well when consumers call those methods together. | The class requires the combined dependencies of all its methods. A caller or test that uses a single operation may still receive dependencies that only the other methods need. | A `manager` exposes a subsystem API. An interactor groups operations around a specific repository API and supplies the dependencies they need. For example, `PurchaseInteractor` takes a `PurchaseRepository`, an authorization service, a cache, an execution context, and an analytics client. |
| `use_cases` | Each use case calls one repository method and takes only the dependencies its operation needs. You can instantiate, test, and reuse each use case independently. | There are more classes to define and wire together. Concurrent updates to the same object still require a single owner for its invariant. | Splitting an `interactor` into use cases narrows each contract and dependency graph to one operation. For example, loading purchase history requires authorization and a cache. Completing a purchase requires authorization and analytics. |
| `actor` | An actor serializes updates to shared business state from multiple asynchronous sources. It processes one message at a time for its resource and checks the invariant before each state change. | Define the queue’s lifetime and capacity, shutdown behavior, and error handling. A long-running side effect in the handler delays subsequent commands. I/O outside the handler can return stale results. | An actor adds a message queue and a single owner of shared state to a set of independent use cases. Each use case still defines the contract for its own operation. |

To estimate allocations, identify which dependencies the application instantiates when it creates the operation. A use case with a narrow contract can defer allocation of objects needed only by other methods, provided the dependency injection (DI) container or repository has not already created them.

## How to identify a component’s role from its implementation

- **Controller.** Trace the commands or events the controller receives and the components it delegates to. `StatusBarController`, `NavigationBarController`, `MediaController`, and `NavController` illustrate this role at different API boundaries. At the screen level, an `Activity`, `Fragment`, or `UIViewController` can serve as the controller. [AOSP `NavigationBarController`](https://android.googlesource.com/platform/frameworks/base/+/38f8607d5a2aa53d4d4a83c3b81449ada5541b06/packages/SystemUI/src/com/android/systemui/navigationbar/NavigationBarController.java) · [Android `NavController`](https://developer.android.com/reference/androidx/navigation/NavController) · [UIKit `UIViewController`](https://developer.apple.com/documentation/uikit/displaying-and-managing-views-with-a-view-controller)
- **Manager.** Identify the subsystem the manager exposes and the boundary it hides from the caller. Android managers available through `Context.getSystemService` illustrate the API boundary between an app and a system service. Examples include `BluetoothManager`, `WifiManager`, `ConnectivityManager`, `AudioManager`, `WindowManager`, `InputMethodManager`, `ClipboardManager`, `AlarmManager`, and `DownloadManager`. For example, `WifiManager` connects an app call to the system Wi-Fi service through Binder. Identify the manager’s role from that call chain and check state ownership separately. [Android `getSystemService`](https://developer.android.com/reference/android/content/Context#getSystemService(java.lang.Class)) · [AOSP `WifiManager`](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/heads/android16-release/framework/java/android/net/wifi/WifiManager.java)

<a name="синхронизация-асинхронных-операций"></a>

## Coordinating asynchronous operations

Show a sequence that violates a business invariant. For example, applying a promo code and changing the delivery address each trigger a cart recalculation. The total for the new address arrives first, followed by the total for the previous address. The actor for this cart processes commands in queue order and compares the version in each response with the current cart version. This check lets the actor reject a stale result. The queue determines processing order. The business rule determines whether a result still applies.

Choose a simpler implementation if delivery is already sequential, a short critical section can protect the transition, or an atomic write suffices. If the operation requires an actor, specify the resource key, the lifetime of the queue, and the expected outcome of conflicting commands. Address message priority, durability, and consistency between state and external side effects when an acceptance criterion depends on them. [Actor model and message processing](https://doc.akka.io/libraries/akka-core/current/typed/guide/actors-intro.html)

## How to integrate a dedicated client

Identify the contract the caller consumes, the concrete client, and the composition root. Bind the implementation to the contract through DI and choose the scope based on the scenario. For example, `PickupPointsAdapter` implements the `PickupPoints` port by delegating to `CarrierClient`. The composition root binds `PickupPoints` to `PickupPointsAdapter`. Choose the structural pattern that addresses the specific integration problem. [Structural pattern catalog](patterns/structural.md)

- Use an [Adapter](patterns/adapter.md) to translate between a client’s interface and the port the caller expects.
- Use a [Facade](patterns/facade.md) to expose a single operation that encapsulates the calls to several clients.
- Use a [Decorator](patterns/decorator.md) to add behavior, such as recording call metrics, while preserving the original contract.
- Use a [Proxy](patterns/proxy.md) to control access to an implementation, for example by deferring construction of an expensive client until the first call.
- Use a [Bridge](patterns/bridge.md) when the abstraction and its implementation vary independently and both need to evolve.

Consider [Command](patterns/command.md) if a caller needs to pass a request as an object, for example to store it for deferred execution. A business operation named `Execute` gives no indication of how the caller passes the command.
