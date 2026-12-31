function addCopyButtons() {
  const blocks = document.querySelectorAll(".post-content pre, .page-content pre, pre[data-code-sample]");
  for (const block of blocks) {
    const code = block.querySelector("code");
    if (!code) continue;

    const wrapper = document.createElement("div");
    const bar = document.createElement("div");
    const label = document.createElement("span");
    const button = document.createElement("button");
    const status = document.createElement("span");
    const language = Array.from(code.classList).find(token => token.startsWith("language-"));
    wrapper.className = "code-frame";
    bar.className = "code-bar";
    label.textContent = block.dataset.codeSample || language?.slice(9) || "代码";
    button.type = "button";
    button.textContent = "复制";
    button.setAttribute("aria-label", "复制代码");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");
    const after = block.nextElementSibling;
    const link = after?.matches(".example-link") ? after : after?.querySelector(":scope > .example-link");
    if (link) {
      label.textContent = "C++17";
      bar.append(label, link, button, status);
      if (after !== link && !after.textContent.trim()) after.remove();
    } else {
      bar.append(label, button, status);
    }
    block.before(wrapper);
    wrapper.append(bar, block);

    let reset;
    button.addEventListener("click", async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = "已复制";
        status.textContent = "代码已复制";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = "已选中";
        status.textContent = "已选中代码，请使用系统复制快捷键";
      }
      reset = setTimeout(() => {
        button.textContent = "复制";
        status.textContent = "";
      }, 2300);
    });
  }
}

function mountReadingMap() {
  const article = document.querySelector("[data-reading-article]");
  const map = document.querySelector("[data-reading-map]");
  if (!article || !map) return;
  const nav = map.querySelector("[data-reading-links]");
  const progress = map.querySelector("[data-reading-progress]");
  const pageProgress = document.querySelector("[data-page-progress]");
  const sections = Array.from(article.querySelectorAll(".post-content h2, .post-content h3"));
  const list = document.createElement("ul");

  const entries = sections.map((heading, index) => {
    if (!heading.id) {
      let id = "section-" + (index + 1);
      while (document.getElementById(id)) id += "-part";
      heading.id = id;
    }
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + encodeURIComponent(heading.id);
    link.textContent = heading.textContent.trim();
    row.classList.toggle("reading-subsection", heading.tagName === "H3");
    row.append(link);
    list.append(row);
    return { heading, link };
  });
  if (entries.length) nav.append(list);
  else nav.hidden = true;

  map.hidden = false;
  let marked;
  let frame = 0;
  function update() {
    frame = 0;
    const header = document.querySelector(".site-header");
    const stickyHeader = header && getComputedStyle(header).position === "sticky";
    const offset = (stickyHeader ? header.getBoundingClientRect().height : 0) + 32;
    const bounds = article.getBoundingClientRect();
    const visibleHeight = Math.max(1, window.innerHeight - offset);
    const travel = bounds.height - visibleHeight;
    const amount = travel <= 0 ? Number(bounds.bottom <= window.innerHeight) : (offset - bounds.top) / travel;
    let active;
    for (const entry of entries) {
      if (entry.heading.getBoundingClientRect().top > offset + 10) break;
      active = entry.link;
    }
    const completion = Math.min(1, Math.max(0, amount));
    progress.value = completion * 100;
    pageProgress?.style.setProperty("--page-progress", completion);
    if (active !== marked) {
      marked?.removeAttribute("aria-current");
      active?.setAttribute("aria-current", "location");
      marked = active;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  if (typeof ResizeObserver === "function") new ResizeObserver(schedule).observe(article);
  schedule();
}

addCopyButtons();
mountReadingMap();
