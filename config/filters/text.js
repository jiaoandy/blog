/**
 * String and array filters.
 */

module.exports = function (eleventyConfig) {
  // Take the first N items of an array
  eleventyConfig.addFilter("first", function (arr, count) {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, count);
  });

  // Slug that preserves non-Latin characters (Chinese, Japanese, Korean)
  eleventyConfig.addFilter("slug", function (str) {
    if (typeof str !== "string") return "";
    return str
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w一-鿿぀-ゟ゠-ヿ가-힯-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  });

  // camelCase -> kebab-case, used to turn theme keys into CSS custom props
  eleventyConfig.addFilter("kebab", function (str) {
    if (typeof str !== "string") return "";
    return str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  });
};
