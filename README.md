# A company’s story

[Open the company profile](https://manthansomani.github.io/Filesure_TakeHomeAssignment/story.html) · [Search the sample filings](https://manthansomani.github.io/Filesure_TakeHomeAssignment/)

Tarangini Packaging Private Limited is a fictional company. [Read the audit](AUDIT.md) for the evidence behind each year, the two unresolved questions, the brief and the applicant's submission checklist. The site is a dependency-free static project.

## Open the page

Open [index.html](index.html) for the landing page or [story.html](story.html) for the full company story. Keep the other files alongside them. Opening the story directly from disk uses the embedded reviewed snapshot. It cannot detect later edits to the separate JSON on disk. The source download links to the original file alongside it.

For the HTTP version, run the following in this folder with Node 22. No package install is needed.

```powershell
node preview.js
```

Visit [the local preview](http://127.0.0.1:8132/). Stop a terminal-launched preview with Ctrl+C. The server only binds to loopback and serves the page assets and test responses. It does not serve the brief, chat folder or project directory listing.

## How it works

- [index.html](index.html) offers local name search for one fictional company and three directors. Focus the search box to browse matches. Choose a suggestion, press an arrow key then Enter, or submit a name with a single match. Escape closes suggestions. The Try links work even without the search script. The company opens its overview. Director links open Meera Joshi’s incorporation filing, Arvind Rao’s departure or Farah Khan’s appointment. These are recorded events and do not establish the current board.
- The landing header offers Companies and Directors shortcuts, a How it works guide and View sample. On narrow screens use the search form directly. The profile header keeps search and Download JSON available while scrolling. On phones, section navigation sticks below the header. The page measures both bars to keep section headings and linked filings visible. The profile search appears after the source passes validation. Its local links keep the selected financial view and open the overview or a specific filing without reloading.
- Both pages use [landing.js](landing.js) to filter the four reviewed links, ignoring case, repeated spaces and common Pvt. Ltd. abbreviations. Queries stay in the browser. The menu and examples are checked against the original rows in [landing.test.js](landing.test.js). Review these links whenever the source changes. The story logo goes home. Previous root and index bookmarks such as `/#unit` and `/index.html#row18` use `location.replace` so Back skips the redirect.
- [landing.css](landing.css) repeats a plus tile every 40 pixels. The mouse moves a bounded, radially masked copy of that grid. Counter-offsetting its background by the position modulo 40 keeps the crosses aligned. Pointer events share one pending animation frame and no animation loop runs at rest. Touch, reduced motion or unavailable CSS mask support leave the static background.
- [model.js](model.js) validates the reviewed input, normalises dates, checks duplicates, groups FYs and applies the revision. Calculations use whole rupees. A missing year has null amounts. A change requires two consecutive observations.
- [app.js](app.js) turns that model into both charts, the table and the filing disclosures. The text is editorial and tied to this dataset. All 19 original rows remain accessible, including both S1081 representations and both sets of FY 2021–22 accounts.
- [page.html](page.html) contains the overview and data notes. [build.js](build.js) checks the original file fingerprint and embeds the data in the generated story.html. It also copies the results from index.html and converts their destinations into links within the profile. Run `node build.js` after editing page.html or the search results in index.html.
- [style.css](style.css) handles responsive layout, keyboard focus and high contrast overrides. The compact company profile uses inline icons and system fonts. The original factory illustration script is unused.
- On HTTP, the page checks filings.json against the embedded text before displaying the company-specific narrative. Apart from outer whitespace and CRLF line endings, even formatting changes prompt a review. This conservative choice preserves row references and prevents stale statements. The comparison is a consistency check, not authentication.
- To adapt the story to revised inputs, first review the file and revise AUDIT.md. Reconcile the annual titles, notes, thresholds, highlighted years and tests, then update the reviewed fingerprint and rebuild. The project has no general-purpose file upload.

## Reading and design choices

The Overview pairs the incorporation filing with FY 2024–25 accounts. Each linked ID opens the corresponding original row in the timeline. The “On this page” navigation follows the current section and becomes a compact horizontal bar on small screens. The minute target assumes scanning the lead, charts and nine headlines. No reader timing study was performed.

Revenue and profit use **separate linear scales** so losses are visible. Read changes within each chart. Compare amounts across charts using their labels or the table. Revenue spans 0 to 1,124.6 and profit spans −22.6 to 102.3 in ₹ lakh. Bars start at zero and have no artificial minimum size. A tiny value can be under one screen pixel, so every reported amount has a text label. A hatched slot stands for missing accounts. The table gives signed absolute changes and flags both affected comparisons.

Select a chart or table year to open its source rows. Switch views with the Charts and Table tabs or the arrow, Home and End keys. On narrow phones, horizontal bars leave space for full financial years and aligned amounts. Table changes move under each amount. Source disclosures use native keyboard-operable details and summaries. Download JSON links to the source when it is available. A failed HTTP request hides the download action and offers a retry.

## Checks performed

Run `node --test story.test.js landing.test.js` for the combined suite. All 23 tests passed. The ten landing and search tests cover the company and director destinations, name matching, empty, invalid, ambiguous and long input, legacy bookmarks, simulated motion preferences, frame scheduling and cleanup. Browser checks for search covered the Try link, company menu, director arrow keys and Enter, Escape, Back, partial names, no match, numeric input and a 5,000-character query. Tested widths from 320 to 1366 CSS pixels showed no horizontal page overflow. Reduced motion and touch were simulated in Node. Phone checks used a resized browser.

Run `node --test story.test.js` from the project folder. All thirteen tests passed on Node 22.22.0. They check Overview values, source links, sticky header offsets, reopening the same filing, missing fields, both original hashes, the built page, all rows and years, order independence of the numeric series, explicit expected rupee amounts and differences, date boundaries, units, conflicts, rejected inputs and offline startup with a minimal DOM stub. A separate Python Decimal pass reconciled the original amounts and checked for repeated JSON keys.

Browser checks used the local HTTP page in the in-app browser. These are browser observations, separate from the Node tests.

| Check | Result |
|---|---|
| Reflow | Tested 320, 360, 375, 390, 430, 620, 621, 768, 820, 821, 900, 941, 1024, 1091, 1141, 1280, 1366 and 1440 CSS pixels. Neither view produced page overflow. No visible chart labels overlapped. |
| Plot geometry | Measured all 16 bars at each width against their linear scales. The maximum observed discrepancy rounded to 0.016 CSS pixels. At 620 px and below, each horizontal chart row is 44 px high. |
| Navigation | Enter followed section links, both Overview references, the S1239 warning, the 2019–20 loss and the 2021–22 table link. Year links opened the right disclosures and focused the summary. Space toggled all nine years and 19 rows. ArrowRight and Home switched views. Checked all eight linked source IDs against their rendered targets. |
| Accessibility | Inspected heading order, navigation, selected tabs, visible focus, signed loss labels and table cells. Calculated text contrast is 15.30 to 1 for navy on the canvas, 6.16 to 1 for muted text on the canvas, 5.92 to 1 for selected navigation and 7.19 to 1 for white on the violet action. |
| Input | At 320 px all six examples below replaced the narrative with specific retry messages without page overflow. Separately, an isolated copy of the identity panel using the production CSS wrapped a single 160-character string without clipping at 320, 390, 768 and 1366 px. The production review check still rejects edits to the company name. |
| Limits | No physical phone, Safari, Firefox, screen reader, forced-colour session, public host or signed-out public link was tested. The offline path was checked in Node with a minimal DOM stub. These checks do not establish full accessibility conformance. |

### An observed AI layout mistake

The first implementation positioned the −22.6 loss label too close to the 2019–20 tick. A screenshot showed touching text. Subtracting the bottom of the amount label from the top of the year label gave **−5.59 px at 1366** and **−2 px at 375**. In the original fix, after increasing tick spacing the laptop gap measured **+9.41 px**. The new phone layout separates the labels horizontally. For a video walkthrough, show the original observation in the actual chat and the corrected chart. Describe who did each check accurately.

### Repeatable error examples

With the local preview running, open [empty filings](http://127.0.0.1:8132/empty/), [bad JSON](http://127.0.0.1:8132/invalid/), [5,000-character name](http://127.0.0.1:8132/long/), [2,000 rows](http://127.0.0.1:8132/many/), [changed figure](http://127.0.0.1:8132/changed/) or [unavailable source](http://127.0.0.1:8132/unavailable/). Each fixture serves an in-memory response. Return to the root to load the actual supplied data. Test limits are implementation choices.

## Handoff

The [GitHub Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`. It rebuilds the profile, checks it against the committed HTML and runs both test suites before publishing the eight site files.

The static runtime files are index.html, landing.css, landing.js, story.html, style.css, model.js, app.js and filings.json. Keep these eight files together. The builder, tests, source template and audit are included for review and development.

Read the [unedited Codex conversation](ai-chats/FileSure-Codex.md) directly on GitHub. The Markdown export preserves the original prompts, progress messages and replies in order. The [attachments](ai-chats/attachments/) are the images supplied with the prompts. See the [submission checklist](AUDIT.md#submission-checklist-for-the-applicant) for the other deliverables.
