/**
 * Unit-style checks for the request gate. No vitest.
 * Run from package/: node scripts/check-middleware.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const loaded = new Map();

function loadTs(relPath) {
  const file = path.join(root, relPath);
  if (loaded.has(file)) return loaded.get(file);
  const source = fs.readFileSync(file, "utf8");
  const out = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: file,
  }).outputText;
  const mod = { exports: {} };
  loaded.set(file, mod);
  const localRequire = createRequire(file);
  const runner = new Function("exports", "require", "module", "__filename", "__dirname", out);
  runner(
    mod.exports,
    (id) => {
      if (id.startsWith("@/")) {
        return loadTs(path.join("src", `${id.slice(2)}.ts`)).exports;
      }
      if (id.startsWith(".")) {
        const abs = path.resolve(path.dirname(file), id);
        const tsFile = abs.endsWith(".ts") ? abs : `${abs}.ts`;
        return loadTs(path.relative(root, tsFile)).exports;
      }
      return localRequire(id);
    },
    mod,
    file,
    path.dirname(file),
  );
  return mod;
}

const { resolveMiddlewareAction, shouldReadAuthToken } = loadTs("src/lib/middleware-gate.ts").exports;
const { isKnownStaticPath } = loadTs("src/lib/known-static-paths.ts").exports;

const { getMiddlewareMatchers } = require("next/dist/build/analysis/get-page-static-info");
const { getMiddlewareRouteMatcher } = require("next/dist/shared/lib/router/utils/middleware-route-matcher");

const middlewareSource = fs.readFileSync(path.join(root, "src/middleware.ts"), "utf8");
const matcherBlock = middlewareSource.match(/matcher:\s*\[([\s\S]*?)\]/);
assert.ok(matcherBlock, "middleware config.matcher array was not found");
const patterns = [...matcherBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);

assert.deepEqual(patterns, [
  "/signup",
  "/forgot-password",
  "/blog",
  "/blog/:path*",
  "/blogs",
  "/blogs/:path*",
]);

const matches = getMiddlewareRouteMatcher(
  getMiddlewareMatchers(patterns, { basePath: "", i18n: null }),
);

assert.equal(matches("/"), false, "/ must not be matched");
assert.equal(matches("/blogs/x"), true);
assert.equal(matches("/blog"), true);
assert.equal(matches("/signup"), true);
assert.equal(matches("/Blogs"), false, "canonical /Blogs must fall through");
assert.equal(matches("/Blogs/asset-protection-for-entrepreneurs"), false);
assert.equal(matches("/about-us"), false);

const blogsPost = resolveMiddlewareAction("/blogs/x", "", false);
assert.equal(blogsPost.type, "blog");
assert.equal(blogsPost.status, 301);
assert.equal(blogsPost.location, "https://creditoracademy.com/Blogs/x");

const blogIndex = resolveMiddlewareAction("/blog", "", false);
assert.equal(blogIndex.type, "blog");
assert.equal(blogIndex.status, 301);
assert.equal(blogIndex.location, "https://creditoracademy.com/Blogs");

const blogQuery = resolveMiddlewareAction("/blogs/x", "?utm=1", false);
assert.equal(blogQuery.location, "https://creditoracademy.com/Blogs/x?utm=1");

const signup = resolveMiddlewareAction("/signup", "", true);
assert.equal(signup.type, "auth");
assert.equal(signup.pathname, "/");

const forgot = resolveMiddlewareAction("/forgot-password", "", true);
assert.equal(forgot.type, "auth");
assert.equal(forgot.pathname, "/");

assert.equal(resolveMiddlewareAction("/signup", "", false).type, "next");
assert.equal(resolveMiddlewareAction("/", "", true).type, "next");
assert.equal(resolveMiddlewareAction("/Blogs", "", false).type, "next");

assert.equal(shouldReadAuthToken("/"), false);
assert.equal(shouldReadAuthToken("/Blogs"), false);
assert.equal(shouldReadAuthToken("/blog"), false);
assert.equal(shouldReadAuthToken("/signup"), true);
assert.equal(shouldReadAuthToken("/forgot-password"), true);
assert.match(
  middlewareSource,
  /shouldReadAuthToken\(url\.pathname\)\s*\?\s*Boolean\(await getToken/,
);

assert.equal(isKnownStaticPath("/Blogs/asset-protection-for-entrepreneurs"), true);
assert.equal(isKnownStaticPath("/about-us/"), true);
assert.equal(isKnownStaticPath("/"), true);
assert.equal(isKnownStaticPath("/services/course-cataloges"), true);
assert.equal(isKnownStaticPath("/this-page-does-not-exist"), false);

console.log("middleware checks passed");
