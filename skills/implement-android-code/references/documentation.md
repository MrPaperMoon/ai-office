# Feature guide and API reference

The Dokka ZIP archive is a [product deliverable](feature-workflow.md#deliverables). Readers can open the API reference from the archive without building the project. Keep the feature guide, KDoc comments, and screenshots in the repository. Embed the screenshots in the project README. If the user requested only analysis, requirements, or design, stay within that scope. For a small change, update the affected material. When a screen changes, update its screenshot in both the project README and the guide.

Reuse the verified archive if the API and examples are unchanged. Rebuild the reference if a documented contract, KDoc comment, or example changes, or if you have no archive to deliver with the feature.

## The reader’s journey

Use the [MDN WebRTC API documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) as a model for the structure. Give readers a short overview in the README and organize links by task. For a small feature, the following sections can fit on [one page](../assets/feature-template.md).

- **Concepts and use cases.** Explain who uses the feature, what they want to accomplish, what they need to get started, and how to recognize success. Define the terms using data from the example.
- **How to complete the task.** Show the input, the actions or a working call, the observable result, and a significant limitation. If the operation is rejected, explain what is preserved and how to continue. Place illustrations beside the corresponding steps.
- **API reference.** Group operations by purpose. For each operation, summarize its guarantees and link to the contract in KDoc. Explain how to obtain the archive, open `index.html`, and find the relevant module, package, and symbol.
- **Related resources.** Link to examples, criteria, pseudocode, dependent operations, and platform constraints where they help the reader. Keep the history of the agents’ work out of the guide.

<a name="скриншоты"></a>

## Screenshots

Run the app on a device or emulator with demo data. Capture the action and its visible result. If readers need to see a rejection to understand how to recover, include a separate screenshot. For a library without a UI, capture the output of a sample you ran or the generated reference page that shows the call and its outcomes. Describe what each screenshot shows.

Save PNG or WebP files in the project’s documentation tree, for example in `docs/images/<feature>/`. Embed key screenshots in the root `README.md` with Markdown such as `![Result of the action](docs/images/<feature>/result.png)`. In `docs/features/<feature>.md`, point to the same file with `../images/<feature>/result.png`. Use a caption to identify the detail readers should check. Open the image and verify that the text is legible and that no personal information, notifications, or secrets are visible. Check that Git tracks the file, the path matches the filename’s case, and the README preview displays the image inline. Retake outdated screenshots when the screen changes. Do not substitute mockups, empty links, or temporary external URLs for screenshots. When the UI is available, do not substitute a screenshot of the API reference for one of the UI.

## KDoc

Write [KDoc](https://kotlinlang.org/docs/kotlin-doc.html) on each affected public operation, type, property, and result variant. Start with one sentence describing the effect a caller can observe. Document constraints, units, bounds, rule precedence, state changes, repeated calls, rejection cases, and resource ownership wherever they affect how the caller should use the API.

Link to types with `[Type]`. Explain parameters with `@param` and properties with `@property`. Use `@return` for possible outcomes and `@throws` for exceptions the operation can throw. Do not repeat the signature or add tags without descriptions. Include a working call to the main operation and its result. To embed a sample with `@sample`, specify the sample function’s fully qualified name and register its source directory with `samples.from(...)` in the relevant Dokka source set. Build and run the sample. For a short call, a verified Kotlin snippet is sufficient.

<a name="сборка-и-передача-dokka"></a>

## Building and delivering the Dokka reference

1. Identify the documentation task, modules, source sets, and output directory. If the build has no documentation generator, configure [Dokka](https://kotlinlang.org/docs/dokka-introduction.html). Choose a compatible version using the [Gradle plugin documentation](https://kotlinlang.org/docs/dokka-gradle.html) and the project’s conventions. In Dokka Gradle plugin v2 mode, apply `org.jetbrains.dokka` to each module you document. For a combined API reference, also apply the plugin to the aggregating project and declare a dependency on each documented module, for example `dokka(project(":core"))`. Check the required Kotlin Multiplatform targets and Android build variants. Do not widen API visibility to generate documentation.
2. Run the project’s documentation task with the Gradle Wrapper. If the project has no wrapper, use a compatible local installation of `gradle` and record the version and command you verified. To generate HTML in v2 mode, you can run `./gradlew :dokkaGeneratePublicationHtml` from the project root or `./gradlew :core:dokkaGeneratePublicationHtml` for the `:core` module alone. On Windows, use `.\gradlew.bat`. Dokka writes to `build/dokka/html` under the publishing project by default. Check the actual output path, review warnings, and confirm that the generated pages include the latest KDoc.
3. Package the complete HTML publication, including stylesheets, scripts, and other assets. Place `index.html` at the root of the ZIP and document the build command in the README. If the publication uses the default output directory, you can register the following Gradle task in the publishing project’s Kotlin DSL build script.

```kotlin
tasks.register<Zip>("apiDocs") {
    dependsOn("dokkaGeneratePublicationHtml")
    from(layout.buildDirectory.dir("dokka/html"))
    destinationDirectory.set(layout.buildDirectory.dir("distributions"))
    archiveFileName.set("api-docs.zip")
}
```

4. Run the packaging task. Extract the ZIP into a separate empty directory. Open `index.html` in a browser and navigate to the symbol you changed. Check the type links, description of the rule, example, and page assets. Fix empty pages and broken links. If navigation requires a web server, serve the extracted reference on `127.0.0.1`. Explain how to open the reference in the README.
5. In your reply, link directly to the guide and the generated ZIP. Include the build command and the example you verified. In chat, you can link to local files the user can access. In the README, give the build command and ZIP path as text. Repository links must work in a clean checkout without relying on machine-specific paths or the ignored `build/` directory. Obtain authorization before publishing artifacts externally.

If you cannot generate the reference or capture a screenshot, resolve any issues you can and complete the independent work. Identify the missing deliverable, explain the blocker, and give the steps to reproduce it. To meet the acceptance criteria, the generated reference must include the required symbol. KDoc in the source and a successful Gradle build alone are insufficient. A screenshot shared only in chat does not satisfy the README requirement.
