# Command

[Back to behavioral patterns](behavioral.md)

A command packages a request as an object or callable that holds everything needed to carry out the action.

**Participants.** `AddTrack` holds a reference to the playback queue and the title of the track to add. The invoker keeps the command until it is time to run it.

The user chooses a track called “demo”. The queue editor creates the command immediately, but the track only appears in the queue when the scheduler runs that command.

**Benefit.** You can enqueue the command, hand it to another invoker, or test it independently of the button that created it.

**Cost.** For retries, decide how to identify a command. For persistence, define how to serialize it. For undo, define the inverse operation.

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
