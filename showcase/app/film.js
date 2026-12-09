// Film mode: ?film=<scene>[&biz=kafe|rest|salong|bageri][&theme=light][&paused=1]
// Every frame is a pure function of time: window.__seek(ms) sets the screen to that moment,
// so Remotion/Playwright can capture frame by frame. window.__film = { scene, duration, scenes }.
(() => {
'use strict';
const Q = new URLSearchParams(location.search);
const name = Q.get('film');
if (name === null) return;
const { S, go, reset, CHECK } = window.GW;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const span = (t, a, b) => clamp((t - a) / (b - a));       // linear 0..1 between a and b (seconds)
const eo = (t, a, b) => 1 - Math.pow(1 - span(t, a, b), 3); // ease-out
const phone = () => innerWidth <= 720;
const typed = (text, t, a, cps = 34) => text.slice(0, Math.max(0, Math.floor((t - a) * cps)));
document.documentElement.classList.add('film');
const st = document.createElement('style');
st.textContent = `html.film *, html.film *::before, html.film *::after { transition: none !important; animation: none !important; }
html.film .bar { box-shadow: none; } html.film { scrollbar-width: none; } html.film::-webkit-scrollbar { display: none; }
@media (max-width: 720px) { html.film-agent main .grid > .s5 { order: -1; } }`;
document.head.appendChild(st);

// ---------- cursor ----------
const cur = $('#cursor');
cur.hidden = true;
cur.innerHTML += '<span class="ring"></span>';
function center(sel) {
  const el = typeof sel === 'string' ? $(sel) : sel;
  if (!el) return [innerWidth + 40, innerHeight + 40];
  const r = el.getBoundingClientRect();
  return [r.left + r.width * .5, r.top + r.height * .55];
}
// path: [[time, target], ...] targets are selectors or [x, y]; clicks: [time, ...]
function cursor(t, path, clicks = []) {
  cur.hidden = false; cur.classList.toggle('touch', phone());
  const pts = path.map(([tt, tg]) => [tt, Array.isArray(tg) ? tg : center(tg)]);
  let p = pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, a] = pts[i - 1], [t1, b] = pts[i];
    if (t >= t0) { const k = ease(span(t, t0, t1)); p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  }
  cur.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
  const c = clicks.find((x) => t >= x && t < x + .45);
  const ring = $('.ring', cur);
  ring.style.opacity = c != null ? String(1 - span(t, c, c + .45)) : '0';
  ring.style.transform = c != null ? `scale(${.4 + .8 * span(t, c, c + .45)})` : 'scale(.4)';
  const lc = clicks[clicks.length - 1];
  cur.style.opacity = phone() && lc != null && t > lc + .5 ? String(1 - span(t, lc + .5, lc + .8)) : '1';
  return c != null && t < c + .16;
}
const offR = () => [innerWidth * .82, innerHeight + 60];

// a toast owned by the timeline
function filmToast(text, on) {
  let el = $('#ftoast');
  if (!el) { el = document.createElement('div'); el.id = 'ftoast'; el.className = 'toast'; el.style.animation = 'none'; document.body.appendChild(el); }
  el.textContent = text; el.style.opacity = on ? '1' : '0';
}

// ---------- scenes ----------
const SCENES = {
  // The agent's shift: five jobs run side by side, each ends in a result
  agent: {
    dur: 9, tab: 'idag',
    setup() {
      document.documentElement.classList.add('film-agent');
      const p = S.plan, pace = +(Q.get('pace') || 1);
      this.T = p.tasks.map((task, i) => { const a = .5 + i * .45 * pace, step = 1.05 * pace; return { a, step, b: a + task.steps.length * step }; });
      this.dur = Math.max(9, Math.ceil(Math.max(...this.T.map((x) => x.b)) + 1.8));
      this.waitAt = [this.T[0].b, this.T[3].b];
      this.logEls = $$('[data-log]');
      this.hero = S.reviews.find((r) => !r.pub);
      // &chart=1 (sales presentation): the waiting card becomes this week's progress; a bar rises each time a job finishes
      const sec = Q.get('chart') && $('[aria-labelledby="w-h"]');
      if (sec) {
        const NEW = [1, 2, 4, 5]; // new reviews per week, sums to NFC_REVIEWS (12)
        sec.innerHTML = `<div class="ch"><h2 id="w-h">Senaste 4 veckorna</h2><span class="meta">nya recensioner på Google</span></div>
          <p class="big num">+<span data-plus>0</span> <i>recensioner · snitt ${GW.st().avg} ★</i></p>
          <div class="colsx num" style="height:250px">${WEEKS.map((x, i) => `<div><b data-cb>0</b><i data-ci style="height:${Math.round(NEW[i] / 5 * 82)}%;transform:scaleY(0)"></i>${x[0]}</div>`).join('')}</div>`;
        this.chart = { NEW, bars: $$('[data-ci]', sec), nums: $$('[data-cb]', sec), plus: $('[data-plus]', sec), fin: this.T.map((x) => x.b).sort((a, b) => a - b) };
        this.hero = null;
      }
    },
    at(t) {
      const p = S.plan;
      p.tasks.forEach((task, i) => {
        const el = $(`[data-task="${i}"]`), { a, step, b } = this.T[i];
        const running = t >= a && t < b, done = t >= b;
        el.classList.toggle('run', running); el.classList.toggle('wait', done && !!task.wait);
        $('[data-mk]', el).innerHTML = done ? (task.wait ? '<b aria-hidden="true"></b>' : CHECK) : running ? '<i aria-hidden="true"></i>' : '';
        $('[data-st]', el).textContent = done ? task.result : running ? task.steps[Math.min(task.steps.length - 1, Math.floor((t - a) / step))] : 'Köar';
        $('[data-tt]', el).style.opacity = done ? '1' : '0';
        $('[data-tr]', el).style.transform = `scaleX(${span(t, a, b).toFixed(4)})`;
        $('[data-mk]', el).style.opacity = running ? String(.55 + .45 * Math.abs(Math.cos((t - a) * 3))) : '1';
      });
      const all = this.T[this.T.length - 1].b;
      $('[data-agent-status]').textContent = t < all ? `Jobbar · ${p.tasks.filter((_, i) => t >= this.T[i].a && t < this.T[i].b).length} uppgifter samtidigt` : 'Klar 06:14 · nästa pass 12:00';
      // log fills from the bottom as jobs finish
      const shown = Math.round(span(t, .8, all) * this.logEls.length);
      this.logEls.forEach((el, i) => { el.style.opacity = i >= this.logEls.length - shown ? '1' : '0'; });
      // the waiting count and the hero reply follow the review job
      const wc = $('[data-wcount]'); if (wc) wc.textContent = (t >= this.waitAt[0] ? 3 : 0) + (t >= this.waitAt[1] ? 2 : 0);
      if (this.chart) {
        const c = this.chart; let sum = 0;
        c.bars.forEach((bar, i) => {
          const k = ease(span(t, c.fin[i] + 1.4, c.fin[i] + 2.3)), n = Math.round(c.NEW[i] * k);
          bar.style.transform = `scaleY(${k.toFixed(4)})`; c.nums[i].textContent = n; sum += n;
        });
        c.plus.textContent = sum;
      }
      const R = this.T[0], hero = $('#hero-rev');
      if (hero && this.hero) {
        const tx = $('[data-txt]', hero), writeA = R.a + R.step;
        tx.textContent = typed(this.hero.r, t, writeA, 60);
        tx.classList.toggle('caret', t >= writeA && tx.textContent.length < this.hero.r.length);
        $('[data-acts]', hero).style.opacity = String(eo(t, R.b, R.b + .4));
      }
    }
  },

  // A review lands, the reply writes itself, the owner approves, it is on Google
  review: {
    dur: 10, tab: 'rev',
    setup() {
      this.r = S.reviews[S.sel];
      this.root = phone() ? $('[data-pcard]') : $('[data-detail]');
      this.row = $(`[data-pick="${S.sel}"]`);
      this.acts = $('[data-acts]', this.root);
      this.label = $('[data-reply] small', this.root);
      this.labelHTML = this.label.innerHTML;
      this.okSel = phone() ? '[data-pcard] [data-ok]' : '[data-detail] [data-ok]';
      this.ok = $(this.okSel);
      this.actsHTML = this.acts.innerHTML;
      this.badges = $$('.links .n, .tabbar .n');
      this.segN = $('[data-r="wait"] .num'); this.segP = $('[data-r="pub"] .num');
      this.p0 = +this.segP.textContent;
    },
    at(t) {
      const r = this.r, typeA = 1.3, cps = 34, typeB = typeA + r.r.length / cps, click = typeB + 1.5, pub = click + .25;
      // the new review arrives
      const k = eo(t, .2, .9);
      [this.root, this.row].forEach((el) => { if (el) { el.style.opacity = String(k); el.style.transform = `translateY(${(1 - k) * 14}px)`; } });
      // the reply writes itself
      const tx = $('[data-txt]', this.root);
      tx.textContent = typed(r.r, t, typeA, cps);
      tx.classList.toggle('caret', t >= typeA && t < typeB);
      this.label.innerHTML = t < typeB ? this.labelHTML.replace('Svar skrivet av Guestwise', t < typeA ? 'Guestwise läser recensionen…' : 'Guestwise skriver ett svar…') : this.labelHTML;
      // approve
      const isPub = t >= pub;
      if (isPub !== this.wasPub) { this.acts.innerHTML = isPub ? `<span class="done">${CHECK}Publicerat på Google</span>` : this.actsHTML; this.ok = $(this.okSel); this.wasPub = isPub; }
      this.acts.style.opacity = String(eo(t, typeB, typeB + .35));
      const down = cursor(t, [[0, offR()], [typeB + .1, offR()], [click - .1, this.ok || '[data-acts] .done']], [click]);
      if (this.ok) this.ok.classList.toggle('press', down);
      filmToast('Publicerat på Google', t >= pub && t < pub + 2.6);
      const w = 3 - (isPub ? 1 : 0);
      this.badges.forEach((b) => { b.firstChild.textContent = w; });
      this.segN.textContent = w; this.segP.textContent = this.p0 + (isPub ? 1 : 0);
      if (this.row) this.row.style.opacity = String(Math.min(k, 1 - .55 * eo(t, pub + .4, pub + 1)));
    }
  },

  // Neighbour race: everyone grows, you close the gap
  neighbours: {
    dur: 7, tab: 'ins',
    setup() {
      this.rows = $$('[data-race]').map((el) => ({ el, n: +$('[data-rn]', el).textContent, f: $('[data-rf]', el), w: parseFloat($('[data-rf]', el).style.width), me: el.classList.contains('me') }));
      this.gap = $('.gapline'); this.title = $('.title p');
    },
    at(t) {
      this.rows.forEach((r, i) => {
        const k = ease(span(t, .3 + i * .18, 2.2 + i * .18));
        // your bar keeps growing after the others stop: the reviews from the card
        const kMe = r.me ? Math.min(1, ease(span(t, .3 + i * .18, 1.6)) * .68 + ease(span(t, 2.2, 4.6)) * .32) : k;
        $('[data-rn]', r.el).textContent = Math.round(r.n * kMe);
        r.f.style.width = (r.w * kMe).toFixed(2) + '%';
      });
      this.gap.style.opacity = this.title.style.opacity = String(eo(t, 4.6, 5.2));
    }
  },

  // Ask the advisor, it answers from your own reviews
  advisor: {
    dur: 10, tab: 'chat',
    setup() {
      const d = GW.T[S.key];
      const ai = Math.min(+(Q.get('ask') || 0), d.chat.length - 1);
      this.qa = d.chat[ai];
      this.chip = $(`[data-chip="${ai}"]`);
      const ch = $('#ch');
      this.q = document.createElement('div'); this.q.className = 'msg me'; this.q.textContent = this.qa[0];
      this.a = document.createElement('div'); this.a.className = 'msg ai';
      ch.append(this.q, this.a);
    },
    at(t) {
      const click = 1.6, ask = 1.85, thinkB = 2.9, cps = 48;
      const down = cursor(t, [[0, offR()], [.4, offR()], [click - .1, this.chip]], [click]);
      this.chip.style.background = down ? 'var(--raised)' : '';
      this.chip.style.visibility = t >= ask ? 'hidden' : '';
      const kq = eo(t, ask, ask + .3);
      this.q.style.opacity = String(kq); this.q.style.transform = `translateY(${(1 - kq) * 10}px)`;
      this.a.style.opacity = t >= ask + .3 ? '1' : '0';
      const think = t < thinkB;
      this.a.textContent = think ? 'Läser era recensioner' + '.'.repeat(1 + Math.floor((t * 3) % 3)) : typed(this.qa[1], t, thinkB, cps);
      this.a.style.color = think ? 'var(--muted)' : '';
      this.a.classList.toggle('caret', !think && this.a.textContent.length < this.qa[1].length);
    }
  },

  // Race (sales presentation): your bar climbs at a steady pace past every neighbour while the months tick by,
  // then breaks out of the card and keeps going
  race: {
    dur: 13, tab: 'ins',
    setup() {
      this.rows = $$('[data-race]').map((el) => ({ el, n: +$('[data-rn]', el).textContent, me: el.classList.contains('me') }));
      this.me = this.rows.find((r) => r.me);
      this.f = $('[data-rf]', this.me.el); this.num = $('[data-rn]', this.me.el);
      this.mx = Math.max(...this.rows.map((r) => r.n)); this.n0 = this.me.n;
      this.card = this.me.el.closest('.card');
      [this.card, $('.tk', this.me.el), this.f.closest('.race')].forEach((el) => { el.style.overflow = 'visible'; });
      this.card.style.position = 'relative'; this.card.style.zIndex = '2';
      this.meta = $('.meta', this.card); this.gap = $('.gapline', this.card); this.gapHTML = this.gap.innerHTML;
      this.fmt = new Intl.DateTimeFormat('sv-SE', { month: 'long', year: 'numeric' });
    },
    at(t) {
      const perMonth = 13, sec = .55, m = Math.max(0, (t - .8) / sec);   // ~3 reviews a week via the card
      let n = this.n0 + perMonth * m;
      const top = this.mx, mTop = (top - this.n0) / perMonth;
      if (n > top) n = top + (n - top) * (1 + Math.pow(m - mTop, 1.6) * .9); // past everyone: it just keeps climbing
      n = Math.round(n);
      this.num.textContent = n.toLocaleString('sv-SE');
      this.f.style.width = (n / this.mx * 100).toFixed(2) + '%';
      this.meta.textContent = this.fmt.format(new Date(2026, 11 + Math.floor(m), 1));
      const passed = this.rows.filter((r) => !r.me && n > r.n);
      this.rows.forEach((r) => { if (!r.me) r.el.style.opacity = n > r.n ? '.45' : '1'; });
      const last = passed.sort((a, b) => b.n - a.n)[0];
      this.gap.innerHTML = !last ? this.gapHTML : passed.length === this.rows.length - 1
        ? '<b>Ni har gått om alla grannar.</b> Och det slutar inte där.' : `<b>Ni har gått om ${GW.esc($('span', last.el).textContent)}.</b>`;
    }
  },

  // The weekly report writes itself: the agent reads every review, then fills in the three lines
  report: {
    dur: 8, tab: 'ins',
    setup() {
      this.card = $('[aria-labelledby="rp"]');
      // &big=1 (sales presentation): the report gets the whole width and hints at more text under each line
      if (Q.get('big')) {
        Object.assign(this.card.style, { gridColumn: '1 / -1', order: '-1', padding: '30px 34px' });
        $('.rep', this.card).style.gap = '26px';
        $$('.rep > div', this.card).forEach((row) => {
          row.style.fontSize = '20px'; row.style.gridTemplateColumns = '140px 1fr';
          row.insertAdjacentHTML('beforeend', '<span data-sk style="grid-column:2;display:grid;gap:9px;margin-top:4px;opacity:0"><i style="display:block;height:9px;border-radius:5px;background:var(--raised);width:92%"></i><i style="display:block;height:9px;border-radius:5px;background:var(--raised);width:68%"></i></span>');
        });
        this.h2 = $('h2', this.card); this.sk = $$('[data-sk]', this.card);
      }
      this.others = $$('main .card').filter((c) => c !== this.card);
      this.meta = $('.meta', this.card); this.metaTxt = this.meta.textContent;
      this.dd = $$('dd', this.card).map((el) => ({ el, txt: el.textContent, inner: el.innerHTML }));
      this.rows = $$('.rep > div', this.card);
      if (phone()) scrollTo(0, this.card.getBoundingClientRect().top + scrollY - 64);
    },
    at(t) {
      const n = GW.st().n, read = 2.2;
      this.others.forEach((c) => { c.style.opacity = String(1 - .6 * eo(t, .2, .8)); });
      this.card.style.boxShadow = `0 0 0 ${(1.5 * eo(t, .4, .9)).toFixed(2)}px var(--accent)`;
      this.meta.textContent = t < read ? `Läser ${Math.round(n * eo(t, .3, read))} av ${n} recensioner…` : this.metaTxt;
      let a = read + .2;
      this.dd.forEach((d, i) => {
        const b = a + d.txt.length / 30;
        this.rows[i].style.opacity = String(eo(t, a - .2, a + .1));
        if (t >= b) { if (d.el.innerHTML !== d.inner) d.el.innerHTML = d.inner; }
        else d.el.textContent = typed(d.txt, t, a, 30);
        d.el.classList.toggle('caret', t >= a && t < b);
        if (this.sk) this.sk[i].style.opacity = String(eo(t, b, b + .5));
        a = b + .35;
      });
      if (this.h2) this.h2.textContent = t < a ? 'Guestwise skriver veckorapporten…' : 'Veckorapport';
    }
  },

  // A five-star review becomes an Instagram post, the owner schedules it
  marketing: {
    dur: 9, tab: 'mkt',
    setup() {
      const d = GW.T[S.key];
      this.quote = d.quote; this.cap = d.post;
      this.qEl = $('[data-q]'); this.cEl = $('[data-cap]'); this.pic = $('.post .pic');
      this.acts = $('[data-pacts]'); this.actsHTML = this.acts.innerHTML;
      if (phone()) scrollTo(0, $('[data-post]').closest('.card').getBoundingClientRect().top + scrollY - 64);
    },
    at(t) {
      const qa = .6, qcps = 22, qb = qa + this.quote.length / qcps, ca = qb + .3, ccps = 55, cb = ca + this.cap.length / ccps, click = cb + 1.4, done = click + .25;
      this.pic.style.opacity = String(eo(t, .1, .6));
      this.qEl.textContent = typed(this.quote, t, qa, qcps);
      this.cEl.textContent = typed(this.cap, t, ca, ccps);
      this.cEl.classList.toggle('caret', t >= ca && t < cb);
      const isDone = t >= done;
      if (isDone !== this.was) { this.acts.innerHTML = isDone ? `<span class="done">${CHECK}Schemalagt torsdag 08:00</span>` : this.actsHTML; this.was = isDone; }
      this.acts.style.opacity = String(eo(t, cb, cb + .35));
      const ok = $('[data-do="post"]');
      const down = cursor(t, [[0, offR()], [cb, offR()], [click - .1, ok || '[data-pacts] .done']], [click]);
      if (ok) ok.classList.toggle('press', down);
      filmToast('Inlägget är schemalagt', t >= done && t < done + 2.4);
    }
  }
};

const sc = SCENES[name] || SCENES.agent;
const sceneName = SCENES[name] ? name : 'agent';
if (Q.get('biz') && GW.T[Q.get('biz')]) reset(Q.get('biz'));
go(sc.tab);
scrollTo(0, 0);
if (!$('[data-chip]') && sc.tab === 'chat') go('chat');
sc.setup();
let last = 0;
window.__seek = (ms) => { last = Math.max(0, Math.min(sc.dur * 1000, ms)); sc.at(last / 1000); return last; };
window.__film = { scene: sceneName, duration: sc.dur * 1000, scenes: Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, v.dur * 1000])) };
window.__seek(0);
document.fonts.ready.then(() => { window.__seek(last); document.documentElement.dataset.filmReady = '1'; });

// live playback (skipped when a recorder drives __seek): &paused=1 to hold, loops with a 1.5 s hold
if (Q.get('paused') !== '1') {
  let t0 = null;
  const loop = (now) => {
    if (t0 === null) t0 = now;
    const ms = (now - t0) % (sc.dur * 1000 + 1500);
    sc.at(Math.min(ms, sc.dur * 1000) / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
})();
