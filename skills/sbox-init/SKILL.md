---
name: sbox-init
description: Set up a newly created s&box game for development from a game concept. Use for “set up this new s&box game” or first-time project onboarding. Leave template creation, feature work and routine editor tasks to Facepunch's sbox skill.
---

# Set up a new s&box game

Use the user's concept and the current game folder. Read existing project instructions first. If the concept is missing and the project gives no useful clues, ask for a one-sentence pitch. A short pitch is enough. Both standard game templates can default to multiplayer, so use the pitch and project decisions to determine the intended player model.

## Confirm the target

1. Find the intended game root with one game `.sbproj`. If ambiguous, resolve the target before writing. If the user also requested project creation, follow Facepunch's template workflow first. Never handwrite a project file.
2. From that root, follow the official `sbox` skill. If the bootstrap is absent, use the engine guidance directly. Locate the CLI under `<engine>/bin/managed` using `FACEPUNCH_ENGINE` (including Windows user scope) or the Steam install. Read `sbox-cli --skill`, `sbox-cli --skill sbox-cli` and its project reference.
3. Attach with `sbox-cli --call editor_status`. Check the project root, active scene, unsaved work, Play and compiler state. Respect disabled connections and existing client settings. If the editor is unavailable, finish local setup and report which live checks remain.
4. Run `node "<sbox-init-dir>/scripts/inspect.mjs" .` with Node 22+. Resolve the skill directory from this file. The helper reports the companion checkout, project metadata and verified effective references. Preserve per-resource overrides, including missing pins. Report missing, unmanaged or modified resources. Leave snapshots and pins unchanged unless the user asks for a refresh.

## Prepare the project

- Inspect Git status and `git rev-parse --show-toplevel`. Run `git init` in the game root only when it is outside a repository. Respect parent repositories and worktrees. A permissions error is not evidence of an absent repository.
- Create or merge a concise `AGENTS.md` using `assets/agents-snippet.md` from the reported companion checkout. Name the game, describe its concept, and use the actual startup scene and project layout. Keep ordinary development with the official skill and research or coordinated automation with `sbox-context`. Describe what the editor authors and what belongs in code. Protect unrelated edits when saving or restarting.
- Tailor verification to the game. For multiplayer, document the intended authority model, validation of client requests, replication and host/client checks including late joins. Prefer host authority when unspecified for multiplayer. For generated worlds, record seeds, inputs and generator version, use stable ordering and compare repeat runs. For visual or input changes, check actual Play behavior. Leave irrelevant systems out.
- Merge missing entries from [the ignore template](assets/gitignore.txt) into `.gitignore`. Preserve custom rules, negations and tracked or submodule-managed references. For local overrides, adapt paths and keep snapshots and their manifest under the same tracking policy. Skip equivalent rules. Reruns should leave an already configured game unchanged.

## Verify and finish

Use the installed compile loop. Inspect `compile_status` and record a `read_console` cursor. Verify hotload by observing a real change in the same editor process. For a clean, idle editor with a successful baseline, follow the [temporary probe](references/hotload.md). Respect project locks and avoid disrupting Play, unsaved work or another writer. A successful baseline alone establishes compilation only.

Check the resulting files, ignore rules and Git status. Preserve the starter scene, gameplay, generated files and configuration. Setup alone never stages, commits, pushes or publishes anything. Report changes, Git root, reference versions and integrity, editor build, compile and hotload results, cleanup and remaining checks. Stop before implementing features.
