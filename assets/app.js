(function(){
"use strict";
const EXAMS = window.EXAMS || [], QS = window.QUESTIONS || [], TOPICS = window.TOPICS || [];
const EX = Object.fromEntries(EXAMS.map(e => [e.id, e]));
const AREA_NAME = {LP:"Português", LEG:"Legislação", ESP:"Específicos", GP:"Gestão Pública (IFF)", FORA:"Fora do edital"};
const IFF = window.IFF || {itens:[], datas:[]};
// tópicos da área GP = itens do Anexo III do IFF (cargo 402)
const IFFM = window.IFF_MIDIA || {};
IFF.itens.forEach(it => { const m = IFFM[it.n] || {}; it.foco = m.foco || ""; it.vids = m.vids || []; it.mats = m.mats || [];
  TOPICS.push({id:"g"+it.n, area:"GP", item:String(it.n), title:it.t, re:/$^/, laws:it.laws||[], mats:it.mats, videos:it.vids}); });
TOPICS.push({id:"g0", area:"GP", item:"", title:"Gestão pública: outros assuntos de administração", re:/./, laws:[], mats:[], videos:[]});
const AREAS = ["LP","LEG","ESP","GP","FORA"];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();

// ---------- armazenamento seguro ----------
const KEY = "tae-banco-v1";
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } }
let S = Object.assign({ans:{}, star:{}, note:{}, ver:{}, theme:"", areas:["LP","LEG","ESP","GP"]}, load());
if (!S.gpOn){ if(!S.areas.includes("GP")) S.areas.push("GP"); S.gpOn=1; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }

// ---------- tema ----------
function applyTheme(){ if (S.theme) document.documentElement.setAttribute("data-theme", S.theme); else document.documentElement.removeAttribute("data-theme"); }
applyTheme();
$("#themeBtn").onclick = () => {
  const dark = S.theme ? S.theme==="dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  S.theme = dark ? "light" : "dark"; save(); applyTheme();
};

// ---------- tema de cada questão ----------
function topicOf(q){
  if (q.area==="GP") return TOPICS.find(t=>t.id==="g"+(q.iff||0)) || TOPICS.find(t=>t.id==="g0");
  const txt = norm(q.topic);
  const cands = TOPICS.filter(t => t.area===q.area);
  const fb = cands.filter(t => t.re.source===".");
  return cands.filter(t => t.re.source!==".").find(t => t.re.test(txt)) || fb[0] || null;
}
const itemLabel = t => t.item ? `${AREA_NAME[t.area]}, item ${t.item}${t.area==="GP"?" do Anexo III":""}` : AREA_NAME[t.area];
QS.forEach((q,i) => { q.uid = q.exam+"#"+q.n; q.idx = i; const t = topicOf(q); q.tid = t ? t.id : ""; });
// questões de legislação das provas antigas que também cobrem itens do Anexo III do IFF
const LEG2IFF = {leg1:1, leg2:31, leg3:31, leg4:31, leg6b:20, leg6d:12};
QS.forEach(q => { if (q.iff==null && LEG2IFF[q.tid]) q.iff = LEG2IFF[q.tid]; });

// ---------- gabarito ----------
function keyOf(q){
  if (q.keys && typeof q.keys==="object"){
    const v = S.ver[q.exam]; return v ? q.keys[v] : null;
  }
  return q.key;
}
function isCE(q){ return (EX[q.exam]||{}).formato==="CE"; }

// ---------- filtros ----------
const sel = { exam:$("#fExam"), banca:$("#fBanca"), topic:$("#fTopic"), status:$("#fStatus"), text:$("#fText") };
EXAMS.forEach(e => sel.exam.insertAdjacentHTML("beforeend", `<option value="${esc(e.id)}">${esc(e.banca)} · ${esc(e.orgao)} ${esc(e.ano)}</option>`));
[...new Set(EXAMS.map(e=>e.banca))].forEach(b => sel.banca.insertAdjacentHTML("beforeend", `<option>${esc(b)}</option>`));
TOPICS.forEach(t => sel.topic.insertAdjacentHTML("beforeend", `<option value="${t.id}">${esc(itemLabel(t))}: ${esc(t.title)}</option>`));
document.querySelectorAll("#fArea .chip").forEach(c => {
  c.classList.toggle("on", S.areas.includes(c.dataset.area));
  c.onclick = () => { c.classList.toggle("on"); S.areas = [...document.querySelectorAll("#fArea .chip.on")].map(x=>x.dataset.area); save(); refilter(); };
});
Object.values(sel).forEach(el => el.addEventListener(el.tagName==="INPUT"?"input":"change", refilter));

let list = [], pos = 0, shuffled = false;
function status(q){ const a = S.ans[q.uid]; if (!a) return "new"; const k = keyOf(q); if (!k || k==="X") return "nul"; return a===k ? "right" : "wrong"; }
function refilter(keepPos){
  const t = norm(sel.text.value);
  const cur = list[pos];
  list = QS.filter(q =>
    S.areas.includes(q.area) &&
    (!sel.exam.value || q.exam===sel.exam.value) &&
    (!sel.banca.value || (EX[q.exam]||{}).banca===sel.banca.value) &&
    (!sel.topic.value || q.tid===sel.topic.value) &&
    (!t || norm(q.topic+" "+q.comment).includes(t)) &&
    (!sel.status.value || (sel.status.value==="star" ? S.star[q.uid] : sel.status.value==="rev" ? isDue(q) : status(q)===sel.status.value))
  );
  if (shuffled) list = shuffle(list);
  pos = keepPos && cur ? Math.max(0, list.indexOf(cur)) : 0;
  if (!keepPos && sel.status.value==="") { const firstNew = list.findIndex(q=>!S.ans[q.uid]); if (firstNew>0) pos = firstNew; }
  render();
}
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
$("#shuffleBtn").onclick = () => { shuffled = true; refilter(); };
$("#orderBtn").onclick = () => { shuffled = false; refilter(); };

// ---------- render de uma questão ----------
function studyHtml(q){
  const t = TOPICS.find(x=>x.id===q.tid); if (!t) return "";
  const li = arr => arr.map(x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join("");
  const parts = [];
  const at = (window.ATENCAO||{})[t.id]; if (at) parts.push(`<b>Pontos de atenção:</b><ul>${at.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`);
  if (t.laws.length) parts.push(`<b>Lei:</b><ul>${li(t.laws)}</ul>`);
  if (t.mats.length) parts.push(`<b>Material:</b><ul>${li(t.mats)}</ul>`);
  if (t.videos.length) parts.push(`<b>Vídeos:</b><ul>${li(t.videos.slice(0,3))}</ul>`);
  return `<div class="study"><h4>Edital (${esc(itemLabel(t))}): ${esc(t.title)}</h4>${parts.join("")}</div>`;
}
function render(){
  miniScore();
  $("#count").textContent = list.length ? `Questão ${pos+1} de ${list.length} no filtro · ${Object.keys(S.ans).length} respondidas no total` : "";
  const box = $("#qBox");
  if (!list.length){ box.innerHTML = `<div class="panel empty">Nenhuma questão com esses filtros.</div>`; return; }
  const q = list[pos], e = EX[q.exam] || {};
  const k = keyOf(q), a = S.ans[q.uid], ce = isCE(q);
  const opts = ce ? [["C","Certo"],["E","Errado"]] : ["A","B","C","D","E"].map(x=>[x,x]);
  let verBox = "";
  if (q.keys && typeof q.keys==="object"){
    const vs = Object.keys(q.keys);
    verBox = `<div class="warn">Esta prova tem ${vs.length} versões de gabarito. Qual é a do caderno (veja na capa)?
      <select id="verSel" style="width:auto;margin-left:6px"><option value="">escolher</option>${vs.map(v=>`<option ${S.ver[q.exam]===v?"selected":""}>${esc(v)}</option>`).join("")}</select>
      ${e.notes?`<div class="count" style="margin-top:4px">${esc(e.notes)}</div>`:""}</div>`;
  }
  let res = "";
  if (a){
    if (k==="X") res = `<div class="result nul"><h3>Questão anulada pela banca</h3><p>${esc(q.comment)}</p>${studyHtml(q)}</div>`;
    else if (k){ const ok = a===k;
      res = `<div class="result ${ok?"ok":"bad"}"><h3>${ok?"Acertou":"Errou"}. Gabarito oficial: ${esc(ce?(k==="C"?"Certo":"Errado"):k)}</h3><p>${esc(q.comment)}</p>${studyHtml(q)}</div>`; }
  }
  box.innerHTML = `<article class="panel">
    <div class="q-meta"><span class="badge ${q.area}">${AREA_NAME[q.area]}</span>
      <span>${esc(e.banca)} · ${esc(e.orgao)} ${esc(e.ano)}</span><span>· Questão ${q.n}</span>
      <button class="iconbtn" id="starBtn" title="Marcar para rever" style="margin-left:auto">${S.star[q.uid]?"★":"☆"}</button></div>
    <div class="q-topic">${esc(q.topic)}</div>
    <p class="q-hint">Abra o caderno e resolva a <b>questão ${q.n}</b>${e.cargo?` (${esc(e.cargo)})`:""}.</p>
    <div class="links">
      <a class="btn primary" href="${esc(q.pdf||e.prova_url)}" target="_blank" rel="noopener">📄 Caderno PDF</a>
      ${(q.gab||e.gabarito_url)?`<a class="btn" href="${esc(q.gab||e.gabarito_url)}" target="_blank" rel="noopener">✔ Gabarito oficial</a>`:""}
    </div>
    ${verBox}
    <div class="answers">${opts.map(([v,l])=>{
      let c = "ans"+(ce?" wide":"");
      if (a===v) c += (k && k!=="X" && a!==k) ? " sel-bad" : " sel-ok";
      if (a && k===v) c += " key";
      return `<button class="${c}" data-v="${v}">${l}</button>`; }).join("")}
      ${k==="X"&&!a?`<button class="btn" data-v="?">Ver comentário (anulada)</button>`:""}
    </div>
    ${res}
    <div class="note"><textarea id="noteTxt" placeholder="Sua anotação sobre esta questão (fica salva)">${esc(S.note[q.uid]||"")}</textarea></div>
    <div class="nav-q"><button class="btn" id="prevBtn" ${pos===0?"disabled":""}>← Anterior</button>
      ${a?`<button class="btn" id="redoBtn">Refazer</button>`:""}
      <button class="btn primary" id="nextBtn" ${pos>=list.length-1?"disabled":""}>Próxima →</button></div>
  </article>`;
  box.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
    if (q.keys && !S.ver[q.exam]) { alertVer(); return; }
    S.ans[q.uid] = b.dataset.v; S.when = S.when||{}; S.when[q.uid] = Date.now(); schedule(q); save(); render();
  });
  const vs = $("#verSel"); if (vs) vs.onchange = () => { S.ver[q.exam] = vs.value; save(); render(); };
  $("#starBtn").onclick = () => { if (S.star[q.uid]) delete S.star[q.uid]; else S.star[q.uid]=1; save(); render(); };
  $("#noteTxt").onchange = ev => { const v = ev.target.value.trim(); if (v) S.note[q.uid]=v; else delete S.note[q.uid]; save(); };
  $("#prevBtn").onclick = () => { pos--; render(); scrollTo({top:0}); };
  $("#nextBtn").onclick = () => { pos++; render(); scrollTo({top:0}); };
  const r = $("#redoBtn"); if (r) r.onclick = () => { delete S.ans[q.uid]; save(); render(); };
}
function alertVer(){ const w = document.querySelector(".warn"); if (w){ w.style.outline="2px solid var(--warn)"; w.scrollIntoView({behavior:"smooth",block:"center"}); } }

document.addEventListener("keydown", ev => {
  if ($("#tab-questoes").classList.contains("hidden") || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (ev.key==="ArrowRight" && pos<list.length-1){ pos++; render(); }
  if (ev.key==="ArrowLeft" && pos>0){ pos--; render(); }
  const k = ev.key.toUpperCase(); const b = document.querySelector(`#qBox [data-v="${k}"]`); if (b && "ABCDE".includes(k)) b.click();
});

// ---------- abas ----------
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => showTab(b.dataset.tab));
function showTab(id){
  document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("on", x.dataset.tab===id));
  document.querySelectorAll("main > section").forEach(s=>s.classList.toggle("hidden", s.id!=="tab-"+id));
  if (id==="desempenho") renderStats();
  if (id==="inicio") renderHome();
  if (id==="plano") renderPlan();
  if (id==="iff") renderIff();
  if (id==="questoes") refilter(true);
  scrollTo({top:0});
}


// ---------- revisão espaçada ----------
const DAY = 86400000, STEPS = [1,3,7,15,30];
function dayStart(t){ const d=new Date(t); d.setHours(0,0,0,0); return d.getTime(); }
function schedule(q){
  S.rev = S.rev||{}; const k = keyOf(q); if (!k || k==="X") return;
  const r = S.rev[q.uid], ok = S.ans[q.uid]===k;
  if (!ok) S.rev[q.uid] = {st:0, due: dayStart(Date.now()) + STEPS[0]*DAY};
  else if (r){ const st=r.st+1; if (st>=STEPS.length) delete S.rev[q.uid]; else S.rev[q.uid] = {st, due: dayStart(Date.now()) + STEPS[st]*DAY}; }
}
function isDue(q){ const r=(S.rev||{})[q.uid]; return !!r && r.due <= Date.now(); }
function dueList(){ return QS.filter(isDue); }
function startReview(){
  // reabre as questões vencidas para responder de novo
  dueList().forEach(q=>{ delete S.ans[q.uid]; }); save();
  sel.status.value="new"; sel.topic.value=""; sel.exam.value=""; sel.banca.value=""; sel.text.value="";
  const ids = new Set(dueList().map(q=>q.uid));
  showTab("questoes"); list = QS.filter(q=>ids.has(q.uid)); pos=0; render();
  $("#count").textContent += " · modo revisão";
}

// ---------- início ----------
const fmt = d => new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
function weekNow(){ const t=Date.now(); return (window.PLANO||[]).find(w=> t>=new Date(w.ini+"T00:00:00").getTime() && t<=new Date(w.fim+"T23:59:59").getTime()); }
function renderHome(){
  const days = Math.ceil((new Date(window.PROVA).getTime()-Date.now())/DAY);
  const g=tally(), pj=projected(), due=dueList();
  const wk = weekNow() || (Date.now()<new Date(PLANO[0].ini).getTime()? Object.assign({antes:true},PLANO[0]) : null);
  const T = id => TOPICS.find(t=>t.id===id);
  const today = dayStart(Date.now());
  const datas = (window.DATAS||[]).map(x=>Object.assign({},x,{t:"IF Sudeste: "+x.t})).concat(IFF.datas.map(x=>Object.assign({},x,{t:"IFF: "+x.t}))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map(x=>{ const ini=new Date(x.d+"T00:00:00").getTime(), fim=new Date((x.ate||x.d)+"T23:59:59").getTime();
    const st = Date.now()>fim?"passou": Date.now()>=ini?"agora":"futuro"; const falta=Math.ceil((ini-today)/DAY);
    return `<li class="dt ${st}"><b>${fmt(x.d)}${x.ate?" a "+fmt(x.ate):""}</b> · ${esc(x.t)}<span class="count"> ${st==="agora"?"· ACONTECENDO AGORA":st==="futuro"?`· faltam ${falta} dia${falta>1?"s":""}`:"· encerrado"}</span><div class="count">${esc(x.obs||"")}</div></li>`; }).join("");
  // pontos de atenção do aluno
  const weak = TOPICS.map(t=>({t,o:tally(q=>q.tid===t.id)})).filter(x=>x.t.area!=="FORA" && x.o.n>=3 && pct(x.o.ok,x.o.n)<60).sort((x,y)=>pct(x.o.ok,x.o.n)-pct(y.o.ok,y.o.n)).slice(0,5);
  const never = ["e2","e25","e20","e16","leg6c","leg6b","leg5i","leg6e"].map(T).filter(t=>t && tally(q=>q.tid===t.id).n===0).slice(0,4);
  const att = [];
  if (pj.cov && pj.nota<60) att.push(`Sua nota projetada (${pj.nota}) está abaixo do mínimo de 60.`);
  ["LP","LEG","ESP"].forEach(a=>{ const t=pj.det[a]; if (t.n>=5 && pct(t.ok,t.n)<50) att.push(`${AREA_NAME[a]} abaixo de 50% de acerto.`); });
  weak.forEach(x=>att.push(`<a href="#" data-train4="${x.t.id}">${esc(x.t.title)}</a>: ${pct(x.o.ok,x.o.n)}% em ${x.o.n}`));
  never.forEach(t=>att.push(`Ainda não treinou: <a href="#" data-train4="${t.id}">${esc(t.title)}</a> (cai muito)`));
  if (due.length) att.push(`${due.length} questão(ões) errada(s) esperando revisão.`);
  const wkHtml = wk ? `<div class="wk"><div class="count">${wk.antes?"Começa em "+fmt(wk.ini):`Semana ${wk.s} de ${PLANO.length} · ${fmt(wk.ini)} a ${fmt(wk.fim)}`}</div>
      <p>${wk.iffOnly?`<b>Foco:</b> ${esc(wk.esp)}<br><b>Também:</b> ${esc(wk.leg)}`:`<b>Específicos (4 h):</b> ${esc(wk.esp)}<br><b>Legislação (2 h):</b> ${esc(wk.leg)}`}</p>
      ${iffWeekHtml(wk.s)}
      <div class="row">${wk.itens.map(id=>{const t=T(id);const n=QS.filter(q=>q.tid===id).length;return t&&n?`<button class="btn sm" data-train4="${id}">${esc(t.title.split(":")[0].slice(0,42))} (${n})</button>`:"";}).join("")}
      ${wk.sim?`<button class="btn sm primary" data-sim="${wk.sim}">Fazer o simulado</button>`:""}</div></div>`
    : `<p class="count">O plano terminou. Use revisões e pontos fracos.</p>`;
  $("#homeBox").innerHTML = `
    <div class="panel hero"><div><span class="count">Faltam</span><b class="big">${days>0?days:0}</b><span class="count">dias para a prova do IF Sudeste (21/03/2027)</span><span class="count" style="display:block;margin-top:4px">IFF: <b>${Math.max(0,Math.ceil((new Date(IFF.prova).getTime()-Date.now())/DAY))}</b> dias (04/04/2027)</span></div>
      <div class="kpis"><div><b>${g.n}</b><span>respondidas</span></div><div><b>${g.n?pct(g.ok,g.n)+"%":"–"}</b><span>acerto</span></div><div><b>${pj.cov?pj.nota:"–"}</b><span>nota projetada</span></div></div></div>
    <div class="panel"><h3 class="h3">Revisões de hoje</h3>${due.length?`<p>Você tem <b>${due.length}</b> questão(ões) para refazer hoje. Elas voltam depois de 1, 3, 7, 15 e 30 dias enquanto você acertar.</p><button class="btn primary" id="revBtn">Começar revisão</button>`:`<p class="count">Nada para revisar hoje. Questões que você errar voltam aqui no dia seguinte.</p>`}</div>
    <div class="panel"><h3 class="h3">Plano desta semana</h3>${wkHtml}</div>
    <div class="panel"><h3 class="h3">Pontos de atenção</h3>${att.length?`<ul class="atn">${att.map(x=>`<li>${x}</li>`).join("")}</ul>`:`<p class="count">Responda algumas questões para eu apontar onde reforçar.</p>`}</div>
    <div class="panel"><h3 class="h3">Datas e lembretes</h3><ul class="dts">${datas}</ul>
      <div class="row"><button class="btn" id="icsBtn">📅 Pôr as datas e o plano na minha agenda</button></div>
      <p class="count">Baixa um arquivo .ics que abre no Google Agenda, no Outlook e no celular, com lembretes de cada data e um lembrete por semana do plano.</p></div>
    <div class="panel"><button class="btn primary" id="goBtn">Continuar respondendo →</button></div>`;
  const rb=$("#revBtn"); if(rb) rb.onclick=startReview;
  $("#goBtn").onclick=()=>showTab("questoes");
  $("#icsBtn").onclick=downloadIcs;
  document.querySelectorAll("[data-train4]").forEach(b=>b.onclick=ev=>{ev.preventDefault();trainTopic(b.dataset.train4);});
  document.querySelectorAll("[data-sim]").forEach(b=>b.onclick=()=>startSim(b.dataset.sim));
  document.querySelectorAll("#homeBox [data-iff]").forEach(b=>b.onclick=()=>trainIff(+b.dataset.iff));
}
function startSim(examId){
  sel.exam.value=examId; sel.topic.value=""; sel.banca.value=""; sel.status.value=""; sel.text.value="";
  S.areas=["LP","LEG","ESP","GP"]; document.querySelectorAll("#fArea .chip").forEach(c=>c.classList.toggle("on",S.areas.includes(c.dataset.area))); save();
  shuffled=false; showTab("questoes"); refilter();
}

// ---------- plano ----------
function renderPlan(){
  S.done = S.done||{}; const cur = weekNow();
  $("#planBox").innerHTML = `<table><tr><th></th><th>Semana</th><th>Específicos (4 h)</th><th>Legislação (2 h)</th><th>IFF (+1 h)</th></tr>`+
    PLANO.map(w=>{ const its=w.itens.filter(id=>QS.some(q=>q.tid===id)); const o=tally(q=>w.itens.includes(q.tid));
      return `<tr class="${cur&&cur.s===w.s?"cur":""}"><td><input type="checkbox" data-wk="${w.s}" ${S.done[w.s]?"checked":""} aria-label="Semana ${w.s} feita"></td>
      <td class="num"><b>${w.s}</b><br><span class="count">${fmt(w.ini)}–${fmt(w.fim)}</span></td>
      <td>${esc(w.esp)}${w.sim?` <button class="btn sm primary" data-sim="${w.sim}">Simulado</button>`:""}</td><td>${esc(w.leg)}</td><td>${iffItemsOf(w.s).map(it=>`<a href="#" data-iffgo="${it.n}" title="${esc(it.t)}">${it.n}</a>`).join(", ")||(w.iffOnly?"tudo":"")}</td></tr>
      ${its.length?`<tr class="${cur&&cur.s===w.s?"cur":""}"><td></td><td></td><td colspan="3"><div class="row">${its.map(id=>`<button class="btn sm" data-train5="${id}">${esc(TOPICS.find(t=>t.id===id).title.split(":")[0].slice(0,40))}</button>`).join("")}<span class="count">${o.n?`${pct(o.ok,o.n)}% em ${o.n}`:""}</span></div></td></tr>`:""}`; }).join("")+`</table>`;
  document.querySelectorAll("[data-wk]").forEach(c=>c.onchange=()=>{ if(c.checked) S.done[c.dataset.wk]=1; else delete S.done[c.dataset.wk]; save(); });
  document.querySelectorAll("[data-train5]").forEach(b=>b.onclick=()=>trainTopic(b.dataset.train5));
  document.querySelectorAll("#planBox [data-sim]").forEach(b=>b.onclick=()=>startSim(b.dataset.sim));
  document.querySelectorAll("[data-iffgo]").forEach(a=>a.onclick=ev=>{ev.preventDefault();showTab("iff");const el=document.getElementById("iff-"+a.dataset.iffgo);if(el){el.scrollIntoView({block:"center"});el.classList.add("cur");}});
}

// ---------- agenda (.ics) ----------
function downloadIcs(){
  const d8 = s => s.replace(/-/g,""), nx = s => { const d=new Date(s+"T12:00:00"); d.setDate(d.getDate()+1); return d.toISOString().slice(0,10).replace(/-/g,""); };
  const stamp = new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ev = (uid, ini, fim, title, desc, alarmDays) => ["BEGIN:VEVENT",`UID:${uid}@tae-banco`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${d8(ini)}`,`DTEND;VALUE=DATE:${nx(fim)}`,
    `SUMMARY:${title}`,`DESCRIPTION:${desc.replace(/,/g,"\\,")}`,
    ...(alarmDays.flatMap(n=>["BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${title}`,`TRIGGER:-P${n}D`,"END:VALARM"])),"END:VEVENT"];
  let L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//tae-banco//PT","CALSCALE:GREGORIAN"];
  DATAS.forEach((x,i)=>{ L=L.concat(ev("data"+i, x.d, x.ate||x.d, "TAE IF Sudeste: "+x.t, x.obs||"", [1,3])); });
  IFF.datas.forEach((x,i)=>{ L=L.concat(ev("iff"+i, x.d, x.ate||x.d, "IFF Analista em Educação: "+x.t, x.obs||"", [1,3])); });
  PLANO.forEach(w=>{ L=L.concat(ev("sem"+w.s, w.ini, w.ini, `Estudo TAE semana ${w.s}`, `Específicos: ${w.esp}. Legislação: ${w.leg}.${iffItemsOf(w.s).length?" IFF itens "+iffItemsOf(w.s).map(i=>i.n).join(", ")+".":""}`, [0])); });
  L.push("END:VCALENDAR");
  const blob=new Blob([L.join("\r\n")],{type:"text/calendar"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="concursos-if-sudeste-e-iff.ics"; a.click();
}

// ---------- temas ----------
function renderTopics(){
  const li = arr => arr.map(x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join("");
  $("#topicsBox").innerHTML = AREAS.map(ar => `<h2 style="font-size:1rem;margin:18px 0 8px">${AREA_NAME[ar]}</h2>` +
    TOPICS.filter(t=>t.area===ar).slice().sort((x,y)=>parseInt(x.item)-parseInt(y.item)).map(t => { const n = QS.filter(q=>q.tid===t.id).length; return `<div class="panel topic">
      <div class="row" style="justify-content:space-between"><h3>${t.item?`<span class="count">Item ${esc(t.item)} · </span>`:""}${esc(t.title)}</h3>
      ${n?`<button class="btn" data-train="${t.id}">Treinar (${n})</button>`:""}</div>
      ${t.resumo?`<p>${esc(t.resumo)}</p>`:""}${n?"":`<p>Nenhuma questão do banco caiu neste item ainda.</p>`}
      ${(window.ATENCAO||{})[t.id]?`<div class="lab">Pontos de atenção</div><ul class="atn">${window.ATENCAO[t.id].map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
      ${t.laws.length?`<div class="lab">Lei oficial</div><ul>${li(t.laws)}</ul>`:""}
      ${t.mats.length?`<div class="lab">Material gratuito</div><ul>${li(t.mats)}</ul>`:""}
      ${t.videos.length?`<div class="lab">Vídeos no YouTube</div><ul>${li(t.videos)}</ul>`:""}
    </div>`; }).join("")).join("");
  document.querySelectorAll("[data-train]").forEach(b => b.onclick = () => {
    const t = TOPICS.find(x=>x.id===b.dataset.train);
    sel.topic.value = t.id; sel.exam.value = ""; sel.banca.value=""; sel.status.value=""; sel.text.value="";
    if (!S.areas.includes(t.area)) { S.areas.push(t.area); document.querySelector(`#fArea [data-area="${t.area}"]`).classList.add("on"); save(); }
    showTab("questoes"); refilter();
  });
}

// ---------- desempenho ----------
function pct(a,b){ return b ? Math.round(100*a/b) : 0; }
const PESO = {LP:{q:10,w:2}, LEG:{q:20,w:1}, ESP:{q:30,w:2}};
function tally(filter){
  const o={n:0,ok:0,bad:0};
  QS.forEach(q=>{ if(filter && !filter(q)) return; const s=status(q); if(s==="right"){o.n++;o.ok++;} else if(s==="wrong"){o.n++;o.bad++;} });
  return o;
}
function projected(){
  let nota=0, cov=true; const det={};
  for (const a of ["LP","LEG","ESP"]){ const t=tally(q=>q.area===a); det[a]=t; if(!t.n) cov=false; nota += (t.n? t.ok/t.n : 0) * PESO[a].q * PESO[a].w; }
  return {nota:Math.round(nota), cov, det};
}
function barHtml(p, cls){ return `<div class="bar"><i style="width:${p}%;${cls||""}"></i></div>`; }
function colorFor(p,n){ if(!n) return "var(--line)"; return p>=70?"var(--ok)":p>=50?"var(--warn)":"var(--bad)"; }
function miniScore(){
  const el=$("#mini"); if(!el) return;
  const g=tally(), pj=projected();
  const today=new Date().toDateString(); let tn=0,tok=0;
  QS.forEach(q=>{ const w=(S.when||{})[q.uid]; if(!w||new Date(w).toDateString()!==today) return; const s=status(q); if(s==="right"){tn++;tok++;} else if(s==="wrong") tn++; });
  el.innerHTML = `<span>Hoje: <b>${tok}/${tn}</b></span><span>Geral: <b>${g.n?pct(g.ok,g.n)+"%":"–"}</b> (${g.ok}/${g.n})</span>`+
    ["LP","LEG","ESP"].map(a=>{const t=pj.det[a];return `<span><i class="dot" style="background:var(--${a})"></i>${AREA_NAME[a]} <b>${t.n?pct(t.ok,t.n)+"%":"–"}</b></span>`}).join("")+
    `<span>Nota projetada: <b>${pj.cov?pj.nota:"–"}</b>/100</span>`;
}
function renderStats(){
  const g=tally(), pj=projected();
  const ok60 = pj.nota>=60;
  $("#projBox").innerHTML = `<div class="proj">
      <div><span class="count">Nota projetada no IF Sudeste MG</span><b class="big" style="color:${pj.cov?(ok60?"var(--ok)":"var(--bad)"):"var(--muted)"}">${pj.cov?pj.nota:"–"}<small>/100</small></b>
      <span class="count">${pj.cov?(ok60?"Acima do mínimo de 60 pontos.":"Abaixo do mínimo de 60 pontos."):"Responda ao menos uma questão de cada parte para calcular."}</span></div>
      <div class="gauge">${barHtml(pj.nota, "background:"+(ok60?"var(--ok)":"var(--bad)"))}<div class="mark" title="mínimo 60"></div></div>
      <p class="count" style="margin:6px 0 0">Cálculo: seu % de acerto em cada parte × pontos da parte na prova (Português 20, Legislação 20, Específicos 60). Questões fora do edital não entram.</p></div>`;
  const card=(lab,o,color)=>{const p=pct(o.ok,o.n);return `<div class="stat" style="border-top:3px solid ${color}"><span>${lab}</span><b>${o.n?p+"%":"–"}</b>
     <span>${o.ok} certas · ${o.bad} erradas · ${o.total} no banco</span>${barHtml(p,"background:"+colorFor(p,o.n))}</div>`;};
  const areaT=a=>Object.assign(tally(q=>q.area===a),{total:QS.filter(q=>q.area===a).length});
  $("#statsBox").innerHTML = card("Geral (no edital)", Object.assign(tally(q=>q.area!=="FORA"),{total:QS.filter(q=>q.area!=="FORA").length}), "var(--brand)") +
    AREAS.map(a=>card(AREA_NAME[a], areaT(a), `var(--${a})`)).join("");
  // evolução: blocos de 10 respostas em ordem cronológica
  const hist = QS.filter(q=>["right","wrong"].includes(status(q))).map(q=>({w:(S.when||{})[q.uid]||0, ok:status(q)==="right"})).sort((x,y)=>x.w-y.w);
  const blocks=[]; for(let i=0;i<hist.length;i+=10){ const b=hist.slice(i,i+10); blocks.push({p:pct(b.filter(x=>x.ok).length,b.length), n:b.length}); }
  $("#evoBox").innerHTML = blocks.length ? `<div class="evo">${blocks.slice(-24).map((b,i)=>`<div class="col" title="Bloco ${i+1}: ${b.p}% em ${b.n} questões"><i style="height:${Math.max(b.p,3)}%;background:${colorFor(b.p,b.n)}"></i><span>${b.p}</span></div>`).join("")}</div>
     <p class="count">Cada barra é um bloco de 10 respostas, da mais antiga à mais recente.</p>` : `<p class="count">Responda algumas questões para ver sua evolução.</p>`;
  // por item do edital
  const rowsFor = ar => TOPICS.filter(t=>t.area===ar).slice().sort((x,y)=>parseInt(x.item)-parseInt(y.item)).map(t=>{
    const qs=QS.filter(q=>q.tid===t.id); if(!qs.length) return "";
    const o=tally(q=>q.tid===t.id), p=pct(o.ok,o.n);
    return `<tr><td>${t.item?`<span class="count">Item ${esc(t.item)}</span><br>`:""}${esc(t.title)}</td><td class="num">${o.n}/${qs.length}</td>
      <td style="min-width:110px"><b style="color:${colorFor(p,o.n)}">${o.n?p+"%":"–"}</b>${barHtml(p,"background:"+colorFor(p,o.n))}</td>
      <td><button class="btn sm" data-train2="${t.id}">Treinar</button></td></tr>`; }).join("");
  $("#topicStats").innerHTML = AREAS.map(ar=>`<tr><th colspan="4" class="sect" style="border-left:4px solid var(--${ar})">${AREA_NAME[ar]}</th></tr><tr><th>Item do edital</th><th>Feitas</th><th>Acerto</th><th></th></tr>${rowsFor(ar)}`).join("");
  document.querySelectorAll("[data-train2]").forEach(b=>b.onclick=()=>trainTopic(b.dataset.train2));
  // pontos fracos
  const weak = TOPICS.map(t=>({t,o:tally(q=>q.tid===t.id)})).filter(x=>x.t.area!=="FORA" && x.o.n>=3 && pct(x.o.ok,x.o.n)<60).sort((x,y)=>pct(x.o.ok,x.o.n)-pct(y.o.ok,y.o.n));
  $("#weakBox").innerHTML = weak.length ? `<ul>${weak.map(x=>`<li><b>${esc(itemLabel(x.t))}</b>: ${esc(x.t.title)} · ${pct(x.o.ok,x.o.n)}% em ${x.o.n} <button class="btn sm" data-train3="${x.t.id}">Treinar</button></li>`).join("")}</ul>`
    : `<p class="count">Nenhum item com menos de 60% (contando itens com 3 ou mais questões feitas).</p>`;
  document.querySelectorAll("[data-train3]").forEach(b=>b.onclick=()=>trainTopic(b.dataset.train3));
  // por prova
  $("#examStats").innerHTML = `<tr><th>Prova</th><th>Feitas</th><th>Acerto</th></tr>`+EXAMS.map(e=>{const o=tally(q=>q.exam===e.id), n=QS.filter(q=>q.exam===e.id).length, p=pct(o.ok,o.n);
    return `<tr><td>${esc(e.banca)} · ${esc(e.orgao)} ${esc(e.ano)}</td><td class="num">${o.n}/${n}</td><td style="min-width:110px"><b style="color:${colorFor(p,o.n)}">${o.n?p+"%":"–"}</b>${barHtml(p,"background:"+colorFor(p,o.n))}</td></tr>`;}).join("");
}
// ---------- IFF ----------
function iffItemsOf(s){ return IFF.itens.filter(it=>it.sem===s); }
function iffQs(n){ return QS.filter(q=>q.iff===n); }
function iffWeekHtml(s){
  const its=iffItemsOf(s); if(!its.length) return "";
  return `<p class="count" style="margin:8px 0 4px"><b>IFF (+1 h):</b> itens ${its.map(i=>i.n).join(", ")} do Anexo III</p><div class="row">${its.map(it=>{const n=iffQs(it.n).length;return `<button class="btn sm" data-iff="${it.n}" title="${esc(it.t)}">Item ${it.n}${n?` (${n})`:""}</button>`;}).join("")}</div>`;
}
function trainIff(n){
  sel.topic.value=""; sel.exam.value=""; sel.banca.value=""; sel.status.value=""; sel.text.value="";
  const ids=new Set(iffQs(n).map(q=>q.uid));
  showTab("questoes"); list=QS.filter(q=>ids.has(q.uid)); pos=0; render();
  $("#count").textContent += ` · IFF item ${n}`;
}
function iffProjected(){
  const lp=tally(q=>q.area==="LP"), leg=tally(q=>q.area==="LEG"), esp=tally(q=>q.iff!=null && q.area!=="LP");
  const cov=lp.n&&leg.n&&esp.n; const nota=Math.round((lp.n?lp.ok/lp.n:0)*30+(leg.n?leg.ok/leg.n:0)*30+(esp.n?esp.ok/esp.n:0)*60);
  return {nota, cov, lp, leg, esp};
}
function renderIff(){
  S.iffDone=S.iffDone||{};
  const days=Math.ceil((new Date(IFF.prova).getTime()-Date.now())/DAY), pj=iffProjected(), ok=pj.nota>=60;
  const T=id=>TOPICS.find(t=>t.id===id);
  const today=dayStart(Date.now());
  const datas=IFF.datas.map(x=>{const ini=new Date(x.d+"T00:00:00").getTime(), fim=new Date((x.ate||x.d)+"T23:59:59").getTime();
    const st=Date.now()>fim?"passou":Date.now()>=ini?"agora":"futuro"; const falta=Math.ceil((ini-today)/DAY);
    return `<li class="dt ${st}"><b>${fmt(x.d)}${x.ate?" a "+fmt(x.ate):""}</b> · ${esc(x.t)}<span class="count"> ${st==="agora"?"· ACONTECENDO AGORA":st==="futuro"?`· faltam ${falta} dia${falta>1?"s":""}`:"· encerrado"}</span><div class="count">${esc(x.obs||"")}</div></li>`;}).join("");
  const rows=IFF.itens.map(it=>{const qs=iffQs(it.n), o=tally(q=>q.iff===it.n), p=pct(o.ok,o.n);
    const rel=(it.rel||[]).map(T).filter(Boolean);
    return `<tr id="iff-${it.n}"><td><input type="checkbox" data-iffdone="${it.n}" ${S.iffDone[it.n]?"checked":""} aria-label="Item ${it.n} estudado"></td>
      <td class="num"><b>${it.n}</b><br><span class="count">sem. ${it.sem}</span></td>
      <td>${esc(it.t)}
        ${(it.laws||[]).length?`<div class="count">Leis e textos: ${it.laws.map(l=>`<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join(" · ")}</div>`:""}
        ${it.foco?`<div class="count" style="margin-top:4px"><b>O que a AOCP cobra:</b> ${esc(it.foco)}</div>`:""}
        ${it.vids.length?`<div class="count">Vídeos: ${it.vids.map(l=>`<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join(" · ")}</div>`:""}
        ${it.mats.length?`<div class="count">Materiais grátis: ${it.mats.map(l=>`<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join(" · ")}</div>`:""}
        ${rel.length?`<div class="count">Já está no estudo do IF Sudeste: ${rel.map(t=>`<a href="#" data-train6="${t.id}">${esc(t.title.split(":")[0].slice(0,48))}</a>`).join(" · ")}</div>`:""}</td>
      <td class="num">${qs.length?`${o.n}/${qs.length}<br><b style="color:${colorFor(p,o.n)}">${o.n?p+"%":"–"}</b>`:`<span class="count">0</span>`}</td>
      <td>${qs.length?`<button class="btn sm" data-iff="${it.n}">Treinar</button>`:""}</td></tr>`;}).join("");
  const gp=QS.filter(q=>q.area==="GP").length, nI=QS.filter(q=>q.iff!=null).length;
  $("#iffBox").innerHTML=`
    <div class="panel hero"><div><span class="count">Faltam</span><b class="big">${days>0?days:0}</b><span class="count">dias para a prova do IFF (04/04/2027, tarde)</span></div>
      <div class="kpis"><div><b>${nI}</b><span>questões ligadas ao Anexo III</span></div><div><b>${pj.esp.n?pct(pj.esp.ok,pj.esp.n)+"%":"–"}</b><span>acerto nos itens</span></div><div><b style="color:${pj.cov?(ok?"var(--ok)":"var(--bad)"):"inherit"}">${pj.cov?pj.nota:"–"}</b><span>nota projetada /120</span></div></div></div>
    <div class="panel"><p style="margin:0"><b>Cargo 402, Analista em Educação – Gestão Pública</b> (19 vagas, graduação em qualquer área). Prova AOCP: Português 15, Legislação 15 e Específicos 30, todas com peso 2; passa com 60 de 120. O TAE (411) é no mesmo turno, então só dá para fazer um dos dois.</p>
      <p class="count" style="margin:6px 0 0">Nota projetada: seu % em Português × 30 + Legislação × 30 + questões ligadas aos itens do Anexo III × 60. O conteúdo de Português e Legislação do IFF ainda não foi conferido no edital; por enquanto vale o das outras provas.</p></div>
    <div class="panel"><h3 class="h3">Datas do IFF</h3><ul class="dts">${datas}</ul></div>
    <div class="panel tscroll"><h3 class="h3">Os 34 itens dos Conhecimentos Específicos</h3>
      <p class="count">Marque o item quando estudar. "sem." é a semana do plano em que ele entra. ${gp?`${gp} questões de provas AOCP de Administrador estão na área Gestão Pública.`:"As questões AOCP de Administrador ainda estão sendo incluídas."}</p>
      <table><tr><th></th><th>Item</th><th>Conteúdo e onde estudar</th><th>Feitas / acerto</th><th></th></tr>${rows}</table></div>`;
  document.querySelectorAll("[data-iffdone]").forEach(c=>c.onchange=()=>{ if(c.checked) S.iffDone[c.dataset.iffdone]=1; else delete S.iffDone[c.dataset.iffdone]; save(); });
  document.querySelectorAll("#iffBox [data-iff]").forEach(b=>b.onclick=()=>trainIff(+b.dataset.iff));
  document.querySelectorAll("[data-train6]").forEach(a=>a.onclick=ev=>{ev.preventDefault();trainTopic(a.dataset.train6);});
}
function trainTopic(id){
  const t = TOPICS.find(x=>x.id===id);
  sel.topic.value = t.id; sel.exam.value = ""; sel.banca.value=""; sel.status.value=""; sel.text.value="";
  if (!S.areas.includes(t.area)) { S.areas.push(t.area); document.querySelector(`#fArea [data-area="${t.area}"]`).classList.add("on"); save(); }
  showTab("questoes"); refilter();
}
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(S,null,1)], {type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "progresso-tae.json"; a.click();
};
$("#importFile").onchange = ev => { const f = ev.target.files[0]; if (!f) return; f.text().then(t => { try { S = Object.assign(S, JSON.parse(t)); save(); renderStats(); refilter(true); } catch(e){} }); };
$("#resetBtn").onclick = () => { if (confirm("Apagar todas as respostas, marcações e anotações?")) { S.ans={}; S.star={}; S.note={}; save(); renderStats(); refilter(); } };

// ---------- provas ----------
$("#examsTable").innerHTML = `<tr><th>Prova</th><th>Questões</th><th>Fonte</th></tr>` + EXAMS.map(e => {
  const n = QS.filter(q=>q.exam===e.id).length, nul = QS.filter(q=>q.exam===e.id && q.key==="X").length;
  return `<tr><td><b>${esc(e.banca)}</b> · ${esc(e.orgao)} ${esc(e.ano)}<div class="count">${esc(e.cargo||"")}${e.secoes?" · "+esc(e.secoes):""}</div>${e.notes?`<div class="count">${esc(e.notes)}</div>`:""}</td>
  <td>${n}${nul?` <span class="count">(${nul} anul.)</span>`:""}</td>
  <td><a href="${esc(e.prova_url)}" target="_blank" rel="noopener">caderno</a>${e.gabarito_url?` · <a href="${esc(e.gabarito_url)}" target="_blank" rel="noopener">gabarito</a>`:""}</td></tr>`; }).join("");

renderTopics();
refilter();
showTab("inicio");
})();
