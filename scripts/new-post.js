#!/usr/bin/env node
/**
 * Interactive post creator.
 *
 *   npm run new
 *
 * Asks for title, category, type, tags and description, then writes a
 * Markdown file under src/posts/ with today's date and a slug derived from
 * the title. Existing categories are shown as suggestions.
 *
 * Zero extra dependencies — pure Node.
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const POSTS_DIR = path.join(__dirname, "..", "src", "posts");
const DEFAULTS = {
  category: "未分类",
  type: "",
};

/* ---------------------------------------------------------------- */
/*  Slug — mirrors config/filters/text.js so filenames match URLs   */
/* ---------------------------------------------------------------- */

function slug(str) {
  if (typeof str !== "string" || !str.trim()) return "";
  return str
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w一-鿿぀-ゟ゠-ヿ가-힯-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/* ---------------------------------------------------------------- */
/*  Read existing categories from frontmatter for suggestions       */
/* ---------------------------------------------------------------- */

function readExistingCategories() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const cats = new Set();
  for (const file of fs.readdirSync(POSTS_DIR)) {
    if (!file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) continue;
    const catMatch = match[1].match(/^category:\s*(.+)$/m);
    if (catMatch) cats.add(catMatch[1].trim().replace(/^["']|["']$/g, ""));
  }
  return [...cats].filter((c) => c !== "未分类").sort();
}

/* ---------------------------------------------------------------- */
/*  Prompt helpers                                                   */
/* ---------------------------------------------------------------- */

function ask(rl, question, defaultValue) {
  const hint = defaultValue ? ` [${defaultValue}]` : "";
  return new Promise((resolve) => {
    rl.question(`${question}${hint}: `, (answer) => {
      resolve(answer.trim() || defaultValue || "");
    });
  });
}

/* ---------------------------------------------------------------- */
/*  Main                                                             */
/* ---------------------------------------------------------------- */

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const existingCats = readExistingCategories();
  const catList =
    existingCats.length > 0 ? ` (${existingCats.join("/")})` : "";

  console.log("\n新建文章\n" + "=".repeat(40));

  const title = await ask(rl, "标题");
  if (!title) {
    console.log("✗ 标题不能为空，已取消。");
    rl.close();
    process.exit(0);
  }

  const category = await ask(rl, `分类${catList}`, DEFAULTS.category);
  const type = await ask(rl, "体裁（教程/随笔/笔记/速查）", DEFAULTS.type);
  const tagsRaw = await ask(rl, "标签（逗号分隔）");
  const description = await ask(rl, "摘要（可选）");

  rl.close();

  /* ---- build output ---- */

  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10); // YYYY-MM-DD
  const fileSlug = slug(title);
  const fileName = `${dateStr}-${fileSlug}.md`;
  const filePath = path.join(POSTS_DIR, fileName);

  if (fs.existsSync(filePath)) {
    console.log(`✗ 文件已存在: ${fileName}`);
    process.exit(1);
  }

  const tags = tagsRaw
    ? tagsRaw
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const frontmatter = [
    "---",
    `title: "${title}"`,
    `date: ${dateStr}`,
    "draft: true",
  ];

  if (category) frontmatter.push(`category: ${category}`);
  if (type) frontmatter.push(`type: ${type}`);
  if (tags.length > 0) {
    frontmatter.push(`tags: [${tags.map((t) => `"${t}"`).join(", ")}]`);
  }
  if (description) frontmatter.push(`description: "${description}"`);

  frontmatter.push("---", "", "", "");

  fs.writeFileSync(filePath, frontmatter.join("\n"), "utf8");

  console.log(`\n✓ ${fileName}`);
  console.log(`  分类: ${category}${type ? " · " + type : ""}${tags.length ? " · " + tags.join(", ") : ""}`);
  if (description) console.log(`  摘要: ${description}`);
  console.log();
}

if (require.main === module) {
  main().catch((err) => {
    console.error("创建失败:", err.message);
    process.exit(1);
  });
}

module.exports = { readExistingCategories, slug };

