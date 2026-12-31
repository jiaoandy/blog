// One entry per problem so a second tab cannot overwrite another question.
const prefix = "stack-trace:review:v1:";
const index = document.querySelector("[data-index]");
const marks = [...document.querySelectorAll("[data-marks]")];
const rows = [...document.querySelectorAll("[data-row]")];
const fallback = new Map();
let filter = location.hash === "#review" ? "review" : location.hash === "#todo" ? "todo" : "all";

function get(id) {
  if (fallback.has(id)) return fallback.get(id);
  try { return JSON.parse(localStorage.getItem(prefix + id)) || {}; }
  catch { return {}; }
}

function set(id, flag, value) {
  const record = { ...get(id), [flag]: value };
  try { localStorage.setItem(prefix + id, JSON.stringify(record)); }
  catch {
    fallback.set(id, record);
    let status = document.querySelector("[data-unsaved]");
    if (!status) {
      status = document.createElement("p");
      status.dataset.unsaved = "";
      status.setAttribute("role", "status");
      status.textContent = "本机存储不可用，标记仅本页有效。";
      document.querySelector("main").prepend(status);
    }
  }
  refresh();
}

function refresh() {
  let done = 0, star = 0, passed = 0;
  for (const el of marks) {
    const state = get(el.dataset.marks);
    el.hidden = false;
    for (const button of el.querySelectorAll("[data-flag]")) {
      button.setAttribute("aria-pressed", String(!!state[button.dataset.flag]));
    }
    el.querySelector(".ds-passed").hidden = !state.passed;
    const row = el.closest("[data-row]");
    if (!row) continue;
    const visited = state.read || state.passed;
    if (visited) done++;
    if (state.star) star++;
    if (state.passed) passed++;
    row.toggleAttribute("data-done", !!visited);
    row.hidden = (filter === "review" && !state.star) || (filter === "todo" && !!visited);
  }
  if (!index) return;
  index.querySelector("[data-meter]").hidden = false;
  index.querySelector("progress").value = done;
  index.querySelector("[data-done]").textContent = done + " / " + rows.length;
  index.querySelector("[data-result]").textContent = passed + " 题通过";
  for (const section of index.querySelectorAll(".ds-group, .ds-block")) {
    section.hidden = !section.querySelector("[data-row]:not([hidden])");
  }
  index.querySelector(".ds-filters").hidden = false;
  for (const button of index.querySelectorAll("[data-filter]")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  index.querySelector("[data-filter=review]").textContent = "待复习 " + star;
  index.querySelector("[data-filter=todo]").textContent = "未看 " + (rows.length - done);
  const empty = index.querySelector("[data-empty]");
  empty.hidden = rows.some(row => !row.hidden);
  empty.textContent = filter === "todo" ? "全部复习完了。" : "还没有标记。点题目旁的「待复习」，就能在这里找到它。";
}

for (const el of marks) {
  const id = el.dataset.marks;
  for (const button of el.querySelectorAll("[data-flag]")) {
    const flag = button.dataset.flag;
    button.setAttribute("aria-label", id.slice(-2) + " " + button.textContent);
    button.addEventListener("click", () => set(id, flag, !get(id)[flag]));
  }
}
document.addEventListener("study-passed", event => set(event.detail, "passed", true));
window.addEventListener("storage", refresh);
window.addEventListener("pageshow", refresh);
if (index) {
  for (const button of index.querySelectorAll("[data-filter]")) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      history.replaceState(null, "", location.pathname + location.search + (filter === "all" ? "" : "#" + filter));
      refresh();
    });
  }
  for (const link of index.querySelectorAll(".ds-panel a")) {
    link.addEventListener("click", () => {
      filter = "all";
      refresh();
    });
  }
  window.addEventListener("hashchange", () => {
    filter = location.hash === "#review" ? "review" : location.hash === "#todo" ? "todo" : "all";
    refresh();
  });
}
refresh();

const fold = document.querySelector("[data-fold]");
if (fold) {
  const codes = [...document.querySelectorAll("details.ds-code")];
  fold.hidden = false;
  const opened = () => codes.every(code => code.open);
  fold.addEventListener("click", () => {
    const open = !opened();
    for (const code of codes) code.open = open;
  });
  for (const code of codes) code.addEventListener("toggle", () => {
    fold.textContent = opened() ? "收起全部代码" : "展开全部代码";
  });
}

for (const figure of document.querySelectorAll("[data-trace]")) {
  const frames = [...figure.querySelectorAll(".ds-frame")];
  const [back, next] = figure.querySelectorAll("button");
  let i = 0;
  function show(step) {
    frames[i].hidden = true;
    i = step;
    frames[i].hidden = false;
    back.disabled = i === 0;
    next.textContent = i === frames.length - 1 ? "重看 ↺" : "下一步 →";
    next.setAttribute("aria-label", i === frames.length - 1 ? "重看" : "下一步");
    figure.querySelector("output").textContent = (i + 1) + " / " + frames.length;
  }
  back.addEventListener("click", () => show(Math.max(0, i - 1)));
  next.addEventListener("click", () => show((i + 1) % frames.length));
  figure.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    show(Math.max(0, Math.min(i + (e.key === "ArrowLeft" ? -1 : 1), frames.length - 1)));
  });
}
