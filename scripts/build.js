#!/usr/bin/env node
/*
 * Build script: copies app/ to dist/ and stamps the version and build identifier.
 *
 *   APP_VERSION  comes from package.json ("version")
 *   BUILD_ID     set by GitHub Actions, e.g. "42-a1b2c3d" (run number + short commit)
 *   BUILD_TIME   UTC time of the build
 *
 * Usage: node scripts/build.js            (local build, BUILD_ID = "local")
 *        BUILD_ID=42-a1b2c3d node scripts/build.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = path.join(root, "app");
const out = path.join(root, "dist");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

const version = pkg.version;
const buildId = (process.env.BUILD_ID || "local").replace(/[^A-Za-z0-9._-]/g, "");
const buildTime = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
const STAMPED = new Set(["index.html", "sw.js"]);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const name of fs.readdirSync(src)) {
  const from = path.join(src, name);
  if (!fs.statSync(from).isFile()) continue;
  if (STAMPED.has(name)) {
    const text = fs.readFileSync(from, "utf8")
      .replaceAll("__APP_VERSION__", version)
      .replaceAll("__BUILD_ID__", buildId)
      .replaceAll("__BUILD_TIME__", buildTime);
    fs.writeFileSync(path.join(out, name), text);
  } else {
    fs.copyFileSync(from, path.join(out, name));
  }
}

const info = { app: "sente", version, buildId, buildTime, commit: process.env.GITHUB_SHA || null };
fs.writeFileSync(path.join(out, "version.json"), JSON.stringify(info, null, 2) + "\n");
console.log(`Built Sente ${version} (build ${buildId}) into dist/`);
