# Structural patterns

[All categories](catalog.md)

Identify the boundary between the participating objects. Adapter reconciles incompatible interfaces, Facade encapsulates a sequence of calls, and Bridge separates an abstraction from an implementation that can vary independently. Decorator extends behavior, and Proxy controls access. Use Composite for a tree of objects with a common operation and Flyweight for state shared by many objects.

| Pattern | Scenario |
|---|---|
| [Adapter](adapter.md) | The scheduler’s `Delay` port reports milliseconds, and `SecondsDriver` returns whole seconds. |
| [Bridge](bridge.md) | Notice format (regular or urgent) and delivery channel (screen or log) vary independently. |
| [Composite](composite.md) | A playlist contains individual tracks and nested playlists that all expose a duration. |
| [Decorator](decorator.md) | A document reader needs to count calls while preserving its read contract. |
| [Facade](facade.md) | Publishing a clip requires allocating an upload target, transferring the content, and confirming the upload. |
| [Flyweight](flyweight.md) | Map markers store their own coordinates and share an icon with other markers of the same type. |
| [Proxy](proxy.md) | A cover catalog is expensive to instantiate. |
