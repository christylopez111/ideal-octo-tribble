







(function(){
  'use strict';
  var C = window.Core, ML = window.MetroLogic;




  var BADGE = [];

  (function(){
    for(var k = 0; k < 8; k++) (function(k){
      try { var im = new Image(); im.onload = function(){ BADGE[k] = im; }; im.src = 'assets/ui/metro_' + k + '.webp'; } catch(e){}
    })(k);
  })();


  function wallOf(n){ return window.__wall || ['mt_wall', 'mt_wall_orange', 'mt_wall_leaf', 'mt_wall_night', 'mt_wall_glass'][((n % 5) + 5) % 5]; }
  function create(level, n, api){
    var W = level.size, N = W*W, K = level.lines.length, COLS = ML.COLORS;
    var S = {
      paths:{}, done:{}, active:null, strokes:0, changed:false, hints:0,
      time:0, over:false, winT:-1, pops:[], parts:[], floats:[], lastTick:0,
      trains:{}, nag:0, tut:0, emptyPulse:0, nudge:-1, ghosts:[], freeHint:false, freeUsed:false
    };
    var termAt = {}, stopAt = {};
    level.lines.forEach(function(L){
      termAt[L.a] = L.c; termAt[L.b] = L.c; S.paths[L.c] = []; S.done[L.c] = false;
      L.stops.forEach(function(s){ stopAt[s] = L.c; });
    });
    var G = null;
    var inst = {status:'play', result:null, lose:null, tip:null, boosters:['hint'], subtitle:null, showHud:true};


    var BL = level.block || {}, BR = level.bridges || {}, WK = level.work || null, TR = level.transfers || [], BN = level.bends || {}, WL = level.walls || [], NT = level.night == null ? -1 : level.night;
    S.nightOpen = NT < 0; S.nightT = -1; S.nightNag = 0; S.countPulse = 0;
    S.workOpen = !WK; S.workT = -1; S.workNag = 0; S.trPulse = 0;
    ['mt_wall', wallOf(n), 'mt_tray', 'bf_' + C.seasonId(), 'mt_tile', 'mt_roll', 'mt_dot', 'mt_train'].concat(level.lines.map(function(L){ return 'mt_stop_' + L.c; })).concat(['mt_park', 'mt_oldtown', 'mt_river', 'mt_bridge', 'mt_tunnel', 'mt_work', 'mt_transfer']).forEach(function(nm){ C.uiImg(nm); });
    (function(){ var said = false;
      [['tunnel', !!level.tun, 'newMtTunnel'], ['river', n < 0 && Object.keys(BL).length, 'newMtRiver'], ['block', n >= 0 && Object.keys(BL).length, 'newMtBlock'], ['bridge', Object.keys(BR).length, 'newMtBridge'], ['work', !!WK, 'newMtWork'], ['transfer', TR.length, 'newMtTransfer'], ['count', level.lines.some(function(L){ return L.len; }), 'newMtCount'], ['wall', WL.length, 'newMtWall'], ['bend', Object.keys(BN).length, 'newMtBend'], ['night', NT >= 0, 'newMtNight']].forEach(function(q){ if(!said && q[1]) said = C.newTip(inst, api, 'mt_' + q[0], q[2]); });
    })();
    function doneCount(){ var nd = 0; for(var dk in S.done) if(S.done[dk]) nd++; return nd; }
    function nightCheck(){
      if(S.nightOpen) return;
      if(!level.lines.every(function(L){ return L.c === NT || S.done[L.c]; })) return;
      S.nightOpen = true; S.nightT = 0;
      [lineOf(NT).a, lineOf(NT).b].forEach(function(e){ var q = cxy(e); burst(q.x, q.y, COLS[NT].c, 12); S.pops.push({cell:e, t:0}); });
      api.toast(C.t('metroNightOpen')); C.sfx.clear(); C.haptic(20);
    }
    function workCheck(){
      nightCheck();
      if(!WK || S.workOpen || doneCount() < WK.after) return;
      S.workOpen = true; S.workT = 0; var wq = cxy(WK.cell); burst(wq.x, wq.y, '#f5b07c', 14);
      api.toast(C.t('metroWorkOpen')); C.sfx.clear(); C.haptic(20);
    }
    function mate(q){ return ML.mate(level, q); }

    function noHalf(){ if(!level.tun) return; for(var c in S.paths){ var p = S.paths[c], l = p.length - 1, m = l >= 0 ? mate(p[l]) : -1; if(m >= 0 && p[l - 1] !== m){ p.length = l; S.done[c] = false; } } }
    function shut(cell){ return !!BL[cell] || (WK && !S.workOpen && cell === WK.cell); }


    function layout(g){
      G = g;
      G.top = 70; G.top += C.cutTop || 0;
      var avW = g.W - 44, avH = g.H - G.top - 26;
      G.cell = Math.floor(Math.min(avW/W, avH/W));
      G.bw = G.cell*W;
      G.bx = Math.round((g.W - G.bw)/2);

      var spare = avH - G.bw;
      G.band = spare >= 120 ? Math.min(250, spare - 44) : 0;
      G.by = G.band ? Math.round(G.top + G.band + 34) : Math.round(G.top + (avH - G.bw)/2 + 4);
      inst.noPal = G.by + G.bw > g.H - 62;
    }
    function cxy(cell){ var x = cell % W, y = (cell - x)/W; return {x:G.bx + (x + 0.5)*G.cell, y:G.by + (y + 0.5)*G.cell}; }
    function cellAt(px, py){
      var x = Math.floor((px - G.bx)/G.cell), y = Math.floor((py - G.by)/G.cell);
      if(x < 0 || y < 0 || x >= W || y >= W) return -1;
      return y*W + x;
    }
    function ownerOf(cell){
      for(var c in S.paths) if(S.paths[c].indexOf(cell) >= 0) return +c;
      return -1;
    }
    function lineOf(c){ return level.lines[c]; }


    function press(px, py){
      var cell = cellAt(px, py);
      if(cell < 0) return;
      S.changed = false;
      if(termAt[cell] != null){
        var c = termAt[cell];
        if(c === NT && !S.nightOpen){ if(S.time - S.nightNag > 2){ S.nightNag = S.time; api.toast(C.t('metroNightShut')); } C.sfx.bump(); C.haptic(10); return; }
        S.paths[c] = [cell]; S.done[c] = false; S.active = c; S.changed = true;
        C.sfx.tap(); C.haptic(6);
        return;
      }
      var o = ownerOf(cell);
      if(o >= 0){
        var p = S.paths[o];
        p.length = p.indexOf(cell) + 1; if(mate(cell) >= 0 && p[p.length - 2] !== mate(cell)) p.length--; S.done[o] = false; S.active = p.length ? o : null; S.under = -1; S.changed = true;
      }
    }
    function drag(px, py){
      if(S.active == null) return;
      var target = cellAt(px, py);
      if(target < 0) return;
      if(S.under >= 0){ if(target === S.under || (ML.adjacent(target, S.under, W) && !shut(target))) S.under = -1; else return; }
      var guard = 0;
      while(guard++ < 24 && S.active != null){
        var p = S.paths[S.active], last = p[p.length - 1];
        if(last === target) break;
        var lx = last % W, ly = (last - lx)/W, tx = target % W, ty = (target - tx)/W;
        var dx = tx - lx, dy = ty - ly, next;
        var h = dx ? last + (dx > 0 ? 1 : -1) : -1, v = dy ? last + (dy > 0 ? W : -W) : -1;
        next = Math.abs(dx) >= Math.abs(dy) ? h : v;


        var other = next === h ? v : h;
        if(other >= 0 && next !== target && (blocked(next) || ML.walled(level, last, next)) && !blocked(other) && !ML.walled(level, last, other)) next = other;
        if(!enter(next) || S.under >= 0) break;
      }
    }
    function blocked(cell){
      var o = ownerOf(cell), t = termAt[cell];
      return shut(cell) || (o >= 0 && o !== S.active) || (t != null && t !== S.active);
    }

    function enter(cell){
      var c = S.active, p = S.paths[c], last = p[p.length - 1];
      if(!ML.adjacent(last, cell, W) || ML.walled(level, last, cell)) return false;
      if(shut(cell)){
        if(WK && cell === WK.cell && S.time - S.workNag > 2.5){ S.workNag = S.time; api.toast(C.t(WK.after > 1 ? 'metroWorkShut2' : 'metroWorkShut').replace('{n}', WK.after)); C.sfx.bump(); }
        return false;
      }
      var back = p.indexOf(cell);
      if(back >= 0){ p.length = back + 1; if(mate(cell) >= 0 && p[p.length - 2] !== mate(cell)) p.length--; S.done[c] = false; S.changed = true; return true; }
      if(S.done[c]) return false;
      var flat = Math.abs(cell - last) === 1;
      if(BR[cell] && (BR[cell] === 'h') !== flat) return false;
      if(BR[last] && (BR[last] === 'h') !== flat) return false;
      if(BN[last] && p.length > 1 && (Math.abs(last - p[p.length - 2]) === 1) === flat) return false;
      var t = termAt[cell];
      if(t != null && t !== c) return false;
      var o = ownerOf(cell);
      if(o >= 0 && o !== c){
        var q = S.paths[o]; q.length = q.indexOf(cell); S.done[o] = false; noHalf();
        S.pops.push({cell:cell, t:0}); if(q.length) S.pops.push({cell:q[q.length - 1], t:0});
        C.sfx.bump(); C.haptic([18, 30, 12]);
      }
      p.push(cell); S.changed = true;
      var mt = mate(cell); if(mt >= 0 && last !== mt){
        var om = ownerOf(mt); if(om >= 0 && om !== c){ var qm = S.paths[om]; qm.length = qm.indexOf(mt); S.done[om] = false; noHalf(); }
        p.push(mt); S.under = mt; S.pops.push({cell:cell, t:0}); S.pops.push({cell:mt, t:-.12}); if(C.snd) C.snd('metro_in', .3, 1.25); C.haptic([10, 40, 14]);
      }
      if(S.time - S.lastTick > 0.035){ S.lastTick = S.time; C.sfx.board(Math.min(14, p.length)); C.haptic(5); }
      if(t === c && cell !== p[0]){
        S.done[c] = true; S.active = null;
        var e = cxy(cell);
        S.pops.push({cell:cell, t:0}); S.pops.push({cell:p[0], t:0});
        for(var ri = 1; ri < p.length - 1; ri++) S.pops.push({cell:p[ri], t:-ri*0.028});
        burst(e.x, e.y, COLS[c].c, 14); var s0 = cxy(p[0]); burst(s0.x, s0.y, COLS[c].c, 10);
        var nd = 0; for(var dk in S.done) if(S.done[dk]) nd++;
        if(C.sfx.star) setTimeout(function(){ C.sfx.star(Math.min(2, nd - 1)); }, 120);
        S.trains[c] = {s:0, dir:1};
        C.sfx.park(); C.haptic([14, 26, 18]);
        if(S.tut){ S.tut = 0; }
        workCheck();
      }
      return true;
    }
    function release(){
      if(S.active == null && !S.changed) return;
      if(S.changed) S.strokes++;
      S.active = null; S.changed = false;
      evaluate();
      api.refresh();
    }
    function evaluate(){
      var r = ML.check(level, S.paths);
      if(r.won && !S.over){
        S.over = true; S.winT = 0;
        return;
      }
      if(r.connected === K && !S.over){
        if(r.covered < r.cells){

          var score = {}, bestC = -1;
          for(var q = 0; q < N; q++){
            if(ownerOf(q) >= 0 || BL[q]) continue;
            var qx = q % W, qy = (q - qx)/W;
            [qx ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, qy ? q - W : -1, qy < W - 1 ? q + W : -1].forEach(function(nb){
              if(nb < 0) return; var o = ownerOf(nb); if(o >= 0) score[o] = (score[o] || 0) + 1;
            });
          }
          for(var cc in score) if(bestC < 0 || score[cc] > score[bestC]) bestC = +cc;
          S.emptyPulse = 2.6; S.nudge = bestC;
          api.toast(bestC >= 0 ? C.t('metroFillLine').replace('{n}', COLS[bestC].num) : C.t('metroFill'));
        }
        else if(!r.served){ S.stopPulse = 2.2; if(S.nag++ < 2) api.toast(C.t('metroStops')); }
        else if(!r.count){ S.countPulse = 2.4; var bl = level.lines.filter(function(L){ return L.len && S.paths[L.c].length !== L.len; })[0]; api.toast(C.t('metroCount').replace('{n}', COLS[bl.c].num).replace('{k}', bl.len)); }
        else if(!r.transfer){ S.trPulse = 2.4; api.toast(C.t('metroTransfer')); }
      }
    }


    function burst(x, y, col, n){
      C.fx.burst(x, y, Math.min(9, Math.max(3, Math.round(n*0.6))), 'mix');
      for(var i = 0; i < n; i++){
        var a = Math.random()*Math.PI*2, sp = 60 + Math.random()*120;
        S.parts.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 60, life:0, T:.6 + Math.random()*.3,
                      c:Math.random() < .35 ? '#ffffff' : col});
      }
    }




    var TILES = ['#173764', '#1f4a3c', '#4a2f24', '#33285a', '#4a2430', '#1f4650', '#3a3f4c', '#5a3a1f'];
    var WALLS = ['#3f74b8', '#4f9a78', '#b8764e', '#7d68b8', '#b8607e', '#4a9aa8', '#7c8798', '#b88a4a'];
    function paintStatic(c){
      var PL = window.Places, place = PL.current(), ti = 0, k, own = wallOf(n), wall = C.uiImg(own) || C.uiImg('mt_wall');
      if(place) for(k = 0; k < PL.list.length; k++) if(PL.list[k] && PL.list[k].id === place.id){ ti = k % TILES.length; break; }
      var g = c.createLinearGradient(0, 0, 0, G.H);
      g.addColorStop(0, TILES[ti]); g.addColorStop(1, PL.mix(TILES[ti], '#050a16', .45));
      c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);

      C.clayFlat(c, 0, 0, G.W, G.H, null, 0.9);
      if(wall && wall.width){
        var wk = Math.max(G.W/wall.width, G.H/(wall.height*0.868)), ww0 = wall.width*wk, wh0 = wall.height*wk;
        c.drawImage(wall, (G.W - ww0)/2, G.H - wh0, ww0, wh0);
        if(own === 'mt_wall' || !C.uiImg(own)){ c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.5; c.fillStyle = WALLS[ti]; c.fillRect(0, G.H - wh0*0.874, G.W, wh0*0.747); c.restore(); }
        g = c.createLinearGradient(0, 0, 0, G.top + 20); var deep = own === 'mt_wall_leaf' ? .74 : own === 'mt_wall_orange' ? .62 : .46; g.addColorStop(0, 'rgba(20,30,48,' + deep + ')'); g.addColorStop(.7, 'rgba(20,30,48,' + deep*.8 + ')'); g.addColorStop(1, 'rgba(20,30,48,0)'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.top + 20);
      } else { c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1.5; for(var y = 0; y < G.H; y += 22){ c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); } }
      var tray = C.uiImg('mt_tray'), tl = C.uiImg('mt_tile'), art = tray && tray.width && tl && tl.width;
      if(art){
        var m0 = Math.min(15, G.bx - 3), tx0 = G.bx - m0, tw0 = G.bw + m0*2;
        C.softRect(c, tx0 + 2, G.by - m0 + 9, tw0 - 4, tw0 - 4, 24, .34);
        C.nineSlice(c, tray, 0, 0, tray.width, tray.height, tx0, G.by - m0, tw0, tw0, 168, m0 + 5);
        for(var ti2 = 0; ti2 < W; ti2++) for(var tj2 = 0; tj2 < W; tj2++){
          var ts2 = G.cell - 2, tx2 = G.bx + ti2*G.cell + 1, ty2 = G.by + tj2*G.cell + 1, q2 = (ti2*7 + tj2*5)%4;
          c.save(); c.translate(tx2 + ts2/2, ty2 + ts2/2); if(q2 & 1) c.scale(-1, 1); c.drawImage(tl, -ts2/2, -ts2/2, ts2, ts2);
          c.fillStyle = (ti2 + tj2) % 2 ? 'rgba(255,252,244,.54)' : 'rgba(250,238,216,.48)'; C.rrect(c, -ts2/2 + 1, -ts2/2 + 1, ts2 - 2, ts2 - 2, ts2*0.13); c.fill(); c.restore();
        }

        var fo = Math.max(m0, Math.min(m0 + 3, G.bx - 1)), fw0 = G.bw + fo*2; C.boardFrame(c, G.bx - fo, G.by - fo, fw0, fw0, fw0*.047);
      } else {

      c.save();
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
      c.fillStyle = '#fbf6ee'; C.rrect(c, G.bx - 10, G.by - 10, G.bw + 20, G.bw + 20, 18); c.fill();
      c.restore();
      C.claySlab(c, G.bx - 10, G.by - 10, G.bw + 20, G.bw + 20, 18, '#fbf6ee', {lift:0, k:0.5, rim:0.5});


      for(var ti2 = 0; ti2 < W; ti2++) for(var tj2 = 0; tj2 < W; tj2++){
        var tx2 = G.bx + ti2*G.cell + 2.5, ty2 = G.by + tj2*G.cell + 2.5, ts2 = G.cell - 5, tr2 = Math.max(4, G.cell*0.16);
        c.fillStyle = 'rgba(128,96,58,.13)'; C.rrect(c, tx2 + 0.6, ty2 + 1.8, ts2, ts2, tr2); c.fill();
        c.fillStyle = (ti2 + tj2) % 2 ? '#fdf9f2' : '#f8f1e4'; C.rrect(c, tx2, ty2, ts2, ts2, tr2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; C.rrect(c, tx2 + 2, ty2 + 1.5, ts2 - 4, Math.max(2, ts2*0.16), tr2*0.6); c.fill();
      }

      c.fillStyle = 'rgba(40,60,90,.16)';
      for(var i = 0; i <= W; i++) for(var j = 0; j <= W; j++){
        c.beginPath(); c.arc(G.bx + i*G.cell, G.by + j*G.cell, 1.6, 0, Math.PI*2); c.fill();
      }

      c.fillStyle = 'rgba(80,150,210,.18)';
      C.rrect(c, G.bx - 10, G.by + G.bw + 4, G.bw + 20, 6, 3); c.fill();
      }

      if(G.band && place){
        var wx = 14, wy = G.top - 4, ww = G.W - 28, wh = G.band;
        c.save(); C.rrect(c, wx, wy, ww, wh, 14); c.clip();
        PL.drawBand(c, wx, wy, ww, wh, {});
        c.restore();
        if(C.amb && PL.drawBand.last) C.amb.region(wx + 3, wy + 3, ww - 6, wh - 6, {fall:PL.drawBand.last.season, n:14, sc:0.65, round:11});
          C.clayRim(c, wx, wy, ww, wh, 14, '#fff6ea', 3.4);
        PL.drawPlaque(c, G.W/2, wy + wh, Math.min(ww - 30, 270), 40, place.station || place.name, place.station ? 'Métro' : 'Montréal');
      }
    }
    function strokePath(c, cells, col, w){
      if(cells.length < 2) return;
      c.beginPath();
      cells.forEach(function(cell, i){ var p = cxy(cell); i && mate(cell) !== cells[i - 1] ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); });
      c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    }

    function lineAt(p, s){
      var n1 = p.length - 1, h = G.cell; s = Math.max(0, Math.min(n1, s)); var i = Math.round(s), q = cxy(p[i]);
      var m0 = level.tun ? mate(p[i]) : -1, inn = m0 >= 0 && p[i + 1] === m0, out = m0 >= 0 && p[i - 1] === m0;
      if(inn || out){ var ds = inn ? (i > 0 ? dir(i - 1) : dir(0)) : i < n1 ? dir(i) : dir(i - 1), ts = s - i; return {x:q.x + ds.x*ts*h, y:q.y + ds.y*ts*h, a:Math.atan2(ds.y, ds.x), bend:0, hid:inn ? ts > .02 : ts < -.02}; }
      function dir(a){ var u = cxy(p[a]), v = cxy(p[a + 1]); return {x:(v.x - u.x)/h, y:(v.y - u.y)/h}; }
      if(i === 0 || i === n1){ var d = dir(i ? n1 - 1 : 0), t0 = (s - i)*h; return {x:q.x + d.x*t0, y:q.y + d.y*t0, a:Math.atan2(d.y, d.x), bend:0}; }
      var a = dir(i - 1), b = dir(i), t = s - i + 0.5;
      if(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.01) return {x:q.x + a.x*(t - 0.5)*h, y:q.y + a.y*(t - 0.5)*h, a:Math.atan2(a.y, a.x), bend:0};
      var f = t*Math.PI/2, cs = Math.cos(f), sn = Math.sin(f), ox = q.x + (b.x - a.x)*h/2, oy = q.y + (b.y - a.y)*h/2;
      return {x:ox + (a.x*sn - b.x*cs)*h/2, y:oy + (a.y*sn - b.y*cs)*h/2, a:Math.atan2(b.y*sn + a.y*cs, b.x*sn + a.x*cs), bend:1};
    }


    var ROLL = {cv:null, key:'', x:0, y:0, w:0};
    function layRoll(c, p, im){
      var RH = im.height, th = G.cell*0.36, sc = th/(RH*0.865), hh = RH*sc, u0 = 66, U = im.width - u0*2, per = G.cell/sc, n1 = p.length - 1, s = 0, u = 0, nxt, ps, L, k, m, uu, w;
      function put(q, len, su, mir, al, turn, sw){ var o = q.bend ? len*0.24 + 0.4 : 0.4; c.save();
        c.globalAlpha = al; c.translate(q.x, q.y); c.rotate(q.a); c.scale(mir ? -1 : 1, turn ? -1 : 1); c.drawImage(im, su, 0, sw, RH, -len/2 - o, -hh/2, len + o*2, hh); c.restore(); }
      function lit(a){ return Math.max(0, Math.min(1, 0.5 + 1.25*(-0.5*Math.sin(a) + 0.86*Math.cos(a)))); }
      while(s < n1 - 1e-6){
        var i = Math.round(s + 1e-6), bend = i > 0 && i < n1 && lineAt(p, i).bend; nxt = Math.min(n1, s + (bend ? 1/16 : 1/2)); if(!bend && nxt > i + 0.5 && s < i + 0.5 - 1e-6) nxt = i + 0.5;
        ps = lineAt(p, (s + nxt)/2); L = (nxt - s)*G.cell*(bend ? Math.PI/4 : 1); k = L/sc; m = Math.floor(u/U); uu = u - m*U;
        if(uu + k > U){ if(uu < U - 4 && !bend){ nxt = s + (U - uu)*sc/G.cell; ps = lineAt(p, (s + nxt)/2); L = (nxt - s)*G.cell; k = U - uu; } else { m++; uu = 0; u = m*U; } }
        if(ps.hid){ s = nxt; continue; }
        w = lit(ps.a); var su = u0 + (m % 2 ? U - uu - k : uu);
        if(w < 1) put(ps, L, su, m % 2, 1, true, k);
        if(w > 0) put(ps, L, su, m % 2, w, false, k);
        u += k; s = nxt;
      }
      [0, n1].forEach(function(e){
        var q = lineAt(p, e), o = e ? 1 : -1, el = u0*sc, w2 = lit(q.a), at = {x:q.x + Math.cos(q.a)*o*el/2, y:q.y + Math.sin(q.a)*o*el/2, a:q.a};
        put(at, el, e ? im.width - u0 : 0, false, 1, w2 < 0.5, u0);
      });
    }
    function drawRolls(c){
      var base = C.uiImg('mt_roll'); if(!base || !base.width || !C.tintArt) return false;
      var tm = c.getTransform ? c.getTransform() : {a:2}, k = Math.max(1, tm.a), key = [G.bx, G.by, G.cell, k].join() + '|' + level.lines.map(function(L){ return S.paths[L.c].join('.'); }).join('|');
      if(ROLL.key !== key){
        ROLL.key = key; ROLL.x = G.bx - 4; ROLL.y = G.by - 4; ROLL.w = G.bw + 12; var px = Math.ceil(ROLL.w*k), v = ROLL.cv || (ROLL.cv = document.createElement('canvas')), x;
        if(v.width !== px){ v.width = v.height = px; } x = v.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, px, px); x.setTransform(k, 0, 0, k, -ROLL.x*k, -ROLL.y*k); x.imageSmoothingQuality = 'high';
        level.lines.forEach(function(L){
          var p = S.paths[L.c]; if(p.length < 2) return; x.save(); x.shadowColor = 'rgba(58,40,24,.55)'; x.shadowBlur = 6*k; x.shadowOffsetY = 3*k; x.shadowOffsetX = 1.4*k;
          x.beginPath(); var hid = 0; for(var s = 0; s <= p.length - 1 + 1e-6; s += 1/8){ var q = lineAt(p, s); if(q.hid){ hid = 1; continue; } s && !hid ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y); hid = 0; } x.strokeStyle = COLS[L.c].d; x.lineWidth = G.cell*0.30; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); x.restore();
        });
        level.lines.forEach(function(L){ var p = S.paths[L.c]; if(p.length > 1) layRoll(x, p, C.tintArt('mt_roll', COLS[L.c].c) || base); });
      }
      c.drawImage(ROLL.cv, ROLL.x, ROLL.y, ROLL.w, ROLL.w);
      return true;
    }
    function tile(c, nm, cell, turn, k){
      var im = C.uiImg(nm), q = cxy(cell), s = (G.cell - 3)*(k == null ? 1 : k);
      if(!im || !im.complete || !im.naturalWidth) return;
      c.save(); c.translate(q.x, q.y); if(turn) c.rotate(Math.PI/2); c.drawImage(im, -s/2, -s/2, s, s); c.restore();
    }
    function drawGround(c){
      var k;
      for(k in BL) tile(c, 'mt_' + (BL[k] === 'old' ? 'oldtown' : BL[k]), +k, false);
      for(k in BR) tile(c, 'mt_bridge', +k, BR[k] === 'v');
      for(k in BN) drawBend(c, +k);
      if(WK && (!S.workOpen || (S.workT >= 0 && S.workT < 0.45))){
        var wu = S.workOpen ? S.workT/0.45 : 0, wq = cxy(WK.cell);
        c.globalAlpha = 1 - wu; tile(c, 'mt_work', WK.cell, false, 1 + wu*0.25); c.globalAlpha = 1;
        if(!S.workOpen){
          var left = Math.max(1, WK.after - doneCount()), br = Math.max(9, G.cell*0.19), bx = wq.x + G.cell*0.27, by = wq.y - G.cell*0.27;
          C.clayCount(c, bx, by, br, left, '#fff6ea', '#7a4a21');
        }
      }
    }

    function drawBend(c, cell){
      var q = cxy(cell), s = G.cell - 8, r = s*0.27, a0 = Math.PI*1.08, a1 = Math.PI*1.92, h = s*0.13;
      C.claySlab(c, q.x - s/2, q.y - s/2, s, s, s*0.24, '#d9cdf0', {lift:1, k:0.5, rim:0.5});
      c.beginPath(); c.arc(q.x - r*0.15, q.y + r*0.75, r*1.15, Math.PI*1.5, Math.PI*2); c.lineTo(q.x + r, q.y + r*0.95);
      c.moveTo(q.x - r*0.15, q.y - r*0.4); c.lineTo(q.x - r*0.95, q.y - r*0.4); C.claySnake(c, '#7d62b0', Math.max(4, s*0.12));
      c.fillStyle = '#7d62b0';
      c.beginPath(); c.moveTo(q.x + r - h, q.y + r*0.8); c.lineTo(q.x + r + h, q.y + r*0.8); c.lineTo(q.x + r, q.y + r*0.8 + h*1.25); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(q.x - r*0.8, q.y - r*0.4 - h); c.lineTo(q.x - r*0.8, q.y - r*0.4 + h); c.lineTo(q.x - r*0.8 - h*1.25, q.y - r*0.4); c.closePath(); c.fill();
    }

    function drawMouths(c){
      if(!level.tun) return; var im = C.uiImg('mt_tunnel'), i, q, r = G.cell*.98, on = ownerOf(level.tun[0]) >= 0;
      for(i = 0; i < 2; i++){ q = cxy(level.tun[i]); var k = 1 + (on ? 0 : .035*Math.sin(S.time*3)); S.pops.forEach(function(pp){ if(pp.cell === level.tun[i] && pp.t > 0) k += .16*Math.sin(Math.PI*Math.min(1, pp.t/.4)); });
        C.softShade(c, q.x + 2, q.y + r*.10, r*.5*k, r*.45*k, .30); if(im && im.width){ var w = r*k, h = w*im.height/im.width; c.drawImage(im, q.x - w/2, q.y - h/2, w, h); }
        else { C.clayBall(c, q.x, q.y, r*.46, '#eee6da'); c.fillStyle = '#2c211c'; c.beginPath(); c.arc(q.x, q.y, r*.22, 0, Math.PI*2); c.fill(); } }
    }

    function drawWalls(c){
      WL.forEach(function(w){
        var a = cxy(w[0]), b = cxy(w[1]), x = (a.x + b.x)/2, y = (a.y + b.y)/2, l = G.cell*0.42, up = a.y === b.y, dx = up ? 0 : l, dy = up ? l : 0;
        c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); C.claySnake(c, '#b8674f', Math.max(6, G.cell*0.15));
        C.clayBall(c, x - dx, y - dy, Math.max(4.5, G.cell*0.11), '#d98a70'); C.clayBall(c, x + dx, y + dy, Math.max(4.5, G.cell*0.11), '#d98a70');
      });
    }

    function drawCounts(c){
      level.lines.forEach(function(L){ if(!L.len) return;
        var have = S.paths[L.c].length, ok = have === L.len && S.done[L.c], over = have > L.len || (S.done[L.c] && !ok), pu = over ? 1 + 0.06*Math.sin(S.time*8) : 1;
        [L.a, L.b].forEach(function(cell){
          var q = cxy(cell), w = G.cell*0.62*pu, h = Math.max(14, G.cell*0.32)*pu, x = q.x - w/2, y = Math.max(G.by + 1, q.y - G.cell*0.56);
          C.claySlab(c, x, y, w, h, h/2, ok ? '#bfe8c8' : over ? '#f6b3a6' : '#fff6ea', {lift:2, k:0.4});
          C.popText(c, (S.paths[L.c].length > 1 ? have + '/' : '') + L.len, q.x, y + h/2 + 0.5, h*0.8, {fill:ok ? '#24532f' : over ? '#7c2418' : '#4a3222', outline:0, shadow:false, weight:700, maxW:w*0.86});
        });
      });
    }

    function drawNight(c){
      if(NT < 0 || (S.nightOpen && (S.nightT < 0 || S.nightT > 0.5))) return;
      var u = S.nightOpen ? S.nightT/0.5 : 0, L = lineOf(NT);
      [L.a, L.b].forEach(function(cell, i){
        var q = cxy(cell), r = G.cell*0.37*(1 + u*0.3), y = q.y - u*G.cell*0.35, br = C.save.calm ? 0 : Math.sin(S.time*1.6 + i)*0.03, m = r*(0.52 + br);
        c.save(); c.globalAlpha = 1 - u;
        C.clayBall(c, q.x, y, r, '#46507e', '#2f3760');
        c.strokeStyle = COLS[NT].c; c.lineWidth = Math.max(2.5, G.cell*0.07); c.beginPath(); c.arc(q.x, y, r*0.93, 0, Math.PI*2); c.stroke();
        c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(q.x, y, m, Math.PI*0.35, Math.PI*1.65); c.quadraticCurveTo(q.x - m*0.35, y, q.x + m*Math.cos(Math.PI*0.35), y + m*Math.sin(Math.PI*0.35)); c.closePath(); c.fill();
        c.restore();
      });
    }

    function trState(t){ var oa = ownerOf(t[0]), ob = ownerOf(t[1]); return oa >= 0 && ob >= 0 ? (oa === ob ? -1 : 1) : (oa >= 0 && oa === ob ? -1 : 0); }
    function drawTransferFrames(c){
      TR.forEach(function(t){
        var a = cxy(t[0]), b = cxy(t[1]), cs = G.cell, st = trState(t), bad = st < 0 || (S.trPulse > 0 && st <= 0);
        var x0 = Math.min(a.x, b.x) - cs/2 + 3, y0 = Math.min(a.y, b.y) - cs/2 + 3, w = Math.abs(a.x - b.x) + cs - 6, h = Math.abs(a.y - b.y) + cs - 6;
        c.save();
        c.fillStyle = st > 0 ? 'rgba(84,170,110,.13)' : 'rgba(58,70,96,.08)'; C.rrect(c, x0, y0, w, h, cs*0.3); c.fill();
        c.lineWidth = 2.5; c.setLineDash([7, 5]);
        c.strokeStyle = bad ? 'rgba(224,59,48,' + (0.5 + 0.4*Math.sin(S.time*9)) + ')' : st > 0 ? 'rgba(60,150,90,.75)' : 'rgba(58,70,96,.5)';
        C.rrect(c, x0, y0, w, h, cs*0.3); c.stroke();
        c.restore();
      });
    }
    function drawTransfers(c){
      var im = C.uiImg('mt_transfer');
      TR.forEach(function(t, ti){
        var a = cxy(t[0]), b = cxy(t[1]), x = (a.x + b.x)/2, y = (a.y + b.y)/2, st = trState(t);
        var s = Math.max(22, G.cell*0.56)*(1 + (C.save.calm ? 0 : 0.04*Math.sin(S.time*2.6 + ti)));
        c.save();
        c.shadowColor = 'rgba(30,40,60,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 2;
        c.fillStyle = st > 0 ? '#3c965a' : st < 0 ? '#d8483c' : '#3a4660'; c.beginPath(); c.arc(x, y, s*0.55, 0, Math.PI*2); c.fill();
        c.restore();
        if(im && im.complete && im.naturalWidth) c.drawImage(im, x - s/2, y - s/2, s, s);
      });
    }
    function draw(c){
      var cs = G.cell, i;
      drawGround(c);
      drawTransferFrames(c);

      level.lines.forEach(function(L){
        var p = S.paths[L.c], col = COLS[L.c];
        c.fillStyle = col.c; c.globalAlpha = S.done[L.c] ? 0.2 : 0.12;
        p.forEach(function(cell){ var q = cxy(cell); C.rrect(c, q.x - cs/2 + 2, q.y - cs/2 + 2, cs - 4, cs - 4, 6); c.fill(); });
      });
      c.globalAlpha = 1;

      if(S.emptyPulse > 0){
        var pul = (Math.sin(S.time*9) + 1)/2*Math.min(1, S.emptyPulse);
        for(i = 0; i < N; i++){
          if(ownerOf(i) >= 0 || BL[i]) continue;
          var e = cxy(i);
          c.strokeStyle = 'rgba(224,59,48,' + (0.35 + 0.5*pul) + ')'; c.lineWidth = 3;
          C.rrect(c, e.x - cs/2 + 4, e.y - cs/2 + 4, cs - 8, cs - 8, 6); c.stroke();
        }
      }

      S.ghosts.forEach(function(g){
        var q = cxy(g.cell), a = 1 - g.t/1.3;
        c.strokeStyle = COLS[g.c].c; c.globalAlpha = 0.85*a; c.lineWidth = 3; c.setLineDash([5, 4]);
        C.rrect(c, q.x - cs/2 + 5, q.y - cs/2 + 5, cs - 10, cs - 10, 7); c.stroke(); c.setLineDash([]);
      });
      c.globalAlpha = 1;

      if(S.emptyPulse > 0 && S.nudge >= 0){
        var gl = (Math.sin(S.time*9) + 1)/2*Math.min(1, S.emptyPulse);
        strokePath(c, S.paths[S.nudge], 'rgba(255,214,80,' + (0.35 + 0.45*gl) + ')', cs*0.62);
      }

      var tm = c.getTransform ? c.getTransform() : {a:1, d:1}, rolls = drawRolls(c);
      if(!rolls) level.lines.forEach(function(L){
        var p = S.paths[L.c]; if(p.length < 2) return;
        c.save(); c.shadowColor = 'rgba(30,40,70,.32)'; c.shadowBlur = 7*tm.d; c.shadowOffsetY = 3.5*tm.d; c.shadowOffsetX = 1.5*tm.a;
        strokePath(c, p, 'rgba(255,255,255,.95)', cs*0.42); c.restore();
      });
      if(!rolls) level.lines.forEach(function(L){
        var p = S.paths[L.c], col = COLS[L.c];
        strokePath(c, p, 'rgba(255,255,255,.95)', cs*0.42);
        if(p.length < 2) return;
        c.beginPath();
        p.forEach(function(cell, i){ var q = cxy(cell); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); });
        C.claySnake(c, col.c, cs*0.3);
      });
      drawMouths(c);

      level.lines.forEach(function(L){
        L.stops.forEach(function(s){
          var q = cxy(s), served = S.paths[L.c].indexOf(s) >= 0, col = COLS[L.c];
          var warn = S.stopPulse > 0 && !served ? (Math.sin(S.time*9) + 1)/2 : 0;


          var rr = cs*0.21 + warn*3 + (served ? 0 : Math.sin(S.time*3)*1.2);
          var dt0 = C.uiImg('mt_dot'), rg0 = C.uiImg('mt_stop_' + L.c);
          if(dt0 && dt0.width && rg0 && rg0.width){
            var r2 = rr*1.32; C.softShade(c, q.x + 1, q.y + r2*0.42, r2*1.02, r2*0.72, .26);
            c.drawImage(dt0, q.x - r2*0.74, q.y - r2*0.74, r2*1.48, r2*1.48); c.drawImage(rg0, q.x - r2, q.y - r2, r2*2, r2*2);
            if(!served){ c.fillStyle = col.d; c.beginPath(); c.arc(q.x, q.y, r2*0.17, 0, Math.PI*2); c.fill(); }
            return;
          }
          C.clayBall(c, q.x, q.y, rr, '#ffffff');
          c.beginPath(); c.arc(q.x, q.y, rr, 0, Math.PI*2);
          c.strokeStyle = served ? col.d : col.c; c.lineWidth = cs*0.08; c.stroke();
          if(!served){ c.fillStyle = col.c; c.beginPath(); c.arc(q.x, q.y, cs*0.07, 0, Math.PI*2); c.fill(); }
        });
      });

      level.lines.forEach(function(L){
        var tr = S.trains[L.c], p = S.paths[L.c];
        if(!tr || !S.done[L.c] || p.length < 2) return;
        var tim = C.uiImg('mt_train');
        if(tim && tim.width){
          var at = lineAt(p, tr.s); if(at.hid) return; var lw = cs*0.74, lh = lw*tim.height/tim.width, back = Math.cos(at.a) < -0.01 || (Math.abs(Math.cos(at.a)) <= 0.01 && Math.sin(at.a) > 0);
          C.softShade(c, at.x + 1.2, at.y + 2.6, Math.max(lh*0.6, Math.abs(Math.cos(at.a))*lw*0.55), Math.max(lh*0.6, Math.abs(Math.sin(at.a))*lw*0.55), .34);
          c.save(); c.translate(at.x, at.y); c.rotate(at.a); if(back) c.scale(1, -1); c.drawImage(tim, -lw/2, -lh/2, lw, lh); c.restore(); return;
        }
        var fi2 = Math.max(0, Math.min(p.length - 1.001, tr.s)), k0 = Math.floor(fi2), fr2 = fi2 - k0;
        var b0 = cxy(p[k0]), b1 = cxy(p[k0 + 1]);
        var tx = b0.x + (b1.x - b0.x)*fr2, ty = b0.y + (b1.y - b0.y)*fr2, ang = Math.atan2(b1.y - b0.y, b1.x - b0.x);
        c.save(); c.translate(tx, ty); c.rotate(ang);
        C.softRect(c, -cs*0.3, -cs*0.12 + 2, cs*0.6, cs*0.24, cs*0.1, .25, 1);
        c.fillStyle = '#ffffff'; C.rrect(c, -cs*0.3, -cs*0.12, cs*0.6, cs*0.24, cs*0.1); c.fill();
        c.fillStyle = COLS[L.c].d; c.fillRect(-cs*0.22, -cs*0.035, cs*0.44, cs*0.07);
        C.rrect(c, -cs*0.3, -cs*0.12, cs*0.6, cs*0.24, cs*0.1); C.clayShade(c, -cs*0.3, -cs*0.12, cs*0.6, cs*0.24, .8);
        c.restore();
      });

      level.lines.forEach(function(L){
        [L.a, L.b].forEach(function(cell){
          var q = cxy(cell), col = COLS[L.c], r = cs*0.36, pop = 0;
          S.pops.forEach(function(pp){ if(pp.cell === cell) pop = Math.max(pop, Math.sin(Math.PI*Math.min(1, pp.t/0.4))); });
          r *= 1 + pop*0.25;
          if(S.done[L.c]){ c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(q.x, q.y, r + 5, 0, Math.PI*2); c.fill(); }
          var bd = BADGE[L.c];
          if(bd){ C.softShade(c, q.x + r*0.05, q.y + r*0.34, r*1.10, r*0.92, .30); var bw = r*2.42, bh = bw*bd.height/bd.width;  c.drawImage(bd, q.x - bw/2, q.y - bh/2, bw, bh); }
          else {
            C.clayBall(c, q.x, q.y, r, col.c, col.d);
            c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, cs*0.06);
            c.beginPath(); c.arc(q.x, q.y, r*0.78, 0, Math.PI*2); c.stroke();
            C.popText(c, col.num, q.x, q.y + r*0.01, r*0.98, {fill:'#2d2433', outline:0, shadow:false, weight:700, maxW:r*0.82});
          }
        });
      });

      if(S.active != null){
        var ap = S.paths[S.active], h = cxy(ap[ap.length - 1]);
        c.globalAlpha = 0.75; C.clayArc(c, h.x, h.y, cs*0.42 + Math.sin(S.time*10)*2, 0, Math.PI*2, COLS[S.active].c, 3.4);
        c.globalAlpha = 1;
      }
      S.parts.forEach(function(p2){
        c.globalAlpha = C.clamp(1 - p2.life/p2.T, 0, 1);
        c.fillStyle = p2.c; c.beginPath(); c.arc(p2.x, p2.y, 3, 0, Math.PI*2); c.fill();
      });
      c.globalAlpha = 1;
      drawWalls(c);
      drawTransfers(c);
      drawCounts(c);
      drawNight(c);
      drawHud(c);
    }
    function drawHud(c){
      var r = ML.check(level, S.paths), y = 22 + (C.cutTop || 0), i;

      var pw = Math.min(30, (G.W - 160)/K - 6), tot = K*pw + (K - 1)*6, x0 = G.W/2 - tot/2;
      for(i = 0; i < K; i++){
        var x = x0 + i*(pw + 6), on = S.done[i];
        C.clayPip(c, x, y - 8, pw, 16, on, COLS[i].c);
      }

      var frac = r.covered/r.cells, bx = 70, bw = G.W - 140, by = 46 + (C.cutTop || 0);
      C.clayBar(c, bx, by - 6, bw, 12, frac, frac >= 1 ? '#7bcf92' : '#f0a86a');
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 12px "Poppins Text", sans-serif';
      c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(Math.round(frac*100) + '%', bx - 8, by);
      c.textAlign = 'left'; c.fillText(C.t('metroMap'), bx + bw + 8, by);
    }


    function update(dt){
      S.time += dt;

      if(!S.freeHint && S.time > 30 && !S.over){ S.freeHint = true; api.refresh(); }
      for(var gi = S.ghosts.length - 1; gi >= 0; gi--){ S.ghosts[gi].t += dt; if(S.ghosts[gi].t > 1.3) S.ghosts.splice(gi, 1); }
      if(S.emptyPulse > 0) S.emptyPulse -= dt;
      if(S.stopPulse > 0) S.stopPulse -= dt;
      if(S.trPulse > 0) S.trPulse -= dt;
      if(S.nightT >= 0 && S.nightT < 1) S.nightT += dt;
      if(S.workT >= 0 && S.workT < 1) S.workT += dt;
      for(var i = S.pops.length - 1; i >= 0; i--){ S.pops[i].t += dt; if(S.pops[i].t > 0.45) S.pops.splice(i, 1); }
      for(var j = S.parts.length - 1; j >= 0; j--){
        var p = S.parts[j]; p.life += dt;
        if(p.life > p.T){ S.parts.splice(j, 1); continue; }
        p.vy += 300*dt; p.x += p.vx*dt; p.y += p.vy*dt;
      }
      for(var c in S.trains){
        var tr = S.trains[c], len = S.paths[c].length - 1;
        if(len < 1) continue;
        tr.s += tr.dir*dt*(S.over ? 6 : 3.2);
        if(tr.s >= len){ tr.s = len; tr.dir = -1; } else if(tr.s <= 0){ tr.s = 0; tr.dir = 1; }
      }
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > 1.1 && inst.status === 'play'){


          var stars = S.hints === 0 ? 3 : S.hints === 1 ? 2 : 1;
          var pay = K*4 + (stars === 3 ? 10 : 0); if(api.coins) api.coins(pay, true);
          inst.status = 'won'; inst.result = {stars:stars, coins:pay};
          api.refresh();
        }
      }
    }


    function pointer(type, x, y){
      if(S.over) return;
      if(type === 'down') press(x, y);
      else if(type === 'move') drag(x, y);
      else release();
    }
    function hint(){
      if(S.over) return false;

      function same(p, sol){
        if(p.length !== sol.length) return false;
        var fwd = true, rev = true;
        for(var k = 0; k < p.length; k++){ if(p[k] !== sol[k]) fwd = false; if(p[k] !== sol[sol.length - 1 - k]) rev = false; }
        return fwd || rev;
      }

      var L = null;
      level.lines.forEach(function(cand){
        if(same(S.paths[cand.c], cand.path)) return;
        if(WK && !S.workOpen && cand.c === WK.line && level.lines.length > 1) return;
        if(cand.c === NT && !S.nightOpen) return;
        if(!L || ML.turns(cand.path, W) > ML.turns(L.path, W) ||
           (ML.turns(cand.path, W) === ML.turns(L.path, W) && cand.path.length > L.path.length)) L = cand;
      });
      if(!L) return false;
      var free = !C.pw.gift && S.freeHint && !S.freeUsed;
      if(free) S.freeUsed = true;
      else if(!api.spend(C.COST.hint)) return false;
      L.path.forEach(function(cell){
        var o = ownerOf(cell);
        if(o >= 0 && o !== L.c){
          var q = S.paths[o], at = q.indexOf(cell);

          q.slice(Math.max(0, at)).forEach(function(cut){ S.ghosts.push({cell:cut, c:o, t:0}); });
          q.length = Math.max(0, at); S.done[o] = false;
        }
      });
      noHalf(); S.paths[L.c] = L.path.slice(); S.done[L.c] = true; S.trains[L.c] = {s:0, dir:1}; workCheck();
      S.hints++; S.pops.push({cell:L.a, t:0}); S.pops.push({cell:L.b, t:0});
      C.sfx.park(); evaluate(); api.refresh();
      return true;
    }
    function booster(id){ return id === 'hint' ? hint() : false; }
    function boosterState(id){
      var free = S.freeHint && !S.freeUsed;
      return {disabled:S.over, on:free, cost:free ? 0 : C.COST.hint, free:free};
    }
    function hud(){
      var d = 0; for(var c in S.done) if(S.done[c]) d++;
      return {main:d + '/' + K, sub:C.t('linesLbl')};
    }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = function(){}; inst.pointer = pointer;
    inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.limRef = function(){ return parseInt(String(inst.hud().main).split('/')[1], 10) || 6; };
    inst.state = S; inst.__level = level; inst.__cell = function(cell){ return cxy(cell); };
    inst.twist = level.lines.some(function(L){ return L.stops.length; }) ? 'stations' : n === 2 ? 'snake' : null;


    function same2(p, sol){
      if(p.length !== sol.length) return false;
      var fwd = true, rev = true;
      for(var k = 0; k < p.length; k++){ if(p[k] !== sol[k]) fwd = false; if(p[k] !== sol[sol.length - 1 - k]) rev = false; }
      return fwd || rev;
    }
    inst.__geo = function(){ return {bx:G.bx, by:G.by, cell:G.cell}; }; inst.__paths = function(){ return S.paths; };
    inst.spot = function(id){
      var r = G.cell*.62, at = function(k){ var p = cxy(+k); return {x:p.x, y:p.y, r:r}; }, ends = function(L){ return [at(L.path[0]), at(L.path[L.path.length - 1])]; };
      if(id === 'mt_tunnel') return (level.tun || []).map(at);
      if(id === 'about'){ var m = inst.coachMove(), L0 = level.lines[0]; if(m && m.path) return [{x:m.path[0].x, y:m.path[0].y, r:r}, {x:m.path[m.path.length - 1].x, y:m.path[m.path.length - 1].y, r:r}]; return ends(L0); }
      if(id === 'stations'){ var a = []; level.lines.forEach(function(L){ (L.stops || []).forEach(function(q){ a.push(at(q)); }); }); return a; }
      return id === 'mt_block' || id === 'mt_river' ? Object.keys(BL).map(at) : id === 'mt_bridge' ? Object.keys(BR).map(at) : id === 'mt_work' && WK ? [at(WK.cell)] : id === 'mt_transfer' ? TR.map(function(t){ var a = cxy(t[0]), b = cxy(t[1]); return {x:(a.x + b.x)/2, y:(a.y + b.y)/2, r:G.cell*.98}; }) : id === 'mt_bend' ? Object.keys(BN).map(at)
        : id === 'mt_wall' ? WL.map(function(w){ var a = cxy(w[0]), b = cxy(w[1]); return {x:(a.x + b.x)/2, y:(a.y + b.y)/2, r:G.cell*.5}; }) : id === 'mt_count' ? level.lines.filter(function(L){ return L.len; }).slice(0, 2).reduce(function(a, L){ return a.concat(ends(L)); }, []) : id === 'mt_night' ? level.lines.filter(function(L){ return L.c === NT; }).reduce(function(a, L){ return a.concat(ends(L)); }, []) : null;
    };




    inst.coachNow = function(){ return S.tut === 1 && !S.over; };
    inst.coachMove = function(){
      if(S.over || S.active != null) return null;
      var L = null, allDone = true;
      level.lines.forEach(function(cand){ if(!S.done[cand.c]) allDone = false; });
      if(S.tut !== 1){
        if(allDone){ for(var q = 0; q < N; q++) if(ownerOf(q) < 0 && !BL[q]){ var e = cxy(q); return {kind:'tap', x:e.x, y:e.y, r:G.cell*0.48, text:C.t('coMetroFill')}; } return null; }
        level.lines.forEach(function(cand){ if(L || S.done[cand.c] || (WK && !S.workOpen && cand.c === WK.line) || (cand.c === NT && !S.nightOpen)) return; L = cand; });
        if(!L) return null; var st = cxy(L.a != null ? L.a : L.path[0]); return {kind:'tap', x:st.x, y:st.y, r:G.cell*0.48, col:COLS[L.c].c, text:C.t('coMetro')};
      }
      level.lines.forEach(function(cand){
        if(same2(S.paths[cand.c], cand.path)) return;
        if(WK && !S.workOpen && cand.c === WK.line) return;
        if(cand.c === NT && !S.nightOpen) return;
        if(!L) { L = cand; return; }
        if(cand.path.length < L.path.length) L = cand;
      });
      if(!L) return null;
      return {kind:'drag', path:L.path.map(cxy), r:G.cell*0.48, col:COLS[L.c].c, trail:Math.max(6, G.cell*0.28), text:C.t('coMetro')};
    };
    if(api.firstTime) S.tut = 1;
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.metro = {
    voice:{board:['rail_tick', 0.37, 'up'], park:['metro_in', 0.52], bump:['rail_bump', 1.00]},
    warm:function(n){ ['mt_wall', wallOf(n || 0), 'mt_tray', 'bf_' + C.seasonId(), 'mt_tile'].forEach(function(k){ C.uiImg(k); }); },
    id:'metro', titleKey:'gameMetro', boosters:['hint'],
    generate:function(n, o){ return ML.generate(n, o && o.seed); },
    create:create
  };
})();
