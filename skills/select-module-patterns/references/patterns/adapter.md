# Adapter

[Back to structural patterns](structural.md)

An adapter implements the contract the caller expects. It translates calls and data between that contract and an existing component’s interface.

**Participants.** The scheduler depends on the `Delay` port. `DelayAdapter` (`MillisecondsAdapter` in the pseudocode) implements that port, delegates to `SecondsDriver`, and converts the driver’s result to milliseconds.

The scheduler expects a delay in milliseconds. `SecondsDriver` reports whole seconds. The adapter multiplies the driver’s return value of `3` by `1000` before returning the delay to the scheduler.

**Benefit.** You can replace the driver without changing the scheduler or the `Delay` contract.

**Cost.** Conversions can lose precision. Check the units and error representations on both sides of the adapter boundary.

## Pseudocode

```text
SecondsDriver.delay() = 3
MillisecondsAdapter.delayMs() = driver.delay() × 1000
scheduler receives the adapter through the Delay port
print scheduler.delayMs()
```

Each example prints `3000`.

## Java

```java
class Demo {
    interface Delay { long millis(); }
    static class SecondsDriver { long seconds() { return 3; } }
    record DelayAdapter(SecondsDriver driver) implements Delay {
        public long millis() { return driver.seconds() * 1000; }
    }

    public static void main(String[] args) {
        Delay delay = new DelayAdapter(new SecondsDriver());
        System.out.println(delay.millis());
    }
}
```

## Go

```go
package main

import "fmt"

type Delay interface{ Millis() int64 }
type SecondsDriver struct{}

func (SecondsDriver) Seconds() int64 { return 3 }

type DelayAdapter struct{ driver SecondsDriver }

func (a DelayAdapter) Millis() int64 { return a.driver.Seconds() * 1000 }

func main() {
	var delay Delay = DelayAdapter{SecondsDriver{}}
	fmt.Println(delay.Millis())
}
```

## C++

```cpp
#include <iostream>


struct Delay {
    virtual long millis() const = 0;
    virtual ~Delay() = default;
};
struct SecondsDriver { long seconds() const { return 3; } };
struct DelayAdapter : Delay {
    SecondsDriver driver;
    long millis() const override { return driver.seconds() * 1000; }
};

int main() {
    DelayAdapter adapter;
    const Delay& delay = adapter;
    std::cout << delay.millis() << '\n';
}
```

## Python

```python
class SecondsDriver:
    def seconds(self):
        return 3


class DelayAdapter:
    def __init__(self, driver):
        self.driver = driver

    def millis(self):
        return self.driver.seconds() * 1000


print(DelayAdapter(SecondsDriver()).millis())
```
