# Document publication and repository boundaries

Only the author can publish a document. The connection may drop after a local write or after the server processes the request. If the client retries the same publication, the server must receive the original ID.

## Order of operations

For this exercise, use an immutable revision of a document. The external service accepts a repeated `put` with the same key without creating another publication. The repository receives a data store, a service implementation, and a key generator.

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

The authorship check comes before key creation. If the local write fails, the client sends no request. If sending fails, the next call finds the previously stored value. The external service also checks the user’s permissions.

## How to verify a partial failure

In a debug build, open the author’s draft. Interrupt the request after the key is saved locally but before the service writes the record. Record the key, reopen the document, restore connectivity, and try to publish again. Use the saved record and the service response to verify that the client used the same key and that only one publication exists. A fresh repository instance rules out dependence on a field of the previous instance.

An attempt to publish another author’s document should be rejected without creating a new publication. A demo with two users is enough for this check.

## Where to draw the boundary

The composition root connects `Publisher` to an in-memory implementation in the debug configuration and to a network client in production. The rule for persisting the key stays in one place in both cases. If a public operation returns a row from a specific table, changing the storage schema will affect callers. In KMP, check the direction of imports against the operation’s own contracts. A `:app → :shared` dependency shows where code lives but cannot by itself tell you where the rule is enforced.

- A `Mutex` serializes calls within one instance, including the network wait. Multiple writers require atomic key assignment in shared storage.
- A `CoroutineDispatcher` is useful for a blocking source. For example, an implementation can read through `withContext(dispatcher) { storage.contains(id) }`. Evaluate this choice independently of mutual exclusion.
- A `CacheStrategy` makes sense when different read operations need to consult the network and cache in different orders. A test double for the service is enough to check the publication key.
