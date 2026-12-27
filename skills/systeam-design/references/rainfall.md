# How rainfall readings reach the screen and local storage

A remote weather station can correct earlier readings. The app must show the latest saved reading for the selected plot and date, distinguish a reading of zero from missing data, and save a response even if the user has left the screen. Requests for different keys can complete out of order.

## Runtime flow

```text
Select plot and date → RainViewModel → ObserveReading(key) → RainStore.observe(key)
                                                                       ↓
                                                            LocalRainDao.watch(key)
Refresh → RefreshReading(key) → RainStore.refresh(key) → StationClient.fetch(key)
                                           ↓                        ↓
                                LocalRainDao.put(key, mm) ← validated reading
```

The station publishes readings, but the screen observes only the local database. Capture `ReadingKey(plot, date)` when the refresh starts. Before writing to the database, the client validates the response against that key. Observers see the new reading once the transaction commits.

When the user changes the selection, the ViewModel switches its subscription to the new key. Every UI state snapshot must contain a key, reading, and refresh status that belong together. A late response for the previous selection must not dismiss the current selection’s loading indicator. A failed refresh leaves the stored row intact. A query that returns no row means there is no reading. A row containing 0 represents a valid measurement.

## Application build dependencies

```text
:app → :rain:entry              RainRoute, refresh entry point
:rain:entry → :rain:ui          RainScreen, ViewModel factory
:rain:entry → :rain:data        createRainStore
:rain:entry → :rain:domain      ObserveReading, RefreshReading, RainStore
:rain:ui → :rain:domain         ReadingKey, ObserveReading, RefreshReading
:rain:data → :rain:domain       RainStore, ReadingKey, Reading
```

The domain module declares the `RainStore` port. Its implementation in the data layer coordinates the station client and the DAO. The remote station runs separately, outside the Android build graph. The composition root in `:rain:entry` creates one store and one refresh handler, both scoped to the app process. The handler finishes the request and persists the result even if the user leaves the screen. Only committed data survives process death. Resuming an interrupted request requires a separate decision.

## Requirements coverage

| Criterion | Where to check | Observable result |
| --- | --- | --- |
| C1. Correct a reading from 4 mm to 0 mm | Exercise the store implementation and reopen the screen | The stored reading is 0 mm |
| C2. Connection failure | Simulate a failed request to the station | A warning appears alongside either the saved reading or “No data” if there is no row |
| C3. Switch from A to B | Delay the response for A until B is visible | B still shows 1 mm. Returning to A shows 7 mm |

Repeat C3 using two dates for the same plot. The requirements leave conflicting updates to the same key unresolved. Agree on a version selection rule before allowing concurrent refreshes for a single plot and date.
