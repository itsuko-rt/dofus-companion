---
type: session
date: 2026-12-01
---
# 2026-12-01 Autonomous atlas-dev agent

## What changed
- **`.claude/agents/atlas-dev.md`:** a Claude Code agent that works on the project alone.
  - One task per run, picked in this order: broken check, described debt item, planned roadmap item, then a player-facing improvement the game data supports.
  - It builds, tests and documents the task, then commits and pushes it to its own `agent/YYYY-MM-DD-<slug>` branch.
  - It never merges, deploys, adds dependencies, or touches `main` or `develop`.
- **`CLAUDE.md`:** the one exception to « commit or push only when the owner asks » is this agent, on its own branches.
- **Vault:** [[ADR-0011 Autonomous agent pushes to its own branches]], the ADR list, [[05 - DOCUMENTATION INDEX]], [[Operating Instructions]]. `docs/PROJECT_OVERVIEW.md`: the ADR in the decisions table.

## Why
The owner asked for an agent that looks for things to fix or update and for features useful to DOFUS players, and that commits and pushes by itself.

## Files affected
- **New:**
  - `.claude/agents/atlas-dev.md`;
  - [[ADR-0011 Autonomous agent pushes to its own branches]];
  - this note.
- **Changed:**
  - `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md`;
  - [[Architecture Decision Records]], [[05 - DOCUMENTATION INDEX]], [[Operating Instructions]], [[Session Summaries]].

## Tests performed and results
- `node scripts/check-knowledge.ts`: knowledge base OK (128 notes).
- **The agent has not run yet.** No site code changed, so the typecheck, unit and E2E tests were not rerun.

## Remaining issues
- **How it is started:** by name in a Claude Code session (« use atlas-dev »). It is not scheduled.
- Its branches pile up if nobody reviews them.
- It cannot test anything in the real game.

## Next recommended actions
1. **Owner:** start a first run and review the `agent/*` branch it pushes.
2. If the runs are good, consider a schedule.
