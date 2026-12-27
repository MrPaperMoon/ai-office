# Choosing a data access pattern

## Trace a read and a write

1. Pick a scenario from the requirements. Identify what the consumer reads, who writes it, which key identifies the data, and when the reader can see the write. If several copies exist, specify which one the consumer reads and who decides when to refresh it.
2. Start with a client if the caller only needs direct access to the source. Use a repository when consumers need a shared contract and a consistent access policy. Either design can use a pure function to map between formats.
3. Find the part that makes the operation complex. If a refresh has several steps with distinct failure modes, extract an internal operation. If several clients must be called in a particular sequence, hide that protocol behind a facade. Combine the two when each has a distinct responsibility.
4. Compare the trade-offs against one acceptance criterion. Show what the consumer observes after a write or a partial failure. If several approaches produce the required outcome, choose the simpler one.

## Compare the options

| Approach | When it fits and what it adds | Benefits | Costs and limitations |
|---|---|---|---|
| Client with a mapper | Call the source directly. For example, `CatalogClient` fetches new episodes and a mapper converts the API response. | The call and the mapping are easy to test in isolation. | When each consumer decides whether to read from the network or the database, refresh and error handling policies can diverge. |
| Repository | Define a common read and write contract and a policy for accessing the data. For example, `EpisodeRepository.observeEpisodes()` reads from the database, while `refresh()` fetches episodes from the network and writes them to that same database. | Consumers observe changes through one contract. Changes to storage or caching stay inside the repository. | Define how fresh the data must be, how failures affect reads, and when a write becomes visible. A repository that just mirrors the client API adds another layer to trace. |
| Repository with internal operations | Move the steps of a complex refresh behind the repository contract. For example, `EpisodeSync` fetches pages and advances the cursor only once the page data is committed. | You can test refreshes, partial failures, and retries separately. | The extra internal contract must make clear who owns the cursor, which writes belong in one transaction, and what happens if a write is repeated. |
| Repository with a facade over several clients | Encapsulate the protocol for calling several clients. For example, `MediaDownloadFacade` obtains a temporary URL, downloads the file, and checks its checksum. The repository enables offline playback only after verification succeeds. | Callers need no knowledge of the sequence. A change to a client or its protocol stays inside the facade. | Model partial outcomes, such as a completed download with a checksum mismatch. A facade that covers too much can couple unrelated operations. |

Show the direction of calls on the diagram. The domain interactor calls the repository API. The repository delegates the steps of the algorithm to an internal data layer component. Name it after the job it does, such as `EpisodeSync` or `ApplyCatalogDelta`. The rule that decides whether the business action is allowed stays in the domain layer. [Choosing a domain pattern](domain.md)

## Test the design against the requirements

- **Cache policy.** If the policy varies independently of the repository, inject it as a Strategy alongside the network and database clients. Start with a stale entry for one key. Check that `CacheFirst` returns the stored value and that `Refresh` fetches a fresh value and updates the database for that same key. [Strategy examples](patterns/strategy.md)
- **Internal operation.** Commit the first two pages, then interrupt the write for page three. Retry the sync. Verify that it resumes at page three and leaves the first two pages intact, with no duplicates. Here the page data and cursor can be committed in one transaction.
- **Facade.** Let the download finish with a checksum mismatch. Check which outcome the facade returns and verify that the episode remains unavailable for offline playback. [Facade examples](patterns/facade.md)
