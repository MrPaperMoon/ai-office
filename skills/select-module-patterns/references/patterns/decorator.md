# Decorator

[Back to structural patterns](structural.md)

A decorator implements the same contract as the component it wraps. It extends an operation by performing additional work before or after delegating the call.

**Participants.** `CountingReader` wraps a document reader. For each read, the decorator increments `calls` before delegating to the wrapped reader.

The wrapper and the original reader expose the same read contract. A call such as `read("A")` records one access and returns the wrapped reader’s result. In Python, `__call__` implements the same operation.

**Benefit.** You can add `CountingReader` at the composition root and combine it with other decorators.

**Cost.** The order of the wrappers determines what the counter measures. If `CountingReader` wraps a cache, it counts both hits and misses. If the cache wraps `CountingReader`, only misses reach the counter.

## Pseudocode

```text
CountingReader.read(key):
    calls += 1
    return inner.read(key)
r = CountingReader(Reader)
r.read("A")
print r.calls
```

Each example prints `1`.

## Java

```java
class Demo {
    interface Reader { String read(String key); }
    static class CountingReader implements Reader {
        final Reader inner;
        int calls;
        CountingReader(Reader inner) { this.inner = inner; }
        public String read(String key) {
            calls++;
            return inner.read(key);
        }
    }

    public static void main(String[] args) {
        CountingReader reader = new CountingReader(key -> key);
        reader.read("A");
        System.out.println(reader.calls);
    }
}
```

## Go

```go
package main

import "fmt"

type Reader interface{ Read(string) string }
type Echo struct{}

func (Echo) Read(key string) string { return key }

type CountingReader struct {
	inner Reader
	calls int
}

func (r *CountingReader) Read(key string) string {
	r.calls++
	return r.inner.Read(key)
}

func main() {
	r := &CountingReader{inner: Echo{}}
	r.Read("A")
	fmt.Println(r.calls)
}
```

## C++

```cpp
#include <iostream>
#include <string>
using std::string;

struct Reader {
    virtual string read(string key) = 0;
    virtual ~Reader() = default;
};
struct Echo : Reader { string read(string key) override { return key; } };
struct CountingReader : Reader {
    Reader& inner;
    int calls = 0;
    explicit CountingReader(Reader& inner) : inner(inner) {}
    string read(string key) override {
        ++calls;
        return inner.read(key);
    }
};

int main() {
    Echo inner;
    CountingReader reader(inner);
    reader.read("A");
    std::cout << reader.calls << '\n';
}
```

## Python

```python
class CountingReader:
    def __init__(self, inner):
        self.inner = inner
        self.calls = 0

    def __call__(self, key):
        self.calls += 1
        return self.inner(key)


reader = CountingReader(lambda key: key)
reader("A")
print(reader.calls)
```
