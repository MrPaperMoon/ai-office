# Command

[Back to behavioral patterns](behavioral.md)

A command encapsulates a request as a standalone object or callable. It captures the information needed to execute a specific action.

**Participants.** `AddTrack` stores the receiver (the playback queue) and the argument (the track title). The invoker retains the command and executes it later.

The playback queue editor defers adding the track `"demo"`. Creating `pending` binds the queue and title to the command. The scheduler chooses when to invoke it, and only then does `AddTrack` append the title to the queue.

**Benefit.** You can enqueue the command, pass it to another invoker, or verify its behavior independently of the button that triggered it.

**Cost.** Supporting retries requires a command identifier. Persistence requires a serialization format. Undo requires an inverse operation.

## Pseudocode

```text
AddTrack(queue, title).execute(): queue.append(title)
pending = AddTrack(playlist, "demo")
the invoker calls pending.execute()
print playlist[0]
```

Each example prints `demo`.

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
