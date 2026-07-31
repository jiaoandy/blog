/**
 * Post collections. Templates receive pre-sorted data.
 */

const { getSortedPosts } = require("../lib/posts");

module.exports = function (eleventyConfig) {
  // All blog posts, newest first
  eleventyConfig.addCollection("posts", getSortedPosts);
};
