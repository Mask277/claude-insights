/* ============================================================================
 * INSIGHTS — The 16 Claude Code Workstyles
 * app.js — vanilla JS engine (ES2020+, no build, no deps)
 *
 * Loaded with `defer` after data.js which exposes:
 *   window.INSIGHTS = { AXES, QUESTIONS, TYPES }
 *
 * Sections handled:
 *   1. QUIZ     — renders one question at a time, records poles
 *   2. SCORING  — tallies per axis, assembles 4-letter code
 *   3. RESULT   — reveals #result section, fills all hooks, builds axis bars
 *   4. GALLERY  — renders all 16 .type-card elements into #typeGrid
 *   5. PERSIST  — localStorage + deep-link via location.hash
 *   6. MOTION   — parallax on scroll (reduced-motion guarded)
 *   7. NAV      — hide-on-scroll behaviour
 * ============================================================================ */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * GUARD — wait for DOM + data to be ready
   * -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    // data.js must have run first (it's loaded with defer before app.js)
    if (!window.INSIGHTS) {
      console.error('INSIGHTS: data.js not loaded. Aborting.');
      return;
    }

    const { AXES, QUESTIONS, TYPES } = window.INSIGHTS;

    /* ------------------------------------------------------------------------
     * MOTION PREFERENCE — checked once; used to gate parallax
     * ---------------------------------------------------------------------- */
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    /* ------------------------------------------------------------------------
     * SAFE QUERY HELPERS
     * ---------------------------------------------------------------------- */
    /** Returns element or null without throwing. */
    function $(selector) {
      return document.querySelector(selector);
    }
    /** Returns NodeList (may be empty). */
    function $$(selector) {
      return document.querySelectorAll(selector);
    }

    /* ========================================================================
     * SECTION 1 — QUIZ
     * Renders one question at a time into #quizCard.
     * Clicking a .quiz-choice records the pole, advances, updates #quizProgress.
     * ====================================================================== */

    // Quiz state
    const quizState = {
      currentIndex: 0,         // which QUESTION we're on (0-based)
      answers: [],             // array of pole letters in question order
      active: false            // true while quiz is in progress
    };

    // DOM hooks
    const quizSection   = $('#quiz');
    const quizCard      = $('#quizCard');
    const quizProgress  = $('#quizProgress');
    const quizStartEl   = $('#quizStart');

    /** Hide the pre-quiz start block and show the card + progress. */
    function showQuizUI() {
      if (quizStartEl) quizStartEl.style.display = 'none';
      if (quizProgress) quizProgress.style.display = '';
      if (quizCard)     quizCard.style.display     = '';
    }

    /** Re-show the start block, hide card + progress. */
    function showQuizStart() {
      if (quizStartEl) quizStartEl.style.display = '';
      if (quizProgress) quizProgress.textContent  = '';
      if (quizCard)     quizCard.innerHTML         = '';
    }

    /** Render the current question into #quizCard. */
    function renderQuestion() {
      if (!quizCard) return;

      const q    = QUESTIONS[quizState.currentIndex];
      const num  = quizState.currentIndex + 1;
      const total = QUESTIONS.length;

      // Progress text
      if (quizProgress) {
        quizProgress.textContent = `Q ${num} / ${total}`;
      }

      // Build the card HTML
      const promptEl   = document.createElement('p');
      promptEl.className = 'quiz-card__prompt';
      promptEl.textContent = q.prompt;

      const choicesEl = document.createElement('div');
      choicesEl.className = 'quiz-card__choices';

      q.options.forEach(function (opt) {
        const btn = document.createElement('button');
        btn.type      = 'button';
        btn.className = 'quiz-choice';
        btn.dataset.pole = opt.pole;
        btn.textContent  = opt.label;

        btn.addEventListener('click', function () {
          handleChoice(opt.pole);
        });

        choicesEl.appendChild(btn);
      });

      // Clear and inject
      quizCard.innerHTML = '';
      quizCard.appendChild(promptEl);
      quizCard.appendChild(choicesEl);
    }

    /** Record a pole answer, advance or finish the quiz. */
    function handleChoice(pole) {
      quizState.answers[quizState.currentIndex] = pole;
      quizState.currentIndex += 1;

      if (quizState.currentIndex < QUESTIONS.length) {
        renderQuestion();
      } else {
        // All questions answered — score and show result
        const code = scoreQuiz();
        showResult(code);
      }
    }

    /** Start (or restart) the quiz from question 1. */
    function startQuiz() {
      quizState.currentIndex = 0;
      quizState.answers      = [];
      quizState.active       = true;

      showQuizUI();
      renderQuestion();

      // Smooth-scroll to quiz section
      if (quizSection) {
        quizSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    // Wire ALL [data-quiz-start] buttons (one in hero, one in the quiz section)
    $$('[data-quiz-start]').forEach(function (btn) {
      btn.addEventListener('click', startQuiz);
    });

    /* ========================================================================
     * SECTION 2 — SCORING
     * Tallies poles per axis (3 questions each, odd → no tie).
     * Assembles a 4-letter code in AXES order: APPROACH · REINS · PROOF · SCALE
     * ====================================================================== */

    /** Returns the winning pole letter for a given axis key (e.g. "AP"). */
    function tallyAxis(axisKey) {
      // Find which question indices belong to this axis
      const relevant = QUESTIONS.reduce(function (acc, q, idx) {
        if (q.axis === axisKey) acc.push(idx);
        return acc;
      }, []);

      // Count votes for each pole
      const tally = {};
      relevant.forEach(function (idx) {
        const pole = quizState.answers[idx];
        if (pole) tally[pole] = (tally[pole] || 0) + 1;
      });

      // Return the pole with the highest count (3 questions → no tie)
      return Object.entries(tally).sort(function (a, b) {
        return b[1] - a[1];
      })[0][0];
    }

    /**
     * Returns an object: { winnerPole, count, total }
     * count = how many questions voted for the winner (2 or 3 of 3).
     */
    function tallyAxisFull(axisKey) {
      const relevant = QUESTIONS.reduce(function (acc, q, idx) {
        if (q.axis === axisKey) acc.push(idx);
        return acc;
      }, []);

      const tally = {};
      relevant.forEach(function (idx) {
        const pole = quizState.answers[idx];
        if (pole) tally[pole] = (tally[pole] || 0) + 1;
      });

      const sorted = Object.entries(tally).sort(function (a, b) {
        return b[1] - a[1];
      });

      return {
        winnerPole: sorted[0][0],
        count:      sorted[0][1],  // 2 or 3
        total:      relevant.length // always 3
      };
    }

    /** Score all answers; return the 4-letter code string. */
    function scoreQuiz() {
      // AXES is ordered: APPROACH(AP), REINS(RE), PROOF(PR), SCALE(SC)
      const code = AXES.map(function (axis) {
        return tallyAxis(axis.key);
      }).join('');

      return code;
    }

    /* ========================================================================
     * SECTION 3 — RESULT
     * Reveals #result (.is-revealed), fills all text hooks, builds axis bars,
     * sets location.hash, persists to localStorage, wires retake/share.
     * ====================================================================== */

    const resultSection  = $('#result');
    const resultCodeEl   = $('#resultCode');
    const resultNameEl   = $('#resultName');
    const resultTaglineEl = $('#resultTagline');
    const resultBlurbEl  = $('#resultBlurb');
    const resultBestEl   = $('#resultBest');
    const resultWatchEl  = $('#resultWatch');
    const resultBarsEl   = $('#resultBars');
    const resultTipsEl   = $('#resultTips');

    /**
     * Populate a <ul> element with <li> tip items from a tips array.
     * Clears the list first. Gracefully skips when tips is missing or empty.
     * Uses textContent to avoid any XSS risk.
     *
     * @param {HTMLElement|null} listEl - The <ul> to populate.
     * @param {string[]|undefined} tips - Array of tip strings from TYPES[code].
     */
    function populateTipsList(listEl, tips) {
      if (!listEl) return;
      listEl.innerHTML = '';
      if (!Array.isArray(tips) || tips.length === 0) return;
      tips.forEach(function (tip) {
        const li = document.createElement('li');
        li.className   = 'tips-list__item';
        li.textContent = tip;
        listEl.appendChild(li);
      });
    }

    /** Build and animate the four axis bars into #resultBars. */
    function buildAxisBars(code) {
      if (!resultBarsEl) return;

      resultBarsEl.innerHTML = '';

      AXES.forEach(function (axis) {
        const tally = tallyAxisFull(axis.key);

        // Winning margin: 2/3 → 66%, 3/3 → 100%
        // We bias toward 55% min so the bar is always visible
        const fillPct = tally.count === 3 ? 100 : 66;

        // Build: .axis-bar[data-axis="approach"]
        const bar = document.createElement('div');
        bar.className     = 'axis-bar';
        bar.dataset.axis  = axis.id;    // e.g. "approach" — matches CSS hook

        const labelEl = document.createElement('span');
        labelEl.className   = 'axis-bar__label';
        labelEl.textContent = axis.label;

        const track = document.createElement('div');
        track.className = 'axis-bar__track';

        const fill = document.createElement('div');
        fill.className = 'axis-bar__fill';
        fill.style.width = '0%';   // animated in after append

        track.appendChild(fill);

        // Winning pole name, e.g. "PLANNER"
        const poleData = axis.poles[tally.winnerPole];
        const poleEl = document.createElement('span');
        poleEl.className   = 'axis-bar__pole';
        poleEl.textContent = poleData ? poleData.name : tally.winnerPole;

        bar.appendChild(labelEl);
        bar.appendChild(track);
        bar.appendChild(poleEl);

        resultBarsEl.appendChild(bar);

        // Animate fill width after a frame so the CSS transition fires
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            fill.style.width = fillPct + '%';
          });
        });
      });
    }

    /** Reveal the result section and populate all hooks for the given code. */
    function showResult(code) {
      const type = TYPES[code];
      if (!type) {
        console.warn('INSIGHTS: unknown code:', code);
        return;
      }

      // Persist to localStorage
      try {
        localStorage.setItem('insights:lastCode', code);
      } catch (_) { /* storage blocked — silently continue */ }

      // Set hash without triggering a jump (replace so no history entry)
      history.replaceState(null, '', '#' + code);

      // Fill text hooks
      if (resultCodeEl)   resultCodeEl.textContent   = type.code;
      if (resultNameEl)   resultNameEl.textContent   = type.name;
      if (resultTaglineEl) resultTaglineEl.textContent = type.tagline;
      if (resultBlurbEl)  resultBlurbEl.textContent  = type.blurb;
      if (resultBestEl)   resultBestEl.textContent   = type.best;
      if (resultWatchEl)  resultWatchEl.textContent  = type.watch;
      populateTipsList(resultTipsEl, type.tips);

      // Build axis bars (only if quiz was actually taken — answers are present)
      buildAxisBars(code);

      // Reveal the section
      if (resultSection) {
        resultSection.classList.add('is-revealed');
        // Smooth-scroll to result
        setTimeout(function () {
          resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }

    /**
     * Show a result without quiz answers (deep-link / localStorage restore).
     * Bars show a neutral 67% fill (2/3 equivalent) since we don't have answers.
     */
    function showResultFromCode(code) {
      const type = TYPES[code];
      if (!type) return;

      // Fill text hooks identically
      if (resultCodeEl)   resultCodeEl.textContent   = type.code;
      if (resultNameEl)   resultNameEl.textContent   = type.name;
      if (resultTaglineEl) resultTaglineEl.textContent = type.tagline;
      if (resultBlurbEl)  resultBlurbEl.textContent  = type.blurb;
      if (resultBestEl)   resultBestEl.textContent   = type.best;
      if (resultWatchEl)  resultWatchEl.textContent  = type.watch;
      populateTipsList(resultTipsEl, type.tips);

      // Build bars from the code letters without quiz answer tally
      buildAxisBarsFromCode(code);

      if (resultSection) {
        resultSection.classList.add('is-revealed');
      }
    }

    /**
     * Build axis bars purely from the code string (no answer tally available).
     * Each bar shows 67% fill to indicate a clear-but-not-sweep win.
     */
    function buildAxisBarsFromCode(code) {
      if (!resultBarsEl) return;
      resultBarsEl.innerHTML = '';

      // Map each axis position to the pole letter from the code
      // AXES order: AP(0), RE(1), PR(2), SC(3)
      AXES.forEach(function (axis, i) {
        const poleLetter = code[i];
        const poleData   = axis.poles[poleLetter];

        const bar = document.createElement('div');
        bar.className    = 'axis-bar';
        bar.dataset.axis = axis.id;

        const labelEl = document.createElement('span');
        labelEl.className   = 'axis-bar__label';
        labelEl.textContent = axis.label;

        const track = document.createElement('div');
        track.className = 'axis-bar__track';

        const fill = document.createElement('div');
        fill.className = 'axis-bar__fill';
        fill.style.width = '0%';
        track.appendChild(fill);

        const poleEl = document.createElement('span');
        poleEl.className   = 'axis-bar__pole';
        poleEl.textContent = poleData ? poleData.name : poleLetter;

        bar.appendChild(labelEl);
        bar.appendChild(track);
        bar.appendChild(poleEl);
        resultBarsEl.appendChild(bar);

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            fill.style.width = '67%';
          });
        });
      });
    }

    /* --- RETAKE action ------------------------------------------------------- */
    $$('[data-action="retake"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        // Hide result
        if (resultSection) resultSection.classList.remove('is-revealed');

        // Clear hash without navigation
        history.replaceState(null, '', window.location.pathname + window.location.search);

        // Clear storage
        try { localStorage.removeItem('insights:lastCode'); } catch (_) {}

        // Reset quiz state and show start screen
        quizState.currentIndex = 0;
        quizState.answers      = [];
        quizState.active       = false;

        showQuizStart();

        // Scroll to quiz section
        if (quizSection) {
          quizSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    /* --- SHARE action -------------------------------------------------------- */
    $$('[data-action="share"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        // Read current code from the result code element
        const code = resultCodeEl ? resultCodeEl.textContent.trim() : '';
        if (!code) return;

        const shareURL = window.location.origin +
                         window.location.pathname +
                         '#' + code;

        // Copy to clipboard with a graceful fallback
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareURL).then(function () {
            flashShareFeedback(btn);
          }).catch(function () {
            fallbackCopy(shareURL, btn);
          });
        } else {
          fallbackCopy(shareURL, btn);
        }
      });
    });

    /** Flash brief visual feedback on the share button. */
    function flashShareFeedback(btn) {
      const original = btn.textContent;
      btn.textContent = 'COPIED';
      btn.style.opacity = '0.7';
      setTimeout(function () {
        btn.textContent  = original;
        btn.style.opacity = '';
      }, 1800);
    }

    /** Fallback clipboard copy using a transient textarea. */
    function fallbackCopy(text, btn) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        flashShareFeedback(btn);
      } catch (_) {
        // Last resort: just indicate the URL in the button label briefly
        const original = btn.textContent;
        btn.textContent = 'COPY FAILED';
        setTimeout(function () { btn.textContent = original; }, 2000);
      }
    }

    /* ========================================================================
     * SECTION 4 — GALLERY
     * Renders all 16 TYPES as .type-card elements in #typeGrid.
     * Each card: role="button", tabindex="0", aria-pressed, .is-flipped toggle.
     * ====================================================================== */

    const typeGrid = $('#typeGrid');

    function renderGallery() {
      if (!typeGrid) return;

      typeGrid.innerHTML = '';

      Object.values(TYPES).forEach(function (type) {
        /*
         * DOM structure (matches CSS spec exactly):
         * .type-card[data-code][data-group][role="button"][tabindex="0"]
         *   .type-card__inner
         *     .type-card__front
         *       .type-card__code
         *       .type-card__name
         *       .type-card__group
         *     .type-card__back
         *       .type-card__tagline
         *       .type-card__blurb
         */
        const card = document.createElement('div');
        card.className       = 'type-card';
        card.dataset.code    = type.code;
        card.dataset.group   = type.group;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-pressed', 'false');
        card.setAttribute('aria-label',
          'Type ' + type.code + ': ' + type.name + '. Click to flip.'
        );

        const inner = document.createElement('div');
        inner.className = 'type-card__inner';

        // --- Front face ---
        const front = document.createElement('div');
        front.className = 'type-card__front';

        const codeEl = document.createElement('span');
        codeEl.className   = 'type-card__code';
        codeEl.textContent = type.code;

        const nameEl = document.createElement('span');
        nameEl.className   = 'type-card__name';
        nameEl.textContent = type.name;

        const groupEl = document.createElement('span');
        groupEl.className   = 'type-card__group';
        groupEl.textContent = type.group.toUpperCase();

        front.appendChild(codeEl);
        front.appendChild(nameEl);
        front.appendChild(groupEl);

        // --- Back face ---
        const back = document.createElement('div');
        back.className = 'type-card__back';

        const taglineEl = document.createElement('p');
        taglineEl.className   = 'type-card__tagline';
        taglineEl.textContent = type.tagline;

        const blurbEl = document.createElement('p');
        blurbEl.className   = 'type-card__blurb';
        blurbEl.textContent = type.blurb;

        back.appendChild(taglineEl);
        back.appendChild(blurbEl);

        // Tips list on the card back
        if (Array.isArray(type.tips) && type.tips.length > 0) {
          const tipsList = document.createElement('ul');
          tipsList.className = 'type-card__tips';
          type.tips.forEach(function (tip) {
            const li = document.createElement('li');
            li.className   = 'type-card__tips-item';
            li.textContent = tip;
            tipsList.appendChild(li);
          });
          back.appendChild(tipsList);
        }

        // Assemble
        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);

        // --- Flip interaction ---
        function toggleFlip() {
          const isFlipped = card.classList.toggle('is-flipped');
          card.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');
        }

        card.addEventListener('click', toggleFlip);

        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        });

        typeGrid.appendChild(card);
      });
    }

    // Render the gallery immediately on load
    renderGallery();

    /* ========================================================================
     * SECTION 5 — PERSISTENCE + DEEP LINK
     * On load: check location.hash first (wins), then localStorage.
     * ====================================================================== */

    function initPersistence() {
      const validCodes = Object.keys(TYPES);

      // Hash takes priority
      const hashCode = (window.location.hash || '').replace('#', '').toUpperCase();
      if (hashCode && validCodes.includes(hashCode)) {
        showResultFromCode(hashCode);
        return;
      }

      // Fall back to localStorage
      try {
        const stored = localStorage.getItem('insights:lastCode');
        if (stored && validCodes.includes(stored)) {
          showResultFromCode(stored);
        }
      } catch (_) { /* storage access blocked */ }
    }

    initPersistence();

    /* ========================================================================
     * SECTION 6 — PARALLAX
     * Translates .parallax-word elements on scroll via data-parallax-speed.
     * Entirely skipped when prefers-reduced-motion is set.
     * ====================================================================== */

    if (!prefersReducedMotion) {
      const parallaxWords = $$('.parallax-word');

      if (parallaxWords.length > 0) {
        let rafScheduled = false;

        function updateParallax() {
          const scrollY = window.scrollY;

          parallaxWords.forEach(function (el) {
            const speed = parseFloat(el.dataset.parallaxSpeed) || 0.3;
            // Translate relative to the element's own section scroll position
            const rect   = el.parentElement
              ? el.parentElement.getBoundingClientRect()
              : el.getBoundingClientRect();
            const sectionCenter = rect.top + rect.height / 2;
            // Offset from viewport center; scale by speed
            const offset = (window.innerHeight / 2 - sectionCenter) * speed;
            el.style.transform = 'translate(-50%, calc(-50% + ' + offset.toFixed(2) + 'px))';
          });

          rafScheduled = false;
        }

        window.addEventListener('scroll', function () {
          if (!rafScheduled) {
            rafScheduled = true;
            requestAnimationFrame(updateParallax);
          }
        }, { passive: true });

        // Run once on load to set initial positions
        updateParallax();
      }
    }

    /* ========================================================================
     * SECTION 7 — NAV: hide on scroll down, show on scroll up
     * Uses the .nav-hidden class defined in styles.css
     * ====================================================================== */

    const siteNav = $('#siteNav');

    if (siteNav) {
      let lastScrollY  = window.scrollY;
      let navRaf       = false;

      window.addEventListener('scroll', function () {
        if (!navRaf) {
          navRaf = true;
          requestAnimationFrame(function () {
            const currentY = window.scrollY;
            // Always show nav at the very top of the page
            if (currentY < 80) {
              siteNav.classList.remove('nav-hidden');
            } else if (currentY > lastScrollY) {
              // Scrolling down — hide nav
              siteNav.classList.add('nav-hidden');
            } else {
              // Scrolling up — reveal nav
              siteNav.classList.remove('nav-hidden');
            }
            lastScrollY = currentY;
            navRaf = false;
          });
        }
      }, { passive: true });
    }

    /* ========================================================================
     * INITIAL STATE — quiz start block is visible, card/progress are hidden
     * until the user explicitly starts the quiz.
     * ====================================================================== */

    // Only hide card and progress if the quiz has NOT been started yet
    // (the result section may already be visible via deep-link / storage restore)
    if (quizProgress) quizProgress.style.display = 'none';
    if (quizCard)     quizCard.style.display     = 'none';

  }); // end DOMContentLoaded

})(); // end IIFE
