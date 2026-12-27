# Proxy

[Back to structural patterns](structural.md)

A proxy accepts calls through the same contract as the underlying object and controls access to it. A virtual proxy defers construction of the underlying object until a client requests it.

**Participants.** The client depends on the `Covers` contract. `LazyCovers` is the proxy. It retains a reference to the real catalog after the first request.

The cover catalog is expensive to construct. On the first call to `title()`, `LazyCovers` creates the catalog and delegates the read. Subsequent calls reuse the same catalog.

**Benefit.** Injecting the proxy is inexpensive. Clients that never request a cover incur no catalog initialization cost.

**Cost.** The first read incurs the initialization delay and can fail if construction fails. Concurrent callers require coordinated initialization. The example assumes single-threaded access.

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
