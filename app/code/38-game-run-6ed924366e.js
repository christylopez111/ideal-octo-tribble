





(function(){
  'use strict';
  var C = window.Core, RL = window.RunLogic;
  var LANE = RL.LANE_W;

  function create(level, n, api){
    var endless = !!level.endless;
    var S = RL.newRun(n, {seed:level.seed, endless:endless, winter:level.winter});
    var G = null, view3d = null, time = 0, startT = 1.35;
    var fx = {shake:0, flash:0, flashCol:'255,59,48'};
    var floats = [], sparks = [], lastCoinSfx = 0, hudT = 0, tipT = 0, best0 = C.save.runBest || 0;
    var tutDone = {}, tutNow = null, newBest = false;

    var teach = n === 1 && !endless && !(C.save.seenTut && C.save.seenTut.runLesson);
    var timeK = 1, lessonHold = false, holdT = 0, buffered = -1, wrongT = 9;
    var landT = 9, stumbleT = 9, hitStop = 0, crash = null, killer = null, runTricks = 0, coinBuf = 0, lastRide = 0;
    var look = window.Rewards ? window.Rewards.outfit() : {helmet:'#ff6b1a', shirt:'#1fb5a8', frame:'#e8413c'};
    function holdAt(r){ return r.tut === 'jump' ? S.v*0.44 : r.tut === 'slide' ? S.v*0.4 : S.v*0.65; }
    function rightMove(need, d){ return (need === 'swipe' && (d === 1 || d === 3)) || (need === 'jump' && d === 0) || (need === 'slide' && d === 2); }

    var TRICKS = [['360', 'trick360'], ['tabletop', 'trickTable'], ['nohands', 'trickNoHands'], ['superman', 'trickSuperman'],
                  ['backflip', 'trickFlip'], ['tailwhip', 'trickWhip']];
    var AIR = 2*9.5/22, trick = null, trickT = 0, lastTrick = -1, pops = [];
    function startTrick(){
      var i = Math.floor(Math.random()*TRICKS.length);
      if(i === lastTrick) i = (i + 1 + Math.floor(Math.random()*(TRICKS.length - 1))) % TRICKS.length;
      lastTrick = i; trick = {kind:TRICKS[i][0], key:TRICKS[i][1]}; trickT = 0;
      pops.push({txt:C.t(TRICKS[i][1]), t:0});
    }
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var inst = {status:'play', result:null, lose:null, tip:null, boosters:['hat','magnet'], subtitle:null, showHud:true,
                twist:null, isEndless:endless};


    function layout(g){
      G = g;


      G.hz = Math.round(g.H*0.34);
      G.feet = Math.round(g.H*0.82);
      G.back = 9;
      G.ch = Math.max(4.2, 3.4*(G.feet - G.hz)/(g.W*0.46));
      G.f = (G.feet - G.hz)*G.back/G.ch;
      if(view3d){ view3d.dispose(); view3d = null; }
      if(window.Kit3D && window.Kit3D.available() && window.Kit3D.runView){
        try {
          view3d = window.Kit3D.runView(G, {finish:endless ? 0 : S.T.finish, finishWord:C.t('runFinish').toUpperCase(),
                                            signWord:C.save.lang === 'fr' ? 'DÉTOUR' : 'DETOUR', outfit:look});
        } catch(e){ view3d = null; if(window.console) console.error(e); }
      }
    }
    function use3d(){ return view3d && window.Kit3D.available(); }


    function go(d){
      if(inst.status !== 'play' || startT > 0 || S.finishT >= 0 || S.over) return;
      if(teach && tutNow && !tutDone[tutNow.tut]){
        var right = rightMove(tutNow.tut, d), room = tutNow.z - S.d - holdAt(tutNow);
        if(lessonHold && !right){ wrongT = 0; C.haptic(8); return; }
        if(!lessonHold && right && tutNow.tut !== 'swipe' && room > 0 && room < S.v*0.35){ buffered = d; return; }
      }
      act(d);
    }
    function act(d){
      var lane0 = S.lane, ok = RL.act(S, d);
      if(!ok){ if(d === 1 || d === 3){ fx.shake = Math.max(fx.shake, 0.12); C.haptic(8); } return; }
      if(d === 0){ C.sfx.lift(); startTrick(); }
      else if(d === 2){ C.sfx.drop(); trick = null; }
      else C.sfx.tap();
      C.haptic(6);
      if(tutNow){
        var need = tutNow.tut, did = (need === 'swipe' && S.lane !== lane0) || (need === 'jump' && d === 0) || (need === 'slide' && d === 2);
        if(did){
          tutDone[need] = 1; tutNow = null;
          if(teach){
            lessonHold = false; say(C.t('runNice'), '#ffe17a');
            if(tutDone.swipe && tutDone.jump && tutDone.slide){ C.save.seenTut.runLesson = 1; C.persist(); }
          }
        }
      }
    }
    var press = null;
    function pointer(type, x, y){
      if(type === 'down'){ press = {x:x, y:y, done:false}; return; }
      if(!press) return;
      var dx = x - press.x, dy = y - press.y, far = Math.hypot(dx, dy);
      if(type === 'move'){

        if(!press.done && far > 26){ press.done = true; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); }
        return;
      }
      if(type === 'up'){
        if(!press.done){
          if(far > 14) go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
          else if(G){
            if(x < G.W*0.3) go(3); else if(x > G.W*0.7) go(1); else go(0);
          }
        }
        press = null;
      }
    }


    function booster(id){
      if(inst.status !== 'play' || S.over || S.finishT >= 0) return false;
      if(id === 'hat'){
        if(S.shield || !api.spend(C.COST.hat)) return false;
        S.shield = true; C.sfx.clear(); say(C.t('runHat'), '#ffd21f'); api.refresh(); return true;
      }
      if(id === 'magnet'){
        if(!api.spend(C.COST.magnet)) return false;
        S.magnetT = Math.max(S.magnetT, 0) + 9; C.sfx.clear(); say(C.t('runMagnet'), '#ff7ab8'); api.refresh(); return true;
      }
      return false;
    }
    function boosterState(id){
      var off = inst.status !== 'play' || !!S.over || S.finishT >= 0;
      if(id === 'hat') return {disabled:off || S.shield, on:S.shield, cost:C.COST.hat};
      return {disabled:off, on:S.magnetT > 0, cost:C.COST.magnet};
    }
    function hud(){
      if(endless){
        var b = Math.max(best0, Math.floor(S.d));
        return {main:Math.floor(S.d) + ' m', sub:'· ' + C.t('best') + ' ' + b + ' m'};
      }
      return {main:Math.max(0, Math.ceil(S.T.finish - S.d)) + ' m', sub:C.t('runToGo')};
    }


    function say(txt, colr){ floats.push({txt:txt, col:colr || '#ffffff', t:0}); }
    function where(){
      if(use3d()){ var p = view3d.project(S.x, S.y + 1.2, -S.d); return {x:p.x, y:p.y}; }
      return {x:G.W/2 + (S.x - camX())*G.f/G.back, y:G.feet - (S.y + 1.2)*G.f/G.back};
    }
    function handle(ev){
      for(var i = 0; i < ev.length; i++){
        var e = ev[i];
        if(e.t === 'coin'){
          api.coins(1); coinBuf++;
          if(time - lastCoinSfx > 0.07){ C.sfx.coin(); lastCoinSfx = time; }
          var p = where();
          for(var k = 0; k < 4; k++) sparks.push({x:p.x + (Math.random() - 0.5)*20, y:p.y - 10, vx:(Math.random() - 0.5)*90, vy:-60 - Math.random()*80, t:0});
        } else if(e.t === 'hit'){
          killer = e.ob; trick = null;
          if(S.over === 'lost'){ if(e.ob.need !== 'block') e.ob.hitAt = time; startCrash(); continue; }
          e.ob.hitAt = time; fx.shake = 0.5; fx.flash = 0.45; fx.flashCol = '255,59,48';
          C.sfx.bump(); C.haptic([40, 30, 40]);
          hitStop = 0.07; stumbleT = 0;
          if(S.hearts > 0) say(S.hearts === 1 ? C.t('runLastHeart') : C.t('runOuchShort'), '#ff6b5e');
        } else if(e.t === 'shield'){
          e.ob.hitAt = time; fx.shake = 0.25; fx.flash = 0.3; fx.flashCol = '255,210,31';
          C.sfx.drop(); C.haptic(20); say(C.t('runSaved'), '#ffd21f');
        } else if(e.t === 'bump'){
          fx.shake = Math.max(fx.shake, 0.2); C.sfx.bump(); C.haptic(14);
        } else if(e.t === 'power'){
          C.sfx.clear(); C.haptic(16);
          say(e.p.kind === 'hat' ? C.t('runHat') : C.t('runMagnet'), e.p.kind === 'hat' ? '#ffd21f' : '#ff7ab8');
          api.refresh();
        } else if(e.t === 'land'){
          landT = 0;
          var lp = screenAt(S.x, 0.05, 0.5);
          for(var q = 0; q < 3; q++) sparks.push({x:lp.x + (q - 1)*12, y:lp.y, vx:(q - 1)*40, vy:-14, t:0, dust:true});
        } else if(e.t === 'finish'){
          C.sfx.clear(); say(C.t('runMadeIt'), '#ffffff');
        }
      }
    }
    function update(dt){
      time += dt;
      fx.shake = calm ? 0 : Math.max(0, fx.shake - dt*1.6); fx.flash = Math.max(0, fx.flash - dt*1.4);
      for(var i = floats.length - 1; i >= 0; i--){ floats[i].t += dt; if(floats[i].t > 1.2) floats.splice(i, 1); }
      for(i = pops.length - 1; i >= 0; i--){ pops[i].t += dt; if(pops[i].t > 0.9) pops.splice(i, 1); }
      if(S.slideT > 0 && G && Math.random() < 0.6){
        var wp = where(); sparks.push({x:wp.x + 14, y:wp.y + 34, vx:30 + Math.random()*50, vy:-20 - Math.random()*30, t:0, dust:true});
      }
      for(i = sparks.length - 1; i >= 0; i--){
        var s = sparks[i]; s.t += dt; s.vy += (s.dust ? -30 : 300)*dt; s.x += s.vx*dt; s.y += s.vy*dt;
        if(s.t > (s.big ? 0.9 : 0.5)) sparks.splice(i, 1);
      }
      wrongT += dt;
      if(inst.status !== 'play') return;
      if(startT > 0){ startT -= dt; if(startT <= 0) C.sfx.go(); return; }
      if(inst.tip){ tipT += dt; if(tipT > 6){ inst.tip = null; api.tip(null); } }
      if(crash){ crashStep(dt); return; }

      tutNow = null;
      for(i = 0; i < S.T.rows.length && i < 4; i++){
        var r = S.T.rows[i];
        if(!r.tut || tutDone[r.tut]) continue;
        var ahead = r.z - S.d;
        if(ahead < -1){ tutDone[r.tut] = 1; continue; }
        if(ahead < S.v*2.4) tutNow = r;
        break;
      }
      var target = 1; lessonHold = false;
      if(tutNow){
        var room = tutNow.z - S.d - holdAt(tutNow), brake = S.v*0.12;
        if(buffered >= 0 && room <= 0.05){ var bd = buffered; buffered = -1; act(bd); }
        else if(teach && room < brake){ lessonHold = true; target = room <= 0.01 ? 0 : Math.min(1, Math.sqrt(room/brake)); }
      }
      timeK = target < timeK ? target : Math.min(target, timeK + dt*7);
      holdT = lessonHold ? holdT + dt : 0;
      if(hitStop > 0) hitStop -= dt;
      var sdt = hitStop > 0 ? 0 : dt*timeK;
      if(sdt > 0){
        var steps = Math.max(1, Math.ceil(sdt/(1/90)));
        for(var k = 0; k < steps && !S.over; k++) handle(RL.step(S, sdt/steps));
      }
      landT += sdt; stumbleT += sdt;
      if(trick){
        trickT += sdt;
        if(S.y === 0 && trickT > 0.12){ trick = null; C.sfx.tap(); runTricks++; if(api.stat) api.stat('tricks', 1); }
      }
      hudT += dt;
      if(hudT > 0.2){ hudT = 0; flushStats(); api.refresh(); }
      if(endless && Math.floor(S.d) > best0 && best0 > 0 && !newBest){ newBest = true; say(C.t('newBest'), '#ffd34d'); C.sfx.clear(); }
      if(S.over === 'won'){
        flushStats();
        inst.status = 'won'; inst.result = {stars:RL.stars(S), coins:S.coins};
        api.refresh();
      }
    }
    function flushStats(){
      if(!api.stat) return;
      if(coinBuf){ api.stat('runcoins', coinBuf); coinBuf = 0; }
      if(endless && Math.floor(S.d/50) > lastRide){ lastRide = Math.floor(S.d/50); api.stat('ride', Math.floor(S.d)); }
    }


    function startCrash(){
      var side = S.lane === 0 ? -1 : S.lane === 2 ? 1 : (Math.random() < 0.5 ? -1 : 1);
      crash = {u:0, real:0, side:side, thud:false, clank:false};
      fx.shake = 0.9; fx.flash = 0.6; fx.flashCol = '255,59,48';
      C.sfx.bump(); C.haptic([60, 30, 90]); pops.length = 0; floats.length = 0;
    }
    function crashStep(dt){
      crash.real += dt;
      crash.u += dt*(crash.real < 0.1 ? 0 : crash.real < 0.45 ? 0.45 : 1);
      if(!crash.clank && crash.u > 0.6){ crash.clank = true; C.sfx.drop(); }
      if(!crash.thud && crash.u > 0.75){
        crash.thud = true; C.sfx.bump(); C.haptic(30); fx.shake = Math.max(fx.shake, 0.4);
        var lp = screenAt(S.x + crash.side*1.7, 0.1, 1.4);
        for(var q = 0; q < 7; q++) sparks.push({x:lp.x + (Math.random() - 0.5)*50, y:lp.y + (Math.random() - 0.5)*12, vx:(Math.random() - 0.5)*120, vy:-20 - Math.random()*40, t:0, dust:true, big:true});
      }
      if(crash.real > 1.85) lose();
    }
    function lose(){
      flushStats();
      var dist = Math.floor(S.d), wasBest = false;
      if(endless){
        wasBest = dist > (C.save.runBest || 0);
        if(wasBest){ C.save.runBest = dist; C.persist(); }
        if(api.stat) api.stat('ride', dist);
      }
      var tipKey = !killer ? 'tipBlock' : killer.need === 'low' ? 'tipLow' : killer.need === 'high' ? 'tipHigh' : 'tipBlock';
      function cell(v, l){ return '<div class="rs"><b>' + v + '</b><small>' + l + '</small></div>'; }
      var html = '<div class="rboard">' + cell(dist + ' m', C.t('rsRidden')) + cell('<i class="coin sm"></i>' + S.coins, C.t('rsCoins')) +
                 cell(runTricks, C.t('rsTricks')) + '</div>';
      if(endless){
        var best = Math.max(C.save.runBest || 0, dist);
        html += '<div class="rto">' + (wasBest ? '<p class="rnew">' + C.t('rsNewBest') + '</p>'
              : '<span class="mb"><i style="width:' + Math.round(dist/Math.max(1, best)*100) + '%"></i></span><p>' + C.t('rsBest').replace('{b}', best) + '</p>') + '</div>';
      } else {
        var toGo = Math.max(1, Math.ceil(S.T.finish - S.d)), near = toGo <= S.T.finish*0.25;
        html += '<div class="rto"><span class="mb"><i style="width:' + Math.round(Math.min(1, S.d/S.T.finish)*100) + '%"></i></span><p>' +
                C.t(near ? 'rsClose' : 'rsToGo').replace('{m}', toGo) + '</p></div>';
      }
      html += '<p class="small rtip">' + C.t(tipKey) + '</p>';
      inst.lose = endless ? {title:C.t('runOver'), sub:'', revive:S.revived < 1, endless:true, html:html}
                          : {title:C.t('runOuch'), sub:C.t('runOuchSub'), revive:S.revived < 1, html:html};
      C.haptic(60);
      inst.status = 'lost'; api.refresh();
    }
    function continueAfterLoss(){
      RL.revive(S); crash = null; hitStop = 0; timeK = 1; stumbleT = 9; landT = 9;
      if(view3d && view3d.revive) view3d.revive();
      S.T.obs.forEach(function(ob){ if(ob.hit && ob.hitAt == null) ob.hitAt = time; });
      inst.status = 'play'; inst.lose = null; startT = 0.9; fx.flash = 0;
      say(C.t('runGo'), '#ffffff'); api.refresh();
    }
    function screenAt(x, y, dz){
      if(use3d()){ var p = view3d.project(x, y, -(S.d + dz)); return {x:p.x, y:p.y}; }
      var q = P(x, y, S.d + dz); return q || {x:G.W/2, y:G.feet};
    }


    function paintStatic(c){
      var PL = window.Places, m = PL ? PL.mood() : null, sky = m && m.sky ? m.sky : C.season().sky;
      var g = c.createLinearGradient(0, 0, 0, G.hz);
      g.addColorStop(0, sky[0]); g.addColorStop(0.6, sky[1]); g.addColorStop(1, sky[2]);
      c.fillStyle = g; c.fillRect(0, 0, G.W, G.hz + 1);
      if(PL && PL.current()){
        var bh = Math.min(170, G.hz*0.7);
        c.save(); c.beginPath(); c.rect(0, G.hz - bh, G.W, bh); c.clip();
        PL.drawBand(c, 0, G.hz - bh, G.W, bh, {near:false});
        c.restore();
      }
      c.fillStyle = C.season().ground; c.fillRect(0, G.hz, G.W, G.H - G.hz);
    }
    function camX(){ return S.x*0.5; }
    function P(x, y, z){
      var dz = z - (S.d - G.back);
      if(dz < 0.6) return null;
      var s = G.f/dz;
      return {x:G.W/2 + (x - camX())*s, y:G.hz + (G.ch - y)*s, s:s};
    }
    function quad(c, a, b, cc, d, fill){
      if(!a || !b || !cc || !d) return;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(cc.x, cc.y); c.lineTo(d.x, d.y); c.closePath();
      c.fillStyle = fill; c.fill();
    }
    var WALLS = {brick:['#a4442c','#d8b25a','#6e4636','#cf7a48','#8f8a84','#e3cfa6'],
                 greystone:['#b9b3a7','#d9c49a','#7f8c94','#c48f6a','#8a7a66','#e6e1d6'],
                 victorian:['#e5809f','#5fb8a3','#f0c64a','#6f8fdc','#ee8f55','#a57bd6'],
                 chinatown:['#b8312a','#c9472e','#a32a2a','#d0603a','#b04030','#c23a2e'],
                 glass:['#5d86a8','#6f97b5','#4f7896','#7da3bf','#5a7f9e','#86aac4'],
                 triplex:['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f']};
    function draw2D(c){
      var sn = C.season(), PL = window.Places, place = PL && PL.current(), style = (place && place.style) || 'triplex';
      var pal = WALLS[style] || WALLS.triplex, near = S.d - G.back + 0.8, far = S.d + 115, i, z;

      var walk = '#c9d0da';
      quad(c, P(-6.2, 0, near), P(-3.2, 0, near), P(-3.2, 0, far), P(-6.2, 0, far), walk);
      quad(c, P(3.2, 0, near), P(6.2, 0, near), P(6.2, 0, far), P(3.2, 0, far), walk);
      quad(c, P(-3.2, 0, near), P(3.2, 0, near), P(3.2, 0, far), P(-3.2, 0, far), place && place.ground === 'cobble' ? '#77706a' : '#5a6476');
      for(z = Math.ceil(near/8)*8; z < far; z += 8){
        [-1, 1].forEach(function(x){ quad(c, P(x - 0.07, 0, z), P(x + 0.07, 0, z), P(x + 0.07, 0, z + 3.4), P(x - 0.07, 0, z + 3.4), 'rgba(255,255,255,.85)'); });
      }
      [-3.1, 3.1].forEach(function(x){ quad(c, P(x - 0.06, 0, near), P(x + 0.06, 0, near), P(x + 0.06, 0, far), P(x - 0.06, 0, far), 'rgba(255,214,90,.85)'); });
      for(z = Math.floor(near/40)*40 + 6; z < far; z += 40){
        if(z + 2.4 < near) continue;
        for(var zx = -2.75; zx <= 2.76; zx += 0.92) quad(c, P(zx - 0.23, 0, Math.max(z, near)), P(zx + 0.23, 0, Math.max(z, near)), P(zx + 0.23, 0, z + 2.4), P(zx - 0.23, 0, z + 2.4), 'rgba(240,244,248,.9)');
      }

      var k0 = Math.floor(near/6.4), k1 = Math.ceil(far/6.4);
      for(var k = k1; k >= k0; k--){
        [-1, 1].forEach(function(side){
          var za = k*6.4, zb = za + 6.0, h = 7.4 + ((k*7 + side*3) & 3)*0.7, hue = ((k*5 + (side > 0 ? 3 : 0)) % 6 + 6) % 6;
          var x = side*6.2, a = P(x, 0, Math.max(za, near)), b = P(x, 0, zb), b2 = P(x, h, zb), a2 = P(x, h, Math.max(za, near));
          if(!a || !b) return;
          quad(c, a, b, b2, a2, pal[hue]);

          var e1 = P(x, 0, zb), e2 = P(x + side*5.5, 0, zb), e3 = P(x + side*5.5, h, zb), e4 = P(x, h, zb);
          quad(c, e1, e2, e3, e4, shade(pal[hue], 0.78));

          for(var f = 0; f < 3; f++) for(var w = 0; w < 2; w++){
            var wz = za + 1.2 + w*3, wy = 1.4 + f*2.4;
            if(wz + 1.3 < near) continue;
            quad(c, P(x, wy, wz), P(x, wy, wz + 1.3), P(x, wy + 1.4, wz + 1.3), P(x, wy + 1.4, wz), (f + w + k) % 3 ? 'rgba(207,224,239,.85)' : 'rgba(255,233,176,.95)');
          }
        });
      }

      var items = [];
      S.T.obs.forEach(function(ob){ var oz = RL.obZ(ob, S.d, S.v); if(oz < far && oz + ob.len > near) items.push({z:oz, ob:ob}); });
      S.T.coins.forEach(function(co){ if(!co.got && co.z < far && co.z > near) items.push({z:co.z, co:co}); });
      S.T.powers.forEach(function(p){ if(!p.got && p.z < far && p.z > near) items.push({z:p.z, pw:p}); });
      if(!endless && S.T.finish < far && S.T.finish > near) items.push({z:S.T.finish, fin:true});
      items.sort(function(a, b){ return b.z - a.z; });
      var pz = S.d, runnerDrawn = false;
      for(i = 0; i < items.length; i++){
        if(!runnerDrawn && items[i].z < pz){ drawRunner2D(c); runnerDrawn = true; }
        drawItem2D(c, items[i]);
      }
      if(!runnerDrawn) drawRunner2D(c);
    }
    function shade(hex, f){
      var n = parseInt(hex.slice(1), 16), r = Math.round(((n >> 16) & 255)*f), g = Math.round(((n >> 8) & 255)*f), b = Math.round((n & 255)*f);
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }
    function drawItem2D(c, it){
      var x, p, s;
      if(it.co){
        var co = it.co; p = P(co.x, co.y + 0.12, co.z); if(!p) return;
        var r = 0.34*p.s, sq = Math.abs(Math.cos(time*3.4 + co.z*0.4));
        c.fillStyle = '#b8860b'; c.beginPath(); c.ellipse(p.x, p.y, Math.max(1, r*sq) + 1, r + 1, 0, 0, Math.PI*2); c.fill();
        c.fillStyle = '#ffc83a'; c.beginPath(); c.ellipse(p.x, p.y, Math.max(0.6, r*sq), r, 0, 0, Math.PI*2); c.fill();
        return;
      }
      if(it.pw){
        var pw = it.pw; p = P(pw.x, 1.05 + Math.sin(time*3)*0.12, pw.z); if(!p) return; s = p.s;
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(p.x, p.y, 0.6*s, 0, Math.PI*2); c.fill();
        if(pw.kind === 'hat'){ c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(p.x, p.y, 0.34*s, Math.PI, 0); c.fill(); c.fillRect(p.x - 0.48*s, p.y - 0.02*s, 0.96*s, 0.08*s); }
        else { c.strokeStyle = '#e8413c'; c.lineWidth = 0.18*s; c.beginPath(); c.arc(p.x, p.y - 0.05*s, 0.28*s, Math.PI, 0, true); c.stroke(); c.fillStyle = '#dfe6ee'; c.fillRect(p.x - 0.4*s, p.y - 0.16*s, 0.22*s, 0.16*s); c.fillRect(p.x + 0.18*s, p.y - 0.16*s, 0.22*s, 0.16*s); }
        return;
      }
      if(it.fin){
        var l = P(-3.7, 0, it.z), rr = P(3.7, 0, it.z), lt = P(-3.7, 4.5, it.z), rt = P(3.7, 4.5, it.z); if(!l || !rr) return;
        c.fillStyle = '#e9eef4'; c.fillRect(l.x - 2, lt.y, 4, l.y - lt.y); c.fillRect(rr.x - 2, rt.y, 4, rr.y - rt.y);
        var bh = 1.2*l.s; c.fillStyle = '#ff6b1a'; c.fillRect(lt.x, lt.y, rt.x - lt.x, bh);
        c.fillStyle = '#ffffff'; c.font = Math.max(8, 0.8*l.s) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(C.t('runFinish').toUpperCase(), (lt.x + rt.x)/2, lt.y + bh/2);
        return;
      }
      var ob = it.ob, oz = it.z;
      x = ob.span ? 0 : (ob.lane - 1)*LANE;
      if(ob.hit && ob.hitAt != null){ var k2 = Math.min(1, (time - ob.hitAt)/0.7); if(k2 >= 1 && ob.need !== 'block') return; x += (x <= 0 ? -1 : 1)*k2*3; }
      p = P(x, 0, oz); if(!p) return; s = p.s;
      c.save();
      if(ob.need === 'block'){
        var H = ob.kind === 'bus' ? 2.9 : ob.kind === 'truck' || ob.kind === 'plow' ? 2.6 : ob.kind === 'van' ? 2.1 : 1.45, W = 1.85;
        var hn = ob.hue % C.COLORS.length, hue = ob.kind === 'bus' && (hn === 1 || hn === 8) ? ob.hue + 1 : ob.hue;
        var colr = ob.kind === 'plow' ? {c:'#f28a1e', d:'#a95a0c'} : C.COLORS[hue % C.COLORS.length];
        var f1 = P(x - W/2, 0, oz), f2 = P(x + W/2, 0, oz), f3 = P(x + W/2, H, oz), f4 = P(x - W/2, H, oz);
        var b1 = P(x - W/2, H, oz + ob.len), b2 = P(x + W/2, H, oz + ob.len);
        quad(c, f4, f3, b2, b1, shade(colr.c, 1.1 > 1 ? 1 : 1));
        var sideX = x > camX() ? -1 : 1, sx2 = x + sideX*W/2;
        quad(c, P(sx2, 0, oz), P(sx2, 0, oz + ob.len), P(sx2, H, oz + ob.len), P(sx2, H, oz), colr.d);
        quad(c, f1, f2, f3, f4, colr.c);
        if(f1 && f3){
          c.fillStyle = 'rgba(30,45,66,.85)'; c.fillRect(f1.x + (f2.x - f1.x)*0.12, f4.y + (f1.y - f4.y)*0.12, (f2.x - f1.x)*0.76, (f1.y - f4.y)*0.3);
          c.fillStyle = ob.on ? '#fff3bd' : '#d8322c';
          c.fillRect(f1.x + 2, f1.y - (f1.y - f4.y)*0.42, (f2.x - f1.x)*0.14, (f1.y - f4.y)*0.1);
          c.fillRect(f2.x - 2 - (f2.x - f1.x)*0.14, f1.y - (f1.y - f4.y)*0.42, (f2.x - f1.x)*0.14, (f1.y - f4.y)*0.1);
          c.fillStyle = '#1f252e'; c.fillRect(f1.x + 1, f1.y - 0.12*s, (f2.x - f1.x) - 2, 0.12*s);
        }
      } else if(ob.need === 'high'){
        var half = ob.span ? 3.35 : 0.95;
        var a = P(x - half, 0, oz), b = P(x + half, 0, oz), a2 = P(x - half, 2.4, oz), b2 = P(x + half, 2.4, oz);
        c.fillStyle = '#8b97a6'; c.fillRect(a.x - 0.06*s, a2.y, 0.12*s, a.y - a2.y); c.fillRect(b.x - 0.06*s, b2.y, 0.12*s, b.y - b2.y);
        var top = P(x, 1.88, oz), bot = P(x, 1.05, oz);
        c.fillStyle = '#ff7a1a'; c.fillRect(a.x, top.y, b.x - a.x, bot.y - top.y);
        c.strokeStyle = '#1b1b1b'; c.lineWidth = Math.max(1, 0.05*s); c.strokeRect(a.x + 0.06*s, top.y + 0.06*s, b.x - a.x - 0.12*s, bot.y - top.y - 0.12*s);
        c.fillStyle = '#1b1b1b'; c.font = '400 ' + Math.max(6, 0.5*s) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(C.save.lang === 'fr' ? 'DÉTOUR' : 'DETOUR', (a.x + b.x)/2, (top.y + bot.y)/2);
      } else if(ob.kind === 'snowbank'){
        c.fillStyle = '#f4f8fc'; c.beginPath(); c.ellipse(p.x, p.y, 1.0*s, 0.9*s, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#e1e9f2'; c.beginPath(); c.ellipse(p.x + 0.4*s, p.y, 0.5*s, 0.55*s, 0, Math.PI, 0); c.fill();
      } else if(ob.kind === 'cones'){
        [-0.6, 0, 0.6].forEach(function(dx){ var q = P(x + dx, 0, oz); if(q) C.drawCone(c, q.x, q.y - 0.32*q.s, 1.12*q.s, 0); });
      } else {
        var xs = ob.span ? [-2, 0, 2] : [x];
        xs.forEach(function(bx){
          var l = P(bx - 0.87, 0.62, oz), r = P(bx + 0.87, 0.93, oz), lg = P(bx - 0.68, 0, oz), rg = P(bx + 0.68, 0, oz);
          if(!l || !r) return;
          c.fillStyle = '#2f3a47'; c.fillRect(lg.x - 0.05*s, r.y, 0.1*s, lg.y - r.y); c.fillRect(rg.x - 0.05*s, r.y, 0.1*s, rg.y - r.y);
          for(var i2 = 0; i2 < 6; i2++){ c.fillStyle = i2 % 2 ? '#f4f6f8' : '#ff6b1a'; c.fillRect(l.x + (r.x - l.x)*i2/6, r.y, (r.x - l.x)/6 + 0.5, l.y - r.y); }
          c.fillStyle = (Math.floor(time*3) % 2) ? '#ffb020' : '#ffe08a'; c.beginPath(); c.arc(r.x - 0.1*s, r.y - 0.08*s, 0.08*s, 0, Math.PI*2); c.fill();
        });
      }
      c.restore();
    }
    function drawRunner2D(c){
      var s = G.f/G.back, x = G.W/2 + (S.x - camX())*s, feet = G.feet - S.y*s;
      C.softShade(c, x, G.feet + 2, 0.32*s*Math.max(0.5, 1 - S.y*0.2), 0.14*s, .25);
      if(S.inv > 0 && Math.floor(time*14) % 2 === 0 && !S.over) return;
      var moving = inst.status === 'play' && startT <= 0 && S.y === 0 && !(S.slideT > 0) && !S.over && timeK > 0.05;
      var crank = moving ? time*S.v/0.26/2.2 : 0.6, tr = trick && S.y > 0 ? trick.kind : null, u = tr ? trickT/AIR : 0;
      var w = tr ? Math.sin(Math.min(1, u*1.15)*Math.PI) : 0, spin = tr ? Math.max(0, Math.min(1, (u - 0.08)/0.74)) : 0;
      c.save(); c.translate(x, feet);
      var lean = ((S.lane - 1)*LANE - S.x)*-0.18 + wobbleNow()*0.25;
      if(S.slideT > 0) lean -= 0.9;
      if(tr === 'tabletop') lean -= 1.1*w;
      if(crash){
        var ck = Math.min(1, crash.u/0.75), ke = 1 - (1 - ck)*(1 - ck);
        c.translate(crash.side*1.7*ke*s, -1.4*Math.sin(Math.PI*ck)*s + 0.3*ck*s);
        lean = crash.side*ke*Math.PI*1.5;
      }
      c.rotate(lean);
      var sq = crash ? 0 : squashNow();
      if(sq) c.scale(1 + 0.1*sq, 1 - 0.14*sq);
      c.translate(0, -0.8*s);
      if(tr === '360') c.scale(Math.cos(spin*Math.PI*2), 1);
      if(tr === 'backflip') c.scale(1, Math.cos(spin*Math.PI*2));
      c.translate(0, 0.8*s);
      function P2(px, py){ return [px*s, -py*s]; }
      function ln(a, b, wdt, col){ c.strokeStyle = col; c.lineWidth = wdt*s; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }

      var whipX = tr === 'tailwhip' ? Math.cos(spin*Math.PI*2) : 1;
      c.fillStyle = '#1f252e'; c.beginPath(); c.ellipse(0, -0.26*s, Math.max(0.02, 0.05*Math.abs(whipX) + 0.2*Math.abs(Math.sin(spin*Math.PI*2))*(tr === 'tailwhip' ? 1 : 0))*s, 0.26*s, 0, 0, Math.PI*2); c.fill();
      ln(P2(0, 0.3), P2(0, 0.62), 0.05, look.frame);
      c.fillStyle = '#2a2f37'; c.fillRect(-0.05*s, -0.68*s, 0.1*s, 0.05*s);
      ln(P2(-0.31, 0.95), P2(0.31, 0.95), 0.03, '#9aa5b1');

      var hipY = 0.97, feetY = [0.3 - Math.cos(crank)*0.17, 0.3 + Math.cos(crank)*0.17];
      [-1, 1].forEach(function(side, i){
        var fx2 = side*0.12, fy = feetY[i];
        if(tr === 'superman'){ fx2 = side*0.1*(1 - w) + side*0.1*w; fy = fy*(1 - w) + 1.3*w; }
        if(tr === 'tailwhip'){ fx2 = side*(0.12 + 0.2*w); fy = fy*(1 - w) + 0.7*w; }
        if(S.slideT > 0 && side < 0){ fx2 = -0.42; fy = 0.22; }
        var kx = side*0.16, ky = (hipY + fy)/2 + 0.12;
        ln(P2(side*0.09, hipY), P2(kx, ky), 0.12, '#36598f'); ln(P2(kx, ky), P2(fx2, fy + 0.05), 0.1, '#36598f');
        c.fillStyle = '#f2f4f6'; var sp = P2(fx2, fy + 0.02); c.fillRect(sp[0] - 0.05*s, sp[1] - 0.04*s, 0.1*s, 0.07*s);
      });

      c.fillStyle = look.shirt; C.rrect(c, -0.17*s, -1.4*s, 0.34*s, 0.45*s, 0.08*s); c.fill();
      c.fillStyle = '#ffd21f'; C.rrect(c, -0.13*s, -1.34*s, 0.26*s, 0.3*s, 0.05*s); c.fill();
      c.strokeStyle = '#d6a600'; c.lineWidth = Math.max(1, 0.015*s); c.strokeRect(-0.1*s, -1.22*s, 0.2*s, 0.08*s);
      [-1, 1].forEach(function(side){
        var hx = side*0.31, hy = 0.95;
        if(tr === 'nohands'){ hx = side*(0.31 - 0.05*w); hy = 0.95*(1 - w) + 1.85*w; }
        var ex = side*0.32, ey = (1.33 + hy)/2 + 0.06;
        ln(P2(side*0.16, 1.33), P2(ex, ey), 0.09, look.shirt); ln(P2(ex, ey), P2(hx, hy), 0.075, '#c98e66');
      });
      c.fillStyle = '#c98e66'; c.fillRect(-0.04*s, -1.5*s, 0.08*s, 0.1*s);
      c.fillStyle = S.shield ? '#ffd21f' : look.helmet;
      c.beginPath(); c.arc(0, -1.58*s, 0.14*s, Math.PI, 0); c.lineTo(0.14*s, -1.52*s); c.lineTo(-0.14*s, -1.52*s); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-0.02*s, -1.71*s, 0.04*s, 0.12*s);
      c.restore();
      if(S.magnetT > 0){ c.strokeStyle = 'rgba(255,79,163,.7)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, feet - 0.8*s, 0.75*s, 0.25*s, 0, 0, Math.PI*2); c.stroke(); }
    }
    function heart(c, x, y, r, full){
      c.beginPath(); c.moveTo(x, y + r*0.9);
      c.bezierCurveTo(x - r*1.6, y - r*0.1, x - r*0.8, y - r*1.3, x, y - r*0.45);
      c.bezierCurveTo(x + r*0.8, y - r*1.3, x + r*1.6, y - r*0.1, x, y + r*0.9); c.closePath();
      c.fillStyle = full ? '#ff4d5e' : 'rgba(255,255,255,.35)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = full ? '#b3202f' : 'rgba(60,70,90,.45)'; c.stroke();
    }
    function squashNow(){
      var t = landT; if(t > 0.5) return 0;
      return t < 0.06 ? t/0.06 : Math.max(-0.25, Math.exp(-(t - 0.06)*9)*Math.cos((t - 0.06)*11));
    }
    function wobbleNow(){ return stumbleT < 0.8 ? Math.sin(stumbleT*24)*Math.exp(-stumbleT*4.5) : 0; }
    function draw(c){
      fx.trick = trick && S.y > 0 ? {kind:trick.kind, u:trickT/AIR} : null;
      fx.timeK = hitStop > 0 ? 0 : timeK; fx.squash = squashNow(); fx.wobble = wobbleNow();
      fx.crash = crash ? {u:crash.u, side:crash.side} : null;
      if(use3d()){ view3d.sync(S, time, fx); view3d.drawTo(c); }
      else draw2D(c);

      if(fx.flash > 0){
        var gr = c.createRadialGradient(G.W/2, G.H/2, Math.min(G.W, G.H)*0.3, G.W/2, G.H/2, Math.max(G.W, G.H)*0.75);
        gr.addColorStop(0, 'rgba(' + fx.flashCol + ',0)'); gr.addColorStop(1, 'rgba(' + fx.flashCol + ',' + (fx.flash*0.9) + ')');
        c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
      }

      var hx = 22, hy = 22, i;
      c.fillStyle = 'rgba(16,24,38,.32)'; C.rrect(c, 8, 8, 132, 30, 15); c.fill();
      for(i = 0; i < 3; i++) heart(c, hx + i*24, hy + 1, 8.5, i < S.hearts);
      c.fillStyle = '#ffc83a'; c.beginPath(); c.arc(hx + 76, hy, 7.5, 0, Math.PI*2); c.fill();
      c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#ffffff'; c.font = '400 17px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(String(S.coins), hx + 88, hy + 1);

      var px2 = G.W - 26;
      if(S.magnetT > 0){
        c.fillStyle = 'rgba(16,24,38,.32)'; c.beginPath(); c.arc(px2, 23, 15, 0, Math.PI*2); c.fill();
        c.strokeStyle = '#ff7ab8'; c.lineWidth = 3; c.beginPath(); c.arc(px2, 23, 15, -Math.PI/2, -Math.PI/2 + Math.PI*2*Math.min(1, S.magnetT/9)); c.stroke();
        c.strokeStyle = '#e8413c'; c.lineWidth = 3.5; c.beginPath(); c.arc(px2, 21, 6, Math.PI, 0, true); c.stroke();
        px2 -= 36;
      }
      if(S.shield){
        c.fillStyle = 'rgba(16,24,38,.32)'; c.beginPath(); c.arc(px2, 23, 15, 0, Math.PI*2); c.fill();
        c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(px2, 26, 8, Math.PI, 0); c.fill(); c.fillRect(px2 - 11, 25, 22, 3);
      }

      if(!endless){
        var bx = 12, bw = G.W - 24, by = 46, u = Math.min(1, S.d/S.T.finish);
        c.fillStyle = 'rgba(16,24,38,.28)'; C.rrect(c, bx, by, bw, 6, 3); c.fill();
        c.fillStyle = '#ff6b1a'; C.rrect(c, bx, by, Math.max(6, bw*u), 6, 3); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx + bw*u, by + 3, 5, 0, Math.PI*2); c.fill();
        for(i = 0; i < 4; i++){ c.fillStyle = i % 2 ? '#1b2331' : '#ffffff'; c.fillRect(bx + bw - 8 + (i % 2)*4, by - 2 + Math.floor(i/2)*5, 4, 5); }
      }

      sparks.forEach(function(s){
        if(s.dust){
          var da = s.big ? 0.6*(1 - s.t/0.9) : 0.55 - s.t;
          c.fillStyle = 'rgba(214,210,202,' + Math.max(0, da) + ')'; c.beginPath(); c.arc(s.x, s.y, s.big ? 9 + s.t*44 : 4 + s.t*16, 0, Math.PI*2); c.fill(); return;
        }
        c.fillStyle = 'rgba(255,214,90,' + (1 - s.t*2) + ')'; c.beginPath(); c.arc(s.x, s.y, 3, 0, Math.PI*2); c.fill();
      });

      if(pops.length){
        var rp = where();
        pops.forEach(function(pp){
          var a = Math.max(0, 1 - pp.t/0.9), sc = 0.8 + Math.min(1, pp.t*8)*0.25;
          c.save(); c.translate(rp.x, rp.y - 64 - pp.t*30); c.scale(sc, sc); c.rotate(-0.06);
          c.font = '400 22px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.globalAlpha = a; c.lineWidth = 5; c.strokeStyle = '#c44c0b'; c.strokeText(pp.txt, 0, 0);
          c.fillStyle = '#fff3c4'; c.fillText(pp.txt, 0, 0); c.restore();
        });
      }

      floats.forEach(function(f, j){
        var a = Math.max(0, 1 - f.t/1.2), y = G.H*0.42 - f.t*40 - j*4;
        c.font = '400 26px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 5; c.strokeStyle = 'rgba(16,24,38,' + a*0.6 + ')'; c.strokeText(f.txt, G.W/2, y);
        c.fillStyle = f.col; c.globalAlpha = a; c.fillText(f.txt, G.W/2, y); c.globalAlpha = 1;
      });

      if(startT > 0 && inst.status === 'play') bigWord(c, startT > 0.45 ? C.t('runReady') : C.t('runGo'), 1);

      var spd = Math.max(0, Math.min(1, (S.v - 11.5)/5));
      if(spd > 0 && !S.over && inst.status === 'play' && startT <= 0 && timeK > 0.5){
        c.save(); c.lineCap = 'round';
        var cxs = G.W/2, cys = G.H*0.42;
        for(var sl = 0; sl < 14; sl++){
          var seed = Math.floor(time*9) + sl*7.13, ang = (sl/14)*Math.PI*2 + Math.sin(seed)*0.2;
          var r0 = Math.max(G.W, G.H)*(0.42 + 0.08*Math.abs(Math.sin(seed*1.7))), len = (40 + 60*Math.abs(Math.sin(seed*2.3)))*spd;
          var ax = Math.cos(ang), ay = Math.sin(ang);
          c.strokeStyle = 'rgba(255,255,255,' + (0.22*spd) + ')'; c.lineWidth = 2 + 2*spd;
          c.beginPath(); c.moveTo(cxs + ax*r0, cys + ay*r0); c.lineTo(cxs + ax*(r0 - len*3), cys + ay*(r0 - len*3)); c.stroke();
        }
        c.restore();
      }

      if(teach && lessonHold && tutNow && inst.status === 'play' && !crash){ lesson(c, tutNow.tut); }
      else if(!teach && tutNow && tutNow.z - S.d < S.v*1.5 && inst.status === 'play' && !crash){
        var need = tutNow.tut, msg = need === 'jump' ? C.t('runJump') : need === 'slide' ? C.t('runSlide') : C.t('runSwipe');
        var cy = G.H*0.3, pul = 1 + Math.sin(time*10)*0.06;
        c.save(); c.translate(G.W/2, cy); c.scale(pul, pul);
        c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#ff6b1a'; c.lineWidth = 4;
        c.beginPath();
        var ah = 22;
        if(need === 'jump'){ c.moveTo(0, -ah); c.lineTo(ah, 0); c.lineTo(ah*0.4, 0); c.lineTo(ah*0.4, ah); c.lineTo(-ah*0.4, ah); c.lineTo(-ah*0.4, 0); c.lineTo(-ah, 0); }
        else if(need === 'slide'){ c.moveTo(0, ah); c.lineTo(ah, 0); c.lineTo(ah*0.4, 0); c.lineTo(ah*0.4, -ah); c.lineTo(-ah*0.4, -ah); c.lineTo(-ah*0.4, 0); c.lineTo(-ah, 0); }
        else { c.moveTo(-ah*1.6, 0); c.lineTo(-ah*0.6, -ah*0.8); c.lineTo(-ah*0.6, ah*0.8); c.closePath(); c.moveTo(ah*1.6, 0); c.lineTo(ah*0.6, -ah*0.8); c.lineTo(ah*0.6, ah*0.8); }
        c.closePath(); c.fill(); c.stroke();
        c.restore();
        c.font = '400 22px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 5; c.strokeStyle = 'rgba(16,24,38,.55)'; c.strokeText(msg, G.W/2, cy + 42);
        c.fillStyle = '#ffffff'; c.fillText(msg, G.W/2, cy + 42);
      }
    }
    function lesson(c, need){
      var a = Math.min(1, holdT*6), i;
      var msg = need === 'jump' ? C.t('runJump') : need === 'slide' ? C.t('runSlide') : C.t('runSwipe');
      var num = need === 'swipe' ? 1 : need === 'jump' ? 2 : 3;

      var rp = where(), op = screenAt(0, 0.9, tutNow.z - S.d), mx = (rp.x + op.x)/2, my = (rp.y + op.y)/2;
      var R0 = Math.max(90, Math.hypot(rp.x - op.x, rp.y - op.y)*0.75), gr = c.createRadialGradient(mx, my, R0*0.7, mx, my, R0*2.2);
      gr.addColorStop(0, 'rgba(10,16,28,0)'); gr.addColorStop(1, 'rgba(10,16,28,' + 0.5*a + ')');
      c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);

      var pr = 1 + (holdT*1.4 % 1)*0.35;
      c.strokeStyle = 'rgba(255,214,90,' + (0.9 - (pr - 1)*2)*a + ')'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(op.x, op.y, 46*pr, 30*pr, 0, 0, Math.PI*2); c.stroke();

      var shake = wrongT < 0.4 ? Math.sin(wrongT*45)*7*(1 - wrongT/0.4) : 0, by = Math.max(G.H*0.27, 200);
      c.save(); c.globalAlpha = a; c.translate(G.W/2 + shake, by);
      c.font = '400 25px "Fredoka", "Poppins Text", sans-serif';
      var fs = Math.max(16, Math.min(25, 25*(G.W - 70)/c.measureText(msg).width));
      c.font = '400 ' + fs + 'px "Fredoka", "Poppins Text", sans-serif';
      var tw = Math.min(G.W - 32, c.measureText(msg).width + 44);
      C.clayCard(c, -tw/2, -26, tw, 64); C.claySlab(c, -50, -38, 100, 22, 11, '#f08a3c', {lift:2, pill:1});
      c.fillStyle = '#ffffff'; c.font = '900 12px "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(C.t('lessonN').replace('{n}', num), 0, -27);
      c.fillStyle = '#1b2331'; c.font = '400 ' + fs + 'px "Fredoka", "Poppins Text", sans-serif'; c.fillText(msg, 0, 10, G.W - 52);
      c.restore();

      var per = 1.15, ph = (holdT % per)/per, dx = 0, dy = 0, L = Math.min(110, G.H*0.12);
      if(need === 'jump') dy = -1; else if(need === 'slide') dy = 1; else dx = Math.floor(holdT/per) % 2 ? -1 : 1;
      var cx = G.W/2, cy = G.H*0.8, mv = ph < 0.18 ? 0 : ph < 0.62 ? (function(u){ return u*u*(3 - 2*u); })((ph - 0.18)/0.44) : 1;
      var fade = (ph < 0.08 ? ph/0.08 : ph > 0.82 ? Math.max(0, 1 - (ph - 0.82)/0.18) : 1)*a;
      var sx = cx - dx*L/2, sy = cy - dy*L/2, ex = sx + dx*L*mv, ey = sy + dy*L*mv;
      c.save(); c.globalAlpha = fade; c.lineCap = 'round';
      if(mv > 0){
        var tg = c.createLinearGradient(sx, sy, ex + 0.01, ey + 0.01);
        tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(1, 'rgba(255,255,255,.75)');
        c.strokeStyle = tg; c.lineWidth = 16; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      }
      if(ph < 0.34){ var rr = (ph/0.34); c.strokeStyle = 'rgba(255,255,255,' + (1 - rr) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 18 + rr*26, 0, Math.PI*2); c.stroke(); }

      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath();
      var hx = cx + dx*(L/2 + 30), hy = cy + dy*(L/2 + 30), ux = dx, uy = dy, vx = -uy, vy = ux;
      C.clayLine(c, [[hx - ux*6 + vx*15, hy - uy*6 + vy*15], [hx + ux*10, hy + uy*10], [hx - ux*6 - vx*15, hy - uy*6 - vy*15]], '#f7f0e6', 9);

      c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
      c.shadowColor = 'transparent'; C.clayBall(c, ex, ey, 18 - (ph > 0.14 && ph < 0.66 ? 2 : 0), '#f08a3c'); C.clayBall(c, ex, ey, 11 - (ph > 0.14 && ph < 0.66 ? 1 : 0), '#fff6ea');
      c.restore();
    }
    function bigWord(c, txt, a){
      c.font = '400 44px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 7; c.strokeStyle = 'rgba(16,24,38,' + 0.55*a + ')'; c.strokeText(txt, G.W/2, G.H*0.36);
      c.fillStyle = '#ffffff'; c.fillText(txt, G.W/2, G.H*0.36);
    }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = function(){}; inst.pointer = pointer; inst.go = go;
    inst.__view = function(){ return view3d; };
    inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud; inst.continueAfterLoss = continueAfterLoss;
    inst.dispose = function(){ if(view3d){ view3d.dispose(); view3d = null; } };
    inst.state = S; inst.__S = S; inst.__level = level; inst.__lesson = function(){ return lessonHold && tutNow ? tutNow.tut : null; }; inst.__skipStart = function(){ startT = 0; }; inst.__is3d = use3d; inst.__view = function(){ return view3d; };
    if(api.firstTime && !teach) inst.tip = C.t('tutRun');
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.run = {
    id:'run', titleKey:'gameRun', boosters:['hat','magnet'],
    generate:function(n){ return {n:n, seed:9001 + n*7333, winter:C.season().id === 'winter', P:RL.params(n)}; },
    create:create
  };
})();
