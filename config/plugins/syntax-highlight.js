/**
 * Code syntax highlighting (build-time, zero client JS).
 *
 * Uses eleventy's official Prism-based plugin. The CSS theme lives in
 * src/assets/css/prism.css and references the same --color-* tokens as
 * the rest of the site, so it follows light/dark mode automatically.
 */

const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(syntaxHighlight);
};
