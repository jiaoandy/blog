// Run the examples with the compiler and WASI runtime used on the site.
// Run after the Eleventy build, with no external service or native clang.
import { createRequire, registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);


const compilerUrl = pathToFileURL(require.resolve("@yowasp/clang")).href;
const base = new URL("../_site/",import.meta.url);
// The browser receives ESM files without their npm package metadata.
const wasiPath = new URL("assets/lab-runtime/wasi/",base).href;
registerHooks({
  load(url, context, next) {
    if (url.startsWith(wasiPath) && url.endsWith(".js")) {
      return {source:readFileSync(new URL(url)), format:"module", shortCircuit:true};
    }
    return next(url, context);
  }
});
let result;
globalThis.self = { fetch:globalThis.fetch, postMessage(message) { if(message.result) result=message.result; } };
await import(new URL("assets/js/lab/oj-compile-worker.mjs",base));
const compile=self.onmessage;
await import(new URL("assets/js/lab/oj-run-worker.mjs",base));
const run=self.onmessage;


import { accepts } from "../src/assets/js/lab/judge-output.mjs";
const build = require("../config/lib/study");
const pagesOnly = process.argv.includes("--pages");
const args = process.argv.slice(2).filter(arg => arg !== "--pages");
const study = build(args.length ? args : undefined);
const {parseDocument, DomUtils} = require("htmlparser2");
const read = file => readFileSync(new URL(file, base), "utf8").replace(/\r\n/g,"\n");
const html = path => parseDocument(read(path+"/index.html"));
const elements = (doc, test) => DomUtils.findAll(test, doc.children);
const attr = (doc, field, expected) => elements(doc, node => node.attribs[field] === expected);
const tags = (doc, name) => elements(doc, node => node.name === name);
const textOf = node => DomUtils.textContent(node).trim();
const links = doc => tags(doc,"a").map(a => a.attribs.href);
const index = html("lab/oj"), search = JSON.parse(read("search-index.json"));
const traces = require("../src/_data/traces");
const posts = new Set();
for (const group of study.groups) {
  const doc = html("posts/"+group.postSlug);
  const tasks = attr(doc, "class", "ds-question");
  assert.equal(tasks.length, group.items.length);
  posts.add(group.postSlug);
  for (const [i,q] of group.items.entries()) {
    const section = tasks[i], page = html("lab/oj/"+q.slug);
    const entry = attr(index, "data-row", q.slug);
    assert.equal(entry.length,1);
    const path = "/lab/oj/"+q.slug+"/";
    const anchor = "/posts/"+q.postSlug+"/#q"+q.num;
    assert(links(entry[0]).some(h=>h.endsWith(anchor)));
    assert(links(entry[0]).some(h=>h.endsWith(path)));
    assert(links(page).some(h=>h.endsWith(anchor)));
    assert(links(section).some(h=>h.endsWith(path+"?example="+q.slug)));
    assert(links(section).some(h=>h.endsWith(path)));
    assert.equal(attr(section,"id","q"+q.num).length,1);
    assert.equal(textOf(tags(section,"code")[0]),q.core);
    assert.equal(attr(section,"class","ds-frame").length,traces[q.no]?.length || 0);
    assert.equal(textOf(attr(page,"data-example-id",q.slug)[0]),q.source.trim());
    assert.equal(textOf(attr(page,"id","oj-source")[0]),q.starter.trim());
    const data = attr(page,"data-study-id",q.slug)[0].attribs;
    assert.equal(data["data-judge"],q.judge);
    assert.deepEqual(JSON.parse(data["data-samples"]),q.samples);
    assert.deepEqual(JSON.parse(data["data-tests"]),q.tests);
    assert(search.some(item=>item.url.endsWith(path)));
    assert(search.some(item=>item.url.endsWith("/posts/"+q.postSlug+"/")));
  }
}
for (const old of require("../src/_data/lab/problems.json")) {
  const path = "lab/oj/"+old.slug;
  assert(links(index).some(h=>h.endsWith("/"+path+"/")));
  assert.equal(attr(html(path),"data-judge","exact").length,1);
}
// Alternative correct answers, duplicate values, non-BST and skewed trees.
const pair = {input:"2\n1 2\n",output:"1 # 2"};
assert(accepts("bst","2 1",pair));
assert(!accepts("bst","1 2",pair));
assert(!accepts("bst","1 # 2 # 3",{input:"3\n1 2 3",output:"2 1 3"}));
assert(!accepts("bst","1 # 1",pair));
assert(accepts("parity","4 2 -3 1",{output:"2 4 1 -3"}));
assert(!accepts("parity","2 -3 4 1",{output:"2 4 1 -3"}));
assert(!accepts("parity","2 2 -3 1",{output:"2 4 1 -3"}));
assert(accepts("unordered","b a a",{output:"a b a"}));
assert(!accepts("unordered","b a",{output:"a b a"}));
console.log("Checked",posts.size,"articles,",study.items.length,"end-to-end page pairs, and alternative answers.");
if (pagesOnly) process.exit(0);
let checks=0, failed=0;
for(const q of study.items){
  await compile({data:{compilerUrl,language:"cpp",source:q.source}});
  if(result.status!=="compiled") {
    console.error(q.num, result.diagnostics.slice(0,650)); failed++;continue;
  }
  const artifact=result.artifact;
  for(const t of [...q.samples,...q.tests]){
    await run({data:{artifact,stdin:t.input}});
    if(result.status !== "ok" || !accepts(q.judge,result.stdout,t)){
      console.error(q.num,t,"got",result.status,result.stdout.slice(0,100),result.diagnostics); failed++;
    }
    checks++;
  }
  console.log(q.num+" "+q.title+" "+checks+" checks, "+failed+" errors");
}
assert.equal(failed,0);
console.log(study.items.length+" solutions, "+checks+" cases passed.");
