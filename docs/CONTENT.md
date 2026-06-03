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

---

## Levels 2 & 3 — Five steps per organ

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
- Exactly one option has `"correct": true`.
- `correct` index must match the winning card.
- Images must exist in `frontend/images/`.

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
| Food cards | `images/spinach.png`, `images/burger.png`, etc. |

If an image is missing, developers update `ORGAN_VISUAL_ASSETS` in `game.js` — tell them which organ needs art.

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
- [ ] Food images exist and paths are correct
- [ ] Tested one full playthrough per level in browser
