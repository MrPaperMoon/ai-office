# How to scope the first version of a cutting calculator

In this example, a workshop wants to know how many equal lengths it can cut from a roll of ribbon. The product vision includes selecting rolls, tracking offcuts, and calculating costs. For now, the workshop only needs to enter the roll length and the desired piece length to find out how many pieces one roll yields.

## Proposed first iteration

The user enters the roll length and the length of one piece in whole centimeters. The calculator displays the number of whole pieces and the length left over. The user can change either input and immediately repeat the calculation. The examples assume that cutting consumes no additional ribbon. Confirm this assumption before agreeing on the acceptance criteria.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Whole pieces | The roll is 53 cm long | The user sets the piece length to 12 cm | 4 pieces with 5 cm left over |
| C1. Exact division | The roll is 48 cm long | The user sets the piece length to 12 cm | 4 pieces with 0 cm left over |
| C2. Short roll | The roll is 9 cm long | The user sets the piece length to 12 cm | 0 pieces with 9 cm left over |
| C3. Invalid length | The calculator shows a result for a 53 cm roll and 12 cm pieces | The user changes the piece length from 12 to 0 | The field prompts the user to enter a positive length, and the previous result disappears |

Both lengths must be positive. Check C3 for the roll length as well. For C1 and C2, verify that the entire roll is accounted for. The result must satisfy `piece count × piece length + remainder = roll length`.

## Questions to discuss

With rolls of 9 cm and 8 cm, the workshop can produce a 12 cm piece only if it allows joining shorter pieces. Selecting multiple rolls requires a separate decision. Ask whether the user would accept the single-roll calculation without roll selection or cost estimates. Keep that scope provisional until the user answers.
