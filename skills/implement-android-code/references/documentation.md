# Writing a feature guide and delivering the API reference

Deliver the generated Dokka API reference as a [ZIP file](feature-workflow.md#deliverables) so readers can open it without building the project. Keep the guide, KDoc source, and screenshots in the repository and embed the screenshots in the project README. Respect requests limited to analysis, requirements, or design. For a small change, update only the affected material. When a screen changes, update its screenshot in both the project README and the guide.

Reuse a verified reference when the API, KDoc, and examples are unchanged. Rebuild it when a documented contract, KDoc comment, or example changes, or when there is no ready-to-use archive at handoff.

## Organize the guide around the reader’s task

Use the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) as a model for the structure. Give readers a short overview in the README and organize links by task. For a small feature, the following sections can fit on [one page](../assets/feature-template.md).

- **Concepts and use cases.** Identify the reader, their goal, any prerequisites, and how they will recognize success. Introduce terms using actual values from the example.
- **Walkthrough.** Show the input, the steps or a working API call, the observable result, and an important limitation. If the operation is rejected, explain what remains intact and how to continue. Place illustrations beside the corresponding steps.
- **API reference.** Group operations by purpose. Summarize what each guarantees and link to the contract in KDoc. Explain how to obtain the archive, open the index, and find the relevant module, package, and symbol.
- **Related material.** Link to examples, criteria, pseudocode, related operations, and platform constraints where they help the reader. Leave agent activity logs out of the guide.

## Screenshots

Run the app with demo data on a device or emulator. Capture the action and its visible result. If the recovery steps would otherwise be unclear, include a separate screenshot of the rejection. For a library with no UI, capture the output of a running example or a page of the generated reference showing the call and its outcomes. Label what the reader is looking at.

Save PNG or WebP files under the project’s documentation directory, for example `docs/images/<feature>/`. Embed screenshots of key states directly in the root `README.md` with Markdown such as `![Result of the action](docs/images/<feature>/result.png)`. In `docs/features/<feature>.md`, reference the same image as `../images/<feature>/result.png`. Use a caption to point out the detail that matters. Open the image and check legibility. Remove any personal data, notifications, or secrets. Verify that Git can track the image, the path matches the filename’s case, and the README preview shows the image inline. Retake outdated screenshots whenever the screen changes. Avoid mockups, empty links, and temporary external URLs. When a real UI is available, capture it directly instead of substituting an API reference screenshot.

## KDoc

Write [KDoc](https://kotlinlang.org/docs/kotlin-doc.html) in the source for each affected public operation, type, property, and result variant. Start with one sentence describing what the caller can observe. Where relevant to the caller’s decision, explain constraints, units, bounds, rule precedence, state changes, the effect of repeated calls, possible rejections, and resource ownership.

Link to types with `[Type]`. Use `@param` and `@property` to explain the meaning of values, `@return` to describe outcomes, and `@throws` for exceptions the code actually throws. Avoid repeating the signature or adding empty tags. Show a working call to the main operation and its result. For `@sample`, use the function’s fully qualified name and add its directory to the appropriate Dokka source set with `samples.from(...)`. Build and run the sample. For a short call, a verified Kotlin snippet is enough.

## Build and deliver the Dokka reference

1. Locate the documentation task, modules, source sets, and output directory. If the project has no documentation generator, configure [Dokka](https://kotlinlang.org/docs/dokka-introduction.html). Choose a compatible version using the [Gradle plugin documentation](https://kotlinlang.org/docs/dokka-gradle.html) and the project’s conventions. In v2 mode, apply `org.jetbrains.dokka` to each module you document. For an aggregated reference, also apply the plugin to the aggregator module and add dependencies such as `dokka(project(":core"))` there. Check the required KMP targets and Android variants. Keep API visibility unchanged.
2. Run the project’s documentation task through the Gradle Wrapper. If the project has no wrapper, use a compatible local installation of `gradle` and record the version and command you verified. For HTML in v2 mode, use `./gradlew :dokkaGeneratePublicationHtml` or, for a single module, `./gradlew :core:dokkaGeneratePublicationHtml`. On Windows, use `.\gradlew.bat`. The default output directory is `build/dokka/html` in the module that generates the publication. Confirm the actual path, review warnings, and check that the latest descriptions appear in the generated pages.
3. Package the entire publication, including HTML pages, styles, scripts, and assets. Keep `index.html` at the root of the ZIP. Document the command for rebuilding the archive in the README. If the project uses the default output directory, you can add this Kotlin DSL task to the module that generates the reference.

```kotlin
tasks.register<Zip>("apiDocs") {
    dependsOn("dokkaGeneratePublicationHtml")
    from(layout.buildDirectory.dir("dokka/html"))
    destinationDirectory.set(layout.buildDirectory.dir("distributions"))
    archiveFileName.set("api-docs.zip")
}
```

4. Run the packaging task and extract the ZIP into a separate empty directory. Open the index in a browser and navigate to the symbol you changed. Check the links to types, the description of the rule, the example, and the page assets. Fix empty pages and broken links. If navigation requires a server, start one in the reference directory, bind it to `127.0.0.1`, and document how to open the reference in the README.
5. In your reply, link directly to the guide and the generated ZIP. Include the build command and the example you verified. In chat, you can link to local files the user can access. In the README, give the build command and the path to the ZIP as text. Links in the repository must work in a clean checkout without depending on machine-specific paths or the ignored `build/` directory. Do not publish artifacts externally without authorization.

If you cannot generate the reference or capture a screenshot, fix what you can and finish the work that is still possible. Identify the missing deliverable, explain the blocker, and give the steps to reproduce it. KDoc alone cannot replace the generated reference. Even a successful Gradle build falls short if the required symbol is missing. A screenshot posted only in chat still needs to appear in the README.
