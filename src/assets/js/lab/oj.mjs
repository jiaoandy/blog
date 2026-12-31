import { accepts } from "./judge-output.mjs";
import { createRunner } from "./oj-jobs.mjs";

const starterC = "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n";
const labels = {
  ok: "运行完成",
  passed: "通过",
  wrong: "答案错误",
  "compile-error": "编译错误",
  "load-error": "编译器加载失败，可重试",
  "runtime-error": "运行错误",
  "time-limit": "运行超时",
  "output-limit": "输出超限",
};

function outputBlock(title, value) {
  const section = document.createElement("section");
  section.className = "oj-result-output";
  const label = document.createElement("h3");
  label.textContent = title;
  const pre = document.createElement("pre");
  pre.textContent = value || "（空）";
  section.append(label, pre);
  return section;
}

function appendCase(target, title, test, result, status, open) {
  const details = document.createElement("details");
  details.open = open;
  const summary = document.createElement("summary");
  summary.textContent = `${title} · ${labels[status]}`;
  const comparison = document.createElement("div");
  comparison.className = "oj-detail-grid";
  comparison.append(outputBlock("预期输出", test.output), outputBlock("实际输出", result.stdout));
  details.append(summary, outputBlock("输入", test.input), comparison);
  if (result.stderr) details.append(outputBlock("标准错误", result.stderr));
  if (result.diagnostics) details.append(outputBlock("运行信息", result.diagnostics));
  target.append(details);
}

function mount(root) {
  const source = root.querySelector("[data-oj-source]");
  const stdin = root.querySelector("[data-oj-stdin]");
  const language = root.querySelector("[data-oj-language]");
  const run = root.querySelector("[data-oj-run]");
  const judge = root.querySelector("[data-oj-judge]");
  const stop = root.querySelector("[data-oj-stop]");
  const progress = root.querySelector("[data-oj-progress]");
  const status = root.querySelector("[data-oj-status]");
  const results = root.querySelector("[data-oj-results]");
  const cases = root.querySelector("[data-oj-cases]");
  const samples = cases ? JSON.parse(cases.dataset.samples) : [];
  const edges = cases ? JSON.parse(cases.dataset.tests) : [];
  const sampleButtons = Array.from(root.querySelectorAll("[data-oj-sample]"));
  const runner = createRunner(new URL(root.dataset.ojClang, location.href).href);
  const defaults = { c: starterC, cpp: source.defaultValue };
  const drafts = { ...defaults };
  const note = root.querySelector("[data-draft-note]");
  const clear = root.querySelector("[data-draft-clear]");
  const id = new URL(location.href).searchParams.get("example");
  const example = Array.from(root.querySelectorAll("[data-example-id]")).find(el => el.dataset.exampleId===id);
  const key = "stack-trace:oj:v1:"+location.pathname;
  let selected = "cpp";
  if (example) {
    // An article example never overwrites or automatically executes a reader's code.
    const load = document.querySelector("[data-show-answer]");
    if (load) load.hidden = true;
    drafts.cpp = example.content.textContent+"\n";
    root.querySelector("[data-draft-return]").hidden=false;
    note.textContent="示例模式 · 不保存";
    stdin.value=stdin.defaultValue;
  } else {
    note.textContent="草稿保存在本机";
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved.c==="string" && typeof saved.cpp==="string") {
        drafts.c=saved.c;
        drafts.cpp=saved.cpp;
        selected=saved.selected==="c" ? "c" : "cpp";
        if(typeof saved.stdin==="string") stdin.value=saved.stdin;
        note.textContent="已恢复本机草稿";
        clear.hidden=false;
      }
    } catch { note.textContent="本机草稿暂不可用"; }
  }
  language.value=selected;

  function saveDraft() {
    drafts[selected]=source.value;
    if (example) return;
    try {
      localStorage.setItem(key, JSON.stringify({...drafts,selected,stdin:stdin.value}));
      note.textContent="已保存在本机";
      clear.hidden=false;
    } catch { note.textContent="未保存，请复制代码"; }
  }

  clear.addEventListener("click",()=>{
    if (!confirm("清除本题的 C 和 C++ 草稿以及标准输入？")) return;
    try { localStorage.removeItem(key); }
    catch { note.textContent="无法清除本机草稿"; return; }
    Object.assign(drafts,defaults);
    source.value=drafts[selected];
    locateAlgorithm();
    stdin.value=stdin.defaultValue;
    clear.hidden=true;
    note.textContent="已清除";
  });
  source.addEventListener("input",saveDraft);
  stdin.addEventListener("input",saveDraft);
  let active;

  function setStatus(message, state) {
    status.textContent = message;
    status.toggleAttribute("data-success", state === "success");
    status.toggleAttribute("data-error", state === "error");
  }

  function setBusy(busy) {
    run.disabled = busy;
    if (judge) judge.disabled = busy;
    language.disabled = busy;
    clear.disabled = busy;
    for (const button of sampleButtons) button.disabled = busy;
    stop.hidden = !busy;
  }

  async function runCases(artifact, signal) {
    const tests = [...samples, ...edges];
    let passed = 0;
    let opened = false;
    for (const [index, test] of tests.entries()) {
      signal.throwIfAborted();
      setStatus(`判题中 ${index + 1} / ${tests.length}`);
      const result = await runner.run(artifact, test.input, signal);
      signal.throwIfAborted();
      const verdict = result.status === "ok"
        ? (accepts(cases.dataset.judge, result.stdout, test) ? "passed" : "wrong")
        : result.status;
      if (verdict === "passed") passed += 1;
      const title = index < samples.length ? `样例 ${index + 1}` : `边界用例 ${index - samples.length + 1}`;
      const expand = verdict !== "passed" && !opened;
      appendCase(results, title, test, result, verdict, expand);
      opened ||= expand;
    }
    const allPassed = passed === tests.length;
    if (allPassed && !example && cases.dataset.studyId) {
      document.dispatchEvent(new CustomEvent("study-passed", {detail:cases.dataset.studyId}));
    }
    setStatus(allPassed ? `公开用例全部通过 ${passed} / ${tests.length}` : `通过 ${passed} / ${tests.length} 个公开用例`,
      allPassed ? "success" : "error");
  }

  async function runInput(artifact, input, signal) {
    setStatus("正在运行");
    const result = await runner.run(artifact, input, signal);
    signal.throwIfAborted();
    const success = result.status === "ok";
    setStatus(labels[result.status], success ? "success" : "error");
    if (success || result.stdout) results.append(outputBlock("标准输出", result.stdout));
    if (result.stderr) results.append(outputBlock("标准错误", result.stderr));
    if (result.diagnostics) results.append(outputBlock("运行信息", result.diagnostics));
  }

  async function start(judging) {
    if (active) return;
    results.replaceChildren();
    const encoder = new TextEncoder();
    if (!source.value.trim()) {
      setStatus("请输入源代码", "error");
      source.focus();
      return;
    }
    if (encoder.encode(source.value).length > 128 * 1024) {
      setStatus("源代码上限为 128 KB", "error");
      return;
    }
    const input = stdin.value;
    if (!judging && encoder.encode(input).length > 256 * 1024) {
      setStatus("标准输入上限为 256 KB", "error");
      return;
    }

    active = new AbortController();
    const { signal } = active;
    setBusy(true);
    setStatus("正在准备编译器");
    let loading = true;
    try {
      const compiled = await runner.compile(selected, source.value, signal, state => {
        loading = state === "loading";
        progress.hidden = !loading;
        setStatus(loading ? "正在加载编译器…" : "正在编译");
      });
      signal.throwIfAborted();
      progress.hidden = true;
      if (compiled.status !== "compiled") {
        setStatus(labels[compiled.status], "error");
        if (compiled.diagnostics) results.append(outputBlock("编译器信息", compiled.diagnostics));
        return;
      }
      if (compiled.diagnostics.trim()) results.append(outputBlock("编译信息", compiled.diagnostics));
      if (judging) await runCases(compiled.artifact, signal);
      else await runInput(compiled.artifact, input, signal);
    } catch (error) {
      if (signal.aborted) {
        setStatus("已停止");
      } else if (error.name === "TimeoutError") {
        setStatus(loading ? "编译器加载超时，可重试" : "编译超时", "error");
      } else {
        setStatus("编译或运行环境出错，可重试", "error");
        results.append(outputBlock("错误信息", error.message));
      }
    } finally {
      progress.hidden = true;
      setBusy(false);
      active = null;
    }
  }

  function locateAlgorithm() {
    if (!cases?.dataset.studyId || selected !== "cpp") return;
    // Keep the headers available while bringing the function into view.
    const start = source.value.indexOf("using namespace std;");
    if (start < 0) return;
    const lines = source.value.slice(0, start).split("\n").length;
    const style = getComputedStyle(source);
    source.scrollTop = (lines - 1) * parseFloat(style.lineHeight) + parseFloat(style.paddingTop) - 3;
  }
  source.value = drafts[selected];
  requestAnimationFrame(locateAlgorithm);
  language.addEventListener("change", () => {
    drafts[selected] = source.value;
    selected = language.value;
    source.value = drafts[selected];
    locateAlgorithm();
    saveDraft();
  });
  run.addEventListener("click", () => start(false));
  judge?.addEventListener("click", () => start(true));
  stop.addEventListener("click", () => active?.abort());
  for (const button of sampleButtons) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const index = Number(button.dataset.ojSample);
      stdin.value = samples[index].input;
      saveDraft();
      setStatus(`已填入样例 ${index + 1}`);
    });
  }
  window.addEventListener("pagehide", () => {
    active?.abort();
    runner.dispose();
  });
  if (typeof Worker !== "function" || typeof WebAssembly !== "object" || typeof DecompressionStream !== "function") {
    setStatus("当前浏览器无法载入编译器", "error");
    return;
  }
  setBusy(false);
  setStatus("就绪 · 首次运行会加载本地编译器");
}

for (const root of document.querySelectorAll("[data-oj-root]")) mount(root);
