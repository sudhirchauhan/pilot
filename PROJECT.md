# Explore Ayodhya · Project plan

**Current state** — M2 web pilot implemented against [PRD v0.5](PRD.md). Online-only play is required. Independent art and cultural review, device profiling and playtests are pending.

## Product review

The first test of the idea is whether a child can predict what a flower instruction will do, see it happen and recover when a colour changes. Build that interaction before expanding the city. A network failure must never look like a learning challenge or consume a change allowance.

The draft names three editors and four learning bands. Treat Hybrid as a visual preset with editable values. Follow EP1-06 for now. Exploration stays open after greeting or skip, while the finale invitation requires two distinct participation quests and successful program evidence in at least one. M1 follows the explicit EP1-06 criterion pending product review.

## Proposed architecture

| Part | Choice and rationale |
| --- | --- |
| Web | One Django 5.2 LTS service on Render. Server-render the public episode page with metadata and a launch route. Use Datastar for page fragments where needed. Keep game frames out of the server request cycle. |
| Connection | Django issues a short-lived play confirmation through a same-origin, uncached request. Start with a 15-second validity window and check every 5 seconds during play. Pause immediately on detected loss or expiry. Validate the interval on slow connections. |
| Game | Bundle scoped TypeScript with Vite. Use PixiJS for depth-sorted 2.5D sprites and semantic HTML for controls, status and editor access. Keep simulation independent of the renderer and clock. |
| State | IndexedDB transactions store versioned checkpoints, action IDs and rewards together. Keep drafts separate. Guest saves avoid server collection of child content. Clearing browser data loses saves. No account database or cross-device sync in P0. |
| Content | Validate authored JSON against schemas at build time. Fix district connections and vary only approved parameters. Record seed and template version for replay. Reject unreachable or unsolvable variants and fall back to a known valid one. |
| Verification | Django tests for views and security, Vitest for deterministic state transitions and Playwright for public SEO, accessibility, guest journeys and service interruptions. |

The connection check enforces the intended browser experience. It cannot prevent a modified client from bypassing it. Revisit server-authoritative simulation if competitive or shared state is introduced. Never treat a client reward as proof for an external system.

### One action from input to save

1. Normalize direct interaction, blocks or text to allowlisted actions. Parse the Python subset without eval, imports or host access. Start with 100 actions, 50 loop iterations and a time limit.
2. Check connection freshness, target capabilities and resources. Preview on a copy. Validate again before committing a live action.
3. Write the outcome and reward ledger atomically. If the write fails, pause and explain recovery. Animate committed events only. A skipped animation cannot grant a second reward.
4. At eligible boundaries, apply at most one opted-in change per activity. U0 stays stable. U1 waits for confirmation. U2 permits a surprise within selected categories. Always offer an accessible alternative and restore.

## Milestones and exit evidence

### M0 · Gate and avenue

**Verified** — Django episode page and guest launch. Chromium covers metadata, keyboard launch, offline denial on a loaded page, stale responses, timeout, service failure, explicit resume and exit. See [setup and tests](README.md).

**Implemented and tested** — Text-based gate and avenue navigation, inspection, greeting or skip, direct planting, preview, step, run, optional U1 stock change, decline and restore. Browser tests cover disconnect between steps and same-browser reload. The prototype uses localStorage and atomic runs.

**Superseded in M1** — IndexedDB checkpoints replace the original localStorage save. See the [original art ledger](THIRD_PARTY_ASSETS.md) for pack details.

### M1 · Complete the episode

**Implemented** — Five districts, four templates, 12 authored variants, map, journal, Home and opt-in U0–U2 settings. The shared simulation drives object controls and visual programs. Both packs use the same sprite rig, role contract and camera. The art is stylized and the walk path uses two facings. ART-01, ART-06 and ART-09 still need visual and device review.

**Verified locally** — [Setup and commands](README.md) cover deterministic goals and recoveries, service failure, explicit resume, guest reload and the three B08 routes through Finish. The builder path runs with the alternate pack and verifies a single flower receipt and copied design. This is engineering evidence, not user testing.

### M2 · Equivalent programming modes

**Implemented** — Blocks with editable parameters and an optional Python view, Forgiving with confirmed repairs, and restricted Python with line and iteration feedback. All three use the same action dispatcher. The worker accepts only the [documented language](README.md#write-the-same-program-three-ways). Raw drafts are stored separately from the guest checkpoint. Changing an already executed step requires a deliberate choice.

**Verification** — Edition 1 uses seeds 0–2. The [editor tests](game/tests/language.test.ts) compare action lists, events, previews and final states, including 81 editor, level, change and seed combinations. The [browser journeys](tests/e2e/episode.spec.ts) cover draft recovery, M1 saves, a conflicting tab write, worker timeout, mobile controls and editing after a blocked path. Physical keyboards, on-screen keyboards and screen readers on the target tablets still need device review.

**Next task** — Agree on baseline devices and reviewers for M3. Check accessibility, art, cultural context and comprehension with the reviewers before supervised pilot sessions.

### M3 · Inclusive pilot

Verify EP1-01–10 and ART-01–10 on agreed devices. Track EP1-11–12 separately as desirable. Test silent play, reduced motion, calm controls, touch and keyboard from M0 onward. Record cultural and accessibility review before supervised sessions. Obtain guardian consent and child assent. Observe comprehension, help use and recovery, including UC-11, without clinical scoring.

## Decisions before production

- Choose the lowest supported tablet and browser, camera angle, art finish and named art and cultural reviewers. The source catalogue does not establish redistribution rights. Budget original work for missing clothing and architecture.
- Confirm the independent explorer and literary boundaries. Mark invented activities in the journal. Confirm the learning balance and invitation rule before finalizing progression.
- Confirm same-browser saves and shared-device privacy messaging. Monitor service availability, p95 latency and failures with request IDs. Exclude editor text, aliases and child behavior from service logs.
