










(function(){
  'use strict';
  var mulberry32 = window.DetourLogic.mulberry32;
  var LANE_W = 2.0, HALF = 0.42;
  var BODY = 1.9, CROUCH = 0.8;
  var JUMP_V = 9.5, GRAV = 22, DROP_V = -18;
  var SLIDE_T = 0.8, LANE_T = 0.18;
  var LEN = {barrier:0.5, cones:0.9, snowbank:1.6, wall:0.5, sign:0.4, banner:0.5,
             car:4.3, van:5.0, truck:6.0, bus:11.5, plow:4.6};
  var TOP = {barrier:1.0, cones:0.75, snowbank:0.9, wall:1.0};
  var UNDER = 1.05;






  function params(n, endless){
    if(endless) return {n:0, endless:true, len:Infinity, v0:9, v1:17.5, gapT:1.7, gapEnd:0.98, mix:0.5, long:0.25, on:0.2, power:0, hearts:3};
    var T = [null,
      {len:460, v0:9, v1:11, gapT:1.75, mix:0.1, long:0.1, on:0, power:1},
      {len:660, v0:10, v1:12.6, gapT:1.45, mix:0.38, long:0.22, on:0.12, power:2},
      {len:860, v0:11, v1:14, gapT:1.26, mix:0.55, long:0.26, on:0.2, power:2}];
    var P = T[Math.min(n, 3)], o = {};
    for(var k in P) o[k] = P[k];
    if(n > 3){
      var e = n - 3;
      o.len = 860 + e*80; o.v0 = Math.min(13, 11 + e*0.4); o.v1 = Math.min(17, 14 + e*0.5);
      o.gapT = Math.max(1.02, 1.26 - e*0.05); o.mix = Math.min(0.75, 0.55 + e*0.04); o.on = Math.min(0.3, 0.2 + e*0.02);
    }
    o.n = n; o.hearts = 3; o.endless = false;
    return o;
  }
  function speedAt(P, d){
    if(P.endless) return P.v0 + (P.v1 - P.v0)*(1 - Math.exp(-d/2200));
    return P.v0 + (P.v1 - P.v0)*Math.min(1, Math.max(0, d)/P.len);
  }
  function gapAt(P, d){
    if(P.endless) return P.gapEnd + (P.gapT - P.gapEnd)*Math.exp(-d/1500);
    return P.gapT;
  }



  var BASIC = [['B--', 5], ['-B-', 4], ['BB-', 4], ['B-B', 3], ['LLL', 2.2], ['HHH', 2], ['L--', 1.2], ['-H-', 1.2], ['L-L', 1]];
  var MIXED = [['BLB', 2], ['BHB', 2], ['BBL', 2], ['BBH', 2], ['LBH', 1.5], ['HLH', 1], ['LHL', 1], ['LLB', 1.2], ['HHB', 1.2], ['BL-', 1.4], ['H-B', 1.2]];
  function pick(list, rng){
    var tot = 0, i; for(i = 0; i < list.length; i++) tot += list[i][1];
    var r = rng()*tot;
    for(i = 0; i < list.length; i++){ r -= list[i][1]; if(r <= 0) return list[i][0]; }
    return list[list.length - 1][0];
  }
  function mirror(s){ return s.split('').reverse().join(''); }



  function track(n, o){
    o = o || {};
    var P = params(n, !!o.endless), rng = mulberry32(o.seed != null ? o.seed : 9001 + n*7333);
    var T = {P:P, rows:[], obs:[], coins:[], powers:[], finish:P.len, made:0};
    var z = 0, prev = null, reach = [0, 1, 2], busy = [-1e9, -1e9, -1e9], lastPow = 0, powLeft = P.power;
    var cid = 0;
    var LOWV = o.winter ? [['snowbank', 3], ['barrier', 2], ['cones', 1.5]] : [['barrier', 3], ['cones', 2]];
    var BLOCKV = o.winter ? [['car', 3], ['van', 2], ['plow', 1.4]] : [['car', 3], ['van', 2], ['truck', 0.8]];

    function addRow(z0, pat, tut){
      var row = {z:z0, lanes:pat.split(''), obs:[], tut:tut || null, end:z0};
      var c3 = pat === 'LLL' || pat === 'HHH';
      for(var l = 0; l < 3; l++){
        var ch = row.lanes[l], ob = null;
        if(c3 && l !== 1) continue;
        if(ch === 'L') ob = {need:'low', kind:c3 ? 'wall' : pick(LOWV, rng)};
        else if(ch === 'H') ob = {need:'high', kind:c3 ? 'banner' : 'sign'};
        else if(ch === 'B'){
          var kind = pick(BLOCKV, rng), on = 0;
          if(l !== 1 && rng() < P.long){ kind = rng() < 0.6 ? 'bus' : 'truck'; }
          else if(pat.split('B').length === 2 && rng() < P.on){
            var onV = 5 + rng()*2.5, onK = rng() < 0.7 ? 'car' : 'van';


            if(l === 0){ on = onV; kind = onK; }
          }
          ob = {need:'block', kind:kind, on:on};
        }
        if(!ob) continue;
        ob.lane = l; ob.z = z0; ob.len = LEN[ob.kind]; ob.hit = false; ob.id = T.made++;
        ob.top = ob.need === 'low' ? TOP[ob.kind] : 0;
        ob.hue = Math.floor(rng()*12);
        if(c3) ob.span = 3;
        row.obs.push(ob); T.obs.push(ob);
        if(ob.need === 'block' && !ob.on) busy[l] = Math.max(busy[l], z0 + ob.len);
        row.end = Math.max(row.end, z0 + ob.len);
      }
      T.rows.push(row);
      return row;
    }


    function reachable(z0, lanes, from, v){
      var out = [];
      for(var s = 0; s < 3; s++){
        if(lanes[s] === 'B' || lanes[s] === 'X') continue;
        for(var i = 0; i < from.length; i++){
          var p = from[i], shift = Math.abs(s - p), start = prev ? prev.z + 0.6 : 0;
          if(prev){
            prev.obs.forEach(function(ob){ if(ob.lane === p) start = Math.max(start, ob.z + ob.len); });
          }
          var lo = Math.min(s, p), hi = Math.max(s, p), ok = true;
          for(var m = lo; m <= hi; m++){
            if(m === p) continue;
            if(busy[m] > start) start = busy[m] + 0.5;
          }
          var need = v*(0.42 + 0.2*shift) + (shift ? 1.2 : 0);
          if(lanes[s] !== '-' && prev && prev.lanes[p] !== '-' && prev.lanes[p] !== lanes[s]) need += v*0.12;
          if(ok && z0 - start >= need){ out.push(s); break; }
        }
      }
      return out;
    }
    function coinsBetween(a, b, lane, overRow){

      for(var cz = Math.max(a, b - 5*2.8); cz < b; cz += 2.8) T.coins.push({id:cid++, z:cz, lane:lane, x:(lane - 1)*LANE_W, y:0.75, got:false});
      if(!overRow) return;
      var ob = overRow.obs.filter(function(q){ return q.lane === lane; })[0];
      var ch = overRow.lanes[lane];
      if(ch === 'L'){
        [-3.6, -1.8, 0, 1.8, 3.6].forEach(function(dz, i){
          T.coins.push({id:cid++, z:overRow.z + (ob ? ob.len/2 : 0) + dz, lane:lane, x:(lane - 1)*LANE_W, y:[1.2, 2.0, 2.4, 2.0, 1.2][i], got:false});
        });
      } else if(ch === 'H'){
        [-1.2, 0, 1.2].forEach(function(dz){ T.coins.push({id:cid++, z:overRow.z + dz, lane:lane, x:(lane - 1)*LANE_W, y:0.45, got:false}); });
      }
    }

    function next(){
      var v = speedAt(P, z), gap = v*gapAt(P, z)*(0.9 + rng()*0.25);
      var z0 = prev ? prev.z + gap : 42, tries = 0, pat, lanes, r;

      if(n === 1 && !P.endless && T.rows.length < 3){
        var tut = [['-B-', 'swipe'], ['LLL', 'jump'], ['HHH', 'slide']][T.rows.length];
        z0 = 42 + T.rows.length*36;
        var row0 = addRow(z0, tut[0], tut[1]);
        reach = reachable(z0, row0.lanes, reach, v); if(!reach.length) reach = [0, 2];
        if(T.rows.length === 1) coinsBetween(14, z0 - 4, 1, null);
        prev = row0; z = z0; return row0;
      }
      do {
        var mixed = rng() < (P.endless ? Math.min(0.62, P.mix*Math.min(1, z/900)) : P.mix);
        pat = pick(mixed ? MIXED : BASIC, rng); if(rng() < 0.5) pat = mirror(pat);
        lanes = pat.split('');
        for(var l = 0; l < 3; l++) if(busy[l] > z0 - 1){ lanes[l] = 'X'; }

        var newPat = lanes.map(function(c){ return c === 'X' ? '-' : c; }).join('');
        r = reachable(z0, lanes, reach, v);
        if(!r.length){ z0 += v*0.25; }
      } while(!r.length && ++tries < 24);
      if(!r.length){ lanes = ['-', '-', '-']; newPat = '---'; r = [0, 1, 2]; }
      var row = addRow(z0, newPat);
      row.lanes = lanes;
      reach = r;

      if(prev && rng() < 0.5){
        var lane = reach[Math.floor(rng()*reach.length)];
        var from = prev.end + 3;
        prev.obs.forEach(function(ob){ if(ob.lane === lane) from = Math.max(from, ob.z + ob.len + 3); });
        if(busy[lane] > from && busy[lane] < z0) from = busy[lane] + 2;
        coinsBetween(from, z0 - 4, lane, row);
      }
      if(prev && (powLeft > 0 || P.endless) && z0 - lastPow > (P.endless ? 420 : P.len/(P.power + 1)) && z0 > 120){
        var pl = reach[Math.floor(rng()*reach.length)], pz = (prev.end + z0)/2;
        if(busy[pl] < pz - 2){
          T.powers.push({id:cid++, z:pz, lane:pl, x:(pl - 1)*LANE_W, kind:rng() < 0.5 ? 'hat' : 'magnet', got:false});
          lastPow = z0; powLeft--;
        }
      }
      prev = row; z = z0;
      return row;
    }
    T.more = function(upTo){
      while(z < upTo){
        if(!P.endless && z > P.len - 34 - speedAt(P, z)*gapAt(P, z)) break;
        next();
      }
    };
    T.trim = function(d){
      var cut = d - 40;
      T.rows = T.rows.filter(function(r){ return r.end > cut; });
      T.obs = T.obs.filter(function(q){ return q.z + q.len > cut || (q.on && q.z > cut - 40); });
      T.coins = T.coins.filter(function(c){ return c.z > cut; });
      T.powers = T.powers.filter(function(p){ return p.z > cut; });
    };
    T.more(P.endless ? 260 : P.len);
    return T;
  }



  function obZ(ob, d, v){
    if(!ob.on) return ob.z;
    return ob.z + Math.max(-60, (ob.z - d))*(ob.on/Math.max(4, v));
  }


  function newRun(n, o){
    o = o || {};
    var T = track(n, o);
    return {T:T, P:T.P, d:0, v:T.P.v0, lane:1, from:1, x:0, y:0, vy:0, slideT:0, wantSlide:false,
            hearts:T.P.hearts, hits:0, inv:0, slow:1, shield:false, magnetT:0, coins:0, bumpT:0,
            time:0, over:null, finishT:-1, revived:0, events:[]};
  }
  function act(S, dir){
    if(S.over) return false;
    if(dir === 1 || dir === 3){
      var to = S.lane + (dir === 1 ? 1 : -1);
      if(to < 0 || to > 2){ S.bumpT = 0.25; S.events.push({t:'edge'}); return false; }
      S.from = S.lane; S.lane = to; return true;
    }
    if(dir === 0){
      if(S.y > 0.02) return false;
      S.slideT = 0; S.vy = JUMP_V; S.y = 0.001; S.events.push({t:'jump'}); return true;
    }
    if(dir === 2){
      if(S.y > 0.02){ S.vy = Math.min(S.vy, DROP_V); S.wantSlide = true; return true; }
      S.slideT = SLIDE_T; S.events.push({t:'slide'}); return true;
    }
    return false;
  }
  function height(S){ return S.slideT > 0 ? CROUCH : BODY; }

  function touches(S, ob, oz){
    var cx = (ob.lane - 1)*LANE_W;
    if(ob.span) cx = 0;
    var halfW = ob.span ? LANE_W*1.5 - 0.1 : 0.82;
    if(Math.abs(S.x - cx) > halfW + HALF - 0.08) return false;
    if(S.d + HALF < oz || S.d - HALF > oz + ob.len) return false;
    if(ob.need === 'low') return S.y < ob.top - 0.12;
    if(ob.need === 'high') return S.y + height(S) > UNDER;
    return true;
  }
  function step(S, dt){
    var T = S.T, P = S.P;
    S.events.length = 0;
    if(S.over) return S.events;
    S.time += dt;
    if(S.finishT >= 0){
      S.finishT += dt; S.v *= Math.pow(0.25, dt); S.d += S.v*dt;
      if(S.finishT > 1.1) S.over = 'won';
      return S.events;
    }
    S.slow = Math.min(1, S.slow + dt*0.45);
    S.v = speedAt(P, S.d)*S.slow;
    var d0 = S.d;
    S.d += S.v*dt;
    if(P.endless){ T.more(S.d + 260); if(Math.floor(S.d/50) !== Math.floor(d0/50)) T.trim(S.d); }


    var tx = (S.lane - 1)*LANE_W;
    if(S.ltx !== tx){ S.ltx = tx; S.lx0 = S.x; S.lt = 0; }
    if(S.x !== tx){
      S.lt += dt;
      var lu = Math.min(1, S.lt/LANE_T);
      S.x = lu >= 1 ? tx : S.lx0 + (tx - S.lx0)*(1 - Math.pow(1 - lu, 3));
    }

    if(S.y > 0 || S.vy > 0){
      S.vy -= GRAV*dt; S.y += S.vy*dt;
      if(S.y <= 0){ S.y = 0; S.vy = 0; S.events.push({t:'land'}); if(S.wantSlide){ S.wantSlide = false; S.slideT = SLIDE_T; S.events.push({t:'slide'}); } }
    }
    if(S.slideT > 0) S.slideT = Math.max(0, S.slideT - dt);
    if(S.inv > 0) S.inv = Math.max(0, S.inv - dt);
    if(S.bumpT > 0) S.bumpT = Math.max(0, S.bumpT - dt);
    if(S.magnetT > 0) S.magnetT = Math.max(0, S.magnetT - dt);


    for(var i = 0; i < T.obs.length; i++){
      var ob = T.obs[i];
      if(ob.hit) continue;
      var oz = obZ(ob, S.d, S.v);
      if(oz > S.d + 3 || oz + ob.len < S.d - 3) continue;
      if(!touches(S, ob, oz)) continue;
      var front = d0 + HALF <= obZ(ob, d0, S.v) + 0.25;
      if(!front && S.x !== tx && ob.lane === S.lane){

        S.lane = S.from; S.bumpT = 0.3; S.events.push({t:'bump', ob:ob});
        continue;
      }
      if(S.inv > 0) continue;
      ob.hit = true;
      if(S.shield){ S.shield = false; S.inv = 0.6; S.events.push({t:'shield', ob:ob}); continue; }
      S.hearts--; S.hits++; S.inv = 1.5; S.slow = 0.45; S.slideT = 0;
      S.events.push({t:'hit', ob:ob});
      if(S.hearts <= 0){ S.over = 'lost'; return S.events; }
    }

    var py = S.y + height(S)*0.5;
    for(var c = 0; c < T.coins.length; c++){
      var co = T.coins[c];
      if(co.got) continue;
      var dz = co.z - S.d;
      if(dz > 20) continue;
      if(S.magnetT > 0 && dz < 14 && dz > -1){
        var f = Math.min(1, dt*9);
        co.x += (S.x - co.x)*f; co.y += (py - co.y)*f; co.z -= Math.min(dz + 0.5, S.v*0.5*dt);
        co.mag = true;
      }
      if(Math.abs(dz) < 0.9 && Math.abs(co.x - S.x) < 0.95 && Math.abs(co.y - py) < 1.25){
        co.got = true; S.coins++; S.events.push({t:'coin', c:co});
      }
    }
    for(var p = 0; p < T.powers.length; p++){
      var pw = T.powers[p];
      if(pw.got || Math.abs(pw.z - S.d) > 1.0 || Math.abs(pw.x - S.x) > 1.0 || S.y > 1.8) continue;
      pw.got = true;
      if(pw.kind === 'hat') S.shield = true; else S.magnetT = 9;
      S.events.push({t:'power', p:pw});
    }
    if(!P.endless && S.d >= T.finish && S.finishT < 0){ S.finishT = 0; S.events.push({t:'finish'}); }
    return S.events;
  }


  function revive(S){
    S.over = null; S.hearts = 1; S.inv = 2.2; S.slow = 0.5; S.revived++; S.y = 0; S.vy = 0; S.slideT = 0;
    S.x = (S.lane - 1)*LANE_W;
    S.T.obs.forEach(function(ob){ var oz = obZ(ob, S.d, S.v); if(oz < S.d + 14 && oz + ob.len > S.d - 2) ob.hit = true; });
  }
  function stars(S){ return S.revived ? 1 : Math.max(1, 3 - S.hits); }





  function bot(S){
    if(S.over || S.finishT >= 0) return -1;
    var T = S.T, pz = S.d, v = S.v;
    var rows = T.rows.filter(function(r){ return r.end > pz - HALF; });
    if(!rows.length) return -1;
    var r0 = rows[0], r1 = rows[1];
    function okLane(r, l){ return r.lanes[l] !== 'B' && r.lanes[l] !== 'X'; }
    function blockedAt(l, a, b){
      for(var i = 0; i < T.obs.length; i++){
        var ob = T.obs[i]; if(ob.hit || ob.lane !== l || ob.need !== 'block') continue;
        var oz = obZ(ob, pz, v);
        if(oz < b && oz + ob.len > a) return true;
      }
      return false;
    }


    var cur = S.lane, best = -1, bs = 1e9;
    var target = r0.z - pz < -0.2 && r1 ? r1 : r0;
    for(var l = 0; l < 3; l++){
      if(!okLane(target, l)) continue;
      var sc = Math.abs(l - cur)*2;
      var nx = rows[rows.indexOf(target) + 1];
      if(nx){ var m = 9; for(var q = 0; q < 3; q++) if(okLane(nx, q)) m = Math.min(m, Math.abs(q - l)); sc += m*0.7; }
      if(target.lanes[l] !== '-') sc += 0.4;
      if(sc < bs){ bs = sc; best = l; }
    }
    if(best >= 0 && best !== cur && S.x === (cur - 1)*LANE_W){
      var nb = cur + (best > cur ? 1 : -1);
      if(!blockedAt(nb, pz - HALF - 0.6, pz + HALF + v*0.18 + 0.6)) return best > cur ? 1 : 3;
    }

    for(var i = 0; i < T.obs.length; i++){
      var ob = T.obs[i];
      if(ob.hit) continue;
      var inLane = ob.span ? true : ob.lane === S.lane;
      if(!inLane) continue;
      var dz = obZ(ob, pz, v) - (pz + HALF);
      if(dz < -ob.len || dz > v*0.6) continue;
      if(ob.need === 'low' && S.y === 0 && dz < v*0.2 + 0.3 && dz > -0.2) return 0;
      if(ob.need === 'high' && S.slideT < 0.25 && dz < v*0.14 + 0.5) return 2;
    }
    return -1;
  }

  window.RunLogic = {params:params, track:track, newRun:newRun, act:act, step:step, revive:revive, stars:stars,
                     bot:bot, obZ:obZ, speedAt:speedAt, height:height, LANE_W:LANE_W, BODY:BODY, CROUCH:CROUCH, UNDER:UNDER, LEN:LEN};
})();
