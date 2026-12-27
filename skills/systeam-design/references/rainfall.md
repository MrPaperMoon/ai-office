# Rainfall readings on screen and in local storage

In this example, the app receives corrected readings from a remote station. For a given plot and date, it must display the last saved value, distinguish zero from missing data, and save the result even if the user switches screens. Requests for different keys may finish in any order.

## Runtime flow

```text
Select plot and date → RainViewModel → ObserveReading(key) → RainStore.observe(key)
                                                           ↓
                                             LocalRainDao.watch(key)
Refresh    → RefreshReading(key) → RainStore.refresh(key) → StationClient.fetch(key)
                                           ↓                       ↓
                                 LocalRainDao.put(key, mm) ← validated reading
```

The station publishes readings. On the device, the screen reads only the local projection. Capture `ReadingKey(plot, date)` when the refresh starts. Before writing, the client checks that the response matches the requested key. Subscribers see the local write once the transaction commits.

When the selection changes, the ViewModel switches to observing the new key. The screen snapshot contains the key, value, and refresh state for that same key. Completing an earlier request leaves the new request’s indicator visible. If a refresh fails, the saved row stays intact. If the query returns no row, there is no reading. A value of 0 is a valid reading.

## Application build graph

```text
:app → :rain:entry              RainRoute, start refreshes
:rain:entry → :rain:ui          RainScreen, ViewModel factory
:rain:entry → :rain:data        createRainStore
:rain:entry → :rain:domain      ObserveReading, RefreshReading, RainStore
:rain:ui → :rain:domain         ReadingKey, ObserveReading, RefreshReading
:rain:data → :rain:domain       RainStore, ReadingKey, Reading
```

The domain defines the `RainStore` port. Its data layer implementation combines the client and the DAO. The station is deployed separately and lies outside the Android module graph. The composition root in `:rain:entry` creates one store instance and a refresh handler for the lifetime of the process. The handler completes an in-flight request through the write even after the user leaves the screen. Only data already written survives process termination. Resuming an unfinished request needs a separate decision.

## Requirements coverage

| Criterion | Where to check | Observable result |
| --- | --- | --- |
| C1. Correct 4 mm to 0 mm | Check the port implementation and reopen the route | The value read from storage is zero |
| C2. Connection failure | Substitute an error for the station’s response | If the row exists, the previous reading and a warning appear. Otherwise, the screen shows “No data” and a warning |
| C3. Switch from A to B | Delay the response for A until B is visible | B still shows 1 mm. Returning to A shows 7 mm |

Repeat C3 with different dates for the same plot. There is no agreed rule yet for choosing a version when updates to the same key conflict. Agree on that behavior separately before adding concurrent requests for the same plot and date.
