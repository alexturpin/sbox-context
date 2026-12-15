# Optional editor automation

For ordinary work use Facepunch's installed `sbox` skill and `sbox-cli --call` from the game directory. Preserve existing client settings and tool policies. A persistent connection is optional.

## Connection diagnostics

- `sbox-cli --skill-status` reports bootstrap installation. `--list` reports visible instances. If an expected editor is missing, check the desktop session, sandbox access and Project Settings → AI → Enable MCP Communication. Respect a disabled connection.
- Confirm the project root, scene, unsaved state, Play and compilation with `--call editor_status`. For a read-only diagnostic that checks the returned root, use `node "<skill-dir>/scripts/check-mcp.js" --project-root "<game>"`.
- Attach to the existing editor. Consult `sbox-cli --skill sbox-cli/references/protocol.md` before managing process lifetime. Disconnecting from an editor launched and owned by `--project` can lose unsaved work.

## Repeated calls and shared editors

Import `openEditor({ projectRoot })` from `scripts/editor.js` for several calls on one `sbox-cli --connect` session. Use `await editor.checkProject()`, `await editor.tool(name, args)` and `await editor.close()` in cleanup. For coordinated workers, agree on one client and lock path across all writers.

```text
node "<skill-dir>/scripts/editor-lock.js" take worker1 --project-root "<game>"
node "<skill-dir>/scripts/editor.js" status --project-root "<game>" --holder worker1
node "<skill-dir>/scripts/editor-lock.js" refresh worker1 --project-root "<game>"
node "<skill-dir>/scripts/editor-lock.js" release worker1 --project-root "<game>"
```

Use a unique holder per worker, supplied via `--holder` or `SBOX_EDITOR_LOCK_HOLDER`. Pass the same `--lock` path to both scripts for a custom lock. Locks are cooperative and expire after 15 minutes by default. Refresh during long operations and release in a finally block. Stop if ownership is lost. Inspect state before retrying any timed-out operation.

The wrapper conservatively treats tools outside the known read-only entry points as possible writes. It checks project identity before the first such call, honors a live lock and applies the project's optional tool policy. Pass complex JSON via `@args.json` and use `--out result.json` for large responses. Exit 2 indicates a tool error and 1 a client failure.

A generated-only project can opt into `{"requireLock":true,"deny":["save_scene"]}` in `sbox-editor.json` and reserve restarts for its coordinator. These are wrapper checks. Direct CLI calls, MCP clients and arbitrary C# can bypass them, so all participants must follow project policy. For mixed projects, document ownership per asset and save intentional authored edits while protecting unrelated work.
