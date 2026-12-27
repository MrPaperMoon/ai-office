# Resubmitting an exercise score

In this practice app, each completed attempt has a unique number. The scoreboard may have recorded the score even if the app never received the response. A retry must confirm the same submission without counting it twice. Two distinct attempts must count separately even if they earn the same score.

## Contract and write order

A completed attempt is immutable. Persist its number and score locally before submitting it. The scoreboard uses the attempt number as an idempotency key. Calling `Board.put` again with the same number and points must succeed without inserting another record. Without this guarantee, a local `sent` flag alone cannot prevent duplicates after a lost response.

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

If `scores.read` fails, the repository never calls `board.put`. If the response is lost or `scores.markSent` fails after the scoreboard accepts the score, the next call uses the original attempt number. The app’s business logic determines how many points the user earns. `ScoreRepository` coordinates the local store and the remote scoreboard.

## Simulating a lost response

In a demo session, submit eight points for attempt 17. Let the scoreboard commit the write, then drop the response. Disconnecting before the write would leave the lost acknowledgment case untested.

Reopen the session and retry. Verify that the scoreboard still has exactly one entry for attempt 17 and that the client now marks it as sent. Submit attempt 18 with the same score. The scoreboard should now have two entries. This catches implementations that incorrectly deduplicate by score.

## How to choose dependencies

In the app’s composition root, bind `Board` to the network client in production and a test double in debug builds. If the storage API blocks the calling thread, switch to an appropriate dispatcher inside the data access implementation. Concurrent submissions can still send multiple requests even though the scoreboard stores one result. If you also need to limit requests, check whether concurrent callers can share one in-flight request per attempt number.
