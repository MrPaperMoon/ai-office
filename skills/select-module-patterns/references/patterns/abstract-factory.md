# Abstract Factory

[Back to creational patterns](creational.md)

An abstract factory defines a creation operation for each product type in a family. Supplying a different factory switches the client to a new family of compatible products.

**Participants.** `Theme` defines the factory contract for two products, `Label` and `Separator`. `BracketTheme` supplies both. The client, `render`, uses each product through its own contract.

A report’s label and separator must belong to the same theme. The renderer requests both from the supplied factory. With `BracketTheme`, the label encloses `"A"` in brackets and the separator renders as `---`.

**Benefit.** Selecting a different theme at the composition root changes both report elements without changing `render`.

**Cost.** Adding another kind of report element requires a new creation operation in `Theme` and a corresponding implementation in every concrete factory.

## Pseudocode

```text
Theme creates a Label and a Separator
BracketTheme creates a [text] label and a --- separator
render(theme) = theme.label().draw("A") + theme.separator().draw()
print render(BracketTheme)
```

Each example prints `[A]---`.

## Java

```java
class Demo {
    interface Label { String draw(String text); }
    interface Separator { String draw(); }
    interface Theme {
        Label label();
        Separator separator();
    }

    static class BracketTheme implements Theme {
        public Label label() { return text -> "[" + text + "]"; }
        public Separator separator() { return () -> "---"; }
    }

    static String render(Theme theme) {
        return theme.label().draw("A") + theme.separator().draw();
    }

    public static void main(String[] args) {
        System.out.println(render(new BracketTheme()));
    }
}
```

## Go

```go
package main

import "fmt"

type Label func(string) string
type Separator func() string
type Theme interface {
	Label() Label
	Separator() Separator
}
type BracketTheme struct{}

func (BracketTheme) Label() Label {
	return func(s string) string { return "[" + s + "]" }
}
func (BracketTheme) Separator() Separator {
	return func() string { return "---" }
}
func render(theme Theme) string {
	return theme.Label()("A") + theme.Separator()()
}

func main() {
	fmt.Println(render(BracketTheme{}))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

struct Theme {
    virtual function<string(string)> label() const = 0;
    virtual function<string()> separator() const = 0;
    virtual ~Theme() = default;
};
struct BracketTheme : Theme {
    function<string(string)> label() const override {
        return [](string text) { return "[" + text + "]"; };
    }
    function<string()> separator() const override {
        return [] { return "---"; };
    }
};
string render(const Theme& theme) {
    return theme.label()("A") + theme.separator()();
}

int main() {
    std::cout << render(BracketTheme{}) << '\n';
}
```

## Python

```python
class BracketTheme:
    def label(self):
        return lambda text: f"[{text}]"

    def separator(self):
        return lambda: "---"


def render(theme):
    return theme.label()("A") + theme.separator()()


print(render(BracketTheme()))
```
