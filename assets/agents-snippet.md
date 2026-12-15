## s&box development

Use Facepunch's `sbox` skill for normal development and publishing checks. Run the installed `sbox-cli` from this project. Confirm project, scene, dirty state, Play and compilation before editing. Save intended editor-authored changes and protect unrelated unsaved work. Change generated content at its source.

Use `sbox-context` for deeper research and shared editor automation. Run `node "<skill-dir>/scripts/locate.js" .` to find project pins and shared references. Check API availability against installed XML and verify behavior in the editor. Coordinate concurrent writers with a shared lock.

After code changes wait for hotload, inspect compiler diagnostics and new console output, then exercise the affected behavior. Use Play for runtime checks. Report what was verified and what remains.
