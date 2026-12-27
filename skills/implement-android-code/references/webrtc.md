# The WebRTC client and its responsibilities

Assume the peers have already agreed on [how to exchange parameters before opening the channel](../../define-business-requirements/references/webrtc-signaling.md). On the offering side, the client owns a single `PeerConnection`. It receives the remote peer’s SDP answer over the signaling channel and applies it to that connection. If the caller already uses `SessionDescription`, there is no need to copy every SDK field into a separate model.

## When applying the answer is enough

The offering peer has set its local description and is waiting for a final answer in the `HAVE_LOCAL_OFFER` state. This example processes events sequentially within a single negotiation round. It excludes provisional answers and simultaneous offers from both peers.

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

In this example, `CompletionObserver` resumes the suspended coroutine exactly once, with `Unit` on success or an exception if the SDK fails to apply the remote SDP. A return from `setRemoteDescription` alone does not confirm success. If a separate component sends the offer and waits for the answer, the client’s responsibility ends here.

## When the client also owns retries

Now assume the client must resend the same offer if the answer times out. Give each negotiation round a key, `Round(connectionId, number)`, that combines the connection ID and the offer number. The receiving peer must recognize retries of the same round. A single event loop processes the operations below in sequence. The timer coroutine only enqueues a timeout event.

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

The signaling layer sends the round key with the session description. A timeout may already be queued while `onNegotiation` waits for the SDK callback. Once the answer has been applied successfully, `onTimeout` finds `pending` cleared. If a new round has started, the keys differ and the handler ignores the stale timeout. When the connection closes, the component that owns the negotiation clears the pending request and cancels `callScope`. Define how to end a round on SDK failure, send failure, or retry exhaustion according to the app’s requirements.

## What to verify

- With the connection in `STABLE` or with no local description set, verify that the client ignores an unexpected answer.
- Advance the test clock to the timeout. Verify that the client resends the same offer over the signaling channel with the same round key.
- Deliver an answer for another connection or an earlier negotiation round. The client must keep waiting for the current round’s answer.
- Let the SDK confirm that it applied the matching answer. Then deliver a timeout already in the queue and check that the client does not resend the offer.
