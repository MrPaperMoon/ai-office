# The WebRTC client and the limits of its responsibilities

Assume the peers have already agreed on [how to exchange parameters before opening the channel](../../define-business-requirements/references/webrtc-signaling.md). On the offering side, the client owns a single `PeerConnection`. It receives the remote peer’s SDP answer over the signaling channel and applies it to that connection. If the caller already uses `SessionDescription`, duplicating every SDK field in another model adds no value here.

## When applying the answer is enough

The local peer has set its offer as the local description and is waiting for a final answer. This example processes events sequentially within a single negotiation round. It excludes provisional answers and simultaneous offers from both peers.

```kotlin
private suspend fun applyAnswer(sdp: SessionDescription): Boolean {
    val pc = peerConnection ?: return false
    if (sdp.type != SessionDescription.Type.ANSWER) return false
    if (pc.signalingState() != PeerConnection.SignalingState.HAVE_LOCAL_OFFER) return false
    if (pc.localDescription == null) return false

    suspendCoroutine<Unit> { continuation ->
        pc.setRemoteDescription(CompletionObserver(continuation), sdp)
    }
    return true
}
```

In this example, `CompletionObserver` resumes the suspended coroutine exactly once, with `Unit` on success or an exception if the SDK fails to set the remote description. The call to `setRemoteDescription` can return before the SDK confirms success. If a separate component sends the offer and waits for the answer, this is where the client’s responsibility ends.

## When the client also owns retries

Now assume the client must resend the same offer if the answer times out. Identify each negotiation round by the connection ID and offer number so the receiving peer can recognize retries. A single event loop processes the operations below in sequence. The timer coroutine only enqueues a timeout event.

```kotlin
data class Round(val connectionId: String, val number: Long)
data class Pending(val key: Round, val offer: SessionDescription)

private var pending: Pending? = null
private var timerJob: Job? = null

private fun clearTimer() {
    timerJob?.cancel()
    timerJob = null
}

private suspend fun sendOffer(request: Pending) {
    clearTimer()
    pending = null
    signaling.sendOffer(request.key, request.offer).getOrThrow()
    pending = request
    timerJob = callScope.launch {
        delay(answerTimeoutMillis)
        timeouts.send(request.key)
    }
}

private suspend fun onTimeout(key: Round) {
    val request = pending ?: return
    if (request.key == key) sendOffer(request)
}

private suspend fun onNegotiation(key: Round, sdp: SessionDescription) {
    val request = pending ?: return
    if (key != request.key) return
    if (applyAnswer(sdp)) {
        pending = null
        clearTimer()
    }
}
```

The signaling layer sends the round key alongside the session description. A timeout may already be queued while the handler awaits the SDK callback. Once the answer has been applied successfully, the timeout handler finds `pending` cleared. If a new negotiation round has started, the key mismatch makes the stale timeout a no-op. On connection close, the component that owns the negotiation clears the pending request and cancels `callScope`. Use the app’s requirements to define how to end a round on SDK failure, send failure, or retry exhaustion.

## What to verify

- With the connection in `STABLE` or with no local description set, verify that the client ignores an unexpected answer.
- Advance the test clock to the timeout. The client resends the same offer over the signaling channel with the same key.
- Deliver an answer for another connection or an earlier negotiation round. The client must keep waiting for the current round’s answer.
- Let the SDK confirm that the matching answer was applied. Then deliver a timeout already in the queue and check that the client does not resend the offer.
