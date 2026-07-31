/**
 * 11ty entry point.
 *
 * Everything the build registers — collections, filters, shortcodes,
 * plugins — lives in config/ and is auto-loaded. This file holds only
 * the directory contract and should rarely need to change.
 */

const loadConfig = require("./config");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets/css");
  eleventyConfig.addPassthroughCopy("src/assets/js");
  eleventyConfig.addPassthroughCopy("src/assets/images");

  // Expose dev mode so templates can hide drafts in production
  eleventyConfig.addGlobalData(
    "isDev",
    process.env.ELEVENTY_RUN_MODE === "serve"
  );

  loadConfig(eleventyConfig);

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    pathPrefix: "/blog/",
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
