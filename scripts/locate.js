import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { DEFAULT_PATHS, readManifest, resolvePaths, assertNoLinks, exists } from "./common.js"
import { findEngine } from "./engine.js"
import { isEntryPoint } from "./entry.js"

// Fast read-only discovery. Only status verifies every file's fingerprint.
export async function locate(project, shared = process.env.SBOX_REFERENCES, engine = findEngine(), home = os.homedir()) {
  const root = await fs.realpath(project)
  if (!(await fs.stat(root)).isDirectory()) throw new Error("Expected a project directory")
  const sibling = path.join(root, "..", "sbox-references")
  const cache = shared ? path.resolve(shared)
    : (await exists(sibling) ? sibling : path.join(home, "src", "sbox-references"))
  const resources = {}
  for (const [scope, folder] of [["project", root], ["shared", cache]]) {
    if (scope === "shared" && (Object.keys(DEFAULT_PATHS).every(name => resources[name]) || !(await exists(folder)))) break
    const base = await fs.realpath(folder)
    const manifest = await readManifest(base)
    const paths = resolvePaths(base, {}, manifest)
    for (const [name, target] of Object.entries(paths)) {
      if (resources[name]) continue
      const record = manifest.resources[name]
      if (!record && scope === "shared") continue
      await assertNoLinks(base, target)
      const present = await exists(target)
      if (!record && !present) continue
      if (present && !(await fs.stat(target)).isDirectory()) throw new Error("Expected directory: " + target)
      // Even an absent local pin takes precedence over a different shared revision.
      resources[name] = { ...record, scope, root: base, resolvedPath: target,
        state: !present ? "missing" : record ? "installed" : "unmanaged" }
    }
  }
  for (const name of Object.keys(DEFAULT_PATHS)) resources[name] ??= { state: "missing" }
  const version = engine && path.join(engine.dir, ".version")
  const build = version && await exists(version) ? (await fs.readFile(version, "utf8")).split(/\r?\n/)[0] : null
  return { projectRoot: root, sharedRoot: cache, engine: engine && { ...engine, build }, resources }
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2)
  const usage = "Usage: node locate.js <project-directory> [shared-directory]\nThe optional shared directory overrides SBOX_REFERENCES and automatic discovery."
  if (args.includes("--help") || args.includes("-h")) {
    console.log(usage)
  } else if (args.length < 1 || args.length > 2 || args.some(arg => arg.startsWith("-"))) {
    console.error(usage)
    process.exitCode = 1
  } else {
    locate(args[0], args[1])
      .then(result => console.log(JSON.stringify(result, null, 2)))
      .catch(error => { console.error(error.message); process.exitCode = 1 })
  }
}
