# Working in pilot

Read PROJECT.md for current progress and PRD.md for the relevant acceptance IDs. Treat proposed choices as provisional. Check the current checkout and preserve unrelated work. Work directly on master for this repository. Check the branch before editing.

Read .coding_rules/global-rules.md and the numbered rules in .coding_rules/. For Django also read .coding_rules/backend/django.md. Keep product planning at the root and reserve docs/ for API specifications.

## Project conventions

- Deliver one small, testable journey at a time. Keep Django domain logic in services and selectors. Keep game rules in game/src/ and authored data in game/content/.
- Use semantic HTML for controls and feedback. Give keyboard and tap input the same actions. Preserve U0, skip, restore and reduced motion when adding content.
- Resolve direct actions and programs through one deterministic simulation. Rendering consumes its events. Never execute player text as host code.
- Keep saves on device. Require explicit consent for remote speech or text processing. Never retain raw turns. Maintain English and Hindi parity, physical 3D interactions, and online-only play even during AI fallback. Never include credentials in bundles, logs or commits. Require per-file rights evidence before bundling art.
- Record contract changes in docs/sendesh_v2_specs.md. The filename comes from the supplied path rules. No Sendesh integration is planned.

## Verification and handoff

For documentation, check local links and review the diff. As code lands, document exact commands in README.md. Run the affected simulation tests, Django integration and migration checks, and browser journeys including disconnect and resume. Report unrun checks and reproduce failures with seed and content version. Update PROJECT.md with verified progress and the next task when a milestone changes.
