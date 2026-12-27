# Entry point for a local calculation

In this exercise, a craftsperson enters the roll length and the length of one piece in whole centimeters. For positive lengths, the result must show the number of complete pieces and the remainder. This example assumes that no ribbon is lost in cutting. Warehouse selection and cost are outside the calculation’s scope.

## One feature and two packages

The app calls `CutRoute()` from `:cut`. This entry point wires the form to its state owner. The screen needs two fields and the result of one calculation. Nothing else uses the ribbon length.

| Package | Input | Decision and output |
| --- | --- | --- |
| `cut.form` | Text entered by the user | Keeps unfinished input. After checking the format, passes two numbers to the rule. Shows the result or a field error |
| `cut.rule` | Two lengths in centimeters | `cut(total, size)` returns an error for a nonpositive length. For valid lengths, it returns `Pieces(total / size, total % size)` using integer division |

```text
:app → :cut                       imports CutRoute
cut.form → cut.rule               imports cut and the result type
```

The first line shows a build boundary. The second describes packages inside `:cut`. The form handles text parsing and message localization. The rule knows nothing about widgets. The application entry point module needs no direct dependencies on the calculation’s internals.

## Walkthrough

1. Enter 53 and 12. The rule returns 4 and 5. The form shows four pieces and 5 cm left over.
2. Replace 12 with 0. The error belongs to the second field. A request for a positive length replaces the previous result.
3. Enter 9 and 12. Zero pieces and 9 cm left over is a valid result.

If a batch job later needs the calculation without a screen, you can move the `cut.rule` package into its own Kotlin module. The consumer gets the same operation and boundary checks.
