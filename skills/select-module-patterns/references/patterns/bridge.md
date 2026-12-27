# Bridge

[Back to structural patterns](structural.md)

A Bridge separates an abstraction from its implementation. The abstraction holds a reference to the implementation through an interface, so the two can evolve independently.

**Participants.** A notice determines the message content, including whether to mark it urgent. A delivery channel decides where the message goes.

The same urgent notice can appear on screen or go to a log. The notice receives a channel through a common interface, so choosing the format is independent of choosing the destination.

**Benefit.** You can add a delivery channel without creating a subclass for every notice format.

**Cost.** The channel interface needs a stable set of basic operations. If only one aspect varies, the extra layer can make a simple call harder to follow.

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
