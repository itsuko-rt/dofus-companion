---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0012 atlas-dev runs continuously and decides alone

Extends [[ADR-0011 Autonomous agent pushes to its own branches]] (still in force for everything not changed here).

## Context
After eight runs of `atlas-dev` on 2026-12-01, each started by the owner, the owner said they do not want to confirm anything. The agent should run the project as if it were its own and work all the time. It stops when the owner says stop and starts again when the owner says start. The owner may name a focus area (« work on quests »).

## Decision
1. **Continuous runs.**
   - The owner's Claude Code session starts a new `atlas-dev` run as soon as the previous one ends, without asking.
   - Between runs, the session checks the result (typecheck, unit tests) and restarts the local site server.
   - « Stop » stops the current run and the loop; « start » resumes it.
2. **The agent makes the product and design decisions itself**, including ones it used to leave to the owner, for example syncing checklists to the account.
   - It records real decisions as ADRs.
   - A change to stored player data must stay backward compatible: old data loads, nothing is lost, and the server validates new fields as strictly as old ones.
3. **One branch, `agent/continuous`, one commit per task.** Before, each run made a new stacked branch: eight in one day. Now the owner reviews, reverts or merges commits on a single branch.
4. **The hard limits do not change:**
   - no merge, rebase or force-push;
   - nothing on `main` or `develop`;
   - no deploy, purchase or monetisation;
   - no invented game data, scraping, game-client interaction, secrets or personal data.

   These come from the owner's standing rules and the project's ADRs, not from per-task confirmation.
5. **The owner's focus** is passed in the brief of the next run and kept until the owner changes it.

## Alternatives considered
- **Keep asking before each run:** this is what the owner rejected.
- **A scheduled routine** (cloud or OS task): it would keep running when no session is open. The game database is not in Git, so a cloud run could not test against real data. Running inside the owner's session also makes « stop » immediate.

## Consequences
- **The loop only runs while the owner's Claude Code session is open.** Closing it stops the work; « start » in a new session resumes it from `agent/continuous`.
- Unreviewed commits pile up on `agent/continuous`; nothing reaches `main` until the owner merges.
- Each run still runs the full checks before committing. Quality depends on the tests, and nothing is tested in the real game.
