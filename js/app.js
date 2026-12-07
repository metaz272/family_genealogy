const T={
 pl:{title:"Rodzina Kossowskich",graph:"Graf",people:"Osoby",timeline:"Oś czasu",gallery:"Zdjęcia",families:"Rodziny",intro:"Wstęp autora",
  born:"ur.",died:"zm.",nee:"z domu",loose:"Powiązania nazwisk są luźne i nie tworzą ścisłego drzewa genealogicznego.",
  covalt:"Okładka książki Genealogia rodzinna",missing:"Brak pliku zdjęcia",none:"Nie dodano jeszcze tekstu.",hint:"Kliknij osobę, aby zobaczyć szczegóły.",
  parent:"rodzic",spouse:"małżonek",male:"mężczyzna",female:"kobieta",events:"Wydarzenia",organic:"Swobodnie",tree:"Drzewo",circle:"Koło",zoom:"Powiększ okładkę",close:"Zamknij"},
 en:{title:"Kossowski Family",graph:"Graph",people:"People",timeline:"Timeline",gallery:"Photos",families:"Families",intro:"Author's introduction",
  born:"b.",died:"d.",nee:"née",loose:"Surname links are loose connections, not a strict family tree.",
  covalt:"Cover of the book Family Genealogy",missing:"Image file missing",none:"No text added yet.",hint:"Select a person to see details.",
  parent:"parent of",spouse:"spouse",male:"male",female:"female",events:"Events",organic:"Organic",tree:"Tree",circle:"Circle",zoom:"Zoom cover",close:"Close"}};
const ROUTES=["graph","people","timeline","gallery","families","intro"];
let lang=(()=>{try{return localStorage.getItem("lang")}catch(e){}})()||"pl", D={};
const t=k=>T[lang][k], L=o=>(o&&(o[lang]||o.pl||o.en))||"";
const nm=p=>`${p.first} ${p.last}`+(p.maiden?` (${t("nee")} ${p.maiden})`:"");
const dates=p=>[p.born&&`${t("born")} ${p.born}`,p.died&&`${t("died")} ${p.died}`].filter(Boolean).join(", ");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const who=ids=>(ids||[]).map(i=>D.people.find(p=>p.id===i)).filter(Boolean).map(nm).join(", ");
const $=s=>document.querySelector(s);

async function getJSON(n){
  const r=await fetch(`data/${n}.json`);
  if(!r.ok) throw new Error(`data/${n}.json (HTTP ${r.status})`);
  return r.json();
}
function chrome(){
  const r=ROUTES.includes(location.hash.slice(1))?location.hash.slice(1):"graph";
  document.documentElement.lang=lang; $("#title").textContent=t("title");
  $("#nav").innerHTML=ROUTES.map(k=>`<a href="#${k}"${k===r?' aria-current="page"':""}>${t(k)}</a>`).join("");
  return r;
}
function fail(msg){
  chrome();
  $("#view").innerHTML=`<div class="card"><h3>Error</h3><p>${esc(msg)}</p></div>`;
}
async function load(){
  chrome();
  try{
    const names=["people","events","media","links","families"];
    const [people,events,media,links,families]=await Promise.all(names.map(getJSON));
    D={people,events,media,links,families}; render();
  }catch(e){ fail("Could not load: "+e.message+". Check that this file exists in the repository at this exact path."); }
}
function zoomView(src,alt){
  let z=1; const old=$("#lb"); if(old)old.remove();
  const lb=document.createElement("div"); lb.id="lb"; lb.className="lb"; lb.setAttribute("role","dialog"); lb.setAttribute("aria-modal","true");
  lb.innerHTML=`<div class="lbbar"><button type="button" data-z="-1" aria-label="−">−</button><button type="button" data-z="0">100%</button><button type="button" data-z="1" aria-label="+">+</button><button type="button" data-z="x">${esc(t("close"))}</button></div><div class="lbs"><img src="${esc(src)}" alt="${esc(alt)}"></div>`;
  const img=lb.querySelector("img"), apply=()=>{img.style.height=`calc((100vh - 4.5rem) * ${z})`;};
  const go=d=>{z=d===0?1:Math.min(4,Math.max(1,z+d*0.5));apply();};
  const key=e=>{if(e.key==="Escape")close();else if(e.key==="+"||e.key==="=")go(1);else if(e.key==="-")go(-1);};
  const close=()=>{lb.remove();document.removeEventListener("keydown",key);};
  lb.addEventListener("click",e=>{const d=e.target.dataset&&e.target.dataset.z;if(d==="x"||e.target===lb)close();else if(d!==undefined)go(+d);});
  document.addEventListener("keydown",key); document.body.appendChild(lb); apply(); lb.querySelector("[data-z=x]").focus();
}
const legend=()=>`<div class="legend"><span><i class="sw" style="background:var(--male)"></i>${t("male")}</span><span><i class="sw" style="background:var(--female)"></i>${t("female")}</span><span><i class="ln"></i>${t("parent")}</span><span><i class="ln dash"></i>${t("spouse")}</span></div>`;
const views={
 graph(){
  $("#view").innerHTML=`<div class="split"><div class="gwrap"><div class="gtools" role="group" aria-label="Layout">${["organic","tree","circle"].map(k=>`<button type="button" data-l="${k}" aria-pressed="false">${t(k)}</button>`).join("")}</div><div id="cy"></div></div><aside id="info" class="card"></aside></div>`;
  const info=$("#info"); info.innerHTML=`<p class="muted">${t("hint")}</p>`+legend();
  const css=getComputedStyle(document.documentElement), c=v=>css.getPropertyValue(v).trim();
  const cy=cytoscape({container:$("#cy"),
   elements:[...D.people.map(p=>({data:{id:p.id,sex:p.sex||"m",label:`${p.first}\n${p.last}${p.maiden?`\n(${p.maiden})`:""}`}})),
             ...D.links.map((l,i)=>({data:{id:"e"+i,source:l.from,target:l.to,type:l.type,label:t(l.type)+(l.note?" – "+L(l.note):"")}}))],
   style:[{selector:"node",style:{label:"data(label)","text-wrap":"wrap","text-valign":"bottom","text-margin-y":6,"font-size":16,"font-family":"Georgia,serif",color:c("--text"),"background-color":c("--male"),width:36,height:36}},
          {selector:"node[sex='f']",style:{"background-color":c("--female")}},
          {selector:"node:selected",style:{"border-width":4,"border-color":c("--text")}},
          {selector:"edge",style:{width:2.5,"line-color":c("--theme"),"curve-style":"bezier",label:"data(label)","font-size":13,"font-family":"Georgia,serif",color:c("--muted"),"text-rotation":"autorotate","text-background-color":c("--bg"),"text-background-opacity":1,"text-background-padding":2}},
          {selector:"edge[type='parent']",style:{"target-arrow-shape":"triangle","target-arrow-color":c("--theme")}},
          {selector:"edge[type='spouse']",style:{"line-style":"dashed","line-color":c("--text")}}]});
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LAY={
   organic:an=>cy.layout({name:"cose",animate:an,animationDuration:400,padding:24,nodeRepulsion:14000,idealEdgeLength:120}),
   tree:an=>cy.elements("node, edge[type='parent']").layout({name:"breadthfirst",directed:true,spacingFactor:1.3,padding:24,animate:an,animationDuration:400}),
   circle:an=>cy.layout({name:"circle",padding:40,animate:an,animationDuration:400})};
  const run=(k,first)=>{LAY[k](!calm&&!first).run();
   document.querySelectorAll(".gtools button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.l===k)));};
  document.querySelector(".gtools").addEventListener("click",e=>{const k=e.target.dataset&&e.target.dataset.l;if(k)run(k);});
  run("organic",true);
  cy.on("tap","node",e=>{
   const id=e.target.id(),p=D.people.find(x=>x.id===id),ph=D.media.filter(m=>(m.people||[]).includes(id)),
         ev=D.events.filter(x=>(x.people||[]).includes(id)).sort((x,y)=>x.sort-y.sort);
   info.innerHTML=`<h3>${esc(nm(p))}</h3><div class="muted">${esc(dates(p))}</div><p>${esc(L(p.note))}</p>`+
    (ev.length?`<h4>${t("events")}</h4><ul class="evs">`+ev.map(x=>`<li><b>${esc(x.date)}</b> ${esc(L(x.text))}${x.place?` <span class="muted">(${esc(x.place)})</span>`:""}</li>`).join("")+`</ul>`:"")+
    (ph.length?`<div class="thumbs">`+ph.map(m=>`<figure><a href="images/${esc(m.file)}" target="_blank" rel="noopener"><img src="images/${esc(m.file)}" alt="${esc(L(m.caption))}"></a><figcaption>${esc(L(m.caption))}</figcaption></figure>`).join("")+`</div>`:"")+legend();
   info.querySelectorAll("img").forEach(i=>i.addEventListener("error",()=>i.closest("figure").remove()));});
 },
 people(){
  const ps=[...D.people].sort((a,b)=>`${a.last} ${a.first}`.localeCompare(`${b.last} ${b.first}`,lang));
  $("#view").innerHTML=`<h2>${t("people")}</h2><div class="grid">`+ps.map(p=>
   `<article class="card"><h3>${esc(nm(p))}</h3><div class="muted">${esc(dates(p))}</div><p>${esc(L(p.note))}</p></article>`).join("")+`</div>`;
 },
 timeline(){
  const ev=[...D.events].sort((a,b)=>a.sort-b.sort);
  $("#view").innerHTML=`<h2>${t("timeline")}</h2><div class="hax"><ol>`+ev.map((e,i)=>
   `<li class="${i%2?"down":"up"}"><div class="ec"><b>${esc(e.date)}</b><div>${esc(L(e.text))}</div>`+
   `${e.place?`<div class="muted">${esc(e.place)}</div>`:""}${e.people?`<div class="muted">${esc(who(e.people))}</div>`:""}</div><span class="dot"></span></li>`).join("")+`</ol></div>`;
 },
 gallery(){
  $("#view").innerHTML=`<h2>${t("gallery")}</h2><div class="grid photos">`+D.media.map(m=>
   `<figure><a href="images/${esc(m.file)}" target="_blank" rel="noopener"><img src="images/${esc(m.file)}" alt="${esc(L(m.caption))}" data-miss="${esc(t("missing"))}: ${esc(m.file)}"></a>`+
   `<figcaption>${esc(L(m.caption))}<div class="muted">${esc(who(m.people))}</div></figcaption></figure>`).join("")+`</div>`;
  document.querySelectorAll("figure img").forEach(i=>i.addEventListener("error",()=>{
   const d=document.createElement("div");d.className="ph";d.textContent=i.dataset.miss;i.replaceWith(d);}));
 },
 families(){
  $("#view").innerHTML=`<h2>${t("families")}</h2><p class="muted">${t("loose")}</p><ul class="chips">`+D.families.map(f=>`<li>${esc(f)}</li>`).join("")+`</ul>`;
 },
 async intro(){
  $("#view").innerHTML=`<h2>${t("intro")}</h2><div id="txt"></div>`;
  let s="";
  try{const r=await fetch(`content/introduction.${lang}.txt`);if(r.ok)s=(await r.text()).trim();}catch(e){}
  const cov=`<section class="intro"><img class="cover" id="cov" src="images/cover.jpg" alt="${esc(t("covalt"))}"><div><button type="button" class="zoombtn" id="covz">${esc(t("zoom"))}</button></div></section>`;
  $("#txt").innerHTML=cov+(s?s.split(/^## /m).filter(x=>x.trim()).map(p=>{
    const i=p.indexOf("\n"),h=(i<0?p:p.slice(0,i)).trim(),b=i<0?"":p.slice(i+1).trim();
    if(h==="~quote"){const ln=b.split("\n");
      return `<section class="intro"><blockquote class="quote"><p>${esc(ln.filter(l=>l.startsWith("> ")).map(l=>l.slice(2)).join("\n"))}</p><footer>${esc(ln.filter(l=>!l.startsWith("> ")).join(" ").trim())}</footer></blockquote></section>`;}
    return `<section class="intro"><h3>${esc(h)}</h3><div class="verbatim">${esc(b)}</div></section>`;}).join(""):`<p>${t("none")}</p>`);
  const zc=()=>zoomView("images/cover.jpg",t("covalt"));
  $("#cov").addEventListener("click",zc);$("#covz").addEventListener("click",zc);
 }};
function render(){
  const r=chrome();
  try{ views[r](); }catch(e){ fail("Could not show this page: "+e.message); }
}
$("#lang").addEventListener("click",()=>{lang=lang==="pl"?"en":"pl";try{localStorage.setItem("lang",lang)}catch(e){};render();});
addEventListener("hashchange",()=>{D.people&&render()});
load();
