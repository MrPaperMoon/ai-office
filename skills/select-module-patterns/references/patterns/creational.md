# Creational patterns

[All categories](catalog.md)

Identify which part of object creation varies. Factory Method delegates the choice of a product implementation to an overridable creation step. Abstract Factory creates a family of compatible products. Builder constructs a product in stages. Prototype copies a configured instance. Singleton restricts the number of instances to one within a scope and defines how clients access it.

| Pattern | Scenario |
|---|---|
| [Factory Method](factory-method.md) | The export workflow needs a heading formatter for the selected document format. |
| [Abstract Factory](abstract-factory.md) | The report renderer needs a label and a separator from the same theme. |
| [Builder](builder.md) | The user configures a report request in stages and passes the completed request to the report runner. |
| [Prototype](prototype.md) | A draft copied from a template must have its own mutable collection of tags. |
| [Singleton](singleton.md) | Callers in a single process must share one instance of the tag registry. |
