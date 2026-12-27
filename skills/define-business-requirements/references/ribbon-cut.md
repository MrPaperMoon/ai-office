# Scoping the first version of a calculator for cutting ribbon

Imagine a workshop that wants to know in advance how many equal lengths it can cut from a roll of ribbon. The broader idea includes selecting rolls, tracking offcuts, and calculating costs. For today’s task, entering two lengths and seeing the yield from a single roll is enough.

## Proposed first iteration

The user enters the roll length and the length of one piece in whole centimeters. The result shows the number of complete pieces and the length left over. The user can change one length and immediately repeat the calculation. Assume that cutting consumes no material. Confirm that assumption before agreeing on the criteria.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| C1. Whole pieces | A 53 cm roll | Choose 12 cm | 4 pieces with 5 cm left over |
| C1. Exact division | A 48 cm roll | Choose 12 cm | 4 pieces with 0 cm left over |
| C2. Short roll | A 9 cm roll | Choose 12 cm | 0 pieces with 9 cm left over |
| C3. Invalid length | The result for 53 cm and 12 cm is visible | Replace 12 with 0 | The field asks for a positive length and the previous result disappears |

Both lengths must be positive. Check C3 for the roll length as well. For C1 and C2, multiply the number of pieces by the length of one piece and add the remainder. The result must equal the original roll length.

## Questions to discuss

With rolls of 9 cm and 8 cm, there is enough material for a 12 cm piece only if joining pieces is allowed. Selecting multiple rolls needs a separate decision. Ask whether the first calculation can be accepted without roll selection and cost estimates. Until the user answers, this scope remains a proposal.
