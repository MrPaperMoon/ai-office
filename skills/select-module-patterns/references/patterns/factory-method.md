# Factory Method

[Back to creational patterns](creational.md)

A creator defines the steps of an operation and delegates object creation to an overridable method. The operation depends on the product’s interface. Each concrete creator chooses which implementation to return.

**Participants.** The report exporter defines the export workflow. Its factory method creates a heading formatter. The Markdown exporter supplies a formatter that prefixes the title with Markdown heading syntax.

When exporting a report titled “Notes”, the exporter asks the formatter chosen for that document format to render the heading. The rest of the export process stays the same.

**Benefit.** You can support a new document format without rewriting the export workflow.

**Cost.** Each new way of creating a formatter needs a corresponding creator implementation. If choosing a format is the only decision, passing a function may suffice.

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
