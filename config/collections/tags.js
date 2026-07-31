/**
 * Tag collections.
 *
 * `tagPages` replaces Eleventy's built-in per-tag collections for rendering:
 * the built-ins are date-ascending and unpaginated, which breaks once a tag
 * accumulates posts. These are built from the descending `posts` order and
 * pre-chunked, so tag pages match the home page and stay bounded.
 */

const { getSortedPosts } = require("../lib/posts");
const { buildTermPages } = require("../lib/term-pages");
const site = require("../../src/_data/site.json");

const getTags = (post) => post.data.tags || [];

module.exports = function (eleventyConfig) {
  // Unique tag names with post counts, alphabetical
  eleventyConfig.addCollection("allTags", function (collectionApi) {
    const counts = new Map();

    for (const post of getSortedPosts(collectionApi)) {
      for (const tag of getTags(post)) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }

    return [...counts.keys()]
      .sort()
      .map((name) => ({ name, count: counts.get(name) }));
  });

  // One entry per rendered tag page, newest posts first
  eleventyConfig.addCollection("tagPages", function (collectionApi) {
    return buildTermPages(
      getSortedPosts(collectionApi),
      getTags,
      site.postsPerPage
    );
  });
};
