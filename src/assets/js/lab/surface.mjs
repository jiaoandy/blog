// Coordinates are normalized to the square [-1, 1]². The cover and lab share
// both the objective functions and the iteration, including the plotted path.
const bell = (x, y, a, b, w, h) => Math.exp(-(((x-a)/w)**2 + ((y-b)/h)**2));
export const landscapes = [
  {
    title: "多峰曲面", start: [-0.51, 0.11], rate: 0.042,
    loss: (x,y) => 0.39 + 1.18*bell(x,y,-0.61,0.115,0.48,0.49)
      + 0.96*bell(x,y,0.42,-0.61,0.54,0.34)
      + 0.47*bell(x,y,0.81,0.79,0.45,0.42)
      - 0.38*bell(x,y,0.31,0.24,0.4,0.43),
    hint: "曲面上有多个低点。沿着橙线，观察每一步的损失如何变化。"
  },
  {
    title: "鞍形曲面", start: [-0.84, 0.26], rate: 0.12, height: 0.72,
    loss: (x,y) => 0.14 + 0.95*x*x + (y*y-0.58)**2,
    hint: "中心沿一个方向向上，沿另一个方向向下。梯度为零的地方也可能是鞍点。"
  },
  {
    title: "狭长谷地", start: [-0.8, 0.57], rate: 0.09,
    loss: (x,y) => 0.04 + 1.8*(y-0.42*x)**2 + 0.2*(x-0.23)**2,
    height: 0.39,
    hint: "调大学习率，观察橙线在谷底两侧来回跳动。再把学习率调小，比较收敛速度。"
  }
];

export function descent(surface, [x, y], rate) {
  const h = 1e-5, f = surface.loss;
  const dx = (f(x+h,y) - f(x-h,y)) / (2*h);
  const dy = (f(x,y+h) - f(x,y-h)) / (2*h);
  return [x-rate*dx, y-rate*dy];
}

export function iterate(surface, points, rate) {
  const next = descent(surface, points.at(-1), rate);
  if (next.some(v => Math.abs(v)>1)) return "超出绘图区，请降低学习率";
  points.push(next);
  const last = points.at(-2);
  if (Math.hypot(last[0]-next[0], last[1]-next[1]) < 0.0005) return "步长小于 0.0005";
  return points.length >= 121 ? "已完成 120 步" : "";
}

const fmt = n => +n.toFixed(2);
// Variation in vertical scale keeps the entire surface in the drawing area.
const project = (x,y,z) => [fmt(350 + 151*(x-y)), fmt(285 + 62*(x+y)-z*148)];
const onSurface = (s,x,y) => project(x,y,s.loss(x,y)*(s.height || 1));
const line = points => "M"+points.join("L");
const path = (d, attrs="") => '<path d="'+d+'" '+attrs+'/>';

function axes() {
  let grid = "", ruler = "";
  for(let i=0; i<=20; i++){
    const v = i/10-1;
    grid += line([project(-1,v,0),project(1,v,0)]) + line([project(v,-1,0),project(v,1,0)]);
    const w = i%5 ? 0.025 : 0.05;
    ruler += line([project(1,v,0),project(1+w,v,0)]) + line([project(v,1,0),project(v,1+w,0)]);
  }
  return '<g fill="none" stroke="#38372f" stroke-width="1">'+
    path(grid,'opacity=".25" stroke-dasharray="2 3"') +
    path(ruler) + path("M48 60V285L350 409L652 285M43 68l5-10 5 10M42 140h12M42 212h12M42 285h12")+
    path("M48 285L350 161L652 285M350 161V29M652 285V165M350 409V433",'stroke-dasharray="4 5" opacity=".55"')+
    path("M76 44h16M84 36v16M620 44h16M628 36v16M76 386h16M84 378v16M620 386h16M628 378v16",'opacity=".65"')+
    '</g><g font-size="15" font-family="Consolas,monospace" fill="#272620"><text x="26" y="53">L</text><text x="174" y="366">w₁</text><text x="507" y="366">w₂</text></g>';
}

// Painter’s algorithm. Fill each strip before drawing its grid so hidden
// lines do not show through the nearer hills. Re-use the mesh while playing.
function mesh(s) {
  const n = 52;
  let result = axes();
  const rows = Array.from({length:n+1}, (_,j)=>Array.from({length:n+1},(_,i)=>onSurface(s,2*i/n-1,2*j/n-1)));
  for(const [i,j] of [[0,0],[0,n],[n,n],[n,0]]){
    result+=path(line([rows[j][i],project(2*i/n-1,2*j/n-1,0)]),'stroke="#302e25" stroke-dasharray="4 4"');
  }
  const ink = "#171813";
  for(let j=1;j<=n;j++){
    const a=rows[j-1], b=rows[j];
    const outline=line(a)+"L"+b.slice().reverse().join("L")+"Z";
    let wires="", shade="";
    for(let i=0;i<=n;i++){
      wires+=line([a[i],b[i]]);
      if(i===n) continue;
      const slope = (b[i][1]-a[i][1])-(b[i+1][1]-b[i][1]);
      if(slope>3.9) {
        const mid=(u,v)=>[fmt((u[0]+v[0])/2),fmt((u[1]+v[1])/2)];
        shade+=line([mid(a[i],a[i+1]),mid(b[i],b[i+1])]);
      }
    }
    result += path(outline,'fill="#f7f5ee" stroke="'+ink+'" stroke-width=".87" stroke-linejoin="round"')+
      path(wires,'stroke="'+ink+'" stroke-width=".96"')+
      (shade ? path(shade,'stroke="'+ink+'" stroke-width=".75" opacity=".64"'):"");
  }
  return result;
}

const meshes = new Map();
export function drawSurface(el, s) {
  if(!meshes.has(s)) meshes.set(s, mesh(s));
  el.innerHTML = '<svg viewBox="0 0 700 445" role="img" aria-label="'+ s.title +'上的梯度下降路径" xmlns="http://www.w3.org/2000/svg">'+
    meshes.get(s)+'<g class="trajectory"></g></svg>';
}

export function trace(el, s, points) {
  const coords=points.map(([x,y])=>onSurface(s,x,y));
  const last=coords.at(-1);
  const accent="#ff4918";
  const dot=([cx,cy],r,fill,stroke,sw)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const curve=line(coords);
  let svg=path(curve,'fill="none" stroke="#fff7ea" stroke-width="7" stroke-linejoin="round"')+
    path(curve,'fill="none" stroke="'+accent+'" stroke-width="3.8" stroke-linejoin="round"');
  let prev;
  for(const point of coords) {
    if(!prev || Math.hypot(point[0]-prev[0],point[1]-prev[1])>17) {
      svg+=dot(point, prev?5.6:8,accent,"#fff7ed",1.8);
      prev=point;
    }
  }
  svg+=dot(last,12,"none",accent,2.5)+dot(last,7,accent,"#fff7ed",2);
  el.querySelector(".trajectory").innerHTML=svg;
}
