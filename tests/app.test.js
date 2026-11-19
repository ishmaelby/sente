// Build and structure tests: run the build, then check the output is deployable.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

test.before(() => {
  execFileSync(process.execPath, [path.join(root, "scripts", "build.js")], {
    env: { ...process.env, BUILD_ID: "test-1" }, stdio: "pipe"
  });
});

const read = f => fs.readFileSync(path.join(dist, f), "utf8");

test("build stamps the version and build identifier", () => {
  const html = read("index.html");
  assert.ok(!html.includes("__APP_VERSION__") && !html.includes("__BUILD_ID__"), "no placeholders left");
  assert.ok(html.includes(`<meta name="app-version" content="${pkg.version}">`));
  const info = JSON.parse(read("version.json"));
  assert.equal(info.version, pkg.version);
  assert.equal(info.buildId, "test-1");
});

test("app has the four main sections and responsive layout", () => {
  const html = read("index.html");
  for (const tab of ["overview", "expenses", "budgets", "data"]) {
    assert.ok(html.includes(`data-tab="${tab}"`), `tab button ${tab}`);
    assert.ok(html.includes(`id="tab-${tab}"`), `tab panel ${tab}`);
  }
  assert.ok(html.includes('name="viewport"'), "viewport meta for phones");
  assert.ok(/@media \(max-width:\s*\d+px\)/.test(html), "responsive CSS breakpoints");
  assert.ok(html.includes('<script src="sente-core.js"></script>'));
});

test("installable on phones: manifest and icons are valid", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.short_name, "Sente");
  assert.equal(m.display, "standalone");
  const sizes = m.icons.map(i => i.sizes);
  assert.ok(sizes.includes("192x192") && sizes.includes("512x512"));
  for (const icon of m.icons) assert.ok(fs.existsSync(path.join(dist, icon.src)), `${icon.src} exists`);
});

test("service worker caches files that exist and uses a per-build cache", () => {
  const sw = read("sw.js");
  assert.ok(sw.includes('const CACHE = "sente-test-1"'));
  const files = JSON.parse(sw.match(/const FILES = (\[[^\]]+\])/)[1]);
  for (const f of files) {
    if (f === "./") continue;
    assert.ok(fs.existsSync(path.join(dist, f)), `${f} is in dist/`);
  }
});
