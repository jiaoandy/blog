const tokens = s => s.trim() ? s.trim().split(/\s+/) : [];
const ints = a => a.every(t => /^[-+]?\d+$/.test(t) && Number.isSafeInteger(Number(t)));
const same = (a,b) => a.length === b.length && a.every((v,i) => v === b[i]);

// Accept either middle element, and every other shape satisfying both the
// exact in-order sequence and the height bound at every node.
function validTree(out,input) {
  const a = tokens(input).slice(1).map(Number);
  if (!a.length) return same(out,["#"]);
  if (!out.length || out.length > 2*a.length+1 || out[0]==="#" ||
      !ints(out.filter(t=>t!=="#"))) return false;
  const root = {x:Number(out[0])}, queue=[root];
  let i=1;
  for(let j=0;j<queue.length && i<out.length;j++) {
    for (const side of ["l","r"]) {
      if(i>=out.length) break;
      const v=out[i++];
      if(v!=="#") {
        const child={x:Number(v)};
        queue[j][side]=child;
        queue.push(child);
      }
    }
  }
  if (i!==out.length || queue.length!==a.length) return false;
  let pos=0;
  function check(p) {
    if (!p) return 0;
    const l=check(p.l);
    if (l<0 || a[pos++]!==p.x) return -1;
    const r=check(p.r);
    return r<0 || Math.abs(l-r)>1 ? -1 : Math.max(l,r)+1;
  }
  return check(root)>=0;
}

export function accepts(mode,stdout,test) {
  const a=tokens(stdout), b=tokens(test.output);
  if(mode==="bst") return validTree(a,test.input);
  if(mode==="unordered") return same(a.sort(),b.sort());
  if(mode==="parity" && b[0]!=="EMPTY") {
    if (a.length!==b.length || !ints(a)) return false;
    let odd=false;
    for(const v of a) {
      if(Number(v)%2) odd=true;
      else if(odd) return false;
    }
    const sorted = arr => arr.map(Number).sort((x,y)=>x-y);
    return same(sorted(a), sorted(b));
  }
  return same(a,b);
}
