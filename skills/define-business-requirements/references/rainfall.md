# Refreshing rainfall readings by plot and date

A gardener uses the app to check rainfall on a particular date. The data source publishes readings for each plot and sometimes corrects earlier measurements. Forecasts and watering recommendations are separate product discussions.

## Scope of verification

For this iteration, the gardener selects a plot and a past date, then refreshes the reading. The screen shows the date and rainfall in millimeters. Switching plots must show the newly selected plot’s data. Forecasting and starting irrigation are out of scope.

- **C1.** On a successful refresh, save the reading under the selected plot and date. Closing and reopening the screen must preserve that reading.
- **C2.** If the source is unavailable, show a warning and the last saved reading for that plot and date. If there is no saved reading, show “No data” with the warning. A reading of 0 mm is a valid measurement.
- **C3.** If a response arrives after the gardener switches plots, save the reading under the plot and date that were requested. Leave the current selection unchanged.

## BDD examples

All examples use the same date.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | A has a saved reading of 4 mm | Refresh returns 0 mm | The screen shows 0 mm. Reopening A still shows 0 mm |
| E2 · C2 | A has a saved reading of 4 mm | Refreshing A fails | The screen shows 4 mm and a warning |
| E3 · C2 | Only A has data | Refreshing B fails | B shows “No data” and a warning |
| E4 · C3 | A refresh for A is in flight. The gardener switches to B, which shows 1 mm | The response for A arrives with 7 mm | B still shows 1 mm. Switching back to A shows 7 mm |

Repeat E4 with two dates for the same plot to catch a key that omits the date. If two requests for the same plot and date can overlap, ask which response should take precedence.
