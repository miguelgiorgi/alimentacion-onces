// ── SVG ICONS ────────────────────────────────────────────────────────────────
const IC = {
  lb:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="3"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/><path d="M12 12v4"/><path d="M10 14h4"/></svg>`,
  list:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  chef:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21h12"/><path d="M7.5 21v-5.5"/><path d="M16.5 21v-5.5"/><path d="M8 15.5C5.5 14.8 4 12.5 4 10a8 8 0 0 1 16 0c0 2.5-1.5 4.8-4 5.5"/><path d="M12 10v-1"/></svg>`,
  chev:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  check:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  bulb:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>`,
  clock:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  info:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  bag:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
};

// Food emojis por día
const FOOD_EMOJI = [
  ["🫓","🥪","🫙","🫔","🥞"],
  ["🍝","🧆","🍗","🍳","🍚"],
  ["🫓","🍝","🥑","🍗","🥜"],
];

// Category icons (emoji)
const CAT_EMOJI = { leaf:"🥦", egg:"🥚", bread:"🍞", meat:"🍗", jar:"🫙", snow:"❄️" };
const CAT_CSS   = { leaf:"leaf", egg:"egg", bread:"bread", meat:"meat", jar:"jar", snow:"snow" };

// ── STATE ──────────────────────────────────────────────────────────────────
const KEY = "lonchera_v2";
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||"{}"); }catch{return{};} }
function save(){ localStorage.setItem(KEY,JSON.stringify(S)); }
const S = Object.assign({ checked:{}, openDays:{}, openCats:{} }, load());

let tab="menu", weekIdx=0, shopKey="s1";

// ── SHELL ──────────────────────────────────────────────────────────────────
function boot(){
  document.getElementById("app").innerHTML=`
    <header class="hero">
      <div class="hero-inner">
        <div class="hero-lb">${IC.lb}</div>
        <div class="hero-text">
          <h1 class="serif">Lonchera de Lucía</h1>
          <p>Onces saludables · Chía</p>
        </div>
      </div>
    </header>
    <div id="v-menu"  class="view"></div>
    <div id="v-shopping" class="view"></div>
    <div id="v-recipes"  class="view"></div>
    <nav class="bottom-nav">
      <button class="nav-btn" data-t="menu">${IC.lb}<span>Menú</span></button>
      <button class="nav-btn" data-t="shopping">${IC.list}<span>Mercado</span></button>
      <button class="nav-btn" data-t="recipes">${IC.chef}<span>Domingo</span></button>
    </nav>`;
  document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>go(b.dataset.t)));
  go("menu");
}

function go(t){
  tab=t;
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.t===t));
  document.getElementById("v-"+t).classList.add("active");
  if(t==="menu") drawMenu();
  if(t==="shopping") drawShop();
  if(t==="recipes") drawRecipes();
  window.scrollTo(0,0);
}

// ── MENU ───────────────────────────────────────────────────────────────────
function drawMenu(){
  const wk = WEEKS[weekIdx];
  const el = document.getElementById("v-menu");
  el.innerHTML=`
    <div class="pills-wrap">
      ${WEEKS.map((w,i)=>`<button class="pill ${i===weekIdx?"active":""}" data-i="${i}">${w.label}</button>`).join("")}
    </div>
    <div style="padding:0 0">
      <div class="banner" style="margin:14px 0 6px">
        <div class="banner-icon">${IC.info}</div>
        <p><strong>Lonchera de 3 compartimentos:</strong> uno grande para el plato principal y dos pequeños para fruta y snack.</p>
      </div>
      <div class="sec-label">Onces de la semana</div>
      <div class="day-list">${wk.days.map((d,i)=>dayCard(d,i)).join("")}</div>
    </div>`;
  el.querySelectorAll(".pill").forEach(p=>p.addEventListener("click",()=>{weekIdx=+p.dataset.i;drawMenu();}));
  wk.days.forEach((_,i)=>{
    const k=`w${weekIdx}_${i}`;
    document.getElementById("dc_"+k).addEventListener("click",()=>toggleDay(k));
  });
}

function dayCard(d,i){
  const k=`w${weekIdx}_${i}`;
  const open=!!S.openDays[k];
  const emoji=FOOD_EMOJI[weekIdx]?.[i]||"🥗";
  return `
    <div class="day-card ${open?"open":""}" id="dc_${k}">
      <div class="day-card-head">
        <div class="food-circle">${emoji}</div>
        <div class="day-meta">
          <div class="day-name">${d.day}</div>
          <div class="day-title">${d.title}</div>
          <div class="day-tags">
            ${d.tags.map(([l,c])=>`<span class="tag tag-${c}">${l}</span>`).join("")}
          </div>
        </div>
        <div class="chev-btn">${IC.chev}</div>
      </div>
      <div class="day-detail ${open?"open":""}" id="dd_${k}">
        <div class="detail-inner">
          <div class="lunchbox-viz">
            <div class="lb-comp span2"><div class="lb-comp-label">🍽 Compartimento grande</div><div class="lb-comp-text">${d.main}</div></div>
            <div class="lb-comp"><div class="lb-comp-label">🍓 Pequeño 1</div><div class="lb-comp-text">${d.side1}</div></div>
            <div class="lb-comp"><div class="lb-comp-label">🌰 Pequeño 2</div><div class="lb-comp-text">${d.side2}</div></div>
          </div>
          <div class="ing-wrap">${d.ingredients.map(x=>`<span class="ing-chip">${x}</span>`).join("")}</div>
          <div class="tip-card">${IC.bulb}<p>${d.tip}</p></div>
        </div>
      </div>
    </div>`;
}

function toggleDay(k){
  S.openDays[k]=!S.openDays[k]; save();
  document.getElementById("dc_"+k).classList.toggle("open");
  document.getElementById("dd_"+k).classList.toggle("open");
}

// ── SHOPPING ───────────────────────────────────────────────────────────────
function drawShop(){
  const data=SHOPPING[shopKey];
  const {tot,done}=shopCount(shopKey);
  const pct=tot?Math.round(done/tot*100):0;
  const el=document.getElementById("v-shopping");
  el.innerHTML=`
    <div class="pills-wrap">
      ${Object.keys(SHOPPING).map(k=>`<button class="pill ${k===shopKey?"active":""}" data-k="${k}">${SHOPPING[k].label}</button>`).join("")}
    </div>
    <div class="prog-wrap">
      <div class="prog-row"><span class="prog-label">${done} de ${tot} ítems comprados</span><span class="prog-pct">${pct}%</span></div>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="legend">
      <div class="legend-item"><div class="legend-dot super"></div>Súper (D1/Éxito/Jumbo)</div>
      <div class="legend-item"><div class="legend-dot fruver"></div>Fruver</div>
      <div class="legend-item"><div class="legend-dot ambos"></div>Ambos</div>
    </div>
    <div style="height:10px"></div>
    ${data.cats.map((c,ci)=>catCard(c,ci)).join("")}
    <div class="clear-row"><button class="clear-btn" id="clr">Limpiar selección</button></div>`;
  el.querySelectorAll(".pill").forEach(p=>p.addEventListener("click",()=>{shopKey=p.dataset.k;drawShop();}));
  data.cats.forEach((c,ci)=>{
    const id=shopKey+"_"+ci;
    document.getElementById("ch_"+id).addEventListener("click",()=>toggleCat(id));
    c.items.forEach((_,ii)=>document.getElementById("ir_"+id+"_"+ii).addEventListener("click",()=>toggleItem(shopKey+"_"+ci+"_"+ii)));
  });
  document.getElementById("clr").addEventListener("click",clearShop);
}

function catCard(c,ci){
  const id=shopKey+"_"+ci;
  const open=S.openCats[id]!==false;
  return `
    <div class="cat-card">
      <div class="cat-head" id="ch_${id}">
        <div class="cat-head-icon ${CAT_CSS[c.icon]||"jar"}">${CAT_EMOJI[c.icon]||"📦"}</div>
        <span class="cat-name">${c.cat}</span>
        <span class="cat-count">${c.items.length}</span>
        <span class="cat-chev ${open?"open":""}">${IC.chev}</span>
      </div>
      <div class="item-rows ${open?"open":""}" id="rows_${id}">
        ${c.items.map((it,ii)=>itemRow(it,ci,ii)).join("")}
      </div>
    </div>`;
}

function itemRow(it,ci,ii){
  const k=shopKey+"_"+ci+"_"+ii;
  const on=!!S.checked[k];
  const wl=it.where==="super"?"Súper":it.where==="fruver"?"Fruver":"Ambos";
  return `
    <div class="item-row" id="ir_${k}">
      <div class="cb ${on?"on":""}">${IC.check}</div>
      <span class="item-name ${on?"done":""}">${it.name}</span>
      <span class="item-qty">${it.qty}</span>
      <span class="where ${it.where}">${wl}</span>
    </div>`;
}

function shopCount(k){
  let tot=0,done=0;
  SHOPPING[k].cats.forEach((c,ci)=>c.items.forEach((_,ii)=>{tot++;if(S.checked[k+"_"+ci+"_"+ii])done++;}));
  return {tot,done};
}
function toggleItem(k){ S.checked[k]=!S.checked[k]; save(); drawShop(); }
function toggleCat(id){ S.openCats[id]=!(S.openCats[id]!==false); save(); drawShop(); }
function clearShop(){
  SHOPPING[shopKey].cats.forEach((c,ci)=>c.items.forEach((_,ii)=>delete S.checked[shopKey+"_"+ci+"_"+ii]));
  save(); drawShop();
}

// ── RECIPES ────────────────────────────────────────────────────────────────
const R_EMOJI=["🍌","🍬","🍏","🍗","🧆"];
function drawRecipes(){
  const el=document.getElementById("v-recipes");
  el.innerHTML=`
    <div class="banner" style="margin:16px 0 6px">
      <div class="banner-icon">${IC.chef}</div>
      <p><strong>Ritual de domingo:</strong> prepara estas recetas en ~1.5 h y la semana queda lista. Todo dura en nevera o congelador.</p>
    </div>
    <div class="sec-label">Batch-cooking semanal</div>
    <div class="recipe-grid">
      ${RECIPES.map((r,i)=>recipeCard(r,i)).join("")}
    </div>`;
}

function recipeCard(r,i){
  return `
    <div class="recipe-card">
      <div class="recipe-top">
        <div class="recipe-emoji">${R_EMOJI[i]||"🍴"}</div>
        <div>
          <div class="recipe-title">${r.title}</div>
          <div class="recipe-time">${IC.clock}${r.time}</div>
        </div>
      </div>
      <div class="r-label">Ingredientes</div>
      <ul class="r-ul">${r.ingredients.map(x=>`<li>${x}</li>`).join("")}</ul>
      <div class="r-label">Preparación</div>
      <ol class="r-ol">${r.steps.map(x=>`<li>${x}</li>`).join("")}</ol>
      <div class="tip-card" style="margin-top:12px">${IC.bulb}<p>${r.note}</p></div>
    </div>`;
}

// ── INIT ───────────────────────────────────────────────────────────────────
boot();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
