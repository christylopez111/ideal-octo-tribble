/* Détour!: the game's own statistics, on its own domain (Cloudflare Pages Function + D1 database). No outside company, no sheet.
   What comes in: a random code made on the phone, the version, the language, and for each level: started, won, lost or left, stars, seconds.
   No name, no address, no device identifier; the internet address of a phone is never read or written here.
   POST /api/e       the game sends its list          GET  /api/city     the shared weekly number of stars
   POST /api/forget  a player deletes everything      GET  /api/health   is it set up (yes or no, nothing else)
   GET  /api/report  the numbers, only with the key   POST /api/hide     leave a tester's own plays out, only with the key
   Set up once in Cloudflare: a D1 database bound as DB, and a secret named REPORT_KEY. */
const H = {'content-type':'application/json; charset=utf-8', 'cache-control':'no-store', 'access-control-allow-origin':'*', 'x-content-type-options':'nosniff'};
const say = (o, status) => new Response(JSON.stringify(o), {status:status || 200, headers:H});
const EV = new Set(['start', 'win', 'lose', 'quit', 'skip', 'retry', 'hint', 'share', 'open', 'first']), MSG = new Set(['feedback', 'error', 'crash']);
const PID = /^[a-z0-9]{6,24}$/, KEEP = {plays:90, msgs:180, people:400}, CAP = 60000;      // the free plan writes 100,000 rows a day; we stop well before
const FMT = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Toronto', year:'numeric', month:'2-digit', day:'2-digit'});
const dayOf = t => FMT.format(new Date(t)), plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n*864e5).toISOString().slice(0, 10);
const monday = (d, back) => plus(d, -((new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7) - 7*(back || 0));
const int = (v, a, b) => { v = Math.floor(Number(v)); return v >= a ? Math.min(v, b) : a; };
let READY = false;
async function ready(db){
  if(READY) return;
  await db.batch([
    'CREATE TABLE IF NOT EXISTS plays(pid TEXT NOT NULL, seq INTEGER NOT NULL, day TEXT NOT NULL, v INTEGER, ev TEXT, stop INTEGER, game TEXT, lvl INTEGER, stars INTEGER, sec INTEGER, fails INTEGER, PRIMARY KEY(pid, seq)) WITHOUT ROWID',
    'CREATE TABLE IF NOT EXISTS days(pid TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY(pid, day)) WITHOUT ROWID',
    'CREATE TABLE IF NOT EXISTS players(pid TEXT PRIMARY KEY, first TEXT, last TEXT, top INTEGER DEFAULT 0, v INTEGER, lang TEXT, ttw INTEGER, hide INTEGER DEFAULT 0) WITHOUT ROWID',
    'CREATE TABLE IF NOT EXISTS msgs(pid TEXT NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL, day TEXT, stop INTEGER, game TEXT, v INTEGER, text TEXT, PRIMARY KEY(pid, at, kind)) WITHOUT ROWID',
    'CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, n INTEGER) WITHOUT ROWID'
  ].map(q => db.prepare(q))); READY = true;
}
function hash(s){ let h = 5381; for(let i = 0; i < s.length; i++) h = (h*33 ^ s.charCodeAt(i)) >>> 0; return -1 - h; }
async function take(req, db){
  const raw = await req.text(); if(raw.length > 200000) return say({ok:0, why:'too long'}, 413);
  let d; try { d = JSON.parse(raw); } catch(e){ return say({ok:0, why:'not readable'}, 400); }
  if(!d || !PID.test(String(d.pid)) || !Array.isArray(d.r)) return say({ok:0, why:'not a list'}, 400);
  const pid = String(d.pid), v = int(d.v, 0, 1e6), lang = d.lang === 'fr' ? 'fr' : 'en', now = Date.now(), today = dayOf(now), P = [], M = [], seen = {};
  for(const r of d.r.slice(0, 200)){
    if(!Array.isArray(r)) continue; const ev = String(r[1]); let t = typeof r[0] === 'number' ? r[0] : Date.parse(String(r[0]) + (/Z$/.test(String(r[0])) ? '' : 'Z')); if(!(t > now - 30*864e5 && t < now + 6e5)) t = now;
    const day = seen[Math.floor(t/36e5)] || (seen[Math.floor(t/36e5)] = dayOf(t)), lone = ev === 'open' || ev === 'first', game = lone ? '' : String(r[3] || '').replace(/[^a-z]/g, '').slice(0, 12), stop = lone ? 0 : int(r[2], 0, 100000);
    if(MSG.has(ev)) M.push([pid, int(t, 0, 9e15), ev, day, stop, ev === 'feedback' ? String(r[3] || '').replace(/[^\w -]/g, '').slice(0, 20) : game, v, String(r[8] == null ? '' : r[8]).slice(0, 1000)]);
    else if(EV.has(ev)) P.push([pid, Number.isInteger(r[9]) && r[9] > 0 ? r[9] : hash(JSON.stringify(r)), day, v, ev, stop, game, int(r[4], 0, 9999), int(r[5], 0, 3), int(r[6], 0, 36000), int(r[7], 0, 999)]);
  }
  if(!P.length && !M.length) return say({ok:1, n:0});
  const used = await db.prepare('SELECT n FROM meta WHERE k = ?').bind('rows ' + today).first('n') || 0; if(used > CAP) return say({ok:0, why:'full for today'}, 429);
  const q = [];
  if(P.length) q.push(db.prepare("INSERT OR IGNORE INTO plays SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),json_extract(value,'$[4]'),json_extract(value,'$[5]'),json_extract(value,'$[6]'),json_extract(value,'$[7]'),json_extract(value,'$[8]'),json_extract(value,'$[9]'),json_extract(value,'$[10]') FROM json_each(?) WHERE 1 RETURNING ev, stars, day").bind(JSON.stringify(P)));
  if(M.length) q.push(db.prepare("INSERT OR IGNORE INTO msgs SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),json_extract(value,'$[4]'),json_extract(value,'$[5]'),json_extract(value,'$[6]'),json_extract(value,'$[7]') FROM json_each(?) WHERE 1").bind(JSON.stringify(M)));
  if(P.length){
    const ds = [...new Set(P.map(r => r[2]))].sort(), top = Math.max(0, ...P.filter(r => r[4] === 'win').map(r => r[5])), f = P.find(r => r[4] === 'first');
    q.push(db.prepare('INSERT OR IGNORE INTO days SELECT ?, value FROM json_each(?) WHERE 1').bind(pid, JSON.stringify(ds)));
    q.push(db.prepare('INSERT INTO players(pid, first, last, top, v, lang, ttw) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT(pid) DO UPDATE SET first = min(first, ?2), last = max(last, ?3), top = max(top, ?4), v = max(v, ?5), lang = ?6, ttw = coalesce(ttw, ?7)').bind(pid, ds[0], ds[ds.length - 1], top, v, lang, f ? f[9] : null));
  }
  const out = await db.batch(q), fresh = P.length ? out[0].results : [], week = monday(today), stars = fresh.filter(r => r.ev === 'win' && r.day >= week).reduce((a, r) => a + r.stars, 0), n = fresh.length + M.length + 3;
  const add = 'INSERT INTO meta(k, n) VALUES(?1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + ?2', w = [db.prepare(add).bind('rows ' + today, n)]; if(stars) w.push(db.prepare(add).bind('stars ' + week, stars));
  if(Math.random() < .005) w.push(...tidy(db, today)); await db.batch(w);
  return say({ok:1, n:fresh.length});
}
/* nothing is kept longer than it is needed */
function tidy(db, today){ return [db.prepare('DELETE FROM plays WHERE day < ?').bind(plus(today, -KEEP.plays)), db.prepare('DELETE FROM msgs WHERE day < ?').bind(plus(today, -KEEP.msgs)), db.prepare('DELETE FROM days WHERE day < ?').bind(plus(today, -KEEP.people)),
  db.prepare('DELETE FROM players WHERE last < ?').bind(plus(today, -KEEP.people)), db.prepare("DELETE FROM meta WHERE k LIKE 'rows %' AND k < ?").bind('rows ' + plus(today, -30))]; }
async function city(db){ const a = monday(dayOf(Date.now())), b = plus(a, -7), r = (await db.prepare('SELECT k, n FROM meta WHERE k IN (?, ?)').bind('stars ' + a, 'stars ' + b).all()).results, g = k => (r.find(x => x.k === 'stars ' + k) || {n:0}).n; return say({game:'detour', week:a, stars:g(a), last:b, lastStars:g(b)}); }
async function forget(req, db){
  let d; try { d = JSON.parse((await req.text()).slice(0, 400)); } catch(e){ return say({ok:0}, 400); } if(!d || !PID.test(String(d.pid))) return say({ok:0}, 400);
  await db.batch(['plays', 'days', 'players', 'msgs'].map(t => db.prepare('DELETE FROM ' + t + ' WHERE pid = ?').bind(String(d.pid)))); return say({ok:1});
}
async function allowed(req, env){
  const key = String(env.REPORT_KEY || ''), got = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); if(key.length < 16) return false;
  const e = new TextEncoder(), a = new Uint8Array(await crypto.subtle.digest('SHA-256', e.encode(key))), b = new Uint8Array(await crypto.subtle.digest('SHA-256', e.encode(got))); let x = 0; for(let i = 0; i < 32; i++) x |= a[i] ^ b[i];
  if(x) await new Promise(r => setTimeout(r, 700)); return x === 0;
}
async function report(url, db){
  const T = dayOf(Date.now()), N = int(url.searchParams.get('days') || 14, 1, 90), from = plus(T, 1 - N), V = int(url.searchParams.get('v') || 0, 0, 1e6);
  const ok = 'pid NOT IN (SELECT pid FROM players WHERE hide = 1)', W = "FROM plays WHERE day >= ?1 AND v >= ?2 AND " + ok, p = (s, ...b) => db.prepare(s).bind(...b);
  const back = k => p('SELECT count(*) n, coalesce(sum(EXISTS(SELECT 1 FROM days d WHERE d.pid = players.pid AND d.day = date(players.first, ?1))), 0) b FROM players WHERE hide = 0 AND first >= ?2 AND first < date(?3, ?4)', '+' + k + ' day', plus(T, -60), T, '-' + k + ' day');
  const med = (g, src) => 'WITH w AS (SELECT ' + g + ' g, x, ROW_NUMBER() OVER(PARTITION BY ' + g + ' ORDER BY x) r, COUNT(*) OVER(PARTITION BY ' + g + ') c FROM (' + src + ')) SELECT g, avg(x) m FROM w WHERE r IN ((c + 1)/2, (c + 2)/2) GROUP BY g';
  const L = g => 'SELECT ' + g + " g, max(game) game, max(lvl) lvl, count(DISTINCT pid) players, sum(ev = 'start') starts, sum(ev = 'win') wins, sum(ev = 'lose') loses, sum(ev = 'quit') quits, sum(ev = 'hint') hints, avg(CASE WHEN ev = 'win' THEN stars END) stars " + W + " AND stop > 0 AND game NOT IN ('daily', 'endless', 'jigsaw') GROUP BY " + g + ' ORDER BY ' + g + ' LIMIT 400';
  const r = await db.batch([
    p("SELECT count(*) all_, coalesce(sum(first >= ?1), 0) fresh, coalesce(sum(last = ?2), 0) today, coalesce(sum(last >= ?3), 0) week, coalesce(sum(last >= ?4), 0) month FROM players WHERE hide = 0", from, T, plus(T, -6), plus(T, -29)),
    p('SELECT day, count(*) n FROM days WHERE day >= ? AND ' + ok + ' GROUP BY day ORDER BY day', from), p('SELECT first day, count(*) n FROM players WHERE hide = 0 AND first >= ? GROUP BY first ORDER BY first', from),
    back(1), back(3), back(7), p('SELECT top t, count(*) n FROM players WHERE hide = 0 GROUP BY top ORDER BY top'),
    p(med('1', 'SELECT ttw x FROM players WHERE hide = 0 AND ttw > 0 AND first >= ?1'), from), p(med('1', 'SELECT sum(sec) x ' + W + " AND ev IN ('win', 'lose', 'quit') GROUP BY pid, day"), from, V),
    p(L('stop'), from, V), p(med('stop', 'SELECT stop, sec x ' + W + " AND ev = 'win' AND sec > 0"), from, V), p(L('game'), from, V), p(med('game', 'SELECT game, sec x ' + W + " AND ev = 'win' AND sec > 0"), from, V),
    p('SELECT top + 1 stop, count(*) n FROM players WHERE hide = 0 AND last <= ? GROUP BY top ORDER BY n DESC, top LIMIT 12', plus(T, -3)),
    p('SELECT v, count(*) n FROM players WHERE hide = 0 AND last >= ? GROUP BY v ORDER BY v DESC LIMIT 8', plus(T, -6)), p('SELECT lang, count(*) n FROM players WHERE hide = 0 GROUP BY lang'),
    p("SELECT day, stop, game kind, v, text FROM msgs WHERE kind = 'feedback' ORDER BY at DESC LIMIT 60"),
    p("SELECT kind, substr(text, 1, 160) text, count(*) n, count(DISTINCT pid) players, max(day) last, max(v) v FROM msgs WHERE kind <> 'feedback' AND day >= ? GROUP BY kind, substr(text, 1, 90) ORDER BY n DESC LIMIT 30", from),
    p('SELECT pid, first, last, top, v, lang, hide FROM players ORDER BY last DESC, top DESC LIMIT 60'), p('SELECT n FROM meta WHERE k = ?', 'rows ' + T)
  ]);
  const q = r.map(x => x.results), one = (i, k) => q[i][0] ? q[i][0][k] : null, merge = (a, b) => a.map(x => Object.assign(x, {sec:(b.find(y => y.g === x.g) || {m:null}).m}));
  return say({at:new Date().toISOString(), today:T, days:N, from, people:q[0][0], active:q[1], fresh:q[2], back:{d1:q[3][0], d3:q[4][0], d7:q[5][0]}, tops:q[6], firstWin:one(7, 'm'), perDay:one(8, 'm'), levels:merge(q[9], q[10]), games:merge(q[11], q[12]), left:q[13], versions:q[14], langs:q[15], words:q[16], errors:q[17], players:q[18], rows:one(19, 'n') || 0, cap:CAP});
}
export async function onRequest({request, env, params}){
  const path = [].concat(params.path || []).join('/'), m = request.method, db = env.DB, url = new URL(request.url);
  if(m === 'OPTIONS') return new Response(null, {status:204, headers:Object.assign({}, H, {'access-control-allow-methods':'GET, POST', 'access-control-allow-headers':'content-type'})});
  if(path === 'health') return say({game:'detour', db:!!db, key:String(env.REPORT_KEY || '').length >= 16});
  if(!db) return say({ok:0, why:'not set up yet'}, 503);
  try {
    await ready(db);
    if(path === 'e' && m === 'POST') return await take(request, db);
    if(path === 'city' && m === 'GET') return await city(db);
    if(path === 'forget' && m === 'POST') return await forget(request, db);
    if(path === 'report' && m === 'GET'){ if(!await allowed(request, env)) return say({ok:0, why:'key'}, 401); return await report(url, db); }
    if(path === 'hide' && m === 'POST'){ if(!await allowed(request, env)) return say({ok:0, why:'key'}, 401); const d = JSON.parse((await request.text()).slice(0, 300)); if(!PID.test(String(d.pid))) return say({ok:0}, 400); await db.prepare('UPDATE players SET hide = ? WHERE pid = ?').bind(d.on ? 1 : 0, String(d.pid)).run(); return say({ok:1}); }
    return say({ok:0, why:'no such place'}, 404);
  } catch(e){ console.log(String(e && e.stack || e)); return say({ok:0, why:'something broke'}, 500); }
}
