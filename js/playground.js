/* In-browser SQL playground, powered by DuckDB-WASM (loaded only when first used) */
const DUCK_VERSION = '1.29.0';
const ESM_URL = window.DUCKDB_ESM || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCK_VERSION}/+esm`;
const DIST = window.DUCKDB_DIST || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCK_VERSION}/dist/`;

const $ = s => document.querySelector(s);
const sqlEl = $('#sql'), runBtn = $('#runSql'), statusEl = $('#pgStatus');
const out = $('#pgOut'), tableEl = $('#pgTable'), chartEl = $('#pgChart');

const PRESETS = {
  loc: `-- Total revenue per shop, best first
SELECT location, round(sum(amount)) AS revenue
FROM coffee_orders
GROUP BY location
ORDER BY revenue DESC;`,
  month: `-- How each channel grows through the year
SELECT strftime(order_date, '%Y-%m') AS month,
       channel,
       round(sum(amount)) AS revenue
FROM coffee_orders
GROUP BY ALL
ORDER BY month, channel;`,
  cpl: `-- Where does a lead cost the least?
SELECT platform,
       round(sum(spend) / sum(leads), 2) AS cost_per_lead,
       sum(leads) AS leads,
       round(sum(spend)) AS spend
FROM gym_ads
GROUP BY platform
ORDER BY cost_per_lead;`,
  gyms: `-- Which gyms turn ads into members best?
SELECT location,
       sum(members) AS new_members,
       round(sum(spend) / sum(members), 2) AS cost_per_member
FROM gym_ads
GROUP BY location
ORDER BY new_members DESC
LIMIT 8;`,
  projects: `SELECT * FROM projects ORDER BY year DESC;`,
  tables: `SELECT table_name, estimated_size AS approx_rows, column_count
FROM duckdb_tables()
ORDER BY table_name;`
};

const SEED_SQL = `
SELECT setseed(0.42);
CREATE TABLE coffee_orders AS
SELECT i + 1 AS order_id,
       (DATE '2025-01-01' + CAST(floor(pow(r1, 0.92) * 365) AS INTEGER)) AS order_date,
       'Location ' || lpad(CAST(1 + floor(pow(r2, 1.25) * 14) AS VARCHAR), 2, '0') AS location,
       CASE WHEN r3 < 0.62 THEN 'In-store' WHEN r3 < 0.88 THEN 'Online' ELSE 'Subscription' END AS channel,
       CASE WHEN r3 < 0.62 THEN ['Latte','Cold brew','Cortado','Drip coffee','Croissant'][CAST(1 + floor(r4 * 5) AS INTEGER)]
            WHEN r3 < 0.88 THEN ['Beans 1kg','Beans 340g','Gift box','Brewing kit'][CAST(1 + floor(r4 * 4) AS INTEGER)]
            ELSE ['Monthly beans','Bi-weekly beans'][CAST(1 + floor(r4 * 2) AS INTEGER)] END AS product,
       round(CASE WHEN r3 < 0.62 THEN 4.5 + r5 * 9 WHEN r3 < 0.88 THEN 18 + r5 * 46 ELSE 22 + r5 * 14 END, 2)::DOUBLE AS amount
FROM (SELECT i, random() r1, random() r2, random() r3, random() r4, random() r5 FROM range(60000) t(i));

CREATE TABLE gym_ads AS
SELECT day, location, platform, round(spend, 2)::DOUBLE AS spend, leads,
       CAST(floor(leads * (0.45 + random() * 0.16) + random()) AS INTEGER) AS members
FROM (
  SELECT (DATE '2025-07-01' + CAST(d AS INTEGER)) AS day,
         'Gym ' || lpad(CAST(g AS VARCHAR), 2, '0') AS location,
         p AS platform, s AS spend,
         CAST(floor(s / (cpl * (0.7 + random() * 0.6)) + random()) AS INTEGER) AS leads
  FROM (
    SELECT d, g, p, cpl, CAST(sp AS DOUBLE) * (0.6 + random() * 0.8) AS s
    FROM range(90) a(d), range(1, 62) b(g),
         (VALUES ('Google', 5.1, 16.0), ('Meta', 3.8, 19.0), ('TikTok', 1.3, 27.0)) c(p, sp, cpl)
  )
);

CREATE TABLE projects AS SELECT * FROM (VALUES
  ('Coffee brand revenue intelligence', 'F&B, e-commerce', 'Looker Studio, Shopify, Square, Klaviyo, Python', 2025, '$17.7M revenue tracked, 7 sources'),
  ('61-gym marketing intelligence',     'Fitness, marketing', 'Looker Studio, Google Ads, Meta, TikTok, GA4, SQL', 2025, '1,060+ leads a month, 333% top ROAS'),
  ('HR recruitment intelligence',       'HR tech', 'Power BI, Spring Boot, Docker, Jenkins', 2025, 'Under NDA'),
  ('OpsConnect claims platform',        'Aerospace', 'Python, Angular, Spring Boot', 2024, 'Under NDA')
) t(name, industry, stack, year, result);
`;

let dbPromise = null, conn = null, chart = null;

function setStatus(text, cls = '') { statusEl.textContent = text; statusEl.className = 'pg-status ' + cls; }

async function getDB() {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    setStatus('Starting a database inside your browser (first run downloads a few MB)…');
    const duckdb = await import(ESM_URL);
    const bundles = {
      mvp: { mainModule: DIST + 'duckdb-mvp.wasm', mainWorker: DIST + 'duckdb-browser-mvp.worker.js' },
      eh: { mainModule: DIST + 'duckdb-eh.wasm', mainWorker: DIST + 'duckdb-browser-eh.worker.js' }
    };
    const bundle = await duckdb.selectBundle(bundles);
    const workerUrl = URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }));
    const worker = new Worker(workerUrl);
    const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
    await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
    URL.revokeObjectURL(workerUrl);
    conn = await db.connect();
    setStatus('Generating 76,000 rows of sample data…');
    for (const stmt of SEED_SQL.split(/;\s*\n/).map(s => s.trim()).filter(Boolean)) await conn.query(stmt);
    return conn;
  })();
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

function toPlain(v, typeStr) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (/^Date|Timestamp/.test(typeStr)) { const d = new Date(Number(v)); return isNaN(d) ? String(v) : d.toISOString().slice(0, 10); }
  if (typeof v === 'object') { const n = Number(String(v)); return isNaN(n) ? String(v) : n; }
  return v;
}

async function run(sql) {
  sql = (sql ?? sqlEl.value).trim();
  if (!sql) { setStatus('Write a query first, or pick a question above.', 'err'); return; }
  runBtn.disabled = true;
  try {
    const c = await getDB();
    setStatus('Running…');
    const t0 = performance.now();
    const res = await c.query(sql);
    const ms = performance.now() - t0;
    const fields = res.schema.fields.map(f => ({ name: f.name, type: String(f.type) }));
    const rows = res.toArray().map(r => { const o = r.toJSON(); return fields.map(f => toPlain(o[f.name], f.type)); });
    render(fields, rows);
    setStatus(`${rows.length.toLocaleString('en-US')} row${rows.length === 1 ? '' : 's'} in ${ms < 1 ? '<1' : Math.round(ms)} ms, computed on your device`, 'ok');
  } catch (err) {
    const msg = String(err && err.message || err).split('\n')[0];
    if (/import|fetch|Failed to load|NetworkError|worker/i.test(msg) && !conn) setStatus('The database could not load. Check your connection and run again.', 'err');
    else setStatus(msg.replace(/^.*?Error:\s*/, 'Query error: '), 'err');
  } finally { runBtn.disabled = false; }
}

function fmt(v) {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return String(v);
}

function render(fields, rows) {
  out.hidden = false;
  const MAX = 500;
  const head = '<thead><tr>' + fields.map(f => `<th>${esc(f.name)}</th>`).join('') + '</tr></thead>';
  const body = '<tbody>' + rows.slice(0, MAX).map(r => '<tr>' + r.map(v => `<td class="${typeof v === 'number' ? 'num' : ''}">${esc(fmt(v))}</td>`).join('') + '</tr>').join('') +
    (rows.length > MAX ? `<tr><td colspan="${fields.length}">Showing the first ${MAX} of ${rows.length.toLocaleString('en-US')} rows</td></tr>` : '') + '</tbody>';
  tableEl.innerHTML = head + body;
  drawChart(fields, rows);
}

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function drawChart(fields, rows) {
  const T = window.ycChartTheme;
  const isNum = i => rows.length && rows.every(r => r[i] === null || typeof r[i] === 'number');
  const numIdx = fields.map((_, i) => i).filter(isNum);
  const catIdx = fields.map((_, i) => i).filter(i => !isNum(i));
  let option = null;
  if (window.echarts && T && rows.length > 1 && rows.length <= 400 && numIdx.length) {
    const { C, base, axisCommon } = T;
    const timeLike = catIdx.length && rows.every(r => /^\d{4}-\d{2}/.test(String(r[catIdx[0]])));
    if (catIdx.length >= 2 && numIdx.length >= 1) {
      // long format: category x, series, value → multi-series
      const [xi, si] = catIdx, vi = numIdx[0];
      const xs = [...new Set(rows.map(r => r[xi]))], ss = [...new Set(rows.map(r => r[si]))].slice(0, 6);
      const pal = [C.brass, C.signal, C.paper, C.brass2, '#7FA7FF', '#FF9B8A'];
      option = {
        ...base(), tooltip: { ...base().tooltip, trigger: 'axis' },
        legend: { top: 4, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 10, itemHeight: 6 },
        grid: { ...base().grid, top: 36, left: 12, right: 18, bottom: 12 },
        xAxis: { type: 'category', data: xs, ...axisCommon, splitLine: { show: false } },
        yAxis: { type: 'value', ...axisCommon },
        series: ss.map((s, k) => ({ name: String(s), type: timeLike ? 'line' : 'bar', smooth: .3, symbol: 'none', itemStyle: { color: pal[k] }, lineStyle: { width: 1.8 },
          data: xs.map(x => { const r = rows.find(r => r[xi] === x && r[si] === s); return r ? r[vi] : null; }) }))
      };
    } else if (catIdx.length >= 1) {
      const xi = catIdx[0], vi = numIdx[0];
      const data = rows.map(r => [String(r[xi]), r[vi]]);
      const horizontal = !timeLike && data.length <= 20;
      const cat = { type: 'category', data: horizontal ? data.map(d => d[0]).reverse() : data.map(d => d[0]), ...axisCommon, splitLine: { show: false }, axisLabel: { ...axisCommon.axisLabel, fontSize: 10 } };
      const val = { type: 'value', ...axisCommon };
      option = {
        ...base(), tooltip: { ...base().tooltip, trigger: 'axis' },
        title: { text: fields[vi].name, left: 12, top: 8, textStyle: { color: C.paper, fontSize: 13, fontWeight: 500 } },
        grid: { ...base().grid, top: 40, left: 12, right: 24, bottom: 12 },
        xAxis: horizontal ? val : cat, yAxis: horizontal ? cat : val,
        series: [{ type: timeLike ? 'line' : 'bar', smooth: .3, symbol: 'none', barWidth: '60%',
          areaStyle: timeLike ? { color: C.signal, opacity: .12 } : undefined,
          lineStyle: { color: C.signal, width: 2 },
          itemStyle: { color: timeLike ? C.signal : C.brass, borderRadius: horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0] },
          data: horizontal ? data.map(d => d[1]).reverse() : data.map(d => d[1]) }]
      };
    }
  }
  out.classList.toggle('no-chart', !option);
  if (!option) return;
  if (!chart) chart = echarts.init(chartEl, null, { renderer: 'svg' });
  chart.setOption(option, true);
  chart.resize();
}

/* Wire up */
sqlEl.value = PRESETS.loc;
document.querySelectorAll('.pg-presets button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.pg-presets button').forEach(x => x.classList.toggle('on', x === b));
  sqlEl.value = PRESETS[b.dataset.q];
  run();
}));
runBtn.addEventListener('click', () => run());
sqlEl.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = sqlEl.selectionStart; sqlEl.setRangeText('  ', s, sqlEl.selectionEnd, 'end'); }
});
document.addEventListener('pg:run', e => { sqlEl.value = e.detail; run(e.detail); });
addEventListener('resize', () => chart && chart.resize());

// Warm up the database when the playground comes into view, so the first click feels instant
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); getDB().then(() => setStatus('Database ready. Pick a question or write SQL.', 'ok')).catch(() => setStatus('The database could not load. Check your connection and run again.', 'err')); } }, { rootMargin: '300px' }).observe(document.getElementById('playground'));
