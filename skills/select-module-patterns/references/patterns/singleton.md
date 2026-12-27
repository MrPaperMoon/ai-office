# Singleton

[Back to creational patterns](creational.md)

A singleton provides one shared access point to a single instance within a defined scope. In applications with multiple processes or class loaders, specify the scope in which the instance is unique.

**Participants.** A module or type creates the shared tag registry. Every client obtains a reference to the same registry through the designated access point.

All callers in the process need the same tag registry. The examples check object identity by comparing two references obtained independently, such as the results of two calls to `getRegistry()` in Go.

**Benefit.** All clients use the same access point and share a single registry with a common lifetime.

**Cost.** A global dependency complicates test isolation. Access to mutable fields still needs its own synchronization policy. If clients only need to share an instance for a given lifetime, consider supplying it through dependency injection.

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
