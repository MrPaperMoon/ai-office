# Design pattern catalog

Use this local reference to choose a group by the problem you need to solve. Open the pattern entry and map its participants to project types. In your decision, state the benefit, the cost, and how to verify it in a specific scenario.

| Group | When to use it | Patterns |
|---|---|---:|
| [Creational](creational.md) | You need to control how objects are created or copied | 5 |
| [Structural](structural.md) | You need to connect a client, port, and implementation or assemble a subsystem from parts | 7 |
| [Behavioral](behavioral.md) | You need to distribute operations, coordinate objects, or vary an algorithm | 10 |

The selection and grouping follow the `Refactoring.Guru` catalog. The descriptions, pseudocode, and implementations were written for Modern Android Patterns. Each entry illustrates one scenario in pseudocode and four programming languages. The [Strategy example](strategy.md) uses a repository with a network client, a database client, and a cache policy.

## Run an example

Each code block is self-contained. Copy it into its own directory. The pattern entry gives the expected output.

| Language | File | Command |
|---|---|---|
| Java 17+ | `Demo.java` | `java Demo.java` |
| Go | `main.go` | `go run main.go` |
| C++17 | `main.cpp` | `c++ -std=c++17 main.cpp -o demo`, then run `demo` |
| Python 3.10+ | `main.py` | `python main.py` |
