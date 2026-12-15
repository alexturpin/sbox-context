# Shared editor assignment

Use this template only for coordinated tasks. Fill in the fields before dispatch.

- Project and scene — `<project root>`, `<asset path>`
- Owner and unique lock holder — `<holder>`
- Deliverable and writable paths — `<scope>`
- Play, save and restart permissions — `<project policy>`
- Checks, measurements and scratch folder — `<verification>`

Use the agreed client and shared lock for editor work, including changes that trigger compilation. Take the lock with `node "<skill-dir>/scripts/editor-lock.js" take <holder> --project-root "<project root>"`. Pass the same root and `--holder <holder>` to `editor.js`. Confirm project, scene, dirty state, Play and compiler status first.

Refresh the lock during long operations. Stop if you lose ownership. Protect unrelated work and inspect the current state before retrying a timed-out change. Stop only your own jobs and release the lock in a finally block with `editor-lock.js release <holder> --project-root "<project root>"`.

Keep changes inside the assignment. Leave Git operations to the coordinator unless assigned. Report files changed, commands and results, evidence paths, decisions, failures and open checks.
