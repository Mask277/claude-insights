# INSIGHTS — The 16 Claude Code Workstyles

A static, no-build personality quiz for Claude Code users. Answer 12 questions,
get mapped onto four binary axes, and receive one of 16 roast-voiced workstyle
types. Part of the danimemes project family.

---

## What it is

INSIGHTS is an MBTI-style assessment that asks how you actually work with
Claude Code, not how you wish you did. Four binary axes produce a 4-letter
code (e.g. `PAVO`) that resolves to one of 16 named types, each written in the
danimemes voice: opinionated and a little cruel.

The page has six sections in order:

| # | Section | What it does |
|---|---------|--------------|
| 01 | Hero | Intro and two CTAs: start the quiz or browse the gallery |
| 02 | The Four Axes | Color-coded panels explaining each dimension |
| 03 | The Assessment | Quiz host — one question at a time, JS-driven |
| 04 | Your Result | Hidden until the quiz completes; JS reveals it, including per-type improvement tips |
| 05 | The 16 Types | Browsable flip-card gallery; each card back shows the tagline, blurb, and tips |
| 06 | Footer | Credits and flavor text |

---

## How to run

There is no build step, no package.json, and no dependencies. The project is
four files.

**Option A — open directly in a browser**

```
index.html
```

Double-click the file or drag it into any modern browser. Everything works
from the filesystem except the Share button's clipboard URL, which requires
a served origin or a browser that allows clipboard writes on `file://`.

**Option B — serve with any static server**

```sh
python -m http.server 8770
```

Then open `http://localhost:8770` in your browser. Any other static server
(VS Code Live Server, `npx serve`, Caddy, nginx) works too. The project has
no server-side requirements.

---

## How it works

### The four axes

Each axis has three quiz questions (odd count, so no tie is possible). The
majority answer wins the axis pole.

| Axis | Key | Pole A | Pole B | Accent color |
|------|-----|--------|--------|--------------|
| APPROACH | `AP` | P — Planner | D — Diver | Amber `#f59e0b` |
| REINS | `RE` | A — Autonomist | S — Steerer | Cyan `#06b6d4` |
| PROOF | `PR` | V — Verifier | T — Truster | Green `#22c55e` |
| SCALE | `SC` | O — Orchestrator | F — Focuser | Magenta `#e879f9` |

The four winning poles are concatenated in `APPROACH → REINS → PROOF → SCALE`
order to produce the 4-letter code.

### Scoring

`app.js` tallies each axis independently. For a given axis the function
`tallyAxis` counts how many of the three answers pointed at each pole and
returns the winner. The axis bar in the result section shows 66 % fill for a
2-of-3 win and 100 % for a 3-of-3 sweep.

### The 16 types

The 16 codes and their group membership:

| Code | Name | Group |
|------|------|-------|
| PAVO | The Showrunner | strategist |
| PAVF | The Architect | strategist |
| PATO | The Delegator | strategist |
| PATF | The Visionary | strategist |
| PSVO | The Director | operator |
| PSVF | The Engineer | operator |
| PSTO | The Foreman | operator |
| PSTF | The Drafter | operator |
| DAVO | The Swarm Caller | maverick |
| DAVF | The Hacker | maverick |
| DATO | The Cowboy | maverick |
| DATF | The Daredevil | maverick |
| DSVO | The Conductor | freewheeler |
| DSVF | The Tinkerer | freewheeler |
| DSTO | The Ringleader | freewheeler |
| DSTF | The Vibe Coder | freewheeler |

Groups map to the four possible combinations of the APPROACH and SCALE axes:
Strategists (P + O), Operators (P + F), Mavericks (D + O), Freewheelers (D + F).

### Persistence and deep-linking

- After the quiz completes, `app.js` calls `history.replaceState` to set
  `location.hash` to the result code (e.g. `#PAVO`) and writes the same code
  to `localStorage` under the key `insights:lastCode`.
- On page load, the hash is checked first; if it matches a valid code the
  result section is pre-revealed without requiring the quiz. The stored
  `localStorage` value is the fallback if no hash is present.
- The Share button copies `origin + pathname + '#' + code` to the clipboard.
  It uses the Clipboard API with a `textarea` execCommand fallback.

---

## Project structure

```
claude-insights/
├── index.html    — Page markup and section shells; all JS hooks are present
│                   as empty containers. Scripts loaded with `defer`.
├── styles.css    — Design system: tokens, layout, components, responsive
│                   breakpoints, reduced-motion overrides, print styles.
├── data.js       — Single source of truth. Exposes window.INSIGHTS =
│                   { AXES, QUESTIONS, TYPES } as a self-executing IIFE.
│                   Must load before app.js (enforced by script order in HTML).
└── app.js        — Quiz engine, scoring, result rendering, gallery builder,
                    localStorage persistence, parallax, and nav behaviour.
                    Reads exclusively from window.INSIGHTS.
```

Script load order matters. In `index.html` both scripts carry the `defer`
attribute, and `data.js` appears before `app.js`:

```html
<script src="data.js" defer></script>
<script src="app.js" defer></script>
```

`app.js` guards against a missing `window.INSIGHTS` at startup and aborts with
a console error if `data.js` did not run first.

---

## Customizing content

All quiz content lives in `data.js`. Nothing else needs to change if you only
edit copy.

- **Axes** — edit the `poles[x].gloss` strings inside `AXES` to change the
  descriptions shown on the axes panel and the result bars.
- **Questions** — edit the `prompt` or `options[x].label` strings inside
  `QUESTIONS`. Each question must keep its `axis` key (`AP`, `RE`, `PR`, or
  `SC`) and each option must keep its `pole` letter so scoring still works.
  The count of questions per axis should remain odd to prevent ties.
- **Types** — edit `name`, `tagline`, `blurb`, `best`, `watch`, or `tips` on
  any entry in `TYPES`. `tips` is an array of short improvement strings (any
  length; the result card renders all of them and the gallery card back shows
  them under the blurb). The object keys are the 4-letter codes and must not be
  renamed without also updating the scoring logic in `app.js`.

To add or change accent colors, edit the CSS custom properties in the `:root`
block at the top of `styles.css`:

```css
--axis-approach: #f59e0b;
--axis-reins:    #06b6d4;
--axis-proof:    #22c55e;
--axis-scale:    #e879f9;
```

---

## Accessibility and motion

**Reduced motion.** `styles.css` includes a `prefers-reduced-motion: reduce`
media query that disables or removes: the glitch pseudo-elements on the hero
headline, the parallax background words, the scroll-cue bar animation, the
brand-dot pulse, the card flip transition, the axis bar fill transition, and
button/choice hover transitions. `app.js` also reads
`window.matchMedia('(prefers-reduced-motion: reduce)')` on load and skips the
parallax scroll listener entirely when the preference is set.

**Focus management.** All interactive elements use `focus-visible` with a
2 px amber (`#f59e0b`) outline. The 16 type cards in the gallery carry
`role="button"`, `tabindex="0"`, and `aria-pressed`, and respond to both Enter
and Space for keyboard flip.

**ARIA.** Major sections carry `aria-labelledby` pointing at their headings.
The quiz progress indicator uses `role="status"` and `aria-live="polite"`. The
result section uses `aria-live="polite"`. Decorative elements (parallax words,
the scroll cue, axis dividers) carry `aria-hidden="true"`.

**Print.** A `@media print` block in `styles.css` hides the nav, scroll cue,
parallax words, and glitch layers, and forces `#result` visible so a printed
page shows the result card.

---

## Relationship to danimemes-bot

INSIGHTS is a sibling project to `../danimemes-bot`. It shares the brutalist
editorial aesthetic (Anton display type, JetBrains Mono meta labels, hairline
rules, section counters) and the danimemes voice. The two projects are
independent. INSIGHTS has no runtime dependency on danimemes-bot files.

---

## Author

[EricChan277](https://github.com/EricChan277)

Inspired by a friend, PD, after some discussions about how I use Claude and how
I could improve.

---

## License

Released under the [MIT License](LICENSE) — © 2026 EricChan277. You're free to
use, modify, and distribute it; just keep the copyright notice.
