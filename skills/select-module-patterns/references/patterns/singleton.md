# Singleton

[Back to creational patterns](creational.md)

A singleton provides a common point of access to one instance within a defined scope. In an app with multiple processes or class loaders, specify exactly where that guarantee holds.

**Participants.** A module or type creates a shared tag registry and returns a reference to it on every request.

Callers in the same process need to use the same registry. The example checks object identity by comparing the references returned by two separate lookups.

**Benefit.** All callers access the registry the same way and share the same instance for its entire lifetime.

**Cost.** A global dependency makes tests harder to isolate. You still need to synchronize access to mutable state. If you only need a shared lifetime, consider injecting the same instance into callers.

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
