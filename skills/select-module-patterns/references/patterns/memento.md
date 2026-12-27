# Memento

[Back to behavioral patterns](behavioral.md)

The object that owns the state creates a snapshot and defines how to restore it. The history component can treat the snapshot as a single opaque value.

**Participants.** `Editor` is the originator. It captures its current text in a snapshot, the memento. The caller acts as the caretaker and returns the saved snapshot to the editor when the user requests an undo.

Before the edit, the caller saves the result of `editor.save()` in `before`. This single snapshot serves as the undo history. After the text changes from `"draft"` to `"published"`, `editor.restore(before)` restores the original draft.

**Benefit.** The history can support undo without knowing how the editor represents the document internally.

**Cost.** Large snapshots consume memory. The owner of the snapshot format must define retention and compatibility across versions.

## Pseudocode

```text
editor.text = "draft"
history.push(editor.save())
editor.text = "published"
editor.restore(history.pop())
print editor.text
```

Each example prints `draft`.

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
