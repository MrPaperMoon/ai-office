# An iteration focused on data refresh

In this sample app, a gardener checks rainfall for a selected date. The data source publishes readings by plot and sometimes corrects earlier readings. Forecasts and watering recommendations are under separate discussion.

## What to verify

In this iteration, the gardener selects a plot and a past date, then refreshes the reading. The screen shows the rainfall in millimeters and the date of observation. When the gardener switches plots, the screen must show data for the newly selected plot. Forecasting and starting irrigation are out of scope.

- **C1.** After a successful refresh, the app saves the reading for the selected plot and date. The reading remains available after the gardener closes and reopens the screen.
- **C2.** If the source is unavailable, the app shows a warning with the last saved reading for that plot and date. If there is no saved reading, it shows “No data” with the warning. A reading of 0 mm is a valid measurement.
- **C3.** If a response arrives after the gardener switches plots, the app saves the reading for the plot and date in the original request. The current selection stays unchanged.

## BDD examples

All examples use the same date.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The saved reading for plot A is 4 mm | A refresh returns 0 mm | The screen shows 0 mm. Reopening plot A still shows 0 mm |
| E2 · C2 | The saved reading for plot A is 4 mm | The refresh for plot A fails | The screen shows 4 mm and a warning |
| E3 · C2 | Only plot A has a saved reading | The refresh for plot B fails | The screen for plot B shows “No data” and a warning |
| E4 · C3 | A refresh for plot A is pending. The gardener switches to plot B, which shows 1 mm | The response for plot A arrives with a reading of 7 mm | Plot B still shows 1 mm. Switching back to plot A shows 7 mm |

Repeat E4 with two dates for the same plot. This variation catches an implementation that omits the date from the key. If two refreshes for the same plot and date can overlap, clarify which version of the reading takes precedence.
