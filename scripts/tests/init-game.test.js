import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { fingerprint, run, synchronizeResource } from "../common.js"
import { inspectGame } from "../../skills/sbox-init/scripts/inspect.mjs"

const checkout = fileURLToPath(new URL("../../", import.meta.url))
const skill = path.join(checkout, "skills", "sbox-init")

async function fixture(t) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "sbox-init-"))
  t.after(() => fs.rm(parent, { recursive: true, force: true }))
  const game = path.join(parent, "test game")
  const shared = path.join(parent, "sbox-references")
  await fs.mkdir(game)
  await fs.mkdir(shared)
  const file = path.join(game, "test.sbproj")
  const project = { Type: "game", Ident: "test", Title: "Test Game", Metadata: { StartupScene: "scenes/start.scene" } }
  await fs.writeFile(file, "\uFEFF" + JSON.stringify(project))
  return { parent, game, shared, file }
}

function install(root, name) {
  return synchronizeResource(root, name, path.join(root, name + "-snapshot"), async stage => {
    await fs.writeFile(path.join(stage, "data"), "fixture")
    return { selection: "fixture" }
  })
}

test("setup checks only the selected references, preserves missing pins and leaves the game unchanged", async t => {
  const { game, shared } = await fixture(t)
  await install(shared, "docs")
  await install(shared, "api")
  await install(shared, "source")
  await install(game, "source")
  await fs.rename(path.join(game, "source-snapshot"), path.join(game, "moved"))
  await fs.appendFile(path.join(shared, "api-snapshot", "data"), "local edits")
  await fs.writeFile(path.join(game, "AGENTS.md"), "Existing rules")
  const before = await fingerprint(game)
  const { project, resources } = await inspectGame(game, shared)
  assert.equal(project.startupScene, "scenes/start.scene")
  assert.equal(resources.docs.state, "verified")
  assert.equal(resources.api.state, "modified")
  assert.equal(resources.source.scope, "project")
  assert.equal(resources.source.state, "missing")
  assert.deepEqual(await fingerprint(game), before)
})

test("the linked setup skill resolves its companion checkout and can inspect the same game twice", async t => {
  const { parent, game } = await fixture(t)
  const link = path.join(parent, "sbox-init")
  await fs.symlink(skill, link, process.platform === "win32" ? "junction" : "dir")
  const inspect = async () => JSON.parse(await run(process.execPath, [path.join(link, "scripts", "inspect.mjs"), game]))
  const first = await inspect()
  assert.equal(await fs.realpath(first.contextRoot), await fs.realpath(checkout))
  assert.equal(first.project.title, "Test Game")
  assert.deepEqual(await inspect(), first)
  assert.deepEqual(await fs.readdir(game), ["test.sbproj"])
})

test("setup refuses ambiguous projects, addons and empty directories", async t => {
  const { game, file, shared } = await fixture(t)
  await fs.writeFile(file, '{"Type":"addon"}')
  await assert.rejects(inspectGame(game, shared), /Expected a game project/)
  await fs.writeFile(path.join(game, "other.sbproj"), "{}")
  await assert.rejects(inspectGame(game, shared), /found 2/)
  await assert.rejects(inspectGame(shared, shared), /found 0/)
})

test("the ignore template hides local automation and snapshots but leaves game files visible", async t => {
  const { game } = await fixture(t)
  await run("git", ["init", "--quiet", game])
  await fs.copyFile(path.join(skill, "assets", "gitignore.txt"), path.join(game, ".gitignore"))
  const ignored = [".sbox-editor.lock", ".sbox-editor.lock.123.tmp", "sbox-context.lock.json",
    ".sbox-context-stage-test/file", ".sbox-context-update.lock", "docs/sbox-docs/index.md",
    "docs/sbox-api/schema.json", "reference/sbox-public/engine.cs"]
  const visible = ["AGENTS.md", "test.sbproj", "docs/design.md", "Editor/Tool.cs", "Assets/scenes/start.scene"]
  const result = await run("git", ["-C", game, "check-ignore", "--", ...ignored, ...visible])
  assert.deepEqual(result.split(/\r?\n/), ignored)
})
