// Section markers are evenly spaced on the dial, even when sections differ in
// height. Both dragging and normal scroll use the same piecewise linear map.
const rail = document.querySelector(".reader-dial");
const knob = rail.querySelector(".dial-head");
const readout = knob.querySelector("b");
const links = Array.from(rail.querySelectorAll(".dial-stop"));
const labels = links.map(a => a.querySelector(".dial-label").textContent);
const sections = links.map(a => document.querySelector(a.hash));
const notes = document.querySelector(".note-rows");
const last = links.length - 1;
const clamp = (n, max) => Math.min(max, Math.max(0, n));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let stops = [], active = -1, pending = false, drag = null;

function positionFor(y) {
  let i = 0;
  while (i < last - 1 && y >= stops[i + 1]) i++;
  return i + clamp((y - stops[i]) / Math.max(1, stops[i + 1] - stops[i]), 1);
}

function scrollFor(position) {
  const i = Math.min(Math.floor(position), last - 1);
  return stops[i] + (position - i) * (stops[i + 1] - stops[i]);
}

function render(position) {
  rail.style.setProperty("--travel", position / last);
  const nearest = Math.round(position);
  if (nearest === active) return;
  active = nearest;
  readout.textContent = String(active + 1).padStart(2, "0");
  knob.setAttribute("aria-valuenow", active + 1);
  knob.setAttribute("aria-valuetext", labels[active]);
  links.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function update() {
  pending = false;
  const rect = notes.getBoundingClientRect();
  // During a drag, use the pointer's position directly so scroll rounding and
  // delayed scroll events cannot move the knob away from the pointer.
  if (!drag) render(positionFor(scrollY));
  if (rect.height) notes.style.setProperty("--read", clamp((innerHeight * .52 - rect.top) / rect.height, 1));
}

function measure() {
  const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const ideal = sections.map((s, i) => i ? s.getBoundingClientRect().top + scrollY - top : 0);
  // Keep the final two chapters independently reachable on tall displays.
  const gap = Math.min(innerHeight * .24, max / (last + 1));
  stops = ideal.slice();
  stops[last] = max;
  for (let i = last - 1; i > 0; i--) {
    stops[i] = Math.max(gap * i, Math.min(ideal[i], stops[i + 1] - gap));
    sections[i].style.scrollMarginTop = Math.max(0, ideal[i] - stops[i]) + "px";
  }
  rail.hidden = max < 120;
  update();
}

function goTo(index, animate) {
  const target = clamp(index, last);
  const hash = links[target].hash;
  if (location.hash !== hash) history.replaceState(history.state, "", hash);
  window.scrollTo({ top: stops[target], behavior: animate && !reducedMotion.matches ? "smooth" : "instant" });
  update();
}

function startDrag(event) {
  if (drag || !event.isPrimary || event.button !== 0) return;
  const height = rail.getBoundingClientRect().height;
  if (!height) return;
  event.preventDefault();
  // Stop any running anchor animation. Keep the initial grab offset even
  // when the pointer starts near the top or bottom edge of the knob.
  window.scrollTo({ top: scrollY, behavior: "instant" });
  knob.focus({ preventScroll: true });
  knob.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId, y: event.clientY, origin: positionFor(scrollY),
    scroll: scrollY, scale: last / height, moved: false
  };
  rail.classList.add("is-dragging");
}

function moveDrag(event) {
  if (event.pointerId !== drag?.id) return;
  const distance = event.clientY - drag.y;
  if (!drag.moved && Math.abs(distance) < 2) return;
  drag.moved = true;
  const position = clamp(drag.origin + distance * drag.scale, last);
  window.scrollTo({ top: scrollFor(position), behavior: "instant" });
  render(position);
}

function release() {
  const { id } = drag;
  drag = null;
  rail.classList.remove("is-dragging");
  if (knob.hasPointerCapture(id)) knob.releasePointerCapture(id);
}

function finishDrag(event) {
  if (event.pointerId !== drag?.id) return;
  moveDrag(event);
  const snap = drag.moved || Math.abs(scrollY - stops[active]) > 1;
  release();
  if (snap) goTo(active, true);
  else update();
}

function cancelDrag() {
  if (!drag) return;
  release();
  update();
}

knob.addEventListener("pointerdown", startDrag);
knob.addEventListener("pointermove", moveDrag);
knob.addEventListener("pointerup", finishDrag);
for (const type of ["pointercancel", "lostpointercapture"]) {
  knob.addEventListener(type, event => {
    if (event.pointerId === drag?.id) cancelDrag();
  });
}
knob.addEventListener("keydown", event => {
  if (drag) {
    if (event.key === "Escape") {
      event.preventDefault();
      const origin = drag.scroll;
      cancelDrag();
      window.scrollTo({ top: origin, behavior: "instant" });
    }
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const destinations = {
    ArrowUp: active - 1, ArrowLeft: active - 1, PageUp: active - 1,
    ArrowDown: active + 1, ArrowRight: active + 1, PageDown: active + 1,
    Home: 0, End: last
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  goTo(destinations[event.key], false);
});

window.addEventListener("blur", cancelDrag);
window.addEventListener("pagehide", cancelDrag);
window.addEventListener("resize", () => { cancelDrag(); measure(); });
window.addEventListener("scroll", () => {
  if (!pending) { pending = true; requestAnimationFrame(update); }
}, { passive: true });
new ResizeObserver(measure).observe(document.body);
measure();

// Correct a direct fragment restored before the native scroll margins were
// measured, without overriding a manually restored scroll position.
function settleAnchor() {
  const i = links.findIndex(a => a.hash === location.hash);
  if (i <= 0 || i >= last) return;
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  const margin = parseFloat(getComputedStyle(sections[i]).scrollMarginTop);
  if (margin > 1 && Math.abs(sections[i].getBoundingClientRect().top - top) < 2) {
    sections[i].scrollIntoView({ behavior: "instant", block: "start" });
  }
}
window.addEventListener("pageshow", () => requestAnimationFrame(settleAnchor), { once: true });
