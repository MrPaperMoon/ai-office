# Watching a video together over WebRTC

Two participants open the same video in separate browsers. A browser extension must synchronize playback commands over a WebRTC data channel. According to the requirements, the first participant uses STUN to discover their external address and passes it to the second participant. The description then skips ahead to sending a pause command.

## Where the user journey breaks down

**Last confirmed step.** The second participant has received the address but has not yet received the session offer. The first participant has no answer yet either.

**Missing prerequisite.** The participants need to exchange session descriptions (offer and answer) and ICE candidate information. The candidates may be included in the SDP or sent as they are discovered. Discovering an external address through STUN does not deliver signaling data to the other browser.

**Why this blocks verification.** Both clients need the data channel to be in the `open` state before they can send the first command. Using that same channel for the initial signaling creates a circular dependency. Even a test message requires an open channel.

## A question about the requirements

How will the participants send the offer, return the answer, and exchange ICE candidates in both directions before the data channel opens? Specify which steps each person performs and which the extension handles for them.

Manual signaling and automatic delivery through a separate signaling service require different setup steps. Until the requirements specify a method, do not assume an established connection in `Given`. Once the signaling flow is clear, trace the user journey from two open browser tabs to the point where a peer receives the first pause command.

[What the WebRTC client handles once signaling is defined](../../implement-android-code/references/webrtc.md)
