/**
 * Small standalone shortcodes.
 */

module.exports = function (eleventyConfig) {
  // Current year, for the footer copyright line
  eleventyConfig.addShortcode("currentYear", function () {
    return String(new Date().getFullYear());
  });
};
