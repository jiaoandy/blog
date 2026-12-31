const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createHomeSectionRail(motion) {
  const rail = document.querySelector("[data-home-rail]");
  if (!rail) return;

  const sections = Array.from(rail.querySelectorAll("[data-home-station]"), link => ({
    link,
    target: document.getElementById(link.hash.slice(1)),
  })).filter(section => section.target);
  if (sections.length < 2) return;

  const percent = rail.querySelector("[data-rail-percent]");
  const code = rail.querySelector("[data-rail-code]");
  const name = rail.querySelector("[data-rail-name]");
  const number = rail.querySelector("[data-rail-number]");
  let stops = [];
  let activation = [];
  let current = -1;
  let previousPercent = -1;
  let previousPosition;

  function measure({ scroll, viewport, max, topPadding, rem }) {
    const last = sections.length - 1;
    const spacing = Math.min(18, max / last);
    const placements = sections.slice(1, last).map(({ target }) => {
      const bounds = target.getBoundingClientRect();
      const top = bounds.top + scroll;
      const isFilter = target.id === "article-filters";
      // Whenever it fits, land with the entire filter panel in view.
      const inset = isFilter ? Math.max(topPadding, viewport - bounds.height - rem) : topPadding + 0.3 * rem;
      return { target, top, isFilter, requested: top - inset };
    });

    stops = [0];
    activation = [0];
    for (const [index, item] of placements.entries()) {
      const ceiling = max - spacing * (last - index - 1);
      const stop = clamp(item.requested, stops[index] + spacing, ceiling);
      const lead = Math.min(item.isFilter ? 3 * rem : 0.19 * viewport, (stop - stops[index]) / 3);
      stops.push(stop);
      activation.push(stop - lead);
      const property = item.isFilter ? "--filter-anchor-margin" : "--index-anchor-margin";
      item.target.style.setProperty(property, `${Math.max(0, item.top - stop - topPadding)}px`);
    }
    stops.push(max);
    activation.push(max);
  }

  function render(scroll, max) {
    const last = stops.length - 1;
    if (last < 1) return;

    let segment = 0;
    let index = 0;
    if (max > 0) {
      while (segment < last && stops[segment + 1] <= scroll + 1) segment++;
      while (index < last && activation[index + 1] <= scroll + 1) index++;
    } else {
      index = Math.max(0, sections.findIndex(section => section.link.hash === window.location.hash));
      segment = index;
    }

    // Equal spacing keeps the last two chapters legible. Travel within a segment follows scroll distance.
    const next = stops[segment + 1];
    const part = next > stops[segment] ? clamp((scroll - stops[segment]) / (next - stops[segment]), 0, 1) : 0;
    const position = (segment + part) / last;
    if (position !== previousPosition) {
      rail.style.setProperty("--rail-position", position);
      previousPosition = position;
    }

    const value = max > 0 ? Math.round(100 * clamp(scroll / max, 0, 1)) : 0;
    if (value !== previousPercent) {
      percent.textContent = `${value}%`;
      previousPercent = value;
    }

    if (index !== current) {
      const link = sections[index].link;
      sections[current]?.link.removeAttribute("aria-current");
      link.setAttribute("aria-current", "location");
      for (const [position, section] of sections.entries()) section.link.toggleAttribute("data-station-passed", position < index);
      code.textContent = link.dataset.stationCode;
      name.textContent = link.dataset.stationName;
      number.textContent = link.dataset.stationNumber;
      current = index;
    }

    if (!rail.hasAttribute("data-rail-ready")) rail.setAttribute("data-rail-ready", "");
  }

  rail.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest("[data-home-station]");
    const index = sections.findIndex(section => section.link === link);
    if (index < 0 || stops[index] === undefined) return;

    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(history.state, "", link.hash);
    if (event.detail === 0) {
      const target = sections[index].target;
      (target.querySelector("[data-rail-focus]") ?? target).focus({ preventScroll: true });
    }
    window.scrollTo({ top: stops[index], behavior: motion.matches ? "smooth" : "instant" });
  });

  return { measure, render };
}
