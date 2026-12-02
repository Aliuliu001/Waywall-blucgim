# Excel + ZIP Images and Public URLs Implementation Plan

> **For Hermes:** Implement approved phases task-by-task with regression tests and independent audit.

**Goal:** Show truthful Excel/image counts, retain a comprehensible import review, preview matched images, then publish real public URLs through a separately approved safe publishing path.

**Architecture:** Preserve existing library IDs and localStorage keys. Separate draft records, local binary assets, frozen image mappings and published public URLs. Local previews are never exported as public image URLs.

**Tech Stack:** Existing vanilla JS, SheetJS, JSZip, Node tests; proposed IndexedDB for local image blobs. GitHub Pages image hosting is a proposed initial publication route, not implemented.

## Investigation / evidence
- User screenshot: draft is empty and says 0 valid rows; saved status says 0 added / 39 updated. This is evidence of a completed merge, not evidence of failed Excel parsing.
- `src/app.js:35`: successful explicit import sets `state.draft=[]` and rerenders it. This explains 0 draft rows after a successful save. It does not prove ZIP caused the clearing.
- `receiveCanvaZip` (`src/app.js:31`) only parses ZIP filenames and calls previewCanvaZip. It does not change draft rows, decode or display pictures, save image blobs, upload anything or populate imageUrl.
- Current ZIP notice merely reports file checked even when validation errors exist in the collapsed Canva section.
- `create-canva-batch` fixes mapping but currently does not download the list, despite the approved combined preparation/download behavior.
- No publication endpoint exists in current browser code. Absence of public URLs is an unimplemented pipeline, not a file-upload success.
- Real files received and tested with the application's installed SheetJS, JSZip and existing parser/merge helpers. Workbook: sheet `Tu_vung`, 39 records, headers `STT | English | Viet | ID_Anh`. ZIP: 39 JPG files named `1.jpg` through `39.jpg`, with no missing/duplicate numeric filenames.
- Confirmed defect: current parser retains all 39 English values but discards all 39 Vietnamese meanings (`Viet` is not an accepted alias) and all 39 image IDs (`ID_Anh` is not supported). First raw row apple / quả táo / 1 becomes apple / empty meaning / no image identity. Existing numeric ZIP validation passes but cannot prove correct application-level image linkage because the source ID was lost.
- Actual merge helper test: first import adds 39; repeating the import updates 39. Successful import clears draft by design. Browser replay with actual file inputs remains a required implementation gate, not yet performed for this supplied pair.
- Explicit image mapping contract for these files: `ID_Anh=1` resolves `1.jpg`, etc., independent of STT, row order or current library order. Decode and visual verification of all images remain pending; filename coverage alone is not semantic verification.
- Previous completion report was too broad: 40 passing tests and basic library interactions did not verify actual Excel+ZIP import, local picture preview or public image publishing.

## Phase 0 — Reproduce with the real files (no production edits)
1. Obtain Template_Input (9).xlsx and ChestnutPea.zip; inspect sheets, headers, real nonblank row count, filenames/extensions, directories and archive sizes.
2. Use an isolated browser/storage fixture; preserve the user's real library. Reproduce Excel only, Excel+ZIP before save, ZIP after save and repeat import.
3. Record before/after draft/library counts and file notices. Confirm whether the user's action sequence contains explicit save; if ZIP alone clears draft, investigate event handlers/races separately.
4. Establish the image mapping contract from actual source (explicit ID column or approved fixed Canva page list). Reject ambiguous matches; provide a review/confirmation when numbering has no explicit identity.
Acceptance: one reproducible automated/browser case for the reported count confusion and a documented mapping for the real pair.

## Phase 1 — Repair input contract, downloadable Excel form, counts and save feedback
Files: src/library-store.js, src/app.js, index.html, styles.css; new src/input-template.js; tests/library-workflow.test.js, new tests/input-template.test.js and tests/import-ui.test.js.
0. First write failing real-workbook regression tests: 39 English values, 39 Vietnamese meanings and 39 numeric image IDs must survive parse → draft edit → merge → save/reload → backup/restore. Add `Viet` header alias and canonical `imageId` support through all record/draft/backup helpers; do not just add the ID to the initial parse and lose it at merge.
0a. Keep existing four-column workbook accepted without requiring the teacher to rename it. Add a downloadable sample button beside Excel upload: **📥 Tải form Excel mẫu**. Proposed input-sheet columns: `STT | English | Viet | ID_Anh | IPA | Image URL`, with the first four unchanged; IPA and Image URL optional, ID_Anh optional for text-only/URL-only records. Add separate `Huong_dan` sheet (not imported as vocabulary) explaining 1 → 1.jpg/1.png/1.webp, ID independent of STT, valid positive integer IDs, no filename extension in ID_Anh and no invented public URLs. Input sheet is first. Use 3 clear example rows and visually distinguish optional columns.
0b. Generate template from the same documented schema as the parser. Test the actual generated XLSX by reading it back through the real importer: exact example count, meanings and IDs retained; guidance sheet not parsed. Include legacy five-column URL imports as regression tests.
0c. Recovery safeguard: earlier broken imports may have saved 39 English-only rows. Preview repair and associate unambiguously with stable existing IDs; do not blindly merge by English+new meaning and create 39 duplicates, nor overwrite intentional multiple meanings. Ambiguous same-English cases require a visible choice. Preserve pre-existing valid meanings/URLs and offer backup first.
1. Write failing tests for Excel valid/blank/invalid rows, malformed replacement preserving old draft, ZIP reception not clearing Excel and saving not being shown as import failure.
2. Show separate persistent session notices: Excel filename + rows read + valid/rejected; ZIP filename + decodable image count + ignored files + matched/missing/duplicate/unmatched.
3. Label count as draft count only. After save, show “Đã lưu 39 từ vào kho; bảng nháp đã trống” and link to latest saved rows, retaining the last import summary. Do not silently call 39 updates 39 additions.
4. Surface ZIP errors next to upload zone, not solely inside collapsed details; disable invalid downloads and give a next action.
5. Shared click/drop accepts exactly one compatible file; read/parse failure does not mutate old draft/library/mapping.
Acceptance: actual row/image counts appear beside both filenames and remain understandable after save; ZIP never changes vocabulary count.

## Phase 2 — Match and preview local images
Files: new src/image-store.js, src/image-match.js; src/app.js, src/canva-zip.js, index.html, styles.css; tests/image-match.test.js, tests/image-store.test.js.
1. Write failing tests for frozen row IDs, numeric filenames, nested directories, missing/extra/duplicate page numbers, invalid images and alternate image formats.
2. Decode images, store blobs in IndexedDB, link by stable record ID and approved explicit source mapping. Keep local asset identity separate from imageUrl. Revoke temporary object URLs when unused.
3. Add thumbnail column to draft and saved library, with clear “Ảnh tại máy — chưa có URL công khai”. Equal Excel/ZIP counts alone never authorize matching.
4. Preserve matched assets after save and reload; library merge/deletion/undo must not orphan or misassign assets. Existing public URLs stay unchanged unless replacing is explicitly confirmed.
5. Finish combined prepare-and-download Canva list action, disallow empty mapping, invalidate previous ZIP results on mapping replacement, guard async responses against changed batches, warn on stale source identities/text.
Acceptance: actual supplied image is visible on its correct word in draft/library after reload, with exact matched/missing counts and no invented URL.

## Phase 3 — Publish actual public URLs (separate approval gate)
Recommended first slice: user sends ZIP + approved mapping; assistant publishes versioned images to this public GitHub Pages repository, verifies them, then app merges an ID-keyed URL result. This avoids putting GitHub secrets in browser code or activating paid hosting. It is not automatic upload from the webpage.
1. Before publishing, confirm permission for public images and inspect existing repository size, GitHub/Pages limits and expected future volume. If unsuitable, return with a revised free-hosting proposal; do not silently activate billing.
2. Generate collision-safe versioned filenames from stable IDs + content identity, not English alone. Preserve previous image URLs.
3. Publish real binaries only after Phase 2 mapping confirmation. Verify every returned public URL is HTTP 200, expected image content type, decodes in browser and can be fetched by target exports where applicable.
4. Import ID-keyed URL result with preview and explicit confirmation; unknown/missing IDs or failed URLs are errors, never success.
5. Display “Đã có URL công khai X/Y ảnh”; keep failures retryable; do not overwrite valid URLs with failures.
Acceptance: supplied real images have retrievable stable public URLs; URLs appear on their correct library rows after reload.
Future optional slice: one-button web publication requires a secure authenticated backend or deliberately designed GitHub authorization. Plan it separately; never embed PATs in static HTML/JS/localStorage. R2/payment enrollment requires separate approval.

## Phase 4 — End-to-end verification, docs and release
Files: tests, README.md, context.md, task.md, bug.md; cache references in index.html.
- Real file inputs and drops, both input orders, cancel/reselect, malformed Excel/ZIP, missing/duplicate images, repeated merge, search/select, delete/uncheck/undo, backup/restore and reload.
- Browser visual checks at 1440/1024/390 widths; thumbnails and all notices readable without whole-page overflow.
- Actual Wayground XLSX download and SheetJS readback: count/order/meaning/image URLs match approved selection. Missing required data blocks full export rather than skipping rows.
- Verify image storage backup policy: JSON metadata alone cannot back up image blobs. Provide a separate binary backup bundle or explicit recover-from-original-ZIP instruction before claiming complete backup.
- npm test; npm run check; git diff --check; audit handlers, storage keys and affected flows. Add focused red/green regression for every confirmed fix.
- Update docs truthfully, commit/push after approved phase checks, wait Pages built, fetch live HTML/script version and exercise deployed import UI.

## Boundaries / approval
Planning only in this turn; no application edits, commits, push, hosting provision or upload authorized by this plan request. Real files have been supplied and parser/archive/merge tests completed; real browser input replay, image decoding and visual mapping checks remain pending. Revised Excel template and web download button are planned, not yet created or deployed. Phase 3 publication method and public visibility require owner approval. Never promise automatic URL generation before that phase is implemented and verified.
