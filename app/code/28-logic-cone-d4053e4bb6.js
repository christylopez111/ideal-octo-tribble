


(function(root){
  'use strict';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function mulberry32(a){ return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }
  function next(L, k, d){ var x = k % L.W + DX[d], y = Math.floor(k/L.W) + DY[d]; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : y*L.W + x; }
  function edge(L, k, d){
    if(d === 1) return 'h' + k; if(d === 2) return 'v' + k; var n = next(L, k, d); return n < 0 ? 'o' + k + '_' + d : (d === 3 ? 'h' : 'v') + n; }







  function special(L, k){ return !!(L.post && L.post[k]) || (L.fixed && L.fixed[k] != null) || !!(L.round && L.round[k]) || !!(L.over && L.over[k]) || !!(L.tun && L.tun[k] != null); }
  function drive(L, car, cones, stopAt, ctx){
    var par = L.parcel && L.parcel[car.i], box = 0, mine = {}, k = car.k, d = car.d, nodes = [k], ins = [d], outs = [], seen = {}, got = {}, why = '', guard = 0;
    while(!why){
      if(stopAt && cones[k] === undefined && !special(L, k)) return {open:k, d:d, nodes:nodes, ins:ins, outs:outs, got:got};
      var c = L.fixed && L.fixed[k] != null ? L.fixed[k] : cones[k]; if(c != null && c >= 0){ if(c === (d + 2) % 4){ why = 'back'; break; } if((c === (d + 3) % 4 && L.noleft && L.noleft[k]) || (c === (d + 1) % 4 && L.noright && L.noright[k])){ why = 'sign'; break; } d = c; }
      if(L.post && L.post[k] && L.post[k][car.i] != null){ if(L.post[k][car.i] === (d + 2) % 4){ why = 'back'; break; } d = L.post[k][car.i]; }
      if(L.tun && L.tun[k] != null){ outs.push(d); k = L.tun[k]; nodes.push(k); ins.push(d); }
      if(L.round && L.round[k]) d = (d + 1) % 4;
      var st = k*4 + d; if(seen[st]){ why = 'loop'; break; } seen[st] = 1;
      var n = next(L, k, d), e = edge(L, k, d);
      if(n < 0){ outs.push(d); why = k === car.gk && d === car.gd ? 'home' : 'end'; break; }
      if(L.work[e]){ outs.push(d); why = 'work'; break; }
      if(L.lane && L.lane[e] != null && L.lane[e] !== car.i){ outs.push(d); why = 'lane'; break; }
      if(car.tall && L.low && L.low[e]){ outs.push(d); why = 'low'; break; }
      if(L.once && L.once[e] && (ctx && ctx.used[e] != null && ctx.used[e] !== car.i || mine[e])){ outs.push(d); why = 'once'; break; }
      if(L.gate && L.gate.e === e && !(ctx && ctx.open) && !mine[L.gate.at]){ outs.push(d); why = 'gate'; break; }
      if(L.gone && L.gone[e]){ why = 'end'; break; }
      if(L.way[e] != null && L.way[e] !== d){ outs.push(d); why = 'wrong'; break; }
      outs.push(d); mine[e] = 1; if(par){ if(e === par[0]) box = 1; else if(e === par[1] && box) box = 2; } if(L.stops[e] != null) got[e] = 1; k = n; nodes.push(k); ins.push(d); if(++guard > 200){ why = 'loop'; break; }
    }
    if(why === 'home') for(var q in L.stops) if(L.stops[q] === car.i && !got[q]) why = 'missed';
    if(why === 'home' && par && box < 2) why = 'parcel';
    return {ok:why === 'home', why:why, nodes:nodes, ins:ins, outs:outs, got:got, box:box, mine:mine};
  }

  function order(L){ var o = L.cars.map(function(c, i){ return i; }); if(L.gate) o.sort(function(a, b){ return (b === L.gate.by) - (a === L.gate.by) || a - b; }); return o; }
  function after(L, ctx, r, i){
    if(!L.once && !L.gate) return ctx; var n = {used:{}, open:ctx.open}, e; for(e in ctx.used) n.used[e] = ctx.used[e];
    if(L.once) for(e in r.mine) if(L.once[e] && n.used[e] == null) n.used[e] = i; if(L.gate && L.gate.by === i && r.mine[L.gate.at]) n.open = 1; return n; }

  function drives(L, cones){ var ctx = {used:{}, open:0}, R = []; order(L).forEach(function(i){ R[i] = drive(L, L.cars[i], cones, false, ctx); ctx = after(L, ctx, R[i], i); }); return R; }
  function solved(L, cones){ return drives(L, cones).every(function(r){ return r.ok; }); }
  function mate(L, k){ return L.link ? (L.link[0] === +k ? L.link[1] : L.link[1] === +k ? L.link[0] : null) : null; }
  function count(L, o){ var n = 0, k; for(k in o) if(o[k] >= 0) n++; if(L.link && o[L.link[0]] >= 0 && o[L.link[1]] >= 0) n--; return n; }

  function solutions(L, K, cap){
    var out = [], cones = {}, steps = 0, ord = order(L);
    (function go(i, used, ctx){
      if(out.length >= cap || ++steps > 60000) return;
      if(i === ord.length){ var o = {}; for(var k in cones) if(cones[k] >= 0) o[k] = cones[k]; out.push(o); return; }
      var r = drive(L, L.cars[ord[i]], cones, true, ctx);
      if(r.open == null){ if(r.ok) go(i + 1, used, after(L, ctx, r, ord[i])); return; }
      var k0 = r.open, d = r.d, m = mate(L, k0); cones[k0] = -1; if(m != null) cones[m] = -1; go(i, used, ctx);
      if(used < K) for(var s = 1; s <= 3; s += 2){ var t = (d + s) % 4; cones[k0] = t; if(m != null) cones[m] = t; go(i, used + 1, ctx); }
      delete cones[k0]; if(m != null) delete cones[m];
    })(0, 0, {used:{}, open:0});
    out.cut = steps > 60000; return out;
  }



  var NEW = {two:0, lift:1, way:2, round:3, fixed:4, over:6, lane:8, noleft:10, tun:12, noright:21, low:28, post:35, twin:43, once:51, gate:59, parcel:67, link:75};
  function params(n){
    if(n <= 0) return {W:3, H:3, c:2, K:2, max:2, works:4};
    if(n === 1) return {W:3, H:4, c:2, K:2, max:2, works:4, stops:1};
    if(n === 2) return {W:4, H:4, c:2, K:2, max:2, works:5, ways:3};
    if(n <= 4) return {W:4, H:4, c:2, K:2, max:2, works:5, stops:0};
    if(n <= 7) return {W:4, H:5, c:2, K:3, max:2, works:6, stops:1};
    if(n <= 12) return {W:4, H:5, c:3, K:3, max:3, works:7, stops:n % 2};
    if(n <= 26) return {W:5, H:5, c:3, K:n % 3 ? 4 : 3, max:3, works:8, stops:1, ways:n % 3 === 1 ? 3 : 0};
    if(n <= 40) return {W:5, H:6, c:3, K:n % 3 ? 5 : 4, max:3, works:9, stops:n % 3 ? 1 : 2, ways:n % 2 ? 0 : 3};
    return {W:5, H:6, c:n % 4 === 1 ? 4 : 3, K:n % 4 === 1 ? 4 : n % 3 ? 5 : 6, max:3, works:10, stops:1 + n % 2, ways:n % 3 ? 3 : 0};
  }
  var THINGS = ['round', 'fixed', 'over', 'lane', 'noleft', 'tun'], LATE = ['noright', 'low', 'post', 'twin', 'once', 'gate', 'parcel', 'link'];
  function level(n){
    var P = params(n), q, on = []; if(n < 0) return P;
    if(n >= 15 && n % 5 === 0){ P.hard = true; P.K = Math.min(6, P.K + 1); P.works++; P.max = Math.max(2, P.max); }
    THINGS.forEach(function(t){ P[t] = 0; });
    var born = THINGS.filter(function(t){ return NEW[t] === n; })[0];
    if(born) on = [born]; else if(n > 4 && n < 13) on = [{5:'fixed', 7:'round', 9:'over', 11:'lane'}[n]];
    else if(n >= 13){ var a = (n*5 + 1) % 6, b = (n*5 + 1 + 1 + (n >> 1) % 5) % 6, c = (a + b + 1 + n % 3) % 6; on = [THINGS[a]]; if(n >= 18 && b !== a) on.push(THINGS[b]); if(n >= 45 && n % 3 === 0 && on.indexOf(THINGS[c]) < 0) on.push(THINGS[c]); }
    if(n >= NEW.noright){
      var nw = LATE.filter(function(t){ return NEW[t] <= n; }), last = nw[nw.length - 1], k0 = n - NEW[last]; LATE.forEach(function(t){ P[t] = 0; });
      if(k0 === 0){ on = [last]; P.hard = false; P.W = 4; P.H = 5; P.c = 2; P.K = 3; P.max = 2; P.works = 6; P.ways = P.stops = 0; born = last; }
      else if(k0 === 1){ on = [last]; P.hard = false; P.W = 5; P.H = 5; P.c = 3; P.K = 4; P.ways = P.stops = 0; }
      else { var old = THINGS.concat(nw.slice(0, -1)), o1 = old[(n*7 + 3) % old.length]; on = n % 3 === 2 && nw.length > 1 ? [nw[(n*5) % (nw.length - 1)], THINGS[n % 6]] : [last, o1]; if(n % 7 === 6) on = [THINGS[n % 6], THINGS[(n + 1 + n % 5) % 6]].filter(function(t, i, a){ return a.indexOf(t) === i; }); }
      if(on.indexOf('once') >= 0) on = ['once', 'twin']; if((on.indexOf('noright') >= 0 || on[0] === 'once') && k0 > 1){ P.c = 3; P.K = Math.max(P.K, 5); }
      if(on.indexOf('link') >= 0) P.K = Math.min(P.K, 4); if(on.indexOf('gate') >= 0 || on.indexOf('parcel') >= 0) P.stops = 0;
    }
    on.forEach(function(t){ P[t] = t === 'lane' || t === 'noleft' ? (P.W < 5 ? 1 : 2) : 1; });
    if(born){ P.ways = 0; P.stops = 0; } if(P.fixed && P.K > 4) P.K--; if(on.length > 1) P.ways = 0; if(on.length > 2) P.stops = Math.min(1, P.stops || 0); return P;
  }
  function blank(W, H){ return {W:W, H:H, cars:[], work:{}, way:{}, stops:{}, fixed:{}, round:{}, over:{}, lane:{}, noleft:{}, tun:{}, noright:{}, low:{}, post:{}}; }
  function first(){
    var L = blank(3, 3); L.cars = [{i:0, k:7, d:0, gk:5, gd:1}]; L.work['v' + 1] = 1; L.K = 1; L.sol = {4:1}; return L;
  }
  function stubs(L){ var o = []; for(var x = 0; x < L.W; x++){ o.push([x, 2, 0]); o.push([(L.H - 1)*L.W + x, 0, 2]); } for(var y = 0; y < L.H; y++){ o.push([y*L.W, 1, 3]); o.push([y*L.W + L.W - 1, 3, 1]); } return o; }
  function make(P, rng){
    var L = blank(P.W, P.H), cones = {}, used = 0, st = stubs(L), taken = {}, i, k, K = P.K + (P.fixed || 0), met = {}, inner = [];
    var pick = function(a){ return a[Math.floor(rng()*a.length)]; };
    for(k = 0; k < P.W*P.H; k++){ i = k % P.W; if(i > 0 && i < P.W - 1 && k >= P.W && k < P.W*(P.H - 1)) inner.push(k); }
    if(P.round){ k = pick(inner); L.round[k] = 1; } if(P.over){ do k = pick(inner); while(L.round[k]); L.over[k] = 1; }
    if(P.tun){ var t0, t1, g0 = 0; do { t0 = pick(inner); t1 = pick(inner); } while((special(L, t0) || special(L, t1) || Math.abs(t0 % P.W - t1 % P.W) + Math.abs(Math.floor(t0/P.W) - Math.floor(t1/P.W)) < 3 || t0 % P.W === t1 % P.W) && ++g0 < 80); if(g0 >= 80) return null; L.tun[t0] = t1; L.tun[t1] = t0; }
    var free = function(){ var q, g1 = 0; do q = pick(inner); while((special(L, q) || (L.link && L.link.indexOf(q) >= 0)) && ++g1 < 40); return g1 < 40 ? q : null; };
    if(P.post){ k = free(); if(k == null) return null; L.post[k] = {}; }
    if(P.link){ var l0 = free(), l1, g2 = 0; if(l0 == null) return null; do l1 = Math.floor(rng()*P.W*P.H); while((l1 === l0 || special(L, l1) || Math.abs(l0 % P.W - l1 % P.W) + Math.abs(Math.floor(l0/P.W) - Math.floor(l1/P.W)) < 2) && ++g2 < 40); if(g2 >= 40) return null; L.link = [l0, l1]; }
    for(i = 0; i < P.c; i++){
      var s, g = 0; do { s = pick(st); } while((taken[s[0]] || (i === 0 && s[1] !== 0 && rng() < .6)) && ++g < 60); if(taken[s[0]]) return null; taken[s[0]] = 1;
      var kk = s[0], d = s[1], want = Math.ceil((K - used)/(P.c - i)), turns = 0, seen = {}, len = 0, streets = [], done = false;
      while(!done){
        if(special(L, kk)){ if(L.round[kk]){ d = (d + 1) % 4; met.r = 1; } else if(L.tun[kk] != null){ kk = L.tun[kk]; met.t = 1; } else if(L.post[kk]){ if(L.post[kk][i] == null){ var pd = [d, (d + 1) % 4, (d + 3) % 4].filter(function(t){ return next(L, kk, t) >= 0; }); if(!pd.length) return null; L.post[kk][i] = pick(pd); met.p = (met.p || 0) + 1; if(L.post[kk][i] !== d) met.pt = 1; } if(L.post[kk][i] === (d + 2) % 4) return null; d = L.post[kk][i]; } else met.o = (met.o || 0) | (d % 2 ? 1 : 2); }
        else if(cones[kk] === undefined){
          var far = next(L, kk, d) < 0, opts = [(d + 1) % 4, (d + 3) % 4].filter(function(t){ return next(L, kk, t) >= 0 || (len >= 2 && used + 1 >= K - (P.c - 1 - i)); });
          if(used < K && turns < want && opts.length && (far || rng() < .55)){ d = pick(opts); cones[kk] = d; used++; turns++; } else cones[kk] = -1; var mt = mate(L, kk); if(mt != null){ if(cones[mt] !== undefined && cones[mt] !== cones[kk]) return null; cones[mt] = cones[kk]; if(cones[kk] >= 0) met.l = 1; }
        } else if(cones[kk] >= 0){ if(cones[kk] === (d + 2) % 4) return null; if(cones[kk] !== d) turns++; d = cones[kk]; }
        if(seen[kk*4 + d]) return null; seen[kk*4 + d] = 1;
        var n = next(L, kk, d);
        if(n < 0){ var twin = P.twin && i === 1 && L.cars[0].gk === kk && L.cars[0].gd === d; if((taken[kk] && !twin) || (P.twin && i === 1 && !twin) || turns < (K >= P.c ? 1 : 0)) return null; taken[kk] = 1; L.cars.push({i:i, k:s[0], d:s[1], gk:kk, gd:d, streets:streets}); done = true; }
        else { streets.push([edge(L, kk, d), d]); kk = n; if(++len > 26) return null; }
      }
      if(len < Math.min(P.W, P.H) - 1) return null;
    }
    if(used !== K || (P.round && !met.r) || (P.over && !met.o) || (P.tun && !met.t) || (P.post && ((met.p || 0) < 2 || !met.pt)) || (P.link && !met.l)) return null;
    var sol = {}; for(k in cones) if(cones[k] >= 0) sol[k] = cones[k];
    if(P.fixed){ var fk = Object.keys(sol).filter(function(q){ return inner.indexOf(+q) >= 0 && mate(L, q) == null; }); if(!fk.length) return null; k = pick(fk); L.fixed[k] = sol[k]; delete sol[k]; }
    var on = {}, both = {}; L.cars.forEach(function(c){ c.streets.forEach(function(q){ if(on[q[0]] != null && on[q[0]] !== q[1]) both[q[0]] = 1; on[q[0]] = q[1]; }); });

    for(i = 0; i < (P.stops || 0); i++){ var c = L.cars[(i + Math.floor(rng()*L.cars.length)) % L.cars.length], fr = c.streets.filter(function(q){ return L.stops[q[0]] == null; }); if(fr.length) L.stops[pick(fr)[0]] = c.i; }
    for(i = 0; i < (P.ways || 0); i++){ var ks = Object.keys(on).filter(function(e){ return !both[e] && L.way[e] == null && L.stops[e] == null; }); if(ks.length) { var e0 = pick(ks); L.way[e0] = on[e0]; } }
    var alone = function(e){ return L.cars.filter(function(c){ return c.streets.some(function(q){ return q[0] === e; }); }); }, plain = function(e){ return e.charAt(0) !== 'o' && L.stops[e] == null && L.way[e] == null && L.lane[e] == null; };
    if(P.link){ var both1 = L.link.every(function(q){ return L.cars.some(function(c){ return drive(L, c, sol).nodes.indexOf(q) >= 0; }); }); if(!both1) return null; }
    if(P.parcel){ var pc = L.cars.slice().sort(function(a, b){ return b.streets.length - a.streets.length; })[0], ps = pc.streets.map(function(q){ return q[0]; }).filter(function(e, q, a){ return plain(e) && a.indexOf(e) === q && a.lastIndexOf(e) === q; }); if(ps.length < 4) return null; var a0 = Math.floor(rng()*(ps.length - 2)), a1 = a0 + 2 + Math.floor(rng()*(ps.length - a0 - 2)); L.parcel = {}; L.parcel[pc.i] = [ps[a0], ps[a1]]; }
    if(P.gate){ var gb = pick(L.cars), go = L.cars.filter(function(c){ return c !== gb; }), gs = [], as; go.forEach(function(c){ c.streets.forEach(function(q){ if(plain(q[0]) && gs.indexOf(q[0]) < 0 && !gb.streets.some(function(z){ return z[0] === q[0]; })) gs.push(q[0]); }); }); as = gb.streets.map(function(q){ return q[0]; }).filter(function(e){ return plain(e) && alone(e).length === 1; });
      if(!gs.length || !as.length) return null; L.gate = {e:pick(gs), by:gb.i, at:pick(as)}; }
    if(P.lane){
      var bus = L.cars.slice().sort(function(a, b){ return b.streets.length - a.streets.length; })[0], own = bus.streets.map(function(q){ return q[0]; }).filter(function(e){ return L.stops[e] == null && L.way[e] == null && !L.cars.some(function(c){ return c !== bus && c.streets.some(function(q){ return q[0] === e; }); }); });
      if(!own.length) return null; for(i = 0; i < P.lane && own.length; i++) L.lane[own.splice(Math.floor(rng()*own.length), 1)[0]] = bus.i; bus.bus = 1; }
    if(P.noright){
      var byR = {}, rightT = {}; L.cars.forEach(function(c){ var r = drive(L, c, sol, false, {used:{}, open:1}); r.nodes.forEach(function(q, j){ if(special(L, q)) return; byR[q] = 1; if(r.outs[j] === (r.ins[j] + 1) % 4) rightT[q] = 1; }); });
      var nr = Object.keys(byR).filter(function(q){ return !rightT[q]; }), him = nr.filter(function(q){ return sol[q] != null; }); if(nr.length < 2 || !him.length) return null;
      L.noright[pick(him)] = 1; for(i = 0; i < P.noright; i++) L.noright[pick(nr)] = 1; }
    if(P.noleft){
      var by = {}, left = {}; L.cars.forEach(function(c){ var r = drive(L, c, sol, false, {used:{}, open:1}); r.nodes.forEach(function(q, j){ if(special(L, q)) return; by[q] = 1; if(r.outs[j] === (r.ins[j] + 3) % 4) left[q] = 1; }); });
      var nl = Object.keys(by).filter(function(q){ return !left[q] && !L.noright[q]; }), withHim = nl.filter(function(q){ return sol[q] != null; }); if(nl.length < 2 || !withHim.length) return null;
      L.noleft[pick(withHim)] = 1; for(i = 1; i < P.noleft; i++) L.noleft[pick(nl)] = 1; }

    var nW = 0, add = function(e){ if(e.charAt(0) !== 'o' && on[e] == null && !L.work[e] && nW < P.works){ L.work[e] = 1; nW++; return true; } return false; };
    L.cars.forEach(function(c){ var r = drive(L, c, sol, false, {used:{}, open:1}); for(var q = 0; q < r.nodes.length; q++) if(r.outs[q] !== r.ins[q] && sol[r.nodes[q]] != null){ add(edge(L, r.nodes[q], r.ins[q])); break; } });
    var key = function(o){ return Object.keys(o).sort().map(function(q){ return q + ':' + o[q]; }).join(); }, me = key(sol), A;

    if(P.low || P.once){
      A = solutions(L, P.K, 14); if(A.cut) return null; var alt = A.filter(function(o){ return key(o) !== me; }), tr = pick(L.cars), sc = {}; if(!alt.length) return null; L.low = {}; if(P.once) L.once = {};
      alt.forEach(function(o){ var use = {}; L.cars.forEach(function(c){ var r = drive(L, c, o, false, {used:{}, open:1}); for(var e in r.mine){ use[e] = (use[e] || 0) + 1; if(P.low && c === tr && plain(e) && !tr.streets.some(function(q){ return q[0] === e; })) sc[e] = (sc[e] || 0) + (on[e] != null ? 3 : 1); } });
        if(P.once) for(var e2 in use) if(use[e2] > 1 && plain(e2) && !both[e2] && alone(e2).length < 2) sc['i' + e2] = (sc['i' + e2] || 0) + (on[e2] != null ? 3 : 1); });
      var ls = Object.keys(sc).filter(function(q){ return q.charAt(0) !== 'i'; }), is = Object.keys(sc).filter(function(q){ return q.charAt(0) === 'i'; }), by2 = function(x, y){ return sc[y] - sc[x] || (x < y ? -1 : 1); };
      if(P.low){ if(!ls.length) return null; tr.tall = 1; ls.sort(by2).slice(0, 2).forEach(function(e){ L.low[e] = 1; }); }
      if(P.once){ if(!is.some(function(q){ return on[q.slice(1)] != null; })) return null; is.sort(function(x, y){ return (on[y.slice(1)] != null) - (on[x.slice(1)] != null) || by2(x, y); }).slice(0, 2).forEach(function(e){ L.once[e.slice(1)] = 1; }); }
    }
    for(var round = 0; round < 14; round++){
      A = solutions(L, P.K, 14); if(A.cut) return null; var other = A.filter(function(o){ return key(o) !== me; }); if(!other.length || (other.length < P.max && other.every(function(o){ return count(L, o) === P.K; }))) break;
      var cand = {}; other.forEach(function(o){ L.cars.forEach(function(c){ var r = drive(L, c, o, false, {used:{}, open:1}); for(var q = 0; q < r.outs.length; q++){ if(L.tun[r.nodes[q]] != null && r.nodes[q + 1] === L.tun[r.nodes[q]]) continue; var e = edge(L, r.nodes[q], r.outs[q]); if(on[e] == null && e.charAt(0) !== 'o' && !(L.low && L.low[e]) && !(L.once && L.once[e])) cand[e] = (cand[e] || 0) + 1; } }); });
      var cs = Object.keys(cand).sort(function(a, b){ return cand[b] - cand[a] || (a < b ? -1 : 1); }); if(!cs.length || !add(cs[0])) return null;
    }
    A = solutions(L, P.K, 14); if(!A.length || A.length > P.max || A.some(function(o){ return count(L, o) < P.K; })) return null;
    if(!matters(L, P, A.length)) return null;
    L.cars.forEach(function(c){ delete c.streets; }); L.K = P.K; L.sol = sol; L.n = A.length; return L;
  }

  function matters(L, P, n){
    return ['noright', 'low', 'once', 'gate', 'parcel'].every(function(t){ if(!P[t]) return true; var was = L[t], m; L[t] = t === 'noright' || t === 'low' ? {} : null; m = solutions(L, P.K, n + 1).length; L[t] = was; return m > n; });
  }
  var CACHE = {};

  var TRY = [11,248,593,422,72,75,21,4,108,15,7,417,13,25,56,133,51,51,13,176,13,103,36,3,157,53,85,3,2,2,50,1651,1218,46,10,166,46,434,29,4,579,19,39,8,94,12,2,33,11,46,52,35,176,104,20,485,214,11,821,11,1660,50,5,242,1258,54,36,209,131,4,125,23,3460,697,4,447,7,7,1210,78,0,3,50,6,243,15,1,161,0,601,7,636,1060,15,269,4,20,8,188,786,629,0,5695,1756,5,159,4343,44,5053,126];
  function generate(n){
    if(n < 0) return first(); if(CACHE[n]) return CACHE[n];
    var P = level(n), L = null, t = TRY[n - 21] || 0, seed = n*7919 + 4241, best = null;
    while(!L && t < 6000){ L = make(P, mulberry32(seed + 131*t)); t++; if(t === 2500 && !L){ P.max += 2; } if(t === 4500 && !L){ P.stops = 0; P.ways = 0; if(LATE.some(function(q){ return P[q]; })) THINGS.forEach(function(q){ P[q] = 0; }); } }
    if(!L){ P = {W:4, H:5, c:2, K:3, max:4, works:7}; for(t = 0; !L; t++) L = make(P, mulberry32(seed + 977*t)); }
    L.tries = t; L.P = P; return (CACHE[n] = L);
  }
  root.ConeLogic = {DX:DX, DY:DY, next:next, edge:edge, drive:drive, solved:solved, solutions:solutions, generate:generate, params:params, level:level, drives:drives, count:count, mate:mate, LATE:LATE, special:special, NEW:NEW, THINGS:THINGS};
})(typeof window !== 'undefined' ? window : globalThis);
