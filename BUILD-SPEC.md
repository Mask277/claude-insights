# BUILD-SPEC — INSIGHTS · The 16 Claude Code Workstyles

A **static, no-build** interactive page (open `index.html` in a browser).
Files: `index.html`, `styles.css`, `app.js`, `data.js` (already written — do **not** edit it).

Load order in `index.html`: `data.js` **before** `app.js`, both `defer`.
`data.js` exposes `window.INSIGHTS = { AXES, QUESTIONS, TYPES }`.

## Concept & voice
An MBTI-style personality test for how you work *with Claude Code*. Four binary
axes → a 4-letter code → one of 16 types. Voice is **danimemes-style roast**:
affectionate, opinionated, a little cruel. Second person ("you").

The four axes (each has an accent color — see Design):
- **APPROACH** — `P` Planner / `D` Diver
- **REINS** — `A` Autonomist / `S` Steerer
- **PROOF** — `V` Verifier / `T` Truster
- **SCALE** — `O` Orchestrator / `F` Focuser

## Aesthetic — fuse danimemes editorial + MBTI color system
Pull from the danimemes look (see `../danimemes-bot/styles.css` for reference):
- Brutalist/editorial: big condensed display type (e.g. **Anton**), mono meta
  labels (**JetBrains Mono**), generous negative space, hairline rules.
- Section headers with a **counter** (`01 / 06`) + a mono meta line.
- One giant faint **parallax word** behind each section.
- A **glitch** treatment on the main hero headline (data-text clone technique).
- Dark, high-contrast base. Single ink + paper palette, accent per axis.

MBTI half — the new bit:
- Each of the four axes owns an accent color, exposed as CSS custom properties:
  `--axis-approach`, `--axis-reins`, `--axis-proof`, `--axis-scale`.
  Suggested: approach = amber/gold, reins = cyan, proof = green, scale = magenta.
- The 16 types cluster into 4 **groups** (from `TYPES[code].group`), each with a
  group color: `strategist`, `operator`, `maverick`, `freewheeler`.

Mobile-first responsive. Respect `prefers-reduced-motion` (disable glitch/parallax).

## Page sections (in order)
1. **Hero** — counter `01 / 06`; glitch headline **INSIGHTS**; sub: "The 16
   Claude Code Workstyles"; one-line intro; two CTAs: `TAKE THE ASSESSMENT`
   (scrolls to/starts quiz) and `BROWSE THE 16` (scrolls to gallery).
2. **The Four Axes** — counter `02 / 06`. Four color-coded panels, one per axis,
   each showing the two poles + their glosses. Render statically from copy below
   OR let JS fill from `AXES` — your call, but the section shell + classes exist
   in HTML.
3. **The Assessment** — counter `03 / 06`. Quiz host. One question at a time,
   progress indicator, two big choice buttons. JS-driven (see DOM contract).
4. **Your Result** — counter `04 / 06`. Hidden until quiz completes; JS reveals.
   Shows the 4-letter code, type name, tagline, blurb, "AT YOUR BEST" / "WATCH
   OUT FOR", four axis bars (which pole won + lean), and Retake / Share buttons.
5. **The 16 Types** — counter `05 / 06`. Responsive grid of 16 cards rendered by
   JS from `TYPES`. Click a card to flip/expand (code+name on front, tagline +
   blurb on back). Group-colored.
6. **Footer** — counter `06 / 06`. Credits / flavor line.

## DOM contract (IDs/classes JS targets — frontend MUST provide these)
Stable hooks — do not rename without updating the other side:

**Quiz**
- `#quiz` — quiz section host
- `#quizCard` — container JS injects the current question into
- `#quizProgress` — progress text/bar host (e.g. "Q 3 / 12")
- `data-quiz-start` — attribute on any button that should start/scroll-to quiz
- JS renders choice buttons with class `.quiz-choice` and `data-pole="<letter>"`

**Result**
- `#result` — result section (JS toggles `.is-revealed` to show it)
- `#resultCode` — 4-letter code
- `#resultName` — type name
- `#resultTagline` — tagline
- `#resultBlurb` — blurb paragraph
- `#resultBest` — "at your best" text
- `#resultWatch` — "watch out for" text
- `#resultBars` — host for 4 axis bars (JS builds them; style `.axis-bar`,
  `.axis-bar__fill`, and a `data-axis` hook for coloring)
- `[data-action="retake"]` — restart the quiz
- `[data-action="share"]` — copy share link (uses `#CODE` hash)

**Gallery**
- `#typeGrid` — JS appends 16 `.type-card` elements here
- A `.type-card` toggles `.is-flipped` on click; carries `data-code` and
  `data-group`. Provide CSS for `.type-card`, `.type-card__front`,
  `.type-card__back`, `.is-flipped`.

**Misc**
- Parallax word elements: `.parallax-word` with `data-parallax-speed`
- Glitch headline: `.glitch` with `data-text`
- Deep-link: on load, if `location.hash` matches a code (e.g. `#PAVO`), JS
  reveals that type's result directly.

## JS behavior (app.js)
- Build the quiz from `QUESTIONS`; one question per screen; clicking a
  `.quiz-choice` records its `data-pole`, advances, updates `#quizProgress`.
- Scoring: tally poles per axis (`AXES[].key` buckets: AP/RE/PR/SC). Majority of
  the 3 answers wins each axis → assemble code in axis order APPROACH-REINS-
  PROOF-SCALE → look up `TYPES[code]`.
- Reveal `#result`, fill all result hooks, animate axis bars (lean = winning
  margin, 2/3 vs 3/3), set `location.hash = code`.
- Render all 16 `.type-card`s into `#typeGrid` from `TYPES`; wire flip on click +
  keyboard (Enter/Space), `role="button"`, `tabindex="0"`.
- Persist last result to `localStorage` (`insights:lastCode`); on load, if hash
  or stored code exists, pre-reveal.
- Share button copies `location.origin + location.pathname + '#' + code`.
- Guard everything behind `prefers-reduced-motion` where it animates.

## Static copy (use verbatim where shown)
- Hero intro: "Sixteen ways to boss an AI around. One of them is yours. Answer
  twelve questions and find out exactly how you drive — and where you crash."
- Footer flavor: "INSIGHTS · 16 WORKSTYLES · ONE OF THEM IS YOU · built in the
  danimemes cinematic universe"
- Axis copy comes from `AXES` in data.js (label, blurb, poles[x].name, .gloss).
- Type copy comes from `TYPES` in data.js.
