# Design pattern catalog

Use this reference locally. Choose a category based on the problem, open the pattern entry, and map the participants to types in the project. State the benefit, the cost, and how to verify the solution in a concrete scenario.

| Category | Design problem | Entries |
|---|---|---:|
| [Creational](creational.md) | Control how objects are instantiated or copied | 5 |
| [Structural](structural.md) | Connect a client to an implementation through a port, or compose a subsystem from several components | 7 |
| [Behavioral](behavioral.md) | Assign operations to objects, coordinate their interactions, or switch algorithms | 10 |

The selection and grouping of patterns follow the `Refactoring.Guru` catalog. The descriptions, pseudocode, and implementations were written for Modern Android Patterns. Each entry presents one scenario in pseudocode and four programming languages. The [Strategy example](strategy.md) examines a repository with a network client, a database client, and a cache policy.

## How to run an example

Each code block is self-contained. Copy it into a separate directory. The pattern entry lists the expected output.

| Language | File | Command |
|---|---|---|
| Java 17+ | `Demo.java` | `java Demo.java` |
| Go | `main.go` | `go run main.go` |
| C++17 | `main.cpp` | `c++ -std=c++17 main.cpp -o demo`, then run `demo` |
| Python 3.10+ | `main.py` | `python main.py` |
