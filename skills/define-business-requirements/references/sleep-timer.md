# Sleep timer for an audio player

A listener starts a long recording and locks their phone. They want the audio to fade out as the sleep timer expires. If they are still awake, they want to extend the timer with a gesture. When they resume playback, they want to hear the part they may have missed as the volume dropped.

## The listener’s journey

1. Open recording A, start playback, and set the sleep timer.
2. Lock the phone and shake it before the fade-out begins. Check that the audio is still playing when the original timer would have expired.
3. Let the extended timer expire without further input. Listen for a gradual decrease in volume before playback stops.
4. The next day, reopen A and tap “Resume”. Check the starting position.

## Acceptance criteria

- **C1. Fade out and stop.** During the final part of the timer interval, the volume gradually decreases while playback continues. Playback stops when the timer expires.
- **C2. Extend the timer.** A shake detected before the fade-out begins postpones the stop time without requiring the listener to unlock the phone.
- **C3. Resume playback.** After a timer stops playback, resuming the same recording starts at the beginning of its most recent completed fade-out.

## BDD examples

The examples use two different time scales. The timer expires at a wall-clock time, while the resume position is an offset into the recording. The values below are illustrative.

| Example | Given | When | Then |
| --- | --- | --- | --- |
| E1 · C1 | The recording lasts longer than the timer interval and the volume is steady | The timer enters its final phase without an extension | The volume falls gradually as playback continues. Playback stops when the timer expires |
| E2 · C2 | The phone is locked, the timer is set to expire at 22:20, and the fade-out has yet to begin | The listener shakes the phone at 22:18 | The new stop time is later than 22:20. The recording is still playing at 22:20 |
| E3 · C3 | Recording A started fading out at playback position 08:32 and stopped at 08:50 | The next day, the listener resumes A in a new session | Playback starts at 08:32 |

Repeat E3 with a second recording B that already has a saved resume position. Saving the position for A must leave B’s position unchanged.

## Decisions still needed

- **C1.** How long should the fade-out last, or what reference should we use to judge whether it sounds smooth? Measuring just the initial and final volume would miss a sudden drop in the middle.
- **C2.** Suppose the listener sets a 10-minute timer and shakes the phone with 2 minutes left. Should the timer restart at 10 minutes or add a full interval for a total of 12 minutes remaining? E2 passes under either rule.
- **C1–C3.** What should a shake do once the fade-out is underway? If it can still extend the timer, specify how to restore the volume and which resume position to save at the next stop. E2 covers only a shake before the fade-out.

[Separating timer logic from resume position storage](../../systeam-design/references/sleep-timer.md) · [Choosing patterns for the player modules](../../select-module-patterns/references/sleep-timer.md)
