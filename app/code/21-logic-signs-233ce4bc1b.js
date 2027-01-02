







window.SignLogic = (function(){
  'use strict';
  var CAP = 4;


  var NEST_AT = 15, NEST_TWO = 70;
  function nestClosed(poles, cap, tags){
    if(!tags || tags.nest == null) return -1;
    var c = 0; for(var i = 0; i < poles.length; i++) if(placed(poles, i, cap, tags)) c++;
    return c < (tags.nestK || 1) ? tags.nest : -1;
  }





  var SHORT_AT = 21, OUT_AT = 30, GATE_AT = 48, LATE = [['short', SHORT_AT], ['out', OUT_AT], ['gate', GATE_AT]];
  function capOf(i, cap, tags){ return tags && tags.short === i ? 2 : cap; }
  function gateClosed(poles, cap, tags){
    if(!tags || tags.gate == null) return -1;
    for(var i = 0; i < poles.length; i++) if(poles[i][0] === tags.gateT && placed(poles, i, cap, tags)) return -1;
    return tags.gate;
  }
  function lateFor(n, R){
    var newest = null, out = [];
    LATE.forEach(function(q){ if(n >= q[1]) newest = q; }); if(!newest) return out;
    var age = n - newest[1];
    if(age < 3 || R() < 0.6) out.push(newest[0]);
    LATE.forEach(function(q){ if(n >= q[1] && q !== newest && age >= 2 && out.length < 2 && R() < 0.5) out.push(q[0]); });
    return out;
  }

  function params(n){
    var hard = n >= 5 && n % 5 === 0;


    var types = n < 0 ? 2 : n < 1 ? 3 : n < 2 ? 4 : n < 4 ? 5 : n < 7 ? 6 : 7;
    var cap   = n < 1 ? 3 : 4;
    var spare = 2;
    var frozen = n < 1 ? 0 : n < 3 ? 1 : Math.min(1 + Math.floor((n - 3) / 3), 5);
    var mystery = n < 0 ? 0 : n < 3 ? 1 + n % 2 : Math.min(3 + n, 10);


    var tags = n === 2 ? 1 : n < 6 ? 0 : n < 20 ? 1 : n < 32 ? 2 : n < 46 ? 3 : n < 60 ? 4 : n < 76 ? 5 : n < 92 ? 6 : 7;


    var chains = n < 8 ? 0 : n < 50 ? 1 : n < 80 ? 2 : 3;

    if(n >= 22 && [26, 32, 46, 50, 60, 76, 80, 92].indexOf(n) < 0){ var i = n % 6;
      if(i === 1) frozen = 0; else if(i === 2) mystery = 0; else if(i === 3) chains = 0; else if(i === 4){ tags = 0; frozen = 0; } else if(i === 5){ mystery = 0; chains = 0; } }
    return {n:n, hard:hard, cap:cap, types:types, spare:spare,
            poles:types + spare, frozen:frozen, mystery:mystery, tags:tags, chains:chains};
  }

  function solvedState(P){
    var poles = [], i, j, p;
    for(i = 0; i < P.types; i++){ p = []; for(j = 0; j < P.cap; j++) p.push(i); poles.push(p); }
    for(i = 0; i < P.spare; i++) poles.push([]);
    return poles;
  }

  function clone(poles){ return poles.map(function(p){ return p.slice(); }); }



  function backStep(poles, P, rng){
    var i, b, a, cand = [];
    for(b = 0; b < poles.length; b++){
      var pb = poles[b];
      if(!pb.length) continue;
      var x = pb[pb.length - 1];
      var restTop = pb.length >= 2 ? pb[pb.length - 2] : -1;

      if(!(pb.length === 1 || restTop === x)) continue;
      for(a = 0; a < poles.length; a++){
        if(a === b) continue;
        var pa = poles[a];
        if(pa.length >= P.cap) continue;

        cand.push([a, b, x]);
      }
    }
    if(!cand.length) return false;
    var pick = cand[Math.floor(rng() * cand.length)];
    poles[pick[1]].pop();
    poles[pick[0]].push(pick[2]);
    return true;
  }



  function tagHome(tags, t){ if(!tags) return -1; for(var i = 0; i < tags.length; i++) if(tags[i] === t) return i; return -1; }
  function placed(poles, i, cap, tags){
    var p = poles[i]; if(p.length !== cap) return false;
    for(var j = 1; j < p.length; j++) if(p[j] !== p[0]) return false;
    if(!tags) return true;
    var home = tagHome(tags, p[0]);
    return home < 0 ? !(tags[i] >= 0) : home === i;
  }
  function isSolved(poles, P){
    for(var i = 0; i < poles.length; i++){
      if(!poles[i].length) continue;
      if(!placed(poles, i, P.cap, P.tags)) return false;
    }
    return true;
  }



  function key(poles){
    return poles.map(function(p){ return p.join(','); }).sort().join('|');
  }
  function legalMoves(poles, P){
    var out = [], a, b, shut = nestClosed(poles, P.cap, P.tags), shut2 = gateClosed(poles, P.cap, P.tags), T = P.tags || {};
    for(a = 0; a < poles.length; a++){
      var pa = poles[a];
      if(!pa.length || a === shut || a === shut2) continue;
      if(pa.length === 1 && P.tags && P.tags.chain && P.tags.chain[a]) continue;
      var x = pa[pa.length - 1];

      var uniform = pa.every(function(v){ return v === x; });
      if(uniform && pa.length === P.cap && placed(poles, a, P.cap, P.tags)) continue;
      for(b = 0; b < poles.length; b++){
        if(a === b || b === shut || b === shut2 || b === T.out) continue;
        var pb = poles[b];
        if(pb.length >= capOf(b, P.cap, P.tags)) continue;
        if(pb.length && pb[pb.length - 1] !== x) continue;

        if(!pb.length && uniform && a !== T.out && a !== T.short && !(P.tags && (P.tags[b] === x || (P.tags[a] >= 0 && P.tags[a] !== x) || pa.length === P.cap))) continue;
        out.push([a, b]);
      }
    }
    return out;
  }
  function solve(poles, P, budget){
    budget = budget || 60000;
    var nodes = 0, best = null;
    function dfs(st, depth, limit, seen, path){
      if(nodes++ > budget) return false;
      if(isSolved(st, P)){ best = path.slice(); return true; }
      if(depth >= limit) return false;
      var k = key(st);
      if(seen.has(k) && seen.get(k) <= depth) return false;
      seen.set(k, depth);
      var mv = legalMoves(st, P), i;

      mv.sort(function(m1, m2){ return score(st, m2) - score(st, m1); });
      for(i = 0; i < mv.length; i++){
        var a = mv[i][0], b = mv[i][1];
        var x = st[a].pop(); st[b].push(x);
        path.push([a, b]);
        if(dfs(st, depth + 1, limit, seen, path)) return true;
        path.pop();
        st[b].pop(); st[a].push(x);
        if(nodes > budget) return false;
      }
      return false;
    }
    function score(st, m){
      var a = st[m[0]], b = st[m[1]], x = a[a.length - 1], s = 0;
      if(b.length && b[b.length - 1] === x) s += 2 + b.length;
      if(a.length >= 2 && a[a.length - 2] === x) s -= 3;
      if(!b.length) s -= 1;
      return s;
    }
    for(var limit = 1; limit <= 80; limit++){
      nodes = 0;
      if(dfs(clone(poles), 0, limit, new Map(), [])) return best;
      if(nodes > budget) return null;
    }
    return null;
  }

  function mulberry32(a){
    return function(){
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }









  function topOf(p){ return p.length ? p[p.length - 1] : -1; }
  function uniform(p){
    for(var i = 1; i < p.length; i++) if(p[i] !== p[0]) return false;
    return true;
  }
  function legalMove(poles, a, b, cap, tags){
    if(a === b) return false;
    var pa = poles[a], pb = poles[b];
    if(!pa.length || pb.length >= capOf(b, cap, tags) || (tags && tags.out === b)) return false;
    if(pa.length === 1 && tags && tags.chain && tags.chain[a]) return false;
    if(placed(poles, a, cap, tags)) return false;
    return !pb.length || topOf(pb) === topOf(pa);
  }
  function greedyOnce(poles0, cap, rng, maxSteps, tags){
    var poles = clone(poles0), moves = [], last = null, step, a, b;
    for(step = 0; step < maxSteps; step++){
      if(isSolved(poles, {cap:cap, tags:tags})) return moves;
      var cand = [], shut = nestClosed(poles, cap, tags), shut2 = gateClosed(poles, cap, tags);
      for(a = 0; a < poles.length; a++){
        if(a === shut || a === shut2) continue;
        for(b = 0; b < poles.length; b++){
          if(b === shut || b === shut2 || !legalMove(poles, a, b, cap, tags)) continue;
          if(last && last[0] === b && last[1] === a) continue;
          var pa = poles[a], pb = poles[b], t = topOf(pa), run = 0, i;
          for(i = pa.length - 1; i >= 0 && pa[i] === t; i--) run++;
          var sc;
          if(pb.length && topOf(pb) === t){
            sc = 50 + run*6;
            if(pb.length + run === cap && uniform(pb)) sc += 120;
            if(run === pa.length) sc += 40;
          } else {
            sc = 8;
            if(run === pa.length) sc -= 60;
            if(uniform(pa)) sc -= 40;
          }
          if(pa.length > run && pa[pa.length - run - 1] === t) sc += 10;
          if(tags){ if(tags[b] === t) sc += 80; else if(tags[b] >= 0 && !pb.length) sc -= 30; }
          cand.push({a:a, b:b, sc:sc});
        }
      }
      if(!cand.length) return null;
      cand.sort(function(x, y){ return y.sc - x.sc; });
      var best = cand[0].sc, pool = cand.filter(function(c){ return c.sc >= best - 12; });
      var pick = pool[Math.floor(rng()*pool.length)];
      poles[pick.b].push(poles[pick.a].pop());
      moves.push([pick.a, pick.b]);
      last = [pick.a, pick.b];
    }
    return isSolved(poles, {cap:cap, tags:tags}) ? moves : null;
  }
  function greedy(poles, cap, rng, restarts, tags){
    var best = null, r;
    for(r = 0; r < (restarts || 40); r++){
      var m = greedyOnce(poles, cap, rng, 600, tags);
      if(m && (!best || m.length < best.length)) best = m;
    }
    return best;
  }

  function dealRandom(P, rng){
    var bag = [], i, j, k, t;
    for(i = 0; i < P.types; i++) for(j = 0; j < P.cap; j++) bag.push(i);
    for(i = bag.length - 1; i > 0; i--){
      k = Math.floor(rng()*(i + 1)); t = bag[i]; bag[i] = bag[k]; bag[k] = t;
    }
    var poles = [];
    for(i = 0; i < P.types; i++) poles.push(bag.slice(i*P.cap, (i + 1)*P.cap));
    for(i = 0; i < P.spare; i++) poles.push([]);
    return poles;
  }





  var NEW_FACES = [10, 8, 9, 13, 11, 15, 14, 16, 12], FACE_AT = 4, FACE_N = [4, 7, 12, 17, 23, 34, 47, 68, 95];
  var ALIKE = [[6, 11], [1, 14], [7, 12], [8, 16], [9, 15], [6, 13]];
  function facesFor(n, types){
    var r = mulberry32(n*40503 + 211), pool = [0, 1, 2, 3, 4, 5, 6, 7], list = [], fresh = -1, i;
    for(i = 0; i < NEW_FACES.length; i++){ var at = FACE_N[i]; if(n >= at){ pool.push(NEW_FACES[i]); if(n - at < 2){ list.push(NEW_FACES[i]); if(n === at) fresh = NEW_FACES[i]; } } }
    if(n < FACE_AT){ for(i = 0; i < types; i++) list.push(i); return {list:list, fresh:-1}; }
    var clash = function(f){ return list.indexOf(f) >= 0 || ALIKE.some(function(q){ return (q[0] === f && list.indexOf(q[1]) >= 0) || (q[1] === f && list.indexOf(q[0]) >= 0); }); };
    var guard = 0;
    while(list.length < types && guard++ < 400){ var f = pool[Math.floor(r()*pool.length)]; if(!clash(f)) list.push(f); }
    for(i = 0; list.length < types && i < 17; i++) if(list.indexOf(i) < 0) list.push(i);
    for(i = list.length - 1; i > 0; i--){ var j = Math.floor(r()*(i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
    return {list:list, fresh:fresh};
  }
  function generate(n){
    var P = params(n), rng = mulberry32(n*2654435761 + 97 + ((typeof window !== 'undefined' && window.__salt) || 0));
    var poles = null, ref = null, attempt, path = null;
    for(attempt = 0; attempt < 24; attempt++){
      var deal = dealRandom(P, rng);
      if(isSolved(deal, P)) continue;
      var sol = greedy(deal, P.cap, rng, 140);
      if(sol && sol.length >= 8){ poles = deal; ref = sol.length; path = sol; break; }
    }
    if(!poles){
      poles = solvedState(P);
      for(var i = 0; i < 160; i++) if(!backStep(poles, P, rng)) break;
      var fb = greedy(poles, P.cap, rng, 60);
      ref = fb ? fb.length : 24; path = fb;
    }

    var late = {}, lateN = 0, LR = mulberry32(n*6151 + 77);
    function lateTags(extra){ var t = poles.map(function(){ return -1; }), k; for(k in late) t[k] = late[k]; for(k in extra) t[k] = extra[k]; return t; }
    if(path) lateFor(n, LR).forEach(function(kind){
      var spots2 = [], tries = [], k2, sw3, q4;
      poles.forEach(function(pp, i6){ if(kind === 'short' ? !pp.length : pp.length && i6 !== late.out && i6 !== late.gate) spots2.push(i6); });
      for(k2 = spots2.length - 1; k2 > 0; k2--){ q4 = Math.floor(LR()*(k2 + 1)); sw3 = spots2[k2]; spots2[k2] = spots2[q4]; spots2[q4] = sw3; }
      spots2.forEach(function(s){
        if(kind === 'short') tries.push({short:s}); else if(kind === 'out') tries.push({out:s});
        else { var ty = []; for(var t5 = 0; t5 < P.types; t5++) if(poles[s].indexOf(t5) < 0) ty.push(t5); if(ty.length) tries.push({gate:s, gateT:ty[Math.floor(LR()*ty.length)]}); }
      });
      for(k2 = 0; k2 < tries.length; k2++){
        var s5 = greedy(poles, P.cap, LR, 60, lateTags(tries[k2]));
        if(s5 && s5.length >= 8){ for(var kk in tries[k2]) late[kk] = tries[k2][kk]; lateN++; path = s5; ref = s5.length; break; }
      }
    });

    var nest = null, NR = mulberry32(n*7349 + 41);
    if(n >= NEST_AT && path && lateN < 2 && !LATE.some(function(q){ return n >= q[1] && n < q[1] + 2; }) && (n < NEST_AT + 3 || NR() < 0.55)){
      var nk = n >= NEST_TWO ? 2 : 1, np = [], ni; poles.forEach(function(pp, i5){ if(pp.length && i5 !== late.out && i5 !== late.gate) np.push(i5); });
      for(ni = np.length - 1; ni > 0; ni--){ var nq = Math.floor(NR()*(ni + 1)), nt = np[ni]; np[ni] = np[nq]; np[nq] = nt; }
      for(; nk > 0 && !nest; nk--) for(ni = 0; ni < np.length && !nest; ni++){
        var nt2 = lateTags({nest:np[ni], nestK:nk});
        var ns = greedy(poles, P.cap, NR, 60, nt2);
        if(ns && ns.length >= 8){ nest = {pole:np[ni], k:nk}; path = ns; ref = ns.length; }
      }
    }

    var frozen = [], f = 0, guard = 0;
    while(f < P.frozen && guard++ < 200){
      var pi = Math.floor(rng()*poles.length), p = poles[pi];
      if(p.length < 3) continue;
      var si = 1 + Math.floor(rng()*(p.length - 2));
      var id = pi + ':' + si;
      if(frozen.indexOf(id) >= 0) continue;
      frozen.push(id); f++;
    }

    var hidden = [], spots = [];
    poles.forEach(function(p, pi){ for(var si = 0; si < p.length - 1; si++){ var k = pi + ':' + si; if(frozen.indexOf(k) < 0) spots.push(k); } });
    for(var h = 0; h < P.mystery && spots.length; h++) hidden.push(spots.splice(Math.floor(rng()*spots.length), 1)[0]);

    var tags = null;
    if(P.tags && path){
      var fin = clone(poles), where = {}, ts = [], t0, q;
      path.forEach(function(m){ fin[m[1]].push(fin[m[0]].pop()); });
      fin.forEach(function(pp, i2){ if(pp.length) where[pp[0]] = i2; });
      for(t0 = 0; t0 < P.types; t0++) ts.push(t0);
      for(t0 = ts.length - 1; t0 > 0; t0--){ q = Math.floor(rng()*(t0 + 1)); var sw = ts[t0]; ts[t0] = ts[q]; ts[q] = sw; }
      tags = poles.map(function(){ return -1; });
      ts.slice(0, P.tags).forEach(function(t){ if(where[t] != null) tags[where[t]] = t; });
    }


    if(P.chains && path){
      var len = poles.map(function(pp){ return pp.length; }), still = poles.map(function(pp){ return pp.length > 0; }), cand = [], c0;
      path.forEach(function(m){ len[m[0]]--; if(len[m[0]] === 0) still[m[0]] = false; len[m[1]]++; });
      still.forEach(function(v, i3){ if(v) cand.push(i3); });
      for(c0 = cand.length - 1; c0 > 0; c0--){ var q2 = Math.floor(rng()*(c0 + 1)), sw2 = cand[c0]; cand[c0] = cand[q2]; cand[q2] = sw2; }
      cand = cand.slice(0, P.chains);
      if(cand.length){
        if(!tags) tags = poles.map(function(){ return -1; });
        tags.chain = poles.map(function(){ return false; });
        cand.forEach(function(i3){ tags.chain[i3] = true; tags[i3] = poles[i3][0]; });
        hidden = hidden.filter(function(k){ var q3 = k.split(':'); return !(q3[1] === '0' && tags.chain[+q3[0]]); });
      }
    }
    if(nest){ if(!tags) tags = poles.map(function(){ return -1; }); tags.nest = nest.pole; tags.nestK = nest.k; }
    if(lateN){ if(!tags) tags = poles.map(function(){ return -1; }); for(var lk in late) tags[lk] = late[lk]; }
    return {P:P, poles:poles, frozen:frozen, hidden:hidden, cap:P.cap, ref:ref, optimal:null, faces:facesFor(n, P.types), tags:tags, path:path};
  }

  return {CAP:CAP, params:params, generate:generate, solve:solve, greedy:greedy,
          isSolved:isSolved, legalMoves:legalMoves, clone:clone, mulberry32:mulberry32, placed:placed, tagHome:tagHome, nestClosed:nestClosed, NEST_AT:NEST_AT, gateClosed:gateClosed, capOf:capOf, legalMove:legalMove, LATE:LATE};
})();
