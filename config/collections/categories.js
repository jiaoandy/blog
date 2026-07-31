/**
 * Category collections.
 *
 * A category is the navigation spine: exactly one per post, drawn from a
 * small controlled set. Tags stay free-form for cross-cutting discovery.
 * Same paginated term-page shape as tags, so both reuse one template.
 */

const { getSortedPosts } = require("../lib/posts");
const { buildTermPages } = require("../lib/term-pages");
const site = require("../../src/_data/site.json");

const getCategory = (post) => (post.data.category ? [post.data.category] : []);

module.exports = function (eleventyConfig) {
  // Unique category names with post counts, alphabetical
  eleventyConfig.addCollection("allCategories", function (collectionApi) {
    const counts = new Map();

    for (const post of getSortedPosts(collectionApi)) {
      for (const name of getCategory(post)) {
        counts.set(name, (counts.get(name) || 0) + 1);
      }
    }

    return [...counts.keys()]
      .sort()
      .map((name) => ({ name, count: counts.get(name) }));
  });

  // One entry per rendered category page, newest posts first
  eleventyConfig.addCollection("categoryPages", function (collectionApi) {
    return buildTermPages(
      getSortedPosts(collectionApi),
      getCategory,
      site.postsPerPage
    );
  });
};
