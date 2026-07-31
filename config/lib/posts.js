/**
 * Shared post access. Single place that knows where posts live and how
 * they are ordered, so collections never re-derive it.
 */

const POSTS_GLOB = "src/posts/*.md";

// All posts, newest first. Every collection builds on this ordering,
// which is why term pages inherit descending order for free.
function getSortedPosts(collectionApi) {
  return collectionApi
    .getFilteredByGlob(POSTS_GLOB)
    .sort((a, b) => b.date - a.date);
}

module.exports = { POSTS_GLOB, getSortedPosts };
