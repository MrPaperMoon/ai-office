# Rainfall readings on screen and in local storage

In this example, the app fetches corrected rainfall readings from a remote weather station. For each plot and date, the screen must show the last saved reading and distinguish zero rainfall from a missing reading. The app must save the result even if the screen changes. Requests for different keys can complete in any order.

## Runtime flow

```text
Select plot and date → RainViewModel → ObserveReading(key) → RainStore.observe(key)
                                                                       ↓
                                                            LocalRainDao.watch(key)
Refresh → RefreshReading(key) → RainStore.refresh(key) → StationClient.fetch(key)
                                           ↓                        ↓
                                LocalRainDao.put(key, mm) ← validated reading
```

The station publishes the readings. On the device, the screen observes only the local projection of those readings. The app captures `ReadingKey(plot, date)` when the refresh starts. Before writing the result, the client verifies that the response matches the requested key. Subscribers see the new reading after the database transaction commits.

When the user changes the plot or date, `RainViewModel` switches its subscription to the new key. Each UI state snapshot contains the key, the reading for that key, and its refresh status. When the previous request completes, it does not clear the progress indicator for the new request. A failed refresh preserves the stored row. If the query returns no row, there is no reading. A row containing `0` represents a valid measurement.

<a name="граф-сборки-приложения"></a>

## Application build graph

```text
:app → :rain:entry              RainRoute, start refreshes
:rain:entry → :rain:ui          RainScreen, ViewModel factory
:rain:entry → :rain:data        createRainStore
:rain:entry → :rain:domain      ObserveReading, RefreshReading, RainStore
:rain:ui → :rain:domain         ReadingKey, ObserveReading, RefreshReading
:rain:data → :rain:domain       RainStore, ReadingKey, Reading
```

The `:rain:domain` module declares the `RainStore` port. Its implementation in `:rain:data` coordinates `StationClient` and `LocalRainDao`. The station runs separately, outside the Android build graph. The composition root in `:rain:entry` creates one store and one refresh handler, both scoped to the app process. The handler completes the request and persists the result even if the user leaves the screen. Only committed data survives process death. Resuming an interrupted request requires a separate design decision.

## Requirements coverage

| Acceptance criterion | Where to verify it | Observable outcome |
| --- | --- | --- |
| C1. Correct a reading from 4 mm to 0 mm | Check the `RainStore` implementation and reopen the same route | The value read from storage is `0` |
| C2. Connection failure | Substitute an error for the station’s response | If a row exists, the screen shows the saved reading and a warning. Otherwise, it shows “No data” and a warning |
| C3. Switch from plot `A` to plot `B` | Delay the response for `A` until the screen shows `B` | The reading for `B` stays at 1 mm. Switching back to `A` shows 7 mm |

Repeat C3 with different dates for the same plot. The requirements leave open which version takes precedence if refreshes for the same key conflict. Agree on a resolution rule before allowing concurrent requests for the same plot and date.
