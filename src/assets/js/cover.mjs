import "./reader-dial.mjs";
import { landscapes, drawSurface, trace, iterate } from "./lab/surface.mjs";

const figure = document.querySelector("[data-cover]");
const canvas = figure.querySelector("[data-mesh]");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let index = 0, frame;
function changeSurface(offset) {
  cancelAnimationFrame(frame);
  index = (index+offset+landscapes.length)%landscapes.length;
  const s = landscapes[index], points = [s.start];
  while (!iterate(s,points,s.rate)) { /* stop at convergence or step limit */ }
  figure.querySelector("[data-figure]").textContent = String(index+1).padStart(2,"0");
  figure.querySelector("[data-name]").textContent = s.title;
  for(const a of figure.querySelectorAll("a")) a.hash = "surface-"+(index+1);
  drawSurface(canvas,s);
  const start = performance.now();
  function tick(now) {
    const count = motion.matches ? 1+Math.floor((now-start)/46) : points.length;
    trace(canvas,s,points.slice(0,Math.max(1,count)));
    if(count < points.length) frame=requestAnimationFrame(tick);
  }
  tick(start);
}
changeSurface(0);
figure.querySelector(".plot-switch").hidden=false;
figure.querySelectorAll("button").forEach((b,i)=>b.addEventListener("click",()=>changeSurface(i?1:-1)));
