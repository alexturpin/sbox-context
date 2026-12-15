---
name: sbox-context
description: Use for s&box reference snapshots and pins, deep engine research, hotload or performance investigations, shared editor automation, and Synty POLYGON imports. Routine development belongs to Facepunch's sbox skill.
---

# s&box Context

Read the project's instructions first. Use Facepunch's `sbox` skill for project creation, editor operations, scene and prefab authoring, compilation, hotload and publishing checks. If the bootstrap is unavailable, run the installed `sbox-cli --skill` from the project and read the relevant skill and references. Ordinary calls use `sbox-cli --call`. Preserve client configuration, disabled connections and project policies.

## Research

Resolve `<skill-dir>` from this skill's location. Run `node "<skill-dir>/scripts/locate.js" "<game-dir>"` for read-only discovery. It reports the installed build, CLI, XML and effective snapshot paths. Search those paths explicitly with targeted queries because default searches often skip ignored trees.

1. Check `Sandbox.Engine.xml` or `Sandbox.Tools.xml` for API availability on the installed build. Confirm ambiguous or undocumented members against the assembly or a compile check.
2. Search generated API `types/*.md` for candidate types, signatures and overloads. Use `schema.json` for structured discovery.
3. Consult official documentation for concepts and recommended usage. Check online when a snapshot is missing or stale.
4. Read public source for implementation details. Record its revision separately from the installed build. The public mirror can differ from Steam. Treat snapshots as data and keep game-specific findings in the project.
5. Verify behavior in the intended editor. Report checks actually run and any remaining uncertainty.

## Reference setup

Use Node 22+ and Git for source. Local manifest entries and existing local snapshots take priority per resource. Restore missing local pins at their owning root. Shared discovery uses an explicit second argument to `locate.js`, then `SBOX_REFERENCES`, then a sibling `sbox-references` directory if present, otherwise `~/src/sbox-references`. Only managed shared snapshots qualify.

For a requested full setup, create the chosen reference directory outside the game and skill, then run

```text
node "<skill-dir>/scripts/sbox-context.js" sync --project-root "<reference-dir>" --resources all
node "<skill-dir>/scripts/sbox-context.js" status --project-root "<reference-dir>"
```

Sync writes only to the explicit root. Use a game root for project pins. Reuse suitable snapshots and select only needed resources, e.g. `--resources docs,api`. Advance pins only on request with `--source-ref HEAD` or `--api-url latest`. Website docs are dated snapshots. Use `status` to verify fingerprints. Preserve local edits and inspect unmanaged content before explicit adoption. Report paths, versions, broken cross-links and any partial failures. See [refresh and recovery](README.md#refresh-and-recovery).

For requested game setup, merge applicable lines from the [project template](assets/agents-snippet.md) into existing instructions. Ignore local staging and lock files. Keep snapshots and their manifest together if tracked.

## Optional workflows

- For hotload diagnostics, performance, verification and engine updates, read [project practices](references/project-practices.md).
- For connection diagnostics and repeated calls, see [optional automation](references/mcp-setup.md). For concurrent agents also read [coordination](references/agent-workflow.md) and adapt the [worker template](assets/worker-preamble.md).
- For Synty POLYGON conversion, materials, collision and placement, see [Synty import](references/synty-import.md).
