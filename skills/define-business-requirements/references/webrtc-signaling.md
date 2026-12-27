# Watching a video together over WebRTC

Two people open the same video in separate browsers. A browser extension must synchronize playback by sending commands over a WebRTC data channel (`RTCDataChannel`). According to the requirements, the first participant uses STUN to discover the browser’s external address and passes it to the second participant. The description then skips ahead to sending a pause command.

## Where the user journey breaks down

**Last confirmed step.** The second participant has received the address. The second browser has yet to receive an SDP offer, and the first browser has yet to receive an SDP answer.

**Missing prerequisite.** The peers must exchange session descriptions (an SDP offer and answer) and ICE candidates. They can include candidates in the SDP or send them separately as they gather them (trickle ICE). Discovering an external address through STUN does not deliver signaling data to the other browser.

**Why this blocks verification.** Both clients need the data channel to be in the `open` state before they can exchange playback commands. Using that same channel for the initial signaling creates a circular dependency. Even a test message requires an open channel.

## A question about the requirements

Before the data channel opens, how will the first peer send the offer, the second peer return the answer, and both peers exchange ICE candidates? Specify which steps each participant performs and which the extension handles automatically.

Manual signaling and automatic delivery through a separate signaling service require different setup steps. Until the requirements specify a method, do not assume an established connection in `Given`. Once the signaling flow is clear, trace the user journey from two open browser tabs to the point where a peer receives the first pause command.

[What the WebRTC client handles once signaling is defined](../../implement-android-code/references/webrtc.md)
