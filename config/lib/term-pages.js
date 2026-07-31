/**
 * Term pages — turns "posts grouped by tag/category" into a flat list of
 * paginated page descriptors.
 *
 * Eleventy's built-in per-tag collections are date-ascending and unpaginated.
 * Templates paginate over the output of buildTermPages() with size 1 instead,
 * so each entry is exactly one rendered page and inherits the descending
 * order of the posts array passed in.
 */

function chunk(items, size) {
  const perPage = Number(size) > 0 ? Number(size) : items.length || 1;
  const out = [];
  for (let i = 0; i < items.length; i += perPage) {
    out.push(items.slice(i, i + perPage));
  }
  return out.length ? out : [[]];
}

/**
 * @param {Array}    posts     posts in final display order
 * @param {Function} getTerms  post => string[] of terms it belongs to
 * @param {number}   perPage   posts per page
 * @returns {Array<{term, posts, pageNumber, totalPages, totalPosts}>}
 *          pageNumber is 0-indexed.
 */
function buildTermPages(posts, getTerms, perPage) {
  const byTerm = new Map();

  for (const post of posts) {
    for (const term of getTerms(post)) {
      if (!term) continue;
      if (!byTerm.has(term)) byTerm.set(term, []);
      byTerm.get(term).push(post);
    }
  }

  const pages = [];
  for (const term of [...byTerm.keys()].sort()) {
    const items = byTerm.get(term);
    const chunks = chunk(items, perPage);
    chunks.forEach((slice, index) => {
      pages.push({
        term,
        posts: slice,
        pageNumber: index,
        totalPages: chunks.length,
        totalPosts: items.length,
      });
    });
  }

  return pages;
}

module.exports = { buildTermPages, chunk };
