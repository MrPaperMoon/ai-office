# Creational patterns

[All categories](catalog.md)

First, identify which part of object creation varies. Factory Method lets you replace one creation step. Abstract Factory groups compatible products. Builder assembles the result step by step, and Prototype copies an existing configuration. Singleton defines the access point and the number of instances.

| Pattern | Scenario |
|---|---|
| [Factory Method](factory-method.md) | Exporting a report requires a heading in the selected document format. |
| [Abstract Factory](abstract-factory.md) | The label style and the report separator must belong to the same theme. |
| [Builder](builder.md) | The user configures a report request in stages and passes the completed request to the report runner. |
| [Prototype](prototype.md) | Copying a template creates a draft with its own set of tags. |
| [Singleton](singleton.md) | Code within one process accesses a single tag registry. |
