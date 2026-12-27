# Choosing patterns for the sleep timer across four modules

Read [criteria C1–C3](../../define-business-requirements/references/sleep-timer.md) alongside the [module diagram and entry points](../../systeam-design/references/sleep-timer.md). The player handles two commands with different state lifetimes. Extending the timer changes the active session. Resuming playback requires a position saved by a previous session.

## Design decisions by role

| Module and layer | Complexity, design, and participants | Benefits and costs | When to choose an alternative | Verification |
| --- | --- | --- | --- | --- |
| `:feature:player` · presentation | [MVVM with UDF](presentation.md) covers starting the timer and resuming playback. The ViewModel invokes `TimerCommands.start` or `ResumeEpisode` | Input handling can be verified without the Android UI. When the screen reconnects, it needs the current session state | Consider MVI with a reducer if the screen must reconcile multiple results | C2. Recreate the screen after a shake and verify that playback continues past the old deadline |
| `:sleep:domain` · timer | User actions, clock events, and sensor events update the same state. The [Manager](domain.md) responsible for the timer, `SleepTimer`, checks the schedule version and applies the transition in sequence | Stale events can be ignored. Concurrent inputs need an explicit processing order | Use an actor with a queue when independent producers need asynchronous, sequential processing and a managed queue lifetime | C1, C2. After an accepted shake, deliver the old stop event. Playback must continue |
| `:sleep:domain` · resume | A dedicated use case, `ResumeEpisode`, calls `ResumeMarks` and `Playback` | The recording ID and position are easy to verify. The module exposes one more public operation | A manager method fits if the operation actually depends on the active timer’s state | C3. Resume playback in a new session without reusing the previous timer |
| `:playback:android` · data | A [repository](data.md) implements the `ResumeMarks` port using persistent storage | The storage format stays private. Define when readers can observe a write | Within the repository, a client and a mapper suffice for direct access to one data source | C3. Recreate the store and read the saved positions for A and B separately |
| `:playback:android` · platform | Sensor and scheduler clients deliver events. An [Adapter](patterns/adapter.md) exposes the player API through `Playback`. The session factory binds the ports | Changes to the SDK stay local. End subscriptions and outstanding calls when the session ends | A [Facade](patterns/facade.md) is useful when several clients must follow a common protocol | C1, C2. On a device, check the fade-out and verify that the sensor detects a shake while the phone is locked |
| `:app` · composition | The shell opens `PlaybackSession` and registers `PlayerRoute` | Navigation can change independently of the rules. The launch contract needs maintenance | Give the shell a separate UI state owner if it gains its own transitions and data | C1. Open the player from the initial route and start the timer |

## End-to-end check for C3

Recording A starts fading out at playback position 08:32. The timer stops playback at 08:50. Verify that `ResumeMarks` receives (A, 08:32). After the write completes, start a new session and invoke `ResumeEpisode` for A. Check that `Playback` receives 08:32. Reusing the same manager across sessions could let an in-memory value mask a persistence bug.

## Which decisions depend on clarification?

The playback session determines which event takes precedence if a shake coincides with a scheduled stop. Changing the UI pattern cannot resolve that race. If the screen needs a countdown, identify how the ViewModel obtains the current session snapshot. Clarify the fade-out duration, how to compute an extension, and what happens if a shake arrives while playback is already fading out.
