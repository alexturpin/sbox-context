# sbox-context

Keep this companion skill project-neutral. Put activation criteria and lookup order in `SKILL.md`, conditional advice in `references/` and adaptable templates in `assets/`. Leave game names, machine paths and project-specific policies out of defaults.

Delegate project creation, ordinary editor work, scene editing, compilation, hotload and publishing guidance to Facepunch's installed `sbox` skill. Inspect `sbox-cli --skill` and the relevant bundled references when updating that boundary. Preserve client configuration and disabled connections. Keep diagnostics read-only, check project identity before mutations and retain optional shared-editor locking.

Keep new game onboarding in `skills/sbox-init/`. Both skills share this checkout and can be installed through separate links. Validate both entry points and test project inspection on temporary fixtures. Keep reruns safe for existing projects.

Use Node built-ins. Discover references without writes and resolve project pins independently before shared resources. Sync only within an explicit reference or project root, never this checkout. Preserve source and API pins, provenance, fingerprints, local edits and rollback on failure. Keep downloaded content out of the skill.

After script changes run `node --test scripts/tests/*.test.js` and check relevant CLI behavior. Use fixtures and temporary directories for tests. For upstream discovery changes, check the official endpoint separately and report the scope. Validate skill frontmatter with the skill-creator validator when available.
