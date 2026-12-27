# Flyweight

[Back to structural patterns](structural.md)

Many instances share immutable data, while the state specific to each instance is stored separately. A pool looks up the shared object by key.

**Participants.** `Icon` is the flyweight and stores the type of place. Each `Marker` stores its own position and a reference to an icon from the pool.

Map markers have different coordinates but share an icon when they represent the same type of place. The pool returns one immutable icon per key, and each marker stores its position separately.

**Benefit.** When many markers use the same icon, the memory required for icon data scales with the number of distinct icon types.

**Cost.** The key must account for all shared state. The pool needs a lifetime policy and is justified when the savings are measurable.

## Pseudocode

```text
icon(kind) = pool.getOrCreate(kind, ImmutableIcon)
a = Marker(10, icon("cafe"))
b = Marker(20, icon("cafe"))
print whether a.icon and b.icon refer to the same object
```

The expected output for each example is `shared`.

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
