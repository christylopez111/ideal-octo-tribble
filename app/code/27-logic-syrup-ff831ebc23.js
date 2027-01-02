














window.SyrupLogic = (function(){
  'use strict';
  var CAP = 4, SAP = 4, HID = 16;
  var FLAVOURS = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12];










  var T_SMALL = 1, T_TALL = 2, T_FUN = 3, T_WAX = 4, T_BAR = 5, T_CUP = 6, T_VAT = 7, VAT_CAP = 12, CAPS = [CAP, 3, 5, CAP, CAP, 3, 1, VAT_CAP];


  function isVat(s, i){ return !!s.t && s.t[i] === T_VAT; }
  function bigOf(n){ return n >= 15 && n % 5 === 0 && isSort(n) ? (n >= 30 ? 2 : 1) : 0; }


  var TW = [['fun', 1], ['small', 8], ['tall', 12], ['wax', 15], ['barrel', 18], ['bow', 30], ['tag', 60], ['cup', 99]], TW_FROM = 1;
  function twists(n){
    var out = {}, known = TW.filter(function(x){ return n >= x[1]; }).map(function(x){ return x[0]; });
    if(!known.length) return out;
    var newest = TW[known.length - 1];
    if(n - newest[1] < 2){ out[newest[0]] = 1; return out; }
    out[known[n % known.length]] = 1; if(n - newest[1] < 5) out[newest[0]] = 1;  
    if(n >= 56 && known.length > 1) out[known[(n*3 + 1) % known.length]] = 1;
    if(n >= 76) out[known[(n*5 + 2) % known.length]] = 1;
    if(out.barrel && out.fun) delete out.small;
    if(!isSort(n)) delete out.bow;
    if(out.tag && out.fun && (out.barrel || out.small)){ delete out.barrel; delete out.small; }
    return out;
  }
  function capOf(s, i){ return s.t ? CAPS[s.t[i] || 0] : CAP; }




  function sortParams(n){
    var big = bigOf(n);
    if(big) return {n:n, sort:true, cap:CAP, kinds:big > 1 ? 9 : 8, dup:2, spare:2, big:big, hard:true, hidden:n < 45 ? 0 : Math.min(8, Math.floor((n - 35)/10)), grades:0, orders:0, visible:0, boils:0, mixed:false, tw:{}};
    var K = Math.min(12, 4 + Math.floor(n/3));
    return {n:n, sort:true, cap:CAP, kinds:K, spare:2, hard:n >= 5 && n % 5 === 0,
            hidden:n < 9 ? 0 : Math.min(K*2, Math.floor((n - 6)*0.7)), grades:0, orders:0, visible:0, boils:0, mixed:false, tw:twists(n)};
  }
  function isSort(n){ return n >= 2 && n % 3 !== 1; }
  function params(n){
    if(isSort(n)) return sortParams(n);
    var hard = n >= 5 && n % 5 === 0;
    return {n:n, hard:hard, cap:CAP,
      grades:n <= 2 ? 2 : n <= 5 ? 3 : 4,
      orders:n <= 0 ? 1 : n <= 1 ? 2 : n <= 4 ? 4 : n <= 8 ? 5 : n <= 15 ? 6 : 7,
      visible:n <= 5 ? 1 : n <= 20 ? 2 : 3,
      boils:n < 11 ? 0 : n < 16 ? 1 : 2,
      hidden:n < 21 ? 0 : Math.min(2 + Math.floor((n - 21)/2), 6),
      spare:n <= 2 ? 1 : hard && n >= 10 ? 1 : 2,
      mixed:n >= 16, tw:twists(n)};
  }

  function mulberry32(a){
    return function(){
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0)/4294967296;
    };
  }





  function clone(s){
    var o = {b:s.b.map(function(x){ return x.slice(); }), q:s.q, at:s.at.slice(), f:s.f.slice(), next:s.next, sort:!!s.sort,
            pan:s.pan ? {g:s.pan.g, sap:s.pan.sap, syrup:s.pan.syrup} : null};
    if(s.t){ o.t = s.t; o.w = s.w; }
    if(s.bow) o.bow = s.bow; if(s.tag) o.tag = s.tag;
    return o;
  }
  function kindOf(v){ return v & 15; }
  function topRun(arr){
    if(!arr.length) return null;
    var t = arr[arr.length - 1];
    if(t & HID) return null;
    var k = kindOf(t), r = 0;
    for(var i = arr.length - 1; i >= 0 && arr[i] === k; i--) r++;
    return [k, r];
  }
  function reveal(arr){ if(arr.length && (arr[arr.length - 1] & HID)) arr[arr.length - 1] &= 15; }
  function uniformFull(arr){
    if(arr.length !== CAP) return false;
    for(var i = 0; i < arr.length; i++) if(arr[i] !== arr[0]) return false;
    return true;
  }

  function rightPlace(s, i){ return !s.bow || (s.bow.i === i) === (kindOf(s.b[i][0]) === s.bow.k); }
  function bottomRun(arr){ if(!arr.length || (arr[0] & HID)) return null; var r = 0; while(r < arr.length && arr[r] === arr[0]) r++; return [arr[0], r]; }
  function isBar(s, i){ return !!s.t && s.t[i] === T_BAR; }
  function done(s){
    if(s.sort) return s.b.every(function(x, i){ return !x.length || (!isVat(s, i) && uniformFull(x) && !(x[0] & HID) && rightPlace(s, i)); });
    for(var i = 0; i < s.at.length; i++) if(s.at[i] >= 0) return false;
    return s.next >= s.q.length;
  }

  function source(s, from){
    if(from === 'p') return s.pan && s.pan.syrup >= 0 ? [s.pan.syrup, 1] : null;
    var fi = +from.slice(1);
    if(s.t && s.w === fi) return null;
    return isBar(s, fi) ? bottomRun(s.b[fi]) : topRun(s.b[fi]);
  }
  function amount(s, from, to){
    if(from === to) return 0;
    var src = source(s, from); if(!src) return 0;
    var k = src[0], r = src[1];
    if(to === 'p'){
      if(!s.pan || k !== SAP || s.pan.syrup >= 0) return 0;
      return Math.min(r, CAP - s.pan.sap);
    }
    if(to[0] === 'o'){
      var slot = +to.slice(1), qi = s.at[slot];
      if(qi < 0 || k === SAP) return 0;
      var ord = s.q[qi], f = s.f[slot], n = 0;
      while(f + n < CAP && ord[f + n] === k && n < r) n++;
      return n;
    }
    var ti = +to.slice(1), dst = s.b[ti], cap = capOf(s, ti);
    if(s.t && s.w === ti) return 0;
    if(dst.length >= cap) return 0;
    if(s.tag && s.tag.i === ti && k !== s.tag.k) return 0;
    if(dst.length){ var t = dst[dst.length - 1]; if(t !== k && !(s.t && (s.t[ti] === T_FUN || s.t[ti] === T_BAR || s.t[ti] === T_VAT))) return 0; }
    else if(from !== 'p' && s.b[+from.slice(1)].length === r && (!s.t || s.t[+from.slice(1)] === s.t[ti]) && !(s.bow && (s.bow.i === ti || s.bow.i === +from.slice(1))) && !(s.tag && (s.tag.i === ti || s.tag.i === +from.slice(1)))) return 0;
    return Math.min(r, cap - dst.length);
  }
  function apply(s, from, to){
    var n = amount(s, from, to); if(!n) return 0;
    var k = source(s, from)[0], i;
    if(from === 'p') s.pan.syrup = -1;
    else { var a = s.b[+from.slice(1)], bar = isBar(s, +from.slice(1)); for(i = 0; i < n; i++){ if(bar) a.shift(); else a.pop(); } if(!bar) reveal(a); }
    if(to === 'p'){
      s.pan.sap += n;
      if(s.pan.sap >= CAP){ s.pan.sap = 0; s.pan.syrup = s.pan.g; }
    } else if(to[0] === 'o'){
      var slot = +to.slice(1);
      s.f[slot] += n;
      if(s.f[slot] >= CAP){
        if(s.next < s.q.length){ s.at[slot] = s.next++; s.f[slot] = 0; } else s.at[slot] = -1;
        if(s.t) s.w = -1;
      }
    } else { var d = s.b[+to.slice(1)]; for(i = 0; i < n; i++) d.push(k);
      if(s.t && s.w >= 0 && s.sort && uniformFull(d) && !(d[0] & HID)) s.w = -1; }
    return n;
  }
  function places(s){
    var out = [], i;
    for(i = 0; i < s.b.length; i++) out.push('b' + i);
    if(s.pan) out.push('p');
    return out;
  }
  function moves(s){
    var src = places(s), dst = src.slice(), i, j, out = [];
    for(i = 0; i < s.at.length; i++) dst.push('o' + i);
    for(i = 0; i < src.length; i++) for(j = 0; j < dst.length; j++){
      var n = amount(s, src[i], dst[j]);
      if(n) out.push([src[i], dst[j], n]);
    }
    return out;
  }
  function key(s){
    return s.b.map(function(x, i){ return x.join('') + (s.t ? '.' + s.t[i] + (s.w === i ? 'w' : '') : '') + (s.bow && s.bow.i === i ? 'g' : '') + (s.tag && s.tag.i === i ? 't' : ''); }).sort().join('|') + '#' + s.at.join(',') + ':' + s.f.join(',') + ':' + s.next +
      (s.pan ? '#' + s.pan.sap + ',' + s.pan.syrup : '');
  }


  function score(s, m){
    var from = m[0], to = m[1], n = m[2], sc = 0, src = source(s, from);
    if(to[0] === 'o'){
      sc = 200 + n*30;
      var slot = +to.slice(1); if(s.f[slot] + n >= CAP) sc += 120;
    } else if(to === 'p'){ sc = 150 + n*20; if(s.pan.sap + n >= CAP) sc += 60; }
    else {
      var d = s.b[+to.slice(1)];
      if(isBar(s, +to.slice(1)) || (s.t && s.t[+to.slice(1)] === T_CUP) || (d.length && d[d.length - 1] !== src[0])) sc = 3;
      else if(d.length){ sc = 60 + n*8; if(d.length + n === CAP) sc += 30; }
      else sc = 6;
      if(from !== 'p'){
        var a = s.b[+from.slice(1)];
        if(a.length === src[1]) sc -= 50;
        if(a.length > n && (a[a.length - n - 1] & HID)) sc += 25;
      }
    }
    if(from === 'p') sc += 40;
    return sc;
  }
  function greedyOnce(s0, rng, maxSteps){
    var s = clone(s0), path = [], seen = {}, step;
    for(step = 0; step < maxSteps; step++){
      if(done(s)) return path;
      var mv = moves(s), cand = [];
      for(var i = 0; i < mv.length; i++){
        var t = clone(s); apply(t, mv[i][0], mv[i][1]);
        var k = key(t); if(seen[k]) continue;
        cand.push({m:mv[i], sc:score(s, mv[i]) + rng()*14, k:k, t:t});
      }
      if(!cand.length) return null;
      cand.sort(function(x, y){ return y.sc - x.sc; });
      var best = cand[0].sc, pool = cand.filter(function(c){ return c.sc >= best - 18; });
      var pick = pool[Math.floor(rng()*pool.length)];
      seen[pick.k] = 1; s = pick.t; path.push([pick.m[0], pick.m[1]]);
    }
    return done(s) ? path : null;
  }
  function sortScore(s, m){
    var a = s.b[+m[0].slice(1)], d = s.b[+m[1].slice(1)], run = m[2], sc = 0;
    var fi = +m[0].slice(1), ti = +m[1].slice(1), k = source(s, m[0])[0];
    if(isVat(s, ti)) sc = 9 - d.length*0.5 + (a.length > run && kindOf(a[a.length - run - 1]) === kindOf(a[0]) ? 6 : 0);
    else if(isBar(s, ti) || (s.t && s.t[ti] === T_CUP)) sc = 3;
    else if(d.length && d[d.length - 1] !== k) sc = 3;
    else if(d.length){ sc = 50 + run*5; if(d.length + run === CAP) sc += 40; } else sc = 5;
    if(a.length === run) sc += 20;
    if(isVat(s, fi) && !isVat(s, ti) && d.length) sc += 18;
    if(a.length > run && !isBar(s, fi) && (a[a.length - run - 1] & HID)) sc += 15;
    if(s.bow){ if(ti === s.bow.i) sc += k === s.bow.k ? 60 : -14; else if(k === s.bow.k && d.length + run === CAP) sc -= 40; }
    return sc;
  }
  function solveSort(s0, rng, maxNodes){
    var seen = {}, nodes = 0, path = [], deep = s0.t && s0.t.indexOf(T_VAT) >= 0 ? 340 : 900;
    function dfs(s){
      if(done(s)) return true;
      if(++nodes > maxNodes || path.length > deep) return false;
      var mv = moves(s).map(function(m){ return {m:m, sc:sortScore(s, m) + rng()*6}; }).sort(function(x, y){ return y.sc - x.sc; });
      for(var i = 0; i < mv.length; i++){
        var t = clone(s); apply(t, mv[i].m[0], mv[i].m[1]);
        var k = key(t); if(seen[k]) continue; seen[k] = 1;
        path.push([mv[i].m[0], mv[i].m[1]]);
        if(dfs(t)) return true;
        path.pop();
        if(nodes > maxNodes) return false;
      }
      return false;
    }
    seen[key(s0)] = 1;
    return dfs(clone(s0)) ? path : null;
  }


  function bigCost(s){
    var c = 0, i, j;
    for(i = 0; i < s.b.length; i++){ var x = s.b[i]; if(!x.length) continue;
      if(isVat(s, i)){ c += x.length*1.15; continue; }
      var r = 1; for(j = 1; j < x.length; j++) if(kindOf(x[j]) !== kindOf(x[j - 1])) r++;
      c += r - 1; if(r === 1 && x.length < CAP) c += 0.35;
      for(j = 0; j < x.length; j++) if(x[j] & HID) c += 0.5; }
    return c;
  }
  function solveBig(s0, rng, W, maxD){
    if(done(s0)) return [];
    var cur = [{s:clone(s0), p:null, m:null}], seen = {}, d, i, j, q; seen[key(s0)] = 1;
    for(d = 0; d < (maxD || 180); d++){
      var nxt = [];
      for(i = 0; i < cur.length; i++){ var c = cur[i], mv = moves(c.s);
        for(j = 0; j < mv.length; j++){ var t = clone(c.s); apply(t, mv[j][0], mv[j][1]); var k = key(t); if(seen[k]) continue; seen[k] = 1;
          var node = {s:t, p:c, m:[mv[j][0], mv[j][1]], f:0};
          if(done(t)){ var path = []; for(q = node; q.m; q = q.p) path.unshift(q.m); return path; }
          node.f = bigCost(t) + rng()*0.2; nxt.push(node); } }
      if(!nxt.length) return null;
      nxt.sort(function(a, b){ return a.f - b.f; }); cur = nxt.slice(0, W);
    }
    return null;
  }
  function hasVat(s){ return !!s.t && s.t.indexOf(T_VAT) >= 0; }
  function solve(s, rng, restarts){
    if(s.sort && hasVat(s)) return solveBig(s, rng, 3) || solveBig(s, rng, 10);
    if(s.sort) return solveSort(s, rng, 4000 + (restarts || 40)*150);
    var best = null, r;
    for(r = 0; r < (restarts || 40); r++){
      var p = greedyOnce(s, rng, 300);
      if(p && (!best || p.length < best.length)) best = p;
    }
    return best;
  }


  function makeOrders(P, rng){
    var q = [], i, pats = [[0,0,1,1], [0,0,0,1], [0,1,1,1], [0,0,1,1]];
    if(P.n <= 2) pats = [[0,0,1,1], [0,0,0,0]];
    if(P.mixed) pats = pats.concat([[0,1,0,1], [0,1,1,0]]);
    for(i = 0; i < P.orders; i++){
      var a = Math.floor(rng()*P.grades), b = (a + 1 + Math.floor(rng()*(P.grades - 1))) % P.grades;
      var p = pats[Math.floor(rng()*pats.length)];
      q.push(p.map(function(x){ return x ? b : a; }));
    }
    return q;
  }
  function deal(P, rng){
    var q = makeOrders(P, rng), bag = [], counts = [0, 0, 0, 0], i, panG = -1;
    q.forEach(function(o){ o.forEach(function(g){ counts[g]++; }); });
    if(P.boils){
      var ok = [0, 1, 2, 3].filter(function(g){ return counts[g] >= P.boils; });
      panG = ok[Math.floor(rng()*ok.length)];
      counts[panG] -= P.boils;
      for(i = 0; i < P.boils*CAP; i++) bag.push(SAP);
    }
    counts.forEach(function(c, g){ for(var j = 0; j < c; j++) bag.push(g); });
    for(i = bag.length - 1; i > 0; i--){ var k = Math.floor(rng()*(i + 1)), t = bag[i]; bag[i] = bag[k]; bag[k] = t; }
    var b = [];
    for(i = 0; i < bag.length; i += CAP) b.push(bag.slice(i, i + CAP));
    for(i = 0; i < P.spare; i++) b.push([]);
    var at = [], f = [];
    for(i = 0; i < P.visible; i++){ at.push(i < q.length ? i : -1); f.push(0); }
    var s = {b:b, q:q, at:at, f:f, next:Math.min(P.visible, q.length), pan:P.boils ? {g:panG, sap:0, syrup:-1} : null};

    var spots = [];
    b.forEach(function(x, bi){ for(var li = 0; li < x.length - 1; li++) spots.push([bi, li]); });
    for(i = 0; i < P.hidden && spots.length; i++){
      var sp = spots.splice(Math.floor(rng()*spots.length), 1)[0];
      b[sp[0]][sp[1]] |= HID;
    }
    dress(s, P, rng);
    return s;
  }


  function dress(s, P, rng){
    var tw = P.tw || {}; if(!tw.fun && !tw.small && !tw.tall && !tw.wax && !tw.barrel && !tw.bow && !tw.tag && !tw.cup) return;
    if(tw.cup) s.b.push([]);
    var t = s.b.map(function(){ return 0; }), full = [], empty = [], i, nb = s.b.length - (tw.cup ? 1 : 0); if(tw.cup) t[nb] = T_CUP;
    for(i = 0; i < nb; i++) (s.b[i].length ? full : empty).push(i);
    s.t = t; s.w = -1;
    var kindsHere = function(){ var ks = {}; s.b.forEach(function(x){ x.forEach(function(v){ if(kindOf(v) !== SAP) ks[kindOf(v)] = 1; }); }); return Object.keys(ks); }, kh;
    if(tw.tag && empty.length){ kh = kindsHere(); s.tag = {i:empty.shift(), k:+kh[Math.floor(rng()*kh.length)]}; }
    if(tw.fun && empty.length) t[empty.shift()] = T_FUN;
    if(tw.barrel && empty.length) t[empty.pop()] = T_BAR;
    if(tw.small && empty.length) t[empty.pop()] = T_SMALL;
    if(tw.tall && full.length) t[full.splice(Math.floor(rng()*full.length), 1)[0]] = T_TALL;
    if(tw.wax && full.length > 1){ var wi = full.splice(Math.floor(rng()*full.length), 1)[0]; t[wi] = T_WAX; s.w = wi; }
    if(tw.bow && s.sort && full.length){ var gi = full[Math.floor(rng()*full.length)], ks = {}; s.b.forEach(function(x){ x.forEach(function(v){ ks[kindOf(v)] = 1; }); }); ks = Object.keys(ks); s.bow = {i:gi, k:+ks[Math.floor(rng()*ks.length)]}; }
  }
  function dealSort(P, rng){
    var kinds = FLAVOURS.slice(0, 4).concat(FLAVOURS.slice(4).sort(function(){ return rng() - 0.5; })).slice(0, P.kinds), bag = [], i;
    if(P.kinds > 4){
      kinds = FLAVOURS.slice().sort(function(){ return rng() - 0.5; }).slice(0, P.kinds);
    }
    kinds.forEach(function(k){ for(var j = 0; j < CAP*(P.dup || 1); j++) bag.push(k); });
    for(i = bag.length - 1; i > 0; i--){ var r = Math.floor(rng()*(i + 1)), t = bag[i]; bag[i] = bag[r]; bag[r] = t; }
    var b = [];
    for(i = 0; i < bag.length; i += CAP) b.push(bag.slice(i, i + CAP));
    for(i = 0; i < P.spare; i++) b.push([]);
    var spots = [];
    b.forEach(function(x, bi){ for(var li = 0; li < x.length - 1; li++) spots.push([bi, li]); });
    for(i = 0; i < P.hidden && spots.length; i++){ var sp = spots.splice(Math.floor(rng()*spots.length), 1)[0]; b[sp[0]][sp[1]] |= HID; }
    var st = {b:b, q:[], at:[], f:[], next:0, pan:null, sort:true};
    if(P.big){ b.push([]); st.t = b.map(function(){ return 0; }); st.t[b.length - 1] = T_VAT; st.w = -1; return st; }
    dress(st, P, rng);
    return st;
  }
  function sortTooEasy(s){
    var pairs = 0;
    for(var i = 0; i < s.b.length; i++){ var x = s.b[i]; if(x.length === CAP && uniformFull(x.map(kindOf))) return true;
      for(var j = 1; j < x.length; j++) if(kindOf(x[j]) === kindOf(x[j - 1])) pairs++; }
    return pairs > s.b.length*0.7;
  }
  function easyStart(s){
    return s.b.some(function(x){ return x.length === CAP && s.at.some(function(qi){ return qi >= 0 && x.join() === s.q[qi].join(); }); });
  }
  function generate(n, seed){
    var P = params(n), rng = mulberry32((seed != null ? seed : n*2654435761) + 131), s = null, ref = null, tries;
    if(P.big){
      for(tries = 0; tries < 12 && !s; tries++){
        var d3 = dealSort(P, rng); if(sortTooEasy(d3) && tries < 9) continue;
        var sol3 = solveBig(d3, rng, 3) || solveBig(d3, rng, 10);
        if(sol3){ s = d3; ref = Math.round(sol3.length*1.15) + 4; }
      }
      if(!s){ P.spare++; s = dealSort(P, rng); ref = P.kinds*7 + 12; }
      return {P:P, state:s, cap:CAP, ref:ref};
    }
    if(P.sort){
      for(tries = 0; tries < 30 && !s; tries++){
        var d2 = dealSort(P, rng);
        if(sortTooEasy(d2) && tries < 25) continue;
        var sol2 = solveSort(d2, rng, 6000 + P.kinds*1500);
        if(sol2){ s = d2; ref = sol2.length; }
      }
      if(!s){ P.spare = 3; s = dealSort(P, rng); var fb2 = solveSort(s, rng, 30000); ref = fb2 ? fb2.length : P.kinds*3; }


      if(s.t) ref = Math.min(ref, P.kinds*6 + 8);
      return {P:P, state:s, cap:CAP, ref:ref};
    }
    for(tries = 0; tries < 40; tries++){
      var d = deal(P, rng);
      if(easyStart(d)) continue;
      var sol = solve(d, rng, n <= 5 ? 30 : 60);
      if(sol && sol.length >= Math.min(4 + n, 12)){ s = d; ref = sol.length; break; }
      if(sol && !s){ s = d; ref = sol.length; }
    }
    if(!s){ P.spare++; s = deal(P, rng); var fb = solve(s, rng, 80); ref = fb ? fb.length : 20; }
    return {P:P, state:s, cap:CAP, ref:ref};
  }

  return {T_VAT:T_VAT, VAT_CAP:VAT_CAP, bigOf:bigOf, isVat:isVat, hasVat:hasVat, solveBig:solveBig, bigCost:bigCost, CAPS:CAPS, capOf:capOf, source:source, twists:twists, TW:TW, T_BAR:T_BAR, T_CUP:T_CUP, rightPlace:rightPlace, CAP:CAP, SAP:SAP, HID:HID, params:params, generate:generate, isSort:isSort, key:key, clone:clone, amount:amount, apply:apply,
          moves:moves, done:done, solve:solve, topRun:topRun, kindOf:kindOf, uniformFull:uniformFull, mulberry32:mulberry32};
})();
