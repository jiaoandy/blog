/**
 * Posts directory data file (JavaScript).
 *
 * The `eleventyComputed` block runs after all frontmatter and data
 * cascade is resolved. Returning `permalink: false` (the *boolean*,
 * not the string) tells 11ty to skip writing the file — this is the
 * only way to do draft gating because Nunjucks templates can only
 * produce strings.
 *
 * `data.isDev` comes from `.eleventy.js` → addGlobalData.
 */

module.exports = {
  eleventyComputed: {
    labArticle({ page, lab, study }) {
      const visuals = lab.visuals.filter(visual => visual.postSlug === page.fileSlug);
      return {
        problems: study.problems.filter(problem => problem.postSlug === page.fileSlug),
        visuals,
        inline: visuals.find(visual => visual.inline) || null,
      };
    },
    // Must be a function so it receives the resolved data chain
    permalink(data) {
      if (data.draft && !data.isDev) {
        return false; // boolean — 11ty skips output
      }
      return data.permalink; // fall through to posts.json default
    },
  },
};
