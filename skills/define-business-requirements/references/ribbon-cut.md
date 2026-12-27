# How to scope the first version of a cutting calculator

A workshop wants to know how many equal pieces it can cut from a roll of ribbon. The full product could select rolls, track offcuts, and calculate costs. The immediate need is simpler. Enter the roll length and the desired piece length to see how many pieces one roll yields.

## Proposed first iteration

The user enters both lengths in whole centimeters. The calculator shows the number of complete pieces and the length left over. The user can edit either value and recalculate immediately. The examples below assume that no ribbon is lost at each cut. Confirm that assumption before agreeing on the acceptance criteria.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Whole pieces | A 53 cm roll | Choose 12 cm | 4 pieces with 5 cm left over |
| C1. Exact division | A 48 cm roll | Choose 12 cm | 4 pieces with 0 cm left over |
| C2. Short roll | A 9 cm roll | Choose 12 cm | 0 pieces with 9 cm left over |
| C3. Invalid length | The result for 53 cm and 12 cm is visible | Replace 12 with 0 | The field asks for a positive length and the previous result disappears |

Both lengths must be positive. Check C3 for the roll length as well. For C1 and C2, multiply the number of pieces by the length of one piece and add the remainder. The result must equal the original roll length.

## Questions to discuss

A 9 cm roll and an 8 cm roll can yield a 12 cm piece only if the workshop allows joining offcuts. Supporting multiple rolls requires a separate product decision. Ask whether a single-roll calculation without roll selection or pricing would meet the user’s needs for the first iteration. Keep that scope provisional until the user answers.
