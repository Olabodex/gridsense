# Third-party notices

GridSense uses the following dependencies under their upstream licenses. Exact resolved versions and transitive packages are in package-lock.json; verify license changes when upgrading. This inventory does not grant a license to GridSense itself, and is not a legal review.

| Component | Declared license | Use |
| --- | --- | --- |
| Next.js, React, React DOM, Tailwind CSS, Decimal.js | MIT | App framework, UI, styling and arithmetic |
| Dexie | Apache-2.0 | IndexedDB persistence |
| Lucide React | ISC | Interface icons |
| Tesseract.js and Tesseract.js-core | Apache-2.0 | Optional browser OCR engine |
| @tesseract.js-data/eng | MIT in package metadata | Distributed English language pack; consult upstream model provenance for future redistribution changes |
| Vitest, fake-indexeddb, Prettier | MIT | Local testing and formatting |
| TypeScript | Apache-2.0 | Type checking |
| Playwright | Apache-2.0 | Isolated browser testing |
| axe-core / @axe-core/playwright | MPL-2.0 | Development accessibility checks |

The build copies the optional OCR assets from installed packages. Tesseract runtime/core licenses and local pack notices are included in generated `public/ocr` and the deployment output. Generated OCR binaries are not committed to this repository. Package distribution/source licenses remain applicable; do not remove upstream license comments or notices.

The GridSense app mark, overview mockup and committed screenshots were created for this project. Screenshots use explicitly synthetic demo records and contain no household meter photos. No third-party competitor interface was copied, and no trademark clearance for the GridSense name is claimed.
