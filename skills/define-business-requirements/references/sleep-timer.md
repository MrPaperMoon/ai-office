# Sleep timer for an audio player

A listener starts playing a long audio recording and locks the screen. They want the audio to fade out as the sleep timer expires. If they are still awake, they want to extend the timer with a gesture. The next time they listen, they want to hear the part that was already playing at reduced volume again.

## The listener’s journey

1. Open recording A, start playback, and set the timer duration.
2. Lock the phone and shake it before the fade-out begins. Verify that you can still hear the recording at the original deadline.
3. Let the extended timer expire without further input. Listen for a gradual decrease in volume before playback stops.
4. The next day, reopen recording A and tap “Resume”. Check the starting playback position.

## Acceptance criteria

- **C1. Fade out and stop.** During the final part of the timer interval, the volume gradually decreases while playback continues. Playback stops when the timer expires.
- **C2. Extend the timer.** A shake detected before the fade-out begins pushes the deadline back. The listener can do this with the phone locked.
- **C3. Resume playback.** When the listener resumes a recording that the timer stopped, playback starts where the last completed fade-out for that recording began.

## BDD examples

Clock time and playback position are distinct quantities. The values below are for verification only.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The recording lasts longer than the timer interval and the volume is steady | The timer enters its final phase without an extension | The listener hears the volume decrease gradually before playback stops. Playback stops when the timer expires |
| E2 · C2 | The phone is locked, the deadline is `22:20`, and the fade-out has yet to begin | The listener shakes the phone at `22:18` | The new deadline is later than `22:20`. The recording is still audible at `22:20` |
| E3 · C3 | The fade-out on recording A began at playback position `08:32`. Playback stopped at `08:50` | The next day, the listener resumes recording A in a new session | Playback starts at `08:32` |

Repeat E3 with a resume position already saved for a second recording, B. Saving the position for A must leave B’s position unchanged.

## Decisions still needed

- **C1.** What time interval or reference sample should we use to assess the smoothness of the fade-out? Two volume measurements show the difference between the start and end levels but miss an abrupt change in the middle.
- **C2.** Suppose the listener sets a 10-minute timer and shakes the phone with 2 minutes left. Should the timer restart with 10 minutes remaining or add 10 minutes to the remaining 2 for a total of 12? E2 applies to both options.
- **C1–C3.** What should happen if the listener makes the gesture after the fade-out begins? If it can still extend the timer, specify how to restore the volume and which resume position to save at the next stop. E2 does not cover this case.

[Separating timer logic from resume position storage](../../systeam-design/references/sleep-timer.md) · [Choosing patterns for the player modules](../../select-module-patterns/references/sleep-timer.md)
