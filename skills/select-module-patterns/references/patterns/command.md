# Command

[Back to behavioral patterns](behavioral.md)

A command encapsulates a request as a standalone object or callable. It captures the information needed to execute a specific action.

**Participants.** `AddTrack` stores the receiver and the track title. The invoker executes the saved command later.

The playback queue editor defers adding a track. The command object binds the receiver and the parameters, and the scheduler decides when to execute the command.

**Benefit.** You can enqueue the command, pass it to another invoker, and verify it independently of the button.

**Cost.** For repeated execution, persistence, or undo, explicitly define the command identifier, serialization format, and inverse operation.

## Pseudocode

```text
AddTrack(queue, title).execute(): queue.append(title)
pending = AddTrack(playlist, "demo")
the invoker calls pending.execute()
print playlist[0]
```

The expected output for each example is `demo`.

## Java

```java
import java.util.ArrayList;
import java.util.List;

class Demo {
    interface Command { void execute(); }
    record AddTrack(List<String> queue, String title) implements Command {
        public void execute() { queue.add(title); }
    }

    public static void main(String[] args) {
        List<String> queue = new ArrayList<>();
        Command pending = new AddTrack(queue, "demo");
        pending.execute();
        System.out.println(queue.get(0));
    }
}
```

## Go

```go
package main

import "fmt"

type Command interface{ Execute() }
type AddTrack struct {
	queue *[]string
	title string
}

func (c AddTrack) Execute() { *c.queue = append(*c.queue, c.title) }

func main() {
	var queue []string
	var pending Command = AddTrack{&queue, "demo"}
	pending.Execute()
	fmt.Println(queue[0])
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

struct AddTrack {
    vector<string>& queue;
    string title;
    void operator()() const { queue.push_back(title); }
};

int main() {
    vector<string> queue;
    function<void()> pending = AddTrack{queue, "demo"};
    pending();
    std::cout << queue.front() << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass
class AddTrack:
    queue: list[str]
    title: str

    def execute(self):
        self.queue.append(self.title)


queue = []
pending = AddTrack(queue, "demo")
pending.execute()
print(queue[0])
```
