# Creational patterns

[All categories](catalog.md)

Identify what varies when you create an object. Factory Method lets a subclass choose which product to instantiate. Abstract Factory creates a family of compatible products. Builder assembles an object step by step. Prototype copies an existing configuration. Singleton controls access to one instance within a scope.

| Pattern | Scenario |
|---|---|
| [Factory Method](factory-method.md) | The report exporter needs a heading formatter for the selected document format. |
| [Abstract Factory](abstract-factory.md) | A report’s labels and separators must use the same theme. |
| [Builder](builder.md) | A user configures a report step by step, then submits the completed request. |
| [Prototype](prototype.md) | A draft copied from a template needs its own list of tags. |
| [Singleton](singleton.md) | All callers in a process need access to the same tag registry. |
