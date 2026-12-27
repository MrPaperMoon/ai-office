# Publishing a document and defining repository boundaries

Only the author can publish a document. The connection may drop after the app saves a local record or after the server processes the request. In either case, a retry of the same publication must send the original `publicationId` to the server.

## Order of operations

In this example, the document revision is immutable. The publishing service treats the key passed to `put` as an idempotency key. Repeating the call with the same key creates no duplicate publication. Pass a `DocumentStore`, a `Publisher`, and a key generator to `DocumentRepository`.

```kotlin
data class Document(val id: String, val isAuthor: Boolean, val content: String,
                    val publicationId: String? = null)

interface DocumentStore {
    suspend fun find(id: String): Document?
    suspend fun save(document: Document)
}

fun interface Publisher {
    suspend fun put(key: String, content: String)
}

class DocumentRepository(
    private val store: DocumentStore,
    private val publisher: Publisher,
    private val newKey: () -> String
) {
    private val lock = Mutex()

    suspend fun publish(id: String): String = lock.withLock {
        val document = requireNotNull(store.find(id))
        require(document.isAuthor)
        val key = document.publicationId ?: newKey().also {
            store.save(document.copy(publicationId = it))
        }
        publisher.put(key, document.content)
        key
    }
}
```

`publish` checks `isAuthor` before generating a key. If `store.save` fails, the repository never calls `publisher.put`. If the network call fails, the next attempt reads the saved `publicationId` from the document. The publishing service also checks the user’s permissions.

## How to verify behavior after a partial failure

In a debug build, open a draft as its author. Have the test publisher simulate a connection failure after the app saves the key locally but before the publisher records the document. Note the key. Reopen the document with a new repository instance, let the publisher accept requests again, and retry. Verify that `put` succeeds. Compare the locally saved key with the key the publisher received and check that the publisher recorded exactly one publication. Recreating the repository rules out a key held only in an instance field.

Now try to publish the same draft as another user. Expect a rejection and no new publication. A demo with two accounts is enough for this check.

## Where is the repository boundary?

In the composition root, bind `Publisher` to an in-memory implementation for debug builds and a network client for production. The repository enforces the same key persistence rule in both configurations. If its public API returns a database row, a schema change can force callers to change too. In KMP, trace dependencies by checking the types the operation imports for its public contract. The Gradle dependency `:app → :shared` tells you where code lives. You still need to locate the code that enforces the rule.

- The `Mutex` serializes calls to `publish` on one repository instance. The lock stays held during the network call. With multiple writers, assign the key atomically in the shared store.
- Use a `CoroutineDispatcher` when the data source blocks the calling thread. For example, the implementation might read from storage with `withContext(dispatcher) { storage.contains(id) }`. Decide where to run blocking work separately from how to enforce mutual exclusion.
- Consider a `CacheStrategy` if read operations differ in whether they should consult the cache or the network first. A test double for the publishing service is enough to verify key reuse.
