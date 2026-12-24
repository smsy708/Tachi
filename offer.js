/* 「KARAを呼びたい方へ」：テレビ出演の一覧、日付と内容の分かれた表示、メンバーの切り替え */
(function(){
  const sec=document.getElementById("offer");if(!sec)return;
  const L=()=>lang==="ko"?1:lang==="en"?2:0, e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const NM={KARA:["KARA","KARA","KARA"],gy:["ギュリ","규리","Gyuri"],sy:["スンヨン","승연","Seungyeon"],ni:["ニコル","니콜","Nicole"],ji:["ジヨン","지영","Jiyoung"],yj:["ヨンジ","영지","Youngji"]};
  const ST={tbs:["TBS","TBS","TBS"],ntv:["日本テレビ","니혼TV","NTV"],ex:["テレビ朝日","TV아사히","TV Asahi"],cx:["フジテレビ","후지TV","Fuji TV"],bsf:["BSフジ","BS후지","BS Fuji"]};
  /* 新しい順。d=時期 w=誰 s=放送局 t=番組 n=ひとこと（それぞれ 日本語・韓国語・英語） */
  const NYE=["再始動後すぐの年末特番","재결합 직후 연말 특집","Right after their reunion"],S24=["2024年7〜8月","2024년 7~8월","Jul–Aug 2024"],D22=["2022年12月","2022년 12월","Dec 2022"];
  const TV=[
    {d:["2026年11月","2026년 11월","Nov 2026"],w:["ji"],s:"cx",t:["真剣遊戯！THEバトルSHOW","진검유희! THE 배틀 SHOW","Shinken Yugi! THE Battle SHOW"],n:["Travis Japan川島如恵留率いるチームで参戦","Travis Japan 카와시마 노에루 팀으로 참전","On Travis Japan’s Noeru Kawashima’s team"]},
    {d:["2026年2月、2025年10月・3月","2026년 2월, 2025년 10월・3월","Feb 2026, Oct & Mar 2025"],w:["ji"],s:"tbs",t:["ハマダ歌謡祭★オオカミ少年","하마다 가요제★오오카미 소년","Hamada Kayosai★Ookami Shonen"]},
    {d:["2026年1月","2026년 1월","Jan 2026"],w:["ji"],s:"tbs",t:["ニンゲン観察バラエティ モニタリング","인간 관찰 버라이어티 모니터링","Ningen Kansatsu Variety Monitoring"],n:["透明カラオケ2026 in 新潟","투명 노래방 2026 in 니가타","Transparent Karaoke 2026 in Niigata"]},
    {d:["2025年12月","2025년 12월","Dec 2025"],w:["KARA"],s:"bsf",t:["THE HARMONY 60th","THE HARMONY 60th","THE HARMONY 60th"],n:["日韓国交正常化60周年記念","한일 국교 정상화 60주년 기념","Japan–Korea 60th anniversary"]},
    {d:["2025年11月","2025년 11월","Nov 2025"],w:["sy","ni","yj"],s:"ntv",t:["ベストアーティスト2025","베스트 아티스트 2025","Best Artist 2025"],n:["NiziUと「ジャンピン」をコラボ","NiziU와 「점핑」 컬래버","“Jumping” collaboration with NiziU"]},
    {d:["2023〜2025年","2023~2025년","2023–25"],w:["ni","sy","ji"],s:"tbs",t:["ラヴィット！","라비트!","Love it!"],n:["ニコル 2023年に3回、スンヨン 2024年、ジヨン 2025年","니콜 2023년 3회, 승연 2024년, 지영 2025년","Nicole three times in 2023, Seungyeon 2024, Jiyoung 2025"]},
    {d:["2024年12月","2024년 12월","Dec 2024"],w:["ji"],s:"cx",t:["逃走中 大みそかSP","도주중 섣달그믐 SP","Run for Money: Tosochu, New Year’s Eve special"],n:["逃走者として参戦","도주자로 참가","As a runner"]},
    {d:S24,w:["KARA"],s:"ntv",t:["THE MUSIC DAY 2024","THE MUSIC DAY 2024","THE MUSIC DAY 2024"]},
    {d:S24,w:["KARA"],s:"ex",t:["ミュージックステーション 2時間SP","뮤직스테이션 2시간 SP","Music Station 2-hour special"]},
    {d:S24,w:["KARA"],s:"tbs",t:["CDTV ライブ！ライブ！夏フェスSP","CDTV 라이브! 라이브! 여름 페스 SP","CDTV Live! Live! summer special"]},
    {d:["2024年1月","2024년 1월","Jan 2024"],w:["ni"],s:"tbs",t:["それSnow Manにやらせて下さい 新春SP","それSnow Manにやらせて下さい 신춘 SP","Sore Snow Man ni Yarasete Kudasai, New Year special"],n:["Snow Manとダンス対決","Snow Man과 댄스 대결","Dance battle with Snow Man"]},
    {d:["2023年3月","2023년 3월","Mar 2023"],w:["KARA"],s:"ntv",t:["しゃべくり007","샤베쿠리 007","Shabekuri 007"],n:["12年ぶりの出演","12년 만의 출연","First time in 12 years"]},
    {d:D22,w:["KARA"],s:"ex",t:["ミュージックステーション ウルトラSUPER LIVE 2022","뮤직 스테이션 울트라 SUPER LIVE 2022","Music Station Ultra SUPER LIVE 2022"],n:NYE},
    {d:D22,w:["KARA"],s:"cx",t:["逃走中 大みそかSP","도주중 섣달그믐 SP","Run for Money: Tosochu, New Year’s Eve special"],n:["「ハンターVSスーパースター」に参戦","「헌터 VS 슈퍼스타」에 참가","“Hunters vs Superstars” round"]},
    {d:D22,w:["KARA"],s:"tbs",t:["CDTVライブ！ライブ！年越しスペシャル","CDTV 라이브! 라이브! 연말 스페셜","CDTV Live! Live! New Year’s Eve special"],n:NYE}
  ];
  const EVERY=["毎年","매년","Yearly"];
  function render(){
    const i=L();
    document.getElementById("of-tv").innerHTML=TV.map(x=>`<li><span class="dt">${e(x.d[i])}</span><span class="bd"><span class="hd"><b class="w">${x.w.map(k=>e(NM[k][i])).join(i===2?", ":"・")}</b><span class="stn">${e(ST[x.s][i])}</span></span><span class="t">${e(x.t[i])}</span>${x.n?`<small>${e(x.n[i])}</small>`:""}</span></li>`).join("");
    /* 実績：「時期　内容」を左右に分ける */
    sec.querySelectorAll("#of-rec>li").forEach(li=>{if(li.querySelector(".dt"))return;const s=li.textContent,m=s.match(/^(.{2,20}?)(?:　| — )(.+)$/s);li.innerHTML=`<span class="dt">${e(m?m[1]:EVERY[i])}</span><span class="bd">${e(m?m[2]:s)}</span>`});
    /* 主催会社：公演名を1つずつ改行 */
    sec.querySelectorAll(".of-org small[data-i]").forEach(s=>{if(s.querySelector(".ln"))return;const p=s.textContent.split(/[、,]\s*(?=「)| and (?=")/);s.innerHTML=p.map(x=>`<span class="ln">${e(x)}</span>`).join("")});
  }
  render();RR.push(render);
  /* メンバーの切り替え */
  const tabs=[...sec.querySelectorAll(".of-tabs button")],pans=tabs.map(b=>document.getElementById(b.getAttribute("aria-controls")));
  const pick=n=>tabs.forEach((b,k)=>{b.setAttribute("aria-selected",k===n);b.tabIndex=k===n?0:-1;pans[k].hidden=k!==n});
  tabs.forEach((b,k)=>{b.addEventListener("click",()=>pick(k));
    b.addEventListener("keydown",ev=>{const d=ev.key==="ArrowRight"?1:ev.key==="ArrowLeft"?-1:0;if(!d)return;ev.preventDefault();const n=(k+d+tabs.length)%tabs.length;pick(n);tabs[n].focus()})});
  pick(0);
})();
