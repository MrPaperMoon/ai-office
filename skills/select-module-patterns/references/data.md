# Data layer — pattern selection criteria

## How to choose

1. Start with a scenario from the requirements. Identify the data the consumer reads, the component that writes it, the key used for the write, and when the new value becomes visible to the reader. If several copies exist, identify the source that serves reads and the component that decides when to refresh it.
2. If a direct call to the data source suffices, start with a client. Choose a repository when consumers need a common data contract and a uniform access policy. In either design, a pure function can map between data formats.
3. Identify the source of complexity. If the refresh algorithm has distinct steps and failure conditions, extract it into an internal operation. Use a facade when an operation needs to hide the protocol that coordinates several clients. You can combine the two when each component has a separate responsibility.
4. Compare the benefits and costs of each design against the same acceptance criterion. If several designs produce the required outcome, choose the simpler one. Show what the consumer observes after a write or a partial failure.

## Overview of the options

| Approach | When it fits and what it adds | Benefits | Costs and limitations |
|---|---|---|---|
| Client with a mapper | A client accesses one data source directly. For example, `CatalogClient` fetches new episodes and a mapper converts the API response. | The caller has a direct path to the data source. You can test the client call and the mapping independently. | If each consumer chooses between the network and the database, refresh and error handling policies can diverge. |
| Repository | A repository defines a shared read and write contract and a data access policy. For example, `EpisodeRepository.observeEpisodes()` reads from the database, and `refresh()` fetches episodes over the network and writes them to the same database. | Consumers observe changes through one contract. The repository isolates them from changes to the storage implementation and cache policy. | Define data freshness, failure behavior, and when writes become visible. A repository that duplicates the client API adds another call to trace. |
| Repository with internal operations | This design isolates a technical algorithm behind the repository contract. For example, `EpisodeSync` fetches pages and advances the cursor only after committing the page data. | You can verify refresh, partial failure, and retry behavior independently. | This adds an internal contract. Agree on who owns the cursor, the transaction boundary, and how to handle repeated writes. |
| Repository with a facade over several clients | The facade encapsulates the subsystem’s protocol. For example, `MediaDownloadFacade` obtains a temporary URL, downloads the file, and verifies its checksum. The repository enables offline playback only after verification succeeds. | Callers are independent of the call sequence. Changes to a client or its protocol stay inside the facade. | You need to represent partial outcomes, such as a completed download with a checksum mismatch. An overly broad facade couples unrelated operations. |

Show the direction of calls in the diagram. The domain interactor calls the repository API. The repository calls an internal data layer component that owns the technical algorithm. Name that component after its operation, such as `EpisodeSync` or `ApplyCatalogDelta`. The domain component that owns the business rule still decides whether the action is allowed. [Domain layer guidelines](domain.md)

## How to verify the solution

- **Cache policy.** If the cache policy varies independently of the repository, inject it as a Strategy alongside the network and database clients. Start with an older cached value that is still fresh under the policy for that key. Verify that `CacheFirst` returns the stored value and that `Refresh` fetches the latest value from the network and updates the database entry for the same key. [Strategy examples](patterns/strategy.md)
- **Internal operation.** Commit the first two pages, then interrupt the write for page three. Retry the sync and verify that it starts at page three and preserves the first two pages without duplicating any entries. In this scenario, `EpisodeSync` can commit the page data and cursor in a single transaction.
- **Facade.** Complete a download with a checksum mismatch. Check the result returned by `MediaDownloadFacade` and verify that the repository still prevents offline playback of the episode. [Facade examples](patterns/facade.md)
