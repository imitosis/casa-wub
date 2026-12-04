'use strict';
/* Grundgerüst (für alle Einstiegsseiten gleich) */
document.body.insertAdjacentHTML('afterbegin', `<header><div class="wrap">
  <div class="logo"><div class="logo-mark">🏡</div><div><h1 id="apptitle">Casa WUB</h1><small id="tagline"></small></div></div>
  <button id="syncPill" class="pill" onclick="onSyncPill()">lokal</button>
  <button class="gear" onclick="go('settings')" aria-label="Einstellungen"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg></button>
</div></header>

<main class="wrap" id="main"></main>

<button class="fab" id="fab" onclick="openExpense()">+</button>

<nav><div class="wrap">
  <button data-tab="home" onclick="go('home')"><span class="i"><svg viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5"/><path d="M10 20v-5h4v5"/></svg></span>Haushalt</button>
  <button data-tab="shop" onclick="go('shop')"><span class="i"><svg viewBox="0 0 24 24"><path d="M5 9h14l-1.3 9.1a2 2 0 0 1-2 1.9H8.3a2 2 0 0 1-2-1.9L5 9z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/></svg></span>Einkauf</button>
  <button data-tab="money" onclick="go('money')"><span class="i"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/></svg></span>Ausgaben</button>
</div></nav>

<div class="overlay" id="overlay" onclick="closeSheet(event)"></div>
<div class="sheet" id="sheet"><div class="grab"></div><div class="wrap" id="sheetBody"></div></div>
<div class="toast" id="toast"></div>
`);
/* ============ Konfiguration ============ */
const ENTRIES = {
  hub:       {icon:'🏡', title:'Casa WUB', tagline:'get it done, together', tab:'home'},
  money:     {icon:'💶', title:'WUB Money', tagline:'money, sorted.', tab:'money'},
  chores:    {icon:'🧺', title:'WUB Chores', tagline:'a little every day.', tab:'home'},
  groceries: {icon:'🛒', title:'WUB Groceries', tagline:'never run out.', tab:'shop'},
};
const ENTRY = ENTRIES[window.WUB_ENTRY] ? window.WUB_ENTRY : 'hub';
const START = new URLSearchParams(location.search).get('start');
const LS_DATA = 'casawub.data.v1';
const LS_CONF = 'casawub.conf.v1';

const CATS = [
  {id:'kind',       name:'Kind',          emoji:'👶', soft:'#ffdbe5', bar:'#ff8fb1'},
  {id:'allgemein',  name:'Allgemein',     emoji:'🏠', soft:'#e1dcff', bar:'#8f80ff'},
  {id:'lebensmittel',name:'Lebensmittel', emoji:'🥦', soft:'#d8f3e7', bar:'#3fb28a'},
  {id:'drogerie',   name:'Drogerie',      emoji:'🧴', soft:'#d9edff', bar:'#6cb8ff'},
  {id:'wohnen',     name:'Wohnen & Fixkosten', emoji:'💡', soft:'#fff1c7', bar:'#ffc94d'},
  {id:'freizeit',   name:'Freizeit',      emoji:'🎉', soft:'#ffe3d9', bar:'#ff7a59'},
  {id:'mobil',      name:'Mobilität',     emoji:'🚗', soft:'#e5e9f0', bar:'#8a97ab'},
  {id:'sonst',      name:'Sonstiges',     emoji:'📦', soft:'#eee7da', bar:'#b9a98a'},
];
const SETTLE = {id:'settle', name:'Ausgleich', emoji:'🤝', soft:'#d8f3e7', bar:'#3fb28a'};
const catById = id => id==='settle' ? SETTLE : (CATS.find(c=>c.id===id) || CATS[CATS.length-1]);

// Standardliste – abgeleitet aus eurer bisherigen Google-Keep-Liste (alles, was regelmäßig vorkam)
const SEED_VERSION = 5;
const SEED_TASKS = [
  ["task-blumen-giessen", "Blumen gießen", "draussen", 10, "", "2026-08-27"],
  ["task-wickelrucksack-sortieren", "Wickelrucksack sortieren", "fabi", 7, "", "2026-08-28"],
  ["task-zu-kleine-kleidung-aussortieren-und-in-keller-br", "Zu kleine Kleidung aussortieren und in Keller bringen", "fabi", 42, "", "2026-09-10"],
  ["task-wickelkommode-aufraeumen", "Wickelkommode aufräumen", "fabi", 2, "", "2026-08-25"],
  ["task-pflanzen-duengen", "Pflanzen düngen", "draussen", 182, "", "2027-02-12"],
  ["task-tueren-tuergriffe-lichtschalter-abwischen", "Türen, Türgriffe, Lichtschalter abwischen", "wohnen", 365, "", "2027-04-18"],
  ["task-medikamentenlade-aussortieren", "Medikamentenlade aussortieren", "ordnung", 182, "", "2026-09-21"],
  ["task-intensiv-staubwischen-ein-bereich-zimmer", "Intensiv Staubwischen ein Bereich/Zimmer", "wohnen", 7, "", "2026-08-29"],
  ["task-kastel-unter-abwasch-putzen", "Kastel unter Abwasch putzen", "kueche", 30, "", "2026-09-04"],
  ["task-bad-2-klo-putzen", "Bad 2: Klo putzen", "bad2", 7, "", "2026-08-31"],
  ["task-gewand-auf-null", "Gewand auf Null", "waesche", 7, "", "2026-08-29"],
  ["task-kueche-rueckwaende-fronten-und-unter-geraeten-wi", "Küche Rückwände, Fronten und unter Geräten wischen", "kueche", 14, "help", "2026-08-29"],
  ["task-bad-2-waschbecken-wischen", "Bad 2: Waschbecken wischen", "bad2", 3, "", "2026-08-26"],
  ["task-bad-1-waschbecken-wischen", "Bad 1: Waschbecken wischen", "bad1", 3, "", "2026-08-27"],
  ["task-bettdecken-matratzenschoner-und-polster-waschen", "Bettdecken, Matratzenschoner und Polster waschen", "waesche", 365, "", "2029-07-25"],
  ["task-kueche-aufraeumen-flaechen-abwischen", "Küche aufräumen, Flächen abwischen", "kueche", 1, "", "2026-08-25"],
  ["task-bad-1-waschmaschinentuer-reinigen", "Bad 1: Waschmaschinentür reinigen", "bad1", 30, "", "2026-09-11"],
  ["task-bad-1-badkastl-aussortieren", "Bad 1: Badkastl aussortieren", "bad1", 182, "", "2026-09-14"],
  ["task-bad-1-offene-gegenstaende-und-kastl-abwischen", "Bad 1: Offene Gegenstände und Kastl abwischen", "bad1", 14, "help", "2026-09-05"],
  ["task-bad-1-rueckwaende-nassbereich-glas-entkalken", "Bad 1: Rückwände Nassbereich + Glas entkalken", "bad1", 91, "help", "2026-08-29"],
  ["task-bad-1-duscharmaturen-entkalken", "Bad 1: Duscharmaturen entkalken", "bad1", 30, "help", "2026-08-29"],
  ["task-bad-1-badewanne-wischen", "Bad 1: Badewanne wischen", "bad1", 7, "help", "2026-08-28"],
  ["task-auto-aussaugen", "Auto aussaugen", "draussen", 60, "", "2026-09-01"],
  ["task-bad-1-handtuecher-wechseln", "Bad 1: Handtücher wechseln", "bad1", 7, "", "2026-08-24"],
  ["task-schuhe-und-taschen-im-vorraum-aufraeumen", "Schuhe und Taschen im Vorraum aufräumen", "ordnung", 7, "", "2026-08-24"],
  ["task-bad-1-spiegel-putzen", "Bad 1: Spiegel putzen", "bad1", 30, "help", "2026-08-29"],
  ["task-bad-2-duschboden-wischen", "Bad 2: Duschboden wischen", "bad2", 7, "help", "2026-08-28"],
  ["task-bad-1-wandfliesen-abwischen-exkl-nassbereich", "Bad 1: Wandfliesen abwischen (exkl. Nassbereich)", "bad1", 30, "help", "2026-08-29"],
  ["task-bad-2-heizkoerper-abwischen", "Bad 2: Heizkörper abwischen", "bad2", 42, "help", "2026-08-29"],
  ["task-bad-1-klo-putzen", "Bad 1: Klo putzen", "bad1", 7, "", "2026-08-28"],
  ["task-geschirrspueler-ausraeumen", "Geschirrspüler ausräumen", "kueche", 1, "", "2026-08-25"],
  ["task-bad-1-heizkoerper-abwischen", "Bad 1: Heizkörper abwischen", "bad1", 30, "help", "2026-08-29"],
  ["task-bad-2-wandfliesen-abwischen-exkl-nassbereich", "Bad 2: Wandfliesen abwischen (exkl. Nassbereich)", "bad2", 30, "help", "2026-08-29"],
  ["task-gewand-aussortieren", "Gewand aussortieren", "waesche", 182, "", "2027-03-12"],
  ["task-bad-2-spiegel-putzen", "Bad 2: Spiegel putzen", "bad2", 30, "help", "2026-08-29"],
  ["task-terrassenfliesen-intensiv-reinigen", "Terrassenfliesen intensiv reinigen", "draussen", 365, "", "2027-04-29"],
  ["task-bad-2-handtuecher-wechseln", "Bad 2: Handtücher wechseln", "bad2", 7, "", "2026-08-26"],
  ["task-luefter-badezimmer-aussaugen", "Lüfter Badezimmer aussaugen", "bad1", 182, "", "2027-02-11"],
  ["task-badezimmerteppiche-waschen", "Badezimmerteppiche waschen", "bad1", 60, "", "2026-09-17"],
  ["task-bad-2-duscharmaturen-entkalken", "Bad 2: Duscharmaturen entkalken", "bad2", 30, "help", "2026-08-29"],
  ["task-waesche-waschen", "Wäsche waschen", "waesche", 3, "", "2026-08-26"],
  ["task-bad-2-rueckwaende-nassbereich-glas-entkalken", "Bad 2: Rückwände Nassbereich + Glas entkalken", "bad2", 91, "help", "2026-11-11"],
  ["task-fenster-putzen", "Fenster putzen", "wohnen", 365, "help", "2027-05-04"],
  ["task-terrasse-bleche-abwischen", "Terrasse Bleche abwischen", "draussen", 30, "", "2026-09-01"],
  ["task-handlauf-stiegen-feucht-wischen", "Handlauf Stiegen feucht wischen", "wohnen", 365, "", "2027-03-20"],
  ["task-sockelleisten-absaugen", "Sockelleisten absaugen", "wohnen", 30, "", "2026-09-24"],
  ["task-rasenmaehen", "Rasenmähen", "draussen", 14, "", "2026-09-03"],
  ["task-terrassen-saugen", "Terrassen saugen", "draussen", 60, "", "2026-09-14"],
  ["task-kleine-polsterbezuege-waschen", "Kleine Polsterbezüge waschen", "waesche", 365, "", "2027-03-19"],
  ["task-couchbezuege-waschen", "Couchbezüge waschen", "waesche", 365, "", "2028-01-12"],
  ["task-boden-wischen-wechselweise-unterschiedliche-bere", "Boden wischen (Wechselweise unterschiedliche Bereiche)", "wohnen", 60, "help", "2026-09-04"],
  ["task-bettwaesche-wechseln", "Bettwäsche wechseln", "waesche", 30, "", "2026-09-06"],
  ["task-einkaufen-drogerie", "Einkaufen (Drogerie)", "ordnung", 30, "", "2026-09-24"],
  ["task-schwaemme-und-tuecher-austauschen", "Schwämme und Tücher austauschen", "kueche", 14, "", "2026-09-01"],
  ["task-vorratsladen-aussaugen", "Vorratsladen aussaugen", "kueche", 182, "", "2027-02-20"],
  ["task-vorraete-aussortieren", "Vorräte aussortieren", "kueche", 182, "", "2026-09-27"],
  ["task-ofen-reinigen-pyrolyse", "Ofen reinigen (Pyrolyse)", "kueche", 91, "", "2026-08-24"],
  ["task-geschirrspueler-sieb-auswaschen-und-reinigungspr", "Geschirrspüler Sieb auswaschen und Reinigungsprogramm", "kueche", 91, "", "2026-11-11"],
  ["task-kaesten-kueche-abwischen-mit-spueli", "Kästen Küche abwischen (mit Spüli)", "kueche", 91, "", "2026-10-06"],
  ["task-altpapier-wegbringen", "Altpapier wegbringen", "ordnung", 14, "", "2026-08-30"],
  ["task-altglas-wegbringen", "Altglas wegbringen", "ordnung", 14, "", "2026-08-30"],
  ["task-mistkuebel-leeren", "Mistkübel leeren", "ordnung", 7, "", "2026-08-30"],
  ["task-tiefkuehler-abtauen", "Tiefkühler abtauen", "kueche", 365, "", "2027-01-04"],
  ["task-staubsaugen-unten", "Staubsaugen unten", "wohnen", 7, "", "2026-08-26"],
  ["task-swiffern-oben", "Swiffern oben", "wohnen", 7, "", "2026-08-25"],
  ["task-gruendlich-saugen-oben-unten", "Gründlich saugen (oben + unten)", "wohnen", 30, "", "2026-09-04"],
  ["task-kuehlschrank-aussortieren-und-auswischen", "Kühlschrank aussortieren und auswischen", "kueche", 30, "", "2026-09-04"],
  ["task-auto-waschen", "Auto waschen", "draussen", 182, "", "2026-10-03"],
  ["task-vorhaenge-waschen", "Vorhänge waschen", "waesche", 365, "", "2027-06-30"],
  ["task-kaffeemaschinen-putzen", "Kaffeemaschinen putzen", "kueche", 7, "", "2025-08-23"],
  ["task-arbeitszimmer-aufraeumen", "Arbeitszimmer aufräumen", "wohnen", 7, "", "2025-08-23"],
  ["task-couchtisch-abwischen", "Couchtisch abwischen", "wohnen", 7, "", "2025-08-01"],
  ["task-einkaufen-nahrungsmittel", "Einkaufen (Nahrungsmittel)", "ordnung", 7, "", "2025-08-23"],
  ["task-bad-1-kleiderleiter-auf-null", "Bad 1: Kleiderleiter auf Null", "bad1", 7, "", "2026-05-16"]
]; // [id, Titel, Bereich, Intervall in Tagen, wer, nächster Termin] – aus eurem Microsoft-To-Do-Export

const OPEN_ON_IMPORT = ['Tiefkühlmais','Küchenreiniger']; // standen auf eurer Liste noch offen
const DEFAULT_SECTIONS = ['Obst & Gemüse','Brot & Backwaren','Kühlregal','Fleisch, Fisch & Tofu','Tiefkühl','Vorrat','Getränke','Baby & Fabi','Drogerie','Haushalt'];
const DEFAULT_ITEMS = {
  'Obst & Gemüse':['Bananen','Äpfel','Weintrauben','Beeren','Obst für Fabi','Avocado','Zucchini','Tomaten','Karotten','Paprika','Gurke','Kartoffeln','Süßkartoffeln','Brokkoli','Kürbis','Zwiebeln','Salatherzen'],
  'Brot & Backwaren':['Brot','Semmeln'],
  'Kühlregal':['Milch','Joghurt','Eier','Butter','Margarine','Käse','Mozzarella','Frischkäse','Ziegenfrischkäse','Camembert','Schafkäse','Babybel','Sauerrahm','Kochsahne','Quicheteig','Pizzateig','Blätterteig'],
  'Fleisch, Fisch & Tofu':['Schinken','Tofu','Räuchertofu','Hühnerbrust','Lachs'],
  'Tiefkühl':['Tiefkühlmais','Fischstäbchen','Grießnockerl'],
  'Vorrat':['Haferflocken','Reis','Spaghetti','Mehl','Zucker','illy Kaffee','Ingwer-Zitrone-Tee'],
  'Getränke':['Bier'],
  'Baby & Fabi':['Abendbrei','Quetschis','Windeln Pants Gr. 5','Feuchttücher'],
  'Drogerie':['Klopapier','Seife Aloe Vera','Zahnpasta','Zahnseide','Zahnbürstenaufsätze','Deo'],
  'Haushalt':['Küchenrolle','Schwämme','Geschirrspülmittel','Colorwaschmittel','Feinwaschmittel','Küchenreiniger','WC-Reiniger','Essigessenz','Natron','Kleine Müllsäcke','Einweghandschuhe','Swiffer-Tücher'],
};
function seedItems(){
  const items = {};
  for(const [sec,names] of Object.entries(DEFAULT_ITEMS)) for(const n of names){
    const id = 'seed-'+slug(n);
    items[id] = {id, name:n, section:sec, standard:true, need:OPEN_ON_IMPORT.includes(n), updatedAt:0};
  }
  return items;
}

/* ============ Helfer ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => Date.now();
const uid = () => Math.random().toString(36).slice(2,9) + now().toString(36);
const slug = s => s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
const today = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const curMonth = () => today().slice(0,7);
const EUR = new Intl.NumberFormat('de-AT',{style:'currency',currency:'EUR'});
const money = c => EUR.format((c||0)/100);
const fmtDate = d => new Date(d+'T12:00:00').toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'short'});
const monthLabel = m => { const [y,mo]=m.split('-').map(Number); return new Date(y,mo-1,1).toLocaleDateString('de-AT',{month:'long',year:'numeric'}); };
const shiftMonth = (m,d) => { const [y,mo]=m.split('-').map(Number); const x=new Date(y,mo-1+d,1); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'); };
function parseAmount(s){
  s = String(s||'').replace(/[€\s]/g,'');
  if(s.includes(',')) s = s.replace(/\./g,'').replace(',','.');
  const v = parseFloat(s); return isFinite(v) ? Math.round(v*100) : 0;
}
function canon(o){
  if(Array.isArray(o)) return '['+o.map(canon).join(',')+']';
  if(o && typeof o==='object') return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}';
  return JSON.stringify(o);
}

/* ============ Daten (lokaler Teil der Datenschicht, siehe DATENSCHICHT unten) ============ */
function seed(){
  return {
    v:1,
    meta:{people:{a:{name:'Person A',emoji:'🦊'},b:{name:'Person B',emoji:'🐻'}}, sections:[...DEFAULT_SECTIONS], updatedAt:0, seedV:SEED_VERSION},
    expenses:{}, items: seedItems(), tasks: planAll(seedTasks(), today(), 1)
  };
}
// Bringt ältere Daten auf die neue Standardliste, ohne Eigenes anzufassen
function migrate(d){
  if((d.meta.seedV||1) >= SEED_VERSION) return d;
  const fresh = seedItems();
  if((d.meta.seedV||1) < 2) for(const [id,it] of Object.entries(d.items)){
    if(!id.startsWith('seed-') || it.updatedAt) continue;          // selbst angelegt oder schon benutzt: bleibt
    if(fresh[id]) it.section = fresh[id].section;                   // Bereich aktualisieren
    else { it.deleted = true; it.updatedAt = 1; }                   // alter Standard, nie benutzt: weg
  }
  for(const [id,it] of Object.entries(fresh)) if(!d.items[id]) d.items[id] = it;
  d.tasks ||= {};
  for(const [id,t] of Object.entries(seedTasks())) if(!d.tasks[id]) d.tasks[id] = t;
  if((d.meta.seedV||1) < 5) planAll(d.tasks, today(), now());     // Frischer Start: alte To-Do-Termine verwerfen
  const secs = d.meta.updatedAt ? d.meta.sections : [];
  d.meta.sections = [...new Set([...DEFAULT_SECTIONS, ...secs])];
  d.meta.seedV = SEED_VERSION;
  return d;
}
function loadData(){
  try{ const d = JSON.parse(localStorage.getItem(LS_DATA)); if(d && d.meta && d.expenses && d.items) return migrate(d); }catch(e){}
  return seed();
}
let data = loadData();
let conf = (()=>{ try{ return JSON.parse(localStorage.getItem(LS_CONF))||{}; }catch(e){ return {}; } })();
const saveConf = () => localStorage.setItem(LS_CONF, JSON.stringify(conf));
function save(){ localStorage.setItem(LS_DATA, JSON.stringify(data)); scheduleSync(); }

const P = k => data.meta.people[k];
const other = k => k==='a' ? 'b' : 'a';
const nm = k => P(k).name;
const who = k => conf.me===k ? 'Du' : nm(k);

/* ============ UI-Zustand ============ */
let ui = {tab:ENTRIES[ENTRY].tab, cat:'all', sort:'new', month:curMonth(), shopView:'list'};

function go(tab){ if(tab==='home') ui.homeView='today'; if(tab==='shop') ui.shopView='list'; ui.tab = tab; render(); window.scrollTo({top:0,behavior:'smooth'}); }

function render(){
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on', b.dataset.tab===ui.tab));
  $('#fab').style.display = ui.tab==='money' ? '' : 'none';
  $('#tagline').textContent = ENTRIES[ENTRY].tagline; $('#apptitle').textContent = ENTRIES[ENTRY].title; $('.logo-mark').textContent = ENTRIES[ENTRY].icon;
  const m = $('#main');
  if(ui.tab==='money') m.innerHTML = renderMoney();
  else if(ui.tab==='shop') m.innerHTML = renderShop();
  else if(ui.tab==='home') m.innerHTML = renderHome();
  else m.innerHTML = renderSettings();
  $('.gear').classList.toggle('on', ui.tab==='settings');
  renderSyncPill();
  syncWakeLock();
  const vk = ui.tab+'/'+ui.homeView+'/'+ui.shopView;   // neue Ansicht: oben anfangen
  if(vk !== render.lastView){ render.lastView = vk; window.scrollTo(0,0); }
}

/* ============ Ausgaben ============ */
function liveExpenses(){ return Object.values(data.expenses).filter(e=>!e.deleted); }
function shareA(e){ return Math.round(e.amount * e.pctA / 100); }
function myShare(e){ if(!conf.me) return null; const a=shareA(e); return conf.me==='a' ? a : e.amount-a; }
function balance(){
  const net = {a:0,b:0};
  for(const e of liveExpenses()){
    net[e.payer] += e.amount;
    const sa = shareA(e); net.a -= sa; net.b -= (e.amount - sa);
  }
  return net;
}
function splitText(e){
  if(e.pctA===50) return 'geteilt';
  if(e.pctA===100) return 'nur für '+(conf.me==='a'?'dich':nm('a'));
  if(e.pctA===0) return 'nur für '+(conf.me==='b'?'dich':nm('b'));
  return nm('a')+' '+e.pctA+'% · '+nm('b')+' '+(100-e.pctA)+'%';
}

function renderMoney(){
  const net = balance();
  let bal;
  if(Math.abs(net.a) < 1){
    bal = `<p class="note">✓ Alles ausgeglichen</p>`;
  } else {
    const debtor = net.a < 0 ? 'a' : 'b', cred = other(debtor), amt = Math.abs(net.a);
    const txt = conf.me===debtor ? `Du schuldest ${esc(nm(cred))}` : conf.me===cred ? `${esc(nm(debtor))} schuldet dir` : `${esc(nm(debtor))} schuldet ${esc(nm(cred))}`;
    bal = `<p class="note ${conf.me===debtor?'owe':'get'}">${txt} <b>${money(amt)}</b> · <button onclick="openSettle()">ausgleichen</button></p>`;
  }
  const monthSum = id => liveExpenses().filter(e=>e.type!=='settle' && e.cat===id && e.date.slice(0,7)===curMonth()).reduce((x,e)=>x+e.amount,0);
  const quick = `<div class="quick">${['allgemein','kind'].map(id=>{const c=catById(id);return `<button class="qt" onclick="openExpense(null,'${id}')">
      <span class="qe">${c.emoji}</span><span class="grow"><span class="qn">${c.name}</span><span class="qs">${money(monthSum(id))}</span></span><span class="qp">+</span></button>`}).join('')}</div>`;

  // Monatsstatistik
  const inMonth = liveExpenses().filter(e=>e.type!=='settle' && e.date.slice(0,7)===ui.month);
  const total = inMonth.reduce((s,e)=>s+e.amount,0);
  const byCat = {}; inMonth.forEach(e=>byCat[e.cat]=(byCat[e.cat]||0)+e.amount);
  const cats = Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const maxC = cats.length ? cats[0][1] : 1;
  const mine = conf.me ? inMonth.reduce((s,e)=>s+myShare(e),0) : null;
  const stats = `<div class="overview">
    <div class="monthnav"><button onclick="ui.month=shiftMonth(ui.month,-1);render()" aria-label="Vormonat">‹</button>
      <div class="grow center"><strong>${esc(monthLabel(ui.month))}</strong>
      <div class="small muted">${money(total)} ausgegeben${mine!==null?` · dein Anteil ${money(mine)}`:''}</div></div>
      <button onclick="ui.month=shiftMonth(ui.month,1);render()" aria-label="Nächster Monat">›</button></div>
    ${cats.length ? `<details ${ui.details?'open':''} ontoggle="ui.details=this.open"><summary>Nach Kategorie</summary>${cats.map(([id,v])=>{const c=catById(id);return `<div class="bar"><div class="top"><span>${esc(c.name)}</span><span>${money(v)}</span></div><div class="track"><div class="fill" style="width:${Math.max(4,v/maxC*100)}%"></div></div></div>`}).join('')}</details>` : ''}
  </div>`;

  // Filter
  const chips = `<div class="chips">
    <button class="chip ${ui.cat==='all'?'on':''}" onclick="ui.cat='all';render()">Alle</button>
    ${CATS.map(c=>`<button class="chip ${ui.cat===c.id?'on':''}" onclick="ui.cat='${c.id}';render()">${esc(c.name)}</button>`).join('')}
    <button class="chip ${ui.cat==='settle'?'on':''}" onclick="ui.cat='settle';render()">Ausgleiche</button>
  </div>
  <div class="row" style="justify-content:space-between;margin:4px 2px">
    <span class="muted small">Sortierung</span>
    <select class="field" style="width:auto;padding:8px 34px 8px 12px;font-size:14px" onchange="ui.sort=this.value;render()">
      <option value="new" ${ui.sort==='new'?'selected':''}>Neueste zuerst</option>
      <option value="old" ${ui.sort==='old'?'selected':''}>Älteste zuerst</option>
      <option value="big" ${ui.sort==='big'?'selected':''}>Größte zuerst</option>
    </select></div>`;

  let list = liveExpenses().filter(e => ui.cat==='all' || e.cat===ui.cat);
  if(ui.sort==='big') list.sort((a,b)=>b.amount-a.amount);
  else list.sort((a,b)=> (a.date===b.date ? (a.createdAt||0)-(b.createdAt||0) : a.date<b.date?-1:1) * (ui.sort==='old'?1:-1));

  let body = '';
  if(!list.length){
    body = `<div class="sw-empty">${schwedi('hallo',100)}<p>Noch nichts eingetragen.<br><span class="muted small">Oben bei Allgemein oder Kind tippen.</span></p></div>`;
  } else if(ui.sort==='big'){
    body = `<div class="list" style="margin-top:10px">${list.map(expRow).join('')}</div>`;
  } else {
    const groups = {}; list.forEach(e=>{(groups[e.date.slice(0,7)] ||= []).push(e)});
    body = Object.entries(groups).map(([m,es])=>{
      const sum = es.filter(e=>e.type!=='settle').reduce((s,e)=>s+e.amount,0);
      return `<div class="month-h"><h2>${esc(monthLabel(m))}</h2><span class="small muted" >${money(sum)}</span></div><div class="list">${es.map(expRow).join('')}</div>`;
    }).join('');
  }
  return `<div class="fade-in"><div class="pagehead"><h2>Ausgaben</h2></div>${bal}${quick}
    <details class="more" ${ui.moreOpen?'open':''} ontoggle="ui.moreOpen=this.open"><summary>Überblick & Filter${ui.cat!=='all'?' · gefiltert':''}</summary>${stats}${chips}</details>${body}</div>`;
}

function expRow(e){
  const c = catById(e.cat);
  if(e.type==='settle'){
    const to = e.pctA===100 ? 'a' : 'b';
    return `<button class="item" onclick="openExpense('${e.id}')"><div class="bubble" style="background:${c.soft}">🤝</div>
      <div class="grow"><div class="t">Ausgleich</div><div class="s">${fmtDate(e.date)} · ${esc(who(e.payer))} → ${esc(who(to))}</div></div>
      <div class="amt">${money(e.amount)}</div></button>`;
  }
  const ms = myShare(e);
  return `<button class="item" onclick="openExpense('${e.id}')"><div class="bubble" style="background:${c.soft}">${c.emoji}</div>
    <div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${fmtDate(e.date)} · ${esc(who(e.payer))} ${conf.me===e.payer?'hast':'hat'} bezahlt · ${esc(splitText(e))}</div></div>
    <div class="amt right">${money(e.amount)}${ms!==null?`<small>dein Anteil ${money(ms)}</small>`:''}</div></button>`;
}

/* ---- Ausgabe-Formular ---- */
let draft = null;
function openExpense(id, presetCat){
  const src = id ? data.expenses[id] : null;
  const defCat = presetCat || ((ui.cat!=='all' && ui.cat!=='settle') ? ui.cat : 'allgemein');
  const e = src ? {...src} : {id:null, type:'expense', title:'', amount:0, payer:conf.me||'a', cat:defCat, pctA:50, date:today(), note:''};
  draft = {...e, amountStr: e.amount ? (e.amount/100).toFixed(2).replace('.',',') : '', custom: ![0,50,100].includes(e.pctA)};
  renderExpenseSheet(true);
}
function readDraft(){
  const g = id => document.getElementById(id);
  if(!g('f-amount')) return;
  draft.amountStr = g('f-amount').value; draft.date = g('f-date').value;
  if(g('f-title')) draft.title = g('f-title').value;
  if(g('f-note')) draft.note = g('f-note').value;
  if(g('f-pct')) draft.pctA = +g('f-pct').value;
}
const pctLabel = p => `${nm('a')} ${p}% · ${nm('b')} ${100-p}%`;
function setD(k,v){ readDraft(); draft[k]=v; renderExpenseSheet(); }
function setSplit(mode){
  readDraft();
  draft.custom = mode==='custom';
  if(mode==='half') draft.pctA=50; else if(mode==='a') draft.pctA=100; else if(mode==='b') draft.pctA=0;
  else if([0,50,100].includes(draft.pctA)) draft.pctA=60;
  renderExpenseSheet();
}
function renderExpenseSheet(first){
  const d = draft, isSettle = d.type==='settle';
  const mode = d.custom ? 'custom' : d.pctA===50 ? 'half' : d.pctA===100 ? 'a' : d.pctA===0 ? 'b' : 'custom';
  const seg = (items, cur, fn) => `<div class="seg">${items.map(([v,l])=>`<button type="button" class="${cur===v?'on':''}" onclick="${fn}('${v}')">${l}</button>`).join('')}</div>`;
  let html = `<h2>${isSettle ? 'Ausgleich' : d.id ? 'Ausgabe bearbeiten' : 'Neue Ausgabe'}</h2>
    <input id="f-amount" class="field amount-in" inputmode="decimal" placeholder="0,00 €" value="${esc(d.amountStr)}">`;
  if(!isSettle){
    html += `<label class="lbl">Wofür?</label><input id="f-title" class="field" placeholder="z. B. Billa, Windeln, Strom" value="${esc(d.title)}" maxlength="80">
    <label class="lbl">Kategorie</label><div class="catgrid">${CATS.map(c=>`<button type="button" class="cat ${d.cat===c.id?'on':''}" onclick="setD('cat','${c.id}')"><span class="em">${c.emoji}</span>${esc(c.name)}</button>`).join('')}</div>
    <label class="lbl">Wer hat bezahlt?</label>${seg([['a',esc(nm('a'))],['b',esc(nm('b'))]], d.payer, "setD.bind(null,'payer')")}
    <label class="lbl">Für wen war's?</label>${seg([['half','Beide'],['a','Nur '+esc(nm('a'))],['b','Nur '+esc(nm('b'))],['custom','Anders']], mode, 'setSplit')}
    ${mode==='custom' ? `<div style="margin-top:10px"><input id="f-pct" type="range" min="0" max="100" step="5" value="${d.pctA}" oninput="document.getElementById('pctl').textContent=pctLabel(+this.value)"><div id="pctl" class="hint" style="text-align:center">${esc(pctLabel(d.pctA))}</div></div>` : ''}
    <label class="lbl">Datum</label><input id="f-date" type="date" class="field" value="${esc(d.date)}">
    <label class="lbl">Notiz (optional)</label><input id="f-note" class="field" value="${esc(d.note||'')}" maxlength="200">`;
  } else {
    const to = d.pctA===100 ? 'a' : 'b';
    html += `<p class="hint" style="text-align:center;font-size:15px"><b>${esc(nm(d.payer))}</b> hat <b>${esc(nm(to))}</b> Geld gegeben</p>
    <label class="lbl">Datum</label><input id="f-date" type="date" class="field" value="${esc(d.date)}">`;
  }
  html += `<div class="actions">${d.id?`<button class="btn danger" onclick="deleteExpense(this)">Löschen</button>`:''}<button class="btn" onclick="saveExpense(event)">Speichern</button></div>`;
  openSheet(html, first);
  if(first && !d.id) setTimeout(()=>{ const a=document.getElementById('f-amount'); a && a.focus(); }, 350);
}
function saveExpense(ev){
  readDraft();
  const amount = parseAmount(draft.amountStr);
  if(amount<=0){ toast('Bitte einen Betrag eingeben'); document.getElementById('f-amount').focus(); return; }
  const isNew = !draft.id;
  const e = {
    id: draft.id || uid(), type: draft.type||'expense',
    title: (draft.title||'').trim() || (draft.type==='settle' ? 'Ausgleich' : catById(draft.cat).name),
    amount, payer: draft.payer, cat: draft.cat, pctA: Math.max(0,Math.min(100,draft.pctA)),
    date: draft.date || today(), note: (draft.note||'').trim(),
    createdAt: draft.createdAt || now(), updatedAt: now(),
  };
  data.expenses[e.id] = e; save();
  const r = ev && ev.target.getBoundingClientRect();
  closeSheet(); render();
  toast(isNew ? 'Eingetragen' : 'Gespeichert');
  if(r) burst(r.left+r.width/2, r.top, {n:12});
}
function sure(btn, txt){
  if(btn.dataset.sure) return true;
  btn.dataset.sure = '1'; btn.textContent = txt || 'Sicher? Nochmal tippen';
  setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.sure; btn.textContent = btn.dataset.orig || btn.textContent; } }, 3000);
  return false;
}
function deleteExpense(btn){
  if(!sure(btn)) return;
  const e = data.expenses[draft.id]; e.deleted = true; e.updatedAt = now();
  save(); closeSheet(); render(); toast('Gelöscht');
}

/* ---- Ausgleichen ---- */
function openSettle(){
  const net = balance(); const debtor = net.a<0?'a':'b', cred = other(debtor), amt = Math.abs(net.a);
  openSheet(`<h2>Ausgleichen</h2>
    <p class="hint" style="font-size:15px;text-align:center"><b>${esc(nm(debtor))}</b> zahlt <b>${esc(nm(cred))}</b></p>
    <input id="s-amount" class="field amount-in" inputmode="decimal" value="${(amt/100).toFixed(2).replace('.',',')}">
    <p class="hint" style="text-align:center">Du kannst auch einen Teilbetrag eintragen.</p>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Abbrechen</button><button class="btn" onclick="doSettle('${debtor}','${cred}')">Ausgleich eintragen</button></div>`, true);
}
function doSettle(debtor, cred){
  const amount = parseAmount(document.getElementById('s-amount').value);
  if(amount<=0){ toast('Bitte einen Betrag eingeben'); return; }
  const e = {id:uid(), type:'settle', title:'Ausgleich', amount, payer:debtor, cat:'settle', pctA: cred==='a'?100:0, date:today(), note:'', createdAt:now(), updatedAt:now()};
  data.expenses[e.id] = e; save(); closeSheet(); render();
  toast('Ausgeglichen!');
  bigConfetti();
}

/* ============ Einkaufsliste ============ */
function liveItems(){ return Object.values(data.items).filter(i=>!i.deleted); }
const sections = () => data.meta.sections && data.meta.sections.length ? data.meta.sections : DEFAULT_SECTIONS;
function grouped(items){
  const secs = sections(), out = {};
  items.forEach(i=>{ const s = secs.includes(i.section) ? i.section : 'Sonstiges'; (out[s] ||= []).push(i); });
  const order = [...secs, 'Sonstiges'];
  return order.filter(s=>out[s]).map(s=>[s, out[s].sort((a,b)=>a.name.localeCompare(b.name,'de'))]);
}
function renderShop(){
  const items = liveItems();
  const needed = items.filter(i=>i.need && !i.cart), inCart = items.filter(i=>i.need && i.cart);
  const seg = `<div class="pagehead"><h2>Einkauf</h2>${ui.shopView==='list' && inCart.length ? `<span class="muted">${inCart.length} im Wagen</span>` : ''}<button class="plusbtn" onclick="openAdd()" aria-label="Artikel hinzufügen">+</button></div>
    <div class="seg">
    <button class="${ui.shopView==='list'?'on':''}" onclick="ui.shopView='list';render()">Einkaufsliste${needed.length?` (${needed.length})`:''}</button>
    <button class="${ui.shopView==='all'?'on':''}" onclick="ui.shopView='all';render()">Was haben wir?</button></div>`;
  const add = '';
  let body = '';
  if(ui.shopView==='list'){
    // Einkaufsansicht: eine kompakte Liste in Laufreihenfolge, ohne Kategorie-Überschriften
    const route = list => grouped(list).flatMap(([sec,is])=>is.map((i,k)=>({i, first:k===0})));
    const row = ({i, first}, idx) => `<div class="shop ${i.cart?'done':''} ${first&&idx>0&&!i.cart?'newsec':''}" id="row-${i.id}" onclick="checkItem('${i.id}')"><div class="check">✓</div><div class="name">${esc(i.name)}${i.standard?'':'<span class="tag">einmalig</span>'}</div></div>`;
    if(!needed.length && !inCart.length) body = `<div class="sw-empty">${schwedi('juhu',110)}<p>Nichts auf der Liste.<br><span class="muted small">Bei „Was haben wir?“ antippen, was aus ist.</span></p></div>`;
    else {
      body = '';
      if(needed.length) body += `<div class="list shoplist">${route(needed).map(row).join('')}</div>`;
      else body += `<div class="alldone">Alles im Wagen 🎉</div>`;
      if(inCart.length) body += `<div class="cartlbl">Im Wagen</div><div class="list shoplist cart">${route(inCart).map(row).join('')}</div>
        <button class="btn block" style="margin-top:14px" onclick="finishShopping()">Einkauf abschließen</button>
        <p class="hint" style="text-align:center">Standard-Sachen gehen zurück in den Vorrat, einmalige verschwinden.</p>`;
    }
  } else {
    const shown = items.filter(i=>i.standard || i.need);
    body = `<p class="hint" style="margin-top:-4px">Antippen, was aus ist. Lange drücken zum Bearbeiten.</p>` +
      grouped(shown).map(([s,is])=>`<div class="sec-h">${esc(s)}</div>
      <div class="list">${is.map(i=>`<div class="shop ${i.need?'needed':''}" id="row-${i.id}" onclick="toggleNeed('${i.id}')" onpointerdown="lpStart('${i.id}')" onpointerup="lpEnd()" onpointerleave="lpEnd()" onpointercancel="lpEnd()" oncontextmenu="return false">
        <div class="name">${esc(i.name)}${i.standard?'':'<span class="tag">einmalig</span>'}</div>
        <span class="addbtn" aria-label="${i.need?'Von der Liste nehmen':'Auf die Liste'}">${i.need?'✓':'+'}</span></div>`).join('')}</div>`).join('');
  }
  const more = '';
  return `<div class="fade-in">${seg}${add}${body}${more}</div>`;
}
function openAdd(){
  const vorrat = ui.shopView==='all';
  openSheet(`<h2>${vorrat ? 'Neuer Artikel' : 'Was fehlt?'}</h2>
    <input id="newItem" class="field" placeholder="${vorrat?'z. B. Kokosmilch':'z. B. Kerzen'}" list="itemNames" maxlength="60" onkeydown="if(event.key==='Enter')addItem()" autocomplete="off">
    <datalist id="itemNames">${liveItems().map(i=>`<option value="${esc(i.name)}">`).join('')}</datalist>
    ${vorrat ? `<label class="lbl">Bereich</label><select id="newSec" class="field">${sections().map(s=>`<option>${esc(s)}</option>`).join('')}</select>` : '<p class="hint">Steht es schon im Vorrat, kommt es einfach auf die Liste.</p>'}
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Fertig</button><button class="btn" onclick="addItem()">Hinzufügen</button></div>`, true);
  setTimeout(()=>{ const n=$('#newItem'); n && n.focus(); }, 320);
}
function addItem(){
  const inp = $('#newItem'); const name = inp.value.trim(); if(!name) return;
  const sec = $('#newSec') ? $('#newSec').value : 'Sonstiges';
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase());
  if(ex){ ex.need = true; ex.cart = false; ex.updatedAt = now(); toast(`${ex.name} steht auf der Liste`); }
  else {
    const standard = ui.shopView==='all';
    const it = {id:uid(), name, section:sec, standard, need: ui.shopView==='list', updatedAt:now()};
    data.items[it.id] = it;
    toast(standard ? `${name} zur Vorratsliste hinzugefügt` : `${name} steht auf der Liste`);
  }
  save(); render();
  const n = $('#newItem'); if(n){ n.value=''; n.focus(); }
}
let lpTimer = null, lpFired = false;
function lpStart(id){ lpFired = false; clearTimeout(lpTimer); lpTimer = setTimeout(()=>{ lpFired = true; if(navigator.vibrate) navigator.vibrate(20); openItem(id); }, 550); }
function lpEnd(){ clearTimeout(lpTimer); }
function toggleNeed(id){
  if(lpFired){ lpFired = false; return; }
  const i = data.items[id]; i.need = !i.need; i.cart = false; i.updatedAt = now(); save();
  const row = document.getElementById('row-'+id);
  if(row){
    row.classList.toggle('needed', i.need);
    const b = row.querySelector('.addbtn'); b.textContent = i.need ? '✓' : '+';
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  const n = liveItems().filter(x=>x.need).length;
  const seg = document.querySelector('.seg button'); if(seg) seg.textContent = 'Einkaufsliste' + (n ? ` (${n})` : '');
  if(navigator.vibrate) navigator.vibrate(10);
}
function checkItem(id){
  const i = data.items[id], row = document.getElementById('row-'+id);
  i.cart = !i.cart; i.updatedAt = now(); save();
  if(i.cart && row){ row.classList.add('done'); const c = row.querySelector('.check').getBoundingClientRect(); burst(c.left+c.width/2, c.top+c.height/2, {n:10}); }
  if(navigator.vibrate) navigator.vibrate(12);
  setTimeout(()=>{
    render();
    if(i.cart && !liveItems().some(x=>x.need && !x.cart)) bigConfetti();
  }, i.cart ? 380 : 0);
}
function finishShopping(){
  liveItems().filter(i=>i.need && i.cart).forEach(i=>{ if(i.standard){ i.need=false; i.cart=false; } else i.deleted=true; i.updatedAt=now(); });
  save(); render(); toast('Einkauf erledigt!'); bigConfetti();
}
// Bildschirm beim Einkaufen anlassen (wo das Handy es unterstützt)
let wakeLock = null;
async function syncWakeLock(){
  const want = ui.tab==='shop' && ui.shopView==='list' && document.visibilityState==='visible' && liveItems().some(i=>i.need);
  try{
    if(want && !wakeLock && 'wakeLock' in navigator){ wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release',()=>{ wakeLock=null; }); }
    else if(!want && wakeLock){ await wakeLock.release(); wakeLock = null; }
  }catch(e){}
}
function openItem(id){
  const i = data.items[id];
  openSheet(`<h2>Artikel</h2>
    <label class="lbl">Name</label><input id="i-name" class="field" value="${esc(i.name)}" maxlength="60">
    <label class="lbl">Bereich</label><select id="i-sec" class="field">${sections().map(s=>`<option ${s===i.section?'selected':''}>${esc(s)}</option>`).join('')}</select>
    <label class="row" style="margin-top:16px"><input id="i-std" type="checkbox" ${i.standard?'checked':''} style="width:22px;height:22px;accent-color:#24213a"> Gehört zur Standardliste</label>
    <div class="actions"><button class="btn danger" onclick="deleteItem('${id}')">Löschen</button><button class="btn" onclick="saveItem('${id}')">Speichern</button></div>`, true);
}
function saveItem(id){
  const i = data.items[id];
  i.name = $('#i-name').value.trim() || i.name; i.section = $('#i-sec').value; i.standard = $('#i-std').checked; i.updatedAt = now();
  save(); closeSheet(); render(); toast('Gespeichert');
}
function deleteItem(id){
  const i = data.items[id]; i.deleted = true; i.updatedAt = now();
  save(); closeSheet(); render(); toast('Gelöscht');
}

/* ============ Haushalt ============ */
const AREAS = [
  ['kueche','Küche','🍳'], ['bad1','Bad 1','🛁'], ['bad2','Bad 2','🚿'], ['wohnen','Wohnen','🛋️'],
  ['waesche','Wäsche','🧺'], ['fabi','Fabi','🧸'], ['ordnung','Ordnung & Müll','🗂️'], ['draussen','Draußen & Auto','🌿'],
];
const areaOf = id => AREAS.find(a=>a[0]===id) || AREAS[3];
const INTERVALS = [1,2,3,4,7,10,14,21,30,42,60,91,182,365,730];
function ivLabel(n){
  const m = {1:'täglich',7:'wöchentlich',14:'alle 2 Wochen',30:'monatlich',60:'alle 2 Monate',91:'vierteljährlich',182:'halbjährlich',365:'jährlich',730:'alle 2 Jahre'};
  return m[n] || (n%7===0 ? `alle ${n/7} Wochen` : `alle ${n} Tage`);
}
function addDays(iso, n){ const d = new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function diffDays(a, b){ return Math.round((new Date(a+'T12:00:00') - new Date(b+'T12:00:00')) / 864e5); }
function relDay(iso){
  const d = diffDays(iso, today());
  if(d===0) return 'heute'; if(d===1) return 'morgen'; if(d===-1) return 'seit gestern';
  if(d<0) return `seit ${-d} Tagen`; if(d<7) return new Date(iso+'T12:00:00').toLocaleDateString('de-AT',{weekday:'long'});
  if(d<60) return `in ${d} Tagen`;
  return new Date(iso+'T12:00:00').toLocaleDateString('de-AT',{month:'short',year:'numeric'});
}
function seedTasks(){
  const out = {};
  for(const [id,title,area,interval,who,due] of SEED_TASKS) out[id] = {id,title,area,interval: who==='help' ? 14 : interval,who,due,lastDone:null,updatedAt:0};
  return out;
}
function nextFriday(iso){ const d = new Date(iso+'T12:00:00'); return addDays(iso, (5 - d.getDay() + 7) % 7); }
// Verteilt alle Aufgaben ab `start` gleichmäßig (max. 5 eigene pro Tag); Putzfrau: alle 14 Tage am Freitag
function planAll(tasks, start, stamp){
  const T = Object.values(tasks).filter(t=>!t.deleted), load = {}, H = 120, cap = 5;
  const occupy = t => { for(let d=t.due; diffDays(d,start) < H; d = addDays(d, t.interval)) load[d]=(load[d]||0)+1; };
  const fri = nextFriday(start);
  for(const t of T.filter(t=>t.who==='help')){ t.due = fri; t.interval = 14; t.lastDone = null; t.updatedAt = stamp; }
  for(const t of T.filter(t=>t.who!=='help').sort((a,b)=>a.interval-b.interval || a.id.localeCompare(b.id))){
    const win = Math.max(1, Math.min(t.interval, 91));   // Seltenes verteilt sich über seinen ganzen Rhythmus
    // Startpunkt pro Aufgabe leicht versetzt (aber auf beiden Handys gleich), damit Seltenes nicht alles auf heute fällt
    const off = win > 7 ? [...t.id].reduce((h,c)=>(h*31 + c.charCodeAt(0)) >>> 0, 7) % win : 0;
    let best = addDays(start, off), bestLoad = Infinity;
    for(let k=0;k<win;k++){ const i = (off + k) % win, d = addDays(start,i), l = load[d]||0; if(l < cap){ best = d; break; } if(l < bestLoad){ best = d; bestLoad = l; } }
    t.due = best; t.lastDone = null; t.updatedAt = stamp; occupy(t);
  }
  return tasks;
}
function setHelpDate(iso){ if(!iso) return; liveTasks().filter(t=>t.who==='help').forEach(t=>{ t.due = iso; t.interval = 14; t.updatedAt = now(); }); save(); render(); toast('Putzfrau-Termin gesetzt'); }
const liveTasks = () => Object.values(data.tasks||{}).filter(t=>!t.deleted);
const whoLabel = w => w==='help' ? 'Putzfrau' : w ? (conf.me===w ? 'du' : nm(w)) : 'wer Zeit hat';
function mine(t){ return ui.who==='all' || (ui.who==='help' ? t.who==='help' : (t.who===ui.who || t.who==='')); }

function renderHome(){
  ui.homeView ||= 'today'; ui.who ||= 'all';
  if(ui.who==='help') ui.who = 'all';
  const T = liveTasks(), td = today(), v = ui.homeView;
  const own = T.filter(t=>t.who!=='help');
  const overdue = own.filter(t=>t.due < td);
  const dueToday = own.filter(t=>t.due<=td && mine(t));
  const doneToday = own.filter(t=>t.lastDone===td && t.due>td && mine(t));
  const helpAll = T.filter(t=>t.who==='help'), nextHelp = helpAll.map(t=>t.due).sort()[0];
  const back = `<button class="back" onclick="ui.homeView='today';render()">‹ Heute</button>`;
  const who = `<div class="chips sm">${[['all','Alle'],['a',conf.me==='a'?'Ich':nm('a')],['b',conf.me==='b'?'Ich':nm('b')]].map(([k,l])=>`<button class="chip ${ui.who===k?'on':''}" onclick="ui.who='${k}';render()">${esc(l)}</button>`).join('')}</div>`;

  if(v==='today'){
    const total = dueToday.length + doneToday.length;
    const banner = overdue.length ? `<div class="reset"><div class="grow"><b>${overdue.length} liegen geblieben.</b><div class="small muted">Kein Stress – neu verteilen.</div></div><button class="btn sm" onclick="openReset()">Neustart</button></div>` : '';
    const list = dueToday.sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.area.localeCompare(b.area));
    const helpToday = helpAll.filter(t=>t.due<=td);
    return `<div class="fade-in">
      <div class="pagehead"><h2>Heute</h2><span class="muted">${esc(fmtDate(td))}</span></div>
      ${total ? `<div class="progress"><span>${doneToday.length===total ? 'Alles erledigt 🌿' : `${doneToday.length} von ${total} erledigt`}</span><div class="track"><div class="fill" style="width:${doneToday.length/total*100}%"></div></div></div>` : ''}
      ${who}${banner}
      ${total && doneToday.length===total ? `<div class="sw-done">${schwedi('juhu',84)}<p><b>Alles erledigt!</b><br><span class="muted small">Schwedi ist stolz auf euch.</span></p></div>` : ''}
      ${list.length || doneToday.length ? `<div class="list">${list.map(t=>taskRow(t)).join('')}${doneToday.map(t=>taskRow(t)).join('')}</div>`
        : `<div class="sw-empty">${schwedi('juhu',120)}<p>Heute ist nichts offen.<br><span class="muted small">Genieß den Tag!</span></p></div>`}
      <div class="morelinks">
        <button onclick="ui.homeView='week';render()"><span>Diese Woche</span><span class="muted">›</span></button>
        <button onclick="ui.homeView='all';render()"><span>Alle Aufgaben</span><span class="muted">›</span></button>
        ${helpAll.length ? `<button onclick="ui.homeView='help';render()"><span>Putzfrau${helpToday.length?' · heute':''}</span><span class="muted">${esc(nextHelp ? (nextHelp<=td?'heute':fmtDate(nextHelp)) : '')} ›</span></button>` : ''}
      </div></div>`;
  }
  if(v==='week'){
    let body = '';
    for(let i=1;i<=7;i++){
      const day = addDays(td,i), ts = own.filter(t=>t.due===day && mine(t));
      body += `<div class="sec-h">${esc(i===1?'Morgen':new Date(day+'T12:00:00').toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'short'}))} <span class="n">${ts.length}</span></div>
        ${ts.length?`<div class="list">${ts.map(t=>taskRow(t,true)).join('')}</div>`:'<p class="hint" style="margin:0 4px">frei</p>'}`;
    }
    return `<div class="fade-in">${back}<div class="pagehead"><h2>Diese Woche</h2></div>${who}${body}</div>`;
  }
  if(v==='help'){
    const open = helpAll.filter(t=>!(t.lastDone===td && t.due>td));
    return `<div class="fade-in">${back}<div class="pagehead"><h2>Putzfrau</h2><span class="muted">alle 2 Wochen am Freitag</span></div>
      <div class="reset"><div class="grow">Nächster Termin</div><input type="date" class="field" style="width:auto" value="${esc(nextHelp||'')}" onchange="setHelpDate(this.value)"></div>
      <div class="list">${open.map(t=>taskRow(t)).join('')}</div></div>`;
  }
  return `<div class="fade-in">${back}<div class="pagehead"><h2>Alle Aufgaben</h2><span class="muted">${T.length}</span></div>
    <div class="search"><input id="tq" class="field" type="search" placeholder="Suchen, z. B. Blumen" value="${esc(ui.q||'')}" oninput="ui.q=this.value;document.getElementById('allList').innerHTML=renderAllList()" autocomplete="off"></div>
    ${who}
    <div id="allList">${renderAllList()}</div>
    <div class="morelinks" style="margin-top:22px">
      <button onclick="openTask()"><span>Neue Aufgabe</span><span class="muted">+</span></button>
      <button onclick="fairSplit(this)"><span>Offene Aufgaben fair aufteilen</span><span class="muted">›</span></button>
    </div></div>`;
}
function renderAllList(){
  const q = (ui.q||'').trim().toLowerCase(), T = liveTasks(), td = today();
  const match = t => !q || (t.title+' '+areaOf(t.area)[1]).toLowerCase().includes(q);
  const html = AREAS.map(([id,name,em])=>{
    const ts = T.filter(t=>t.area===id && (q ? match(t) : mine(t))).sort((a,b)=>a.interval-b.interval||a.title.localeCompare(b.title,'de'));
    return ts.length ? `<div class="sec-h">${em} ${esc(name)} <span class="n">${ts.length}</span></div><div class="list">${ts.map(t=>{
      const isToday = t.due<=td, done = t.lastDone===td && t.due>td;
      return `<div class="item" onclick="openTask('${t.id}')">
        <div class="grow"><div class="t">${esc(shortTitle(t))}</div><div class="s">${ivLabel(t.interval)} · ${esc(whoLabel(t.who))} · ${done?'heute erledigt ✓':'nächstes Mal '+esc(relDay(t.due))}</div></div>
        ${done||isToday?'':`<button class="todaybtn" onclick="event.stopPropagation();moveToToday('${t.id}')">Heute</button>`}</div>`;}).join('')}</div>` : '';
  }).join('');
  return html || `<div class="list"><div class="empty"><span class="e">🔎</span>Nichts gefunden.</div></div>`;
}
function moveToToday(id){
  const t = data.tasks[id]; t.prevDue = t.due; t.due = today(); t.updatedAt = now(); save();
  const el = document.getElementById('allList'); if(el) el.innerHTML = renderAllList();
  toast(`${shortTitle(t)} steht jetzt bei Heute`);
}
function doneToday(id){
  const t = data.tasks[id], td = today();
  t.prevDue = t.due; t.prevLast = t.lastDone; t.lastDone = td;
  if(t.who==='help'){ let d = addDays(t.due, 14); while(d<=td) d = addDays(d, 14); t.due = d; } else t.due = addDays(td, t.interval);
  t.updatedAt = now(); save(); closeSheet(); render(); bigConfetti();
  toast(`Erledigt – nächstes Mal ${relDay(t.due)}`);
}
const shortTitle = t => t.title.replace(/^Bad [12]:\s*/,'');
function taskRow(t, plain){
  const td = today(), done = t.lastDone===td && t.due>td, a = areaOf(t.area);
  const late = !done && t.due < td ? ` · <span class="late">${esc(relDay(t.due))}</span>` : '';
  const who = t.who ? ` · ${esc(whoLabel(t.who))}` : '';
  return `<div class="shop task ${done?'done':''}" id="trow-${t.id}" onclick="${plain?`openTask('${t.id}')`:`toggleTask('${t.id}')`}" onpointerdown="lpStartT('${t.id}')" onpointerup="lpEnd()" onpointerleave="lpEnd()" onpointercancel="lpEnd()" oncontextmenu="return false">
    ${plain?`<div class="bubble">${a[2]}</div>`:`<div class="check">✓</div><span class="temoji">${a[2]}</span>`}
    <div class="name"><span class="tt">${esc(shortTitle(t))}</span><div class="s">${a[1]}${who}${plain?' · '+esc(ivLabel(t.interval)):''}${late}</div></div></div>`;
}
function lpStartT(id){ lpFired = false; clearTimeout(lpTimer); lpTimer = setTimeout(()=>{ lpFired = true; if(navigator.vibrate) navigator.vibrate(20); openTask(id); }, 550); }
function toggleTask(id){
  if(lpFired){ lpFired = false; return; }
  const t = data.tasks[id], td = today(), row = document.getElementById('trow-'+id);
  if(t.lastDone===td && t.due>td){            // rückgängig
    t.due = t.prevDue || td; t.lastDone = t.prevLast || null; t.updatedAt = now(); save(); render(); return;
  }
  t.prevDue = t.due; t.prevLast = t.lastDone; t.lastDone = td;
  if(t.who==='help'){ let d = addDays(t.due, 14); while(d<=td) d = addDays(d, 14); t.due = d; } else t.due = addDays(td, t.interval);
  t.updatedAt = now(); save();
  if(row){ row.classList.add('done'); const c=row.querySelector('.check').getBoundingClientRect(); burst(c.left+c.width/2, c.top+c.height/2, {n:12}); }
  if(navigator.vibrate) navigator.vibrate(15);
  setTimeout(()=>{
    render();
    const left = liveTasks().filter(x=>x.due<=td && x.who!=='help' && mine(x)).length;
    if(!left && ui.homeView==='today'){ toast('Alles erledigt für heute!'); bigConfetti(); }
  }, 650);
}

/* ---- Neustart: Liegengebliebenes fair auf die nächsten Tage verteilen ---- */
function openReset(){
  const n = liveTasks().filter(t=>t.who!=='help' && t.due<today()).length;
  const cap = conf.perDay || 5;
  openSheet(`<div class="sw-hero">${schwedi('hmm',96)}<p class="sw-say">Ist was liegen geblieben? Passiert. Ich verteil das neu.</p></div><h2>Neustart</h2>
    <p style="margin-top:-6px">${n} liegengebliebene Aufgaben werden ab heute neu verteilt. Nichts wird gelöscht, keine Aufgabe muss neu eingetragen werden.</p>
    <label class="lbl">Wie viele Aufgaben pro Tag (ohne Putzfrau)?</label>
    <div class="seg">${[3,4,5,6].map(k=>`<button class="${cap===k?'on':''}" onclick="conf.perDay=${k};saveConf();openReset()">${k}</button>`).join('')}</div>
    <p class="hint">Im Schnitt fallen bei euch rund ${perDayAvg().toFixed(1).replace('.',',')} Aufgaben pro Tag an. Tägliches wie Geschirrspüler kommt auf heute, Seltenes wird über die nächsten Wochen verteilt.</p>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Abbrechen</button><button class="btn" onclick="doReset()">Neu verteilen</button></div>`, true);
}
function doReset(){
  const td = today(), cap = conf.perDay || 5, T = liveTasks(), H = 42, load = {};
  const occupy = t => { for(let d=t.due; diffDays(d,td) < H; d = addDays(d, t.interval)) if(d>=td) load[d]=(load[d]||0)+1; };
  T.filter(t=>t.who!=='help' && t.due>=td).forEach(occupy);           // was eh schon geplant ist, inkl. Wiederholungen
  const late = T.filter(t=>t.due<td).sort((a,b)=>a.interval-b.interval || a.due.localeCompare(b.due));
  for(const t of late){
    t.updatedAt = now();
    if(t.who==='help'){ let d = t.due; while(d<td) d = addDays(d, 14); t.due = d; continue; }   // nächster Putzfrau-Freitag
    const win = Math.max(1, Math.min(t.interval, 21));
    let best = td, bestLoad = Infinity;
    for(let i=0;i<win;i++){ const d = addDays(td,i), l = load[d]||0; if(l < cap){ best = d; break; } if(l < bestLoad){ best = d; bestLoad = l; } }
    t.due = best; occupy(t);
  }
  save(); closeSheet(); ui.homeView='today'; render();
  toast(`Neu verteilt – heute sind es ${load[td]||0}`); bigConfetti();
}
const perDayAvg = () => liveTasks().filter(t=>t.who!=='help').reduce((s,t)=>s+1/t.interval,0);
/* ---- Fair aufteilen: offene Aufgaben nach Aufwand pro Woche abwechselnd verteilen ---- */
function fairSplit(btn){
  if(!sure(btn, 'Offene Aufgaben verteilen? Nochmal tippen')) return;
  const w = {a:0,b:0}, T = liveTasks().filter(t=>t.who!=='help');
  T.filter(t=>t.who==='a'||t.who==='b').forEach(t=>w[t.who]+=7/t.interval);
  T.filter(t=>!t.who).sort((x,y)=>x.interval-y.interval).forEach(t=>{ const k = w.a<=w.b?'a':'b'; t.who=k; w[k]+=7/t.interval; t.updatedAt=now(); });
  save(); render(); toast(`Aufgeteilt: ${nm('a')} ${w.a.toFixed(0)} · ${nm('b')} ${w.b.toFixed(0)} pro Woche`);
}

/* ---- Aufgabe bearbeiten / neu ---- */
function openTask(id){
  const t = id ? data.tasks[id] : {id:null,title:'',area:'kueche',interval:7,who:'',due:today()};
  openSheet(`<h2>${id?'Aufgabe':'Neue Aufgabe'}</h2>
    ${id?`<div class="actions" style="margin:-4px 0 6px"><button class="btn" onclick="doneToday('${id}')">✓ Heute erledigt</button><button class="btn soft" onclick="data.tasks['${id}'].due=today();data.tasks['${id}'].updatedAt=now();save();closeSheet();render();toast('Steht jetzt bei Heute')">Auf heute setzen</button></div>`:''}
    <label class="lbl">Was?</label><input id="t-title" class="field" value="${esc(t.title)}" maxlength="80" placeholder="z. B. Bad 1: Spiegel putzen">
    <label class="lbl">Bereich</label><select id="t-area" class="field">${AREAS.map(([k,n,e])=>`<option value="${k}" ${t.area===k?'selected':''}>${e} ${n}</option>`).join('')}</select>
    <label class="lbl">Wie oft?</label><select id="t-iv" class="field">${[...new Set([...INTERVALS,t.interval])].sort((a,b)=>a-b).map(n=>`<option value="${n}" ${t.interval===n?'selected':''}>${ivLabel(n)}</option>`).join('')}</select>
    <label class="lbl">Wer?</label><div class="seg" id="t-who">${[['','Offen'],['a',esc(nm('a'))],['b',esc(nm('b'))],['help','Putzfrau']].map(([k,l])=>`<button type="button" data-k="${k}" class="${t.who===k?'on':''}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${l}</button>`).join('')}</div>
    <label class="lbl">Nächstes Mal</label><input id="t-due" type="date" class="field" value="${esc(t.due)}">
    ${id?`<p class="hint">Zuletzt erledigt: ${t.lastDone?esc(fmtDate(t.lastDone)):'noch nie in der App'}</p>`:''}
    <div class="actions">${id?`<button class="btn danger" onclick="deleteTask('${id}',this)">Löschen</button>`:''}<button class="btn ${id?'soft':''}" onclick="saveTask(${id?`'${id}'`:'null'})">Speichern</button></div>
    ${id?`<div class="actions" style="margin-top:10px"><button class="btn soft" onclick="skipTask('${id}')">Diesmal überspringen</button></div>`:''}`, true);
}
function saveTask(id){
  const title = $('#t-title').value.trim(); if(!title) return toast('Bitte einen Namen eingeben');
  const t = id ? data.tasks[id] : {id:uid(), lastDone:null};
  Object.assign(t, {title, area:$('#t-area').value, interval:+$('#t-iv').value, who:$('#t-who .on')?.dataset.k||'', due:$('#t-due').value||today(), updatedAt:now()});
  (data.tasks ||= {})[t.id] = t; save(); closeSheet(); render(); toast('Gespeichert');
}
function deleteTask(id, btn){ if(!sure(btn)) return; const t=data.tasks[id]; t.deleted=true; t.updatedAt=now(); save(); closeSheet(); render(); toast('Gelöscht'); }
function skipTask(id){ const t=data.tasks[id]; t.due = addDays(today(), t.interval); t.updatedAt=now(); save(); closeSheet(); render(); toast('Übersprungen – nächstes Mal '+relDay(t.due)); }

/* ============ Einstellungen ============ */
function renderSettings(){
  const s = conf.sync || {};
  const peopleCard = `<div class="card"><h3>Ihr zwei</h3>
    ${['a','b'].map(k=>`<div class="row" style="margin-bottom:8px"><input id="pe-${k}" class="field" style="width:64px;text-align:center;font-size:22px;padding:8px" value="${esc(P(k).emoji)}" maxlength="4"><input id="pn-${k}" class="field" value="${esc(P(k).name)}" maxlength="24"></div>`).join('')}
    <button class="btn sm" onclick="savePeople()">Namen speichern</button>
    <label class="lbl">Wer benutzt dieses Handy?</label>
    <div class="seg">${['a','b'].map(k=>`<button class="${conf.me===k?'on':''}" onclick="conf.me='${k}';saveConf();render();toast('Hallo ${esc(nm(k))}! 👋')">${P(k).emoji} ${esc(nm(k))}</button>`).join('')}</div></div>`;

  const connected = isConfigured();
  const syncCard = connected ? `<div class="card"><h3>Gemeinsam speichern</h3>
    <p style="margin-top:-4px">✓ Mit Dropbox verbunden.</p>
    <p class="small muted">Eure Daten liegen in eurer Dropbox im Ordner „Apps/Casa WUB Haushalt“. Dropbox hebt dort auch ältere Versionen auf.</p>
    ${syncMsg?`<p class="hint">${esc(syncMsg)}</p>`:''}
    <div class="actions"><button class="btn soft" onclick="sync()">Jetzt abgleichen</button><button class="btn soft" onclick="disconnect(this)">Trennen</button></div></div>`
  : `<div class="card"><h3>Gemeinsam speichern</h3>
    <p class="small muted" style="margin-top:-4px">Mit eurer Dropbox verbinden, damit ihr beide dieselben Listen seht. Jedes Handy verbindet sich einmal selbst – am iPhone jedes Homescreen-Icon.</p>
    <a class="btn block" id="dbx-link" href="${esc((conf.pkce&&conf.pkce.url)||'#')}" target="_blank" rel="noopener" onclick="if(!conf.pkce){event.preventDefault();toast('Einen Moment …');}">1 · Bei Dropbox anmelden</a>
    <p class="hint">Dort auf „Zulassen“ tippen, den Code kopieren und zurück in die App.</p>
    <label class="lbl">2 · Code einfügen</label><input id="dbx-code" class="field" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
    <button class="btn block" style="margin-top:12px" onclick="dbxConnect()">3 · Verbinden</button>
    ${syncMsg?`<p class="hint">${esc(syncMsg)}</p>`:''}</div>`;
  if(!connected && !conf.pkce) dbxPrepare().then(()=>{ const a = document.getElementById('dbx-link'); if(a) a.href = conf.pkce.url; });

  const secCard = `<div class="card"><h3>Bereiche im Laden</h3>
    <p class="small muted" style="margin-top:-4px">Einer pro Zeile – am besten in der Reihenfolge, wie ihr durch den Laden geht.</p>
    <textarea id="secs" class="field" rows="8">${esc(sections().join('\n'))}</textarea>
    <button class="btn sm" style="margin-top:10px" onclick="saveSections()">Speichern</button></div>`;

  const backup = `<div class="card"><h3>Sicherung</h3>
    <p class="small muted" style="margin-top:-4px">Alle Ausgaben, Einkaufslisten und Aufgaben in einer Datei. Damit geht später auch der Umzug auf euren eigenen Server. Zugangsdaten sind nicht enthalten.</p>
    <label class="lbl">Sichern</label>
    <div class="actions" style="margin-top:0"><button class="btn soft" onclick="exportData()">Als Datei</button><button class="btn soft" onclick="copyBackup()">Als Text kopieren</button></div>
    <label class="lbl">Wiederherstellen</label>
    <div class="actions" style="margin-top:0"><label class="btn soft">Datei wählen<input type="file" accept=".json,application/json,text/plain" style="display:none" onchange="importFile(this)"></label><button class="btn soft" onclick="openPasteImport()">Text einfügen</button></div>
    <p class="hint">Wiederherstellen ergänzt nur – vorhandene Einträge gehen nicht verloren.</p></div>`;

  const soon = '';

  const base = location.href.replace(/[^/]*([?#].*)?$/, '');
  const appsCard = `<div class="card"><h3>Die Casa-WUB-Apps</h3>
    <p class="small muted" style="margin-top:-4px">Jede Seite als eigenes Icon auf den Homescreen legen – alle teilen dieselben Daten.</p>
    ${[['chores','🧺','WUB Chores','öffnet die Aufgaben von heute'],['groceries','🛒','WUB Groceries','öffnet direkt die Einkaufsliste'],['money','💶','WUB Money','öffnet direkt „Neue Ausgabe“'],['index','🏡','Casa WUB','alles auf einen Blick']].map(([f,e,n,d])=>`<a class="soon" style="text-decoration:none" href="${esc(base+f+'.html')}"><div class="bubble">${e}</div><div class="grow"><b>${n}</b><div class="small muted">${d}</div></div><span class="muted">›</span></a>`).join('')}
    <p class="hint"><b>iPhone:</b> Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.<br><b>Android:</b> In Chrome öffnen → ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.</p></div>`;
  const BGS = [['papier','Papier','#f6f3ee'],['hafer','Hafer','#efe8dc'],['salbei','Salbei','#e9ede7'],['lavendel','Lavendel','#ecebf2']];
  const bgCard = `<div class="card"><h3>Hintergrund</h3><div class="swatches">${BGS.map(([k,n,c])=>`<button class="sw ${(conf.bg||'papier')===k?'on':''}" onclick="setBg('${k}')"><span style="background:${c}"></span>${n}</button>`).join('')}</div><p class="hint">Gilt nur auf diesem Gerät.</p></div>`;
  return `<div class="fade-in">${syncCard}${peopleCard}${appsCard}${bgCard}${secCard}${backup}${soon}<p class="hint" style="text-align:center">Casa WUB · v1</p></div>`;
}
function setBg(k){ conf.bg = k; saveConf(); applyBg(); render(); }
function applyBg(){ document.documentElement.dataset.bg = conf.bg || 'papier'; }
function savePeople(){
  for(const k of ['a','b']){
    data.meta.people[k] = {name: $('#pn-'+k).value.trim() || P(k).name, emoji: $('#pe-'+k).value.trim() || P(k).emoji};
  }
  data.meta.updatedAt = now(); save(); render(); toast('Gespeichert');
}
function saveSections(){
  const list = [...new Set($('#secs').value.split('\n').map(s=>s.trim()).filter(Boolean))];
  if(!list.length) return toast('Mindestens ein Bereich bitte');
  data.meta.sections = list; data.meta.updatedAt = now(); save(); render(); toast('Gespeichert');
}
/* ---- Sicherung (Export/Import) ---- */
function backupText(){ return JSON.stringify({app:'casa-wub', format:1, exportedAt:new Date().toISOString(), data}, null, 2); }
function exportData(){
  if(window.self !== window.top) return copyBackup();   // in claude.ai sind Downloads gesperrt → als Text
  try{
    const blob = new Blob([backupText()], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'casa-wub-sicherung-'+today()+'.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
    toast('Sicherung gespeichert');
  }catch(e){ copyBackup(); }
}
function copyBackup(){
  const t = backupText();
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
    .then(()=>toast('Sicherung kopiert – in eine Notiz oder Mail einfügen'))
    .catch(()=>openSheet(`<h2>Sicherung</h2><p class="hint">Alles markieren und kopieren:</p><textarea class="field" rows="10" readonly onclick="this.select()">${esc(t)}</textarea><div class="actions"><button class="btn" onclick="closeSheet()">Fertig</button></div>`, true));
}
function importText(t){
  const parsed = JSON.parse(t), d = parsed && parsed.app==='casa-wub' ? parsed.data : parsed;
  if(!d || !d.meta || !d.expenses || !d.items) throw new Error('kein Casa-WUB-Backup');
  data = migrate(merge(data, {tasks:{}, ...d})); save(); render();
  const n = Object.keys(d.expenses).length + Object.keys(d.items).length + Object.keys(d.tasks||{}).length;
  toast(`Wiederhergestellt (${n} Einträge)`);
}
function importFile(inp){
  const f = inp.files[0]; if(!f) return;
  f.text().then(importText).catch(()=>toast('Datei konnte nicht gelesen werden'));
}
function openPasteImport(){
  openSheet(`<h2>Sicherung einfügen</h2><textarea id="imp" class="field" rows="8" placeholder="Hier den kopierten Sicherungstext einfügen"></textarea>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Abbrechen</button><button class="btn" onclick="try{importText($('#imp').value);closeSheet()}catch(e){toast('Das ist keine gültige Sicherung')}">Wiederherstellen</button></div>`, true);
}

/* ============ DATENSCHICHT ============
   Alle gemeinsamen Daten laufen über genau diese Stelle:
   - lokal: loadData()/save() (localStorage, damit die App offline geht)
   - gemeinsam: ein „Backend“ mit ready(), pull() und push()
   Ein anderes Ziel (z. B. später ein eigener Server) = nur ein weiteres Backend hier.
   Vor jedem Speichern wird zusammengeführt (merge), damit nichts überschrieben wird. */
const BACKENDS = {
  dropbox: {
    label: 'Dropbox',
    ready: () => !!(conf.sync && conf.sync.refresh),
    async pull(){
      const r = await dbxCall('https://content.dropboxapi.com/2/files/download', {path:DBX_FILE});
      if(r.status===409){ const t = await r.text(); if(t.includes('not_found')) return null; throw dbxErr(409, t); }
      if(!r.ok) throw dbxErr(r.status, await r.text());
      const meta = JSON.parse(r.headers.get('dropbox-api-result') || '{}');
      return {version: meta.rev, obj: JSON.parse(await r.text())};
    },
    async push(obj, rev){
      const mode = rev ? {'.tag':'update', update:rev} : {'.tag':'add'};
      const r = await dbxCall('https://content.dropboxapi.com/2/files/upload', {path:DBX_FILE, mode, autorename:false, mute:true}, new Blob([JSON.stringify(obj)]));
      if(!r.ok){ const t = await r.text(); const e = dbxErr(r.status, t); if(r.status===409 && t.includes('conflict')) e.conflict = true; throw e; }
    },
  },
};
const backend = () => BACKENDS[(conf.sync && conf.sync.kind) || 'dropbox'];

/* ---- Dropbox: PKCE ohne Secret, Code kopieren statt Rücksprung, App-Ordner ---- */
const DBX_KEY = 'pzrv6kmfg2b68vv';      // App key – öffentlich, kein Geheimnis
const DBX_FILE = '/casa-wub.json';      // liegt in Apps/Casa WUB Haushalt/
function b64u(bytes){ let s=''; for(const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
async function dbxPrepare(){   // Link fertig machen, BEVOR getippt wird – sonst blockt das Handy das Fenster
  if(conf.pkce && conf.pkce.url) return conf.pkce.url;
  const verifier = b64u(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const url = 'https://www.dropbox.com/oauth2/authorize?' + new URLSearchParams({client_id:DBX_KEY, response_type:'code', code_challenge:challenge, code_challenge_method:'S256', token_access_type:'offline'});
  conf.pkce = {verifier, url}; saveConf(); return url;
}
async function dbxToken(params){
  const r = await fetch('https://api.dropboxapi.com/oauth2/token', {method:'POST', body:new URLSearchParams({client_id:DBX_KEY, ...params})});
  const j = await r.json().catch(()=>({}));
  if(!r.ok){ const e = new Error('Dropbox-Verbindung abgelaufen – bitte unter Einstellungen neu verbinden'); e.auth = true; throw e; }
  return j;
}
async function dbxConnect(){
  const code = ($('#dbx-code').value || '').trim();
  if(!code) return toast('Bitte den Code von Dropbox einfügen');
  if(!conf.pkce) return toast('Bitte zuerst auf „Bei Dropbox anmelden“ tippen');
  try{
    const j = await dbxToken({code, grant_type:'authorization_code', code_verifier:conf.pkce.verifier});
    conf.sync = {kind:'dropbox', refresh:j.refresh_token, access:j.access_token, exp: now() + (j.expires_in-60)*1000};
    delete conf.pkce; saveConf(); syncMsg = '';
    toast('Mit Dropbox verbunden'); await sync(); render();
    if(syncState==='ok'){ bigConfetti(); if(!conf.me) setTimeout(askWho, 400); }
  }catch(e){
    delete conf.pkce; saveConf(); render();
    toast(e instanceof TypeError ? 'Keine Verbindung zu Dropbox' : 'Der Code hat nicht geklappt – bitte nochmal von Schritt 1');
  }
}
async function dbxAccess(){
  const s = conf.sync;
  if(s.access && s.exp > now()) return s.access;
  const j = await dbxToken({grant_type:'refresh_token', refresh_token:s.refresh});
  s.access = j.access_token; s.exp = now() + (j.expires_in-60)*1000; saveConf();
  return s.access;
}
async function dbxCall(url, arg, body){
  for(let i=0;i<2;i++){
    const headers = {'Authorization':'Bearer '+await dbxAccess(), 'Dropbox-API-Arg':JSON.stringify(arg)};
    if(body !== undefined) headers['Content-Type'] = 'application/octet-stream';
    const r = await fetch(url, {method:'POST', headers, body});
    if(r.status===401 && i===0){ conf.sync.exp = 0; continue; }   // Zugang abgelaufen → einmal erneuern
    return r;
  }
}
function dbxErr(status, text){
  const e = new Error(status===401 ? 'Dropbox-Verbindung abgelaufen – bitte neu verbinden' : status===507 ? 'Dropbox ist voll' : 'Dropbox-Fehler '+status);
  e.status = status; return e;
}

function mergeMap(a={}, b={}){
  const out = {...a};
  for(const [id,v] of Object.entries(b)){
    const o = out[id], vu = v.updatedAt||0, ou = o ? (o.updatedAt||0) : -1;
    if(!o || vu > ou || (vu === ou && canon(v) < canon(o))) out[id] = v;   // Gleichstand: auf beiden Geräten dieselbe Wahl
  }
  return out;
}
function merge(local, remote){
  return {
    v:1,
    meta: {...((remote.meta.updatedAt||0) > (local.meta.updatedAt||0) ? remote.meta : local.meta), seedV: Math.max(local.meta.seedV||1, remote.meta.seedV||1)},
    expenses: mergeMap(local.expenses, remote.expenses),
    items: mergeMap(local.items, remote.items),
    tasks: mergeMap(local.tasks, remote.tasks),
  };
}

let syncState = 'off', syncMsg = '', syncing = false, syncAgain = false, syncTimer = null;
const isConfigured = () => !!(conf.sync && backend() && backend().ready());
function renderSyncPill(){
  const p = $('#syncPill');
  const map = {off:['nur lokal',''], syncing:['synchronisiere…',''], ok:['synchron','ok'], err:['Sync-Fehler','err']};
  const [t,c] = map[isConfigured()?syncState:'off'];
  p.innerHTML = t; p.className = 'pill '+c;
}
function onSyncPill(){ if(isConfigured() && syncState!=='err') sync(); else go('settings'); }
function scheduleSync(){ if(!isConfigured()) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1200); }

async function sync(){
  if(!isConfigured()) return;
  if(syncing){ syncAgain = true; return; }
  syncing = true; syncState = 'syncing'; renderSyncPill();
  try{
    for(let attempt=0; attempt<3; attempt++){
      const remote = await backend().pull();
      let remoteObj = remote ? remote.obj : null, merged = data;
      if(remoteObj) merged = migrate(merge(data, remoteObj));
      const changedLocal = canon(merged) !== canon(data);
      data = merged; localStorage.setItem(LS_DATA, JSON.stringify(data));
      if(changedLocal && !$('#sheet').classList.contains('open') && document.activeElement?.tagName!=='INPUT') render();
      if(remoteObj && canon(remoteObj) === canon(merged)) break;
      try{ await backend().push(merged, remote && remote.version); break; }
      catch(e){ if(e.conflict && attempt<2) continue; throw e; }
    }
    syncState = 'ok'; syncMsg = 'Zuletzt synchronisiert: '+new Date().toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
  }catch(e){
    syncState = 'err'; syncMsg = '⚠️ '+(e.message||'Abgleich fehlgeschlagen');
    if(e instanceof TypeError) syncMsg = '⚠️ Keine Verbindung – Änderungen sind lokal gespeichert';
  }finally{
    syncing = false; renderSyncPill();
    if(ui.tab==='settings' && !$('#sheet').classList.contains('open') && document.activeElement?.tagName!=='INPUT') render();
    if(syncAgain){ syncAgain = false; sync(); }
  }
}
function disconnect(btn){
  if(!sure(btn, 'Wirklich trennen?')) return;
  delete conf.sync; delete conf.pkce; saveConf(); syncState = 'off'; syncMsg = ''; render();
  toast('Getrennt – die Daten bleiben in Dropbox und hier');
}
function askWho(){
  openSheet(`<h2>Wer bist du?</h2><p class="hint">Damit die App „du“ sagen kann.</p>
    <div class="seg" style="margin-top:12px">${['a','b'].map(k=>`<button onclick="conf.me='${k}';saveConf();closeSheet();render();toast('Hallo ${esc(nm(k))}! 👋')">${P(k).emoji} ${esc(nm(k))}</button>`).join('')}</div>`, true);
}
function onboarding(){
  openSheet(`<div class="sw-hero">${schwedi('hallo',110)}<p class="sw-say">Hallo! Ich bin <b>Schwedi</b>. Ich pass hier ein bisschen auf euch auf.</p></div><h2>Willkommen in der Casa WUB</h2>
    <p class="hint" style="font-size:15px">Kurz einrichten: Wie heißt ihr zwei?</p>
    ${['a','b'].map(k=>`<div class="row" style="margin-top:10px"><input id="o-e-${k}" class="field" style="width:64px;text-align:center;font-size:22px;padding:8px" value="${P(k).emoji}" maxlength="4"><input id="o-n-${k}" class="field" placeholder="${k==='a'?'Dein Name':'Name deiner Partnerin'}"></div>`).join('')}
    <div class="actions"><button class="btn" onclick="finishOnboarding()">Los geht's →</button></div>
    <hr style="border:0;border-top:1px solid var(--line);margin:22px 0 4px">
    <p class="hint">Auf einem anderen Handy schon eingerichtet? Dann einfach mit Dropbox verbinden – Namen und Listen kommen automatisch.</p>
    <button class="btn soft block" style="margin-top:8px" onclick="closeSheet();go('settings')">Mit Dropbox verbinden</button>`, true);
}
function finishOnboarding(){
  const a = $('#o-n-a').value.trim(), b = $('#o-n-b').value.trim();
  if(!a || !b) return toast('Bitte beide Namen eintragen');
  data.meta.people = {a:{name:a, emoji:$('#o-e-a').value.trim()||'🦊'}, b:{name:b, emoji:$('#o-e-b').value.trim()||'🐻'}};
  data.meta.updatedAt = now(); conf.me = 'a'; saveConf(); save();
  closeSheet(); render(); bigConfetti(); toast(`Hallo ${a}!`);
}

/* ============ Sheet, Toast, Konfetti ============ */
function openSheet(html, fresh){
  const sh = $('#sheet'), body = $('#sheetBody'); const top = sh.scrollTop;
  body.innerHTML = html;
  if(!fresh) sh.scrollTop = top; else sh.scrollTop = 0;
  if(!sh.classList.contains('open')) sheetOpenedAt = now();
  sh.classList.add('open'); $('#overlay').classList.add('open');
}
let sheetOpenedAt = 0;
function closeSheet(ev){ if(ev && now()-sheetOpenedAt < 450) return; $('#sheet').classList.remove('open'); $('#overlay').classList.remove('open'); }
let toastT;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2000); }

const CONF_COLORS = ['#24213a','#5f8a76','#c9b99a','#8d8999','#e6eee9'];
function burst(x, y, {n=12, emoji=null, spread=1}={}){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<n;i++){
    const el = document.createElement('span'); el.className='confetti';
    if(emoji){ el.textContent = emoji[i%emoji.length]; el.style.fontSize='18px'; }
    else { const s=6+Math.random()*6; Object.assign(el.style,{width:s+'px',height:s*(Math.random()<.5?1:.5)+'px',borderRadius:Math.random()<.5?'50%':'2px',background:CONF_COLORS[i%CONF_COLORS.length]}); }
    el.style.left = x+'px'; el.style.top = y+'px';
    document.body.appendChild(el);
    const ang = Math.random()*Math.PI*2, dist = (40+Math.random()*60)*spread;
    const dx = Math.cos(ang)*dist, dy = Math.sin(ang)*dist - 30*spread;
    el.animate([
      {transform:'translate(-50%,-50%) scale(.4) rotate(0)', opacity:1},
      {transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${Math.random()*360}deg)`, opacity:1, offset:.6},
      {transform:`translate(calc(-50% + ${dx*1.1}px), calc(-50% + ${dy+50}px)) scale(.9) rotate(${Math.random()*540}deg)`, opacity:0}
    ], {duration:800+Math.random()*400, easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => el.remove();
  }
}
function bigConfetti(){ burst(innerWidth/2, innerHeight*0.4, {n:40, spread:2.6}); }

/* ============ Start ============ */
document.addEventListener('visibilitychange', ()=>{ syncWakeLock(); if(document.visibilityState==='visible') sync(); });
setInterval(()=>{ if(document.visibilityState==='visible' && !syncing) sync(); }, 45000);
applyBg();
function quickStart(){
  if(START==='list' || ENTRY==='groceries'){ ui.tab='shop'; ui.shopView='list'; render(); }
  if(START==='add' || ENTRY==='money'){ ui.tab='money'; render(); openExpense(); }
}
render();
if(!conf.me) onboarding(); else quickStart();
sync();
