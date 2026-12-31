const growthFunctions = {
  log: Math.log2,
  linear: n => n,
  square: n => n ** 2,
};

function plotGrowth(evaluate, size) {
  const min = 2;
  const max = 64;
  const end = Math.min(max, Math.max(min, Math.round(size)));
  let x;
  let y;
  let value;
  const points = [];
  for (let n = min; n <= end; n += 1) {
    value = evaluate(n);
    x = 59 + (n - min) / (max - min) * 533;
    y = 202 - Math.log10(value) / Math.log10(max ** 2) * 176;
    points.push(x.toFixed(2) + "," + y.toFixed(2));
  }
  return { path: "M" + points.join("L"), x, y, value };
}

function mountComplexity(root) {
  const stage = root.querySelector("[data-complexity-stage]");
  const input = root.querySelector("[data-complexity-size]");
  const output = root.querySelector("[data-complexity-output]");
  const guide = root.querySelector("[data-plot-guide]");
  const number = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  const series = Object.entries(growthFunctions).map(([id, evaluate]) => ({
    evaluate,
    curve: root.querySelector('[data-curve="' + id + '"]'),
    endpoint: root.querySelector('[data-endpoint="' + id + '"]'),
    output: root.querySelector('[data-value="' + id + '"]'),
  }));

  function update() {
    const size = Number(input.value);
    for (const item of series) {
      const point = plotGrowth(item.evaluate, size);
      item.curve.setAttribute("d", point.path);
      item.endpoint.setAttribute("cx", point.x);
      item.endpoint.setAttribute("cy", point.y);
      item.output.textContent = number.format(point.value);
    }
    const x = series[0].endpoint.getAttribute("cx");
    guide.setAttribute("d", "M" + x + " 24V202");
    output.textContent = size;
  }

  input.addEventListener("input", update);
  update();
  stage.hidden = false;
}

for (const root of document.querySelectorAll("[data-complexity]")) mountComplexity(root);
