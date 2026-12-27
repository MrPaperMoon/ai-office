# Adapter

[Back to structural patterns](structural.md)

An adapter implements the interface a caller expects and translates between that interface and an existing implementation.

**Participants.** The scheduler reads delays in milliseconds through a port. A device driver reports whole seconds. The adapter implements the port and handles the unit conversion.

The driver returns a delay of three seconds. The adapter calls the driver, multiplies the result by 1,000, and returns 3,000 milliseconds to the scheduler.

**Benefit.** You can replace the driver without changing the scheduler’s contract.

**Cost.** Conversions can lose precision. Check the units and how errors are represented on both sides of the adapter.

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
