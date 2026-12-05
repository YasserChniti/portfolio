/* Yasser Chniti — portfolio interactions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { ink: '#0B0B0C', ink3: '#19191C', line: 'rgba(242,236,226,.09)', ivory: '#F2ECE2', muted: '#8F8A82', gold: '#C8A45D', gold2: '#E3C88E', plat: '#B9BDC4' };
  window.ycTheme = C;
  const t = () => window.T;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

  /* Toast */
  const toastEl = $('#toast'); let tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 1800); }
  window.ycToast = toast;

  /* Nav */
  const nav = $('#nav');
  const fixedSolid = nav.classList.contains('solid');
  const onScroll = () => { if (!fixedSolid) nav.classList.toggle('solid', scrollY > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = $$('.nav-links a');
  const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  ['system', 'work', 'playground', 'services'].forEach(id => { const el = document.getElementById(id); if (el && links.some(a => a.getAttribute('href') === '#' + id)) so.observe(el); });
  $('#yr').textContent = new Date().getFullYear();

  /* Reveal: one entrance per block */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.labt-copy, .labt-card, .about2, .ctaband, .steps, .faq .svc-list, .nextsteps, .lw-grid, .sc-card, .work-head, .wp-hero > *, .chapter, .next-case, .cp-cta, .impact, .head, .case-head, .case-grid, .theater, .bankviz, .flow, .stage-panel, .svc-list, .ind-grid, .book-grid, .contact, .nda, .industries .h2').forEach(el => { el.classList.add('reveal'); rv.observe(el); });

  /* ===== Hero console: a dashboard that builds itself ===== */
  function heroConsole() {
    const el = $('#console'), r = rng(5);
    const days = 30, base = [], prev = [];
    for (let i = 0; i < days; i++) {
      const wk = [1, .92, .95, 1, 1.08, 1.32, 1.24][i % 7];
      base.push(Math.round((21000 + i * 180) * wk * (.92 + r() * .16)));
      prev.push(Math.round((19500 + i * 120) * wk * (.92 + r() * .16)));
    }
    const lab = Array.from({ length: days }, (_, i) => i + 1);
    const chan = () => window.LANG === 'fr' ? ['Ventes directes', 'En ligne', 'Partenaires', 'Abonnements'] : ['Direct sales', 'Online', 'Partners', 'Subscriptions'];
    const chanV = [412000, 168000, 96000, 41000];
    let line, bars, ins = 0, built = false;

    function count(node, to, fmt, ms = 1400) {
      if (reduced) { node.textContent = fmt(to); return; }
      const t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); node.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    const money = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : '$' + Math.round(v / 1e3) + 'K';
    const status = i => { $('#cStatus').textContent = '› ' + t().status[i]; };
    const axis = { axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(242,236,226,.05)' } }, axisLabel: { color: C.muted, fontSize: 10 } };

    function lineOpt(n) {
      return {
        animationDuration: 1600, animationEasing: 'cubicOut',
        grid: { left: 8, right: 10, top: 14, bottom: 6, containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: C.ink3, borderColor: C.line, textStyle: { color: C.ivory, fontSize: 11 }, valueFormatter: money },
        xAxis: { type: 'category', data: lab.slice(0, n), boundaryGap: false, ...axis, splitLine: { show: false }, axisLabel: { show: false } },
        yAxis: { type: 'value', ...axis, axisLabel: { ...axis.axisLabel, formatter: v => Math.round(v / 1000) + 'K' } },
        series: [
          { name: window.LANG === 'fr' ? 'Période préc.' : 'Last period', type: 'line', smooth: .4, symbol: 'none', data: prev.slice(0, n), lineStyle: { color: C.plat, width: 1, type: 'dashed', opacity: .6 } },
          { name: window.LANG === 'fr' ? 'Cette période' : 'This period', type: 'line', smooth: .4, symbol: 'none', data: base.slice(0, n), lineStyle: { color: C.gold2, width: 2 },
            areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(227,200,142,.35)' }, { offset: 1, color: 'rgba(227,200,142,0)' }]) } }
        ]
      };
    }
    function barOpt() {
      const names = chan();
      return {
        animationDuration: 1200, animationDelay: i => i * 140,
        grid: { left: 6, right: 40, top: 10, bottom: 4, containLabel: true },
        xAxis: { type: 'value', show: false },
        yAxis: { type: 'category', data: names.slice().reverse(), ...axis, axisLine: { show: false } },
        series: [{ type: 'bar', barWidth: 12, data: chanV.slice().reverse().map((v, i) => ({ value: v, itemStyle: { color: i === 3 ? C.gold : 'rgba(200,164,93,.45)', borderRadius: 6 } })), label: { show: true, position: 'right', color: C.muted, fontSize: 10, formatter: p => money(p.value) } }]
      };
    }
    async function build() {
      if (built) return; built = true;
      el.classList.add('on');
      await wait(500);
      status(0);
      for (const s of $$('#cSources span')) { s.classList.add('live'); await wait(170); }
      await wait(250); status(1);
      count($('#k1'), 717000, money); $('#k1d').textContent = '+12.4%';
      count($('#k2'), 12840, v => Math.round(v).toLocaleString('en-US')); $('#k2d').textContent = '+8.1%';
      count($('#k3'), 31.6, v => v.toFixed(1) + '%'); $('#k3d').textContent = '+2.3 pts'; $('#k3d').className = 'ck-d up';
      await wait(500); status(2);
      line = echarts.init($('#cLine'), null, { renderer: 'svg' }); line.setOption(lineOpt(days));
      await wait(800);
      bars = echarts.init($('#cBars'), null, { renderer: 'svg' }); bars.setOption(barOpt());
      await wait(1300); status(3);
      showInsight();
      if (!reduced) setInterval(tick, 3200);
      setInterval(showInsight, 8000);
    }
    function showInsight() {
      const box = $('#cInsight'), txt = $('#cInsightText'), s = t().insights[ins++ % t().insights.length];
      box.classList.remove('on');
      setTimeout(() => { txt.textContent = s; box.classList.add('on'); }, reduced ? 0 : 350);
    }
    function tick() {
      if (document.hidden || !line) return;
      const last = base[base.length - 1];
      base.push(Math.round(last * (.94 + r() * .14))); base.shift();
      prev.push(Math.round(prev[prev.length - 1] * (.95 + r() * .1))); prev.shift();
      line.setOption({ series: [{ data: prev }, { data: base }] });
      chanV[0] += Math.round(r() * 900); chanV[1] += Math.round(r() * 500);
      bars.setOption({ series: [{ data: chanV.slice().reverse().map((v, i) => ({ value: v, itemStyle: { color: i === 3 ? C.gold : 'rgba(200,164,93,.45)', borderRadius: 6 } })) }] });
      const k1 = $('#k1'); k1.textContent = money(chanV.reduce((a, b) => a + b));
    }
    document.addEventListener('langchange', () => {
      if (!built) return;
      line && line.setOption(lineOpt(days)); bars && bars.setOption(barOpt());
      $('#k3d').textContent = '+2.3 pts'; $('#k3d').className = 'ck-d up';
      status(3); ins = Math.max(0, ins - 1); showInsight();
    });
    addEventListener('resize', () => { line && line.resize(); bars && bars.resize(); });
    return build;
  }

  /* ===== System flow ===== */
  function systemFlow() {
    const flow = $('#flow'), svg = $('#flowWire'), nodes = $$('.node'), panel = $('#stagePanel');
    let cur = 0, auto = true, timer;
    function wire() {
      const fr = flow.getBoundingClientRect(); if (!fr.width) return;
      const pts = nodes.map(n => { const r = n.getBoundingClientRect(); return [r.left - fr.left + r.width / 2, r.top - fr.top + r.height / 2]; });
      const d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
      svg.setAttribute('viewBox', `0 0 ${fr.width} ${fr.height}`);
      let dots = '';
      if (!reduced) for (let i = 0; i < 9; i++) dots += `<circle r="${i % 3 ? 2.2 : 3.2}" fill="${i % 3 ? '#C8A45D' : '#E3C88E'}"><animateMotion dur="6.5s" repeatCount="indefinite" begin="${(-i * 6.5 / 9).toFixed(2)}s" path="${d}"/></circle>`;
      svg.innerHTML = `<path d="${d}" stroke="rgba(200,164,93,.35)" stroke-width="1" fill="none" stroke-dasharray="3 5"/>${dots}`;
    }
    function show(i, user) {
      cur = i;
      nodes.forEach((n, k) => { n.classList.toggle('on', k === i); n.setAttribute('aria-selected', String(k === i)); });
      const s = t().stages[i];
      $('#spSay').textContent = s.say; $('#spGain').textContent = s.gain;
      $('#spTools').innerHTML = s.tools.map(x => `<li>${x}</li>`).join('');
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
      if (user) { auto = false; clearInterval(timer); }
    }
    nodes.forEach((n, i) => {
      n.addEventListener('click', () => show(i, true));
      n.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); const j = (i + 1) % nodes.length; nodes[j].focus(); show(j, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); const j = (i - 1 + nodes.length) % nodes.length; nodes[j].focus(); show(j, true); }
      });
    });
    show(0);
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && auto && !reduced) timer = setInterval(() => show((cur + 1) % nodes.length), 4200);
    }, { threshold: .35 }).observe(flow);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(wire, 120); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(wire); wire();
    document.addEventListener('langchange', () => { show(cur); setTimeout(wire, 50); });
  }

  /* ===== Report theater ===== */
  function theaters() {
    const lb = $('#lightbox'), lbImg = $('#lbImg'), lbScroll = $('#lbScroll');
    let lastFocus = null;
    function openLB(src, alt) { lastFocus = document.activeElement; lbImg.src = src; lbImg.alt = alt; lb.hidden = false; lbScroll.scrollTop = 0; document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
    function closeLB() { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
    $('#lbClose').addEventListener('click', closeLB);
    lb.addEventListener('click', e => { if (e.target === lb || e.target === lbScroll) closeLB(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });

    $$('.theater').forEach(th => {
      const set = th.dataset.set, n = +th.dataset.pages;
      const tabs = $$('.th-tabs button', th), vp = $('.th-viewport', th), img = $('.th-img', th);
      let page = 1, playing = false, visible = false, pauseUntil = 0, raf, holdUntil = 0, loaded = false;
      const src = p => `assets/reports/${set}-${p}.jpg`;
      function go(p, user) {
        page = p; loaded = true;
        tabs.forEach(b => { const on = +b.dataset.p === p; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
        img.classList.add('fade');
        const next = new Image(); next.src = src(p);
        next.decode().catch(() => {}).finally(() => {
          img.src = src(p); vp.scrollTop = 0; img.classList.remove('fade');
          holdUntil = performance.now() + 1600;
          const pre = new Image(); pre.src = src(p % n + 1);
        });
        if (user) pauseUntil = performance.now() + 9000;
        const on = tabs.find(b => +b.dataset.p === p); if (on) { const bar = on.parentElement; bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' }); }
      }
      tabs.forEach(b => b.addEventListener('click', () => go(+b.dataset.p, true)));
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev => vp.addEventListener(ev, () => { pauseUntil = performance.now() + 9000; }, { passive: true }));
      $('.th-full', th).addEventListener('click', () => { pauseUntil = performance.now() + 9000; openLB(src(page), img.alt); });
      let last = 0, acc = 0;
      function loop(now) {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(64, now - (last || now)); last = now;
        if (!visible || reduced || now < pauseUntil || now < holdUntil || !img.complete) return;
        const max = vp.scrollHeight - vp.clientHeight;
        if (vp.scrollTop < max - 1) { acc += dt * 0.075; if (acc >= 1) { const s = Math.floor(acc); vp.scrollTop += s; acc -= s; } }
        else { holdUntil = now + 1800; setTimeout(() => { if (performance.now() >= pauseUntil) go(page % n + 1); }, 1700); holdUntil = now + 4000; }
      }
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !loaded) go(1);
        if (visible && !playing) { playing = true; last = 0; raf = requestAnimationFrame(loop); }
        if (!visible && playing) { playing = false; cancelAnimationFrame(raf); }
      }, { rootMargin: '200px 0px', threshold: 0 }).observe(th);
    });
  }

  /* ===== Booking ===== */
  function booking() {
    const form = $('#booker'), daysEl = $('#days'), slotsEl = $('#slots');
    const TUNIS_OFFSET = 1; // UTC+1, no daylight saving
    const userTZ = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC';
    let selDay = null, selSlot = null;
    function workdays() {
      const out = [], now = Date.now();
      for (let i = 0; out.length < 10 && i < 21; i++) {
        const d = new Date(now + i * 864e5);
        const tunis = new Date(d.getTime() + TUNIS_OFFSET * 36e5); // shift to read Tunis calendar date in UTC fields
        const y = tunis.getUTCFullYear(), m = tunis.getUTCMonth(), dd = tunis.getUTCDate(), wd = new Date(Date.UTC(y, m, dd)).getUTCDay();
        if (wd === 0 || wd === 6) continue;
        const slots = [];
        for (let h = 9; h < 18; h += .5) {
          const utc = Date.UTC(y, m, dd, Math.floor(h) - TUNIS_OFFSET, (h % 1) * 60);
          if (utc > now + 3 * 36e5) slots.push(utc);
        }
        if (slots.length) out.push({ key: `${y}-${m}-${dd}`, utcNoon: Date.UTC(y, m, dd, 11), slots });
      }
      return out;
    }
    const loc = () => window.LANG === 'fr' ? 'fr-FR' : 'en-GB';
    const fmtTime = u => new Date(u).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
    const fmtLong = u => new Date(u).toLocaleString(loc(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    let data = [];
    function renderDays() {
      data = workdays();
      $('#tzLabel').textContent = `(${t().yourTime})`;
      daysEl.innerHTML = '';
      data.forEach((d, i) => {
        const dt = new Date(d.utcNoon);
        const lab = document.createElement('label');
        lab.innerHTML = `<input type="radio" name="day" value="${i}"><span>${dt.toLocaleDateString(loc(), { weekday: 'short', timeZone: 'Africa/Tunis' }).replace('.', '')}<b>${dt.toLocaleDateString(loc(), { day: 'numeric', timeZone: 'Africa/Tunis' })}</b>${dt.toLocaleDateString(loc(), { month: 'short', timeZone: 'Africa/Tunis' }).replace('.', '')}</span>`;
        const inp = lab.querySelector('input');
        if (selDay === d.key) inp.checked = true;
        inp.addEventListener('change', () => { selDay = d.key; selSlot = null; renderSlots(); summary(); });
        daysEl.appendChild(lab);
      });
      if (!data.find(d => d.key === selDay)) { selDay = data[0] && data[0].key; selSlot = null; const f = daysEl.querySelector('input'); if (f) f.checked = true; }
      renderSlots();
    }
    function renderSlots() {
      const d = data.find(x => x.key === selDay);
      slotsEl.innerHTML = '';
      if (!d) { slotsEl.innerHTML = `<p>${t().noSlots}</p>`; return; }
      d.slots.forEach(u => {
        const lab = document.createElement('label');
        lab.innerHTML = `<input type="radio" name="slot" value="${u}"><span>${fmtTime(u)}</span>`;
        const inp = lab.querySelector('input');
        if (selSlot === u) inp.checked = true;
        inp.addEventListener('change', () => { selSlot = u; summary(); $('#bkErr').textContent = ''; });
        slotsEl.appendChild(lab);
      });
    }
    const topicKey = () => (form.querySelector('input[name=topic]:checked') || {}).value || 'discovery';
    function summary() {
      $('#bkSummary').textContent = selSlot ? t().summary(t().topics[topicKey()], fmtLong(selSlot)) : t().pickSlot;
    }
    form.querySelectorAll('input[name=topic]').forEach(i => i.addEventListener('change', summary));
    $$('[data-topic]').forEach(a => a.addEventListener('click', () => { const r = form.querySelector(`input[name=topic][value="${a.dataset.topic}"]`); if (r) { r.checked = true; summary(); } }));
    const gcal = u => new Date(u).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const err = $('#bkErr'); err.textContent = '';
      form.name.removeAttribute('aria-invalid'); form.email.removeAttribute('aria-invalid');
      if (!selSlot) { err.textContent = t().errSlot; return; }
      if (!f.name || !f.name.trim()) { err.textContent = t().errName; form.name.setAttribute('aria-invalid', 'true'); form.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email || '')) { err.textContent = t().errEmail; form.email.setAttribute('aria-invalid', 'true'); form.email.focus(); return; }
      const topic = t().topics[topicKey()], when = fmtLong(selSlot);
      const tunisWhen = new Date(selSlot).toLocaleString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' UTC';
      const subject = t().mailSubject(topic, when);
      const body = t().mailBody(f, topic, `${when} · ${tunisWhen}`, userTZ);
      const mail = `mailto:contact.yasserchniti@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const cal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Call with Yasser Chniti · ' + topic)}&dates=${gcal(selSlot)}/${gcal(selSlot + 30 * 6e4)}&details=${encodeURIComponent('Pending confirmation by email. contact.yasserchniti@gmail.com')}`;
      const wa = `https://wa.me/21655513433?text=${encodeURIComponent(subject + '\n' + f.name + ' · ' + f.email)}`;
      $('#bkMail').href = mail; $('#bkCal').href = cal; $('#bkWa').href = wa;
      const done = $('#bkDone'); done.hidden = false; done.focus();
      window.location.href = mail;
    });
    const qt = new URLSearchParams(location.search).get('topic');
    if (qt) { const r = form.querySelector(`input[name=topic][value="${CSS.escape(qt)}"]`); if (r) r.checked = true; }
    renderDays(); summary();
    document.addEventListener('langchange', () => { renderDays(); summary(); });
  }

  /* Banking case tabs */
  (() => {
    const tabs = $$('[data-bv]'), panels = $$('[data-bvp]');
    tabs.forEach(b => b.addEventListener('click', () => {
      tabs.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
      panels.forEach(p => { const on = p.dataset.bvp === b.dataset.bv; p.hidden = !on; p.classList.toggle('on', on); });
    }));
  })();

  /* Copy email */
  $('#copyMail') && $('#copyMail').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('contact.yasserchniti@gmail.com'); toast(t().copied); } catch { toast('contact.yasserchniti@gmail.com'); }
  });

  /* Project cards: screen pans down on hover (and on its own on touch screens) */
  (() => {
    const cards = $$('.sc-card'); if (!cards.length) return;
    const size = () => $$('.sc-screen').forEach(sc => sc.style.setProperty('--sc-h', sc.clientHeight + 'px'));
    size(); addEventListener('resize', size);
    if (matchMedia('(hover: none)').matches && !reduced) {
      const po = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('pan', e.isIntersecting)), { threshold: .6 });
      cards.forEach(c => po.observe(c));
    }
  })();

  /* Case hero screen: pan distance */
  (() => {
    const sc = $('.cp-screen'); if (!sc) return;
    const set = () => sc.style.setProperty('--cp-h', sc.clientHeight + 'px');
    set(); addEventListener('resize', set);
  })();

  /* Work page filters */
  (() => {
    const btns = $$('[data-filter]'); if (!btns.length) return;
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      $$('.wp-list .sc-card').forEach(c => { c.hidden = !(b.dataset.filter === 'all' || c.dataset.sector === b.dataset.filter); });
    }));
  })();

  /* Case pages: reading progress + chapter highlight */
  (() => {
    const bar = $('#readBar'); if (!bar) return;
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
    addEventListener('scroll', upd, { passive: true }); upd();
    const ch = $$('.chapters a');
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) ch.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.chapter').forEach(s => co.observe(s));
  })();

  /* Boot */
  if ($('#console')) {
    const startConsole = heroConsole();
    if (window.echarts) startConsole(); else addEventListener('load', startConsole);
  }
  if ($('#flow')) systemFlow();
  theaters();
  if ($('#booker')) booking();
})();
