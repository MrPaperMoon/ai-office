# WebRTC client responsibilities

The [exchange of parameters before opening a channel](../../define-business-requirements/references/webrtc-signaling.md) is already defined. Consider the peer sending the offer. The client owns one `PeerConnection`. It receives SDP over the signaling channel and applies the answer to that same connection. If the caller already works with `SessionDescription`, there is no need for another model that copies every SDK field.

## When applying the answer is enough

This branch expects a final answer to an offer already set as the local description. Provisional answers and simultaneous offers fall outside this example. Calls to the handler run sequentially within a round.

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

In this example, `CompletionObserver` ends the wait exactly once. It returns `Unit` on success and propagates an exception if setting the SDP fails. A return from `setRemoteDescription` alone does not confirm success. If another component handles sending and waiting, the client’s responsibility ends here.

## When the client also owns retries

Now the client must resend the same offer on timeout. Give each round a distinct key made up of the connection ID and offer number. The recipient must be able to recognize a retry. A single owner handles the following operations sequentially. The delay task only puts an event in that owner’s queue.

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

Signaling carries the key along with the description. A timeout event can enter the queue while the handler waits for the SDK. After a successful call, the event will find `pending` empty. When a new round replaces the previous one, use the key to discard stale events. When the connection closes, the owner clears the pending wait and cancels `callScope`. Define separate termination policies for SDK errors, send failures, and the retry limit according to the app’s requirements.

## What to verify

- In the `STABLE` state or when there is no local description, the client does not apply an unrelated answer.
- Advance the test clock to the timeout. The client resends the same offer over the signaling channel with the same key.
- Supply an answer from a different connection or a previous round. The client continues waiting for the current answer.
- Confirm that the client applied the matching answer, then deliver a timeout already in the queue. The client sends nothing further.
