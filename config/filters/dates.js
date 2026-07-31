/**
 * Date filters.
 */

module.exports = function (eleventyConfig) {
  // Format a Date according to the site's locale (site.dateFormat)
  eleventyConfig.addFilter("formatDate", function (date, dateFormat) {
    const locale = (dateFormat && dateFormat.locale) || "zh-CN";
    const options = (dateFormat && dateFormat.options) || {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    try {
      return new Intl.DateTimeFormat(locale, options).format(new Date(date));
    } catch (_e) {
      return String(date);
    }
  });

  // ISO string for <time datetime="...">
  eleventyConfig.addFilter("isoDate", function (date) {
    try {
      return new Date(date).toISOString();
    } catch (_e) {
      return "";
    }
  });
};
