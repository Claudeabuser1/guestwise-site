(() => {
'use strict';
const MARK = 'assets/gw-mark-orange.svg';
const Q = new URLSearchParams(location.search);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const say = (m) => { $('#live').textContent = m; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FILM = Q.has('film');

// ---------- state ----------
const S = { key: T[Q.get('biz')] ? Q.get('biz') : 'kafe', tab: 'idag', rtab: 'wait', sel: 0, auto: false, chat: [], done: new Set(), typed: new Set() };
function reset(key) {
  S.key = key; S.reviews = T[key].reviews.map((r) => ({ ...r })); S.sel = 0; S.chat = []; S.done = new Set(); S.typed = new Set(); S.auto = false;
  S.plan = agentPlan(T[key], T[key].name);
}
reset(S.key);
const D = () => T[S.key];
const st = () => stats0(D(), S.reviews);
const fill = (s) => s.replace(/\{name\}/g, D().name);
const stars = (n) => '★'.repeat(n) + '<s>' + '★'.repeat(5 - n) + '</s>';
const ago = (d) => d === 0 ? 'I dag' : d === 1 ? 'I går' : d + ' dagar sedan';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

// ---------- shell ----------
const TABS = [['idag', 'Idag'], ['rev', 'Recensioner'], ['ins', 'Insikter'], ['chat', 'Rådgivare'], ['mkt', 'Marknad']];
const ICON = {
  idag: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  rev: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  ins: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  mkt: '<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M18 9a4 4 0 0 1 0 6"/>'
};
const waitingCount = () => S.reviews.filter((r) => !r.pub).length;
function shell() {
  const w = waitingCount();
  const badge = (k, cls) => k === 'rev' && w ? `<span class="${cls} num">${w}<span class="sr"> väntar</span></span>` : '';
  $('#links').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${l}${badge(k, 'n')}</a>`).join('');
  $('#tabbar').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" ${S.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}${badge(k, 'n')}</a>`).join('');
  $('#biz').innerHTML = Object.entries(T).map(([k, d]) => `<option value="${k}" ${k === S.key ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
  $('#me').textContent = D().owner[0];
  document.title = `Guestwise · ${TABS.find((t) => t[0] === S.tab)[1]}`;
}
function go(tab, focus) {
  S.tab = TABS.some((t) => t[0] === tab) ? tab : 'idag';
  shell(); VIEWS[S.tab]();
  if (!FILM) scrollTo(0, 0);
  if (focus) $('#main').focus({ preventScroll: true });
}
addEventListener('hashchange', () => go(location.hash.slice(1), true));
$('#biz').addEventListener('change', (e) => { reset(e.target.value); go(S.tab); say(`Visar ${D().name}`); });
$('#theme').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t); try { localStorage.setItem('gw-theme', t); } catch (e) {}
});
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $('#theme').setAttribute('aria-label', t === 'dark' ? 'Byt till ljust tema' : 'Byt till mörkt tema');
  $('meta[name="theme-color"]').content = t === 'dark' ? '#0e0d0c' : '#fbfaf7';
}
setTheme(document.documentElement.dataset.theme);
addEventListener('scroll', () => $('.bar').classList.toggle('scrolled', scrollY > 4), { passive: true });

function toast(m) {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); say(m);
  if (!FILM) setTimeout(() => t.remove(), 2400);
  return t;
}

// typewriter (live mode only; film mode drives text from time)
function type(el, text, done, delay = 0) {
  if (reduced || FILM) { el.textContent = text; done && done(); return; }
  el.classList.add('caret'); el.textContent = '';
  let i = 0;
  setTimeout(function tick() {
    if (!el.isConnected) return;
    i = Math.min(text.length, i + 3); el.textContent = text.slice(0, i);
    if (i < text.length) setTimeout(tick, 18); else { el.classList.remove('caret'); done && done(); }
  }, delay + 300);
}

// ---------- shared blocks ----------
function agentCard(opts = {}) {
  const p = S.plan;
  return `<section class="card agent" aria-labelledby="ag-h">
    <div class="ch"><h2 id="ag-h">Guestwise jobbar</h2><span class="live-dot"><i aria-hidden="true"></i><span data-agent-status>Klar 06:14 · nästa pass 12:00</span></span></div>
    <ol class="tasks">${p.tasks.map((t, i) => `<li class="task ${t.wait ? 'wait' : ''}" data-task="${i}">
      <span class="mk" data-mk>${t.wait ? '<b aria-hidden="true"></b>' : CHECK}</span>
      <strong>${esc(t.name)}</strong><span class="t num" data-tt>${t.at}</span>
      <span class="st" data-st>${esc(t.result)}</span>
      <span class="tr" aria-hidden="true"><i data-tr style="transform:scaleX(1)"></i></span>
    </li>`).join('')}</ol>
    ${opts.log === false ? '' : `<ol class="log num" aria-label="Logg i dag">${p.log.slice().reverse().slice(0, opts.logRows || 4).map(([t, x]) => `<li data-log><span>${t}</span><span>${esc(x)}</span></li>`).join('')}</ol>`}
  </section>`;
}
function reviewBlock(r, i, { full = true } = {}) {
  const pub = r.pub;
  return `<article class="rev" data-rev="${i}">
    <div class="rh"><span class="av" aria-hidden="true">${esc(r.n[0])}</span><div class="who"><strong>${esc(r.n)}</strong><span class="stars" aria-label="${r.s} av 5 stjärnor">${stars(r.s)}</span></div><span class="when">${ago(r.d)}</span></div>
    <p>${esc(r.t)}</p>
    ${full ? `<div class="reply" data-reply><small><img src="${MARK}" alt="" width="10" height="13">${pub ? 'Ert svar' : 'Svar skrivet av Guestwise'}</small><span data-txt>${pub ? esc(r.r) : ''}</span></div>
    <div class="acts" data-acts>${pub ? `<span class="done">${CHECK}Publicerat på Google</span>` : `<button class="btn" type="button" data-ok>Godkänn och publicera</button><button class="btn out" type="button" data-edit>Ändra</button>`}</div>` : ''}
  </article>`;
}
function wireReview(el, r) {
  if (r.pub) return;
  const txt = $('[data-txt]', el), acts = $('[data-acts]', el), box = $('[data-reply]', el);
  const key = S.key + r.n;
  if (S.typed.has(key)) txt.textContent = r.r;
  else { acts.style.visibility = 'hidden'; type(txt, r.r, () => { acts.style.visibility = ''; S.typed.add(key); }); }
  $('[data-edit]', el).addEventListener('click', (e) => {
    const editing = box.getAttribute('contenteditable') === 'true';
    if (editing) { box.removeAttribute('contenteditable'); r.r = txt.textContent; e.currentTarget.textContent = 'Ändra'; }
    else { box.setAttribute('contenteditable', 'true'); e.currentTarget.textContent = 'Spara'; txt.focus(); const s = getSelection(); s.selectAllChildren(txt); s.collapseToEnd(); }
  });
  $('[data-ok]', el).addEventListener('click', () => publish(r, box, txt));
}
function publish(r, box, txt) {
  if (box && box.getAttribute('contenteditable') === 'true') r.r = txt.textContent;
  r.pub = true; r.mine = true;
  toast('Publicerat på Google');
  const next = S.reviews.findIndex((x) => !x.pub);
  if (next >= 0) S.sel = next;
  go(S.tab);
}
function race(rows, mx) {
  return `<div class="race num">${rows.map((r) => `<div class="r ${r[2] ? 'me' : ''}" data-race><span>${esc(r[0])}</span><span data-rn>${r[1]}</span><span class="tk" aria-hidden="true"><i data-rf style="width:${(r[1] / mx * 100).toFixed(1)}%"></i></span></div>`).join('')}</div>`;
}
function raceRows() {
  const s = st();
  const rows = [...D().neighbours, [D().name, s.n, true]].sort((a, b) => b[1] - a[1]);
  return { rows, mx: rows[0][1] };
}

// ---------- Idag ----------
function idag() {
  const s = st(), d = D(), w = S.reviews.filter((r) => !r.pub);
  const items = [
    ...w.map((r) => ({ go: 'rev', sel: S.reviews.indexOf(r), t: `Svar till ${r.n}`, sub: `${r.s} ★ · ${r.t}` })),
    S.done.has('post') ? null : { go: 'mkt', t: 'Instagram-inlägg', sub: `Gjort av ${d.quoteBy}s femstjärniga recension` },
    S.done.has('mail') ? null : { go: 'mkt', t: `Nyhetsbrev till ${SUBSCRIBERS} ${d.guest}`, sub: d.mailSubj }
  ].filter(Boolean);
  const blipps = WEEKS.reduce((a, x) => a + x[1], 0), mxw = Math.max(...WEEKS.map((x) => x[1]));
  const { rows, mx } = raceRows();
  const first = w[0];
  $('#main').innerHTML = `
  <div class="title"><div><h1>Idag</h1><p>${items.length ? `Guestwise har jobbat sedan 06:00. <b><span class="num" data-wcount>${items.length}</span> saker väntar på ditt ok.</b>` : 'Allt är klart för idag.'}</p></div>
    ${first ? `<a class="btn lg" href="#rev">Gå igenom svaren</a>` : ''}</div>
  <div class="grid">
    <div class="s7 stack">
      ${first ? `<section class="card" aria-labelledby="w-h"><div class="ch"><h2 id="w-h">Väntar på dig</h2><span class="meta num">${items.length} st</span></div>
        <div id="hero-rev">${reviewBlock(first, S.reviews.indexOf(first))}</div>
        <ul class="wl" style="margin-top:12px">${items.slice(1).map((x) => `<li><button class="row-btn" type="button" data-go="${x.go}" ${x.sel != null ? `data-sel="${x.sel}"` : ''}><span>${esc(x.t)}<small>${esc(x.sub)}</small></span>${CHEV}</button></li>`).join('')}</ul>
      </section>` : `<section class="card"><div class="ch"><h2>Väntar på dig</h2><span class="meta">0 st</span></div><p>Inget väntar. Alla svar är publicerade.</p></section>`}
      <section class="card kpis num" aria-label="Nyckeltal">
        <div><small>Betyg</small><b>${s.avg}<i>★</i></b><em>${s.n} recensioner</em></div>
        <div><small>Nya via kortet</small><b data-k-nfc>${NFC_REVIEWS}</b><em>senaste 4 veckorna</em></div>
        <div><small>Besvarade</small><b><span data-k-rate>${s.rate}</span><i>%</i></b><em><span data-k-rep>${s.replied}</span> av ${s.n}</em></div>
        <div><small>Svarstid</small><b>2<i>min</i></b><em>till färdigt utkast</em></div>
      </section>
    </div>
    <div class="s5 stack">
      ${agentCard()}
      <section class="card" aria-labelledby="nb-h"><div class="ch"><h2 id="nb-h">Ni mot grannarna</h2><a class="meta" href="#ins">Insikter</a></div>
        ${race(rows, mx)}
        <p class="gapline"><b class="num">${s.gap} recensioner till</b>, sen går ni om ${esc(s.next[0])}.</p>
      </section>
      <section class="card" aria-labelledby="nfc-h"><div class="ch"><h2 id="nfc-h">NFC-kortet vid kassan</h2><span class="meta">4 veckor</span></div>
        <p class="big num">${blipps} <i>blipp · ${NFC_REVIEWS} blev recensioner</i></p>
        <div class="colsx num" role="img" aria-label="Blipp per vecka: ${WEEKS.map((x) => x[0] + ' ' + x[1]).join(', ')}">${WEEKS.map((x) => `<div><b>${x[1]}</b><i style="height:${Math.round(x[1] / mxw * 74)}%"></i>${x[0]}</div>`).join('')}</div>
      </section>
    </div>
  </div>`;
  if (first) wireReview($('#hero-rev [data-rev]'), first);
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.sel) S.sel = +b.dataset.sel; location.hash = b.dataset.go; }));
}

// ---------- Recensioner (inbox) ----------
function rev() {
  const w = S.reviews.filter((r) => !r.pub), p = S.reviews.filter((r) => r.pub);
  const list = S.rtab === 'wait' ? w : p;
  if (!list.includes(S.reviews[S.sel])) S.sel = list.length ? S.reviews.indexOf(list[0]) : -1;
  const cur = S.reviews[S.sel];
  $('#main').innerHTML = `
  <div class="title"><div><h1>Recensioner</h1><p>Guestwise skriver ett svar så fort någon skriver på Google. Du läser och godkänner.</p></div></div>
  <div class="grid">
    <div class="s5 stack">
      <div class="seg" role="group" aria-label="Filter">
        <button type="button" data-r="wait" aria-pressed="${S.rtab === 'wait'}">Väntar <span class="num">${w.length}</span></button>
        <button type="button" data-r="pub" aria-pressed="${S.rtab === 'pub'}">Publicerade <span class="num">${p.length}</span></button>
      </div>
      <section class="card toggle"><span>Publicera 4 och 5 stjärnor själv<small>Svar på sämre betyg väntar alltid på dig</small></span><button class="switch" type="button" role="switch" aria-checked="${S.auto}" aria-label="Publicera 4 och 5 stjärnor automatiskt"></button></section>
      <section class="card only-desk" style="padding:8px" aria-label="${S.rtab === 'wait' ? 'Väntar' : 'Publicerade'}">
        ${list.length ? `<ul class="ilist">${list.map((r) => { const i = S.reviews.indexOf(r); return `<li><button type="button" data-pick="${i}" aria-current="${i === S.sel}"><span class="av" aria-hidden="true">${esc(r.n[0])}</span><span><strong>${esc(r.n)}</strong> <span class="stars" aria-label="${r.s} av 5">${stars(r.s)}</span></span><span class="when">${ago(r.d)}</span><span class="sn">${esc(r.t)}</span></button></li>`; }).join('')}</ul>`
          : `<p style="padding:12px">${S.rtab === 'wait' ? 'Inget väntar. Alla recensioner har ett svar.' : 'Inga publicerade svar än.'}</p>`}
      </section>
    </div>
    <div class="s7 stack" id="detail">
      ${cur ? `<section class="card only-desk" data-detail>${reviewBlock(cur, S.sel)}</section>` : `<section class="card only-desk"><p>${S.rtab === 'wait' ? 'Allt är besvarat. Nya recensioner hamnar här med ett färdigt svar.' : 'Inga publicerade svar än.'}</p></section>`}
      <div class="stack only-phone">${list.map((r) => `<section class="card" data-pcard>${reviewBlock(r, S.reviews.indexOf(r))}</section>`).join('') || `<section class="card"><p>${S.rtab === 'wait' ? 'Inget väntar. Alla recensioner har ett svar.' : 'Inga publicerade svar än.'}</p></section>`}</div>
    </div>
  </div>`;
  $$('[data-r]').forEach((b) => b.addEventListener('click', () => { S.rtab = b.dataset.r; rev(); }));
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => { S.sel = +b.dataset.pick; rev(); }));
  $('.switch').addEventListener('click', () => {
    S.auto = !S.auto;
    if (S.auto) { let n = 0; S.reviews.forEach((r) => { if (!r.pub && r.s >= 4) { r.pub = true; r.mine = true; n++; } }); go('rev'); toast(n ? `${n} svar publicerades automatiskt` : 'Automatisk publicering på'); }
    else { $('.switch').setAttribute('aria-checked', 'false'); toast('Automatisk publicering av'); }
  });
  const isPhone = matchMedia('(max-width: 720px)').matches;
  if (isPhone) $$('[data-pcard] [data-rev]').forEach((el) => wireReview(el, S.reviews[+el.dataset.rev]));
  else if (cur) wireReview($('[data-detail] [data-rev]'), cur);
}

// ---------- Insikter ----------
function ins() {
  const s = st(), d = D(), { rows, mx } = raceRows();
  const weeks = Math.ceil(s.gap / (NFC_REVIEWS / 4));
  const hmax = Math.max(...Object.values(d.hist));
  $('#main').innerHTML = `
  <div class="title"><div><h1>Insikter</h1><p><b class="num">${s.gap} recensioner till</b> så går ni om ${esc(s.next[0])}, ungefär ${weeks} veckor i nuvarande takt.</p></div></div>
  <div class="grid">
    <section class="card s7" aria-labelledby="nb2"><div class="ch"><h2 id="nb2">Ni mot grannarna</h2><span class="meta">recensioner på Google</span></div>
      ${race(rows, mx)}
      <p class="gapline">Med ${NFC_REVIEWS} nya recensioner på 4 veckor via kortet tar det ungefär <b class="num">${weeks} veckor</b>.</p>
    </section>
    <section class="card s5" aria-labelledby="rp"><div class="ch"><h2 id="rp">Veckorapport</h2><span class="meta">vecka 49</span></div>
      <dl class="rep">
        <div><dt>Gillar</dt><dd>${esc(d.likes)}</dd></div>
        <div><dt>Klagar på</dt><dd>${esc(d.dislikes)}</dd></div>
        <div><dt>Gör så här</dt><dd><strong>${esc(d.action)}</strong></dd></div>
      </dl>
    </section>
    <section class="card s7" aria-labelledby="th"><div class="ch"><h2 id="th">Vad ${d.guest}na pratar om</h2><span class="meta">senaste 30 dagarna</span></div>
      <ul class="themes">${d.themes.map((t) => `<li><span>${esc(t[0])}</span><span class="pill ${t[2] ? 'pos' : 'neg'} num">${t[1]} ${t[2] ? 'positiva' : 'klagar'}</span></li>`).join('')}</ul>
    </section>
    <section class="card s5" aria-labelledby="hi"><div class="ch"><h2 id="hi">Betyg</h2><span class="meta num">${s.avg} ★ · ${s.n} st</span></div>
      <div class="hist num">${[5, 4, 3, 2, 1].map((k) => `<div class="h"><span>${k} ★</span><span class="tk"><i style="width:${(d.hist[k] / hmax * 100).toFixed(1)}%"></i></span><span>${d.hist[k]}</span></div>`).join('')}</div>
    </section>
  </div>`;
}

// ---------- Rådgivare ----------
function chat() {
  const d = D();
  $('#main').innerHTML = `<div class="chatcol">
  <div class="title"><div><h1>Rådgivare</h1><p>Fråga vad som helst om ${esc(d.name)}. Svaren bygger på era egna recensioner och siffror.</p></div></div>
  <div class="chat" id="ch" aria-live="polite"><div class="msg ai">Hej ${esc(d.owner)}! Jag har läst alla ${st().n} recensioner och jämfört er med ${d.neighbours.length} grannar. Vad vill du veta?</div></div>
  <div class="chips" id="chips"></div>
  <form class="composer" id="cf"><label class="sr" for="cq">Skriv en fråga</label><input class="field" id="cq" name="q" placeholder="Skriv en fråga…" autocomplete="off"><button class="btn" type="submit" aria-label="Skicka"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
  </div>`;
  const ch = $('#ch'), chips = $('#chips');
  const add = (cls, text, anim) => { const m = document.createElement('div'); m.className = 'msg ' + cls; ch.appendChild(m); if (anim) type(m, text); else m.textContent = text; return m; };
  S.chat.forEach(([q, a]) => { add('me', q); add('ai', a); });
  const ask = (q, a) => { S.chat.push([q, a]); add('me', q); add('ai', a, true); draw(); };
  function draw() {
    const asked = new Set(S.chat.map((c) => c[0]));
    chips.innerHTML = d.chat.filter((c) => !asked.has(c[0])).map((c, i) => `<button type="button" data-chip="${d.chat.indexOf(c)}">${esc(c[0])}</button>`).join('');
    $$('[data-chip]', chips).forEach((b) => b.addEventListener('click', () => { const c = d.chat[+b.dataset.chip]; ask(c[0], c[1]); }));
  }
  draw();
  $('#cf').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#cq').value.trim(); if (!q) return; $('#cq').value = '';
    ask(q, 'Bra fråga! I den riktiga appen svarar jag på allt om ert företag, utifrån era recensioner, era siffror och grannarna. Här kan jag svara på förslagen ovanför.'); });
}

// ---------- Marknad ----------
function mkt() {
  const d = D(), handle = d.name.toLowerCase().replace(/\s+/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  $('#main').innerHTML = `
  <div class="title"><div><h1>Marknad</h1><p>Guestwise gör inlägg, nyhetsbrev och förbättringar av hemsidan. Du godkänner.</p></div></div>
  <div class="grid">
    <section class="card s5" aria-labelledby="ig"><div class="ch"><h2 id="ig">Instagram-inlägg</h2><span class="meta">torsdag 08:00</span></div>
      <div class="post" data-post><div class="ph"><span><img src="${MARK}" alt="" width="10" height="13"></span>${esc(handle)}</div>
        <div class="pic"><div><q data-q>${esc(d.quote)}</q><small>${esc(d.quoteBy)} · ★★★★★ på Google</small></div></div>
        <p class="cap" data-cap>${esc(d.post)}</p></div>
      <div class="acts" style="margin-top:14px" data-pacts>${S.done.has('post') ? `<span class="done">${CHECK}Schemalagt torsdag 08:00</span>` : '<button class="btn" type="button" data-do="post">Godkänn och schemalägg</button><button class="btn out" type="button">Ändra</button>'}</div>
    </section>
    <div class="s7 stack">
      <section class="card" aria-labelledby="nl"><div class="ch"><h2 id="nl">Nyhetsbrev</h2><span class="meta num">${SUBSCRIBERS} ${d.guest}</span></div>
        <div class="mail"><p class="subj">${esc(d.mailSubj)}</p>${esc(fill(d.mail))}</div>
        <div class="acts" style="margin-top:14px">${S.done.has('mail') ? `<span class="done">${CHECK}Skickat till ${SUBSCRIBERS}</span>` : `<button class="btn" type="button" data-do="mail">Skicka till ${SUBSCRIBERS}</button><button class="btn out" type="button">Ändra</button>`}</div>
      </section>
      <section class="card" aria-labelledby="hs"><div class="ch"><h2 id="hs">Hemsidan</h2><span class="meta num">${WEB.length} förslag</span></div>
        <ul class="fix">${WEB.map((x, i) => `<li><span>${esc(x[0])}<small>${esc(x[1])}</small></span>${S.done.has('w' + i) ? `<span class="done">${CHECK}Klart</span>` : `<button class="btn out" type="button" data-do="w${i}">Fixa</button>`}</li>`).join('')}</ul>
      </section>
    </div>
  </div>`;
  const MSG = { post: 'Inlägget är schemalagt', mail: `Skickat till ${SUBSCRIBERS} ${d.guest}`, w0: 'Öppettiderna är uppdaterade', w1: 'Recensionerna visas på hemsidan', w2: 'Knappen är tillagd' };
  $$('[data-do]').forEach((b) => b.addEventListener('click', () => { S.done.add(b.dataset.do); toast(MSG[b.dataset.do]); mkt(); }));
}

const VIEWS = { idag, rev, ins, chat, mkt };
window.GW = { S, T, go, reset, setTheme, toast, publish, st, CHECK, stars, esc };
go(location.hash.slice(1) || 'idag');
})();
