const T={
 pl:{title:"Rodzina Pogoda",graph:"Graf",people:"Osoby",timeline:"Oś czasu",gallery:"Zdjęcia",families:"Rodziny",intro:"Wstęp autora",
  born:"ur.",died:"zm.",nee:"z domu",loose:"Powiązania nazwisk są luźne i nie tworzą ścisłego drzewa genealogicznego.",
  missing:"Brak pliku zdjęcia",none:"Nie dodano jeszcze tekstu.",hint:"Kliknij osobę, aby zobaczyć szczegóły.",
  parent:"rodzic",spouse:"małżonek"},
 en:{title:"Pogoda Family",graph:"Graph",people:"People",timeline:"Timeline",gallery:"Photos",families:"Families",intro:"Author's introduction",
  born:"b.",died:"d.",nee:"née",loose:"Surname links are loose connections, not a strict family tree.",
  missing:"Image file missing",none:"No text added yet.",hint:"Select a person to see details.",
  parent:"parent",spouse:"spouse"}};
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
const views={
 graph(){
  $("#view").innerHTML=`<div class="split"><div id="cy"></div><aside id="info" class="card"><p class="muted">${t("hint")}</p></aside></div>`;
  const css=getComputedStyle(document.documentElement), c=v=>css.getPropertyValue(v).trim();
  const cy=cytoscape({container:$("#cy"),
   elements:[...D.people.map(p=>({data:{id:p.id,label:`${p.first}\n${p.last}${p.maiden?`\n(${p.maiden})`:""}`}})),
             ...D.links.map((l,i)=>({data:{id:"e"+i,source:l.from,target:l.to,type:l.type}}))],
   style:[{selector:"node",style:{label:"data(label)","text-wrap":"wrap","text-valign":"bottom","text-margin-y":6,"font-size":16,"font-family":"Georgia,serif",color:c("--text"),"background-color":c("--green"),width:34,height:34}},
          {selector:"node:selected",style:{"border-width":4,"border-color":c("--text")}},
          {selector:"edge",style:{width:2.5,"line-color":c("--blue"),"curve-style":"bezier"}},
          {selector:"edge[type='parent']",style:{"target-arrow-shape":"triangle","target-arrow-color":c("--blue")}},
          {selector:"edge[type='spouse']",style:{"line-style":"dashed","line-color":c("--olive")}}],
   layout:{name:"cose",animate:false,padding:24,nodeRepulsion:12000,idealEdgeLength:90}});
  cy.on("tap","node",e=>{const p=D.people.find(x=>x.id===e.target.id());
   $("#info").innerHTML=`<h3>${esc(nm(p))}</h3><div class="muted">${esc(dates(p))}</div><p>${esc(L(p.note))}</p>`;});
 },
 people(){
  $("#view").innerHTML=`<h2>${t("people")}</h2><div class="grid">`+D.people.map(p=>
   `<article class="card"><h3>${esc(nm(p))}</h3><div class="muted">${esc(dates(p))}</div><p>${esc(L(p.note))}</p></article>`).join("")+`</div>`;
 },
 timeline(){
  const ev=[...D.events].sort((a,b)=>a.sort-b.sort);
  $("#view").innerHTML=`<h2>${t("timeline")}</h2><ol class="tl">`+ev.map(e=>
   `<li><b>${esc(e.date)}</b>${esc(L(e.text))}${e.place?` <span class="muted">· ${esc(e.place)}</span>`:""}`+
   `${e.people?`<div class="muted">${esc(who(e.people))}</div>`:""}</li>`).join("")+`</ol>`;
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
  $("#txt").innerHTML=s?s.split(/^## /m).filter(x=>x.trim()).map(p=>{
    const i=p.indexOf("\n"),h=i<0?p:p.slice(0,i),b=i<0?"":p.slice(i+1).trim();
    return `<section class="intro"><h3>${esc(h.trim())}</h3><div class="verbatim">${esc(b)}</div></section>`;}).join(""):`<p>${t("none")}</p>`;
 }};
function render(){
  const r=chrome();
  try{ views[r](); }catch(e){ fail("Could not show this page: "+e.message); }
}
$("#lang").addEventListener("click",()=>{lang=lang==="pl"?"en":"pl";try{localStorage.setItem("lang",lang)}catch(e){};render();});
addEventListener("hashchange",()=>{D.people&&render()});
load();
