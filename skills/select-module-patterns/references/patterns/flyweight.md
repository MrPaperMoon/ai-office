# Flyweight

[Back to structural patterns](structural.md)

A flyweight holds immutable state that many objects share (intrinsic state). Each object keeps its individual state outside the flyweight (extrinsic state). A pool looks up the shared instance by key.

**Participants.** `Icon` is the flyweight and stores the type of place. Each `Marker` stores its own position and a reference to an icon from the pool.

The map contains markers at positions `10` and `20`. When the client constructs each marker, it requests an icon for the key `"cafe"`. The pool returns the same immutable icon both times. Each marker retains its own coordinates.

**Benefit.** When many markers use the same icon, the memory required for icon data scales with the number of distinct icon types.

**Cost.** The pool key must account for all shared state. Define how long the pool retains each icon and measure whether the savings justify the pool.

## Pseudocode

```text
icon(kind) = pool.getOrCreate(kind, ImmutableIcon)
a = Marker(10, icon("cafe"))
b = Marker(20, icon("cafe"))
print whether a.icon and b.icon refer to the same object
```

Each example prints `shared`.

## Java

```java
import java.util.Map;
import java.util.HashMap;

class Demo {
    record Icon(String kind) {}
    record Marker(int x, Icon icon) {}
    static class Pool {
        final Map<String, Icon> icons = new HashMap<>();
        Icon icon(String key) { return icons.computeIfAbsent(key, Icon::new); }
    }

    public static void main(String[] args) {
        Pool pool = new Pool();
        Marker a = new Marker(10, pool.icon("cafe"));
        Marker b = new Marker(20, pool.icon("cafe"));
        if (a.icon() == b.icon()) System.out.println("shared");
    }
}
```

## Go

```go
package main

import "fmt"

type Icon struct{ kind string }
type Marker struct {
	x    int
	icon *Icon
}
type Pool map[string]*Icon

func (p Pool) Icon(key string) *Icon {
	if p[key] == nil {
		p[key] = &Icon{key}
	}
	return p[key]
}

func main() {
	pool := Pool{}
	a := Marker{10, pool.Icon("cafe")}
	b := Marker{20, pool.Icon("cafe")}
	if a.icon == b.icon {
		fmt.Println("shared")
	}
}
```

## C++

```cpp
#include <iostream>
#include <map>
#include <memory>
#include <string>
using std::string;
using std::map;
using std::shared_ptr;
using std::make_shared;

struct Icon { string kind; };
struct Marker { int x; shared_ptr<const Icon> icon; };
struct Pool {
    map<string, shared_ptr<const Icon>> icons;
    shared_ptr<const Icon> icon(string key) {
        auto& slot = icons[key];
        if (!slot) slot = make_shared<const Icon>(Icon{key});
        return slot;
    }
};

int main() {
    Pool pool;
    Marker a{10, pool.icon("cafe")}, b{20, pool.icon("cafe")};
    if (a.icon == b.icon) std::cout << "shared\n";
}
```

## Python

```python
from dataclasses import dataclass
from functools import cache


@dataclass(frozen=True)
class Icon:
    kind: str


@dataclass
class Marker:
    x: int
    icon: Icon


icon_for = cache(Icon)
a = Marker(10, icon_for("cafe"))
b = Marker(20, icon_for("cafe"))
if a.icon is b.icon:
    print("shared")
```
