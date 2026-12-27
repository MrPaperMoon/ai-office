# Mediator

[Back to behavioral patterns](behavioral.md)

Participants send events to a coordinator. The coordinator decides which other participants should respond.

**Participants.** The list reports an episode selection and the coordinator updates the details panel.

Selecting an episode in a list must update the details panel. The list reports the selection to a mediator that coordinates the screen components.

**Benefit.** You can replace the list independently of the panel and check the interaction rules through one event.

**Cost.** Routing unrelated scenarios through the mediator makes it grow. A shared mediator needs an explicit scope.

## Pseudocode

```text
List.choose(id) tells the mediator about the selection
ScreenCoordinator connects the list event to Details.show(id)
list.choose("item3")
print details.selected
```

Each example prints `item3`.

## Java

```java
import java.util.function.Consumer;

class Demo {
    static class Episodes {
        Consumer<String> onSelect;
        void choose(String id) { onSelect.accept(id); }
    }
    static class Details { String selected = ""; }
    record ScreenCoordinator(Episodes list, Details details) {
        void connect() { list.onSelect = id -> details.selected = id; }
    }

    public static void main(String[] args) {
        Episodes list = new Episodes();
        Details details = new Details();
        new ScreenCoordinator(list, details).connect();
        list.choose("item3");
        System.out.println(details.selected);
    }
}
```

## Go

```go
package main

import "fmt"

type Episodes struct{ onSelect func(string) }

func (e Episodes) Choose(id string) { e.onSelect(id) }

type Details struct{ selected string }
type ScreenCoordinator struct {
	list    *Episodes
	details *Details
}

func (s ScreenCoordinator) Connect() {
	s.list.onSelect = func(id string) { s.details.selected = id }
}

func main() {
	list, details := &Episodes{}, &Details{}
	ScreenCoordinator{list, details}.Connect()
	list.Choose("item3")
	fmt.Println(details.selected)
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

struct Episodes {
    function<void(string)> onSelect;
    void choose(string id) { onSelect(id); }
};
struct Details { string selected; };
struct ScreenCoordinator {
    Episodes& list;
    Details& details;
    void connect() { list.onSelect = [this](string id) { details.selected = id; }; }
};

int main() {
    Episodes list;
    Details details;
    ScreenCoordinator screen{list, details};
    screen.connect();
    list.choose("item3");
    std::cout << details.selected << '\n';
}
```

## Python

```python
class Episodes:
    def choose(self, episode):
        self.on_select(episode)


class Details:
    selected = None


class ScreenCoordinator:
    def __init__(self, episodes, details):
        self.details = details
        episodes.on_select = self.selected

    def selected(self, episode):
        self.details.selected = episode


episodes, details = Episodes(), Details()
screen = ScreenCoordinator(episodes, details)
episodes.choose("item3")
print(details.selected)
```
