# Feature guide and API reference

The Dokka ZIP is a [product deliverable](feature-workflow.md#deliverables). Readers can open the reference without building the project. Keep the guide, the KDoc source, and the screenshots embedded in the project README in the repository. When the request covers only analysis, requirements, or design, respect that scope. For a targeted change, update the affected materials. When a screen changes, update its screenshot in the project README and the guide.

If an edit leaves the API and examples unchanged, use the previously verified reference. Rebuild it when the documented contract, KDoc, or an example changes, or if no archive is ready at feature handoff.

## How readers find what they need

Use the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) as a model for the structure. Put a short overview in the README with links organized by task. For a small feature, sections on [one page](../assets/feature-template.md) are enough.

- **Concepts and use.** Explain who needs to accomplish what, what they need beforehand, and how they recognize success. Define terms using data from the example.
- **How to complete the task.** Show the input, the steps or a working call, the visible result, and a significant limitation. If the operation is rejected, explain what was preserved and how to continue. Place illustrations next to the steps.
- **Reference.** Group operations by purpose. For each, briefly state what it guarantees and link to the contract documented in KDoc. Explain how to get the archive, open the index, and find the required module, package, and symbol.
- **Related materials.** Link to examples, criteria, pseudocode, dependent operations, and platform constraints where they help. Leave the history of the agents’ work out of the guide.

## Screenshots

Capture the working version on a device or emulator with demo data. Choose screenshots in which readers can recognize the action and its result. Show a rejection separately if recovery would otherwise be hard to understand. For a library without a UI, capture an example you ran or a page from the actual reference that shows the call and its outcomes. Identify what the image shows.

Save PNG or WebP files in the project’s documentation tree, for example `docs/images/<feature>/`. Use Markdown to embed screenshots of key states directly in the project’s root `README.md`, for example `![Action result](docs/images/<feature>/result.png)`. In the detailed guide `docs/features/<feature>.md`, reuse the same files at `../images/<feature>/result.png`. Call out the important detail in a caption. Open the image, check its legibility, and make sure it contains no personal data, notifications, or secrets. Check that Git sees the image and the README preview displays it inline. Match the case of the path exactly. Retake outdated screenshots when the screen changes. Do not use mockups, empty links, temporary external URLs, or screenshots of the reference in place of an available interface.

## KDoc

Write [KDoc](https://kotlinlang.org/docs/kotlin-doc.html) in the source for affected public operations, types, properties, and result variants. Start with one sentence about the observable effect. Then explain constraints, units, bounds, precedence, state changes, repeated calls, rejection, and resource ownership where they affect the caller’s decisions.

Link types with `[Type]`. Explain parameters and properties using `@param` and `@property`, outcomes using `@return`, and actual exceptions using `@throws`. Do not restate the signature or list empty tags. For the main operation, show a working call and its result. For `@sample`, specify the fully qualified function name and include its directory via `samples.from(...)` in the relevant Dokka source set. Build and run the example. For a short call, a verified Kotlin block is acceptable.

## Build and deliver the Dokka reference

1. Find the generation task, modules, source sets, and publication directory. If there is no generator, configure [Dokka](https://kotlinlang.org/docs/dokka-introduction.html) in the build. Choose a compatible version using the [Gradle plugin documentation](https://kotlinlang.org/docs/dokka-gradle.html) and project conventions. For v2 mode, apply `org.jetbrains.dokka` to the documented modules. For an aggregated reference, apply the plugin to the aggregator as well and add dependencies such as `dokka(project(":core"))` there. Check the required KMP platforms and Android variants. Do not widen API visibility to generate documentation.
2. Run the standard task through the Gradle Wrapper. If it is unavailable, use a compatible local installation of `gradle` and specify the version and command you verified. For HTML in v2 mode, use `./gradlew :dokkaGeneratePublicationHtml` or, for one module, `./gradlew :core:dokkaGeneratePublicationHtml`. On Windows, use `.\gradlew.bat`. By default, the publication goes into `build/dokka/html` in the module that built it. Check the actual path, review warnings, and confirm that the current description appears in the output.
3. Package the entire publication in a ZIP, including pages, styles, scripts, and resources. Keep `index.html` at the archive root. Add a reproducible build command to the README. For the standard directory, you can use the following Kotlin DSL task in the publishing module.

```kotlin
tasks.register<Zip>("apiDocs") {
    dependsOn("dokkaGeneratePublicationHtml")
    from(layout.buildDirectory.dir("dokka/html"))
    destinationDirectory.set(layout.buildDirectory.dir("distributions"))
    archiveFileName.set("api-docs.zip")
}
```

4. Run the packaging task. Extract the result to a separate empty directory. Open the index in a browser, navigate to the changed symbol, and check the type links, rule description, example, and resources. Fix empty pages and unresolved links. If navigation requires a server, run it from the reference directory and bind it to `127.0.0.1`. Explain how to open the reference in the README.
5. In your response, provide direct links to the guide and resulting ZIP, the build command, and the verified example. In chat, you can link to a local file the user can access. In the README, give the command and ZIP path as text. Links in repository documents must work from a clean copy without relying on local paths or the ignored `build/` directory. Do not publish artifacts externally without authorization.

If you cannot build the reference or take screenshots, resolve any issues you can and complete the independent work. Clearly identify the missing result, the cause, and how to reproduce the problem. The corresponding acceptance criterion remains unmet if you have only KDoc in the source, a successful Gradle build missing the required symbol, or an image shown only in chat.
