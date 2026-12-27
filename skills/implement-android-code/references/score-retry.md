# Retrying a score submission after a lost response

In this practice app, each completed attempt has a unique number. The scoreboard may have recorded the score even if the app never received the response. Retrying must confirm that submission without counting it twice. Two distinct attempts must count separately even if they earn the same score.

## Contract and write order

A completed attempt is immutable. Before submitting it, persist its number and score locally. The scoreboard uses the attempt number as an idempotency key. A retry with that number and the same points must succeed without inserting another record. If the server cannot guarantee this, a local flag alone cannot prevent duplicates after a lost response.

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

If the local read fails, the repository never calls the scoreboard. If the acknowledgment is lost or the local write fails after the server accepts the score, the next call uses the original attempt number. Scoring belongs to the practice app’s business logic. The repository coordinates the local store and the remote scoreboard.

## How to reproduce a lost response

In a demo session, submit eight points for attempt 17. Let the scoreboard commit the write, then drop the response. A connection failure before the write exercises a different failure mode.

Reopen the session and retry the submission. Verify that the scoreboard still has exactly one entry for attempt 17 and that the client now marks it as sent. Submit attempt 18 with the same score. The scoreboard should now have two entries. This catches implementations that incorrectly deduplicate by score instead of attempt number.

## How to choose dependencies

In the app’s composition root, bind `Board` to the network implementation or, for a debug build, to a test double. If the storage API blocks the calling thread, switch to an appropriate dispatcher inside the data access implementation. Concurrent submissions can still send multiple requests even though the scoreboard stores one result. If you must also limit requests, check whether concurrent callers can share one in-flight request per attempt.
