const fs = require("node:fs");
const path = require("node:path");

const promptDirectory = path.join(__dirname, "../../src/assets/lab/prompts");

module.exports = eleventyConfig => {
  eleventyConfig.addWatchTarget(promptDirectory);
  eleventyConfig.addFilter("labPrompt", filename => {
    if (!/^[a-z0-9-]+\.txt$/.test(filename)) {
      throw new Error(`Invalid lab prompt filename: ${filename}`);
    }
    return fs.readFileSync(path.join(promptDirectory, filename), "utf8");
  });
};
