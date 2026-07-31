#!/usr/bin/env node
/**
 * Tag governance report.
 *
 * Reads post frontmatter directly (no build required) and flags the three
 * failure modes that make a flat tag list rot: low-signal tags that cover
 * most of the archive, orphans that will never be browsed, and near-duplicate
 * spellings. Reports only — never fails the build.
 *
 *   node scripts/tags-report.js
 */

const fs = require("fs");
const path = require("path");

const POSTS_DIR = path.join(__dirname, "..", "src", "posts");
const MAX_TAGS_PER_POST = 5;
const HIGH_COVERAGE = 0.6; // share of posts above which a tag adds little
const ORPHAN_THRESHOLD = 1;

/* ---------------------------------------------------------------- */
/*  Frontmatter parsing — only the fields this report needs          */
/* ---------------------------------------------------------------- */

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    const value = rawValue.trim();

    if (value.startsWith("[")) {
      data[key] = value
        .replace(/^\[|\]$/g, "")
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }
  return data;
}

function readPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => ({
      file,
      data: parseFrontmatter(
        fs.readFileSync(path.join(POSTS_DIR, file), "utf8")
      ),
    }));
}

/* ---------------------------------------------------------------- */
/*  Similarity — catches js/JS, javascript/javascripts, 建站/搭建站   */
/* ---------------------------------------------------------------- */

function levenshtein(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + cost
      );
    }
  }
  return rows[a.length][b.length];
}

function findSimilar(tags) {
  const pairs = [];
  for (let i = 0; i < tags.length; i++) {
    for (let j = i + 1; j < tags.length; j++) {
      const a = tags[i];
      const b = tags[j];
      const distance = levenshtein(a.toLowerCase(), b.toLowerCase());
      const threshold = Math.min(a.length, b.length) <= 4 ? 1 : 2;
      if (distance <= threshold) pairs.push([a, b, distance]);
    }
  }
  return pairs;
}

/* ---------------------------------------------------------------- */
/*  Report                                                           */
/* ---------------------------------------------------------------- */

function buildReport(posts) {
  const tagCounts = new Map();
  const categoryCounts = new Map();
  const overloaded = [];
  const missingCategory = [];

  for (const post of posts) {
    const tags = Array.isArray(post.data.tags) ? post.data.tags : [];
    for (const tag of tags) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
    if (tags.length > MAX_TAGS_PER_POST) {
      overloaded.push({ file: post.file, count: tags.length });
    }

    const category = post.data.category;
    if (!category || category === "未分类") {
      missingCategory.push(post.file);
    } else {
      categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
    }
  }

  const total = posts.length;
  const byCount = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]);

  return {
    total,
    tags: [...tagCounts.entries()].sort(byCount),
    categories: [...categoryCounts.entries()].sort(byCount),
    orphans: [...tagCounts.entries()]
      .filter(([, n]) => n <= ORPHAN_THRESHOLD)
      .map(([tag]) => tag)
      .sort(),
    highCoverage: [...tagCounts.entries()]
      .filter(([, n]) => total > 2 && n / total >= HIGH_COVERAGE)
      .sort(byCount),
    similar: findSimilar([...tagCounts.keys()]),
    overloaded,
    missingCategory,
  };
}

function printReport(r) {
  const line = (s = "") => console.log(s);

  line(`\n标签报告 — 共 ${r.total} 篇文章\n${"=".repeat(40)}`);

  line(`\n分类分布 (${r.categories.length} 个)`);
  if (!r.categories.length) line("  （无）");
  for (const [name, n] of r.categories) {
    line(`  ${String(n).padStart(3)}  ${name}`);
  }

  line(`\n标签频次 (${r.tags.length} 个)`);
  if (!r.tags.length) line("  （无）");
  for (const [name, n] of r.tags) {
    line(`  ${String(n).padStart(3)}  ${name}`);
  }

  if (r.missingCategory.length) {
    line(`\n⚠ 缺少分类 (${r.missingCategory.length} 篇)`);
    line("  分类是导航主脊，每篇都该有一个：");
    for (const f of r.missingCategory) line(`  - ${f}`);
  }

  if (r.highCoverage.length) {
    line(`\n⚠ 低信息量标签（覆盖 ≥${HIGH_COVERAGE * 100}% 文章）`);
    line("  这类标签点进去接近全站列表，考虑升为分类或拆细：");
    for (const [name, n] of r.highCoverage) {
      const pct = Math.round((n / r.total) * 100);
      line(`  - ${name}（${n}/${r.total}，${pct}%）`);
    }
  }

  if (r.orphans.length) {
    line(`\n⚠ 孤儿标签（仅 ${ORPHAN_THRESHOLD} 篇）`);
    line("  合并到相近标签，或直接删掉：");
    line(`  ${r.orphans.join("  ")}`);
  }

  if (r.similar.length) {
    line("\n⚠ 疑似同义标签");
    line("  拼写相近，可能该统一：");
    for (const [a, b, d] of r.similar) {
      line(`  - "${a}" ↔ "${b}"（编辑距离 ${d}）`);
    }
  }

  if (r.overloaded.length) {
    line(`\n⚠ 标签过多（单篇上限 ${MAX_TAGS_PER_POST} 个）`);
    line("  通常说明该拆文章，或该提炼成分类：");
    for (const { file, count } of r.overloaded) {
      line(`  - ${file}（${count} 个）`);
    }
  }

  const issues =
    r.missingCategory.length +
    r.highCoverage.length +
    r.orphans.length +
    r.similar.length +
    r.overloaded.length;

  line(issues ? `\n共 ${issues} 处待整理。` : "\n✓ 未发现问题。");
  line();
}

if (require.main === module) {
  printReport(buildReport(readPosts()));
}

module.exports = {
  parseFrontmatter,
  levenshtein,
  findSimilar,
  readPosts,
  buildReport,
};

