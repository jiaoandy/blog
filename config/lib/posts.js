/**
 * Shared post access. Single place that knows where posts live and how
 * they are ordered, so collections never re-derive it.
 *
 * Posts with `draft: true` are excluded from production builds but
 * visible in `npm run dev` (local preview).
 */

const POSTS_GLOB = "src/posts/*.md";

// All posts (including drafts), newest first
function getAllPosts(collectionApi) {
  return collectionApi
    .getFilteredByGlob(POSTS_GLOB)
    // Same-day series follow their reading order, then the remaining posts.
    .sort((a, b) => b.date - a.date ||
      (a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) - (b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER));
}

// Published posts only — used by all collections.
// Drafts are excluded unless running locally (dev server).
function getSortedPosts(collectionApi) {
  const isDev = process.env.ELEVENTY_RUN_MODE === "serve";
  return getAllPosts(collectionApi).filter(
    (post) => isDev || !post.data.draft
  );
}

module.exports = { POSTS_GLOB, getAllPosts, getSortedPosts };
