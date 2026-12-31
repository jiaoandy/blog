const filterKeys = ["category", "tag"];

function getEntries(root, selector) {
  return Array.from(root.querySelectorAll(selector), node => ({
    node,
    category: node.dataset.category,
    tags: JSON.parse(node.dataset.tags) ?? [],
  }));
}

function matchesArticle(entry, { category, tag }) {
  return (!category || entry.category === category) && (!tag || entry.tags.includes(tag));
}

export function urlWithArticleFilters(source, selection) {
  const url = new URL(source, document.baseURI);
  for (const key of filterKeys) {
    if (selection[key]) url.searchParams.set(key, selection[key]);
    else url.searchParams.delete(key);
  }
  return url;
}

function replaceFiltersInHistory(selection) {
  const url = urlWithArticleFilters(window.location.href, selection);
  history.replaceState(history.state, "", url);
}

function mountHomeFilters() {
  const region = document.querySelector("[data-home-filters]");
  const timeline = document.querySelector("[data-timeline-track]");
  const controls = Array.from(region?.querySelectorAll("[data-home-filter]") ?? []);
  if (!timeline || !controls.length) return;

  const readout = region.querySelector("[data-home-filter-readout]");
  const status = region.querySelector("[data-home-filter-status]");
  const clear = region.querySelector("[data-home-filter-clear]");
  const viewResults = region.querySelector("[data-home-filter-results]");
  const indexStatus = document.querySelector("[data-home-index-status]");
  const jump = document.querySelector("[data-home-filter-jump]");
  const empty = document.querySelector("[data-home-filter-empty]");
  const more = timeline.querySelector("[data-timeline-more]");
  const moreDate = more.querySelector(".timeline-date");
  const moreLink = more.querySelector(".timeline-archive");
  const archiveUrl = moreLink.href;
  const limit = Number(timeline.dataset.postLimit);
  const entries = getEntries(timeline, "[data-timeline-entry]");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let visibleEntries = entries.slice(0, limit);
  let selection = { category: "", tag: "" };
  let animations = [];

  function showMore(entry, active) {
    more.hidden = !entry;
    if (!entry) return;
    const date = entry.node.querySelector(".timeline-date");
    moreDate.hidden = !date;
    if (date) {
      moreDate.dateTime = date.dateTime;
      moreDate.querySelector(".timeline-year").textContent = date.querySelector(".timeline-year").textContent;
      moreDate.querySelector(".timeline-day").textContent = date.querySelector(".timeline-day").textContent;
    }
    moreLink.href = urlWithArticleFilters(archiveUrl, selection);
    moreLink.querySelector(".timeline-preview").textContent = entry.node.querySelector(".card-title a > span").textContent;
    moreLink.querySelector(".timeline-archive-label").textContent = active ? "查看全部匹配文章" : "阅读所有文章";
  }

  function render(animate = false) {
    for (const animation of animations) animation.cancel();
    animations = [];
    const oldPositions = animate && motion.matches
      ? new Map(visibleEntries.map(({ node }) => [node, node.offsetTop]))
      : null;
    const anchor = animate ? { top: region.offsetTop, scroll: window.scrollY } : null;
    const root = document.documentElement;
    if (anchor) root.classList.add("home-filter-updating");

    const matching = entries.filter(entry => matchesArticle(entry, selection));
    visibleEntries = matching.slice(0, limit);
    const visible = new Set(visibleEntries);
    const terms = [selection.category && `分类 ${selection.category}`, selection.tag && `标签 ${selection.tag}`].filter(Boolean);
    const active = terms.length > 0;
    const summary = `${terms.join(" / ")} · ${matching.length} 篇`;

    for (const entry of entries) entry.node.hidden = !visible.has(entry);
    visibleEntries.forEach(({ node }, index) => {
      node.querySelector(".article-card").classList.toggle("article-card--featured", index === 0);
      const ordinal = node.querySelector(".card-ordinal");
      ordinal.textContent = String(index + 1).padStart(2, "0");
      ordinal.setAttribute("aria-label", `第 ${index + 1} 篇`);
    });
    showMore(matching[limit], active);
    timeline.hidden = matching.length === 0;
    empty.hidden = matching.length !== 0;
    indexStatus.textContent = active ? summary + (matching.length > limit ? ` · 展示最近 ${limit} 篇` : "") : `最近 ${visibleEntries.length} 篇`;
    status.textContent = active ? summary : "选择分类或标签";
    readout.toggleAttribute("data-filters-active", active);
    clear.hidden = !active;
    for (const control of controls) {
      control.setAttribute("aria-pressed", String(selection[control.dataset.homeFilter] === control.dataset.filterValue));
    }
    if (anchor) {
      // Use layout offsets because a shorter list can clamp scrollY before the next paint.
      const top = anchor.scroll + region.offsetTop - anchor.top;
      if (Math.abs(top - window.scrollY) > 1) window.scrollTo({ top, behavior: "instant" });
      requestAnimationFrame(() => root.classList.remove("home-filter-updating"));
    }
    timeline.dispatchEvent(new Event("timelinechange"));

    if (!oldPositions) return;
    for (const { node } of visibleEntries) {
      const oldTop = oldPositions.get(node);
      const movement = oldTop === undefined ? 8 : Math.max(-24, Math.min(24, oldTop - node.offsetTop));
      if (!movement) continue;
      animations.push(node.animate([
        { opacity: oldTop === undefined ? 0.55 : 1, transform: `translateY(${movement}px)` },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 245, easing: "cubic-bezier(0.22, 0.75, 0.27, 1)" }));
    }
  }

  function restore() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category") || "";
    const tag = params.get("tag") || "";
    selection = {
      category: entries.some(entry => entry.category === category) ? category : "",
      tag: entries.some(entry => entry.tags.includes(tag)) ? tag : "",
    };
    render();
  }

  for (const control of controls) {
    control.setAttribute("role", "button");
    control.setAttribute("aria-controls", timeline.id);
    control.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const { homeFilter, filterValue } = control.dataset;
      selection[homeFilter] = selection[homeFilter] === filterValue ? "" : filterValue;
      replaceFiltersInHistory(selection);
      render(true);
    });
    control.addEventListener("keydown", event => {
      if (event.key !== " " || event.repeat) return;
      event.preventDefault();
      control.click();
    });
  }

  clear.addEventListener("click", () => {
    selection = { category: "", tag: "" };
    replaceFiltersInHistory(selection);
    viewResults.focus({ preventScroll: true });
    render(true);
  });

  readout.hidden = false;
  jump.hidden = false;
  window.addEventListener("popstate", restore);
  restore();
}

function mountArchiveFilters() {
  const archive = document.querySelector("[data-archive]");
  const controls = archive?.querySelector("[data-archive-controls]");
  if (!controls) return;

  const category = controls.querySelector("[data-archive-category]");
  const tag = controls.querySelector("[data-archive-tag]");
  const clear = controls.querySelector("[data-archive-reset]");
  const count = archive.querySelector("[data-archive-count]");
  const empty = archive.querySelector("[data-archive-empty]");
  const entries = getEntries(archive, "[data-archive-entry]");
  const fields = { category, tag };

  function update(syncUrl = false) {
    const selection = { category: category.value, tag: tag.value };
    const active = Boolean(selection.category || selection.tag);
    let matches = 0;
    for (const entry of entries) {
      const visible = matchesArticle(entry, selection);
      entry.node.hidden = !visible;
      matches += Number(visible);
    }
    count.textContent = (active ? "筛选出 " : "共 ") + matches + " 篇";
    empty.hidden = matches !== 0;
    clear.hidden = !active;
    if (syncUrl) replaceFiltersInHistory(selection);
  }

  const selected = new URLSearchParams(window.location.search);
  for (const [key, field] of Object.entries(fields)) {
    if (Array.from(field.options).some(option => option.value === selected.get(key))) {
      field.value = selected.get(key);
    }
  }
  controls.hidden = false;
  update();
  controls.addEventListener("change", () => update(true));
  clear.addEventListener("click", () => {
    category.value = "";
    tag.value = "";
    update(true);
    category.focus();
  });
}

export function mountArticleFilters() {
  mountHomeFilters();
  mountArchiveFilters();
}
