const gearwork = document.querySelector("[data-lab-gears]");
const toggle = document.querySelector("[data-lab-gear-toggle]");
const label = toggle.querySelector("[data-lab-gear-label]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const desktop = matchMedia("(width > 48rem) and ((hover: hover) or (pointer: fine) or (pointer: none))");
let paused = false;
let inView = typeof IntersectionObserver !== "function";

function update() {
  const canAnimate = desktop.matches && !reducedMotion.matches;
  gearwork.toggleAttribute("data-running", canAnimate && !paused && !document.hidden && inView);
  toggle.toggleAttribute("data-paused", paused);
  toggle.hidden = !canAnimate;
  label.textContent = paused ? "恢复齿轮" : "暂停齿轮";
}

toggle.addEventListener("click", () => {
  paused = !paused;
  update();
});
if (typeof IntersectionObserver === "function") {
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  });
  observer.observe(gearwork.parentElement);
}
desktop.addEventListener("change", update);
reducedMotion.addEventListener("change", update);
document.addEventListener("visibilitychange", update);
update();
