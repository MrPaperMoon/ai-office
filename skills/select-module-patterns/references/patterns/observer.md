# Observer

[Back to behavioral patterns](behavioral.md)

A publisher manages subscriptions and notifies registered observers of a change. The set of recipients depends on who subscribes.

**Participants.** A player session calls both the screen and panel handlers for a single title change.

The player informs subscribers that the title of an episode has changed. It keeps references to subscribers through one contract.

**Benefit.** The screen and system panel can subscribe independently. The publisher only needs to emit one event.

**Cost.** Tie each registration to the subscriber’s lifetime. Notification order and the execution thread matter for UI consistency.

## Pseudocode

```text
publisher.subscribe(screen.render)
publisher.subscribe(panel.render)
publisher.emit("item3") notifies both subscribers
print the number of updated components
```

Each example prints `2`.

## Java

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

class Demo {
    static class Session {
        final List<Consumer<String>> listeners = new ArrayList<>();
        void subscribe(Consumer<String> listener) { listeners.add(listener); }
        void emit(String title) { List.copyOf(listeners).forEach(f -> f.accept(title)); }
    }

    public static void main(String[] args) {
        Session session = new Session();
        List<String> updates = new ArrayList<>();
        session.subscribe(title -> updates.add("screen " + title));
        session.subscribe(title -> updates.add("panel " + title));
        session.emit("item3");
        System.out.println(updates.size());
    }
}
```

## Go

```go
package main

import "fmt"

type Session struct{ listeners []func(string) }

func (s *Session) Subscribe(f func(string)) { s.listeners = append(s.listeners, f) }
func (s *Session) Emit(title string) {
	for _, notify := range s.listeners {
		notify(title)
	}
}

func main() {
	s := &Session{}
	updates := []string{}
	s.Subscribe(func(title string) { updates = append(updates, "screen "+title) })
	s.Subscribe(func(title string) { updates = append(updates, "panel "+title) })
	s.Emit("item3")
	fmt.Println(len(updates))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
#include <vector>
using std::string;
using std::vector;
using std::function;

class Session {
    vector<function<void(string)>> listeners;
public:
    void subscribe(function<void(string)> f) { listeners.push_back(f); }
    void emit(string title) {
        auto snapshot = listeners;
        for (const auto& notify : snapshot) notify(title);
    }
};

int main() {
    Session session;
    vector<string> updates;
    session.subscribe([&](string title) { updates.push_back("screen " + title); });
    session.subscribe([&](string title) { updates.push_back("panel " + title); });
    session.emit("item3");
    std::cout << updates.size() << '\n';
}
```

## Python

```python
class Session:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def emit(self, title):
        for notify in tuple(self.listeners):
            notify(title)


session = Session()
updates = []
session.subscribe(lambda title: updates.append("screen " + title))
session.subscribe(lambda title: updates.append("panel " + title))
session.emit("item3")
print(len(updates))
```
