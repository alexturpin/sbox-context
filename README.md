# sbox-context

A companion to Facepunch's `sbox` skill for Codex and Claude Code. It provides searchable engine references, troubleshooting notes, optional shared-editor automation and Synty import guidance.

Install the official skill through Preferences → AI Agents. Link this checkout as `sbox-context` in the agent's skills directory. The official skill reads guidance from the installed engine. Follow it for project creation, editor and scene work, compilation, hotload and publishing checks. Ordinary editor calls use `sbox-cli --call` from the game folder. No persistent MCP configuration is required.

## Set up a new game

Link this checkout's [skills/sbox-init](skills/sbox-init/SKILL.md) directory as a sibling of the installed `sbox-context` skill, named `sbox-init`. Both links use the same checkout. Create a game from a Facepunch template, leave its editor open and start a chat in the game folder.

> Set up this new s&box game. It's a co-op puzzle game where two players operate a lighthouse.

Use `$sbox-init` in Codex or `/sbox-init` in Claude Code followed by the concept for an explicit invocation. The [setup workflow](skills/sbox-init/SKILL.md) adapts `AGENTS.md` and `.gitignore`, initializes local Git if needed, verifies existing references and checks compilation and hotload when safe. It leaves gameplay, scenes, client settings and remotes alone. The temporary editor probe is removed after verification.

## Shared references

From this checkout with Node 22+ and Git, use PowerShell to create a shared root and fetch all three snapshots. Substitute your game directory for `../my-game`.

```powershell
$cache = if ($env:SBOX_REFERENCES) { $env:SBOX_REFERENCES } else { Join-Path $HOME 'src/sbox-references' }
New-Item -ItemType Directory -Force -Path $cache | Out-Null
node scripts/sbox-context.js sync --project-root $cache --resources all
node scripts/locate.js ../my-game
node scripts/sbox-context.js status --project-root $cache
```

No npm packages are required. Git is needed only for source. Snapshots can be searched without an installed engine.

| Question | Where to look |
| --- | --- |
| Is this API available here? | Installed `Sandbox.Engine.xml` and `Sandbox.Tools.xml`, then a compile check |
| Which types might help? | Generated `docs/sbox-api/types/` and `docs/sbox-api/schema.json` |
| How is it intended to work? | Official docs in `docs/sbox-docs/` |
| How is it implemented at a particular revision? | `reference/sbox-public/`, a shallow snapshot without Git metadata |
| What happens in this build? | A focused live editor experiment |

`locate.js <game> [shared-root]` checks each resource independently. Local entries in `sbox-context.lock.json` win, including custom paths and missing pins. Existing default directories without an entry count as unmanaged local overrides. A game can pin its own source while sharing docs and API.

For the shared root, an explicit argument wins over `SBOX_REFERENCES`. Otherwise discovery tries the game's sibling `sbox-references` directory and falls back to `~/src/sbox-references` if absent. Shared resources require a manifest entry. Discovery reads metadata only. Run `status` on each owning root to verify SHA-256 fingerprints. Both `status` and `sync` always target the explicit root.

## Refresh and recovery

- Existing projects need no migration. Use the game as `--project-root` for project pins. To migrate, populate and verify the shared root independently and preserve local work before retiring local snapshots and their manifest together.
- Sync defaults to `docs,api`. Limit a refresh with `--resources source` or another comma-separated subset. Pass `--source-ref <commit-or-tag-or-branch>` or `--api-url <official-schema-json-url>` to select specific versions. Future syncs reuse the recorded commit and URL. Explicitly advance with `--source-ref HEAD` or `--api-url latest`. Coordinate shared updates with other users.
- Website docs have a fetch date and hash. Every page in the documentation index is required. Extra cross-links returning 404 remain online links and appear under `missingCrossLinks` in the manifest. Other download errors fail the resource.
- Keep snapshots and `sbox-context.lock.json` together in version control or ignore both. Ignore `.sbox-context-stage-*/`, `.sbox-context-update.lock` and any `.sbox-editor.lock`. Leave submodule-managed source out of sync.
- Each resource stages and publishes independently. On failure check `status` and retry the affected resource. Close watchers blocking Windows renames. After a crash inspect retained staging and confirm no updater is active before clearing a stale lock. Inspect and back up unmanaged files before explicit `--adopt`. Managed local edits block refresh.
- Run `node scripts/sbox-context.js --help` for custom relative paths and request timing. Keep resource paths disjoint and inside their root.

## Editor and maintenance

Use the [optional client](references/mcp-setup.md) for repeated calls or [coordinated agents](references/agent-workflow.md). Adapt the [project template](assets/agents-snippet.md) to local authoring and verification policies. See [project practices](references/project-practices.md) for diagnosis and [Synty imports](references/synty-import.md) for asset conversion.

Run `node --test scripts/tests/*.test.js` for offline fixtures. Live editor and upstream checks are separate.
