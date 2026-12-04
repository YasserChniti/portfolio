/* In-browser SQL playground (DuckDB-WASM, loaded on first view) */
const V = '1.29.0';
const ESM = window.DUCKDB_ESM || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${V}/+esm`;
const DIST = window.DUCKDB_DIST || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${V}/dist/`;
const $ = s => document.querySelector(s);
const sqlEl = $('#sql'), runBtn = $('#runSql'), statusEl = $('#pgStatus'), out = $('#pgOut'), tableEl = $('#pgTable'), chartEl = $('#pgChart');
const T = () => window.T.pg;

const PRESETS = {
  shop: `-- Total revenue per shop, best first
SELECT shop, round(sum(amount)) AS revenue
FROM orders
GROUP BY shop
ORDER BY revenue DESC;`,
  month: `-- How each sales channel moves through the year
SELECT strftime(order_date, '%Y-%m') AS month,
       channel,
       round(sum(amount)) AS revenue
FROM orders
GROUP BY ALL
ORDER BY month, channel;`,
  cpl: `-- Cost per lead by ad platform
SELECT platform,
       round(sum(spend) / sum(leads), 2) AS cost_per_lead,
       sum(leads) AS leads
FROM ad_results
GROUP BY platform
ORDER BY cost_per_lead;`,
  gyms: `-- Which locations turn ads into members best?
SELECT location,
       sum(members) AS new_members,
       round(sum(spend) / sum(members), 2) AS cost_per_member
FROM ad_results
GROUP BY location
ORDER BY new_members DESC
LIMIT 8;`,
  tables: `SELECT table_name, estimated_size AS approx_rows, column_count
FROM duckdb_tables()
ORDER BY table_name;`
};

const SEED = `
SELECT setseed(0.42);
CREATE TABLE orders AS
SELECT row_number() OVER () AS order_id, order_date, shop, channel, amount FROM (
  SELECT d AS order_date,
    'Shop ' || lpad(CAST(CAST(1 + floor(pow(r2, 1.6) * 12) AS INTEGER) AS VARCHAR), 2, '0') AS shop,
    CASE WHEN r3 < 0.62 THEN 'In-store' WHEN r3 < 0.88 THEN 'Online' ELSE 'Subscription' END AS channel,
    round(CASE WHEN r3 < 0.62 THEN 4.5 + r5 * 9 WHEN r3 < 0.88 THEN 18 + r5 * 46 ELSE 22 + r5 * 14 END, 2)::DOUBLE AS amount,
    [0.80, 0.86, 0.92, 0.95, 1.12, 1.45, 1.30][CAST(isodow(d) AS INTEGER)]
      * (1 + 0.45 * greatest(0, month(d) - 9) / 3.0 - 0.12 * (month(d) IN (1, 2))::INTEGER) AS w,
    r6
  FROM (SELECT DATE '2025-01-01' + CAST(floor(random() * 365) AS INTEGER) AS d,
               random() r2, random() r3, random() r5, random() r6 FROM range(110000))
) WHERE r6 < w / 2.1;
CREATE TABLE ad_results AS
SELECT day, location, platform, round(spend, 2)::DOUBLE AS spend, leads,
       CAST(floor(leads * (0.45 + random() * 0.16) + random()) AS INTEGER) AS members
FROM (
  SELECT (DATE '2025-07-01' + CAST(d AS INTEGER)) AS day,
         'Location ' || lpad(CAST(g AS VARCHAR), 2, '0') AS location, p AS platform, s AS spend,
         CAST(floor(s / (cpl * (0.7 + random() * 0.6)) + random()) AS INTEGER) AS leads
  FROM (SELECT d, g, p, cpl, CAST(sp AS DOUBLE) * (0.6 + random() * 0.8) AS s
        FROM range(90) a(d), range(1, 25) b(g),
             (VALUES ('Google', 52.0, 16.0), ('Meta', 38.0, 19.0), ('TikTok', 16.0, 27.0)) c(p, sp, cpl))
);
`;

let dbP = null, conn = null, chart = null;
const setStatus = (s, cls = '') => { statusEl.textContent = s; statusEl.className = 'pg-status ' + cls; };

async function db() {
  if (dbP) return dbP;
  dbP = (async () => {
    setStatus(T().boot);
    const duckdb = await import(ESM);
    const bundle = await duckdb.selectBundle({
      mvp: { mainModule: DIST + 'duckdb-mvp.wasm', mainWorker: DIST + 'duckdb-browser-mvp.worker.js' },
      eh: { mainModule: DIST + 'duckdb-eh.wasm', mainWorker: DIST + 'duckdb-browser-eh.worker.js' }
    });
    const url = URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }));
    const d = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), new Worker(url));
    await d.instantiate(bundle.mainModule, bundle.pthreadWorker);
    URL.revokeObjectURL(url);
    conn = await d.connect();
    setStatus(T().seed);
    for (const s of SEED.split(/;\s*\n/).map(x => x.trim()).filter(Boolean)) await conn.query(s);
    return conn;
  })();
  dbP.catch(() => { dbP = null; });
  return dbP;
}

function plain(v, type) {
  if (v == null) return null;
  if (typeof v === 'bigint') return Number(v);
  if (/^Date|Timestamp/.test(type)) { const d = new Date(Number(v)); return isNaN(d) ? String(v) : d.toISOString().slice(0, 10); }
  if (typeof v === 'object') { const n = Number(String(v)); return isNaN(n) ? String(v) : n; }
  if (typeof v === 'number' && !isFinite(v)) return null;
  return v;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (v, dec) => v === null ? '—' : typeof v === 'number' ? v.toLocaleString('en-US', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: 2 }) : String(v);

async function run(q) {
  q = (q ?? sqlEl.value).trim();
  if (!q) { setStatus(T().empty, 'err'); return; }
  runBtn.disabled = true;
  try {
    const c = await db();
    setStatus(T().running);
    const t0 = performance.now(), res = await c.query(q), ms = Math.max(1, Math.round(performance.now() - t0));
    const f = res.schema.fields.map(x => ({ name: x.name, type: String(x.type) }));
    const rows = res.toArray().map(r => { const o = r.toJSON(); return f.map(x => plain(o[x.name], x.type)); });
    render(f, rows);
    setStatus(T().rows(rows.length, ms), 'ok');
  } catch (e) {
    const m = String(e && e.message || e).split('\n')[0];
    setStatus(!conn ? T().fail : m.replace(/^.*?Error:\s*/, ''), 'err');
  } finally { runBtn.disabled = false; }
}

function render(f, rows) {
  out.hidden = false;
  const MAX = 500;
  const dec = f.map((_, i) => rows.some(r => typeof r[i] === 'number' && !Number.isInteger(r[i])));
  tableEl.innerHTML = '<thead><tr>' + f.map(x => `<th>${esc(x.name)}</th>`).join('') + '</tr></thead><tbody>' +
    rows.slice(0, MAX).map(r => '<tr>' + r.map((v, i) => `<td class="${typeof v === 'number' || (v === null && dec[i]) ? 'num' : ''}">${esc(fmt(v, dec[i]))}</td>`).join('') + '</tr>').join('') +
    (rows.length > MAX ? `<tr><td colspan="${f.length}">${T().more(MAX, rows.length)}</td></tr>` : '') + '</tbody>';
  draw(f, rows);
}

function draw(f, rows) {
  const C = window.ycTheme, isNum = i => rows.length && rows.some(r => typeof r[i] === 'number') && rows.every(r => r[i] === null || typeof r[i] === 'number');
  const nums = f.map((_, i) => i).filter(isNum), cats = f.map((_, i) => i).filter(i => !isNum(i));
  let opt = null;
  if (window.echarts && C && rows.length > 1 && rows.length <= 400 && nums.length && cats.length) {
    const axis = { axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(242,236,226,.06)' } }, axisLabel: { color: C.muted, fontSize: 10 } };
    const tip = { backgroundColor: C.ink3, borderColor: C.line, textStyle: { color: C.ivory, fontSize: 12 } };
    const timeLike = rows.every(r => /^\d{4}-\d{2}/.test(String(r[cats[0]])));
    const pal = [C.gold2, C.plat, '#8E7440', '#6F8FAF', '#B98A6E', '#7FA88E'];
    if (cats.length >= 2) {
      const [xi, si] = cats, vi = nums[0];
      const xs = [...new Set(rows.map(r => r[xi]))], ss = [...new Set(rows.map(r => r[si]))].slice(0, 6);
      opt = {
        tooltip: { ...tip, trigger: 'axis' }, legend: { top: 6, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 10, itemHeight: 6 },
        grid: { left: 12, right: 18, top: 40, bottom: 12, containLabel: true },
        xAxis: { type: 'category', data: xs, ...axis, splitLine: { show: false } }, yAxis: { type: 'value', ...axis },
        series: ss.map((s, k) => ({ name: String(s), type: timeLike ? 'line' : 'bar', smooth: .3, symbol: 'none', itemStyle: { color: pal[k] }, lineStyle: { width: 2 },
          data: xs.map(x => { const r = rows.find(r => r[xi] === x && r[si] === s); return r ? r[vi] : null; }) }))
      };
    } else {
      const xi = cats[0], vi = nums[0], d = rows.map(r => [String(r[xi]), r[vi]]), hor = !timeLike && d.length <= 20;
      const cat = { type: 'category', data: hor ? d.map(x => x[0]).reverse() : d.map(x => x[0]), ...axis, splitLine: { show: false } };
      opt = {
        tooltip: { ...tip, trigger: 'axis' },
        title: { text: f[vi].name, left: 12, top: 10, textStyle: { color: C.ivory, fontSize: 13, fontWeight: 500 } },
        grid: { left: 12, right: 28, top: 44, bottom: 12, containLabel: true },
        xAxis: hor ? { type: 'value', ...axis } : cat, yAxis: hor ? cat : { type: 'value', ...axis },
        series: [{ type: timeLike ? 'line' : 'bar', barWidth: '58%', smooth: .3, symbol: 'none', lineStyle: { color: C.gold2, width: 2 },
          itemStyle: { color: C.gold, borderRadius: hor ? [0, 4, 4, 0] : [4, 4, 0, 0] },
          data: hor ? d.map(x => x[1]).reverse() : d.map(x => x[1]) }]
      };
    }
  }
  out.classList.toggle('no-chart', !opt);
  if (!opt) return;
  if (!chart) chart = echarts.init(chartEl, null, { renderer: 'svg' });
  chart.setOption(opt, true); chart.resize();
}

sqlEl.value = PRESETS.shop;
document.querySelectorAll('.pg-presets button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.pg-presets button').forEach(x => x.classList.toggle('on', x === b));
  sqlEl.value = PRESETS[b.dataset.q]; run();
}));
runBtn.addEventListener('click', () => run());
sqlEl.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
});
addEventListener('resize', () => chart && chart.resize());
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  db().then(() => setStatus(T().ready, 'ok')).catch(() => setStatus(T().fail, 'err'));
}, { rootMargin: '300px' }).observe(document.getElementById('playground'));
