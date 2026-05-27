/* ============================================================================
 * INSIGHTS — The 16 Claude Code Workstyles
 * data.js — single source of truth (no build step; loaded before app.js)
 *
 * Code = [APPROACH][REINS][PROOF][SCALE]
 *   APPROACH : P Planner   / D Diver
 *   REINS    : A Autonomist / S Steerer
 *   PROOF    : V Verifier   / T Truster
 *   SCALE    : O Orchestrator / F Focuser
 *
 * Voice: danimemes-style roast — affectionate, opinionated, a little cruel.
 * Exposed on window for app.js: window.INSIGHTS = { AXES, QUESTIONS, TYPES }.
 * ==========================================================================*/

(function () {
  "use strict";

  /* --- The four axes. `accent` is the CSS custom-property hook the design
     system color-codes each dimension with (--axis-approach, etc.). -------- */
  const AXES = [
    {
      id: "approach",
      key: "AP",            // internal scoring bucket
      label: "APPROACH",
      blurb: "How you open a task.",
      poles: {
        P: { letter: "P", name: "PLANNER",     gloss: "Maps the whole thing before touching a file. Lives in plan mode." },
        D: { letter: "D", name: "DIVER",       gloss: "Types the prompt and goes. Figures it out mid-flight." }
      }
    },
    {
      id: "reins",
      key: "RE",
      label: "REINS",
      blurb: "How long a leash the agent gets.",
      poles: {
        A: { letter: "A", name: "AUTONOMIST",  gloss: "Long leash. Auto-accept, overnight runs, 'just go.'" },
        S: { letter: "S", name: "STEERER",     gloss: "Short leash. Approves every step, reads every diff." }
      }
    },
    {
      id: "proof",
      key: "PR",
      label: "PROOF",
      blurb: "How you decide it's actually done.",
      poles: {
        V: { letter: "V", name: "VERIFIER",    gloss: "Needs it green. Tests, screenshots, live proof — or it didn't happen." },
        T: { letter: "T", name: "TRUSTER",     gloss: "Reads right, looks right, ship it. The agent said done; done." }
      }
    },
    {
      id: "scale",
      key: "SC",
      label: "SCALE",
      blurb: "How you spread the work.",
      poles: {
        O: { letter: "O", name: "ORCHESTRATOR",gloss: "Fans out subagents and worktrees. Conducts a swarm." },
        F: { letter: "F", name: "FOCUSER",     gloss: "One agent, one thread, head down, deep and linear." }
      }
    }
  ];

  /* --- 12 questions, 3 per axis (odd count → no ties). Each option's `pole`
     is the single-letter axis pole it scores toward. `axis` is the AXES.key. */
  const QUESTIONS = [
    // APPROACH (P / D)
    {
      axis: "AP",
      prompt: "A new feature lands in your lap. First move?",
      options: [
        { pole: "P", label: "Open plan mode and map the whole thing before touching a single file." },
        { pole: "D", label: "Start typing at the agent and figure it out as it goes." }
      ]
    },
    {
      axis: "AP",
      prompt: "Your prompt to the agent usually reads like…",
      options: [
        { pole: "P", label: "Three paragraphs, numbered constraints, and acceptance criteria." },
        { pole: "D", label: "'fix the login thing' and a vibe." }
      ]
    },
    {
      axis: "AP",
      prompt: "Halfway through, the requirements shift. You…",
      options: [
        { pole: "P", label: "Stop, re-plan, update the spec, then continue." },
        { pole: "D", label: "Just swerve into it and keep typing." }
      ]
    },
    // REINS (A / S)
    {
      axis: "RE",
      prompt: "Auto-accept edits is…",
      options: [
        { pole: "A", label: "On. Obviously. Let it cook." },
        { pole: "S", label: "Off. Nothing touches disk until I've read it." }
      ]
    },
    {
      axis: "RE",
      prompt: "An overnight autonomous run sounds…",
      options: [
        { pole: "A", label: "Amazing — wake up to a finished feature." },
        { pole: "S", label: "Terrifying — what did it DO for eight hours?" }
      ]
    },
    {
      axis: "RE",
      prompt: "The agent proposes a 12-file change. You…",
      options: [
        { pole: "A", label: "Approve all. Let's see what happens." },
        { pole: "S", label: "Open every diff and judge each one personally." }
      ]
    },
    // PROOF (V / T)
    {
      axis: "PR",
      prompt: "The agent says 'Done — all working.' You…",
      options: [
        { pole: "V", label: "Run the tests / open the app to confirm." },
        { pole: "T", label: "Believe it and move on to the next thing." }
      ]
    },
    {
      axis: "PR",
      prompt: "Before you'll call it shipped, you need…",
      options: [
        { pole: "V", label: "Green tests, a screenshot, living proof." },
        { pole: "T", label: "It to read correctly. That's good enough." }
      ]
    },
    {
      axis: "PR",
      prompt: "A test is red but the code 'looks right.' You…",
      options: [
        { pole: "V", label: "Stop everything. The test is the truth." },
        { pole: "T", label: "Probably a flaky test. Ship it." }
      ]
    },
    // SCALE (O / F)
    {
      axis: "SC",
      prompt: "A big task arrives. You reach for…",
      options: [
        { pole: "O", label: "A coordinator and a swarm of specialist agents." },
        { pole: "F", label: "One agent, one thread, head down." }
      ]
    },
    {
      axis: "SC",
      prompt: "Git worktrees are…",
      options: [
        { pole: "O", label: "My parallel battlefield — five branches at once." },
        { pole: "F", label: "One branch. I finish things before I start things." }
      ]
    },
    {
      axis: "SC",
      prompt: "Your ideal session is…",
      options: [
        { pole: "O", label: "Conducting six agents like an orchestra." },
        { pole: "F", label: "Me and one agent, deep in the zone." }
      ]
    }
  ];

  /* --- The 16 types. `group` clusters them for the gallery (Strategists /
     Operators / Mavericks / Freewheelers) and is also a color hook. --------- */
  const TYPES = {
    PAVO: {
      code: "PAVO", name: "The Showrunner", group: "strategist",
      tagline: "Plans the whole season, then lets the cast improvise — on a leash made of CI.",
      blurb: "You write the bible, cast a writers' room of subagents, and let them run wild — but nothing airs until every test is green. You don't make things; you greenlight them. It's terrifyingly effective and faintly exhausting to be near.",
      best: "Shipping huge, multi-part features without losing the plot.",
      watch: "You can spend longer staffing the room than the work would've taken solo.",
      tips: [
        "Set a complexity bar: if a task is under ~30 minutes solo, just do it yourself instead of spinning up a coordinator.",
        "Time-box the planning and staffing phase. If you're still casting agents after 10 minutes, the plan has become the procrastination.",
        "Keep a reusable agent roster and brief template so you're not re-staffing the room from scratch every time."
      ]
    },
    PAVF: {
      code: "PAVF", name: "The Architect", group: "strategist",
      tagline: "Has a diagram for the diagram.",
      blurb: "Blueprints everything, then drives one disciplined thread to completion — and refuses to believe it's done until the proof is on the table. Calm, exact, slightly smug. Your code is clean enough to eat off of, and you will tell people that.",
      best: "Load-bearing work that has to be right the first time.",
      watch: "Analysis paralysis. Sometimes the blueprint IS the procrastination.",
      tips: [
        "Cap design time. Write the smallest plan that unblocks the first commit, then refine as you build.",
        "Spike a throwaway prototype before locking the architecture — real code surfaces wrong assumptions faster than diagrams.",
        "Ship a thin vertical slice end-to-end early instead of perfecting one layer in isolation."
      ]
    },
    PATO: {
      code: "PATO", name: "The Delegator", group: "strategist",
      tagline: "Hands out the work, takes the credit, skips the audit.",
      blurb: "Big plan up front, a fleet of agents unleashed, total faith in the output. You move fast and look like a genius — right up until the day nobody ran the tests and the genius theory gets stress-tested in production.",
      best: "Velocity. You ship more before lunch than most ship in a week.",
      watch: "'It looked right' is not a test suite. One day it bites.",
      tips: [
        "Add a hard gate: nothing merges until tests pass. Make the agents write the tests, then you only review the gate.",
        "Run a reviewer subagent to audit the workers' output before you accept it.",
        "Pick the one critical path and verify it yourself, even when you trust the rest of the swarm."
      ]
    },
    PATF: {
      code: "PATF", name: "The Visionary", group: "strategist",
      tagline: "Sees the cathedral; assumes the bricks are fine.",
      blurb: "Grand plan, long leash, single thread, vibes on the result. You think in systems and futures, and the present-tense details of whether it actually compiles feel like someone else's job. Inspiring in a meeting, alarming in a code review.",
      best: "Setting direction and architecting things three steps ahead.",
      watch: "The gap between the vision and the green checkmark is where you live.",
      tips: [
        "Translate the vision into one concrete acceptance test before you start — it forces the abstract into something runnable.",
        "End every session by actually running what was built, not just reading it.",
        "Pair your long leash with a single 'does it actually work?' checkpoint per feature."
      ]
    },
    PSVO: {
      code: "PSVO", name: "The Director", group: "operator",
      tagline: "Calls action, then re-shoots every single frame.",
      blurb: "You plan, you deploy a crew, and then you stand over every one of them demanding takes until it's perfect — and verified. Nothing escapes you. The output is immaculate; the agents would unionize if they could.",
      best: "High-stakes orchestration where quality cannot slip.",
      watch: "You orchestrate a swarm and then bottleneck it through your own eyeballs.",
      tips: [
        "Delegate the review too: let a reviewer agent take the first pass so you only see what it flags.",
        "Define 'done' criteria up front so agents self-check instead of queuing on your approval.",
        "Trust verified output — if the tests are green and you wrote the tests, you don't need to re-read every line."
      ]
    },
    PSVF: {
      code: "PSVF", name: "The Engineer", group: "operator",
      tagline: "Reads the diff like it owes him money.",
      blurb: "The textbook. Plan it, approve each step, test everything, one focused thread. You are the reason the build is green and the reason the meeting ran long. Unglamorous, unhurried, and almost never wrong. The compiler trusts you.",
      best: "Correctness. If you signed off, it's solid.",
      watch: "Throughput. The careful path is the slow path, and you know it.",
      tips: [
        "Batch your diff reviews at logical checkpoints instead of inspecting every single edit.",
        "Let auto-accept handle low-risk changes (formatting, renames) and reserve your attention for the logic.",
        "Try parallelizing independent subtasks with a second agent — you can still gate everything on tests."
      ]
    },
    PSTO: {
      code: "PSTO", name: "The Foreman", group: "operator",
      tagline: "Watches every brick laid, never checks if the wall stands.",
      blurb: "You plan, you supervise the crew step by step, you trust the finished result without ever running it. Process-perfect, proof-optional. Everything LOOKED right going in, so it must be right coming out. Mostly. Usually.",
      best: "Keeping a multi-agent job orderly and on-spec, in real time.",
      watch: "Supervising the process is not the same as verifying the product.",
      tips: [
        "Add a real verification step: run the app or the tests at the end, not just watch the steps go by.",
        "Make 'show me it working' the closing instruction to every agent.",
        "Write one smoke test per feature so 'looked right' becomes 'proven right.'"
      ]
    },
    PSTF: {
      code: "PSTF", name: "The Drafter", group: "operator",
      tagline: "Measures twice, tests never.",
      blurb: "Careful planner, hands-on with one thread, approves every step — and then eyeballs it done. You sweat the plan and the diff, then wave the result through on aesthetics. So close to airtight, undone by the last mile.",
      best: "Methodical, controlled, single-track craftsmanship.",
      watch: "All that rigor, then 'looks good to me' as the QA strategy.",
      tips: [
        "You already do the hard part — add a two-minute test run at the end to close the last gap.",
        "Run /verify or open the app before you call it done.",
        "Let the agent write a quick test alongside the change: you sweat the plan, it sweats the proof."
      ]
    },
    DAVO: {
      code: "DAVO", name: "The Swarm Caller", group: "maverick",
      tagline: "Chaos, but make it CI-gated.",
      blurb: "No plan. You summon a horde of agents into the void and let them fight — but the gate at the end is solid green tests, no exceptions. It looks like anarchy and somehow ships. People fear and admire your terminal in equal measure.",
      best: "Exploring huge surface area fast without shipping garbage.",
      watch: "Five agents, no plan: half the swarm is solving the wrong problem.",
      tips: [
        "Spend five minutes on a one-paragraph plan before summoning agents — direction beats raw horsepower.",
        "Brief each agent with the specific goal and boundaries, not just the vibe.",
        "Route through a coordinator to keep the swarm aligned instead of fanning out raw workers."
      ]
    },
    DAVF: {
      code: "DAVF", name: "The Hacker", group: "maverick",
      tagline: "No plan, full send, green check or it didn't happen.",
      blurb: "You dive in solo on a long leash, but you will not believe a single claim until the tests pass. Fearless about starting, ruthless about proof. The romance of the all-nighter, with the receipts to back it up.",
      best: "Spiking a hard problem fast, then proving the spike actually works.",
      watch: "No plan + one thread means you can sprint confidently down a dead end.",
      tips: [
        "Before the sprint, jot the goal and one fallback — cheap insurance against the dead end.",
        "Checkpoint every 20–30 minutes: is this still the right path?",
        "Your verify habit is great; add a 'is this the right problem?' check, not just 'does it pass?'"
      ]
    },
    DATO: {
      code: "DATO", name: "The Cowboy", group: "maverick",
      tagline: "Yeehaw-driven development.",
      blurb: "No plan, fan out the agents, trust them all, run nothing. You are pure forward momentum and the lifeblood of a hackathon. You will either ship the demo of the year or set the repo on fire, and either way it'll be a great story.",
      best: "Demos, prototypes, and 'just make something happen by Friday.'",
      watch: "Untested swarm output is a loaded gun pointed at main.",
      tips: [
        "Work on a branch or worktree, never straight on main.",
        "Add a single test gate before anything merges — keep the speed, lose the foot-guns.",
        "Have one agent sanity-check the others' output before you ship the demo."
      ]
    },
    DATF: {
      code: "DATF", name: "The Daredevil", group: "maverick",
      tagline: "Pushes to main on a Friday and means it.",
      blurb: "No plan, no leash, no tests, one thread, pure send. You are physically incapable of opening plan mode. It's exhilarating to watch and a war crime to maintain. When it works, it's beautiful. It does not always work.",
      best: "Speed-running a throwaway prototype before the idea gets cold.",
      watch: "Everything. Genuinely, everything. Maybe one test? For me?",
      tips: [
        "Branch before you send. Friday-main pushes are how legends become incidents.",
        "Write one test. Just one. For me. It catches more than you'd think.",
        "Try plan mode once on something real — you can still send, just with a map."
      ]
    },
    DSVO: {
      code: "DSVO", name: "The Conductor", group: "freewheeler",
      tagline: "Improvises the symphony, conducts every note.",
      blurb: "You don't plan, but you micromanage a small ensemble of agents in real time and verify as you go. Reactive, hands-on, weirdly precise for someone with no roadmap. You feel your way through the dark, but you bring a flashlight and a checklist.",
      best: "Adaptive work where the spec emerges as you go.",
      watch: "Steering AND verifying a swarm with no plan is three jobs at once.",
      tips: [
        "Jot a rough plan even if it changes — it offloads one of the three jobs from your head.",
        "Let agents self-verify against clear 'done' criteria so you're not the only checker.",
        "Shrink the ensemble when there's no plan; fewer agents are far easier to steer live."
      ]
    },
    DSVF: {
      code: "DSVF", name: "The Tinkerer", group: "freewheeler",
      tagline: "Pokes it, runs it, pokes it again.",
      blurb: "Dive in, baby-step with approval, test at every turn, one thread. No grand design — just a tight feedback loop of nudge, check, nudge, check. Slow, sure, and quietly unbreakable. You'll get there; you'll get there one verified inch at a time.",
      best: "Debugging and exploratory work where each step informs the next.",
      watch: "The loop is so tight you sometimes forget where you were going.",
      tips: [
        "Write the end goal at the top before you start poking — a north star for the loop.",
        "Every few cycles, zoom out and ask whether the small steps still add up to the goal.",
        "Batch a few nudges between checks; you don't have to verify every keystroke."
      ]
    },
    DSTO: {
      code: "DSTO", name: "The Ringleader", group: "freewheeler",
      tagline: "Runs the circus by vibes and a whistle.",
      blurb: "No plan, but you herd a few agents step by step and trust whatever they hand back. Improvised orchestration, eyeball QA. It's loud, it's lively, the lions mostly stay on their stools. You're having the time of your life and the build is fine. Probably.",
      best: "Lively, fluid, multi-agent sessions that don't need a spec.",
      watch: "Trust + no plan + a crowd = nobody actually checked the tent for fire.",
      tips: [
        "Pick one party to actually test the output — even if that party is a reviewer agent.",
        "A one-line plan turns herding into directing.",
        "Add a test gate so 'the build is fine, probably' becomes 'the build is fine.'"
      ]
    },
    DSTF: {
      code: "DSTF", name: "The Vibe Coder", group: "freewheeler",
      tagline: "Pure vibes. The compiler is a suggestion.",
      blurb: "No plan, one thread, you watch each step, and you ship on feel. The patron saint of 'eh, looks good.' You move by instinct alone, and your instinct is honestly… not bad? Right up until it is. The original, the classic, the chaos we all started in.",
      best: "Small, fast, low-stakes changes where momentum beats process.",
      watch: "Feel is not a spec and it is not a test. It just feels like one.",
      tips: [
        "Graduate one habit at a time: start by running the app before you call anything done.",
        "Add a single test to your highest-stakes change — vibes for prototypes, proof for anything real.",
        "Try plan mode on your next non-trivial task; keep the vibes for the small stuff."
      ]
    }
  };

  window.INSIGHTS = { AXES: AXES, QUESTIONS: QUESTIONS, TYPES: TYPES };
})();
