





























(function(){
  'use strict';
  var mulberry32 = window.DetourLogic.mulberry32;

  var DIRS = ['N','E','S','W'];
  var BOX = 0.95, OFF = 0.48, HALF_W = 0.29;
  var LANE_IN = 4.2, LANE_OUT = 3.4;
  var PTS = {car:50, fast:100, bump:40, crash:300, siren:150, yield:100, cross:60};











  var TF = [['bike', 0], ['guard', 2], ['school', 5], ['fire', 9], ['geese', 14], ['long', 20], ['dogs', 28], ['hockey', 39], ['wet', 53], ['group', 72], ['two', 95]];
  var WALK = {guard:{dur:3.6, warn:2.6}, geese:{dur:5.2, warn:2.6}, dogs:{dur:2.4, warn:1.7}, hockey:{dur:2.9, warn:2.4, back:2.2}};
  var STOP_P = -1.5, RED = 3, AMBER = 1.4, SLICK = 0.34, BAND = {c:-0.5, h:0.46};
  var BRAKE_D = 0.09, DECEL = 7, ACCEL = 2.8;
  var PATIENCE = 6;

  var LEN = {bus:1.5, truck:1.25, school:1.5, fire:1.55, long:2.0, bike:0.62};
  function lenOf(kind){ return LEN[kind] || 1.0; }
  function len(car){ return lenOf(car.kind); }

  function gapFor(a, b){ return (lenOf(a) + lenOf(b))/2 + 0.06; }

  function limitRaw(car){ return 0.12 - len(car)/2; }
  function limitOf(car){ return 0.12 - len(car)/2 - (car.slick || 0); }
  function neverStops(kind){ return kind === 'bike' || kind === 'fire'; }
  function isNS(car){ return car.dir === 'N' || car.dir === 'S'; }



  function worldOf(car){
    var a = car.p, d = car.dir;
    if(d === 'N') return {x:-OFF, z:-BOX + a};
    if(d === 'S') return {x: OFF, z: BOX - a};
    if(d === 'W') return {x:-BOX + a, z: OFF};
    return {x: BOX - a, z:-OFF};
  }
  function wide(car){ return car.kind === 'bike' ? 0.17 : HALF_W; }
  function halfX(car){ return isNS(car) ? wide(car) : len(car)/2; }
  function halfZ(car){ return isNS(car) ? len(car)/2 : wide(car); }
  function touching(a, b, grow){
    var wa = worldOf(a), wb = worldOf(b);
    return Math.abs(wa.x - wb.x) < halfX(a) + halfX(b) + grow &&
           Math.abs(wa.z - wb.z) < halfZ(a) + halfZ(b) + grow;
  }

  function velOf(car, moving){
    var v = moving ? car.speed : 0, d = car.dir;
    if(moving && car.kind === 'long' && (car.v || 0) < car.speed*0.6) v = car.speed*0.55;
    return d === 'N' ? {x:0, z:v} : d === 'S' ? {x:0, z:-v} : d === 'W' ? {x:v, z:0} : {x:-v, z:0};
  }


  function timeToTouch(a, aMoving, b, bMoving, horizon, grow){
    var wa = worldOf(a), wb = worldOf(b), va = velOf(a, aMoving), vb = velOf(b, bMoving);
    var lo = 0, hi = horizon;
    function axis(d0, dv, reach){
      if(Math.abs(dv) < 1e-9){ if(Math.abs(d0) >= reach){ lo = 1; hi = 0; } return; }
      var t1 = (-reach - d0)/dv, t2 = (reach - d0)/dv;
      if(t1 > t2){ var t = t1; t1 = t2; t2 = t; }
      lo = Math.max(lo, t1); hi = Math.min(hi, t2);
    }
    axis(wa.x - wb.x, va.x - vb.x, halfX(a) + halfX(b) + grow);
    axis(wa.z - wb.z, va.z - vb.z, halfZ(a) + halfZ(b) + grow);
    return lo < hi ? lo : Infinity;
  }


  function newState(level){
    return {
      cars: level.cars.map(function(c, i){
        return {i:i, dir:c.dir, at:c.at, t0:c.at, col:c.col, kind:c.kind, speed:c.speed, amb:!!c.amb, imp:!!c.imp, wasHeld:false,
                ns:neverStops(c.kind), slick:level.wet ? SLICK : 0, red:0, stopped:false, passed:false, giving:false,
                p:-LANE_IN, held:false, queued:false, state:'pending', bumpT:0, wreckT:0, age:0};
      }),
      cross:(level.cross || []).map(function(x, i){ return {i:i, dir:x.dir, at:x.at, kind:x.kind, back:!!x.back, st:'off', u:0, trip:0, rest:0, hurt:false}; }),
      auto:true, pat:level.pat || 0, wet:!!level.wet, band:BAND, crossed:0, yields:0, passes:0,
      time:0, through:0, resolved:0, score:0, crashes:0, bumps:0, done:false
    };
  }


  function bandOf(S, dir){ var b = (S.bands && S.bands[dir]) || S.band || BAND; return [b.c - b.h, b.c + b.h]; }
  function walking(S, dir){ var x = S.cross, i; if(x) for(i = 0; i < x.length; i++) if(x[i].dir === dir && x[i].st === 'go') return x[i]; return null; }

  function walkIn(S, dir){
    var best = Infinity; (S.cross || []).forEach(function(x){ if(x.dir !== dir) return; if(x.st === 'go') best = 0; else if(x.st === 'wait') best = Math.min(best, Math.max(0, x.at - S.time)); else if(x.st === 'rest') best = Math.min(best, x.rest); }); return best;
  }

  function redIn(S, me){
    var best = Infinity; S.cars.forEach(function(k){ if(k === me || k.kind !== 'school' || k.state !== 'run') return; if(!k.stopped && (k.v || 0) < 0.05 && k.age > 0.2) return;
    if(k.red > 0) best = 0; else if(!k.stopped && !k.held && !k.queued){ var t = (schoolStop(S, k) - k.p)/k.speed; if(t >= 0 && t < AMBER) best = Math.min(best, t); } }); return best;
  }
  function minds(car){ return !car.ns && !car.amb; }
  function stepWalkers(S, dt, ev){
    (S.cross || []).forEach(function(x){
      var W = WALK[x.kind], b = bandOf(S, x.dir);
      if(x.st === 'off'){ if(S.time >= x.at - W.warn){ x.st = 'wait'; if(ev.walkSoon) ev.walkSoon(x); } return; }
      if(x.st === 'rest'){ x.rest -= dt; if(x.rest > 0) return; x.st = 'wait'; }
      if(x.st === 'wait'){
        if(S.time < x.at) return;
        var clear = S.cars.every(function(k){ if(k.state !== 'run' || k.dir !== x.dir) return true; var n = k.p + len(k)/2, t = k.p - len(k)/2; return n < b[0] + (k.v > 0.05 ? -0.02 - 0.22*k.v : 0.05) || t > b[1] + 0.03; });
        if(!clear) return;
        x.st = 'go'; x.u = 0; if(ev.walk) ev.walk(x); return;
      }
      if(x.st === 'go'){
        x.u += dt/W.dur; if(x.u < 1) return;
        x.u = 1; x.trip++;
        if(W.back && x.trip < 2){ x.st = 'rest'; x.rest = W.back; x.back = !x.back; x.at = S.time; return; }
        x.st = 'done'; if(!x.hurt){ S.crossed++; S.score += PTS.cross; } if(ev.walked) ev.walked(x, x.hurt ? 0 : PTS.cross);
      }
    });
  }
  function carAhead(S, car){
    var best = null;
    S.cars.forEach(function(o){
      if(o === car || o.dir !== car.dir || o.state !== 'run') return;
      if(o.p > car.p && (!best || o.p < best.p)) best = o;
    });
    return best;
  }


  function step(S, dt, ev){
    ev = ev || {};
    if(S.done) return;
    S.time += dt;
    var i, j, car, waiting = {}, total = S.cars.length;
    if(S.cross && S.cross.length) stepWalkers(S, dt, ev);
    for(i = 0; i < total; i++){
      car = S.cars[i];
      if(car.bumpT > 0) car.bumpT -= dt;
      if(car.state === 'wreck'){ car.wreckT -= dt; if(car.wreckT <= 0) car.state = 'gone'; continue; }
      if(car.state === 'gone') continue;
      if(car.state === 'pending'){


        if(S.time < car.at || waiting[car.dir]){ waiting[car.dir] = true; continue; }
        var front = carAhead(S, car);
        if(front && front.p - car.p < gapFor(front.kind, car.kind) + 0.3){ waiting[car.dir] = true; continue; }
        car.state = 'run'; car.t0 = S.time; car.age = 0;
      }
      car.age += dt;
      if(car.v == null) car.v = car.speed;
      var v0 = car.v;
      if(car.kind === 'school' && !car.stopped && car.p >= schoolStop(S, car)){ car.stopped = true; car.red = RED; car.held = false; car.go = false;
        if(ev.red) ev.red(car); }
      if(car.red > 0){ car.red -= dt; car.v = Math.max(0, car.v - DECEL*dt); car.p += car.v*dt; car.acc = (car.v - v0)/dt; car.t0 += dt; if(car.red <= 0 && ev.redOff) ev.redOff(car); continue; }

      var wk = S.cross && S.cross.length ? walking(S, car.dir) : null, nose = car.p + len(car)/2, edge = wk ? bandOf(S, car.dir)[0] : 0;
      if(wk && nose <= edge + 0.02 && (car.giving || nose + car.v*(dt + 0.05) > edge - 0.05)){
        if(!car.giving && !car.held && car.v > car.speed*0.4){ wk.hurt = true; S.yields++; S.score = Math.max(0, S.score - PTS.yield); if(ev.yield) ev.yield(car, wk); }
        car.giving = true; car.v = 0; car.acc = (0 - v0)/dt; car.wasHeld = true; continue;
      }
      if(car.giving && !wk) car.giving = false;
      if(!car.ns && !car.go && car.p <= limitRaw(car)){
        var ld = carAhead(S, car), d0 = stopLine(S, car) - car.p, first = !ld || ld.p > limitRaw(ld) || ld.go; car.queued = false; car.cap = null;
        if(ld) d0 = Math.min(d0, ld.p - car.p - gapFor(car.kind, ld.kind) - 0.1);
        if(d0 < -0.01){ car.v = Math.max(0, car.v - DECEL*dt); car.p = Math.min(car.p + car.v*dt, Math.max(car.p, limitRaw(car))); }
        else {
          var vt = d0 <= 0.006 ? 0 : Math.min(car.speed, Math.sqrt(4.4*d0) + 0.03);
          car.v = car.v > vt ? Math.max(vt, car.v - 10*dt) : Math.min(vt, car.v + ACCEL*dt); car.p += Math.min(car.v*dt, Math.max(0, d0));
        }
        if(car.v < car.speed*0.5) car.wasHeld = true; car.acc = (car.v - v0)/dt;
        var h0 = car.held; car.held = first && car.v < 0.06; if(car.held && !h0) car.heldAt = S.time;
        car.waitT = car.held ? (car.waitT || 0) + dt : 0;
        if(car.imp && !wk && car.waitT > IMP){ car.go = true; car.late = true; car.held = false; if(ev.off) ev.off(car); continue; }
        if(car.imp && !car.beep && car.waitT > IMP*.36){ car.beep = 1; if(ev.honk) ev.honk(car); }
        if(S.pat && car.waitT > S.pat && !wk && safeToGo(S, car)){ car.go = true; car.late = true; car.held = false; if(ev.late) ev.late(car); }
        continue;
      }
      if(car.go) car.held = false;
      if(car.held){



        car.wasHeld = true;
        if(car.cap == null){
          car.cap = Math.min(car.p + (S.wet ? 0.5 : BRAKE_D), Math.max(car.p, limitRaw(car)));
          var ah0 = carAhead(S, car);
          if(ah0) car.cap = Math.max(car.p, Math.min(car.cap, ah0.p - gapFor(car.kind, ah0.kind) - 0.08));
        }
        car.v = Math.max(0, car.v - (S.wet ? 2.4 : DECEL)*dt);
        car.p = Math.min(car.p + car.v*dt, car.cap);
        if(car.p >= car.cap) car.v = 0;
        car.acc = (car.v - v0)/dt;
        continue;
      }
      car.cap = null;
      if(car.queued){

        car.wasHeld = true; car.v = 0; car.acc = 0;
        var lead = carAhead(S, car);
        if(lead && (lead.held || lead.queued || lead.giving || lead.red > 0 || lead.p - car.p < gapFor(car.kind, lead.kind) + 0.3)) continue;
        car.queued = false;
      }
      car.v = Math.min(car.speed, car.v + (car.kind === 'long' ? 0.8 : S.wet ? 1.1 : ACCEL)*dt);
      var lf = carAhead(S, car);
      if(lf && (car.ns || lf.ns)){
        var gp = lf.p - car.p - gapFor(car.kind, lf.kind) - 0.1;
        if(gp < 0.7){ car.v = Math.min(car.v, Math.max(0, (lf.v || 0) + Math.max(0, gp)*2)); if(car.v < car.speed*0.3) car.wasHeld = true; }
      }
      if(true){
        var la = carAhead(S, car);
        if(la && (la.held || la.queued || la.giving || la.red > 0 || la.v < 0.05)){
          var room2 = la.p - car.p - gapFor(car.kind, la.kind) - 0.1;
          if(room2 < 0.7) car.v = Math.min(car.v, Math.max(0, room2/0.7)*car.speed);
          if(room2 < 0.04){ car.v = 0; car.queued = true; car.acc = 0; continue; }
        }
      }
      car.acc = (car.v - v0)/dt;
      var was = car.p; car.p += car.v*dt;
      if(was <= limitRaw(car) && car.p > limitRaw(car) && !car.passed && minds(car) && redIn(S, car) === 0){
        car.passed = true; S.passes++; S.score = Math.max(0, S.score - PTS.yield); if(ev.pass) ev.pass(car);
      }
      var ahead = carAhead(S, car);
      if(ahead){
        var need = gapFor(car.kind, ahead.kind);
        if(ahead.p - car.p < need){
          car.p = ahead.p - need - 0.08; car.v = 0;
          car.queued = true; car.bumpT = 0.5; ahead.bumpT = 0.3;
          S.bumps++; S.score = Math.max(0, S.score - PTS.bump);
          if(ev.bump) ev.bump(car);
        }
      }
      if(car.p > LANE_OUT){
        car.state = 'gone'; car.outT = S.time; S.through++; S.resolved++;
        var free = (LANE_IN + LANE_OUT)/car.speed, waited = Math.max(0, (S.time - car.t0) - free);
        var pts = PTS.car + Math.round(PTS.fast*Math.max(0, Math.min(1, 1 - waited/PATIENCE))/5)*5;

        if((car.amb || car.kind === 'fire') && !car.wasHeld){ pts += PTS.siren; if(ev.siren) ev.siren(car); }
        S.score += pts;
        if(ev.through) ev.through(car, pts);
      }
    }
    for(i = 0; i < total; i++){
      if(S.cars[i].state !== 'run') continue;
      for(j = i + 1; j < total; j++){
        var a = S.cars[i], b = S.cars[j];
        if(b.state !== 'run' || a.state !== 'run' || isNS(a) === isNS(b)) continue;
        var soft = a.kind === 'bike' || b.kind === 'bike';
        if(touching(a, b, soft ? 0.05 : -0.04)){
          a.state = b.state = 'wreck'; a.wreckT = b.wreckT = 0.7; a.soft = b.soft = soft;
          S.crashes++; S.resolved += 2; S.score = Math.max(0, S.score - PTS.crash);
          if(ev.crash) ev.crash(a, b, soft);
        } else if(ev.near && touching(a, b, 0.3)) ev.near();
      }
    }
    if(S.crashes >= 3 || S.resolved >= total) S.done = true;
  }


  function schoolStop(S, car){ return Math.min(STOP_P, stopLine(S, car) - 0.06); }
  function stopLine(S, car){ return bandOf(S, car.dir)[0] - 0.05 - len(car)/2; }

  function nextOf(S, dir){ var best = null; S.cars.forEach(function(k){ if(k.state === 'run' && k.dir === dir && !k.ns && !k.go && k.p <= limitRaw(k) && (!best || k.p > best.p)) best = k; }); return best; }



  function paceOf(S, car){ var v = car.speed; S.cars.forEach(function(o){ if(o !== car && o.dir === car.dir && o.state === 'run' && o.p > car.p && o.speed < v) v = o.speed; }); return v; }
  function timeTo(S, car, dp, from, pace){
    if(dp <= 0) return 0; var vm = pace || car.speed, v = car.ns ? vm : Math.min(vm, car.v == null ? vm : car.v), a = car.kind === 'long' ? 0.8 : S.wet ? 1.1 : ACCEL;
    var t1 = (vm - v)/a, d1 = (v + vm)/2*t1; return (from || 0) + (dp <= d1 ? (Math.sqrt(v*v + 2*a*dp) - v)/a : t1 + (dp - d1)/vm);
  }
  function laneAt(dir){ return dir === 'N' ? -OFF : dir === 'S' ? OFF : dir === 'W' ? OFF : -OFF; }
  function overLane(S, car, q, m, from){
    var c = car.dir === 'N' || car.dir === 'W' ? q + BOX : BOX - q, r = len(car)/2 + HALF_W + 0.06;
    if(car.p > c + r) return null; return [timeTo(S, car, c - r - car.p, from) - m, timeTo(S, car, c + r - car.p, from, paceOf(S, car)) + m];
  }
  function safeToGo(S, car, extra){
    var m = extra == null ? 0.12 : extra, i, o, A, B, d;
    if(car.red > 0 || (car.kind === 'school' && !car.stopped)) return false;
    var tl = timeTo(S, car, limitRaw(car) - car.p); if(minds(car) && redIn(S, car) < tl + 0.25) return false;
    if(S.cross && S.cross.length){ var tb = timeTo(S, car, bandOf(S, car.dir)[0] - car.p - len(car)/2); if(walkIn(S, car.dir) < tb + 0.35) return false; }
    for(i = 0; i < S.cars.length; i++){
      o = S.cars[i]; if(o === car || isNS(o) === isNS(car) || o.state === 'gone' || o.state === 'wreck') continue;
      if(o.state === 'pending'){ if(!o.ns || o.at > S.time + 5) continue; d = Math.max(0, o.at - S.time); }
      else { if(!o.ns && !o.go && o.p <= limitRaw(o)) continue; d = o.red > 0 ? o.red : o.kind === 'school' && !o.stopped ? RED + 0.4 : 0; }
      A = overLane(S, car, laneAt(o.dir), m); B = overLane(S, o, laneAt(car.dir), m, d);
      if(A && B && A[0] < B[1] && B[0] < A[1]) return false;
    }
    return true;
  }




  function canBrake(car){ return car.state === 'run' && !car.ns && !(car.red > 0) && (car.held || car.p <= limitOf(car)); }
  var POLICIES = {
    idle: function(){},

    serial: function(S){
      var run = S.cars.filter(function(k){ return k.state === 'run'; }), first = run[0];
      run.forEach(function(k){ if(canBrake(k)) k.held = k !== first; });
    },

    careful: function(S, o){
      o = o || {};
      var react = o.react || 0.12, H = 4;
      var run = S.cars.filter(function(k){ return k.state === 'run'; });
      run.sort(function(a, b){ return (b.p - limitOf(b)) - (a.p - limitOf(a)); });
      var moving = run.filter(function(k){ return k.ns; });
      run.forEach(function(k){
        if(!canBrake(k)){ if(!k.ns) moving.push(k); return; }
        var hold = false, room = (limitOf(k) - k.p)/k.speed;
        var ahead = carAhead(S, k);
        if(ahead && (ahead.held || ahead.queued || ahead.giving || ahead.red > 0 || ahead.state !== 'run')){
          var gap = ahead.p - k.p - gapFor(ahead.kind, k.kind);
          if(gap/k.speed < react + 0.05) hold = true;
        }
        if(!hold && S.cross && S.cross.length){
          var wi = walkIn(S, k.dir), rz = (bandOf(S, k.dir)[0] - 0.12 - len(k)/2 - k.p)/k.speed;
          if(wi < Infinity && rz > -0.1/k.speed && rz < react + 0.25 + (k.slick ? 0.3 : 0) && wi < rz + 0.35) hold = true;
        }
        if(!hold && minds(k) && room < react + 0.25 && redIn(S, k) <= room + 0.12) hold = true;
        if(!hold && room < react + 0.25){
          for(var m = 0; m < run.length && !hold; m++){
            var o2 = run[m];
            if(o2 === k || isNS(o2) === isNS(k)) continue;
            var oMoving = moving.indexOf(o2) >= 0;
            if(timeToTouch(k, true, o2, oMoving, H, 0.06) < H) hold = true;
          }
        }
        k.held = hold;
        if(!hold) moving.push(k);
      });
    }
  };

  POLICIES.human = function(S){
    S.__look = (S.__look || 0) - 1;
    if(S.__look > 0) return;
    S.__look = 12;
    POLICIES.careful(S, {react:0.42});
  };


  POLICIES.casual = function(S){
    S.__look = (S.__look || 0) - 1;
    if(S.__look > 0) return;
    S.__look = 15;
    var keep = S.cars.map(function(k){ return k.held; });
    POLICIES.careful(S, {react:0.7});
    S.__rng = S.__rng || mulberry32(77 + S.cars.length);
    S.cars.forEach(function(k, i){
      if(k.held !== keep[i] && S.__rng() < 0.12) k.held = keep[i];
    });
  };


  function hurryOf(S, d){ var k = nextOf(S, d); return k && k.imp ? 1 + (k.waitT || 0) : 0; }
  POLICIES.officer = function(S, o){
    S.__k = (S.__k || 0) - 1; if(S.__k > 0) return; S.__k = 3;
    DIRS.slice().sort(function(a, b){ return hurryOf(S, b) - hurryOf(S, a); }).forEach(function(d){
      var k = nextOf(S, d); if(!k || k.p < stopLine(S, k) - o.early || !safeToGo(S, k)){ if(k) k.seen = 0; return; }
      k.seen = (k.seen || 0) + 0.1; if(k.seen >= o.react){ k.go = true; k.held = false; }
    });
  };
  var good = function(S){ POLICIES.officer(S, {react:0.15, early:1.3}); }, usual = function(S){ POLICIES.officer(S, {react:0.55, early:0.4}); }, slow = function(S){ POLICIES.officer(S, {react:1.3, early:0.05}); };
  function simulate(level, policy, dt){
    var S = newState(level), guard = 0, pol = POLICIES[policy] || policy;
    dt = dt || 1/30;
    while(!S.done && guard++ < 30*240){ pol(S); step(S, dt); }
    return S;
  }




  var HONK = 3, IMP = 5.2;
  function feats(n){
    if(n < TF[0][1]) return [];
    if(n === HONK || n === HONK + 1) return ['honk'];
    var i, open = []; for(i = 0; i < TF.length; i++){ if(n === TF[i][1] || n === TF[i][1] + 1) return [TF[i][0]]; if(n > TF[i][1]) open.push(TF[i][0]); }
    var r = mulberry32(90001 + n*37), many = n % 9 === 4 || n < 30 ? 1 : n < 66 ? 2 : r() < 0.4 ? 3 : 2, out = [], guard = 0;
    while(out.length < many && guard++ < 60){
      var k = open[Math.min(open.length - 1, Math.floor(Math.pow(r(), 0.72)*open.length))];
      if(out.indexOf(k) >= 0) continue;
      if((WALK[k] || k === 'two') && out.some(function(o){ return WALK[o] || o === 'two'; })) continue;
      if((k === 'two' && out.some(function(o){ return o !== 'long'; })) || (out.indexOf('two') >= 0 && k !== 'long')) continue;
      if((k === 'group' && out.indexOf('bike') >= 0) || (k === 'bike' && out.indexOf('group') >= 0)) continue;
      if((k === 'two' || k === 'wet' || k === 'school') && out.some(function(o){ return o === 'two' || o === 'wet' || o === 'school'; })) continue;
      out.push(k);
    }
    if(n > 6 && n % 4 === 3 && n !== 139 && out.indexOf('two') < 0 && out.indexOf('wet') < 0 && !TF.some(function(q){ return n === q[1] || n === q[1] + 1; })) out.push('honk');
    return out;
  }



  var START = {96:4, 98:1};
  function generate(n){
    if(n < TF[0][1] && !(typeof window !== 'undefined' && window.__salt)) return build(n, 0);
    var best = null, bestV = -1, s;
    for(s = 0; s < 7; s++){
      var L = build(n, (s + (START[n] || 0)) % 7 + ((typeof window !== 'undefined' && window.__salt) || 0) % 9973*7), v = 0;
      if(L.check.carefulCrashes === 0) v += 8; if(L.check.idle < L.goal.pass) v += 4; if(L.check.slow >= L.goal.pass && L.check.slowCrashes < 3) v += 4; if(L.check.careful >= L.goal.three) v += 2;
      if(v > bestV){ bestV = v; best = L; } if(v >= 18) break;
    }
    best.check.rolls = s + 1; best.check.v = bestV; return best;
  }
  function build(n, salt){
    var rng = mulberry32(5100 + n*911 + salt*7717);
    var hard = n > 0 && n % 5 === 0;
 var count = n < 1 ? 8 + n*2 : n < 2 ? 11 : Math.min(15 + n, 30);
    var speed = n < 1 ? 0.85 : Math.min(0.9 + n*0.028, 1.45);

    var F = feats(n), has = {}; F.forEach(function(k){ has[k] = true; });
    if(n >= 13) count += Math.min(5, Math.floor((n - 13)/18));
    var gapMin = n < 1 ? 2.4 : Math.max(1.6 - n*0.05, 0.6);
    var gapMax = n < 1 ? 3.4 : Math.max(2.8 - n*0.07, 1.1);
    if(hard){ gapMin *= 0.82; gapMax *= 0.82; }
    var lanes = n < 3 ? 2 : n < 7 ? 3 : 4;
    var dirs = n < 3 ? ['N','E'] : n < 7 ? ['N','E','S'] : DIRS.slice();

    var FR = mulberry32(88001 + n*389 + salt*131), axisNS = FR() < 0.5, walks = F.filter(function(k){ return WALK[k]; }), wDirs = [];
    if(has.two){ walks = ['guard', 'geese', 'dogs', 'hockey']; walks.splice(Math.floor(FR()*4), 1); walks.splice(Math.floor(FR()*3), 1); wDirs = ['E', 'S']; dirs = ['E', 'S']; lanes = 2; }
    else if(walks.length){ wDirs = [FR() < 0.5 ? 'E' : 'S']; dirs = wDirs[0] === 'E' ? ['N', 'E', 'S'] : ['E', 'S', 'W']; lanes = 3; }

    var list = [], t = 0.9, i;
    for(i = 0; i < count; i++){
      var d = dirs[Math.floor(rng()*dirs.length)];
      var kr = rng(), kind = kr < 0.2 ? 'bus' : kr < 0.36 ? 'truck' : 'car';
      list.push({dir:d, at:t, col:Math.floor(rng()*9), kind:kind, speed:speed});
      t += gapMin + rng()*(gapMax - gapMin);
    }

    var nAmb = n < 1 ? 0 : n < 9 ? 1 : 2, pool = [];
    list.forEach(function(c, k){ if(k >= 3 && c.kind === 'car') pool.push(c); });
    for(var a = 0; a < nAmb && pool.length; a++) pool.splice(Math.floor(rng()*pool.length), 1)[0].amb = true;

    function turn(kind, howMany, first, apart){

      var last = -99, never = neverStops(kind) && !walks.length, c2 = list.filter(function(c, k){ return k >= first && !c.amb && (c.kind === 'car' || c.kind === 'truck') && wDirs.indexOf(c.dir) < 0 && (!never || (c.dir === 'N' || c.dir === 'S') === axisNS); }), done = 0;
      if(has.two) c2 = list.filter(function(c, k){ return k >= first && !c.amb && c.kind === 'car'; });
      var stepN = Math.max(1, Math.floor(c2.length/(howMany + 0.5))), at0 = Math.floor(FR()*stepN);
      for(var q = at0; q < c2.length && done < howMany; q += stepN){ if(c2[q].at - last < (apart || 0)) continue; c2[q].kind = kind; last = c2[q].at; done++; }
    }
    if(has.bike) turn('bike', n < 1 ? 1 : n < 15 ? 2 : 3, 2, 4);
    if(has.honk){ var hp = list.filter(function(c, k){ return k >= 2 && !c.amb && c.kind === 'car' && wDirs.indexOf(c.dir) < 0; }), hn = n < 6 ? 2 : n < 40 ? 3 : 4, hs = Math.max(1, Math.floor(hp.length/hn)); for(i = 0; i < hn && i*hs < hp.length; i++) hp[i*hs].imp = 1; }
    if(has.school) turn('school', n < 37 ? 1 : n < 70 ? 2 : 3, 4, 8);
    if(has.fire) turn('fire', n < 44 ? 1 : 2, 4, 8);
    if(has.long) turn('long', n < 59 ? 2 : 4, 1, 3);
    if(has.group) turn('bike', n < 91 ? 1 : 2, 3, 9);
    if(has.group) list.filter(function(c){ return c.kind === 'bike'; }).forEach(function(c){ c.lead = 1; for(var q = 1; q < 3; q++) list.push({dir:c.dir, at:c.at + q*0.01, col:c.col + q, kind:'bike', speed:speed, pal:1}); });
    list.forEach(function(c){ if(c.kind === 'bike') c.speed = Math.round(speed*66)/100; else if(c.kind === 'fire') c.speed = Math.round(Math.min(1.62, speed*1.2)*100)/100; else if(c.kind === 'long') c.speed = Math.round(speed*92)/100; });
    function space(){
      var last = {};
      list.sort(function(a, b){ return a.at - b.at; });
      list.forEach(function(c){
        var prev = last[c.dir];
        if(prev){
          var need = (gapFor(prev.kind, c.kind) + (c.pal ? 0.2 : 0.55))/Math.min(speed, prev.speed || speed);
          if(c.at - prev.at < need) c.at = prev.at + need;
        }
        c.at = Math.round(c.at*100)/100;
        last[c.dir] = c;
      });
    }
    space();
    count = list.length;
    var level = {P:{hard:hard}, cars:list, pat:n < 1 ? 0 : Math.max(9, 16 - n*0.2), safe:n < 1, lanes:lanes, speed:speed, target:count, dirs:dirs, rules:F, wet:!!has.wet, cross:[]};

    function plan(){
      if(!walks.length) return;
      var end = list[list.length - 1].at, trips = n < 25 ? 2 : 3, r = mulberry32(4401 + n*17), out = [], q;
      if(has.two) trips = 4;
      for(q = 0; q < trips; q++) out.push({dir:wDirs[q % wDirs.length], kind:walks[q % walks.length], at:Math.round((4.2 + (end - 5)*(q + 0.15 + r()*0.45)/trips)*100)/100, back:r() < 0.5});
      level.cross = out;
    }
    plan();
    var maxPts = count*(PTS.car + PTS.fast) + list.filter(function(c){ return c.amb || c.kind === 'fire'; }).length*PTS.siren + level.cross.length*PTS.cross;



    var dur = list.length ? list[list.length - 1].at : 1, want = Math.min(0.53 + 0.028*(n - 3), 0.86)*(n >= 7 && n <= 9 ? 0.94 : 1);
    if(n >= 13) want += Math.min(0.08, (n - 13)*0.0009);
    if(F.length) want *= has.two ? 0.72 : walks.length ? 0.84 : has.school ? 0.86 : has.wet ? 0.86 : 0.94;
    if(n >= 3 && list.length/dur > want){
      var k = (list.length/dur)/want; list.forEach(function(c){ c.at = Math.round(c.at*k*100)/100; }); space(); plan();
    }
    var idle = simulate(level, 'idle'), best = simulate(level, good), late = simulate(level, slow);



    var mid = simulate(level, usual), t10 = function(v){ return Math.max(50, Math.round(v/10)*10); };
    level.goal = {three:t10(best.score*0.93), two:t10(Math.min(mid.score*0.97, best.score*0.84)), pass:t10(Math.min(late.score*0.86, mid.score*0.8, best.score*0.7))};
    if(level.goal.two <= level.goal.pass) level.goal.two = level.goal.pass + 40; if(level.goal.three <= level.goal.two) level.goal.three = level.goal.two + 40;
    level.maxPts = maxPts;
    level.check = {idle:idle.score, idleCrashes:idle.crashes, careful:best.score, carefulCrashes:best.crashes, slow:late.score, slowCrashes:late.crashes, usual:mid.score, time:Math.round(mid.time)};
    return level;
  }

  window.TrafficLogic = {nextOf:nextOf, safeToGo:safeToGo, stopLine:stopLine, officers:{good:good, usual:usual, slow:slow}, 
    generate:generate, simulate:simulate, step:step, newState:newState, POLICIES:POLICIES,
    worldOf:worldOf, touching:touching, timeToTouch:timeToTouch, carAhead:carAhead,
    lenOf:lenOf, gapFor:gapFor, limitOf:limitOf, isNS:isNS, bandOf:bandOf, walkIn:walkIn, walking:walking, redIn:redIn, minds:minds, feats:feats, TF:TF, IMP:IMP, WALK:WALK, AMBER:AMBER, STOP_P:STOP_P,
    DIRS:DIRS, BOX:BOX, LANE_IN:LANE_IN, LANE_OUT:LANE_OUT, PTS:PTS
  };
})();
