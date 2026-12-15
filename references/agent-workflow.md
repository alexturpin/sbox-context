# Coordinating agents on a shared s&box editor

Use this workflow when several tasks share one live editor. Ordinary single-agent work follows Facepunch's skill. Adapt the [worker template](../assets/worker-preamble.md) to the project's ownership rules.

## Before dispatch

- Have one coordinator assign distinct files and unique lock holders. State the deliverable, project, scene, allowed edits, Play access, verification, evidence location and who may save, restart or commit.
- Schedule one editor writer at a time. A file change in a watched tree can trigger hotload or asset compilation without an editor call. Include those changes in the reservation. Use isolated checkouts or unwatched scratch space for concurrent builds.
- Share one lock path and [scripted client](mcp-setup.md) across all writers. Separate checkouts need the same absolute lock path when driving one editor. Confirm tool names and schemas after hotloads.

## During the task

1. Take the lock and check the active project, scene, unsaved work, Play and compile state. Record the console cursor and relevant baseline.
2. Keep the lock through related changes, compilation, measurements and cleanup. Refresh it during long operations. Avoid logging large listings while profiling.
3. On timeout, check whether the action completed before retrying. If ownership was lost, stop issuing changes and coordinate recovery. An expired lock alone does not prove the previous operation stopped.
4. Stop only your own Play session or jobs. Preserve unrelated work, record any incomplete bake or export, and release your lock in a finally block.

## Review and recovery

The coordinator should inspect the actual diff and raw measurements, resolve conflicting changes and repeat integrated checks in the intended editor. Stage only reviewed files when authorized. Keep large captures and raw logs in ignored scratch space. Record commands, inputs and the revision that produced evidence.

For interrupted tasks, establish what is still running, check scene state and recover from the last verified step. Follow the project's restart policy and protect unsaved tabs. Recheck affected runtime and performance results after recovery or an [engine update](project-practices.md#engine-updates).
