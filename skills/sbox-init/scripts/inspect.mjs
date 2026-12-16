import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { assertNoLinks, fingerprint } from "../../../scripts/common.js"
import { isEntryPoint } from "../../../scripts/entry.js"
import { locate } from "../../../scripts/locate.js"

// Resolve from the module so a separate skill junction still finds its companion.
const contextRoot = fileURLToPath(new URL("../../../", import.meta.url))

export async function inspectGame(directory, shared) {
  const root = await fs.realpath(directory)
  const projects = (await fs.readdir(root)).filter(name => name.toLowerCase().endsWith(".sbproj"))
  if (projects.length !== 1) throw new Error(`Expected one .sbproj in ${root}, found ${projects.length}`)
  const file = path.join(root, projects[0])
  await assertNoLinks(root, file)
  const project = JSON.parse((await fs.readFile(file, "utf8")).replace(/^\uFEFF/, ""))
  if (project.Type !== "game") throw new Error(`Expected a game project in ${file}`)

  const result = await locate(root, shared)
  for (const resource of Object.values(result.resources)) {
    if (resource.state !== "installed") continue
    const hash = await fingerprint(resource.resolvedPath)
    resource.state = hash.contentSha256 === resource.contentSha256 ? "verified" : "modified"
  }
  return {
    contextRoot,
    project: { file, title: project.Title, ident: project.Ident, startupScene: project.Metadata?.StartupScene },
    ...result,
  }
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.length !== 1 || args[0].startsWith("-")) {
    console.error("Usage: node inspect.mjs <game-directory>")
    process.exitCode = 1
  } else {
    inspectGame(args[0]).then(result => console.log(JSON.stringify(result, null, 2)))
      .catch(error => { console.error(error.message); process.exitCode = 1 })
  }
}
