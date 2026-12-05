/* The Lab: an in-browser SQL studio (DuckDB-WASM + ECharts) */
const V = '1.29.0';
const ESM = window.DUCKDB_ESM || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${V}/+esm`;
const DIST = window.DUCKDB_DIST || `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${V}/dist/`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const L = () => (window.LANG === 'fr' ? 'fr' : 'en');
const tr = o => (o && typeof o === 'object' ? o[L()] : o);

/* ---------- UI strings ---------- */
const S = {
  en: {
    boot: 'Starting the database in your browser…', seed: 'Generating sample data…', ready: 'Ready. Pick a question or write your own SQL.',
    running: 'Running…', fail: 'The database could not load. Check your connection and try again.', empty: 'Write a query first.',
    rows: n => `${n.toLocaleString('en-US')} row${n === 1 ? '' : 's'}`, ms: ms => `${ms} ms`, local: 'computed on your device',
    custom: 'Your query', customWhy: 'Write any SQL against the two tables. Press Ctrl + Enter to run it.',
    more: (m, n) => `Showing the first ${m} of ${n.toLocaleString('en-US')} rows`, copied: 'SQL copied', noChart: 'No chart for this result. See the table.',
    rowsT: 'rows', cols: 'columns', insight: 'Insight',
    lvl: { basic: 'Aggregation', window: 'Window function', cte: 'CTE', rank: 'Ranking', date: 'Time series' }
  },
  fr: {
    boot: 'Démarrage de la base dans votre navigateur…', seed: 'Génération des données d’exemple…', ready: 'Prêt. Choisissez une question ou écrivez votre SQL.',
    running: 'Exécution…', fail: 'La base n’a pas pu se charger. Vérifiez votre connexion et réessayez.', empty: 'Écrivez d’abord une requête.',
    rows: n => `${n.toLocaleString('fr-FR')} ligne${n > 1 ? 's' : ''}`, ms: ms => `${ms} ms`, local: 'calculé sur votre appareil',
    custom: 'Votre requête', customWhy: 'Écrivez n’importe quelle requête SQL sur les deux tables. Ctrl + Entrée pour l’exécuter.',
    more: (m, n) => `Affichage des ${m} premières lignes sur ${n.toLocaleString('fr-FR')}`, copied: 'SQL copié', noChart: 'Pas de graphique pour ce résultat. Voir le tableau.',
    rowsT: 'lignes', cols: 'colonnes', insight: 'Analyse',
    lvl: { basic: 'Agrégation', window: 'Fonction de fenêtre', cte: 'CTE', rank: 'Classement', date: 'Série temporelle' }
  }
};
const s = () => S[L()];

/* ---------- Question library ---------- */
const GROUPS = { sales: { en: 'Sales', fr: 'Ventes' }, customers: { en: 'Customers', fr: 'Clients' }, marketing: { en: 'Marketing', fr: 'Marketing' } };
const Q = [
  { id: 'shops', g: 'sales', lvl: 'basic', chart: 'bar',
    t: { en: 'Which shop earns the most?', fr: 'Quelle boutique rapporte le plus ?' },
    why: { en: 'The first question every owner asks: where does the money really come from?', fr: 'La première question de tout dirigeant : d’où vient vraiment l’argent ?' },
    sql: `-- Total revenue per shop, best first
SELECT shop,
       ROUND(SUM(amount)) AS revenue,
       COUNT(*)           AS orders
FROM orders
GROUP BY shop
ORDER BY revenue DESC;` },
  { id: 'trend', g: 'sales', lvl: 'date', chart: 'area',
    t: { en: 'How does each channel grow month by month?', fr: 'Comment chaque canal évolue-t-il mois par mois ?' },
    why: { en: 'Shows seasonality and which channel is carrying growth.', fr: 'Montre la saisonnalité et le canal qui porte la croissance.' },
    sql: `-- Monthly revenue per sales channel
SELECT DATE_TRUNC('month', order_date) AS month,
       channel,
       ROUND(SUM(amount)) AS revenue
FROM orders
GROUP BY ALL
ORDER BY month, channel;` },
  { id: 'mom', g: 'sales', lvl: 'window', chart: 'bar', metric: 'growth_pct',
    t: { en: 'Month-over-month growth', fr: 'Croissance d’un mois sur l’autre' },
    why: { en: 'Leaders track the change, not the total. LAG compares each month with the one before.', fr: 'Les dirigeants suivent l’évolution, pas le total. LAG compare chaque mois au précédent.' },
    sql: `-- Revenue growth vs. the previous month
WITH monthly AS (
  SELECT DATE_TRUNC('month', order_date) AS month,
         SUM(amount) AS revenue
  FROM orders
  GROUP BY 1
)
SELECT month,
       ROUND(revenue) AS revenue,
       ROUND(100 * (revenue / LAG(revenue) OVER (ORDER BY month) - 1), 1) AS growth_pct
FROM monthly
ORDER BY month;` },
  { id: 'pareto', g: 'sales', lvl: 'window', chart: 'pareto',
    t: { en: 'Which shops make 80% of revenue?', fr: 'Quelles boutiques font 80 % du CA ?' },
    why: { en: 'A Pareto view: focus effort where most of the value is.', fr: 'Une vue de Pareto : concentrer l’effort là où se trouve la valeur.' },
    sql: `-- Pareto: revenue per shop and running share of total
SELECT shop,
       ROUND(SUM(amount)) AS revenue,
       ROUND(100 * SUM(SUM(amount)) OVER (ORDER BY SUM(amount) DESC)
                 / SUM(SUM(amount)) OVER (), 1) AS cumulative_pct
FROM orders
GROUP BY shop
ORDER BY revenue DESC;` },
  { id: 'weekday', g: 'sales', lvl: 'basic', chart: 'bar',
    t: { en: 'Best day of the week', fr: 'Meilleur jour de la semaine' },
    why: { en: 'Staffing and promotions follow the weekly rhythm of sales.', fr: 'Le planning et les promotions suivent le rythme hebdomadaire des ventes.' },
    sql: `-- Average daily revenue by weekday
SELECT DAYNAME(order_date) AS weekday,
       ROUND(SUM(amount) / COUNT(DISTINCT order_date)) AS avg_daily_revenue
FROM orders
GROUP BY weekday, ISODOW(order_date)
ORDER BY ISODOW(order_date);` },
  { id: 'repeat', g: 'customers', lvl: 'cte', chart: 'bar', metric: 'repeat_rate_pct',
    t: { en: 'How many customers come back?', fr: 'Combien de clients reviennent ?' },
    why: { en: 'Repeat customers are cheaper to keep than new ones are to win.', fr: 'Un client fidèle coûte moins cher à garder qu’un nouveau à conquérir.' },
    sql: `-- Share of customers with 2+ orders, by their main channel
WITH per_customer AS (
  SELECT customer_id,
         MODE(channel) AS main_channel,
         COUNT(*)      AS orders
  FROM orders
  GROUP BY customer_id
)
SELECT main_channel,
       COUNT(*) AS customers,
       ROUND(100 * AVG((orders >= 2)::INT), 1) AS repeat_rate_pct
FROM per_customer
GROUP BY main_channel
ORDER BY repeat_rate_pct DESC;` },
  { id: 'tiers', g: 'customers', lvl: 'cte', chart: 'pie',
    t: { en: 'Customer value tiers', fr: 'Segments de valeur client' },
    why: { en: 'Not all customers are equal: see how revenue splits across value tiers.', fr: 'Tous les clients ne se valent pas : la répartition du CA par niveau de valeur.' },
    sql: `-- Revenue by customer lifetime-value tier
WITH ltv AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders
  GROUP BY customer_id
)
SELECT CASE WHEN total >= 150 THEN 'VIP (150+)'
            WHEN total >= 60  THEN 'Loyal (60–149)'
            WHEN total >= 20  THEN 'Regular (20–59)'
            ELSE 'Occasional (<20)' END AS tier,
       ROUND(SUM(total)) AS revenue
FROM ltv
GROUP BY tier
ORDER BY revenue DESC;` },
  { id: 'cpl', g: 'marketing', lvl: 'basic', chart: 'bar',
    t: { en: 'Where is a lead cheapest?', fr: 'Où un lead coûte-t-il le moins ?' },
    why: { en: 'Moves budget to the platform that brings leads at the lowest cost.', fr: 'Déplacer le budget vers la plateforme la moins chère par lead.' },
    sql: `-- Cost per lead and per new member, by platform
SELECT platform,
       ROUND(SUM(spend) / NULLIF(SUM(leads), 0), 2)   AS cost_per_lead,
       ROUND(SUM(spend) / NULLIF(SUM(members), 0), 2) AS cost_per_member
FROM ad_results
GROUP BY platform
ORDER BY cost_per_lead;` },
  { id: 'ma7', g: 'marketing', lvl: 'window', chart: 'line',
    t: { en: 'Daily leads with a 7-day trend', fr: 'Leads par jour et tendance 7 jours' },
    why: { en: 'Daily numbers are noisy. A moving average shows the real direction.', fr: 'Les chiffres du jour sont bruités. Une moyenne mobile montre la vraie tendance.' },
    sql: `-- Leads per day and their 7-day moving average
WITH daily AS (
  SELECT day, SUM(leads) AS leads
  FROM ad_results
  GROUP BY day
)
SELECT day,
       leads,
       ROUND(AVG(leads) OVER (ORDER BY day ROWS 6 PRECEDING), 1) AS trend_7d
FROM daily
ORDER BY day;` },
  { id: 'top3', g: 'marketing', lvl: 'rank', chart: 'grouped',
    t: { en: 'Top 3 locations on each platform', fr: 'Top 3 des sites par plateforme' },
    why: { en: 'Ranks inside each group, the way a regional manager reads a report.', fr: 'Un classement à l’intérieur de chaque groupe, comme un manager régional lit un rapport.' },
    sql: `-- Best 3 locations per platform by new members
SELECT platform,
       location,
       SUM(members) AS new_members
FROM ad_results
GROUP BY platform, location
QUALIFY RANK() OVER (PARTITION BY platform ORDER BY SUM(members) DESC) <= 3
ORDER BY platform, new_members DESC;` }
];

const SCHEMA = [
  { name: 'orders', d: { en: 'One row per sale, 2025', fr: 'Une ligne par vente, 2025' }, cols: [
    ['order_id', 'INTEGER'], ['order_date', 'DATE'], ['shop', 'VARCHAR'], ['channel', 'VARCHAR'], ['customer_id', 'INTEGER'], ['amount', 'DOUBLE']] },
  { name: 'ad_results', d: { en: 'Daily ad results per location, 90 days', fr: 'Résultats pub quotidiens par site, 90 jours' }, cols: [
    ['day', 'DATE'], ['location', 'VARCHAR'], ['platform', 'VARCHAR'], ['spend', 'DOUBLE'], ['leads', 'INTEGER'], ['members', 'INTEGER']] }
];

const SEED = `
SELECT setseed(0.42);
CREATE TABLE orders AS
SELECT CAST(row_number() OVER () AS INTEGER) AS order_id, order_date, shop, channel,
       CAST(CASE channel WHEN 'Subscription' THEN 1 + floor(r7 * 1800)
                         WHEN 'Online' THEN 20001 + floor(pow(r7, 1.3) * 16000)
                         ELSE 40001 + floor(pow(r7, 1.6) * 26000) END AS INTEGER) AS customer_id, amount FROM (
  SELECT d AS order_date,
    'Shop ' || lpad(CAST(CAST(1 + floor(pow(r2, 1.6) * 12) AS INTEGER) AS VARCHAR), 2, '0') AS shop,
    CASE WHEN r3 < 0.62 THEN 'In-store' WHEN r3 < 0.88 THEN 'Online' ELSE 'Subscription' END AS channel,
    round(CASE WHEN r3 < 0.62 THEN 4.5 + r5 * 9 WHEN r3 < 0.88 THEN 18 + r5 * 46 ELSE 22 + r5 * 14 END, 2)::DOUBLE AS amount,
    [0.80, 0.86, 0.92, 0.95, 1.12, 1.45, 1.30][CAST(isodow(d) AS INTEGER)]
      * (1 + 0.45 * greatest(0, month(d) - 9) / 3.0 - 0.12 * (month(d) IN (1, 2))::INTEGER) AS w,
    r6, r7
  FROM (SELECT DATE '2025-01-01' + CAST(floor(random() * 365) AS INTEGER) AS d,
               random() r2, random() r3, random() r5, random() r6, random() r7 FROM range(110000))
) WHERE r6 < w / 2.1;
CREATE TABLE ad_results AS
SELECT day, location, platform, round(spend, 2)::DOUBLE AS spend, leads,
       CAST(floor(leads * (0.45 + random() * 0.16) + random()) AS INTEGER) AS members
FROM (
  SELECT (DATE '2025-07-01' + CAST(d AS INTEGER)) AS day,
         'Location ' || lpad(CAST(g AS VARCHAR), 2, '0') AS location, p AS platform, s AS spend,
         CAST(floor(s / (cpl * (0.7 + random() * 0.6)) * (1 + 0.25 * sin(d / 9.0)) + random()) AS INTEGER) AS leads
  FROM (SELECT d, g, p, cpl, CAST(sp AS DOUBLE) * (0.6 + random() * 0.8) * (1 + d / 300.0) AS s
        FROM range(90) a(d), range(1, 25) b(g),
             (VALUES ('Google', 52.0, 16.0), ('Meta', 38.0, 19.0), ('TikTok', 16.0, 27.0)) c(p, sp, cpl))
);
`;

/* ---------- Elements ---------- */
const ed = $('#labSql'), hl = $('#labHl'), gutter = $('#labGutter'), statusEl = $('#labStatus');
const qTitle = $('#labQTitle'), qWhy = $('#labQWhy'), qLvl = $('#labQLvl');
const chartEl = $('#labChart'), tableEl = $('#labTable'), insightEl = $('#labInsight'), kRows = $('#labKRows'), kMs = $('#labKMs'), kCols = $('#labKCols');
let current = Q[0], dbP = null, conn = null, chart = null, last = null, chartMode = 'auto';

/* ---------- Syntax highlighting ---------- */
const KW = new Set('select from where group by order having limit as and or not in is null case when then else end with join left right inner outer on distinct union all over partition rows preceding following current row qualify asc desc between like interval cast true false'.split(' '));
const FN = new Set('sum count avg min max round lag lead rank row_number dense_rank date_trunc dayname isodow nullif coalesce mode extract strftime greatest least abs floor ceil'.split(' '));
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function highlight(src) {
  const re = /(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\sA-Za-z0-9_'])/g;
  let out = '', m;
  while ((m = re.exec(src))) {
    if (m[1]) out += `<span class="tk-c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tk-s">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="tk-n">${m[3]}</span>`;
    else if (m[4]) { const w = m[4].toLowerCase(); out += KW.has(w) ? `<span class="tk-k">${esc(m[4])}</span>` : FN.has(w) ? `<span class="tk-f">${esc(m[4])}</span>` : SCHEMA.some(t => t.name === w) ? `<span class="tk-t">${esc(m[4])}</span>` : esc(m[4]); }
    else out += esc(m[5] || m[6]);
  }
  return out + '\n';
}
function syncEditor() {
  hl.innerHTML = highlight(ed.value);
  const n = ed.value.split('\n').length;
  gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
  ed.style.height = 'auto'; ed.style.height = Math.max(180, ed.scrollHeight) + 'px';
}
ed.addEventListener('input', () => { syncEditor(); if (current) { current = null; renderHead(); markActive(); } });
ed.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } });

/* ---------- Library + schema ---------- */
function renderLibrary() {
  const box = $('#labLib'); box.innerHTML = '';
  Object.entries(GROUPS).forEach(([g, name]) => {
    const h = document.createElement('p'); h.className = 'lib-g'; h.textContent = tr(name); box.appendChild(h);
    Q.filter(q => q.g === g).forEach(q => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lib-q'; b.dataset.id = q.id;
      b.innerHTML = `<span class="lib-t"></span><span class="lib-l"></span>`;
      b.firstChild.textContent = tr(q.t); b.lastChild.textContent = s().lvl[q.lvl];
      b.addEventListener('click', () => pick(q, true));
      box.appendChild(b);
    });
  });
  markActive();
  const sc = $('#labSchema'); sc.innerHTML = '';
  SCHEMA.forEach(t => {
    const d = document.createElement('div'); d.className = 'sc-t';
    d.innerHTML = `<button type="button" class="sc-name"></button><p class="sc-d"></p><ul></ul>`;
    d.querySelector('.sc-name').textContent = t.name; d.querySelector('.sc-d').textContent = tr(t.d);
    d.querySelector('.sc-name').addEventListener('click', () => insert(t.name));
    t.cols.forEach(([c, ty]) => { const li = document.createElement('li'); li.innerHTML = `<button type="button"></button><span></span>`; li.firstChild.textContent = c; li.lastChild.textContent = ty; li.firstChild.addEventListener('click', () => insert(c)); d.querySelector('ul').appendChild(li); });
    sc.appendChild(d);
  });
}
function insert(text) {
  const a = ed.selectionStart, b = ed.selectionEnd;
  ed.setRangeText(text, a, b, 'end'); ed.focus(); syncEditor();
}
function markActive() { $$('.lib-q').forEach(b => b.classList.toggle('on', !!current && b.dataset.id === current.id)); }
function renderHead() {
  qTitle.textContent = current ? tr(current.t) : s().custom;
  qWhy.textContent = current ? tr(current.why) : s().customWhy;
  qLvl.textContent = current ? s().lvl[current.lvl] : 'SQL';
}
function pick(q, runIt) {
  current = q; chartMode = 'auto'; ed.value = q.sql; syncEditor(); renderHead(); markActive(); setModeButtons();
  if (runIt) run();
}

/* ---------- Database ---------- */
const setStatus = (t, cls = '') => { statusEl.textContent = t; statusEl.className = 'lab-status ' + cls; };
async function db() {
  if (dbP) return dbP;
  dbP = (async () => {
    setStatus(s().boot, 'busy');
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
    setStatus(s().seed, 'busy');
    for (const q of SEED.split(/;\s*\n/).map(x => x.trim()).filter(Boolean)) await conn.query(q);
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

async function run() {
  const q = ed.value.trim();
  if (!q) { setStatus(s().empty, 'err'); return; }
  $('#labRun').disabled = true;
  try {
    const c = await db();
    setStatus(s().running, 'busy');
    const t0 = performance.now(), res = await c.query(q), ms = Math.max(1, Math.round(performance.now() - t0));
    const f = res.schema.fields.map(x => ({ name: x.name, type: String(x.type) }));
    const rows = res.toArray().map(r => { const o = r.toJSON(); return f.map(x => plain(o[x.name], x.type)); });
    last = { f, rows, ms };
    render();
    setStatus(`${s().rows(rows.length)} · ${s().ms(ms)} · ${s().local}`, 'ok');
  } catch (e) {
    const m = String(e && e.message || e).split('\n')[0];
    setStatus(!conn ? s().fail : m.replace(/^.*?Error:\s*/, ''), 'err');
  } finally { $('#labRun').disabled = false; }
}

/* ---------- Results ---------- */
const nf = (v, dec) => v === null ? '—' : typeof v === 'number' ? v.toLocaleString(L() === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: dec ? 1 : 0, maximumFractionDigits: 2 }) : String(v);
function render() {
  const { f, rows } = last;
  $('#labOut').hidden = false;
  kRows.textContent = rows.length.toLocaleString(); kCols.textContent = f.length; kMs.textContent = last.ms + ' ms';
  const dec = f.map((_, i) => rows.some(r => typeof r[i] === 'number' && !Number.isInteger(r[i])));
  const MAX = 500;
  tableEl.innerHTML = '<thead><tr><th class="rn">#</th>' + f.map(x => `<th>${esc(x.name)}</th>`).join('') + '</tr></thead><tbody>' +
    rows.slice(0, MAX).map((r, k) => `<tr><td class="rn">${k + 1}</td>` + r.map((v, i) => `<td class="${typeof v === 'number' ? 'num' : ''}">${esc(nf(v, dec[i]))}</td>`).join('') + '</tr>').join('') +
    (rows.length > MAX ? `<tr><td colspan="${f.length + 1}" class="more">${s().more(MAX, rows.length)}</td></tr>` : '') + '</tbody>';
  drawChart();
  insightEl.textContent = insight();
  $('#labInsightBox').hidden = !insightEl.textContent;
}

function shape() {
  const { f, rows } = last;
  const isNum = i => rows.length && rows.some(r => typeof r[i] === 'number') && rows.every(r => r[i] === null || typeof r[i] === 'number');
  const nums = f.map((_, i) => i).filter(isNum), cats = f.map((_, i) => i).filter(i => !isNum(i));
  const timeX = cats.length && rows.every(r => /^\d{4}-\d{2}/.test(String(r[cats[0]])));
  return { nums, cats, timeX };
}
const pal = ['#E3C88E', '#B9BDC4', '#8E7440', '#6F8FAF', '#C98E6E', '#7FA88E'];
const fmtAxis = v => Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e3 ? (v / 1e3).toFixed(0) + 'K' : v;
const fmtDate = d => { const x = new Date(d + 'T00:00:00Z'); return x.getUTCDate() === 1 && /-01$/.test(d) ? x.toLocaleDateString(L() === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }) : d.slice(5); };

function metricIdx(nums) {
  if (current && current.metric) { const k = last.f.findIndex(x => x.name === current.metric); if (k >= 0) return k; }
  return nums[0];
}
const pretty = n => String(n).replace(/_pct$/, '').replace(/_/g, ' ');
function availableModes() {
  const { nums, cats, timeX } = shape(); const n = last.rows.length;
  if (!nums.length || !cats.length || n < 2 || n > 400) return [];
  const m = ['bar']; if (timeX || n > 12) m.push('line');
  if (cats.length === 1 && n <= 8 && last.rows.every(r => (r[nums[0]] ?? 0) >= 0)) m.push('pie');
  return m;
}
function setModeButtons() {
  const box = $('#labModes'); if (!last) { box.innerHTML = ''; return; }
  const av = availableModes();
  box.innerHTML = '';
  if (!av.length) return;
  ['auto', ...av].forEach(m => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = m === 'auto' ? 'Auto' : m[0].toUpperCase() + m.slice(1);
    b.className = m === chartMode ? 'on' : ''; b.addEventListener('click', () => { chartMode = m; setModeButtons(); drawChart(); });
    box.appendChild(b);
  });
}

function drawChart() {
  setModeButtons();
  const C = { ink3: '#19191C', line: 'rgba(242,236,226,.08)', ivory: '#F2ECE2', muted: '#8F8A82', gold: '#C8A45D', gold2: '#E3C88E' };
  const { f, rows } = last; const { nums, cats, timeX } = shape();
  const has = availableModes().length > 0;
  $('#labNoChart').hidden = has; chartEl.hidden = !has;
  if (!has) return;
  if (!chart) chart = echarts.init(chartEl, null, { renderer: 'svg' });
  let mode = chartMode;
  if (mode === 'auto') mode = current && current.chart && current.chart !== 'auto' ? current.chart : (timeX ? 'area' : cats.length >= 2 ? 'grouped' : 'bar');
  const axis = { axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(242,236,226,.05)' } }, axisLabel: { color: C.muted, fontSize: 11, fontFamily: 'Manrope' } };
  const tip = { backgroundColor: 'rgba(25,25,28,.96)', borderColor: 'rgba(200,164,93,.35)', borderWidth: 1, padding: [8, 12], textStyle: { color: C.ivory, fontSize: 12, fontFamily: 'Manrope' }, extraCssText: 'box-shadow:0 12px 30px rgba(0,0,0,.5);border-radius:10px;' };
  const grad = (c, a1 = .45, a2 = 0) => new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: c.replace('rgb', 'rgba').replace(')', `,${a1})`) }, { offset: 1, color: c.replace('rgb', 'rgba').replace(')', `,${a2})`) }]);
  const hex2rgb = h => `rgb(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)})`;
  const base = { animationDuration: 900, animationEasing: 'cubicOut', textStyle: { fontFamily: 'Manrope' }, tooltip: tip, grid: { left: 16, right: 24, top: 46, bottom: 16, containLabel: true } };
  const xi = cats[0], vi = metricIdx(nums);
  const lab = v => timeX ? fmtDate(String(v)) : String(v);
  let opt;

  if (mode === 'pareto' && nums.length >= 2) {
    opt = { ...base,
      tooltip: { ...tip, trigger: 'axis' },
      legend: { top: 4, right: 8, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 12, itemHeight: 8, data: [f[nums[0]].name, f[nums[1]].name] },
      xAxis: { type: 'category', data: rows.map(r => lab(r[xi])), ...axis, axisLabel: { ...axis.axisLabel, rotate: rows.length > 8 ? 35 : 0 } },
      yAxis: [{ type: 'value', ...axis, axisLabel: { ...axis.axisLabel, formatter: fmtAxis } }, { type: 'value', max: 100, ...axis, splitLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: '{value}%' } }],
      series: [
        { name: f[nums[0]].name, type: 'bar', barWidth: '55%', data: rows.map(r => r[nums[0]]), itemStyle: { color: grad(hex2rgb(C.gold), .95, .35), borderRadius: [6, 6, 0, 0] } },
        { name: f[nums[1]].name, type: 'line', yAxisIndex: 1, smooth: .3, symbol: 'circle', symbolSize: 6, data: rows.map(r => r[nums[1]]), lineStyle: { color: C.ivory, width: 2 }, itemStyle: { color: C.ivory },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: 'rgba(227,200,142,.6)', type: 'dashed' }, label: { color: C.gold2, formatter: '80%', position: 'insideEndTop' }, data: [{ yAxis: 80 }] } }
      ] };
  } else if (mode === 'pie') {
    opt = { ...base,
      tooltip: { ...tip, trigger: 'item', formatter: p => `${esc(p.name)}<br><b>${nf(p.value)}</b> · ${p.percent}%` },
      legend: { orient: 'vertical', right: 12, top: 'middle', textStyle: { color: C.ivory, fontSize: 12 }, itemWidth: 10, itemHeight: 10, icon: 'circle' },
      series: [{ type: 'pie', radius: ['48%', '74%'], center: ['36%', '52%'], avoidLabelOverlap: true, padAngle: 2, itemStyle: { borderRadius: 6, borderColor: '#0B0B0C', borderWidth: 2 },
        label: { show: true, formatter: '{d}%', color: C.ivory, fontSize: 12 }, labelLine: { lineStyle: { color: 'rgba(242,236,226,.3)' } },
        data: rows.map((r, k) => ({ name: String(r[xi]), value: r[vi], itemStyle: { color: pal[k % pal.length] } })) }] };
  } else if (cats.length >= 2 && !timeX && (mode === 'grouped' || mode === 'bar')) {
    const [a, b] = cats; const groups = [...new Set(rows.map(r => r[a]))];
    const items = rows.slice(0, 30).map(r => ({ name: `${r[a]} · ${r[b]}`, value: r[vi], g: groups.indexOf(r[a]) })).reverse();
    opt = { ...base,
      tooltip: { ...tip, trigger: 'item', formatter: p => `${esc(p.name)}<br><b>${nf(p.value)}</b>` },
      legend: { top: 4, right: 8, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 12, itemHeight: 8, data: groups.map(String) },
      grid: { ...base.grid, top: 40 },
      xAxis: { type: 'value', ...axis, axisLabel: { ...axis.axisLabel, formatter: fmtAxis } },
      yAxis: { type: 'category', data: items.map(i => i.name), ...axis, splitLine: { show: false } },
      series: [{ type: 'bar', barWidth: 14, barGap: '-100%', data: items.map(i => ({ value: i.value, itemStyle: { color: pal[i.g % pal.length], borderRadius: [0, 6, 6, 0] } })),
        label: { show: true, position: 'right', color: C.muted, fontSize: 11, formatter: p => fmtAxis(p.value) } },
        ...groups.map((gname, k) => ({ name: String(gname), type: 'bar', barWidth: 0, barGap: '-100%', data: [], itemStyle: { color: pal[k % pal.length] } }))] };
  } else if (cats.length >= 2 && (mode === 'grouped' || mode === 'bar' || mode === 'line' || mode === 'area')) {
    const [a, b] = cats; const series = [...new Set(rows.map(r => r[timeX ? b : a]))].slice(0, 6), xs = [...new Set(rows.map(r => r[timeX ? a : b]))];
    const asLine = mode === 'line' || mode === 'area' || (mode === 'grouped' && timeX);
    opt = { ...base,
      tooltip: { ...tip, trigger: 'axis' },
      legend: { top: 4, right: 8, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 12, itemHeight: 8 },
      xAxis: { type: 'category', data: xs.map(lab), boundaryGap: !asLine, ...axis, axisLabel: { ...axis.axisLabel, rotate: !timeX && xs.length > 6 ? 30 : 0 } },
      yAxis: { type: 'value', ...axis, axisLabel: { ...axis.axisLabel, formatter: fmtAxis } },
      series: series.map((sv, k) => ({ name: String(sv), type: asLine ? 'line' : 'bar', stack: mode === 'area' ? 'total' : undefined, smooth: .35, symbol: 'none',
        areaStyle: mode === 'area' ? { color: grad(hex2rgb(pal[k]), .35, .02) } : undefined, lineStyle: { width: 2, color: pal[k] }, itemStyle: { color: pal[k], borderRadius: asLine ? 0 : [4, 4, 0, 0] },
        barMaxWidth: 22, emphasis: { focus: 'series' },
        data: xs.map(x => { const r = rows.find(r => r[timeX ? a : b] === x && r[timeX ? b : a] === sv); return r ? r[vi] : null; }) })) };
  } else {
    const line = mode === 'line' || mode === 'area' || (mode === 'auto' && timeX);
    const horizontal = !line && !timeX && rows.length <= 14;
    const signed = rows.some(r => (r[vi] ?? 0) < 0);
    const vals = rows.map(r => r[vi]);
    const catAxis = { type: 'category', data: horizontal ? rows.map(r => lab(r[xi])).reverse() : rows.map(r => lab(r[xi])), ...axis, splitLine: { show: false }, boundaryGap: !line };
    const valAxis = { type: 'value', ...axis, axisLabel: { ...axis.axisLabel, formatter: fmtAxis } };
    const extra = nums.filter(n => n !== vi).slice(0, 2).map((ni, k) => ({ name: f[ni].name, type: 'line', smooth: .35, symbol: 'none', data: rows.map(r => r[ni]), lineStyle: { width: 2, color: k ? '#6F8FAF' : C.ivory, type: line ? 'solid' : 'solid' }, itemStyle: { color: k ? '#6F8FAF' : C.ivory }, yAxisIndex: 0 }));
    const useExtra = line && extra.length;
    opt = { ...base,
      tooltip: { ...tip, trigger: 'axis', axisPointer: { type: line ? 'line' : 'shadow', lineStyle: { color: 'rgba(227,200,142,.4)' }, shadowStyle: { color: 'rgba(227,200,142,.06)' } } },
      legend: useExtra ? { top: 4, right: 8, textStyle: { color: C.muted, fontSize: 11 }, itemWidth: 12, itemHeight: 8 } : undefined,
      title: useExtra ? undefined : { text: pretty(f[vi].name), left: 6, top: 4, textStyle: { color: C.ivory, fontSize: 13, fontWeight: 500, fontFamily: 'Manrope' } },
      xAxis: horizontal ? valAxis : catAxis, yAxis: horizontal ? catAxis : valAxis,
      dataZoom: !horizontal && rows.length > 40 ? [{ type: 'inside' }] : undefined,
      series: [{ name: f[vi].name, type: line ? 'line' : 'bar', smooth: .35, symbol: line ? 'none' : undefined, barMaxWidth: 34,
        data: (horizontal ? vals.slice().reverse() : vals).map((v, k, arr) => line ? v : ({ value: v, itemStyle: { color: signed ? (v < 0 ? '#C98E6E' : C.gold) : (v === Math.max(...arr.filter(x => x !== null)) ? grad(hex2rgb(C.gold2), 1, .55) : grad(hex2rgb(C.gold), .75, .3)), borderRadius: horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0] } })),
        lineStyle: { color: C.gold2, width: 2.2 }, areaStyle: line ? { color: grad(hex2rgb(C.gold2), .32, 0) } : undefined,
        label: !line && rows.length <= 14 ? { show: true, position: horizontal ? 'right' : 'top', color: C.muted, fontSize: 11, formatter: p => fmtAxis(p.value) } : undefined }, ...(useExtra ? extra : [])] };
  }
  chart.setOption(opt, true); chart.resize();
}

/* ---------- Insight ---------- */
function insight() {
  const { f, rows } = last; if (!rows.length) return '';
  const { nums, cats, timeX } = shape(); if (!nums.length || !cats.length) return '';
  const fr = L() === 'fr', N = v => nf(Math.round(v * 10) / 10);
  const xi = cats[0];
  if (current && current.id === 'pareto') {
    const k = rows.findIndex(r => r[nums[1]] >= 80) + 1;
    return fr ? `${k} boutiques sur ${rows.length} réalisent 80 % du chiffre d’affaires : c’est là qu’il faut concentrer l’effort.` : `${k} of ${rows.length} shops make 80% of revenue: that is where effort pays back most.`;
  }
  const mName = d => new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-US', { month: 'long', timeZone: 'UTC' });
  if (current && current.id === 'mom') {
    const g = rows.filter(r => r[2] !== null); const best = g.reduce((a, b) => b[2] > a[2] ? b : a); const peak = rows.reduce((a, b) => b[1] > a[1] ? b : a);
    return fr ? `Plus forte hausse en ${mName(best[0])} (+${N(best[2])} %). Le mois record est ${mName(peak[0])}, avec ${N(peak[1])} de CA.` : `Biggest jump in ${mName(best[0])} (+${N(best[2])}%). The record month is ${mName(peak[0])}, with ${N(peak[1])} in revenue.`;
  }
  if (current && current.id === 'trend') {
    const chans = [...new Set(rows.map(r => r[1]))]; let bestC = null, bestG = -Infinity;
    chans.forEach(c => { const v = rows.filter(r => r[1] === c); const g = v.length > 1 && v[0][2] ? (v[v.length - 1][2] / v[0][2] - 1) * 100 : 0; if (g > bestG) { bestG = g; bestC = c; } });
    return fr ? `${bestC} progresse le plus vite : +${N(bestG)} % entre janvier et décembre. Toutes les ventes culminent en fin d’année.` : `${bestC} grows fastest: +${N(bestG)}% from January to December. All channels peak at year-end.`;
  }
  if (current && current.id === 'tiers') {
    const tot = rows.reduce((a, r) => a + r[1], 0); const vip = rows.find(r => /^VIP/.test(r[0]));
    const top = rows[0];
    return fr ? `${top[0]} pèse ${N(100 * top[1] / tot)} % du CA${vip ? `, et les clients VIP déjà ${N(100 * vip[1] / tot)} %` : ''}. Ce sont eux qu’il faut fidéliser.` : `${top[0]} brings ${N(100 * top[1] / tot)}% of revenue${vip ? `, and VIP customers already ${N(100 * vip[1] / tot)}%` : ''}. These are the customers to keep.`;
  }
  if (current && current.id === 'top3') {
    const plats = [...new Set(rows.map(r => r[0]))];
    const leaders = plats.map(p => rows.find(r => r[0] === p)).map(r => `${r[0]}: ${r[1]}`).join(' · ');
    return fr ? `Meilleur site par plateforme : ${leaders}.` : `Best location per platform: ${leaders}.`;
  }
  if (cats.length >= 2) {
    const vi = nums[0]; const top = rows.reduce((a, b) => (b[vi] ?? -Infinity) > (a[vi] ?? -Infinity) ? b : a);
    return fr ? `Valeur la plus haute : ${top[cats[0]]} · ${top[cats[1]]} avec ${N(top[vi])}.` : `Highest value: ${top[cats[0]]} · ${top[cats[1]]} with ${N(top[vi])}.`;
  }
  const vi = metricIdx(nums); const vals = rows.map(r => r[vi]).filter(v => v !== null); const total = vals.reduce((a, b) => a + b, 0);
  if (timeX) {
    const a = vals[0], b = vals[vals.length - 1], ch = a ? (b / a - 1) * 100 : 0; const peak = rows.reduce((p, r) => (r[vi] ?? -Infinity) > (p[vi] ?? -Infinity) ? r : p);
    return fr ? `${pretty(f[vi].name)} : ${ch >= 0 ? '+' : ''}${N(ch)} % entre ${String(rows[0][xi]).slice(0, 10)} et ${String(rows[rows.length - 1][xi]).slice(0, 10)}. Pic le ${String(peak[xi]).slice(0, 10)}.` : `${f[vi].name}: ${ch >= 0 ? '+' : ''}${N(ch)}% from ${String(rows[0][xi]).slice(0, 10)} to ${String(rows[rows.length - 1][xi]).slice(0, 10)}. Peak on ${String(peak[xi]).slice(0, 10)}.`;
  }
  const sorted = rows.filter(r => r[vi] !== null).slice().sort((a, b) => b[vi] - a[vi]); const top = sorted[0], low = sorted[sorted.length - 1];
  const lowerIsBetter = /cost|cpl|cpa|price|coût/i.test(f[vi].name);
  const best = lowerIsBetter ? low : top, worst = lowerIsBetter ? top : low;
  const share = total > 0 && !lowerIsBetter && !/pct|rate|avg|%/i.test(f[vi].name) ? ` (${N(100 * best[vi] / total)}% ${fr ? 'du total' : 'of the total'})` : '';
  const ratio = worst[vi] && best !== worst ? ` ${fr ? 'soit' : 'that is'} ${N(lowerIsBetter ? worst[vi] / best[vi] : best[vi] / worst[vi])}× ${fr ? (lowerIsBetter ? 'moins cher que' : 'au-dessus de') : (lowerIsBetter ? 'cheaper than' : 'ahead of')} ${worst[xi]}.` : '';
  const unit = /pct|rate/i.test(f[vi].name) ? '%' : '';
  return fr ? `${best[xi]} arrive en tête sur ${pretty(f[vi].name)} avec ${N(best[vi])}${unit}${share},${ratio}` : `${best[xi]} leads on ${pretty(f[vi].name)} with ${N(best[vi])}${unit}${share},${ratio}`;
}

/* ---------- Toolbar ---------- */
$('#labRun').addEventListener('click', run);
$('#labReset').addEventListener('click', () => pick(current || Q[0], false));
$('#labCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(ed.value); window.ycToast && window.ycToast(s().copied); } catch {} });
$('#labCsv').addEventListener('click', () => {
  if (!last) return;
  const cell = v => v === null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const csv = [last.f.map(x => x.name).join(','), ...last.rows.map(r => r.map(cell).join(','))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = (current ? current.id : 'query') + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});
$$('.lab-side-tabs button').forEach(b => b.addEventListener('click', () => {
  $$('.lab-side-tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
  $('#labLib').hidden = b.dataset.pane !== 'lib'; $('#labSchema').hidden = b.dataset.pane !== 'schema';
}));
$$('.lab-res-tabs button').forEach(b => b.addEventListener('click', () => {
  $$('.lab-res-tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
  const tbl = b.dataset.view === 'table';
  $('#labChartWrap').hidden = tbl; $('#labTableWrap').hidden = !tbl; $('#labModes').hidden = tbl;
  if (!tbl && chart) chart.resize();
}));
addEventListener('resize', () => chart && chart.resize());
document.addEventListener('langchange', () => { renderLibrary(); renderHead(); if (last) { render(); } if (!last) setStatus(conn ? s().ready : statusEl.textContent); });

/* ---------- Boot ---------- */
renderLibrary(); pick(Q[0], false);
db().then(() => { setStatus(s().ready, 'ok'); run(); }).catch(() => setStatus(s().fail, 'err'));
