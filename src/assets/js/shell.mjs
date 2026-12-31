import { mountArticleFilters, urlWithArticleFilters } from "./article-filters.mjs";

const scopeNames = { category: "分类", tag: "标签" };
const resultLimit = 12;

function normalize(text) {
  return text.normalize("NFKC").toLowerCase().trim();
}

function readQuery(value) {
  const scopes = {};
  const words = normalize(value).replace(/第\s*k\s*小/g, "第k小").replace(
    /(?:^|\s)(分类|category|标签|tag)\s*:(?:\s*(?:"([^"]*)"|((?!(?:分类|category|标签|tag)\s*:)\S+)))?/g,
    (_, field, quoted, term) => {
      const key = field === "分类" || field === "category" ? "category" : "tag";
      scopes[key] = (quoted ?? term ?? "").trim();
      return " ";
    },
  ).trim().split(/\s+/).filter(Boolean);
  return { scopes, words };
}

function collectTerms(posts) {
  return Object.fromEntries(Object.keys(scopeNames).map(key => {
    const counts = new Map();
    for (const post of posts) {
      for (const name of new Set(post.terms[key])) counts.set(name, (counts.get(name) || 0) + 1);
    }
    const terms = Array.from(counts, ([name, count]) => ({ name, count, search: normalize(name) }));
    terms.sort((left, right) => left.name.localeCompare(right.name, "zh-CN"));
    return [key, terms];
  }));
}

function mountCommandPanel() {
  const panel = document.getElementById("command-panel");
  const trigger = document.querySelector("[data-command-open]");
  if (!panel || typeof panel.showModal !== "function" || !trigger) return;

  const query = panel.querySelector("[data-command-query]");
  const results = panel.querySelector("[data-command-results]");
  const status = panel.querySelector("[data-command-status]");
  const commands = Array.from(results.querySelectorAll("a"), link => ({
    title: link.firstChild.textContent.trim(),
    url: link.getAttribute("href"),
    note: link.querySelector("span").textContent,
    search: normalize(link.textContent + " " + link.getAttribute("href")),
  }));
  let posts = [];
  let taxonomy = collectTerms(posts);
  let options = [];
  let selectedIndex = -1;
  let loading = false;
  let loaded = false;
  let failed = false;
  let opener;

  function scopeResult(selection, title, count) {
    return { title, url: urlWithArticleFilters(panel.dataset.archiveUrl, selection).href, note: count + " 篇" };
  }

  function findScopeResults(scopes, words) {
    const keys = Object.keys(scopes);
    const phrase = words.join(" ");
    if (keys.length === 0) {
      return Object.entries(taxonomy).flatMap(([key, terms]) => terms
        .filter(term => term.search === phrase)
        .map(term => scopeResult({ [key]: term.name }, `${scopeNames[key]} ${term.name}`, term.count)));
    }

    if (keys.length === 1) {
      const [key] = keys;
      const term = scopes[key];
      return taxonomy[key].filter(option => option.search.includes(term))
        .sort((left, right) => Number(right.search === term) - Number(left.search === term))
        .map(option => scopeResult({ [key]: option.name }, `${scopeNames[key]} ${option.name}`, option.count));
    }

    const category = taxonomy.category.find(term => term.search === scopes.category);
    const tag = taxonomy.tag.find(term => term.search === scopes.tag);
    if (!category || !tag) return [];
    const count = posts.filter(post => post.terms.category.includes(category.name) && post.terms.tag.includes(tag.name)).length;
    return [scopeResult({ category: category.name, tag: tag.name }, `${category.name} / ${tag.name}`, count)];
  }

  function findResults() {
    const { scopes, words } = readQuery(query.value);
    const scopeKeys = Object.keys(scopes);
    if (!words.length && !scopeKeys.length) return commands.concat(posts.slice(0, 3));

    const scopeMatches = findScopeResults(scopes, words);
    if (!words.length && scopeKeys.every(key => !scopes[key])) return scopeMatches;

    const textMatches = entry => words.every(word => entry.search.includes(word) || entry.compact?.includes(word));
    const matchingPosts = posts.filter(post => textMatches(post) && scopeKeys.every(key =>
      post.terms[key].some(term => normalize(term).includes(scopes[key])),
    ));
    if (words.length) {
      const phrase = words.join(" ");
      const titleRank = post => post.titleKey === phrase ? 2 : Number(post.titleKey.includes(phrase));
      matchingPosts.sort((left, right) => titleRank(right) - titleRank(left));
    }
    if (scopeKeys.length) return words.length ? matchingPosts.concat(scopeMatches) : scopeMatches.concat(matchingPosts);

    const navigationMatches = commands.filter(textMatches);
    const exactTitles = matchingPosts.filter(post => post.titleKey === words.join(" "));
    return exactTitles.concat(scopeMatches, navigationMatches, matchingPosts.slice(exactTitles.length));
  }

  function select(index, follow = false) {
    options[selectedIndex]?.setAttribute("aria-selected", "false");
    selectedIndex = index;
    const option = options[index];
    if (!option) {
      query.removeAttribute("aria-activedescendant");
      return;
    }
    option.setAttribute("aria-selected", "true");
    query.setAttribute("aria-activedescendant", option.id);
    if (follow) option.scrollIntoView({ block: "nearest" });
  }

  function render(retainSelection = false) {
    const matches = findResults();
    const selectedUrl = retainSelection ? options[selectedIndex]?.href : undefined;
    const links = document.createDocumentFragment();
    options = matches.slice(0, resultLimit).map((entry, index) => {
      const link = document.createElement("a");
      const title = document.createElement("strong");
      const note = document.createElement("span");
      link.href = entry.url;
      link.id = `command-option-${index + 1}`;
      link.tabIndex = -1;
      link.setAttribute("role", "option");
      link.setAttribute("aria-selected", "false");
      title.className = "command-result-title";
      title.textContent = entry.title;
      note.className = "command-result-note";
      note.textContent = entry.note;
      link.append(title, note);
      links.append(link);
      return link;
    });
    results.replaceChildren(links);
    results.hidden = !options.length;
    if (!retainSelection) results.scrollTop = 0;
    query.setAttribute("aria-expanded", String(panel.open && options.length > 0));
    selectedIndex = -1;
    const restoredIndex = options.findIndex(option => option.href === selectedUrl);
    select(options.length ? Math.max(0, restoredIndex) : -1, restoredIndex >= 0);

    if (loading) {
      status.textContent = "正在加载文章索引";
    } else if (failed) {
      status.textContent = "搜索索引暂不可用，可继续搜索页面";
    } else if (query.value.trim()) {
      status.textContent = matches.length > resultLimit
        ? `找到 ${matches.length} 项，显示前 ${resultLimit} 项`
        : matches.length ? "找到 " + matches.length + " 项" : "没有找到相关内容";
    } else {
      status.textContent = posts.length ? "站内导航与最新文章" : "站内导航";
    }
  }

  async function loadPosts() {
    if (loading || loaded) return;
    loading = true;
    failed = false;
    render(true);
    try {
      const response = await fetch(panel.dataset.searchUrl, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Could not load search index");
      const index = await response.json();
      posts = index.map(({ title, url, category, tags, kind, keywords }) => {
        const terms = { category: category ? [category] : [], tag: Array.isArray(tags) ? tags : [] };
        return {
          title, url, terms, note: kind || category || "文章", titleKey: normalize(title),
          search: normalize([title, category, kind, url, keywords, ...terms.tag].join(" ")),
        };
      });
      for (const item of posts) item.compact = item.search.replace(/\s/g,"");
      taxonomy = collectTerms(posts);
      loaded = true;
    } catch {
      failed = true;
    } finally {
      loading = false;
      if (panel.open) render(true);
    }
  }

  function open() {
    if (panel.open) return;
    opener = document.activeElement;
    query.value = "";
    panel.showModal();
    trigger.setAttribute("aria-expanded", "true");
    query.focus({ preventScroll: true });
    render();
    loadPosts();
  }

  trigger.hidden = false;
  trigger.setAttribute("aria-expanded", "false");
  trigger.querySelector("[data-command-shortcut]").textContent = /Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  trigger.addEventListener("click", open);
  query.addEventListener("input", () => render());
  for (const button of panel.querySelectorAll("[data-command-scope]")) {
    button.addEventListener("click", () => {
      query.value = button.dataset.commandScope;
      query.focus();
      render();
    });
  }
  panel.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    query.setAttribute("aria-expanded", "false");
    query.removeAttribute("aria-activedescendant");
    if (opener instanceof HTMLElement && opener !== document.body) opener.focus({ preventScroll: true });
  });

  query.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229 || !options.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const move = event.key === "ArrowDown" ? 1 : -1;
      select((selectedIndex + move + options.length) % options.length, true);
    } else if (event.key === "Enter") {
      event.preventDefault();
      options[selectedIndex]?.click();
    }
  });

  results.addEventListener("pointerover", event => {
    const index = options.indexOf(event.target.closest("[role=option]"));
    if (index >= 0 && index !== selectedIndex) select(index);
  });

  results.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target.closest("[role=option]")) panel.close();
  });

  document.addEventListener("keydown", event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey ||
        event.isComposing || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    if (event.repeat) return;
    if (panel.open) panel.close();
    else open();
  });
}

mountCommandPanel();
mountArticleFilters();
