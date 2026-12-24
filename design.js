/* 見た目と演出（2026-12-24）：冒頭の言葉・星座の線・空の色 */
(()=>{
  const H=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,NS="http://www.w3.org/2000/svg";
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20100830);

  /* 冒頭の言葉：文字そのものを星座にする。1文字＝幅84×高さ100の枠。* は星、! は大きく光る星、印なしは線の角や分かれ目。
     星の手前で線を少し切る（星図の描き方）。[x,y,r] は丸 */
  const mo=document.querySelector(".motto");
  if(mo){
    const Z={
      "추":["32,3* 53,8*","12,25* 72,25*","42,25 36,41 9,56*","38,38 75,55*","1,71* 83,71*","42,71 42,107!"],
      "억":[[28,28,20],"49,28 72,28","72,-2* 72,58*","15,72* 72,72 72,103*"],
      "들":["77,5* 13,5 13,33 77,33*","1,49* 82,49*","14,64* 72,64 72,81 14,81* 14,98 79,98*"],
      "은":[[42,20,18],"1,54* 83,54*","14,68* 14,98 80,98!"],
      "별":["10,3* 10,51 44,51 44,3*","10,27 44,27","55,17* 74,17","55,37* 74,37","74,-5! 74,57*","14,68* 74,68 74,83 14,83* 14,99 81,99*"],
      "자":["3,20* 55,20*","30,20 25,48 0,84*","26,45 55,81*","70,-4* 70,107*","70,48 90,48*"],
      "리":["5,15* 50,15 50,46 5,46* 5,80 55,76*","77,-4* 77,107!"],
      "처":["19,1* 38,6*","3,25* 51,25*","28,25 23,51 -2,85*","24,48 51,82*","56,49* 77,49","77,-4* 77,107*"],
      "럼":["5,5* 46,5 46,27 5,27* 5,51 50,49*","55,28* 77,28","77,-3* 77,58*","16,70* 77,70 77,101! 16,101* 16,70*"]};
    const tx=mo.textContent;
    if([...tx].every(c=>c===" "||Z[c])){
      const sr=document.createElement("span");sr.className="vh";sr.textContent=tx;mo.textContent="";mo.appendChild(sr);mo.classList.add("cons");
      const sv=mk("svg",{"aria-hidden":"true"},mo),df=mk("defs",{},sv),g2=mk("g",{class:"ln",stroke:"url(#mog)"},sv),g3=mk("g",{class:"st"},sv);let x=0,k=0;
      const line=(d,t)=>mk("path",{d,pathLength:1},g2).style.setProperty("--d",t.toFixed(2)+"s"),GAP={"*":5.5,"!":9};
      [...tx].forEach(c=>{if(c===" "){x+=44;return}
        const at={};Z[c].forEach((l,n)=>{const t0=k*.12+n*.09;
          if(Array.isArray(l)){const[a,b,r]=l,q=.30;/* 丸：右上に星、そこだけ線を切る */
            const A=-.9;line(`M${(x+a+r*Math.cos(A+q)).toFixed(1)} ${(b+r*Math.sin(A+q)).toFixed(1)}A${r} ${r} 0 1 1 ${(x+a+r*Math.cos(A-q)).toFixed(1)} ${(b+r*Math.sin(A-q)).toFixed(1)}`,t0);at[(a+r*Math.cos(A))+","+(b+r*Math.sin(A))]="*";return}
          const P=l.split(" ").map(q=>{const m=q.match(/[*!]$/),[a,b]=q.replace(/[*!]$/,"").split(",").map(Number);if(m)at[a+","+b]=at[a+","+b]==="!"?"!":m[0];return[x+a,b,m?m[0]:""]});
          let run=[P[0]];const flush=()=>{const R=run.map(p=>p.slice());const cut=(p,q)=>{const g=GAP[p[2]];if(!g)return;const L=Math.hypot(q[0]-p[0],q[1]-p[1]),f=Math.min(g/L,.4);p[0]+=(q[0]-p[0])*f;p[1]+=(q[1]-p[1])*f};
            const e=R.length-1,a0=R[1].slice(),b0=R[e-1].slice();cut(R[0],a0);cut(R[e],b0);line("M"+R.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L"),t0)};
          for(let i=1;i<P.length;i++){run.push(P[i]);if(P[i][2]||i===P.length-1){flush();run=[P[i]]}}});
        Object.entries(at).forEach(([q,m],n)=>{const[a,b]=q.split(",").map(Number),e=mk("g",{class:m==="!"?"s b":"s",transform:`translate(${(x+a).toFixed(1)} ${b.toFixed(1)})`},g3);e.style.setProperty("--d",(k*.12+n*.03).toFixed(2)+"s");e.style.setProperty("--t",(4+rnd()*3).toFixed(1)+"s");
          if(m==="!")mk("path",{d:"M0-19Q.5-.5 13 0Q.5.5 0 19Q-.5.5-13 0Q-.5-.5 0-19Z"},e);mk("circle",{r:m==="!"?3:(1.5+rnd()*rnd()*1.5).toFixed(1)},e)});
        x+=112;k++});
      const lg=mk("linearGradient",{id:"mog",gradientUnits:"userSpaceOnUse",x1:0,x2:x,y1:0,y2:0},df);[[0,"#f6b7a2"],[.5,"#ffe9df"],[1,"#b9c8ff"]].forEach(q=>mk("stop",{offset:q[0],"stop-color":q[1]},lg));
      sv.setAttribute("viewBox",`-4 -14 ${x-16} 136`);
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
