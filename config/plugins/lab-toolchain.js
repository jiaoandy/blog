const fs = require("node:fs");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");
const { createGzip } = require("node:zlib");

const compiler = path.dirname(require.resolve("@yowasp/clang"));
const wasi = path.dirname(require.resolve("@bjorn3/browser_wasi_shim"));
const { version } = require(path.join(compiler, "../package.json"));
const { version: wasiVersion } = require(path.join(wasi, "../package.json"));
const clangDirectory = `clang-${version}`;
const cache = path.join("node_modules", ".cache", "blog-oj", `${version}-${wasiVersion}`);
const clangCache = path.join(cache, clangDirectory);
const wasiCache = path.join(cache, "wasi");
const compressed = new Set(["llvm.core.wasm", "llvm-resources.tar"]);

async function gzipAsset(filename) {
  const target = path.join(clangCache, `${filename}.gz`);
  if (fs.existsSync(target)) return;
  const temporary = `${target}.${process.pid}.tmp`;
  try {
    await pipeline(fs.createReadStream(path.join(compiler, filename)), createGzip(), fs.createWriteStream(temporary));
    await fs.promises.rename(temporary, target);
  } finally {
    await fs.promises.rm(temporary, { force: true });
  }
}

async function prepareAssets() {
  await fs.promises.mkdir(clangCache, { recursive: true });
  await fs.promises.mkdir(wasiCache, { recursive: true });
  const copy = (from, to, name) => fs.promises.copyFile(path.join(from, name), path.join(to, name));
  const clangFiles = fs.readdirSync(compiler).map(name => compressed.has(name)
    ? gzipAsset(name)
    : copy(compiler, clangCache, name));
  const wasiFiles = fs.readdirSync(wasi).filter(name => name.endsWith(".js"))
    .map(name => copy(wasi, wasiCache, name));
  const wasiLicenses = ["LICENSE-APACHE", "LICENSE-MIT"]
    .map(name => copy(path.dirname(wasi), wasiCache, name));
  await Promise.all([
    ...clangFiles, ...wasiFiles, ...wasiLicenses,
    fs.promises.cp("src/assets/lab/licenses", path.join(cache, "licenses"), { recursive: true }),
  ]);
}

module.exports = eleventyConfig => {
  eleventyConfig.addGlobalData("ojClangUrl", `/assets/lab-runtime/${clangDirectory}/bundle.js`);
  eleventyConfig.on("eleventy.before", prepareAssets);
  eleventyConfig.addPassthroughCopy({ [cache]: "assets/lab-runtime" }, { concurrency: 1 });
};
