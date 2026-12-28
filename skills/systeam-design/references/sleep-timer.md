# A sleep timer for an audio player — from acceptance criteria to modules

The [examples for C1–C3](../../define-business-requirements/references/sleep-timer.md) span the player screen, a background playback session, and a persistent store for resume positions. One question helps separate these responsibilities. Which data is still needed after the screen closes, and which will be needed tomorrow?

## Feature and data source map

| Feature and acceptance criterion | Data source and lifetime | Component responsible for the decision |
| --- | --- | --- |
| Player UI · C1, C3 | The listener selects a timer duration and issues commands on the player screen | The `ViewModel` calls the start or resume operation for the selected recording |
| Stop playback or extend the timer · C1, C2 | The playback session owns the timer deadline and phase. The scheduler reports timing events, and the sensor reports movement | A single `SleepTimer` instance processes the events and determines which state transition is valid |
| Resume playback · C3 | The player reports the current playback position. The store persists resume positions across sessions, keyed by recording ID | When the timer stops playback, it saves the position where the fade-out began. `ResumeEpisode` reads it when the listener resumes the same recording in a new playback session |

## Handlers and entry points

1. **Start the timer from the screen.** The `ViewModel` calls `TimerCommands.start`. The handler computes the deadline and passes the scheduled fade-out and stop times to `TimerSchedule`. Each schedule has its own version.
2. **Handle a gesture while the phone is locked.** The sensor adapter detects a shake and calls `TimerCommands.onShake`. If the shake occurs before the fade-out begins, the handler sets a later deadline and assigns a new schedule version. The version check discards any queued event from the previous schedule.
3. **Fade out.** On a fade-out event for the current schedule, `SleepTimer` reads the recording ID and playback position in a single snapshot from `Playback`. It keeps the pair in the session and asks the player controller to lower the volume gradually.
4. **Stop playback.** At the current deadline, the handler stops playback and writes the captured recording ID and position to `ResumeMarks`. Reading the position only at the stop time would cause the listener to skip the quiet passage when playback resumes.
5. **Start a new session.** The screen passes the recording ID to `ResumeEpisode`. This use case reads the saved position from `ResumeMarks` and passes it to `Playback` as the starting position.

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

Each arrow denotes a type import or a call to a public function. The inner ring, `:sleep:domain`, contains the timer state and transition rules. The same module defines the use cases and the ports they own. Tests can control the clock when checking the rules on the JVM.

In the outer ring, `:feature:player` renders UI state and handles user actions. The `:playback:android` module contains the player and sensor adapters, the scheduler implementation, the playback progress repository, and the session factory. A change to sensor registration affects `:playback:android`. The app shell in `:app` selects the start destination.

**Composition.** The app shell opens a `PlaybackSession` and supplies the dependencies that `PlayerRoute` needs. The session factory encapsulates the bindings for `Playback`, `TimerSchedule`, and `ResumeMarks`. Two dependency paths from `:app` converge on `:sleep:domain`, one through `:feature:player` and one through `:playback:android`. Verify that the gesture handler and the screen share one `TimerCommands` instance per playback session. Two instances implementing the same interface would maintain independent deadlines.

## Verification from input to effect

| Acceptance criterion | Domain check | Boundary check |
| --- | --- | --- |
| C1 | The fade-out command arrives first, followed by the stop command | Listen for a gradual decrease in volume until playback stops |
| C2 | After the timer accepts a shake, deliver a stop event from the previous schedule. Verify that the handler issues no stop command | Lock the phone and shake it before the fade-out begins. Verify that the recording is still audible at the original deadline. Run this check with the lock screen visible and again with the display off |
| C3 | If the fade-out starts at playback position `08:32` and playback stops at `08:50`, verify that `ResumeMarks` receives `08:32` | End the session, start another, and read the saved position for the same recording ID. Recording `A` resumes at `08:32`. The saved position for `B` stays unchanged |

**Scope of the agreed behavior.** The fade-out duration determines when the volume starts to decrease relative to the deadline. The extension formula determines the new deadline. Whether a shake can extend the timer during a fade-out affects both the volume and the position to save for the next session. Until this is clarified, you cannot infer the behavior of this branch from C2.

[Pattern choices and alternatives for the same four modules](../../select-module-patterns/references/sleep-timer.md)
