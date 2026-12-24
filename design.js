/* 見た目と演出（2026-12-24）：冒頭の言葉・星座の線・空の色 */
(()=>{
  const H=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,NS="http://www.w3.org/2000/svg";
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20100830);

  /* 冒頭の言葉：文字そのものを星座にする。1文字＝100×100の枠で、線（折れ線）の角と端が星になる */
  const mo=document.querySelector(".motto");
  if(mo){
    const Z={
      "추":["36,4 64,9","16,23 50,23 84,23","50,23 40,39 15,53","45,34 62,42 86,52","5,68 50,68 95,68","50,68 50,99"],
      "억":["30,7 47,17 47,37 30,47 13,37 13,17 30,7","53,27 78,27","78,2 78,27 78,55","24,67 78,67 76,99"],
      "들":["80,5 22,5 22,33 82,33","5,48 50,48 95,48","20,62 80,62 80,79 20,79 20,97 84,97"],
      "은":["50,3 70,13 70,31 50,41 30,31 30,13 50,3","5,54 50,54 95,54","22,67 22,96 84,96"],
      "별":["13,5 13,29 13,52 48,52 48,29 48,5","13,29 48,29","58,17 82,17","58,38 82,38","82,1 82,17 82,38 82,57","22,66 82,66 82,81 22,81 22,98 86,98"],
      "자":["8,20 34,20 60,20","34,20 28,48 5,80","28,48 62,79","78,1 78,46 78,99","78,46 98,46"],
      "리":["10,16 56,16 56,45 10,45 10,78 62,74","84,1 84,50 84,99"],
      "처":["22,5 44,9","6,26 31,26 56,26","31,26 26,52 3,82","26,52 56,80","60,50 84,50","84,1 84,50 84,99"],
      "럼":["10,6 52,6 52,28 10,28 10,51 56,49","60,28 82,28","82,1 82,28 82,57","22,67 82,67 82,97 22,97 22,67"]};
    const tx=mo.textContent,ok=[...tx].every(c=>c===" "||Z[c]);
    if(ok){
      const sr=document.createElement("span");sr.className="vh";sr.textContent=tx;mo.textContent="";mo.appendChild(sr);mo.classList.add("cons");
      const sv=mk("svg",{"aria-hidden":"true"},mo),g1=mk("g",{class:"gl"},sv),g2=mk("g",{class:"ln"},sv),g3=mk("g",{class:"st"},sv);let x=0,k=0;
      [...tx].forEach(c=>{if(c===" "){x+=46;return}
        const at={};const J=q=>at[q]||(at[q]=(([a,b])=>[+(x+a+(rnd()-.5)*4).toFixed(1),+(b+(rnd()-.5)*3.4).toFixed(1)])(q.split(",").map(Number)));
        Z[c].forEach((l,n)=>{const d="M"+l.split(" ").map(q=>J(q).join(" ")).join("L");for(const g of[g1,g2]){const e=mk("path",{d,pathLength:1},g);e.style.setProperty("--d",(k*.13+n*.10).toFixed(2)+"s")}});
        const qs=Object.values(at),big=Math.floor(rnd()*qs.length);
        qs.forEach((q,n)=>{const b=n===big,e=mk("g",{class:b?"s b":"s",transform:`translate(${q[0]} ${q[1]})`},g3);e.style.setProperty("--d",(k*.13+n*.03).toFixed(2)+"s");e.style.setProperty("--t",(3.5+rnd()*3).toFixed(1)+"s");
          if(b)mk("path",{d:"M0-11Q.7-.7 11 0Q.7.7 0 11Q-.7.7-11 0Q-.7-.7 0-11Z"},e);mk("circle",{r:b?4:(2.1+rnd()*1.1).toFixed(1)},e)});
        x+=106;k++});
      sv.setAttribute("viewBox",`-6 -10 ${x+4} 120`);
      if(!reduce&&document.getElementById("op")&&!window.__opDone){H.classList.add("mo-wait");const go=()=>setTimeout(()=>H.classList.remove("mo-wait"),250);addEventListener("op-done",go,{once:true});setTimeout(go,9500)}
    }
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
