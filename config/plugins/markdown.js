/**
 * Markdown extensions (build-time).
 *
 * - KaTeX: $inline$ and $$display$$ math rendered to HTML at build time.
 *   Zero client JS — only the CSS file (src/assets/css/katex.css) is needed
 *   for styling.
 */

const katexPlugin = require("markdown-it-katex");

module.exports = function (eleventyConfig) {
  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.use(katexPlugin);
  });
};
