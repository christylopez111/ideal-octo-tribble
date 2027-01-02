










(function(){
  'use strict';
  var mulberry32 = window.DetourLogic.mulberry32;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

  function params(n){

    var hard = n >= 5 && n % 5 === 0;
    if(n < 1) return {n:n, hard:false, W:7, H:n < 0 ? 8 : 9, carve:n < 0 ? 12 : 15, minOpt:n < 0 ? 7 : 10};
    var W = n <= 1 ? 7 : 8, H = n <= 1 ? 9 : 10;
    var carve = Math.min(11 + n*2, 24);
    if(hard) carve += 3;
    return {n:n, hard:hard, W:W, H:H, carve:carve, minOpt:Math.min(6 + Math.floor(n/2), 13)};
  }

  function slide(road, W, H, p, d){
    var x = p % W, y = (p - x)/W;
    while(true){
      var nx = x + DX[d], ny = y + DY[d];
      if(nx < 0 || ny < 0 || nx >= W || ny >= H || !road[ny*W + nx]) break;
      x = nx; y = ny;
    }
    return y*W + x;
  }

  function slide2(road, W, H, p, d, stop){
    var x = p % W, y = (p - x)/W;
    while(true){
      var nx = x + DX[d], ny = y + DY[d];
      if(nx < 0 || ny < 0 || nx >= W || ny >= H || !road[ny*W + nx]) break;
      x = nx; y = ny;
      if(stop && stop(y*W + x)) break;
    }
    return y*W + x;
  }









  function run(level, p, d, isCleared, mv){
    var W = level.W, H = level.H, road = level.road, kind = level.kind, dir = level.dir;
    var x = p % W, y = (p - x)/W, cells = [p], ds = [d], steps = 0, seen = {}, why = 0;
    while(true){
      var nx = x + DX[d], ny = y + DY[d], c = ny*W + nx;
      if(nx < 0 || ny < 0 || nx >= W || ny >= H || !road[c]) break;
      var k = kind ? kind[c] : 0;
      if(k === 6 && dir && dir[c] !== d){ why = 6; break; }
      if(k === 8 && steps < 2 && !(isCleared && isCleared(c))){ why = 8; break; }
      if(k === 12 && (mv || 0) % 2){ why = 12; break; }
      x = nx; y = ny; steps++; cells.push(c); ds.push(d);
      if(k === 11 && level.tun){ var kt = c*4 + d; if(seen[kt]) break; seen[kt] = 1; var o = level.tun[0] === c ? level.tun[1] : level.tun[0]; x = o % W; y = (o - x)/W; cells.push(o); ds.push(d); }
      if(k === 5 && !(isCleared && isCleared(c))) break;
      if(k === 7){ var key = c*4 + d; if(seen[key]) break; seen[key] = 1; d = (d + 1) % 4; }
    }
    return {end:y*W + x, cells:cells, ds:ds, why:why};
  }
  function cellsBetween(W, a, b){
    var ax = a % W, ay = (a - ax)/W, bx = b % W, by = (b - bx)/W, out = [];
    var sx = Math.sign(bx - ax), sy = Math.sign(by - ay), x = ax, y = ay;
    out.push(a);
    while(x !== bx || y !== by){ x += sx; y += sy; out.push(y*W + x); }
    return out;
  }





  function solve(level, pos, cleared, budget, icePass, mv0){
    var W = level.W, H = level.H, road = level.road, kind = level.kind, idx = new Int16Array(W*H).fill(-1), idx2 = new Int16Array(W*H).fill(-1), nRoad = 0, i;
    for(i = 0; i < W*H; i++) if(road[i]) idx[i] = nRoad++;
    var saltC = -1; if(kind) for(i = 0; i < W*H; i++) if(road[i] && kind[i] === 9) saltC = i;
    var hasDrift = false, useRun = false, rail = false, depot = level.depot == null ? -1 : level.depot;
    if(kind) for(i = 0; i < W*H; i++){ if(road[i] && kind[i] === 4) idx2[i] = nRoad++; if(road[i] && (kind[i] === 5 || kind[i] === 8)) hasDrift = true; if(road[i] && kind[i] >= 6) useRun = true; if(road[i] && kind[i] === 12) rail = true; }
    if(nRoad > 120) return null;
    var full = [0, 0, 0, 0];
    for(i = 0; i < nRoad; i++) full[(i/30)|0] |= 1 << (i % 30);
    function bit(m, k){ return (m[(k/30)|0] >>> (k % 30)) & 1; }
    function put(m, k){ m[(k/30)|0] |= 1 << (k % 30); }
    function set(m, cell){ var k = idx[cell]; if(idx2[cell] >= 0 && bit(m, k)) put(m, idx2[cell]); else put(m, k); if(cell === saltC) for(var j2 = 0; j2 < W*H; j2++) if(idx2[j2] >= 0) put(m, idx2[j2]); }
    function soft(m, c){ return !!bit(m, idx[c]) || (saltC >= 0 && !!bit(m, idx[saltC])); }
    var m0 = [0, 0, 0, 0];
    for(i = 0; i < W*H; i++){
      if(!road[i]) continue;
      if(idx2[i] >= 0){ var ps = icePass ? icePass[i] : (cleared[i] ? 2 : 0); if(cleared[i]) ps = 2; if(ps >= 1) put(m0, idx[i]); if(ps >= 2) put(m0, idx2[i]); }
      else if(cleared[i]) put(m0, idx[i]);
    }
    if(saltC >= 0 && cleared[saltC]) set(m0, saltC);
    if(idx2[pos] < 0) set(m0, pos);
    function done(m){ return m[0] === full[0] && m[1] === full[1] && m[2] === full[2] && m[3] === full[3]; }
    function goal(m, p){ return done(m) && (depot < 0 || p === depot); }
    if(goal(m0, pos)) return [];

    var slides = {};
    function slideFrom(p, d, m, mv){
      if(useRun){
        if(hasDrift){ var rd = run(level, p, d, function(c){ return soft(m, c); }, mv); return rd.cells.length < 2 ? null : {end:rd.end, cells:rd.cells}; }
        var kr = (p*4 + d)*2 + (rail ? mv % 2 : 0);
        if(slides[kr] === undefined){ var rs = run(level, p, d, null, mv); slides[kr] = rs.cells.length < 2 ? null : {end:rs.end, cells:rs.cells}; }
        return slides[kr];
      }
      if(hasDrift){
        var e2 = slide2(road, W, H, p, d, function(c){ return kind[c] === 5 && !soft(m, c); });
        return e2 === p ? null : {end:e2, cells:cellsBetween(W, p, e2)};
      }
      var key = p*4 + d;
      if(slides[key] === undefined){
        var end = slide(road, W, H, p, d);
        slides[key] = end === p ? null : {end:end, cells:cellsBetween(W, p, end)};
      }
      return slides[key];
    }
    var q = [{p:pos, m:m0, prev:null, d:-1, n:mv0 || 0}], seen = new Set(), head = 0;
    seen.add(pos + ',' + m0.join(','));
    budget = budget || 80000;
    while(head < q.length && q.length < budget){
      var st = q[head++];
      for(var d = 0; d < 4; d++){
        var sl = slideFrom(st.p, d, st.m, st.n);
        if(!sl) continue;
        var m = st.m.slice();
        for(var k = 0; k < sl.cells.length; k++) set(m, sl.cells[k]);
        var key2 = sl.end + ',' + m[0] + ',' + m[1] + ',' + m[2] + ',' + m[3] + (rail ? ',' + (st.n + 1) % 2 : '');
        if(seen.has(key2)) continue;
        seen.add(key2);
        var node = {p:sl.end, m:m, prev:st, d:d, n:st.n + 1};
        if(goal(m, sl.end)){ var path = []; for(var t = node; t.prev; t = t.prev) path.unshift(t.d); return path; }
        q.push(node);
      }
    }
    return null;
  }



  var EXTRA = ['hydrant', 'snowman', 'buried', 'ice', 'drift', 'oneway', 'round', 'packed', 'hasDepot', 'salt', 'tunnel', 'rail'];
  function pack(L){
    var o = {r:Array.from(L.road).join(''), k:Array.from(L.kind).map(function(v){ return v.toString(16); }).join(''), s:L.start, a:L.sol.join('')}, e = {};
    if(L.dir && Array.from(L.dir).some(function(v){ return v; })) o.d = Array.from(L.dir).join(''); else if(L.dir) o.d = '';
    if(L.depot != null) o.p = L.depot; if(L.fuel) o.f = L.fuel; if(L.tun) o.t = L.tun; EXTRA.forEach(function(q){ if(L[q]) e[q] = L[q]; }); if(Object.keys(e).length) o.e = e; return o;
  }
  function unpack(o, n){
    var P = params(n), num = function(t, b){ return Uint8Array.from(t.split('').map(function(c){ return parseInt(c, b || 10); })); };
    var L = {P:P, W:P.W, H:P.H, road:num(o.r), kind:num(o.k, 16), start:o.s, sol:o.a.split('').map(Number)}; L.opt = L.sol.length;
    if(o.d != null) L.dir = o.d ? num(o.d) : new Uint8Array(P.W*P.H); if(o.p != null) L.depot = o.p; if(o.f) L.fuel = {tank:o.f.tank, add:o.f.add, cell:o.f.cell, at:o.f.at}; if(o.t) L.tun = o.t;
    for(var q in (o.e || {})) L[q] = o.e[q]; return L;
  }
  function generate(n){ var B = window.PLOW_BAKED && window.PLOW_BAKED[n]; return B ? unpack(B, n) : make(n); }
  function make(n){
    var P = params(n), W = P.W, H = P.H, rng = mulberry32(9100 + n*6113), best = null;
    for(var attempt = 0; attempt < 80; attempt++){
      var road = new Uint8Array(W*H);
      var sx = 1 + Math.floor(rng()*(W - 2)), sy = 1 + Math.floor(rng()*(H - 2)), pos = sy*W + sx, start = pos;
      road[pos] = 1;
      var lastD = -1;
      for(var s = 0; s < P.carve; s++){
        var dirs = [0, 1, 2, 3].filter(function(d){ return d !== lastD && d !== (lastD + 2) % 4; });
        if(rng() < 0.2) dirs = [0, 1, 2, 3];
        for(var t = dirs.length - 1; t > 0; t--){ var r = Math.floor(rng()*(t + 1)), tmp = dirs[t]; dirs[t] = dirs[r]; dirs[r] = tmp; }
        var moved = false;
        for(var di = 0; di < dirs.length && !moved; di++){
          var d = dirs[di], x = pos % W, y = (pos - x)/W;
          var room = d === 0 ? y : d === 1 ? W - 1 - x : d === 2 ? H - 1 - y : x;
          if(room < 2) continue;
          var len = 2 + Math.floor(rng()*Math.min(room - 1, 5));
          for(var k = 1; k <= len; k++) road[(y + DY[d]*k)*W + (x + DX[d]*k)] = 1;
          pos = slide(road, W, H, pos, d); lastD = d; moved = true;
        }
        if(!moved) break;
      }
      var open = 0;
      for(var i = 0; i < W*H; i++) open += road[i];
      if(open < W*H*0.34) continue;
      var level = {P:P, W:W, H:H, road:road, start:start};
      var sol = solve(level, start, new Uint8Array(W*H), 90000);
      if(!sol || sol.length < P.minOpt) continue;
      level.opt = sol.length; level.sol = sol;
      if(!best || level.opt > best.opt) best = level;
      if(level.opt >= P.minOpt + 2 || attempt > 30) break;
    }
    if(!best) throw new Error('plow: no level');
    return addPieces(best, n);
  }




  var PL_NEW = {hydrant:6, ice:8, snowman:14, drift:18, buried:26};
  function addPieces(level, n){
    var W = level.W, H = level.H, R = mulberry32(n*48271 + 3), r = [R(), R(), R(), R(), R()], road = level.road;
    level.kind = new Uint8Array(W*H);
    var want = [];
    if(n === PL_NEW.hydrant || (n > PL_NEW.hydrant && r[0] < 0.5)) want.push([1, n < 30 ? 1 : 2]);
    if(n === 3 || n === PL_NEW.ice || (n > PL_NEW.ice && r[1] < 0.5)) want.push([4, n < 30 ? 2 : 3]);
    if(n === 5 || n === PL_NEW.snowman || (n > PL_NEW.snowman && r[2] < 0.4)) want.push([2, 1]);
    if(n === PL_NEW.drift || (n > PL_NEW.drift && r[3] < 0.45)) want.push([5, n < 40 ? 1 : 2]);
    if(n === PL_NEW.buried || (n > PL_NEW.buried && r[4] < 0.4)) want.push([3, 1]);
    want.forEach(function(w){
      var kd = w[0], placed = 0, tries = 0;
      var cand = []; for(var i = 0; i < W*H; i++){ if(!road[i] || i === level.start || level.kind[i]) continue;
        var x = i % W, y = (i - x)/W, nb = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = x + d[0], ny = y + d[1]; if(nx >= 0 && ny >= 0 && nx < W && ny < H && road[ny*W + nx]) nb++; });
        if(nb >= 2) cand.push(i); }
      for(var t = cand.length - 1; t > 0; t--){ var q = Math.floor(R()*(t + 1)), tmp = cand[t]; cand[t] = cand[q]; cand[q] = tmp; }
      for(var c = 0; c < cand.length && placed < w[1] && tries < 14; c++){
        var cell = cand[c]; if(level.kind[cell] || !road[cell]) continue; tries++;
        level.kind[cell] = kd; if(kd <= 3) road[cell] = 0;
        var sol = solve(level, level.start, new Uint8Array(W*H), 90000);
        if(sol && sol.length >= 2){ level.sol = sol; level.opt = sol.length; placed++; }
        else { level.kind[cell] = 0; road[cell] = 1; }
      }
      if(placed) level[['', 'hydrant', 'snowman', 'buried', 'ice', 'drift'][kd]] = placed;
    });
    if(n >= PL_NEW2.oneway) addMore(level, n, R);
    return level;
  }




  var PL_NEW2 = {oneway:30, round:38, packed:47, depot:56};
  function addMore(level, n, R){
    var W = level.W, H = level.H, road = level.road, r = [R(), R(), R(), R()], late = n >= 72 ? 0.15 : 0;
    level.dir = new Uint8Array(W*H);
    function isRoad(x, y){ return x >= 0 && y >= 0 && x < W && y < H && !!road[y*W + x]; }
    function shuffled(list){ for(var t = list.length - 1; t > 0; t--){ var q = Math.floor(R()*(t + 1)), tmp = list[t]; list[t] = list[q]; list[q] = tmp; } return list; }
    function free(i){ return road[i] && i !== level.start && !level.kind[i]; }
    function keep(){ var sol = solve(level, level.start, new Uint8Array(W*H), 90000); if(sol && sol.length >= 2){ level.sol = sol; level.opt = sol.length; return true; } return false; }
    function place(kd, count, pick){
      var cand = [], i, placed = 0, tries = 0;
      for(i = 0; i < W*H; i++){ if(!free(i)) continue; var x = i % W, y = (i - x)/W, v = pick(x, y); if(v != null) cand.push([i, v]); }
      shuffled(cand);
      for(i = 0; i < cand.length && placed < count && tries < 12; i++){
        var cell = cand[i][0]; if(level.kind[cell]) continue; tries++;
        level.kind[cell] = kd; level.dir[cell] = cand[i][1];
        if(keep()) placed++; else { level.kind[cell] = 0; level.dir[cell] = 0; }
      }
      return placed;
    }
    var got;
    if(n === PL_NEW2.oneway || (n > PL_NEW2.oneway && r[0] < 0.5 + late)){
      got = place(6, n < 70 ? 1 : 2, function(x, y){
        var h = isRoad(x - 1, y) && isRoad(x + 1, y), v = isRoad(x, y - 1) && isRoad(x, y + 1);
        if(h === v) return null; return h ? (R() < 0.5 ? 1 : 3) : (R() < 0.5 ? 0 : 2); });
      if(got) level.oneway = got;
    }
    if(n === PL_NEW2.round || (n > PL_NEW2.round && r[1] < 0.45 + late)){
      got = place(7, 1, function(x, y){
        var u = isRoad(x, y - 1), rt = isRoad(x + 1, y), dn = isRoad(x, y + 1), lf = isRoad(x - 1, y), nb = u + rt + dn + lf;
        return nb >= 3 || (nb === 2 && !(u && dn) && !(lf && rt)) ? 0 : null; });
      if(got) level.round = got;
    }
    if(n === PL_NEW2.packed || (n > PL_NEW2.packed && r[2] < 0.5 + late)){
      got = place(8, n < 80 ? 1 : 2, function(x, y){ return isRoad(x, y - 1) + isRoad(x + 1, y) + isRoad(x, y + 1) + isRoad(x - 1, y) >= 2 ? 0 : null; });
      if(got) level.packed = got;
    }
    if(n === PL_NEW2.depot || (n > PL_NEW2.depot && r[3] < 0.5 + late)){
      var ends = [], i2;
      for(i2 = 0; i2 < W*H; i2++){ if(!free(i2)) continue; var x2 = i2 % W, y2 = (i2 - x2)/W, nb2 = isRoad(x2, y2 - 1) + isRoad(x2 + 1, y2) + isRoad(x2, y2 + 1) + isRoad(x2 - 1, y2); if(nb2 <= 2) ends.push([i2, nb2]); }
      shuffled(ends).sort(function(a, b){ return a[1] - b[1]; });
      for(i2 = 0; i2 < ends.length && i2 < 10 && level.depot == null; i2++){ level.depot = ends[i2][0]; if(!keep()) level.depot = null; }
      if(level.depot != null) level.hasDepot = 1;
    }
    addLast(level, n, {free:free, keep:keep, place:place, isRoad:isRoad});
  }





  var PL_NEW3 = {salt:65, fuel:76};
  function walk(level, sol){
    var W = level.W, H = level.H, done = new Uint8Array(W*H), p = level.start, out = [], salted = false; done[p] = 1;
    sol.forEach(function(d, t){ var r = run(level, p, d, function(c){ return !!done[c] || salted; }, t); r.cells.forEach(function(c){ done[c] = 1; if(level.kind[c] === 9) salted = true; }); out.push(r.cells); p = r.end; });
    return out;
  }


  var PL_NEW4 = {tunnel:85, rail:93};
  function addEnd(level, n, T){
    if(n < PL_NEW4.tunnel) return;
    var W = level.W, H = level.H, r3 = mulberry32(n*20011 + 17), a = r3(), b = r3(), i, t;
    function mix(list){ for(var t2 = list.length - 1; t2 > 0; t2--){ var z = Math.floor(r3()*(t2 + 1)), tmp = list[t2]; list[t2] = list[z]; list[z] = tmp; } return list; }
    if(n < PL_NEW4.tunnel + 3 || a < 0.5){
      var pairs = [], F = []; for(i = 0; i < W*H; i++) if(T.free(i) && i !== level.depot) F.push(i);
      F.forEach(function(p){ F.forEach(function(q){ if(q > p && Math.abs(p % W - q % W) + Math.abs(Math.floor(p/W) - Math.floor(q/W)) >= 6 && p % W !== q % W && Math.floor(p/W) !== Math.floor(q/W)) pairs.push([p, q]); }); });
      mix(pairs); for(t = 0; t < pairs.length && t < 16 && !level.tun; t++){ var pr = pairs[t]; level.kind[pr[0]] = level.kind[pr[1]] = 11; level.tun = pr; if(T.keep() && level.opt >= 5) level.tunnel = 1; else { level.kind[pr[0]] = level.kind[pr[1]] = 0; level.tun = null; } }
      if(!level.tun){ delete level.tun; T.keep(); }
    }
    if(n >= PL_NEW4.rail && (n < PL_NEW4.rail + 3 || b < 0.55)){
      var got = T.place(12, 1, function(x, y){ var h = T.isRoad(x - 1, y) && T.isRoad(x + 1, y), v = T.isRoad(x, y - 1) && T.isRoad(x, y + 1); return h === v ? null : h ? 1 : 0; });
      if(got) level.rail = got;
    }
  }
  function addLast(level, n, T){
    if(n < PL_NEW3.salt) return;
    addEnd(level, n, T);
    var W = level.W, H = level.H, r2 = mulberry32(n*15731 + 9), a = r2(), b = r2(), i, q;
    function mix(list){ for(var t = list.length - 1; t > 0; t--){ var z = Math.floor(r2()*(t + 1)), tmp = list[t]; list[t] = list[z]; list[z] = tmp; } return list; }
    if(n < PL_NEW3.salt + 2 || a < 0.5){
      var ice = 0; for(i = 0; i < W*H; i++) if(level.road[i] && level.kind[i] === 4) ice++;
      if(ice < 5){ var more = T.place(4, 5 - ice, function(x, y){ return T.isRoad(x, y - 1) + T.isRoad(x + 1, y) + T.isRoad(x, y + 1) + T.isRoad(x - 1, y) >= 2 ? 0 : null; }); if(more) level.ice = (level.ice || 0) + more; }
      var base = level.opt, bs = level.sol, best = null, cells = []; for(i = 0; i < W*H; i++) if(T.free(i) && i !== level.depot) cells.push(i);
      mix(cells); for(q = 0; q < cells.length && q < 9; q++){ level.kind[cells[q]] = 9; if(T.keep() && level.opt < base && (!best || level.opt < best.opt)) best = {c:cells[q], opt:level.opt, sol:level.sol}; level.kind[cells[q]] = 0; }
      if(best){ level.kind[best.c] = 9; level.opt = best.opt; level.sol = best.sol; level.salt = 1; } else { level.opt = base; level.sol = bs; }
    }
    if(n >= PL_NEW3.fuel && (n < PL_NEW3.fuel + 2 || b < 0.5) && level.opt >= 7){
      var way = walk(level, level.sol), seen = {}, pick = []; seen[level.start] = 1;
      way.forEach(function(cs, t){ cs.forEach(function(c){ if(seen[c]) return; seen[c] = 1; if(t >= 2 && t <= level.opt*0.55 && T.free(c) && c !== level.depot) pick.push([c, t]); }); });
      if(pick.length){ var f = mix(pick)[0], left = level.opt - f[1] - 1; level.kind[f[0]] = 10; level.fuel = {tank:Math.ceil((f[1] + 1)*1.5) + 2, add:Math.ceil(left*1.5) + 3, cell:f[0], at:f[1]}; }
    }
  }

  window.PlowLogic = {run:run, walk:walk, PL_NEW2:PL_NEW2, PL_NEW3:PL_NEW3, PL_NEW4:PL_NEW4, generate:generate, make:make, pack:pack, unpack:unpack, solve:solve, slide:slide, slide2:slide2, PL_NEW:PL_NEW, cellsBetween:cellsBetween, DX:DX, DY:DY, params:params};
})();
