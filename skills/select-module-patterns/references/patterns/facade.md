# Facade

[Back to structural patterns](structural.md)

A facade exposes a higher-level operation and coordinates the calls to the underlying components.

**Participants.** The publisher coordinates three clients. One allocates an upload URL, one uploads the clip, and the third confirms publication.

The app makes a single `publish` call. The facade obtains the upload target, sends the clip to that target, and passes the upload receipt to the catalog for confirmation.

**Benefit.** Callers can publish a clip without knowing the sequence of calls or the data formats of the three clients.

**Cost.** The facade’s contract must explain what happens if only some steps succeed and which steps a retry repeats. This example covers the successful path.

## Pseudocode

```text
Publisher.publish(clip):
    target = ticketClient.allocate(clip)
    receipt = uploadClient.send(target, clip)
    return catalog.confirm(receipt)
print publisher.publish("demo")
```

Each example prints `published demo`.

## Java

```java
import java.util.function.Function;

class Demo {
    record Publisher(Function<String, String> allocate,
                     java.util.function.BiFunction<String, String, String> upload,
                     Function<String, String> confirm) {
        String publish(String clip) {
            String target = allocate.apply(clip);
            return confirm.apply(upload.apply(target, clip));
        }
    }

    public static void main(String[] args) {
        Publisher publisher = new Publisher(clip -> "slot", (target, clip) -> clip,
                                            receipt -> "published " + receipt);
        System.out.println(publisher.publish("demo"));
    }
}
```

## Go

```go
package main

import "fmt"

type Publisher struct {
	allocate func(string) string
	upload   func(string, string) string
	confirm  func(string) string
}

func (p Publisher) Publish(clip string) string {
	target := p.allocate(clip)
	return p.confirm(p.upload(target, clip))
}

func main() {
	p := Publisher{
		allocate: func(string) string { return "slot" },
		upload:   func(target, clip string) string { return clip },
		confirm:  func(receipt string) string { return "published " + receipt },
	}
	fmt.Println(p.Publish("demo"))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

struct Publisher {
    function<string(string)> allocate;
    function<string(string, string)> upload;
    function<string(string)> confirm;
    string publish(string clip) const {
        auto target = allocate(clip);
        return confirm(upload(target, clip));
    }
};

int main() {
    Publisher p{
        [](string) { return "slot"; },
        [](string, string clip) { return clip; },
        [](string receipt) { return "published " + receipt; }
    };
    std::cout << p.publish("demo") << '\n';
}
```

## Python

```python
from dataclasses import dataclass
from collections.abc import Callable


@dataclass
class Publisher:
    allocate: Callable
    upload: Callable
    confirm: Callable

    def publish(self, clip):
        target = self.allocate(clip)
        return self.confirm(self.upload(target, clip))


publisher = Publisher(lambda clip: "slot", lambda target, clip: clip,
                      lambda receipt: f"published {receipt}")
print(publisher.publish("demo"))
```
