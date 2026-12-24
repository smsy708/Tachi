/* 見た目と演出（2026-12-24）：冒頭の言葉・星座の線・空の色 */
(()=>{
  const H=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,NS="http://www.w3.org/2000/svg";
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20100830);

  /* 冒頭の言葉：1文字ずつ現れ、上に星座がつながる */
  const mo=document.querySelector(".motto");
  if(mo){
    const tx=mo.textContent;mo.setAttribute("aria-label",tx);mo.textContent="";
    [...tx].forEach((c,i)=>{const s=document.createElement("span");s.className="c";s.setAttribute("aria-hidden","true");s.style.setProperty("--i",i);s.textContent=c;mo.appendChild(s)});
    const ups=[...tx].map(()=>rnd());let sv=null;
    const draw=()=>{if(sv)sv.remove();const cs=[...mo.querySelectorAll(".c")].filter(c=>c.textContent.trim()),fs=parseFloat(getComputedStyle(mo).fontSize);
      const P=cs.map((c,i)=>[c.offsetLeft+c.offsetWidth*(.3+.4*ups[i]),fs*(.10-.42*ups[(i*3+1)%ups.length])]);let L=0;P.forEach((p,i)=>{if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])});
      sv=mk("svg",{width:mo.offsetWidth,height:mo.offsetHeight,"aria-hidden":"true"},mo);const pl=mk("polyline",{points:P.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")},sv);pl.style.strokeDasharray=L;sv.style.setProperty("--L",L);
      P.forEach((p,i)=>{const c=mk("circle",{cx:p[0],cy:p[1],r:(i===2||i===6?.034:.021)*fs},sv);c.style.setProperty("--i",i)})};
    if(!reduce&&document.getElementById("op")&&!window.__opDone){H.classList.add("mo-wait");const go=()=>setTimeout(()=>H.classList.remove("mo-wait"),250);addEventListener("op-done",go,{once:true});setTimeout(go,9500)}
    draw();document.fonts&&document.fonts.ready.then(draw);addEventListener("resize",draw);
  }

  /* 空の色 */
  const TINT={top:["#1b2a5e","#3a2030"],schedule:["#17275c","#2b1c3a"],support:["#3c2032","#152350"],songs:["#2c1f56","#142550"],tags:["#16295c","#2a1c46"],sky:["#0c3b4a","#1a2560"],history:["#1a2c66","#3a2130"],picks:["#40252c","#1a2152"],likes:["#43203a","#17255a"],highlights:["#0f3a48","#2a1f50"],offer:["#1b2a5e","#3a2030"]};
  const au=document.createElement("div");au.className="aur";au.setAttribute("aria-hidden","true");au.innerHTML="<i></i><i></i>";document.body.prepend(au);
  let act=0,now="";const tint=id=>{if(id===now||!TINT[id])return;now=id;act^=1;const e=au.children[act];e.style.setProperty("--a",TINT[id][0]);e.style.setProperty("--b",TINT[id][1]);e.classList.add("on");au.children[act^1].classList.remove("on")};

  /* 星座の線：見出しの星から次の見出しの星へ、読み進めた所まで伸びる */
  const sv=mk("svg",{class:"thread","aria-hidden":"true"});document.body.prepend(sv);
  let V=[],lit=null,dots=[],HS=[],maxY=0;
  /* 見出しに着いたら、星から横へ線が伸びて題名の下を通る */
  const bl=document.createElement("div");bl.className="branches";bl.setAttribute("aria-hidden","true");document.body.prepend(bl);let BR=[];
  const branch=(n,h,wide,right,k)=>{const rg=document.createRange(),nt=h.querySelector(".h2-note");rg.selectNodeContents(h);if(nt)rg.setEndBefore(nt);
    const R=[...rg.getClientRects()].filter(r=>r.width>1);if(!R.length)return null;
    const sy=scrollY,x0=Math.min(...R.map(r=>r.left)),xt=Math.max(...R.map(r=>r.right)),yb=Math.max(...R.map(r=>r.bottom))+sy+(wide?5:2),top=n.y-30,x=n.x-10,w=right-x,ht=yb-top+16;
    const g=mk("svg",{class:"br",width:w,height:ht,viewBox:`${x} ${top} ${w} ${ht}`},bl);g.style.left=x+"px";g.style.top=top+"px";
    const gr=mk("linearGradient",{id:"brg"+k,gradientUnits:"userSpaceOnUse",x1:x0,x2:right,y1:0,y2:0},mk("defs",{},g)),m=Math.min(.9,(xt-x0)/(right-x0));
    [[0,1],[m,1],[1,0]].forEach(q=>mk("stop",{offset:q[0],"stop-color":"#f6c2b0","stop-opacity":q[1]},gr));
    const d=`M${n.x} ${n.y}L${x0-(wide?14:5)} ${yb}L${right} ${yb}`;
    mk("path",{class:"gl",d,pathLength:1,stroke:`url(#brg${k})`},g);mk("path",{class:"ln",d,pathLength:1,stroke:`url(#brg${k})`},g);
    mk("circle",{class:"e",cx:x0-(wide?14:5),cy:yb,r:wide?2.6:1.8},g);mk("circle",{class:"e e2",cx:Math.min(xt+(wide?16:8),right-4),cy:yb,r:wide?4:3},g);
    return {y:n.y,g,h}};
  const build=()=>{
    HS=[...document.querySelectorAll("body>header.hero,body>section")].filter(s=>s.offsetParent!==null&&!s.hidden);
    const sy=scrollY,vw=H.clientWidth,wr=document.querySelector("header.hero>.wrap")||document.querySelector("#offer>.wrap");
    const cs=getComputedStyle(wr),gut=Math.max(0,(vw-1080)/2)+parseFloat(cs.paddingLeft),wide=gut>70,X=wide?gut-48:gut*.46,J=wide?20:4;
    const bh=document.body.scrollHeight;const sw=wide?84:22;sv.style.left=(X-sw/2)+"px";sv.setAttribute("width",sw);sv.setAttribute("height",bh);sv.setAttribute("viewBox",`${X-sw/2} 0 ${sw} ${bh}`);sv.innerHTML="";
    const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20070329);
    const N=HS.map(s=>{const h=s.id==="top"?document.querySelector(".avatar"):s.querySelector("h2"),b=h.getBoundingClientRect();return {x:X,y:b.top+sy+(s.id==="top"?b.height/2:Math.min(b.height,parseFloat(getComputedStyle(h).lineHeight)||40)/2),n:1}});
    V=[];N.forEach((n,i)=>{V.push(n);const m=N[i+1]||{x:X,y:bh-140},gap=m.y-n.y,k=Math.max(1,Math.round(gap/(wide?230:260)));for(let j=1;j<k;j++)V.push({x:X+(r()*2-1)*J,y:n.y+gap*(j+(r()-.5)*.5)/k});if(!N[i+1])V.push({...m,n:0})});
    let L=0;V.forEach((p,i)=>{if(i)L+=Math.hypot(p.x-V[i-1].x,p.y-V[i-1].y);p.l=L});
    const pts=V.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ");mk("polyline",{class:"base",points:pts},sv);lit=mk("polyline",{class:"lit",points:pts},sv);lit.style.strokeDasharray=L+" "+L;
    bl.innerHTML="";BR=N.map((n,i)=>{const h=HS[i].id!=="top"&&HS[i].querySelector("h2");return h?branch(n,h,wide,Math.min(vw,gut+(wide?1080-2*parseFloat(cs.paddingLeft):vw-gut-14)),i):null}).filter(Boolean);
    dots=V.map(p=>{const c=mk("circle",{class:p.n?"n":"s",cx:p.x,cy:p.y,r:p.n?(wide?5:3.6):(wide?2:1.4)},sv);if(p.n)mk("circle",{class:"h",cx:p.x,cy:p.y,r:wide?15:8},sv);return c});
    paint()};
  let tk=false;
  const paint=()=>{tk=false;if(!V.length)return;const y=scrollY+innerHeight*(reduce?9:.6);maxY=y;
    let i=V.findIndex(p=>p.y>y);if(i<0)i=V.length;const l=i===0?0:i===V.length?V[i-1].l:V[i-1].l+(V[i].l-V[i-1].l)*(y-V[i-1].y)/Math.max(1,V[i].y-V[i-1].y);
    lit.style.strokeDashoffset=V[V.length-1].l-l;dots.forEach((d,k)=>d.classList.toggle("on",k<i));BR.forEach(b=>{const o=b.y<=y;b.g.classList.toggle("on",o);b.h.classList.toggle("lit",o)});
    let id="top";for(const s of HS)if(s.getBoundingClientRect().top<innerHeight*.5)id=s.id||id;tint(id)};
  const ask=()=>{if(!tk){tk=true;requestAnimationFrame(paint)}};
  addEventListener("scroll",ask,{passive:true});
  let tm=0,lh=0,lw=0;const re=()=>{clearTimeout(tm);tm=setTimeout(()=>{const h=document.body.scrollHeight,w=H.clientWidth;if(Math.abs(h-lh)<2&&w===lw)return;lh=h;lw=w;build()},140)};
  new ResizeObserver(re).observe(document.body);addEventListener("resize",re);document.fonts&&document.fonts.ready.then(re);re();
  new MutationObserver(()=>{lh=0;re()}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(()=>{lh=0;re()}).observe(H,{attributes:true,attributeFilter:["lang"]});
})();
