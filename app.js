'use strict';
/* Casa WUB – reduziert auf Einkauf und Ausgaben.
   Grundgerüst (für alle Einstiegsseiten gleich) */
document.body.insertAdjacentHTML('afterbegin', `<header><div class="wrap">
  <span class="grow"></span>
  <button id="syncPill" class="pill" onclick="onSyncPill()">lokal</button>
  <button class="gear" onclick="go('settings')" aria-label="Einstellungen"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg></button>
</div></header>

<main class="wrap" id="main"></main>

<button class="newbtn" id="fab" onclick="ui.tab==='money'?openExpense():openAdd()"><span class="pl"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><span id="fabLabel">Neu</span></button>

<nav><div class="wrap">
  <button data-tab="shop" onclick="go('shop')"><span class="i"><svg viewBox="0 0 24 24"><path d="M5 9h14l-1.3 9.1a2 2 0 0 1-2 1.9H8.3a2 2 0 0 1-2-1.9L5 9z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/></svg></span>Einkauf</button>
  <button data-tab="money" onclick="go('money')"><span class="i"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/></svg></span>Ausgaben</button>
</div></nav>

<div class="overlay" id="overlay" onclick="closeSheet(event)"></div>
<div class="sheet" id="sheet"><div class="grab"></div><div class="wrap" id="sheetBody"></div></div>
<div class="toast" id="toast"></div>
`);

/* ============ Konfiguration ============ */
const ICON_PLUS = '<svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_CHECK = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ENTRIES = { hub:{tab:'shop'}, money:{tab:'money'}, groceries:{tab:'shop'} };
const ENTRY = ENTRIES[window.WUB_ENTRY] ? window.WUB_ENTRY : 'hub';
const START = new URLSearchParams(location.search).get('start');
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
const SEED_VERSION = 5;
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

/* ============ Ansicht ============ */
let ui = {tab:ENTRIES[ENTRY].tab, cat:'all', shopView:'zettel'};

function go(tab){ if(tab==='shop') ui.shopView='zettel'; ui.tab = tab; render(); }

function render(){
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on', b.dataset.tab===ui.tab));
  $('#fab').style.display = ui.tab==='settings' ? 'none' : '';
  $('#fabLabel').textContent = ui.tab==='money' ? 'Neue Ausgabe' : 'Neuer Artikel';
  document.body.dataset.area = ui.tab;
  const m = $('#main');
  if(ui.tab==='money') m.innerHTML = renderMoney();
  else if(ui.tab==='shop') m.innerHTML = renderShop();
  else m.innerHTML = renderSettings();
  $('.gear').classList.toggle('on', ui.tab==='settings');
  renderSyncPill();
  syncWakeLock();
  const vk = ui.tab+'/'+ui.shopView;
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
  if(!list.length) body = `<div class="list"><div class="empty">Noch keine Ausgaben.<br><span class="small">Unten links auf „+ Neue Ausgabe“ tippen.</span></div></div>`;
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
function openExpense(id){
  const src = id ? data.expenses[id] : null;
  const preset = (ui.cat!=='all') ? ui.cat : DEFAULT_LIST;
  draft = src ? {...src} : {id:null, type:'expense', title:'', amount:0, cat:preset};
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
  closeSheet(); render(); toast(isNew ? 'Eingetragen' : 'Gespeichert');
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

/* ============ Einkauf: Einkaufszettel (aktuell) und Einkaufsliste (alles Regelmäßige) ============ */
function liveItems(){ return Object.values(data.items).filter(i=>!i.deleted); }
const sections = () => data.meta.sections && data.meta.sections.length ? data.meta.sections : DEFAULT_SECTIONS;
function grouped(items){
  const secs = sections(), out = {};
  items.forEach(i=>{ const s = secs.includes(i.section) ? i.section : 'Sonstiges'; (out[s] ||= []).push(i); });
  return [...secs, 'Sonstiges'].filter(s=>out[s]).map(s=>[s, out[s].sort((a,b)=>a.name.localeCompare(b.name,'de'))]);
}
function renderShop(){
  const items = liveItems(), needed = items.filter(i=>i.need);
  const head = `<div class="pagehead"><h2>Einkauf</h2></div>
    <div class="seg">
      <button class="${ui.shopView==='zettel'?'on':''}" onclick="ui.shopView='zettel';render()">Einkaufszettel${needed.length?` (${needed.length})`:''}</button>
      <button class="${ui.shopView==='liste'?'on':''}" onclick="ui.shopView='liste';render()">Einkaufsliste</button></div>`;
  let body;
  if(ui.shopView==='zettel'){
    if(!needed.length) body = `<div class="list"><div class="empty">Der Einkaufszettel ist leer.<br><span class="small">In der Einkaufsliste antippen, was fehlt.</span></div></div>`;
    else body = `<div class="list shoplist zettel postit">${grouped(needed).map(([s,is])=>`<div class="zlabel"><i class="dot" style="background:${secColor(s)}"></i>${esc(s)}</div>${is.map(i=>
        `<div class="shop" id="row-${i.id}" onclick="checkItem('${i.id}')"><div class="check">✓</div><div class="name">${esc(i.name)}</div></div>`).join('')}`).join('')}</div>`;
  } else {
    body = `<div class="list shoplist zettel">${grouped(items).map(([s,is])=>`<div class="zlabel"><i class="dot" style="background:${secColor(s)}"></i>${esc(s)}</div>${is.map(i=>
        `<div class="shop ${i.need?'needed':''}" id="row-${i.id}" onclick="toggleNeed('${i.id}')" onpointerdown="lpStart('${i.id}')" onpointerup="lpEnd()" onpointerleave="lpEnd()" onpointercancel="lpEnd()" oncontextmenu="return false">
          <div class="name">${esc(i.name)}</div><span class="addbtn">${i.need?ICON_CHECK:ICON_PLUS}</span></div>`).join('')}`).join('')}</div>`
      + `<p class="hint" style="text-align:center;margin-top:14px">Antippen = auf den Einkaufszettel. Lange drücken = bearbeiten.</p>`;
  }
  return `<div class="fade-in">${head}${body}</div>`;
}
function openAdd(){
  openSheet(`<h2>Artikel hinzufügen</h2>
    <input id="newItem" class="field" placeholder="Name" list="itemNames" maxlength="60" onkeydown="if(event.key==='Enter')addItem()" autocomplete="off">
    <datalist id="itemNames">${liveItems().map(i=>`<option value="${esc(i.name)}">`).join('')}</datalist>
    <label class="lbl">Kategorie</label><select id="newSec" class="field">${sections().map(s=>`<option>${esc(s)}</option>`).join('')}</select>
    <p class="hint">Kommt in die Einkaufsliste${ui.shopView==='zettel'?' und gleich auf den Einkaufszettel':''}.</p>
    <div class="actions"><button class="btn soft" onclick="closeSheet()">Fertig</button><button class="btn" onclick="addItem()">Hinzufügen</button></div>`, true);
  setTimeout(()=>{ const n=$('#newItem'); n && n.focus(); }, 300);
}
function addItem(){
  const name = $('#newItem').value.trim(); if(!name) return;
  const onZettel = ui.shopView==='zettel';
  const ex = liveItems().find(i=>i.name.toLowerCase()===name.toLowerCase());
  if(ex){ if(onZettel) ex.need = true; ex.updatedAt = now(); toast(onZettel ? `${ex.name} steht auf dem Zettel` : `${ex.name} gibt es schon`); }
  else {
    const it = {id:uid(), name, section:$('#newSec').value, standard:true, need:onZettel, updatedAt:now()};
    data.items[it.id] = it; toast(`${name} hinzugefügt`);
  }
  save(); render();
  const n = $('#newItem'); if(n){ n.value=''; n.focus(); }
}
let lpTimer = null, lpFired = false;
function lpStart(id){ lpFired = false; clearTimeout(lpTimer); lpTimer = setTimeout(()=>{ lpFired = true; if(navigator.vibrate) navigator.vibrate(20); openItem(id); }, 550); }
function lpEnd(){ clearTimeout(lpTimer); }
function toggleNeed(id){
  if(lpFired){ lpFired = false; return; }
  const i = data.items[id]; i.need = !i.need; i.updatedAt = now(); save();
  const row = document.getElementById('row-'+id);
  if(row){ row.classList.toggle('needed', i.need); const b = row.querySelector('.addbtn'); b.innerHTML = i.need ? ICON_CHECK : ICON_PLUS; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  const n = liveItems().filter(x=>x.need).length;
  const s = document.querySelector('.seg button'); if(s) s.textContent = 'Einkaufszettel' + (n ? ` (${n})` : '');
  if(navigator.vibrate) navigator.vibrate(10);
}
function checkItem(id){
  const i = data.items[id], row = document.getElementById('row-'+id);
  if(!row || row.classList.contains('done')) return;
  row.classList.add('done');
  i.need = false; i.updatedAt = now(); save();
  if(navigator.vibrate) navigator.vibrate(12);
  setTimeout(()=>row.classList.add('leaving'), 450);
  setTimeout(()=>{ render(); if(!liveItems().some(x=>x.need)) toast('Alles eingekauft'); }, 750);
}
function openItem(id){
  const i = data.items[id];
  openSheet(`<h2>Artikel</h2>
    <input id="i-name" class="field" value="${esc(i.name)}" maxlength="60">
    <label class="lbl">Kategorie</label><select id="i-sec" class="field">${sections().map(s=>`<option ${s===i.section?'selected':''}>${esc(s)}</option>`).join('')}</select>
    <div class="actions"><button class="btn danger" onclick="deleteItem('${id}',this)">Löschen</button><button class="btn" onclick="saveItem('${id}')">Speichern</button></div>`, true);
}
function saveItem(id){
  const i = data.items[id];
  i.name = $('#i-name').value.trim() || i.name; i.section = $('#i-sec').value; i.updatedAt = now();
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
  const want = ui.tab==='shop' && ui.shopView==='list' && document.visibilityState==='visible' && liveItems().some(i=>i.need);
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
    <div class="seg">${['a','b'].map(k=>`<button class="${conf.me===k?'on':''}" onclick="conf.me='${k}';saveConf();render()">${esc(nm(k))}</button>`).join('')}</div></div>`;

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

  return `<div class="fade-in"><div class="pagehead"><h2>Einstellungen</h2></div>${syncCard}${peopleCard}${iconCard}${secCard}${backup}</div>`;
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
    if(conf.lastBackup !== today() && backend().backup){ try{ await backend().backup(data); conf.lastBackup = today(); saveConf(); }catch(e){} }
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
function quickStart(){
  if(START==='add' || ENTRY==='money'){ ui.tab='money'; render(); openExpense(); }
}
render();
if(!conf.me) onboarding(); else quickStart();
sync();
