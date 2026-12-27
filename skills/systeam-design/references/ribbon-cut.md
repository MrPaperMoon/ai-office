# Entry point for a local calculation

In this example, a workshop employee enters the length of a ribbon roll and the desired length of each piece in whole centimeters. For two positive lengths, the calculator must return the number of complete pieces and the length of the remainder. The calculation assumes that cutting consumes no ribbon. Warehouse selection and pricing are outside its scope.

## One feature and two packages

The app calls `CutRoute()` in the `:cut` module. This entry point creates the form and its state holder and connects the two. The screen needs only two input fields and the result of one calculation. No other feature uses the ribbon length.

| Package | Input | Responsibility and output |
| --- | --- | --- |
| `cut.form` | Raw text from both fields | Preserves partial input. After validating the format, the form passes both numbers to `cut` and displays the result or a field-level error |
| `cut.rule` | Two lengths in centimeters | `cut(total, size)` returns an error if either length is zero or negative. Otherwise, it returns `Pieces(total / size, total % size)`. Integer division gives the piece count and the remainder operator gives the length left over |

```text
:app → :cut                       imports CutRoute
cut.form → cut.rule               imports cut and the result type
```

The first line crosses a Gradle module boundary. The second shows a dependency between packages in `:cut`. The form parses the input and localizes the error message. The calculation in `cut.rule` is independent of UI widgets. The app shell imports only `CutRoute` and needs no direct access to the calculator’s dependencies.

## Checking the results

1. Enter `53` for the roll length and `12` for the piece length. The rule returns `4` and `5`. The form shows four pieces and 5 cm left over.
2. Change the piece length from `12` to `0`. Verify that the previous result disappears and the second field prompts the user to enter a positive length.
3. Enter `9` and `12`. A result of zero pieces with 9 cm left over is valid.

If a batch job later needs the same calculation without a screen, you can extract `cut.rule` into a separate Kotlin module. The batch job can call `cut` with the same input constraints and boundary checks.
