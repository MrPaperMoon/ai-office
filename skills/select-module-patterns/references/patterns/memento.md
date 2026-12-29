# Memento

[Back to behavioral patterns](behavioral.md)

The object that owns the state creates a snapshot and defines how to restore it. The history component can treat the snapshot as a single value.

**Participants.** The editor takes a snapshot of the text. The client keeps the snapshot and returns it to the editor to undo the edit.

The editor saves the current draft before an edit. The history component stores the snapshot and returns it to the editor for restoration.

**Benefit.** The history component can support undo without knowing the internal structure of the object being edited.

**Cost.** Large snapshots consume memory. The owner of the snapshot format determines how long to retain snapshots and which snapshots are compatible.

## Pseudocode

```text
editor.text = "draft"
history.push(editor.save())
editor.text = "published"
editor.restore(history.pop())
print editor.text
```

The expected output for each example is `draft`.

## Java

```java
class Demo {
    static class Editor {
        private String text = "draft";
        private record Snapshot(String text) {}
        Snapshot save() { return new Snapshot(text); }
        void restore(Snapshot mark) { text = mark.text(); }
        void edit(String value) { text = value; }
        String read() { return text; }
    }

    public static void main(String[] args) {
        Editor editor = new Editor();
        var before = editor.save();
        editor.edit("published");
        editor.restore(before);
        System.out.println(editor.read());
    }
}
```

## Go

```go
package main

import "fmt"

type snapshot struct{ text string }
type Editor struct{ text string }

func (e Editor) Save() snapshot         { return snapshot{e.text} }
func (e *Editor) Restore(mark snapshot) { e.text = mark.text }

func main() {
	e := Editor{"draft"}
	before := e.Save()
	e.text = "published"
	e.Restore(before)
	fmt.Println(e.text)
}
```

## C++

```cpp
#include <iostream>
#include <string>
using std::string;

class Editor {
    string text = "draft";
    struct Snapshot { string text; };
public:
    auto save() const { return Snapshot{text}; }
    void restore(const Snapshot& mark) { text = mark.text; }
    void edit(string value) { text = value; }
    string read() const { return text; }
};

int main() {
    Editor editor;
    auto before = editor.save();
    editor.edit("published");
    editor.restore(before);
    std::cout << editor.read() << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class _Snapshot:
    text: str


class Editor:
    def __init__(self):
        self.text = "draft"

    def save(self):
        return _Snapshot(self.text)

    def restore(self, mark):
        self.text = mark.text


editor = Editor()
before = editor.save()
editor.text = "published"
editor.restore(before)
print(editor.text)
```
