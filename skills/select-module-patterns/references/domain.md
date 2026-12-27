# Domain layer — pattern selection criteria

## How to choose

1. Pick a confirmed acceptance criterion. Identify the command, who can issue it, the business decision it triggers, and the invariant that must hold. Trace the state it affects, how long that state lives, which calls cross a boundary, and what the caller can observe. If two callers can change the same object, check whether command order matters. If it does, show a pair of commands and the expected outcome.
2. Find the simplest design that fits. For a direct read or write with no business decision of its own, `no_domain` may suffice. For a group of commands, check whether you need to keep state between calls, coordinate multiple ports, give independent operations their own contracts, or process messages from several senders in sequence.
3. Compare the trade-offs using a scenario from the requirements. Consider the number of contracts and state owners, their lifetimes, synchronization, and failure handling. If several options meet the requirements and none has a clear advantage, choose the simpler one. Justify added complexity by showing an outcome the simpler design cannot deliver.
4. Name your choice and the closest alternative. Trace who receives the command, who enforces the invariant, and who performs the external side effect. Describe a test with an observable result. If one module needs several roles, explain each one and identify the single owner responsible for enforcing the shared invariant.

## Approaches for new designs

| Module type | Choice for the domain layer |
|---|---|
| UI module with business operations | Use `use_cases` for the operations the screen needs. Choose `actor + use_cases` when several asynchronous sources update shared business state and an acceptance criterion depends on command order or on whether results are still valid when they arrive. Each use case keeps its own contract and passes any commands or results that change shared state to the actor. |
| Business module | Choose a `manager` when callers need a shared API to manage a subsystem, resource, or session. If a dedicated client can do the job, describe its contract and inject it directly. Consider a structural pattern at the client boundary if you need to reconcile interfaces, simplify access to a subsystem, or add behavior. |

In a UI module, this choice covers the business operations. To decide how to structure the screen and keep `ViewState` consistent, follow the [presentation layer guidelines](presentation.md). Preserve the module boundaries and the direction of imports shown in the diagram.

## Overview of the options

Identify roles by what each contract promises. Terminology varies. For example, the Android Developers guide uses `interactor` and `use case` interchangeably. This guide distinguishes the two to help you decide whether to group operations or give each one its own contract. [Android Developers guide to the domain layer](https://developer.android.com/topic/architecture/domain-layer)

| Approach | Benefits | Costs and limitations | What it adds |
|---|---|---|---|
| `no_domain` | The caller uses an existing read or write operation directly, with little glue code. | If business rules creep into the caller, the operation and its dependencies become hard to isolate, test, or reuse. Different entry points can end up enforcing different versions of the same rule. Eagerly creating dependencies with the caller can also consume memory before first use. | A starting point for a path with no business decision of its own. For example, a screen saves the selected theme through a settings interface. |
| `controller` | Accepts related commands and coordinates the work in one place. You can test how commands are handled independently of the caller. | Each unrelated command introduces more branching and dependencies. | Moves command handling and coordination out of the caller in a `no_domain` design. The Controller in MVC is a familiar example. |
| `manager` | Exposes a shared API for a resource, session, or subsystem. Callers can use it without knowing which components do the work. | A broad contract can couple unrelated operations. If the manager runs a session, define its lifetime and how it coordinates changes. | A `controller` routes commands. A manager defines how callers access a resource or subsystem and the operations it supports. Inspect the implementation to see who owns the state. |
| `interactor` | Groups methods that use the same repository and share setup or additional dependencies. This works well when callers use the methods together. | The class needs the combined dependencies of all its methods. A caller or test that uses just one operation may still have to supply dependencies for the others. | Where a `manager` exposes a subsystem, an interactor organizes work around a specific repository API. For example, `PurchaseInteractor` takes a `PurchaseRepository`, an authorization service, a cache, an execution context, and an analytics client. |
| `use_cases` | Each use case handles one repository method and takes only the dependencies that operation needs. You can instantiate, test, and reuse it in isolation. | More classes to define and wire together. If commands can update the same object concurrently, someone still needs to enforce its invariant. | Splitting an `interactor` by operation narrows each contract and its dependency graph. For example, loading purchase history needs authorization and a cache. Checking out needs authorization and analytics. |
| `actor` | Serializes changes to shared business state from multiple asynchronous sources. One actor handles messages for its resource one at a time and checks the invariant before each change. | Define queue capacity, lifetime, shutdown, and error handling. Long-running work inside the handler delays subsequent commands. I/O performed outside the handler may return a stale result. | Gives independent use cases a queue and a single owner for shared state. Each use case still defines the contract for its own operation. |

To estimate allocations, check which dependencies are actually instantiated along with the operation. Splitting out a use case can defer allocating objects needed only by other methods, provided the DI container or the repository has not already created them.

## How to identify a component’s role from its implementation

- **Controller.** Trace the commands or events the component receives and where it passes control. Examples at different boundaries include `StatusBarController`, `NavigationBarController`, `MediaController`, and `NavController`. On a screen, an `Activity`, `Fragment`, or `UIViewController` can play this role. [AOSP NavigationBarController](https://android.googlesource.com/platform/frameworks/base/+/38f8607d5a2aa53d4d4a83c3b81449ada5541b06/packages/SystemUI/src/com/android/systemui/navigationbar/NavigationBarController.java) · [Android NavController](https://developer.android.com/reference/androidx/navigation/NavController) · [UIKit UIViewController](https://developer.apple.com/documentation/uikit/displaying-and-managing-views-with-a-view-controller)
- **Manager.** Identify the subsystem the component exposes and what it hides from the caller. Android managers obtained through `Context.getSystemService` illustrate the API boundary between an app and the system. Examples include `BluetoothManager`, `WifiManager`, `ConnectivityManager`, `AudioManager`, `WindowManager`, `InputMethodManager`, `ClipboardManager`, `AlarmManager`, and `DownloadManager`. For instance, `WifiManager` forwards calls from the app to the system Wi-Fi service over Binder. Trace that call to identify the manager’s role. Check state ownership separately. [Android getSystemService](https://developer.android.com/reference/android/content/Context#getSystemService(java.lang.Class)) · [AOSP WifiManager](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/heads/android16-release/framework/java/android/net/wifi/WifiManager.java)

## Coordinating asynchronous operations

Start with a sequence that could break an invariant. A customer applies a promo code and then changes the delivery address. Both actions trigger a recalculation. The total for the new address arrives first, followed by the total for the old address. The actor for this cart processes commands in queue order and checks each response against the current cart version. That version check lets it discard the stale total. The queue establishes processing order. The business rule determines whether a result is still valid.

Use a simpler implementation if messages already arrive in sequence, a short critical section can protect the transition, or an atomic write suffices. If you need an actor, specify the resource key, how long the queue lives, and the expected outcome when commands conflict. If an acceptance criterion depends on message priority, durability, or consistency between state and external side effects, explain how the design handles that requirement. [Actor model and message processing](https://doc.akka.io/libraries/akka-core/current/typed/guide/actors-intro.html)

## How to integrate a dedicated client

Identify the contract the caller depends on, the concrete client, and the composition root. Bind the implementation through dependency injection and choose a scope that fits the scenario. For example, `PickupPointsAdapter` implements the `PickupPoints` port by calling `CarrierClient`. The composition root binds that port to the adapter. Choose a structural pattern according to the problem at this boundary. [Structural pattern catalog](patterns/structural.md)

- Use an [Adapter](patterns/adapter.md) when the client interface differs from the port the caller expects.
- Use a [Facade](patterns/facade.md) to expose a single operation that coordinates several clients.
- Use a [Decorator](patterns/decorator.md) to add behavior, such as collecting call metrics, while preserving the contract.
- Use a [Proxy](patterns/proxy.md) to control access to an implementation, for example by creating an expensive client on first use.
- Use a [Bridge](patterns/bridge.md) when the abstraction and its implementation both need to evolve independently.

If callers need to pass a request as an object, perhaps to store it for later execution, consider [Command](patterns/command.md). The name `Execute` alone tells you nothing about how a business operation receives a command.
