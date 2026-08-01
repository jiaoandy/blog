/**
 * Markdown extensions (build-time).
 *
 * - KaTeX: $inline$ and $$display$$ math rendered to HTML at build time.
 *   Zero client JS — only the CSS file (src/assets/css/katex.css) is needed
 *   for styling.
 *
 * markdown-it-katex handles delimiter parsing ($ / $$), but it ships a
 * bundled KaTeX v0.6.0 whose HTML class names are incompatible with the
 * v0.18.1 CSS that the browser loads.  The renderers below override the
 * plugin's own renderers so that the top-level katex (v0.18.1) is used
 * instead — keeping the HTML ↔ CSS contract in sync.
 */

const katex = require("katex");                // v0.18.1 — matches src/assets/css/katex.css
const katexPlugin = require("markdown-it-katex"); // delimiter parsing only

module.exports = function (eleventyConfig) {
  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.use(katexPlugin);

    // Override with top-level KaTeX so rendered HTML matches the v0.18.1 CSS
    mdLib.renderer.rules.math_inline = (tokens, idx) => {
      try {
        return katex.renderToString(tokens[idx].content, {
          displayMode: false,
          throwOnError: false,
        });
      } catch (e) {
        return tokens[idx].content;
      }
    };

    mdLib.renderer.rules.math_block = (tokens, idx) => {
      try {
        return (
          "<p>" +
          katex.renderToString(tokens[idx].content, {
            displayMode: true,
            throwOnError: false,
          }) +
          "</p>\n"
        );
      } catch (e) {
        return tokens[idx].content;
      }
    };
  });
};
