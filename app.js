const $ = id => document.getElementById(id);
let latest = null;
let slip = [];
let analyses = 0;

function poisson(k, lambda) {
  let fact = 1;
  for (let i=2;i<=k;i++) fact *= i;
  return Math.exp(-lambda) * Math.pow(lambda,k) / fact;
}
function analyze(d) {
  // A kiszámított várható gólokat a góltermelés és az ellenfél kapott gólátlaga átlagából becsüljük.
  // A forma legfeljebb kis korrekciót ad, nem helyettesít valódi adatforrást.
  const homeFormAdj = (d.homeForm - 7.5) * 0.025;
  const awayFormAdj = (d.awayForm - 7.5) * 0.025;
  const lh = Math.max(.15, Math.min(4.5, (d.homeGoals + d.awayConceded)/2 + .22 + homeFormAdj));
  const la = Math.max(.15, Math.min(4.5, (d.awayGoals + d.homeConceded)/2 + awayFormAdj));
  let h=0, draw=0, a=0, over=0, btts=0, best={p:-1,score:""};
  for(let i=0;i<=8;i++) for(let j=0;j<=8;j++){
    const p=poisson(i,lh)*poisson(j,la);
    if(i>j)h+=p; else if(i===j)draw+=p; else a+=p;
    if(i+j>=3)over+=p;
    if(i>0&&j>0)btts+=p;
    if(p>best.p)best={p,score:`${i}–${j}`};
  }
  const total=h+draw+a;
  h/=total;draw/=total;a/=total;
  const probs=[h,draw,a], labels=["Hazai győzelem (1)","Döntetlen (X)","Vendég győzelem (2)"];
  const idx=probs.indexOf(Math.max(...probs));
  const confidence=probs[idx];
  let rec=confidence>=.55?labels[idx]:"Nincs egyértelmű 1X2 fölény";
  let note=confidence>=.55?"A modell legmagasabb 1X2 valószínűségű kimenetele. Ez nem biztos tipp.":"A három kimenetel közötti különbség kicsi; óvatos értékelés indokolt.";
  return {lh,la,h,draw,a,over,btts,best:best.score,rec,note,confidence};
}
function pct(n){return `${Math.round(n*100)}%`;}
$("matchForm").addEventListener("submit",e=>{
  e.preventDefault();
  const d={
    home:$("home").value.trim(),away:$("away").value.trim(),
    homeForm:+$("homeForm").value,awayForm:+$("awayForm").value,
    homeGoals:+$("homeGoals").value,awayGoals:+$("awayGoals").value,
    homeConceded:+$("homeConceded").value,awayConceded:+$("awayConceded").value
  };
  if(!d.home||!d.away||d.home.toLowerCase()===d.away.toLowerCase()){alert("Adj meg két különböző csapatnevet.");return;}
  latest={...d,...analyze(d)}; analyses++;
  $("emptyState").hidden=true;$("result").hidden=false;$("resultState").textContent="KÉSZ";
  $("homeName").textContent=d.home;$("awayName").textContent=d.away;
  $("pHome").textContent=pct(latest.h);$("pDraw").textContent=pct(latest.draw);$("pAway").textContent=pct(latest.a);
  $("meterHome").style.width=pct(latest.h);$("meterDraw").style.width=pct(latest.draw);$("meterAway").style.width=pct(latest.a);
  $("expectedGoals").textContent=`${latest.lh.toFixed(2)} – ${latest.la.toFixed(2)}`;
  $("over25").textContent=pct(latest.over);$("btts").textContent=pct(latest.btts);$("score").textContent=latest.best;
  $("recommendation").textContent=latest.rec;$("recommendationNote").textContent=latest.note;
  $("analysisCount").textContent=analyses;
});
$("addSlip").addEventListener("click",()=>{
  if(!latest)return;
  if(slip.some(x=>x.home===latest.home&&x.away===latest.away)){alert("Ez a mérkőzés már szerepel a szelvényen.");return;}
  const options=[["1",latest.h],["X",latest.draw],["2",latest.a]];
  const best=options.sort((a,b)=>b[1]-a[1])[0];
  slip.push({home:latest.home,away:latest.away,pick:best[0],prob:best[1]});
  renderSlip();
});
function renderSlip(){
  $("slipEmpty").hidden=slip.length>0;
  $("slipItems").innerHTML=slip.map((x,i)=>`<div class="slip-row"><b>${escapeHtml(x.home)} – ${escapeHtml(x.away)}</b><span>${x.pick} · ${pct(x.prob)}</span></div>`).join("");
  $("slipCount").textContent=`${slip.length} ESEMÉNY`;$("slipTotal").textContent=slip.length;
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("clearSlip").addEventListener("click",()=>{slip=[];renderSlip();});
$("copySlip").addEventListener("click",async()=>{
  if(!slip.length){alert("Előbb adj hozzá mérkőzést.");return;}
  const txt="TIPPMIX AI – statisztikai becslések\n"+slip.map(x=>`${x.home} – ${x.away}: ${x.pick} (${pct(x.prob)})`).join("\n")+"\nNem garantált tippek.";
  try{await navigator.clipboard.writeText(txt);$("copySlip").textContent="Másolva ✓";setTimeout(()=>$("copySlip").textContent="Tippek másolása",1600);}
  catch{alert(txt);}
});
