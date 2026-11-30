---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0011 Autonomous agent pushes to its own branches

## Context
The owner wants a Claude Code agent that works on the project alone: it looks for things to fix or update and for features useful to DOFUS players, builds them, and commits and pushes them by itself. Until now `CLAUDE.md` said to commit or push only when the owner asks, and the owner's standing rules forbid merging into `main`, deploying, and spending money.

## Decision
1. **An agent definition, `.claude/agents/atlas-dev.md`**, named `atlas-dev`. Each run:
   - reads the project's status notes;
   - picks **one** task, in a fixed order: broken check, described debt item, planned roadmap item, then a player-facing improvement the game data supports;
   - builds and tests it;
   - documents it as `CLAUDE.md` requires.
2. **It may commit and push without asking**, but only to a branch it creates in that run, named `agent/YYYY-MM-DD-<slug>`, based on the branch with the newest work.
3. **It never merges, rebases, force-pushes, opens pull requests, deploys, adds dependencies or paid services, or touches `main` and `develop`.** Merging stays the owner's.
4. **All the project's hard rules still apply:**
   - game data only from the game files;
   - no scraping, and no use of DofusDB data;
   - no interaction with the game client;
   - no secrets or personal data.
5. **Nothing is committed if a check fails.** Every run reports what it did, its tests, and what it did not check.

`CLAUDE.md` names this as the one exception to « commit or push only when the owner asks ».

## Alternatives considered
- **An agent that only proposes changes, with the owner committing them:** safer, but not what the owner asked for.
- **Pushing straight to the work branches:** it would mix unreviewed changes into the owner's branches and make them hard to drop. Separate `agent/*` branches can be reviewed, merged or deleted one by one.
- **A scheduled cloud routine:** possible later. The game database (`data/`) is not in Git, so tests that need it would skip in the cloud.

## Consequences
- The owner reviews `agent/*` branches and merges the ones they want. Unmerged agent branches pile up if nobody reviews them.
- A run's quality depends on the tests: the agent cannot test anything in the real game.
- **Not run yet:** the agent definition was written on 2026-12-01; no run has happened.
