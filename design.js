/* 見た目と演出（2026-12-24）：冒頭の言葉・星座の線・空の色 */
(()=>{
  const H=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,NS="http://www.w3.org/2000/svg";
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20100830);

  /* 冒頭の言葉：文字そのものを星座にする。1文字＝幅84×高さ100の枠。* は星、! は大きく光る星、印なしは線の角や分かれ目。
     星の手前で線を少し切る（星図の描き方）。[x,y,r] は丸。機械的に見えないよう、わざと傾け、線も少したわませる */
  const mo=document.querySelector(".motto");
  if(mo){
    const Z={
      "추":["30,1* 50,9*","10,29* 73,22*","43,25 35,43 6,59*","37,40 78,56*","-1,76* 86,68*","43,72 38,109!"],
      "억":[[27,31,20],"47,30 73,24","70,-5* 74,59*","12,76* 73,69 68,107*"],
      "들":["75,2* 14,8 10,35 79,30*","-1,55* 84,46*","15,67* 71,62 68,80 13,85* 11,103 83,96*"],
      "은":[[43,20,18],"-1,59* 85,51*","16,69* 11,100 81,94!"],
      "별":["8,6* 12,54 45,50 47,0*","10,31 46,26","54,20* 74,15","55,40* 75,34","72,-9! 77,57*","15,71* 75,65 71,82 13,87* 11,103 85,96*"],
      "자":["0,25* 57,17*","31,20 24,49 -4,88*","25,46 58,78*","68,-7* 73,109*","71,49 92,43*"],
      "리":["3,19* 51,13 47,45 4,50* 2,84 57,75*","79,-7* 74,110!"],
      "처":["16,0* 37,8*","0,30* 53,22*","29,25 22,52 -5,88*","23,49 54,80*","55,53* 77,47","75,-7* 80,108*"],
      "럼":["4,9* 47,3 43,26 3,31* 3,55 51,48*","54,31* 78,26","76,-8* 80,58*","13,74* 78,67 74,100! 17,106* 13,74*"]},DY=[6,-24,16,-14,0,20,-20,14,-26,8],RO=[-9,7,-6,10,0,-8,8,-10,6,-9],SZ=[1,.9,1.08,.86,1,1.1,.94,1.02,.9,1.06];
    const tx=mo.textContent;
    if([...tx].every(c=>c===" "||Z[c])){
      const sr=document.createElement("span");sr.className="vh";sr.textContent=tx;mo.textContent="";mo.appendChild(sr);mo.classList.add("cons");
      const sv=mk("svg",{"aria-hidden":"true"},mo),df=mk("defs",{},sv),g2=mk("g",{class:"ln",stroke:"url(#mog)"},sv),g3=mk("g",{class:"st"},sv);let x=0,k=0,last=null;const FAR={0:[-2,-14],2:[52,-26],3:[104,122],5:[24,128],7:[60,-28],8:[118,30]};/* はぐれ星 */
      const line=(d,t)=>mk("path",{d,pathLength:1},g2).style.setProperty("--d",t.toFixed(2)+"s"),GAP={"*":5.5,"!":9};
      [...tx].forEach((c,ci)=>{if(c===" "){x+=22;return}
        const oy=DY[ci%10],ro=RO[ci%10]*Math.PI/180,sz=SZ[ci%10],f1=rnd()*6,f2=rnd()*6,at={};
        /* 字ごとに少し回し、大きさを変え、全体をゆるくゆがめる */
        const wp=(a,b)=>{const u=(a-42+7*Math.sin(b/19+f1))*sz,v=(b-52+7*Math.sin(a/17+f2))*sz;return[+(42+u*Math.cos(ro)-v*Math.sin(ro)).toFixed(1),+(52+u*Math.sin(ro)+v*Math.cos(ro)+oy).toFixed(1)]};
        const PL=Z[c].map(l=>Array.isArray(l)?null:l.split(" ").map(q=>{const m=q.match(/[*!]$/),[a,b]=q.replace(/[*!]$/,"").split(",").map(Number);return[...wp(a,b),m?m[0]:""]})),
          snap=(p,me)=>{let bd=18,h=p;PL.forEach((L,i)=>{if(!L||i===me)return;for(let j=1;j<L.length;j++){const[a,b]=L[j-1],[c,d]=L[j],w=Math.max(0,Math.min(1,((p[0]-a)*(c-a)+(p[1]-b)*(d-b))/((c-a)**2+(d-b)**2))),X=a+(c-a)*w,Y=b+(d-b)*w,D=Math.hypot(X-p[0],Y-p[1]);if(D<bd){bd=D;h=[X,Y,""]}}});return h};
        Z[c].forEach((l,n)=>{const t0=k*.12+n*.09;
          if(Array.isArray(l)){const[a,b]=wp(l[0],l[1]),r=l[2]*sz,A=rnd()*6,m=5+(rnd()*2|0),V=Array.from({length:m},(_,u)=>{const t=A+(u+(rnd()-.5)*.5)*2*Math.PI/m,R=r*(.85+rnd()*.4);return[+(a+R*Math.cos(t)).toFixed(1),+(b+R*Math.sin(t)).toFixed(1)]});/* 丸：いびつな多角形 */
            V.forEach((p,u)=>{const o=V[(u+1)%m],L=Math.hypot(o[0]-p[0],o[1]-p[1]),f=Math.min(5/L,.35),dx=(o[0]-p[0])*f,dy=(o[1]-p[1])*f;line(`M${(x+p[0]+dx).toFixed(1)} ${(p[1]+dy).toFixed(1)}L${(x+o[0]-dx).toFixed(1)} ${(o[1]-dy).toFixed(1)}`,t0+u*.04);at[p.join(",")]="*"});return}
          const e_=PL[n].length-1,P=PL[n].map((p,u)=>{const q=!p[2]&&(u===0||u===e_)?snap(p,n):p;if(q[2]){const key=q[0]+","+q[1];at[key]=at[key]==="!"?"!":q[2]}return[x+q[0],q[1],q[2]]});
          let run=[P[0]];const flush=()=>{const R=run.map(p=>p.slice());const cut=(p,q)=>{const g=GAP[p[2]];if(!g)return;const L=Math.hypot(q[0]-p[0],q[1]-p[1]),f=Math.min(g/L,.4);p[0]+=(q[0]-p[0])*f;p[1]+=(q[1]-p[1])*f};
            const e=R.length-1,a0=R[1].slice(),b0=R[e-1].slice();cut(R[0],a0);cut(R[e],b0);line(R.map((p,i)=>{if(!i)return"M"+p[0].toFixed(1)+" "+p[1].toFixed(1);const o=R[i-1],dx=p[0]-o[0],dy=p[1]-o[1],w=0;return`Q${((p[0]+o[0])/2-dy*w).toFixed(1)} ${((p[1]+o[1])/2+dx*w).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`}).join(""),t0)};
          for(let i=1;i<P.length;i++){run.push(P[i]);if(P[i][2]||i===P.length-1){flush();run=[P[i]]}}});
        const pts=Object.keys(at).map(q=>q.split(",").map(Number)),seg=(p,q,t)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),f=Math.min(7/L,.35);line(`M${(p[0]+(q[0]-p[0])*f).toFixed(1)} ${(p[1]+(q[1]-p[1])*f).toFixed(1)}L${(q[0]-(q[0]-p[0])*f).toFixed(1)} ${(q[1]-(q[1]-p[1])*f).toFixed(1)}`,t)};
        /* 前の字のいちばん近い星と結び、全体をひとつの星座にする */
        if(last){let bd=1e9,A,B;last.forEach(p=>pts.forEach(q=>{const Q=[x+q[0],q[1]],d=Math.hypot(Q[0]-p[0],Q[1]-p[1]);if(d<bd&&d>14){bd=d;A=p;B=Q}}));seg(A,B,k*.12+.2)}
        last=pts.map(q=>[x+q[0],q[1]]);
        const F=FAR[k];if(F){const o=pts.reduce((a,b)=>Math.hypot(a[0]-F[0],a[1]-F[1])<Math.hypot(b[0]-F[0],b[1]-F[1])?a:b);seg([x+o[0],o[1]],[x+F[0],F[1]],k*.12+.5);at[F.join(",")]="*"}
        Object.entries(at).forEach(([q,m],n)=>{const[a,b]=q.split(",").map(Number),e=mk("g",{class:m==="!"?"s b":"s",transform:`translate(${(x+a).toFixed(1)} ${b.toFixed(1)})`},g3);e.style.setProperty("--d",(k*.12+n*.03).toFixed(2)+"s");e.style.setProperty("--t",(4+rnd()*3).toFixed(1)+"s");
          if(m==="!")mk("path",{d:"M0-11Q.4-.4 8 0Q.4.4 0 11Q-.4.4-8 0Q-.4-.4 0-11Z"},e);mk("circle",{r:m==="!"?2.1:(1.05+rnd()*rnd()*1).toFixed(2),opacity:m==="!"?.95:(.5+(n*37+k*17)%40/100).toFixed(2)},e)});
        x+=104;k++});
      const lg=mk("linearGradient",{id:"mog",gradientUnits:"userSpaceOnUse",x1:0,x2:x,y1:0,y2:0},df);[[0,"#f6b7a2"],[.5,"#ffe9df"],[1,"#b9c8ff"]].forEach(q=>mk("stop",{offset:q[0],"stop-color":q[1]},lg));
      sv.setAttribute("viewBox",`-12 -52 ${x+22} 208`);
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
