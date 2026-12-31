// Run the examples with the compiler and WASI runtime used on the site.
// Run after the Eleventy build, with no external service or native clang.
import { createRequire, registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const solutions = require("../src/_data/solutions.js");
const problems = require("../src/_data/lab/problems.json");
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

let seed = 27;
function random(n) {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return seed%n;
}

function extraCases(slug) {
  const tests=[];
  if (slug === "loop-count") {
    for (const n of [3,7,10,100000,999999999]) {
      tests.push({input:n+"\n",output:String(BigInt(n)*BigInt(n-1)/2n)});
    }
  } else if (slug === "linked-list") {
    for (const m of [10,20,50,100,1000]) {
      const a=[], ops=[];
      for(let i=0;i<m;i++) {
        if(!a.length || random(3)!==0) {
          const j=random(a.length+1),x=random(200)-100;
          ops.push("I "+(j+1)+" "+x); a.splice(j,0,x);
        } else {
          const j=random(a.length);
          ops.push("D "+(j+1)); a.splice(j,1);
        }
      }
      tests.push({input:["0 "+m,...ops,""].join("\n"),output:a.join(" ")||"EMPTY"});
    }
  } else {
    const median=slug==="odd-median",limit=median?9999:10000;
    for (const n of [3,5,9,31,101,175,667,limit,limit,limit]) {
      const a = Array.from({length:n},(_,i)=>tests.length===7?i:tests.length===8?n-i:random(201)-100);
      const input=n+"\n"+a.join(" ")+"\n";
      a.sort((a,b)=>a-b);
      tests.push({input,output:median?String(a[n>>1]):a.join(" ")});
    }
  }
  return tests;
}

let count=0;
for(const {id,problem:slug,source} of Object.values(solutions)){
  const problem = problems.find(p=>p.slug===slug);
  assert.ok(problem,slug);
  const html = readFileSync(new URL("lab/oj/"+slug+"/index.html",base),"utf8");
  assert.ok(html.includes('data-example-id="'+id+'"'),id+" not found in editor");
  await compile({data:{compilerUrl,language:"cpp",source}});
  assert.equal(result.status,"compiled",id+" "+result.diagnostics);
  const {artifact} = result;
  const tests = [...problem.samples,...problem.tests,...extraCases(slug)];
  for(const t of tests){
    await run({data:{artifact,stdin:t.input}});
    assert.equal(result.status,"ok",id+" "+result.diagnostics);
    assert.equal(result.stdout.trim(),t.output.trim(),id+" "+t.input.slice(0,60));
    count++;
  }
  console.log(id+": "+tests.length+" passed");
}
console.log("Total: "+count+" passed");
