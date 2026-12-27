# Refreshing data in one iteration

In this sample app, a gardener checks rainfall for a selected date. The source publishes readings by plot and sometimes corrects past readings. Forecasts and watering recommendations are under separate discussion.

## Scope of verification

In this iteration, the gardener opens a plot, chooses a past date, and refreshes the reading. The screen shows the rainfall in millimeters and the date of the observation. Switching plots displays data for the new plot. Forecasting and starting irrigation are outside the scope of the task.

- **C1.** After a successful refresh, save the reading for the combination of plot and date. It must remain available when the screen is closed and reopened.
- **C2.** If the source is unavailable, show the last reading for that plot and date with a warning. If there is no previous reading, indicate that data is unavailable. A reading of 0 mm is a measured value.
- **C3.** Save a late response for another plot under its own key. Keep the current selection unchanged.

## BDD examples

All examples use the same date.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | A has a saved reading of 4 mm | Refresh returns 0 mm | The screen shows 0 mm. Reopening A still shows 0 mm |
| E2 · C2 | A has a saved reading of 4 mm | Refreshing A fails | The screen shows 4 mm and a warning |
| E3 · C2 | Only A has data | Refreshing B fails | B shows “No data” and a warning |
| E4 · C3 | A was requested, then B was selected with a reading of 1 mm | A response of 7 mm arrives for A | B still shows 1 mm. Returning to A shows 7 mm |

Repeat E4 with two dates for the same plot. This catches a missing second part of the key. If the same plot and date can be refreshed concurrently, clarify separately which version takes precedence.
