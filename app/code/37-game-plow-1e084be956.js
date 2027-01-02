


(function(){
  'use strict';
  var C = window.Core, PL = window.PlowLogic;
  var HOUSE = ['#c9574d','#d99a3a','#3f9a9a','#8a5aa8','#4a7fc1','#bf6a3b'];
  var SPEED = 15;



  var PLOW_ART = null;
  try { var plowIm = new Image(); plowIm.onload = function(){ PLOW_ART = plowIm; }; plowIm.src = 'assets/ui/plow.webp'; } catch(e){}




  var ROOF_ART = null, ROOF_R = [[0, 0, 256, 256], [256, 0, 256, 256], [512, 0, 256, 256], [768, 0, 256, 256],
                                 [0, 256, 256, 256], [256, 256, 256, 256], [512, 256, 256, 256], [768, 256, 256, 256]];
  try { var roofIm = new Image(); roofIm.onload = function(){ ROOF_ART = roofIm; }; roofIm.src = 'assets/ui/pl_roofs.webp'; } catch(e){}


  var SNOW_ART = null, ROAD_ART = null, ROAD0_ART = null;




  var HOUSE_ART = null, FACE_Y0 = 138, FACE_Y1 = 228, FACE_H = 0.2;
  try { var hsIm = new Image(); hsIm.onload = function(){ HOUSE_ART = hsIm; }; hsIm.src = 'assets/ui/pl_houses.webp'; } catch(e){}
  try { var snIm = new Image(); snIm.onload = function(){ SNOW_ART = snIm; }; snIm.src = 'assets/ui/pl_snow.webp'; } catch(e){}
  try { var rdIm = new Image(); rdIm.onload = function(){ ROAD_ART = rdIm; }; rdIm.src = 'assets/ui/pl_road.webp'; } catch(e){}
  try { var r0Im = new Image(); r0Im.onload = function(){ ROAD0_ART = r0Im; }; r0Im.src = 'assets/ui/pl_road0.webp'; } catch(e){}



  var FRONT_ART = null, FRONT_R = [[0, 0, 290, 153], [300, 0, 290, 153], [0, 170, 290, 148], [300, 170, 290, 153],
                                    [0, 340, 290, 154], [300, 340, 290, 144], [0, 510, 290, 151], [300, 510, 290, 152]];
  try { var frIm = new Image(); frIm.onload = function(){ FRONT_ART = frIm; }; frIm.src = 'assets/ui/pl_fronts.webp'; } catch(e){}

  var PINE_ART = null;
  try { var pineIm = new Image(); pineIm.onload = function(){ PINE_ART = pineIm; }; pineIm.src = 'assets/ui/map_pine_snow.webp'; } catch(e){}

  function create(level, n, api){
    var W = level.W, H = level.H, road = level.road.slice(), kind = level.kind ? level.kind.slice() : new Uint8Array(W*H);
    var LV = {W:W, H:H, road:road, kind:kind, start:level.start, dir:level.dir || null, tun:level.tun || null, depot:level.depot == null ? null : level.depot};
    var TILE = ['', 'pl_hydrant', 'pl_snowman', 'pl_buried', 'pl_ice', 'pl_drift', 'pl_oneway', 'pl_round', 'pl_deep', 'pl_salt', 'pl_fuel'];
    TILE.forEach(function(nm){ if(nm) C.uiImg(nm); }); if(LV.depot != null) C.uiImg('pl_depot'); if(level.rail){ C.uiImg('pl_railopen'); C.uiImg('pl_railshut'); } C.uiImg('pw_salt'); C.uiImg('pw_blade'); C.uiImg('pw_tow'); C.uiImg('bf_' + C.seasonId());
    var S = {
      pos:level.start, cleared:new Uint8Array(W*H), dirOf:new Int8Array(W*H).fill(-1),
      moves:0, hist:[], anim:null, queue:null, time:0, over:false, winT:-1,
      parts:[], floats:[], hintDir:-1, hintT:0, face:1, tut:0, undos:0, shake:0,
      trail:[level.start],
      icePass:new Uint8Array(W*H), wide:false, cracks:[], towT:-1
    };
    S.cleared[S.pos] = 1;


    var FUEL = level.fuel || null; S.fuel = FUEL ? FUEL.tank + (api.ease || 0)*3 : null; S.fuelPop = 0; if(FUEL) C.uiImg('pl_can');
    var nRoad = 0;
    for(var i = 0; i < W*H; i++) nRoad += road[i];
    (function(){ var best = -1, d, sc; for(d = 0; d < 4; d++){ sc = (roadAt(S.pos, d) ? 2 : 0) + (roadAt(S.pos, (d + 2) % 4) ? 1 : 0) + (d === 1 ? .5 : 0); if(sc > best){ best = sc; S.face = d; } } S.ang = S.face*Math.PI/2; S.av = 0; S.lead = leadFor(); })();
    var G = null, blockCol = {}, park = {};

    var STYLE_PAL = {brick:['#a4472f','#8f3f2e','#b5603f','#7d3a2a','#9a5236','#c0714a'],
                     greystone:['#a9a397','#8f8b84','#b9b3a7','#7f7a72','#c4beb2','#9a948a'],
                     victorian:['#d98fa3','#7fbfae','#e8c46a','#8fa6dd','#e7a07a','#a98fd0']};
    var place0 = window.Places && window.Places.current(), PAL = (place0 && STYLE_PAL[place0.style]) || HOUSE;
    var PW = {salt:11, blade:22, plowtow:26};
    var inst = {status:'play', result:null, lose:null, tip:null, subtitle:null, showHud:true,
      boosters:['undo','hint'].concat(C.pw.open(n, PW).filter(function(id){ return id !== 'plowtow' || level.buried; }))};
    (function(){ var said = false;
      [['hydrant', 'newPlHydrant'], ['ice', 'newPlIce'], ['snowman', 'newPlSnowman'], ['drift', 'newPlDrift'], ['buried', 'newPlBuried'], ['oneway', 'newPlOneway'], ['round', 'newPlRound'], ['packed', 'newPlPacked'], ['hasDepot', 'newPlDepot'], ['salt', 'newPlSalt'], ['fuel', 'newPlFuel'], ['tunnel', 'newPlTunnel'], ['rail', 'newPlRail']].forEach(function(q){ if(!said && level[q[0]]) said = C.newTip(inst, api, 'pl_' + q[0], q[1]); });
      [['salt', 'newPwSalt'], ['blade', 'newPwBlade']].forEach(function(q){ if(!said && n >= PW[q[0]]) said = C.newTip(inst, api, 'pw_' + q[0], q[1]); });
    })();
    function clr(cell){ return !!S.cleared[cell]; }
    function runNow(d){ return PL.run(LV, S.pos, d, clr, S.moves); }
    function home(){ return LV.depot == null || S.pos === LV.depot; }
    function jump(a, b){ return !!LV.tun && a !== b && kind[a] === 11 && kind[b] === 11; }
    function slideNow(d){ var r = runNow(d), k = 0; while(k + 1 < r.cells.length && r.ds[k + 1] === d && !jump(r.cells[k], r.cells[k + 1])) k++; return r.cells[k]; }


    (function(){
      var seen = new Int16Array(W*H).fill(-1), b = 0, rng = window.DetourLogic.mulberry32(n*31 + 7);
      for(var s = 0; s < W*H; s++){
        if(road[s] || kind[s] || seen[s] >= 0) continue;
        var stack = [s], col = PAL[Math.floor(rng()*PAL.length)], isPark = rng() < 0.22;
        seen[s] = b;
        while(stack.length){
          var c = stack.pop(), x = c % W, y = (c - x)/W;
          blockCol[c] = col; if(isPark) park[c] = 1;
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
            var nx = x + d[0], ny = y + d[1], k = ny*W + nx;
            if(nx < 0 || ny < 0 || nx >= W || ny >= H || road[k] || kind[k] || seen[k] >= 0) return;
            seen[k] = b; stack.push(k);
          });
        }
        b++;
      }
    })();

    function layout(g){
      G = g;
      G.gl = G.frm = G.trk = G.snowPat = null;
      G.top = 58; G.top += C.cutTop || 0;
      var avW = g.W - 24, avH = g.H - G.top - 18;
      G.cell = Math.floor(Math.min(avW/W, avH/H));
      G.bw = G.cell*W; G.bh = G.cell*H;
      G.bx = Math.round((g.W - G.bw)/2);

      var spare = avH - G.bh;
      G.band = spare >= 110 ? Math.min(220, spare - 36) : 0;
      G.by = G.band ? Math.round(G.top + G.band + 22) : Math.round(G.top + (avH - G.bh)/2 + 4);
      inst.noPal = G.by + G.bh > g.H - 62;
    }



    function roadAt(cell, d){ var x = cell % W + PL.DX[d], y = Math.floor(cell/W) + PL.DY[d]; return x >= 0 && y >= 0 && x < W && y < H && !!LV.road[y*W + x]; }
    function leadFor(){ return !S.anim && roadAt(S.pos, S.face) && !roadAt(S.pos, (S.face + 2) % 4) ? 0.62 : 0; }
    function cxy(cell){ var x = cell % W, y = (cell - x)/W; return {x:G.bx + (x + 0.5)*G.cell, y:G.by + (y + 0.5)*G.cell}; }
    function clearedCount(){ var k = 0; for(var i = 0; i < W*H; i++) if(road[i] && S.cleared[i]) k++; return k; }


    function go(d){
      if(S.over) return;
      if(S.anim){ S.queue = d; return; }
      var rn = runNow(d), end = rn.end;
      S.face = d;
      if(rn.cells.length < 2){ S.shake = 0.25; C.sfx.bump(); C.haptic(14);
        if(rn.why){ var wp = plowXY(); float(wp.x, wp.y - G.cell*0.7, C.t(rn.why === 6 ? 'plOneWay' : rn.why === 12 ? 'plTrain' : 'plRunUp'), '#ffffff', 16); }
        return; }
      S.hist.push({pos:S.pos, cleared:S.cleared.slice(), dirOf:S.dirOf.slice(), moves:S.moves, trail:S.trail.slice(), icePass:S.icePass.slice(), fuel:S.fuel, kind:kind.slice()});
      S.moves++;
      if(S.fuel != null && !C.save.relax && !(S.hintT > 0 && S.hintDir === d)) S.fuel--;
      var cells = rn.cells, trail0 = S.trail.length;
      for(var ti = 1; ti < cells.length - 1; ti++){ if(jump(cells[ti], cells[ti + 1])) S.trail.push(cells[ti], -1, cells[ti + 1]); else if(rn.ds[ti + 1] !== rn.ds[ti]) S.trail.push(cells[ti]); }
      S.trail.push(end);
      S.anim = {cells:cells, ds:rn.ds, d:d, t:0, T:(cells.length - 1)/SPEED + 0.1, from:S.pos, to:end, hit:{}, wide:S.wide, trail0:trail0};
      if(S.wide){ S.wide = false; api.refresh(); }
      if(kind[end] === 5 && !S.cleared[end]) S.anim.drift = end;
      S.hintDir = -1; S.hintT = 0;
      C.sfx.go(); C.haptic(8);
      if(S.tut){ S.tut = 0; }
      api.refresh();
    }
    function stepAnim(dt){
      var a = S.anim;
      a.t += dt;
      var u = Math.min(1, a.t/Math.max(a.T, 0.05)), e = C.trapez(a.t, a.T, 0.06, 0.14), reach = Math.floor(e*(a.cells.length - 1) + 0.5);
      S.face = a.ds[Math.min(a.cells.length - 1, Math.floor(e*(a.cells.length - 1)) + 1)];
      for(var k = 0; k <= reach; k++){
        var c = a.cells[k], dk = a.ds[k];
        if(!a.hit[c]){ a.hit[c] = 1;
          if(kind[c] === 4 && !S.cleared[c]){ S.icePass[c]++; crack(c, S.icePass[c] >= 2); if(S.icePass[c] < 2){ S.dirOf[c] = dk; continue; } }
          if(a.wide) [1, -1].forEach(function(sd){ var sx = (c % W) + PL.DY[dk]*sd, sy = Math.floor(c/W) - PL.DX[dk]*sd, sc = sy*W + sx;
            if(sx < 0 || sy < 0 || sx >= W || sy >= H || !road[sc] || S.cleared[sc]) return; S.cleared[sc] = 1; S.icePass[sc] = 2; S.dirOf[sc] = dk; puffAt(sc); picked(sc); });
          if(kind[c] === 5 && !S.cleared[c]){ S.shake = 0.2; C.haptic(12); puffAt(c); puffAt(c); }
        }
        if(kind[c] === 4 && !S.cleared[c] && S.icePass[c] < 2) continue;
        if(!S.cleared[c]){
          S.cleared[c] = 1; S.dirOf[c] = dk; picked(c);
          var p = cxy(c);
          for(var j = 0; j < 4; j++){
            var side = j % 2 ? 1 : -1, px = PL.DY[dk]*side, py = -PL.DX[dk]*side;
            S.parts.push({x:p.x, y:p.y, vx:px*(70 + Math.random()*80) + PL.DX[dk]*40, vy:py*(70 + Math.random()*80) + PL.DY[dk]*40 - 30,
                          life:0, T:.45 + Math.random()*.3, r:2 + Math.random()*2.5});
          }
          if(S.time - (S.lastTick || 0) > 0.03){ S.lastTick = S.time; C.sfx.board(Math.min(14, clearedCount()/2)); }
        } else S.dirOf[c] = S.dirOf[c] < 0 ? dk : S.dirOf[c];
      }
      if(u >= 1){
        S.pos = a.to; S.anim = null; C.haptic(6); S.face = a.ds[a.ds.length - 1]; S.settle = {t:0, d:S.face};
        if(a.drift != null){ var dp = cxy(a.drift); float(dp.x, dp.y - G.cell*0.5, C.t('plDeep'), '#ffffff', 16); }
        if(clearedCount() >= nRoad){
          if(home()){ S.over = true; S.winT = 0; winBurst(); return; }
          if(!S.homeSaid){ S.homeSaid = 1; var hp = cxy(LV.depot); float(hp.x, hp.y - G.cell*0.65, C.t('plHome'), '#ffd34d', 15); C.sfx.coin(); }
        }
        if(S.fuel != null && S.fuel <= 0 && !C.save.relax){
          S.queue = null; S.over = true; C.sfx.bumpTone(); C.haptic([20, 40, 20]); inst.status = 'lost';
          inst.lose = {title:C.t('plDry'), sub:C.t('plDrySub'), extraStop:false, undo:true}; api.refresh(); return;
        }
        if(S.queue != null){ var q = S.queue; S.queue = null; go(q); }
      }
    }

    function picked(c){
      if(kind[c] === 10 && FUEL){ kind[c] = 0; S.fuel += FUEL.add; S.fuelPop = 0.6; var fp = cxy(c); float(fp.x, fp.y - G.cell*0.6, C.t('plFuelUp').replace('{n}', FUEL.add), '#ffd34d', 17); C.fx.burst(fp.x, fp.y, 7, 'mix'); C.sfx.clear(); C.haptic([8, 24, 8]); }
      if(kind[c] === 9){
        kind[c] = 0; var sp = cxy(c); float(sp.x, sp.y - G.cell*0.6, C.t('plSaltBox'), '#ffffff', 16); C.sfx.clear(); C.haptic([8, 20, 8, 20, 8]); S.saltT = 0; S.saltAt = c;
        for(var i9 = 0; i9 < W*H; i9++){ if(!road[i9] || S.cleared[i9] || (kind[i9] !== 4 && kind[i9] !== 5 && kind[i9] !== 8)) continue;
          if(kind[i9] === 4 && S.icePass[i9] >= 1){ S.cleared[i9] = 1; if(S.dirOf[i9] < 0) S.dirOf[i9] = 0; }
          kind[i9] = 0; S.icePass[i9] = 0; puffAt(i9); }
      }
    }

    function puffAt(cell){ var p = cxy(cell); for(var j = 0; j < 7; j++){ var a2 = Math.random()*6.283, v = 40 + Math.random()*90;
      S.parts.push({x:p.x, y:p.y, vx:Math.cos(a2)*v, vy:Math.sin(a2)*v - 40, life:0, T:.5 + Math.random()*.3, r:2.5 + Math.random()*3}); } }
    function crack(cell, gone){ var p = cxy(cell); S.cracks.push({x:p.x, y:p.y, t:0, gone:gone}); C.sfx.bump(); C.haptic(gone ? 10 : 6);
      for(var j = 0; j < 8; j++){ var a3 = Math.random()*6.283, v3 = 50 + Math.random()*100; S.parts.push({x:p.x, y:p.y, vx:Math.cos(a3)*v3, vy:Math.sin(a3)*v3 - 50, life:0, T:.45, r:2 + Math.random()*2, ice:1}); }
      if(gone) float(p.x, p.y - G.cell*0.45, C.t('plIceGone'), '#e8f6ff', 15); }
    function float(x, y, text, col){ S.floats.push({x:x, y:y, txt:text, col:col, t:0}); }
    function countRoad(){ nRoad = 0; for(var i2 = 0; i2 < W*H; i2++) nRoad += road[i2]; }
    function salt(){
      var any = false; for(var i3 = 0; i3 < W*H; i3++) if(road[i3] && (kind[i3] === 4 || kind[i3] === 5) && !S.cleared[i3]) any = true;
      if(!any || !C.pw.pay(api, 'salt')) return false;
      for(i3 = 0; i3 < W*H; i3++) if(road[i3] && (kind[i3] === 4 || kind[i3] === 5) && !S.cleared[i3]){ S.cleared[i3] = 1; S.icePass[i3] = 2; puffAt(i3); }
      var pp = plowXY(); float(pp.x, pp.y - G.cell*0.7, C.t('plSalted'), '#ffffff', 17); C.sfx.lift(); C.haptic([8, 20, 8]);
      if(clearedCount() >= nRoad && home()){ S.over = true; S.winT = 0; } return true;
    }
    function blade(){ if(S.wide || !C.pw.pay(api, 'blade')) return false; S.wide = true; var pp = plowXY(); float(pp.x, pp.y - G.cell*0.7, C.t('plWide'), '#ffffff', 17); C.sfx.lift(); return true; }
    function tow(){
      var best = -1, bd = 1e9; for(var i4 = 0; i4 < W*H; i4++) if(kind[i4] === 3){ var dd = Math.abs(i4 % W - S.pos % W) + Math.abs(Math.floor(i4/W) - Math.floor(S.pos/W)); if(dd < bd){ bd = dd; best = i4; } }
      if(best < 0 || !C.pw.pay(api, 'plowtow')) return false;
      kind[best] = 0; road[best] = 1; S.cleared[best] = 1; S.dirOf[best] = -1; countRoad(); S.towT = 0; S.towAt = best; puffAt(best); puffAt(best);
      var tp = cxy(best); float(tp.x, tp.y - G.cell*0.5, C.t('plTowed'), '#ffd34d', 17); C.sfx.go(); C.haptic([10, 30, 10]); api.repaint && api.repaint(); return true;
    }
    function winBurst(){
      var roads = []; for(var i6 = 0; i6 < W*H; i6++) if(road[i6]) roads.push(i6);
      for(var j6 = 0; j6 < 5 && roads.length; j6++){ var pc = cxy(roads[Math.floor(Math.random()*roads.length)]); (function(pc, d){ setTimeout(function(){ C.fx.burst(pc.x, pc.y, 6, 'stars'); }, d); })(pc, j6*110); }
    }
    function plowXY(){
      if(!S.anim) return cxy(S.pos);
      var a = S.anim, u = C.trapez(a.t, a.T, 0.06, 0.14), f = u*(a.cells.length - 1), i0 = Math.max(0, Math.min(a.cells.length - 2, Math.floor(f))), t = f - i0;
      if(jump(a.cells[i0], a.cells[i0 + 1])){ S.dark = t < .5 ? 1 - t*2 : t*2 - 1; return cxy(a.cells[t < .5 ? i0 : i0 + 1]); } S.dark = 1;
      var p0 = cxy(a.cells[i0]), p1 = cxy(a.cells[i0 + 1]);
      return {x:p0.x + (p1.x - p0.x)*t, y:p0.y + (p1.y - p0.y)*t};
    }


    function paintStatic(c){
      var sn = C.season();
      var g = c.createLinearGradient(0, 0, 0, G.H);
      g.addColorStop(0, '#e8e4ec'); g.addColorStop(1, '#f6f2f0');
      c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      C.clayFlat(c, 0, 0, G.W, G.H, null, 0.7);
      var PL = window.Places;
      if(G.band && PL.current()){
        var wx = 12, wy = G.top, ww = G.W - 24, wh = G.band;
        c.save(); C.rrect(c, wx, wy, ww, wh, 14); c.clip(); PL.drawBand(c, wx, wy, ww, wh, {}); c.restore();
        C.clayRim(c, wx, wy, ww, wh, 14, '#fff6ea', 3.4);
        if(C.amb && PL.drawBand.last) C.amb.region(wx + 3, wy + 3, ww - 6, wh - 6, {fall:PL.drawBand.last.season, n:14, sc:0.65, round:11});
      }
      if(C.amb) C.amb.region(G.bx, G.by, G.bw, G.bh, {fall:'winter', n:16, sc:0.8, round:8});
      c.save();
      c.shadowColor = 'rgba(16,24,38,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
      c.fillStyle = '#5d5862'; C.rrect(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, 14); c.fill();
      c.restore();
      C.claySlab(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, 14, '#5d5862', {lift:0, k:0.5});
      var cs = G.cell, x, y, k;
      G.faces = [];
      for(y = 0; y < H; y++) for(x = 0; x < W; x++){
        k = y*W + x;
        var px = G.bx + x*cs, py = G.by + y*cs;
        if(road[k]){
          if(ROAD0_ART) c.drawImage(ROAD0_ART, px - 0.5, py - 0.5, cs + 1, cs + 1);
          else { c.fillStyle = '#6a6470'; c.fillRect(px, py, cs, cs); }
          continue;
        }
        if(kind[k] >= 1 && kind[k] <= 3){
          var tim = C.uiImg(TILE[kind[k]]);
          if(ROAD0_ART) c.drawImage(ROAD0_ART, px - 0.5, py - 0.5, cs + 1, cs + 1);
          if(tim) c.drawImage(tim, px - cs*0.02, py - cs*0.02, cs*1.04, cs*1.04); else { c.fillStyle = '#e8eef4'; c.fillRect(px, py, cs, cs); }
          continue;
        }
        if(park[k]){
          if(PINE_ART){
            if(SNOW_ART) c.drawImage(SNOW_ART, (x*97) % 128, (y*61) % 128, 256, 256, px - 0.5, py - 0.5, cs + 1, cs + 1);
            else { c.fillStyle = '#eef3f6'; c.fillRect(px, py, cs, cs); }
            c.fillStyle = 'rgba(156,199,166,.35)'; c.beginPath(); c.ellipse(px + cs*0.5, py + cs*0.62, cs*0.42, cs*0.28, 0, 0, Math.PI*2); c.fill();
            var ph = cs*1.02, pw = ph*PINE_ART.width/PINE_ART.height;
            C.softShade(c, px + cs*0.56, py + cs*0.9, pw*0.42, cs*0.09, .16);
            c.drawImage(PINE_ART, px + cs/2 - pw/2, py + cs*0.96 - ph, pw, ph);
            continue;
          }
          c.fillStyle = '#9cc7a6'; c.fillRect(px, py, cs, cs);
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(px + cs*0.3, py + cs*0.75, cs*0.22, cs*0.1, 0, 0, Math.PI*2); c.fill();
          {
            c.fillStyle = 'rgba(30,60,40,.18)'; c.beginPath(); c.arc(px + cs*0.55, py + cs*0.6, cs*0.32, 0, Math.PI*2); c.fill();
            c.fillStyle = '#3f7d55'; c.beginPath(); c.arc(px + cs*0.5, py + cs*0.48, cs*0.3, 0, Math.PI*2); c.fill();
            c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(px + cs*0.44, py + cs*0.42, cs*0.17, 0, Math.PI*2); c.fill();
          }
          continue;
        }


        var col = blockCol[k] || HOUSE[0];
        if(ROOF_ART){


          var south0 = y === H - 1 || road[k + W], hsh = (x*7 + y*13 + n*3 + 480) % 16, R = ROOF_R[hsh % 8];
          if(south0 && HOUSE_ART){




            var hi = (x*5 + y*3 + n + 160) % 16, Rr = ROOF_R[hi % 8], rh2 = cs*(1 - FACE_H), hx = (hi % 4)*256, hy = (Math.floor(hi/4) % 2)*256;
            c.save(); c.translate(px + cs/2, py);
            if(hi >= 8) c.scale(-1, 1);
            c.drawImage(ROOF_ART, Rr[0], Rr[1], Rr[2], Rr[3], -cs/2 - 0.5, -0.5, cs + 1, rh2 + 1);
            c.drawImage(HOUSE_ART, hx, hy + FACE_Y0, 256, FACE_Y1 - FACE_Y0, -cs/2 - 0.5, rh2 - cs*0.015, cs + 1, cs - rh2 + cs*0.015 + 0.5);
            c.restore();
            continue;
          }
          var fh = FRONT_ART && south0 ? cs*0.52 : 0, rh = fh ? cs - fh + cs*0.08 : south0 ? cs*0.8 : cs;
          if(south0 && !fh){
            c.fillStyle = col; c.fillRect(px + 1, py + cs*0.62, cs - 2, cs*0.38);
            c.fillStyle = 'rgba(20,16,24,.4)'; c.fillRect(px + 1, py + cs*0.62, cs - 2, cs*0.38);
            c.fillStyle = '#ffe2a0'; c.fillRect(px + cs*0.24, py + cs*0.84, cs*0.16, cs*0.1); c.fillRect(px + cs*0.6, py + cs*0.84, cs*0.16, cs*0.1);
          }
          c.save(); c.translate(px + cs/2, py);
          if(hsh >= 8) c.scale(-1, 1);
          c.drawImage(ROOF_ART, R[0], R[1], R[2], R[3]*Math.min(1, rh/cs), -cs/2 - 0.5, -0.5, cs + 1, rh + 1);
          c.restore();
          if(fh){
            var F = FRONT_R[(x*3 + y*5 + n + 800) % 8];
            c.drawImage(FRONT_ART, F[0], F[1], F[2], F[3], px - 0.5, py + cs - fh, cs + 1, fh);
          }
          continue;
        }
        c.fillStyle = col; c.fillRect(px, py, cs, cs);
        c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(px + cs*0.12, py + cs*0.12, cs*0.76, cs*0.5);
        c.fillStyle = 'rgba(255,255,255,.78)'; C.rrect(c, px + cs*0.16, py + cs*0.14, cs*0.5, cs*0.26, cs*0.1); c.fill();
        c.strokeStyle = 'rgba(30,24,30,.35)'; c.lineWidth = 2;
        if(y === 0 || road[k - W]){ c.beginPath(); c.moveTo(px, py + 1); c.lineTo(px + cs, py + 1); c.stroke(); }
        if(x === 0 || road[k - 1]){ c.beginPath(); c.moveTo(px + 1, py); c.lineTo(px + 1, py + cs); c.stroke(); }
        if(x === W - 1 || road[k + 1]){ c.beginPath(); c.moveTo(px + cs - 1, py); c.lineTo(px + cs - 1, py + cs); c.stroke(); }
        var south = y === H - 1 || road[k + W];
        if(south){
          c.fillStyle = 'rgba(20,16,24,.42)'; c.fillRect(px, py + cs*0.74, cs, cs*0.26);
          c.fillStyle = '#ffe2a0'; c.fillRect(px + cs*0.24, py + cs*0.8, cs*0.18, cs*0.12); c.fillRect(px + cs*0.58, py + cs*0.8, cs*0.18, cs*0.12);
        }
        if((x*5 + y*11) % 4 === 0){ c.fillStyle = 'rgba(40,30,30,.55)'; c.fillRect(px + cs*0.66, py + cs*0.46, cs*0.14, cs*0.14); }
        C.rrect(c, px, py, cs, cs, cs*0.12); C.clayShade(c, px, py, cs, cs, .55);
      }
      c.beginPath(); c.rect(G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12); C.clayShade(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, .25);
      C.boardFrame(c, G.bx - 7, G.by - 7, G.bw + 14, G.bh + 14, 14);
    }



    function drawTracks(c){
      if(!ROAD0_ART) return;
      var cs = G.cell, segs = [[]], tr = S.trail;
      if(S.anim){
        var an = S.anim, fa = C.trapez(an.t, an.T, 0.06, 0.14)*(an.cells.length - 1), ia = Math.floor(fa), aq; tr = tr.slice(0, an.trail0);
        for(aq = 1; aq <= ia && aq < an.cells.length; aq++){ if(jump(an.cells[aq - 1], an.cells[aq])) tr.push(-1); tr.push(an.cells[aq]); }
      }
      tr.forEach(function(q){
        if(q < 0){ segs.push([]); return; }
        var sg = segs[segs.length - 1], pt = cxy(q), m = sg.length, u = sg[m - 1], v = sg[m - 2], on = m > 1 && ((u.x === v.x && pt.x === u.x && (pt.y - u.y)*(u.y - v.y) > 0) || (u.y === v.y && pt.y === u.y && (pt.x - u.x)*(u.x - v.x) > 0));
        if(on) sg[m - 1] = pt; else sg.push(pt); });
      if(S.anim) segs[segs.length - 1].push(plowXY());
      segs = segs.filter(function(q){ return q.length > 1; }); if(!segs.length) return;
      var k = Math.min(3, window.devicePixelRatio || 1), tw = Math.ceil(G.bw*k), th = Math.ceil(G.bh*k);
      if(!G.trk || G.trk.width !== tw || G.trk.height !== th){ G.trk = document.createElement('canvas'); G.trk.width = tw; G.trk.height = th; }
      var t = G.trk.getContext('2d');
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, tw, th);
      t.setTransform(k, 0, 0, k, -G.bx*k, -G.by*k);
      t.beginPath(); segs.forEach(function(pts){ t.moveTo(pts[0].x, pts[0].y);
      for(var i = 1; i < pts.length - 1; i++){
        var a = pts[i - 1], b = pts[i], n2 = pts[i + 1];
        var r = Math.min(cs*0.42, Math.hypot(b.x - a.x, b.y - a.y)/2, Math.hypot(n2.x - b.x, n2.y - b.y)/2);
        if(r > 1) t.arcTo(b.x, b.y, n2.x, n2.y, r); else t.lineTo(b.x, b.y);
      }
      t.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); });
      t.lineJoin = 'round'; t.lineCap = 'butt';
      t.strokeStyle = '#1c1c22'; t.lineWidth = cs*0.58; t.stroke();
      t.globalCompositeOperation = 'destination-out';
      t.lineWidth = cs*0.36; t.stroke();
      t.setLineDash([cs*0.035, cs*0.045]); t.lineWidth = cs*0.6; t.globalAlpha = 0.55; t.stroke();
      t.setLineDash([]); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over';
      c.save();
      c.globalAlpha = 0.42; c.drawImage(G.trk, G.bx, G.by, G.bw, G.bh);
      c.restore();
    }
    function isBldg(k){ return !road[k] && !park[k] && !(kind[k] >= 1 && kind[k] <= 3); }
    function groundLayers(c){
      var dpr = Math.max(1, Math.min(3, (c.canvas && c.canvas.width/G.W) || 1)), cs = G.cell, pad = Math.ceil(cs*0.6);
      var key = cs + ',' + G.bx + ',' + G.by + ',' + dpr;
      if(G.gl && G.gl.key === key) return G.gl;
      var Wp = Math.ceil((G.bw + pad*2)*dpr), Hp = Math.ceil((G.bh + pad*2)*dpr), k, x, y;
      function mk(){ var cv = document.createElement('canvas'); cv.width = Wp; cv.height = Hp; var g = cv.getContext('2d'); g.scale(dpr, dpr); g.translate(pad - G.bx, pad - G.by); return {cv:cv, g:g}; }
      function cell(k){ var x = k % W, y = (k - x)/W; return {x0:G.bx + x*cs, y0:G.by + y*cs, x:x, y:y}; }
      var canBlur = (function(){ try { var t = document.createElement('canvas').getContext('2d'); t.filter = 'blur(2px)'; return t.filter === 'blur(2px)'; } catch(e){ return false; } })();
      function blurFill(g, path, col, r){
        if(canBlur){ g.save(); g.filter = 'blur(' + (r*dpr).toFixed(1) + 'px)'; g.fillStyle = col; g.fill(path); g.restore(); }
        else { g.save(); g.translate(-5000, 0); g.shadowColor = col; g.shadowBlur = r*2*dpr; g.shadowOffsetX = 5000*dpr; g.fillStyle = '#000'; g.fill(path); g.restore(); }
      }

      var sh = mk(), cast = new Path2D(), foot = new Path2D(), dx = cs*0.3, dy = cs*0.42;
      for(k = 0; k < W*H; k++){
        if(!isBldg(k)) continue; var q = cell(k), x0 = q.x0, y0 = q.y0, x1 = x0 + cs, y1 = y0 + cs;
        cast.moveTo(x0, y0); cast.lineTo(x1, y0); cast.lineTo(x1 + dx, y0 + dy); cast.lineTo(x1 + dx, y1 + dy); cast.lineTo(x0 + dx, y1 + dy); cast.lineTo(x0, y1); cast.closePath();
        foot.rect(x0 - cs*0.05, y0 - cs*0.04, cs*1.1, cs*1.1);
      }
      blurFill(sh.g, cast, 'rgba(56,64,112,.36)', cs*0.09);
      blurFill(sh.g, foot, 'rgba(46,52,92,.26)', cs*0.045);


      var bank = mk(), body = new Path2D(), seed = 7 + n*13;
      function rnd(){ seed = (seed*16807) % 2147483647; return (seed % 1000)/1000; }
      function open(x, y){ return x >= 0 && y >= 0 && x < W && y < H && !isBldg(y*W + x); }
      function ell(cx, cy, rx, ry){ body.moveTo(cx + rx, cy); body.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2); }
      for(k = 0; k < W*H; k++){
        if(!isBldg(k)) continue; var c0 = cell(k), X0 = c0.x0, Y0 = c0.y0, X1 = X0 + cs, Y1 = Y0 + cs, th = cs*0.075;
        var S_ = open(c0.x, c0.y + 1), E_ = open(c0.x + 1, c0.y), N_ = open(c0.x, c0.y - 1), W_ = open(c0.x - 1, c0.y), j, t, r;

        var RB = cs*.24, cse = S_ && E_, csw = S_ && W_, cne = N_ && E_, cnw = N_ && W_, a0, len;
        function heaps(x0, y0, dx, dy, len, out){ var m = Math.max(2, Math.round(len/cs*4)), u, q; for(u = 0; u < m; u++){ q = (u + 0.2 + rnd()*0.6)/m*len; r = cs*(0.065 + rnd()*0.045); ell(x0 + dx*q + (dx ? 0 : out), y0 + dy*q + (dx ? out : 0), dx ? r : r*0.62, dx ? r*0.62 : r); } }
        if(S_){ a0 = csw ? RB : 0; len = cs - a0 - (cse ? RB : 0); body.rect(X0 + a0, Y1 - cs*0.02, len, th); heaps(X0 + a0, Y1, 1, 0, len, th*0.55); }
        if(N_){ a0 = cnw ? RB : 0; len = cs - a0 - (cne ? RB : 0); body.rect(X0 + a0, Y0 - th + cs*0.02, len, th); heaps(X0 + a0, Y0, 1, 0, len, -th*0.5); }
        if(E_){ a0 = cne ? RB : 0; len = cs - a0 - (cse ? RB : 0); body.rect(X1 - cs*0.02, Y0 + a0, th, len); heaps(X1, Y0 + a0, 0, 1, len, th*0.5); }
        if(W_){ a0 = cnw ? RB : 0; len = cs - a0 - (csw ? RB : 0); body.rect(X0 - th + cs*0.02, Y0 + a0, th, len); heaps(X0, Y0 + a0, 0, 1, len, -th*0.5); }
        [[cse, 1, 1], [csw, -1, 1], [cne, 1, -1], [cnw, -1, -1]].forEach(function(q){ if(!q[0]) return; var ox = q[1] > 0 ? X1 - RB : X0 + RB, oy = q[2] > 0 ? Y1 - RB : Y0 + RB, u, an, rr = RB + th*.45, hr;
          for(u = 0; u <= 6; u++){ an = u/6*Math.PI/2; hr = th*(.62 + rnd()*.16); ell(ox + q[1]*Math.cos(an)*rr, oy + q[2]*Math.sin(an)*rr, hr, hr); }
          body.moveTo(ox + q[1]*RB, oy); body.lineTo(ox + q[1]*RB*1.02, oy + q[2]*RB*.55); body.lineTo(ox + q[1]*RB*.55, oy + q[2]*RB*1.02); body.lineTo(ox, oy + q[2]*RB); body.lineTo(ox + q[1]*RB*.5, oy + q[2]*RB*.866); body.lineTo(ox + q[1]*RB*.866, oy + q[2]*RB*.5); body.closePath(); });
      }
      var bg = bank.g;
      bg.save(); bg.translate(cs*0.035, cs*0.05); blurFill(bg, body, 'rgba(56,66,114,.32)', cs*0.04); bg.restore();
      bg.fillStyle = '#c3d1e6'; bg.fill(body);
      bg.save(); bg.clip(body);
      bg.translate(-cs*0.016, -cs*0.024); bg.fillStyle = '#edf3fa'; bg.fill(body);
      bg.translate(-cs*0.02, -cs*0.028); bg.fillStyle = 'rgba(255,255,255,.75)'; bg.fill(body);
      bg.restore();

      var op = new Path2D();
      for(k = 0; k < W*H; k++) if(!isBldg(k)){ var c1 = cell(k); op.rect(c1.x0 - 0.3, c1.y0 - 0.3, cs + 0.6, cs + 0.6); }
      G.gl = {key:key, sh:sh.cv, bank:bank.cv, open:op, pad:pad};
      return G.gl;
    }


    var SNOWQ = {};
    function snowShape(cs){
      var key = cs.toFixed(2) + '|' + G.bx.toFixed(1) + '|' + G.by.toFixed(1) + '|' + (PINE_ART ? 1 : 0), k; for(k = 0; k < W*H; k++) key += S.cleared[k] ? 1 : 0; if(SNOWQ.key === key) return SNOWQ;
      var body = new Path2D(), edge = new Path2D(), R = cs*.38, Q = cs*.30, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], h = cs/2, m = h + .3;
      function at(x, y){ if(x < 0 || y < 0 || x >= W || y >= H) return 0; var q = y*W + x; return road[q] ? (S.cleared[q] ? 2 : 1) : park[q] && PINE_ART ? 1 : 0; }
      for(k = 0; k < W*H; k++){
        var x = k % W, y = (k - x)/W, me = at(x, y), p = cxy(k), i, nb = D.map(function(d){ return at(x + d[0], y + d[1]); }); if(!me) continue;
        if(me === 2){ for(i = 0; i < 4; i++) if(nb[i] === 1 && nb[(i + 1) % 4] === 1){ var a = D[i], b = D[(i + 1) % 4], px = p.x + (a[0] + b[0])*m, py = p.y + (a[1] + b[1])*m;
            body.moveTo(px, py); body.lineTo(px - b[0]*Q, py - b[1]*Q); body.arcTo(px, py, px - a[0]*Q, py - a[1]*Q, Q); body.closePath();
            px = p.x + (a[0] + b[0])*h; py = p.y + (a[1] + b[1])*h; edge.moveTo(px - b[0]*Q, py - b[1]*Q); edge.arcTo(px, py, px - a[0]*Q, py - a[1]*Q, Q); } continue; }
        var rd = [0, 1, 2, 3].map(function(i){ var a = nb[i], b = nb[(i + 1) % 4]; return a !== 1 && b !== 1 && (a === 2 || b === 2); });
        body.moveTo(p.x, p.y - m); for(i = 0; i < 4; i++){ var a2 = D[i], b2 = D[(i + 1) % 4], cx = p.x + (a2[0] + b2[0])*m, cy = p.y + (a2[1] + b2[1])*m; if(rd[i]) body.arcTo(cx, cy, p.x + b2[0]*m, p.y + b2[1]*m, R); else body.lineTo(cx, cy); body.lineTo(p.x + b2[0]*m, p.y + b2[1]*m); } body.closePath();
        for(i = 0; i < 4; i++){ var d = D[i], n1 = D[(i + 1) % 4], n0 = D[(i + 3) % 4]; if(nb[i] === 2){
              var t0 = rd[(i + 3) % 4] ? R : at(x + d[0] + n0[0], y + d[1] + n0[1]) === 1 ? Q : 0, t1 = rd[i] ? R : at(x + d[0] + n1[0], y + d[1] + n1[1]) === 1 ? Q : 0, ex = p.x + d[0]*h, ey = p.y + d[1]*h;
              edge.moveTo(ex + n0[0]*(h - t0), ey + n0[1]*(h - t0)); edge.lineTo(ex + n1[0]*(h - t1), ey + n1[1]*(h - t1)); }
          if(rd[i]){ var qx = p.x + (d[0] + n1[0])*h, qy = p.y + (d[1] + n1[1])*h; edge.moveTo(qx - n1[0]*R, qy - n1[1]*R); edge.arcTo(qx, qy, qx - d[0]*R, qy - d[1]*R, R); } }
      }
      return (SNOWQ = {key:key, body:body, edge:edge});
    }
    function draw(c){
      var cs = G.cell, k, p;

      for(k = 0; k < W*H; k++){
        if(!road[k]) continue;
        p = cxy(k);
        if(S.cleared[k]){
          var d = S.dirOf[k];
          if(ROAD0_ART) continue;
          if(ROAD_ART && d >= 0){
            c.save(); c.translate(p.x, p.y); if(d === 1 || d === 3) c.rotate(Math.PI/2);
            c.drawImage(ROAD_ART, -cs/2 - 0.5, -cs/2 - 0.5, cs + 1, cs + 1); c.restore();
          } else if(!ROAD_ART){
            c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2;
            c.beginPath();
            if(d === 0 || d === 2){ c.moveTo(p.x - cs*0.2, p.y - cs/2); c.lineTo(p.x - cs*0.2, p.y + cs/2); c.moveTo(p.x + cs*0.2, p.y - cs/2); c.lineTo(p.x + cs*0.2, p.y + cs/2); }
            else if(d >= 0){ c.moveTo(p.x - cs/2, p.y - cs*0.2); c.lineTo(p.x + cs/2, p.y - cs*0.2); c.moveTo(p.x - cs/2, p.y + cs*0.2); c.lineTo(p.x + cs/2, p.y + cs*0.2); }
            c.stroke();
          }
          continue;
        }
        if(SNOW_ART) continue;

        c.fillStyle = '#f4f8fc'; c.fillRect(p.x - cs/2, p.y - cs/2, cs, cs);
        var ky = (k - k % W)/W;
        if(ky > 0 && !road[k - W]){ c.fillStyle = 'rgba(90,110,140,.22)'; c.fillRect(p.x - cs/2, p.y - cs/2, cs, cs*0.2); }
        c.fillStyle = 'rgba(170,195,220,.28)'; c.beginPath(); c.ellipse(p.x + cs*0.12, p.y + cs*0.14, cs*0.26, cs*0.1, 0, 0, Math.PI*2); c.fill();
        var tw = (Math.sin(S.time*3 + k*1.7) + 1)/2;
        if(tw > 0.85){ c.fillStyle = 'rgba(255,255,255,' + ((tw - 0.85)*6) + ')'; c.beginPath(); c.arc(p.x - cs*0.15, p.y - cs*0.18, 1.6, 0, Math.PI*2); c.fill(); }
      }
      drawTracks(c);



      if(SNOW_ART){
        if(!G.snowPat || G.snowPatC !== c || G.snowPatN !== C.night){ G.snowPat = c.createPattern(C.eveIm ? C.eveIm(SNOW_ART, 'pl_snow', 0.42) : SNOW_ART, 'repeat'); G.snowPatC = c; G.snowPatN = C.night; }
        var sp = G.snowPat, sk = cs*2.5/SNOW_ART.width;
        if(sp && sp.setTransform && window.DOMMatrix) sp.setTransform(new DOMMatrix([sk, 0, 0, sk, G.bx, G.by]));
        var sn = snowShape(cs);
        c.save(); c.beginPath(); for(k = 0; k < W*H; k++) if(road[k] && S.cleared[k]){ p = cxy(k); c.rect(p.x - cs/2 - .3, p.y - cs/2 - .3, cs + .6, cs + .6); } c.clip();
        c.lineCap = c.lineJoin = 'round'; c.translate(cs*.03, cs*.045); for(var sh3 = 0; sh3 < 4; sh3++){ c.strokeStyle = 'rgba(40,46,70,.10)'; c.lineWidth = cs*(.12 + sh3*.09); c.stroke(sn.edge); } c.restore();
        c.fillStyle = sp || '#f4f8fc'; c.fill(sn.body);
        c.save(); c.clip(sn.body); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(120,138,178,.20)'; c.lineWidth = cs*.30; c.stroke(sn.edge); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = cs*.17; c.stroke(sn.edge); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = cs*.09; c.stroke(sn.edge); c.restore();
        for(k = 0; k < W*H; k++){
          if(!road[k] || S.cleared[k]) continue;
          p = cxy(k);
          var tw2 = (Math.sin(S.time*3 + k*1.7) + 1)/2;
          if(tw2 > 0.9){ c.fillStyle = 'rgba(255,255,255,' + ((tw2 - 0.9)*8).toFixed(2) + ')'; c.beginPath(); c.arc(p.x - cs*0.15, p.y - cs*0.18, 1.5, 0, Math.PI*2); c.fill(); }
        }
      }



      if(SNOW_ART){
        var dl = groundLayers(c);
        if(dl){ c.save(); c.clip(dl.open); c.drawImage(dl.sh, G.bx - dl.pad, G.by - dl.pad, G.bw + dl.pad*2, G.bh + dl.pad*2); c.restore();
          c.drawImage(dl.bank, G.bx - dl.pad, G.by - dl.pad, G.bw + dl.pad*2, G.bh + dl.pad*2); }
      } else {
        var gp = C.grainPattern && C.grainPattern(c);
        if(gp){
          c.save(); c.beginPath();
          for(k = 0; k < W*H; k++){ if(road[k] && !S.cleared[k]){ p = cxy(k); c.rect(p.x - cs/2, p.y - cs/2, cs, cs); } }
          c.globalAlpha = 0.45; c.fillStyle = gp; c.fill(); c.restore();
        }
      }


      if(HOUSE_ART && G.faces && G.faces.length){
        var fh = cs*FACE_H;
        c.save(); c.beginPath(); c.rect(G.bx, G.by, G.bw, G.bh); c.clip();
        G.faces.forEach(function(f){
          var hx = (f.hi % 4)*256, hy = (Math.floor(f.hi/4) % 2)*256;
          c.save(); c.translate(f.x + cs/2, f.y);
          if(f.hi >= 8) c.scale(-1, 1);
          c.drawImage(HOUSE_ART, hx, hy + FACE_Y0, 256, FACE_Y1 - FACE_Y0, -cs/2, -cs*0.015, cs, fh + cs*0.015);
          c.restore();
        });
        c.restore();
      }

      if(PINE_ART && SNOW_ART){ var pnA = C.eveIm ? C.eveIm(PINE_ART, 'pl_pine', 0.42) : PINE_ART; for(k = 0; k < W*H; k++) if(park[k]){ var pnQ = cxy(k), pnH = cs*1.02, pnW = pnH*PINE_ART.width/PINE_ART.height; C.softShade(c, pnQ.x + cs*.04, pnQ.y + cs*.38, pnW*.44, cs*.11, .24); c.drawImage(pnA, pnQ.x - pnW/2, pnQ.y + cs*.46 - pnH, pnW, pnH); } }
      if(!G.frm){ var fv = document.createElement('canvas'), fz = Math.min(3, window.devicePixelRatio || 1), fx9; fv.width = Math.ceil((G.bw + 90)*fz); fv.height = Math.ceil((G.bh + 90)*fz); fx9 = fv.getContext('2d'); fx9.scale(fz, fz); if(C.boardFrame(fx9, 38, 38, G.bw + 14, G.bh + 14, 14, {flat:1})) G.frm = fv; }
      if(G.frm) c.drawImage(C.eveIm ? C.eveIm(G.frm, 'pl_frame', 1) : G.frm, G.bx - 45, G.by - 45, G.bw + 90, G.bh + 90);

      if(LV.depot != null){ var dim = C.uiImg('pl_depot'), dq = cxy(LV.depot); if(dim){ var dz = cs*0.98, dgo = clearedCount() >= nRoad && !S.over ? 1 + 0.06*Math.sin(S.time*7) : 1;
        c.drawImage(dim, dq.x - dz*dgo/2, dq.y - dz*dgo/2, dz*dgo, dz*dgo); } }

      for(k = 0; k < W*H; k++){
        if(kind[k] === 11 && window.Games.cone && window.Games.cone.mouth){ var tq = cxy(k); window.Games.cone.mouth(c, tq.x, tq.y, cs*0.46); }
        if(kind[k] === 12){
          var rq = cxy(k), shut = (S.anim ? S.moves - 1 : S.moves) % 2 === 1, ri = C.uiImg(shut ? 'pl_railshut' : 'pl_railopen'); if(S.railWas !== shut){ S.railWas = shut; S.railT = S.time; }
          var ra = Math.min(1, (S.time - S.railT)/0.25), rz = cs*(1.02 + 0.05*Math.sin(ra*Math.PI));
          c.save(); c.translate(rq.x, rq.y); C.softRect(c, -rz*.47, -rz*.44, rz*.96, rz*.96, rz*.08, .38); if(LV.dir && LV.dir[k] === 1) c.rotate(Math.PI/2); if(ri) c.drawImage(ri, -rz/2, -rz/2, rz, rz);
          if(shut) [-1, 1].forEach(function(sd, qi){ if(!C.save.calm && Math.floor(S.time*3 + qi) % 2) return; [-1, 1].forEach(function(sv){ var gx = sd*cs*0.40, gy = sv*cs*0.24, lg = c.createRadialGradient(gx, gy, 0, gx, gy, cs*0.17); lg.addColorStop(0, 'rgba(255,90,70,1)'); lg.addColorStop(.35, 'rgba(255,80,60,.55)'); lg.addColorStop(1, 'rgba(255,80,60,0)'); c.fillStyle = lg; c.beginPath(); c.arc(gx, gy, cs*0.17, 0, 6.29); c.fill(); }); });
          c.restore();
        }
      }
      for(k = 0; k < W*H; k++){
        if(!road[k] || (kind[k] !== 6 && kind[k] !== 7)) continue;
        var pim = C.uiImg(TILE[kind[k]]); if(!pim) continue; var pq = cxy(k), pz = cs*0.7;
        c.save(); c.translate(pq.x, pq.y); c.rotate(kind[k] === 6 ? LV.dir[k]*Math.PI/2 : 0);
        c.shadowColor = 'rgba(20,28,40,.35)'; c.shadowBlur = cs*0.12; c.shadowOffsetY = cs*0.04;
        c.drawImage(pim, -pz/2, -pz/2, pz, pz); c.restore();
      }

      for(k = 0; k < W*H; k++){
        if(!road[k] || S.cleared[k] || (kind[k] !== 4 && kind[k] !== 5 && kind[k] < 8) || kind[k] >= 11) continue;
        var tim2 = C.uiImg(TILE[kind[k]]); if(!tim2) continue; p = cxy(k);
        var big = kind[k] === 5 ? 1.12 : kind[k] >= 9 && !C.save.calm ? 1 + 0.035*Math.sin(S.time*3.2 + k) : 1.0;
        c.drawImage(tim2, p.x - cs*big/2, p.y - cs*big/2, cs*big, cs*big);
        if(kind[k] === 4 && S.icePass[k] >= 1){ c.save(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1.5, cs*0.05); c.lineCap = 'round';
          [[-0.3, -0.25, 0.05, 0.02, 0.28, -0.1], [0.05, 0.02, -0.12, 0.3, 0.1, 0.36], [0.05, 0.02, 0.32, 0.22, 0.3, 0.3]].forEach(function(q){
            c.beginPath(); c.moveTo(p.x + q[0]*cs, p.y + q[1]*cs); c.lineTo(p.x + q[2]*cs, p.y + q[3]*cs); c.lineTo(p.x + q[4]*cs, p.y + q[5]*cs); c.stroke(); }); c.restore(); }
      }
      if(S.towT >= 0 && S.towAt != null){ var tw0 = C.uiImg('pw_tow'), tp0 = cxy(S.towAt), tu = S.towT/0.9;
        if(tw0){ var tww = cs*1.3, twh = tww*tw0.height/tw0.width; c.save(); c.globalAlpha = 1 - Math.max(0, tu - 0.6)/0.4; c.drawImage(tw0, tp0.x - tww/2 + tu*G.W*0.6, tp0.y - twh/2 - Math.sin(tu*Math.PI)*cs*0.3, tww, twh); c.restore(); } }

      if(S.hintDir >= 0 && !S.anim){
        var hp = cxy(S.pos), pul = (Math.sin(S.time*7) + 1)/2;
        c.save(); c.translate(hp.x, hp.y); c.rotate(S.hintDir*Math.PI/2);
        c.fillStyle = 'rgba(154,95,208,' + (0.55 + pul*0.4) + ')';
        C.poly(c, [[0, -cs*1.15 - pul*4], [cs*0.32, -cs*0.7], [-cs*0.32, -cs*0.7]]); c.fill();
        c.restore();
      }
      if(S.wide){ var wp = plowXY(), bim = C.uiImg('pw_blade'); c.save(); c.strokeStyle = 'rgba(255,200,60,' + (0.5 + 0.4*Math.sin(S.time*7)) + ')'; c.lineWidth = 3;
        c.beginPath(); c.arc(wp.x, wp.y, cs*0.75, 0, Math.PI*2); c.stroke(); c.restore();
        if(bim){ var bw2 = cs*0.8; c.drawImage(bim, wp.x - bw2/2, wp.y - cs*1.25, bw2, bw2*bim.height/bim.width); } }
      drawPlow(c); drawFuel(c);
      S.parts.forEach(function(q){
        c.globalAlpha = C.clamp(1 - q.life/q.T, 0, 1);
        c.fillStyle = q.ice ? '#cfeaff' : '#ffffff'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI*2); c.fill();
      });
      c.globalAlpha = 1;
      S.floats.forEach(function(f){
        c.globalAlpha = C.clamp(1 - f.t/1.1, 0, 1);
        c.font = '400 18px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.txt, f.x, f.y - f.t*26);
        c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y - f.t*26);
      });
      c.globalAlpha = 1;
      if(S.winT >= 0 && S.winT < 0.8){
        var su = S.winT/0.8, bx = G.bx - G.bw*0.3 + su*G.bw*1.6;
        c.save(); c.beginPath(); for(k = 0; k < W*H; k++){ if(road[k]){ p = cxy(k); c.rect(p.x - cs/2, p.y - cs/2, cs, cs); } } c.clip();
        var sg = c.createLinearGradient(bx - G.cell*1.5, 0, bx + G.cell*1.5, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,250,225,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = sg; c.fillRect(G.bx, G.by, G.bw, G.bh); c.restore();
      }
      drawHud(c);
    }

    function drawFuel(c){
      if(S.fuel == null) return; var p = plowXY(), cs = G.cell, low = S.fuel <= 3 && !C.save.relax, im = C.uiImg('pl_can');
      var h = Math.max(20, cs*0.5), w = h*2.05, x = C.clamp(p.x, G.bx + w/2, G.bx + G.bw - w/2), y = p.y - cs*0.98; if(y - h/2 < G.by) y = p.y + cs*0.98;
      var k = 1 + (S.fuelPop > 0 ? Math.sin(S.fuelPop/0.6*Math.PI)*0.3 : low && !C.save.calm ? 0.05*Math.sin(S.time*8) : 0);
      c.save(); c.translate(x, y); c.scale(k, k);
      C.softRect(c, -w/2 + 1, -h/2 + 2.5, w, h, h/2, .28);
      c.fillStyle = low ? '#ffd9cf' : '#fff6e2'; C.rrect(c, -w/2, -h/2, w, h, h/2); c.fill(); c.strokeStyle = low ? '#d8483c' : '#d9b27a'; c.lineWidth = 2; c.stroke();
      if(im && im.width){ var ih = h*0.78, iw = ih*im.width/im.height; c.drawImage(im, -w*0.24 - iw/2, -ih/2, iw, ih); }
      c.fillStyle = low ? '#b92f24' : '#5a4630'; c.font = '400 ' + Math.round(h*0.66) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(C.save.relax ? '∞' : String(Math.max(0, S.fuel)), w*0.2, 1);
      c.restore();
    }
    function drawPlow(c){
      var p = plowXY(), cs = G.cell, s = cs/40, sh = S.shake > 0 ? Math.sin(S.time*70)*2*(S.shake/0.25) : 0;
      if(S.settle && S.settle.t < 0.22){
        var lk = Math.sin(S.settle.t/0.22*Math.PI)*cs*0.07; p = {x:p.x + PL.DX[S.settle.d]*lk, y:p.y + PL.DY[S.settle.d]*lk};
      }
      if(PLOW_ART){

        var Wd = cs*0.76, L = Wd*PLOW_ART.height/PLOW_ART.width, top = -cs*0.62, fl = Math.floor(S.time*6) % 2;
        var sway = S.anim && !C.save.calm ? Math.sin(S.time*13)*0.022 : 0, ld = S.lead || 0;
        c.save(); c.translate(p.x + sh + PL.DX[S.face]*cs*ld, p.y + PL.DY[S.face]*cs*ld); c.rotate((S.ang == null ? S.face*Math.PI/2 : S.ang) + sway); if(S.anim && S.dark < 1) c.scale(Math.max(.02, S.dark), Math.max(.02, S.dark));
        C.softRect(c, -Wd*0.42 + cs*0.05, top + L*0.08 + cs*0.05, Wd*0.86, L*0.9, cs*0.14, .24);
        if(S.anim){ c.fillStyle = 'rgba(255,255,255,.92)'; C.rrect(c, -Wd*0.55, top - cs*0.08, Wd*1.1, cs*0.2, cs*0.1); c.fill(); }
        var pk = C.pressK('plow'); if(pk !== 1) c.scale(2 - pk, pk);
        c.drawImage(PLOW_ART, -Wd/2, top, Wd, L);
        if(fl){
          var gy = top + L*0.27, gr2 = c.createRadialGradient(0, gy, 0, 0, gy, cs*0.3);
          gr2.addColorStop(0, 'rgba(255,214,80,.7)'); gr2.addColorStop(1, 'rgba(255,214,80,0)');
          c.fillStyle = gr2; c.beginPath(); c.arc(0, gy, cs*0.3, 0, Math.PI*2); c.fill();
        }
        c.restore();
        return;
      }
      c.save(); c.translate(p.x + sh, p.y); c.rotate(S.face*Math.PI/2); c.scale(s, s);
      C.softRect(c, -13, -12, 28, 30, 6, .28);
      c.fillStyle = '#e8792a'; C.rrect(c, -12, -6, 24, 24, 5); c.fill(); C.clayShade(c, -12, -6, 24, 24, .9);
      c.fillStyle = '#c55e17'; C.rrect(c, -12, 10, 24, 8, 4); c.fill();
      c.fillStyle = '#2a3b52'; C.rrect(c, -9, -3, 18, 9, 3); c.fill();
      var flash = Math.floor(S.time*6) % 2;
      c.fillStyle = flash ? '#ffd34d' : '#ffb020'; C.rrect(c, -5, 7, 10, 4, 2); c.fill();
      c.fillStyle = '#f6c945'; C.poly(c, [[-17, -12], [17, -12], [14, -7], [-14, -7]]); c.fill();
      c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-14, -8, 28, 1.5);
      if(S.anim){ c.fillStyle = 'rgba(255,255,255,.9)'; C.rrect(c, -16, -18, 32, 6, 3); c.fill(); }
      c.restore();
    }
    function drawHud(c){
      var done = clearedCount(), frac = done/nRoad, bx = 80, bw = G.W - 160, by = 22 + (C.cutTop || 0);
      C.clayBar(c, bx, by - 6, bw, 12, frac, frac >= 1 ? '#6cc487' : '#7fb2de');
      c.font = '800 12px "Poppins Text", sans-serif'; c.textBaseline = 'middle';
      c.fillStyle = C.ink('#3a4659'); c.textAlign = 'right'; c.fillText(Math.round(frac*100) + '%', bx - 8, by);
      c.textAlign = 'left'; c.fillText(C.t('plowCleared'), bx + bw + 8, by);
      c.textAlign = 'center'; c.fillStyle = C.ink('#586477', '#ddd4f2');
      c.fillText(C.t('plowBest').replace('{n}', level.opt), G.W/2, by + 20);
    }


    function update(dt){
      S.time += dt;
      if(S.anim) stepAnim(dt);
      if(S.settle) S.settle.t += dt;
      (function(){ var still = !!C.save.calm, tg = S.face*Math.PI/2, df = tg - S.ang, ld = leadFor(); while(df > Math.PI) df -= 2*Math.PI; while(df < -Math.PI) df += 2*Math.PI; if(still || Math.abs(df) > 2.6){ S.ang = tg; S.av = 0; } else { var hh = Math.min(dt, .034); S.av += (df*260 - S.av*19)*hh; S.ang += S.av*hh; } S.lead += (ld - S.lead)*Math.min(1, dt*(ld > S.lead ? 5 : 9)); })();
      if(S.shake > 0) S.shake -= dt;
      if(S.fuelPop > 0) S.fuelPop -= dt;
      if(S.towT >= 0){ S.towT += dt; if(S.towT > 0.9) S.towT = -1; }
      if(S.hintT > 0){ S.hintT -= dt; if(S.hintT <= 0) S.hintDir = -1; }
      for(var i = S.parts.length - 1; i >= 0; i--){
        var q = S.parts[i]; q.life += dt;
        if(q.life > q.T){ S.parts.splice(i, 1); continue; }
        q.vy += 260*dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= 0.94;
      }
      for(var f = S.floats.length - 1; f >= 0; f--){ S.floats[f].t += dt; if(S.floats[f].t > 1.1) S.floats.splice(f, 1); }
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > 0.8 && inst.status === 'play'){
          var stars = S.moves <= level.opt ? 3 : S.moves <= level.opt + 3 ? 2 : 1;
          var pay = 10 + (stars === 3 ? 10 : 0); if(api.coins) api.coins(pay, true);
          inst.status = 'won'; inst.result = {stars:stars, coins:pay};
          api.refresh();
        }
      }
    }


    var press = null;
    inst.touch = function(){ return S.over || S.anim ? null : 'plow'; };
    function pointer(type, x, y){
      if(type === 'down'){ press = {x:x, y:y}; return; }
      if(type !== 'up' || !press) return;
      var dx = x - press.x, dy = y - press.y; press = null;
      if(Math.hypot(dx, dy) < 18){
        var p = plowXY(); dx = x - p.x; dy = y - p.y;
        if(Math.hypot(dx, dy) < G.cell*0.4) return;
      }
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    }
    function booster(id){
      if(S.anim || (S.over && !(id === 'undo' && inst.status === 'lost'))) return false;
      if(id === 'undo'){
        if(!S.hist.length) return false;
        if(!api.spend(C.COST.undo)) return false;
        if(S.over){ S.over = false; inst.status = 'play'; inst.lose = null; }
        var h = S.hist.pop(); S.pos = h.pos; S.cleared = h.cleared; S.dirOf = h.dirOf; S.moves = h.moves; S.undos++; if(h.trail) S.trail = h.trail; if(h.icePass) S.icePass = h.icePass; S.fuel = h.fuel; for(var ku = 0; ku < W*H; ku++) if(h.kind[ku] >= 4) kind[ku] = h.kind[ku];
        C.sfx.tap(); api.refresh(); return true;
      }
      if(id === 'hint'){
        var sol = PL.solve(LV, S.pos, S.cleared, 60000, S.icePass, S.moves);
        if(!sol || !sol.length) return false;
        if(!api.spend(C.COST.hint)) return false;
        S.hintDir = sol[0]; S.hintT = 4; C.sfx.lift(); api.refresh(); return true;
      }
      if(id === 'salt') return salt();
      if(id === 'blade') return blade();
      if(id === 'plowtow') return tow();
      return false;
    }
    function boosterState(id){
      if(id === 'undo') return {disabled:S.over || !S.hist.length, on:false, cost:C.COST.undo};
      if(id === 'salt'){ var anyI = false; for(var i5 = 0; i5 < W*H; i5++) if(road[i5] && (kind[i5] === 4 || kind[i5] === 5) && !S.cleared[i5]) anyI = true; return C.pw.state(id, S.over || !anyI); }
      if(id === 'blade') return C.pw.state(id, S.over, S.wide);
      if(id === 'plowtow') return C.pw.state(id, S.over || !kind.some(function(v){ return v === 3; }));
      return {disabled:S.over, on:S.hintT > 0, cost:C.COST.hint};
    }
    function hud(){ return {main:String(S.moves), sub:C.t('moves') + ' · ★★★ ' + level.opt}; }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = function(){}; inst.pointer = pointer; inst.go = go;
    inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.progress = function(){ var k = 0, all = 0; for(var i = 0; i < W*H; i++) if(road[i]){ all++; if(S.cleared[i]) k++; } return Math.max(0, k - 1)/Math.max(1, all - 1); };
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return level.opt; };
    inst.state = S; inst.__level = level; inst.__cell = function(k){ return cxy(k); };
    inst.__plow = plowXY;
    inst.focus = function(){ return S && !S.over ? plowXY() : null; };

    var cache = {key:null, d:-1};
    inst.spot = function(id){
      var r = G.cell*.62, at = function(k){ var p = cxy(k); return {x:p.x, y:p.y, r:r}; }, K = {hydrant:1, snowman:2, buried:3, ice:4, drift:5, oneway:6, round:7, packed:8, salt:9, tunnel:11, rail:12}[id.slice(3)], a = [];
      if(id === 'about'){ var p = plowXY(), un = []; road.forEach(function(v, k){ if(v && !S.cleared[k] && k !== S.pos) un.push(k); }); return [{x:p.x, y:p.y, r:G.cell*.72}].concat([un[0], un[Math.floor(un.length/2)], un[un.length - 1]].filter(function(k){ return k != null; }).map(at)); }
      if(id === 'pl_hasDepot') return level.depot != null ? [at(level.depot)] : null; if(id === 'pl_fuel'){ var q = plowXY(); return [{x:q.x, y:q.y, r:r}]; }
      kind.forEach(function(v, k){ if(K && v === K) a.push(at(k)); }); return a;
    };
    inst.coachNow = function(){ return S.tut === 1 && !S.over; };
    inst.coachMove = function(){
      if(S.over || S.anim) return null;
      var key = S.pos + ':' + S.moves + ':' + S.undos;
      if(key !== cache.key){
        cache.key = key; cache.d = -1;
        var sol = PL.solve(LV, S.pos, S.cleared, 90000, S.icePass, S.moves);
        if(sol && sol.length) cache.d = sol[0];
      }
      if(cache.d < 0) return null;
      var end = slideNow(cache.d), a = plowXY(), b = cxy(end);
      return {kind:'swipe', x:a.x, y:a.y, x2:b.x, y2:b.y, r:G.cell*0.55, text:C.t(S.tut ? 'coPlow' : 'coPlowIdle')};
    };
    inst.more = function(ask){ if(S.over || S.fuel == null) return false; if(!ask){ S.fuel += 5; S.fuelPop = .6; } return true; };

    inst.nextMove = function(){ if(S.over || S.anim) return null; var sol = PL.solve(LV, S.pos, S.cleared, 90000, S.icePass, S.moves); return sol && sol.length ? [{d:sol[0]}] : null; };
    inst.where = function(m){ var a = cxy(S.pos), b = cxy(slideNow(m.d)), dx = PL.DX[m.d], dy = PL.DY[m.d];
      return {x:a.x, y:a.y, drag:true, x2:a.x + dx*Math.max(G.cell*1.5, Math.abs(b.x - a.x)), y2:a.y + dy*Math.max(G.cell*1.5, Math.abs(b.y - a.y))}; };
    if(api.firstTime) S.tut = 1;
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.plow = {
    voice:{go:['plow', 0.53], board:['snow_tick', 0.32, 'lil'], bump:['snow', 0.63]},
    id:'plow', titleKey:'gamePlow', boosters:['undo','hint'],
    generate:function(n){ return PL.generate(n); },
    create:create
  };
})();
