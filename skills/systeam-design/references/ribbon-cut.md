# A single entry point for the ribbon calculator

A workshop enters the length of a roll and the desired piece length in whole centimeters. For positive inputs, the calculator must return the number of whole pieces and the length left over. This example assumes that no ribbon is lost at each cut. Choosing a warehouse and calculating costs are out of scope.

## One feature and two packages

The app calls `CutRoute()` in `:cut`. This entry point connects the form to its state holder. The screen needs two input fields and one calculation result. No other feature uses the ribbon length.

| Package | Input | Decision and output |
| --- | --- | --- |
| `cut.form` | Raw text from both fields | Preserves partial input. Once the format is valid, passes the two numbers to the calculation and displays either the result or a field-level error |
| `cut.rule` | Two lengths in centimeters | `cut(total, size)` returns an error for a nonpositive length. For valid lengths, it returns `Pieces(total / size, total % size)` using integer division |

```text
:app → :cut                       imports CutRoute
cut.form → cut.rule               imports cut and the result type
```

The first line is a Gradle module dependency. The second is a package import within `:cut`. The form parses input and localizes error messages. The calculation is independent of UI widgets. The application module only needs the route, so it has no direct dependency on the calculator’s internals.

## Walkthrough

1. Enter 53 and 12. The rule returns 4 and 5. The form shows four pieces and 5 cm left over.
2. Change 12 to 0. The previous result disappears and the second field prompts the user to enter a positive length.
3. Enter 9 and 12. The input is valid even though the roll is too short for a single piece. The form shows zero pieces and 9 cm left over.

If a batch job later needs the calculation without a UI, you can extract `cut.rule` into a separate Kotlin module. The batch job can call the same function with the same input validation.
