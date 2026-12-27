# Structural patterns

[All groups](catalog.md)

Start at the boundary between participants. Adapter reconciles interfaces, Facade simplifies a sequence of calls, and Bridge separates two aspects that vary independently. Decorator adds behavior. Proxy controls access. Composite suits a tree with a common operation, while Flyweight suits state shared by many objects.

| Pattern | Scenario |
|---|---|
| [Adapter](adapter.md) | The scheduler’s port expects a delay in milliseconds, while the driver reports whole seconds. |
| [Bridge](bridge.md) | The notice format (standard or urgent) and delivery channel (screen or log) vary independently. |
| [Composite](composite.md) | A playlist contains individual recordings and nested playlists. |
| [Decorator](decorator.md) | A call counter adds behavior to document reads. |
| [Facade](facade.md) | Publishing a clip requires obtaining an upload URL, sending the content, and confirming the result. |
| [Flyweight](flyweight.md) | Map markers have different coordinates but share an icon when they represent the same type of place. |
| [Proxy](proxy.md) | A cover catalog is expensive to create. |
