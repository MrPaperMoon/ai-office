# Watching together over WebRTC

Two people open the same video in their browsers. A browser extension must synchronize playback commands over a DataChannel. The request says the first participant learns their external address using STUN and sends it to the second participant. It then jumps straight to sending a pause command.

## Where the user journey breaks down

**Last confirmed step.** The second participant has received the address. They have yet to receive a session offer. The first participant is still missing an answer.

**Missing prerequisite.** The participants need to exchange session descriptions (offer and answer) and ICE candidate information. Candidates can be included in the SDP or sent as they are discovered. Obtaining an address via STUN alone does not deliver that information to the other browser.

**Why this blocks verification.** Both clients need an open DataChannel to transmit the first command. Sending the initial parameters over that same channel would create a circular dependency. Even a test string needs a working channel.

## Question for the author

Before the DataChannel opens, how will the participants deliver the offer, send back the answer, and exchange candidates in both directions? Describe what each person does and what the extension handles for them.

A manual exchange and automatic delivery through a separate service require different connection steps. Until that choice is made, do not assume a working connection in Given. Once the author clarifies the method, walk through the journey from two open tabs to receipt of the first pause command.

[What the WebRTC client is responsible for once signaling is chosen](../../implement-android-code/references/webrtc.md)
