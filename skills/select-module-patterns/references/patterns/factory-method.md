# Factory Method

[Back to creational patterns](creational.md)

A creator delegates one step of an operation to an overridable factory method. The method returns a product that satisfies the contract the operation depends on. Each concrete creator chooses the product implementation.

**Participants.** In the pseudocode, `Exporter` defines the export workflow and `createFormatter()` is the factory method. `MarkdownExporter` supplies a heading formatter that prefixes the title with `"## "`.

A report heading must match the selected document format. For a Markdown report, the exporter passes `"Notes"` to the formatter returned by `createFormatter()`.

**Benefit.** A new document format can supply its own formatter and reuse the existing export workflow.

**Cost.** Each way of constructing a formatter requires a concrete creator. If the only variation is how to format the title, passing a formatting function may suffice.

## Pseudocode

```text
Exporter.export(title) = createFormatter().format(title)
MarkdownExporter.createFormatter() = MarkdownHeading
exporter = MarkdownExporter()
print exporter.export("Notes")
```

Each example prints `## Notes`.

## Java

```java
class Demo {
    interface Formatter {
        String format(String title);
    }

    abstract static class Exporter {
        abstract Formatter createFormatter();
        String export(String title) { return createFormatter().format(title); }
    }

    static class MarkdownExporter extends Exporter {
        Formatter createFormatter() { return title -> "## " + title; }
    }

    public static void main(String[] args) {
        System.out.println(new MarkdownExporter().export("Notes"));
    }
}
```

## Go

```go
package main

import "fmt"

type Formatter func(string) string

type Creator interface {
	CreateFormatter() Formatter
}

type MarkdownExporter struct{}

func (MarkdownExporter) CreateFormatter() Formatter {
	return func(title string) string { return "## " + title }
}

func export(c Creator, title string) string {
	return c.CreateFormatter()(title)
}

func main() {
	fmt.Println(export(MarkdownExporter{}, "Notes"))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

struct Exporter {
    virtual function<string(string)> createFormatter() const = 0;
    virtual ~Exporter() = default;
    string render(string title) const { return createFormatter()(title); }
};

struct MarkdownExporter : Exporter {
    function<string(string)> createFormatter() const override {
        return [](string title) { return "## " + title; };
    }
};

int main() {
    std::cout << MarkdownExporter{}.render("Notes") << '\n';
}
```

## Python

```python
class Exporter:
    def create_formatter(self):
        raise NotImplementedError

    def export(self, title):
        return self.create_formatter()(title)


class MarkdownExporter(Exporter):
    def create_formatter(self):
        return lambda title: "## " + title


print(MarkdownExporter().export("Notes"))
```
