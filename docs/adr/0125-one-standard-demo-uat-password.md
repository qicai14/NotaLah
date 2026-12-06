# 0125 - One standard demo and UAT password (7 Dec 2026, extends 0124)

- **Context:** the demo, the UAT round and the local e2e run each needed a password, and the e2e config did not read
  the root env file (#229, fixed in #230). ADR 0124 already seeds Render with a throwaway password.
- **Decision (owner, 7 Dec):** "Yes fix it. Lets just standardise all password to […]" (value omitted). Use one standard demo and UAT password, set only as `UAT_PASSWORD` in the root env file.
  It is never written in the repo. The public per-role defaults stay for CI and fresh clones. Since #230 the e2e config
  loads the root env file, so the same value covers demo, UAT and local e2e.
- **Exceptions:** on the admin the owner said: "It will not let me change if i try to standardise it … As that is not
  12 char, and doesnt have Uppercase letter." The Render admin keeps a separate, stronger password, because `admin:create` requires 12 or more
  characters with upper case, lower case and a digit. The Render expert and test-lecturer accounts keep their own
  passwords, because the app has no change-password screen.
- **Alternatives:** a different password per role (more to remember, no gain for a local demo); a password in the repo
  (rejected).
- **Consequences:** a stale `UAT_PASSWORD` in the shell overrides the env file; remove it before a run.
- **Reversibility:** High: change the value in the env file and run `demo:reset`.
