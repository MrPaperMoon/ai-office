# Watching a video together over WebRTC

Two people open the same video in separate browsers. A browser extension is supposed to synchronize playback commands over a WebRTC data channel. The request explains how the first peer discovers its external address using STUN and sends it to the second peer. The next step in the request is to send a pause command.

## Where the user journey breaks down

**Last confirmed step.** The second peer has the first peer’s address but has yet to receive an SDP offer. The first peer has no answer.

**Missing prerequisite.** The peers must exchange session descriptions (the offer and answer) and ICE candidates. They can include candidates in the SDP or signal them as they discover them. Discovering an address through STUN does not deliver any of this information to the other browser.

**Why this blocks verification.** The data channel must be open before the peers can exchange playback commands. Using that same channel for the initial signaling would create a circular dependency. Even a test message requires an established channel.

## A question about the requirements

How will the first peer deliver the offer, the second peer return the answer, and both peers exchange ICE candidates before the data channel opens? Identify the steps each person takes and those the extension performs automatically.

Exchanging descriptions manually and relaying them through a signaling service require different setup flows. Until the user chooses one, do not assume an established connection in the Given step. Once signaling is defined, trace the flow from two open browser tabs to the second peer receiving the first pause command.

[What the WebRTC client handles once signaling is defined](../../implement-android-code/references/webrtc.md)
