# Publishing a document and defining repository boundaries

Only the author can publish a document. The connection can fail after the app saves a local record or after the server processes the request. When retrying the same publication, the client must send the original publication ID in either case.

## Order of operations

In this example, the document revision is immutable. The publishing service treats the key passed to `put` as an idempotency key. Repeating the call with the same key creates no duplicate. Inject a document store, a publisher, and a key generator into the repository.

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

The repository verifies authorship before generating a key. If the local write fails, the request never leaves the device. If the network call fails, the next attempt reads the saved key from the document. The service also checks the user’s permissions.

## How to verify behavior after a partial failure

In a debug build, open a draft as its author. Interrupt publication after the app saves the key locally but before the service writes the record. Note the key. Reopen the document with a fresh repository instance, restore connectivity, and retry. Compare the stored record with the service response. Verify that the client reused the original key and the service created exactly one publication. Recreating the repository rules out a key held only in an instance field.

Now try to publish the same draft as another user. Expect a rejection and no new publication. A demo with two accounts is enough for this check.

## Where is the repository boundary?

In the composition root, bind `Publisher` to an in-memory implementation for debug builds and a network client for production. The repository enforces the same key persistence rule in both configurations. If its public API returns a database row, a schema change can force callers to change too. In KMP, trace the imports of the types in the operation’s contract. The dependency `:app → :shared` tells you where code lives. You still need to locate the code that enforces the rule.

- The `Mutex` serializes calls on one repository instance. The lock stays held while the network call is in progress. Multiple writers must assign the key atomically in the shared store.
- Use a `CoroutineDispatcher` when the data source blocks the calling thread. For instance, the implementation might read from storage via `withContext(dispatcher) { storage.contains(id) }`. Decide where to run blocking work separately from how to enforce mutual exclusion.
- Consider a `CacheStrategy` if different reads require a different order of access to the cache and network. To test key reuse on publication, a test double for the publishing service suffices.
