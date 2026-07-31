/**
 * Config loader — the only wiring in the build.
 *
 * Every file inside the registry directories below exports a single
 * function that receives `eleventyConfig` and registers whatever it owns.
 * Adding a feature means adding a file; this loader never changes.
 *
 * Load order follows REGISTRY_DIRS so plugins can be registered before
 * the collections and filters that might build on them.
 */

const fs = require("fs");
const path = require("path");

// Only these directories are auto-loaded. `lib/` is deliberately absent:
// it holds plain helper modules that export objects, not (cfg) => void
// registrars, and is imported directly by the files that need it.
const REGISTRY_DIRS = ["plugins", "filters", "shortcodes", "collections"];

module.exports = function loadConfig(eleventyConfig) {
  for (const dir of REGISTRY_DIRS) {
    const dirPath = path.join(__dirname, dir);
    if (!fs.existsSync(dirPath)) continue;

    const files = fs
      .readdirSync(dirPath)
      .filter((file) => file.endsWith(".js"))
      .sort();

    for (const file of files) {
      const register = require(path.join(dirPath, file));
      if (typeof register !== "function") {
        throw new Error(
          `config/${dir}/${file} must export a function (cfg) => void`
        );
      }
      register(eleventyConfig);
    }
  }
};
