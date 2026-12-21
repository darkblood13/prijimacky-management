/* Přijímačky Management (FPH VŠE, NMgr) – výukový kurz (vanilla JS, bez build kroku, bez přihlašování) */
(() => {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(s) {
    if (!s) return '';
    return String(s).split(/\n{2,}/).map((p) => {
      let t = esc(p.trim());
      t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
      return '<p>' + t + '</p>';
    }).join('');
  }
  const mdInline = (s) => md(s).replace(/^<p>|<\/p>$/g, '');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const pct = (x) => Math.round(x * 100);
  const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  const fmtNum = (v) => (typeof v === 'number' ? v.toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) : v);

  const ICON = {
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v13"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    test: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="m9 13 2 2 4-4"/>',
    redo: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.9-8.4L4 10"/>',
    hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  };
  const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[n] || ''; return s; };

  let toastT;
  function toast(msg) {
    $('.toast')?.remove(); clearTimeout(toastT);
    const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t);
    toastT = setTimeout(() => t.remove(), 2600);
  }

  // ---------- data ----------
  let C = null; // course
  const IDX = { lessons: {}, questions: {}, cards: {}, topicOf: {}, lessonOrder: [] };

  function indexCourse() {
    for (const t of C.topics) {
      t.lessons.forEach((l, i) => { l._topic = t.id; l._n = i + 1; IDX.lessons[l.id] = l; IDX.topicOf[l.id] = t.id; IDX.lessonOrder.push(l.id); });
      for (const q of t.questions) { q._topic = t.id; IDX.questions[q.id] = q; }
      for (const c of t.flashcards) { c._topic = t.id; IDX.cards[c.id] = c; }
    }
    // sample tests: their questions can land in "Moje chyby" too
    for (const smp of C.samples || []) for (const q of smp.questions) { q._topic = q.section; IDX.questions[q.id] = q; }
  }
  const topicById = (id) => C.topics.find((t) => t.id === id);
  const SHORT = { 'mk1-zaklady': 'Podstata a koncepce marketingu', 'mk2-vyzkum': 'Výzkum a nákupní chování', 'mk3-stp': 'STP a značka', 'mk4-mix': 'Marketingový mix', 'mg1-zaklady': 'Funkce, role, vývoj', 'mg2-planovani': 'Plánování a strategie', 'mg3-organizovani': 'Organizování', 'mg4-rozhodovani': 'Rozhodování a kontrola', 'mg5-motivace': 'Motivace a osobnost', 'mg6-vedeni': 'Vedení a kultura', 'ma1-hdp': 'HDP a růst', 'ma2-penize': 'Trh práce, peníze, inflace', 'ma3-otevrena': 'Otevřená ekonomika', 'ma4-adas': 'AD–AS a politika' };
  const MODNAME = { 1: 'Marketing', 2: 'Management', 3: 'Makroekonomie' };
  const modName = (m) => MODNAME[m] || 'Modul ' + m;
  const short = (t) => SHORT[t.id] || t.title;

  // ---------- state & sync ----------
  const LS_KEY = 'vse-mng-kurz-v1';
  const blank = () => ({ v: 1, lessons: {}, cards: {}, q: {}, wrong: {}, tests: [], log: [], map: {}, days: {}, prof: {}, pT: 0, seen: {}, settings: { testDate: '', newPerDay: 25, wall: 'noc' }, sT: 0, resetAt: 0 });
  let S = blank();
  // signed in: every account keeps its own copy in this browser (gsh-kurz-v1:{uid}); without accounts the old key
  const Sync = { uid: null, email: '', created: 0, loaded: false, on: false, timer: null, pending: false, again: false };
  const lsKey = () => (Sync.uid ? LS_KEY + ':' + Sync.uid : LS_KEY);
  const readLocal = (key) => { try { const raw = localStorage.getItem(key); return raw ? Object.assign(blank(), JSON.parse(raw)) : null; } catch (e) { return null; } };
  function loadLocal() { S = readLocal(lsKey()) || blank(); }
  // merge two states entry-by-entry using per-entry timestamps; "Začít znovu" (resetAt) drops everything older
  function merge(a, b) {
    const out = blank();
    const tsOf = (e) => (typeof e === 'number' ? Math.abs(e) : e && e.t) || 0;
    const mapMerge = (x = {}, y = {}, ts = tsOf) => {
      const r = { ...x };
      for (const [k, v] of Object.entries(y)) if (!(k in r) || ts(v) > ts(r[k])) r[k] = v;
      return r;
    };
    out.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
    const fresh = (o) => (out.resetAt ? Object.fromEntries(Object.entries(o).filter(([, v]) => tsOf(v) >= out.resetAt)) : o);
    out.lessons = fresh(mapMerge(a.lessons, b.lessons));
    out.cards = fresh(mapMerge(a.cards, b.cards));
    out.q = fresh(mapMerge(a.q, b.q));
    out.map = fresh(mapMerge(a.map, b.map));
    out.seen = fresh(mapMerge(a.seen, b.seen, (e) => e || 0));
    const seenL = new Set(); out.log = [...(a.log || []), ...(b.log || [])].filter((e) => e && e.ts >= out.resetAt && (seenL.has(e.ts + e.k + e.id) ? false : seenL.add(e.ts + e.k + e.id))).sort((x, y) => x.ts - y.ts).slice(-600);
    out.prof = (b.pT || 0) > (a.pT || 0) ? { ...(b.prof || {}) } : { ...(a.prof || {}) };
    out.pT = Math.max(a.pT || 0, b.pT || 0);
    out.days = mapMerge(a.days, b.days, (e) => e || 0);
    // wrong pool: keep entries whose latest record says wrong
    const w = fresh(mapMerge(a.wrong, b.wrong, (e) => Math.abs(e || 0)));
    out.wrong = Object.fromEntries(Object.entries(w).filter(([, v]) => v > 0));
    const seen = new Set(); out.tests = [...(a.tests || []), ...(b.tests || [])].filter((t) => t.ts >= out.resetAt && (seen.has(t.ts) ? false : seen.add(t.ts))).sort((x, y) => x.ts - y.ts).slice(-40);
    out.settings = (b.sT || 0) > (a.sT || 0) ? { ...out.settings, ...b.settings } : { ...out.settings, ...a.settings };
    out.sT = Math.max(a.sT || 0, b.sT || 0);
    return out;
  }
  const writeLocal = () => { try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch (e) { /* ignore */ } };
  function save() {
    writeLocal();
    if (Sync.uid) { setSync(false, 'Ukládám…'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 1500); }
  }
  // read the account's copy, merge it with this device's, write the result back (another device may have saved meanwhile)
  async function pushRemote() {
    if (!Sync.uid || !window.KurzCloud) return;
    if (Sync.pending) { Sync.again = true; return; }
    Sync.pending = true;
    const uid = Sync.uid;
    try {
      const remote = await window.KurzCloud.load(uid);
      if (uid !== Sync.uid) return;
      if (remote && remote.state) S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      await window.KurzCloud.save(uid, JSON.stringify(S), Sync.email);
      writeLocal();
      setSync(true);
    } catch (e) { setSync(false, navigator.onLine === false ? 'Offline, uloží se po připojení' : 'Neuloženo, zkusím to znovu'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 15000); }
    finally { Sync.pending = false; if (Sync.again) { Sync.again = false; pushRemote(); } }
  }
  // back in the window: pick up what another device saved
  async function pullRemote() {
    if (!Sync.uid || !window.KurzCloud || Sync.pending) return;
    try {
      const remote = await window.KurzCloud.load(Sync.uid);
      if (!remote || !remote.state) return;
      const before = JSON.stringify(S);
      S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      if (JSON.stringify(S) !== before) { writeLocal(); applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route(); }
      setSync(true);
    } catch (e) { /* stay with the local copy */ }
  }
  function setSync(on, text) {
    Sync.on = on;
    const label = text || (on ? 'Uloženo v účtu' : Sync.uid ? 'Ukládám…' : 'Pokrok v tomto zařízení');
    for (const id of ['sync-side']) { const el = document.getElementById(id); if (!el) continue; el.dataset.on = on ? '1' : '0'; el.dataset.state = on ? 'ok' : /Neuloženo|Offline/.test(label) ? 'err' : 'busy'; el.querySelector('span').textContent = id === 'sync-top' ? (on ? 'Uloženo' : '') : label; el.title = label; }
  }

  // ---------- account (Firebase) ----------
  function authScreen() {
    $('.auth-screen')?.remove();
    let mode = 'in';
    const email = h('input', { type: 'email', id: 'auth-email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', required: true });
    const pass = h('input', { type: 'password', id: 'auth-pass', autocomplete: 'current-password', minlength: 6, required: true });
    const msg = h('p', { class: 'auth-msg', role: 'status' });
    const submit = h('button', { class: 'btn primary', type: 'submit' });
    const swap = h('button', { class: 'btn ghost', type: 'button' });
    const forgot = h('button', { class: 'linkish', type: 'button' }, 'Zapomenuté heslo');
    const title = h('h1');
    const sub = h('p', { class: 'muted' });
    const draw = () => {
      title.textContent = mode === 'in' ? 'Přihlášení' : 'Nový účet';
      sub.textContent = 'S účtem se pokrok ukládá online a máš ho stejný na mobilu i na počítači. Funguje i účet z kurzu geografie.';
      submit.textContent = mode === 'in' ? 'Přihlásit' : 'Vytvořit účet';
      swap.textContent = mode === 'in' ? 'Vytvořit nový účet' : 'Už mám účet';
      pass.autocomplete = mode === 'in' ? 'current-password' : 'new-password';
      forgot.hidden = mode !== 'in';
      msg.textContent = ''; msg.className = 'auth-msg';
    };
    const say = (text, ok) => { msg.textContent = text; msg.className = 'auth-msg ' + (ok ? 'ok' : 'bad'); };
    const busy = (on) => { submit.disabled = on; swap.disabled = on; };
    const form = h('form', { class: 'card stack auth-card', novalidate: true },
      h('div', { class: 'brand' }, $('.brand-mark') ? $('.brand-mark').cloneNode(true) : null, h('span', { class: 'eyebrow' }, 'Přijímačky Management')),
      title, sub,
      h('div', { class: 'field' }, h('label', { for: 'auth-email' }, 'E-mail'), email),
      h('div', { class: 'field' }, h('label', { for: 'auth-pass' }, 'Heslo'), pass),
      msg, submit, h('div', { class: 'row', style: 'justify-content:space-between' }, swap, forgot));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!email.value.trim()) return say('Zadej e-mail.');
      if (pass.value.length < 6) return say('Heslo musí mít aspoň 6 znaků.');
      busy(true); say(mode === 'in' ? 'Přihlašuji…' : 'Zakládám účet…', true);
      try { await (mode === 'in' ? window.KurzCloud.signIn(email.value, pass.value) : window.KurzCloud.signUp(email.value, pass.value)); }
      catch (err) { say(err.message); busy(false); }
    });
    swap.addEventListener('click', () => { mode = mode === 'in' ? 'up' : 'in'; draw(); });
    forgot.addEventListener('click', async () => {
      if (!email.value.trim()) { email.focus(); return say('Napiš nahoru e-mail účtu a klepni znovu.'); }
      try { await window.KurzCloud.resetPassword(email.value); say('Odkaz na nové heslo je na cestě do e-mailu (koukni i do spamu).', true); } catch (err) { say(err.message); }
    });
    draw();
    const screen = h('div', { class: 'auth-screen' }, form);
    document.body.append(screen);
    document.documentElement.classList.add('auth-open');
    setTimeout(() => email.focus({ preventScroll: true }), 60);
  }

  // ---------- "add to home screen" guide ----------
  let installEvt = null; // Android/Chrome/Edge offer a direct install prompt
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const platform = () => { const ua = navigator.userAgent; if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'; if (/Android/.test(ua)) return 'android'; return 'pc'; };
  // icons of the real browser buttons: Material Symbols by Google, Apache License 2.0 (fonts.google.com/icons)
  const UI_ICON = {"ios_share":"M220-80q-24 0-42-18t-18-42v-469q0-24 18-42t42-18h169v60H220v469h520v-469H569v-60h171q24 0 42 18t18 42v469q0 24-18 42t-42 18H220Zm229-267v-457l-88 88-43-43 161-161 161 161-43 43-88-88v457h-60Z","add_box":"M450-280h60v-170h170v-60H510v-170h-60v170H280v60h170v170ZM180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h600q24 0 42 18t18 42v600q0 24-18 42t-42 18H180Zm0-60h600v-600H180v600Zm0-600v600-600Z","more_vert":"M479.86-160Q460-160 446-174.14t-14-34Q432-228 446.14-242t34-14Q500-256 514-241.86t14 34Q528-188 513.86-174t-34 14Zm0-272Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm0-272Q460-704 446-718.14t-14-34Q432-772 446.14-786t34-14Q500-800 514-785.86t14 34Q528-732 513.86-718t-34 14Z","mobile_arrow_down":"M260-40q-24.75 0-42.37-17.63Q200-75.25 200-100v-760q0-24 18-42t42-18h438q24.75 0 42.38 17.62Q758-884.75 758-860v150q18 3 30 16.95 12 13.96 12 31.63V-587q0 19-12 33t-30 17v437q0 24.75-17.62 42.37Q722.75-40 698-40H260Zm0-60h438v-760H260v760Zm0 0v-760 760Zm220-218 155-155-43-43-82 82v-194h-60v194l-82-82-43 43 155 155Z","install_desktop":"M330-120v-80H140q-24 0-42-18t-18-42v-520q0-24 18-42t42-18h360v60H140v520h680v-140h60v140q0 24-18 42t-42 18H630v80H330Zm350-294L494-600l42-42 114 114v-312h60v312l114-114 42 42-186 186Z","more_horiz":"M207.86-432Q188-432 174-446.14t-14-34Q160-500 174.14-514t34-14Q228-528 242-513.86t14 34Q256-460 241.86-446t-34 14Zm272 0Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm272 0Q732-432 718-446.14t-14-34Q704-500 718.14-514t34-14Q772-528 786-513.86t14 34Q800-460 785.86-446t-34 14Z"};
  const uiIcon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path fill="currentColor" d="' + UI_ICON[n] + '"/>'; return s; };
  // a step is a list of parts: plain text, or [icon, label] drawn like the real button
  const key = (ic, label) => h('span', { class: 'ui-key' }, ic ? uiIcon(ic) : null, label || null);
  function installGuide() {
    const steps = {
      ios: ['iPhone a iPad', 'Safari', [
        ['Klepni na', ['ios_share', 'Sdílet'], 'dole na liště (na iPadu vpravo nahoře). V novém Safari je schované pod', ['more_horiz', null], '.'],
        ['Sjeď dolů a vyber', ['add_box', 'Přidat na plochu'], '.'],
        ['Vpravo nahoře potvrď', [null, 'Přidat'], '. Na ploše přibude ikonka kurzu.'],
      ]],
      android: ['Android', 'Chrome', [
        ['Vpravo nahoře klepni na', ['more_vert', null], '.'],
        ['Vyber', ['mobile_arrow_down', 'Přidat na plochu'], 'nebo', ['mobile_arrow_down', 'Instalovat aplikaci'], '.'],
        ['Potvrď', [null, 'Instalovat'], '. Ikonka se objeví na ploše.'],
      ]],
      pc: ['Počítač', 'Chrome nebo Edge', [
        ['Vpravo v adresním řádku klikni na', ['install_desktop', null], '.'],
        ['Když tam není, otevři', ['more_vert', null], '(v Edgi', ['more_horiz', null], ') → „Uložit a sdílet“ → „Nainstalovat stránku jako aplikaci“ (v Edgi „Aplikace“ → „Nainstalovat tento web jako aplikaci“).'],
        ['Potvrď', [null, 'Nainstalovat'], '. Kurz se pak otevírá ve vlastním okně.'],
      ]],
    };
    const mine = platform();
    const part = (p) => (Array.isArray(p) ? key(p[0], p[1]) : (/^[.,)]/.test(p) ? '' : ' ') + p + (/[(]$/.test(p) ? '' : ' '));
    const block = (k) => h('div', { class: 'guide-block', 'data-os': k },
      h('div', { class: 'guide-head' }, h('b', null, steps[k][0]), h('span', { class: 'muted' }, steps[k][1])),
      h('ol', { class: 'guide-steps' }, steps[k][2].map((st, i) => h('li', null, h('span', { class: 'guide-n' }, i + 1), h('span', { class: 'guide-t' }, st.map(part))))));
    const others = Object.keys(steps).filter((k) => k !== mine);
    return h('div', { class: 'stack', style: 'gap:14px' },
      installEvt ? h('button', { class: 'btn primary', type: 'button', onclick: async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* ignore */ } installEvt = null; } }, 'Nainstalovat na plochu') : null,
      block(mine),
      h('details', { class: 'old-import' }, h('summary', null, 'Jiné zařízení'), ...others.map(block)));
  }
  function maybeInstallTip() {
    let seen = false; try { seen = !!localStorage.getItem('mng-install-tip'); } catch (e) { /* ignore */ }
    if (seen || isStandalone() || $('.modal')) return;
    const close = () => { try { localStorage.setItem('mng-install-tip', '1'); } catch (e) { /* ignore */ } modal.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'install-title' },
      h('div', { class: 'card stack modal-card' },
        h('span', { class: 'eyebrow' }, 'Tip'),
        h('h2', { id: 'install-title' }, 'Přidej si kurz na plochu'),
        h('p', { class: 'muted' }, 'Pak se otevře jedním klepnutím jako aplikace, bez adresního řádku. Návod najdeš i později v Nastavení.'),
        installGuide(),
        h('button', { class: 'btn', type: 'button', onclick: close }, 'Rozumím')));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(modal);
  }
  // hide the start-up loader once fonts are in (or after 1.5 s at most), so the first frame is the finished page
  function appReady() {
    const root = document.documentElement;
    if (root.classList.contains('ready')) return;
    let done = false;
    const go = () => { if (done) return; done = true; root.classList.add('ready'); const b = $('#boot-screen'); if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 400); } };
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(go, 30), go);
    setTimeout(go, 3000);
  }
  function closeAuth() { $('.auth-screen')?.remove(); document.documentElement.classList.remove('auth-open'); }
  async function onUser(user) {
    if (!user) {
      trackFlush(); clearTimeout(Sync.timer); Sync.uid = null; Sync.email = ''; Sync.loaded = false; Admin.ok = null;
      S = blank(); applyTheme(); setSync(false, 'Nepřihlášeno');
      $('#main')?.replaceChildren(); authScreen(); appReady();
      return;
    }
    if (user.uid === Sync.uid) return;
    trackFlush(); Admin.ok = null; Sync.loaded = false;
    Sync.uid = user.uid; Sync.email = user.email; Sync.created = user.created || 0;
    loadLocal();
    // progress from before accounts existed on this device goes into the first account that signs in here
    const legacy = readLocal(LS_KEY);
    if (legacy) { S = merge(S, legacy); try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ } }
    closeAuth(); applyTheme(); route(); appReady();
    setTimeout(maybeInstallTip, 900);
    trackFlush(true); // the account shows up in the overview (e-mail, since when) even before any time is counted
    setSync(false, 'Načítám z účtu…');
    await pushRemote();
    Sync.loaded = true;
    applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route();
  }
  function initSync() {
    if (!window.KurzCloud) { setSync(false); return; }
    window.KurzCloud.onUser(onUser);
    initTracking();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullRemote(); else if (Sync.timer && Sync.uid) { clearTimeout(Sync.timer); pushRemote(); } });
    window.addEventListener('online', () => { if (Sync.uid) pushRemote(); });
  }

  // ---------- time spent in the course ----------
  // Counts only real use: the page is on screen and the person touched, scrolled or typed recently. Reading a lesson
  // or thinking over a test question may take a while without input, so those areas allow a longer pause.
  // Seconds per day and area go to stats/{uid} (only the account itself and the course admin can read them).
  const AREA_PAUSE = { lekce: 180, test: 180, kviz: 120, karticky: 90, mapa: 90, jine: 60 };
  const Track = { secs: {}, day: '', n: 0, input: Date.now(), last: 0 };
  const dayKey = (d = today()) => new Date(d * 86400000).toISOString().slice(0, 10);
  function area() {
    const hs = decodeURIComponent(location.hash.slice(1)) || 'domu', head = hs.split('-')[0];
    if (hs === 'sprava') return null;
    if (head === 'l' || head === 'tema' || hs === 'lekce') return 'lekce';
    if (head === 'kviz' || hs === 'chyby') return 'kviz';
    if (hs === 'test' || head === 'testtema' || head === 'testmodul') return 'test';
    if (head === 'karticky') return 'karticky';
    if (hs === 'mapa') return 'mapa';
    return 'jine';
  }
  function trackFlush(force) {
    const uid = Sync.uid; if (!uid || !window.KurzCloud || !window.KurzCloud.track) return;
    if (!Track.n && !force) return;
    const secs = Track.secs, day = Track.day, n = Track.n;
    Track.secs = {}; Track.n = 0;
    window.KurzCloud.track(uid, { email: Sync.email, created: Sync.created }, n ? day : '', secs).catch(() => {
      // offline: keep the seconds for the next try (same account and day only)
      if (Sync.uid !== uid || Track.day !== day) return;
      for (const [k, v] of Object.entries(secs)) Track.secs[k] = (Track.secs[k] || 0) + v;
      Track.n += n;
    });
  }
  function trackTick() {
    const now = Date.now(), step = Math.min(15, Math.round((now - (Track.last || now)) / 1000)); Track.last = now;
    const a = area();
    if (!Sync.uid || !a || !step || document.visibilityState !== 'visible' || document.documentElement.classList.contains('auth-open')) return;
    const pause = document.hasFocus() ? AREA_PAUSE[a] : 30;
    if (now - Track.input > pause * 1000) return;
    const d = dayKey();
    if (Track.day && d !== Track.day && Track.n) trackFlush();
    Track.day = d;
    Track.secs[a] = (Track.secs[a] || 0) + step; Track.n += step;
    if (Track.n >= 90) trackFlush();
  }
  function initTracking() {
    const seen = () => { Track.input = Date.now(); };
    for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'input']) document.addEventListener(ev, seen, { passive: true, capture: true });
    window.addEventListener('hashchange', seen);
    setInterval(trackTick, 5000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { trackTick(); trackFlush(); } else { Track.last = Date.now(); seen(); } });
    window.addEventListener('pagehide', () => { trackTick(); trackFlush(); });
  }

  // the first activity of the day lights (or keeps) the streak flame
  function markActivity(n = 1) { const d = today(), first = !S.days[d]; S.days[d] = (S.days[d] || 0) + n; if (first && C) { renderStreaks(); setTimeout(flameToast, 400); } }
  function streak() { let d = today(), n = 0; if (!S.days[d]) d--; while (S.days[d]) { n++; d--; } return n; }

  // ---------- mastery ----------
  function qMastered(id) { const r = S.q[id]; return r && r.last === 1 && r.ok >= 1 ? (r.st >= 2 ? 1 : 0.7) : 0; }
  function cardScore(id) { const c = S.cards[id]; if (!c) return 0; return Math.min(1, c.b / 4); }
  function topicStats(t) {
    const L = t.lessons.length, done = t.lessons.filter((l) => S.lessons[l.id]).length;
    const qs = t.questions.length ? t.questions.reduce((s, q) => s + qMastered(q.id), 0) / t.questions.length : 0;
    const cs = t.flashcards.length ? t.flashcards.reduce((s, c) => s + cardScore(c.id), 0) / t.flashcards.length : 0;
    const T = progressOf(S).topic[t.id];
    return { L, done, qs, cs, score: T.frac, best: T.best, passed: T.passed };
  }
  function overall() { return progressOf(S).frac; }

  // ---------- flashcards (Leitner) ----------
  const INTERVAL = [0, 1, 2, 4, 7, 14];
  // New cards per day: the user's setting, raised automatically so every card is seen
  // before the test date (the last day before the test stays free for review).
  function newPerDay() {
    const base = S.settings.newPerDay || 25;
    if (!S.settings.testDate) return base;
    const days = Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000);
    if (days <= 0) return base;
    const d = today();
    const total = C.topics.reduce((s, t) => s + t.flashcards.length, 0);
    const seenBeforeToday = Object.entries(S.cards).filter(([id, c]) => IDX.cards[id] && c.f !== d).length;
    return Math.max(base, Math.ceil((total - seenBeforeToday) / Math.max(1, days - 1)));
  }
  function dueCards(topicId) {
    const d = today();
    const all = C.topics.filter((t) => !topicId || t.id === topicId).flatMap((t) => t.flashcards);
    const due = all.filter((c) => S.cards[c.id] && S.cards[c.id].d <= d);
    const newToday = Object.values(S.cards).filter((c) => c.f === d).length;
    const allowNew = Math.max(0, newPerDay() - newToday);
    const fresh = all.filter((c) => !S.cards[c.id] && (!topicId || true)).filter((c) => S.lessons[c.lesson] || topicId).slice(0, allowNew);
    return { due, fresh };
  }
  function dueCount() { const d = today(); return Object.values(S.cards).filter((c) => c.d <= d).length; }
  function rateCard(id, r) {
    const d = today(), now = Date.now();
    const c = S.cards[id] || { b: 0, d, f: d, n: 0 };
    if (r === 1) { c.b = 1; c.d = d; } else if (r === 2) { c.b = Math.max(1, c.b); c.d = d + 1; } else { c.b = Math.min(5, c.b + 1); c.d = d + INTERVAL[c.b]; }
    c.n = (c.n || 0) + 1; c.t = now; S.cards[id] = c; markActivity(); save();
  }

  // ---------- question grading record ----------
  function recordAnswer(qid, ok) {
    const r = S.q[qid] || { ok: 0, bad: 0, st: 0 };
    if (ok) { r.ok++; r.st = (r.st || 0) + 1; } else { r.bad++; r.st = 0; }
    r.last = ok ? 1 : 0; r.t = Date.now(); S.q[qid] = r;
    if (!ok) S.wrong[qid] = Date.now();
    else if (S.wrong[qid] && r.st >= 2) S.wrong[qid] = -Date.now();
    markActivity(); save();
  }
  const wrongList = () => Object.entries(S.wrong).filter(([id, v]) => v > 0 && IDX.questions[id]).map(([id]) => IDX.questions[id]);

  // ---------- progress: lessons with their check, topic tests, module tests ----------
  // The main progress counts only finished steps: a lesson (read + its short check), the test of each topic and the
  // test of each module. Flashcards and the map are practice and do not count (they still earn rewards).
  const PASS = 75; // a topic or module test counts from 75 % (grade "velmi dobře")
  const scoreOf = (e) => Math.round((e.ok / Math.max(1, e.n)) * 100);
  const modules = () => [...new Set(C.topics.map((t) => t.module))];
  const topicsOf = (m) => C.topics.filter((t) => t.module === m);
  const kOf = (ts) => dayKey(Math.floor((ts - new Date(ts).getTimezoneOffset() * 60000) / 86400000));
  // every check and test attempt: k = l (lesson check) | t (topic test) | m (module test)
  function logAttempt(k, id, ok, n) {
    S.log = (S.log || []).concat({ ts: Date.now(), k, id: String(id), ok, n }).slice(-600);
    markActivity(); save();
    setTimeout(checkRewards, 900);
  }
  // works on any saved state (the admin overview reads other accounts' states too)
  function progressOf(st) {
    const L = st.lessons || {}, best = {};
    for (const e of st.log || []) { const key = e.k + ':' + e.id, s = scoreOf(e); if (!(key in best) || s > best[key]) best[key] = s; }
    const topic = {}, mod = {};
    for (const t of C.topics) {
      const done = t.lessons.filter((l) => L[l.id]).length, b = best['t:' + t.id] ?? null, passed = b != null && b >= PASS;
      topic[t.id] = { done, L: t.lessons.length, best: b, passed, frac: (done / Math.max(1, t.lessons.length)) * (2 / 3) + (passed ? 1 / 3 : 0) };
    }
    for (const m of modules()) {
      const ts = topicsOf(m), b = best['m:' + m] ?? null, passed = b != null && b >= PASS;
      const Lm = ts.reduce((a, t) => a + topic[t.id].L, 0), dm = ts.reduce((a, t) => a + topic[t.id].done, 0), tp = ts.filter((t) => topic[t.id].passed).length;
      mod[m] = { L: Lm, done: dm, T: ts.length, tPassed: tp, best: b, passed, frac: (dm / Math.max(1, Lm)) * 0.5 + (tp / ts.length) * 0.25 + (passed ? 0.25 : 0) };
    }
    const Ls = IDX.lessonOrder.length, lessons = IDX.lessonOrder.filter((id) => L[id]).length, ms = modules();
    const tPassed = C.topics.filter((t) => topic[t.id].passed).length, mPassed = ms.filter((m) => mod[m].passed).length;
    const frac = (lessons / Ls) * 0.5 + (tPassed / C.topics.length) * 0.25 + (mPassed / ms.length) * 0.25;
    return { lessons, Ls, tPassed, T: C.topics.length, mPassed, M: ms.length, frac, topic, mod, best };
  }

  // ---------- rewards: badges unlock profile pictures and backgrounds ----------
  const AV_NAME = { gamepad: 'Gamepad', rytir: 'Rytíř', vlk: 'Vlk', robot: 'Robot', ninja: 'Ninja', viking: 'Viking', samuraj: 'Samuraj', tygr: 'Tygr', havran: 'Havran', carodej: 'Čaroděj', spartan: 'Sparťan', astronaut: 'Astronaut', mecha: 'Mecha', orel: 'Orel', kyborg: 'Kyborg', stin: 'Noční stín', raketa: 'Raketa', lev: 'Lev', drak: 'Drak', minotaur: 'Minotaur', legenda: 'Legenda' };
  const AV_FREE = ['gamepad', 'rytir', 'vlk', 'robot'];
  const MOD_AV = { 1: 'raketa', 2: 'lev', 3: 'drak' };
  // the first set of pictures (animals) was replaced by game icons: an old saved choice maps to the picture of the same badge
  const AV_OLD = { kocka: 'gamepad', zajic: 'rytir', medvidek: 'vlk', kuratko: 'robot', jezek: 'ninja', panda: 'viking', koala: 'samuraj', sova: 'carodej', liska: 'tygr', zelva: 'spartan', tucnak: 'astronaut', zirafa: 'mecha', vlastovka: 'orel', krystal: 'kyborg', glob: 'raketa', balon: 'lev', dracek: 'drak', jednorozec: 'legenda', motyl: 'havran', delfin: 'minotaur', mesic: 'stin' };
  const avId = (id) => AV_OLD[id] || id;
  const RARITY = { common: 'běžná', rare: 'vzácná', epic: 'epická', legendary: 'legendární' };
  const rarityOf = (id) => (window.KURZ_ART && window.KURZ_ART.rarity && window.KURZ_ART.rarity[id]) || 'common';
  // wallpapers: five are free, the other nine are rewards for the trophy badges (see badges())
  const WALL_FREE = ['noc', 'kobalt', 'grafit', 'smaragd', 'petrolej'];
  // backgrounds are whole generated pictures (assets/bg/<id>.webp, thumbnail <id>-mini.webp); l/d = page tint in light/dark,
  // n = night colour: in dark mode the picture is multiplied with it (an evening version of the same picture)
  // h, c = hue and colourfulness of the whole colour theme that comes with the picture (accent, panels, text, lines)
  const WALLS = [['noc', 'Noc'], ['kobalt', 'Kobalt'], ['smaragd', 'Smaragd'], ['grafit', 'Grafit'], ['petrolej', 'Petrolej'], ['svestka', 'Švestka'], ['oliva', 'Oliva'], ['terakota', 'Terakota'], ['fuchsie', 'Fuchsie'], ['safran', 'Šafrán'], ['levandule', 'Levandule'], ['koral', 'Korál'], ['pisek', 'Písek'], ['mentol', 'Mentol']];
  const BGS = [{ id: '', name: '', l: '', d: '' }];
  const bgById = (id) => BGS.find((b) => b.id === id) || BGS[0];
  // what the badges look at, computed from a saved state
  function rewardCtx(st) {
    const P = progressOf(st), log = (st.log || []).slice().sort((a, b) => a.ts - b.ts);
    const checks = log.filter((e) => e.k === 'l');
    let run = 0, maxRun = 0;
    for (const e of checks) { run = scoreOf(e) === 100 ? run + 1 : 0; maxRun = Math.max(maxRun, run); }
    const days = Object.entries(st.days || {}).filter(([, c]) => c > 0).map(([d]) => +d).sort((a, b) => a - b);
    let dRun = 0, dMax = 0, prev = null;
    for (const d of days) { dRun = prev === d - 1 ? dRun + 1 : 1; dMax = Math.max(dMax, dRun); prev = d; }
    const night = [...log.map((e) => e.ts), ...Object.values(st.lessons || {})].some((ts) => { const hr = new Date(ts).getHours(); return hr >= 22 || hr < 4; });
    const map = st.map || {};
    return {
      P, maxRun, dMax, night,
      perfect: checks.filter((e) => scoreOf(e) === 100).length,
      topicTests: log.filter((e) => e.k === 't').length,
      topic100: log.some((e) => (e.k === 't' || e.k === 'm') && scoreOf(e) === 100) ? 1 : 0,
      bestExam: Math.max(0, ...(st.tests || []).map((t) => t.score || 0)),
      cards: Object.entries(st.cards || {}).filter(([id, c]) => IDX.cards[id] && c.b >= 3).length,
      bestSample: Math.max(0, ...log.filter((e) => e.k === 's').map(scoreOf)),
    };
  }
  let BADGES = null;
  function badges() {
    if (BADGES) return BADGES;
    const one = (v) => [v ? 1 : 0, 1];
    BADGES = [
      { id: 'lekce-1', name: 'První lekce', how: 'Dokonči první lekci i s ověřením.', av: 'ninja', p: (x) => [x.P.lessons, 1] },
      { id: 'lekce-10', name: 'Rozjeto', how: 'Dokonči 10 lekcí.', av: 'viking', p: (x) => [x.P.lessons, 10] },
      { id: 'lekce-25', name: 'Za polovinou', how: 'Dokonči 25 lekcí.', av: 'samuraj', p: (x) => [x.P.lessons, 25] },
      { id: 'lekce-vse', name: 'Všechno přečteno', how: `Dokonči všech ${IDX.lessonOrder.length} lekcí.`, av: 'carodej', p: (x) => [x.P.lessons, x.P.Ls] },
      { id: 'perfekt-1', name: 'Bez chybičky', how: 'Ověření lekce na 100 %.', av: 'tygr', p: (x) => [x.perfect, 1] },
      { id: 'perfekt-3', name: 'Tři z tří', how: 'Tři ověření lekcí po sobě na 100 %.', wall: 'mentol', p: (x) => [x.maxRun, 3] },
      { id: 'perfekt-5', name: 'Pět v řadě', how: 'Pět ověření lekcí po sobě na 100 %.', wall: 'terakota', p: (x) => [x.maxRun, 5] },
      { id: 'perfekt-10', name: 'Deset perfektních', how: 'Deset ověření lekcí na 100 % (nemusí jít po sobě).', wall: 'fuchsie', p: (x) => [x.perfect, 10] },
      { id: 'test-1', name: 'První test', how: 'Udělej první test tématu.', wall: 'oliva', p: (x) => [x.topicTests, 1] },
      { id: 'temata-3', name: 'Tři témata', how: `Splň testy tří témat aspoň na ${PASS} %.`, av: 'spartan', p: (x) => [x.P.tPassed, 3] },
      { id: 'temata-7', name: 'Polovina témat', how: `Splň testy sedmi témat aspoň na ${PASS} %.`, av: 'astronaut', p: (x) => [x.P.tPassed, 7] },
      { id: 'temata-vse', name: 'Všechna témata', how: `Splň testy všech ${C.topics.length} témat aspoň na ${PASS} %.`, av: 'mecha', p: (x) => [x.P.tPassed, x.P.T] },
      { id: 'vzor-50', name: 'Vzor zvládnut', how: 'Vzorový test aspoň na 50 %, tedy nad hranicí přijímaček.', av: 'orel', p: (x) => one(x.bestSample >= 50) },
      { id: 'vzor-80', name: 'Vzor na jedničku', how: 'Vzorový test aspoň na 80 %.', av: 'kyborg', p: (x) => one(x.bestSample >= 80) },
      { id: 'tema-100', name: 'Plný počet', how: 'Test tématu nebo modulu na 100 %.', wall: 'svestka', p: (x) => [x.topic100, 1] },
      ...modules().map((m) => ({ id: 'modul-' + m, name: `Modul ${m} celý`, how: `Všechny lekce, testy témat i test modulu ${m} (testy aspoň na ${PASS} %).`, av: MOD_AV[m], p: (x) => [pct(x.P.mod[m].frac), 100] })),
      { id: 'kurz', name: 'Celý kurz', how: 'Pokrok celého kurzu na 100 %.', av: 'legenda', p: (x) => [pct(x.P.frac), 100] },
      { id: 'serie-3', name: 'Tři dny v řadě', how: 'Uč se tři dny po sobě.', wall: 'pisek', p: (x) => [x.dMax, 3] },
      { id: 'serie-7', name: 'Celý týden', how: 'Uč se sedm dní po sobě.', av: 'havran', p: (x) => [x.dMax, 7] },
      { id: 'serie-14', name: 'Dva týdny v ohni', how: 'Ohýnek hoří 14 dní po sobě.', wall: 'koral', p: (x) => [x.dMax, 14] },
      { id: 'serie-30', name: 'Měsíc bez přestávky', how: 'Ohýnek hoří 30 dní po sobě.', wall: 'safran', p: (x) => [x.dMax, 30] },
      { id: 'generalka', name: 'Generálka na jedničku', how: 'Simulace přijímaček aspoň na 90 %.', av: 'minotaur', p: (x) => one(x.bestExam >= 90) },
      { id: 'karticky', name: 'Sto kartiček', how: 'Zapamatuj si 100 kartiček (aspoň 3. přihrádka).', wall: 'levandule', p: (x) => [x.cards, 100] },
      { id: 'noc', name: 'Noční studium', how: 'Dokonči lekci nebo test mezi 22. a 4. hodinou.', av: 'stin', secret: true, p: (x) => one(x.night) },
    ];
    return BADGES;
  }
  const isEarned = (b, x) => { const [v, max] = b.p(x); return v >= max; };
  const earnedOf = (x) => badges().filter((b) => isEarned(b, x));
  const wallName = (id) => (WALLS.find((w) => w[0] === id) || [id, id])[1];
  const rewardName = (b) => (b.av ? RARITY[rarityOf(b.av)] + ' profilovka ' + AV_NAME[b.av] : b.wall ? 'tapeta ' + wallName(b.wall) : 'trofej do sbírky');
  function unlocked() {
    const got = earnedOf(rewardCtx(S));
    return { av: new Set([...AV_FREE, ...got.filter((b) => b.av).map((b) => b.av)]), bg: new Set(['', ...got.filter((b) => b.bg).map((b) => b.bg)]), wall: new Set([...WALL_FREE, ...got.filter((b) => b.wall).map((b) => b.wall)]) };
  }
  // the nearest locked badge (by how far along it is), for "next reward" hints
  function nextBadge(x) {
    return badges().filter((b) => !b.secret && !isEarned(b, x)).map((b) => { const [v, max] = b.p(x); return { b, v, max, f: Math.min(1, v / max) }; }).sort((a, b) => b.f - a.f)[0] || null;
  }
  function checkRewards() {
    if (!C || !Sync.loaded || $('.reward-modal')) return;
    S.seen = S.seen || {};
    const fresh = earnedOf(rewardCtx(S)).filter((b) => !S.seen[b.id]);
    if (!fresh.length) return;
    for (const b of fresh) S.seen[b.id] = Date.now();
    save(); celebrate(fresh);
  }
  const wallOk = (id) => (C ? unlocked().wall.has(id) : WALL_FREE.includes(id));
  function setProf(k, v) { S.prof = { ...(S.prof || {}), [k]: v }; S.pT = Date.now(); applyTheme(); save(); }

  function avatarEl(id, size, email) {
    id = avId(id); const art = window.KURZ_ART && window.KURZ_ART.avatars[id];
    const el = h('span', { class: 'av av-' + (size || 'md') + (art ? ' rar-' + rarityOf(id) : ''), 'aria-hidden': 'true' });
    // gradient ids get a per-copy suffix: the same picture can sit in a hidden top bar, where Chrome would not paint shared ids
    if (art) { const k = '-' + (++avatarEl.n); el.innerHTML = art.replace(/id="([^"]+)"/g, (m, x) => 'id="' + x + k + '"').replace(/url\(#([^)]+)\)/g, (m, x) => 'url(#' + x + k + ')').replace(/href="#([^"]+)"/g, (m, x) => 'href="#' + x + k + '"'); } else el.append(h('b', null, ((email || Sync.email || '?')[0] || '?').toUpperCase()));
    return el;
  }
  avatarEl.n = 0;
  const bgImg = (id, mini) => `assets/bg/${id}${mini ? '-mini' : ''}.webp`;
  function bgSwatch(id, size) {
    const b = bgById(id);
    return h('span', { class: 'bg-sw bg-sw-' + (size || 'md'), 'aria-hidden': 'true', style: `--sw:${b.l};--sw-d:${b.d};${b.id ? `background-image:url("${bgImg(b.id, true)}")` : ''}` });
  }
  const rewardEl = (b, size) => (b.av ? avatarEl(b.av, size) : b.wall ? h('span', { class: 'av av-' + (size || 'md') + ' wall-rw', 'aria-hidden': 'true', style: `background-image:url("assets/bg/${b.wall}-mini.webp")` }) : h('span', { class: 'av av-' + (size || 'md') + ' trophy', 'aria-hidden': 'true' }, icon('star')));
  // the colour theme of a background: the same roles as the old-rose default, in the picture's hue
  function themeVars(H, C, dark) {
    const k = (x) => Math.round(x * C), hs = (sat, l, a) => (a == null ? `hsl(${H} ${sat}% ${l}%)` : `hsl(${H} ${sat}% ${l}% / ${a})`);
    const v = dark ? {
      accent: hs(k(63), 78), 'accent-ink': hs(40, 12), 'accent-soft': hs(k(63), 78, 0.18), deep: hs(k(60), 86), 'deep-ink': hs(40, 12),
      surface: hs(20, 19), 'surface-2': hs(18, 24), ink: hs(50, 95), 'ink-2': hs(28, 74), line: hs(100, 92, 0.14),
      glass: hs(23, 18, 0.68), 'glass-heavy': hs(23, 15, 0.8), 'glass-edge': hs(100, 91, 0.16), 'glass-hi': hs(100, 94, 0.22), 'glass-lo': hs(100, 94, 0.05),
      focus: hs(100, 85), sea: hs(18, 15), land: hs(15, 32), 'land-line': hs(18, 15), 'logo-tile': hs(13, 19), 'logo-pin': hs(k(70), 64),
    } : {
      accent: hs(k(38), 47), 'accent-ink': '#ffffff', 'accent-soft': hs(k(55), 68, 0.22), deep: hs(k(36), 30), 'deep-ink': hs(60, 97),
      surface: hs(70, 98.5), 'surface-2': hs(45, 93.5), ink: hs(28, 17), 'ink-2': hs(16, 40), line: hs(30, 37, 0.16),
      glass: hs(70, 98, 0.7), 'glass-heavy': hs(70, 97.5, 0.8), 'glass-edge': 'rgba(255, 255, 255, .72)',
      focus: hs(k(42), 42), sea: hs(45, 94), land: hs(25, 80), 'land-line': hs(50, 97), 'logo-tile': hs(55, 95), 'logo-pin': hs(k(50), 52),
    };
    return Object.entries(v).map(([n, x]) => `--${n}:${x};`).join('');
  }
  function bgStyles() {
    let css = '';
    for (const b of BGS) {
      if (!b.id) continue;
      const sel = `:root[data-bg="${b.id}"]`;
      css += `${sel}{--tint:${b.l};--bg-night:${b.n};${themeVars(b.h, b.c, false)}}${sel} .bg-pat{background-image:url("${bgImg(b.id)}");}@media (prefers-color-scheme: dark){${sel}:not([data-theme="light"]){--tint:${b.d};${themeVars(b.h, b.c, true)}}}:root[data-theme="dark"][data-bg="${b.id}"]{--tint:${b.d};${themeVars(b.h, b.c, true)}}`;
    }
    document.body.append(h('style', { id: 'bg-styles' }, css));
    const bd = $('.backdrop'); if (bd && !$('.bg-pat', bd)) bd.append(h('i', { class: 'bg-pat' }));
    const tp = document.getElementById('top-profile'); if (tp && !tp.dataset.icon) tp.dataset.icon = tp.innerHTML;
  }

  // ---------- streak flame: days in a row with some learning ----------
  const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl-o" d="M12 2.2c.7 3.2 3.4 4.8 5 7.5 1.9 3.1 1.5 7.2-1.2 9.5a6.7 6.7 0 0 1-10.7-6.3c.4-2.2 1.8-3.8 2.9-4.7-.1 1.6.4 3.1 1.6 3.9-.3-4.1.8-7.4 2.4-9.9z"/><path class="fl-i" d="M12.4 11.6c.4 1.6 1.9 2.5 2.2 4a3.1 3.1 0 0 1-2.6 3.7 3 3 0 0 1-3.4-2.8c-.1-1.4.6-2.4 1.4-3 .1.8.5 1.5 1.2 1.7.1-1.5.5-2.6 1.2-3.6z"/></svg>';
  function streakEl(cls, withText) {
    const n = streak(), lit = !!S.days[today()];
    const label = n ? `${n} ${plural(n, 'den', 'dny', 'dní')} v řadě` : 'Ohýnek zatím nehoří';
    const hint = !n ? 'Dokonči dnes lekci nebo kvíz a zapálíš ho.' : lit ? 'Dnes splněno, ohýnek hoří.' : 'Dnes se ještě uč, ať ohýnek nezhasne.';
    const el = h('a', { class: 'streak ' + (cls || '') + (lit ? ' lit' : '') + (n >= 30 ? ' magic' : n >= 7 ? ' hot' : ''), href: '#profil', title: label + '. ' + hint, 'aria-label': 'Ohýnek: ' + label + '. ' + hint });
    el.innerHTML = FLAME;
    // with text: just the flame and 'N dní v řadě' (the number is not repeated, the hint stays in the tooltip)
    if (withText) el.append(h('span', { class: 'streak-t' }, label)); else el.append(h('b', { class: 'num' }, n));
    return el;
  }
  const isDark = () => S.settings.theme === 'dark' || (S.settings.theme !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function themeBtn(cls, withText) {
    const dark = isDark(), label = dark ? 'Přepnout na světlý vzhled' : 'Přepnout na tmavý vzhled';
    return h('button', { type: 'button', class: 'theme-btn ' + cls, 'aria-label': label, title: label, onclick: () => { S.settings.theme = isDark() ? 'light' : 'dark'; S.sT = Date.now(); applyTheme(); save(); } },
      icon(dark ? 'sun' : 'moon'), withText ? h('span', null, dark ? 'Světlý vzhled' : 'Tmavý vzhled') : null);
  }
  function renderStreaks() {
    if (!C) return;
    const tb = $('.topbar'), tp = document.getElementById('top-profile');
    const top = streakEl('top-streak'); top.id = 'top-streak';
    const ot = document.getElementById('top-streak'); if (ot) ot.replaceWith(top); else if (tb && tp) tb.insertBefore(top, document.getElementById('top-theme') || tp);
    const side = streakEl('side-streak', true); side.id = 'side-streak';
    const os = document.getElementById('side-streak'), sf = $('.side-foot'); if (os) os.replaceWith(side); else if (sf) sf.prepend(side);
  }
  function flameToast() {
    const n = streak();
    $('.toast')?.remove(); clearTimeout(toastT);
    const t = h('div', { class: 'toast flame-toast', role: 'status' });
    t.innerHTML = FLAME;
    t.append(n > 1 ? `${n}. den v řadě! Ohýnek hoří dál.` : 'Ohýnek zapálen! Přijď zítra a série poroste.');
    document.body.append(t);
    toastT = setTimeout(() => t.remove(), 3600);
  }
  // Each account picks its own look (saved in its progress). This device also remembers the last signed-in account's
  // background and light/dark choice, so the sign-in screen (nobody signed in yet) looks the same for that person.
  const LOOK_KEY = 'gsh-look';
  const readLook = () => { try { return JSON.parse(localStorage.getItem(LOOK_KEY) || 'null'); } catch (e) { return null; } };
  const signedOut = () => !!window.KurzCloud && !Sync.uid;
  function applyProfile() {
    if (S.prof && AV_OLD[S.prof.av]) S.prof = { ...S.prof, av: AV_OLD[S.prof.av] };
    const u = C ? unlocked() : { av: new Set(AV_FREE), bg: new Set(['']) }, p = S.prof || {};
    const look = signedOut() ? readLook() : null;
    const bg = look ? (BGS.some((b) => b.id === look.bg) ? look.bg : '') : u.bg.has(p.bg) ? p.bg : '';
    if (!look && Sync.uid && Sync.loaded && C) { try { localStorage.setItem(LOOK_KEY, JSON.stringify({ bg, theme: S.settings.theme || 'system' })); } catch (e) { /* ignore */ } }
    if (bg) document.documentElement.setAttribute('data-bg', bg); else document.documentElement.removeAttribute('data-bg');
    const tp = document.getElementById('top-profile');
    if (tp) { tp.classList.toggle('has-av', !!(p.av && u.av.has(p.av))); if (p.av && u.av.has(p.av)) tp.replaceChildren(avatarEl(p.av, 'top')); else if (tp.dataset.icon) tp.innerHTML = tp.dataset.icon; }
    renderStreaks();
  }

  function confetti() {
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    const cols = ['#f4a6c0', '#c9b6f2', '#9fd8c5', '#ffd59e', '#a8d4f5', '#f7c6d6'];
    for (let i = 0; i < 36; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.2).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 80 - 40)}px` }));
    return box;
  }
  function celebrate(list) {
    $('.reward-modal')?.remove();
    const first = list[0], n = list.length;
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
    const use = first.av
      ? h('button', { class: 'btn accent', type: 'button', onclick: () => { setProf('av', first.av); close(); toast('Profilovka nastavena'); } }, 'Nastavit jako profilovku')
      : first.wall ? h('button', { class: 'btn accent', type: 'button', onclick: () => { S.settings.wall = first.wall; S.sT = Date.now(); applyTheme(); save(); close(); toast('Tapeta nastavena'); } }, 'Nastavit tapetu')
      : null;
    const m = h('div', { class: 'reward-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nová odměna' },
      h('div', { class: 'reward-card' }, confetti(),
        h('span', { class: 'eyebrow' }, n > 1 ? `${n} ${plural(n, 'nová odměna', 'nové odměny', 'nových odměn')}` : 'Nová odměna'),
        h('div', { class: 'reward-hero' }, rewardEl(first, 'xl')),
        h('h2', null, first.name),
        h('p', null, first.how),
        h('p', { class: 'reward-got' }, 'Získáváš ' + rewardName(first).replace(/profilovka/, 'profilovku').replace(/^tapeta/, 'tapetu')),
        n > 1 ? h('div', { class: 'reward-more' }, list.slice(1).map((b) => h('div', { class: 'reward-mini' }, rewardEl(b, 'sm'), h('span', null, h('b', null, b.name), h('small', null, rewardName(b)))))) : null,
        h('div', { class: 'row reward-actions' }, use, h('button', { class: 'btn', type: 'button', onclick: close }, 'Pokračovat')),
        h('a', { href: '#profil', onclick: () => close() }, 'Všechny odměny v profilu')));
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    document.body.append(m);
    (use || m.querySelector('.btn')).focus({ preventScroll: true });
  }

  // ---------- topic and module tests (checkpoints of the main progress) ----------
  function viewCheckpointTest(main, kind, id) {
    const isTopic = kind === 't', t = isTopic ? topicById(id) : null;
    const pool = isTopic ? t.questions : topicsOf(id).flatMap((x) => x.questions);
    const n = isTopic ? 12 : 20;
    const title = isTopic ? 'Test tématu: ' + short(t) : 'Test modulu ' + id;
    const P = progressOf(S), best = isTopic ? P.topic[t.id].best : P.mod[id].best;
    const back = isTopic ? { href: 'tema-' + t.id, label: t.title } : { href: 'lekce', label: 'Lekce' };
    const lessonsLeft = isTopic ? P.topic[t.id].L - P.topic[t.id].done : P.mod[id].L - P.mod[id].done;
    main.append(h('div', { class: isTopic ? 'wrap checkpoint-wrap' : 'wrap' },
      h('a', { class: 'back', href: '#' + back.href }, icon('left'), back.label),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, isTopic ? `${modName(t.module)} · test tématu` : 'Test modulu'), h('h1', null, isTopic ? short(t) : 'Modul ' + id + ' celý'),
        h('p', null, isTopic ? `${n} otázek z celého tématu. Výsledek uvidíš po odevzdání. Do pokroku se počítá od ${PASS} %.` : `${n} otázek ze všech témat modulu (${topicsOf(id).map(short).join(', ')}). Výsledek uvidíš po odevzdání. Do pokroku se počítá od ${PASS} %.`)),
      h('div', { class: 'card stack checkpoint-card' },
        h('div', { class: 'row' }, h('span', { style: 'flex:1' }, 'Nejlepší výsledek'), h('b', { class: 'num' }, best == null ? 'zatím žádný' : best + ' %'), best != null && best >= PASS ? h('span', { class: 'pill ok' }, 'splněno') : null),
        lessonsLeft > 0 ? h('p', { class: 'muted' }, `Ještě ti ${plural(lessonsLeft, 'zbývá', 'zbývají', 'zbývá')} ${lessonsLeft} ${plural(lessonsLeft, 'lekce', 'lekce', 'lekcí')}. Test můžeš zkusit hned, ale po lekcích půjde líp.`) : null,
        h('div', null, h('button', { class: 'btn accent', type: 'button', onclick: () => start() }, 'Spustit test', icon('right')))),
      isTopic ? lessonRail(t) : null));
    function start() {
      let qs;
      if (isTopic) qs = shuffle(pool).slice(0, n);
      else { const ts = topicsOf(id), per = Math.ceil(n / ts.length); qs = shuffle(ts.flatMap((x) => shuffle(x.questions).slice(0, per))).slice(0, n); }
      main.replaceChildren();
      runQuiz(main, { title, back, questions: qs, mode: 'exam', kind: { k: kind, id }, onDone: (res) => [h('a', { class: 'btn primary', href: '#profil' }, 'Můj pokrok', icon('right'))] });
    }
  }
  const testBtn = (kind, id, label, cls) => h('a', { class: 'btn small' + (cls ? ' ' + cls : ''), href: '#' + (kind === 't' ? 'testtema-' : 'testmodul-') + id }, label);

  // ---------- my profile: progress, activity, badges, collection ----------
  // long collections show one row first; "Zobrazit vše" opens the rest (always starts collapsed again)
  // on a phone the collapsed row scrolls sideways, with the next item peeking in
  function oneRow(grid) {
    let open = false, w = 0;
    const btn = h('button', { type: 'button', class: 'btn small ghost more-btn', hidden: true });
    const fit = () => {
      const items = [...grid.children];
      items.forEach((x) => x.classList.remove('more-hidden'));
      grid.classList.remove('more-row');
      if (!items.length || !grid.clientWidth) return;
      const top = items[0].offsetTop, extra = items.filter((x) => x.offsetTop > top + 2);
      btn.hidden = !extra.length;
      if (!extra.length) return;
      btn.textContent = open ? 'Zobrazit méně' : `Zobrazit vše (${items.length})`;
      if (open) return;
      if (grid.clientWidth < 600) { grid.classList.add('more-row'); grid.scrollLeft = 0; } else extra.forEach((x) => x.classList.add('more-hidden'));
    };
    btn.addEventListener('click', () => { open = !open; fit(); if (!open) grid.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    if (window.ResizeObserver) new ResizeObserver(() => { const nw = grid.clientWidth; if (nw && Math.abs(nw - w) > 4) { w = nw; fit(); } }).observe(grid);
    // also once right after the view is on the page (a tab in the background gets no resize callback until shown)
    setTimeout(() => { if (!w && grid.isConnected && grid.clientWidth) { w = grid.clientWidth; fit(); } }, 60);
    return [grid, btn];
  }
  function viewProfile(main) {
    const P = progressOf(S), x = rewardCtx(S), B = badges(), earned = new Set(earnedOf(x).map((b) => b.id)), U = unlocked(), prof = S.prof || {};
    const st = streak(), activeDays = Object.values(S.days).filter((c) => c > 0).length;
    const checks = (S.log || []).filter((e) => e.k === 'l');
    const avgCheck = checks.length ? Math.round(checks.reduce((a, e) => a + scoreOf(e), 0) / checks.length) : null;
    const nb = nextBadge(x);
    let chart = null, lastW = 0;
    const timeBox = h('div', { class: 'stack' });
    const row3 = (label, v, max) => h('div', { class: 'prog-row' }, h('span', null, label), h('div', { class: 'bar ok' }, h('i', { style: `width:${(v / max) * 100}%` })), h('b', { class: 'num' }, `${v}/${max}`));
    const modCard = (m) => {
      const M = P.mod[m];
      return h('div', { class: 'card stack mod-card' },
        h('div', { class: 'row' }, h('h3', { style: 'flex:1' }, modName(m)), h('b', { class: 'num pct-big' }, pct(M.frac) + ' %')),
        h('div', { class: 'bar ok' }, h('i', { style: `width:${pct(M.frac)}%` })),
        topicsOf(m).map((t) => { const T = P.topic[t.id]; return h('div', { class: 'mod-topic' },
          h('div', { style: 'min-width:0;flex:1' }, h('a', { href: '#tema-' + t.id, class: 't' }, short(t)), h('div', { class: 'muted s' }, `lekce ${T.done}/${T.L} · test ${T.best == null ? 'zatím ne' : T.best + ' %'}`)),
          T.passed ? h('span', { class: 'pill ok' }, icon('check'), 'test') : testBtn('t', t.id, 'Test tématu', T.done === T.L ? 'accent' : '')); }),
        h('div', { class: 'mod-topic' }, h('div', { style: 'min-width:0;flex:1' }, h('span', { class: 't' }, 'Test modulu ' + m), h('div', { class: 'muted s' }, M.best == null ? 'zatím nezkoušeno' : 'nejlépe ' + M.best + ' %')),
          M.passed ? h('span', { class: 'pill ok' }, icon('check'), 'splněno') : testBtn('m', m, 'Test modulu', M.tPassed === M.T ? 'accent' : '')));
    };
    const badgeCard = (b) => {
      const got = earned.has(b.id), [v, max] = b.p(x), hide = b.secret && !got;
      return h('div', { class: 'badge-card' + (got ? ' got' : '') },
        h('div', { class: 'badge-img' }, hide ? h('span', { class: 'av av-md av-secret' }, '?') : rewardEl(b, 'md'), got ? null : h('span', { class: 'lock' }, icon('lock'))),
        h('b', null, hide ? 'Tajná odměna' : b.name),
        h('span', { class: 'muted' }, hide ? 'Přijdeš na ni časem.' : b.how),
        got ? h('span', { class: 'got-l' }, icon('check'), 'získáno') : (max > 1 && !hide ? h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(100, (v / max) * 100)}%` })) : null));
    };
    const avGrid = h('div', { class: 'pick-grid' }, [...AV_FREE, ...B.filter((b) => b.av).map((b) => b.av)].map((id) => {
      const ok = U.av.has(id), b = B.find((y) => y.av === id), hide = b && b.secret && !ok;
      return h('button', { type: 'button', class: 'pick', 'aria-pressed': String(prof.av === id), disabled: !ok, title: ok ? AV_NAME[id] : hide ? 'Tajná odměna' : 'Odemkne se: ' + b.how,
        onclick: () => { setProf('av', prof.av === id ? '' : id); route(); } }, hide ? h('span', { class: 'av av-md av-secret' }, '?') : avatarEl(id, 'md'), h('span', null, hide ? '???' : AV_NAME[id]), ok ? null : h('span', { class: 'lock' }, icon('lock')));
    }));
    const bgGrid = h('div', { class: 'pick-grid' }, BGS.map((g) => {
      const ok = U.bg.has(g.id), b = B.find((y) => y.bg === g.id);
      return h('button', { type: 'button', class: 'pick', 'aria-pressed': String((prof.bg || '') === g.id), disabled: !ok, title: ok ? g.name : 'Odemkne se: ' + b.how,
        onclick: () => { setProf('bg', g.id); route(); } }, bgSwatch(g.id, 'md'), h('span', null, g.name), ok ? null : h('span', { class: 'lock' }, icon('lock')));
    }));
    const recent = (S.log || []).slice(-6).reverse();
    const nameOf = (e) => (e.k === 's' ? 'Vzorový test: ' + ((C.samples || []).find((x) => x.id === e.id)?.title || e.id) : e.k === 'l' ? (IDX.lessons[e.id] ? 'Ověření: ' + IDX.lessons[e.id].title : 'Ověření lekce') : e.k === 't' ? 'Test tématu: ' + (topicById(e.id) ? short(topicById(e.id)) : e.id) : 'Test modulu ' + e.id);
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'profile-head card' },
        h('button', { type: 'button', class: 'profile-av', 'aria-label': 'Změnit profilovku', onclick: () => $('#sbirka').scrollIntoView({ behavior: 'smooth' }) }, avatarEl(prof.av && U.av.has(prof.av) ? prof.av : '', 'lg')),
        h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1 1 180px' }, h('span', { class: 'eyebrow' }, 'Můj profil'), h('h1', { class: 'ellipsis' }, Sync.email || 'Můj pokrok'),
          h('span', { class: 'muted' }, `${earned.size} z ${B.length} odznaků`), streakEl('streak-chip', true)),
        h('a', { class: 'btn small ghost', href: '#nastaveni' }, icon('gear'), 'Nastavení')),
      h('section', { class: 'card prog-hero' },
        ring(P.frac, pct(P.frac) + ' %', 'var(--accent)'),
        h('div', { class: 'stack', style: 'gap:10px;flex:1;min-width:0' },
          h('h3', null, 'Můj pokrok v kurzu'),
          row3('Lekce s ověřením', P.lessons, P.Ls), row3('Testy témat', P.tPassed, P.T), row3('Testy modulů', P.mPassed, P.M),
          h('p', { class: 'muted s' }, `Lekce tvoří polovinu pokroku, testy témat a testy modulů po čtvrtině. Test se počítá od ${PASS} %. Kartičky, simulace a vzorové testy jsou na procvičení a do pokroku se nepočítají.`))),
      nb ? h('a', { class: 'card next-reward', href: nb.b.id.startsWith('tema-') ? '#testtema-' + nb.b.id.slice(5) : nb.b.id.startsWith('modul-') ? '#testmodul-' + nb.b.id.slice(6) : '#' + nextStep().href },
        rewardEl(nb.b, 'md'), h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1' }, h('span', { class: 'eyebrow' }, 'Nejbližší odměna'), h('b', null, `${nb.b.name}: ${rewardName(nb.b)}`), h('span', { class: 'muted s' }, nb.b.how + (nb.max > 1 ? ` Máš ${Math.min(nb.v, nb.max)} z ${nb.max}.` : '')), nb.max > 1 ? h('div', { class: 'bar' }, h('i', { style: `width:${nb.f * 100}%` })) : null)) : null,
      h('section', { class: 'stack' }, h('h2', null, 'Po modulech'), h('div', { class: 'grid mod-grid' }, modules().map(modCard))),
      h('section', { class: 'stack' }, h('h2', null, 'Aktivita'),
        h('div', { class: 'kpis' },
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Ohýnek'), h('b', { class: 'num' }, st + ' ' + plural(st, 'den', 'dny', 'dní')), h('span', { class: 'muted' }, 'nejdelší série ' + x.dMax)),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Dní s učením'), h('b', { class: 'num' }, activeDays), h('span', { class: 'muted' }, 'celkem')),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Ověření lekcí'), h('b', { class: 'num' }, avgCheck == null ? '–' : avgCheck + ' %'), h('span', { class: 'muted' }, checks.length ? `průměr z ${checks.length} · ${x.perfect}× na 100 %` : 'zatím žádné')),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Simulace přijímaček'), h('b', { class: 'num' }, S.tests.length ? x.bestExam + ' %' : '–'), h('span', { class: 'muted' }, S.tests.length ? `nejlépe · ${S.tests.length}× zkoušeno` : 'zatím nezkoušeno'))),
        recent.length ? h('div', { class: 'card stack' }, h('h3', null, 'Poslední ověření a testy'), h('table', { class: 'num-table' }, h('tbody', null, recent.map((e) => h('tr', null, h('td', null, nameOf(e)), h('td', { class: 'muted', style: 'white-space:nowrap' }, new Date(e.ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })), h('td', { class: 'v' }, scoreOf(e) + ' %')))))) : null),
      h('section', { class: 'stack' }, h('h2', null, 'Odznaky'), h('p', { class: 'muted' }, 'Za odznaky dostaneš nové profilovky a tapety. Čím těžší odznak, tím vzácnější profilovka: běžná, vzácná, epická, legendární.'), ...oneRow(h('div', { class: 'badge-grid' }, B.map(badgeCard)))),
      h('section', { class: 'stack', id: 'sbirka' }, h('h2', null, 'Profilovka'), ...oneRow(avGrid), h('h2', null, 'Tapeta'), h('div', { class: 'card stack' }, ...oneRow(wallPicker()))));
    main.append(wrap);
    const ro = new ResizeObserver(() => { const w = timeBox.clientWidth; if (chart && w && Math.abs(w - lastW) > 4) { lastW = w; chart._draw(); } });
    ro.observe(timeBox);
    let alive = true;
    if (Sync.uid && window.KurzCloud && window.KurzCloud.myStats) {
      window.KurzCloud.myStats(Sync.uid).then((d) => {
        if (!alive) return;
        const end = today(), days = d && d.days ? d.days : {};
        const rows = Array.from({ length: 14 }, (_, i) => { const k = dayKey(end - 13 + i); return { k, label: fmtDay(k), t: days[k] || {}, tt: sumOf(days[k]) }; }).map((r) => ({ ...r, v: Math.round(r.tt / 60) }));
        const week = rows.slice(-7).reduce((a, r) => a + r.tt, 0), total = Object.values(days).reduce((a, v) => a + sumOf(v), 0);
        chart = barChart(rows, 'Čas v kurzu po dnech v minutách', (v) => (Number.isInteger(v) ? String(v) : null),
          (r) => [h('b', null, fmtDay(r.k) + ': ' + fmtDur(r.tt)), ...(r.tt ? AREAS.filter(([a]) => r.t[a] >= 30).map(([a, l]) => h('div', null, l + ' · ' + fmtDur(r.t[a]))) : [h('div', null, 'nic')])]);
        timeBox.replaceChildren(h('p', { class: 'muted' }, `Posledních 7 dní ${fmtDur(week)}, celkem ${fmtDur(total)}. Počítá se jen čas, kdy je kurz na obrazovce a pracuješ s ním.`), chart);
        lastW = timeBox.clientWidth; chart._draw();
      }).catch(() => { if (alive) timeBox.replaceChildren(h('p', { class: 'muted' }, 'Čas se teď nepodařilo načíst.')); });
    }
    return () => { alive = false; ro.disconnect(); };
  }

  function moduleTestCard(m) {
    const M = progressOf(S).mod[m];
    return h('div', { class: 'card mod-test' }, icon('test'),
      h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('b', null, `Test modulu ${m}`),
        h('span', { class: 'muted s' }, M.best == null ? `20 otázek ze všech témat modulu. Do pokroku se počítá od ${PASS} %.` : `Nejlépe ${M.best} %` + (M.passed ? '' : ` · počítá se od ${PASS} %`))),
      M.passed ? h('span', { class: 'pill ok' }, icon('check'), 'splněno') : testBtn('m', m, 'Spustit', M.tPassed === M.T ? 'accent' : ''));
  }
  function checkpointList() {
    const P = progressOf(S);
    const row = (href, m, label, best, passed) => h('a', { class: 'cp-row', href }, h('span', { class: 'mono' }, 'M' + m), h('span', { class: 't' }, label), h('b', { class: 'num' }, best == null ? '–' : best + ' %'), passed ? h('span', { class: 'pill ok' }, icon('check')) : h('span', { class: 'pill' }, 'spustit'));
    return h('div', { class: 'cp-list' }, modules().map((m) => [
      ...topicsOf(m).map((t) => row('#testtema-' + t.id, m, 'Test tématu: ' + short(t), P.topic[t.id].best, P.topic[t.id].passed)),
      row('#testmodul-' + m, m, `Test modulu ${m}`, P.mod[m].best, P.mod[m].passed),
    ]));
  }

  // ---------- router ----------
  const NAV = [
    { id: 'domu', label: 'Přehled', icon: 'home', tab: true },
    { id: 'lekce', label: 'Lekce', icon: 'book', tab: true },
    { id: 'karticky', label: 'Kartičky', icon: 'cards', tab: true, badge: () => dueCount() },
    { id: 'test', label: 'Simulace přijímaček', icon: 'test', tab: true },
    { id: 'vzory', label: 'Vzorové testy', icon: 'flag', tab: true },
    { id: 'chyby', label: 'Moje chyby', icon: 'redo', badge: () => wrongList().length },
    { id: 'pojmy', label: 'Slovníček pojmů', icon: 'search' },
    { id: 'profil', label: 'Můj profil', icon: 'star' },
    { id: 'nastaveni', label: 'Nastavení', icon: 'gear' },
  ];
  let cleanup = null;
  function renderNav(cur) {
    const tp = document.getElementById('top-profile'); if (tp) { if (cur === 'profil') tp.setAttribute('aria-current', 'page'); else tp.removeAttribute('aria-current'); }
    const ts = document.getElementById('top-set'); if (ts) { if (cur === 'nastaveni') ts.setAttribute('aria-current', 'page'); else ts.removeAttribute('aria-current'); }
    const side = $('#sidenav'), tab = $('#tabbar');
    side.replaceChildren(...NAV.map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { class: 'nav-link', href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.label, b ? h('span', { class: 'badge' + (n.id === 'chyby' ? ' soft' : '') }, b) : null);
    }));
    tab.replaceChildren(...NAV.filter((n) => n.tab).map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.id === 'test' ? 'Simulace' : n.id === 'vzory' ? 'Vzory' : n.label, b ? h('span', { class: 'badge' }, b > 99 ? '99+' : b) : null);
    }));
  }
  function route() {
    if (!C || (window.KurzCloud && !Sync.uid)) return;
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    applyProfile();
    const hash = decodeURIComponent(location.hash.slice(1)) || 'domu';
    const main = $('#main');
    main.replaceChildren();
    let nav = hash;
    const [head, ...rest] = hash.split('-');
    const arg = rest.join('-');
    if (hash === 'domu') viewHome(main);
    else if (hash === 'lekce') viewLessons(main);
    else if (head === 'tema' && topicById(arg)) { nav = 'lekce'; viewTopic(main, topicById(arg)); }
    else if (head === 'l' && IDX.lessons[arg]) { nav = 'lekce'; viewLesson(main, IDX.lessons[arg]); }
    else if (head === 'kviz' && topicById(arg)) { nav = 'lekce'; viewTopicQuiz(main, topicById(arg)); }
    else if (head === 'karticky') { nav = 'karticky'; viewCards(main, arg && topicById(arg) ? arg : ''); }
    else if (head === 'testtema' && arg !== 'mapa' && topicById(arg)) { nav = 'lekce'; viewCheckpointTest(main, 't', arg); }
    else if (head === 'testmodul' && modules().map(String).includes(arg)) { nav = 'lekce'; viewCheckpointTest(main, 'm', +arg); }
    else if (hash === 'profil') { cleanup = viewProfile(main); }
    else if (hash === 'test') viewTestSetup(main);
    else if (hash === 'chyby') viewWrong(main);
    else if (hash === 'vzory') viewSamples(main);
    else if (head === 'vzor' && sampleById(arg)) { nav = 'vzory'; viewSample(main, sampleById(arg)); }
    else if (hash === 'pojmy') viewGlossary(main);
    else if (hash === 'nastaveni') viewSettings(main);
    else { nav = 'domu'; viewHome(main); }
    renderNav(nav);
    window.scrollTo(0, 0);
    setTimeout(checkRewards, 600);
  }
  const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

  // ---------- views: home ----------
  function nextStep() {
    const due = dueCount();
    if (due >= 15) return { e: 'Opakování', t: `Máš ${due} kartiček k zopakování`, p: 'Rozložené opakování je nejúčinnější způsob, jak si látku udržet. Začni jím.', href: 'karticky', b: 'Opakovat kartičky' };
    const P = progressOf(S);
    for (const m of modules()) {
      for (const t of topicsOf(m)) {
        const l = t.lessons.find((x) => !S.lessons[x.id]);
        if (l) return { e: `${t.title} · lekce ${l._n}`, t: l.title, p: 'Přečti si lekci a hned si ověř pár otázkami, co si z ní pamatuješ.', href: 'l-' + l.id, b: 'Otevřít lekci' };
        if (!P.topic[t.id].passed) return { e: `Modul ${m} · test tématu`, t: short(t), p: `Lekce tohoto tématu máš prošlé. Dej si test z celého tématu, do pokroku se počítá od ${PASS} %.`, href: 'testtema-' + t.id, b: 'Spustit test tématu' };
      }
      if (!P.mod[m].passed) return { e: 'Test modulu', t: `Modul ${m} celý`, p: `Všechna témata modulu ${m} máš splněná. Poslední krok je test z celého modulu.`, href: 'testmodul-' + m, b: 'Spustit test modulu' };
    }
    const weakest = C.topics.map((t) => ({ t, s: topicStats(t).qs })).sort((a, b) => a.s - b.s)[0];
    if (weakest && weakest.s < 0.8) return { e: 'Procvičování', t: weakest.t.title, p: `Tady máš zatím zvládnuto ${pct(weakest.s)} % otázek. Projeď kvíz z tohoto tématu.`, href: 'kviz-' + weakest.t.id, b: 'Spustit kvíz' };
    return { e: 'Generálka', t: 'Simulace přijímaček', p: 'Látku máš prošlou. Zkus si simulaci: 25 otázek a–d v poměru 8 : 8 : 9 jako u zkoušky.', href: 'test', b: 'Spustit simulaci' };
  }
  function viewHome(main) {
    const ns = nextStep();
    const days = S.settings.testDate ? Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000) : null;
    const ov = overall();
    const lessonsLeft = IDX.lessonOrder.filter((id) => !S.lessons[id]).length;
    const st = streak();
    const lastTest = S.tests[S.tests.length - 1];
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('h1', null, 'Příprava na přijímačky')),
      h('section', { class: 'hero' },
        h('div', { class: 'card next-step' }, h('span', { class: 'eyebrow' }, 'Doporučený další krok'), h('h3', null, ns.t), h('p', null, ns.p), h('a', { class: 'btn', href: '#' + ns.href }, ns.b, icon('right'))),
        h('div', { class: 'card countdown' },
          days != null && days >= 0
            ? [h('span', { class: 'eyebrow' }, 'Do přijímaček zbývá'), h('div', { class: 'big' }, days), h('span', { class: 'muted' }, plural(days, 'den', 'dny', 'dní') + ' · ' + new Date(S.settings.testDate).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' }))]
            : [h('span', { class: 'eyebrow' }, 'Termín přijímaček'), h('p', null, 'Vyber termín zkoušky (21. 1. nebo 16. 6. 2027) a kurz ti rozplánuje učení na každý den.'), h('a', { class: 'btn small', href: '#nastaveni' }, 'Nastavit termín')],
          h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { class: 'bar ok', style: 'flex:1' }, h('i', { style: `width:${pct(ov)}%` })), h('b', { class: 'num' }, pct(ov) + ' %')),
          h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'pokrok v kurzu'),
          streakEl('streak-chip', true))),
    );
    const nb = nextBadge(rewardCtx(S));
    if (nb) wrap.append(h('a', { class: 'card next-reward', href: '#profil' }, rewardEl(nb.b, 'md'), h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1' }, h('span', { class: 'eyebrow' }, 'Nejbližší odměna'), h('b', null, `${nb.b.name}: ${rewardName(nb.b)}`), h('span', { class: 'muted s' }, nb.b.how + (nb.max > 1 ? ` Máš ${Math.min(nb.v, nb.max)} z ${nb.max}.` : '')), nb.max > 1 ? h('div', { class: 'bar' }, h('i', { style: `width:${nb.f * 100}%` })) : null), icon('right')));
    if (days != null && days > 0) {
      const due = dueCount();
      const perDay = Math.ceil(lessonsLeft / Math.max(1, days - 1));
      const items = [];
      if (lessonsLeft) items.push(['Dnes', `${Math.min(perDay, lessonsLeft)} ${plural(Math.min(perDay, lessonsLeft), 'nová lekce', 'nové lekce', 'nových lekcí')} + krátký kvíz po každé`]);
      items.push(['Dnes', `${due} ${plural(due, 'kartička', 'kartičky', 'kartiček')} k opakování${due ? '' : ' – zatím nic, nové kartičky se otevřou s lekcemi'}`]);
      if (!lessonsLeft) items.push(['Dnes', 'kvíz z nejslabšího tématu a jeden vzorový test']);
      if (days > 1) items.push(['Den před', 'simulace přijímaček + projít „Moje chyby“']);
      wrap.append(h('section', { class: 'card stack' }, h('h3', null, 'Plán na dnešek'), h('ul', { class: 'plan-list' }, items.map(([a, b]) => h('li', null, h('span', { class: 'mono' }, a), h('span', null, b))))));
    }
    wrap.append(
      h('section', { class: 'stack' }, h('h2', null, 'Témata'),
        h('div', { class: 'grid' }, C.topics.map((t) => {
          const s = topicStats(t);
          return h('a', { class: 'card topic-card', href: '#tema-' + t.id },
            h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, modName(t.module)), h('span', { class: 'pct' }, pct(s.score) + ' %')),
            h('h3', null, t.title), h('p', null, t.summary),
            h('div', { class: 'bar' }, h('i', { style: `width:${pct(s.score)}%` })),
            h('span', { class: 'mono muted' }, `${s.done}/${s.L} lekcí · ${s.best == null ? 'test zatím ne' : 'test ' + s.best + ' %' + (s.passed ? ' ✓' : '')}`));
        }))),
      h('section', { class: 'stack' }, h('h2', null, 'Procvičování'),
        h('div', { class: 'tiles' },
          tile('cards', 'Kartičky', `${dueCount()} k opakování dnes`, '#karticky'),
          tile('test', 'Simulace přijímaček', lastTest ? `poslední ${lastTest.score} %` : '25 otázek a–d jako u zkoušky', '#test'),
          tile('flag', 'Vzorové testy', 'vzor FPH 2024 a cvičná sada', '#vzory'),
          tile('redo', 'Moje chyby', `${wrongList().length} otázek k opravě`, '#chyby'),
          tile('search', 'Slovníček', 'všechny pojmy na jednom místě', '#pojmy'))),
    );
    main.append(wrap);
  }
  const tile = (ic, t, s, href) => h('a', { class: 'tile', href }, icon(ic), h('b', null, t), h('span', null, s));

  // ---------- views: lessons ----------
  function viewLessons(main) {
    main.append(h('div', { class: 'wrap lessons-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Obsah kurzu'), h('h1', null, 'Lekce'), h('p', null, 'Látka k přijímací zkoušce: marketing, management a makroekonomie. Každou lekci zakončuje krátké ověření, každé téma test tématu a každý modul test modulu. Části označené „Nad rámec prezentací“ jdou nad podklady a opírají se o doporučenou literaturu FPH.')),
      modules().map((m) => [topicsOf(m).map((t) => topicBlock(t)), moduleTestCard(m)])));
  }
  function topicBlock(t, open) {
    const s = topicStats(t);
    return h('section', { class: 'stack' },
      h('div', { class: 'row' }, h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('span', { class: 'eyebrow' }, modName(t.module) + ' · ' + pct(s.score) + ' % hotovo'), h('h2', null, h('a', { href: '#tema-' + t.id, style: 'color:inherit;text-decoration:none' }, t.title))),
        testBtn('t', t.id, s.passed ? 'Test ✓' : 'Test', s.done === s.L && !s.passed ? 'accent' : ''), h('a', { class: 'btn small', href: '#kviz-' + t.id }, 'Kvíz'), h('a', { class: 'btn small', href: '#karticky-' + t.id }, 'Kartičky')),
      h('div', { class: 'lesson-list' }, t.lessons.map((l) => h('a', { class: 'lesson-row', href: '#l-' + l.id },
        h('span', { class: 'idx' }, String(l._n).padStart(2, '0')),
        h('div', { style: 'min-width:0' }, h('div', { class: 't' }, l.title, l.extra ? h('span', { class: 'extra-tag' }, 'nad rámec') : null), h('div', { class: 's' }, l.source || '')),
        h('span', { class: 'check', 'data-done': S.lessons[l.id] ? '1' : '0', 'aria-label': S.lessons[l.id] ? 'hotovo' : 'nezačato' }, S.lessons[l.id] ? icon('check') : null)))));
  }
  function viewTopic(main, t) {
    const s = topicStats(t);
    main.append(h('div', { class: 'wrap topic-wrap' },
      h('a', { class: 'back', href: '#lekce' }, icon('left'), 'Všechny lekce'),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, modName(t.module)), h('h1', null, t.title), h('p', null, t.summary)),
      h('div', { class: 'tiles' },
        h('div', { class: 'tile stat' }, h('span', null, 'Lekce'), h('b', { class: 'num' }, `${s.done} / ${s.L}`)),
        h('a', { class: 'tile stat', href: '#testtema-' + t.id }, h('span', null, s.passed ? 'Test tématu ✓' : 'Test tématu'), h('b', { class: 'num' }, s.best == null ? 'spustit' : s.best + ' %')),
        h('div', { class: 'tile stat' }, h('span', null, 'Otázky zvládnuté'), h('b', { class: 'num' }, pct(s.qs) + ' %')),
        h('div', { class: 'tile stat' }, h('span', null, 'Kartičky zapamatované'), h('b', { class: 'num' }, pct(s.cs) + ' %'))),
      topicBlock(t)));
  }

  function renderBlock(b) {
    switch (b.type) {
      case 'text': return h('div', { class: 'blk-text', html: md(b.md) });
      case 'keypoints': return h('div', { class: 'blk-key' }, h('h4', null, b.title || 'Zapamatuj si'), h('ul', null, (b.items || []).map((i) => h('li', { html: mdInline(i) }))));
      case 'definition': return h('dl', { class: 'blk-def' }, h('dt', null, b.term), h('dd', { html: mdInline(b.md) }));
      case 'table': return h('div', { class: 'blk-table' }, b.title ? h('h4', null, b.title) : null, h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, (b.headers || []).map((x) => h('th', { html: mdInline(x) })))), h('tbody', null, (b.rows || []).map((r) => h('tr', null, r.map((x) => h('td', { html: mdInline(x) }))))))));
      case 'steps': return h('div', { class: 'blk-steps' }, b.title ? h('h4', null, b.title) : null, h('ol', null, (b.items || []).map((i) => h('li', null, h('div', null, i.label ? h('b', null, String(i.label).replace(/^\d+\.\s+/, '')) : null, h('span', { html: mdInline(i.md || i.text || '') }))))));
      case 'compare': return h('div', { class: 'blk-compare' }, [b.left, b.right].filter(Boolean).map((s) => h('div', null, h('h4', null, s.title), h('ul', null, (s.items || []).map((i) => h('li', { html: mdInline(i) }))))));
      case 'tip': return h('div', { class: 'blk-tip' }, icon('bulb'), h('div', { html: mdInline(b.md || b.text || '') }));
      case 'extra': return h('div', { class: 'blk-extra' }, h('span', { class: 'extra-tag' }, icon('book'), 'Nad rámec prezentací · opírá se o: ' + (b.basis || 'doporučenou literaturu')), b.title ? h('h4', null, b.title) : null, b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null, b.items && b.items.length ? h('ul', null, b.items.map((i) => h('li', { html: mdInline(i) }))) : null);
      case 'graf': case 'kalkulacka': case 'matice': case 'retez': case 'schema': case 'kvadrant': case 'pyramida': case 'cyklus': case 'osa': return window.KurzGrafy ? window.KurzGrafy[b.type](b, h, md) : null;
      default: return b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null;
    }
  }
  // desktop only (CSS hides it on narrower screens): the topic's lessons next to the open lesson
  function lessonRail(t, l) {
    const s = topicStats(t);
    return h('aside', { class: 'card lesson-rail', 'aria-label': 'Lekce v tématu' },
      h('span', { class: 'eyebrow' }, `V tématu · ${s.done} z ${s.L} hotovo`), h('b', null, t.title),
      h('div', { class: 'bar' }, h('i', { style: `width:${pct(s.L ? s.done / s.L : 0)}%` })),
      h('nav', { class: 'rail-list', 'aria-label': 'Lekce v tématu' }, t.lessons.map((x) => h('a', { class: 'rail-row', href: '#l-' + x.id, 'aria-current': x === l ? 'page' : null },
        h('span', { class: 'mono' }, String(x._n).padStart(2, '0')), h('span', null, x.title), S.lessons[x.id] ? icon('check') : null))),
      l ? h('a', { class: 'btn small', href: '#testtema-' + t.id }, 'Test tématu') : null);
  }
  function viewLesson(main, l) {
    const t = topicById(l._topic);
    const idx = t.lessons.indexOf(l);
    const prev = t.lessons[idx - 1], next = t.lessons[idx + 1];
    const checkQs = shuffle(t.questions.filter((q) => q.lesson === l.id)).slice(0, 5);
    const wrap = h('div', { class: 'wrap lesson-wrap' },
      h('a', { class: 'back', href: '#tema-' + t.id }, icon('left'), t.title),
      h('article', { class: 'lesson lesson-sheet' },
        h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, `${modName(t.module)} · lekce ${l._n} z ${t.lessons.length}`), h('h1', null, l.title), l.source ? h('span', { class: 'src' }, 'Zdroj: ' + l.source) : null, l.extra ? h('span', { class: 'extra-tag' }, icon('book'), 'Celá lekce je nad rámec prezentací') : null),
        (l.blocks || []).map(renderBlock),
        h('div', { class: 'lesson-foot' },
          prev ? h('a', { class: 'btn ghost', href: '#l-' + prev.id }, icon('left'), 'Předchozí') : h('span'),
          checkQs.length
            ? h('button', { class: 'btn accent', onclick: () => startCheck() }, 'Ověřit si lekci (' + checkQs.length + ' ' + plural(checkQs.length, 'otázka', 'otázky', 'otázek') + ')')
            : h('button', { class: 'btn accent', onclick: () => { S.lessons[l.id] = Date.now(); markActivity(); save(); go(next ? 'l-' + next.id : 'tema-' + t.id); } }, 'Označit jako hotové'))));
    wrap.append(lessonRail(t, l));
    main.append(wrap);
    function startCheck() {
      main.replaceChildren();
      runQuiz(main, {
        title: 'Ověření: ' + l.title, back: { href: 'l-' + l.id, label: 'Zpět do lekce' }, questions: checkQs, mode: 'practice',
        onDone: (res) => {
          S.lessons[l.id] = Date.now(); logAttempt('l', l.id, res.ok, res.n);
          return [
            next ? h('a', { class: 'btn primary', href: '#l-' + next.id }, 'Další lekce: ' + next.title, icon('right')) : h('a', { class: 'btn primary', href: '#testtema-' + t.id }, 'Test tématu', icon('right')),
            h('a', { class: 'btn', href: '#l-' + l.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Zpět do lekce'),
          ];
        },
      });
    }
  }

  // ---------- quiz engine ----------
  const TYPE_LABEL = { mc: 'Vyber jednu z možností', multi: 'Vyber všechny správné', tf: 'Pravda, nebo nepravda?', match: 'Přiřaď dvojice', order: 'Seřaď správně', cloze: 'Doplň' };
  function makeQuestion(q, opts) {
    const exam = opts.mode === 'exam';
    const box = h('div', { class: 'opts' });
    let answer = opts.saved ?? null; // current answer
    let locked = false;
    const onChange = () => opts.onChange && opts.onChange(answer);
    let grade = () => false, reveal = () => {}, answered = () => answer != null;
    const letters = 'abcdefgh';

    if (q.type === 'mc' || q.type === 'multi') {
      const order = opts.order || (q.fixed ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i)));
      opts.setOrder && opts.setOrder(order);
      const multi = q.type === 'multi';
      if (multi && !Array.isArray(answer)) answer = answer ? answer : [];
      const btns = order.map((oi, k) => {
        const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': multi ? String(answer.includes(oi)) : String(answer === oi) }, h('span', { class: 'k' }, letters[k]), h('span', { html: mdInline(q.options[oi]) }));
        b.addEventListener('click', () => {
          if (locked) return;
          if (multi) { answer = answer.includes(oi) ? answer.filter((x) => x !== oi) : [...answer, oi]; b.setAttribute('aria-pressed', String(answer.includes(oi))); }
          else { answer = oi; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (!exam && opts.instant) opts.instant(); }
          onChange();
        });
        b._oi = oi; return b;
      });
      box.append(...btns);
      answered = () => (multi ? answer && answer.length > 0 : answer != null);
      grade = () => (multi ? answer.length === q.answers.length && q.answers.every((a) => answer.includes(a)) : answer === q.answer);
      reveal = () => { locked = true; btns.forEach((b) => { const right = multi ? q.answers.includes(b._oi) : b._oi === q.answer; const chosen = multi ? answer.includes(b._oi) : answer === b._oi; if (right) b.classList.add('is-ok'); else if (chosen) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'tf') {
      box.className = 'tf';
      const mk = (val, label) => { const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': String(answer === val) }, label); b.addEventListener('click', () => { if (locked) return; answer = val; [bt, bf].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(); if (!exam && opts.instant) opts.instant(); }); b._v = val; return b; };
      const bt = mk(true, 'Pravda'), bf = mk(false, 'Nepravda');
      box.append(bt, bf);
      grade = () => answer === q.answer;
      reveal = () => { locked = true; [bt, bf].forEach((b) => { if (b._v === q.answer) b.classList.add('is-ok'); else if (answer === b._v) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'match') {
      box.className = 'match';
      const n = q.pairs.length;
      const rightOrder = opts.order || shuffle(q.pairs.map((_, i) => i));
      opts.setOrder && opts.setOrder(rightOrder);
      if (!Array.isArray(answer)) answer = new Array(n).fill(null); // answer[leftIndex] = rightIndex (original)
      let selLeft = null;
      const L = q.pairs.map((p, i) => h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(p[0]) })));
      const R = rightOrder.map((ri) => { const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(q.pairs[ri][1]) })); b._ri = ri; return b; });
      const paint = () => {
        L.forEach((b, i) => { b.classList.toggle('sel', selLeft === i); b.querySelector('.k').textContent = answer[i] != null ? String(i + 1) : ''; });
        R.forEach((b) => { const li = answer.indexOf(b._ri); b.querySelector('.k').textContent = li >= 0 ? String(li + 1) : ''; });
      };
      L.forEach((b, i) => b.addEventListener('click', () => { if (locked) return; if (answer[i] != null) { answer[i] = null; selLeft = i; } else selLeft = selLeft === i ? null : i; paint(); onChange(); }));
      R.forEach((b) => b.addEventListener('click', () => { if (locked) return; const cur = answer.indexOf(b._ri); if (cur >= 0) { answer[cur] = null; paint(); onChange(); return; } if (selLeft == null) { const free = answer.indexOf(null); if (free < 0) return; selLeft = free; } answer[selLeft] = b._ri; selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null; paint(); onChange(); }));
      L.forEach((b, i) => { b.querySelector('.k').textContent = ''; });
      selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null;
      box.append(h('div', { class: 'match-col' }, L), h('div', { class: 'match-col' }, R));
      paint();
      answered = () => answer.every((x) => x != null);
      grade = () => answer.every((ri, li) => ri === li);
      reveal = () => { locked = true; L.forEach((b, i) => { b.classList.add(answer[i] === i ? 'is-ok' : 'is-bad'); b.disabled = true; }); R.forEach((b) => { const li = answer.indexOf(b._ri); b.classList.add(li === b._ri ? 'is-ok' : 'is-bad'); b.disabled = true; }); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:4px;font-size:var(--t-sm)' }, h('b', null, 'Správně:'), q.pairs.map((p) => h('div', { html: `${mdInline(p[0])} → ${mdInline(p[1])}` })));
    } else if (q.type === 'order') {
      box.className = 'order-list';
      if (!Array.isArray(answer)) { let o = shuffle(q.items.map((_, i) => i)); if (o.every((x, i) => x === i) && o.length > 1) o = o.reverse(); answer = o; }
      const draw = () => {
        box.replaceChildren(...answer.map((ii, pos) => {
          const row = h('div', { class: 'order-item' }, h('span', { class: 'mono muted' }, pos + 1 + '.'), h('span', { class: 't', html: mdInline(q.items[ii]) }),
            h('span', { class: 'mv' },
              h('button', { type: 'button', 'aria-label': 'Posunout nahoru', disabled: locked || pos === 0, onclick: () => { [answer[pos - 1], answer[pos]] = [answer[pos], answer[pos - 1]]; draw(); onChange(); } }, icon('up')),
              h('button', { type: 'button', 'aria-label': 'Posunout dolů', disabled: locked || pos === answer.length - 1, onclick: () => { [answer[pos + 1], answer[pos]] = [answer[pos], answer[pos + 1]]; draw(); onChange(); } }, icon('down'))));
          if (locked) row.classList.add(ii === pos ? 'is-ok' : 'is-bad');
          return row;
        }));
      };
      draw();
      answered = () => true;
      grade = () => answer.every((ii, pos) => ii === pos);
      reveal = () => { locked = true; draw(); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:2px;font-size:var(--t-sm)' }, h('b', null, 'Správné pořadí:'), q.items.map((it, i) => h('div', { html: `${i + 1}. ${mdInline(it)}` })));
      setTimeout(onChange, 0);
    } else if (q.type === 'cloze') {
      box.className = 'stack';
      const inp = h('input', { class: 'cloze-in', id: 'cloze-' + q.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Napiš odpověď…', value: answer || '' });
      inp.addEventListener('input', () => { answer = inp.value; onChange(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !exam && opts.instant) { e.preventDefault(); opts.instant(); } });
      box.append(inp);
      answered = () => answer && answer.trim().length > 0;
      grade = () => { const a = norm(answer || ''); return [q.answer, ...(q.accept || [])].some((x) => norm(x) === a); };
      reveal = () => { locked = true; inp.disabled = true; inp.classList.add(grade() ? 'is-ok' : 'is-bad'); };
      opts.extraReveal = () => h('div', null, 'Správná odpověď: ', h('b', null, q.answer));
      setTimeout(() => { if (!exam) inp.focus({ preventScroll: true }); }, 50);
    }
    const qtext = q.type === 'cloze' ? q.q.replace(/_{3,}/g, '______') : q.q;
    const el = h('div', { class: 'qcard' }, h('div', { class: 'row', style: 'gap:8px' }, h('span', { class: 'qtype' }, q.section ? q.section : TYPE_LABEL[q.type] || ''), q.extra ? h('span', { class: 'extra-tag' }, 'nad rámec prezentací') : null), h('div', { class: 'qtext', html: mdInline(qtext) }), box);
    return { el, grade, reveal, answered: () => !!answered(), get answer() { return answer; }, opts };
  }

  function runQuiz(main, cfg) {
    const qs = cfg.questions;
    const exam = cfg.mode === 'exam';
    const answers = new Array(qs.length).fill(null);
    const orders = new Array(qs.length).fill(null);
    const results = new Array(qs.length).fill(null);
    let i = 0, timerId = null, endAt = exam && cfg.minutes ? Date.now() + cfg.minutes * 60000 : 0;
    const wrap = h('div', { class: 'wrap quiz-wrap' });
    main.append(wrap);
    const top = h('div', { class: 'quiz-top' });
    const body = h('div', { class: 'card stack quiz-body', style: 'gap:18px' });
    const railEl = h('aside', { class: 'card quiz-rail', 'aria-label': 'Průběh' }); // desktop side panel, hidden elsewhere
    const navEl = exam ? h('div', { class: 'qnav' }) : null;
    wrap.append(
      h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, cfg.kind ? (cfg.kind.k === 't' ? 'Test tématu' : cfg.kind.k === 'm' ? 'Test modulu' : 'Vzorový test') : exam ? 'Simulace přijímaček' : 'Procvičování'), h('h2', null, cfg.title)),
      top, body, navEl || '', railEl);
    // the top row is built once and only its texts change, so the timer never blinks out and nothing shifts
    const counter = h('span', { class: 'mono qcount' });
    const barFill = h('i');
    const timerEl = exam && endAt ? h('span', { class: 'timer', role: 'timer' }) : null;
    const scoreEl = timerEl ? null : h('span', { class: 'mono muted qscore' });
    top.append(counter, h('div', { class: 'bar' }, barFill), timerEl || scoreEl);
    if (timerEl) {
      const tick = () => { const left = Math.max(0, endAt - Date.now()); timerEl.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; timerEl.classList.toggle('low', left < 120000); if (left <= 0) { clearInterval(timerId); finish(); } };
      tick();
      timerId = setInterval(tick, 1000);
      cleanup = () => clearInterval(timerId);
    }
    function drawTop() {
      const done = exam ? answers.filter((a, k) => a != null && (!Array.isArray(a) || a.length)).length : results.filter((r) => r != null).length;
      counter.textContent = `${i + 1} / ${qs.length}`;
      barFill.style.width = `${(done / qs.length) * 100}%`;
      if (scoreEl) scoreEl.textContent = `${results.filter((r) => r === true).length} ✓`;
      const has = (x) => x != null && (!Array.isArray(x) || x.some((y) => y != null));
      const good = results.filter((r) => r === true).length, wrong = results.filter((r) => r === false).length;
      railEl.replaceChildren(h('b', null, exam ? 'Otázky' : 'Průběh'),
        h('div', { class: 'rail-q' }, qs.map((_, k) => {
          const at = { class: exam ? (has(answers[k]) ? 'is-a' : '') : results[k] === true ? 'is-ok' : results[k] === false ? 'is-bad' : '', 'aria-current': k === i ? 'true' : null };
          return exam ? h('button', { ...at, type: 'button', onclick: () => { i = k; show(); } }, k + 1) : h('span', at, k + 1);
        })),
        h('span', { class: 'muted s' }, exam ? `Vyplněno ${done} z ${qs.length}` : `Správně ${good} · špatně ${wrong} · zbývá ${qs.length - good - wrong}`));
      if (navEl) navEl.replaceChildren(...qs.map((_, k) => h('button', { type: 'button', 'data-a': answers[k] != null && (!Array.isArray(answers[k]) || answers[k].some((x) => x != null)) ? '1' : '0', 'aria-current': k === i ? 'true' : 'false', onclick: () => { i = k; show(); } }, k + 1)));
    }
    function show() {
      const q = qs[i];
      let checked = results[i] != null;
      const qo = { mode: cfg.mode, saved: answers[i], order: orders[i], setOrder: (o) => (orders[i] = o), onChange: (a) => { answers[i] = Array.isArray(a) ? a.slice() : a; if (exam) drawTop(); updateBtn(); } };
      const Q = makeQuestion(q, qo);
      const fb = h('div');
      const actions = h('div', { class: 'qactions' });
      const checkBtn = h('button', { class: 'btn primary', type: 'button' }, 'Zkontrolovat');
      const nextBtn = h('button', { class: 'btn primary', type: 'button' }, i < qs.length - 1 ? 'Další otázka' : 'Výsledky', icon('right'));
      const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: i === 0 }, icon('left'), 'Předchozí');
      const doCheck = () => {
        if (checked || !Q.answered()) return;
        checked = true;
        const ok = Q.grade(); results[i] = ok; Q.reveal();
        if (!cfg.noRecord) recordAnswer(q.id, ok);
        fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad'), role: 'status' }, h('b', null, ok ? 'Správně!' : 'Špatně'), !ok && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { html: mdInline(q.explain) }) : null));
        actions.replaceChildren(nextBtn); nextBtn.focus({ preventScroll: true }); drawTop();
      };
      qo.instant = doCheck;
      const updateBtn = () => { checkBtn.disabled = !Q.answered(); };
      checkBtn.addEventListener('click', doCheck);
      nextBtn.addEventListener('click', () => { if (exam) { if (i < qs.length - 1) { i++; show(); } else finish(); } else if (i < qs.length - 1) { i++; show(); } else finish(); });
      prevBtn.addEventListener('click', () => { if (i > 0) { i--; show(); } });
      if (exam) {
        actions.replaceChildren(prevBtn, h('span', { class: 'spacer' }), i < qs.length - 1 ? nextBtn : h('button', { class: 'btn accent', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat test'));
        if (i < qs.length - 1) actions.append(h('button', { class: 'btn ghost', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat'));
      } else if (checked) { Q.reveal(); actions.replaceChildren(nextBtn); } else {
        const instantType = q.type === 'mc' || q.type === 'tf';
        actions.replaceChildren(...(instantType ? [] : [checkBtn]));
        if (instantType) actions.append(h('span', { class: 'muted', style: 'font-size:var(--t-xs);align-self:center' }, 'Klepni na odpověď'));
      }
      updateBtn();
      body.replaceChildren(Q.el, fb, actions);
      drawTop();
    }
    function confirmFinish() {
      const unanswered = answers.filter((a) => a == null || (Array.isArray(a) && (!a.length || a.some((x) => x == null)))).length;
      if (!unanswered) return finish();
      const box = h('div', { class: 'feedback bad' }, h('b', null, `Nemáš zodpovězeno ${unanswered} ${plural(unanswered, 'otázku', 'otázky', 'otázek')}.`), h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => box.remove() }, 'Pokračovat v testu'), h('button', { class: 'btn small accent', onclick: () => finish() }, 'Přesto odevzdat')));
      body.append(box);
    }
    function finish() {
      clearInterval(timerId);
      if (exam) {
        qs.forEach((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); const ok = Q.answered() ? Q.grade() : false; results[k] = ok; recordAnswer(q.id, ok); });
      }
      const ok = results.filter((r) => r === true).length;
      const score = pct(ok / qs.length);
      const byTopic = {};
      qs.forEach((q, k) => { const t = q._topic; byTopic[t] = byTopic[t] || { ok: 0, n: 0 }; byTopic[t].n++; if (results[k]) byTopic[t].ok++; });
      if (cfg.kind) logAttempt(cfg.kind.k, cfg.kind.id, ok, qs.length);
      if (exam && !cfg.kind) { S.tests.push({ ts: Date.now(), score, ok, n: qs.length, byTopic }); S.tests = S.tests.slice(-40); save(); }
      const grade = score >= 90 ? ['1', 'Výborně'] : score >= 75 ? ['2', 'Velmi dobře'] : score >= 60 ? ['3', 'Dobře'] : ['4', 'Nedostatečně'];
      wrap.replaceChildren(...[
        h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
        h('div', { class: 'card result-hero' }, ring(ok / qs.length, score + ' %'),
          h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'eyebrow' }, cfg.kind ? 'Výsledek testu' : exam ? 'Výsledek simulace' : 'Výsledek'), h('div', { class: 'grade' }, `${ok} z ${qs.length} správně`),
            exam && (!cfg.kind || cfg.kind.k === 's') ? h('div', null, 'Body: ', h('b', { class: 'num' }, `${ok * 4} ze ${qs.length * 4}`), ' · ', h('span', { class: score >= 50 ? 'pass-ok' : 'pass-bad' }, score >= 50 ? 'nad hranicí 50 %, u zkoušky by to stačilo' : 'pod hranicí 50 %, u zkoušky by to nestačilo')) : null,
            cfg.kind && cfg.kind.k !== 's' ? h('div', { class: score >= PASS ? 'pass-ok' : 'muted' }, score >= PASS ? 'Test splněn, počítá se do pokroku.' : `Do pokroku se test počítá od ${PASS} %. Zkus to znovu, otázky budou jiné.`) : null,
            h('div', { class: 'row' }, cfg.onDone ? cfg.onDone({ ok, n: qs.length }) : null, results.some((r) => r === false) ? h('button', { class: 'btn', onclick: () => { main.replaceChildren(); runQuiz(main, { ...cfg, mode: 'practice', title: 'Oprava chyb', questions: qs.filter((_, k) => results[k] === false) }); } }, 'Zopakovat chybné') : null))),
        Object.keys(byTopic).length > 1 ? h('section', { class: 'card stack' }, h('h3', null, 'Podle oblastí'), Object.entries(byTopic).map(([tid, v]) => h('div', { class: 'stack', style: 'gap:4px' }, h('div', { class: 'row' }, h('span', { style: 'flex:1;min-width:0' }, topicById(tid) ? topicById(tid).title : tid), h('b', { class: 'num' }, `${v.ok}/${v.n}`)), h('div', { class: 'bar ' + (v.ok / v.n >= 0.75 ? 'ok' : '') }, h('i', { style: `width:${(v.ok / v.n) * 100}%` }))))) : null,
        exam ? h('section', { class: 'stack' }, h('h3', null, 'Projdi si odpovědi'), qs.map((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); Q.reveal(); return h('div', { class: 'card stack' }, h('span', { class: 'mono ' + (results[k] ? '' : 'muted') }, `${k + 1}. ${results[k] ? '✓ správně' : '✗ špatně'}`), Q.el, !results[k] && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { class: 'muted', html: mdInline(q.explain) }) : null); })) : null,
      ].filter(Boolean));
      window.scrollTo(0, 0);
      renderNav(location.hash.slice(1).split('-')[0] === 'test' ? 'test' : '');
    }
    show();
  }
  function ring(frac, label, color) {
    const r = 54, c = 2 * Math.PI * r;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 132 132'); s.setAttribute('class', 'ring');
    s.innerHTML = `<circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="${color || (frac >= 0.6 ? 'var(--ok)' : 'var(--bad)')}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 66 66)"/><text x="66" y="74" text-anchor="middle" font-size="26">${esc(label)}</text>`;
    return s;
  }

  function viewTopicQuiz(main, t) {
    // prefer questions not yet mastered, then mix in the rest
    const weak = shuffle(t.questions.filter((q) => !qMastered(q.id)));
    const strong = shuffle(t.questions.filter((q) => qMastered(q.id)));
    const qs = [...weak, ...strong].slice(0, 15);
    runQuiz(main, { title: t.title, back: { href: 'tema-' + t.id, label: t.title }, questions: shuffle(qs), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#kviz-' + t.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- simulace přijímaček ----------
  // the real exam: 25 questions a–d, 8 marketing : 8 management : 9 macroeconomics, grouped by area
  const EXAM_MIX = { 1: 8, 2: 8, 3: 9 };
  function examQuestions(n, scope) {
    const mods = scope === 'all' ? modules() : [+scope];
    const total = mods.reduce((a, m) => a + (EXAM_MIX[m] || 8), 0);
    const out = [];
    mods.forEach((m, k) => {
      const want = k === mods.length - 1 ? n - out.length : Math.round((n * (EXAM_MIX[m] || 8)) / total);
      const ts = topicsOf(m), per = Math.ceil(want / Math.max(1, ts.length));
      let qs = shuffle(ts.flatMap((t) => shuffle(t.questions).slice(0, per))).slice(0, want);
      if (qs.length < want) { const have = new Set(qs.map((q) => q.id)); qs = qs.concat(shuffle(ts.flatMap((t) => t.questions).filter((q) => !have.has(q.id))).slice(0, want - qs.length)); }
      out.push(...qs);
    });
    return out;
  }
  function viewTestSetup(main) {
    let n = 25, minutes = 0, scope = 'all';
    const last = S.tests.slice(-5).reverse();
    main.append(h('div', { class: 'wrap setup-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Generálka'), h('h1', null, 'Simulace přijímaček'), h('p', null, 'Test sestavený jako přijímací zkouška: otázky a–d, vždy jedna správná, 4 body za správnou odpověď, chyby se neodečítají. Hranice úspěchu je 50 % bodů. Výsledek uvidíš až po odevzdání.')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        segField('Počet otázek', [[25, '25 jako u zkoušky'], [50, '50']], n, (v) => (n = v)),
        segField('Časový limit', [[0, 'bez limitu'], [30, '30 min'], [45, '45 min'], [60, '60 min']], minutes, (v) => (minutes = v)),
        h('p', { class: 'muted s' }, 'Délku zkoušky fakulta na webu neuvádí, limit si nastav podle sebe.'),
        segField('Rozsah', [['all', 'vše (8 : 8 : 9)'], ...modules().map((m) => [String(m), modName(m)])], scope, (v) => (scope = v)),
        h('div', null, h('button', { class: 'btn accent', onclick: () => start() }, 'Spustit simulaci', icon('right')))),
      h('a', { class: 'card next-reward', href: '#vzory' }, icon('flag'), h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('b', null, 'Vzorové testy'), h('span', { class: 'muted s' }, 'Oficiální vzorový test FPH 2024 a cvičná sada 25 otázek se správným klíčem a vysvětlením.')), icon('right')),
      h('section', { class: 'card stack' }, h('h3', null, 'Testy témat a modulů'), h('p', { class: 'muted' }, `Tyhle testy se počítají do pokroku v kurzu (od ${PASS} %).`), checkpointList()),
      last.length ? h('section', { class: 'card stack' }, h('h3', null, 'Poslední simulace'), h('table', { class: 'num-table' }, h('tbody', null, last.map((t) => h('tr', null, h('td', null, new Date(t.ts).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })), h('td', null, `${t.ok * 4} b. z ${t.n * 4}`), h('td', { class: 'v' }, t.score + ' %')))))) : null));
    function start() {
      const qs = examQuestions(n, scope);
      main.replaceChildren();
      runQuiz(main, { title: `${qs.length} otázek`, back: { href: 'test', label: 'Simulace přijímaček' }, questions: qs, mode: 'exam', minutes, onDone: () => [h('a', { class: 'btn primary', href: '#test' }, 'Nová simulace')] });
    }
  }
  const sampleById = (id) => (C.samples || []).find((x) => x.id === id);
  const fact = (v, l) => h('div', { class: 'tile stat' }, h('span', null, l), h('b', { class: 'num' }, v));
  function viewSamples(main) {
    const best = {};
    for (const e of S.log || []) if (e.k === 's') best[e.id] = Math.max(best[e.id] ?? 0, scoreOf(e));
    main.append(h('div', { class: 'wrap samples-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Jako u zkoušky'), h('h1', null, 'Vzorové testy'), h('p', null, 'Otázky ve stejném pořadí a znění jako v podkladech, možnosti a–d. Po odevzdání uvidíš správné odpovědi s vysvětlením.')),
      h('div', { class: 'card stack' }, h('h3', null, 'Jak se přijímací zkouška hodnotí'), h('div', { class: 'exam-facts' }, fact('25', 'otázek a–d'), fact('4 b.', 'za správnou odpověď'), fact('0 b.', 'za chybu, nic se neodečítá'), fact('50 %', 'hranice úspěchu'))),
      (C.samples || []).map((smp) => h('div', { class: 'card stack' },
        h('div', { class: 'row' }, h('h3', { style: 'flex:1' }, smp.title), h('b', { class: 'num' }, best[smp.id] == null ? 'zatím nezkoušeno' : 'nejlépe ' + best[smp.id] + ' %')),
        h('p', { class: 'muted' }, smp.note),
        h('div', null, h('a', { class: 'btn accent', href: '#vzor-' + smp.id }, 'Spustit test', icon('right')))))));
  }
  function viewSample(main, smp) {
    runQuiz(main, { title: smp.title, back: { href: 'vzory', label: 'Vzorové testy' }, questions: smp.questions, mode: 'exam', kind: { k: 's', id: smp.id }, onDone: () => [h('a', { class: 'btn primary', href: '#vzory' }, 'Vzorové testy')] });
  }
  function segField(label, options, cur, onSel) {
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
    options.forEach(([v, l]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === cur) }, l); b.addEventListener('click', () => { $$('button', seg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onSel(v); }); seg.append(b); });
    return h('div', { class: 'field' }, h('label', null, label), seg);
  }

  // ---------- wrong answers ----------
  function viewWrong(main) {
    const list = wrongList();
    if (!list.length) {
      main.append(h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Oprava chyb'), h('h1', null, 'Moje chyby')), h('div', { class: 'card empty' }, h('b', null, 'Zatím žádné chyby k opravě.'), h('p', null, 'Každá otázka, kterou zodpovíš špatně, se sem uloží. Odsud zmizí, až ji dvakrát za sebou zodpovíš správně.'), h('a', { class: 'btn', href: '#lekce' }, 'K lekcím'))));
      return;
    }
    runQuiz(main, { title: `${list.length} ${plural(list.length, 'otázka', 'otázky', 'otázek')} k opravě`, back: { href: 'domu', label: 'Přehled' }, questions: shuffle(list).slice(0, 20), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#chyby', onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- flashcards view ----------
  function viewCards(main, topicId) {
    const { due, fresh } = dueCards(topicId);
    let queue = shuffle(due).concat(fresh);
    const total = queue.length;
    let done = 0;
    const wrap = h('div', { class: 'wrap cards-wrap' });
    main.append(wrap);
    const boxesCount = [0, 0, 0, 0, 0, 0];
    C.topics.filter((t) => !topicId || t.id === topicId).forEach((t) => t.flashcards.forEach((c) => { const s = S.cards[c.id]; boxesCount[s ? s.b : 0]++; }));
    const head = h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rozložené opakování'), h('h1', null, topicId ? 'Kartičky: ' + topicById(topicId).title : 'Kartičky'),
      h('p', null, 'Kartička se otočí klepnutím. Pak ohodnoť, jak dobře odpověď umíš: co nevíš, uvidíš brzy znovu, co umíš, až za několik dní. Nové kartičky se odemykají s přečtenými lekcemi.'));
    const filt = h('div', { class: 'chips' }, h('a', { class: 'chip', href: '#karticky', 'aria-pressed': String(!topicId) }, 'Všechna témata'), C.topics.map((t) => h('a', { class: 'chip', href: '#karticky-' + t.id, 'aria-pressed': String(topicId === t.id) }, short(t))));
    const boxes = h('div', { class: 'boxes' }, ['nové', '1', '2', '3', '4', 'umím'].map((l, k) => h('div', null, h('b', null, boxesCount[k]), h('span', null, k === 0 ? 'nenaučené' : k === 5 ? 'umím' : 'přihrádka ' + l))));
    const stage = h('div', { class: 'stack cards-stage', style: 'gap:16px' });
    wrap.append(head, filt, stage, h('div', { class: 'card stack cards-boxes' }, h('span', { class: 'eyebrow' }, 'Přihrádky (Leitnerův systém)'), boxes));
    function next() {
      if (!queue.length) {
        const none = total === 0;
        stage.replaceChildren(h('div', { class: 'card empty' }, h('b', null, none ? 'Na dnes je hotovo.' : `Hotovo! Za tebou: ${done} ${plural(done, 'kartička', 'kartičky', 'kartiček')}.`),
          h('p', null, none ? (Object.keys(S.lessons).length || topicId ? 'Žádné kartičky teď nečekají na opakování. Přijď zítra, nebo si přečti další lekci.' : 'Kartičky se odemknou, až si přečteš první lekci. Nebo si vyber téma nahoře a začni rovnou.') : 'Další opakování ti kurz připraví podle tvých odpovědí.'),
          h('div', { class: 'row', style: 'justify-content:center' }, h('a', { class: 'btn', href: '#domu' }, 'Přehled'), !none ? null : h('a', { class: 'btn primary', href: '#lekce' }, 'K lekcím'))));
        renderNav('karticky');
        return;
      }
      const c = queue.shift();
      const t = topicById(c._topic);
      const isNew = !S.cards[c.id];
      const fc = h('button', { class: 'fc', type: 'button', 'aria-label': 'Otočit kartičku' },
        h('div', { class: 'fc-face front' }, h('div', { class: 'eyebrow' }, h('span', null, short(t)), h('span', null, isNew ? 'nová' : `přihrádka ${S.cards[c.id].b}`)), h('div', { class: 'fc-front', html: mdInline(c.front) }), h('div', { class: 'fc-hint' }, 'Klepni pro otočení')),
        h('div', { class: 'fc-face back' }, h('div', { class: 'eyebrow' }, h('span', null, 'Odpověď'), h('span', null, `${done + 1}/${total}`)), h('div', { class: 'fc-back', html: md(c.back) }), h('div', { class: 'fc-hint' }, '← nevím · potáhni kartičku · vím →')));
      const rate = h('div', { class: 'rate', hidden: true },
        h('button', { class: 'btn r1', type: 'button', onclick: () => doRate(1) }, 'Nevím', h('small', null, 'znovu teď')),
        h('button', { class: 'btn r2', type: 'button', onclick: () => doRate(2) }, 'Napůl', h('small', null, 'zítra')),
        h('button', { class: 'btn r3', type: 'button', onclick: () => doRate(3) }, 'Vím', h('small', null, 'za ' + INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)] + ' ' + plural(INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)], 'den', 'dny', 'dní'))));
      let suppressClick = false, drag = null, rated = false;
      const flip = (instant) => { if (suppressClick) return; fc.style.transform = ''; fc.style.transition = ''; fc.classList.toggle('instant', instant === true); fc.classList.toggle('flipped'); if (fc.classList.contains('flipped')) rate.hidden = false; };
      fc.addEventListener('click', flip);
      // Direct manipulation (after flip): card follows the finger 1:1; release velocity is projected forward
      // (Apple's deceleration projection) to decide throw vs. spring back. Right = knew, left = didn't.
      const [r1, , r3] = rate.children;
      const base = () => (fc.classList.contains('flipped') ? ' rotateY(180deg)' : '');
      const project = (v, d = 0.99) => ((v / 1000) * d) / (1 - d);
      const settle = () => fc.addEventListener('transitionend', () => { if (!drag) { fc.style.transform = ''; fc.style.transition = ''; } }, { once: true });
      fc.addEventListener('pointerdown', (e) => {
        if (drag || !fc.classList.contains('flipped') || e.button > 0 || rated) return;
        drag = { x0: e.clientX, id: e.pointerId, hist: [[e.clientX, e.timeStamp]], live: false };
      });
      fc.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x0;
        if (!drag.live) { if (Math.abs(dx) < 10) return; drag.live = true; try { fc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } fc.style.transition = 'none'; }
        drag.hist.push([e.clientX, e.timeStamp]); if (drag.hist.length > 6) drag.hist.shift();
        fc.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)` + base();
        r1.classList.toggle('lit', dx < -60); r3.classList.toggle('lit', dx > 60);
      });
      const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (!d.live) return;
        suppressClick = true; setTimeout(() => (suppressClick = false), 350);
        r1.classList.remove('lit'); r3.classList.remove('lit');
        const dx = e.clientX - d.x0;
        const [xa, ta] = d.hist[0], [xb, tb] = d.hist[d.hist.length - 1];
        const v = tb > ta ? ((xb - xa) / (tb - ta)) * 1000 : 0;
        const landing = dx + project(v);
        if (Math.abs(landing) > 160) {
          const dir = Math.sign(landing);
          fc.style.transition = 'transform .32s cubic-bezier(.2, .8, .2, 1), opacity .3s ease';
          fc.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 16}deg)` + base();
          fc.style.opacity = '0';
          setTimeout(() => doRate(dir > 0 ? 3 : 1), 240);
        } else {
          fc.style.transition = 'transform .5s cubic-bezier(.34, 1.4, .64, 1)';
          fc.style.transform = base().trim() || 'none';
          settle();
        }
      };
      fc.addEventListener('pointerup', endDrag);
      fc.addEventListener('pointercancel', endDrag);
      const onKey = (e) => { if (e.target.closest && e.target.closest('input,textarea')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(true); } else if (fc.classList.contains('flipped') && ['1', '2', '3'].includes(e.key)) doRate(+e.key); };
      document.addEventListener('keydown', onKey);
      cleanup = () => document.removeEventListener('keydown', onKey);
      function doRate(r) {
        if (rated) return; rated = true;
        document.removeEventListener('keydown', onKey);
        rateCard(c.id, r); done++;
        if (r === 1) queue.splice(Math.min(queue.length, 4), 0, c);
        next();
      }
      const remaining = queue.length + 1;
      stage.replaceChildren(h('div', { class: 'quiz-top' }, h('span', { class: 'mono' }, `zbývá ${remaining}`), h('div', { class: 'bar' }, h('i', { style: `width:${total ? (done / (done + remaining)) * 100 : 0}%` }))), h('div', { class: 'fc-stage' }, fc), rate);
    }
    next();
  }

  // ---------- numbers ----------
  function viewNumbers(main) {
    const nums = C.topics.flatMap((t) => (t.numbers || []).map((n) => ({ ...n, _topic: t.id })));
    const wrap = h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Data'), h('h1', null, 'Čísla a data'), h('p', null, 'Údaje, které se v testu hodí: hlavně z World Population Data Sheet 2026. Nejdřív si je projdi, pak si zahraj odhadovačku.')));
    main.append(wrap);
    if (!nums.length) { wrap.append(h('div', { class: 'card empty' }, 'Čísla se doplňují.')); return; }
    const game = h('div', { class: 'card stack' });
    wrap.append(game, h('section', { class: 'card' }, h('h3', null, 'Tahák'), h('table', { class: 'num-table' }, h('tbody', null, nums.map((n) => h('tr', null, h('td', null, n.label, h('div', { class: 'mono muted' }, n.source || '')), h('td', { class: 'v' }, fmtNum(n.value) + (n.unit ? ' ' + n.unit : ''))))))));
    let score = 0, round = 0;
    const play = () => {
      const n = nums[Math.floor(Math.random() * nums.length)];
      const v = n.value;
      if (typeof v !== 'number') return play();
      const dec = String(v).includes('.') ? String(v).split('.')[1].length : 0;
      const fm = (x) => Number(x.toFixed(dec));
      const set = new Set([v]);
      const factors = shuffle([0.5, 0.7, 1.35, 1.6, 2, 0.8, 1.2]);
      for (const f of factors) { if (set.size >= 4) break; const c = fm(v * f); if (c !== v && c > 0) set.add(c); }
      const opts = shuffle([...set]);
      round++;
      game.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'eyebrow', style: 'flex:1' }, 'Odhadovačka · kolo ' + round), h('span', { class: 'mono' }, `${score} ✓`)), h('div', { class: 'qtext' }, n.label + '?'),
        h('div', { class: 'opts', style: 'grid-template-columns:repeat(auto-fit,minmax(140px,1fr))' }, opts.map((o) => { const b = h('button', { class: 'opt', type: 'button', style: 'justify-content:center;font-family:var(--f-mono)' }, fmtNum(o) + (n.unit ? ' ' + n.unit : '')); b.addEventListener('click', () => { $$('.opt', game).forEach((x) => (x.disabled = true)); if (o === v) { score++; b.classList.add('is-ok'); } else { b.classList.add('is-bad'); $$('.opt', game).find((x) => x.textContent.startsWith(fmtNum(v) + (n.unit ? ' ' : '')) || x.textContent === fmtNum(v))?.classList.add('is-ok'); } markActivity(); save(); game.append(h('div', { class: 'qactions' }, h('button', { class: 'btn primary', onclick: play }, 'Další', icon('right')))); }); return b; })));
    };
    play();
  }

  // ---------- glossary ----------
  function viewGlossary(main) {
    const items = [];
    for (const t of C.topics) for (const l of t.lessons) for (const b of l.blocks || []) if (b.type === 'definition') items.push({ term: b.term, md: b.md, l });
    const seenT = new Set(items.map((i) => norm(i.term)));
    for (const t of C.topics) for (const c of t.flashcards) { const m = /^(co je|co jsou|co znamená|co znamena|definuj)\s+(.+?)\??$/i.exec(c.front.trim()); if (m && !seenT.has(norm(m[2]))) { items.push({ term: m[2].replace(/^„|“$/g, ''), md: c.back, l: IDX.lessons[c.lesson] }); seenT.add(norm(m[2])); } }
    items.sort((a, b) => a.term.localeCompare(b.term, 'cs'));
    const list = h('div');
    const inp = h('input', { class: 'search', id: 'gl-search', type: 'search', placeholder: `Hledej mezi ${items.length} pojmy…`, autocomplete: 'off' });
    const draw = () => { const q = norm(inp.value); const f = items.filter((i) => !q || norm(i.term + ' ' + i.md).includes(q)); list.replaceChildren(...(f.length ? f.map((i) => h('div', { class: 'gl-item' }, h('b', null, i.term), h('div', { html: mdInline(i.md) }), i.l ? h('a', { href: '#l-' + i.l.id }, '→ ' + i.l.title) : null)) : [h('p', { class: 'muted' }, 'Nic nenalezeno.')])); };
    inp.addEventListener('input', draw);
    main.append(h('div', { class: 'wrap glossary-wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rejstřík'), h('h1', null, 'Slovníček pojmů')), inp, h('div', { class: 'card' }, list)));
    draw();
  }

  // ---------- settings ----------
  function applyTheme() {
    const w = WALLS.some(([id]) => id === S.settings.wall) ? S.settings.wall : 'noc';
    document.documentElement.setAttribute('data-wall', w);
    try { localStorage.setItem('mng-wall', w); } catch (e) { /* ignore */ }
    const g = S.settings.glass === 'frost' ? 'frost' : 'clear';
    document.documentElement.setAttribute('data-glass', g);
    try { localStorage.setItem('mng-glass', g); } catch (e) { /* ignore */ }
    applyProfile();
  }
  function wallPicker() {
    const cur = S.settings.wall || 'noc', B = C ? badges() : [];
    return h('div', { class: 'wall-grid' }, WALLS.map(([id, name]) => {
      const ok = wallOk(id) || id === cur, b = B.find((y) => y.wall === id);
      return h('button', { type: 'button', class: 'wall-pick', 'aria-pressed': String(cur === id), disabled: !ok, title: ok ? name : 'Odemkne odznak ' + (b ? b.name + ': ' + b.how : ''),
        onclick: (e) => { S.settings.wall = id; S.sT = Date.now(); applyTheme(); save(); $('.wall-pick').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.w === id))); }, 'data-w': id },
        h('i', { style: `background-image:url("assets/bg/${id}-mini.webp")` }), h('span', null, name), ok ? null : h('span', { class: 'lock' }, icon('lock')), ok || !b ? null : h('small', { class: 'wall-how' }, b.name));
    }));
  }
  function viewSettings(main) {
    const date = h('input', { type: 'date', id: 'set-date', value: S.settings.testDate || '' });
    const setDate = (v) => { S.settings.testDate = v; date.value = v; S.sT = Date.now(); save(); toast('Termín uložen'); };
    date.addEventListener('change', () => setDate(date.value));
    const per = h('select', { id: 'set-new' }, [10, 15, 25, 40, 60].map((v) => h('option', { value: v, selected: v === S.settings.newPerDay }, v)));
    per.addEventListener('change', () => { S.settings.newPerDay = +per.value; S.sT = Date.now(); save(); toast('Uloženo'); });
    const imp = h('textarea', { id: 'set-import', placeholder: 'Sem vlož kód zálohy' });
    let resetArmed = false;
    const resetBtn = h('button', { class: 'btn', type: 'button' }, 'Smazat veškerý pokrok');
    resetBtn.addEventListener('click', () => { if (!resetArmed) { resetArmed = true; resetBtn.textContent = 'Opravdu smazat? Klepni znovu'; resetBtn.classList.add('accent'); return; } const keep = S.settings; S = blank(); S.settings = keep; S.resetAt = Date.now(); save(); toast('Pokrok smazán'); go('domu'); });
    const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    main.append(h('div', { class: 'wrap settings-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Nastavení'), h('h1', null, 'Nastavení')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        h('div', { class: 'field' }, h('label', { for: 'set-date' }, 'Termín přijímací zkoušky'), date,
          h('div', { class: 'row', style: 'gap:8px' }, h('button', { class: 'btn small', type: 'button', onclick: () => setDate('2027-01-21') }, '21. 1. 2027 (letní semestr)'), h('button', { class: 'btn small', type: 'button', onclick: () => setDate('2027-06-16') }, '16. 6. 2027 (zimní semestr)'))),
        h('div', { class: 'field' }, h('label', { for: 'set-new' }, 'Nových kartiček denně (nejméně)'), per,
          newPerDay() > (S.settings.newPerDay || 25) ? h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Podle termínu zkoušky kurz dnes pustí až ${newPerDay()} nových kartiček, aby do zkoušky přišly na řadu všechny.`) : null)),
      h('div', { class: 'card stack' }, h('h3', null, 'Tapeta'), h('p', { class: 'muted s' }, 'Pět tapet je volných, dalších devět odemykají odznaky v profilu.'), wallPicker(),
        segField('Sklo', [['clear', 'průhledné'], ['frost', 'matné']], S.settings.glass === 'frost' ? 'frost' : 'clear', (v) => { S.settings.glass = v; S.sT = Date.now(); applyTheme(); save(); })),
      h('div', { class: 'card stack' }, h('h3', null, 'Účet a uložení pokroku'),
        Sync.uid ? h('p', null, 'Přihlášeno jako ', h('b', null, Sync.email), '. Pokrok se ukládá do účtu a je stejný na každém zařízení, kde se přihlásíš.') : h('p', { class: 'muted' }, 'Pokrok je jen v tomto prohlížeči.'),
        Sync.uid ? h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: async (e) => { e.currentTarget.disabled = true; try { await window.KurzCloud.resetPassword(Sync.email); toast('Odkaz na nové heslo je v e-mailu'); } catch (err) { toast(err.message); e.currentTarget.disabled = false; } } }, 'Změnit heslo e-mailem'),
          h('button', { class: 'btn', type: 'button', onclick: async () => { clearTimeout(Sync.timer); try { await pushRemote(); } catch (err) { /* ignore */ } try { localStorage.removeItem(lsKey()); } catch (err) { /* ignore */ } location.hash = 'domu'; await window.KurzCloud.signOut(); } }, 'Odhlásit')) : null,
        h('div', null, h('button', { class: 'btn', type: 'button', onclick: async () => { const c = code(); try { await navigator.clipboard.writeText(c); toast('Kód zálohy zkopírován'); } catch (e) { imp.value = c; imp.closest('details').open = true; imp.select(); toast('Kód je v poli níže, zkopíruj si ho'); } } }, 'Zkopírovat kód zálohy')),
        h('details', { class: 'old-import' }, h('summary', null, 'Nahrát zálohu z jiného zařízení'),
          imp, h('div', null, h('button', { class: 'btn', type: 'button', onclick: () => { try { const other = JSON.parse(decodeURIComponent(escape(atob(imp.value.trim())))); S = merge(S, Object.assign(blank(), other)); save(); applyTheme(); toast('Záloha nahrána'); go('domu'); } catch (e) { toast('Kód se nepodařilo načíst. Zkontroluj, že je celý.'); } } }, 'Nahrát zálohu'))),
        h('details', { class: 'old-import' }, h('summary', null, 'Jak přidat kurz na plochu'), installGuide())),
      h('div', { class: 'card stack' }, h('h3', null, 'Začít znovu'), h('p', { class: 'muted' }, 'Smaže přečtené lekce, kartičky, odpovědi i výsledky testů. Termín zkoušky a tapeta zůstanou.'), h('div', null, resetBtn)),
      h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'Ikony profilovek: game-icons.net (Lorc, Delapouite, DarkZaitzev), licence CC BY 3.0.'),
      h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'Obsah vychází z přednáškových prezentací (marketing, management, makroekonomie), oficiálního vzorového testu FPH 2024 a doporučené literatury FPH: Karlíček – Základy marketingu (2018), Cejthamr, Dědina – Management a organizační chování (2010), Pavelka – Makroekonomie: základní kurz (2007). Teorie nad rámec prezentací je v lekcích označená.')));
  }

  // ---------- admin overview: who uses the course and for how long ----------
  // Only the admin account may read everyone's users/{uid} and stats/{uid} (Firestore rules enforce it, not this code).
  const Admin = { ok: null, range: 30, data: null, at: 0 };
  async function checkAdmin() { if (Admin.ok === null && Sync.uid && window.KurzCloud && window.KurzCloud.isAdmin) Admin.ok = await window.KurzCloud.isAdmin(); return !!Admin.ok; }
  const AREAS = [['lekce', 'Lekce'], ['kviz', 'Kvízy a Moje chyby'], ['test', 'Test nanečisto'], ['karticky', 'Kartičky'], ['mapa', 'Mapa'], ['jine', 'Ostatní stránky']];
  const sumOf = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const fmtDur = (sec) => { const m = Math.round(sec / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
  const fmtDay = (k) => { const [, m, d] = k.split('-'); return +d + '. ' + +m + '.'; };
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '–');
  const dayOfMs = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

  // single-series bar chart: one bar per day, 2px gaps, 4px rounded tops on the baseline, hover/tap tooltip
  function barChart(rows, label, fmtV, tipOf) {
    const box = h('div', { class: 'chart' });
    const tip = h('div', { class: 'chart-tip', hidden: true });
    const draw = () => {
      const W = Math.max(260, Math.floor(box.clientWidth || 600)), H = 190, m = { l: 34, r: 14, t: 10, b: 24 };
      const max = Math.max(1, ...rows.map((r) => r.v));
      const y = d3.scaleLinear().domain([0, max]).nice(4).range([H - m.b, m.t]);
      const step = (W - m.l - m.r) / rows.length, bw = Math.max(1, step - 2);
      const every = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor((W - m.l) / 62))));
      let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
      for (const t of y.ticks(4)) { const l = fmtV(t); if (l === null) continue; s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${esc(l)}</text>`; }
      rows.forEach((r, i) => {
        const x0 = m.l + i * step + 1, x1 = x0 + bw, base = y(0);
        if (r.v > 0) { const top = Math.min(y(r.v), base - 1.5), rr = Math.min(4, bw / 2, base - top); s += `<path class="bm" data-i="${i}" d="M${x0},${base}V${top + rr}Q${x0},${top} ${x0 + rr},${top}H${x1 - rr}Q${x1},${top} ${x1},${top + rr}V${base}Z"/>`; }
        if ((rows.length - 1 - i) % every === 0) s += `<text x="${x0 + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(r.label)}</text>`;
      });
      s += `<line class="axis" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
      box.innerHTML = s; box.append(tip);
      const svg = box.querySelector('svg');
      const show = (e) => {
        const r = svg.getBoundingClientRect();
        const i = Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientX - r.left - m.l) / step)));
        box.classList.add('hover'); $$('.bm', box).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
        tip.replaceChildren(...tipOf(rows[i]).filter(Boolean)); tip.hidden = false;
        const cx = m.l + i * step + step / 2, tw = tip.offsetWidth;
        tip.style.left = Math.max(0, Math.min(W - tw, cx - tw / 2)) + 'px';
      };
      const hide = () => { box.classList.remove('hover'); tip.hidden = true; };
      svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
    };
    box._draw = draw;
    return box;
  }

  function adminPeople(data) {
    const byId = {};
    const get = (id) => byId[id] || (byId[id] = { id, email: '', created: 0, last: 0, st: null, days: {} });
    for (const u of data.users) { const p = get(u.id); p.email = u.email || p.email; p.last = Math.max(p.last, u.at || 0); try { p.st = JSON.parse(u.state || 'null'); } catch (e) { /* ignore */ } }
    for (const x of data.stats) { const p = get(x.id); p.email = x.email || p.email; p.created = x.created || 0; p.last = Math.max(p.last, x.last || 0); for (const [k, v] of Object.entries(x.days || {})) p.days[k] = v || {}; }
    for (const p of Object.values(byId)) {
      // active day = time was measured, or the progress shows answers, cards or lessons from that day (also before measuring began)
      p.active = new Set(Object.entries(p.days).filter(([, v]) => sumOf(v) > 0).map(([k]) => k));
      if (p.st && p.st.days) for (const [n, c] of Object.entries(p.st.days)) if (c > 0) p.active.add(dayKey(+n));
      p.total = Object.values(p.days).reduce((a, v) => a + sumOf(v), 0);
      const lastActive = [...p.active].sort().pop();
      p.lastAny = Math.max(p.last, lastActive ? Date.parse(lastActive + 'T12:00') : 0);
      // main progress, badges and finished steps per day (lessons with their check, tests)
      const st = p.st ? Object.assign(blank(), p.st) : null;
      p.P = st ? progressOf(st) : null;
      p.badges = st ? earnedOf(rewardCtx(st)).length : 0;
      p.av = st && st.prof ? st.prof.av || '' : '';
      p.done = {};
      const add = (k, l, t) => { const d = p.done[k] || (p.done[k] = { lessons: new Set(), tests: [] }); if (l) d.lessons.add(l); if (t) d.tests.push(t); };
      if (st) {
        for (const [id, ts] of Object.entries(st.lessons)) if (IDX.lessons[id] && ts) add(kOf(ts), id);
        for (const e of st.log) { if (e.k === 'l') { if (IDX.lessons[e.id]) add(kOf(e.ts), e.id); } else add(kOf(e.ts), null, { k: e.k, id: e.id, s: scoreOf(e) }); }
        for (const t of st.tests) add(kOf(t.ts), null, { k: 'x', s: t.score });
      }
    }
    return Object.values(byId);
  }
  const testName = (x) => (x.k === 'x' ? 'test nanečisto' : x.k === 't' ? 'test tématu ' + (topicById(x.id) ? short(topicById(x.id)) : x.id) : 'test modulu ' + x.id);
  function adminDetail(p) {
    const P = p.P;
    const lessonsTxt = (set) => { const by = {}; for (const id of set) { const l = IDX.lessons[id]; if (l) (by[l._topic] = by[l._topic] || []).push(l._n); } return Object.entries(by).map(([tid, ns]) => short(topicById(tid)) + ' ' + ns.sort((a, b) => a - b).join(', ')).join(' · '); };
    const dayKeys = [...new Set([...Object.keys(p.done), ...Object.keys(p.days).filter((k) => sumOf(p.days[k]) > 0)])].sort().reverse().slice(0, 21);
    const mark = (best, passed) => (best == null ? '–' : best + ' %' + (passed ? ' ✓' : ''));
    return h('div', { class: 'admin-detail' },
      h('div', { class: 'muted' }, `Účet od ${fmtDate(p.created)} · čas celkem ${fmtDur(p.total)} · ${p.badges} ${plural(p.badges, 'odznak', 'odznaky', 'odznaků')}`),
      P ? h('div', { class: 'ad-mods' }, modules().map((m) => h('div', { class: 'stack', style: 'gap:6px' },
        h('div', { class: 'row' }, h('b', { style: 'flex:1' }, 'Modul ' + m), h('b', { class: 'num' }, pct(P.mod[m].frac) + ' %')),
        h('div', { class: 'bar ok' }, h('i', { style: `width:${pct(P.mod[m].frac)}%` })),
        topicsOf(m).map((t) => { const T = P.topic[t.id]; return h('div', { class: 's' }, `${short(t)}: lekce ${T.done}/${T.L} · test ${mark(T.best, T.passed)}`); }),
        h('div', { class: 's' }, `Test modulu: ${mark(P.mod[m].best, P.mod[m].passed)}`)))) : h('p', { class: 'muted' }, 'Pokrok zatím není uložený.'),
      dayKeys.length ? h('div', { class: 'stack', style: 'gap:4px' }, h('b', null, 'Po dnech'), dayKeys.map((k) => {
        const d = p.done[k], t = sumOf(p.days[k]);
        const parts = [d && d.lessons.size ? `${d.lessons.size} ${plural(d.lessons.size, 'lekce', 'lekce', 'lekcí')} (${lessonsTxt(d.lessons)})` : null, ...(d ? d.tests.map((x) => testName(x) + ' ' + x.s + ' %') : []), t ? fmtDur(t) + ' v kurzu' : null].filter(Boolean);
        return h('div', { class: 'ad-day' }, h('span', { class: 'mono' }, fmtDay(k)), h('span', null, parts.join(' · ') || 'procvičování bez dokončené lekce'));
      })) : null);
  }

  function viewAdmin(main) {
    const body = h('div', { class: 'stack', style: 'gap:18px' }, h('p', { class: 'muted' }, 'Načítám data všech účtů…'));
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Správa kurzu'), h('h1', null, 'Přehled návštěvnosti')),
      body));
    let alive = true, charts = [], lastW = 0;
    const ro = new ResizeObserver(() => { const w = body.clientWidth; if (w && Math.abs(w - lastW) > 4) { lastW = w; charts.forEach((c) => c._draw()); } });
    const load = () => window.KurzCloud.adminData().then((d) => { if (!alive) return; Admin.data = d; Admin.at = Date.now(); draw(); }).catch(() => {
      if (alive) body.replaceChildren(h('div', { class: 'card stack' }, h('h3', null, 'Sem nemáš přístup'), h('p', { class: 'muted' }, 'Přehled vidí jen účet správce kurzu.'), h('div', null, h('a', { class: 'btn', href: '#domu' }, 'Zpět na přehled'))));
    });
    function draw() {
      const ps = adminPeople(Admin.data), N = Admin.range, end = today();
      const keys = Array.from({ length: N }, (_, i) => dayKey(end - N + 1 + i)), inRange = new Set(keys);
      const days = keys.map((k) => {
        const act = ps.filter((p) => p.active.has(k)), t = {};
        for (const p of ps) for (const [a, sec] of Object.entries(p.days[k] || {})) t[a] = (t[a] || 0) + (+sec || 0);
        const dn = ps.filter((p) => p.done[k]).map((p) => ({ p, l: p.done[k].lessons.size, t: p.done[k].tests.length }));
        return { k, label: fmtDay(k), act, t, tt: sumOf(t), timed: ps.filter((p) => sumOf(p.days[k]) > 0).length, dn, les: dn.reduce((a, x) => a + x.l, 0), tst: dn.reduce((a, x) => a + x.t, 0) };
      });
      const time = days.reduce((a, d) => a + d.tt, 0), personDays = days.reduce((a, d) => a + d.timed, 0);
      const activeN = ps.filter((p) => keys.some((k) => p.active.has(k))).length;
      const fresh = ps.filter((p) => p.created && inRange.has(dayKey(dayOfMs(p.created)))).length;
      const firstMeasured = ps.flatMap((p) => Object.keys(p.days)).sort()[0];
      const withP = ps.filter((p) => p.P), avgP = withP.length ? withP.reduce((a, p) => a + p.P.frac, 0) / withP.length : 0;
      const lesN = days.reduce((a, d) => a + d.les, 0), tstN = days.reduce((a, d) => a + d.tst, 0);
      const who = (list) => { const names = list.map((p) => p.email || 'účet bez e-mailu'); return names.length > 6 ? [...names.slice(0, 6), `a ${names.length - 6} dalších`] : names; };
      const lidi = (n) => plural(n, 'člověk', 'lidé', 'lidí');
      const lekci = (n) => n + ' ' + plural(n, 'lekce', 'lekce', 'lekcí'), testu = (n) => n + ' ' + plural(n, 'test', 'testy', 'testů');
      const kpi = (l, v, s) => h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, l), h('b', { class: 'num' }, v), h('span', { class: 'muted' }, s));
      const c1 = barChart(days.map((d) => ({ ...d, v: d.act.length })), 'Aktivní lidé po dnech', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + r.v + ' ' + lidi(r.v)), ...who(r.act).map((n) => h('div', null, n))]);
      const c3 = barChart(days.map((d) => ({ ...d, v: d.les + d.tst })), 'Dokončené lekce a testy po dnech', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + lekci(r.les) + ', ' + testu(r.tst)), ...r.dn.slice(0, 6).map((x) => h('div', null, (x.p.email || 'účet bez e-mailu') + ': ' + [x.l ? lekci(x.l) : '', x.t ? testu(x.t) : ''].filter(Boolean).join(', '))), r.dn.length > 6 ? h('div', null, `a ${r.dn.length - 6} dalších`) : null]);
      const c2 = barChart(days.map((d) => ({ ...d, v: Math.round(d.tt / 60) })), 'Čas v kurzu po dnech v minutách', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + fmtDur(r.tt)),
          ...(r.tt ? AREAS.filter(([a]) => r.t[a] >= 30).map(([a, l]) => h('div', null, l + ' · ' + fmtDur(r.t[a]))) : [h('div', null, 'nic naměřeno')]),
          r.timed ? h('div', { class: 'muted' }, 'průměr ' + fmtDur(r.tt / r.timed) + ' na člověka') : null]);
      charts = [c1, c3, c2];
      const areaT = AREAS.map(([a, l]) => ({ l, v: days.reduce((s, d) => s + (d.t[a] || 0), 0) })), areaMax = Math.max(1, ...areaT.map((x) => x.v));
      const rows = ps.slice().sort((a, b) => b.lastAny - a.lastAny);
      body.replaceChildren(
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px' },
          segField('Období', [[7, '7 dní'], [30, '30 dní'], [90, '90 dní']], N, (v) => { Admin.range = v; draw(); }),
          h('button', { class: 'btn small', type: 'button', onclick: (e) => { e.currentTarget.disabled = true; load(); } }, 'Načíst znovu')),
        h('div', { class: 'kpis' },
          kpi('Účty', ps.length, fresh ? `${fresh} ${plural(fresh, 'nový', 'nové', 'nových')} za ${N} dní` : `za ${N} dní žádný nový`),
          kpi('Dnes v kurzu', days[N - 1].act.length, lidi(days[N - 1].act.length)),
          kpi(`Aktivní za ${N} dní`, activeN, lidi(activeN)),
          kpi('Dokončeno', lesN + tstN, `${lekci(lesN)}, ${testu(tstN)} za ${N} dní`),
          kpi('Průměrný pokrok', pct(avgP) + ' %', 'lekce a testy, bez kartiček'),
          kpi('Čas v kurzu', fmtDur(time), personDays ? `za ${N} dní · ${fmtDur(time / personDays)} na člověka a den` : `za ${N} dní`)),
        h('section', { class: 'card stack' }, h('h3', null, 'Aktivní lidé po dnech'), h('p', { class: 'muted' }, 'Počet lidí s nějakou aktivitou v kurzu: čtení lekcí, odpovědi na otázky, opakování kartiček.'), c1),
        h('section', { class: 'card stack' }, h('h3', null, 'Dokončené lekce a testy po dnech'), h('p', { class: 'muted' }, 'Lekce se počítá, když ji člověk dokončí i s ověřením. Testy jsou testy témat, testy modulů a testy nanečisto. Po najetí na sloupec uvidíš, kdo co udělal.'), c3),
        h('section', { class: 'card stack' }, h('h3', null, 'Čas v kurzu po dnech (minuty)'),
          h('p', { class: 'muted' }, 'Počítá se jen čas, kdy je kurz na obrazovce a člověk s ním pracuje. U lekcí a testu stačí pohyb jednou za 3 minuty, jinde zhruba jednou za minutu. ' + (firstMeasured ? `Měří se od ${fmtDate(Date.parse(firstMeasured + 'T12:00'))}.` : 'Zatím nic naměřeno.')), c2),
        h('section', { class: 'card stack' }, h('h3', null, `Kde lidé tráví čas (${N} dní)`),
          h('div', { class: 'area-rows' }, areaT.map((x) => [h('span', null, x.l), h('div', { class: 'bar' }, h('i', { style: `width:${(x.v / areaMax) * 100}%` })), h('b', { class: 'num' }, fmtDur(x.v))]))),
        h('section', { class: 'card stack' }, h('h3', null, 'Lidé'),
          h('p', { class: 'muted' }, `Pokrok = lekce s ověřením (polovina), testy témat a testy modulů (po čtvrtině); test se počítá od ${PASS} %. Kartičky se do pokroku nepočítají. Klepnutím na řádek otevřeš podrobnosti po modulech a po dnech.`),
          h('div', { class: 'admin-tbl' }, h('table', { class: 'admin-table' },
            h('thead', null, h('tr', null, ['Účet', 'Naposledy', `Čas (${N} dní)`, 'Pokrok', 'Lekce', 'Testy témat', 'Testy modulů', 'Odznaky'].map((x, i) => h('th', { class: i > 1 ? 'n' : null }, x)))),
            h('tbody', null, rows.flatMap((p) => {
              const P = p.P, tRange = keys.reduce((a, k) => a + sumOf(p.days[k]), 0);
              const det = h('tr', { class: 'ad-det', hidden: true }, h('td', { colspan: 8 }, adminDetail(p)));
              const toggle = () => { det.hidden = !det.hidden; tr.setAttribute('aria-expanded', String(!det.hidden)); };
              const tr = h('tr', { class: 'ad-main', tabindex: '0', 'aria-expanded': 'false', onclick: toggle, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } } },
                h('td', null, h('span', { class: 'ad-acc' }, avatarEl(p.av, 'xs', p.email || '?'), p.email || h('span', { class: 'muted' }, 'e-mail zatím neznámý'))),
                h('td', null, fmtDate(p.lastAny)),
                h('td', { class: 'n' }, fmtDur(tRange)),
                h('td', { class: 'n' }, P ? h('b', null, pct(P.frac) + ' %') : '–'),
                h('td', { class: 'n' }, P ? P.lessons + '/' + P.Ls : '–'),
                h('td', { class: 'n' }, P ? P.tPassed + '/' + P.T : '–'),
                h('td', { class: 'n' }, P ? P.mPassed + '/' + P.M : '–'),
                h('td', { class: 'n' }, p.badges));
              return [tr, det];
            }))))),
        h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Načteno v ${new Date(Admin.at).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}. U účtů, které od zavedení přehledu kurz neotevřely, se e-mail a datum založení doplní při příští návštěvě.`));
      lastW = body.clientWidth; charts.forEach((c) => c._draw());
    }
    ro.observe(body);
    if (Admin.data) draw(); else load();
    return () => { alive = false; ro.disconnect(); };
  }

  // ---------- boot ----------
  async function boot() {
    bgStyles(); loadLocal(); applyTheme();
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renderStreaks());
    try {
      const res = await fetch('data/course.json', { cache: 'no-cache' });
      C = await res.json();
      // no typed (open) answers anywhere: only click/tap question types
      C.topics.forEach((t) => { t.questions = t.questions.filter((q) => q.type !== 'cloze'); });
    } catch (e) {
      $('#boot').textContent = 'Kurz se nepodařilo načíst. Obnov stránku.';
      const bs = $('#boot-screen'); if (bs) { bs.querySelector('.spinner')?.remove(); bs.append(h('p', { class: 'boot-msg' }, 'Kurz se nepodařilo načíst. Zkontroluj internet a obnov stránku.')); }
      return;
    }
    indexCourse();
    window.addEventListener('hashchange', route);
    // a link to the page we are already on (e.g. "Zpět do lekce" from that lesson's check) fires no hashchange: re-render instead
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && !e.defaultPrevented && a.getAttribute('href') === (location.hash || '#domu')) { e.preventDefault(); route(); }
    });
    if (window.KurzCloud) { const b = $('#boot'); if (b) b.textContent = 'Přihlašování…'; initSync(); } else { Sync.loaded = true; route(); setSync(false); appReady(); }
  }
  // Safari ignores user-scalable=no: stop page pinch-zoom here (the map handles its own two-finger zoom via touch events)
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (x) => { if (!(x.target.closest && x.target.closest('.map-box'))) x.preventDefault(); }, { passive: false });
  window.addEventListener('error', () => appReady());
  window.addEventListener('unhandledrejection', () => appReady());
  boot().catch(() => appReady());
})();
