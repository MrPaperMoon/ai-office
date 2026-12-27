# Proxy

[Back to structural patterns](structural.md)

A proxy implements the same interface as another object and controls access to it. This example uses a virtual proxy to defer construction.

**Participants.** The caller depends on `Covers`. The `LazyCovers` proxy holds a factory and retains the real catalog after the first request.

A catalog of cover images is expensive to create. When a caller first asks for a title, the proxy creates the catalog and forwards the request. Subsequent reads reuse that catalog.

**Benefit.** Injecting the proxy is cheap. Callers that never request a cover avoid the cost of constructing the catalog.

**Cost.** The first read incurs the delay and can fail if initialization fails. If several callers can access the proxy concurrently, coordinate initialization. This example is single-threaded.

## Pseudocode

```text
LazyCovers.title():
    if real is absent: real = factory()
    return real.title()
print lazy.title()
```

Each example prints `cover`.

## Java

```java
import java.util.function.Supplier;

class Demo {
    interface Covers { String title(); }
    static class LazyCovers implements Covers {
        final Supplier<Covers> factory;
        Covers real;
        LazyCovers(Supplier<Covers> factory) { this.factory = factory; }
        public String title() {
            if (real == null) real = factory.get();
            return real.title();
        }
    }

    public static void main(String[] args) {
        Covers covers = new LazyCovers(() -> () -> "cover");
        System.out.println(covers.title());
    }
}
```

## Go

```go
package main

import "fmt"

type Covers interface{ Title() string }
type Catalog struct{}

func (Catalog) Title() string { return "cover" }

type LazyCovers struct {
	create func() Covers
	real   Covers
}

func (p *LazyCovers) Title() string {
	if p.real == nil {
		p.real = p.create()
	}
	return p.real.Title()
}

func main() {
	var covers Covers = &LazyCovers{create: func() Covers { return Catalog{} }}
	fmt.Println(covers.Title())
}
```

## C++

```cpp
#include <iostream>
#include <memory>
#include <string>
using std::string;
using std::unique_ptr;
using std::make_unique;

struct Covers {
    virtual string title() = 0;
    virtual ~Covers() = default;
};
struct Catalog : Covers { string title() override { return "cover"; } };
struct LazyCovers : Covers {
    unique_ptr<Covers> real;
    string title() override {
        if (!real) real = make_unique<Catalog>();
        return real->title();
    }
};

int main() {
    LazyCovers proxy;
    Covers& covers = proxy;
    std::cout << covers.title() << '\n';
}
```

## Python

```python
class Catalog:
    def title(self):
        return "cover"


class LazyCovers:
    def __init__(self, factory):
        self.factory = factory
        self.real = None

    def title(self):
        if self.real is None:
            self.real = self.factory()
        return self.real.title()


print(LazyCovers(Catalog).title())
```
