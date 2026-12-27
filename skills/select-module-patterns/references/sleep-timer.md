# Sleep timer pattern choices for four modules

Compare [criteria C1–C3](../../define-business-requirements/references/sleep-timer.md) with the [module diagram and entry points](../../systeam-design/references/sleep-timer.md). Two commands concern the same player but operate over different lifetimes. Extending the timer changes the current session. Resuming a recording uses data from a session that has already ended.

## Decisions by role

| Module and layer | Scope, choice, and participants | Benefits and costs | When to choose another approach | Check |
| --- | --- | --- | --- | --- |
| `:feature:player` · presentation | [MVVM with UDF](presentation.md) is enough to start and resume playback. The ViewModel calls `TimerCommands.start` or `ResumeEpisode` | Input can be tested without the Android UI. On reattachment, the screen needs the current session snapshot | If the screen starts coordinating multiple results, consider MVI with a reducer | C2. Recreate the screen after a shake. The player keeps playing past the old deadline |
| `:sleep:domain` · timer | User, clock, and sensor commands change one state. A [Manager](domain.md) in the role of `SleepTimer` checks the version and applies the transition in sequence | Stale events can be rejected. Concurrent commands need an explicit processing order | Use an actor with a queue if independent senders require asynchronous serialization and management of the queue’s lifetime | C1, C2. Accept a shake, then deliver the old stop signal. The previous version cannot stop the player |
| `:sleep:domain` · resume | A dedicated use case, `ResumeEpisode`, calls `ResumeMarks` and `Playback` | The key and position are easy to check. The module gains a separate public operation | A method on the manager fits when the operation actually uses the state of the same active timer | C3. Start playback in a new session without yesterday’s timer instance |
| `:playback:android` · data | A [repository](data.md) implements the `ResumeMarks` port over persistent storage | Format details stay isolated. Define when the saved value becomes visible to a reader | For direct access to one source inside the repository, a client and a data mapping function are enough | C3. Recreate the store, then read the bookmarks for A and B separately |
| `:playback:android` · platform | Sensor and scheduler clients deliver events. An [Adapter](patterns/adapter.md) connects the player API to `Playback`. The factory binds the ports | An SDK change stays local. Subscriptions and calls must end with the session | A [Facade](patterns/facade.md) becomes useful if several clients participate in a shared protocol | C1, C2. On a device, check the fade and verify that the sensor detects a shake after the phone locks |
| `:app` · composition | The shell opens `PlaybackSession` and registers `PlayerRoute` | Navigation can change independently of the rules. The launch contract needs maintenance | Give the shell a separate UI state owner if it gains its own transitions and data | C1. Open the player from the initial route and start the timer |

## End-to-end check for C3

The player reports position 08:32 when recording A starts to fade. At 08:50 the timer stops playback. The pair (A, 08:32) must reach `ResumeMarks`. After the write, a new session calls `ResumeEpisode` for A. Check that `Playback` received 08:32. A test that reuses the same manager instance for both stages could miss a persistence bug.

## Decisions that need clarification

The session owner resolves a race between the deadline and a motion event. Changing the screen pattern cannot resolve that race. If the UI needs to display the remaining time, identify the source of the snapshot for the ViewModel. Clarify separately how long the fade lasts, how to calculate the extension, and what happens to a fade already in progress if the listener shakes the phone again.
