# Design pattern catalog

Use this local catalog to select a pattern for a specific design problem. Choose a category, open the relevant entry, and map each participant to a type in your project. Document the benefit, the implementation cost, and a scenario that verifies the design.

| Category | Design problem | Entries |
|---|---|---:|
| [Creational](creational.md) | Control how objects are instantiated or copied | 5 |
| [Structural](structural.md) | Connect a client to an implementation through a port, or compose a subsystem from several components | 7 |
| [Behavioral](behavioral.md) | Assign operations to objects, coordinate their interactions, or switch algorithms | 10 |

The selection and grouping of patterns follow the `Refactoring.Guru` catalog. The descriptions, pseudocode, and implementations were written for Modern Android Patterns. Each entry presents one scenario in pseudocode and four programming languages. The [Strategy example](strategy.md) shows how a repository delegates reads to a cache policy that coordinates a network client and a database client.

## How to run an example

Each implementation is self-contained. In a separate directory, save one code block under the filename listed for its language. Run the corresponding command and compare the output with the expected value in the pattern entry.

| Language | File | Command |
|---|---|---|
| Java 17+ | `Demo.java` | `java Demo.java` |
| Go | `main.go` | `go run main.go` |
| C++17 | `main.cpp` | `c++ -std=c++17 main.cpp -o demo`, then run `demo` |
| Python 3.10+ | `main.py` | `python main.py` |
