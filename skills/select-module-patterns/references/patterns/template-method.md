# Template Method

[Back to behavioral patterns](behavioral.md)

A common method fixes the sequence of an algorithm and calls customizable steps. A subclass overrides a step, or a component supplies its implementation when using composition.

**Participants.** The importer prepares the input string. A concrete decoder determines the format of the result.

Importing a note always trims leading and trailing whitespace before decoding the value. The subtype defines only the decoding step.

**Benefit.** You can verify the steps that share common guarantees and their order in one place.

**Cost.** The subclass depends on the call order. In languages that favor composition, the same algorithm can be a function that takes the variable step as an argument.

## Pseudocode

```text
Importer.run(raw):
    clean = trim(raw)
    return decode(clean)
TaggedImporter.decode(clean) = "note/" + clean
print TaggedImporter.run(" A ")
```

Each example prints `note/A`.

## Java

```java
class Demo {
    abstract static class Importer {
        final String run(String raw) { return decode(raw.strip()); }
        abstract String decode(String clean);
    }
    static class TaggedImporter extends Importer {
        String decode(String clean) { return "note/" + clean; }
    }

    public static void main(String[] args) {
        System.out.println(new TaggedImporter().run(" A "));
    }
}
```

## Go

```go
package main

import (
	"fmt"
	"strings"
)

type Decoder interface{ Decode(string) string }
type TaggedDecoder struct{}

func (TaggedDecoder) Decode(clean string) string { return "note/" + clean }
func runImport(raw string, decoder Decoder) string {
	clean := strings.TrimSpace(raw)
	return decoder.Decode(clean)
}

func main() {
	fmt.Println(runImport(" A ", TaggedDecoder{}))
}
```

## C++

```cpp
#include <iostream>
#include <string>
using std::string;

class Importer {
public:
    string run(const string& raw) const {
        auto begin = raw.find_first_not_of(" \t\r\n");
        auto end = raw.find_last_not_of(" \t\r\n");
        return decode(begin == string::npos ? "" : raw.substr(begin, end - begin + 1));
    }
    virtual ~Importer() = default;
private:
    virtual string decode(const string& clean) const = 0;
};
class TaggedImporter : public Importer {
    string decode(const string& clean) const override { return "note/" + clean; }
};

int main() {
    std::cout << TaggedImporter{}.run(" A ") << '\n';
}
```

## Python

```python
class Importer:
    def run(self, raw):
        return self.decode(raw.strip())

    def decode(self, clean):
        raise NotImplementedError


class TaggedImporter(Importer):
    def decode(self, clean):
        return f"note/{clean}"


print(TaggedImporter().run(" A "))
```
