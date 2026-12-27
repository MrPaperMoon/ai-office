# Memento

[Back to behavioral patterns](behavioral.md)

The object that owns the data creates a snapshot and knows how to restore it. The code that manages undo history can store the snapshot as a single opaque value.

**Participants.** The editor captures the current text. The caller holds on to the snapshot and passes it back to the editor when the user requests an undo.

The editor takes a snapshot before changing the text from “draft” to “published”. Undo retrieves that snapshot from the history and asks the editor to restore “draft”.

**Benefit.** The undo history can store and return snapshots without knowing how the editor represents a document internally.

**Cost.** Large snapshots consume memory. The owner of the snapshot format must decide how long to retain them and which versions are compatible.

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
