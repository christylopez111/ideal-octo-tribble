



(function(){
  'use strict';
  var C = window.Core, LG = window.DetourLogic;
  var DIRA = {U:-Math.PI/2, D:Math.PI/2, L:Math.PI, R:0};
  var ROUTES = ['24','55','80','105','165','747','51','139','97','470'];
  var STATIONS = ['Berri-UQAM','Lionel-Groulx','Place-des-Arts','McGill','Peel','Guy-Concordia',
                  'Bonaventure','Square-Victoria','Saint-Laurent','Sherbrooke'];

  function mix(a, b, f){
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255)*(1-f) + ((pb >> 16) & 255)*f);
    var g = Math.round(((pa >> 8) & 255)*(1-f) + ((pb >> 8) & 255)*f);
    var bl = Math.round((pa & 255)*(1-f) + (pb & 255)*f);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }


  var GROUND = {cobble:'#84807a', gravel:'#bca88d', pier:'#847463', snow:'#c5cfda', brick:'#8d685c'};
  var GCELL = {cobble:4.3, gravel:3.0, pier:4.4, snow:4.6, brick:3.6};
  function groundOf(n, snowy){ var f = window.__ground, w = !!C.season().banks; if(f != null) return f; if(snowy) return 'snow'; return ['', 'cobble', w ? 'snow' : 'gravel', 'brick', 'pier'][((n % 5) + 5) % 5]; }
  function create(level, n, api){
    var S, G = null, flakes = C.makeSnow(34);


    var gen = level, P = gen.P, srng = LG.mulberry32(n*977 + 3);
    var vehicles = gen.vehicles.map(function(v, i){
      var minY = Math.min.apply(null, LG.cellsOf(v).map(function(c){ return c[1]; }));
      return {id:i, type:v.type, L:v.L, cap:v.cap, dir:v.dir, hx:v.hx, hy:v.hy, color:v.color,
              route:ROUTES[i % ROUTES.length], gar:v.gar || 0, gi:v.gi || 0,
              state:v.gar ? 'garage' : 'lot', x:0, y:0, ang:DIRA[v.dir], scale:1, reserved:0, loaded:0,
              bay:-1, order:0, shake:0, pop:0,
              delay:.12 + minY*.045 + srng()*.05, path:null, onDone:null};
    });
    var queue = gen.queue.map(function(c){
      var q = {c:c, skin:C.SKINS[Math.floor(srng()*C.SKINS.length)], x:0, y:0, ph:srng()*6.28};
      q.pid = Math.floor(q.ph*1.2732) % 8;
      return q;
    });

    S = {
      P:P, gen:gen, cones:gen.cones, vehicles:vehicles, queue:queue,
      bays:[null,null,null,null,null], bayCount:P.bays || 4,
      extraUsed:false, parkCounter:0,
      flyers:[], parts:[], floats:[], coneShake:{},
      time:0, over:false, boardTimer:.5, stuckT:0, combo:0, lastDepart:-9,
      coinsEarned:0, towMode:false, winT:-1, bumps:0,
      station:(window.Places && window.Places.current() && window.Places.current().station) || STATIONS[((n - 1) % STATIONS.length + STATIONS.length) % STATIONS.length]
    };
    S.occ = new Int16Array(P.cols*P.rows).fill(-1);
    gen.cones.forEach(function(c){ S.occ[c.y*P.cols + c.x] = -2; });

    S.out = 0;
    S.zones = (gen.zones || []).map(function(z){ return {cells:z.cells, after:z.after, open:false, openT:0}; });
    S.zones.forEach(function(z){ z.cells.forEach(function(c){ S.occ[c.y*P.cols + c.x] = -3; }); });
    vehicles.forEach(function(v){ if(v.gar) return; LG.cellsOf(v).forEach(function(cell){ S.occ[cell[1]*P.cols + cell[0]] = v.id; }); });

    S.gar = gen.ex && gen.ex.garage ? {x:gen.ex.garage.x, y:gen.ex.garage.y, shake:0, pop:0} : null;
    if(S.gar){ LG.garageCells(S.gar).forEach(function(c){ S.occ[c.y*P.cols + c.x] = -7; }); C.uiImg('bs_garage'); }
    if(vehicles.some(function(v){ return v.type === 'tow'; })) C.uiImg('bs_tow');
    function garNext(){ var nx = null; vehicles.forEach(function(v){ if(v.state === 'garage' && (!nx || v.gi < nx.gi)) nx = v; }); return nx; }
    function garLeft(){ return vehicles.filter(function(v){ return v.state === 'garage'; }).length; }

    var EX = gen.ex || {};
    S.ice = (EX.ice || []).slice(); S.bars = (EX.bars || []).slice();
    S.ice.forEach(function(c){ S.occ[c.y*P.cols + c.x] = -4; }); S.bars.forEach(function(c){ S.occ[c.y*P.cols + c.x] = -5; });
    S.asleep = {}; S.nb = {}; (EX.sleep || []).forEach(function(i){ S.asleep[i] = 1; S.nb[i] = LG.neighbours(gen.vehicles, i); });
    S.lock = EX.lock ? {car:EX.lock.car, key:EX.lock.key, open:false} : null;
    ['bs_ice', 'bs_barrier', 'bs_zz', 'bs_lock', 'bs_key', 'pw_officer', 'pw_magnet'].forEach(function(nm){ C.uiImg(nm); });


    S.turns = (EX.turns || []).slice(); S.turn = {}; S.turns.forEach(function(q){ S.turn[q.y*P.cols + q.x] = 1; }); S.turnSpin = 0;
    S.gates = (EX.gates || []).map(function(q){ return {x:q.x, y:q.y, k:q.k, vert:!!q.vert, open:false, openT:0}; });
    S.gates.forEach(function(q){ S.occ[q.y*P.cols + q.x] = -6; }); S.goneN = 0;
    S.hurry = EX.hurry ? {car:EX.hurry.car, by:EX.hurry.by, state:0, t:0} : null;
    var HURRY_COINS = 8;

    S.meter = {}; (EX.meter || []).forEach(function(q){ S.meter[q.car] = q.k; });
    S.snow = {}; (EX.snow || []).forEach(function(i){ S.snow[i] = LG.neighbours(gen.vehicles, i); }); S.snowOff = {}; S.snowLot = !!(EX.snow && EX.snow.length);
    if(EX.rain){ var urng = LG.mulberry32(EX.rain), ui = 7; while(ui < queue.length){ ui += 2 + Math.floor(urng()*5); for(var uk = 1 + Math.floor(urng()*3); uk > 0 && ui < queue.length; uk--, ui++) queue[ui].umb = 1; } S.rain = true; }
    if(EX.meter && EX.meter.length) C.uiImg('bs_meter'); if(EX.snow && EX.snow.length){ C.uiImg('bs_snowcar'); C.uiImg('bs_snowbus'); }
    ['bs_turntable', 'bs_gate', 'bs_gateopen', 'bs_hourglass'].forEach(function(nm){ C.uiImg(nm); });

    var inst = {
      status:'play', result:null, lose:null, tip:null,
      boosters:['stop','tow'].concat(C.pw.open(n, {shuffle:7, officer:18, busmagnet:29}).filter(function(id){ return id !== 'officer' || S.bars.length || Object.keys(S.asleep).length; })),
      subtitle:null, station:S.station,
      twist:S.zones.length ? 'work' : null
    };

    (function(){ var said = false;
      [['cones', S.cones.length, 'newBsCones'], ['ice', S.ice.length, 'newBsIce'], ['sleep', Object.keys(S.asleep).length, 'newBsSleep'], ['lock', !!S.lock, 'newBsLock'], ['bars', S.bars.length, 'newBsBars'], ['turn', S.turns.length, 'newBsTurn'], ['gate', S.gates.length, 'newBsGate'], ['hurry', !!S.hurry, 'newBsHurry'], ['towcar', vehicles.some(function(v){ return v.type === 'tow'; }), 'newBsTow'], ['garage', !!S.gar, 'newBsGarage'], ['snow', Object.keys(S.snow).length, 'newBsSnow'], ['meter', Object.keys(S.meter).length, 'newBsMeter'], ['rain', !!S.rain, 'newBsRain']].forEach(function(q){ if(!said && q[1]) said = C.newTip(inst, api, 'bs_' + q[0], q[2]); });
      [['shuffle', 7, 'newPwShuffle'], ['officer', 18, 'newPwOfficer'], ['busmagnet', 29, 'newPwMagnet']].forEach(function(q){ if(!said && inst.boosters.indexOf(q[0]) >= 0) said = C.newTip(inst, api, 'pw_' + q[0], q[2]); });
    })();

    function snowFalls(i){ if(!S.snow[i]) return; delete S.snow[i]; S.snowOff[i] = 0; var w = S.vehicles[i]; if(!w) return; w.pop = .25; for(var j = 0; j < 12; j++){ var a = Math.random()*6.28, sp = 50 + Math.random()*120; S.parts.push({x:w.x, y:w.y - 10, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 90, rot:0, vr:4, life:0, T:.6 + Math.random()*.3, c:j % 3 ? '#ffffff' : '#dcebf7'}); } if(!(C.snd && C.snd('snow', .5, 1.1))) C.sfx.clear(); }
    function afterLeave(v){
      snowFalls(v.id); Object.keys(S.snow).forEach(function(i){ if(S.snow[i].indexOf(v.id) >= 0) snowFalls(+i); });
      Object.keys(S.asleep).forEach(function(i){ if(S.nb[i].indexOf(v.id) >= 0){ delete S.asleep[i]; var w = S.vehicles[i]; if(w){ w.pop = .25; floater(w.x, w.y - 26, C.t('bsAwake'), '#ffffff', 16); } } });
      if(S.lock && !S.lock.open && S.lock.key === v.id){ S.lock.open = true; var lv = S.vehicles[S.lock.car]; if(lv){ lv.pop = .25; floater(lv.x, lv.y - 26, C.t('bsUnlocked'), '#ffd34d', 18); burst(lv.x, lv.y, 5, 12); } C.sfx.clear(); }
    }
    function held(v){ return S.asleep[v.id] ? 'bsAsleep' : S.lock && !S.lock.open && S.lock.car === v.id ? 'bsLocked' : S.meter[v.id] != null && S.out < S.meter[v.id] ? 'bsMeterWait' : null; }


    function layout(g){
      G = g;
      var cols = P.cols, rows = P.rows, W = G.W, H = G.H;
      var small = H < 700;
      var stationMin = small ? 40 : 76, bayMin = small ? 72 : 84, walkH = 62;
      G.roadW = 30;
      var availH = H - (stationMin + walkH + 4 + bayMin + G.roadW) - G.roadW - 10;
      var availW = W - 2*G.roadW - 8;
      if(Math.floor(Math.min((availW - 44)/cols, availH/rows)) >= 50) availW -= 44;
      G.cell = Math.max(18, Math.floor(Math.min(availW/cols, availH/rows)));
      G.lotW = cols*G.cell; G.lotH = rows*G.cell;
      G.lotX = Math.round((W - G.lotW)/2);
      G.lotY = Math.round(H - G.roadW - 10 - G.lotH);
      G.bayBottom = G.lotY - G.roadW;
      G.bayDepth = C.clamp(G.bayBottom - (stationMin + walkH + 4), 64, 128);
      G.bayTop = G.bayBottom - G.bayDepth;
      G.walkBottom = G.bayTop - 4; G.walkTop = G.walkBottom - walkH; G.walkH = walkH;
      G.stationH = Math.max(24, G.walkTop);
      G.topRoadY = G.lotY - G.roadW/2; G.bottomRoadY = G.lotY + G.lotH + G.roadW/2;
      G.leftRoadX = G.lotX - G.roadW/2; G.rightRoadX = G.lotX + G.lotW + G.roadW/2;
      G.slotW = Math.min(76, (W - 28)/5); G.bayY = G.bayTop + G.bayDepth/2 + 4;
      G.bayX = [0,1,2,3,4].map(function(i){ return W/2 + (i-2)*G.slotW; });
      G.signX = 10; G.signW = 58;
      G.qx0 = G.signX + G.signW + 14; G.qSpacing = 14; G.qRowGap = 27; G.qRows = 2;
      G.qPerRow = Math.floor((W - 12 - G.qx0)/G.qSpacing) + 1;
      G.qRow0Y = G.walkBottom - 7;
      S.vehicles.forEach(snapVehicle);
      for(var i = 0; i < S.queue.length; i++){ var p = slotPos(i); S.queue[i].x = p.x; S.queue[i].y = p.y; }
      build3d();
    }




    var lot3d = null;
    function build3d(){
      if(lot3d){ lot3d.dispose(); lot3d = null; }
      if(!window.Kit3D || !window.Kit3D.available()) return;
      try {
        lot3d = window.Kit3D.lotView(G);
        var KN = window.Kenney && window.Kenney.isReady() ? window.Kenney : null;




        var pv = window.Kit3D.fronts().veh;
        if(!pv.ready && !pv.bad && !S.vehWait){
          S.vehWait = true;
          window.Kit3D.whenPainted('veh', function(){ if(lot3d && S.vehicles.length) build3d(); });
        }
        S.vehicles.forEach(function(v){
          if(v.type === 'tow') return;
          if(pv.ready) lot3d.painted('v' + v.id, v.type, C.COLORS[v.color], v.L*G.cell - 6, G.cell - 8, v.id);
          else lot3d.vehicle('v' + v.id, v.type, C.COLORS[v.color], v.L*G.cell - 6, G.cell - 8);
        });

        var pc = window.Kit3D.fronts().bcone || {};
        if(!pc.ready && !pc.bad && !S.coneWait){
          S.coneWait = true;
          window.Kit3D.whenPainted('bcone', function(){ if(lot3d && S.vehicles.length) build3d(); });
        }
        function cone3d(id, size){
          if(pc.ready && lot3d.paintedCone(id, size*1.06)) return;
          if(KN) lot3d.add(id, KN.cone(size));
          else lot3d.cone(id, size*0.98);
        }
        S.cones.forEach(function(cn, i){ cone3d('c' + i, G.cell*0.82); });
        S.zones.forEach(function(z, zi){
          z.cells.forEach(function(cn, j){ cone3d('z' + zi + '_' + j, G.cell*0.72); });
        });
      } catch(e){ lot3d = null; }
    }
    function use3d(){ return lot3d && window.Kit3D.available(); }

    function roofTop(v){
      var m = lot3d && lot3d.get('v' + v.id), K = window.Kit3D;
      if(m && m.userData && typeof m.userData.roof === 'object') return m.userData.roof.h;
      return (K.ROOF[v.type] || 0.78)*(G.cell - 8);
    }
    function roofOf(v){
      var K = window.Kit3D, rb = K.ROOFBOX[v.type] || K.ROOFBOX.car;
      var len = v.L*G.cell - 6, wd = G.cell - 8, s = v.scale*introScale(v);
      if(v.pop > 0) s *= 1 + .12*Math.sin(Math.PI*(1 - v.pop/.25)); s *= C.pressK('v' + v.id);
      var m = lot3d && lot3d.get('v' + v.id), kr = m && m.userData && typeof m.userData.roof === 'object' ? m.userData.roof : null;
      var h = ((kr ? kr.h : (K.ROOF[v.type] || 0.78)*wd) + (v.state === 'lift' ? 9 : 0))*s;
      var cx = kr ? kr.cx*s : rb.cx*len*s;
      if(kr){
        return {x:v.x + Math.cos(v.ang)*cx + K.KX*h, y:v.y + Math.sin(v.ang)*cx - K.KY*h,
                len:Math.max(kr.l, len*0.42), wd:Math.min(kr.w, wd*0.86), s:s};
      }
      return {x:v.x + Math.cos(v.ang)*cx + K.KX*h, y:v.y + Math.sin(v.ang)*cx - K.KY*h,
              len:rb.l*len, wd:rb.w*wd, s:s};
    }
    function sync3d(){
      S.vehicles.forEach(function(v){
        var m = lot3d.get('v' + v.id);
        if(!m) return;
        var s = v.scale*introScale(v);
        if(v.state === 'gone' || v.state === 'garage' || s <= .01){ m.visible = false; return; }
        if(v.pop > 0) s *= 1 + .12*Math.sin(Math.PI*(1 - v.pop/.25)); s *= C.pressK('v' + v.id);
        var ox = v.shake > 0 ? Math.sin(S.time*70)*2.4*(v.shake/.3) : 0;
        m.visible = true;

        var moving = v.path ? 1 : 0;

        var fl = (m.userData.flat || 0)*s, K = window.Kit3D;
        m.position.set(v.x + ox - K.KX*fl, v.state === 'lift' ? 9*s : 0, v.y + K.KY*fl);
        m.rotation.set(0, -v.ang, moving ? Math.sin(Math.min(1, v.pt/0.18)*Math.PI)*0.06 : 0);
        m.scale.setScalar(s);
      });
      S.cones.forEach(function(cn, i){
        var m = lot3d.get('c' + i), sh = S.coneShake[cn.y*P.cols + cn.x] || 0;
        m.position.set(G.lotX + (cn.x + .5)*G.cell, 0, G.lotY + (cn.y + .5)*G.cell);
        m.rotation.set(0, 0.5, sh > 0 ? Math.sin(S.time*60)*sh*0.5 : 0);
      });
      S.zones.forEach(function(z, zi){
        z.cells.forEach(function(cn, j){
          var m = lot3d.get('z' + zi + '_' + j);
          if(!m) return;
          var sc = z.open ? Math.max(0, 1 - z.openT/0.35) : 1, sh = S.coneShake[cn.y*P.cols + cn.x] || 0;
          m.visible = sc > 0.01;
          m.position.set(G.lotX + (cn.x + .5)*G.cell + (j ? 4 : -3), z.open ? z.openT*40 : 0, G.lotY + (cn.y + .5)*G.cell);
          m.scale.setScalar(sc);
          m.rotation.set(0, 0.3 + j, sh > 0 ? Math.sin(S.time*60)*sh*0.5 : (z.open ? z.openT*8 : 0));
        });
      });
    }



    function drawTow(c, v){
      if(v.state === 'gone') return; var im = C.uiImg('bs_tow'), s = v.scale*introScale(v); if(s <= .01) return;
      if(v.pop > 0) s *= 1 + .12*Math.sin(Math.PI*(1 - v.pop/.25)); s *= C.pressK('v' + v.id);
      var len = v.L*G.cell - 5, w = Math.min(G.cell*0.92, len*0.44), ox = v.shake > 0 ? Math.sin(S.time*70)*2.4*(v.shake/.3) : 0;
      c.save(); c.translate(v.x + ox, v.y);
      c.save(); c.translate(3*s, 4*s); c.rotate(v.ang); C.softRect(c, -len/2*s, -w*0.42*s, len*s, w*0.84*s, 7, .34); c.restore();
      c.rotate(v.ang + Math.PI/2); c.scale(s, s);
      if(im) c.drawImage(im, -w/2, -len/2, w, len); else { c.fillStyle = '#f0962c'; C.rrect(c, -w/2, -len/2, w, len, 6); c.fill(); }
      if((v.state === 'lot' || v.state === 'bump') && !C.save.calm){ var fl = 0.35 + 0.35*Math.sin(S.time*7 + v.id), gy = -len*0.21; var gr = c.createRadialGradient(0, gy, 0, 0, gy, w*0.42); gr.addColorStop(0, 'rgba(255,226,120,' + fl + ')'); gr.addColorStop(1, 'rgba(255,226,120,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, gy, w*0.42, 0, 6.283); c.fill(); }
      c.rotate(-Math.PI/2);
      if(v.state === 'lot' || v.state === 'bump') C.drawArrow(c, -len*0.19, 0, Math.min(len*0.36, 26), Math.min(w*0.56, 18), '#ffffff', '#2c3446');
      c.restore();
    }

    function drawGarage(c){
      if(!S.gar) return; var im = C.uiImg('bs_garage'), cs = G.cell, x = G.lotX + (S.gar.x + 1.5)*cs, y1 = G.lotY + (S.gar.y + 2)*cs, w = cs*2.72, h = im ? w*im.height/im.width : cs*2;
      if(h > cs*2.18){ w *= cs*2.18/h; h = cs*2.18; }
      var sh = S.gar.shake > 0 ? Math.sin(S.time*60)*3*(S.gar.shake/.3) : 0, pp = S.gar.pop > 0 ? Math.sin(S.gar.pop/.25*Math.PI)*0.04 : 0;
      c.save(); c.translate(x + sh, y1); c.scale(1 + pp, 1 - pp);
      C.softRect(c, -w/2 + 5, -h + 8, w, h, 9, .3);
      if(im) c.drawImage(im, -w/2, -h, w, h); else { c.fillStyle = '#c9c4bb'; C.rrect(c, -w/2, -h, w, h, 8); c.fill(); }
      var nx = garNext(), ry = -h*0.64;
      if(nx){
        var col = C.COLORS[nx.color], vl = Math.min(w*0.52, cs*(0.62 + nx.L*0.22)), vh = cs*0.5;
        C.softRect(c, -vl/2 - cs*0.18 + 2, ry - vh/2 + 3, vl, vh, vh*0.32, .25);
        c.fillStyle = col.c; C.rrect(c, -vl/2 - cs*0.18, ry - vh/2, vl, vh, vh*0.32); c.fill(); C.clayShade(c, -vl/2 - cs*0.18, ry - vh/2, vl, vh, 0.8);
        c.fillStyle = 'rgba(30,38,54,.72)'; C.rrect(c, vl/2 - cs*0.18 - vh*0.5, ry - vh*0.32, vh*0.26, vh*0.64, 3); c.fill();
        if(C.save.symbols) C.symbolMark(c, col.shape, -cs*0.2, ry, vh*0.26);
        var r = Math.max(9, cs*0.25), bx = w*0.33, l = garLeft();
        c.fillStyle = 'rgba(20,28,40,.3)'; c.beginPath(); c.arc(bx + 1, ry + 2, r, 0, 6.283); c.fill(); c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(bx, ry, r, 0, 6.283); c.fill(); c.strokeStyle = '#8a7d6c'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#4a4036'; c.font = '400 ' + Math.round(r*1.25) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(l), bx, ry + 1);
      }
      c.restore();
    }
    function garTap(){
      var v = garNext(); if(!v){ S.gar.shake = .2; C.sfx.tap(); api.toast(C.t('bsGarEmpty')); return; }
      if(S.towMode){ S.gar.pop = .25; towVehicle(v); return; }
      if(blockerOf(v)){ S.gar.shake = .3; S.bumps++; C.sfx.bump(); C.haptic(20); api.toast(C.t('bsGarBlocked')); return; }
      var b = firstFreeBay(); if(b < 0){ S.gar.shake = .3; C.sfx.bump(); C.haptic(20); api.toast(C.t('full')); return; }
      S.gar.pop = .25; launch(v, b);
    }

    function towOff(v){
      leftLot(); removeFromOcc(v); afterLeave(v); v.state = 'leaving';
      var pts = exitPath(v, 0); pts.pop(); pts.pop(); pts.push({x:G.W + 160, y:G.topRoadY});
      startMove(v, pts, {speed:1050, minT:.6, done:function(){ v.state = 'gone'; }}); floater(v.x, v.y - 26, C.t('bsTowOff'), '#ffffff', 15); C.sfx.honk(); C.haptic(10);
    }
    function drawRoof(c, v){
      if(v.state === 'gone' || v.state === 'garage') return;
      if(v.type === 'tow'){ drawTow(c, v); return; }
      if(v.gar && S.gar && v.y < G.lotY + (S.gar.y + 2.3)*G.cell && v.x > G.lotX + S.gar.x*G.cell && v.x < G.lotX + (S.gar.x + 3)*G.cell) return;
      var r = roofOf(v);
      if(r.s <= .01) return;
      var col = C.COLORS[v.color], len = r.len, wd = r.wd;
      c.save(); c.translate(r.x, r.y); c.rotate(v.ang); c.scale(r.s, r.s);
      var showArrow = v.state === 'lot' || v.state === 'bump';
      if(showArrow){
        var shift = C.save.symbols ? 4 : 0, al = Math.min(len - 8 - shift, 30);
        if(v.type === 'bus') al = Math.min(len*0.6, 34);
        drawArrowFor(c, col, shift + (v.type === 'bus' ? -len*0.08 : 0), 0, al, Math.min(wd - 8, 20));
      } else {
        drawSeats(c, v, Math.max(len, 30), wd*1.05, r.s);
      }
      if(v.type === 'bus'){
        c.fillStyle = 'rgba(20,30,46,.9)';
        var ca = Math.cos(v.ang), sa = Math.sin(v.ang);

        c.save(); c.translate(len/2 - wd*0.42, 0); c.rotate(ca < -0.1 || (Math.abs(ca) <= 0.1 && sa > 0) ? -Math.PI/2 : Math.PI/2);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '800 ' + Math.max(5, wd*.3) + 'px "Poppins Text", sans-serif';
        C.fitText(c, v.route, 0, 0, wd*0.8);
        c.restore();
      }
      c.restore();
      if(C.save.symbols && showArrow){
        var lx = -len/2 + 7, sx = r.x + Math.cos(v.ang)*lx*r.s, sy = r.y + Math.sin(v.ang)*lx*r.s;
        C.symbolMark(c, col.shape, sx, sy, Math.max(3.5, (G.cell - 8)*.13));
      }
    }
    function slotPos(i){
      var per = G.qPerRow, row = Math.floor(i/per), col = i % per;
      if(row >= G.qRows) return {x:G.W + 20, y:G.qRow0Y - (G.qRows-1)*G.qRowGap};
      var x = row % 2 === 0 ? G.qx0 + col*G.qSpacing : G.qx0 + (per-1-col)*G.qSpacing;
      return {x:x, y:G.qRow0Y - row*G.qRowGap};
    }
    function lotCenter(v){
      var cs = LG.cellsOf(v), sx = 0, sy = 0;
      cs.forEach(function(c){ sx += c[0]; sy += c[1]; });
      return {x:G.lotX + (sx/cs.length + .5)*G.cell, y:G.lotY + (sy/cs.length + .5)*G.cell};
    }
    function parkScale(v){ return Math.min(1, (G.bayDepth-12)/(v.L*G.cell-6), (G.slotW-12)/(G.cell-8)); }
    function snapVehicle(v){
      if(v.state === 'garage'){ v.x = G.lotX + (S.gar.x + 1.5)*G.cell; v.y = G.lotY + (S.gar.y + 1.2)*G.cell; v.ang = Math.PI/2; v.scale = 1; return; }
      if(v.state === 'lot' || v.state === 'bump'){
        var c = lotCenter(v); v.x = c.x; v.y = c.y; v.ang = DIRA[v.dir]; v.scale = 1; v.state = 'lot';
      } else if(v.state === 'toBay' || v.state === 'parked' || v.state === 'lift'){
        v.state = 'parked'; v.path = null; v.onDone = null;
        v.x = G.bayX[v.bay]; v.y = G.bayY; v.ang = -Math.PI/2; v.scale = parkScale(v);
      } else if(v.state === 'leaving'){ v.state = 'gone'; v.path = null; }
    }


    function startMove(v, pts, o){
      var segs = [], len = 0, i;
      for(i = 1; i < pts.length; i++){
        var a = pts[i-1], b = pts[i], l = Math.hypot(b.x-a.x, b.y-a.y);
        if(l < .5) continue;
        segs.push({a:a, b:b, l:l, start:len, rev:!!b.rev}); len += l;
      }
      v.path = {segs:segs, len:len}; v.pt = 0;
      v.pT = Math.max(o.minT || .3, len/(o.speed || 1150)) + 0.12;
      v.s0 = v.scale; v.s1 = (o.scale != null ? o.scale : v.scale); v.onDone = o.done || null;
    }
    function stepMove(v, dt){
      v.pt += dt;
      var u = Math.min(1, v.pt/v.pT), e = C.trapez(v.pt, v.pT, 0.16, 0.24), d = e*v.path.len, segs = v.path.segs;
      if(segs.length){
        var seg = segs[segs.length-1], i;
        for(i = 0; i < segs.length; i++){ if(d <= segs[i].start + segs[i].l){ seg = segs[i]; break; } }
        var f = C.clamp((d - seg.start)/seg.l, 0, 1);
        v.x = seg.a.x + (seg.b.x - seg.a.x)*f; v.y = seg.a.y + (seg.b.y - seg.a.y)*f;
        var ta = Math.atan2(seg.b.y - seg.a.y, seg.b.x - seg.a.x);
        if(seg.rev) ta += Math.PI;
        v.ang = C.lerpAngle(v.ang, ta, 1 - Math.exp(-dt*16));
      }
      v.scale = v.s0 + (v.s1 - v.s0)*e;
      if(u >= 1){ v.path = null; var cb = v.onDone; v.onDone = null; if(cb) cb(); }
    }
    function exitPath(v, bay){
      var c = {x:v.x, y:v.y}, bx = G.bayX[bay], top = G.topRoadY, pts = [c], dir = v.dir;
      if(S.turns.length){
        var rt = LG.route(v, P.cols, P.rows, S.turn);
        rt.turns.forEach(function(t){ c = {x:G.lotX + (t.x + .5)*G.cell, y:G.lotY + (t.y + .5)*G.cell}; pts.push(c); });
        if(rt.turns.length) S.turnSpin = 1.1;
        dir = rt.dir;
      }
      if(dir === 'U') pts.push({x:c.x, y:top});
      else if(dir === 'L') pts.push({x:G.leftRoadX, y:c.y}, {x:G.leftRoadX, y:top});
      else if(dir === 'R') pts.push({x:G.rightRoadX, y:c.y}, {x:G.rightRoadX, y:top});
      else {
        var sx = c.x < G.W/2 ? G.leftRoadX : G.rightRoadX;
        pts.push({x:c.x, y:G.bottomRoadY}, {x:sx, y:G.bottomRoadY}, {x:sx, y:top});
      }
      pts.push({x:bx, y:top}, {x:bx, y:G.bayY});
      return pts;
    }
    function blockerOf(v){ return LG.firstBlock(v, S.occ, P.cols, P.rows, S.turn); }
    function removeFromOcc(v){
      LG.cellsOf(v).forEach(function(cell){
        var i = cell[1]*P.cols + cell[0];
        if(S.occ[i] === v.id) S.occ[i] = -1;
      });
    }
    function firstFreeBay(){ for(var i = 0; i < S.bayCount; i++) if(!S.bays[i]) return i; return -1; }
    function arrive(v){
      v.state = 'parked'; v.x = G.bayX[v.bay]; v.y = G.bayY; v.ang = -Math.PI/2; v.pop = .25;
      C.sfx.park();
    }

    function leftLot(){
      S.out++;
      Object.keys(S.meter).forEach(function(i){ var w = S.vehicles[i]; if(S.meter[i] !== S.out || !w || w.state !== 'lot') return; w.pop = .25; floater(w.x, w.y - 30, C.t('bsMeterOk'), '#ffd34d', 17); C.sfx.clear(); C.haptic(14); });
      if(S.hurry && S.hurry.state === 0 && S.out >= S.hurry.by){
        S.hurry.state = 2; S.hurry.t = 0; var hv = S.vehicles[S.hurry.car]; if(hv && hv.state === 'lot') floater(hv.x, hv.y - 30, C.t('bsHurryLate'), '#ffffff', 15);
      }
      S.zones.forEach(function(z){
        if(z.open || S.out < z.after) return;
        z.open = true; z.openT = 0;
        z.cells.forEach(function(c){ var k = c.y*P.cols + c.x; if(S.occ[k] === -3) S.occ[k] = -1; });
        var c0 = z.cells[0], x = G.lotX + (c0.x + .5)*G.cell, y = G.lotY + (c0.y + .5)*G.cell;
        burst(x, y, 5, 14); floater(x, y - 26, C.t('roadOpen'), '#ffd34d', 18);
        C.sfx.clear(); C.haptic(20);
      });
    }
    function hurryOut(v){
      if(!S.hurry || S.hurry.state !== 0 || S.hurry.car !== v.id) return;
      S.hurry.state = 1; S.hurry.t = 0; api.coins(HURRY_COINS); S.coinsEarned += HURRY_COINS;
      floater(v.x, v.y - 36, C.t('bsHurryOk') + ' +' + HURRY_COINS, '#ffd34d', 18); burst(v.x, v.y, 5, 16); if(C.sfx.star) C.sfx.star(1);
    }

    function gateCheck(){
      S.gates.forEach(function(g){
        if(g.open || S.goneN < g.k) return;
        g.open = true; g.openT = 0; var k = g.y*P.cols + g.x; if(S.occ[k] === -6) S.occ[k] = -1;
        var x = G.lotX + (g.x + .5)*G.cell, y = G.lotY + (g.y + .5)*G.cell;
        burst(x, y, 5, 14); floater(x, y - 26, C.t('bsGateOpen'), '#ffd34d', 18); C.sfx.clear(); C.haptic(20);
      });
    }
    function launch(v, bay){
      hurryOut(v);
      leftLot();
      removeFromOcc(v); afterLeave(v); v.state = 'toBay'; v.bay = bay; S.bays[bay] = v; v.order = ++S.parkCounter;
      startMove(v, exitPath(v, bay), {speed:1250, minT:.42, scale:parkScale(v), done:function(){ arrive(v); }});
      C.sfx.go(); C.haptic(8);
      if(S.tut === 1){ S.tut = 2; S.tutT = 0; inst.tip = C.t('tutBus2'); api.tip(inst.tip); }
    }
    function towVehicle(v){
      var b = firstFreeBay();
      if(b < 0){ api.toast(C.t('full')); return; }
      if(!api.spend(C.COST.tow)){ S.towMode = false; api.tip(null); api.refresh(); return; }
      S.towMode = false; api.tip(null); api.refresh();
      hurryOut(v);
      leftLot();
      removeFromOcc(v); afterLeave(v); v.state = 'lift'; v.bay = b; S.bays[b] = v; v.order = ++S.parkCounter;
      startMove(v, [{x:v.x,y:v.y},{x:v.x,y:v.y-24},{x:G.bayX[b],y:G.topRoadY},{x:G.bayX[b],y:G.bayY}],
                {speed:650, minT:.85, scale:parkScale(v), done:function(){ arrive(v); }});
      C.sfx.go(); C.haptic(15);
    }
    function startBump(v, blk){
      v.state = 'bump'; v.bt = 0; v.bT = .34; v.bDist = (blk.pre != null ? blk.pre : blk.free)*G.cell + 7; v.blk = blk; v.bHit = false;
      S.bumps++;
    }
    function stepBump(v, dt){
      v.bt += dt;
      var u = Math.min(1, v.bt/v.bT), off = v.bDist*Math.sin(Math.PI*u), c = lotCenter(v), d = LG.DIRS[v.dir];
      v.x = c.x + d.dx*off; v.y = c.y + d.dy*off;
      if(!v.bHit && u >= .5){
        v.bHit = true;
        var b = v.blk;
        if(b.o >= 0){ var w = S.vehicles[b.o]; if(w) w.shake = .3; }
        else S.coneShake[b.y*P.cols + b.x] = .3;
        C.sfx.bump(); C.haptic(25);
      }
      if(u >= 1){ v.state = 'lot'; v.x = c.x; v.y = c.y; }
    }
    function depart(v){
      v.state = 'leaving';
      S.goneN++; gateCheck();
      S.combo = (S.time - S.lastDepart < 2.2) ? S.combo + 1 : 1;
      S.lastDepart = S.time;
      var gain = 1 + (S.combo >= 2 ? Math.min(S.combo, 5) : 0);
      api.coins(gain); S.coinsEarned += gain;
      floater(v.x, v.y - 30, '+' + gain, '#ffd34d', 18);
      if(S.combo >= 2) floater(v.x, v.y - 54, C.t('comboLbl') + ' x' + S.combo, '#ffffff', 16);
      burst(v.x, v.y, v.color, 18); C.sfx.honk(); C.haptic(18);
      startMove(v, [{x:v.x,y:v.y},{x:v.x,y:G.topRoadY,rev:true},{x:G.W+200,y:G.topRoadY}],
                {speed:900, minT:.75, done:function(){ v.state = 'gone'; }});
    }


    function updateBoarding(dt){
      S.boardTimer -= dt;
      if(S.boardTimer > 0 || !S.queue.length) return;
      var front = S.queue[0], best = null, i;
      for(i = 0; i < S.bayCount; i++){
        var v = S.bays[i];
        if(v && v.state === 'parked' && v.color === front.c && v.reserved < v.cap && (!best || v.order < best.order)) best = v;
      }
      if(!best) return;
      S.queue.shift(); best.reserved++;
      S.flyers.push({c:front.c, skin:front.skin, pid:front.pid, x0:front.x, y0:front.y, v:best, t:0, T:.24});
      if(best.reserved === best.cap) S.bays[best.bay] = null;
      S.boardTimer = .07; C.sfx.board(best.reserved);
    }
    function land(f){ var v = f.v; v.loaded++; if(v.loaded >= v.cap) depart(v); }


    function burst(x, y, ci, n){
      C.fx.burst(x, y, Math.min(9, Math.max(3, Math.round(n*0.6))), 'mix');
      for(var i = 0; i < n; i++){
        var a = Math.random()*Math.PI*2, sp = 80 + Math.random()*190;
        S.parts.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 120, rot:Math.random()*6,
                      vr:(Math.random()-.5)*14, life:0, T:.8 + Math.random()*.4,
                      c:Math.random() < .35 ? '#ffffff' : C.COLORS[ci].c});
      }
    }
    function floater(x, y, text, color, size){ S.floats.push({x:x, y:y, text:text, color:color, size:size, t:0, T:1}); }




    function street(c, side, winter, mound){
      var W = G.W, H = G.H, kinds = winter ? ['fd_lamp', 'fd_snowman', 'map_pine_snow', 'bc_cone'] : ['fd_lamp', 'fd_tree_su', 'bc_cone', 'fd_tree_su'], hs = {fd_lamp:50, fd_snowman:27, map_pine_snow:36, fd_tree_su:38, bc_cone:22}, i = 0, sy, j, isl = winter ? C.uiImg('bs_island_v') : null;
      function put(x, y, k){ var nm = kinds[k % 4], im = C.uiImg(nm), h = hs[nm], w; if(!im || !im.naturalWidth) return; w = h*im.naturalWidth/im.naturalHeight; C.softShade(c, x + 2, y, Math.max(5, w*.40), 3, .28); c.drawImage(im, x - w/2, y + 1 - h, w, h); if(nm === 'fd_lamp') G.lamps.push([x, y + 1 - h*.86]); }
      if(isl && isl.naturalWidth){
        var iw = Math.min(side*.96, 30), ih = iw*isl.naturalHeight/isl.naturalWidth, gap = 12, top = G.lotY + 34, room = H - 30 - top, cnt = Math.max(1, Math.floor((room + gap)/(ih + gap))), step = cnt > 1 ? (room - ih)/(cnt - 1) : 0;
        [[side/2, 0], [W - side/2, 2]].forEach(function(e){ for(i = 0; i < cnt; i++){ var y0 = top + i*step; C.softRect(c, e[0] - iw/2 + 1.5, y0 + 3, iw, ih, iw*.45, .26); c.drawImage(isl, e[0] - iw/2, y0, iw, ih); put(e[0], y0 + ih*.36, e[1] + i*2); put(e[0], y0 + ih*.80, e[1] + i*2 + 1); } });
      } else for(sy = G.lotY + 58; sy < H - 34; sy += 62, i++) [[side/2, sy, i], [W - side/2, sy + 31, i + 2]].forEach(function(e){ if(e[1] > H - 34) return; mound(c, e[0], e[1] + 4, Math.min(side*.52, 15)); put(e[0], e[1], e[2]); });
      [G.lotX - G.roadW, G.lotX + G.lotW].forEach(function(x0){ for(j = 0; j < 4; j++){ var xx = x0 + 3.6 + j*6.3; C.softRect(c, xx + .6, G.lotY + 13.4, 4.2, 15, 1.8, .30); C.claySlab(c, xx, G.lotY + 12, 4.2, 15, 1.8, '#fbf3e2', {lift:0, k:.5}); } }); }


    function details(c, gn){
      var kind = gn || 'asphalt', list = kind === 'asphalt' ? ['manhole', 'drain', 'tracks', 'tracks', 'grit', 'grit'] : kind === 'cobble' || kind === 'brick' ? ['manhole', 'drain'] : kind === 'snow' ? ['tracks', 'tracks'] : [], seed = (n*7919 + 131) >>> 0, cs = G.cell, used = {}, k;
      function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
      S.ice.concat(S.turns, S.bars).forEach(function(q){ used[q.x + ',' + q.y] = 1; });
      function img(nm){ var im = C.uiImg('bs_gd_' + nm); return im && im.naturalWidth ? im : null; }
      function lay(nm, x, y, len, rot, al){ var im = img(nm); if(!im) return; var w = len, h = w*im.naturalHeight/im.naturalWidth; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); c.drawImage(im, -w/2, -h/2, w, h); c.restore(); }
      c.save(); C.rrect(c, G.lotX, G.lotY, G.lotW, G.lotH, 10); c.clip();
      if(kind === 'asphalt'){ for(k = 1; k < P.cols; k++) lay('line', G.lotX + k*cs, G.lotY + cs*.44, cs*.72, Math.PI/2, .80); lay('corner', G.lotX + cs*.30, G.lotY + G.lotH - cs*.30, cs*.44, 0, .80); lay('corner', G.lotX + G.lotW - cs*.30, G.lotY + G.lotH - cs*.30, cs*.44, -Math.PI/2, .80); }
      list.forEach(function(nm){ for(var t = 0; t < 12; t++){ var cx = Math.floor(rnd()*P.cols), cy = Math.floor(rnd()*P.rows), key = cx + ',' + cy; if(used[key] || (nm === 'drain' && cy !== P.rows - 1 && t < 8)) continue; used[key] = 1;
          var x = G.lotX + (cx + .5)*cs, y = G.lotY + (cy + .5)*cs, q = Math.floor(rnd()*4); if(nm === 'manhole') lay(nm, x, y, cs*.58, q*Math.PI/2, .92); else if(nm === 'drain') lay(nm, x, y + cs*.22, cs*.56, 0, .92); else if(nm === 'tracks') lay(nm, x, y, cs*.98, (q % 2)*Math.PI/2, kind === 'snow' ? .50 : .62); else lay(nm, x + (rnd() - .5)*cs*.3, y + (rnd() - .5)*cs*.3, cs*.52, q*Math.PI/2, .85); return; } });
      c.restore(); }
    function snowMound(c, x, y, r){
      var sw = C.uiImg('bc_snow');
      if(sw){ var w0 = r*2.5, h0 = w0*sw.height/sw.width; c.drawImage(sw, x - w0/2, y - h0*0.72, w0, h0); return; }
      c.fillStyle = '#d6e2ee'; c.beginPath(); c.arc(x+2, y+2, r, Math.PI, 0); c.fill();
      c.fillStyle = '#f9fcff'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill();
    }
    function line(c, x1, y1, x2, y2){ c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
    function drawStation(c){
      var W = G.W, h = G.stationH, PL = window.Places;
      if(PL && PL.current()){

        PL.drawBand(c, 0, 0, W, h - 6, {near:false, lmAt:0.87, lmScale:1.12});
        var sn0 = C.season();
        c.fillStyle = '#2f3a4a'; c.fillRect(0, h - 8, W, 8);
        c.fillStyle = sn0.snowRoof ? '#fbfdff' : '#556274'; c.fillRect(0, h - 10, W, 3);
        var ph0 = C.clamp(h*.56, 22, 48);
        if(!(window.Limit && window.Limit.room)) PL.drawPlaque(c, W/2, Math.max(8 + ph0/2, (h - 8)/2), Math.min(W - 40, 230), ph0, S.station, 'Métro');
        return;
      }
      c.fillStyle = '#9b4838'; c.fillRect(0, 0, W, h);
      c.strokeStyle = 'rgba(70,22,14,.28)'; c.lineWidth = 1;
      for(var y = 7, r = 0; y < h; y += 7, r++){
        c.beginPath(); c.moveTo(0, y+.5); c.lineTo(W, y+.5); c.stroke();
        for(var x = (r % 2 ? 0 : 10); x < W; x += 20){ c.beginPath(); c.moveTo(x+.5, y-7); c.lineTo(x+.5, y); c.stroke(); }
      }
      var wy = h*.24, wh = Math.max(10, h*.46), ww = 24;
      for(var wx = 14; wx < W - ww; wx += 56){
        if(Math.abs(wx + ww/2 - W/2) < 100) continue;
        c.fillStyle = '#5b2a20'; C.rrect(c, wx-2, wy-2, ww+4, wh+4, 10); c.fill();
        var g = c.createLinearGradient(0, wy, 0, wy+wh); g.addColorStop(0, '#c4e3f6'); g.addColorStop(1, '#7ea8c8');
        c.fillStyle = g; C.rrect(c, wx, wy, ww, wh, 9); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(wx + ww/2 - 1, wy+5, 2, wh-6);
        c.fillStyle = '#fbfdff'; C.rrect(c, wx-3, wy+wh, ww+6, 4, 2); c.fill();
      }
      c.fillStyle = '#6f3125'; c.fillRect(0, h-5, W, 5);
      c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(0,0); c.lineTo(W,0); c.lineTo(W,5);
      for(var sx = W; sx > 0; sx -= 16) c.quadraticCurveTo(sx-8, (sx/16) % 2 ? 12 : 9, sx-16, 5);
      c.closePath(); c.fill();
      var ph = C.clamp(h*.56, 22, 48), pw = Math.min(W-40, 210), px = W/2 - pw/2, py = Math.max(8, (h-ph)/2 - 2);
      C.softRect(c, px+2, py+3, pw, ph, 10, .25);
      c.fillStyle = '#1b2331'; C.rrect(c, px, py, pw, ph, 10); c.fill();
      c.strokeStyle = '#e9eef5'; c.lineWidth = 2; C.rrect(c, px+3, py+3, pw-6, ph-6, 8); c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 ' + Math.max(7, Math.round(ph*.22)) + 'px "Poppins Text", sans-serif';
      c.fillText('Métro', W/2, py + ph*.3);
      c.font = Math.round(ph*.4) + 'px "Fredoka", "Poppins Text", sans-serif';
      C.fitText(c, S.station, W/2, py + ph*.66, pw-22);
    }
    function drawSlot(c, i){
      var cx = G.bayX[i], w = G.slotW - 8, x = cx - w/2, y = G.bayTop + 8, h = G.bayDepth - 10;
      C.clayWell(c, x, y, w, h, 8, 'rgba(255,255,255,.04)', {blur:8, depth:3, shadow:'rgba(20,12,18,.35)'});
      C.clayLine(c, [[x, y + h], [x, y + 6], [x + 6, y], [x + w - 6, y], [x + w, y + 6], [x + w, y + h]], CREAM, 2.6);
      c.fillStyle = 'rgba(255,246,232,.34)'; c.font = '12px "Fredoka", "Poppins Text", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('BUS', cx, y + h - 6);
    }


    var CREAM = '#f6ecdc', ASPH = '#5d5862', LOT = '#6b6570', BAYS = '#57525c', PAVE = '#ddd5cf', BUTTER = '#f2c66a';


    function tex(c, name, x, y, w, h, px, a, ox, oy){
      var im = C.uiImg(name); if(!im) return false;
      var pat = c.createPattern(im, 'repeat'); if(!pat) return false;
      var k = px/im.width;
      if(pat.setTransform && window.DOMMatrix) pat.setTransform(new DOMMatrix([k, 0, 0, k, ox == null ? x : ox, oy == null ? y : oy]));
      c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = pat; c.fillRect(x, y, w, h); c.restore(); return true;
    }
    function paintStatic(c){
      var W = G.W, H = G.H, winter = !!C.season().banks;
      C.clayFlat(c, 0, 0, W, H, '#ece4dc', 0.7);
      if(tex(c, winter ? 'tx_snow' : 'tx_grass', 0, 0, W, H, winter ? 240 : 210, winter ? 1 : 0.92)){ c.fillStyle = winter ? 'rgba(255,255,255,.12)' : 'rgba(236,228,220,.18)'; c.fillRect(0, 0, W, H); }
      drawStation(c);
      C.clayFlat(c, 0, G.walkTop, W, G.walkH, PAVE, 0.9);
      if(!tex(c, 'tx_paving', 0, G.walkTop, W, G.walkH, G.walkH*1.25, 1, 0, G.walkTop)){
        c.strokeStyle = 'rgba(120,96,90,.2)'; c.lineWidth = 1.2;
        for(var x = 0; x < W; x += 30) line(c, x+.5, G.walkTop + 2, x+.5, G.walkBottom - 4);
        line(c, 0, G.walkTop + G.walkH/2, W, G.walkTop + G.walkH/2);
      }
      C.clayLine(c, [[-4, G.walkBottom - 2.5], [W + 4, G.walkBottom - 2.5]], BUTTER, 4);
      C.clayFlat(c, 0, G.bayTop, W, G.bayDepth, BAYS, 0.8);
      if(tex(c, 'tx_bay', 0, G.bayTop, W, G.bayDepth, G.bayDepth*0.9, 1, 0, G.bayTop)){ c.fillStyle = 'rgba(70,64,78,.52)'; c.fillRect(0, G.bayTop, W, G.bayDepth); }
      c.save();
      c.shadowColor = 'rgba(30,18,24,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
      c.fillStyle = '#c9bfb9'; c.fillRect(0, G.walkBottom - 1, W, 5);
      c.restore();
      C.clayFlat(c, 0, G.lotY - G.roadW, W, G.roadW, ASPH, 0.8);
      C.clayFlat(c, G.lotX - G.roadW, G.lotY, G.roadW, G.lotH + G.roadW, ASPH, 0.8);
      C.clayFlat(c, G.lotX + G.lotW, G.lotY, G.roadW, G.lotH + G.roadW, ASPH, 0.8);
      C.clayFlat(c, G.lotX - G.roadW, G.lotY + G.lotH, G.lotW + 2*G.roadW, G.roadW, ASPH, 0.8);
      [[0, G.lotY - G.roadW, W, G.roadW], [G.lotX - G.roadW, G.lotY, G.roadW, G.lotH + G.roadW], [G.lotX + G.lotW, G.lotY, G.roadW, G.lotH + G.roadW],
       [G.lotX - G.roadW, G.lotY + G.lotH, G.lotW + 2*G.roadW, G.roadW]].forEach(function(r){ tex(c, 'tx_asphalt', r[0], r[1], r[2], r[3], 230, 0.9, 0, 0); });
      for(var i = 0; i < 5; i++) drawSlot(c, i);
      var dash = [12, 9];
      C.clayLine(c, [[0, G.topRoadY], [W, G.topRoadY]], BUTTER, 2.6, dash);
      C.clayLine(c, [[G.leftRoadX, G.lotY + 8], [G.leftRoadX, G.bottomRoadY]], BUTTER, 2.6, dash);
      C.clayLine(c, [[G.rightRoadX, G.lotY + 8], [G.rightRoadX, G.bottomRoadY]], BUTTER, 2.6, dash);
      C.clayLine(c, [[G.leftRoadX, G.bottomRoadY], [G.rightRoadX, G.bottomRoadY]], BUTTER, 2.6, dash);
      var gn = groundOf(n, S.snowLot), gim = gn && C.uiImg('bsg_' + gn), dark = gn === 'snow' || gn === 'gravel';
      C.clayWell(c, G.lotX, G.lotY, G.lotW, G.lotH, 10, gim ? GROUND[gn] : LOT, {blur:14, depth:6});
      if(gim){

        var gg; c.save(); C.rrect(c, G.lotX, G.lotY, G.lotW, G.lotH, 10); c.clip(); tex(c, 'bsg_' + gn, G.lotX, G.lotY, G.lotW, G.lotH, G.cell*GCELL[gn]*gim.width/900, 1, G.lotX, G.lotY);
        gg = c.createLinearGradient(0, G.lotY, 0, G.lotY + 16); gg.addColorStop(0, 'rgba(40,24,34,.34)'); gg.addColorStop(1, 'rgba(40,24,34,0)'); c.fillStyle = gg; c.fillRect(G.lotX, G.lotY, G.lotW, 16);
        gg = c.createLinearGradient(G.lotX, 0, G.lotX + 10, 0); gg.addColorStop(0, 'rgba(40,24,34,.22)'); gg.addColorStop(1, 'rgba(40,24,34,0)'); c.fillStyle = gg; c.fillRect(G.lotX, G.lotY, 10, G.lotH); c.restore();
      }
      c.strokeStyle = gim ? (dark ? 'rgba(70,60,80,.13)' : 'rgba(255,244,230,.16)') : 'rgba(255,240,225,.09)'; c.lineWidth = 1.2;
      details(c, gim ? gn : '');
      for(var ci = 1; ci < P.cols; ci++) line(c, G.lotX + ci*G.cell + .5, G.lotY+5, G.lotX + ci*G.cell + .5, G.lotY + G.lotH - 5);
      for(var cj = 1; cj < P.rows; cj++) line(c, G.lotX+5, G.lotY + cj*G.cell + .5, G.lotX + G.lotW - 5, G.lotY + cj*G.cell + .5);
      C.clayRim(c, G.lotX - 2, G.lotY - 2, G.lotW + 4, G.lotH + 4, 11, CREAM, 3.4);
      var side = G.lotX - G.roadW, mound = C.season().banks ? snowMound : bush; G.lamps = [];
      if(side >= 20) street(c, side, winter, mound); else if(side > 8){
        for(var sy = G.lotY + 20; sy < H; sy += 46){
          mound(c, side/2 - 2, sy, Math.min(side*.7, 18));
          mound(c, W - side/2 + 2, sy + 20, Math.min(side*.7, 18));
        }
        if(side > 16){
          var kc = C.uiImg('bc_cone'), kz = Math.min(side*0.9, 26);
          if(kc){ c.drawImage(kc, side/2 - kz/2, G.lotY + G.lotH*.5 - kz/2, kz, kz); c.drawImage(kc, W - side/2 - kz/2, G.lotY + G.lotH*.3 - kz/2, kz, kz); }
          else {
            C.drawCone(c, side/2, G.lotY + G.lotH*.5, Math.min(side*1.2, 30), 0);
            C.drawCone(c, W - side/2, G.lotY + G.lotH*.3, Math.min(side*1.2, 30), 0);
          }
        }
      }
      mound(c, 10, H+2, 26); mound(c, W-10, H+2, 30);
      if(window.Places) window.Places.shade(c, 0, G.stationH, W, H - G.stationH);
      if(C.night && G.lamps.length){ c.save(); c.globalCompositeOperation = 'screen'; G.lamps.forEach(function(l){ var m = c.createRadialGradient(l[0], l[1], 2, l[0], l[1], 38); m.addColorStop(0, 'rgba(255,200,116,.62)'); m.addColorStop(.5, 'rgba(255,178,92,.20)'); m.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = m; c.fillRect(l[0] - 38, l[1] - 38, 76, 76); }); c.restore(); }
      var iim = C.uiImg('bs_ice'), bim = C.uiImg('bs_barrier');
      S.ice.forEach(function(q){ var x = G.lotX + (q.x + .5)*G.cell, y = G.lotY + (q.y + .5)*G.cell, w = G.cell*1.05;
        if(iim) c.drawImage(iim, x - w/2, y - w*iim.height/iim.width/2, w, w*iim.height/iim.width); else { c.fillStyle = 'rgba(190,225,245,.85)'; C.rrect(c, x - w/2, y - w/2, w, w, w*0.3); c.fill(); } });
      var tim = C.uiImg('bs_turntable');
      S.turns.forEach(function(q){ var x = G.lotX + (q.x + .5)*G.cell, y = G.lotY + (q.y + .5)*G.cell, w = G.cell*0.98;
        if(tim) c.drawImage(tim, x - w/2, y - w/2, w, w); else { c.fillStyle = '#8f98a3'; c.beginPath(); c.arc(x, y, w*0.46, 0, 6.283); c.fill(); } });
      S.bars.forEach(function(q){ var x = G.lotX + (q.x + .5)*G.cell, y = G.lotY + (q.y + .5)*G.cell, w = G.cell*1.3;
        C.softShade(c, x + 3, y + G.cell*0.2, w*0.48, G.cell*0.12, .22);
        if(bim){ var h = w*bim.height/bim.width; c.drawImage(bim, x - w/2, y - h/2, w, h); } else { c.fillStyle = '#f08a3c'; c.fillRect(x - w/2, y - 6, w, 12); } });
    }


    function drawGround2(c){
      S.turns.forEach(function(q, i){
        var x = G.lotX + (q.x + .5)*G.cell, y = G.lotY + (q.y + .5)*G.cell, r = G.cell*0.27, lw = Math.max(2.5, G.cell*0.085);
        var a = (C.save.calm ? 0.6 : S.time*(S.turnSpin > 0 ? 6 : 0.9)) + i*2, k;
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        for(k = 0; k < 2; k++){
          var a0 = a + k*Math.PI, a1 = a0 + 1.75, hx = x + Math.cos(a1)*r, hy = y + Math.sin(a1)*r, ta = a1 + Math.PI/2, hs = lw*1.9, pass;
          if(C.uiImg('cl_ahead')){ C.clayArc(c, x, y, r, a0, a1 - 0.42, '#ffd34d', lw); C.clayArrow(c, hx - Math.cos(ta)*hs*0.35, hy - Math.sin(ta)*hs*0.35, hs*1.9, hs*2.7, ta, '#ffd34d', true); continue; }
          for(pass = 0; pass < 2; pass++){
            c.strokeStyle = c.fillStyle = pass ? '#ffd34d' : 'rgba(40,44,56,.55)'; c.lineWidth = pass ? lw : lw + 2.4;
            c.beginPath(); c.arc(x, y, r, a0, a1 - 0.25); c.stroke();
            c.beginPath(); c.moveTo(hx + Math.cos(ta)*hs, hy + Math.sin(ta)*hs);
            c.lineTo(hx + Math.cos(ta + 2.5)*hs, hy + Math.sin(ta + 2.5)*hs); c.lineTo(hx + Math.cos(ta - 2.5)*hs, hy + Math.sin(ta - 2.5)*hs); c.closePath(); c.fill(); if(!pass) c.stroke();
          }
        }
        c.restore();
      });
      drawGates(c, true);
    }

    function drawGates(c, lifted){
      var gc = C.uiImg('bs_gate'), go = C.uiImg('bs_gateopen');
      S.gates.forEach(function(g){
        var x = G.lotX + (g.x + .5)*G.cell, y = G.lotY + (g.y + .5)*G.cell, w = G.cell*1.2, u = g.open ? Math.min(1, g.openT/0.35) : 0;
        if(lifted && u < 1){
          var q = G.cell - 6;
          c.save(); c.globalAlpha = 1 - u; c.fillStyle = 'rgba(216,72,60,.2)'; C.rrect(c, x - q/2, y - q/2, q, q, 6); c.fill();
          C.clayFrame(c, x - q/2 + 1, y - q/2 + 1, q - 2, q - 2, 6, '#d8483c', {w:3.2}); c.restore();
        }
        if(lifted ? u <= 0 : u >= 1) return;
        var sh = S.coneShake[g.y*P.cols + g.x] || 0;
        c.save(); c.translate(x, y); if(g.vert) c.rotate(Math.PI/2);
        if(sh > 0) c.rotate(Math.sin(S.time*60)*sh*0.12);
        if(!lifted){
          c.globalAlpha = 1 - u;
          C.softShade(c, G.cell*0.08, G.cell*0.16, w*0.46, G.cell*0.1, .2);
          if(gc){ var h = w*gc.height/gc.width; c.drawImage(gc, -w/2, -h/2, w, h); } else { c.fillStyle = '#e0483c'; c.fillRect(-w/2, -5, w, 10); }
        }
        if(lifted && go){ var ow = w*0.4, oh = ow*go.height/go.width; c.globalAlpha = u; c.drawImage(go, -w/2, -oh*0.62, ow, oh); }
        c.restore();
      });
    }
    function drawGateSigns(c){
      drawGates(c, false);
      S.gates.forEach(function(g){
        if(g.open) return;
        var x = G.lotX + (g.x + .5)*G.cell, y = G.lotY + (g.y + .5)*G.cell - G.cell*0.34, left = Math.max(1, g.k - S.goneN), r = Math.max(8, G.cell*0.21), pul = 1 + Math.sin(S.time*4 + 1)*0.05;
        C.clayCount(c, x, y, r*pul, left, '#d8483c');
      });
    }

    function drawHurry(c){
      var H = S.hurry; if(!H || H.state === 1) return;
      var v = S.vehicles[H.car]; if(!v || (v.state !== 'lot' && v.state !== 'bump')) return;
      var fade = H.state === 2 ? Math.max(0, 1 - H.t/0.7) : 1; if(fade <= 0) return;
      var im = C.uiImg('bs_hourglass'), r = use3d() ? roofOf(v) : {x:v.x, y:v.y}, w = G.cell*0.62*(1 + (C.save.calm || H.state === 2 ? 0 : 0.06*Math.sin(S.time*5)));
      var off = Math.max(0, v.L*G.cell/2 - G.cell*0.42), x = r.x - Math.cos(v.ang)*off, y = r.y - Math.sin(v.ang)*off;
      c.save(); c.globalAlpha = fade;
      if(im) c.drawImage(im, x - w/2, y - w/2, w, w); else { c.fillStyle = '#f6ead2'; c.beginPath(); c.arc(x, y, w/2, 0, 6.283); c.fill(); }
      if(H.state === 0){
        var left = Math.max(1, H.by - S.out), br = Math.max(7, G.cell*0.17), bx = x + w*0.36, by = y + w*0.34;
        C.clayCount(c, bx, by, br*1.08, left, '#e07a2a');
      }
      c.restore();
    }
    function drawBadges(c){
      var zz = C.uiImg('bs_zz'), lk = C.uiImg('bs_lock'), ky = C.uiImg('bs_key');
      S.vehicles.forEach(function(v){
        if(v.state !== 'lot' && v.state !== 'bump') return;
        var r = use3d() ? roofOf(v) : {x:v.x, y:v.y}, w = G.cell*0.98, im = S.asleep[v.id] ? zz : S.lock && !S.lock.open && S.lock.car === v.id ? lk : S.lock && !S.lock.open && S.lock.key === v.id ? ky : null;
        if(S.snow[v.id] || S.snowOff[v.id] < .35){ var so = S.snowOff[v.id], sl = v.L*G.cell + 3, sw = G.cell*1.10, rh = use3d() ? roofTop(v)*.55 : 0, si = C.uiImg(v.L > 2 ? 'bs_snowbus' : 'bs_snowcar'); if(si){
          c.save(); c.translate(v.x + (use3d() ? window.Kit3D.KX*rh : 0), v.y - (use3d() ? window.Kit3D.KY*rh : 0)); c.rotate(v.ang + Math.PI/2); var sg = introScale(v)*(so == null ? 1 : 1 + so*.6); c.scale(sg, sg); if(so != null) c.globalAlpha = 1 - so/.35;
          if(v.L > 2){ var ih = si.height, cut = ih*.36, dk = sw/si.width*cut; c.drawImage(si, 0, 0, si.width, cut, -sw/2, -sl/2, sw, dk); c.drawImage(si, 0, cut, si.width, ih - 2*cut, -sw/2, -sl/2 + dk - .5, sw, sl - 2*dk + 1); c.drawImage(si, 0, ih - cut, si.width, cut, -sw/2, sl/2 - dk, sw, dk); } else c.drawImage(si, -sw/2, -sl/2, sw, sl);
          var ar = G.cell*.30, go = function(){ c.beginPath(); c.moveTo(0, -ar*1.25); c.lineTo(ar*.86, -ar*.22); c.lineTo(ar*.34, -ar*.22); c.lineTo(ar*.34, ar*1.1); c.lineTo(-ar*.34, ar*1.1); c.lineTo(-ar*.34, -ar*.22); c.lineTo(-ar*.86, -ar*.22); c.closePath(); };
          c.lineJoin = 'round'; c.fillStyle = '#5f7899'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = ar*.34; go(); c.stroke(); c.fill(); c.restore(); } }
        if(S.meter[v.id] != null && S.out < S.meter[v.id]){ var mi = C.uiImg('bs_meter'), mh = G.cell*1.36, mw = mi ? mh*mi.width/mi.height : 0, sh = v.shake > 0 ? Math.sin(S.time*60)*2 : 0, mo = Math.max(0, v.L*G.cell/2 - G.cell*.34), mx = r.x - Math.cos(v.ang)*mo + (Math.abs(Math.sin(v.ang)) > .5 ? G.cell*.34 : 0) + sh, my = r.y - Math.sin(v.ang)*mo + G.cell*.40, left = S.meter[v.id] - S.out, mr = G.cell*.21; C.softShade(c, mx + 2, my, mw*.42, mw*.14, .34); if(mi) c.drawImage(mi, mx - mw/2, my - mh, mw, mh);
          c.save(); c.fillStyle = '#4f6fa8'; c.beginPath(); c.arc(mx + mw*.42, my - mh*.86, mr*(1 + .05*Math.sin(S.time*4)), 0, 6.29); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#ffffff'; c.font = '400 ' + Math.round(mr*1.3) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(left), mx + mw*.42, my - mh*.86 + 1); c.restore(); }
        if(!im) return;
        var bob = Math.sin(S.time*3 + v.id)*2, h = w*im.height/im.width, sc = im === lk ? 0.8 : 1;
        c.save(); c.globalAlpha = 0.97; c.drawImage(im, r.x - w*sc/2, r.y - h*sc/2 - G.cell*0.15 + bob, w*sc, h*sc); c.restore();
      });
    }

    function bush(c, x, y, r){
      var sn = C.season(), leaf = sn.leaves || '#3f8f4a';
      C.softShade(c, x + 2, y + 2, r, r*0.5, .18);
      c.fillStyle = mix(leaf, '#1b2a1b', .25); c.beginPath(); c.arc(x, y - r*0.2, r*0.8, Math.PI, 0); c.fill();
      c.fillStyle = leaf; c.beginPath(); c.arc(x - r*0.15, y - r*0.32, r*0.6, 0, Math.PI*2); c.fill();
      if(sn.blossom){ c.fillStyle = sn.blossom; c.beginPath(); c.arc(x + r*0.2, y - r*0.5, r*0.16, 0, Math.PI*2); c.fill(); }
    }

    function introScale(v){
      if(v.delay == null) return 1;
      var u = (S.time - v.delay)/.34;
      if(u <= 0) return 0;
      if(u >= 1){ v.delay = null; return 1; }
      return C.easeOutBack(u);
    }
    function drawSeats(c, v, len, wd, s){
      var n = v.cap, per = Math.ceil(n/2), r = Math.min(wd*.17, 2.7/s);
      var span = Math.min(len - 22, (per-1)*r*2.7), step = per > 1 ? span/(per-1) : 0;
      for(var i = 0; i < n; i++){
        var row = i < per ? 0 : 1, j = row ? i - per : i;
        var x = -span/2 + j*step, y = (row ? 1 : -1)*wd*.21;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI*2);
        c.fillStyle = i < v.loaded ? '#ffffff' : 'rgba(18,28,44,.32)'; c.fill();
      }
    }




    function drawVehicle(c, v){
      if(v.type === 'tow'){ drawTow(c, v); return; }
      var col = C.COLORS[v.color], cell = G.cell, len = v.L*cell - 6, wd = cell - 8;
      var s = v.scale*introScale(v);
      if(s <= .01) return;
      if(v.pop > 0) s *= 1 + .12*Math.sin(Math.PI*(1 - v.pop/.25)); s *= C.pressK('v' + v.id);
      var ox = v.shake > 0 ? Math.sin(S.time*70)*2.4*(v.shake/.3) : 0;
      var lifted = v.state === 'lift', ly = lifted ? -9*s : 0;
      var x = v.x + ox, y = v.y, r = Math.min(8, wd*.3);
      var isBus = v.type === 'bus', isVan = v.type === 'van';


      c.save(); c.translate(x + 5*s, y + (lifted ? 21 : 13)*s); c.rotate(v.ang); c.scale(s,s);
      C.softRect(c, -len/2 + 1, -wd/2 + 1, len - 2, wd - 2, r, lifted ? .22 : .48);
      c.restore();


      var depth = Math.max(3.5, wd*0.26);
      for(var dz = 3; dz >= 1; dz--){
        c.save(); c.translate(x, y + ly + depth*(dz/3)*s); c.rotate(v.ang); c.scale(s,s);
        C.rrect(c, -len/2, -wd/2, len, wd, r);
        c.fillStyle = dz === 3 ? col.d : dz === 2 ? mix(col.d, col.c, .3) : mix(col.d, col.c, .6);
        c.fill(); c.restore();
      }
      c.save(); c.translate(x, y + ly); c.rotate(v.ang); c.scale(s,s);
      C.rrect(c, -len/2, -wd/2, len, wd, r); c.fillStyle = col.c; c.fill();
      c.save(); C.rrect(c, -len/2, -wd/2, len, wd, r); c.clip();


      c.globalAlpha = .5; c.fillStyle = col.l;
      C.rrect(c, -len/2 + wd*.18, -wd/2 + 3.5, len - wd*.36, wd - 7, r*.6); c.fill();
      c.globalAlpha = 1;

      if(isBus){

        c.fillStyle = '#1b4a96';
        c.fillRect(-len/2, -wd/2, len, Math.max(1.6, wd*.085));
        c.fillRect(-len/2, wd/2 - Math.max(1.6, wd*.085), len, Math.max(1.6, wd*.085));

        var bandW = Math.max(5, wd*.3), bandX = len/2 - wd*.52 - bandW;
        c.fillStyle = '#f6f9fd'; c.fillRect(bandX, -wd/2 + 2, bandW, wd - 4);
        c.fillStyle = 'rgba(20,30,46,.9)';
        c.save(); c.translate(bandX + bandW/2, 0); c.rotate(Math.PI/2);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 ' + Math.max(4.5, wd*.33) + 'px "Poppins Text", sans-serif';
        C.fitText(c, v.route, 0, 0, wd - 5);
        c.restore();

        c.fillStyle = 'rgba(255,255,255,.92)';
        C.poly(c, [[-len/2 + wd*.52, -wd*.13], [-len/2 + wd*.52, wd*.13], [-len/2 + wd*.3, wd*.13]]);
        c.fill();
      }

      c.fillStyle = 'rgba(26,38,56,.88)';
      if(isBus){
        C.rrect(c, len/2 - wd*.46, -wd/2 + 3, wd*.28, wd - 6, 3); c.fill();
        C.rrect(c, -len/2 + wd*.1, -wd/2 + 4, wd*.17, wd - 8, 3); c.fill();
      } else if(isVan){
        C.rrect(c, len/2 - wd*.44, -wd/2 + 3, wd*.26, wd - 6, 3); c.fill();
        C.rrect(c, -len/2 + wd*.14, -wd/2 + 4, wd*.18, wd - 8, 3); c.fill();
      } else {
        C.rrect(c, len/2 - wd*.56, -wd/2 + 4, wd*.32, wd - 8, 3); c.fill();
        C.rrect(c, -len/2 + wd*.18, -wd/2 + 5, wd*.24, wd - 10, 3); c.fill();
      }

      var gl = c.createLinearGradient(0, -wd/2, 0, wd/2);
      gl.addColorStop(0, 'rgba(255,255,255,.1)');
      gl.addColorStop(.42, 'rgba(255,255,255,.03)');
      gl.addColorStop(.52, 'rgba(0,0,0,0)');
      gl.addColorStop(1, 'rgba(0,0,0,.16)');
      c.fillStyle = gl; c.fillRect(-len/2, -wd/2, len, wd);
      c.restore();

      c.lineWidth = 1.1; c.strokeStyle = 'rgba(255,255,255,.5)';
      c.beginPath(); c.moveTo(-len/2 + r, -wd/2 + .6); c.lineTo(len/2 - r, -wd/2 + .6); c.stroke();

      c.fillStyle = 'rgba(255,236,170,.95)';
      c.beginPath(); c.arc(len/2 - 2.5, -wd/2 + 3.2, 1.5, 0, Math.PI*2); c.fill();
      c.beginPath(); c.arc(len/2 - 2.5, wd/2 - 3.2, 1.5, 0, Math.PI*2); c.fill();

      var showArrow = v.state === 'lot' || v.state === 'bump';
      var rx0 = -len/2 + wd*(isBus ? .66 : .42), rx1 = len/2 - wd*(isBus ? .88 : .62);
      if(showArrow){
        var shift = C.save.symbols ? 5 : 0;
        drawArrowFor(c, col, (rx0 + rx1)/2 + shift, 0, Math.min(rx1 - rx0 - 4 - shift, 30), wd - 13);
      } else {
        drawSeats(c, v, len, wd, s);
      }
      c.restore();
      if(C.save.symbols && showArrow){
        var lx = rx0 + 4, sx = x + Math.cos(v.ang)*lx*s, sy = y + ly + Math.sin(v.ang)*lx*s;
        C.symbolMark(c, col.shape, sx, sy, Math.max(3.5, wd*.13));
      }
    }
    function drawArrowFor(c, col, cx, cy, L, h){

      C.drawArrow(c, cx, cy, L, h, col.arrow, col.arrowEdge);
    }

    function drawSignPost(c){
      var x = G.signX, y = G.walkTop + 6, w = G.signW, h = G.walkH - 14, sg = C.uiImg('bc_sign');
      C.softRect(c, x+2, y+3, w, h, 10, .25);
      if(sg) C.nineSlice(c, sg, 0, 18, sg.width, 234, x, y, w, h, 40, Math.min(w, h)*0.2);
      else {
        c.fillStyle = '#1d4fa6'; C.rrect(c, x, y, w, h, 10); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 2; C.rrect(c, x+3, y+3, w-6, h-6, 7); c.stroke();
      }
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '23px "Fredoka", "Poppins Text", sans-serif';
      C.fitText(c, String(S.queue.length), x + w/2, y + h*.42, w - 12);
      c.font = '800 11px "Poppins Text", sans-serif';
      C.fitText(c, C.t('left'), x + w/2, y + h*.78, w - 12);
    }

    var UMB = {};
    function umbrella(c, x, y, s, pid, tilt){
      var k = (pid || 0) % 3, im = UMB[k];
      if(!im){ im = UMB[k] = document.createElement('canvas'); im.width = 120; im.height = 110; var g = im.getContext('2d'), A = ['#efe4cf', '#8d95a6', '#d8c3a5'][k], B = ['#d9c8a8', '#737b8e', '#bfa684'][k], i;
        g.translate(60, 58); g.strokeStyle = '#6a5446'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 40); g.quadraticCurveTo(0, 48, 9, 46); g.stroke();
        g.save(); g.shadowColor = 'rgba(30,24,40,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = A; g.beginPath(); g.moveTo(-52, 6); g.quadraticCurveTo(-46, -48, 0, -50); g.quadraticCurveTo(46, -48, 52, 6); g.quadraticCurveTo(40, -5, 26, 5); g.quadraticCurveTo(13, -5, 0, 6); g.quadraticCurveTo(-13, -5, -26, 5); g.quadraticCurveTo(-40, -5, -52, 6); g.closePath(); g.fill(); g.restore(); g.save(); g.clip();
        g.fillStyle = B; [[-52, -26], [0, 26]].forEach(function(q){ g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(q[0]*.92, -34, q[0], 10); g.lineTo(q[1], 10); g.quadraticCurveTo(q[1]*.92, -34, 0, -50); g.fill(); }); var hl = g.createRadialGradient(-18, -40, 2, -14, -30, 44); hl.addColorStop(0, 'rgba(255,255,255,.55)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(-60, -60, 120, 80); g.restore(); g.fillStyle = '#6a5446'; g.beginPath(); g.arc(0, -52, 5, 0, 6.29); g.fill(); }
      c.save(); c.translate(x, y); c.rotate(tilt || 0); c.scale(s, 1); c.drawImage(im, -10.5, -12.5, 21, 19.25); c.restore();
    }
    function drawQueue(c){
      if(S.rain && !C.save.calm){ c.save(); c.strokeStyle = 'rgba(205,225,245,.55)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); for(var ri = 0; ri < 26; ri++){ var rp = (S.time*(1.3 + (ri % 5)*.12) + ri*.37) % 1, rx = (ri*61.7) % G.W, ry = G.walkTop - 10 + rp*(G.walkH + 6); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 8); } c.stroke(); c.restore(); }
      var vis = G.qPerRow*G.qRows, n = Math.min(S.queue.length, vis + 1), i;
      for(i = n - 1; i >= 0; i--){
        var q = S.queue[i];
        if(q.umb){ if(i > 3){ C.drawCommuter(c, q.x, q.y + Math.sin(S.time*3 + q.ph)*.5, -1, q.skin, 1, q.pid); umbrella(c, q.x, q.y - 21 + Math.sin(S.time*3 + q.ph)*.5, 1, q.pid, Math.sin(S.time*1.7 + q.ph)*.05); continue; } q.umbT = q.umbT == null ? 0 : q.umbT; }
        if(i === 0) C.drawCommuter(c, q.x, q.y + Math.sin(S.time*9)*1.2, q.c, q.skin, 1.18, q.pid);
        else C.drawCommuter(c, q.x, q.y + Math.sin(S.time*3 + q.ph)*.5, q.c, q.skin, 1, q.pid);
        if(q.umb && q.umbT < .3) umbrella(c, q.x, q.y - 21 - q.umbT*20, 1 - q.umbT/.3, q.pid, q.umbT*2);
      }
    }
    function drawLockedSlot(c){ for(var ls = S.bayCount; ls < 5; ls++) lockedAt(c, ls); }
    function lockedAt(c, slot){
      var cx = G.bayX[slot], w = G.slotW - 8, x = cx - w/2, y = G.bayTop + 8, h = G.bayDepth - 10;
      c.fillStyle = 'rgba(16,22,32,.45)'; C.rrect(c, x, y, w, h, 6); c.fill();
      var ly = G.bayY - h*.22, cn = C.uiImg('bc_cone'), lk = C.uiImg('bc_lock');
      if(cn && lk){
        var cz = Math.min(w*.62, 30); c.drawImage(cn, cx - cz/2, G.bayY + 10 - cz*0.6, cz, cz);
        var lh = Math.min(h*.3, 26), lw = lh*lk.width/lk.height; c.drawImage(lk, cx - lw/2, ly - lh*0.62, lw, lh);
        return;
      }
      C.drawCone(c, cx, G.bayY + 10, Math.min(w*.8, 34), 0);
      c.strokeStyle = '#f3c64a'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(cx, ly-3, 5, Math.PI, 0); c.stroke();
      c.fillStyle = '#f3c64a'; C.rrect(c, cx-7.5, ly-3, 15, 11, 2.5); c.fill();
      c.fillStyle = '#6b4c08'; c.fillRect(cx-1, ly+1, 2, 4);
    }
    function tutTarget(){
      for(var i = 0; i < S.gen.order.length; i++){
        var v = S.vehicles[S.gen.order[i]];
        if(v && v.state === 'lot' && !blockerOf(v)) return v;
      }
      return null;
    }
    function drawTutorial(c){
      if(S.tut !== 1 || S.time < .9) return;
      var v = tutTarget(); if(!v) return;
      var cs = LG.cellsOf(v), mx = 99, my = 99, Mx = -1, My = -1;
      cs.forEach(function(cell){
        mx = Math.min(mx, cell[0]); my = Math.min(my, cell[1]);
        Mx = Math.max(Mx, cell[0]); My = Math.max(My, cell[1]);
      });
      var p = (Math.sin(S.time*5) + 1)/2, pad = 3 + p*4;
      C.clayFrame(c, G.lotX + mx*G.cell - pad, G.lotY + my*G.cell - pad, (Mx-mx+1)*G.cell + pad*2, (My-my+1)*G.cell + pad*2, 12, '#fff6e2', {w:4.2, alpha:.6 + .4*p});
    }

    function draw(c){
      if(use3d()){ draw3d(c); return; }
      if(S.bayCount < 5) drawLockedSlot(c);
      var tc = C.uiImg('bc_cone');
      S.cones.forEach(function(cn){
        var sh2 = S.coneShake[cn.y*P.cols + cn.x] || 0, cx2 = G.lotX + (cn.x + .5)*G.cell, cy2 = G.lotY + (cn.y + .5)*G.cell;
        if(tc){ var z2 = G.cell*0.84; c.save(); c.translate(cx2, cy2); c.rotate(0.5 + (sh2 > 0 ? Math.sin(S.time*60)*sh2*0.5 : 0)); c.drawImage(tc, -z2/2, -z2/2, z2, z2); c.restore(); return; }
        C.drawCone(c, cx2, G.lotY + (cn.y + .56)*G.cell, G.cell*.95, sh2);
      });
      drawZones(c, true); drawGround2(c);
      var lot = [], bump = [], park = [], move = [];
      S.vehicles.forEach(function(v){
        if(v.state === 'gone' || v.state === 'garage') return;
        if(v.state === 'lot') lot.push(v);
        else if(v.state === 'bump') bump.push(v);
        else if(v.state === 'parked') park.push(v);
        else move.push(v);
      });
      lot.forEach(function(v){ drawVehicle(c, v); });
      bump.forEach(function(v){ drawVehicle(c, v); });
      drawZoneSigns(c); drawGateSigns(c);
      if(S.towMode){
        var p = (Math.sin(S.time*6) + 1)/2;
        C.clayFrame(c, G.lotX-6, G.lotY-6, G.lotW+12, G.lotH+12, 10, '#ffcf40', {w:4.2, alpha:.5 + .5*p});
      }
      park.forEach(function(v){ drawVehicle(c, v); });
      drawQueue(c); drawSignPost(c);
      move.forEach(function(v){ drawVehicle(c, v); });
      drawGarage(c);
      S.flyers.forEach(function(f){
        var u = f.t/f.T;
        C.drawCommuter(c, f.x0 + (f.v.x - f.x0)*u, f.y0 + (f.v.y - f.y0)*u - 44*Math.sin(Math.PI*u),
                       f.c, f.skin, 1.15 - .5*u, f.pid);
      });
      S.parts.forEach(function(p){
        c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1);
        c.translate(p.x, p.y); C.clayBall(c, 0, 0, 3.2, p.c); c.restore();
      });
      S.floats.forEach(function(f){
        c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1);
        c.font = f.size + 'px "Fredoka", "Poppins Text", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore();
      });
      drawTutorial(c);
      C.drawSnow(c, flakes);
    }




    function drawZones(c, flat){
      S.zones.forEach(function(z){
        if(z.open && z.openT > 0.4) return;
        var a = z.open ? Math.max(0, 1 - z.openT/0.4) : 1;
        c.save(); c.globalAlpha = a;
        z.cells.forEach(function(cn){
          var x = G.lotX + cn.x*G.cell + 2, y = G.lotY + cn.y*G.cell + 2, w = G.cell - 4;
          c.fillStyle = 'rgba(255,138,31,.18)'; C.rrect(c, x, y, w, w, 5); c.fill();
          C.clayFrame(c, x + 1.5, y + 1.5, w - 3, w - 3, 6, '#ff8a1f', {w:3.6});
          if(flat) C.drawCone(c, x + w/2, y + w*0.58, G.cell*.8, S.coneShake[cn.y*P.cols + cn.x] || 0);
        });
        c.restore();
      });
    }
    function drawZoneSigns(c){
      S.zones.forEach(function(z){
        if(z.open) return;
        var c0 = z.cells[0], x = G.lotX + (c0.x + 1)*G.cell - 4, y = G.lotY + c0.y*G.cell + 4;
        var left = Math.max(0, z.after - S.out), r = Math.max(9, G.cell*0.24), pul = 1 + Math.sin(S.time*4)*0.05;
        C.softShade(c, x + 1, y + r*0.85, r*0.95, r*0.36, .3); C.clayBall(c, x, y, r*pul, '#ff8a1f');
        c.fillStyle = '#ffffff'; c.font = '400 ' + Math.round(r*1.2) + 'px "Fredoka", "Poppins Text", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(left), x, y + 1);
      });
    }
    function draw3d(c){
      if(S.bayCount < 5) drawLockedSlot(c);
      drawZones(c, false); drawGround2(c);
      sync3d();
      lot3d.drawTo(c); drawGarage(c);
      drawZoneSigns(c); drawGateSigns(c);
      var order = S.vehicles.filter(function(v){ return v.state !== 'gone'; });
      order.sort(function(a, b){ return a.y - b.y; });
      order.forEach(function(v){ if(v.state !== 'toBay' && v.state !== 'leaving' && v.state !== 'lift') drawRoof(c, v); });
      if(S.towMode){
        var p = (Math.sin(S.time*6) + 1)/2;
        C.clayFrame(c, G.lotX-6, G.lotY-6, G.lotW+12, G.lotH+12, 10, '#ffcf40', {w:4.2, alpha:.5 + .5*p});
      }
      drawQueue(c); drawSignPost(c);
      order.forEach(function(v){ if(v.state === 'toBay' || v.state === 'leaving' || v.state === 'lift') drawRoof(c, v); });
      S.flyers.forEach(function(f){
        var u = f.t/f.T, r = roofOf(f.v);
        C.drawCommuter(c, f.x0 + (r.x - f.x0)*u, f.y0 + (r.y - f.y0)*u - 44*Math.sin(Math.PI*u),
                       f.c, f.skin, 1.15 - .5*u, f.pid);
      });
      S.parts.forEach(function(p2){
        c.save(); c.globalAlpha = C.clamp(1 - p2.life/p2.T, 0, 1);
        c.translate(p2.x, p2.y); c.rotate(p2.rot); c.fillStyle = p2.c; c.fillRect(-3,-2,6,4); c.restore();
      });
      S.floats.forEach(function(f){
        c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1);
        c.font = f.size + 'px "Fredoka", "Poppins Text", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore();
      });
      drawTutorial(c);
      C.drawSnow(c, flakes);
    }


    function starsFor(){
      if(S.extraUsed) return 1;
      if(S.bumps <= 2) return 3;
      if(S.bumps <= 7) return 2;
      return 1;
    }
    function checkEnd(dt){
      if(!S.queue.length){
        if(!S.flyers.length && S.vehicles.every(function(v){ return v.state === 'gone' || v.state === 'leaving' || v.type === 'tow'; })){
          S.over = true; S.winT = 0; S.towMode = false; api.tip(null); api.refresh();
        }
        return;
      }
      if(S.flyers.length || S.boardTimer > 0 ||
         S.vehicles.some(function(v){ return v.state === 'toBay' || v.state === 'bump' || v.state === 'lift'; })){
        S.stuckT = 0; return;
      }
      var col = S.queue[0].c, occ = 0, match = false, i;
      for(i = 0; i < S.bayCount; i++){
        var v = S.bays[i];
        if(v){ occ++; if(v.color === col && v.reserved < v.cap) match = true; }
      }
      if(occ === S.bayCount && !match){
        S.stuckT += dt;
        if(S.stuckT > .5){


          var most = C.save.relax ? 99 : Math.max(1, Math.round(S.vehicles.length/(n > 24 ? 11 : 16))) + (api.ease || 0);
          if((S.shufs || 0) < most && lineUp(99, 'busmagnet', true)){ S.shufs = (S.shufs || 0) + 1; S.autoShuf = true; if(most < 99) api.toast(C.t(most > S.shufs ? 'bsShufMore' : 'bsShufLast')); if(api.stat) api.stat('shuffle'); return; }
          S.over = true; S.stuckT = 0; S.towMode = false; api.tip(null);
          inst.status = 'lost';
          inst.lose = {title:C.t('stuck'), sub:C.t('stuckSub'), extraStop:!S.extraUsed};
          api.refresh();
        }
      } else S.stuckT = 0;
    }
    function update(dt){
      C.stepSnow(flakes, dt, G.W, G.H);
      S.time += dt;
      S.vehicles.forEach(function(v){
        if(v.state === 'gone') return;
        if(v.path) stepMove(v, dt);
        if(v.state === 'bump') stepBump(v, dt);
        if(v.shake > 0) v.shake = Math.max(0, v.shake - dt);
        if(v.pop > 0) v.pop = Math.max(0, v.pop - dt);
      });
      for(var key in S.coneShake){ S.coneShake[key] -= dt; if(S.coneShake[key] <= 0) delete S.coneShake[key]; }
      S.zones.forEach(function(z){ if(z.open) z.openT += dt; });
      S.gates.forEach(function(g){ if(g.open) g.openT += dt; });
      if(S.turnSpin > 0) S.turnSpin -= dt;
      if(S.gar){ if(S.gar.shake > 0) S.gar.shake -= dt; if(S.gar.pop > 0) S.gar.pop -= dt; }
      if(S.hurry && S.hurry.state === 2) S.hurry.t += dt; for(var sk in S.snowOff) S.snowOff[sk] += dt;
      for(var i = S.flyers.length - 1; i >= 0; i--){
        var f = S.flyers[i]; f.t += dt;
        if(f.t >= f.T){ S.flyers.splice(i,1); land(f); }
      }
      var a = 1 - Math.exp(-dt*14);
      for(var q = 0; q < S.queue.length; q++){
        var it = S.queue[q], p = slotPos(q); if(it.umbT != null) it.umbT += dt;
        it.x += (p.x - it.x)*a; it.y += (p.y - it.y)*a;
      }
      if(!S.over) updateBoarding(dt);
      for(var pi = S.parts.length - 1; pi >= 0; pi--){
        var pt = S.parts[pi]; pt.life += dt;
        if(pt.life > pt.T){ S.parts.splice(pi,1); continue; }
        pt.vy += 600*dt; pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.rot += pt.vr*dt;
      }
      for(var fi = S.floats.length - 1; fi >= 0; fi--){
        var fl = S.floats[fi]; fl.t += dt; fl.y -= 34*dt;
        if(fl.t > fl.T) S.floats.splice(fi,1);
      }
      if(S.tut === 2){ S.tutT += dt; if(S.tutT > 4.5){ S.tut = 0; api.tip(null); } }
      if(!S.over) checkEnd(dt);
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > .8){
          S.winT = -1; inst.status = 'won';
          inst.result = {stars:starsFor(), coins:S.coinsEarned};
          api.refresh();
        }
      }
    }




    function pick3d(px, py){
      var K = window.Kit3D, hMax = 1.3*G.cell, best = null, bestY = -1e9, k;
      for(k = 0; k <= 10; k++){
        var t = hMax*k/10, gx = px - K.KX*t, gy = py + K.KY*t;
        var cx = Math.floor((gx - G.lotX)/G.cell), cy = Math.floor((gy - G.lotY)/G.cell);
        if(cx < 0 || cy < 0 || cx >= P.cols || cy >= P.rows) continue;
        var o = S.occ[cy*P.cols + cx], top, y;
        if(o >= 0){
          var v = S.vehicles[o];
          top = roofTop(v); y = lotCenter(v).y;
        } else if(o === -2 || o === -3){
          top = G.cell; y = G.lotY + (cy + .5)*G.cell;


          if(t > 2 && Math.hypot(gx - (G.lotX + (cx + .5)*G.cell), gy - y) > G.cell*0.42*(1 - t/(top + 2)) + 3) continue;
        }
        else continue;
        if(t > top + 2) continue;
        if(y > bestY){ bestY = y; best = {o:o, cx:cx, cy:cy}; }
      }
      if(!best){
        var fx = Math.floor((px - G.lotX)/G.cell), fy = Math.floor((py - G.lotY)/G.cell);
        if(fx >= 0 && fy >= 0 && fx < P.cols && fy < P.rows){ var fo = S.occ[fy*P.cols + fx]; if(fo === -4 || fo === -5 || fo === -6 || fo === -7 || (fo === -1 && S.turn[fy*P.cols + fx])) best = {o:fo, cx:fx, cy:fy}; }
      }
      return best;
    }
    inst.touch = function(px, py){
      if(S.over) return null; var o = -1, h; if(use3d()){ h = pick3d(px, py); if(h) o = h.o; } else { var a = Math.floor((px - G.lotX)/G.cell), b = Math.floor((py - G.lotY)/G.cell); if(a >= 0 && b >= 0 && a < P.cols && b < P.rows) o = S.occ[b*P.cols + a]; }
      return o >= 0 && S.vehicles[o] && S.vehicles[o].state === 'lot' ? 'v' + o : null;
    };
    function down(px, py){
      if(S.over) return;
      var cx, cy, o;
      if(use3d()){
        var hit = pick3d(px, py);
        if(!hit) return;
        cx = hit.cx; cy = hit.cy; o = hit.o;
      } else {
        cx = Math.floor((px - G.lotX)/G.cell); cy = Math.floor((py - G.lotY)/G.cell);
        if(cx < 0 || cy < 0 || cx >= P.cols || cy >= P.rows) return;
        o = S.occ[cy*P.cols + cx];
      }
      if(o === -2){ S.coneShake[cy*P.cols + cx] = .3; C.sfx.bump(); return; }
      if(o === -3){
        S.coneShake[cy*P.cols + cx] = .3; C.sfx.bump();
        var zz = S.zones.filter(function(z){ return !z.open && z.cells.some(function(q){ return q.x === cx && q.y === cy; }); })[0];
        if(zz) api.toast(C.t('workLeft').replace('{n}', Math.max(0, zz.after - S.out)));
        return;
      }
      if(o === -4 || o === -5){ S.coneShake[cy*P.cols + cx] = .3; C.sfx.bump(); api.toast(C.t(o === -4 ? 'bsIceTap' : 'bsBarTap')); return; }
      if(o === -6){
        S.coneShake[cy*P.cols + cx] = .3; C.sfx.bump();
        var gt = S.gates.filter(function(q){ return q.x === cx && q.y === cy; })[0], gl = gt ? Math.max(1, gt.k - S.goneN) : 1;
        api.toast(C.t(gl > 1 ? 'bsGateTap2' : 'bsGateTap').replace('{n}', gl));
        return;
      }
      if(o === -7){ garTap(); return; }
      if(o === -1 && S.turn[cy*P.cols + cx]){ S.turnSpin = 0.8; C.sfx.tap(); api.toast(C.t('bsTurnTap')); return; }
      if(o < 0) return;
      var v = S.vehicles[o];
      if(!v || v.state !== 'lot') return;
      if(S.towMode && v.type === 'tow'){ v.shake = .3; C.sfx.bump(); api.toast(C.t('bsTowOwn')); return; }
      if(S.towMode){ towVehicle(v); return; }
      if(held(v)){ v.shake = .3; C.sfx.bump(); C.haptic(15); api.toast(C.t(held(v))); return; }
      var blk = blockerOf(v);
      if(blk){ startBump(v, blk); return; }
      if(v.type === 'tow'){ towOff(v); return; }
      var b = firstFreeBay();
      if(b < 0){ v.shake = .3; C.sfx.bump(); C.haptic(20); api.toast(C.t('full')); return; }
      launch(v, b);
    }
    function openExtraStop(){
      S.bayCount++; S.extraUsed = true; S.stuckT = 0; S.over = false;
      inst.status = 'play'; inst.lose = null;
      burst(G.bayX[S.bayCount - 1], G.bayY, 5, 22);
      api.toast(C.t('stopOpened')); C.sfx.coin(); C.haptic(20); api.refresh();
    }
    function booster(id){
      if(S.over) return false;
      if(id === 'stop'){
        if(S.extraUsed) return false;
        if(!api.spend(C.COST.stop)) return false;
        openExtraStop(); return true;
      }
      if(id === 'shuffle') return lineUp(99, 'shuffle');
      if(id === 'busmagnet') return lineUp(1, 'busmagnet');
      if(id === 'officer'){
        if(!S.bars.length && !Object.keys(S.asleep).length) return false;
        if(!C.pw.pay(api, 'officer')) return false;
        S.bars.forEach(function(c){ var k = c.y*P.cols + c.x; if(S.occ[k] === -5) S.occ[k] = -1; burst(G.lotX + (c.x + .5)*G.cell, G.lotY + (c.y + .5)*G.cell, 5, 10); });
        S.bars = []; S.asleep = {}; S.officerT = 0; api.repaint && api.repaint();
        api.toast(C.t('bsOfficer')); C.sfx.clear(); C.haptic([10, 20, 10]); api.refresh(); return true;
      }
      if(id === 'tow'){
        if(S.towMode){ S.towMode = false; api.tip(null); api.refresh(); return true; }
        if(C.save.coins < C.COST.tow){ api.toast(C.t('notEnough')); return false; }
        S.towMode = true; api.tip(C.t('towHint')); api.refresh(); return true;
      }
      return false;
    }


    function spare(){ var sp = {}, best = null; for(var i = 0; i < S.bayCount; i++){ var v = S.bays[i]; if(!v || v.state === 'leaving') continue; var left = v.cap - v.reserved; if(left <= 0) continue;
      sp[v.color] = (sp[v.color] || 0) + left; if(!best || left < best.left) best = {c:v.color, left:left}; } return {sp:sp, best:best}; }
    function lineUp(maxCols, id, free){
      var info = spare(), want = {};
      if(id === 'busmagnet'){ if(!info.best) return false; want[info.best.c] = info.best.left; } else want = info.sp;
      var front = [], back = [];
      S.queue.forEach(function(q){ if(want[q.c] > 0){ want[q.c]--; front.push(q); } else back.push(q); });
      if(!front.length || (front.length && S.queue[0] === front[0] && front.every(function(q, i){ return S.queue[i] === q; }))) return false;
      if(!free && !C.pw.pay(api, id)) return false;
      S.queue = front.concat(back); S.stuckT = 0; S.boardTimer = Math.min(S.boardTimer, .15);
      if(S.over && inst.status === 'lost'){ S.over = false; inst.status = 'play'; inst.lose = null; }
      api.toast(C.t(free ? 'bsAutoShuf' : id === 'busmagnet' ? 'bsMagnet' : 'bsShuffled')); C.sfx.coin(); C.haptic(10); api.refresh(); return true;
    }
    function boosterState(id){
      if(id === 'shuffle' || id === 'busmagnet'){ var inf = spare(); return C.pw.state(id, S.over || !inf.best); }
      if(id === 'officer') return C.pw.state(id, S.over || (!S.bars.length && !Object.keys(S.asleep).length));
      if(id === 'stop') return {disabled:S.extraUsed || S.over, on:false, cost:C.COST.stop};
      if(id === 'tow') return {disabled:S.over, on:!!S.towMode, cost:C.COST.tow};
      return {disabled:true, on:false, cost:0};
    }
    function hud(){ return {main:String(S.queue.length), sub:C.t('left')}; }

    inst.tapSlop = 70;
    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = down; inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.draw = function(c){ draw(c); drawBadges(c); drawHurry(c); };
    inst.continueAfterLoss = openExtraStop;
    inst.dispose = function(){ if(lot3d){ lot3d.dispose(); lot3d = null; } };
    inst.__is3d = function(){ return !!use3d(); };
    inst.__roof = function(v){ return use3d() ? roofOf(v) : {x:v.x, y:v.y}; };
    inst.limRef = function(){ return S.vehicles.length; };
    inst.state = S;


    inst.coachNow = function(){ return S.tut === 1 && S.time > 0.9 && !S.over; };
    inst.coachMove = function(){
      if(S.over || S.towMode) return null;
      var v = tutTarget(), nm = S.tut === 1 ? null : inst.nextMove();
      if(nm && nm[0]){ var wn = inst.where(nm[0]); return {kind:'tap', x:wn.x, y:wn.y, r:G.cell*0.7, text:C.t('coBusIdle')}; }
      if(S.tut !== 1) return null;
      if(!v || firstFreeBay() < 0) return null;
      var p = lotCenter(v), x = p.x, y = p.y;
      if(use3d()){ var h = roofTop(v)*0.5; x += window.Kit3D.KX*h; y -= window.Kit3D.KY*h; }
      return {kind:'tap', x:x, y:y, r:G.cell*0.7, text:C.t(S.tut === 1 ? 'coBus' : 'coBusIdle')};
    };
    inst.timed = !!S.hurry;
    inst.spot = function(id){
      var u = G.cell, at = function(q){ return {x:G.lotX + (q.x + .5)*u, y:G.lotY + (q.y + .5)*u, r:u*.62}; }, car = function(i){ var v = S.vehicles[i]; if(!v || v.state !== 'lot') return null; var p = inst.where({v:i}); return {x:p.x, y:p.y, r:u*(.5 + .22*(v.L || 2))}; }, keys = function(o){ return Object.keys(o).map(function(i){ return car(+i); }); };
      if(id === 'about'){ var a = slotPos(0), b = slotPos(3), v = tutTarget(); return [{x:(a.x + b.x)/2, y:a.y - 6, w:Math.abs(b.x - a.x) + 44, h:50}, v ? car(v.id) : null]; }
      if(id === 'work') return S.zones.slice(0, 1).map(function(z){ var x = 0, y = 0; z.cells.forEach(function(c){ x += c.x; y += c.y; }); return {x:G.lotX + (x/z.cells.length + .5)*u, y:G.lotY + (y/z.cells.length + .5)*u, r:u*Math.max(.8, Math.sqrt(z.cells.length)*.62)}; });
      return id === 'bs_cones' ? S.cones.map(at) : id === 'bs_ice' ? S.ice.map(at) : id === 'bs_bars' ? S.bars.map(at) : id === 'bs_turn' ? S.turns.map(at) : id === 'bs_gate' ? S.gates.map(at) : id === 'bs_sleep' ? keys(S.asleep) : id === 'bs_snow' ? keys(S.snow) : id === 'bs_meter' ? keys(S.meter)
        : id === 'bs_lock' && S.lock ? [car(S.lock.car), car(S.lock.key)] : id === 'bs_hurry' && S.hurry ? [car(S.hurry.car)] : id === 'bs_garage' && S.gar ? [{x:G.lotX + (S.gar.x + 1.5)*u, y:G.lotY + (S.gar.y + 1)*u, r:u*1.5}]
        : id === 'bs_towcar' ? S.vehicles.filter(function(v){ return v.type === 'tow'; }).map(function(v){ return car(v.id); }) : id === 'bs_rain' ? [{x:(slotPos(0).x + slotPos(9).x)/2, y:slotPos(0).y - 6, w:Math.abs(slotPos(9).x - slotPos(0).x) + 44, h:52}] : null;
    };
    inst.nextMove = function(){
      if(S.over || S.flyers.length || S.vehicles.some(function(v){ return v.state === 'toBay' || v.state === 'lift' || v.state === 'bump'; })) return null;
      var parked = 0; for(var i = 0; i < S.bayCount; i++) if(S.bays[i] && S.bays[i].state !== 'leaving') parked++;

      if(parked >= P.park && (!S.queue.length || S.boardTimer > 0 || S.bays.some(function(v){ return v && v.state === 'parked' && v.color === S.queue[0].c && v.reserved < v.cap; }))) return null;
      var nx = null; (gen.order || []).some(function(id){ var v = S.vehicles[id]; if(v && (v.state === 'lot' || v.state === 'garage')){ nx = v; return true; } return false; });
      if(!nx || held(nx) || blockerOf(nx) || firstFreeBay() < 0) return null;
      return [{v:nx.id}];
    };
    inst.where = function(m){ var v = S.vehicles[m.v]; if(v.state === 'garage') return {x:G.lotX + (S.gar.x + 1.5)*G.cell, y:G.lotY + (S.gar.y + 1)*G.cell}; var p = lotCenter(v); if(use3d()){ var h = roofTop(v)*0.5; return {x:p.x + window.Kit3D.KX*h, y:p.y - window.Kit3D.KY*h}; } return p; };
    if(api.firstTime){ S.tut = 1; S.tutT = 0; }
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.bus = {
    voice:{go:['bus_go', 1.00], park:['bus_stop', 0.51], honk:['bus_horn', 0.56], board:['fare', 0.20, 'up'], bump:['thud', 0.99]},
    id:'bus', titleKey:'gameBus', boosters:['stop','tow'],
    warm:function(n){ var g = groundOf(n || 0); ['tx_grass', 'tx_snow', 'tx_paving', 'tx_bay', 'tx_asphalt', 'fd_lamp', 'fd_snowman', 'map_pine_snow', 'fd_tree_su', 'bc_cone', 'bc_snow', 'bs_island_v', 'bs_gd_manhole', 'bs_gd_drain', 'bs_gd_tracks', 'bs_gd_grit', 'bs_gd_line', 'bs_gd_corner'].concat(g ? ['bsg_' + g] : []).forEach(function(n){ C.uiImg(n); }); },
    generate:function(n){ return LG.generate(n); },
    create:create
  };
})();
