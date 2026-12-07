const T={
 pl:{title:"Rodzina Kossowskich",graph:"Graf",people:"Osoby",timeline:"Oś czasu",gallery:"Zdjęcia",families:"Rodziny",intro:"Wstęp autora",
  born:"ur.",died:"zm.",nee:"z domu",loose:"Powiązania nazwisk są luźne i nie tworzą ścisłego drzewa genealogicznego.",
  covalt:"Okładka książki Genealogia rodzinna",missing:"Brak pliku zdjęcia",none:"Nie dodano jeszcze tekstu.",hint:"Kliknij osobę, aby zobaczyć szczegóły.",
  parent:"rodzic",spouse:"małżonek",male:"mężczyzna",female:"kobieta"},
 en:{title:"Kossowski Family",graph:"Graph",people:"People",timeline:"Timeline",gallery:"Photos",families:"Families",intro:"Author's introduction",
  born:"b.",died:"d.",nee:"née",loose:"Surname links are loose connections, not a strict family tree.",
  covalt:"Cover of the book Family Genealogy",missing:"Image file missing",none:"No text added yet.",hint:"Select a person to see details.",
  parent:"parent of",spouse:"spouse",male:"male",female:"female"}};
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
const legend=()=>`<div class="legend"><span><i class="sw" style="background:var(--male)"></i>${t("male")}</span><span><i class="sw" style="background:var(--female)"></i>${t("female")}</span><span><i class="ln"></i>${t("parent")}</span><span><i class="ln dash"></i>${t("spouse")}</span></div>`;
const views={
 graph(){
  $("#view").innerHTML=`<div class="split"><div id="cy"></div><aside id="info" class="card"></aside></div>`;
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
          {selector:"edge[type='spouse']",style:{"line-style":"dashed","line-color":c("--text")}}],
   layout:{name:"cose",animate:false,padding:24,nodeRepulsion:14000,idealEdgeLength:120}});
  cy.on("tap","node",e=>{
   const id=e.target.id(),p=D.people.find(x=>x.id===id),ph=D.media.filter(m=>(m.people||[]).includes(id));
   info.innerHTML=`<h3>${esc(nm(p))}</h3><div class="muted">${esc(dates(p))}</div><p>${esc(L(p.note))}</p>`+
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
  const cov=`<section class="intro"><img class="cover" src="images/cover.jpg" alt="${esc(t("covalt"))}"></section>`;
  $("#txt").innerHTML=cov+(s?s.split(/^## /m).filter(x=>x.trim()).map(p=>{
    const i=p.indexOf("\n"),h=(i<0?p:p.slice(0,i)).trim(),b=i<0?"":p.slice(i+1).trim();
    if(h==="~quote"){const ln=b.split("\n");
      return `<section class="intro"><blockquote class="quote"><p>${esc(ln.filter(l=>l.startsWith("> ")).map(l=>l.slice(2)).join("\n"))}</p><footer>${esc(ln.filter(l=>!l.startsWith("> ")).join(" ").trim())}</footer></blockquote></section>`;}
    return `<section class="intro"><h3>${esc(h)}</h3><div class="verbatim">${esc(b)}</div></section>`;}).join(""):`<p>${t("none")}</p>`);
 }};
function render(){
  const r=chrome();
  try{ views[r](); }catch(e){ fail("Could not show this page: "+e.message); }
}
$("#lang").addEventListener("click",()=>{lang=lang==="pl"?"en":"pl";try{localStorage.setItem("lang",lang)}catch(e){};render();});
addEventListener("hashchange",()=>{D.people&&render()});
load();
