# A sleep timer for an audio player — from acceptance criteria to modules

The [acceptance scenarios for C1–C3](../../define-business-requirements/references/sleep-timer.md) involve the player screen, a background playback session, and persistent storage for resume positions. To assign responsibilities, ask what needs to survive when the screen closes and what the app will still need the next day.

## Feature and data source map

| Feature and criterion | Source and lifetime | Decision owner |
| --- | --- | --- |
| Player UI · C1, C3 | The listener selects a duration and issues commands on the player screen | The ViewModel starts the timer or resumes the selected recording |
| Stop and extend · C1, C2 | The playback session owns the deadline and timer phase. The scheduler signals when a deadline is reached and the sensor reports movement | One `SleepTimer` instance processes events and determines the next valid state |
| Resume playback · C3 | The player reports the current position. The store persists it by recording ID across sessions | When the timer expires and playback stops, the timer saves the position captured at the start of the fade-out. `ResumeEpisode` retrieves it when playback resumes |

## Handlers and entry points

1. **Starting the timer from the screen.** The ViewModel calls `TimerCommands.start`. The handler calculates the deadline and passes the fade-out and stop times to `TimerSchedule`. Each schedule has its own version.
2. **Gesture with the screen off.** The sensor adapter detects a shake and calls `TimerCommands.onShake`. If the fade-out has yet to start, the handler sets a later deadline and assigns a new schedule version. It discards queued events whose version belongs to the old schedule.
3. **Fade-out.** When the current schedule triggers the fade-out, `SleepTimer` reads the recording ID and playback position together in one snapshot through `Playback`. It keeps both in the session and asks the player controller to lower the volume gradually.
4. **Stopping playback.** At the current deadline, the handler stops playback and writes the ID and position captured earlier to `ResumeMarks`. Waiting until playback stops to read the position would skip the quiet section when the listener resumes.
5. **New session.** The screen passes the recording ID to `ResumeEpisode`. The use case reads the saved position through `ResumeMarks` and tells the player where to start through `Playback`.

## Modules and build dependency graph

```mermaid
flowchart TD
    app[":app"]
    ui[":feature:player"]
    rules[":sleep:domain"]
    platform[":playback:android"]
    app -->|PlayerRoute| ui
    app -->|PlaybackSession.open| platform
    app -->|TimerCommands, ResumeEpisode| rules
    ui -->|TimerCommands, ResumeEpisode| rules
    platform -->|Playback, TimerSchedule, ResumeMarks, TimerCommands| rules
```

Each arrow represents a type import or a call to a public function. The inner module `:sleep:domain` contains the timer state, transition rules, use cases, and the ports they declare. Tests can drive the clock on the JVM without involving Android.

In the outer layer, `:feature:player` renders UI state and handles user actions. `:playback:android` provides the player and sensor adapters, scheduling implementation, playback progress repository, and session factory. A change to sensor registration stays in this module. The choice of start destination belongs to `:app`.

**Composition.** The app shell opens a `PlaybackSession` and supplies dependencies to `PlayerRoute`. The session factory binds all three ports. Two paths from `:app` converge on `:sleep:domain`, one through the screen and one through the Android module. Verify that the gesture handler and the screen share a single `TimerCommands` instance per session. Two separate instances could implement the same interface yet maintain independent deadlines.

## Verification from input to effect

| Criterion | Domain check | Boundary check |
| --- | --- | --- |
| C1 | The timer issues the fade-out command before the stop command | The listener hears the volume decrease gradually until playback stops |
| C2 | After an accepted shake, deliver a stop event from the previous schedule. Verify that the timer ignores it | Lock the phone, shake it before the fade-out, and verify that playback continues past the original deadline |
| C3 | If the volume starts fading at playback position 08:32 and playback stops at 08:50, the timer passes 08:32 to the persistence port | Close the current session, start a new one, and read the saved position for the same recording ID. A resumes at 08:32. The position for B stays unchanged |

**What the agreed rules cover.** The fade-out duration determines when to schedule the volume change. The extension formula determines the new deadline. Allowing a shake during a fade-out would affect both volume and the position saved for the next session. C2 covers a shake before the fade-out, so it leaves this case unresolved.

[Pattern choices and alternatives for the same four modules](../../select-module-patterns/references/sleep-timer.md)
