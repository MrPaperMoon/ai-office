# Singleton

[Back to creational patterns](creational.md)

A singleton provides one access point to a single instance within a defined scope. In an app with multiple processes or class loaders, define that scope explicitly.

**Participants.** A module or type creates a shared registry. Clients receive the same reference.

Code running in one process uses one tag registry. The example checks that two lookups return the same instance.

**Benefit.** Consumers share a consistent access point and a common object lifetime.

**Cost.** A global dependency makes tests harder to isolate. Mutable fields need their own synchronization policy. If all you need is a shared lifetime, you can pass the instance through DI.

## Pseudocode

```text
keep one registry instance per process
getRegistry() returns registry
print whether getRegistry() and getRegistry() refer to the same object
```

Each example prints `shared`.

## Java

```java
class Demo {
    enum Registry { INSTANCE }

    public static void main(String[] args) {
        if (Registry.INSTANCE == Registry.INSTANCE) System.out.println("shared");
    }
}
```

## Go

```go
package main

import "fmt"

type registry struct{ name string }

var sharedRegistry = &registry{name: "labels"}

func getRegistry() *registry { return sharedRegistry }

func main() {
	if getRegistry() == getRegistry() {
		fmt.Println("shared")
	}
}
```

## C++

```cpp
#include <iostream>


class Registry {
    Registry() = default;
public:
    Registry(const Registry&) = delete;
    Registry& operator=(const Registry&) = delete;
    static Registry& instance() {
        static Registry single;
        return single;
    }
};

int main() {
    if (&Registry::instance() == &Registry::instance()) std::cout << "shared\n";
}
```

## Python

```python
# Importing the module creates one instance.
_registry = {}


def get_registry():
    return _registry


if get_registry() is get_registry():
    print("shared")
```
