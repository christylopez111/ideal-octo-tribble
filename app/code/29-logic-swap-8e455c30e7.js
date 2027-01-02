






(function(root){
  'use strict';
  function rngOf(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
  var NEW = {pin:3, turn:5, frost:8, two:11, tape:14, old:18, blind:29, lock:45, mirror:60};

 
  function params(n){
    var P = params0(n), k, fresh = false; for(k in NEW) if(NEW[k] === n) fresh = true; if(fresh || n < 1) return P;
    var soon = function(q){ return n > NEW[q] && n <= NEW[q] + 3; };
    if(soon('two') && !P.two) P = {W:3, H:6, two:1, turn:P.turn ? 3 : 0}; if(soon('pin') && !P.lock) P.pin = P.pin || 1; if(soon('turn')) P.turn = P.turn || 3; if(soon('frost')) P.frost = P.frost || 3; if(soon('old') && !P.two) P.old = 1; if(soon('blind') && !P.mirror) P.blind = 1;
    if(soon('lock')){ if(P.two) P = {W:4, H:5, turn:3}; P.lock = P.lock || 2; P.pin = 0; } if(soon('mirror')){ P.mirror = 1; P.blind = 0; } return P; }
  function params0(n){
    if(n <= 0) return {W:3, H:3, photo:1}; if(n === 1) return {W:3, H:4}; if(n === 2) return {W:4, H:4, photo:1};
    if(n === 3) return {W:3, H:4, pin:2}; if(n === 4) return {W:4, H:4, photo:1};
    if(n === 5) return {W:3, H:4, turn:3}; if(n === 6) return {W:4, H:5}; if(n === 7) return {W:4, H:4, photo:1, turn:3, pin:1}; if(n === 8) return {W:3, H:4, frost:3}; if(n === 9) return {W:4, H:5, pin:2, turn:4}; if(n === 10) return {W:4, H:4, photo:1, frost:4};
    if(n === 11) return {W:3, H:6, two:1}; if(n === 12) return {W:4, H:5, frost:4, turn:3};
    var big = n > 40 ? 2 : n > 22 ? 1 : 0, k = n % 6, P;
    if(k === 1) P = {W:4 + (big > 0 ? 1 : 0), H:4 + (big > 0 ? 1 : 0), photo:1, turn:3 + big*2}; else if(k === 2) P = {W:4 + (big > 1 ? 1 : 0), H:5 + big, frost:4 + big, pin:1}; else if(k === 3) P = {W:3 + (big > 0 ? 1 : 0), H:6, two:1, turn:big ? 3 : 0};
    else if(k === 4) P = {W:4 + (big > 0 ? 1 : 0), H:5 + big, turn:4 + big, frost:big ? 3 : 0}; else if(k === 5) P = {W:5, H:5, photo:1, frost:4 + big*2, pin:big ? 0 : 2}; else P = {W:4 + (big > 0 ? 1 : 0), H:6, turn:3 + big*2, frost:3 + big, hard:true};
    if(n === NEW.tape) return {W:4, H:4, photo:1, tape:1}; if(n > NEW.tape && !P.two && n !== NEW.old && (n <= NEW.tape + 2 || n % 5 === 2 || n % 7 === 4)) P.tape = n > 34 ? 2 : 1;
    if(n === NEW.old) return {W:4, H:5, old:1}; if(n === NEW.blind) return {W:4, H:5, blind:1}; if(n === NEW.lock) return {W:4, H:5, lock:2}; if(n === NEW.mirror) return {W:4, H:5, mirror:1};
    if(n > NEW.old && n % 5 === 1 && !P.two) P.old = 1; if(n > NEW.blind && n % 5 === 3) P.blind = 1; if(n > NEW.lock && n % 4 === 2 && !P.two){ P.lock = 2 + (n > 60 ? 1 : 0); P.pin = 0; } if(n > NEW.mirror && n % 6 === 5 && !P.blind) P.mirror = 1;
    return P;
  }
  function make(P, rng){
    var N = P.W*P.H, st = {W:P.W, H:P.H, two:P.two ? P.H/2 : 0, at:[], q:[], pin:{}, frost:{}, lock:{}, tape:[]}, i, t, free = [], a;
    for(i = 0; i < N; i++){ st.at[i] = i; st.q[i] = 0; free.push(i); }
    function mix(b){ for(var k = b.length - 1; k > 0; k--){ var m = Math.floor(rng()*(k + 1)), s = b[k]; b[k] = b[m]; b[m] = s; } return b; }
    a = mix(free.slice()); for(i = 0; i < (P.pin || 0); i++) st.pin[a[i]] = 1; free = free.filter(function(q){ return !st.pin[q]; });
    var best = null, bs = 1e9; for(t = 0; t < 60; t++){ a = mix(free.slice()); for(i = 0; i < free.length; i++) st.at[free[i]] = a[i]; var home = a.filter(function(q, k){ return q === free[k]; }).length, g = N - groups(st).length, sc = home*3 + g*2; if(sc < bs){ bs = sc; best = st.at.slice(); } if(!sc) break; }
    st.at = best; a = mix(free.slice()); for(i = 0; i < (P.turn || 0) && i < a.length; i++) st.q[a[i]] = 1 + Math.floor(rng()*3); a = mix(free.filter(function(q){ return !st.q[q]; })); for(i = 0; i < (P.frost || 0) && i < a.length; i++) st.frost[a[i]] = 1;
    a = mix(free.filter(function(q){ return !st.q[q] && !st.frost[q] && st.at[q] !== q; })); for(i = 0; i < (P.lock || 0) && i < a.length; i++) st.lock[a[i]] = Math.round(N*(.22 + i*.13));
    for(i = 0; i < (P.tape || 0); i++){
      var cand = [], W = st.W, H = st.H, used = {}; st.tape.forEach(function(q){ used[q[0]] = used[q[1]] = 1; }); function fine(u){ return !used[u] && !st.pin[u] && !st.lock[u] && !st.q[u] && !st.frost[u] && st.at[u] !== u; }
      for(t = 0; t < N; t++) [[1, 0], [0, 1]].forEach(function(d){ var x = t % W + d[0], y = Math.floor(t/W) + d[1]; if(x >= W || y >= H) return; var A = st.at[t], B = st.at[y*W + x]; if(!fine(A) || !fine(B) || joined(st, A, B, !!d[1])) return;
        var ax = A % W + d[0], ay = Math.floor(A/W) + d[1], bx = B % W - d[0], by = Math.floor(B/W) - d[1]; if((ax < W && ay < H) || (bx >= 0 && by >= 0)) cand.push([A, B]); });
      if(cand.length) st.tape.push(cand[Math.floor(rng()*cand.length)]);
    }
    return st;
  }

  function peel(s){ var off = []; if(!s.tape.length) return off; s.tape = s.tape.filter(function(q){ var a = s.at.indexOf(q[0]), b = s.at.indexOf(q[1]), near = Math.abs(a % s.W - b % s.W) + Math.abs(Math.floor(a/s.W) - Math.floor(b/s.W)) === 1; if(a !== q[0] && b !== q[1] && near) return true; off.push(q); return false; }); return off; }
  function clone(st){ return {W:st.W, H:st.H, two:st.two, at:st.at.slice(), q:st.q.slice(), pin:st.pin, frost:Object.assign({}, st.frost), lock:Object.assign({}, st.lock), tape:(st.tape || []).map(function(q){ return q.slice(); })}; }
  function count(st){ return st.at.length - groups(st, true).length; }

  function joined(st, a, b, down){
    if(st.q[a] || st.q[b] || st.frost[a] || st.frost[b]) return false; if(down){ if(b !== a + st.W) return false; return !(st.two && Math.floor(b/st.W) === st.two); }
    return b === a + 1 && b % st.W !== 0;
  }
  function groups(st, bare){
    var N = st.at.length, p = [], c, out = {}, W = st.W; for(c = 0; c < N; c++) p[c] = c; function f(x){ while(p[x] !== x) x = p[x]; return x; }
    for(c = 0; c < N; c++){ if(c % W < W - 1 && joined(st, st.at[c], st.at[c + 1], false)) p[f(c + 1)] = f(c); if(c + W < N && joined(st, st.at[c], st.at[c + W], true)) p[f(c + W)] = f(c); }
    if(!bare && st.tape) st.tape.forEach(function(q){ p[f(st.at.indexOf(q[1]))] = f(st.at.indexOf(q[0])); });
    for(c = 0; c < N; c++){ var r = f(c); (out[r] = out[r] || []).push(c); } return Object.keys(out).map(function(k){ return out[k]; });
  }
  function groupAt(st, cell){ return groups(st).filter(function(g){ return g.indexOf(cell) >= 0; })[0]; }

  function move(st, cells, dx, dy){
    var W = st.W, H = st.H, s = clone(st), to = {}, i, blocked = null; if(!dx && !dy) return null;
    for(i = 0; i < cells.length; i++){ var x = cells[i] % W + dx, y = Math.floor(cells[i]/W) + dy; if(x < 0 || y < 0 || x >= W || y >= H) return null; if(st.pin[st.at[cells[i]]] || st.lock[st.at[cells[i]]]) return {pin:cells[i]}; to[y*W + x] = st.at[cells[i]]; }
    var own = {}; cells.forEach(function(c){ own[c] = 1; });
    Object.keys(to).forEach(function(c){ if(!own[c] && (st.pin[st.at[c]] || st.lock[st.at[c]])) blocked = +c; }); if(blocked == null && st.tape) st.tape.forEach(function(q){ var a = st.at.indexOf(q[0]), b = st.at.indexOf(q[1]), ia = to[a] !== undefined && !own[a], ib = to[b] !== undefined && !own[b]; if(ia !== ib) blocked = ia ? a : b; });
    if(blocked != null) return {pin:blocked};
    Object.keys(to).forEach(function(c){ if(own[c]) return; var k = +c, g = 0; do { k = k - dy*W - dx; } while(to[k] !== undefined && ++g < 99); s.at[k] = st.at[c]; }); Object.keys(to).forEach(function(c){ s.at[c] = to[c]; });
    var thaw = []; Object.keys(to).forEach(function(c){ c = +c; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var x = c % W + d[0], y = Math.floor(c/W) + d[1], k = y*W + x; if(x < 0 || y < 0 || x >= W || y >= H || to[k] !== undefined) return; if(s.frost[s.at[k]] && !s.frost[s.at[c]]) thaw.push(k); else if(s.frost[s.at[c]] && !s.frost[s.at[k]]) thaw.push(c); }); });
    thaw.forEach(function(k){ delete s.frost[s.at[k]]; }); var off = peel(s); return {st:s, thaw:thaw, open:unlock(s), off:off};
  }
  function unlock(s){ var k = Object.keys(s.lock), o = [], m; if(k.length){ m = count(s); k.forEach(function(t){ if(m >= s.lock[t]){ delete s.lock[t]; o.push(+t); } }); } return o; }
  function done(st){ return st.at.every(function(t, c){ return t === c && !st.q[t]; }); }

  function next(st){
    var W = st.W, best = null; groups(st).forEach(function(g){ var tp = (st.tape || []).some(function(q){ return g.indexOf(st.at.indexOf(q[0])) >= 0; }); (tp ? g : [g[0]]).some(function(c0){ var t = st.at[c0], dx = t % W - c0 % W, dy = Math.floor(t/W) - Math.floor(c0/W); if(!dx && !dy) return false; if(best && g.length <= best.cells.length) return true; var r = move(st, g, dx, dy); if(!r || !r.st) return false; best = {cells:g, dx:dx, dy:dy}; return true; }); });
    if(!best && st.tape && st.tape.length) st.tape.some(function(q){ var g = groupAt(st, st.at.indexOf(q[0])); for(var a = -W; a <= W && !best; a++) for(var b = -st.H; b <= st.H && !best; b++){ if(!a && !b) continue; var r = move(st, g, a, b); if(r && r.st) best = {cells:g, dx:a, dy:b}; } return !!best; });
    if(best) return best; for(var c = 0; c < st.at.length; c++) if(st.q[st.at[c]]) return {turn:c}; return null;
  }
  function solve(st){ var k = 0, m, s = clone(st), g = 0; while((m = next(s)) && ++g < 400){ if(m.turn != null){ s.q[s.at[m.turn]] = 0; unlock(s); continue; } var r = move(s, m.cells, m.dx, m.dy); if(!r || !r.st) return -1; s = r.st; k++; } return done(s) ? k : -1; }
  var CACHE = {};
  function generate(n){ var SA = root.__salt || 0, CK = SA ? n + '/' + SA : n; if(CACHE[CK]) return CACHE[CK]; var P = params(n), st, par = -1, t = 0; while(par < 0 && t < 40){ st = make(P, rngOf(n*6151 + 907 + t*13 + SA)); par = solve(st); t++; } return (CACHE[CK] = {P:P, st:st, par:par, n:n}); }
  root.SwapLogic = {NEW:NEW, params:params, generate:generate, groups:groups, groupAt:groupAt, move:move, done:done, count:count, unlock:unlock, next:next, solve:solve, clone:clone, joined:joined};
})(typeof window !== 'undefined' ? window : globalThis);
