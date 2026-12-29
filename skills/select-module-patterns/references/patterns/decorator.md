# Decorator

[Back to structural patterns](structural.md)

A decorator implements the same contract as the component it wraps. It extends an operation by performing additional work before or after delegating the call.

**Participants.** A counting reader wraps the underlying source and records each call to `read`.

The counting decorator and the reader it wraps share the same read contract. In Java, Go, and C++, both implement `Reader`. In Python, both are callables.

**Benefit.** You can add this behavior at the composition root and combine it with other decorators.

**Cost.** The order of the wrappers affects the result. A counter outside a cache includes cache hits, while one inside counts only misses.

## Pseudocode

```text
CountingReader.read(key):
    calls += 1
    return inner.read(key)
r = CountingReader(Reader)
r.read("A")
print r.calls
```

The expected output for each example is `1`.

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
