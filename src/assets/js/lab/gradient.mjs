import { landscapes, drawSurface, trace, iterate } from "./surface.mjs";

const root = document.querySelector("[data-descent]");
const field = name => root.querySelector("[data-"+name+"]");
const rate = field("rate"), play = field("play"), select = field("landscape");
const visual = field("mesh");
let surface, timer, points, done;

function drawHistory() {
  const losses = points.map(p=>surface.loss(...p));
  const high = Math.max(...losses,1e-8);
  const width = Math.max(12,losses.length-1);
  const coords = losses.map((loss,i)=>[4+352*i/width,43-38*loss/high]);
  field("history").setAttribute("points",coords.join(" "));
  const [x,y]=coords.at(-1);
  field("cursor").setAttribute("cx",x);
  field("cursor").setAttribute("cy",y);
  const change = 100*(losses.at(-1)/losses[0]-1);
  field("change").textContent = points.length===1 ? "初始值" :
    "较起点 "+(change>0?"+":"")+change.toFixed(1)+"%";
}

function readings() {
  drawHistory();
  trace(visual,surface,points);
  const [x,y] = points.at(-1);
  field("coordinates").textContent = "w₁ "+x.toFixed(3)+"   /   w₂ "+y.toFixed(3);
  field("step").textContent = points.length-1;
  field("loss").textContent = surface.loss(x,y).toFixed(5);
  field("value").textContent = Number(rate.value).toFixed(3);
}

function pause(message) {
  clearInterval(timer);
  timer=null;
  play.textContent = done ? "重新开始" : points.length>1 ? "继续" : "开始";
  field("state").textContent = message;
}

function reset() {
  points=[surface.start];
  done="";
  field("next").disabled=false;
  pause("调整学习率后，点击开始或单步。");
  readings();
}

function step() {
  if (done) return;
  done = iterate(surface,points,Number(rate.value));
  readings();
  if (done) {
    pause(done);
    field("next").disabled=true;
  }
}

function mount() {
  const index=landscapes.findIndex((s,i)=>location.hash==="#surface-"+(i+1));
  select.selectedIndex=Math.max(index,0);
  surface=landscapes[select.selectedIndex];
  rate.value=surface.rate;
  field("hint").textContent=surface.hint;
  drawSurface(visual,surface);
  reset();
}

select.addEventListener("change",()=>{ location.hash="surface-"+(select.selectedIndex+1); });
window.addEventListener("hashchange",mount);
play.addEventListener("click",()=>{
  if(timer) { pause("已暂停"); return; }
  if(done) reset();
  play.textContent="暂停";
  field("state").textContent="运行中";
  timer=setInterval(step,230);
  step();
});
field("next").addEventListener("click",()=>{step(); if(!done) pause("单步执行");});
field("reset").addEventListener("click",reset);
rate.addEventListener("input",()=>{
  if(done) reset();
  field("value").textContent=Number(rate.value).toFixed(3);
});
document.addEventListener("visibilitychange",()=>{ if(document.hidden && timer) pause("已暂停"); });
mount();
