# Factory Method

[Back to creational patterns](creational.md)

The base workflow defines an overridable operation for creating a product. The workflow depends on the product contract, and the concrete creator chooses the implementation.

**Participants.** The exporter defines the sequence of steps for processing a report. Its factory method creates a heading formatter. The Markdown exporter chooses a style that adds a prefix.

A report export requires a heading in the selected document format.

**Benefit.** You can add a new format to the existing export workflow.

**Cost.** Each way of creating the product requires a separate creator implementation. For a simple choice of format, passing a function is often enough.

## Pseudocode

```text
Exporter.export(title) = createFormatter().format(title)
MarkdownExporter.createFormatter() = MarkdownHeading
exporter = MarkdownExporter()
print exporter.export("Notes")
```

The expected output for each example is `## Notes`.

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
