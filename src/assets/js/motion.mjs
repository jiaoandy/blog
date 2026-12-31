function revealOnEntry(selector, state) {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  if (!motion.matches || typeof IntersectionObserver !== "function") return;

  const targets = document.querySelectorAll(selector);
  if (!targets.length) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset[state] = "visible";
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -6% 0px" });

  for (const target of targets) {
    target.dataset[state] = "pending";
    observer.observe(target);
  }
}

function mountPageProgress() {
  const progressBar = document.querySelector("[data-page-progress]:not(.page-progress--post)");
  if (!progressBar || document.body.classList.contains("home-page")) return;
  let frame;

  function update() {
    frame = undefined;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
    progressBar.style.setProperty("--page-progress", scrolled);
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  if (typeof ResizeObserver === "function") new ResizeObserver(schedule).observe(document.body);
  schedule();
}

function mountIndexClock() {
  const clock = document.querySelector("[data-index-clock]");
  if (!clock) return;

  const format = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const minute = 60_000;
  let timer;

  function refresh() {
    const now = new Date();
    clock.textContent = format.format(now);
    clock.dateTime = now.toISOString();
    timer = setTimeout(refresh, minute - now.getTime() % minute);
  }

  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    if (!document.hidden) refresh();
  });

  refresh();
  clock.parentElement.hidden = false;
}

revealOnEntry("[data-reveal-media], .post-content img, .page-content img", "mediaReveal");
revealOnEntry("[data-timeline-entry]", "indexReveal");
mountPageProgress();
mountIndexClock();
