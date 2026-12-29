# Chain of Responsibility

[Back to behavioral patterns](behavioral.md)

A request passes through a configurable chain of handlers. Each handler decides whether to forward the request to its successor or terminate processing with its own result.

**Participants.** The length and empty-string checks each call the next handler only if the check passes. The final handler accepts the request.

Several rules check the text of a note in sequence before it is sent. Each handler can reject the request or pass it on.

**Benefit.** You can select and order the checks when assembling the chain, then verify the reason for the first rejection independently.

**Cost.** The result depends on the order of the handlers. Decide what should happen when a request reaches the end of the chain.

## Pseudocode

```text
lengthCheck passes strings of length 10 or less to the next handler
blankCheck rejects an empty string and passes all other strings on
the final handler returns ok
print lengthCheck(blankCheck(accept))("")
```

The expected output for each example is `empty`. Use ASCII input to compare the 10-character limit across these implementations. For other input, agree on a unit of length first. Go and C++ count bytes in a UTF-8 string, Java counts UTF-16 code units, and Python counts Unicode code points.

## Java

```java
class Demo {
    interface Handler { String handle(String text); }
    static Handler limit(int max, Handler next) {
        return text -> text.length() > max ? "long" : next.handle(text);
    }
    static Handler requireText(Handler next) {
        return text -> text.isEmpty() ? "empty" : next.handle(text);
    }

    public static void main(String[] args) {
        Handler chain = limit(10, requireText(text -> "ok"));
        System.out.println(chain.handle(""));
    }
}
```

## Go

```go
package main

import "fmt"

type Handler func(string) string

func limit(max int, next Handler) Handler {
	return func(s string) string {
		if len(s) > max {
			return "long"
		}
		return next(s)
	}
}
func requireText(next Handler) Handler {
	return func(s string) string {
		if s == "" {
			return "empty"
		}
		return next(s)
	}
}

func main() {
	accept := func(string) string { return "ok" }
	fmt.Println(limit(10, requireText(accept))(""))
}
```

## C++

```cpp
#include <functional>
#include <iostream>
#include <string>
using std::string;
using std::function;

using Handler = function<string(string)>;
Handler limit(int max, Handler next) {
    return [=](string s) { return s.size() > static_cast<size_t>(max) ? "long" : next(s); };
}
Handler requireText(Handler next) {
    return [=](string s) { return s.empty() ? "empty" : next(s); };
}

int main() {
    auto accept = [](string) { return "ok"; };
    std::cout << limit(10, requireText(accept))("") << '\n';
}
```

## Python

```python
def limit(maximum, following):
    def handle(text):
        if len(text) > maximum:
            return "long"
        return following(text)
    return handle


def require_text(following):
    return lambda text: following(text) if text else "empty"


chain = limit(10, require_text(lambda text: "ok"))
print(chain(""))
```
