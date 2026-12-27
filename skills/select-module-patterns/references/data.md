# Choosing a data layer design

## How to choose

1. Take a scenario from the requirements. Identify what the consumer reads, who writes the data, the key used, and when the result becomes visible. If there are multiple copies, specify which one the consumer reads and who decides when to refresh it.
2. Start with a client if a direct call to the source is enough. Choose a repository when consumers need a common data contract and a consistent access policy. Either approach can use a pure function for format conversion.
3. Locate the source of complexity. Extract an internal operation if the refresh algorithm has its own steps and failure conditions. Use a facade if one operation needs to hide the protocol of several clients. You can combine the two when each component has its own responsibility.
4. Compare the benefits and costs against an acceptance criterion. If several options produce the required outcome, choose the simpler one. Show what the consumer observes after a write or a partial failure.

## Available approaches

| Approach | When it fits and what it adds | Benefits | Costs and limitations |
|---|---|---|---|
| Client with mapping | A direct call to a source. For example, `CatalogClient` fetches new episodes and a mapper converts the API response. | A short path to the source. The call and the mapping are easy to check independently. | If each consumer chooses between the network and the database, their refresh and error handling rules can diverge. |
| Repository | Adds a common read and write contract and an access policy. For example, `EpisodeRepository.observeEpisodes()` reads from the database, while `refresh()` fetches from the network and writes back to the same database. | Consumers see the result through one contract. Changes to storage and cache policy stay local. | You must define freshness, failure behavior, and when a write becomes visible. Simply duplicating a client API adds another layer to trace. |
| Repository with internal operations | Encapsulates a technical algorithm behind the repository contract. For example, `EpisodeSync` downloads pages and advances the cursor after committing the data. | Refreshes, partial failures, and retries can be verified independently. | Adds an internal contract. Agree on who owns the cursor, where the transaction ends, and how repeated writes work. |
| Repository with a facade over clients | Hides a subsystem protocol. For example, `MediaDownloadFacade` obtains a temporary URL, downloads a file, and verifies its checksum. The repository allows offline playback once the result is confirmed. | Consumers can ignore the call sequence. A change to a client or its protocol stays local. | The contract must represent partial outcomes, such as a downloaded file with an invalid checksum. An overly broad facade couples independent operations. |

Show the direction of calls in the diagram. A domain interactor uses the repository API. The repository calls an internal data layer component that owns the technical algorithm. Name it for its task, such as `EpisodeSync` or `ApplyCatalogDelta`. The domain owner retains the rule that determines whether a business action is allowed. [Domain selection guide](domain.md)

## How to verify the design

- **Cache policy.** If the policy changes independently of the repository, inject it as a Strategy alongside the network and database clients. For a single key with a stale entry, check that `CacheFirst` returns the database value and `Refresh` fetches a fresh value and updates the database. [Strategy examples](patterns/strategy.md)
- **Internal operation.** Suppose the first two pages have been committed and the third write is interrupted. Verify that a retry starts at page three and preserves the first two pages without duplicates. In this scenario, the page data and cursor can be committed in one transaction.
- **Facade.** Suppose the file downloaded successfully but the checksum failed. Check which outcome the facade returns and verify that the episode remains unavailable offline. [Facade examples](patterns/facade.md)
