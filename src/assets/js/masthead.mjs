function mountCategoryDrawer() {
  const drawer = document.querySelector("[data-category-drawer]");
  if (!drawer) return;

  const summary = drawer.querySelector("summary");
  let mouseInside = false;
  let openedByHover = false;

  function closeHover() {
    if (!openedByHover || mouseInside) return;
    const focused = document.activeElement;
    if (drawer.contains(focused) && focused.matches(":focus-visible")) return;
    openedByHover = false;
    drawer.open = false;
  }

  drawer.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    mouseInside = true;
    if (!drawer.open) {
      const room = Math.floor(window.innerHeight - drawer.getBoundingClientRect().top - 12);
      drawer.toggleAttribute("data-drawer-overlay", room >= 120);
      if (room >= 120) drawer.style.setProperty("--drawer-room", room + "px");
      drawer.open = true;
      openedByHover = true;
    }
  });

  drawer.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    mouseInside = false;
    closeHover();
  });

  summary.addEventListener("click", event => {
    if (event.detail > 0 && mouseInside && openedByHover) {
      event.preventDefault();
    } else {
      openedByHover = false;
    }
  });

  drawer.addEventListener("toggle", () => {
    if (drawer.open) return;
    drawer.removeAttribute("data-drawer-overlay");
    drawer.style.removeProperty("--drawer-room");
  });

  drawer.addEventListener("focusout", () => queueMicrotask(closeHover));
  drawer.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !drawer.open) return;
    event.preventDefault();
    openedByHover = false;
    drawer.open = false;
    summary.focus();
  });
}

mountCategoryDrawer();
