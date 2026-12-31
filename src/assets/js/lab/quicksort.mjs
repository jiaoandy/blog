import { traceQuickSort } from "./quicksort-model.mjs";

const labels = {
  start: "待播放",
  pivot: "选基准",
  left: "左指针扫描",
  right: "右指针扫描",
  swap: "交换",
  split: "分区",
  done: "完成",
};

function makePointer(label, side) {
  const node = document.createElement("span");
  node.className = `sort-pointer sort-pointer--${side}`;
  node.textContent = label;
  return node;
}

function bracket(first, last, emphasis) {
  const node = document.createElement("span");
  node.className = `sort-bracket sort-bracket--${emphasis}`;
  node.style.gridColumn = `${first + 1} / ${last + 2}`;
  return node;
}

function mount(root) {
  const stage = root.querySelector("[data-sort-stage]");
  const board = root.querySelector("[data-sort-slots]");
  const rail = root.querySelector("[data-sort-pointers]");
  const brackets = root.querySelector("[data-sort-brackets]");
  const controls = root.querySelector("[data-sort-controls]");
  const input = root.querySelector("[data-sort-input]");
  const playback = root.querySelector("[data-sort-play]");
  const previous = root.querySelector("[data-sort-prev]");
  const next = root.querySelector("[data-sort-next]");
  const reset = root.querySelector("[data-sort-reset]");
  const slider = root.querySelector("[data-sort-step]");
  const count = root.querySelector("[data-sort-count]");
  const phase = root.querySelector("[data-sort-phase]");
  const status = root.querySelector("[data-sort-status]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const details = root.closest("details");
  const left = makePointer("i", "left");
  const right = makePointer("j", "right");
  rail.append(left, right);

  let values = [];
  let tiles = [];
  let slots = [];
  let frames = [];
  let animations = [];
  let cursor = 0;
  let timer = null;

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function positionPointer(node, column, scanning) {
    node.hidden = column == null || column < 0 || column >= slots.length;
    if (!node.hidden) node.style.gridColumn = column + 1;
    node.toggleAttribute("data-scanning", scanning);
  }

  function move(node, old, lifted) {
    if (!old || node.hidden) return;
    const target = node.getBoundingClientRect();
    const dx = old.x - target.x;
    if (Math.abs(dx) < 1) return;
    const rise = lifted ? Math.sign(dx) * Math.min(48, target.height * 0.57) : 0;
    const keyframes = [
      { transform: `translateX(${dx}px)`, offset: 0 },
      { transform: `translate(${dx * 0.5}px, ${rise}px)`, offset: 0.5 },
      { transform: "translate(0, 0)", offset: 1 },
    ];
    if (lifted) {
      for (const keyframe of keyframes) keyframe.zIndex = 2;
    }
    const animation = node.animate(keyframes, {
      duration: lifted ? 480 : 230,
      easing: "cubic-bezier(.32,.07,.28,1)",
    });
    animations.push(animation);
  }

  function render({ animate = false, announce = true } = {}) {
    const frame = frames[cursor];
    const finished = frame.kind === "done";
    if (finished) pause();

    for (const animation of animations) animation.cancel();
    animations = [];
    const hasMotion = animate && !motion.matches && typeof left.animate === "function";
    const positions = hasMotion ? new Map([...tiles, left, right].filter(node => !node.hidden)
      .map(node => [node, node.getBoundingClientRect()])) : null;
    for (const [index, id] of frame.order.entries()) {
      const tile = tiles[id];
      const slot = slots[index];
      if (tile.parentElement !== slot) slot.append(tile);
      tile.toggleAttribute("data-outside", frame.lo != null && (index < frame.lo || index > frame.hi));
      tile.toggleAttribute("data-pivot", id === frame.pivot);
      tile.toggleAttribute("data-sorted", finished);
      tile.toggleAttribute("data-left", index === frame.left);
      tile.toggleAttribute("data-right", index === frame.right);
    }
    rail.toggleAttribute("data-overlap", frame.left != null && frame.left === frame.right);
    positionPointer(left, frame.left, frame.kind === "left");
    positionPointer(right, frame.right, frame.kind === "right");
    if (frame.kind === "split") {
      brackets.replaceChildren(bracket(frame.lo, frame.split, "left"), bracket(frame.split + 1, frame.hi, "right"));
    } else {
      brackets.replaceChildren(...(frame.lo == null ? [] : [bracket(frame.lo, frame.hi, "active")]));
    }
    if (positions) {
      for (const tile of tiles) move(tile, positions.get(tile), true);
      for (const marker of [left, right]) move(marker, positions.get(marker), false);
    }

    const description = `${labels[frame.kind]}。数组：${frame.order.map(id => values[id]).join("，")}` +
      (frame.pivot != null ? `。基准：${values[frame.pivot]}` : "");
    stage.setAttribute("aria-label", description);
    if (announce || finished) status.textContent = description;
    phase.textContent = labels[frame.kind];
    count.textContent = `${cursor + 1} / ${frames.length}`;
    slider.value = cursor;
    slider.setAttribute("aria-valuetext", `${cursor + 1} / ${frames.length}，${labels[frame.kind]}`);
    previous.disabled = cursor === 0;
    next.disabled = finished;
    playback.textContent = timer !== null ? "暂停" : finished ? "重播" : "播放";
  }

  function choosePreset() {
    pause();
    values = JSON.parse(input.value);
    frames = traceQuickSort(values);
    cursor = 0;
    stage.style.setProperty("--sort-size", values.length);
    tiles = values.map((value, id) => {
      const tile = document.createElement("span");
      tile.className = "sort-tile";
      tile.textContent = value;
      tile.dataset.tile = id;
      tile.dataset.tone = id % 4;
      return tile;
    });
    slots = tiles.map(tile => {
      const slot = document.createElement("span");
      slot.className = "sort-slot";
      slot.append(tile);
      return slot;
    });
    board.replaceChildren(...slots);
    slider.max = frames.length - 1;
    render();
  }

  function goTo(target, animate) {
    pause();
    cursor = Math.max(0, Math.min(target, frames.length - 1));
    render({ animate });
  }

  input.addEventListener("change", choosePreset);
  playback.addEventListener("click", () => {
    if (timer !== null) pause();
    else {
      if (cursor === frames.length - 1) cursor = 0;
      timer = setInterval(() => {
        cursor += 1;
        render({ animate: true, announce: false });
      }, 590);
    }
    render({ announce: false });
  });
  previous.addEventListener("click", () => goTo(cursor - 1, true));
  next.addEventListener("click", () => goTo(cursor + 1, true));
  reset.addEventListener("click", () => goTo(0, false));
  slider.addEventListener("input", () => goTo(Number(slider.value), false));
  details?.addEventListener("toggle", () => {
    if (!details.open && timer !== null) goTo(cursor, false);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer !== null) goTo(cursor, false);
  });
  choosePreset();
  controls.hidden = false;
}

for (const root of document.querySelectorAll("[data-sort-visual]")) mount(root);
