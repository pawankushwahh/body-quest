# Body Quest — Content Authoring Guide

Quick reference for writers and curriculum developers editing questions without touching game logic.

**Files to edit:** `frontend/data/level1-organs.js`, `level2-organs.js`, `level3-organs.js`, and shared organ metadata in `organs-shared.js`.

After any change: save the file → **hard-refresh** the browser (Cmd+Shift+R / Ctrl+Shift+R).

---

## The 10 organs

| ID | Display name | Disease (L2 theme) | Key nutrient |
|----|--------------|-------------------|--------------|
| `blood` | Blood | Anemia | Iron |
| `eyes` | Eyes | Night Blindness | Vitamin A |
| `bones` | Bones | Rickets | Vitamin D + Calcium |
| `lungs` | Lungs | Breathing Issues | Vitamin C |
| `stomach` | Stomach | Indigestion | Fiber |
| `brain` | Brain | Lack of Concentration | Omega-3 + B Vitamins |
| `skin` | Skin | Dermatitis | Vitamin E + Zinc |
| `heart` | Heart | Poor Cardiovascular Health | Omega-3 + Potassium |
| `small_intestine` | Small Intestine | Malabsorption | Probiotics + Fiber |
| `large_intestine` | Large Intestine | Constipation | Fiber + Water |

Organ order in Level 2/3 is set in `LEVELS_CONFIG` inside `organs-shared.js`.

---

## Level 1 — Identification clues

Use **`challengeSymptoms`** (not generic `symptoms`) for the one-at-a-time challenge.

**Rules:**

- One symptom paragraph = one organ only.
- Mention Rohan by name where helpful.
- Tie clues to that organ’s **disease** (see table above).
- Provide 2–3 alternate clues per organ (randomly picked).
- Keep Grade 9–10 reading level.

**`hoverInfo` rules:**

- `definition`: one sentence.
- `location`: start with “Located…” where possible.
- `functions`: 2–3 bullets from NCERT syllabus.
- `nutrientDisplay`: emoji + nutrient name + short role.
- `funFact`: one surprising fact, ages 9–11.
- `ncertChapter`: badge text e.g. `📘 Ch 6 — Life Processes`.

### Level 1 — Body map layout (visual only)

Hotspot positions live in **`organs-shared.js`** (not in `level1-organs.js`). Writers usually do not need to change these unless art direction asks for pointer adjustments.

**Layout (10 organs):**

- **5 icons on the left**, **5 on the right** of the centered body image.
- Each organ has a **connector line** (with arrow) from its icon to an anatomical point on the body.

**Left column:** Brain, Eyes, Lungs, Stomach, Small Intestine  
**Right column:** Skin, Blood, Heart, Large Intestine, Bones

**Interaction:**

| Device | Learn (info card) | Submit answer |
|--------|-------------------|---------------|
| Desktop | Hover organ icon | Click organ icon |
| Phone / tablet | Tap **ℹ Info** | Tap **✓ Pick** (or **Select as my answer** in the info card) |

On-screen hints update automatically for touch vs desktop.

**To move where a pointer lands on the body**, edit `ORGAN_HOTSPOTS` in `organs-shared.js`:

| Field | Meaning |
|-------|---------|
| `anchorTop` | Vertical point on body (0 = top, 100 = bottom) |
| `anchorLeft` | Horizontal point on body (0 = left, 100 = right) |
| `iconTop` | Vertical position of organ icon (desktop) |
| `side` | `"left"` or `"right"` — which column |
| `bendX` | Optional desktop elbow X for the connector line (keeps parallel lines from overlapping) |
| `mobileBendX` | Optional phone elbow X (falls back to `bendX` if omitted) |

Phone icon height uses `ORGAN_HOTSPOT_MOBILE_TOP`. Shared column defaults use `ORGAN_HOTSPOT_SIDES`. Per-organ `bendX` / `mobileBendX` override the side defaults when lines need separate paths. See [DEVELOPER.md](./DEVELOPER.md#body-map-hotspots) for full tuning steps.

---

## Levels 2 & 3 — Five steps per organ

### How answers work in the game

| Rule | What players see |
|------|------------------|
| Wrong MCQ | **Wrong Answer** only — no correct option revealed, no explanation until they get it right |
| Retry | Same question resets after ~2 seconds; player keeps trying until correct |
| Correct MCQ | Explanation shown; points awarded (+100, +50 first-try bonus if no prior wrong attempt) |
| Food step | Player must select **all** foods marked `"correct": true` and **none** marked `false`. One extra wrong food = incorrect. |
| Option order | Shuffled at runtime (`GAME_FEATURES.shuffleOptions` in `organs-shared.js`). File order is for authoring only. |
| Revision quiz | After a level, missed steps appear in **Topics to Revise** and an optional quiz (options in file order, not shuffled). |

Each organ must have exactly **5 steps** in order:

1. **identify** — MCQ: which disease?
2. **food** — pick the best food (one correct card).
3. **reason** — MCQ: why that food?
4. **prevent** — MCQ: how to prevent?
5. **concept** — MCQ: NCERT concept check.

### MCQ checklist

- Exactly **4** options.
- `correct`: index `0`–`3` (0 = first option).
- `explanation`: 1–2 sentences; teach, don’t scold.
- Distractors should be plausible but clearly wrong for NCERT level.

### Food step checklist

- 4 food options with `name`, `emoji`, `image` path under `images/`.
- Mark every correct food with `"correct": true` (today: one per step; the engine supports multiple if curriculum needs it).
- Do **not** mark distractors as correct — partial selection fails the step.
- Images must exist in `frontend/images/` (see filename list below).

### Level 3 only — scenario block

```javascript
"level3Scenario": {
  "text": "2–3 sentences mixing symptoms and lifestyle.",
  "hint": "Points to nutrient or process without naming the organ."
}
```

Level 3 questions should be **harder** than Level 2 (multi-clue stems, application, not recall only).

---

## Images

| Use | Path pattern |
|-----|----------------|
| Organ on body map / hover card | `images/<name>.png` or entry in `ORGANS_CORE.image` |
| Food cards (Levels 2 & 3) | `images/<food>.png` — see list below |

All food images go in **`frontend/images/`**. Filenames must match **exactly** (lowercase, no spaces).

### Food image filenames (Levels 2 & 3)

Each food step uses four options. Level 2 and Level 3 share the same 40 filenames:

```
almonds.png          banana.png           bread.png            burger.png
butter.png           buttercookies.png    cake.png             candy.png
candyfloss.png       carrots.png          cheese.png           chips.png
chocolate.png        cookies.png          crisps.png           friedchicken.png
friedfish.png        fries.png            icecream.png         instantnoodles.png
lollipop.png         milk.png             noodles.png          oats.png
orange.png           pizza.png            popcorn.png          pumpkinseeds.png
rice.png             samosa.png           soda.png             softdrink.png
softdrink2.png       spinach.png          sugar.png            sweets.png
walnuts.png          wheatbread.png       whitebread.png       whiterice.png
```

**Naming rules:** lowercase; multi-word foods joined without spaces (e.g. `friedchicken.png`, `pumpkinseeds.png`); use `softdrink.png` and `softdrink2.png` when two different soft-drink images are needed.

If an image is missing, the food card shows a broken image until the PNG is added. For organ map art, tell developers which organ needs a file or update `ORGANS_CORE.image`.

---

## What not to edit (unless coordinating with dev)

- `frontend/game.js` — logic and scoring
- `frontend/organs.js` — merger only (unless adding new fields)
- `backend/gamedata.py` — not used by live gameplay loader

---

## Review checklist before shipping content

- [ ] All 10 organs have complete L1 `challengeSymptoms` + `hoverInfo`
- [ ] All 10 organs have 5 L2 steps with valid `correct` indices
- [ ] All 10 organs have L3 `level3Scenario` + 5 L3 steps
- [ ] No copy-paste errors (wrong organ name in question)
- [ ] Medical facts match NCERT Class 9–10
- [ ] Food images exist and paths are correct (see food filename list above)
- [ ] Level 1 body map pointers look correct on desktop and phone (adjust `ORGAN_HOTSPOTS` if needed)
- [ ] Tested one full playthrough per level in browser (desktop + phone for Level 1)
- [ ] Wrong-answer flow: no answer leak on MCQ; food step rejects extra selections
- [ ] Level 2/3 end screens: stats and revision quiz render when topics were missed
