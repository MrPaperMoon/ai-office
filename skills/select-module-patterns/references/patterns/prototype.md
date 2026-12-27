# Prototype

[Back to creational patterns](creational.md)

A client requests a copy from an existing, configured instance. The prototype’s concrete type determines how to reproduce its state.

**Participants.** `Template` is the prototype. Its copy operation creates a draft with a separate collection of tags.

The template controls how to copy its fields, including mutable collections. The draft starts with the original tag, `"seed"`. Appending `"new"` to the draft must leave the template’s tags unchanged.

**Benefit.** The client obtains a configured copy through the prototype’s contract without reproducing the construction logic.

**Cost.** The copy operation must distinguish fields to duplicate from fields to share. A shallow copy of `Template` that retained a reference to the same mutable list would let edits to the draft alter the original.

## Pseudocode

```text
Template.copy() = Template(copy of the tags list)
a = Template(["seed"])
b = a.copy()
b.tags.append("new")
print size(a.tags), size(b.tags)
```

Each example prints `1 2`.

## Java

```java
import java.util.ArrayList;
import java.util.List;

class Demo {
    interface Prototype<T> { T copy(); }
    record Template(List<String> tags) implements Prototype<Template> {
        public Template copy() { return new Template(new ArrayList<>(tags)); }
    }

    public static void main(String[] args) {
        Template a = new Template(new ArrayList<>(List.of("seed")));
        Template b = a.copy();
        b.tags().add("new");
        System.out.println(a.tags().size() + " " + b.tags().size());
    }
}
```

## Go

```go
package main

import "fmt"

type Template struct{ Tags []string }

func (t Template) Clone() Template {
	return Template{append([]string(nil), t.Tags...)}
}

func main() {
	a := Template{[]string{"seed"}}
	b := a.Clone()
	b.Tags = append(b.Tags, "new")
	fmt.Println(len(a.Tags), len(b.Tags))
}
```

## C++

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>
using std::string;
using std::vector;
using std::unique_ptr;
using std::make_unique;

struct Prototype {
    virtual unique_ptr<Prototype> clone() const = 0;
    virtual void add(string tag) = 0;
    virtual int size() const = 0;
    virtual ~Prototype() = default;
};
struct Template : Prototype {
    vector<string> tags;
    unique_ptr<Prototype> clone() const override { return make_unique<Template>(*this); }
    void add(string tag) override { tags.push_back(tag); }
    int size() const override { return static_cast<int>(tags.size()); }
};

int main() {
    Template original;
    original.add("seed");
    auto copy = original.clone();
    copy->add("new");
    std::cout << original.size() << ' ' << copy->size() << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass
class Template:
    tags: list[str]

    def clone(self):
        return Template(self.tags.copy())


original = Template(["seed"])
draft = original.clone()
draft.tags.append("new")
print(len(original.tags), len(draft.tags))
```
