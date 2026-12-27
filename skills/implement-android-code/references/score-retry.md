# Resubmitting an exercise result

In this sample training app, each completed attempt has its own number. The scoreboard may already have counted the result when the app loses the response. A retry must confirm the same attempt. Two different attempts with equal scores count separately.

## Contract and write order

A completed attempt is immutable. The app stores its unique number and score locally before submission. The scoreboard accepts a retry with the same number and data without creating a second record. Without that guarantee, a local flag alone cannot handle a lost response.

```kotlin
data class Score(val number: Long, val points: Int, val sent: Boolean)

interface Scores {
    suspend fun read(number: Long): Score
    suspend fun markSent(number: Long)
}

fun interface Board {
    suspend fun put(number: Long, points: Int)
}

class ScoreRepository(private val scores: Scores, private val board: Board) {
    suspend fun submit(number: Long) {
        val saved = scores.read(number)
        if (saved.sent) return
        board.put(saved.number, saved.points)
        scores.markSent(saved.number)
    }
}
```

A read error prevents the call to the scoreboard. If the acknowledgment is lost or saving the local flag fails, the next submission reuses the original key. The training app still decides how to award points. The repository coordinates the two data sources.

## How to reproduce a lost response

In a demo session, submit attempt 17 with eight points. Let the scoreboard save the record, then interrupt delivery of the response. If the connection dropped before the write, you have yet to reproduce a lost acknowledgment.

Reopen the session and submit again. The scoreboard still has one record for attempt 17, and the client now marks it as sent. Submit attempt 18 with the same score. The scoreboard must now have two records. This distinguishes counting by attempt number from incorrectly merging results by score.

## How to choose dependencies

Connect `Board` to a network implementation in the app’s composition root and to a test double in a debug build. If storage blocks a thread, choose a suitable dispatcher in the data access implementation. With concurrent calls, the scoreboard contract preserves one result, but the number of network requests can grow. If you also need to limit that number, check whether calls with the same attempt key can share work.
