# Body Quest — question data (by level)

Game content is split so you can edit each level separately.

**Full guides:** [../../docs/DEVELOPER.md](../../docs/DEVELOPER.md) (engineering) · [../../docs/CONTENT.md](../../docs/CONTENT.md) (writing questions)

| File | What to edit |
|------|----------------|
| `organs-shared.js` | Patient info, **body-map layout** (hotspots, pointers, left/right columns), level config, organ names/colors/images |
| `level1-organs.js` | **Level 1** — `challengeSymptoms` (one-at-a-time disease clues), `symptoms`, and `hoverInfo` (NCERT info cards) |
| `level2-organs.js` | **Level 2** — `steps` array (5 questions per organ: identify → food → why → prevent → concept) |
| `level3-organs.js` | **Level 3** — `level3Scenario` (mixed symptom text + hint) and `steps` (harder Q&A) |

`../organs.js` merges these at load time. Do not remove the script tags in `index.html` — order matters:

1. `organs-shared.js`
2. `level1-organs.js`
3. `level2-organs.js`
4. `level3-organs.js`
5. `organs.js`
6. `game.js`

After editing, hard-refresh the browser to test.

---

## `organs-shared.js` — body map quick reference

Used by Level 1 only (patient screen body map).

| Constant | Purpose |
|----------|---------|
| `ORGAN_HOTSPOTS` | Per organ: `side`, `iconTop`, `anchorTop`, `anchorLeft` |
| `ORGAN_HOTSPOT_SIDES` | Left/right column positions and line bends (desktop + mobile) |
| `ORGAN_HOTSPOT_MOBILE_TOP` | Icon vertical position on phone |

**Move pointer on body:** change `anchorTop` / `anchorLeft`  
**Move organ icon:** change `iconTop` (desktop) or `ORGAN_HOTSPOT_MOBILE_TOP` (phone)  
**Move whole column:** change `ORGAN_HOTSPOT_SIDES`

Details: [Body map hotspots](../../docs/DEVELOPER.md#body-map-hotspots) · [Content guide — L1 layout](../../docs/CONTENT.md#level-1--body-map-layout-visual-only)

---

## Food images (Levels 2 & 3)

PNG files live in `frontend/images/`. Paths in question data look like `images/spinach.png`.

Full filename list and naming rules: [CONTENT.md — Images](../../docs/CONTENT.md#images)
