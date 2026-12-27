# Singleton

[Back to creational patterns](creational.md)

A singleton provides one shared access point to a single instance within a defined scope. In applications with multiple processes or class loaders, specify the scope in which the instance is unique.

**Participants.** A module or type creates the shared registry, and clients receive a reference to the same instance.

Code within one process accesses a single tag registry. The example checks whether two references point to the same object.

**Benefit.** All clients use the same access point and share a single registry with a common lifetime.

**Cost.** A global dependency complicates test isolation. Access to mutable fields still needs its own synchronization policy. If clients only need to share an instance for a given lifetime, you can supply it through dependency injection.

## Pseudocode

```text
keep one registry instance per process
getRegistry() returns registry
print whether getRegistry() and getRegistry() refer to the same object
```

The expected output for each example is `shared`.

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
