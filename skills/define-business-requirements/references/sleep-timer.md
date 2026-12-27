# Sleep timer for an audio player

A listener starts a long recording and locks their phone. They want the audio to fade out as the sleep timer expires. If they are still awake, they want to extend the timer with a gesture. The next time they listen, they want to hear the quiet part of the recording again.

## The listener’s journey

1. Open recording A, start playback, and set the timer duration.
2. Lock the phone and shake it before the fade-out begins. Verify that playback continues past the original deadline.
3. Let the extended timer expire without further input. Listen for a gradual decrease in volume before playback stops.
4. The next day, reopen recording A and tap “Resume”. Check the starting playback position.

## Acceptance criteria

- **C1. Fade out and stop.** During the final part of the timer interval, the volume gradually decreases while playback continues. Playback stops when the timer expires.
- **C2. Extend the timer.** If the player detects a shake before the fade-out begins, it moves the deadline to a later time. The listener can do this with the phone locked.
- **C3. Resume playback.** When the listener resumes a recording that the timer stopped, playback starts where the last completed fade-out began.

## BDD examples

In E2, `22:18` and `22:20` are times of day. In E3, `08:32` and `08:50` are playback positions measured from the start of the recording. The numbers apply only to these examples.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The recording lasts longer than the timer interval and the volume is steady | The timer enters its final phase without an extension | The volume falls gradually as playback continues. Playback stops when the timer expires |
| E2 · C2 | The phone is locked, the deadline is `22:20`, and the fade-out has yet to begin | The listener shakes the phone at `22:18` | The new deadline is later than `22:20`. The recording is still playing at `22:20` |
| E3 · C3 | The fade-out on recording A began at playback position `08:32`. Playback stopped at `08:50` | The next day, the listener resumes recording A in a new session | Playback starts at `08:32` |

Repeat E3 with a resume position already saved for a second recording, B. Saving the position for A must leave B’s position unchanged.

## Decisions still needed

- **C1.** What time interval or reference sample should we use to assess the smoothness of the fade-out? Measuring only the initial and final volume would miss an abrupt change in the middle.
- **C2.** Suppose the listener sets a 10-minute timer and shakes the phone with 2 minutes left. Should the timer restart with 10 minutes remaining or add 10 minutes to the remaining 2 for a total of 12? Either rule satisfies E2.
- **C1–C3.** What should a shake do once the fade-out is underway? If it can still extend the timer, specify how to restore the volume and which resume position to save at the next stop. E2 covers only a shake before the fade-out.

[Separating timer logic from resume position storage](../../systeam-design/references/sleep-timer.md) · [Choosing patterns for the player modules](../../select-module-patterns/references/sleep-timer.md)
