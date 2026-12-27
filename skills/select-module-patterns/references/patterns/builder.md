# Builder

[Back to creational patterns](creational.md)

A builder accumulates configuration values or parts of a product across a series of calls. Clients can combine the construction steps in different ways before requesting the finished product.

**Participants.** In the pseudocode, `ReportBuilder` collects the team name and the report limit. Its `build()` operation returns a `Report` that captures the current settings for the report runner.

The user configures a report request in stages. The builder retains the intermediate values set by `forTeam("mobile")` and `limit(5)`. The report runner receives only the completed request.

**Benefit.** Named construction steps make the arguments clear at the call site. The builder can validate the combination of settings before returning the request.

**Cost.** The builder introduces a second object with fields similar to those of the product. For two required parameters, a constructor usually takes less code.

## Pseudocode

```text
b = ReportBuilder()
b.forTeam("mobile")
b.limit(5)
report = b.build()
print report.team, report.limit
```

Each example prints `mobile 5`.

## Java

```java
class Demo {
    record Report(String team, int limit) {}
    static class ReportBuilder {
        String team = "all";
        int limit = 10;
        ReportBuilder forTeam(String team) { this.team = team; return this; }
        ReportBuilder limit(int count) { limit = count; return this; }
        Report build() { return new Report(team, limit); }
    }

    public static void main(String[] args) {
        Report r = new ReportBuilder().forTeam("mobile").limit(5).build();
        System.out.println(r.team() + " " + r.limit());
    }
}
```

## Go

```go
package main

import "fmt"

type Report struct {
	Team  string
	Limit int
}
type Builder struct{ draft Report }

func newBuilder() *Builder { return &Builder{Report{"all", 10}} }
func (b *Builder) forTeam(name string) *Builder {
	b.draft.Team = name
	return b
}
func (b *Builder) limit(count int) *Builder {
	b.draft.Limit = count
	return b
}
func (b *Builder) build() Report { return b.draft }

func main() {
	r := newBuilder().forTeam("mobile").limit(5).build()
	fmt.Println(r.Team, r.Limit)
}
```

## C++

```cpp
#include <iostream>
#include <string>
using std::string;

struct Report { string team; int limit; };
class Builder {
    Report draft{"all", 10};
public:
    Builder& forTeam(string name) { draft.team = name; return *this; }
    Builder& limit(int count) { draft.limit = count; return *this; }
    Report build() const { return draft; }
};

int main() {
    auto r = Builder{}.forTeam("mobile").limit(5).build();
    std::cout << r.team << ' ' << r.limit << '\n';
}
```

## Python

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Report:
    team: str
    limit: int


class Builder:
    def __init__(self):
        self.team = "all"
        self.count = 10

    def for_team(self, name):
        self.team = name
        return self

    def limit(self, count):
        self.count = count
        return self

    def build(self):
        return Report(self.team, self.count)


report = Builder().for_team("mobile").limit(5).build()
print(report.team, report.limit)
```
