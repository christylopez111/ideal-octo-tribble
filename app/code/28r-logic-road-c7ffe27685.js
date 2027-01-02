



(function(root){
  'use strict';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], OPEN = {s:[0, 2], c:[0, 1], x:[0, 1, 2, 3], t:[0], g:[], w:[]};
  function rngOf(s){ return root.DetourLogic.mulberry32(s); }
  function next(L, k, d){ var x = k % L.W + DX[d], y = Math.floor(k/L.W) + DY[d]; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : y*L.W + x; }
  function opens(p, r){ return OPEN[p.t].map(function(d){ return (d + r) % 4; }); }
  function same(p, a, b){ return p.t === 's' && p.one == null ? (a - b) % 2 === 0 : p.t === 'x' || p.t === 'g' || p.t === 'w' ? true : (a - b) % 4 === 0; }

  function drive(L, R, q){
    var k = q.k, side = (q.d + 2) % 4, way = [], seen = {}, out, p, i, why = 'end', got = q.stop == null;
    for(i = 0; i < L.W*L.H*2 + 4; i++){
      p = L.P[k]; var o = opens(p, R[k]); if(o.indexOf(side) < 0){ why = 'closed'; break; }
      if(p.snow && L.snowOn && L.snowOn(k)){ why = 'snow'; break; }
      if(seen[k + '_' + side]){ why = 'round'; break; } seen[k + '_' + side] = 1;
      if(q.stop === k) got = true;
      if(p.t === 't'){ way.push({k:k, a:side, b:null, tun:1}); k = p.mate; out = opens(L.P[k], R[k])[0]; way.push({k:k, a:null, b:out, tun:2}); }
      else { out = p.t === 'x' ? (side + 2) % 4 : o[0] === side ? o[1] : o[0]; if(p.one != null && side !== (2 + R[k]) % 4){ why = 'oneway'; break; } way.push({k:k, a:side, b:out}); }
      var nx = next(L, k, out);
      if(nx < 0){ why = k === q.gk && out === q.gd ? (got ? 'home' : 'missed') : 'out'; break; } k = nx; side = (out + 2) % 4;
    }
    return {way:way, why:why, ok:why === 'home', got:got};
  }
  function drives(L, R){ return L.cars.map(function(q){ return drive(L, R, q); }); }
  function solved(L, R){ return drives(L, R).every(function(r){ return r.ok; }); }
  function turnsTo(p, r, g){ for(var i = 0; i < 4; i++) if(same(p, r + i, g)) return i; return 0; }

  var NEW = {works:1, bolt:2, two:3, bridge:5, stop:8, tie:12, one:16, snow:21, tunnel:33, three:52, roll:4, coins:6};
  function params(n){
    var P = {W:n < 1 ? 3 : 5, H:n < 1 ? 3 : n < 2 ? 4 : n < 6 ? 5 : n % 4 === 1 ? 5 : 6, hard:n > 4 && n % 5 === 0}, r = rngOf(4100 + n*77), k; P.fresh = null; P.on = {};
    for(k in NEW){ if(n === NEW[k]) P.fresh = k; if(n >= NEW[k]) P.on[k] = n < NEW[k] + 4 || r() < (k === 'works' ? .85 : k === 'bolt' ? .6 : k === 'two' ? .75 : k === 'three' ? .5 : .42); }


    var soon = function(q){ return n > NEW[q] && n < NEW[q] + 4; }, pend = ['two', 'bridge', 'tie', 'tunnel', 'three'].some(soon) && !soon('roll') && !soon('coins'); if(pend && !P.fresh) P.on.roll = P.on.coins = false;  
    if(P.fresh && P.fresh !== 'roll') P.on.roll = false; if(P.fresh && P.fresh !== 'coins') P.on.coins = false; if(P.on.roll && P.on.coins && n < 30) P.on[soon('roll') && !soon('coins') ? 'coins' : soon('coins') && !soon('roll') ? 'roll' : n % 2 ? 'coins' : 'roll'] = false; var lone = P.on.roll || P.on.coins; if(lone) ['two', 'three', 'bridge', 'tie', 'tunnel'].forEach(function(q){ P.on[q] = false; });
    var late = ['tie', 'one', 'snow', 'tunnel', 'stop'].filter(function(q){ return P.on[q] && q !== P.fresh && !soon(q); }), max = P.fresh ? 1 : P.hard ? 3 : 2; while(late.length > max) P.on[late.splice(Math.floor(r()*late.length), 1)[0]] = false;
    P.cars = P.on.three ? 3 : P.on.two ? 2 : 1; if(P.on.bridge && P.cars < 2) P.cars = 2; if(P.fresh && P.fresh !== 'two' && P.fresh !== 'bridge' && P.fresh !== 'three') P.cars = Math.min(P.cars, 2); if(lone) P.cars = 1; return P; }
  function attempt(n, seed, P, late){
    var r = rngOf(seed), W = P.W, H = P.H, N = W*H, L = {n:n, W:W, H:H, P:[], cars:[], R:[], sol:[], hard:P.hard}, use = {}, ports = {}, i, k;
    function rnd(q){ return Math.floor(r()*q); }
    function mix(a){ for(var q = a.length - 1; q > 0; q--){ var z = rnd(q + 1), t = a[q]; a[q] = a[z]; a[z] = t; } return a; }
    function port(){ for(var t = 0; t < 40; t++){ var s = rnd(4), c = s === 0 ? rnd(W) : s === 2 ? (H - 1)*W + rnd(W) : s === 1 ? rnd(H)*W + W - 1 : rnd(H)*W; if(ports[c + '_' + s]) continue; var clash = Object.keys(ports).some(function(q){ q = q.split('_'); if(+q[1] !== s) return false; var a = s % 2 ? Math.floor(c/W) : c % W, b = s % 2 ? Math.floor(q[0]/W) : q[0] % W; return Math.abs(a - b) < 2; }); if(clash) continue; return [c, s]; } return null; }
    var goalLen = [0, 0], tunnel = P.on.tunnel ? 1 : 0, bridges = 0;
    for(i = 0; i < P.cars; i++){
      var a = port(); if(!a) return null; ports[a[0] + '_' + a[1]] = 1; var b = port(); if(!b) return null; ports[b[0] + '_' + b[1]] = 1; if(use[a[0]] || use[b[0]] || a[0] === b[0]) return null;
      var least = n < 1 ? 4 : Math.min(W + H - 2, 3 + Math.floor(n/3), P.cars === 3 ? 4 : 9), most = n < 1 ? 5 : Math.min(Math.floor(N*(P.cars === 1 ? .62 : P.cars === 2 ? .40 : .30)) + 1, P.cars === 1 ? 6 + n : P.cars === 2 ? 10 : 8, 14), path = null, budget = 900; if(P.on.roll) least = Math.min(12, 7 + Math.floor(n/12), Math.floor(N*.5)); if(P.on.coins) least = Math.min(12, 8 + Math.floor(n/14), Math.floor(N*.5)); if(P.on.roll || P.on.coins) most = Math.max(least + 3, Math.min(14, most));

      (function go(c, side, w){
        if(path || budget-- < 0 || w.length > most) return;
        var o = [0, 1, 2, 3].filter(function(d){ return d !== side; });
        if(use[c]){ var s = use[c]; if(!P.on.bridge || s.x || s.a % 2 !== s.b % 2 || s.a % 2 === side % 2) return; o = [(side + 2) % 4]; }
        w = w.concat([{k:c, a:side, b:null}]); if(c === b[0] && !use[c]){ if(b[1] !== side && w.length >= least){ w[w.length - 1].b = b[1]; path = w; } return; }
        mix(o).forEach(function(d){ if(path) return; var nx = next(L, c, d); if(nx < 0 || w.some(function(q){ return q.k === nx; })) return; var v = w.slice(); v[v.length - 1] = {k:c, a:side, b:d}; go(nx, (d + 2) % 4, v); });
      })(a[0], a[1], []);
      if(!path) return null;
      path.forEach(function(q){ if(use[q.k]){ use[q.k].x = 1; bridges++; } else use[q.k] = {a:q.a, b:q.b, car:i}; }); L.cars.push({i:i, k:a[0], d:(a[1] + 2) % 4, gk:b[0], gd:b[1], path:path});
    }
    if(P.on.bridge && (P.fresh === 'bridge' || n % 2 || (n > NEW.bridge && n < NEW.bridge + 6)) && !bridges) return null;
    for(k = 0; k < N; k++){ var u = use[k], p; if(!u) p = null; else if(u.x) p = {t:'x', r:0}; else if((u.a + u.b) % 2 === 0) p = {t:'s', r:u.a % 2}; else p = {t:'c', r:(u.a + 1) % 4 === u.b ? u.a : u.b}; L.P[k] = p; L.sol[k] = p ? p.r : 0; }

    if(P.on.tunnel){ var q0 = L.cars.slice().sort(function(x, y){ return y.path.length - x.path.length; })[0], w0 = q0.path, best = null; for(i = 1; i < w0.length - 3; i++) for(var j = i + 2; j < w0.length - 1 && j < i + 5; j++){ if(w0.slice(i, j + 1).some(function(z){ return use[z.k].x; })) continue; if(!best || j - i > best[1] - best[0]) best = [i, j]; } if(!best) return null;
      var A = w0[best[0]], B = w0[best[1]]; for(i = best[0] + 1; i < best[1]; i++){ delete use[w0[i].k]; L.P[w0[i].k] = null; } L.P[A.k] = {t:'t', mate:B.k}; L.sol[A.k] = A.a; L.P[B.k] = {t:'t', mate:A.k}; L.sol[B.k] = B.b; q0.path = w0.slice(0, best[0] + 1).concat(w0.slice(best[1])); }
    var on = []; L.cars.forEach(function(q){ q.path.forEach(function(z){ if(on.indexOf(z.k) < 0) on.push(z.k); }); });

    if(P.on.stop){ var c0 = L.cars[rnd(L.cars.length)], m = c0.path.slice(1, -1).filter(function(z){ return L.P[z.k].t === 's' || L.P[z.k].t === 'c'; }); if(!m.length) return null; c0.stop = m[rnd(m.length)].k; }
    if(P.on.one){ var st = on.filter(function(z){ return L.P[z].t === 's' && !L.cars.some(function(q){ return q.stop === z; }); }); if(!st.length) return null; mix(st).slice(0, n < NEW.one + 3 ? 1 : 2).forEach(function(z){ var c1 = L.cars.filter(function(q){ return q.path.some(function(y){ return y.k === z; }); })[0], s1 = c1.path.filter(function(y){ return y.k === z; })[0]; L.P[z].one = 1; L.sol[z] = (s1.a + 2) % 4; }); }

    if(P.on.coins){
      var w1 = L.cars[0].path, cut = null; for(i = 0; i < w1.length - 3; i++) for(var j3 = i + 3; j3 < w1.length; j3++){
        var a1 = w1[i], b1 = w1[j3]; if(L.P[a1.k].t !== 'c' || L.P[b1.k].t !== 'c') continue; var d1 = (a1.b + 2) % 4, e1 = (b1.a + 2) % 4, st1 = next(L, a1.k, d1), en1 = next(L, b1.k, e1); if(st1 < 0 || en1 < 0) continue;
        if(st1 === b1.k){ if(d1 === (e1 + 2) % 4 && (!cut || j3 - i - 1 > cut.win)) cut = {i:i, j:j3, way:[], win:j3 - i - 1}; continue; } if(use[st1] || use[en1]) continue;
        var Q = [[st1]], seen1 = {}, hitw = null; seen1[st1] = 1; while(Q.length && !hitw){ var c1w = Q.shift(), la = c1w[c1w.length - 1]; if(la === en1){ hitw = c1w; break; } if(c1w.length > j3 - i) continue; [0, 1, 2, 3].forEach(function(d){ var q = next(L, la, d); if(q >= 0 && !use[q] && !seen1[q]){ seen1[q] = 1; Q.push(c1w.concat([q])); } }); }
        if(!hitw || hitw.length > j3 - i - 3) continue; var win = j3 - i - 1 - hitw.length; if(!cut || win > cut.win) cut = {i:i, j:j3, way:hitw, win:win, d:d1, e:e1}; }
      if(!cut || cut.win < 2) return null;
      cut.way.forEach(function(z, m){ var pv = m ? cut.way[m - 1] : w1[cut.i].k, nx = m < cut.way.length - 1 ? cut.way[m + 1] : w1[cut.j].k, sd = function(q){ for(var d = 0; d < 4; d++) if(next(L, z, d) === q) return d; return 0; }, x = sd(pv), y = sd(nx); L.P[z] = {t:(x + y) % 2 === 0 ? 's' : 'c', loose:1, cut:1}; L.sol[z] = 0; use[z] = {cut:1}; });
      L.P[w1[cut.i].k].key = L.P[w1[cut.j].k].key = 1; var loop = mix(w1.slice(cut.i + 1, cut.j).map(function(z){ return z.k; })), rst = mix(w1.slice(1).filter(function(z, m){ return m + 1 < cut.i || m + 1 > cut.j; }).map(function(z){ return z.k; })); L.coins = loop.slice(0, 2).concat(rst.length ? rst.slice(0, 1) : loop.slice(2, 3)); if(L.coins.length < 3) return null; L.cut = cut; }

    var rest = []; for(k = 0; k < N; k++) if(!L.P[k]) rest.push(k); mix(rest); var works = P.on.works ? Math.min(rest.length, P.fresh === 'works' ? 2 : 1 + rnd(3)) : 0;
    rest.forEach(function(z, i){ var y = Math.floor(z/W), near = [0, 1, 2, 3].some(function(d){ var q = next(L, z, d); return q >= 0 && on.indexOf(q) >= 0; }); if(i < works && near){ L.P[z] = {t:'w'}; } else if(r() < (n < 1 ? .5 : n < 12 ? .34 : .20)) L.P[z] = {t:'g', v:rnd(8)}; else L.P[z] = {t:r() < .55 ? 'c' : 's', loose:1}; L.sol[z] = 0; });

    var free = on.filter(function(z){ return L.P[z].t !== 'x'; }), need = 0, off = {}; for(k = 0; k < N; k++) L.R[k] = L.P[k].t === 'g' || L.P[k].t === 'w' || L.P[k].t === 'x' ? 0 : rnd(4);
    free.forEach(function(z){ var p = L.P[z], per = p.t === 's' && p.one == null ? 2 : 4, o = r() < (n < 1 ? .4 : n < 3 ? .3 : .16) ? 0 : 1 + rnd(per - 1); if(n < 1 && per === 4) o = 1 + rnd(2); L.R[z] = (L.sol[z] - o + 8) % 4; });
    if(P.on.bolt){ var bl = mix(free.filter(function(z){ return L.P[z].t !== 't' && !L.P[z].one && !L.P[z].key; })).slice(0, P.fresh === 'bolt' ? 2 : 1 + rnd(2)); if(bl.length >= free.length - 2) bl = bl.slice(0, 1); bl.forEach(function(z){ L.P[z].bolt = 1; L.R[z] = L.sol[z]; }); var bx = rest.filter(function(z){ return L.P[z].loose; }); if(bx.length > 2 && n > 8) L.P[bx[0]].bolt = 1; }
    if(P.on.tie){ var fr = mix(free.filter(function(z){ return !L.P[z].bolt && L.P[z].t !== 't'; })), pr = null; for(i = 0; i < fr.length && !pr; i++) for(var j2 = i + 1; j2 < fr.length; j2++){ var d0 = Math.abs(fr[i] % W - fr[j2] % W) + Math.abs(Math.floor(fr[i]/W) - Math.floor(fr[j2]/W)); if(d0 > 1 && d0 < 4){ pr = [fr[i], fr[j2]]; break; } } if(!pr) return null; var o2 = 1 + rnd(3); if(L.P[pr[0]].t === 's' && L.P[pr[1]].t === 's') o2 = 1; pr.forEach(function(z, i){ L.P[z].tie = pr[1 - i]; L.R[z] = (L.sol[z] - o2 + 8) % 4; }); L.tie = pr; }
    if(P.on.snow){ var sn = mix(on.concat(rest.slice(0, 2)).filter(function(z, i, a){ var p = L.P[z]; return a.indexOf(z) === i && (p.t === 's' || p.t === 'c') && !p.bolt && p.tie == null && !p.key && !L.cars.some(function(q){ return q.stop === z || q.k === z; }); })).slice(0, P.fresh === 'snow' ? 2 : 2 + rnd(3)); if(sn.length < 2) return null; sn.forEach(function(z){ L.P[z].snow = 1; }); }
    if(solved(L, L.R)) return null; if(!solved(L, L.sol)) return null;
    var done = {}; on.forEach(function(z){ if(done[z]) return; var p = L.P[z]; if(p.tie != null) done[p.tie] = 1; var t = turnsTo(p, L.R[z], L.sol[z]); if(p.tie != null){ for(t = 0; t < 4; t++) if(same(p, L.R[z] + t, L.sol[z]) && same(L.P[p.tie], L.R[p.tie] + t, L.sol[p.tie])) break; } need += t + (p.snow ? 1 : 0); }); L.need = need; L.roll = !!P.on.roll;
    if(need < (n < 1 ? 2 : late ? 5 : Math.min(9 + Math.floor(n/4), 14)) || (need > (n < 1 ? 9 : n < 3 ? 15 : n < 9 ? 18 : n < 21 ? 22 : 28) && !late)) return null;
    L.way = on; return L;
  }

  function firstLevel(){
    var g = function(v){ return {t:'g', v:v}; }, L = {n:-1, W:3, H:3, hard:false, need:3, tries:0, P0:{fresh:null, on:{}}, way:[7, 4, 5, 2], P:[g(1), g(0), {t:'s'}, g(3), {t:'c'}, {t:'c'}, g(4), {t:'s'}, g(6)], sol:[0, 0, 0, 0, 1, 3, 0, 0, 0], R:[0, 0, 1, 0, 0, 2, 0, 0, 0],
      cars:[{i:0, k:7, d:0, gk:2, gd:0, path:[{k:7, a:2, b:0}, {k:4, a:2, b:1}, {k:5, a:3, b:0}, {k:2, a:2, b:0}]}]}; return L; }
  var MEMO = {};
  function generate(n){
    if(n < 0) return firstLevel(); var SA = root.__salt || 0, MK = SA ? n + '/' + SA : n; if(MEMO[MK]) return MEMO[MK]; var P = params(n), L = null, t; for(t = 0; t < 900 && !L; t++){ if(t === 420 && P.cars === 3){ P.cars = 2; P.on.three = false; } if(t === 640){ P.on.tie = P.fresh === 'tie'; P.on.snow = P.fresh === 'snow'; P.on.stop = P.fresh === 'stop'; } L = attempt(n, 880001 + n*7919 + t*31 + SA, P, t > 780); }
    L.P0 = P; L.tries = t; return (MEMO[MK] = L);
  }
  root.RoadLogic = {DX:DX, DY:DY, next:next, opens:opens, same:same, drive:drive, drives:drives, solved:solved, turnsTo:turnsTo, generate:generate, params:params, NEW:NEW};
})(typeof window === 'undefined' ? global : window);
