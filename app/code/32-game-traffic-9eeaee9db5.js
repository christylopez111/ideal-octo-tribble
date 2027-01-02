











(function(){
  'use strict';
  var C = window.Core, TL = window.TrafficLogic;

  var BOX = TL.BOX;
  function lenOf(car){ return TL.lenOf(car.kind); }
  var worldOf = TL.worldOf;
  function headingOf(d){
    return d === 'N' ? -Math.PI/2 : d === 'S' ? Math.PI/2 : d === 'W' ? 0 : Math.PI;
  }

  function create(level, n, api){
    var goal = level.goal, maxPts = level.maxPts;
    var S = TL.newState(level);
    S.over = false; S.parts = []; S.floats = []; S.shakeT = 0; S.nearMiss = 0; S.pulse = 0; S.endT = -1; S.slowT = 0;


    var ease = api.ease || 0, learn = api.firstTime || (ease > 0 && !api.soft) || n <= 1, SAFE = n < 1;
    if(ease) S.cars.forEach(function(c){ c.speed *= ease >= 2 ? 0.75 : 0.87; });
    S.lesson = api.firstTime ? 1 : 0;
    var lessonCar = null, frozen = false;





    var guideOn = n <= 3 || (ease > 0 && !api.soft && n <= 7), guideWords = n <= 2 || (ease > 1 && n <= 7), guide = null, guideT = 0;
    var EARLY = n <= 3 ? 2.2 : n <= 8 ? 0.9 : 0, STARCOST = n >= 2;
    var G = null, flakes = C.makeSnow(22), view3d = null;



    var TA = window.TrafficArt, art = null, artId = TA ? TA.sceneFor(window.Places && window.Places.current(), api.stop || n) : null, artWait = false;




    var artFail = false, artHeld = 0, artTold = false, artTried = [];
    if(SAFE) S.pat = 0;


    function artPending(){ return !!(TA && artId && !art); }
    function nextPainting(){
      artTried.push(artId);
      var ids = Object.keys(TA.SCENES), sn = C.seasonId ? C.seasonId() : '';
      var left = ids.filter(function(id){ return artTried.indexOf(id) < 0; });
      left.sort(function(a, b){ return ((TA.SCENES[b].season === sn) - (TA.SCENES[a].season === sn)) || ((!!TA.SCENES[b].vw) - (!!TA.SCENES[a].vw)); });
      if(!left.length) return false;
      artId = left[0]; artWait = false; artFail = false; artHeld = 0;
      return true;
    }

    function tellFallback(){
      if(artTold || art || !TA || !artId) return;
      artTold = true;
      var w = (TA.why || []).slice(-2).join(' / ') || (TA.state ? TA.state(artId) : '');
      if(window.__detourLog) try{ window.__detourLog('jx', {id:artId, why:w}); }catch(e){}
      if(window.__detourLog) window.__detourLog('jxart', {why:String(w).slice(0, 80)});
    }
    var inst = {
      status:'play', result:null, lose:null, tip:null,
      boosters:['allstop'].concat(n >= 6 ? ['slowmo'] : []), subtitle:null, showHud:true,
      twist:null
    };


    var sirens = S.cars.filter(function(c){ return c.amb; }); if(n >= 9 && sirens.length > 1) sirens[1].cop = true;
    inst.twist = sirens.length ? (sirens[1] && sirens[1].cop && (C.save.seenTwist || {}).amb ? 'cop' : 'amb') : null;


    function layout(g){
      G = g;
      G.top = Math.min(96, g.H*0.12); G.top += C.cutTop || 0;
      G.bottomPad = 40;
      G.cx = g.W/2;
      G.cy = G.top + (g.H - G.top - G.bottomPad)/2;
      G.unit = Math.min(g.W*0.175, (g.H - G.top - G.bottomPad)*0.105);
      G.box = G.unit*BOX;
      art = null;
      if(TA && artId){
        if(TA.ready(artId)){ try { art = TA.view(artId, {worldOf:worldOf, lenOf:lenOf}); art.layout(G); G.unit = art.unit(); S.bands = art.bands(); }
          catch(e){ art = null; if(TA.note) TA.note('view ' + artId + ': ' + (e && e.message)); if(nextPainting()){ layout(G); return; } artFail = true; } }
        else if(!artWait){
          artWait = true;

          TA.load(artId, function(ok){
            if(!ok && !nextPainting()) artFail = true;
            if(G && !S.over){ layout(G); if(api.repaint) api.repaint(); }
          });
        }
      }
      if(view3d){ view3d.dispose(); view3d = null; }
      if(!art && artFail) tellFallback();
    }
    function use3d(){ return !art && view3d && window.Kit3D.available(); }

    function posOf(car){
      if(art) return art.posOf(car);
      var w = worldOf(car);
      if(use3d()) return view3d.project(w.x, w.z);
      return {x:G.cx + w.x*G.unit, y:G.cy + w.z*G.unit};
    }


    function reachable(car){
      var p = posOf(car), m = G.unit*0.25;
      return p.x > m && p.x < G.W - m && p.y > G.top + m && p.y < G.H - m;
    }


    function floatAt(car, txt, bad){
      var p = posOf(car);
      S.floats.push({x:p.x, y:p.y, t:0, txt:txt, bad:bad});
    }
    function burst(car, n2, cols){
      var p = posOf(car), k;
      C.fx.burst(p.x, p.y, Math.min(9, Math.max(3, Math.round(n2*0.6))), 'mix');
      for(k = 0; k < n2; k++){
        var ang = Math.random()*Math.PI*2, sp = 60 + Math.random()*200;
        S.parts.push({x:p.x, y:p.y, vx:Math.cos(ang)*sp, vy:Math.sin(ang)*sp - 100,
                      t:0, life:0.6 + Math.random()*0.5, c:cols[k % cols.length]});
      }
    }
    var EV = {
      bump:function(car){
        S.shakeT = 0.18; floatAt(car, '-' + TL.PTS.bump, true);
        burst(car, 8, ['#ffd34d', '#ffffff']);
        C.sfx.bump(); C.haptic(25); api.refresh();
      },
      through:function(car, pts){
        S.pulse = 0.35; floatAt(car, '+' + pts, false);
        api.coins(2); C.sfx.coin(); api.refresh();
      },
      crash:function(a, b, soft){
        if(soft){ S.shakeT = 0.2; floatAt(a, '-' + TL.PTS.crash, true); burst(a, 8, ['#ffffff', '#e9e2d6']); C.sfx.bell(); if(C.sfx.honk) C.sfx.honk(); C.haptic([20, 30, 20]); lostStar(); api.refresh(); return; }
        S.shakeT = 0.45; floatAt(a, '-' + TL.PTS.crash, true);
        burst(a, 24, ['#ffd34d', '#ff6b1a', '#ffffff']);
        (C.sfx.crash || C.sfx.lose)(); C.haptic([30, 40, 60]); lostStar(); api.refresh();
      },
      near:function(){ S.nearMiss = 0.4; var tNear = performance.now(); if(C.snd && tNear - (S.skidT || 0) > 1500){ S.skidT = tNear; C.snd('skid*', .3); } },

      yield:function(car){ floatAt(car, '-' + TL.PTS.yield, true); if(C.sfx.honk) C.sfx.honk(); C.haptic([20, 30, 20]); S.shakeT = 0.12; api.refresh(); },
      pass:function(car){ floatAt(car, '-' + TL.PTS.yield, true); C.sfx.bump(); C.haptic(25); api.refresh(); },
      walkSoon:function(x){ (x.kind === 'geese' ? C.sfx.goose : x.kind === 'guard' ? C.sfx.whistle : C.sfx.tap)(); },
      walk:function(x){ if(x.kind === 'geese') C.sfx.goose(); },
      walked:function(x, pts){
        if(!pts || !art) return; var p = art.walkTop(x);
        S.floats.push({x:C.clamp(p.x, 60, G.W - 60), y:p.y, t:0, txt:C.t('trThanks').replace('{n}', pts), bad:false}); C.fx.burst(p.x, p.y, 5, 'mix'); C.sfx.star ? C.sfx.star(1) : C.sfx.coin(); S.pulse = 0.35; api.refresh();
      },
      red:function(car){ C.sfx.clear(); C.haptic(14); },
      honk:function(car){ if(C.snd) C.snd('horn*', .34); C.haptic(14); },
      off:function(car){ if(C.snd) C.snd('horn*', .42, 1.08); C.haptic([18, 30, 18]); floatAt(car, C.t('trOff'), true); },
      late:function(car){ if(C.sfx.honk) C.sfx.honk(); C.haptic(12); floatAt(car, C.t('jxHonk'), true); },
      siren:function(car){
        floatAt(car, C.t('sirenBonus'), false); burst(car, 16, ['#e03b30', '#2f6fe0', '#ffffff']);
        api.coins(5); C.sfx.clear(); C.haptic(20);
      }
    };

    function update(dt){
      C.stepSnow(flakes, dt, G.W, G.H);
      if(artPending()){
        artHeld += dt;
        if(artHeld > 10 && !artFail && TA && TA.state && TA.state(artId) === 'loading' && artTried.indexOf(artId) < 0 && nextPainting()){ layout(G); if(api.repaint) api.repaint(); }
        return;
      }
      if(S.slowT > 0){ S.slowT -= dt; if(S.slowT <= 0){ S.slowT = 0; api.refresh(); } dt *= 0.5; }
      stepFx(dt);
      if(S.shakeT > 0) S.shakeT -= dt;
      if(S.pulse > 0) S.pulse -= dt;
      if(S.nearMiss > 0) S.nearMiss -= dt;
      if(S.over) return;
      if(S.lesson === 1 && !S.done){
        if(!frozen) S.cars.some(function(car){ if(!car.held || !TL.safeToGo(S, car)) return false; frozen = true; lessonCar = car; return true; });
        else if(!lessonCar || lessonCar.go){ frozen = false; S.lesson = 0; }
      }
      if(S.helpT > 0){ S.helpT -= dt; TL.officers.good(S); if(S.helpT <= 0){ S.helpT = 0; api.refresh(); } }
      if(!S.done && !frozen) TL.step(S, dt, EV);
      watchStall(dt);
      if(guideOn && !S.done){ guideT -= dt; if(guideT <= 0){ guideT = 0.12; guide = advise(); } } else guide = null;
      S.cars.forEach(function(car){
        if((car.amb || car.kind === 'fire') && car.state === 'run' && !car.sirenOn){ car.sirenOn = true; C.sfx.siren(); }
        if(car.held && !car.go){ if(!car.popped){ car.popped = 1; var nowP = performance.now(); if(C.snd && !S.done && !S.over && nowP - (S.popT || 0) > 400){ S.popT = nowP; C.snd('ui_pop', 0.10, 1.2); } } } else car.popped = 0;
        if(car.kind === 'bike' && car.state === 'run' && !car.sirenOn && car.p > -3){ car.sirenOn = true; C.sfx.bell(); }
        if(S.wet && car.held && car.v > 0.25 && !C.save.calm && Math.random() < dt*26){ var sp = posOf(car); S.parts.push({x:sp.x + (Math.random() - 0.5)*G.unit*0.6, y:sp.y + G.unit*0.3, vx:(Math.random() - 0.5)*60, vy:-40 - Math.random()*50, t:0, life:0.45, c:'#dfeaf5'}); }
      });
      if(S.done){

        if(S.endT < 0){
          var willWin = S.crashes < 3 && (S.score >= goal.pass*(ease >= 2 ? 0.7 : ease >= 1 ? 0.85 : 1) || n <= 1);
          S.endT = S.crashes >= 3 ? 0.8 : willWin ? 1.35 : 0.55;
          if(willWin){ S.winT = 0; if(C.sfx.honk) C.sfx.honk(); C.haptic(12); }
        }
        if(S.winT >= 0){

          var w0 = S.winT; S.winT += dt;
          [0.02, 0.3, 0.58].forEach(function(tt, k){
            if(w0 <= tt && S.winT > tt){ C.fx.burst(G.W*(0.5 + (k - 1)*0.24), G.H*(k === 1 ? 0.36 : 0.44), 8, 'mix'); if(C.sfx.star) C.sfx.star(k); }
          });
        }
        S.endT -= dt;
        if(S.endT <= 0) finish();
      }
    }


    function watchStall(dt){
      var moving = false, wait = false;
      S.cars.forEach(function(k){ if(k.state !== 'run') return; if(k.held) wait = wait || TL.safeToGo(S, k); else if(k.go || k.ns || k.red > 0 || k.giving || k.v > 0.1) moving = true; });
      if(wait && !moving && !S.done) S.stallT = (S.stallT || 0) + dt;
      else S.stallT = 0;
    }

    function advise(){
      var best = null; TL.DIRS.forEach(function(d){ var k = TL.nextOf(S, d); if(!k || !reachable(k) || k.p < TL.stopLine(S, k) - 0.35 || !TL.safeToGo(S, k)) return; if(!best || (k.waitT || 0) > (best.waitT || 0)) best = k; });
      return best ? {car:best, act:'go'} : null;
    }
    function stepFx(dt){
      var i;
      for(i = S.parts.length - 1; i >= 0; i--){
        var p = S.parts[i];
        p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 420*dt;
        if(p.t > p.life) S.parts.splice(i, 1);
      }
      for(i = S.floats.length - 1; i >= 0; i--){
        S.floats[i].t += dt;
        if(S.floats[i].t > 1.0) S.floats.splice(i, 1);
      }
      S.cars.forEach(function(car){
        if(S.done && car.state === 'wreck'){ car.wreckT -= dt; if(car.wreckT <= 0) car.state = 'gone'; }
      });
    }
    function finish(){
      S.over = true;
      if(S.crashes >= 3){
        inst.status = 'lost';
        inst.lose = {title:C.t('crashTitle'), sub:C.t('crashSub'), undo:false};
      } else if(S.score >= goal.pass*(ease >= 2 ? 0.7 : ease >= 1 ? 0.85 : 1) || n <= 1){
        inst.status = 'won';
        var st0 = S.score >= goal.three ? 3 : S.score >= goal.two ? 2 : 1; if(STARCOST) st0 = Math.max(1, Math.min(st0, 3 - S.crashes));
        inst.result = {stars:st0, coins:S.through*2};
      } else {
        inst.status = 'lost';
        inst.lose = {title:C.t('needPts'),
                     sub:C.t('needPtsSub').replace('{n}', goal.pass).replace('{s}', S.score), undo:false};
      }
      api.refresh();
    }


    inst.touch = function(x, y){
      if(artPending() || S.over) return null; var best = null, bd = G.unit*1.5; S.cars.forEach(function(q){ if(q.state !== 'run' || !reachable(q)) return; var p = posOf(q), d = Math.hypot(p.x - x, p.y - y); if(d < bd){ bd = d; best = q; } });
      if(!best || best.ns || best.red > 0) return best ? 'c' + best.i : null; var q = TL.nextOf(S, best.dir); return 'c' + (q && reachable(q) ? q : best).i;
    };
    function down(x, y){
      if(artPending()) return;
      if(S.over) return;
      var best = null, bd = 1e9;
      S.cars.forEach(function(car){
        if(car.state !== 'run' || !reachable(car)) return;
        var p = posOf(car), d = Math.hypot(p.x - x, p.y - y);
        if(d < bd){ bd = d; best = car; }
      });
      if(!best || bd > G.unit*1.5) return;
      if(best.ns){ api.toast(C.t(best.kind === 'bike' ? 'trNoStop_bike' : 'trNoStop_fire')); (best.kind === 'bike' ? C.sfx.bell : C.sfx.bump)(); return; }
      if(best.red > 0){ api.toast(C.t('trRedTap')); C.sfx.bump(); return; }
      if(best.giving) return;
      var car = TL.nextOf(S, best.dir);
      if(!car || !reachable(car)){ if(best.go && best.p <= TL.limitOf(best) && !S.lesson){ best.go = false; C.sfx.dropTone ? C.sfx.dropTone() : C.sfx.tap(); C.haptic(8); } return; }
      if(SAFE && !TL.safeToGo(S, car)){ car.bumpT = 0.25; api.toast(C.t('trWait')); C.sfx.bump(); C.haptic(12); return; }
      car.go = true; car.held = false; S.waves = (S.waves || 0) + 1;
      var big = car.kind === 'bus' || car.kind === 'school' || car.kind === 'long', mid = car.kind === 'truck' || car.kind === 'fire', nowE = performance.now();
      C.sfx.lift(); C.haptic(big ? 16 : mid ? 12 : 8); if(C.sfx.whistle && S.waves % 4 === 1) C.sfx.whistle();
      if(C.snd && !car.amb && car.kind !== 'bike' && nowE - (S.engT || 0) > 280){ S.engT = nowE; C.snd(big ? 'bus_go' : mid ? 'truck' : 'car_go', big ? 0.34 : mid ? 0.3 : 0.28, big ? 1 : mid ? 1 : 0.94 + ((car.i | 0) % 5)*0.035, 0.06); if(art && art.season === 'winter') C.snd('roll*', .22, 1, .08); }
      if(S.lesson === 1){ S.lesson = 0; frozen = false; if(!C.save.seenTut.trLook){ C.save.seenTut.trLook = 1; setTimeout(function(){ if(!S.over) api.toast(C.t('trLook')); }, 900); } }
      api.refresh();
    }
    function booster(id){
      if(artPending()) return false;
      if(id === 'slowmo'){
        if(S.over || S.slowT > 0 || !C.pw.pay(api, 'slowmo')) return false;
        S.slowT = 10; C.sfx.clear(); C.haptic && C.haptic([8, 40, 8]); api.refresh(); return true;
      }
      if(id !== 'allstop' || S.over || S.helpT > 0) return false;
      if(!api.spend(C.COST.allstop)) return false;
      S.helpT = 8; if(C.sfx.whistle) C.sfx.whistle();
      C.sfx.clear(); api.refresh();
      return true;
    }
    function boosterState(id){
      if(id === 'slowmo') return C.pw.state('slowmo', S.over || S.slowT > 0, S.slowT > 0);
      return {disabled:S.over || S.helpT > 0, on:S.helpT > 0, cost:C.COST.allstop};
    }
    function hud(){
      if(learn) return {main:S.through + ' / ' + S.cars.length, sub:C.t('carsThrough')};
      return {main:S.score + ' / ' + goal.pass, sub:C.t('pts')};
    }


    function paintStatic(c){
      var W = G.W, H = G.H, u = G.unit, box = G.box, sn = C.season();
      var sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, sn.sky[1]); sky.addColorStop(1, sn.sky[2]);
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      if(art){ art.paintBg(c); return; }
      if(artPending()) return;
      if(use3d()) return;
      c.fillStyle = sn.ground; c.fillRect(0, 0, W, H);
      var cols = ['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f'];
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q, qi){
        var k;
        for(k = 0; k < 2; k++){
          var sw = u*1.6, sh = u*(1.5 + ((qi + k) % 3)*0.4);
          var sx = G.cx + q[0]*(box + u*0.5 + k*sw*1.1) - (q[0] > 0 ? 0 : sw);
          var sy = G.cy + q[1]*(box + u*0.5) - (q[1] > 0 ? 0 : sh);
          c.fillStyle = cols[(qi*2 + k) % cols.length];
          C.rrect(c, sx, sy, sw, sh, 4); c.fill();
          c.fillStyle = sn.snowRoof ? '#f8fcff' : 'rgba(0,0,0,.2)';
          C.rrect(c, sx - 2, sy - 4, sw + 4, 6, 2); c.fill();
        }
      });
      c.fillStyle = '#5c687a';
      c.fillRect(G.cx - box, 0, box*2, H); c.fillRect(0, G.cy - box, W, box*2);
      c.save(); c.setLineDash([u*0.34, u*0.3]); c.strokeStyle = '#f6c945'; c.lineWidth = 3;
      c.beginPath();
      c.moveTo(G.cx, 0); c.lineTo(G.cx, G.cy - box); c.moveTo(G.cx, G.cy + box); c.lineTo(G.cx, H);
      c.moveTo(0, G.cy); c.lineTo(G.cx - box, G.cy); c.moveTo(G.cx + box, G.cy); c.lineTo(W, G.cy);
      c.stroke(); c.restore();
    }
    function drawFlatCar(c, car){
      var col = C.COLORS[car.col % C.COLORS.length], p = posOf(car), u = G.unit;
      var len = u*lenOf(car), wd = u*0.56, r = u*0.16, dep = wd*0.3;
      var ang = -headingOf(car.dir) + (car.state === 'wreck' ? (0.7 - car.wreckT)*9 : 0);
      c.save(); c.translate(p.x, p.y + dep); c.rotate(ang);
      C.rrect(c, -len/2, -wd/2, len, wd, r); c.fillStyle = col.d; c.fill(); c.restore();
      c.save(); c.translate(p.x, p.y); c.rotate(ang);
      C.rrect(c, -len/2, -wd/2, len, wd, r); c.fillStyle = car.bumpT > 0 ? '#ffffff' : car.amb ? '#f6f8fb' : col.c; c.fill();
      if(car.amb){ c.fillStyle = '#e03b30'; c.fillRect(-len*0.4, -wd*0.08, len*0.62, wd*0.16); c.fillRect(-len*0.17, -wd*0.32, wd*0.16, wd*0.64); }
      c.fillStyle = 'rgba(26,38,56,.86)';
      C.rrect(c, len*0.1, -wd*0.36, len*0.24, wd*0.72, r*0.5); c.fill();
      c.restore();
      if(car.held){
        c.strokeStyle = 'rgba(255,59,48,.9)'; c.lineWidth = 3;
        c.beginPath(); c.arc(p.x, p.y, u*0.72, 0, Math.PI*2); c.stroke();
      }
    }



    var RED = '255,58,44', BLUE = '70,140,255', LAMPS = {
      amb:[[[.314, .347, RED, 0], [.381, .4, RED, 0], [.45, .452, RED, 1], [.519, .504, RED, 1]], [[.082, .424, RED, 0], [.294, .613, RED, 1]]],
      police:[[[.43, .17, RED, 0], [.48, .225, RED, 0], [.535, .277, BLUE, 1], [.585, .33, BLUE, 1]], [[.415, .135, BLUE, 0], [.46, .195, BLUE, 0], [.52, .25, RED, 1], [.57, .31, RED, 1]]],
      fire:[[[.16, .425, BLUE, 0], [.215, .475, BLUE, 0], [.315, .53, BLUE, 1], [.375, .58, BLUE, 1]], [[.085, .415, BLUE, 0], [.14, .46, BLUE, 0], [.23, .52, BLUE, 1], [.285, .565, BLUE, 1]]]};
    function drawSirens(c){
      S.cars.forEach(function(car){
        if(!(car.amb || car.kind === 'fire') || car.state !== 'run') return;
        var beat = (S.time*2.6 + car.i*.37) % 1, side = beat < .5 ? 0 : 1, lit = C.save.calm ? .7 : .45 + .55*Math.sin((beat % .5)*2*Math.PI);
        if(!art || !art.spotOn){ var w = worldOf(car), p = use3d() ? view3d.project(w.x, w.z, 0.85) : {x:G.cx + w.x*G.unit, y:G.cy + w.z*G.unit - G.unit*0.3}; glow(p.x + (side ? 6 : -6), p.y, 5, side ? BLUE : RED, lit); return; }
        var set = LAMPS[car.cop ? 'police' : car.amb ? 'amb' : 'fire'];
        set[car.dir === 'S' || car.dir === 'E' ? 1 : 0].forEach(function(l){ if(l[3] !== side) return; var q = art.spotOn(car, l[0], l[1]); if(q.a > 0) glow(q.x, q.y, Math.max(1.6, q.w*.021), l[2], lit*q.a); });
      });
      function glow(x, y, r, col, al){
        c.save(); c.globalAlpha *= al; var g = c.createRadialGradient(x, y, 0, x, y, r*6.5); g.addColorStop(0, 'rgba(' + col + ',.8)'); g.addColorStop(.35, 'rgba(' + col + ',.34)'); g.addColorStop(1, 'rgba(' + col + ',0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r*6.5, 0, 6.283); c.fill(); c.fillStyle = col === RED ? '#ffd9cf' : '#e2efff'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.restore();
      }
    }


    var HL = {};
    function drawHoldLines(c){
      if(!art || !art.holdLine) return;
      var dirs = level.dirs || TL.DIRS, now = S.time, dtl = Math.min(0.1, Math.max(0, now - (HL.t || now))); HL.t = now;
      dirs.forEach(function(d){
        var wi = TL.walkIn(S, d), x = null; S.cross.forEach(function(q){ if(q.dir === d && (q.st === 'go' || q.st === 'wait' || q.st === 'rest')) x = q; });
        var ri = TL.redIn(S, null), walkOn = x && wi < 2.8, on = walkOn || ri < TL.AMBER;
        var tone = walkOn ? (wi === 0 ? 1 : 0) : ri === 0 ? 1 : 0;
        if(window.__holdTest){ on = true; tone = window.__holdTest > 1 ? 1 : 0; walkOn = false; }
        HL[d] = C.clamp((HL[d] || 0) + (on ? dtl*5 : -dtl*4), 0, 1); if(on) HL['w' + d] = [walkOn, tone];
        if(HL[d] <= 0 || !HL['w' + d]) return;
        art.holdLine(c, d, HL['w' + d][0] ? TL.bandOf(S, d)[0] - 0.17 : 0.12, HL['w' + d][1], HL[d], HL['w' + d][1] ? 0.86 + 0.14*Math.sin(now*7) : 0.6 + 0.4*Math.sin(now*9));
      });
    }
    function drawSchool(c){
      S.cars.forEach(function(car){
        if(car.kind !== 'school' || car.state !== 'run') return;
        var t2 = (TL.STOP_P - car.p)/car.speed, amber = !car.stopped && t2 >= 0 && t2 < TL.AMBER, red = car.red > 0; if(!amber && !red) return;
        var p = posOf(car), top = art ? art.topOf(car, 0) : {x:p.x, y:p.y - G.unit*0.5}, h = (p.y - top.y)*2, back = car.dir === 'S' || car.dir === 'E', w = h*(back ? 400/336 : 400/365), m = car.dir === 'W' || car.dir === 'E' ? -1 : 1, on = Math.floor(S.time*5) % 2;
        (back ? [[0.087, 0.54], [0.233, 0.67]] : [[0.21, 0.50], [0.34, 0.63]]).forEach(function(q, i){
          var x = p.x + m*(q[0] - 0.5)*w, y = top.y + q[1]*h, lit = i === on, r = Math.max(2.4, w*0.026), col = red ? '#ff3527' : '#ffb21a';
          if(lit){ var g = c.createRadialGradient(x, y, 0, x, y, r*4.2); g.addColorStop(0, red ? 'rgba(255,60,40,.75)' : 'rgba(255,180,40,.7)'); g.addColorStop(1, 'rgba(255,90,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r*4.2, 0, 6.283); c.fill(); }
          c.fillStyle = lit ? col : '#8a3328'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
        });
        if(red){
          var k = Math.min(1, (3 - car.red)/0.3, car.red/0.25), sx = p.x + m*(back ? -0.45 : 0.07)*w, sy = p.y + (back ? -0.06 : 0.16)*h, r2 = Math.max(8, h*0.15);
          c.save(); c.translate(sx, sy); c.scale(Math.max(0.05, k), 1); C.softShade(c, 0, 3, r2, r2, .32); var arm = C.uiImg('tr_stop'); if(arm) c.drawImage(arm, -r2*1.12, -r2*1.12, r2*2.24, r2*2.24); else { C.shapePath(c, 'octagon', 0, 0, r2); c.fillStyle = '#e0665c'; c.fill(); } c.restore();
        }
      });
    }

    function drawWalkBadge(c){
      if(!art || !art.walkTop) return;
      S.cross.forEach(function(x){
        if(x.st !== 'wait') return; var p = art.walkTop(x), left = Math.max(0, x.at - S.time), full = TL.WALK[x.kind].warn, f = x.trip ? 1 : C.clamp(1 - left/full, 0, 1), r = Math.max(10, G.unit*0.2), y = Math.max(G.top + 18, p.y - r*1.7 - Math.abs(Math.sin(S.time*5))*3);
        c.save(); c.translate(C.clamp(p.x, r + 6, G.W - r - 6), y); C.clayBall(c, 0, 0, r, '#f7efe2'); c.lineCap = 'round'; c.lineWidth = Math.max(2.5, r*0.24); c.strokeStyle = 'rgba(90,60,50,.18)'; c.beginPath(); c.arc(0, 0, r*0.8, 0, 6.283); c.stroke();
        c.strokeStyle = f > 0.75 ? '#e5352b' : '#f0a020'; c.beginPath(); c.arc(0, 0, r*0.8, -Math.PI/2, -Math.PI/2 + Math.PI*2*f); c.stroke();
        c.fillStyle = '#5b3a30'; C.rrect(c, -r*0.11, -r*0.46, r*0.22, r*0.56, r*0.1); c.fill(); c.beginPath(); c.arc(0, r*0.34, r*0.13, 0, 6.283); c.fill(); c.restore();
      });
    }

    var drops = null;
    function drawWet(c){
      if(!S.wet) return; var winter = art && art.season === 'winter', i, t = S.time;
      c.fillStyle = winter ? 'rgba(196,222,246,.13)' : 'rgba(92,120,160,.16)'; c.fillRect(0, G.top, G.W, G.H - G.top); if(C.save.calm) return;
      if(!drops){ drops = []; for(i = 0; i < 46; i++) drops.push([Math.random(), Math.random(), 0.7 + Math.random()*0.6]); }
      if(winter){ c.fillStyle = 'rgba(255,255,255,.85)'; drops.forEach(function(d){ var y = ((d[1] + t*0.16*d[2]) % 1)*G.H, x = ((d[0] + Math.sin(t*0.7 + d[1]*9)*0.03 + 1) % 1)*G.W; c.beginPath(); c.arc(x, y, 1.3 + d[2]*1.3, 0, 6.283); c.fill(); }); return; }
      c.strokeStyle = 'rgba(226,238,252,.5)'; c.lineCap = 'round'; c.lineWidth = 1.6; c.beginPath();
      drops.forEach(function(d){ var y = ((d[1] + t*1.25*d[2]) % 1)*(G.H + 30) - 15, x = ((d[0] - y/G.H*0.12 + 1) % 1)*G.W; c.moveTo(x, y); c.lineTo(x - 3.2, y + 13*d[2]); }); c.stroke();
    }

    function drawStopSigns(c){
      S.cars.forEach(function(car){
        if(car.state !== 'run') return;

        var nowS = performance.now()/1000, dts = car._st == null ? 0 : Math.max(0, Math.min(0.1, nowS - car._st)); car._st = nowS; car._sg = (car._sg || 0) + ((car.held ? 1 : 0) - (car._sg || 0))*Math.min(1, dts*(car.held ? 16 : 11));
        if(car._sg < 0.03) return;
        var w = worldOf(car), p = art ? art.topOf(car, 0.3) : use3d() ? view3d.project(w.x, w.z, 1.15) : {x:G.cx + w.x*G.unit, y:G.cy + w.z*G.unit - G.unit*0.7};
        var r = Math.max(9, G.unit*0.2), bob = Math.sin(S.time*6 + car.i)*1.5;
        var left = S.pat ? Math.max(0, 1 - (car.waitT || 0)/S.pat) : 1, hurry = left < 0.3 && !S.lesson && !frozen;
        if(hurry) bob += Math.sin(S.time*40)*1.6;
        if(car.imp && !S.lesson){
          var hk = C.uiImg('tr_honk'), il = Math.max(0, 1 - (car.waitT || 0)/TL.IMP), ur = 1 - il, hr = r*(2.15 + .55*ur), ht = Math.max(0, Math.sin(S.time*(5 + 11*ur))); 
          c.save(); c.translate(p.x + (ur > .55 ? Math.sin(S.time*38)*1.8*ur : 0), p.y - r*.9); if(car._sg < 0.97){ c.globalAlpha *= Math.min(1, car._sg*1.6); } c.scale(1 + .09*ht*ur + .02*ht, 1 + .07*ht*ur);
          if(!frozen){ C.clayArc(c, 0, 0, hr*1.12, 0, Math.PI*2, '#fff6e2', Math.max(3, r*0.3)); if(il > .02) C.clayArc(c, 0, 0, hr*1.12, -Math.PI/2, -Math.PI/2 + Math.PI*2*il, il < .35 ? '#e5352b' : il < .65 ? '#f0a020' : '#3fb556', Math.max(2, r*0.2)); }
          if(hk){ C.softShade(c, hr*.08, hr*.14, hr*.85, hr*.66, .3); var hw = hr*1.9, hh = hw*hk.height/hk.width; c.drawImage(hk, -hw/2, -hh/2, hw, hh); }
          c.restore(); return;
        }
        c.save(); c.translate(p.x, p.y + bob); if(car._sg < 0.97){ c.globalAlpha *= Math.min(1, car._sg*1.6); c.scale(0.6 + 0.4*car._sg, 0.6 + 0.4*car._sg); }
        if(S.pat && left < 0.7 && !S.lesson && !frozen){
          C.clayArc(c, 0, 0, r*1.45, 0, Math.PI*2, '#fff6e2', Math.max(3, r*0.3));
          if(left > 0.02) C.clayArc(c, 0, 0, r*1.45, -Math.PI/2, -Math.PI/2 + Math.PI*2*left, hurry ? '#e5352b' : left < 0.6 ? '#f0a020' : '#3fb556', Math.max(2, r*0.2));
        }
        var stp = C.uiImg('tr_stop');
        if(stp){ C.softShade(c, 0, r*0.16, r*1.0, r*0.9, .3); c.drawImage(stp, -r*1.14, -r*1.14, r*2.28, r*2.28); }
        else if(C.clayDisc(c, 0, 0, r*1.1, '#e5352b')){ if(!C.clayPill3(c, -r*0.56, -r*0.19, r*1.12, r*0.38, '#fff6e2', {noShadow:true})){ c.fillStyle = '#fff6e2'; C.rrect(c, -r*0.55, -r*0.17, r*1.1, r*0.34, r*0.12); c.fill(); } }
        else { C.softShade(c, 0, 3, r, r, .34);
        C.shapePath(c, 'octagon', 0, 0, r); c.fillStyle = '#e5352b'; c.fill();
        c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke();
        c.fillStyle = '#ffffff'; c.fillRect(-r*0.55, -r*0.17, r*1.1, r*0.34); }
        c.restore();
      });
    }

    function drawGuide(c){
      if(!guide || frozen || S.over) return;
      var car = guide.car, stop = guide.act === 'stop';
      if(car.state !== 'run' || car.go) return;
      var p = posOf(car), w = worldOf(car), top = art ? art.topOf(car, stop ? 0.2 : 0.75) : use3d() ? view3d.project(w.x, w.z, stop ? 1.0 : 1.55) : {x:p.x, y:p.y - G.unit*(stop ? 0.75 : 1.15)};
      var pul = 0.5 + 0.5*Math.sin(S.time*9), r = G.unit*(0.66 + 0.08*pul), col = stop ? '#ff3b30' : '#2fbf55';
      c.save();
      c.lineWidth = 4; c.strokeStyle = col; c.globalAlpha = 0.55 + 0.45*pul;
      c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI*2); c.stroke();
      c.lineWidth = 2; c.globalAlpha = 0.35*pul; c.beginPath(); c.arc(p.x, p.y, r + 7, 0, Math.PI*2); c.stroke();
      c.globalAlpha = 1; if(car.imp && car.held){ c.restore(); return; }
      var txt = guideWords ? C.t(stop ? 'coWarnStop' : 'coWarnGo') : (stop ? '!' : '\u2714');
      c.font = '15px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var tw = Math.max(26, c.measureText(txt).width + 18), th = 24, bx = C.clamp(top.x, tw/2 + 6, G.W - tw/2 - 6), by = Math.max(G.top + 16, top.y - 8 - pul*3);
      C.softRect(c, bx - tw/2, by - th/2 + 2, tw, th, 12, .28);
      c.fillStyle = col; C.rrect(c, bx - tw/2, by - th/2, tw, th, 12); c.fill();
      c.lineWidth = 2; c.strokeStyle = '#ffffff'; C.rrect(c, bx - tw/2, by - th/2, tw, th, 12); c.stroke();
      c.fillStyle = '#ffffff'; c.fillText(txt, bx, by + 1);
      c.restore();
    }


    function lostStar(){ if(STARCOST && S.crashes < 3) api.toast(C.t(S.crashes === 1 ? 'trStar1' : 'trStar2')); }
    function drawIncoming(c){
      var top = G.top + 20, bot = G.H - 6, pad = 20, i;
      for(i = 0; i < S.cars.length; i++){
        var car = S.cars[i], soon;
        var siren = car.amb || car.kind === 'fire' || car.cop, win1 = siren ? 2.2 : EARLY; if(!win1) continue;
        if(car.state === 'pending') soon = C.clamp(1 - (car.at - S.time)/win1, 0, 1)*(win1 < 2 ? .6 : 1);
        else if(car.state === 'run' && car.p < 0) soon = win1 < 2 ? .6 : 1;
        else continue;
        if(soon <= 0) continue;
        var ref = car.state === 'pending' ? {dir:car.dir, p:-TL.LANE_IN + 0.6, kind:car.kind} : car;
        var sp = posOf(ref);
        var x = sp.x, y = sp.y, onScreen = x > pad && x < G.W - pad && y > top && y < bot;
        if(onScreen) continue;
        x = C.clamp(x, pad, G.W - pad); y = C.clamp(y, top + 8, bot - 14);
        var ang = art ? art.angleOf(car.dir) : car.dir === 'N' ? Math.PI/2 : car.dir === 'S' ? -Math.PI/2 : car.dir === 'W' ? 0 : Math.PI;
        var col = C.COLORS[car.col % C.COLORS.length], pul = 1 + 0.12*Math.sin(S.time*10);
        c.save(); c.translate(x, y); c.rotate(ang); c.scale(pul, pul);
        c.globalAlpha = 0.35 + 0.65*soon;
        if(!C.clayArrow(c, 2, 0, 22, 27, 0, col.c, true)){
        c.fillStyle = 'rgba(15,22,34,.55)';
        C.poly(c, [[15, 0], [-9, -13], [-4, 0], [-9, 13]]); c.fill();
        c.fillStyle = col.c; c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.lineJoin = 'round';
        C.poly(c, [[13, 0], [-9, -11], [-5, 0], [-9, 11]]); c.fill(); c.stroke(); }
        c.restore();
      }
      c.globalAlpha = 1;
    }



    function drawScoreBar(c){
      var x = 14, w = G.W - 28 - 70, h = 16, y = G.top - 22, f = C.clamp(S.score/maxPts, 0, 1), i;
      var grow = S.pulse > 0 ? 1 + 0.5*S.pulse : 1;
      C.clayBar(c, x + 3, y + 1, w - 6, h - 2, f, S.score >= goal.pass ? '#6cc487' : '#f2a24e');
      [goal.pass, goal.two, goal.three].forEach(function(g2, gi){
        var tx = x + 3 + (w - 6)*g2/maxPts, hit = S.score >= g2;
        C.clayLine(c, [[tx, y + 3.5], [tx, y + h - 3.5]], '#fff8ee', 2.2);
        if(C.clayStar(c, tx, y - 9, (hit ? 8.5 : 7.5)*(hit && gi === 0 ? grow : 1), hit)) return;
        C.shapePath(c, 'star', tx, y - 9, (hit ? 7.5 : 6.5)*(hit && gi === 0 ? grow : 1));
        c.fillStyle = hit ? '#ffd34d' : 'rgba(255,255,255,.55)'; c.fill();
        c.strokeStyle = 'rgba(40,30,0,.55)'; c.lineWidth = 1.2; c.stroke();
      });
      for(i = 0; i < 3; i++){
        var sx2 = G.W - 20 - i*20, sy2 = y + h/2;
        if(!C.clayDisc(c, sx2, sy2, 9, i < S.crashes ? '#e8604f' : '#fff4e2')) C.clayBall(c, sx2, sy2, 8, i < S.crashes ? '#e8604f' : '#fff4e2');
        if(i < S.crashes){
          c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round';
          c.beginPath(); c.moveTo(sx2 - 3, sy2 - 3); c.lineTo(sx2 + 3, sy2 + 3);
          c.moveTo(sx2 + 3, sy2 - 3); c.lineTo(sx2 - 3, sy2 + 3); c.stroke();
        }
      }
    }

    function winWave(c){
      if(!(S.winT >= 0) || S.winT > 1.1 || C.save.calm) return;
      var wu = S.winT/1.1, wr = wu*Math.max(G.W, G.H)*0.62;
      c.save(); c.globalAlpha = (1 - wu)*0.55; c.strokeStyle = '#6fdc8c'; c.lineWidth = 3 + (1 - wu)*12;
      c.beginPath(); c.arc(G.W/2, G.H*0.42, wr, 0, Math.PI*2); c.stroke(); c.restore();
    }
    function draw(c){
      var i;
      if(artPending()){
        for(i = 0; i < 3; i++){
          var ph = Math.sin(Date.now()/180 - i*0.9);
          C.clayBall(c, G.W/2 + (i - 1)*26, G.H/2 - Math.max(0, ph)*12, 8, ['#f0a43a', '#3fb556', '#4a90d9'][i]);
        }
        return;
      }
      c.save();
      if(S.shakeT > 0 && api.shake){ api.shake(S.shakeT); S.shakeT = 0; }
      drawHoldLines(c);
      if(art) art.drawCars(c, S.cars, S.time, S.cross);
      else if(use3d()){
        view3d.sync(S.cars, worldOf, S.time);
        view3d.drawTo(c);
      } else {
        for(i = 0; i < S.cars.length; i++){
          if(S.cars[i].state === 'run' || S.cars[i].state === 'wreck') drawFlatCar(c, S.cars[i]);
        }
      }
      drawIncoming(c);
      drawWet(c); drawSirens(c); drawSchool(c); drawWalkBadge(c); drawStopSigns(c); drawGuide(c);

      for(i = 0; i < S.parts.length; i++){
        var p2 = S.parts[i], u2 = p2.t/p2.life;
        c.globalAlpha = Math.max(0, 1 - u2*u2);
        C.clayBall(c, p2.x, p2.y, 3.6*(1 - u2*0.4), p2.c);
      }
      c.globalAlpha = 1;
      for(i = 0; i < S.floats.length; i++){
        var f = S.floats[i];
        c.globalAlpha = Math.max(0, 1 - f.t/1.0);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '20px "Fredoka", "Poppins Text", sans-serif';
        c.lineWidth = 4; c.strokeStyle = 'rgba(20,28,40,.8)';
        c.strokeText(f.txt, f.x, f.y - 18 - f.t*38);
        c.fillStyle = f.bad ? '#ff7a6c' : '#ffe066';
        c.fillText(f.txt, f.x, f.y - 18 - f.t*38);
      }
      c.globalAlpha = 1;
      c.restore();
      drawScoreBar(c);
      if(!art || art.season === C.seasonId()) C.drawSnow(c, flakes);
      if(S.slowT > 0){
        var fa = Math.min(1, S.slowT*2, (10 - S.slowT)*4), vg = c.createRadialGradient(G.W/2, G.H/2, Math.min(G.W, G.H)*0.35, G.W/2, G.H/2, Math.max(G.W, G.H)*0.75);
        vg.addColorStop(0, 'rgba(120,170,255,0)'); vg.addColorStop(1, 'rgba(120,170,255,' + (0.32*fa).toFixed(3) + ')');
        c.fillStyle = vg; c.fillRect(0, 0, G.W, G.H);
        var px = G.W/2, py = G.H*0.2, rr = 22;
        c.globalAlpha = fa; C.clayBall(c, px, py, rr, '#5b8fe0');
        c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(px, py, rr - 6, -Math.PI/2, -Math.PI/2 + Math.PI*2*S.slowT/10); c.stroke();
        c.fillStyle = '#ffffff'; c.font = '400 16px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.ceil(S.slowT)), px, py + 1);
        c.globalAlpha = 1;
      }
      winWave(c);
    }

    inst.tapSlop = 70;
    inst.nightOver = function(c){ if(art) art.paintNight(c); }; inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = down; inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.dispose = function(){ if(view3d){ view3d.dispose(); view3d = null; } };
    inst.__S = S; inst.__pos = posOf; inst.__reach = reachable; inst.__goal = goal; inst.__max = maxPts; inst.__level = level;
    inst.__is3d = function(){ return !!use3d(); };
    inst.__art = function(){ return art ? art.id : null; };
    inst.__artView = function(){ return art; };

    var said = !inst.twist || C.save.seenTwist[inst.twist];
    if(said && C.newTip) (level.rules || []).some(function(k){ return C.newTip(inst, api, 'tr_' + k, 'newTr_' + k); });
    if(n >= 6 && said && !inst.tip && C.newTip) C.newTip(inst, api, 'pw_slowmo', 'newPwSlowmo');
    inst.progress = function(){ return S.resolved/Math.max(1, S.cars.length); };
    inst.canEase = true;
    inst.spot = function(id){ return id === 'about' || id === 'amb' || id === 'cop' || id === 'chain' ? [{x:G.cx || G.W/2, y:G.cy || G.H/2, r:Math.min(G.W*.34, G.unit*2.1)}] : null; };
    inst.coachNow = function(){ return frozen || (S.stallT || 0) > 2; };
    inst.coachMove = function(){
      if(S.over || S.done || artPending()) return null;
      var w = frozen && lessonCar ? {car:lessonCar, act:'go'} : advise();
      if(!w) return null;
      var p = posOf(w.car);
      return {kind:'tap', x:p.x, y:p.y, r:G.unit*0.62, text:C.t('coCarGo')};
    };
    inst.__lesson = function(){ return frozen ? {stage:S.lesson, car:lessonCar} : null; };
    inst.__guide = function(){ return {on:guideOn, g:guide ? guide.act : null, frozen:frozen, lesson:S.lesson}; };
    C.uiImg('mt_roll');
    C.uiImg('tr_honk'); C.uiImg('tr_stop');
    inst.state = S;
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.traffic = {
    voice:{tap:['light', 0.74], honk:['horn*', 0.45], whistle:['whistle', 0.25], bell:['bike', 0.27], bump:['thud', 0.99]},
    id:'traffic', titleKey:'gameTraffic', boosters:['allstop', 'slowmo'], sounds:['thud_heavy', 'crunch', 'ui_pop'],
    generate:function(n){ return TL.generate(n); },
    create:create
  };
})();
