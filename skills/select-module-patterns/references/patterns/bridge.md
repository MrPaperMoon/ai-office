# Bridge

[Back to structural patterns](structural.md)

An abstraction holds a reference to an implementation through a contract. Extensions to the abstraction and new implementations can evolve independently.

**Participants.** `Notice` defines how to send a message. `Urgent` extends it by prefixing the text with `"urgent "`. The channel determines how to deliver the formatted message.

The notice format (regular or urgent) varies independently of the delivery channel (screen or log). Each notice receives a channel through a common contract. In the example, the log channel receives `"urgent disk"`.

**Benefit.** You can introduce a new channel without adding a subclass for every notice format.

**Cost.** The implementation side needs a stable set of operations, such as `write` in the pseudocode. If only one side varies, the extra level of indirection complicates the call.

## Pseudocode

```text
Notice(channel).send(text) → channel.write(text)
UrgentNotice adds a prefix before sending
LogChannel and ScreenChannel implement write
print UrgentNotice(LogChannel).send("disk")
```

Each example prints `log: urgent disk`.

## Java

```java
class Demo {
    interface Channel { String write(String text); }
    static class Notice {
        final Channel channel;
        Notice(Channel channel) { this.channel = channel; }
        String send(String text) { return channel.write(text); }
    }
    static class Urgent extends Notice {
        Urgent(Channel channel) { super(channel); }
        String send(String text) { return super.send("urgent " + text); }
    }

    public static void main(String[] args) {
        Channel log = text -> "log: " + text;
        System.out.println(new Urgent(log).send("disk"));
    }
}
```

## Go

```go
package main

import "fmt"

type Channel func(string) string
type Notice struct{ channel Channel }

func (n Notice) Send(text string) string { return n.channel(text) }

type Urgent struct{ Notice }

func (u Urgent) Send(text string) string { return u.Notice.Send("urgent " + text) }

func main() {
	log := func(text string) string { return "log: " + text }
	fmt.Println(Urgent{Notice{log}}.Send("disk"))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

struct Notice {
    function<string(string)> channel;
    explicit Notice(function<string(string)> out) : channel(out) {}
    virtual string send(string text) const { return channel(text); }
    virtual ~Notice() = default;
};
struct Urgent : Notice {
    using Notice::Notice;
    string send(string text) const override { return Notice::send("urgent " + text); }
};

int main() {
    Urgent notice([](string text) { return "log: " + text; });
    std::cout << notice.send("disk") << '\n';
}
```

## Python

```python
class Notice:
    def __init__(self, channel):
        self.channel = channel

    def send(self, text):
        return self.channel(text)


class Urgent(Notice):
    def send(self, text):
        return super().send("urgent " + text)


def log_channel(text):
    return "log: " + text


print(Urgent(log_channel).send("disk"))
```
