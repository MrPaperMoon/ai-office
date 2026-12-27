# Iterator

[Back to behavioral patterns](behavioral.md)

A cursor keeps track of the traversal position and returns the next item through a common protocol. The collection controls how independent cursors are created.

**Participants.** An archive contains entries. Each request to iterate over it creates a cursor with its own position.

Several readers browse the same archive. Each needs a separate cursor to resume from its own position independently of the others.

**Benefit.** Clients use the iteration protocol to traverse the collection. Two traversals share no mutable index.

**Cost.** Define how traversal ends and what happens if the underlying collection changes. The example uses data that stays unchanged during traversal.

## Pseudocode

```text
a = archive.iterator(); b = archive.iterator()
a.next() returns A
print a.next(), b.next()
```

Each example prints `B A`.

## Java

```java
import java.util.List;
import java.util.Iterator;

class Demo {
    static class Archive implements Iterable<String> {
        private final List<String> entries = List.of("A", "B");
        public Iterator<String> iterator() { return entries.iterator(); }
    }

    public static void main(String[] args) {
        Archive archive = new Archive();
        Iterator<String> a = archive.iterator();
        Iterator<String> b = archive.iterator();
        a.next();
        System.out.println(a.next() + " " + b.next());
    }
}
```

## Go

```go
package main

import "fmt"

type Archive struct{ entries []string }
type Cursor struct {
	entries []string
	index   int
}

func (a Archive) Iterator() *Cursor { return &Cursor{entries: a.entries} }
func (c *Cursor) Next() (string, bool) {
	if c.index == len(c.entries) {
		return "", false
	}
	item := c.entries[c.index]
	c.index++
	return item, true
}

func main() {
	archive := Archive{[]string{"A", "B"}}
	a, b := archive.Iterator(), archive.Iterator()
	a.Next()
	left, _ := a.Next()
	right, _ := b.Next()
	fmt.Println(left, right)
}
```

## C++

```cpp
#include <iostream>
#include <string>
#include <vector>
using std::string;
using std::vector;

class Archive {
    vector<string> entries{"A", "B"};
public:
    auto begin() const { return entries.cbegin(); }
    auto end() const { return entries.cend(); }
};

int main() {
    Archive archive;
    auto a = archive.begin();
    auto b = archive.begin();
    ++a;
    std::cout << *a << ' ' << *b << '\n';
}
```

## Python

```python
class Archive:
    def __init__(self):
        self._entries = ("A", "B")

    def __iter__(self):
        return iter(self._entries)


archive = Archive()
a, b = iter(archive), iter(archive)
next(a)
print(next(a), next(b))
```
