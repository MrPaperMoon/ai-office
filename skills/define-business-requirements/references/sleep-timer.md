# Sleep timer in an audio player

A listener starts a long recording and locks the screen. They want the sound to fade gently to silence as the timer runs out. If they are still awake, they want to extend the timer with a gesture. Next time they listen, they want to hear the part that was already playing quietly.

## Listener journey

1. Open recording A, start playback, and set the timer interval.
2. Lock the phone. Shake it before the fade begins and check that playback continues past the original deadline.
3. Let the extended timer run out without further action. Listen for a gradual drop in volume before playback stops.
4. The next day, reopen A and tap “Resume”. Check the starting position.

## Acceptance criteria

- **C1. Stopping.** As the interval ends, the volume gradually decreases while the recording is still playing. The player stops at the deadline.
- **C2. Extension.** A shake detected before the fade begins moves the deadline later. The listener can do this with the screen locked.
- **C3. Resuming playback.** After the timer stops playback, the player returns to the start of the last completed fade for that recording.

## BDD examples

Clock time and playback position are different quantities. The numbers below are test values only.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The recording lasts longer than the interval and the volume is steady | The interval enters its final stretch without an extension | The listener hears the volume decrease gradually before playback stops. At the deadline the player has stopped |
| E2 · C2 | The phone is locked, the deadline is 22:20, and the fade has yet to begin | The listener shakes the phone at 22:18 | The new deadline is later than 22:20. The recording is still playing at 22:20 |
| E3 · C3 | The sound began fading at playback position 08:32 and the player stopped at 08:50 | The next day, the listener resumes A in a new session | Playback starts at 08:32 |

Also check E3 with a second recording B that has its own bookmark. The position for A must never overwrite the position for B.

## Decisions still needed

- **C1.** Over what interval or against what reference should we judge the smoothness of the fade? Two volume readings can show a difference between the start and end while missing an abrupt change in the middle.
- **C2.** With an initial interval of 10 minutes and 2 minutes left, restarting gives the listener another 10 minutes. Adding the interval to the remaining time gives them 12. Which behavior should apply? E2 works for both.
- **C1–C3.** What happens if the listener shakes the phone after the fade begins? If extension is allowed, decide how to restore the volume and which bookmark to keep the next time playback stops. E2 leaves this case uncovered.

[Dividing timer logic and position storage between modules](../../systeam-design/references/sleep-timer.md) · [Choosing patterns for these modules](../../select-module-patterns/references/sleep-timer.md)
