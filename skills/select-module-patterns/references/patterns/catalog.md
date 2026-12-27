# Design pattern catalog

Use this local catalog to find a pattern for a specific design problem. Pick a category, read the example, and map each participant to a type in your project. Explain what the pattern buys you, what it costs, and how you would verify the decision in a concrete scenario.

| Category | When to consult it | Number of entries |
|---|---|---:|
| [Creational](creational.md) | You need to control how objects are created or copied | 5 |
| [Structural](structural.md) | You need to connect a client to a port and its implementation, or compose several objects into a subsystem | 7 |
| [Behavioral](behavioral.md) | You need to assign responsibilities, coordinate interactions between objects, or swap algorithms | 10 |

The selection and grouping of patterns follow the `Refactoring.Guru` catalog. The descriptions, pseudocode, and implementations are original to Modern Android Patterns. Each entry walks through the same scenario in pseudocode and four programming languages. For example, [Strategy](strategy.md) shows how a repository uses a cache policy with a network client and a database client.

## How to run an example

Each implementation is self-contained. Copy one code block into the file listed below in a directory of its own. Compare the output with the expected value in the pattern entry.

| Language | File | Command |
|---|---|---|
| Java 17+ | `Demo.java` | `java Demo.java` |
| Go | `main.go` | `go run main.go` |
| C++17 | `main.cpp` | `c++ -std=c++17 main.cpp -o demo`, then run `demo` |
| Python 3.10+ | `main.py` | `python main.py` |
