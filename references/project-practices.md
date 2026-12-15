# Investigating s&box behavior

Start with the installed `sbox` skill for routine work. Use these checks when a result is surprising or when planning a regression test. Older observations can vary by engine build. Follow the project's asset and automation policies.

## API and scene context

- Check installed XML first. A member missing from XML may be undocumented. Confirm overloads, static modifiers and defaults by inspecting the installed assembly or compiling a small example.
- Use `Editor.SceneEditorSession.Active?.Scene` for the edited scene and `Game.ActiveScene` for the runtime copy in Play. Check the mode explicitly. Many queries omit disabled objects. On builds with `GetAllObjects(bool enabled)`, passing `false` includes disabled subtrees and the root itself.
- Prefer dedicated editor tools. Read the installed `run-csharp.md` for trusted probes. A script can change live state without undo or a dirty flag. Guard it for the intended mode and keep compilation outside measurement windows.
- Check the active asset and unsaved state before editing and again before saving. Save intentional editor changes when expected. A dirty flag after opening a scene or leaving Play can be surprising. Investigate before discarding anything. Use editor camera captures where possible to avoid adding temporary objects.
- Change generated outputs through their inputs. Projects can reserve restarts for a coordinator or forbid saving generated scenes. Document the scope of each restriction. Before a needed restart, account for unsaved tabs, other users and running jobs. Recheck project identity after reconnecting.

## Hotload diagnostics

1. Capture a `read_console` cursor before editing. The buffer is shared and bounded. Read new entries with `since` and look in the installed logs if the buffer rolled over.
2. Coordinate multi-file changes to limit transient errors. Avoid hotloading during a timed run or queued validation because callbacks and state can survive or fail to remap. Reproduce from a known initial state when needed.
3. Follow the installed compile loop. Inspect each affected compiler's diagnostics, console delta and actual behavior. A failed build can leave old code running. A successful build can still log hotload or runtime access errors. Rediscover changed project tools and call them to check which version loaded.
4. Check live values after changing defaults, static state, ConVars, cached resources or serialized schemas. Set test inputs explicitly. Changes to shared resource instances may survive Play. Restore only the test's own changes.
5. Offline logic tests and builds against installed assemblies can isolate failures. Check relevant standalone branches separately. Exercise engine access rules, rendering, resources, input and networking in the actual target.

## Play and verification

- Agree on who controls Play. Stop sessions you started in a cleanup step. Protect existing sessions.
- Wait for the conditions the test needs, such as a loaded scene, lobby, local player and replicated object. Use a deadline and report which condition timed out. A responsive tool can coexist with a frozen viewport.
- Use a fixed-tick observer for physics. Delayed callbacks can skip ticks. Check actual movement as well as traces. Check viewport focus and text entry when testing input.
- Match view, resolution and aspect ratio for comparison captures. Report the build, inputs, observations, failures and remaining visual or gameplay checks. Preserve evidence of transient failures even after recovery.

## Scene Compile and performance

- For projects using Scene Compile, identify which baked generation Play or export loaded. Dirty scenes, stripped static objects and prefab changes can produce differences from the editor viewport. Coordinate writers with compilation and rebuild affected output when stale. Inspect old generations for export size and startup cost before considering cleanup.
- Discover `perf_overview` and relevant `perf_*` tools. Report CPU, GPU, memory and network separately. Allow GPU timings to warm up and flag missing samples. Use the profiler tools for scopes, allocations, spikes and comparisons.
- Compare equivalent workloads on the same build and hardware. Keep cold starts separate from warmed samples. Large tool responses and console logging can dominate measurements. Recheck baselines after engine updates.

## Networking and exports

- Exercise a host and at least one client. Check initial creation, late-join state, subsequent changes and disconnects separately. Test visibility and RPC recipients independently. Measure initial spawn traffic even when interest filtering is enabled.
- Keep editor tooling under `Editor/`. Check standalone compilation and runtime behavior for any development hooks in game code. An export may block editor calls, so coordinate use and watch output files.
- Follow the installed `sbox-publishing` skill for inclusion and size checks, including dynamically loaded assets. Smoke-test a cold export when distribution behavior matters.

## Windows automation

Windows PowerShell 5.1 can strip JSON quotes from native arguments and write a BOM with UTF-8. Use a modern shell, an argument array or the wrapper's `@args.json`. Distinguish a sandbox or desktop session that cannot see the editor pipe from a closed editor. Inspect results as well as process exit codes.

## Engine updates

Record the installed build and previous baseline. Review changed and removed features against project code and tooling. Reread the installed skills and check XML differences. Review snapshot provenance before advancing shared pins. Recheck connectivity, compilation, console and hotload, then repeat affected Play, networking, performance and export checks. Keep game-specific workarounds with their evidence and removal criteria in the project.
