/* Yasser Chniti portfolio — interactions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const C = {
    ink: '#0A1424', ink2: '#101D33', ink3: '#172843', line: 'rgba(237,232,223,.12)',
    paper: '#EDE8DF', muted: '#93A0B4', brass: '#D4AF5A', brass2: '#E8CB86', signal: '#4FE3C9'
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const map01 = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 1900); }
  window.ycToast = toast;

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  const onScrollNav = () => nav.classList.toggle('solid', scrollY > innerHeight * 0.6);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
  const secLinks = $$('.nav-links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) secLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('#work,#playground,#services,#experience,#contact').forEach(s => secObs.observe(s));
  $('#yr').textContent = new Date().getFullYear();
  $('#kbdHint').textContent = isMac ? '⌘K' : 'Ctrl K';

  /* ---------- Hero particle story ---------- */
  const canvas = $('#particles'), story = $('#story');
  const heroCopy = $('#heroCopy'), hint = $('#scrollHint');
  const cap1 = $('[data-cap="1"]'), cap2 = $('[data-cap="2"]');
  let P = [], W = 0, H = 0, DPR = 1, running = true, mouse = { x: -9999, y: -9999 }, baseline = null, barBox = null;
  const ctx = canvas.getContext('2d');

  function padLeft() { return heroCopy.getBoundingClientRect().left || 24; }

  function buildTargets() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height; DPR = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * DPR; canvas.height = H * DPR;
    const mobile = W < 700;
    const pad = padLeft();
    const copyH = heroCopy.offsetHeight + (mobile ? 40 : 90);
    let fs = mobile ? W * 0.26 : clamp(W * 0.15, 90, 230);
    fs = Math.min(fs, (H - copyH - H * 0.13) / 1.9);
    fs = Math.max(fs, 52);

    // A: name
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d');
    o.fillStyle = '#fff'; o.textBaseline = 'alphabetic';
    o.font = `300 ${fs}px Fraunces, Georgia, serif`;
    const y1 = H * 0.13 + fs * 0.82, y2 = y1 + fs * 0.9;
    o.fillText('Yasser', pad - fs * 0.04, y1);
    o.font = `italic 300 ${fs}px Fraunces, Georgia, serif`;
    o.fillText('Chniti', pad + fs * 0.42, y2);
    const gap = Math.max(3, Math.round(fs / (mobile ? 30 : 42)));
    const data = o.getImageData(0, 0, W, H).data;
    let A = [];
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (data[(y * W + x) * 4 + 3] > 140) A.push([x, y]);
    const MAX = mobile ? 1400 : 3200;
    const rand = rng(11);
    if (A.length > MAX) { for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } A = A.slice(0, MAX); }
    const N = A.length;

    // C: rising bar chart
    const hts = mobile ? [.25, .33, .3, .48, .6, .74, 1] : [.2, .27, .25, .36, .44, .4, .55, .64, .78, 1];
    const B = hts.length, x0 = pad, x1 = W - pad, top = H * 0.16, base = H * (mobile ? 0.66 : 0.68);
    const slot = (x1 - x0) / B, bw = slot * 0.6, hmax = base - top;
    const area = hts.reduce((s, h) => s + h * hmax * bw, 0);
    let s = Math.sqrt(area / N), cells = [];
    for (let k = 0; k < 30; k++) {
      cells = [];
      hts.forEach((h, i) => {
        const bx = x0 + i * slot + (slot - bw) / 2;
        const cols = Math.max(1, Math.floor(bw / s)), rows = Math.max(1, Math.floor(h * hmax / s));
        for (let ry = 0; ry < rows; ry++) for (let cx = 0; cx < cols; cx++) cells.push([bx + cx * s + s / 2, base - ry * s - s / 2, i]);
      });
      if (cells.length >= N) break; s *= 0.97;
    }
    // keep full bars; pad the name with duplicate points (overlaps are invisible)
    const baseLen = A.length;
    while (A.length < cells.length) A.push(A[Math.floor(rand() * baseLen)]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    baseline = { x0, x1, y: base + 6 };

    const old = P;
    P = A.map(([x, y], i) => {
      const c = cells[i] || cells[cells.length - 1];
      const p = old[i];
      return {
        ax: x, ay: y,
        bx: W * 0.04 + rand() * W * 0.92, by: H * 0.08 + rand() * H * 0.84,
        cx: c[0], cy: c[1], ci: c[2] === B - 1 ? 3 : 2,
        x: p ? p.x : x, y: p ? p.y : y, ph: rand() * 6.28, sp: .4 + rand() * .8
      };
    });
    barBox = { B };
  }

  function progress() {
    const r = story.getBoundingClientRect();
    const total = story.offsetHeight - innerHeight;
    return clamp(-r.top / total, 0, 1);
  }

  const cols = [C.paper, C.muted, C.brass, C.signal];
  const buckets = [[], [], [], []];
  function frame(t) {
    if (!running) return;
    const p = progress(), time = t / 1000;
    const a2b = ease(map01(p, 0.1, 0.4)), b2c = ease(map01(p, 0.55, 0.86));
    heroCopy.classList.toggle('gone', p > 0.05);
    hint.style.opacity = p > 0.02 ? 0 : 1;
    cap1.classList.toggle('show', a2b > 0.65 && b2c < 0.25);
    cap2.classList.toggle('show', b2c > 0.9);

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    buckets.forEach(b => b.length = 0);
    const colorPhase = b2c > 0.35 ? 2 : a2b > 0.35 ? 1 : 0;
    const drift = a2b * (1 - b2c);
    for (let i = 0; i < P.length; i++) {
      const q = P[i];
      const bx = q.bx + Math.sin(time * q.sp + q.ph) * 26 * drift, by = q.by + Math.cos(time * q.sp * .8 + q.ph) * 20 * drift;
      let tx = q.ax + (bx - q.ax) * a2b, ty = q.ay + (by - q.ay) * a2b;
      tx += (q.cx - tx) * b2c; ty += (q.cy - ty) * b2c;
      tx += Math.sin(time * 1.3 + q.ph) * .5; ty += Math.cos(time * 1.1 + q.ph) * .5;
      const dx = q.x - mouse.x, dy = q.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 7200) { const d = Math.sqrt(d2) || 1, f = (85 - d) / 85 * 9; q.x += dx / d * f; q.y += dy / d * f; }
      q.x += (tx - q.x) * 0.11; q.y += (ty - q.y) * 0.11;
      buckets[colorPhase === 2 ? q.ci : colorPhase].push(q);
    }
    const sz = W < 700 ? 1.8 : 2.1;
    for (let k = 0; k < 4; k++) {
      if (!buckets[k].length) continue;
      ctx.fillStyle = cols[k];
      ctx.globalAlpha = k === 1 ? 0.7 : 1;
      for (const q of buckets[k]) ctx.fillRect(q.x, q.y, sz, sz);
    }
    ctx.globalAlpha = 1;
    if (b2c > 0.6 && baseline) {
      ctx.globalAlpha = (b2c - 0.6) / 0.4;
      ctx.strokeStyle = C.brass; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(baseline.x0, baseline.y); ctx.lineTo(baseline.x1, baseline.y); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }

  if (!reduced) {
    const start = () => { buildTargets(); requestAnimationFrame(frame); };
    (document.fonts ? Promise.race([document.fonts.load('300 100px Fraunces').then(() => document.fonts.load('italic 300 100px Fraunces')), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(start);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildTargets, 180); });
    addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) requestAnimationFrame(frame); }).observe(story);
  }

  /* ---------- Scorecards count-up ---------- */
  const fmtCount = (el, v) => {
    const dec = +(el.dataset.dec || 0);
    el.textContent = (el.dataset.prefix || '') + v.toFixed(dec) + (el.dataset.suffix || '');
  };
  const scObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    scObs.unobserve(e.target);
    e.target.classList.add('in');
    const el = $('[data-count]', e.target), end = +el.dataset.count;
    if (reduced) return fmtCount(el, end);
    const t0 = performance.now(), dur = 1500;
    const step = now => { const k = Math.min(1, (now - t0) / dur); fmtCount(el, end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.5 });
  $$('.sc').forEach(s => scObs.observe(s));

  /* ---------- Chart helpers ---------- */
  const money = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(1) + 'K' : '$' + v.toFixed(2);
  const num = v => Math.round(v).toLocaleString('en-US');
  const base = () => ({
    textStyle: { fontFamily: 'Hanken Grotesk, system-ui, sans-serif', color: C.muted },
    tooltip: { backgroundColor: C.ink3, borderColor: C.line, textStyle: { color: C.paper, fontSize: 12 } },
    grid: { left: 8, right: 12, top: 18, bottom: 6, containLabel: true },
    animationDuration: 700, animationDurationUpdate: 500
  });
  const axisCommon = { axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(237,232,223,.06)' } }, axisLabel: { color: C.muted, fontSize: 11 } };
  function setKpi(el, text) { if (el.textContent !== text) { el.textContent = text; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 400); } }
  window.ycChartTheme = { C, base, axisCommon };

  /* ---------- Coffee dashboard ---------- */
  function coffee() {
    const root = $('#dashBirch'), r = rng(7);
    const locs = Array.from({ length: 14 }, (_, i) => 'Location ' + String(i + 1).padStart(2, '0'));
    const lw = locs.map(() => .55 + r()), lws = lw.reduce((a, b) => a + b);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const season = [.86, .8, .9, .95, 1, .93, .88, .9, 1.02, 1.08, 1.15, 1.36], ss = season.reduce((a, b) => a + b);
    const ch = { 'In-store': { share: .62, aov: 8.6, grow: .002 }, 'Online': { share: .26, aov: 41, grow: .018 }, 'Subscription': { share: .12, aov: 29, grow: .03 } };
    const TOTAL = 17.7e6, rows = [];
    locs.forEach((l, li) => months.forEach((m, mi) => Object.entries(ch).forEach(([c, d]) => {
      const rev = TOTAL * (lw[li] / lws) * (season[mi] / ss) * d.share * (1 + d.grow * (mi - 5.5)) * (.9 + r() * .2);
      rows.push({ l, mi, c, rev, ord: rev / (d.aov * (.92 + r() * .16)) });
    })));
    const sRev = TOTAL / rows.reduce((a, x) => a + x.rev, 0);
    rows.forEach(x => { x.rev *= sRev; x.ord *= sRev; });
    let fCh = 'all', fLoc = null, cTrend, cLoc;
    const k = n => $(`[data-k="${n}"]`, root), note = $('[data-note]', root);

    function draw() {
      const sel = rows.filter(x => (fCh === 'all' || x.c === fCh) && (!fLoc || x.l === fLoc));
      const rev = sel.reduce((s, x) => s + x.rev, 0), ord = sel.reduce((s, x) => s + x.ord, 0);
      setKpi(k('rev'), money(rev)); setKpi(k('ord'), num(ord)); setKpi(k('aov'), '$' + (rev / ord).toFixed(2));
      const chans = fCh === 'all' ? Object.keys(ch) : [fCh];
      const palette = { 'In-store': C.brass, 'Online': C.signal, 'Subscription': C.paper };
      cTrend.setOption({
        ...base(),
        tooltip: { ...base().tooltip, trigger: 'axis', valueFormatter: money },
        legend: { show: fCh === 'all', right: 0, top: 0, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 10, itemHeight: 6 },
        grid: { ...base().grid, top: 28 },
        xAxis: { type: 'category', data: months, boundaryGap: false, ...axisCommon, splitLine: { show: false } },
        yAxis: { type: 'value', ...axisCommon, axisLabel: { ...axisCommon.axisLabel, formatter: v => money(v).replace('.0K', 'K') } },
        series: chans.map(c => ({
          name: c, type: 'line', stack: 'rev', smooth: .35, symbol: 'none', lineStyle: { width: 1.6, color: palette[c] },
          areaStyle: { color: palette[c], opacity: .14 }, itemStyle: { color: palette[c] },
          data: months.map((_, mi) => sel.filter(x => x.c === c && x.mi === mi).reduce((s, x) => s + x.rev, 0))
        }))
      }, { replaceMerge: ['series'] });
      const byLoc = locs.map(l => [l, rows.filter(x => x.l === l && (fCh === 'all' || x.c === fCh)).reduce((s, x) => s + x.rev, 0)]).sort((a, b) => a[1] - b[1]);
      cLoc.setOption({
        ...base(),
        tooltip: { ...base().tooltip, trigger: 'item', valueFormatter: money },
        xAxis: { type: 'value', ...axisCommon, axisLabel: { show: false }, splitLine: { show: false } },
        yAxis: { type: 'category', data: byLoc.map(d => d[0]), ...axisCommon, axisLabel: { ...axisCommon.axisLabel, fontSize: 10 } },
        series: [{
          type: 'bar', barWidth: '62%', cursor: 'pointer',
          data: byLoc.map(([l, v]) => ({ value: v, itemStyle: { color: !fLoc ? C.brass : l === fLoc ? C.signal : 'rgba(212,175,90,.25)', borderRadius: [0, 3, 3, 0] } })),
          label: { show: true, position: 'right', color: C.muted, fontSize: 10, formatter: p => money(p.value) }
        }]
      });
      note.textContent = fLoc ? `Showing ${fLoc}. Click it again to clear.` : 'Click a location to filter the trend.';
    }
    return {
      init() {
        cTrend = echarts.init($('[data-chart="trend"]', root), null, { renderer: 'svg' });
        cLoc = echarts.init($('[data-chart="loc"]', root), null, { renderer: 'svg' });
        cLoc.on('click', p => { fLoc = fLoc === p.name ? null : p.name; draw(); });
        $$('[data-ch]', root).forEach(b => b.addEventListener('click', () => {
          fCh = b.dataset.ch; $$('[data-ch]', root).forEach(x => x.classList.toggle('on', x === b)); draw();
        }));
        draw();
      },
      resize() { cTrend && cTrend.resize(); cLoc && cLoc.resize(); }
    };
  }

  /* ---------- Gym dashboard ---------- */
  function gym() {
    const root = $('#dashGym'), r = rng(23);
    const pf = { Google: { sp: 5.1, cpl: 16, color: C.brass }, Meta: { sp: 3.8, cpl: 19, color: C.signal }, TikTok: { sp: 1.3, cpl: 27, color: C.paper } };
    const rows = [];
    for (let g = 1; g <= 61; g++) {
      const size = .55 + r() * .9, eff = .7 + r() * .6;
      Object.entries(pf).forEach(([p, d]) => {
        const spend = d.sp * 30 * size * (.8 + r() * .4);
        const leads = spend / (d.cpl * eff * (.85 + r() * .3));
        rows.push({ gym: 'Gym ' + String(g).padStart(2, '0'), p, spend, leads });
      });
    }
    const sS = 18600 / rows.reduce((a, x) => a + x.spend, 0), sL = 1060 / rows.reduce((a, x) => a + x.leads, 0);
    rows.forEach(x => { x.spend *= sS; x.leads *= sL; });
    const roas = [['Google PMax', 333, 'Google'], ['Google Search', 214, 'Google'], ['Meta Lead Ads', 168, 'Meta'], ['Meta Retargeting', 141, 'Meta'], ['TikTok Spark Ads', 92, 'TikTok']];
    let fPf = 'all', cSc, cRo;
    const k = n => $(`[data-k="${n}"]`, root);
    function draw() {
      const sel = rows.filter(x => fPf === 'all' || x.p === fPf);
      const sp = sel.reduce((s, x) => s + x.spend, 0), ld = sel.reduce((s, x) => s + x.leads, 0);
      setKpi(k('sp'), money(sp)); setKpi(k('ld'), num(ld)); setKpi(k('cpl'), '$' + (sp / ld).toFixed(2));
      let series;
      if (fPf === 'all') {
        const by = {};
        rows.forEach(x => { by[x.gym] = by[x.gym] || { sp: 0, ld: 0 }; by[x.gym].sp += x.spend; by[x.gym].ld += x.leads; });
        series = [{ name: 'All platforms', type: 'scatter', symbolSize: 9, itemStyle: { color: C.brass, opacity: .85 }, data: Object.entries(by).map(([g, v]) => ({ name: g, value: [v.sp, v.ld] })) }];
      } else {
        series = [{ name: fPf, type: 'scatter', symbolSize: 9, itemStyle: { color: pf[fPf].color, opacity: .9 }, data: sel.map(x => ({ name: x.gym, value: [x.spend, x.leads] })) }];
      }
      cSc.setOption({
        ...base(),
        grid: { ...base().grid, left: 14, bottom: 22 },
        tooltip: { ...base().tooltip, trigger: 'item', formatter: p => `<b>${p.name}</b><br>Spend ${money(p.value[0])}<br>Leads ${num(p.value[1])}<br>CPL $${(p.value[0] / p.value[1]).toFixed(2)}` },
        xAxis: { type: 'value', name: 'Monthly spend', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: C.muted, fontSize: 11 }, ...axisCommon, axisLabel: { ...axisCommon.axisLabel, formatter: v => '$' + v } },
        yAxis: { type: 'value', name: 'Leads', nameTextStyle: { color: C.muted, fontSize: 11 }, ...axisCommon },
        series
      }, { replaceMerge: ['series'] });
      const rs = roas.filter(x => fPf === 'all' || x[2] === fPf).slice().reverse();
      cRo.setOption({
        ...base(),
        tooltip: { ...base().tooltip, trigger: 'item', valueFormatter: v => v + '% ROAS' },
        xAxis: { type: 'value', ...axisCommon, axisLabel: { show: false }, splitLine: { show: false } },
        yAxis: { type: 'category', data: rs.map(x => x[0]), ...axisCommon },
        series: [{ type: 'bar', barWidth: '55%', data: rs.map(x => ({ value: x[1], itemStyle: { color: x[1] === 333 ? C.signal : C.brass, borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', color: C.paper, fontSize: 11, formatter: p => p.value + '%' } }]
      }, { replaceMerge: ['series'] });
    }
    return {
      init() {
        cSc = echarts.init($('[data-chart="scatter"]', root), null, { renderer: 'svg' });
        cRo = echarts.init($('[data-chart="roas"]', root), null, { renderer: 'svg' });
        $$('[data-pf]', root).forEach(b => b.addEventListener('click', () => {
          fPf = b.dataset.pf; $$('[data-pf]', root).forEach(x => x.classList.toggle('on', x === b)); draw();
        }));
        draw();
      },
      resize() { cSc && cSc.resize(); cRo && cRo.resize(); }
    };
  }

  /* ---------- Project accordions ---------- */
  const dashes = { birch: coffee(), gym: gym() }, inited = {};
  function openProj(key, scroll) {
    const art = $(`.proj[data-proj="${key}"]`); if (!art) return;
    const btn = $('.proj-head', art), body = $('.proj-body', art);
    btn.setAttribute('aria-expanded', 'true'); body.hidden = false;
    if (window.echarts) { if (!inited[key]) { dashes[key].init(); inited[key] = true; } else dashes[key].resize(); }
    if (scroll) art.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  $$('.proj[data-proj]').forEach(art => {
    const btn = $('.proj-head', art), body = $('.proj-body', art), key = art.dataset.proj;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      if (open) { btn.setAttribute('aria-expanded', 'false'); body.hidden = true; } else openProj(key);
    });
  });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => Object.values(dashes).forEach(d => d.resize()), 150); });

  /* ---------- Copy email ---------- */
  const EMAIL = 'yasserchniti1@gmail.com';
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); toast('Email copied'); }
    catch { toast(EMAIL); }
  }
  $('#copyMail').addEventListener('click', copyEmail);

  /* ---------- Command palette ---------- */
  const kbar = $('#kbar'), kin = $('#kbarInput'), klist = $('#kbarList');
  const go = id => () => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const runSQL = sql => { document.getElementById('playground').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); document.dispatchEvent(new CustomEvent('pg:run', { detail: sql })); };
  const cmds = [
    { t: 'Selected work', h: 'Section', f: go('work') },
    { t: 'Open the coffee brand dashboard', h: 'Live demo', f: () => openProj('birch', true) },
    { t: 'Open the gym chain dashboard', h: 'Live demo', f: () => openProj('gym', true) },
    { t: 'SQL playground', h: 'Section', f: go('playground') },
    { t: 'Ask: which shop makes the most?', h: 'Runs SQL', f: () => runSQL("SELECT location, round(sum(amount)) AS revenue\nFROM coffee_orders\nGROUP BY location\nORDER BY revenue DESC;") },
    { t: 'Services', h: 'Section', f: go('services') },
    { t: 'Experience', h: 'Section', f: go('experience') },
    { t: 'Contact', h: 'Section', f: go('contact') },
    { t: 'Copy my email', h: 'Action', f: copyEmail },
    { t: 'Open LinkedIn', h: 'Link', f: () => window.open('https://linkedin.com/in/yasser-chniti', '_blank', 'noopener') }
  ];
  let items = [], sel = 0, lastFocus = null;
  function renderK() {
    const q = kin.value.trim();
    if (/^(select|with|show|describe|from|summarize)\b/i.test(q)) {
      items = [{ t: q.length > 60 ? q.slice(0, 60) + '…' : q, h: 'Run in playground', f: () => runSQL(q), sql: true }];
    } else {
      const ql = q.toLowerCase();
      items = cmds.filter(c => !ql || c.t.toLowerCase().includes(ql) || c.h.toLowerCase().includes(ql));
      if (!items.length) items = [{ t: 'No match. Try “work”, “contact”, or type SQL', h: '', f: () => {} }];
    }
    sel = Math.min(sel, items.length - 1);
    klist.innerHTML = '';
    items.forEach((it, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.className = (i === sel ? 'sel ' : '') + (it.sql ? 'sql' : '');
      li.setAttribute('aria-selected', i === sel);
      li.innerHTML = `<span></span><small></small>`;
      li.firstChild.textContent = it.t; li.lastChild.textContent = it.h;
      li.addEventListener('mousemove', () => { if (sel !== i) { sel = i; renderK(); } });
      li.addEventListener('click', () => exec(i));
      klist.appendChild(li);
    });
  }
  function openK() { lastFocus = document.activeElement; kbar.hidden = false; kin.value = ''; sel = 0; renderK(); kin.focus(); }
  function closeK() { kbar.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); }
  function exec(i) { const it = items[i]; closeK(); it && it.f(); }
  $('#kbarOpen').addEventListener('click', openK);
  kbar.addEventListener('click', e => { if (e.target === kbar) closeK(); });
  kin.addEventListener('input', () => { sel = 0; renderK(); });
  kin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % items.length; renderK(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; renderK(); }
    else if (e.key === 'Enter') { e.preventDefault(); exec(sel); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); kbar.hidden ? openK() : closeK(); }
    else if (e.key === 'Escape' && !kbar.hidden) closeK();
    else if (e.key === '/' && kbar.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openK(); }
  });

  /* ---------- For the curious ---------- */
  console.log('%cSELECT * FROM candidates WHERE reads_source_code = true;', 'color:#4FE3C9;font:14px monospace');
  console.log('%c→ 1 row: you. Say hi: yasserchniti1@gmail.com', 'color:#D4AF5A;font:12px monospace');
})();
