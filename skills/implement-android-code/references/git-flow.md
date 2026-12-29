# GitFlow

## Product status

Find out whether users have received the product. Check the user’s account of past releases, the store or distribution channel, and the release history for this specific product. A version number, an internal RC, or a release tag alone cannot confirm delivery. A product can also ship without Git tags.

| Evidence | How to proceed |
|---|---|
| The product is still in development and has never shipped | Change the format and all current consumers together. Skip migrations, adapters, and checks needed only to support earlier development builds. |
| Users have received the product | When changing a data format, verify that users can upgrade from supported versions without losing data. When changing an API, check that released clients still work. |
| Evidence is missing or contradictory | In a team, [ask through the PO](agent-team.md#how-to-escalate-an-open-product-question). When working alone, ask the user directly. “Have users already received this product, or is it still in development?” Defer the compatibility decision until you have an answer. |

## Working on a branch

Identify the project’s release branch (`master` or `main`). For each feature or bug fix, create a separate branch from the latest `develop` or continue on the existing branch for that task. If `develop` is missing or the role of a branch is unclear, ask the user how the project uses branches. Always choose the PR target explicitly.

Group changes into commits that each deliver one verifiable result. Summarize the intent on the first line. Leave a blank line and describe the technical changes.

```text
Keep the selected filter when returning to the list

Store the selected filter in the list ViewModel’s SavedStateHandle.
Restore it before the first data request when the user returns.
```

## PR review threads

Read every unresolved review thread on the PR, including threads marked as outdated. Reply directly in each thread, even when no code change is needed.

1. **Check the claim before editing.** Trace or reproduce the reported scenario on the current PR revision. Compare the result with the agreed requirements. Assess the reported problem and the suggested fix separately.
2. **Explain the original decision.** Start your reply with the intended behavior and the reason for the original approach. Then state what you agree or disagree with and why. Cite the relevant requirement, code path, or observed result.
3. **Fix only confirmed problems.** Choose a fix that satisfies the requirement. Verify the scenario on the PR branch and report the commit and result in the thread, even if an earlier commit already fixed the issue.

Resolve each thread once you have replied and addressed every point. A complete answer can resolve a question without a code change. If you dispute a claim or lack evidence, explain why or ask for the missing details. Leave the thread open while any point is disputed, unclear, or unverified. Recheck the PR for new comments and unresolved threads before finishing.

## Merging into develop

1. Target only `develop` for a feature or bug fix PR. **Squash and merge only when the user explicitly asks to merge that branch into `develop`.** A completed feature, an approval, or a request to prepare a release does not authorize the merge.
2. Before merging, [inspect the full diff](agent-team.md#review-materials) and verify the result of combining the branch with the latest `develop`. Build the project, run applicable checks, and try the changed and adjacent scenarios. Confirm that the [reviews](jira-flow.md#main-feature-workflow) cover the version you verified. Repeat affected checks if either branch changes. Leave the PR open if a check fails or remains incomplete.
3. Squash the feature into one commit. Use the same message format to describe the entire feature and link it to the task or PR. Verify the resulting commit on `develop` and report its SHA so the feature can be released separately.

## Release

Projects use either `master` or `main` as the release branch. Never merge a feature branch directly into it. Select the release contents and perform only the stages the user requested. If the user asked only for a PR, stop before merging or publishing.

### All changes from develop

1. Compare `develop` with the release branch. Build the project and check how the included features work together. Tag the verified commit on `develop` as a release candidate (RC). Open a PR from `develop` to the release branch and list the RC tag and release contents in the description.
2. Before merging, confirm that the PR head matches the RC commit and check the diff against the target. If `develop` has changed, agree on the new scope with the user, verify it, and create a new RC tag. Never move an earlier tag or use it to release additional changes.

### One feature

1. Use the task or PR to find the feature’s squash commit on `develop`. Compare its changes with the request and verify that the release branch does not already contain the feature. If the commit is ambiguous or other features are required, clarify the scope with the user. Include dependencies only with the user’s agreement.
2. Create a separate branch from the latest release branch. Apply only the selected commit with `git cherry-pick -x <SHA>`. Inspect the full diff against the release branch, build the project, and verify the scenario without the other features from `develop`. Open the release PR from this branch.

### Publishing and synchronizing

1. For a full release from `develop`, prefer a fast-forward if the release branch tip is an ancestor of the verified RC and repository rules allow it. On the up-to-date release branch, run `git merge --ff-only <rc-tag>` and verify that the branch points to the exact RC commit. If a fast-forward is unavailable or you are releasing a single feature, verify the combined result before using a regular merge commit. Confirm that the build on the release branch matches the verified scope.
2. When the build is ready for publication, tag its commit on `master` or `main` with the release version. For the changelog, find the previous release tag for this product, skipping RC tags. Compare `git diff <previous-tag> <new-tag>` with the included PRs. A cherry-pick can make an already released feature appear again in the history. Include only changes since the previous delivery. For the first release, describe the initial contents.
3. **Attach the verified build artifacts to the release for that tag.** Include a separate file for each supported distribution format and platform in this release. Name each file so users can identify the product, version and target. After publishing, download each asset and compare its SHA-256 checksum with the verified build.
4. After confirming publication, fetch the latest refs and run `git merge-base --is-ancestor <release-tag> origin/develop` (replace `origin` with the project’s remote).
   - **Exit 0.** Skip the merge back into `develop`. It already contains the release commit. After a fast-forward from `develop`, both branches point to the same commit until one advances.
   - **Exit 1.** The release commit is missing from `develop`. Merge the tagged commit back into `develop` with a regular merge commit. Fetch again after the merge lands, repeat the check and verify that the other features remain intact. No further cherry-pick is needed.
   - **Any other result.** Resolve the Git error and rerun the check before deciding whether to merge.

## Rollback

When the user asks to roll back a specific release, verify the tag name and commit against the requested version. Resolve any discrepancy with the user before deleting the tag. Delete only that release tag locally and from the remote where it was pushed. Verify the result and report the removed tag and its commit.

Deleting a tag leaves the code history and delivered builds intact. Agree separately on reverting code or changing a published build. A request to revert a code change alone does not authorize tag deletion. Continue to account for versions users have received when checking compatibility.
