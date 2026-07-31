/**
 * Module-system filters — the slot mechanism.
 *
 * Modules declare where they render via `slot` in src/_data/modules.json.
 * Layouts iterate over slots and never name an individual module, so
 * adding one is a directory plus a JSON entry — no layout edits.
 */

const DEFAULT_ORDER = 50;

module.exports = function (eleventyConfig) {
  // Enabled module ids mounted on a slot, ascending by `order`
  eleventyConfig.addFilter("slot", function (modules, slotName) {
    if (!modules || typeof modules !== "object") return [];

    return Object.entries(modules)
      .filter(([, mod]) => mod && mod.enabled && mod.slot === slotName)
      .sort(
        (a, b) =>
          (a[1].order ?? DEFAULT_ORDER) - (b[1].order ?? DEFAULT_ORDER)
      )
      .map(([id]) => id);
  });

  // Merge a declared asset list ("styles" / "scripts") across enabled modules
  eleventyConfig.addFilter("moduleAssets", function (modules, kind) {
    if (!modules || typeof modules !== "object") return [];

    const collected = [];
    for (const mod of Object.values(modules)) {
      if (!mod || !mod.enabled) continue;
      if (Array.isArray(mod[kind])) collected.push(...mod[kind]);
    }
    return [...new Set(collected)];
  });
};
