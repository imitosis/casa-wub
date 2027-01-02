'use strict';
/* Casa WUB – reduziert auf Einkauf und Ausgaben.
   Grundgerüst (für alle Einstiegsseiten gleich) */
document.body.insertAdjacentHTML('afterbegin', `<header><div class="wrap">
  <button class="hback" id="hback" onclick="go(ENTRIES[ENTRY].tab)" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
  <h1 class="htitle grow" id="htitle"></h1>
  <div class="hpill">
    <button id="syncPill" class="pill" onclick="onSyncPill()">lokal</button>
    <button class="gear" onclick="go('settings')" aria-label="Einstellungen"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>
  </div>
</div></header>

<main class="wrap" id="main"></main>

<div class="fabwrap" id="fab"><button class="fab" onclick="ui.tab==='money'?openExpense():openVoice()"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span class="sr" id="fabLabel">Neu</span></button></div>

<nav><div class="wrap" id="navwrap"></div></nav>

<div class="overlay" id="overlay" onclick="closeSheet(event)"></div>
<div class="sheet" id="sheet"><button class="sheet-x" onclick="closeSheet()" aria-label="Schließen"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div id="sheetBody"></div></div>
<div class="toast" id="toast"></div>
`);

/* ============ Konfiguration ============ */
const ICON_PLUS = '<svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_CHECK = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ENTRIES = { hub:{tab:'zettel'}, money:{tab:'money'}, groceries:{tab:'zettel'} };
// Zwei Apps nach außen: WUB Groceries (Zettel + Liste) und WUB Money (Ausgaben). Die Gesamt-App zeigt alles.
const NAV = {
  zettel:{label:'Listen', icon:'<svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>'},
  liste: {label:'Basics',  icon:'<svg viewBox="0 0 24 24"><path d="M3.5 9.5h17l-1.6 9.2a2 2 0 0 1-2 1.8H7.1a2 2 0 0 1-2-1.8z"/><path d="M8 9.5l3-5.5M16 9.5l-3-5.5"/><path d="M9.5 13.5v3M14.5 13.5v3"/></svg>'},
  settings:{label:'Einstellungen', icon:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'},
  money: {label:'Ausgaben', icon:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/></svg>'},
};
const NAV_TABS = {hub:['zettel','liste'], groceries:['zettel','liste'], money:[]};
const ENTRY = ENTRIES[window.WUB_ENTRY] ? window.WUB_ENTRY : 'hub';
const START = new URLSearchParams(location.search).get('start');
// Schneller aktualisieren: beim Öffnen/Zurückkehren prüfen, ob es eine neuere Version gibt, und dann neu laden.
const APP_V = (document.currentScript && new URL(document.currentScript.src).searchParams.get('v')) || '';
function checkUpdate(){
  if(!APP_V) return;
  fetch('version.txt?t='+Date.now(), {cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{
    v = (v||'').trim();
    if(v && v !== APP_V && !document.querySelector('.sheet.open') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))){
      const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.toString());
    }
  }).catch(()=>{});
}
setTimeout(checkUpdate, 1500);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') checkUpdate(); });
// iPhone zoomt beim Antippen in Felder unter 16px. maximum-scale=1 verhindert nur dieses Auto-Zoomen –
// iOS erlaubt das Vergrößern mit zwei Fingern trotzdem. Nur am iPhone/iPad setzen (Android würde sonst Zoomen sperren).
if(/iPhone|iPad|iPod/.test(navigator.userAgent)){ const vp = document.querySelector('meta[name=viewport]'); if(vp && !/maximum-scale/.test(vp.content)) vp.content += ', maximum-scale=1'; }
const LS_DATA = 'casawub.data.v1';
const LS_CONF = 'casawub.conf.v1';

// Ausgaben-Listen: WUB (Werner und Babsi) ist Standard (ID bleibt 'allgemein', damit alte Einträge passen)
const LISTS = [ {id:'allgemein', name:'WUB'}, {id:'kind', name:'Kind'} ];
const DEFAULT_LIST = 'allgemein';
const LIST_COLORS = { allgemein:'#2fbf8a', kind:'#ff6f9c', settle:'#9a95a8' };
const SECTION_COLORS = ['#7ccf5a','#f2a33a','#4aa3ff','#ff6b5e','#5fd0e6','#e8b92e','#a07cf0','#ff8fb8','#b48be8','#3cc6a5','#a8a3b3'];
const secColor = s => { const i = sections().indexOf(s); return SECTION_COLORS[(i<0 ? SECTION_COLORS.length-1 : i) % SECTION_COLORS.length]; };
const listTag = id => `<span class="tag" style="--c:${LIST_COLORS[id]||LIST_COLORS.allgemein}">${esc(listName(id))}</span>`;
const listName = id => id==='settle' ? 'Ausgleich' : (LISTS.find(l=>l.id===id) || LISTS[0]).name;

// Einkaufsliste – Standardartikel aus eurer bisherigen Google-Keep-Liste
const SEED_VERSION = 6;
const OPEN_ON_IMPORT = ['Tiefkühlmais','Küchenreiniger']; // standen auf eurer Liste noch offen
const DEFAULT_SECTIONS = ['Obst & Gemüse','Brot & Backwaren','Kühlregal','Fleisch, Fisch & Tofu','Vorrat','Getränke','Tiefkühl','Haushalt','Drogerie','Baby & Fabi'];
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
    expenses:{}, items: seedItems(), tasks:{}
  };
}
// Bringt ältere Daten auf die aktuelle Standardliste, ohne Eigenes anzufassen
function migrate(d){
  d.tasks ||= {};                                   // Haushalts-Aufgaben bleiben gespeichert, werden aber nicht angezeigt
  if((d.meta.seedV||1) >= SEED_VERSION) return d;
  const fresh = seedItems();
  if((d.meta.seedV||1) < 2) for(const [id,it] of Object.entries(d.items)){
    if(!id.startsWith('seed-') || it.updatedAt) continue;
    if(fresh[id]) it.section = fresh[id].section; else { it.deleted = true; it.updatedAt = 1; }
  }
  for(const [id,it] of Object.entries(fresh)) if(!d.items[id]) d.items[id] = it;
  const secs = d.meta.updatedAt && (d.meta.seedV||1) >= 6 ? d.meta.sections : [];
  d.meta.sections = [...new Set([...DEFAULT_SECTIONS, ...(d.meta.sections||[]).filter(x=>!DEFAULT_SECTIONS.includes(x)), ...secs])];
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
// Darstellung pro Handy: 'auto' (folgt dem Handy), 'light', 'dark'
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme(){
  const t = conf.theme || 'auto', dk = t==='dark' || (t==='auto' && darkMQ && darkMQ.matches);
  document.documentElement.classList.toggle('dk', !!dk);
  document.documentElement.style.colorScheme = dk ? 'dark' : 'light';
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>{ m.removeAttribute('media'); m.content = dk ? '#000000' : '#ffffff'; });
}
applyTheme(); if(darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', applyTheme);
function save(){
  // Merken, wann ein Artikel auf die Liste kam (für Listen ohne automatische Sortierung: neue kommen unten dazu)
  for(const i of Object.values(data.items||{})){ if(i.need && !i.addedAt) i.addedAt = now(); else if(!i.need && i.addedAt) delete i.addedAt; }
  localStorage.setItem(LS_DATA, JSON.stringify(data)); scheduleSync();
}

const P = k => data.meta.people[k];
const other = k => k==='a' ? 'b' : 'a';
const nm = k => P(k).name;
const who = k => conf.me===k ? 'Du' : nm(k);

/* ============ Ansicht ============ */
let ui = {tab:ENTRIES[ENTRY].tab, cat:'all', full:null};

function go(tab){ if(micStore) stopMic(); ui.tab = tab; ui.full = null; ui.sortEdit = false; render(); }
function updateNavBadge(){ const b = document.querySelector('nav [data-tab=zettel] .badge'); if(!b) return; const n = liveItems().filter(i=>i.need && !i.got).length; b.textContent = n || ''; b.style.display = n ? '' : 'none'; }

function render(){
  const tabs = NAV_TABS[ENTRY];
  // Menü unten wie die iOS-Tab-Leiste: volle Breite, gleich breite Reiter, Beschriftung immer sichtbar.
  // „Einstellungen“ zeigt den Anfangsbuchstaben dessen, der dieses Handy nutzt (wie ein Profilbild).
  const avatar = `<span class="avatar">${esc((conf.me ? nm(conf.me) : '?').charAt(0).toUpperCase())}</span>`;
  $('#navwrap').innerHTML = tabs.map(t=>`<button data-tab="${t}" class="${ui.tab===t?'on':''}" onclick="go('${t}')"><span class="i">${t==='settings'?avatar:NAV[t].icon}</span><span class="lb">${t==='settings'?'Ich':NAV[t].label}</span></button>`).join('');
  document.querySelector('nav').style.display = tabs.length ? '' : 'none';
  document.body.classList.toggle('nonav', !tabs.length);
  document.body.classList.toggle('font-play', conf.font==='play');  // nur dieses Handy (conf bleibt lokal)
  document.body.classList.toggle('navsettings', tabs.includes('settings'));
  document.body.classList.toggle('shopping', !!ui.full && ui.tab==='zettel');
  updateNavBadge();
  $('#fab').style.display = ui.tab==='money' ? '' : 'none';
  $('#fab').classList.toggle('voice', ui.tab==='zettel');
  $('#fab .fab').innerHTML = ui.tab==='zettel' ? ICON_MIC+'<span class="sr">Sprechen</span>' : '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span class="sr">Neue Ausgabe</span>';
  document.body.dataset.area = ui.tab==='money' ? 'money' : ui.tab==='settings' ? 'settings' : 'shop';
  const m = $('#main');
  if(ui.tab==='money') m.innerHTML = renderMoney();
  else if(ui.tab==='zettel') m.innerHTML = renderZettel();
  else if(ui.tab==='liste') m.innerHTML = renderListe();
  else m.innerHTML = renderSettings();
  $('.gear').classList.toggle('on', ui.tab==='settings');
  $('#hback').style.display = ui.tab==='settings' ? '' : 'none';
  // Seitentitel in die Kopfzeile neben ••• holen (spart Platz)
  const ph = m.querySelector('.pagehead h2');
  $('#htitle').textContent = ph ? ph.textContent : (ui.tab==='settings' ? 'Einstellungen' : '');
  renderSyncPill();
  syncWakeLock();
  const vk = ui.tab;
  if(vk !== render.lastView){ render.lastView = vk; window.scrollTo(0,0); }
}

/* ============ Ausgaben ============ */
function liveExpenses(){ return Object.values(data.expenses).filter(e=>!e.deleted); }
function shareA(e){ return Math.round(e.amount * e.pctA / 100); }
function balance(){
  const net = {a:0,b:0};
  for(const e of liveExpenses()){
    net[e.payer] += e.amount;
    const sa = shareA(e); net.a -= sa; net.b -= (e.amount - sa);
  }
  return net;
}

function renderMoney(){
  const net = balance();
  let bal;
  if(Math.abs(net.a) < 1) bal = `<p class="note">Alles ausgeglichen</p>`;
  else {
    const debtor = net.a < 0 ? 'a' : 'b', cred = other(debtor), amt = Math.abs(net.a);
    const txt = conf.me===debtor ? `Du schuldest ${esc(nm(cred))}` : conf.me===cred ? `${esc(nm(debtor))} schuldet dir` : `${esc(nm(debtor))} schuldet ${esc(nm(cred))}`;
    bal = `<p class="note">${txt} <b>${money(amt)}</b> · <button onclick="openSettle()">ausgleichen</button></p>`;
  }
  const seg = `<div class="seg">${[['all','Alle'],...LISTS.map(l=>[l.id,l.name])].map(([k,l])=>`<button class="${ui.cat===k?'on':''}" style="--c:${LIST_COLORS[k]||'var(--acc)'}" onclick="ui.cat='${k}';render()">${esc(l)}</button>`).join('')}</div>`;

  const list = liveExpenses().filter(e => ui.cat==='all' || e.cat===ui.cat)
    .sort((a,b)=> a.date===b.date ? (b.createdAt||0)-(a.createdAt||0) : (a.date<b.date?1:-1));
  let body;
  if(!list.length) body = `<div class="list"><div class="empty">Noch keine Ausgaben.<br><span class="small">Unten auf ＋ tippen.</span></div></div>`;
  else {
    const groups = {}; list.forEach(e=>{(groups[e.date.slice(0,7)] ||= []).push(e)});
    body = `<div class="list zettel">` + Object.entries(groups).map(([m,es])=>{
      const sum = es.filter(e=>e.type!=='settle').reduce((s,e)=>s+e.amount,0);
      return `<div class="zlabel row"><span class="grow">${esc(monthLabel(m))}</span><span class="small muted">${money(sum)}</span></div>${es.map(expRow).join('')}`;
    }).join('') + `</div>`;
  }
  return `<div class="fade-in"><div class="pagehead"><h2>Ausgaben</h2></div>${bal}${seg}${body}</div>`;
}
function expRow(e){
  if(e.type==='settle'){
    const to = e.pctA===100 ? 'a' : 'b';
    return `<button class="item" onclick="openExpense('${e.id}')"><div class="grow"><div class="t">Ausgleich</div><div class="s">${fmtDate(e.date)} · ${esc(who(e.payer))} → ${esc(who(to))}</div></div><div class="amt">${money(e.amount)}</div></button>`;
  }
  const by = conf.me && e.payer!==conf.me ? ` · ${esc(nm(e.payer))}` : '';
  return `<button class="item" onclick="openExpense('${e.id}')"><div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${listTag(e.cat)} ${fmtDate(e.date)}${by}</div></div><div class="amt">${money(e.amount)}</div></button>`;
}

/* ---- Eintragen: nur Betrag, Name, Liste ---- */
let draft = null;
function openExpense(id, presetTitle){
  const src = id ? data.expenses[id] : null;
  const preset = (ui.cat!=='all') ? ui.cat : DEFAULT_LIST;
  draft = src ? {...src} : {id:null, type:'expense', title:presetTitle||'', amount:0, cat:preset};
  draft.amountStr = draft.amount ? (draft.amount/100).toFixed(2).replace('.',',') : '';
  renderExpenseSheet(true);
}
function readDraft(){
  const a = document.getElementById('f-amount'); if(!a) return;
  draft.amountStr = a.value;
  const t = document.getElementById('f-title'); if(t) draft.title = t.value;
}
function setList(id){ readDraft(); draft.cat = id; renderExpenseSheet(); }
function renderExpenseSheet(first){
  const d = draft, settle = d.type==='settle';
  openSheet(`<h2>${settle ? 'Ausgleich' : d.id ? 'Ausgabe' : 'Neue Ausgabe'}</h2>
    <input id="f-amount" class="field amount-in" inputmode="decimal" placeholder="0,00 €" value="${esc(d.amountStr)}" onkeydown="if(event.key==='Enter')document.getElementById('f-title')?.focus()">
    ${settle ? '' : `<input id="f-title" class="field" style="margin-top:10px" placeholder="Wofür?" value="${esc(d.title)}" maxlength="80" onkeydown="if(event.key==='Enter')saveExpense()">
    <div class="seg" style="margin-top:12px">${LISTS.map(l=>`<button type="button" class="${d.cat===l.id?'on':''}" style="--c:${LIST_COLORS[l.id]}" onclick="setList('${l.id}')">${esc(l.name)}</button>`).join('')}</div>`}
    <div class="actions">${d.id?`<button class="btn danger" onclick="deleteExpense(this)">Löschen</button>`:''}<button class="btn" onclick="saveExpense()">Speichern</button></div>`, first);
  if(first && !d.id) setTimeout(()=>{ const a=document.getElementById('f-amount'); a && a.focus(); }, 300);
}
function saveExpense(){
  readDraft();
  const amount = parseAmount(draft.amountStr);
  if(amount<=0){ toast('Bitte einen Betrag eingeben'); document.getElementById('f-amount').focus(); return; }
  const isNew = !draft.id;
  const e = {
    ...draft, id: draft.id || uid(),
    title: (draft.title||'').trim() || listName(draft.cat),
    amount,
    payer: draft.payer || conf.me || 'a',
    pctA: draft.pctA ?? 50,
    date: draft.date || today(),
    createdAt: draft.createdAt || now(), updatedAt: now(),
  };
  delete e.amountStr;
  data.expenses[e.id] = e; save();
  closeSheet(); render(); toast(isNew ? (ui.tab==='money' ? 'Eingetragen' : 'Eingetragen – erscheint in WUB Money') : 'Gespeichert');
}
function sure(btn, txt){
  if(btn.dataset.sure) return true;
  btn.dataset.sure = '1'; btn.textContent = txt || 'Sicher? Nochmal tippen';
  setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.sure; btn.textContent = btn.dataset.orig || btn.textContent; } }, 3000);
  return false;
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
  toast('Ausgeglichen');
}

function deleteExpense(btn){
  if(!sure(btn)) return;
  const e = data.expenses[draft.id]; e.deleted = true; e.updatedAt = now();
  save(); closeSheet(); render(); toast('Gelöscht');
}

/* ============ Einkauf ============
   Erkennen  = Einkaufsliste: Standards antippen, Menge anpassen, Neues schnell eintippen
   Ausführen = Einkaufszettel: ein Zettel pro Geschäft, sortiert nach Laufweg, große Schrift
   Abschließen = „Supermarkt erledigt“ → Gekauftes runter, Ausgabe direkt eintragen          */
const BASE_STORES = [
  {id:'super', name:'Supermarkt'},
  {id:'dm',    name:'Drogerie'},
  {id:'sonst', name:'Sonstiges'},
  {id:'apo',   name:'Apotheke'},
];
// Eigene Listen (z. B. Baumarkt, Apotheke): data.meta.lists = [{id,name,c}] – Artikel haben section 'list:<id>'
const LIST_PALETTE = [
  {st:'#e07b39', bg:'#fdf0e6', ink:'#8f4613'},
  {st:'#1f9e9a', bg:'#e4f5f4', ink:'#13625f'},
  {st:'#6b7a90', bg:'#eef1f5', ink:'#3d4a5c'},
  {st:'#c2a32a', bg:'#faf5df', ink:'#6e5a0c'},
];
function customLists(){ return (data.meta.lists||[]).filter(l=>!l.deleted); }
// Eigene Listen: Packlisten bekommen immer einen Koffer, sonst die Tasche
const SUITCASE = '<svg viewBox="0 0 24 24"><rect x="4" y="7.5" width="16" height="12" rx="2.2"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9M8.5 7.5v12M15.5 7.5v12"/></svg>';
function allStoresRaw(){ return [...BASE_STORES, ...customLists().map(l=>{ if(/pack|koffer|reise|urlaub/i.test(l.name)) STORE_ICON[l.id] = SUITCASE; else if(STORE_ICON[l.id]===SUITCASE) delete STORE_ICON[l.id]; return {id:l.id, name:l.name, custom:true, c:l.c||0}; })]; }
// Reihenfolge der Listen (gemeinsam, im Menü der Liste änderbar)
function allStores(){ const o = data.meta.storeOrder || [], all = allStoresRaw(); const pos = s => { const k = o.indexOf(s.id); return k < 0 ? 1000 + all.indexOf(s) : k; }; return all.slice().sort((a,b)=>pos(a)-pos(b)); }
function moveList(id, d){
  const ids = allStores().map(s=>s.id), k = ids.indexOf(id), j = k + d; if(k < 0 || j < 0 || j >= ids.length) return;
  [ids[k], ids[j]] = [ids[j], ids[k]]; data.meta.storeOrder = ids; data.meta.updatedAt = now(); save(); render(); openListMenu(id);
}
const findStore = id => allStoresRaw().find(s=>s.id===id) || BASE_STORES[2];
function storeStyle(st){ if(!st.custom) return ''; const p = LIST_PALETTE[st.c % LIST_PALETTE.length]; return `style="--st:${p.st};--paper:${p.bg};--st-ink:${p.ink}"`; }
// Kategorien je Geschäft, in der Reihenfolge, wie man üblicherweise durchgeht
const STORE_OF_SECTION = {
  'Obst & Gemüse':'super','Brot & Backwaren':'super','Kühlregal':'super','Fleisch, Fisch & Tofu':'super',
  'Vorrat':'super','Getränke':'super','Tiefkühl':'super',
  'Haushalt':'dm','Drogerie':'dm','Baby & Fabi':'dm',
  'Apotheke':'apo',
  'Sonstiges':'sonst',
};
const storeOf = sec => (sec && sec.startsWith('list:')) ? sec.slice(5) : (STORE_OF_SECTION[sec] || 'super');
const STORE_ICON = {
  super:'<svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
  apo:'<svg viewBox="0 0 24 24"><path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/></svg>',
  dm:'<svg viewBox="0 0 24 24"><path d="M7.5 3.5h3v3M10.5 4.5h3.5"/><rect x="7.5" y="6.5" width="3" height="2.5" rx=".6"/><rect x="4" y="9" width="10" height="11.5" rx="2.6"/><path d="M18.4 7.4c1.1 1.3 1.8 2.3 1.8 3.2a1.8 1.8 0 0 1-3.6 0c0-.9.7-1.9 1.8-3.2z" fill="currentColor" stroke="none"/></svg>',
  sonst:'<svg viewBox="0 0 24 24"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>',
  bag:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
};
const ICON_OPEN = '<span class="openbtn" aria-label="Ladenansicht öffnen"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></span>';
const storeHead = (st, right='') => `<div class="store-h"><span class="stile">${STORE_ICON[st.id]||STORE_ICON.bag}</span><span class="grow">${esc(st.name)}</span>${right}</div>`;

// Einfache Stichwort-Zuordnung für neu eingetippte Artikel – keine KI, nur eine Wortliste
const KEYWORDS = [
  ['Obst & Gemüse', 'apfel äpfel banane birne trauben beeren orange mandarine zitrone melone obst gemüse salat tomate paradeiser gurke paprika zwiebel knoblauch kartoffel erdäpfel karotte zucchini brokkoli kürbis avocado pilz champignon spinat lauch kräuter ingwer'],
  ['Brot & Backwaren', 'brot semmel gebäck weckerl toast croissant brezel kuchen'],
  ['Kühlregal', 'milch joghurt käse butter topfen rahm sahne obers eier ei mozzarella frischkäse quark teig pudding aufstrich'],
  ['Fleisch, Fisch & Tofu', 'schinken wurst fleisch huhn hendl pute rind schwein faschiertes fisch lachs thunfisch tofu speck'],
  ['Vorrat', 'nudeln spaghetti reis mehl zucker salz öl essig kaffee tee müsli haferflocken konserve sauce soße passata linsen bohnen gewürz honig marmelade nutella'],
  ['Getränke', 'wasser saft bier wein limo sirup cola getränk'],
  ['Tiefkühl', 'tiefkühl tk eis fischstäbchen pizza'],
  ['Haushalt', 'spülmittel tabs waschmittel müllsäcke küchenrolle schwamm reiniger putzmittel alufolie frischhalte backpapier'],
  ['Drogerie', 'zahnpasta zahnbürste zahnseide shampoo duschgel seife deo creme klopapier taschentücher pflaster sonnencreme'],
  ['Apotheke', 'medikament tabletten nasenspray ibuprofen paracetamol aspirin hustensaft fiebersaft fieberzäpfchen zäpfchen globuli tropfen rezept salbe mexalen thrombo'],
  ['Baby & Fabi', 'windel feuchttücher brei quetschi baby fläschchen schnuller'],
];
function guessSection(name){
  const n = name.toLowerCase();
  for(const [sec, words] of KEYWORDS) if(words.split(' ').some(w => n.includes(w))) return sec;
  return 'Sonstiges';
}

function liveItems(){ return Object.values(data.items).filter(i=>!i.deleted); }
const sections = () => data.meta.sections && data.meta.sections.length ? data.meta.sections : DEFAULT_SECTIONS;
// [ [store, [ [section, items] ] ] ] – nach Geschäft, dann Laufweg, dann Name
// [ [store, [ [section|null, items] ] ] ] – nach Geschäft, dann Laufweg, dann Name.
// Zwischenüberschriften gibt es nur im Supermarkt; Drogerie und Sonstiges sind eine Liste.
function byStore(items){
  const secs = [...new Set([...sections(), 'Apotheke', 'Sonstiges', ...customLists().map(l=>'list:'+l.id)])];
  const secOf = i => secs.includes(i.section) ? i.section : 'Sonstiges';
  return allStores().map(st => {
    const mine = secs.filter(s=>storeOf(s)===st.id);
    // Automatisch sortiert (Laufweg, dann Name) nur Supermarkt und Drogerie; alle anderen Listen bleiben in der Reihenfolge, in der etwas dazukam (oder wie per Ziehen geordnet)
    const auto = st.id==='super' || st.id==='dm';
    const created = i => { const t = parseInt(String(i.id).slice(7), 36); return isFinite(t) && t > 1e12 ? t : 0; };
    const byOrder = auto ? (a,b)=>((a.order??1e9)-(b.order??1e9)) || a.name.localeCompare(b.name,'de')
                         : (a,b)=>((a.order??1e15)-(b.order??1e15)) || ((a.addedAt||created(a)) - (b.addedAt||created(b)));
    let groups = mine.map(s => [s, items.filter(i => secOf(i)===s).sort(byOrder)]).filter(([,is]) => is.length);
    if(st.id!=='super' && groups.length) groups = [[null, groups.flatMap(([,is])=>is).sort(byOrder)]];
    return [st, groups];
  }).filter(([,g]) => g.length);
}
const qtyLabel = i => i.qty > 1 ? `<b class="qty">${i.qty}×</b> ` : '';
const groupsHtml = (groups, row) => groups.map(([sec, is]) => `${sec?`<div class="sec">${esc(sec)}</div>`:''}<div class="rows">${is.map(row).join('')}</div>`).join('');

/* ---- Sortiment (Erkennen): unsere Auswahl als Kacheln, antippen was fehlt ----
   Oben eine Sprungleiste zu den Geschäften. Lange drücken = bearbeiten (Name, Kategorie, Menge). */
// Icons für schnelles Finden (Emoji, ohne KI: Stichwort → Symbol, sonst Symbol der Kategorie)
const ITEM_EMOJI = [
  ['zahnpasta zahnseide zahnbürste zahnbürstenaufsatz zahnbürstenaufsätze zahncreme zahn mundspülung interdentalbürste','🪥'],
  ['apfel äpfel obst quetschi quetschie apfelmus','🍎'],
  ['banane','🍌'],
  ['avocado','🥑'],
  ['beere heidelbeer heidelbeere himbeer himbeere brombeer brombeere johannisbeere ribisel cranberry','🫐'],
  ['erdbeer erdbeere','🍓'],
  ['kirsche weichsel','🍒'],
  ['brokkoli broccoli karfiol blumenkohl romanesco','🥦'],
  ['gurke zucchini gurkerl essiggurke cornichon','🥒'],
  ['karotte möhre wurzel pastinake','🥕'],
  ['kartoffel erdäpfel erdapfel süßkartoffel pommes rösti kartoffelpüree','🥔'],
  ['kürbis hokkaido butternuss','🎃'],
  ['tomate paradeiser cherrytomate rispentomate','🍅'],
  ['zwiebel lauch porree jungzwiebel frühlingszwiebel schalotte','🧅'],
  ['knoblauch','🧄'],
  ['paprika pfefferoni chili spitzpaprika peperoni','🫑'],
  ['zitrone limette zitronensaft','🍋'],
  ['salat spinat salatherz rucola mangold kohl kraut chinakohl pak eisbergsalat vogerlsalat feldsalat kohlrabi sellerie fenchel spargel radieschen rettich endivie chicorée lollo kopfsalat','🥬'],
  ['pilz champignon schwammerl eierschwammerl steinpilz austernpilz','🍄'],
  ['traube weintraube rosine','🍇'],
  ['birne','🍐'],
  ['orange mandarine clementine grapefruit','🍊'],
  ['mais','🌽'],
  ['ingwer kurkuma kren meerrettich','🫚'],
  ['melone wassermelone honigmelone','🍉'],
  ['ananas','🍍'],
  ['mango papaya maracuja','🥭'],
  ['pfirsich marille aprikose nektarine zwetschke pflaume','🍑'],
  ['kiwi','🥝'],
  ['kokos kokosmilch kokosnuss','🥥'],
  ['aubergine melanzani','🍆'],
  ['erbse zuckerschote edamame','🫛'],
  ['bärlauch basilikum petersilie kräuter schnittlauch minze pesto dill koriander rosmarin thymian oregano salbei kresse','🌿'],
  ['olive','🫒'],
  ['bohne linse kichererbse tofu räuchertofu tempeh hummus kidneybohne','🫘'],
  ['toast brot vollkornbrot schwarzbrot roggenbrot knäckebrot zwieback toastbrot sandwich','🍞'],
  ['semmel gebäck croissant weckerl kipferl blätterteig plunder kornspitz','🥐'],
  ['brezel breze laugenstange salzstangen','🥨'],
  ['baguette ciabatta stangenbrot','🥖'],
  ['wrap tortilla fladenbrot pita naan','🫓'],
  ['bagel','🥯'],
  ['pizzateig pizza','🍕'],
  ['quicheteig teig mürbteig strudelteig quiche','🥧'],
  ['kuchen torte biskuit','🍰'],
  ['keks cookie kekse biskotte','🍪'],
  ['waffel reiswaffel manner','🧇'],
  ['palatschinke pfannkuchen pancake','🥞'],
  ['milch hafermilch sojamilch mandelmilch joghurt skyr topfen quark kefir buttermilch rahm obers sahne schlagobers kochsahne sauerrahm schmand crème','🥛'],
  ['liptauer käse mozzarella camembert babybel gouda feta parmesan emmentaler bergkäse brie hüttenkäse ricotta mascarpone halloumi frischkäse ziegenkäse schafkäse','🧀'],
  ['butter margarine ghee','🧈'],
  ['ei eier','🥚'],
  ['schinken speck prosciutto','🥓'],
  ['wurst würstel salami frankfurter extrawurst leberkäse käsekrainer chorizo aufschnitt','🌭'],
  ['huhn hendl pute hühner brust geflügel chicken hähnchen','🍗'],
  ['fleisch faschiert faschiertes rind schwein schnitzel steak gulasch hackfleisch lamm kalb','🥩'],
  ['fisch lachs dorsch thunfisch forelle saibling hering sardine fischstäbchen','🐟'],
  ['garnele shrimp scampi','🦐'],
  ['nockerl knödel ravioli tortellini gnocchi maultasche','🥟'],
  ['nudel spaghetti pasta penne fusilli lasagne tagliatelle makkaroni spätzle fleckerl','🍝'],
  ['reis risotto basmati jasmin couscous bulgur quinoa','🍚'],
  ['mehl grieß stärke maizena dinkel','🌾'],
  ['zucker staubzucker kristallzucker bonbon kaugummi','🍬'],
  ['öl olivenöl rapsöl sonnenblumenöl','🫗'],
  ['kaffee espresso cappuccino kaffeebohnen kaffeekapsel','☕'],
  ['tee kräutertee früchtetee grüntee eistee matcha','🍵'],
  ['müsli haferflocken flocken brei cornflakes granola porridge cerealien abendbrei','🥣'],
  ['honig marmelade nutella aufstrich konfitüre ahornsirup sirup','🍯'],
  ['salz gewürz pfeffer natron paprikapulver zimt muskat curry vanille','🧂'],
  ['konserve passata sauce soße ketchup senf mayonnaise mayo tomatenmark suppe brühe suppenwürfel','🥫'],
  ['backpulver hefe germ vanillezucker','🧁'],
  ['schokolade kakao nougat praline','🍫'],
  ['chips','🥔'],
  ['nuss nüsse mandel erdnuss walnuss haselnuss cashew pistazie erdnussbutter','🥜'],
  ['essig balsamico','🫙'],
  ['eis speiseeis','🍦'],
  ['tiefkühl tk','❄️'],
  ['wasser mineral mineralwasser sprudel','💧'],
  ['saft orangensaft apfelsaft multivitamin smoothie','🧃'],
  ['bier radler','🍺'],
  ['wein rotwein weißwein rosé sekt prosecco','🍷'],
  ['limo limonade cola spezi almdudler energydrink','🥤'],
  ['spülmittel reiniger putz essigessenz putzmittel glasreiniger entkalker spülmaschinentabs tabs klarspüler shampoo duschgel creme deo lotion sonnencreme bodylotion handcreme spülung haarspülung','🧴'],
  ['waschmittel weichspüler fleckenentferner','🧺'],
  ['müll müllsack müllsäcke mülltüte','🗑️'],
  ['alufolie backpapier frischhaltefolie gefrierbeutel wattestäbchen küchenrolle klopapier toilettenpapier feuchttücher taschentücher tücher servietten wattepads','🧻'],
  ['schwamm schwämme swiffer lappen spültuch mikrofasertuch','🧽'],
  ['handschuh handschuhe','🧤'],
  ['seife flüssigseife handseife','🧼'],
  ['windel windeln babynahrung','👶'],
  ['pflaster verband','🩹'],
  ['tablette tabletten vitamine ibuprofen paracetamol nasenspray hustensaft medikament','💊'],
  ['batterie batterien akku','🔋'],
  ['kerze teelicht','🕯️'],
  ['blume blumen','💐'],
  ['socken strumpfhose','🧦'],
  ['rasierer rasierklinge rasierschaum','🪒'],
  ['katzenfutter katzenstreu','🐱'],
  ['hundefutter','🐶'],
  ['besen','🧹'],
  ['glühbirne leuchtmittel','💡'],
  ['geschenk','🎁'],
  ['popcorn','🍿'],
  ['maroni kastanie','🌰'],
  ['eiswürfel','🧊'],
  ['pudding grießkoch','🍮'],
];
// Zusätzlich: offizielle deutsche Emoji-Stichwörter von Unicode (CLDR, Lebensmittel & Haushalt), greifen nur, wenn die eigene Liste nichts findet
const CLDR_EMOJI = [["blumenstrauß", "💐"], ["tulpe", "🌷"], ["trauben", "🍇"], ["cantaloupe", "🍈"], ["apfelsine", "🍊"], ["zitrusfrucht", "🍋"], ["zitrusfrucht", "🍋‍🟩"], ["kirschen", "🍒"], ["blaubeere blaubeeren heidelbeeren", "🫐"], ["olivenzweig", "🫒"], ["mohrrübe", "🥕"], ["maiskolben", "🌽"], ["gemüsepaprika", "🫑"], ["blattgemüse grünkohl salatblatt", "🥬"], ["gemüsekohl", "🥦"], ["bohnen hülsenfrucht kidney-bohne", "🫘"], ["erbsen erbsenschote hülsenfrucht hülsenfrüchte schote", "🫛"], ["bete rübe wurzelgemüse", "🫜"], ["brotlaib weißbrot", "🍞"], ["arepa lavasch", "🫓"], ["brezen brezn", "🥨"], ["brötchen", "🥯"], ["crepe eierpfannkuchen", "🥞"], ["kotelett lammkotelett schweinekotelett", "🥩"], ["bacon frühstücksspeck speckstreifen", "🥓"], ["hotdog würstchen", "🌭"], ["haferbrei reisbrei", "🥣"], ["blattgemüse", "🥗"], ["salzstreuer", "🧂"], ["dumpling empanada gyōza jiaozi pierogi potsticker teigtasche", "🥟"], ["donut doughnut", "🍩"], ["cupcake muffin", "🧁"], ["pastete", "🥧"], ["schokoladentafel", "🍫"], ["teekanne teekrug", "🫖"], ["oolong teetasse", "🍵"], ["fruchtsaft obstsaft saftpackung trinkpäckchen", "🧃"], ["kuscheltier plüschteddy plüschtier spielzeug stoffbär stofftier teddy teddybär", "🧸"], ["strumpf strümpfe", "🧦"], ["abfalleimer papierkorb", "🗑"], ["arznei kapsel pille", "💊"], ["heftpflaster", "🩹"], ["rasieren rasiermesser", "🪒"], ["feuchtigkeitscreme feuchtigkeitsmilch haarwaschmittel körpercreme nachtcreme", "🧴"], ["sicherheitsnadel", "🧷"], ["hexenbesen", "🧹"], ["korb tragekorb wäsche wäschekorb", "🧺"], ["papierrolle papiertücher toilette wc-papier", "🧻"], ["eimer kübel wassereimer", "🪣"], ["seifenschale seifenstück", "🧼"]];
// Icon-Zuordnung: Das Hauptwort steht im Deutschen hinten („Ingwer-Zitrone-Tee“ = Tee, „Eisbergsalat“ = Salat).
// Darum zählt zuerst das Wortende (längster Treffer gewinnt, „Zahnpasta“ schlägt „Pasta“), erst dann irgendwo im Wort.
// Ohne Treffer kein Icon statt eines unpassenden Kategorie-Icons.
const toKeys = list => list.flatMap(([ws,e]) => ws.split(' ').map(w => [w,e])).sort((a,b) => b[0].length - a[0].length);
const EMOJI_KEYS = toKeys(ITEM_EMOJI), CLDR_KEYS = toKeys(CLDR_EMOJI);
const SECTION_EMOJI = {'Obst & Gemüse':'🥬','Brot & Backwaren':'🥖','Kühlregal':'🥛','Vorrat':'🥫','Getränke':'🧃','Tiefkühl':'❄️','Haushalt':'🧽','Drogerie':'🧴','Sonstiges':'📦'};  // nur noch für die Emoji-Auswahl
function wordForms(w){ const f = [w]; for(const end of ['nen','en','er','n','s','e']) if(w.length > end.length+2 && w.endsWith(end)) f.push(w.slice(0,-end.length)); return f; }
// Ohne passendes Emoji: das Icon der Liste in Blassgrau (ruhig, nie falsch)
function itemIcon(i){ return itemEmoji(i) || `<span class="fbic">${STORE_ICON[storeOf(i.section)]||STORE_ICON.bag}</span>`; }
function itemEmoji(i){
  if(i.emoji) return i.emoji;
  const words = i.name.toLowerCase().split(/[\s,\-\/()]+/).filter(w => w.length > 1 && !/^\d/.test(w)).reverse();
  const bySuffix = keys => { for(const w of words){ const fs = wordForms(w);
    for(const [k,e] of keys) if(fs.some(f => k.length < 3 ? f===k : (f===k || f.endsWith(k)))) return e; } return ''; };
  const e = bySuffix(EMOJI_KEYS) || bySuffix(CLDR_KEYS); if(e) return e;
  for(const w of words) for(const [k,e2] of EMOJI_KEYS) if(k.length >= 4 && w.includes(k)) return e2;
  return '';
}
const ICON_TRASH = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12a1.5 1.5 0 0 0 1.5 1.4h5A1.5 1.5 0 0 0 16 19l1-12M10.5 11v5M13.5 11v5"/></svg>';
const ICON_MINUS = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
const ICON_PEN = '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
// Standardlisten: Supermarkt, Drogerie und alle eigenen Listen
function sortStores(){ const ex = (data.meta.sortExtra||[]).filter(id=>BASE_STORES.some(b=>b.id===id)); return [...new Set(['super','dm', ...ex, ...customLists().map(l=>l.id)])]; }

/* ---- Sortiment (Erkennen): Wochen-Standardliste wie bei Gurkerl ----
   Kachel = Icon + Name + ＋. Auf dem Zettel: Anzahl am Icon, links Mülleimer (bei 1) bzw. − (ab 2).
   Stift im Kopf = Liste bearbeiten (Artikel raus, neue rein). Besonderes kommt direkt auf die Einkaufsliste. */
function renderListe(){
  const items = liveItems().filter(i => i.standard !== false);
  const have = Object.fromEntries(byStore(items).map(([st,g])=>[st.id,g]));
  const stores = allStores().filter(st=>sortStores().includes(st.id)).map(st=>[st, have[st.id]||[]]);
  const cur = sortStores().includes(ui.sortStore) ? ui.sortStore : sortStores()[0];
  const jump = `<div class="segrow"><div class="segctl">${stores.map(([st])=>`<button class="store-${st.id} ${st.id===cur?'on':''}" ${storeStyle(st)} onclick="showSort('${st.id}')"><span class="stile">${STORE_ICON[st.id]||STORE_ICON.bag}</span>${esc(st.name)}</button>`).join('')}<span class="newchip" id="newchip"><button class="addchip" onclick="startNewList()" aria-label="Neue Liste">${ICON_PLUS}</button></span></div></div>`;
  const body = stores.filter(([st])=>st.id===cur).map(([st, groups]) => `
    <section class="store store-${st.id}" id="sort-${st.id}" ${storeStyle(st)}><div class="card zcard">
      ${storeHead(st, `<button class="pillbtn ${ui.sortEdit?'on':''}" onclick="toggleSortEdit()" aria-label="${ui.sortEdit?'Fertig':'Liste bearbeiten'}">${ui.sortEdit?ICON_CHECK:ICON_PEN}</button>`)}
      <div id="sort-new"></div>
      ${ui.sortEdit ? editBody(st.id, groups) : (groups.length ? groups.map(([sec, is]) => `${sec?`<div class="sec">${esc(sec)}</div>`:''}<div class="tiles">${is.map(listRow).join('')}</div>`).join('') : `<div class="zempty">Noch leer – über den Stift Artikel hinzufügen</div>`)}
    </div></section>`).join('');
  const search = `<div class="sortsearch"><span class="sicon"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg></span><input id="sort-q" placeholder="Suchen oder hinzufügen" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" oninput="filterSort(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();sortEnter()}"><button class="sclear" onpointerdown="event.preventDefault()" onclick="clearSort()" aria-label="Leeren">${ICON_X}</button></div>`;
  const editAdd = ui.sortEdit ? `<div class="editadd"><form class="addrow boxed" onsubmit="event.preventDefault();addStd('${cur}',this.elements.n)"><span class="addic">${ICON_PLUS}</span><input name="n" id="edit-add" placeholder="Neuer Artikel für ${esc(findStore(cur).name)}" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" oninput="suggest(this,'edit','${cur}')"></form><div class="sugg" id="sugg-edit"></div></div>` : '';
  return `<div class="${render.lastView==='liste'?'':'fade-in'}"><div class="pagehead"><h2>Basics</h2></div><div class="sticktop">${jump}${search}</div><div class="sortpage ${ui.sortAnim||''}" ontouchstart="swStart(event)" ontouchend="swEnd(event)">${body}</div>${ui.sortEdit?`<button class="editdone" onclick="toggleSortEdit()">${ICON_CHECK}<span>Fertig</span></button>`:''}</div>`;
}
// Seite wechseln: Umschalter oben oder nach links/rechts wischen
function showSort(id, dir){
  if(id===ui.sortStore && !dir) return;
  const i0 = sortStores().indexOf(ui.sortStore||sortStores()[0]), i1 = sortStores().indexOf(id);
  ui.sortAnim = (dir || (i1 > i0 ? 'next' : 'prev'));
  ui.sortStore = id; render(); window.scrollTo(0,0);
  setTimeout(()=>{ ui.sortAnim = ''; }, 300);
}
let swX = 0, swY = 0;
function swStart(e){ const t = e.touches[0]; swX = t.clientX; swY = t.clientY; }
function swEnd(e){
  const t = e.changedTouches[0], dx = t.clientX - swX, dy = t.clientY - swY;
  if(Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)*0.6) return;
  const i = sortStores().indexOf(ui.sortStore||sortStores()[0]), n = i + (dx < 0 ? 1 : -1);
  if(n >= 0 && n < sortStores().length) showSort(sortStores()[n], dx < 0 ? 'next' : 'prev');
}
function jumpTo(id){
  const el = document.getElementById('sort-'+id); if(!el) return;
  window.scrollTo({top: el.getBoundingClientRect().top + window.scrollY - 118, behavior:'smooth'});
}
function markJump(){
  if(ui.tab!=='liste') return;
  let cur = null;
  document.querySelectorAll('section[id^=sort-]').forEach(sec=>{ if(sec.getBoundingClientRect().top < 260) cur = sec.id.slice(5); });
  cur = cur || (document.querySelector('section[id^=sort-]')||{id:'sort-'}).id.slice(5);
  document.querySelectorAll('.jump button').forEach(b=>b.classList.toggle('on', b.dataset.st===cur));
}
window.addEventListener('scroll', ()=>requestAnimationFrame(markJump), {passive:true});
/* Kachel in den Standardlisten: Antippen setzt sie auf die Einkaufsliste (✓), nochmal antippen nimmt sie wieder runter.
   Ist sie drauf, erscheint links vom Häkchen der Zähler − n +. */
function listRow(i){
  const q = i.qty||1, on = i.need && !i.got;  // abgehakt = nicht mehr „drauf“ (Kachel setzt sich zurück)
  return `<div class="tile ${on?'on':''}" id="row-${i.id}" onclick="toggleTile('${i.id}')">
    <span class="ticon">${itemIcon(i)}</span>
    <span class="tname">${esc(i.name)}</span>
    ${on ? `<span class="tcounter" onclick="event.stopPropagation()"><button class="tbtn" ${q<=1?'disabled':''} onclick="decItem('${i.id}')" aria-label="eins weniger">${ICON_MINUS}</button><b class="tcount">${q}</b><button class="tbtn" onclick="incItem('${i.id}')" aria-label="eins mehr">${ICON_PLUS}</button></span>` : ''}
    <span class="tcheck" aria-label="${on?'von der Einkaufsliste nehmen':'auf die Einkaufsliste'}">${on?ICON_CHECK:ICON_PLUS}</span>
  </div>`;
}
function toggleTile(id){
  if(tileLpFired) return;  // war ein langer Druck (Bearbeiten), kein Antippen
  const i = data.items[id];
  if(i.need && !i.got){ i.need = false; i.got = false; i.qty = 1; } else { i.need = true; i.got = false; i.qty = 1; }
  i.updatedAt = now(); save(); if(navigator.vibrate) navigator.vibrate(10); refreshRow(id);
}
function incItem(id){
  const i = data.items[id];
  if(!i.need || i.got){ i.need = true; i.got = false; i.qty = 1; } else i.qty = Math.min(20, (i.qty||1) + 1);
  i.updatedAt = now(); save(); if(navigator.vibrate) navigator.vibrate(10); refreshRow(id);
}
function decItem(id){
  const i = data.items[id];
  if((i.qty||1) > 1) i.qty--; else return;
  i.updatedAt = now(); save(); if(navigator.vibrate) navigator.vibrate(10); refreshRow(id);
}
/* Liste bearbeiten: Artikel aus der Standardliste nehmen oder neue aufnehmen */
/* Liste bearbeiten direkt in der Ansicht (kein Popup): Stift schaltet um, Häkchen beendet.
   Kacheln werden zu Bearbeiten-Zeilen: Icon antippen = Icon wählen, Name direkt ändern, − nimmt raus.
   Darunter „Früher dabei“ und das Eingabefeld für neue Artikel. */
/* Suchen oder hinzufügen: filtert die Kacheln; gibt es den Artikel nicht, kann man ihn als
   Einmal-Artikel direkt auf die Einkaufsliste setzen (die Standardliste bleibt sauber). */
const ICON_X = '<svg class="ic" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
function filterSort(q){
  q = (q||'').trim().toLowerCase();
  const page = document.querySelector('.sortpage'); if(!page) return;
  document.querySelector('.sortsearch')?.classList.toggle('has', !!q);
  page.querySelectorAll('.tile').forEach(t=>{ const n = (t.querySelector('.tname')?.textContent || t.querySelector('.ename')?.value || '').toLowerCase();  /* auch im Bearbeiten-Modus */ t.style.display = !q || n.includes(q) ? '' : 'none'; });
  page.querySelectorAll('.tiles').forEach(ts=>{ const any = [...ts.children].some(c=>c.style.display!=='none'); ts.style.display = any ? '' : 'none'; const sec = ts.previousElementSibling; if(sec && sec.classList.contains('sec')) sec.style.display = any ? '' : 'none'; });
  const box = document.getElementById('sort-new'); if(!box) return;
  const raw = document.getElementById('sort-q').value.trim();
  const exact = liveItems().some(i=>i.standard!==false && i.name.toLowerCase()===q && storeOf(i.section)===(ui.sortStore||sortStores()[0]));
  box.innerHTML = q && !exact ? newOptions(raw, findStore(ui.sortStore||sortStores()[0]), 'basics') : '';
}
function addOneOff(){
  const inp = document.getElementById('sort-q'), name = (inp.value||'').trim(); if(!name) return;
  const cur = ui.sortStore || sortStores()[0], nm = name.charAt(0).toUpperCase()+name.slice(1);
  const ex = liveItems().find(i=>i.name.toLowerCase()===nm.toLowerCase() && storeOf(i.section)===cur);  // Die Liste bestimmt der User
  if(ex){ ex.need = true; ex.got = false; ex.qty = ex.qty||1; ex.updatedAt = now(); }
  else { const it = {id:uid(), name:nm, section:sectionFor(cur, nm), standard:false, need:true, qty:1, updatedAt:now()}; data.items[it.id] = it; }
  save(); toast(`${nm} steht auf der Einkaufsliste`); clearSort();
}
// Aus der Suche dauerhaft in die Basics der gewählten Liste aufnehmen (nicht automatisch auf die Einkaufsliste)
function addToBasics(){
  const inp = document.getElementById('sort-q'), name = (inp.value||'').trim(); if(!name) return;
  const cur = ui.sortStore || sortStores()[0], nm = name.charAt(0).toUpperCase()+name.slice(1);
  const ex = liveItems().find(i=>i.name.toLowerCase()===nm.toLowerCase() && storeOf(i.section)===cur);
  if(ex){ ex.standard = true; ex.former = false; ex.updatedAt = now(); }
  else { const it = {id:uid(), name:nm, section:sectionFor(cur, nm), standard:true, need:false, qty:1, updatedAt:now()}; data.items[it.id] = it; }
  save(); inp.value = ''; render(); toast(`${nm} ist jetzt in den Basics · ${findStore(cur).name}`);
}
function sortEnter(){
  const q = (document.getElementById('sort-q').value||'').trim().toLowerCase(); if(!q) return;
  const hit = liveItems().find(i=>i.standard!==false && i.name.toLowerCase()===q && storeOf(i.section)===(ui.sortStore||sortStores()[0]));
  if(hit){ incItem(hit.id); clearSort(); } else addToBasics();  // in den Basics: Enter = zu den Basics
}
function clearSort(){ const inp = document.getElementById('sort-q'); if(inp){ inp.value = ''; filterSort(''); } }
// Bearbeiten ein/aus, ohne dass die Seite springt: der Artikel in Bildschirmmitte bleibt, wo er ist
function toggleSortEdit(anchorId){
  const mid = innerHeight/2;
  const els = [...document.querySelectorAll('.sortpage .tile')].filter(e=>e.offsetParent);
  let a = anchorId ? els.find(e=>(e.dataset.id||e.id.replace('row-',''))===anchorId) : null;
  if(!a) a = els.sort((x,y)=>Math.abs(x.getBoundingClientRect().top-mid)-Math.abs(y.getBoundingClientRect().top-mid))[0];
  const id = a ? (a.dataset.id||a.id.replace('row-','')) : null, top = a ? a.getBoundingClientRect().top : 0;
  ui.sortEdit = !ui.sortEdit; render();
  if(!id) return;
  const b = ui.sortEdit ? document.querySelector(`.editrow[data-id="${id}"]`) : document.getElementById('row-'+id);
  if(b){ window.scrollBy(0, b.getBoundingClientRect().top - top); if(anchorId && ui.sortEdit){ b.classList.add('flash'); setTimeout(()=>b.classList.remove('flash'), 1200); } }
}
// Lange auf eine Kachel drücken = Bearbeiten an genau dieser Stelle (kein Hochscrollen zum Stift)
let tileLp = null, tileLpFired = false;
function tileLpDown(t, x, y){
  if(ui.tab!=='liste' || ui.sortEdit) return;
  const tile = t.closest && t.closest('.tile:not(.editrow)'); if(!tile || t.closest('.tcounter')) return;
  tileLp = {x, y, t: setTimeout(()=>{ tileLp = null; tileLpFired = true; setTimeout(()=>tileLpFired=false, 700); if(navigator.vibrate) navigator.vibrate(15); toggleSortEdit(tile.id.replace('row-','')); }, 480)};
}
function tileLpMove(x, y){ if(tileLp && (Math.abs(x-tileLp.x) > 8 || Math.abs(y-tileLp.y) > 8)){ clearTimeout(tileLp.t); tileLp = null; } }
function tileLpUp(){ if(tileLp){ clearTimeout(tileLp.t); tileLp = null; } }
document.addEventListener('touchstart', e=>{ const t = e.touches[0]; tileLpDown(e.target, t.clientX, t.clientY); }, {passive:true});
document.addEventListener('touchmove', e=>{ const t = e.touches[0]; tileLpMove(t.clientX, t.clientY); }, {passive:true});
document.addEventListener('touchend', tileLpUp); document.addEventListener('touchcancel', tileLpUp);
document.addEventListener('mousedown', e=>tileLpDown(e.target, e.clientX, e.clientY));
document.addEventListener('mousemove', e=>tileLpMove(e.clientX, e.clientY));
document.addEventListener('mouseup', tileLpUp);
document.addEventListener('contextmenu', e=>{ if(ui.tab==='liste' && e.target.closest && e.target.closest('.tile')) e.preventDefault(); });
function refreshEdit(storeId){ if(ui.tab==='liste' && ui.sortEdit) render(); else openEditList(storeId, true); }
function editBody(storeId, groups){
  const former = liveItems().filter(i=>i.former && i.standard===false && storeOf(i.section)===storeId).sort((a,b)=>a.name.localeCompare(b.name,'de'));
  const row = i => `<div class="tile editrow" data-id="${i.id}"><button class="ticon editable" onclick="openEmojiPick('${i.id}','${storeId}')" aria-label="Icon ändern">${itemIcon(i)}</button><input class="ename grow" value="${esc(i.name)}" maxlength="60" autocapitalize="sentences" enterkeyhint="done" aria-label="Name" onkeydown="if(event.key==='Enter')this.blur()" onchange="renameItem('${i.id}',this)">${catSelect(i)}<button class="tbtn rm" onclick="removeStd('${i.id}','${storeId}')" aria-label="aus der Liste nehmen">${ICON_MINUS}</button></div>`;
  return `${groups.map(([sec,is])=>`${sec?`<div class="sec">${esc(sec)}</div>`:''}<div class="tiles">${is.map(row).join('')}</div>`).join('')}
    ${former.length ? `<button class="formerhead" onclick="toggleFormer('${storeId}')"><span class="grow">Früher dabei (${former.length})</span><svg class="ic ${ui.formerOpen?'up':''}" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
      ${ui.formerOpen ? `<div class="tiles">${former.map(i=>`<div class="tile editrow former"><span class="ticon">${itemIcon(i)}</span><span class="grow tname">${esc(i.name)}</span><button class="tbtn back" onclick="restoreStd('${i.id}','${storeId}')" aria-label="zurück in die Liste">${ICON_PLUS}</button></div>`).join('')}</div>` : ''}` : ''}
    ${(data.meta.sortExtra||[]).includes(storeId) && !findStore(storeId).custom ? `<div class="listdanger"><button class="btn danger" onclick="unSortList('${storeId}')">Aus den Basics entfernen</button></div>` : ''}
    ${findStore(storeId).custom ? `<div class="listdanger"><button class="btn danger" data-orig="Liste „${esc(findStore(storeId).name)}“ löschen" onclick="deleteListInline('${storeId}',this)">Liste „${esc(findStore(storeId).name)}“ löschen</button></div>` : ''}`;
}
function openEditList(storeId, keep){
  const st = findStore(storeId);
  const oldList = document.querySelector('.editlist'), oldTop = keep && oldList ? oldList.scrollTop : 0;
  const entry = byStore(liveItems().filter(i=>i.standard!==false)).find(([s])=>s.id===storeId);
  const groups = entry ? entry[1] : [];
  const former = liveItems().filter(i=>i.former && i.standard===false && storeOf(i.section)===storeId).sort((a,b)=>a.name.localeCompare(b.name,'de'));
  openSheet(`<h2>${esc(st.name)} – Liste bearbeiten</h2>
    <div class="editlist">${groups.map(([sec,is])=>`${sec?`<div class="esec">${esc(sec)}</div>`:''}${is.map(i=>`<div class="erow"><button class="ticon sm editable" onclick="openEmojiPick('${i.id}','${storeId}')" aria-label="Icon ändern">${itemIcon(i)}</button><input class="ename grow" value="${esc(i.name)}" maxlength="60" autocapitalize="sentences" enterkeyhint="done" aria-label="Name" onkeydown="if(event.key==='Enter')this.blur()" onchange="renameItem('${i.id}',this)">
      <button class="tbtn del" onclick="removeStd('${i.id}','${storeId}')" aria-label="aus der Liste nehmen">${ICON_MINUS}</button></div>`).join('')}`).join('') || '<p class="hint">Noch keine Artikel.</p>'}
      ${former.length ? `<button class="formerhead" onclick="toggleFormer('${storeId}')"><span class="grow">Früher dabei (${former.length})</span><svg class="ic ${ui.formerOpen?'up':''}" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        ${ui.formerOpen ? former.map(i=>`<div class="erow former"><span class="ticon sm">${itemIcon(i)}</span><span class="grow">${esc(i.name)}</span><button class="tbtn back" onclick="restoreStd('${i.id}','${storeId}')" aria-label="zurück in die Liste">${ICON_PLUS}</button></div>`).join('') : ''}` : ''}
    </div>
    <div class="sugg up" id="sugg-edit"></div>
    <form class="addrow boxed" onsubmit="event.preventDefault();addStd('${storeId}',this.elements.n)"><span class="addic">${ICON_PLUS}</span><input name="n" id="edit-add" placeholder="Neuer Artikel" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" oninput="suggest(this,'edit','${storeId}')"><button type="submit" class="addgo" aria-label="Hinzufügen">Hinzufügen</button></form>`, !keep);
  const nl = document.querySelector('.editlist'); if(nl) nl.scrollTop = oldTop;
}
// Icon wählen: Auswahl gängiger Symbole oder eigenes Emoji über die Tastatur
function openEmojiPick(id, storeId){
  const i = data.items[id];
  const pool = [...new Set([...ITEM_EMOJI.map(x=>x[1]), ...Object.values(SECTION_EMOJI), '🥗','🌶️','🥜','🍫','🍪','🧃','🥤','🧋','🍼','🧸','💊','🧹','🪣','🕯️','🎁','🌲'])];
  openSheet(`<h2>Icon für ${esc(i.name)}</h2>
    <div class="emojigrid">${pool.map(e=>`<button class="${itemEmoji(i)===e?'on':''}" onclick="setEmoji('${id}','${storeId}','${e}')">${e}</button>`).join('')}</div>
    <label class="lbl">Eigenes Emoji</label>
    <div class="row"><input id="emo-own" class="field" maxlength="8" placeholder="😀" style="font-size:22px"><button class="btn" style="flex:none" onclick="const v=$('#emo-own').value.trim(); if(v) setEmoji('${id}','${storeId}',v)">Übernehmen</button></div>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Zurück</button>${i.emoji?`<button class="btn soft" onclick="setEmoji('${id}','${storeId}','')">Automatisch</button>`:''}</div>`, true);
}
function setEmoji(id, storeId, e){
  const i = data.items[id]; if(e) i.emoji = e; else delete i.emoji; i.updatedAt = now();
  save(); closeSheet(); if(ui.tab==='zettel') render(); else refreshEdit(storeId);
}
// Kategorie bzw. Liste eines Basics-Artikels ändern (natives Auswahlmenü: Supermarkt-Kategorien + andere Listen)
function catSelect(i){
  const superSecs = sections().filter(s=>storeOf(s)==='super');
  const others = allStores().filter(st=>st.id!=='super');
  const secOf = st => st.custom ? 'list:'+st.id : (st.id==='dm' ? 'Drogerie' : st.id==='apo' ? 'Apotheke' : 'Sonstiges');
  const opt = (v,l) => `<option value="${esc(v)}" ${i.section===v?'selected':''}>${esc(l)}</option>`;
  const label = storeOf(i.section)==='super' ? i.section : findStore(storeOf(i.section)).name;
  return `<label class="ecat" onclick="event.stopPropagation()"><span>${esc(label)}</span><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>
    <select onchange="setCategory('${i.id}',this.value)" aria-label="Kategorie"><optgroup label="Supermarkt">${superSecs.map(s=>opt(s,s)).join('')}</optgroup><optgroup label="Andere Listen">${others.map(st=>opt(secOf(st), st.name)).join('')}</optgroup></select></label>`;
}
function setCategory(id, sec){
  const i = data.items[id]; if(!i || i.section===sec) return;
  const from = storeOf(i.section); i.section = sec; delete i.order; i.updatedAt = now(); save(); render();
  const to = storeOf(sec); toast(to===from ? `${i.name} → ${sec}` : `${i.name} → ${findStore(to).name}`);
}
function renameItem(id, inp){
  const i = data.items[id], v = inp.value.trim();
  if(!v){ inp.value = i.name; return; }
  if(v===i.name) return;
  i.name = v; i.updatedAt = now(); save(); render(); toast('Gespeichert');
}
// „Früher dabei“ auf-/zuklappen, ohne dass die Liste springt; beim Aufklappen sanft hinscrollen
function toggleFormer(storeId){
  ui.formerOpen = !ui.formerOpen; refreshEdit(storeId);
  if(ui.formerOpen){ const h = document.querySelector('.formerhead'), l = document.querySelector('.editlist');
    if(h && l) l.scrollTo({top: h.offsetTop - 8, behavior:'smooth'}); }
}
function restoreStd(id, storeId){
  const i = data.items[id]; i.standard = true; i.former = false; i.updatedAt = now();
  save(); render(); refreshEdit(storeId); toast(`${i.name} ist wieder in der Liste`);
}
function removeStd(id, storeId){
  const i = data.items[id];
  i.standard = false; i.former = true;   // wird aufgehoben unter „Früher dabei“; steht es gerade am Zettel, bleibt es dort
  i.updatedAt = now(); save(); render(); refreshEdit(storeId);
}
function addStd(storeId, inp){
  const name = inp.value.trim(); if(!name) return; inp.value = '';
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase() && storeOf(i.section)===storeId);  // andere Listen bleiben unberührt
  if(ex){ ex.standard = true; ex.former = false; ex.updatedAt = now(); }
  else { const it = {id:uid(), name, section:sectionFor(storeId, name), standard:true, need:false, qty:1, updatedAt:now()}; data.items[it.id] = it; }
  save(); render(); refreshEdit(storeId);
  setTimeout(()=>{ const n = $('#edit-add'); n && n.focus(); }, 50);
}
let lpTimer = null, lpFired = false;
function lpStart(id){ lpFired = false; clearTimeout(lpTimer); lpTimer = setTimeout(()=>{ lpFired = true; if(navigator.vibrate) navigator.vibrate(20); openItem(id); }, 550); }
function lpEnd(){ clearTimeout(lpTimer); }
function refreshRow(id){
  const row = document.getElementById('row-'+id);
  if(!row || ui.tab!=='liste') return render();
  row.outerHTML = listRow(data.items[id]);
}
function toggleNeed(id){
  if(lpFired){ lpFired = false; return; }
  const i = data.items[id]; i.need = !i.need; i.got = false; i.qty = i.need ? (i.qty||1) : 1; i.updatedAt = now(); save();
  if(navigator.vibrate) navigator.vibrate(10);
  refreshRow(id);
}
function setQty(id, d){
  const i = data.items[id]; i.qty = Math.max(1, Math.min(20, (i.qty||1) + d)); i.updatedAt = now(); save(); refreshRow(id);
  const q = document.getElementById('i-qty'); if(q) q.textContent = i.qty;
}

/* ---- Neuer Artikel: einfach eintippen, landet auf dem Zettel ---- */
function openAdd(){
  openSheet(`<h2>Neuer Artikel</h2>
    <input id="newItem" class="field big" placeholder="z. B. Christbaumspitze" maxlength="60" onkeydown="if(event.key==='Enter')addItem()" autocomplete="off" autocapitalize="sentences">
    <label class="checkrow"><input type="checkbox" id="newStd"> Auch in die Basics übernehmen</label>
    <div class="actions"><button class="btn" onclick="addItem()">Hinzufügen</button></div>`, true);
  setTimeout(()=>{ const n=$('#newItem'); n && n.focus(); }, 300);
}
function addItem(){
  const inp = $('#newItem'), name = inp.value.trim(); if(!name) return;
  const keep = $('#newStd').checked;
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase());
  if(ex){ ex.need = true; ex.got = false; ex.qty = ex.qty||1; if(keep) ex.standard = true; ex.updatedAt = now(); }
  else { const it = {id:uid(), name, section:guessSection(name), standard:keep, need:true, qty:1, updatedAt:now()}; data.items[it.id] = it; }
  save(); render(); toast(`${name} steht auf der Einkaufsliste`);
  inp.value = ''; inp.focus();
}

/* ---- Einkauf (Ausführen + Abschließen) ----
   Übersicht: ein Zettel pro Geschäft. Tipp auf die Überschrift oder freie Fläche → Ladenansicht.
   Ladenansicht: nur dieses Geschäft, große Zeilen, keine Menüs, Bildschirm bleibt an,
   Fortschrittsbalken, unten „Einkauf abschließen“ → Ausgabe eintragen. */
const ICON_INFO = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></svg>';
/* Zeile auf der Einkaufsliste
   - Text antippen = bearbeiten (links erscheint die Menge zum Eintippen, Standard 1)
   - Kreis rechts = abhaken
   - lange drücken = ziehen: Reihenfolge ändern oder auf eine andere Liste schieben
   - Hinweis/Tag: im Text mit @ schreiben, z. B. „Avocado @Billa Plus“ */
function zRow(i){
  return `<div class="row-z" id="row-${i.id}" data-id="${i.id}" data-sec="${esc(i.section||'')}">
    <div class="zline">
      <button class="zicon" onclick="event.stopPropagation();openEmojiPick('${i.id}','${storeOf(i.section)}')" aria-label="Icon für ${esc(i.name)} ändern">${itemIcon(i)}</button>
      <div class="zmain" onclick="editRow('${i.id}')">${i.qty>1?`<b class="qty">${i.qty}×</b>`:''}<span class="zname">${esc(i.name)}</span>${i.tag?`<span class="ztag">${esc(i.tag)}</span>`:''}</div>
      <button class="ck" onclick="toggleGot('${i.id}')" aria-label="${esc(i.name)} abhaken"><span class="circle"></span></button>
    </div></div>`;
}
function editRow(id){
  if(dragJustEnded) return;
  const row = document.getElementById('row-'+id), i = data.items[id]; if(!row || row.classList.contains('editing')) return;
  row.classList.add('editing');
  const main = row.querySelector('.zmain');
  main.innerHTML = `<input class="zname" value="${i.qty>1?i.qty+'× ':''}${esc(i.name)}${i.tag?' @'+esc(i.tag):''}" maxlength="80" autocapitalize="sentences" enterkeyhint="done" aria-label="Name" onkeydown="if(event.key==='Enter')this.blur()">`;
  main.onclick = null;
  // Wie in Google Keep: beim Bearbeiten ein × zum Entfernen
  row.querySelector('.zline').insertAdjacentHTML('beforeend', `<button class="zdel" onpointerdown="event.preventDefault()" onclick="removeRow('${id}')" aria-label="${esc(i.name)} entfernen">${ICON_X}</button>`);
  main.addEventListener('focusout', ()=>setTimeout(()=>{ if(!main.contains(document.activeElement)) commitRow(id); }, 30));
  const n = main.querySelector('.zname'); n.focus(); const L = n.value.length; try{ n.setSelectionRange(L, L); }catch(e){}
}
function commitRow(id){
  const i = data.items[id], row = document.getElementById('row-'+id); if(!i || !row) return;
  const pq = parseQty(row.querySelector('.zname')?.value || ''), txt = pq.name, qv = pq.qty;
  const at = txt.indexOf(' @'), nm = (at >= 0 ? txt.slice(0, at) : txt.replace(/^@/, '')).trim(), tag = at >= 0 ? txt.slice(at+2).trim() : '';
  const q0 = Math.max(1, Math.min(99, isNaN(qv) ? 1 : qv));
  if(!nm){ removeRow(id); return; }  // Text gelöscht = Artikel weg
  if(nm && nm !== i.name && i.standard !== false){
    // Standard-Artikel bleibt unverändert; die geänderte Fassung kommt als Einmal-Artikel auf die Liste
    const it = {id:uid(), name:nm, section:i.section, standard:false, need:true, qty:q0, order:i.order, updatedAt:now()}; if(tag) it.tag = tag;
    data.items[it.id] = it; i.need = false; i.got = false; i.qty = 1; i.updatedAt = now(); save(); render(); return;
  }
  let changed = false;
  if(nm && nm !== i.name){ i.name = nm; changed = true; }
  if((i.tag||'') !== tag){ if(tag) i.tag = tag; else delete i.tag; changed = true; }
  const q = Math.max(1, Math.min(99, isNaN(qv) ? 1 : qv)); if(q !== (i.qty||1)){ i.qty = q; changed = true; }
  if(changed){ i.updatedAt = now(); save(); }
  row.outerHTML = zRow(i);
}

/* Ziehen & Ablegen (lange drücken). Funktioniert mit Finger und Maus. */
let drag = null, pend = null, dragJustEnded = false, dragScroll = null;
function dragDown(target, x, y){
  if(ui.tab!=='zettel') return;
  const row = target.closest && target.closest('.row-z'); if(!row || row.classList.contains('editing') || target.closest('.ck')) return;
  pend = {row, x, y, t: setTimeout(()=>startDrag(row, x, y), 420)};
}
function dragMove(x, y, ev){
  if(pend && !drag){ if(Math.abs(x-pend.x) > 8 || Math.abs(y-pend.y) > 8){ clearTimeout(pend.t); pend = null; } return; }
  if(!drag) return;
  if(ev && ev.cancelable) ev.preventDefault();
  drag.x = x; drag.y = y; moveDrag();
}
function dragUp(){ if(pend){ clearTimeout(pend.t); pend = null; } if(drag) endDrag(); }
document.addEventListener('touchstart', e=>{ const t = e.touches[0]; dragDown(e.target, t.clientX, t.clientY); }, {passive:true});
document.addEventListener('touchmove', e=>{ const t = e.touches[0]; dragMove(t.clientX, t.clientY, e); }, {passive:false});
document.addEventListener('touchend', dragUp); document.addEventListener('touchcancel', dragUp);
/* Nach links wischen = Entfernen (wie in Erinnerungen/Mail). Wischen zeigt die Pille „Löschen“; gelöscht wird nur durch Tippen darauf. */
let sw = null, swOpen = null;
// Breite der Wisch-Aktionen: Einmal-Artikel haben zusätzlich „＋ Standard“
function swW(row){ const i = data.items[row.dataset.id]; return i && i.standard === false ? 210 : 96; }
// Einmal-Artikel in die Standardliste übernehmen (bleibt auf der Einkaufsliste)
function makeStd(id){
  const i = data.items[id]; if(!i) return; i.standard = true; i.former = false; i.updatedAt = now(); save(); swOpen = null; render();
  const t = $('#toast'), st = findStore(storeOf(i.section));
  t.innerHTML = `<span>${esc(i.name)} ist jetzt in „${esc(st.name)}“</span><button class="undo" onclick="undoStd('${id}')">Rückgängig</button>`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), 5000);
}
function undoStd(id){ const i = data.items[id]; if(!i) return; i.standard = false; i.updatedAt = now(); save(); render(); $('#toast').classList.remove('show','act'); }
function swClose(except){ if(swOpen && swOpen!==except){ const l = swOpen.querySelector('.zline'); if(l){ l.style.transition='margin-right .2s'; l.style.marginRight=''; } swOpen.classList.remove('swiped'); swOpen = null; } }
function swDown(target, x, y){
  if(ui.tab!=='zettel') return;
  const row = target.closest && target.closest('.row-z');
  if(!(target.closest && target.closest('.zswipe'))) swClose(row);
  if(!row || row.classList.contains('editing')) return;
  sw = {row, x, y, on:false, base: swOpen===row ? -swW(row) : 0};
}
function swMove(x, y, ev){
  if(!sw || drag) return;
  const dx = x - sw.x, dy = y - sw.y;
  if(!sw.on){
    if(Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)){ sw = null; return; }
    if(Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy)*1.5) return;
    sw.on = true; if(pend){ clearTimeout(pend.t); pend = null; } sw.row.classList.add('swiped');
    if(!sw.row.querySelector('.zswipe')){
      const id = sw.row.dataset.id, oneOff = data.items[id] && data.items[id].standard === false;
      sw.row.insertAdjacentHTML('afterbegin', `<div class="zswipe">${oneOff?`<button class="zswpill std" onclick="makeStd('${id}')">＋ Basics</button>`:''}<button class="zswpill" onclick="removeRow('${id}')">Löschen</button></div>`);
    }
  }
  if(ev && ev.cancelable) ev.preventDefault();
  // Zeile wird von rechts schmäler statt verschoben: das Wort bleibt lesbar
  const l = sw.row.querySelector('.zline'); l.style.transition = 'none';
  l.style.marginRight = Math.min(swW(sw.row)+34, Math.max(0, -(sw.base + dx))) + 'px';  // nie weiter als bis knapp über die Pille
}
function swUp(ev){
  if(!sw) return; const s0 = sw; sw = null; if(!s0.on) return;
  const l = s0.row.querySelector('.zline'), m = -(parseFloat(l.style.marginRight)||0), w = s0.row.offsetWidth;
  l.style.transition = 'margin-right .2s';
  if(m < -60){ l.style.marginRight = swW(s0.row)+'px'; swOpen = s0.row; }
  else { l.style.marginRight = ''; s0.row.classList.remove('swiped'); if(swOpen===s0.row) swOpen = null; }
  dragJustEnded = true; setTimeout(()=>dragJustEnded=false, 300);  // kein Bearbeiten nach dem Wischen
}
document.addEventListener('touchstart', e=>{ const t = e.touches[0]; swDown(e.target, t.clientX, t.clientY); }, {passive:true});
document.addEventListener('touchmove', e=>{ const t = e.touches[0]; swMove(t.clientX, t.clientY, e); }, {passive:false});
document.addEventListener('touchend', swUp); document.addEventListener('touchcancel', swUp);
document.addEventListener('mousedown', e=>{ if(e.button===0) dragDown(e.target, e.clientX, e.clientY); });
document.addEventListener('mousemove', e=>dragMove(e.clientX, e.clientY, e));
document.addEventListener('mouseup', dragUp);
document.addEventListener('contextmenu', e=>{ if(drag || pend) e.preventDefault(); });
function startDrag(row, x, y){
  pend = null; if(navigator.vibrate) navigator.vibrate(25);
  const r = row.getBoundingClientRect();
  const ghost = row.cloneNode(true); ghost.classList.add('ghost'); ghost.removeAttribute('id');
  Object.assign(ghost.style, {left: r.left+'px', top: r.top+'px', width: r.width+'px'});
  document.body.appendChild(ghost);
  const ph = document.createElement('div'); ph.className = 'row-ph'; ph.style.height = r.height+'px';
  row.after(ph); row.style.display = 'none';
  drag = {id: row.dataset.id, row, ghost, ph, offY: y - r.top, x, y, target: null};
  document.body.classList.add('dragging');
  dragScroll = setInterval(()=>{ if(!drag) return; const h = innerHeight; if(drag.y < 90) scrollBy(0,-10); else if(drag.y > h-140) scrollBy(0,10); else return; moveDrag(); }, 16);
}
function moveDrag(){
  const {x, y, ghost, ph} = drag;
  ghost.style.top = (y - drag.offY) + 'px';
  const el = document.elementFromPoint(x, y); if(!el || el === ph || ph.contains(el)) return;
  document.querySelectorAll('.zcard.droptarget').forEach(c=>c.classList.remove('droptarget')); drag.target = null;
  const row = el.closest('.row-z');
  if(row && row !== drag.row && !row.classList.contains('ghost')){
    const r = row.getBoundingClientRect(); (y < r.top + r.height/2) ? row.before(ph) : row.after(ph); return;
  }
  const card = el.closest('.zcard'); if(!card) return;
  const sec = el.closest('.sec');
  if(sec && sec.nextElementSibling){ sec.nextElementSibling.prepend(ph); return; }
  const add = card.querySelector('.addrow');
  if(add){ const rows = card.querySelectorAll('.rows'); if(el.closest('.store-h')){ rows.length ? rows[0].prepend(ph) : add.before(ph); } else if(el.closest('.addrow')){ rows.length ? rows[rows.length-1].append(ph) : add.before(ph); } else if(!rows.length) add.before(ph); return; }
  card.classList.add('droptarget'); drag.target = card.closest('section.store').id.slice(3);   // zugeklappter Zettel
}
function endDrag(){
  const {id, row, ghost, ph} = drag; clearInterval(dragScroll);
  document.body.classList.remove('dragging'); document.querySelectorAll('.zcard.droptarget').forEach(c=>c.classList.remove('droptarget'));
  const i = data.items[id];
  let storeId = drag.target || (ph.closest('section.store') ? ph.closest('section.store').id.slice(3) : storeOf(i.section));
  if(drag.target){ i.section = sectionFor(storeId, i.name); i.order = 1e8 + now()%1e6; }
  else {
    const prev = ph.previousElementSibling, next = ph.nextElementSibling;
    const nb = (prev && prev.classList.contains('row-z') && !prev.classList.contains('ghost')) ? prev : (next && next.classList.contains('row-z') ? next : null);
    i.section = nb && storeOf(nb.dataset.sec)===storeId ? nb.dataset.sec : (storeOf(i.section)===storeId ? i.section : sectionFor(storeId, i.name));
    // neue Reihenfolge für alle Zeilen dieses Zettels übernehmen
    const card = ph.closest('.zcard'); let n = 0;
    card.querySelectorAll('.row-z:not(.ghost), .row-ph').forEach(el=>{
      const it = el.classList.contains('row-ph') ? i : data.items[el.dataset.id]; if(!it || (el !== ph && el === row)) return;
      it.order = (n += 10); it.updatedAt = now();
    });
  }
  i.updatedAt = now(); save();
  ghost.remove(); ph.remove(); row.style.display = '';
  drag = null; dragJustEnded = true; setTimeout(()=>dragJustEnded = false, 350);
  render();
  const st = findStore(storeId); if(st) toast(`${i.name} → ${st.name}`);
}
function moveItemInline(id, storeId){
  const i = data.items[id]; if(storeOf(i.section)===storeId) return;
  i.section = sectionFor(storeId, i.name); i.updatedAt = now(); save(); document.activeElement && document.activeElement.blur(); render();
  toast(`${i.name} → ${findStore(storeId).name}`);
}
function qtyInline(id, d){
  const i = data.items[id]; i.qty = Math.max(1, Math.min(20, (i.qty||1)+d)); i.updatedAt = now(); save();
  const n = document.getElementById('qn-'+id), q = document.getElementById('q-'+id);
  if(n) n.textContent = i.qty; if(q) q.textContent = i.qty>1 ? i.qty+'×' : '';
}
function tagInline(id, inp){
  const i = data.items[id], v = inp.value.trim(); if((i.tag||'')===v) return;
  if(v) i.tag = v; else delete i.tag; i.updatedAt = now(); save();
  setTimeout(()=>{ if(!document.querySelector('.row-z:focus-within')) render(); }, 50);
}
function deleteInline(id){
  const i = data.items[id]; i.deleted = true; i.updatedAt = now(); save(); document.activeElement && document.activeElement.blur(); render();
  const t = $('#toast'); t.innerHTML = `<span>${esc(i.name)} gelöscht</span><button class="undo" onclick="undoDelete('${id}')">Rückgängig</button>`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), 5000);
}
function undoDelete(id){ const i = data.items[id]; if(!i) return; i.deleted = false; i.updatedAt = now(); save(); render(); $('#toast').classList.remove('show','act'); }
function renameZ(id, inp){
  const i = data.items[id], v = inp.value.trim(); if(!i) return;
  if(!v){ inp.value = i.name; return; }
  if(v !== i.name){ i.name = v; i.updatedAt = now(); save(); }
}
/* Einkaufsliste: ein Zettel pro Liste, einklappbar (zugeklappt: Vorschau der Artikel).
   Keine eigene Einkaufsansicht mehr – die Liste selbst ist einkaufstauglich:
   ganze Zeile tippbar, Haken rechts (Daumen), Bildschirm bleibt an, solange etwas offen ist. */
const ICON_CHEVRON = '<svg class="ic chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
const ICON_DOTS = '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>';
const ICON_MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
function isCollapsed(id){ return !!(conf.collapsed||{})[id]; }
function toggleCollapse(id){ conf.collapsed = conf.collapsed||{}; conf.collapsed[id] = !conf.collapsed[id]; saveConf(); render(); }
function renderZettel(){
  ui.full = null;
  clearGot(null, 2*3600*1000);
  const needed = liveItems().filter(i=>i.need && !i.got);
  const filled = Object.fromEntries(byStore(needed).map(([st,g])=>[st.id,g]));
  const head = `<div class="pagehead"><h2>Einkaufsliste</h2></div>`;
  const body = allStores().map(st => {
    const groups = (filled[st.id] || []).map(([sec,is])=>[sec, is.filter(i=>!i.got)]).filter(([,is])=>is.length), open = groups.flatMap(([,is])=>is);
    const shut = isCollapsed(st.id);
    const preview = open.length ? open.slice(0,4).map(i=>esc(i.name)).join(' · ') + (open.length>4 ? ` +${open.length-4}` : '') : 'Nichts offen';
    return `<section class="store store-${st.id}" id="st-${st.id}" ${storeStyle(st)}>
      <div class="card zcard ${shut?'shut':''}">
        <div class="store-h tap" onclick="toggleCollapse('${st.id}')"><span class="stile">${STORE_ICON[st.id]||STORE_ICON.bag}</span>
          <span class="grow htxt"><span>${esc(st.name)}</span>${shut ? `<small>${preview}</small>` : ''}</span>
          <button class="hbtn" onclick="event.stopPropagation();openListMenu('${st.id}')" aria-label="Menü der Liste">${ICON_DOTS}</button>
          <span class="hbtn">${ICON_CHEVRON}</span></div>
        ${shut ? '' : `${groupsHtml(groups, zRow)}${addRow(st.id, 'Hinzufügen')}${doneHtml(st.id)}`}
      </div></section>`;
  }).join('');
  const zs = `<div class="sticktop"><div class="sortsearch zsearch"><span class="sicon"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg></span><input id="z-q" placeholder="Suchen oder hinzufügen" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" oninput="zSearch(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();zEnter()}"><button class="sclear" onpointerdown="event.preventDefault()" onclick="zClear()" aria-label="Leeren">${ICON_X}</button></div><div class="zresults" id="z-res"></div></div>`;
  return `<div class="${render.lastView==='zettel'?'':'fade-in'}">${head}${zs}${body}
    <button class="btn soft block newlist" onclick="openNewList()">${ICON_PLUS} Neue Liste</button></div>`;
}
// Pro Liste einstellbar (••• der Liste), auf diesem Handy gespeichert
const showDoneFor = id => !!(conf.showDone && typeof conf.showDone==='object' && conf.showDone[id]);
function setShowDone(id, v, stay){ conf.showDone = (conf.showDone && typeof conf.showDone==='object') ? conf.showDone : {}; conf.showDone[id] = v; saveConf(); render(); if(stay) openListMenu(id); else closeSheet(); }
// Einstellung „Abgehakte unten anzeigen“: erledigte Artikel bleiben durchgestrichen unter der Liste, bis sie nach 2 Stunden verschwinden
function doneHtml(storeId){
  if(!showDoneFor(storeId)) return '';
  const done = liveItems().filter(i=>i.need && i.got && storeOf(i.section)===storeId).sort((a,b)=>(b.gotAt||0)-(a.gotAt||0));
  if(!done.length) return '';
  return `<div class="donesec">Erledigt · ${done.length}</div><div class="rows">${done.map(i=>`<div class="row-z gotrow" id="row-${i.id}" data-id="${i.id}">
    <div class="zline"><span class="zicon" aria-hidden="true">${itemIcon(i)}</span>
      <div class="zmain">${i.qty>1?`<b class="qty">${i.qty}×</b>`:''}<span class="zname">${esc(i.name)}</span></div>
      <button class="ck on" onclick="undoGot('${i.id}')" aria-label="${esc(i.name)} wieder offen"><span class="circle">${ICON_CHECK}</span></button>
    </div></div>`).join('')}</div>`;
}
/* Eigene Listen anlegen, umbenennen, löschen */
function openNewList(){
  openSheet(`<h2>Neue Liste</h2>
    <form onsubmit="event.preventDefault();createList(this.elements.n.value)"><input name="n" class="field big" placeholder="z. B. Baumarkt, Apotheke" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done">
    <div class="actions"><button class="btn" type="submit">Anlegen</button></div></form>`, true);
  setTimeout(()=>{ const n = $('#sheet input'); n && n.focus(); }, 300);
}
// Neue Liste direkt bei den Chips anlegen (kein Popup)
function startNewList(){
  const c = document.getElementById('newchip'); if(!c) return;
  c.innerHTML = `<form onsubmit="event.preventDefault();createList(this.elements.n.value,true)"><input name="n" class="newlistin" placeholder="Neue Liste" maxlength="30" autocapitalize="sentences" enterkeyhint="done" onblur="setTimeout(()=>{ if(document.getElementById('newchip')&&!this.value.trim()) render(); },150)"></form>`;
  c.querySelector('input').focus();
}
function createList(name, fromSort){
  name = (name||'').trim(); if(!name) return;
  // Gibt es die Liste schon (gleicher Name)? Dann keine neue anlegen, sondern die bestehende verwenden.
  const same = allStores().find(st=>st.name.toLowerCase()===name.toLowerCase());
  if(same){
    if(fromSort){
      if(!sortStores().includes(same.id)){ data.meta.sortExtra = [...new Set([...(data.meta.sortExtra||[]), same.id])]; data.meta.updatedAt = now(); save(); }
      ui.sortStore = same.id; closeSheet(); render(); toast(`„${same.name}“ ist jetzt auch bei den Basics`); return;
    }
    closeSheet(); render(); toast(`Die Liste „${same.name}“ gibt es schon`); return;
  }
  const lists = data.meta.lists = data.meta.lists||[];
  const id = 'l'+uid().slice(0,6); lists.push({id, name, c:lists.length});
  if(fromSort) ui.sortStore = id;
  data.meta.updatedAt = now(); save(); closeSheet(); render(); toast(`Liste „${name}“ angelegt`);
}
// Menü einer Liste: Aktionen als Liste (Wording wie Google Keep), Schalter wirkt sofort, Zerstörerisches unten in Rot
function openListMenu(id){
  const st = findStore(id), l = (data.meta.lists||[]).find(x=>x.id===id), sd = showDoneFor(id);
  const nGot = liveItems().filter(i=>i.need && i.got && storeOf(i.section)===id).length;
  const ic = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
  const row = (icon, label, on, extra='') => `<button class="mrow ${extra}" onclick="${on}"><span class="mic">${icon}</span><span class="grow">${label}</span></button>`;
  openSheet(`<div class="mhead store-${id}" ${storeStyle(st)}><span class="stile">${STORE_ICON[id]||STORE_ICON.bag}</span><h2>${esc(st.name)}</h2></div>
    <div class="mlist">
      <button class="mrow" role="switch" aria-checked="${sd}" onclick="setShowDone('${id}',${!sd},true)"><span class="mic">${ic('<path d="M4 7h11M4 12h11M4 17h7"/><path d="M15 15l2.5 2.5L21 13"/>')}</span><span class="grow">Erledigte unten anzeigen</span><span class="sw ${sd?'on':''}"><i></i></span></button>
      ${row(ic('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'), 'Liste teilen', `shareList('${id}')`)}
      ${nGot ? row(ic('<rect x="4.5" y="4.5" width="15" height="15" rx="3"/>'), 'Alle Erledigten wieder offen', `uncheckAll('${id}')`) : ''}
      ${nGot ? row(ic('<path d="M6 6l12 12M18 6L6 18"/>'), 'Erledigte löschen', `deleteChecked('${id}')`) : ''}
      <div class="mdiv"></div>
      ${(()=>{ const ids = allStores().map(s=>s.id), k = ids.indexOf(id); return (k>0 ? row(ic('<path d="M12 19V5M6 11l6-6 6 6"/>'), 'Liste nach oben', `moveList('${id}',-1)`) : '') + (k<ids.length-1 ? row(ic('<path d="M12 5v14M6 13l6 6 6-6"/>'), 'Liste nach unten', `moveList('${id}',1)`) : ''); })()}
      ${l ? '<div class="mdiv"></div>' : ''}
      ${l ? row(ic('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'), 'Liste umbenennen', `openRenameList('${id}')`) : ''}
      ${l ? row(ic('<path d="M5 7h14M10 7V5h4v2M7 7l1 12a1.5 1.5 0 0 0 1.5 1.4h5A1.5 1.5 0 0 0 16 19l1-12"/>'), 'Liste löschen', `deleteList('${id}',this)`, 'danger') : ''}
    </div>`, true);
}
function openRenameList(id){
  const l = data.meta.lists.find(x=>x.id===id);
  openSheet(`<h2>Liste umbenennen</h2><form onsubmit="event.preventDefault();renameList('${id}',this.elements.n.value)"><input name="n" class="field big" value="${esc(l.name)}" maxlength="30" autocapitalize="sentences" enterkeyhint="done">
    <div class="actions"><button class="btn soft" type="button" onclick="openListMenu('${id}')">Abbrechen</button><button class="btn" type="submit">Speichern</button></div></form>`, true);
}
// Liste als Text teilen (Nachricht, WhatsApp, Notizen, Mail …) – über das Teilen-Menü des Handys, sonst in die Zwischenablage
function listText(id){
  const st = findStore(id), entry = byStore(liveItems().filter(i=>i.need && !i.got)).find(([s])=>s.id===id);
  const groups = entry ? entry[1] : [];
  if(!groups.length) return `${st.name}\n(nichts offen)`;
  const line = i => `☐ ${i.qty>1?i.qty+'× ':''}${i.name}${i.tag?' ('+i.tag.replace(/^@/,'')+')':''}`;
  return `${st.name}\n` + groups.map(([sec,is]) => (sec ? `\n${sec}\n` : '') + is.map(line).join('\n')).join('\n');
}
async function shareList(id){
  const text = listText(id), title = findStore(id).name;
  if(navigator.share){ try{ await navigator.share({title, text}); closeSheet(); return; }catch(e){ if(e && e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(text); closeSheet(); toast('Liste kopiert – zum Einfügen lange tippen'); }
  catch(e){ openSheet(`<h2>${esc(title)}</h2><textarea class="field" style="height:240px" readonly onfocus="this.select()">${esc(text)}</textarea><p class="note">Text markieren und kopieren.</p>`, true); }
}
function uncheckAll(id){
  const its = liveItems().filter(i=>i.need && i.got && storeOf(i.section)===id);
  its.forEach(i=>{ i.got = false; i.updatedAt = now(); }); save(); closeSheet(); render(); toast(`${its.length} wieder offen`);
}
function deleteChecked(id){
  const before = liveItems().filter(i=>i.need && i.got && storeOf(i.section)===id).map(i=>({id:i.id, deleted:!!i.deleted, need:i.need, got:i.got, qty:i.qty||1, gotAt:i.gotAt}));
  const n = clearGot(id); closeSheet(); render(); if(!n) return;
  lastCleared = before;
  const t = $('#toast');
  t.innerHTML = `<span>${n} ${n===1?'Erledigter':'Erledigte'} gelöscht</span><button class="undo" onclick="undoCleared()">Rückgängig</button>`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), 6000);
}
let lastCleared = null;
function undoCleared(){
  if(!lastCleared) return;
  lastCleared.forEach(p=>{ const i = data.items[p.id]; if(!i) return; Object.assign(i, p); if(!p.deleted) delete i.deleted; i.updatedAt = now(); });
  lastCleared = null; save(); render(); $('#toast').classList.remove('show','act');
}
function renameList(id, name){ const l = data.meta.lists.find(x=>x.id===id); name=(name||'').trim(); if(!name) return; l.name = name; data.meta.updatedAt = now(); save(); closeSheet(); render(); }
function unSortList(id){
  data.meta.sortExtra = (data.meta.sortExtra||[]).filter(x=>x!==id); data.meta.updatedAt = now();
  ui.sortStore = 'super'; ui.sortEdit = false; save(); render(); toast(`„${findStore(id).name}“ ist nicht mehr bei den Basics (bleibt auf der Einkaufsliste)`);
}
function deleteListInline(id, btn){
  if(!sure(btn, 'Wirklich löschen? Nochmal tippen')) return;
  const l = data.meta.lists.find(x=>x.id===id); if(!l) return; l.deleted = true;
  liveItems().filter(i=>i.section==='list:'+id).forEach(i=>{ i.deleted = true; i.updatedAt = now(); });
  ui.sortStore = 'super'; ui.sortEdit = false;
  data.meta.updatedAt = now(); save(); render(); toast(`Liste „${l.name}“ gelöscht`);
}
function deleteList(id, btn){
  if(!sure(btn)) return;
  const l = data.meta.lists.find(x=>x.id===id); l.deleted = true;
  liveItems().filter(i=>i.section==='list:'+id).forEach(i=>{ i.deleted = true; i.updatedAt = now(); });
  data.meta.updatedAt = now(); save(); closeSheet(); render(); toast('Liste gelöscht');
}
/* Sprechen oder schnell tippen: „Milch, 2 Brot und Eier“ → drei Artikel, automatisch einsortiert */
function openVoice(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  openSheet(`<h2>Was fehlt?</h2>
    <form onsubmit="event.preventDefault();addSpoken(this.elements.n.value)">
      <textarea name="n" id="voice-in" class="field voicefield" rows="2" placeholder="z. B. Milch, 2 Brot und Eier" autocapitalize="sentences"></textarea>
      <p class="hint" id="voice-hint">${SR ? 'Ich höre zu … einfach sprechen.' : 'Tipp auf das 🎤 Mikrofon deiner Tastatur und sprich. Mehrere Dinge mit „und“ oder Komma trennen.'}</p>
      <div class="actions">${SR?`<button class="btn soft" type="button" onclick="startListening()">${ICON_MIC} Nochmal</button>`:''}<button class="btn" type="submit">Hinzufügen</button></div></form>`, true);
  setTimeout(()=>{ const n = $('#voice-in'); n && n.focus(); if(SR) startListening(); }, 300);
}
let recog = null;
function startListening(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR) return;
  try{ recog && recog.abort(); }catch(e){}
  recog = new SR(); recog.lang = 'de-AT'; recog.interimResults = true; recog.continuous = false;
  const box = $('#voice-in'), hint = $('#voice-hint'), base = box.value ? box.value.trim()+', ' : '';
  recog.onresult = ev => { box.value = base + [...ev.results].map(r=>r[0].transcript).join(' '); };
  recog.onend = () => { if(hint) hint.textContent = 'Passt? Dann „Hinzufügen“ – oder „Nochmal“ für mehr.'; };
  recog.onerror = () => { if(hint) hint.textContent = 'Spracheingabe geht hier nicht – tipp auf das 🎤 der Tastatur.'; };
  if(hint) hint.textContent = 'Ich höre zu … einfach sprechen.';
  try{ recog.start(); }catch(e){}
}
// Mikro direkt im Zettel: bleibt an, bis man nochmal aufs Mikro tippt.
// Jede gesprochene Zeile (Pause) wird sofort eingetragen; „und“/Komma trennen mehrere Dinge.
let micStore = null, micRestarts = 0;
function micInto(storeId){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(micStore === storeId){ stopMic(); return; }
  stopMic();
  const inp = document.getElementById('add-'+storeId); if(!inp) return;
  if(!SR){ inp.focus(); toast('Tipp auf das 🎤 der Tastatur und sprich'); return; }
  micStore = storeId; micRestarts = 0; startRecog();
  markMic();
}
// Durchgehend zuhören, ohne neu zu starten (das mag das iPhone nicht): Das Gesagte sammelt sich;
// nach einer kurzen Pause (1,2 s) wird der neue Teil eingetragen. Endet die Erkennung von selbst, startet sie neu.
let micHeard = '', micDone = 0, micTimer = null;
function startRecog(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR || !micStore) return;
  micHeard = ''; micDone = 0;
  recog = new SR(); recog.lang = 'de-AT'; recog.interimResults = true; recog.continuous = true;
  recog.onresult = ev => {
    micHeard = [...ev.results].map(r=>r[0].transcript).join(' ').replace(/\s+/g,' ');
    const fresh = micHeard.slice(micDone).trim();
    const inp = document.getElementById('add-'+micStore); if(inp) inp.value = fresh;
    clearTimeout(micTimer); micTimer = setTimeout(commitHeard, 1200);
  };
  recog.onend = () => {
    clearTimeout(micTimer); commitHeard();
    if(micStore && micRestarts++ < 30) setTimeout(()=>{ if(micStore) startRecog(); }, 300); else if(micStore) stopMic();
  };
  recog.onerror = e => { if(e.error === 'not-allowed' || e.error === 'service-not-allowed'){ const id = micStore; stopMic(); const inp = document.getElementById('add-'+id); if(inp) inp.focus(); toast('Tipp auf das 🎤 der Tastatur und sprich'); } };
  try{ recog.start(); }catch(e){}
}
function commitHeard(){
  if(!micStore) return;
  const fresh = micHeard.slice(micDone).trim(); micDone = micHeard.length;
  if(fresh) addSpokenTo(micStore, fresh);
  const inp = document.getElementById('add-'+micStore); if(inp) inp.value = '';
}
// Ein einzelnes Wort ist „bekannt“, wenn es ein Lebensmittel-/Drogerie-Stichwort enthält (z. B. Schlag-obers, Hafer-milch)
function isGroceryWord(w){
  w = (w||'').toLowerCase(); if(w.length < 3) return false;
  const roots = KEYWORDS.flatMap(([,ws])=>ws.split(' ')).concat(ITEM_EMOJI.flatMap(([ws])=>ws.split(' '))).filter(r=>r.length>=4);
  return roots.some(r=>w.includes(r));
}
// Schnell gesprochen ohne „und“ („Schlagobers Milch“): in bekannte Artikel aufteilen, wenn alles aus bekannten Namen besteht
function splitKnown(phrase){
  const known = [...new Set(liveItems().map(i=>i.name.toLowerCase()))].sort((a,b)=>b.split(' ').length - a.split(' ').length);
  const words = phrase.split(/\s+/).filter(Boolean); if(words.length < 2) return [phrase];
  const out = []; let k = 0;
  while(k < words.length){
    let qty = '';
    if(/^\d{1,2}$/.test(words[k]) && k+1 < words.length){ qty = words[k]+' '; k++; }
    let hit = null;
    for(const n of known){ const nw = n.split(' '); if(words.slice(k, k+nw.length).join(' ').toLowerCase() === n){ hit = nw.length; break; } }
    if(!hit && isGroceryWord(words[k])) hit = 1;
    if(!hit) return [phrase];        // nicht alles bekannt → als ein Artikel lassen
    out.push(qty + words.slice(k, k+hit).join(' ')); k += hit;
  }
  return out.length > 1 ? out : [phrase];
}
// Füllwörter wie „äh“, „ähm“, „hm“ nicht eintragen
function dropFillers(t){ return t.split(/\s+/).filter(w=>!/^(ä+h*m*|ö+h*m*|e+h+m*|h+m+|m+h+|äh+m+|öh+m+)[,.!?]*$/i.test(w)).join(' ').trim(); }
function addSpokenTo(storeId, text){
  const parts = dropFillers(text).split(/\s*(?:,|;|\n|\.|\bund\b)\s*/i).map(x=>dropFillers(x.trim())).filter(Boolean).flatMap(splitKnown);
  parts.forEach(p=>{
    const pq = parseQty(p); if(!pq.name) return;
    const name = pq.name.charAt(0).toUpperCase() + pq.name.slice(1);
    const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase() && storeOf(i.section)===storeId);
    if(ex){ ex.need = true; ex.got = false; ex.qty = pq.qty; ex.updatedAt = now(); }
    else { const it = {id:uid(), name, section:sectionFor(storeId, name), standard:false, need:true, qty:pq.qty, updatedAt:now()}; data.items[it.id] = it; }
  });
  save(); render(); markMic();
}
function markMic(){
  document.querySelectorAll('.addrow.listening').forEach(r=>{ r.classList.remove('listening'); const i = r.querySelector('input'); if(i) i.placeholder = 'Hinzufügen'; });
  if(!micStore) return;
  const inp = document.getElementById('add-'+micStore); if(!inp) return;
  inp.closest('.addrow').classList.add('listening'); inp.placeholder = 'Ich höre zu … (nochmal tippen = fertig)';
}
function stopMic(){ const r = recog; clearTimeout(micTimer); if(micStore) commitHeard(); micStore = null; try{ r && r.stop(); }catch(e){} markMic(); }
function addSpoken(text){
  try{ recog && recog.abort(); }catch(e){}
  const added = addParsed(text);
  if(!added.length) return;
  closeSheet(); render(); toast(`${added.join(', ')} ${added.length===1?'steht':'stehen'} auf der Liste`);
}
function addParsed(text){
  const parts = (text||'').split(/\s*(?:,|;|\n|\bund\b|\bsowie\b)\s*/i).map(x=>x.trim()).filter(Boolean);
  const added = [];
  for(let p of parts){
    let qty = 1; const m = p.match(/^(\d+)\s*(?:x|×|stück)?\s+(.+)$/i); if(m){ qty = Math.min(20, +m[1]); p = m[2]; }
    const name = p.charAt(0).toUpperCase() + p.slice(1);
    const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase());
    if(ex){ ex.need = true; ex.got = false; ex.qty = qty; ex.updatedAt = now(); }
    else { const it = {id:uid(), name, section:guessSection(name), standard:false, need:true, qty, updatedAt:now()}; data.items[it.id] = it; }
    added.push(name);
  }
  if(added.length) save();
  return added;
}
// Hinzufügen direkt auf dem Zettel (wie „Listeneintrag“ bei Google Keep)
function addRow(storeId, ph){
  return `<form class="addrow" onclick="event.stopPropagation()" onsubmit="event.preventDefault();addInline('${storeId}',this.elements.n)"><span class="addic">${ICON_PLUS}</span><input name="n" id="add-${storeId}" placeholder="${ph}" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" oninput="suggest(this,'list','${storeId}')" onkeydown="addKey(event,'${storeId}',this)" onfocus="this.placeholder='z. B. 2 Milch';micShow(this,true)" onblur="this.placeholder='${ph}';micShow(this,false);addOnBlur('${storeId}',this)"><button type="button" class="addmic" onpointerdown="event.preventDefault()" ontouchend="event.preventDefault();micInto('${storeId}')" onclick="micInto('${storeId}')" aria-label="Sprechen">${ICON_MIC}</button></form><div class="sugg" id="sugg-${storeId}" onclick="event.stopPropagation()"></div>`;
}
/* Vorschläge beim Tippen (ohne KI: Wortanfang zuerst, dann enthält)
   Einkaufszettel: aus den Standards (und „Früher dabei“), was noch nicht drauf ist.
   Liste bearbeiten: aus „Früher dabei“ – ein Tipp holt den Artikel zurück. */
function suggest(inp, mode, storeId){
  const box = document.getElementById(mode==='edit' ? 'sugg-edit' : 'sugg-'+storeId); if(!box) return;
  const q = inp.value.trim().toLowerCase();
  if(q.length < 2){ box.innerHTML = ''; return; }
  const pool = liveItems().filter(i => mode==='edit' ? (i.former && i.standard===false) : ((i.standard!==false || i.former) && !i.need && storeOf(i.section)===storeId));
  const hits = pool.filter(i=>i.name.toLowerCase().includes(q))
    .sort((a,b)=>(b.name.toLowerCase().startsWith(q)) - (a.name.toLowerCase().startsWith(q)) || a.name.localeCompare(b.name,'de')).slice(0,5);
  box.innerHTML = hits.map(i=>`<button type="button" onpointerdown="event.preventDefault()" onclick="pickSuggestion('${i.id}','${mode}','${storeId}')"><span>${itemIcon(i)}</span>${esc(i.name)}</button>`).join('');
}
function pickSuggestion(id, mode, storeId){
  const i = data.items[id];
  if(mode==='edit'){ restoreStd(id, storeId); setTimeout(()=>{ const n=$('#edit-add'); n && n.focus(); }, 50); return; }
  i.need = true; i.got = false; i.qty = 1; i.updatedAt = now(); save(); render();
  toast(`${i.name} steht auf der Einkaufsliste`);
  const again = document.getElementById('add-'+storeId); if(again) again.focus();
}
const STORE_DEFAULT_SEC = {super:'Vorrat', dm:'Drogerie', apo:'Apotheke', sonst:'Sonstiges'};
function sectionFor(storeId, name){ if(!STORE_DEFAULT_SEC[storeId]) return 'list:'+storeId; const g = guessSection(name); return storeOf(g)===storeId ? g : STORE_DEFAULT_SEC[storeId]; }
// Menge am Anfang des Textes erkennen. „7Up“ bleibt ein Name (Zahl muss mit Leerzeichen oder x getrennt sein).
function parseQty(txt){
  const m = (txt||'').trim().match(/^(\d{1,2})\s*(?:x|×|stk\.?|stück)?\s+(.+)$/i) || (txt||'').trim().match(/^(\d{1,2})\s*[x×]\s*(.+)$/i);
  return m ? {qty: Math.max(1, Math.min(99, +m[1])), name: m[2].trim()} : {qty: 1, name: (txt||'').trim()};
}
// Wie in Erinnerungen: Getipptes wird auch gespeichert, wenn man die Zeile verlässt (Fertig, woanders hintippen)
function addKey(e, storeId, inp){
  if(e.key!=='Enter' && e.keyCode!==13) return;
  e.preventDefault();
  if(e.isComposing || e.keyCode===229) setTimeout(()=>addInline(storeId, inp), 60); else addInline(storeId, inp);
}
// Mikro zeigen, solange die Zeile aktiv ist; beim Verlassen kurz nachlaufen lassen, damit der Tipp aufs Mikro am iPhone ankommt
function micShow(inp, on){ const f = inp.closest('.addrow'); if(!f) return; clearTimeout(f._mt); if(on) f.classList.add('micshow'); else f._mt = setTimeout(()=>f.classList.remove('micshow'), 700); }
function addOnBlur(storeId, inp){ setTimeout(()=>{ if(!micStore && inp.isConnected && inp.value.trim()) addInline(storeId, inp, true); }, 0); }
function addInline(storeId, inp, noFocus){
  const pq = parseQty(inp.value); const name = pq.name; if(!name) return; inp.value = '';
  const toList = ui.tab==='zettel';
  // Die Liste bestimmt der User: nur ein gleichnamiger Artikel IN DIESER Liste wird wiederverwendet, sonst neu in dieser Liste
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase() && storeOf(i.section)===storeId);
  let note = '';
  if(ex){
    if(toList){ if(ex.need && !ex.got) note = `${ex.name} steht schon drauf`; ex.need = true; ex.got = false; ex.qty = pq.qty; }
    else ex.standard = true;
    ex.updatedAt = now();
  }
  else {
    const it = {id:uid(), name, section:sectionFor(storeId, name), standard:!toList, need:toList, qty:toList?pq.qty:1, updatedAt:now()}; data.items[it.id] = it;
    const other = liveItems().find(i=>i.id!==it.id && i.name.toLowerCase()===name.toLowerCase() && storeOf(i.section)!==storeId && (i.standard!==false || i.need));
    if(other) note = `Hinweis: ${other.name} gibt's auch in „${findStore(storeOf(other.section)).name}“`;
  }
  save(); render();
  const again = document.getElementById('add-'+storeId); if(again && !noFocus) again.focus();
  if(note) toast(note);  // sonst wirkt es, als wäre nichts passiert (Artikel liegt in einer anderen/zugeklappten Liste)
}
/* Suchen oder hinzufügen auf der Einkaufsliste: Vorschläge aus den Standards (alle Listen),
   sonst als neuer Artikel – automatisch auf den passenden Zettel. „2 Milch“ = Menge 2. */
function zSearch(v){
  const box = document.getElementById('z-res'); if(!box) return;
  const pq = parseQty(v), q = pq.name.toLowerCase();
  document.querySelector('.zsearch')?.classList.toggle('has', !!v.trim());
  if(!q){ box.innerHTML = ''; return; }
  const hits = liveItems().filter(i=>(i.standard!==false || i.former) && i.name.toLowerCase().includes(q))
    .sort((a,b)=>(b.name.toLowerCase().startsWith(q)) - (a.name.toLowerCase().startsWith(q)) || a.name.localeCompare(b.name,'de')).slice(0,6);
  const exact = hits.some(i=>i.name.toLowerCase()===q);
  const guessStore = findStore(ui.zStore || storeOf(guessSection(pq.name)));
  box.innerHTML = hits.map(i=>{ const st = findStore(storeOf(i.section)); return `<button class="zres ${i.need?'on':''}" onpointerdown="event.preventDefault()" onclick="zPick('${i.id}')"><span class="ticon sm">${itemIcon(i)}</span><span class="grow">${esc(i.name)}</span><span class="zst store-${st.id}" ${storeStyle(st)}>${esc(st.name)}</span>${i.need?'<span class="zon">✓ drauf</span>':''}</button>`; }).join('')
    + (exact ? '' : newOptions(pq.name, guessStore, 'zettel'));
}
// Neuer Begriff in einer der beiden Suchen: dieselben zwei Möglichkeiten überall; die Liste bestimmt der User
function newOptions(name, st, page){
  const tag = page==='zettel' ? '' : `<span class="zst store-${st.id}" ${storeStyle(st)}>${esc(st.name)}</span>`;
  const once = `<button class="zres new" onpointerdown="event.preventDefault()" onclick="${page==='zettel'?'zAddNew(false)':'addOneOff()'}">${ICON_PLUS}<span class="grow">„${esc(name)}“ einmal kaufen</span>${tag}</button>`;
  const keep = `<button class="zres new" onpointerdown="event.preventDefault()" onclick="${page==='zettel'?'zAddNew(true)':'addToBasics()'}">${ICON_PLUS}<span class="grow">„${esc(name)}“ ${page==='zettel'?'kaufen und zu den Basics':'zu den Basics'}</span>${tag}</button>`;
  const chips = page==='zettel' ? `<div class="zin"><span>In</span>${allStores().map(s=>`<button class="zst store-${s.id} ${s.id===st.id?'on':''}" ${storeStyle(s)} onpointerdown="event.preventDefault()" onclick="ui.zStore='${s.id}';zSearch(document.getElementById('z-q').value)">${esc(s.name)}</button>`).join('')}</div>` : '';
  return chips + (page==='zettel' ? once + keep : keep + once);
}
function zPick(id){
  const i = data.items[id], pq = parseQty(document.getElementById('z-q').value);
  i.need = true; i.got = false; i.qty = pq.qty; i.updatedAt = now(); save();
  toast(`${i.name} → ${findStore(storeOf(i.section)).name}`); zAfter();
}
function zAddNew(keep){
  const pq = parseQty(document.getElementById('z-q').value); if(!pq.name) return;
  const name = pq.name.charAt(0).toUpperCase() + pq.name.slice(1);
  const stId = ui.zStore || storeOf(guessSection(name)), stName = findStore(stId).name;
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase() && storeOf(i.section)===stId);
  if(ex){ ex.need = true; ex.got = false; ex.qty = pq.qty; if(keep){ ex.standard = true; ex.former = false; } ex.updatedAt = now(); }
  else { const it = {id:uid(), name, section:sectionFor(stId, name), standard:!!keep, need:true, qty:pq.qty, updatedAt:now()}; data.items[it.id] = it; }
  save(); ui.zStore = null;
  toast(keep ? `${name} → ${stName} · auch in den Basics` : `${name} → ${stName}`); zAfter();
}
function zEnter(){
  const pq = parseQty(document.getElementById('z-q').value), q = pq.name.toLowerCase(); if(!q) return;
  const hit = liveItems().find(i=>(i.standard!==false || i.former) && i.name.toLowerCase()===q);
  hit ? zPick(hit.id) : zAddNew(false);
}
function zAfter(){ render(); const n = document.getElementById('z-q'); if(n){ n.focus(); } }
function zClear(){ ui.zStore = null; const n = document.getElementById('z-q'); if(n){ n.value=''; zSearch(''); } }
function renderFull(){
  const st = findStore(ui.full);
  const entry = byStore(liveItems().filter(i=>i.need)).find(([s])=>s.id===ui.full);
  if(!entry){ ui.full = null; document.body.classList.remove('shopping'); return renderZettel(); }
  const all = entry[1].flatMap(([,is])=>is), got = all.filter(i=>i.got).length;
  return `<div class="full store-${st.id}" id="st-${st.id}">
    <div class="fullbar">
      <button class="roundbtn" onclick="closeFull()" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span class="stile">${STORE_ICON[st.id]}</span><span class="grow fulltitle">${esc(st.name)}</span>
      <span class="cnt" id="fullcnt">${got} / ${all.length}</span>
    </div>
    <div class="progress"><i id="fullbar" style="width:${all.length?got/all.length*100:0}%"></i></div>
    <div class="card zcard">${groupsHtml(entry[1], zRow)}</div>
  </div>`;
}
function openFull(id){ ui.full = id; render(); window.scrollTo(0,0); }
function closeFull(){ const id = ui.full; ui.full = null; clearGot(id); render(); window.scrollTo(0,0); }
// Abgehaktes vom Zettel nehmen: Standards zurück ins Sortiment, Einmal-Artikel löschen
function clearGot(storeId, olderThan){
  const t = now(), done = liveItems().filter(i=>i.need && i.got && (!storeId || storeOf(i.section)===storeId) && (!olderThan || t-(i.gotAt||0) > olderThan));
  done.forEach(i=>{ if(i.standard === false && !i.former) i.deleted = true; else { i.need = false; i.got = false; i.qty = 1; } i.updatedAt = t; });
  if(done.length){ save(); if(storeId) offerExpense(storeId, done.length); }
  return done.length;
}
function offerExpense(storeId, n){
  const st = findStore(storeId), t = $('#toast');
  t.innerHTML = `${esc(st.name)} erledigt · <button onclick="openExpense(null,'${esc(st.name)}')">Ausgabe eintragen</button>`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), 6000);
}
// Abhaken ändert nur die eine Zeile – kein Neuaufbau, kein Flimmern
function toggleGot(id){
  const i = data.items[id]; i.got = true; i.gotAt = now(); i.updatedAt = now(); save();
  if(navigator.vibrate) navigator.vibrate(12);
  const row = document.getElementById('row-'+id);
  const st = storeOf(i.section), left = liveItems().filter(x=>x.need && !x.got && storeOf(x.section)===st).length;
  if(row && !showDoneFor(st)){ row.classList.add('done'); setTimeout(()=>{ render(); }, 380); } else render();
  const t = $('#toast'), stName = findStore(st).name;
  t.innerHTML = `<span>${left ? esc(i.name)+' erledigt' : esc(stName)+' erledigt'}</span><button class="undo" onclick="undoGot('${id}')">Rückgängig</button>${left?'':`<button onclick="openExpense(null,'${esc(stName)}')">Ausgabe</button>`}`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), left ? 5000 : 8000);
}
// Von der Einkaufsliste nehmen (z. B. falsch verstanden). Einmal-Artikel weg, Standard bleibt in der Standardliste.
function removeRow(id){
  const i = data.items[id]; if(!i || i._rm) return;
  const prev = {deleted:!!i.deleted, need:i.need, got:!!i.got, qty:i.qty||1};
  if(i.standard === false && !i.former) i.deleted = true; else { i.need = false; i.got = false; i.qty = 1; }
  i.updatedAt = now(); save(); render();
  lastRemoved = {id, prev};
  const t = $('#toast');
  t.innerHTML = `<span>${esc(i.name)} entfernt</span><button class="undo" onclick="undoRemove()">Rückgängig</button>`;
  t.classList.add('show','act'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show','act'), 5000);
}
let lastRemoved = null;
function undoRemove(){
  if(!lastRemoved) return; const i = data.items[lastRemoved.id]; if(!i) return;
  Object.assign(i, lastRemoved.prev); if(!i.deleted) delete i.deleted; i.updatedAt = now(); lastRemoved = null; save(); render();
  $('#toast').classList.remove('show','act');
}
function undoGot(id){
  const i = data.items[id]; if(!i) return; i.got = false; i.updatedAt = now(); save(); render();
  $('#toast').classList.remove('show','act');
}
function finishStore(storeId){
  const done = liveItems().filter(i=>i.need && i.got && storeOf(i.section)===storeId);
  done.forEach(i=>{ if(i.standard === false) i.deleted = true; else { i.need = false; i.got = false; i.qty = 1; } i.updatedAt = now(); });
  ui.full = null; save(); render(); window.scrollTo(0,0);
  const st = findStore(storeId);
  openSheet(`<h2>${esc(st.name)}</h2>
    <p class="sheet-text">${done.length} ${done.length===1?'Artikel':'Artikel'} erledigt. Gleich die Ausgabe eintragen?</p>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Später</button><button class="btn" onclick="closeSheet();setTimeout(()=>openExpense(null,'${esc(st.name)}'),250)">Ausgabe eintragen</button></div>`, true);
}

/* ---- Artikel bearbeiten ---- */
function openItem(id){
  const i = data.items[id];
  openSheet(`<h2>Artikel</h2>
    <input id="i-name" class="field big" value="${esc(i.name)}" maxlength="60">
    ${i.need?`<label class="lbl">Menge</label><div class="stepper big"><button aria-label="weniger" onclick="setQty('${id}',-1)">−</button><span id="i-qty">${i.qty||1}</span><button aria-label="mehr" onclick="setQty('${id}',1)">+</button></div>`:''}
    <label class="lbl">Hinweis (z. B. Billa Plus)</label><input id="i-tag" class="field" value="${esc(i.tag||'')}" maxlength="30" placeholder="Wo gibt es das?" autocapitalize="words">
    <label class="lbl">Liste</label><div class="segctl movechips">${allStores().map(st=>`<button class="store-${st.id} ${storeOf(i.section)===st.id?'on':''}" ${storeStyle(st)} onclick="moveItem('${id}','${st.id}')"><span class="stile">${STORE_ICON[st.id]||STORE_ICON.bag}</span>${esc(st.name)}</button>`).join('')}</div>
    <label class="lbl">Kategorie</label><select id="i-sec" class="field">${[...new Set([...sections(),'Apotheke','Sonstiges'])].map(s=>[s,s]).concat(customLists().map(l=>['list:'+l.id, l.name])).map(([v,t])=>`<option value="${esc(v)}" ${v===i.section?'selected':''}>${esc(t)}</option>`).join('')}</select>
    <div class="actions"><button class="btn danger" onclick="deleteItem('${id}',this)">Löschen</button><button class="btn" onclick="saveItem('${id}')">Speichern</button></div>`, true);
}
// Artikel auf eine andere Liste verschieben (ein Tipp, Kategorie passend dazu)
function moveItem(id, storeId){
  const i = data.items[id]; if(storeOf(i.section)===storeId) return;
  const nm0 = $('#i-name'); if(nm0 && nm0.value.trim()) i.name = nm0.value.trim();
  i.section = sectionFor(storeId, i.name); i.updatedAt = now(); save(); closeSheet(); render();
  toast(`${i.name} → ${findStore(storeId).name}`);
}
function saveItem(id){
  const i = data.items[id];
  i.name = $('#i-name').value.trim() || i.name; i.section = $('#i-sec').value; i.updatedAt = now();
  const tg = $('#i-tag'); if(tg){ const v = tg.value.trim(); if(v) i.tag = v; else delete i.tag; }
  save(); closeSheet(); render(); toast('Gespeichert');
}
function deleteItem(id, btn){
  if(!sure(btn)) return;
  const i = data.items[id]; i.deleted = true; i.updatedAt = now();
  save(); closeSheet(); render(); toast('Gelöscht');
}

// Bildschirm beim Einkaufen anlassen (wo das Handy es unterstützt)
let wakeLock = null;
async function syncWakeLock(){
  const want = ui.tab==='zettel' && document.visibilityState==='visible' && liveItems().some(i=>i.need);
  try{
    if(want && !wakeLock && 'wakeLock' in navigator){ wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release',()=>{ wakeLock=null; }); }
    else if(!want && wakeLock){ await wakeLock.release(); wakeLock = null; }
  }catch(e){}
}

/* ============ Einstellungen ============ */
function renderSettings(){
  const connected = isConfigured();
  const syncCard = connected ? `<div class="card"><h3>Gemeinsam speichern</h3>
    <p style="margin-top:-4px">✓ Mit Dropbox verbunden.</p>
    <p class="small muted">Zusätzlich legt die App jeden Tag eine Sicherungskopie in Dropbox ab (Ordner „sicherungen“).</p>
    ${syncMsg?`<p class="hint">${esc(syncMsg)}</p>`:''}
    <div class="actions"><button class="btn soft" onclick="sync()">Jetzt abgleichen</button><button class="btn soft" onclick="disconnect(this)">Trennen</button></div></div>`
  : `<div class="card"><h3>Gemeinsam speichern</h3>
    <p class="small muted" style="margin-top:-4px">Mit eurer Dropbox verbinden, damit ihr beide dasselbe seht. Jedes Handy (am iPhone jedes Homescreen-Icon) verbindet sich einmal selbst.</p>
    <a class="btn block" id="dbx-link" href="${esc((conf.pkce&&conf.pkce.url)||'#')}" target="_blank" rel="noopener" onclick="if(!conf.pkce){event.preventDefault();toast('Einen Moment …');}">1 · Bei Dropbox anmelden</a>
    <p class="hint">Dort auf „Zulassen“ tippen, den Code kopieren und zurück in die App.</p>
    <label class="lbl">2 · Code einfügen</label><input id="dbx-code" class="field" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
    <button class="btn block" style="margin-top:12px" onclick="dbxConnect()">3 · Verbinden</button>
    ${syncMsg?`<p class="hint">${esc(syncMsg)}</p>`:''}</div>`;
  if(!connected && !conf.pkce) dbxPrepare().then(()=>{ const a = document.getElementById('dbx-link'); if(a) a.href = conf.pkce.url; });

  const peopleCard = `<div class="card"><h3>Ihr zwei</h3>
    ${['a','b'].map(k=>`<input id="pn-${k}" class="field" style="margin-bottom:8px" value="${esc(P(k).name)}" maxlength="24">`).join('')}
    <button class="btn sm" onclick="savePeople()">Namen speichern</button>
    <label class="lbl">Wer benutzt dieses Handy?</label>
    <div class="seg">${['a','b'].map(k=>`<button class="${conf.me===k?'on':''}" onclick="conf.me='${k}';saveConf();render()">${esc(nm(k))}</button>`).join('')}</div>
    <label class="lbl">Darstellung auf diesem Handy</label>
    <div class="seg">${[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']].map(([v,l])=>`<button class="${(conf.theme||'auto')===v?'on':''}" onclick="conf.theme='${v}';saveConf();applyTheme();render()">${l}</button>`).join('')}</div>
    <label class="lbl">Schrift auf diesem Handy</label>
    <div class="seg">${[['','Standard'],['play','Verspielt']].map(([v,l])=>`<button class="${(conf.font||'')===v?'on':''}" ${v?'style="font-family:Mali,system-ui"':''} onclick="conf.font='${v}';saveConf();render()">${l}</button>`).join('')}</div></div>`;

  const base = location.href.replace(/[^/]*([?#].*)?$/, '');
  const iconCard = `<div class="card"><h3>Schnell eintragen vom Homescreen</h3>
    <p class="small muted" style="margin-top:-4px">Diese Seite als eigenes Icon auf den Homescreen legen – ein Tipp öffnet direkt „Neue Ausgabe“.</p>
    <a class="row linkrow" href="${esc(base+'money.html')}"><span class="grow">WUB Money öffnen</span><span class="muted">›</span></a>
    <p class="hint"><b>iPhone:</b> in Safari öffnen → Teilen → „Zum Home-Bildschirm“.<br><b>Android:</b> in Chrome öffnen → ⋮ → „Zum Startbildschirm hinzufügen“.</p></div>`;

  const secCard = `<div class="card"><h3>Kategorien im Einkauf</h3>
    <p class="small muted" style="margin-top:-4px">Eine pro Zeile, in der Reihenfolge, wie ihr durch den Laden geht.</p>
    <textarea id="secs" class="field" rows="8">${esc(sections().join('\n'))}</textarea>
    <button class="btn sm" style="margin-top:10px" onclick="saveSections()">Speichern</button></div>`;

  const backup = `<div class="card"><h3>Sicherung</h3>
    <div class="actions" style="margin-top:0"><button class="btn soft" onclick="exportData()">Sichern</button><button class="btn soft" onclick="openPasteImport()">Wiederherstellen</button></div>
    <p class="hint">Sichern kopiert alles als Datei oder Text. Wiederherstellen ergänzt nur, es geht nichts verloren.</p></div>`;

  return `<div class="fade-in"><div class="pagehead"><h2>Einstellungen</h2></div>${syncCard}${peopleCard}${ENTRY==='money'?iconCard:''}${backup}</div>`;
}
function savePeople(){
  for(const k of ['a','b']) data.meta.people[k] = {...P(k), name: $('#pn-'+k).value.trim() || P(k).name};
  data.meta.updatedAt = now(); save(); render(); toast('Gespeichert');
}
function saveSections(){
  const list = [...new Set($('#secs').value.split('\n').map(s=>s.trim()).filter(Boolean))];
  if(!list.length) return toast('Mindestens eine Kategorie');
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
  openSheet(`<h2>Wiederherstellen</h2>
    <label class="btn soft block">Sicherungsdatei wählen<input type="file" accept=".json,application/json,text/plain" style="display:none" onchange="importFile(this);closeSheet()"></label>
    <p class="hint" style="margin:12px 0 6px">…oder Sicherungstext einfügen:</p><textarea id="imp" class="field" rows="6"></textarea>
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
    async backup(obj){   // einmal pro Tag eine Kopie in /sicherungen – bestehende werden nie überschrieben
      const r = await dbxCall('https://content.dropboxapi.com/2/files/upload', {path:`/sicherungen/casa-wub-${today()}.json`, mode:{'.tag':'add'}, autorename:false, mute:true}, new Blob([JSON.stringify(obj)]));
      if(!r.ok && r.status!==409) throw dbxErr(r.status, await r.text());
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
  if(p){ p.innerHTML = t; p.className = 'pill '+c; }
  // Ruhiger Status am •••: kein Punkt = alles abgeglichen; oranger Punkt = nicht verbunden oder Problem (Details in den Einstellungen)
  const g = document.querySelector('.gear'); if(g){ const warn = !isConfigured() || syncState==='err'; g.classList.toggle('warn', warn); g.setAttribute('aria-label', warn ? 'Einstellungen – Abgleich prüfen' : 'Einstellungen'); }
  if(syncState==='err' && lastSyncState!=='err') toast(syncMsg.replace('⚠️ ',''));
  if(syncState==='ok' && lastSyncState==='err') toast('Wieder verbunden – alles abgeglichen');
  if(syncState!=='syncing') lastSyncState = syncState;
}
let lastSyncState = 'ok';
window.addEventListener('online', ()=>sync());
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
      if(changedLocal && !$('#sheet').classList.contains('open') && document.activeElement?.tagName!=='INPUT' && !drag && !document.querySelector('.row-z.done')) render();
      if(remoteObj && canon(remoteObj) === canon(merged)) break;
      try{ await backend().push(merged, remote && remote.version); break; }
      catch(e){ if(e.conflict && attempt<2) continue; throw e; }
    }
    if(conf.lastBackup !== today() && backend().backup){ try{ await backend().backup(data); conf.lastBackup = today(); saveConf(); }catch(e){} }
    syncState = 'ok'; syncMsg = 'Zuletzt abgeglichen: '+new Date().toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
  }catch(e){
    syncState = 'err'; syncMsg = '⚠️ '+(e.message||'Abgleich fehlgeschlagen');
    if(e instanceof TypeError || !navigator.onLine) syncMsg = '⚠️ Kein Internet – alles ist am Handy gespeichert und wird später abgeglichen';
    else if(e.status===401 || /401|expired|invalid_access/i.test(e.message||'')) syncMsg = '⚠️ Dropbox-Verbindung abgelaufen – bitte in den Einstellungen neu verbinden';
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
  openSheet(`<h2>Wer bist du?</h2>
    <div class="seg" style="margin-top:12px">${['a','b'].map(k=>`<button onclick="conf.me='${k}';saveConf();closeSheet();render();quickStart()">${esc(nm(k))}</button>`).join('')}</div>`, true);
}
function onboarding(){
  openSheet(`<h2>Willkommen</h2>
    <p class="hint" style="font-size:15px">Wie heißt ihr zwei?</p>
    <input id="o-n-a" class="field" style="margin-top:10px" placeholder="Dein Name">
    <input id="o-n-b" class="field" style="margin-top:10px" placeholder="Name deines Partners">
    <div class="actions"><button class="btn" onclick="finishOnboarding()">Los geht's</button></div>
    <p class="hint" style="margin-top:22px">Auf einem anderen Handy schon eingerichtet? Dann mit Dropbox verbinden – Namen und Listen kommen automatisch.</p>
    <button class="btn soft block" style="margin-top:8px" onclick="closeSheet();go('settings')">Mit Dropbox verbinden</button>`, true);
}
function finishOnboarding(){
  const a = $('#o-n-a').value.trim(), b = $('#o-n-b').value.trim();
  if(!a || !b) return toast('Bitte beide Namen eintragen');
  data.meta.people = {a:{...P('a'), name:a}, b:{...P('b'), name:b}};
  data.meta.updatedAt = now(); conf.me = 'a'; saveConf(); save();
  closeSheet(); render(); quickStart();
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
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.remove('act'); t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2000); }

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
// Gleichzeitig einkaufen: Auf der Einkaufsliste alle 10 s abgleichen (Änderungen des anderen erscheinen fast live), sonst alle 45 s.
let lastAutoSync = 0;
setInterval(()=>{
  if(document.visibilityState!=='visible' || syncing) return;
  const fast = ui.tab==='zettel' && liveItems().some(i=>i.need);
  if(Date.now() - lastAutoSync >= (fast ? 10000 : 45000)){ lastAutoSync = Date.now(); sync(); }
}, 2000);
function quickStart(){
  const P = new URLSearchParams(location.search), addTxt = P.get('add');
  if(addTxt && ENTRY!=='money'){ const a = addParsed(addTxt); history.replaceState(null,'',location.pathname); ui.tab='zettel'; render(); if(a.length) toast(`${a.join(', ')} hinzugefügt`); return; }
  if(START==='voice' && ENTRY!=='money'){ ui.tab='zettel'; render(); openVoice(); return; }
  if(START==='add' || ENTRY==='money'){ ui.tab='money'; render(); openExpense(); }
}
render();
if(!conf.me) onboarding(); else quickStart();
sync();
