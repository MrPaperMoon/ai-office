# From acceptance criteria to modules for an audio player’s sleep timer

The [examples for C1–C3](../../define-business-requirements/references/sleep-timer.md) involve the player screen, a background session, and a bookmark store. One question helps separate their responsibilities. Which data is still needed after the screen closes, and which data will be needed tomorrow?

## Features and data sources

| Feature and criterion | Source and lifetime | Decision owner |
| --- | --- | --- |
| Player UI · C1, C3 | The interval selection and user commands come from the screen | The ViewModel starts or resumes the selected recording |
| Stopping and extending · C1, C2 | The deadline and phase live in the playback session. The scheduler reports time events and the sensor reports movement | One instance of `SleepTimer` handles events and chooses a valid transition |
| Resuming a recording · C3 | The player reports the current position. The store persists bookmarks by recording ID across sessions | When the timer finishes successfully, it saves the required position. `ResumeEpisode` requests it on the next launch |

## Handlers and entry points

1. **Start from the screen.** The ViewModel calls `TimerCommands.start`. The handler calculates the deadline and passes the scheduled fade start and stop times to `TimerSchedule`. Each schedule gets its own version.
2. **Gesture with the screen off.** The sensor adapter detects a shake and calls `TimerCommands.onShake`. Before the fade begins, the handler sets a later deadline and updates the version. A version check discards any signal already queued for the old schedule.
3. **Fade.** On a signal for the current schedule, `SleepTimer` gets the recording ID and position in a single snapshot through `Playback`. It keeps both in the session and asks the controller to lower the volume gradually.
4. **Stop.** At the current deadline, the handler stops playback and sends the saved pair to `ResumeMarks`. Reading the player position for the first time at this point would skip the quiet part on resume.
5. **New session.** The screen passes the recording ID to `ResumeEpisode`. The operation reads the bookmark through `ResumeMarks` and sends the starting position to the player through `Playback`.

## Modules and build graph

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

An arrow indicates a type import or a call to a public function. The inner ring, `:sleep:domain`, holds the timer state and transition rules. The same module contains the use cases and the ports they own. JVM tests can control time when checking the rules.

In the outer ring, `:feature:player` displays state and receives user actions. The `:playback:android` module contains the player and sensor adapters, the scheduler implementation, the progress repository, and the session factory. A change to sensor registration affects this module. The initial route is still chosen in `:app`.

**Composition.** The shell opens a `PlaybackSession` and passes dependencies to `PlayerRoute`. The session factory hides the bindings for all three ports. The paths from `:app` through the screen and through the platform module converge on `:sleep:domain`. Check that the gesture handler and the screen receive the same `TimerCommands` instance for the session. Two instances of the same interface would give you two independent deadlines.

## Verify the path from input to effect

| Criterion | Domain check | Boundary check |
| --- | --- | --- |
| C1 | The fade command arrives first, followed by the stop command | During playback, the volume audibly decreases until playback stops |
| C2 | After a valid gesture, deliver a signal from the old version. No stop command is issued | Lock the phone, shake it before the fade, and check that playback continues at the original deadline |
| C3 | If the fade starts at 08:32 and playback stops at 08:50, the write port receives 08:32 | Close the session, open a new one, and read the saved value with the same key. Recording A starts at 08:32. The bookmark for B stays unchanged |

**Limits of the agreed behavior.** The fade duration determines the schedule. The extension formula determines the new deadline. Whether a gesture is allowed during the fade affects both the volume and the next bookmark. Until that is clarified, the C2 example alone cannot determine what to do in that branch.

[Pattern choices and alternatives for the same four modules](../../select-module-patterns/references/sleep-timer.md)
