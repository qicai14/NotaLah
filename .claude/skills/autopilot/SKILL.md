---
name: autopilot
description: Runs NotaLah work unattended until a stop time the user gives - a queue file, code tickets one at a time, safe defaults, decisions logged for review, a clean wrap-up at about 90% of the 5-hour usage window, the cache kept warm until the window resets, then automatic continuation, and a handover at the end. Use when the user asks to autopilot or to keep working while they are away.
---

# Autopilot

The user is away. Work the queue on safe defaults, never stop abruptly, and leave a trail they can review in minutes.

## Start
1. Run `date` and `get_usage`. Take the stop time and limits from the user's message.
2. Create or reuse `../run-logs/AUTOPILOT_<YYYY-MM-DD>.md` with: stop time, **Queue** (open GitHub issues labelled
   `ready-for-agent` with an agreed spec, in `docs/HANDOVER.md` order), **Log**, **Decisions made without you**,
   **Needs you** (keys, approvals, screenshots).
3. Before the user leaves, ask in one batch for every approval the queue needs. Say that `--go` unlocks both push
   and merge in cai, and that ticket sessions are told never to merge.
4. Schedule the stop: CronCreate one-shot at the stop time with "Autopilot stop: finish the step in hand, then run
   the Stop section of the autopilot skill".

## Rules
- Each code item is its own ticket session started with `/cai:ticket <n> --go` (only with that approval), using the
  `ship-feature` adapter; its brief repeats "never `--merge`". Code tickets run one at a time (one cai test gate per checkout);
  non-code items may run beside them when they share no files. If a session cannot invoke `/cai:ticket`, list the
  item under "Needs you".
- Concurrency: the kickoff's limit; default at most 2 sessions or subagents at once. Approvals given for one run
  cover that run only.
- No AskUserQuestion or plan mode. A choice that is the user's: take the safest reversible option, log it under
  "Decisions made without you" with the alternative. Critical or hard-to-reverse calls (scope cuts, schema
  deletes, paid services, secrets, deleting user files, force-push) wait in "Needs you"; skip to the next item.
- Never exceed a free tier, never add payment details, never touch the dev DB or the .docx (writer only), never
  print `.env`.
- Ticket sessions stop at an open PR; the orchestrator merges it only when CI is green and the Sonnet reviewer has no blockers.
- Append one line to the Log per finished step (time, item, PR, result).

## Usage window (always)
- Check `get_usage` after every merged item and before starting a new one.
- **At about 90% of the 5-hour window:** start nothing new (quality over speed: pace the work to end near the reset). Tell running agents to commit a clean stopping point and push.
  Update the Log and `HANDOVER.md`. Note the reset time from `get_usage`.
- **Keep the cache warm until the reset:** the user's `cache-tax-plus` mod does this (`/keepwarm`, set to `always`):
  after 50 idle minutes it sends one invisible cache-read ping. Do not schedule pings of your own; they would double
  the cost and add visible turns. At start, check `~/.claude/plugins/store/cache-tax-plus_local-mods-*.json`: the
  `deadline:<this session id>` must be later than the stop time and `guard` must be `warn` (in `refuse` mode the
  guard drops the resume prompt once). If either is wrong, put "run `/keepwarm <hours>` / `/cache-tax guard warn`"
  under "Needs you" and tell the user before they leave. The pings spend from what is left of the window.
- **Resume:** CronCreate one-shot a few minutes after the reset with "Autopilot resume: read
  ../run-logs/AUTOPILOT_<date>.md and continue the queue". If the cache still went cold, just continue.
- **Across sessions:** a new scheduled task (`create_scheduled_task`) starts without the owner's Auto permission mode,
  so it stalls on the first prompt. Continue through tasks the owner pre-created and set to Auto: re-time the next one
  with `update_scheduled_task`, and disable the rest when the queue is done.

## Stop
At the stop time, or when the queue is empty or every item is blocked:
1. Finish the step in hand and run the `handover` skill.
2. Clean up: stop background tasks, Monitors and dev servers, close browsers, free ports 4000 and 5173, remove this run's
   own merged worktrees, test DBs and branches (the `ship-feature` skill's last section), leave Docker Postgres up.
3. Delete every autopilot cron job (CronList, CronDelete).
4. End with the five-field report (objective met, evidence, not verified, deferrals as issues, next prompt) and the
   "Needs you" list.
