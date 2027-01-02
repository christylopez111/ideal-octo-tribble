











(function(){
  'use strict';
  var mulberry32 = window.DetourLogic.mulberry32;



  var LINE_COLORS = [

    {c:'#8dbb97', d:'#628269', num:1}, {c:'#eb7b43', d:'#a4562e', num:2},
    {c:'#e5a748', d:'#a07432', num:4}, {c:'#78a4c0', d:'#547286', num:5},
    {c:'#9b76b4', d:'#6c527d', num:6}, {c:'#e8728e', d:'#a24f63', num:7},
    {c:'#278389', d:'#1b5b5f', num:8}, {c:'#de413e', d:'#9b2d2b', num:9}
  ];

  function params(n){
    var hard = n >= 5 && n % 5 === 0;
    var size = n <= -2 ? 3 : n <= 0 ? 4 : n <= 1 ? 5 : n <= 3 ? 6 : n <= 6 ? 7 : 8;
    var lines = n <= -1 ? 2 : n <= 0 ? 3 : n <= 1 ? 4 : n <= 3 ? 5 : n <= 6 ? 6 : 7;
    if(hard){ lines = Math.max(3, lines - 1); size = Math.min(size, 7); }
    var stops = n < 0 ? 0 : n < 6 ? 1 : 2;
    return {n:n, hard:hard, size:size, lines:lines, stops:stops};
  }



  function hamiltonian(W, H, rng, iters){
    var N = W*H, path = [], pos = new Int32Array(N), x, y, i;
    for(y = 0; y < H; y++) for(i = 0; i < W; i++){ x = y % 2 ? W - 1 - i : i; path.push(y*W + x); }
    function reindex(a, b){ for(var k = a; k <= b; k++) pos[path[k]] = k; }
    reindex(0, N - 1);
    for(var it = 0; it < iters; it++){
      if(rng() < 0.5){ path.reverse(); reindex(0, N - 1); }
      var end = path[N - 1], ex = end % W, ey = (end - ex)/W, nb = [];
      if(ex > 0) nb.push(end - 1);
      if(ex < W - 1) nb.push(end + 1);
      if(ey > 0) nb.push(end - W);
      if(ey < H - 1) nb.push(end + W);
      var j = pos[nb[Math.floor(rng()*nb.length)]];
      if(j === N - 2) continue;
      var a = j + 1, b = N - 1;
      while(a < b){ var t = path[a]; path[a] = path[b]; path[b] = t; a++; b--; }
      reindex(j + 1, N - 1);
    }
    return path;
  }
  function adjacent(a, b, W){
    var ax = a % W, ay = (a - ax)/W, bx = b % W, by = (b - bx)/W;
    return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
  }

  function turns(seg, W){
    var t = 0;
    for(var i = 2; i < seg.length; i++){
      var d1 = seg[i - 1] - seg[i - 2], d2 = seg[i] - seg[i - 1];
      if(d1 !== d2) t++;
    }
    return t;
  }






  function analyze(level, cap, nodeCap){
    var W = level.size, N = W*W, K = level.lines.length, c, i;
    var own = new Int8Array(N).fill(-1), term = new Int8Array(N).fill(-1), NB = [];
    level.lines.forEach(function(L, k){ term[L.a] = k; term[L.b] = k; });
    for(c = 0; c < N; c++){
      var x = c % W, y = (c - x)/W, o = [];
      if(x) o.push(c - 1); if(x < W - 1) o.push(c + 1); if(y) o.push(c - W); if(y < W - 1) o.push(c + W);
      NB.push(o);
    }
    var answers = 0, nodes = 0, best = 99, paths = level.lines.map(function(){ return []; });
    cap = cap || 400; nodeCap = nodeCap || 500000;
    function dead(head){
      for(var q = 0; q < N; q++){
        if(own[q] !== -1) continue;
        var k = 0, nb = NB[q];
        for(var j = 0; j < nb.length; j++) if(own[nb[j]] === -1 || nb[j] === head) k++;
        if(k < (term[q] !== -1 ? 1 : 2)) return true;
      }
      return false;
    }
    function line(li){
      if(answers >= cap || nodes > nodeCap) return;
      if(li === K){
        for(var q = 0; q < N; q++) if(own[q] === -1) return;
        answers++;
        var mx = 0; for(var j = 0; j < K; j++) mx = Math.max(mx, turns(paths[j], W));
        if(mx < best) best = mx;
        return;
      }
      var L = level.lines[li];
      own[L.a] = li; paths[li] = [L.a];
      walk(li, L, L.a);
      own[L.a] = -1;
    }
    function walk(li, L, head){
      if(answers >= cap || ++nodes > nodeCap) return;
      var nb = NB[head];
      for(var j = 0; j < nb.length; j++){
        var d = nb[j];
        if(d === L.b){
          own[d] = li; paths[li].push(d);
          if(L.stops.every(function(st){ return own[st] === li; }) && !dead(-1)) line(li + 1);
          own[d] = -1; paths[li].pop(); continue;
        }
        if(own[d] !== -1 || term[d] !== -1) continue;
        own[d] = li; paths[li].push(d);
        if(!dead(d)) walk(li, L, d);
        own[d] = -1; paths[li].pop();
      }
    }
    line(0);
    return {answers:answers, capped:answers >= cap || nodes > nodeCap, twist:best === 99 ? null : best};
  }



  function band(n){
    if(n <= 1) return {twistMax:3, answersMin:2};
    if(n === 2) return {twistMin:3, twistMax:4, answersMax:8};
    if(n === 3) return {twistMax:3, answersMin:3};
    if(n === 4) return {twistMax:4, answersMin:4};
    if(n === 5) return {twistMin:4, twistMax:5, answersMax:40};
    if(n <= 8) return {twistMax:5, answersMin:2};
    if(n % 5 === 0) return {twistMin:4, twistMax:6, answersMax:40};
    return {twistMax:6, answersMin:1};
  }
  function miss(b, m){
    if(m.twist == null) return 99;
    var d = 0;
    if(b.twistMax != null && m.twist > b.twistMax) d += (m.twist - b.twistMax)*3;
    if(b.twistMin != null && m.twist < b.twistMin) d += (b.twistMin - m.twist)*3;
    if(b.answersMin != null && m.answers < b.answersMin) d += 1 + (b.answersMin - m.answers)*0.3;
    if(b.answersMax != null && !m.capped && m.answers > b.answersMax) d += 1 + Math.log(m.answers/b.answersMax);
    if(b.answersMax != null && m.capped) d += 4;
    return d;
  }

  function generate(n, seed){
    var P = params(n), W = P.size, N = W*W, b = band(n), best = null, tries = 0;
    var rng = mulberry32(seed != null ? seed : 4400 + n*7331);
    for(var attempt = 0; attempt < 400; attempt++){
      var path = hamiltonian(W, W, rng, 900 + N*30);

      var K = P.lines, minLen = N >= 36 ? 4 : 3, lens = [], i;
      for(i = 0; i < K; i++) lens.push(minLen);
      for(var left = N - K*minLen; left > 0; left--) lens[Math.floor(rng()*K)]++;
      var segs = [], at = 0, ok = true;
      for(i = 0; i < K; i++){ segs.push(path.slice(at, at + lens[i])); at += lens[i]; }
      for(i = 0; i < K && ok; i++){
        var s = segs[i];
        if(adjacent(s[0], s[s.length - 1], W)) ok = false;
        if(s.length >= 5 && turns(s, W) < 1) ok = false;
      }
      if(!ok) continue;

      var order = segs.map(function(_, k){ return k; });
      for(i = order.length - 1; i > 0; i--){ var r = Math.floor(rng()*(i + 1)), tmp = order[i]; order[i] = order[r]; order[r] = tmp; }
      var lines = order.map(function(si, k){
        var sg = segs[si];
        return {c:k, a:sg[0], b:sg[sg.length - 1], path:sg.slice(), stops:[]};
      });

      var byLen = lines.slice().sort(function(p, q){ return q.path.length - p.path.length; });
      for(i = 0; i < P.stops && i < byLen.length; i++){
        var L = byLen[i];
        if(L.path.length < (n < 3 ? 5 : 7)) break;
        var idx = 2 + Math.floor(rng()*(L.path.length - 4));
        L.stops.push(L.path[idx]);
      }
      var level = {P:P, size:W, lines:lines, seed:seed};
      var m = analyze(level, 400, 400000), d = miss(b, m);
      level.answers = m.answers; level.twist = m.twist;
      if(!best || d < best.d){ best = {level:level, d:d}; }
      if(d === 0 || ++tries >= 40) break;
    }
    if(!best) throw new Error('metro: no level');
    return addGround(best.level, n);
  }











  var MT_NEW = {block:6, bridge:13, work:18, transfer:23, count:30, wall:46, bend:66, night:91}, MT_KEYS = ['block', 'bridge', 'work', 'transfer'];






  var MT_LATE = ['count', 'wall', 'bend', 'night'];
  function ground(n, R){
    var out = {}, newest = null;
    MT_KEYS.forEach(function(k){ if(n >= MT_NEW[k]) newest = k; });
    if(n === -1) return {block:true};
    if(!newest) return out;
    var age = n - MT_NEW[newest];
    MT_KEYS.forEach(function(k){ if(n < MT_NEW[k]) return; var r = R(); out[k] = k === newest ? (age < 8 || r < 0.6) : (age < 3 ? false : r < 0.5); });
    if(!MT_KEYS.some(function(k){ return out[k]; })) out[newest] = true;
    var last = null; MT_LATE.forEach(function(k){ if(n >= MT_NEW[k]) last = k; });
    if(!last) return out;
    var old = MT_KEYS.filter(function(k){ return out[k]; }), age2 = n - MT_NEW[last];
    while(old.length > (age2 < 2 ? 1 : 2)) out[old.splice(Math.floor(R()*old.length), 1)[0]] = false;
    MT_LATE.forEach(function(k){ if(n < MT_NEW[k]) return; var r = R(); out[k] = k === last ? (age2 < 6 || r < 0.6) : (age2 < 2 ? false : r < 0.4); });
    if(!MT_LATE.some(function(k){ return out[k]; })) out[last] = true;
    return out;
  }
  function TUNNEL(n){ return n === 3 || n === 9 || n === 10 || (n > 13 && n % 5 === 1); }
  function mate(level, q){ var t = level.tun; return !t ? -1 : t[0] === q ? t[1] : t[1] === q ? t[0] : -1; }
  function addGround(level, n){
    var W = level.size, R = mulberry32(n*48271 + 911), want = ground(n, R), i, j;
    level.block = {}; level.bridges = {}; level.work = null; level.transfers = []; level.cells = W*W; level.walls = []; level.bends = {}; level.night = -1;
    function pick(a){ for(var k = a.length - 1; k > 0; k--){ var r = Math.floor(R()*(k + 1)), t = a[k]; a[k] = a[r]; a[r] = t; } return a; }
    if(want.block){
      var count = n < MT_NEW.block + 8 ? 1 : n < 70 ? 2 : 3, KIND = n < 0 ? ['river', 'river', 'river'] : pick(['park', 'old', 'river']), cand = [];
      level.lines.forEach(function(L, li){ cand.push([li, 0], [li, 1]); });
      pick(cand); var usedLine = {};
      for(i = 0; i < cand.length && count > 0; i++){
        var L = level.lines[cand[i][0]], p = L.path, end = cand[i][1];
        if(usedLine[cand[i][0]] || p.length < 5) continue;
        var gone = end ? p[p.length - 1] : p[0], next = end ? p[p.length - 2] : p[1], other = end ? p[0] : p[p.length - 1];
        if(L.stops.indexOf(next) >= 0 || adjacent(next, other, W)) continue;
        if(end){ p.pop(); L.b = next; } else { p.shift(); L.a = next; }
        level.block[gone] = KIND[Object.keys(level.block).length % 3]; usedLine[cand[i][0]] = 1; count--;
      }
      level.cells = W*W - Object.keys(level.block).length;
    }
    var taken = {};


    if(TUNNEL(n)){
      var tc = []; level.lines.forEach(function(L){ var p = L.path, a, b; for(a = 1; a < p.length - 4; a++) for(b = a + 3; b < Math.min(p.length - 1, a + 6); b++){
        if(adjacent(p[a], p[b], W) || L.stops.some(function(q){ var k = p.indexOf(q); return k >= a && k <= b; })) continue; tc.push([L, a, b]); } });
      if(tc.length){ tc = pick(tc)[0]; var tp = tc[0].path, gone2 = tp.slice(tc[1] + 1, tc[2]), kind2 = pick(['park', 'old'])[0]; level.tun = [tp[tc[1]], tp[tc[2]]]; tp.splice(tc[1] + 1, gone2.length); gone2.forEach(function(q){ level.block[q] = kind2; }); taken[level.tun[0]] = taken[level.tun[1]] = 1; level.cells = W*W - Object.keys(level.block).length; }
    }
    if(want.bridge){
      var bc = n < MT_NEW.bridge + 8 ? 1 : 2, straight = [];
      level.lines.forEach(function(L){ for(j = 1; j < L.path.length - 1; j++){ var a = L.path[j - 1], m = L.path[j], b = L.path[j + 1];
        if(L.stops.indexOf(m) >= 0) continue;
        if(Math.abs(a - m) === 1 && Math.abs(b - m) === 1) straight.push([m, 'h']); else if(Math.abs(a - m) === W && Math.abs(b - m) === W) straight.push([m, 'v']); } });
      pick(straight);
      for(i = 0; i < straight.length && bc > 0; i++){ var sc = straight[i][0]; if(taken[sc] || taken[sc - 1] || taken[sc + 1] || taken[sc - W] || taken[sc + W]) continue; level.bridges[sc] = straight[i][1]; taken[sc] = 1; bc--; }
    }
    if(want.work && level.lines.length >= 3){
      var ws = [];
      level.lines.forEach(function(L){ if(L.path.length < 4) return; for(j = 1; j < L.path.length - 1; j++){ var m = L.path[j]; if(L.stops.indexOf(m) < 0 && !taken[m]) ws.push([m, L.c]); } });
      if(ws.length){ var w0 = pick(ws)[0]; level.work = {cell:w0[0], line:w0[1], after:Math.min(level.lines.length - 1, n >= 70 ? 2 : 1)}; taken[w0[0]] = 1; }
    }
    if(want.transfer){
      var own = {}, tc = n >= 80 ? 2 : 1, pairs = [];
      level.lines.forEach(function(L){ L.path.forEach(function(q){ own[q] = L.c; }); });
      for(i = 0; i < W*W; i++){ if(own[i] == null) continue;
        if(i % W < W - 1 && own[i + 1] != null && own[i + 1] !== own[i]) pairs.push([i, i + 1]);
        if(i + W < W*W && own[i + W] != null && own[i + W] !== own[i]) pairs.push([i, i + W]); }
      var busy = {}; level.lines.forEach(function(L){ busy[L.a] = busy[L.b] = 1; L.stops.forEach(function(q){ busy[q] = 1; }); });
      var clear = pairs.filter(function(pa){ return !busy[pa[0]] && !busy[pa[1]] && !taken[pa[0]] && !taken[pa[1]]; });
      pairs = pick(clear).concat(pick(pairs.filter(function(pa){ return clear.indexOf(pa) < 0; }))); var tu = {};
      for(i = 0; i < pairs.length && tc > 0; i++){ var pa = pairs[i]; if(tu[pa[0]] || tu[pa[1]]) continue; level.transfers.push(pa); tu[pa[0]] = tu[pa[1]] = 1; tc--; }
    }
    if(want.bend){
      var turnsAt = [], nb = n < MT_NEW.bend + 5 ? 1 : 2;
      level.lines.forEach(function(L){ for(j = 1; j < L.path.length - 1; j++){ var m = L.path[j]; if(L.stops.indexOf(m) < 0 && !taken[m] && Math.abs(L.path[j - 1] - m) !== Math.abs(L.path[j + 1] - m)) turnsAt.push(m); } });
      pick(turnsAt).forEach(function(m){ if(nb <= 0 || taken[m] || taken[m - 1] || taken[m + 1] || taken[m - W] || taken[m + W] || level.transfers.some(function(t){ return t[0] === m || t[1] === m; })) return; level.bends[m] = 1; taken[m] = 1; nb--; });
    }
    if(want.night && level.lines.length >= 4){
      var nl = pick(level.lines.filter(function(L){ return L.path.length >= 5 && !(level.work && level.work.line === L.c); }));
      if(nl.length) level.night = nl[0].c;
    }
    if(want.count){
      var cl = pick(level.lines.filter(function(L){ return L.path.length >= 5 && L.c !== level.night; })), nc = n < MT_NEW.count + 6 ? 1 : 2;
      cl.slice(0, nc).forEach(function(L){ L.len = L.path.length; });
    }
    if(want.wall){
      var linked = {}, edges = [], used = {}, nw = n < MT_NEW.wall + 4 ? 2 : 4;
      level.lines.forEach(function(L){ for(j = 1; j < L.path.length; j++) linked[Math.min(L.path[j - 1], L.path[j]) + '_' + Math.max(L.path[j - 1], L.path[j])] = 1; });
      level.transfers.forEach(function(t){ linked[Math.min(t[0], t[1]) + '_' + Math.max(t[0], t[1])] = 1; });
      for(i = 0; i < W*W; i++){ if(level.block[i]) continue;
        if(i % W < W - 1 && !level.block[i + 1] && !linked[i + '_' + (i + 1)]) edges.push([i, i + 1]);
        if(i + W < W*W && !level.block[i + W] && !linked[i + '_' + (i + W)]) edges.push([i, i + W]); }
      pick(edges).forEach(function(e){ if(nw <= 0 || used[e[0]] || used[e[1]]) return; level.walls.push(e); used[e[0]] = used[e[1]] = 1; nw--; });
    }
    return level;
  }

  function walled(level, a, b){ return !!(level.walls && level.walls.some(function(w){ return (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a); })); }

  function check(level, paths){
    var W = level.size, N = W*W, seen = new Uint8Array(N), covered = 0, connected = 0, served = true, own = {}, bridgeOk = true, transferOk = true, countOk = true, bendOk = true, BN = level.bends || {};
    var BL = level.block || {}, BR = level.bridges || {}, cells = level.cells || N;
    level.lines.forEach(function(L){
      var p = paths[L.c] || [];
      var done = p.length >= 2 && ((p[0] === L.a && p[p.length - 1] === L.b) || (p[0] === L.b && p[p.length - 1] === L.a));
      for(var i = 0; i < p.length; i++){
        var mt = mate(level, p[i]); if(mt >= 0 && p[i - 1] !== mt && p[i + 1] !== mt) done = false;
        if(i && mate(level, p[i - 1]) !== p[i] && (!adjacent(p[i - 1], p[i], W) || walled(level, p[i - 1], p[i]))) done = false;
        if(BN[p[i]] && !(i > 0 && i < p.length - 1 && Math.abs(p[i - 1] - p[i]) !== Math.abs(p[i + 1] - p[i]))) bendOk = false;
        if(BL[p[i]]) done = false;
        if(BR[p[i]]){ var st = BR[p[i]] === 'h' ? 1 : W; if(!(i > 0 && i < p.length - 1 && Math.abs(p[i - 1] - p[i]) === st && Math.abs(p[i + 1] - p[i]) === st)) bridgeOk = false; }
        own[p[i]] = L.c;
        if(!seen[p[i]]){ seen[p[i]] = 1; covered++; }
      }
      if(done) connected++;
      if(L.len && p.length !== L.len) countOk = false;
      L.stops.forEach(function(s){ if(p.indexOf(s) < 0) served = false; });
    });
    (level.transfers || []).forEach(function(t){ if(own[t[0]] == null || own[t[1]] == null || own[t[0]] === own[t[1]]) transferOk = false; });
    return {connected:connected, lines:level.lines.length, covered:covered, cells:cells, served:served, bridge:bridgeOk, transfer:transferOk, count:countOk, bend:bendOk,
            won:connected === level.lines.length && covered === cells && served && bridgeOk && transferOk && countOk && bendOk};
  }

  window.MetroLogic = {mate:mate, generate:generate, check:check, params:params, adjacent:adjacent, analyze:analyze, band:band, turns:turns, COLORS:LINE_COLORS, MT_NEW:MT_NEW, ground:ground, walled:walled};
})();
