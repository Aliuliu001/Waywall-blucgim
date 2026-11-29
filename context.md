# Current source of truth

- Repository: `https://github.com/Aliuliu001/Waywall-blucgim` (public).
- Base scope: Wayground, Wordwall, Blooket and Gimkit; MC and FITB only.
- Canonical row distinguishes MC wrong answers from FITB accepted alternatives.
- MC must have exactly one correct answer plus three wrong answers.
- Free-first policy: do not choose, activate or depend on paid Cloudflare/R2/Worker/Access/domain services. If dashboard requires a card, billing enrollment, upgrade or payment, stop and ask Ngọc before proceeding.
- Images are local IndexedDB previews until a separately verified R2 public URL exists. Never export a blob/data URL.
- First implementation slice completed and tested: `src/model.js`, `src/validation.js`, six Node tests.
- Next implementation slice: browser input and flat editing UI, then exporters. Cloudflare account/R2 provisioning is intentionally not started yet.
