# Composite

[Back to structural patterns](structural.md)

A composite and its leaves implement the same component contract. The composite applies an operation to its children, which can include other composites.

**Participants.** `Track` is a leaf that stores the duration of one recording. `Playlist` is a composite that sums the durations of its children through the common `Entry` contract.

A playlist can contain tracks and nested playlists. The same duration operation returns a track’s own length or recursively totals the entries in a playlist. Here the outer playlist contains `Track(3)` and a nested playlist containing `Track(4)`.

**Benefit.** The caller uses the same contract to obtain the total duration at any depth in the playlist tree.

**Cost.** Define the semantics of each operation for both leaves and composites, and preserve the tree structure when composing playlists.

## Pseudocode

```text
Track.duration = length of the recording
Playlist.duration = sum of child.duration for all children
mix = Playlist([Track(3), Playlist([Track(4)])])
print mix.duration
```

Each example prints `7`.

## Java

```java
import java.util.List;

class Demo {
    interface Entry { int duration(); }
    record Track(int duration) implements Entry {}
    record Playlist(List<Entry> items) implements Entry {
        public int duration() { return items.stream().mapToInt(Entry::duration).sum(); }
    }

    public static void main(String[] args) {
        Entry mix = new Playlist(List.of(new Track(3), new Playlist(List.of(new Track(4)))));
        System.out.println(mix.duration());
    }
}
```

## Go

```go
package main

import "fmt"

type Entry interface{ Duration() int }
type Track int

func (t Track) Duration() int { return int(t) }

type Playlist []Entry

func (p Playlist) Duration() int {
	total := 0
	for _, item := range p {
		total += item.Duration()
	}
	return total
}

func main() {
	mix := Playlist{Track(3), Playlist{Track(4)}}
	fmt.Println(mix.Duration())
}
```

## C++

```cpp
#include <iostream>
#include <memory>
#include <vector>
using std::vector;
using std::shared_ptr;
using std::make_shared;

struct Entry {
    virtual int duration() const = 0;
    virtual ~Entry() = default;
};
struct Track : Entry {
    int length;
    explicit Track(int length) : length(length) {}
    int duration() const override { return length; }
};
struct Playlist : Entry {
    vector<shared_ptr<Entry>> items;
    int duration() const override {
        int total = 0;
        for (const auto& item : items) total += item->duration();
        return total;
    }
};

int main() {
    auto inner = make_shared<Playlist>();
    inner->items.push_back(make_shared<Track>(4));
    Playlist mix;
    mix.items = {make_shared<Track>(3), inner};
    std::cout << mix.duration() << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass
class Track:
    seconds: int

    def duration(self):
        return self.seconds


class Playlist:
    def __init__(self, items):
        self.items = items

    def duration(self):
        return sum(item.duration() for item in self.items)


print(Playlist([Track(3), Playlist([Track(4)])]).duration())
```
