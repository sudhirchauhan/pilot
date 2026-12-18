# Code Yatra · Episode 1 — Explore Ayodhya

Children explore a Ramayana-inspired city, help its residents and see how a sequence of instructions changes the world. The proposed pilot supports ages 6–16 and requires a live connection throughout play.

**Status** — Planning and repository structure only. There is no runnable application yet.

- [Project plan and next task](PROJECT.md)
- [Episode guide, v0.6](PRD.md)
- [Gameplay screenplay](SCREENPLAY.md)
- [Contributor instructions](AGENTS.md)
- [Engineering standards](.coding_rules/global-rules.md)
- [Integration API register](docs/sendesh_v2_specs.md)

## Repository map

| Directory | Responsibility |
| --- | --- |
| backend/ | Django apps, templates and static delivery |
| game/src/ | Browser simulation, accessible controls, rendering and local saves |
| game/content/ | Versioned district, quest and event definitions |
| game/tests/ | Deterministic engine and content tests |
| art/ | Camera profiles, role contracts, packs, rights records and tooling |
| tests/e2e/ | Browser journeys across the site and game |

## First development session

Read the M0 section of the plan. Start with the public episode page and a keyboard-accessible launch path. Add pinned dependencies, setup commands and test instructions with that first implementation. No Render credentials are required for development.
