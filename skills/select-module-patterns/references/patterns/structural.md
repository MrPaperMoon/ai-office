# Structural patterns

[All categories](catalog.md)

Start with how the objects fit together. An Adapter reconciles incompatible interfaces. A Facade simplifies a sequence of calls. A Bridge lets an abstraction and its implementation evolve independently. A Decorator adds behavior, while a Proxy controls access. Use Composite to apply one operation across a tree and Flyweight to share data repeated across many objects.

| Pattern | Scenario |
|---|---|
| [Adapter](adapter.md) | The scheduler’s port expects a delay in milliseconds, while the driver reports whole seconds. |
| [Bridge](bridge.md) | A notice can be standard or urgent, and either kind can appear on screen or go to a log. |
| [Composite](composite.md) | A playlist contains individual tracks and nested playlists. |
| [Decorator](decorator.md) | Count calls to a document reader without changing its interface. |
| [Facade](facade.md) | Publishing a clip requires obtaining an upload URL, uploading the content, and confirming the result. |
| [Flyweight](flyweight.md) | Map markers have different coordinates but share an icon when they represent the same type of place. |
| [Proxy](proxy.md) | A catalog of cover images is expensive to create and may never be used. |
