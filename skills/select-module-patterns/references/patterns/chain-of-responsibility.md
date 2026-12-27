# Chain of Responsibility

[Back to behavioral patterns](behavioral.md)

A request passes through a configurable chain of handlers. Each handler decides whether to forward the request to its successor or terminate processing with its own result.

**Participants.** In the pseudocode, `lengthCheck` enforces the length limit and `blankCheck` rejects the empty string. Each forwards the text only if its check passes. The terminal handler, `accept`, returns `ok`.

A note must pass the checks in order before the editor can send it. The input `""` passes the length check because its length is within the limit of `10`. The next handler returns `empty`, so the request never reaches `accept`.

**Benefit.** You can select and order the checks when assembling the chain, then verify the reason for the first rejection independently.

**Cost.** Handler order can affect the result. The contract must also define the outcome for a request that reaches the end of the chain.

## Pseudocode

```text
lengthCheck passes strings of length 10 or less to the next handler
blankCheck rejects an empty string and passes all other strings on
the final handler returns ok
print lengthCheck(blankCheck(accept))("")
```

Each example prints `empty`.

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
