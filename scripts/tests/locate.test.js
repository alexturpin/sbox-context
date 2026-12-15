import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { locate } from "../locate.js"
import { main } from "../sbox-context.js"

async function fixture(t) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "sbox-discovery-"))
  t.after(() => fs.rm(parent, { force: true, recursive: true }))
  const game = path.join(parent, "game")
  const cache = path.join(parent, "sbox-references")
  await fs.mkdir(game)
  return { game, cache }
}

async function install(root, resource) {
  await fs.mkdir(root, { recursive: true })
  await main(["sync", "--project-root", root, "--resources", resource, "--" + resource + "-dir", "custom-" + resource],
    { [resource]: async stage => {
      await fs.writeFile(path.join(stage, "data"), "example")
      return { selection: "fixture" }
    } })
}

test("discovery does not create a cache or game files", async t => {
  const { game, cache } = await fixture(t)
  assert.equal((await locate(game, "", null, game)).resources.source.state, "missing")
  assert.deepEqual(await fs.readdir(game), [])
  await assert.rejects(fs.stat(cache), { code: "ENOENT" })
})

test("project pins win individually, including missing pinned directories", async t => {
  const { game, cache } = await fixture(t)
  await install(cache, "docs")
  await install(cache, "source")
  await install(game, "docs")
  const result = await locate(game, "", null)
  assert.equal(result.resources.docs.scope, "project")
  assert.equal(result.resources.source.scope, "shared")
  assert.equal(result.resources.source.resolvedPath, path.join(await fs.realpath(cache), "custom-source"))
  await fs.rename(path.join(game, "custom-docs"), path.join(game, "old"))
  const missing = (await locate(game, cache, null)).resources.docs
  assert.equal(missing.state, "missing")
  assert.equal(missing.scope, "project")
  assert.equal(missing.selection, "fixture")
})

test("discovery falls back to the home reference root for games outside src", async t => {
  const { game, cache } = await fixture(t)
  const home = path.join(path.dirname(game), "home")
  const central = path.join(home, "src", "sbox-references")
  await install(central, "source")
  assert.equal((await locate(game, "", null, home)).resources.source.root, await fs.realpath(central))
  await install(cache, "source")
  assert.equal((await locate(game, "", null, home)).resources.source.root, await fs.realpath(cache))
})

test("CLI respects SBOX_REFERENCES and an explicit path wins over it", async t => {
  const { game, cache } = await fixture(t)
  const other = cache + "-other"
  await install(cache, "api")
  await install(other, "api")
  const script = fileURLToPath(new URL("../locate.js", import.meta.url))
  const discover = (...args) => JSON.parse(execFileSync(process.execPath, [script, game, ...args],
    { env: { ...process.env, SBOX_REFERENCES: other }, encoding: "utf8" }))
  assert.equal(discover().resources.api.root, await fs.realpath(other))
  assert.equal(discover(cache).resources.api.root, await fs.realpath(cache))
})

test("discovery ignores unmanaged shared directories and rejects an unsafe manifest", async t => {
  const { game, cache } = await fixture(t)
  await fs.mkdir(path.join(cache, "docs/sbox-api"), { recursive: true })
  assert.equal((await locate(game, cache, null)).resources.api.state, "missing")
  await install(game, "api")
  const file = path.join(game, "sbox-context.lock.json")
  const manifest = JSON.parse(await fs.readFile(file, "utf8"))
  manifest.resources.api.path = "../outside"
  await fs.writeFile(file, JSON.stringify(manifest))
  await assert.rejects(locate(game, cache, null), /strictly inside/)
})

test("explicit cache, untracked local overrides and installed build", async t => {
  const { game, cache } = await fixture(t)
  const other = cache + "-other"
  await install(other, "api")
  await fs.writeFile(path.join(game, ".version"), "26.12.14\r\nextra")
  const result = await locate(game, other, { dir: game })
  assert.equal(result.engine.build, "26.12.14")
  assert.equal(result.resources.api.scope, "shared")
  await fs.mkdir(path.join(game, "docs/sbox-api"), { recursive: true })
  assert.equal((await locate(game, other, null)).resources.api.state, "unmanaged")
})
