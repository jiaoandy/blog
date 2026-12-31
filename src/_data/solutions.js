// One source per example, shared by the article, the editor and the tests.
const fs = require("node:fs");
const path = require("node:path");
const files = {
  hoare: "quick-sort",
  hole: "quick-sort",
  median: "odd-median",
  list: "linked-list",
  count: "loop-count",
};

module.exports = Object.fromEntries(Object.entries(files).map(([id, problem]) => {
  const source = fs.readFileSync(path.join(__dirname, "../_includes/solutions", id+".cpp"), "utf8").trim();
  return [id, { id, problem, source }];
}));
