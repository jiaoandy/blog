import { createHomeSectionRail } from "./home-rail.mjs";

const unitInterval = value => Math.max(0, Math.min(1, value));
const segment = (value, start, end) => unitInterval((value - start) / (end - start));

function drawTransfer(path, bridge, output, track) {
  if (!path || !bridge.height) return;
  const destination = Math.round(track?.height ? track.left + track.width / 2 - bridge.left : bridge.width * 0.14);
  const corner = Math.min(26, Math.round(bridge.height * 0.24));
  const center = Math.round(bridge.height * 0.54);
  path.setAttribute("d", `M${output} 0V${center - corner}l-${corner} ${corner}H${destination + corner}l-${corner} ${corner}V${bridge.height}`);
}

function mountHomeMotion() {
  const root = document.documentElement;
  const progressBar = document.querySelector("[data-page-progress]");
  const assembly = document.querySelector("[data-assembly-scene]");
  if (!assembly || !progressBar) return;

  const masthead = assembly.querySelector(".masthead");
  const figure = masthead.querySelector(".masthead-figure");
  const phaseLabel = masthead.querySelector("[data-assembly-stage]");
  const sheet = document.querySelector("[data-engineering-sheet]");
  const header = document.querySelector(".site-header");
  const bridge = document.querySelector("[data-index-transfer]");
  const bridgePath = bridge?.querySelector("path");
  const index = document.querySelector("#articles");
  const timeline = document.querySelector("[data-timeline-track]");
  const timelineRail = timeline?.querySelector(".timeline-rail");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const sectionRail = createHomeSectionRail(motion);
  let layout;
  let previousHeaderHeight;
  let previousScene;
  let previousChapter;
  let previousTransfer;
  let previousHeading;
  let previousTrackReveal;
  let previousRail;
  let currentEntry;
  let frame;

  function measure(scroll) {
    const viewport = window.innerHeight;
    const max = Math.max(0, root.scrollHeight - viewport);
    const headerHeight = getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
    const rem = Number.parseFloat(getComputedStyle(root).fontSize);
    const topPadding = headerHeight + rem;
    const trackBounds = timelineRail?.getBoundingClientRect();
    const bridgeBounds = bridge.getBoundingClientRect();
    const figureBounds = figure.getBoundingClientRect();
    const plateWidth = Math.min(figure.clientWidth, figure.clientHeight * 800 / 615);
    const outputX = (figure.clientWidth - plateWidth) / 2 + plateWidth * 616 / 800;
    const outputGap = masthead.offsetHeight - figure.offsetTop - figure.offsetHeight;
    const headingTop = index.getBoundingClientRect().top + scroll;
    const indexTop = timeline ? timeline.getBoundingClientRect().top + scroll : 0;
    const entries = Array.from(timeline?.querySelectorAll("[data-timeline-entry]:not([hidden])") ?? [], node => ({
      node,
      top: indexTop + node.offsetTop,
      bottom: indexTop + node.offsetTop + node.offsetHeight,
    }));
    const pinnedTravel = assembly.offsetHeight - masthead.offsetHeight;
    let start = Math.max(0, assembly.getBoundingClientRect().top + scroll - headerHeight - 0.85 * rem);
    let travel = pinnedTravel;
    if (pinnedTravel <= 0) {
      start = Math.max(start, figureBounds.top + scroll - viewport * 0.77);
      travel = Math.max(180, figureBounds.bottom + scroll - topPadding - viewport * 0.14 - start);
    }

    sectionRail?.measure({ scroll, viewport, max, topPadding, rem });
    drawTransfer(bridgePath, bridgeBounds, Math.round(figure.offsetLeft + outputX), trackBounds);
    figure.style.setProperty("--chip-output-x", `${outputX}px`);
    figure.style.setProperty("--chip-output-gap", `${outputGap}px`);
    if (headerHeight !== previousHeaderHeight) {
      root.style.setProperty("--home-sticky-header", `${headerHeight}px`);
      previousHeaderHeight = headerHeight;
    }
    return {
      max, viewport, entries, travel, start, headingTop,
      bridgeTop: bridgeBounds.top + scroll,
      bridgeHeight: bridgeBounds.height,
      trackTop: trackBounds ? trackBounds.top + scroll : 0,
      trackHeight: trackBounds?.height ?? 0,
    };
  }

  function renderScene(progress) {
    if (progress === previousScene) return;
    previousScene = progress;
    const enabled = motion.matches;
    const draft = enabled ? segment(progress, 0.59, 0.87) : 0;
    const exit = enabled ? segment(progress, 0.84, 1) : 0;
    assembly.style.setProperty("--assembly-progress", enabled ? segment(progress, 0.075, 0.65) : 1);
    assembly.style.setProperty("--draft-progress", draft);
    assembly.style.setProperty("--handoff-progress", exit);
    sheet?.style.setProperty("--sheet-line-progress", enabled ? segment(progress, 0.52, 0.94) : 1);
    sheet?.style.setProperty("--sheet-dimension-progress", enabled ? segment(progress, 0.65, 0.96) : 1);

    let chapter = "assembled";
    let label = "装配";
    if (progress >= 0.87) {
      chapter = "transfer";
      label = "接入索引";
    } else if (progress >= 0.59) {
      chapter = "schematic";
      label = "工程剖面";
    } else if (progress >= 0.075) {
      chapter = "disassembly";
      label = "分层拆解";
    }
    if (chapter !== previousChapter) {
      assembly.dataset.assemblyPhase = chapter;
      phaseLabel.textContent = label;
      previousChapter = chapter;
    }
  }

  function renderTransfer(scroll, sceneProgress, { viewport, bridgeTop, bridgeHeight, headingTop, trackTop, trackHeight }) {
    const enabled = motion.matches;
    const transfer = enabled ? Math.min(
      segment(sceneProgress, 0.68, 1),
      segment(scroll + viewport * 0.92, bridgeTop, bridgeTop + Math.max(1, bridgeHeight)),
    ) : 1;
    const heading = enabled ? segment(scroll + viewport * 0.84, headingTop - 16, headingTop + 78) : 1;
    const track = enabled && trackHeight ? segment(scroll + viewport * 0.94, trackTop, trackTop + trackHeight) : 1;
    if (transfer !== previousTransfer) {
      bridge.style.setProperty("--transfer-progress", transfer);
      previousTransfer = transfer;
    }
    if (heading !== previousHeading) {
      index.style.setProperty("--index-heading-reveal", heading);
      previousHeading = heading;
    }
    if (timelineRail && track !== previousTrackReveal) {
      timelineRail.style.setProperty("--index-track-reveal", track);
      previousTrackReveal = track;
    }
  }

  function update() {
    frame = undefined;
    const scroll = window.scrollY;
    layout ??= measure(scroll);
    const { max, viewport, entries, start, travel, trackTop, trackHeight } = layout;
    const scrolled = max > 0 ? unitInterval(scroll / max) : 0;
    const sceneProgress = motion.matches ? segment(scroll, start, start + travel) : 0;
    const readingLine = scroll + viewport * 0.47;
    const railProgress = trackHeight ? unitInterval((readingLine - trackTop) / trackHeight) : 0;
    const lastEntry = entries.at(-1);
    let nextEntry;

    for (const entry of entries) {
      if (entry.top > readingLine) break;
      nextEntry = entry === lastEntry && entry.bottom < readingLine ? undefined : entry.node;
    }

    sectionRail?.render(scroll, max);
    renderScene(sceneProgress);
    renderTransfer(scroll, sceneProgress, layout);
    progressBar.style.setProperty("--page-progress", scrolled);
    if (timelineRail && railProgress !== previousRail) {
      timelineRail.style.setProperty("--timeline-progress", railProgress);
      previousRail = railProgress;
    }
    if (nextEntry !== currentEntry) {
      currentEntry?.removeAttribute("data-index-current");
      nextEntry?.setAttribute("data-index-current", "");
      currentEntry = nextEntry;
    }
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  function refreshLayout() {
    layout = undefined;
    schedule();
  }

  function syncMotion() {
    assembly.toggleAttribute("data-assembly-ready", motion.matches);
    previousScene = undefined;
    refreshLayout();
  }

  motion.addEventListener("change", syncMotion);
  timeline?.addEventListener("timelinechange", refreshLayout);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  window.addEventListener("resize", refreshLayout);
  window.addEventListener("pageshow", refreshLayout);
  window.addEventListener("load", refreshLayout, { once: true });
  document.addEventListener("visibilitychange", refreshLayout);
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(refreshLayout);
    observer.observe(document.body);
    observer.observe(header);
    observer.observe(assembly);
    if (timeline) observer.observe(timeline);
  }
  syncMotion();
}

mountHomeMotion();
