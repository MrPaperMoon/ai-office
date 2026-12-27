# Iterator

[Back to behavioral patterns](behavioral.md)

An iterator tracks a position in a collection and provides a standard way to retrieve the next element. The collection creates independent iterators on request.

**Participants.** The archive stores the entries. Each iterator over the archive keeps its own cursor.

Two readers open the same archive. The first reads entry A and advances to B. The second can still start at A because advancing one cursor leaves the other untouched.

**Benefit.** Callers use the same iteration protocol without sharing a mutable index.

**Cost.** Define how the iterator signals the end of the collection and what happens if the collection changes during iteration. In this example, the entries stay fixed.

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
