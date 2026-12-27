# Structural patterns

[All categories](catalog.md)

Start with the boundary between the participants. Adapter reconciles interfaces, Facade simplifies a sequence of calls, and Bridge separates two aspects that can vary independently. Decorator adds behavior, and Proxy controls access. Composite suits a tree of objects with a common operation, and Flyweight suits state repeated across many objects.

| Pattern | Scenario |
|---|---|
| [Adapter](adapter.md) | The scheduler’s port expects a delay in milliseconds, but the driver returns whole seconds. |
| [Bridge](bridge.md) | Notification format (regular or urgent) and delivery channel (screen or log) vary independently. |
| [Composite](composite.md) | A playlist can contain both individual recordings and nested playlists. |
| [Decorator](decorator.md) | A document reader gains the ability to count read operations. |
| [Facade](facade.md) | Publishing a clip requires obtaining an upload URL, transferring the content, and confirming the upload. |
| [Flyweight](flyweight.md) | Map markers store their own coordinates and share an icon with other markers of the same type. |
| [Proxy](proxy.md) | A cover catalog is expensive to instantiate. |
