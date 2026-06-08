# Body Quest — question data (by level)

Game content is split so you can edit each level separately.

**Full guides:** [../../docs/DEVELOPER.md](../../docs/DEVELOPER.md) (engineering) · [../../docs/CONTENT.md](../../docs/CONTENT.md) (writing questions)

| File | What to edit |
|------|----------------|
| `organs-shared.js` | Patient info, **body-map layout** (hotspots, pointers, left/right columns), level config, organ names/colors/images, **`GAME_FEATURES` flags** |
| `level1-organs.js` | **Level 1** — `challengeSymptoms` (**5** one-at-a-time disease clues per organ), `symptoms`, and `hoverInfo` (NCERT info cards) |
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

## Option randomization (Levels 2 & 3)

MCQ and food options are **shuffled at runtime** when each question is shown. Content files (`level2-organs.js`, `level3-organs.js`) are not rewritten.

Toggle in `organs-shared.js`:

```javascript
const GAME_FEATURES = {
  shuffleOptions: true   // false = original file order (testing / content review)
};
```

Full behavior and implementation notes: [DEVELOPER.md — Option randomization](../../docs/DEVELOPER.md#option-randomization-l2--l3).

---

## `organs-shared.js` — body map quick reference

Used by Level 1 only (patient screen body map).

| Constant | Purpose |
|----------|---------|
| `ORGAN_HOTSPOTS` | Per organ: `side`, `iconTop`, `anchorTop`, `anchorLeft`, optional `bendX` / `mobileBendX` |
| `ORGAN_HOTSPOT_SIDES` | Left/right column positions and line bends (desktop + mobile) |
| `ORGAN_HOTSPOT_MOBILE_TOP` | Icon vertical position on phone |

**Move pointer on body:** change `anchorTop` / `anchorLeft`  
**Move organ icon:** change `iconTop` (desktop) or `ORGAN_HOTSPOT_MOBILE_TOP` (phone)  
**Move whole column:** change `ORGAN_HOTSPOT_SIDES`

Details: [Body map hotspots](../../docs/DEVELOPER.md#body-map-hotspots) · [Content guide — L1 layout](../../docs/CONTENT.md#level-1--body-map-layout-visual-only)

---

## Answer behavior (Level 1)

- One random clue at a time from `challengeSymptoms` (5 per organ).
- After submit: inline feedback + **Next Question** (no auto-advance).
- **Wrong:** streak −1; **Next Question** picks a random question from remaining unidentified organs.
- **Correct:** organ marked identified; **Next Question** picks a new organ; streak +1.
- Streak displays in `#level1-big-streak` below the organ progress list.

Full rules: [CONTENT.md — Level 1 answers](../../docs/CONTENT.md#level-1--how-answers-work-in-the-game) · [DEVELOPER.md — Level 1](../../docs/DEVELOPER.md#level-1--organ-identification)

---

## Answer behavior (Levels 2 & 3)

- Wrong MCQ: no correct answer revealed; player retries until correct.
- Food steps: all `correct: true` options required, no incorrect options allowed.
- Revision quiz on level-complete screens uses file-order options (not shuffled).

Full rules: [CONTENT.md — How answers work](../../docs/CONTENT.md#how-answers-work-in-the-game) · [DEVELOPER.md — Answer validation](../../docs/DEVELOPER.md#answer-validation--retries-l2--l3)

---

## Food images (Levels 2 & 3)

PNG files live in `frontend/images/`. Paths in question data look like `images/spinach.png`.

| Level | Food image count | Data file |
|-------|------------------|-----------|
| Level 2 | 40 base foods | `level2-organs.js` |
| Level 3 | 40 base + **18 additional** (8 composites + 10 L3-only singles) | `level3-organs.js` |

**Display:** If `image` is set and loads, the PNG shows; otherwise the option `emoji` displays. Failed loads also fall back to emoji (`game.js` `onerror` handler).

**Naming:** lowercase, no spaces; composites join words (`spinachlemon.png`, `bananamilk.png`).

Full filename lists, L3 combo mapping table, and naming rules: [CONTENT.md — Images](../../docs/CONTENT.md#images)

### Level 3 composite images (quick reference)

| Option | File |
|--------|------|
| Spinach + lemon juice | `spinachlemon.png` |
| White bread + butter | `whitebreadbutter.png` |
| Banana + milk | `bananamilk.png` |
| Brown rice + curd | `brownricecurd.png` |
| Walnuts + dal | `walnutsdal.png` |
| Almonds + orange juice | `almondsorangejuice.png` |
| Oats + spinach | `oatsspinach.png` |
| Whole wheat roti | `wheatroti.png` |
| Egg yolk | `eggyolk.png` |
