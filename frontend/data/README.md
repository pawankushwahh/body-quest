# Body Quest — question data (by level)

Game content is split so you can edit each level separately.

**Full guides:** [../../docs/DEVELOPER.md](../../docs/DEVELOPER.md) (engineering) · [../../docs/CONTENT.md](../../docs/CONTENT.md) (writing questions)

| File | What to edit |
|------|----------------|
| `organs-shared.js` | Patient info, body-map hotspots, level config, organ names/colors/images |
| `level1-organs.js` | **Level 1** — `challengeSymptoms` (one-at-a-time disease clues), `symptoms`, and `hoverInfo` (NCERT hover cards) |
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
