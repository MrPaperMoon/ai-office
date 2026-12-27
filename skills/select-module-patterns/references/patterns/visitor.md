# Visitor

[Back to behavioral patterns](behavioral.md)

Each element passes itself to the visitor method for its type. The choice of operation therefore depends on both the concrete element and the visitor.

**Participants.** Text and numeric cells implement `accept`. The `Preview` visitor formats both types of cells.

A document editor contains text and numeric cells. Each cell accepts a visitor and calls the visitor’s operation for that cell type.

**Benefit.** You can add an operation on existing element types by defining a new visitor. This keeps formatting logic for each purpose together.

**Cost.** Adding a cell type requires extending the visitor contract and updating every implementation. Visitors also need access to the cell data their operations use.

## Pseudocode

```text
Text.accept(visitor) = visitor.text(this)
Number.accept(visitor) = visitor.number(this)
Preview.text(cell) = cell.value
Preview.number(cell) = string(cell.value)
print Text("A").accept(Preview), Number(2).accept(Preview)
```

The expected output for each example is `A 2`.

## Java

```java
import java.util.List;

class Demo {
    interface Cell { String accept(Visitor visitor); }
    interface Visitor {
        String visit(Text cell);
        String visit(NumberCell cell);
    }
    record Text(String value) implements Cell {
        public String accept(Visitor v) { return v.visit(this); }
    }
    record NumberCell(int value) implements Cell {
        public String accept(Visitor v) { return v.visit(this); }
    }
    static class Preview implements Visitor {
        public String visit(Text c) { return c.value(); }
        public String visit(NumberCell c) { return Integer.toString(c.value()); }
    }

    public static void main(String[] args) {
        Visitor preview = new Preview();
        List<Cell> cells = List.of(new Text("A"), new NumberCell(2));
        System.out.println(cells.get(0).accept(preview) + " " + cells.get(1).accept(preview));
    }
}
```

## Go

```go
package main

import (
	"fmt"
	"strconv"
)

type Cell interface{ Accept(Visitor) string }
type Visitor interface {
	Text(TextCell) string
	Number(NumberCell) string
}
type TextCell string
type NumberCell int

func (c TextCell) Accept(v Visitor) string   { return v.Text(c) }
func (c NumberCell) Accept(v Visitor) string { return v.Number(c) }

type Preview struct{}

func (Preview) Text(c TextCell) string     { return string(c) }
func (Preview) Number(c NumberCell) string { return strconv.Itoa(int(c)) }

func main() {
	cells := []Cell{TextCell("A"), NumberCell(2)}
	v := Preview{}
	fmt.Println(cells[0].Accept(v), cells[1].Accept(v))
}
```

## C++

```cpp
#include <iostream>
#include <string>
using std::string;
using std::to_string;

struct Text;
struct Number;
struct Visitor {
    virtual string visit(const Text&) const = 0;
    virtual string visit(const Number&) const = 0;
    virtual ~Visitor() = default;
};
struct Cell {
    virtual string accept(const Visitor&) const = 0;
    virtual ~Cell() = default;
};
struct Text : Cell {
    string value;
    explicit Text(string v) : value(v) {}
    string accept(const Visitor& v) const override { return v.visit(*this); }
};
struct Number : Cell {
    int value;
    explicit Number(int v) : value(v) {}
    string accept(const Visitor& v) const override { return v.visit(*this); }
};
struct Preview : Visitor {
    string visit(const Text& c) const override { return c.value; }
    string visit(const Number& c) const override { return to_string(c.value); }
};

int main() {
    Text title("A");
    Number count(2);
    Preview v;
    const Cell& first = title;
    const Cell& second = count;
    std::cout << first.accept(v) << ' ' << second.accept(v) << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass
class Text:
    value: str

    def accept(self, visitor):
        return visitor.text(self)


@dataclass
class Number:
    value: int

    def accept(self, visitor):
        return visitor.number(self)


class Preview:
    def text(self, cell):
        return cell.value

    def number(self, cell):
        return str(cell.value)


cells = [Text("A"), Number(2)]
print(*(cell.accept(Preview()) for cell in cells))
```
