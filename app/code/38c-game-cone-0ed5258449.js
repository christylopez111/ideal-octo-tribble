

(function(){
  'use strict';
  var C = window.Core, R = window.ConeLogic, DX = R.DX, DY = R.DY;
  var KOL0 = [0, 1, 2, 3], WHO = ['cat', 'squirrel', 'pigeon', 'raccoon', 'beaver', 'owl', 'fox', 'otter', 'frog', 'husky', 'cardinal', 'moose', 'goose'];
  function img(n){ return C.uiImg(n); }
  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }
  function preload(){ ['tx_asphalt', 'tx_grass', 'pl_snow', 'mt_oldtown', 'mt_park', 'mt_work', 'pl_roofs', 'fd_pine', 'map_pine_snow', 'veh', 'cl_disc', 'bs_barrier', 'pl_houses', 'tc_point', 'tc_wave1', 'tc_rest', 'tc_rest_b', 'tc_cheer_m', 'tc_amazed', 'co_pearl', 'co_arrow', 'co_house', 'co_house_m', 'mv_box'].forEach(img); }

  var CAR = {};
  function carPic(q, bus){
    var im = img('veh'), key = q + (bus ? 'b' : ''); if(CAR[key] || !im) return CAR[key];
    var z = (im.naturalWidth || im.width)/1024, v = document.createElement('canvas'), x = v.getContext('2d'), sx = (bus ? 344 : 4)*z, sy = 4*z, W = 158*z, H = (bus ? 608 : 297)*z; v.width = W; v.height = H;
    x.drawImage(im, sx, sy, W, H, 0, 0, W, H); x.globalCompositeOperation = 'multiply'; x.fillStyle = C.COLORS[q].c; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, sx, sy, W, H, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.drawImage(im, sx + 512*z, sy, W, H, 0, 0, W, H);
    return (CAR[key] = v);
  }
  var DISC = {};
  function disc(q){
    var im = img('cl_disc'); if(DISC[q] || !im) return DISC[q];
    var v = document.createElement('canvas'), x = v.getContext('2d'); v.width = im.naturalWidth; v.height = im.naturalHeight; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = q === 'c' ? '#fff0cf' : q === 'g' ? '#cfccc9' : q === 'l' ? '#a9d18e' : C.COLORS[q].c; x.fillRect(0, 0, v.width, v.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return (DISC[q] = v);
  }
  var PEARL = {};
  function pearl(q){
    var im = img('co_pearl'); if(PEARL[q] || !im) return PEARL[q]; var v = document.createElement('canvas'), x = v.getContext('2d'), m = document.createElement('canvas'), y = m.getContext('2d'); m.width = m.height = 96; v.width = v.height = 72;
    y.drawImage(im, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = C.COLORS[q].c; y.fillRect(0, 0, 96, 96); y.globalCompositeOperation = 'destination-in'; y.drawImage(im, 0, 0); x.shadowColor = 'rgba(30,18,24,.55)'; x.shadowBlur = 7; x.shadowOffsetX = 1.5; x.shadowOffsetY = 4; x.drawImage(m, 8, 6, 54, 54); return (PEARL[q] = v);
  }

  function paint(im, col, W, H){ var v = document.createElement('canvas'), x = v.getContext('2d'); v.width = W; v.height = H; x.drawImage(im, 0, 0, W, H); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, W, H); return v; }
  var ARROW = {}, HOUSE = {};
  function arrowPic(col){ var im = img('co_arrow'); if(!im) return null; return ARROW[col] || (ARROW[col] = paint(im, col, im.naturalWidth, im.naturalHeight)); }
  function housePic(q){
    var im = img('co_house'), mk = img('co_house_m'); if(HOUSE[q] || !im || !mk) return HOUSE[q]; var W = im.naturalWidth, H = im.naturalHeight, v = paint(im, '#fff3dc', W, H), r = paint(im, C.COLORS[q].c, W, H), x = r.getContext('2d'); x.globalCompositeOperation = 'destination-in'; x.drawImage(mk, 0, 0, W, H); var y = v.getContext('2d'); y.globalCompositeOperation = 'source-over'; y.drawImage(r, 0, 0); return (HOUSE[q] = v);
  }
  var PAT = {};
  function pattern(c, n, size){
    var im = img(n); if(!im) return null; var p = PAT[n] || (PAT[n] = c.createPattern(im, 'repeat')); if(p && p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix().scale(size/im.naturalWidth)); return p;
  }

  function mouthAt(c, px, py, r){
    var p = {x:px, y:py}, i, g; C.softRect(c, p.x - r + 1, p.y - r + 4, r*2, r*2, r, .42); c.save(); c.fillStyle = '#a9a4a0'; c.beginPath(); c.arc(p.x, p.y, r, 0, 6.29); c.fill();
    for(i = 0; i < 14; i++){ var an = i*6.283/14, x = p.x + Math.cos(an)*r*.86, y = p.y + Math.sin(an)*r*.86; c.save(); c.translate(x, y); c.rotate(an); C.claySlab(c, -r*.15, -r*.19, r*.30, r*.38, r*.07, i % 3 ? '#c9c4bd' : '#b8b2ab', {lift:0, k:.8}); c.restore(); }
    g = c.createRadialGradient(p.x, p.y + r*.1, r*.1, p.x, p.y, r*.74); g.addColorStop(0, '#1d1a26'); g.addColorStop(.75, '#2e2a38'); g.addColorStop(1, '#4b4554'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r*.72, 0, 6.29); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = r*.08; c.beginPath(); c.arc(p.x, p.y + r*.03, r*.70, 3.3, 6.1); c.stroke();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ var lx = p.x + q[0]*r*.40, ly = p.y + q[1]*r*.40; g = c.createRadialGradient(lx, ly, 0, lx, ly, r*.26); g.addColorStop(0, 'rgba(255,206,110,.95)'); g.addColorStop(.3, 'rgba(255,190,90,.45)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(lx, ly, r*.26, 0, 6.29); c.fill(); }); c.restore();
  }

  function create(L, n, api){
    var N = L.W*L.H, G = null, S = {cones:{}, order:[], pos:{}, time:0, quiet:0, held:null, moves:0, go:-1, over:false, won:false, hop:{}, pop:{}, hint:null, tut:0, trayT:0, floats:[], ok:[], arr:{}, shown:0};
    var inst = {status:'play', result:null, lose:null, tip:null, subtitle:null, showHud:true, boosters:['hint']};
    var rng = window.DetourLogic.mulberry32(n*97 + 11), who = {}, look = [], i;
    var ws = WHO.slice(); Object.keys(L.stops).forEach(function(e){ who[e] = ws.splice(Math.floor(rng()*ws.length), 1)[0]; img('pal_' + who[e]); });
    for(i = 0; i < 80; i++) look.push(rng());
    preload();

    var twin = L.cars.length > 1 && L.cars[0].gk === L.cars[1].gk && L.cars[0].gd === L.cars[1].gd, KOL = twin ? [KOL0[0], KOL0[0]].concat(KOL0.slice(2)) : KOL0;
    (function(){ var said = false; [[L.cars.length > 1, 'two', 'newCnTwo'], [Object.keys(L.stops).length, 'lift', 'newCnLift'], [Object.keys(L.way).length, 'way', 'newCnWay'], [Object.keys(L.fixed).length, 'fixed', 'newCnFixed'], [Object.keys(L.round).length, 'round', 'newCnRound'], [Object.keys(L.over).length, 'over', 'newCnOver'], [Object.keys(L.lane).length, 'lane', 'newCnLane'], [Object.keys(L.noleft).length, 'noleft', 'newCnNoLeft'], [Object.keys(L.tun).length, 'tun', 'newCnTun'], [Object.keys(L.noright).length, 'noright', 'newCnNoRight'], [Object.keys(L.low).length, 'low', 'newCnLow'], [Object.keys(L.post).length, 'post', 'newCnPost'], [twin, 'twin', 'newCnTwin'], [!!L.once, 'once', 'newCnOnce'], [!!L.gate, 'gate', 'newCnGate'], [!!L.parcel, 'parcel', 'newCnParcel'], [!!L.link, 'link', 'newCnLink']].forEach(function(q){ if(!said && q[0]) said = C.newTip(inst, api, 'cn_' + q[1], q[2]); }); })();
    var routes = [], lines = [], first = !!api.firstTime;
    function used(){ return R.count(L, S.cones); }
    function xy(k){ var x = k % L.W; return {x:G.ox + x*G.u, y:G.oy + Math.floor(k/L.W)*G.u}; }

    function lineOf(car, r){
      var u = G.u, P = [], hid = [], q, a = xy(r.nodes[0]), lane = u*(0.062 + 0.022*(car.i % 3)); P.push([a.x - DX[car.d]*u*.60, a.y - DY[car.d]*u*.60, car.d]);
      for(q = 0; q < r.nodes.length; q++){
        var p = xy(r.nodes[q]), din = r.ins[q], dout = r.outs[q], last = q === r.nodes.length - 1;
        if(L.tun[r.nodes[q]] != null && r.nodes[q + 1] === L.tun[r.nodes[q]] && dout === din) hid.push(P.length);
        if(dout == null){ P.push([p.x - DX[din]*u*.10, p.y - DY[din]*u*.10, din]); break; }
        if(din === dout) P.push([p.x, p.y, din]);
        else for(var s = 0; s <= 8; s++){ var t = s/8, w = .24*u, x0 = p.x - DX[din]*w, y0 = p.y - DY[din]*w, x1 = p.x + DX[dout]*w, y1 = p.y + DY[dout]*w; P.push([(1 - t)*(1 - t)*x0 + 2*t*(1 - t)*p.x + t*t*x1, (1 - t)*(1 - t)*y0 + 2*t*(1 - t)*p.y + t*t*y1, null]); }
        if(last){ var far = r.why === 'home' ? .60 : r.why === 'missed' || r.why === 'parcel' ? .60 : r.why === 'work' || r.why === 'low' || r.why === 'once' || r.why === 'gate' ? .24 : .16; P.push([p.x + DX[dout]*u*far, p.y + DY[dout]*u*far, dout]); }
      }
      var O = [], len = 0;
      for(q = 0; q < P.length; q++){ var b = P[Math.max(0, q - 1)], f = P[Math.min(P.length - 1, q + 1)], pd = P[q][2], tx = pd != null ? DX[pd] : f[0] - b[0], ty = pd != null ? DY[pd] : f[1] - b[1], m = Math.hypot(tx, ty) || 1; O.push({x:P[q][0] - ty/m*lane, y:P[q][1] + tx/m*lane}); }
      for(q = 1; q < O.length; q++){ len += hid.indexOf(q - 1) >= 0 ? u*.7 : Math.hypot(O[q].x - O[q - 1].x, O[q].y - O[q - 1].y); O[q].s = len; } O[0].s = 0; O.len = len; O.hide = hid.map(function(j){ return [O[j].s, O[Math.min(O.length - 1, j + 1)].s]; }); return O;
    }
    function at(O, s){ s = Math.max(0, Math.min(O.len, s)); var q = 1; while(q < O.length - 1 && O[q].s < s) q++; var a = O[q - 1], b = O[q], t = b.s > a.s ? (s - a.s)/(b.s - a.s) : 0; return {x:a.x + (b.x - a.x)*t, y:a.y + (b.y - a.y)*t, a:Math.atan2(b.x - a.x, -(b.y - a.y))}; }
    function think(){
      var was = S.ok; routes = R.drives(L, S.cones); S.ok = routes.map(function(r){ return r.ok; }); if(G) lines = L.cars.map(function(c, q){ return lineOf(c, routes[q]); });
      S.ok.forEach(function(o, q){ if(o && !was[q] && was.length){ S.pop['g' + q] = 0; C.sfx.star(Math.min(2, S.ok.filter(Boolean).length - 1)); C.haptic(14); if(G){ var g = goal(L.cars[q]); C.fx.burst(g.x, g.y, 6, 'stars'); } } });
      if(S.go < 0 && S.ok.every(Boolean)){ S.go = 0; S.over = true; S.tut = 0; api.refresh(); }
    }
    function goal(c){ var p = xy(c.gk); return {x:p.x + DX[c.gd]*G.u*.62, y:p.y + DY[c.gd]*G.u*.62}; }
    function comes(k){ var a = []; routes.forEach(function(r){ r.nodes.forEach(function(q, j){ if(q === k && a.indexOf(r.ins[j]) < 0) a.push(r.ins[j]); }); }); return a; }

    function ways(k){
      var a = comes(k), o = [0, 1, 2, 3].filter(function(d){ var nx = R.next(L, k, d), e = R.edge(L, k, d);
        if(nx < 0) return L.cars.some(function(c){ return c.gk === k && c.gd === d; }); if(L.work[e] || (L.way[e] != null && L.way[e] !== d) || (L.lane[e] != null && routes[L.lane[e]].nodes.indexOf(k) < 0) || (L.noleft[k] && a.some(function(q){ return d === (q + 3) % 4; })) || (L.noright[k] && a.some(function(q){ return d === (q + 1) % 4; }))) return false; return true; });
      o = o.filter(function(d){ return !a.some(function(q){ return d === (q + 2) % 4; }) && !(a.length === 1 && d === a[0]); });
      var f = a.length ? a[0] : 0; return o.sort(function(x, y){ return ((x - f + 3) % 4) - ((y - f + 3) % 4); });
    }
    function set(k, d){
      var isNew = S.cones[k] === undefined;
      var tie = R.mate(L, k); if(tie != null){ if(d == null){ if(S.cones[tie] !== undefined) lift(tie); } else { if(S.cones[tie] === undefined) S.order.push(tie); S.cones[tie] = d; S.hop[tie] = -.12; } }
      if(d == null){ lift(k); sound('cone_up', .55, 1, C.sfx.lift); }
      else { S.cones[k] = d; if(isNew){ S.order.push(k); S.moves++; } S.hop[k] = 0; if(isNew) sound('cone_set', .8, 1, C.sfx.drop); else sound('turn', .5, 1.15, C.sfx.tap); C.haptic(isNew ? 16 : 8); }
      S.hint = null; think(); api.refresh();
    }
    function lift(k){ var j = S.order.indexOf(k); if(j >= 0) S.order.splice(j, 1); delete S.cones[k]; delete S.pos[k]; }

    function spare(k){
      var l = S.order.slice().reverse(), idle = l.filter(function(q){ return !comes(q).length; }); l = idle.concat(l.filter(function(q){ return idle.indexOf(q) < 0; }));
      for(var i = 0; i < l.length; i++){ var co = {}, q; for(q in S.cones) if(+q !== l[i]) co[q] = S.cones[q]; var ma = R.mate(L, l[i]); if(ma != null) delete co[ma]; if(R.drives(L, co).some(function(r){ return r.nodes.indexOf(k) >= 0; })) return l[i]; } return null;
    }
    function touch(k, d){
      if(S.over) return;

      if(S.tut === 1){ var m0 = nextMove(); if(m0 && k !== m0[0].k){ var t0 = xy(m0[0].k); S.time = Math.max(S.time, SHUT); S.floats = [{x:t0.x, y:t0.y - G.u*.42, t:0, txt:C.t('cnHere')}]; C.sfx.tap(); C.haptic(6); return; } if(m0){ set(k, m0[0].d); return; } }
      if(k == null) return;
      if(R.special(L, k)){ S.hop[k] = 0; S.floats = [{x:xy(k).x, y:xy(k).y - G.u*.3, t:0, txt:C.t(L.fixed[k] != null ? 'cnFixed' : L.round[k] ? 'cnRound' : L.over[k] ? 'cnOver' : L.post[k] ? 'cnPost' : 'cnTun')}]; C.sfx.bumpTone(); C.haptic(8); return; }
      var o = ways(k), cur = S.cones[k], isNew = cur === undefined;
      if(isNew && used() >= L.K){ var v = spare(k); if(v != null){ var at0 = S.pos[v], tv = R.mate(L, v); lift(v); if(tv != null) lift(tv); routes = R.drives(L, S.cones); o = ways(k); if(o.length){ if(at0) S.pos[k] = {x:at0.x, y:at0.y}; set(k, d != null && o.indexOf(d) >= 0 ? d : o[0]); return; } think(); return; } }
      if(isNew && used() >= L.K){ S.trayT = .6; S.floats.push({x:xy(k).x, y:xy(k).y - G.u*.3, t:0, txt:C.t('cnNone')}); S.order.forEach(function(q){ S.hop[q] = 0; }); C.sfx.bumpTone(); C.haptic([10, 30, 10]); return; }
      if(!o.length && isNew){ C.sfx.bumpTone(); return; }
      if(d != null){ if(o.indexOf(d) >= 0 && d !== cur) set(k, d); return; }
      var q = isNew ? 0 : o.indexOf(cur) + 1; set(k, !isNew && (q === 0 || q >= o.length) ? null : o[q]);
    }

    function spot(k, d){
      if(L.fixed[k] != null){ var fp = xy(k), hz = d % 2; return {x:fp.x + (hz ? -DX[d] : -1)*G.u*.30, y:fp.y + (hz ? -1 : -DY[d])*G.u*.30 + G.u*.10}; }
      var p = xy(k), a = comes(k).filter(function(q){ return q !== d; })[0], u = G.u; if(a == null) return {x:p.x, y:p.y + u*.10};
      var e = R.edge(L, k, a), busy = routes.some(function(r){ return r.nodes.some(function(q, j){ return r.outs[j] != null && R.edge(L, q, r.outs[j]) === e; }); });
      var up = a === 0 ? R.next(L, k, 0) : -1; if(up >= 0 && (S.cones[up] !== undefined || R.special(L, up) || comes(up).length)) busy = true;
      return busy || R.next(L, k, a) < 0 && a === 2 ? {x:p.x + (DX[a] - DX[d])*u*.30, y:p.y + (DY[a] - DY[d])*u*.30 + u*.10} : {x:p.x + DX[a]*u*.34, y:p.y + DY[a]*u*.34 + u*.10};
    }

    function layout(g){
      G = g; G.top = 58 + (C.cutTop || 0); var tray = 66, avW = g.W - 24, avH = g.H - G.top - 34 - tray; G.u = Math.floor(Math.min(avW/(L.W - 1 + 1.62), avH/(L.H - 1 + 1.62), 132)); G.cell = G.u;
      G.bw = Math.min(avW, Math.round((L.W - 1 + 1.62)*G.u)); G.bh = Math.round((L.H - 1 + 1.62)*G.u); G.bx = Math.round((g.W - G.bw)/2);
      var spare = avH - G.bh; G.band = spare >= 110 ? Math.min(220, spare - 34) : 0; G.by = G.band ? Math.round(G.top + G.band + 22) : Math.round(G.top + Math.max(0, spare)/2);
      G.ox = G.bx + G.bw/2 - (L.W - 1)*G.u/2; G.oy = G.by + G.bh/2 - (L.H - 1)*G.u/2; G.ty = G.by + G.bh + 14 + 24; S.pos = {}; think(); if(S.go >= 0 && S.go < .01) S.go = 0;
    }
    function streets(c, w, style, dash){
      c.save(); c.lineWidth = w; c.strokeStyle = style; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; if(dash) c.setLineDash(dash);
      var u = G.u, seg = function(x0, y0, x1, y1){ if(dash) c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); if(dash) c.stroke(); }; if(!dash) c.beginPath();
      for(var k = 0; k < N; k++){ var p = xy(k); [1, 2].forEach(function(d){ if(R.next(L, k, d) >= 0) dash ? seg(p.x + DX[d]*u*.22, p.y + DY[d]*u*.22, p.x + DX[d]*u*.80, p.y + DY[d]*u*.80) : seg(p.x, p.y, p.x + DX[d]*u, p.y + DY[d]*u); }); }
      L.cars.forEach(function(q){ var a = xy(q.k), b = xy(q.gk); seg(a.x - DX[q.d]*u*(dash ? .22 : 0), a.y - DY[q.d]*u*(dash ? .22 : 0), a.x - DX[q.d]*u*.66, a.y - DY[q.d]*u*.66); seg(b.x + DX[q.gd]*u*(dash ? .22 : 0), b.y + DY[q.gd]*u*(dash ? .22 : 0), b.x + DX[q.gd]*u*.66, b.y + DY[q.gd]*u*.66); });
      if(!dash) c.stroke(); c.restore();
    }
    function sprite(c, im, cx, foot, h, flip, sx, sw){
      if(!im) return; var iw = sw || im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = h*iw/ih; c.save(); c.translate(cx, foot); if(flip) c.scale(-1, 1); if(sw) c.drawImage(im, sx, 0, sw, ih, -w/2, -h, w, h); else c.drawImage(im, -w/2, -h, w, h); c.restore();
    }
    function paintStatic(c){
      var sn = C.season().id, win = sn === 'winter', u = G.u, i, j, PL = window.Places, g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, win ? '#dfe6f0' : '#efe4d2'); g.addColorStop(1, win ? '#f2f3f8' : '#f7eedd');
      c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); C.clayFlat(c, 0, 0, G.W, G.H, null, .7);
      if(G.band && PL.current()){
        var wx = 12, ww = G.W - 24; c.save(); C.rrect(c, wx, G.top, ww, G.band, 14); c.clip(); PL.drawBand(c, wx, G.top, ww, G.band, {}); c.restore(); C.clayRim(c, wx, G.top, ww, G.band, 14, '#fff6ea', 3.4);
        if(C.amb && PL.drawBand.last) C.amb.region(wx + 3, G.top + 3, ww - 6, G.band - 6, {fall:PL.drawBand.last.season, n:14, sc:.65, round:11});
      }
      if(C.amb) C.amb.region(G.bx, G.by, G.bw, G.bh, {fall:sn, n:12, sc:.8, round:16});
      C.softRect(c, G.bx - 4, G.by - 1, G.bw + 8, G.bh + 10, 20, .30); C.claySlab(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, 20, win ? '#c9d3e2' : '#b98a5c', {lift:0, k:.6});
      c.save(); C.rrect(c, G.bx, G.by, G.bw, G.bh, 15); c.clip();
      c.fillStyle = win ? '#eef3f6' : '#8fc07a'; c.fillRect(G.bx, G.by, G.bw, G.bh); var pt = pattern(c, win ? 'pl_snow' : 'tx_grass', win ? 260 : 190); if(pt){ c.fillStyle = pt; c.fillRect(G.bx, G.by, G.bw, G.bh); }

      streets(c, u*.50, win ? 'rgba(70,90,130,.16)' : 'rgba(60,50,20,.18)'); streets(c, u*.43, win ? '#f7f9fc' : '#efe3cb'); streets(c, u*.36, '#6d6a72'); var ap = pattern(c, 'tx_asphalt', 150); if(ap) streets(c, u*.36, ap); streets(c, u*.36, 'rgba(178,170,190,.30)');
      streets(c, Math.max(1.6, u*.022), 'rgba(255,244,220,.82)', [u*.085, u*.062]);

      var a = u*.585, q = 0;
      for(j = 0; j < L.H - 1; j++) for(i = 0; i < L.W - 1; i++){ var x = G.ox + (i + .5)*u, y = G.oy + (j + .5)*u, v = look[q % 80], w2 = look[(q + 31) % 80]; q++;
        C.softRect(c, x - a/2 + 1, y - a/2 + 3, a, a, a*.12, .26); c.save(); c.translate(x, y); if(w2 > .5) c.scale(-1, 1);
        if(win){ var rf = img(v < .5 ? 'pl_houses' : 'pl_roofs'); if(rf && v < .8){ var ri = Math.floor(v*10) % 8; c.drawImage(rf, (ri % 4)*256, Math.floor(ri/4)*256, 256, 256, -a/2, -a/2, a, a); } c.restore(); if(v >= .8 || !rf){ sprite(c, img('map_pine_snow'), x, y + a*.46, a*.98); } }
        else { var ti = img(v < .66 ? 'mt_oldtown' : 'mt_park'); if(ti) c.drawImage(ti, -a/2, -a/2, a, a); c.restore(); }
      }

      var tree = img(win ? 'map_pine_snow' : sn === 'spring' ? 'fd_tree_sp' : sn === 'fall' ? 'fd_tree_fa' : 'fd_tree_su'), T = [];
      for(i = 0; i < L.W - 1; i++){ T.push([G.ox + (i + .5)*u, G.oy - u*.40]); T.push([G.ox + (i + .5)*u, G.oy + (L.H - 1)*u + u*.60]); } for(j = 0; j < L.H - 1; j++){ T.push([G.ox - u*.51, G.oy + (j + .5)*u + u*.2]); T.push([G.ox + (L.W - 1)*u + u*.51, G.oy + (j + .5)*u + u*.2]); }
      T.sort(function(p, r){ return p[1] - r[1]; }).forEach(function(p, z){ if(look[(z + 11) % 80] < .22) return; var h = u*(.40 + .10*look[(z + 5) % 80]); C.softShade(c, p[0] + h*.06, p[1] - h*.03, h*.32, h*.10, .26); sprite(c, tree, p[0], p[1], h, look[(z + 40) % 80] > .5); });

      Object.keys(L.work).forEach(function(e){ var h = e.charAt(0) === 'h', p = xy(+e.slice(1)), x = p.x + (h ? u/2 : 0), y = p.y + (h ? 0 : u/2), z = u*.42, im = img('mt_work'); C.softRect(c, x - z/2 + 1, y - z/2 + 3, z, z, z*.14, .3); if(im) c.drawImage(im, x - z/2, y - z/2, z, z); else { c.fillStyle = '#b0764a'; C.rrect(c, x - z/2, y - z/2, z, z, z*.14); c.fill(); }
        var ba = img('bs_barrier'); if(ba){ var bw = ba.naturalWidth/3, w9 = u*.36, h9 = w9*ba.naturalHeight/bw; C.softShade(c, x + 1, y + h9*.52, w9*.46, u*.035, .4); c.drawImage(ba, bw, 0, bw, ba.naturalHeight, x - w9/2, y - h9*.46, w9, h9); } });
      Object.keys(L.round).forEach(function(k){ island(c, +k); }); Object.keys(L.over).forEach(function(k){ deck(c, +k); }); Object.keys(L.tun).forEach(function(k){ mouth(c, +k); });
      Object.keys(L.post).forEach(function(k){ post(c, +k); }); if(L.link) rope(c); if(L.gate) button(c); if(L.parcel) Object.keys(L.parcel).forEach(function(i){ mat(c, L.parcel[i][1], +i); });
      Object.keys(L.lane).forEach(function(e){ lane(c, e); });
      Object.keys(L.way).forEach(function(e){ var h = e.charAt(0) === 'h', p = xy(+e.slice(1)); arrow(c, p.x + (h ? u/2 : 0), p.y + (h ? 0 : u/2), L.way[e], u*.17, '#f7f2e6', .95); });
      c.restore(); C.clayRim(c, G.bx, G.by, G.bw, G.bh, 15, win ? '#ffffff' : '#fff1d6', 3);
    }
    function arrow(c, x, y, d, r, col, al){
      var ap = arrowPic(col); if(ap){ var ah = r*2.5, aw = ah*ap.width/ap.height; c.save(); c.translate(x, y); c.rotate(d*Math.PI/2); c.globalAlpha *= al == null ? 1 : al; c.shadowColor = 'rgba(40,24,20,.45)'; c.shadowBlur = r*.4; c.shadowOffsetY = r*.2; c.drawImage(ap, -aw/2, -ah/2, aw, ah); c.restore(); return; }
      c.save(); c.translate(x, y); c.rotate(d*Math.PI/2); c.globalAlpha *= al == null ? 1 : al;
      var P = [[0, -r], [r*.82, -r*.08], [r*.34, -r*.08], [r*.34, r*.92], [-r*.34, r*.92], [-r*.34, -r*.08], [-r*.82, -r*.08]], go = function(){ c.beginPath(); P.forEach(function(p, i){ i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); };
      c.lineJoin = 'round'; c.save(); c.shadowColor = 'rgba(40,24,20,.42)'; c.shadowBlur = r*.35; c.shadowOffsetY = r*.16; c.fillStyle = c.strokeStyle = col; c.lineWidth = r*.26; go(); c.stroke(); c.fill(); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r*.08; go(); c.stroke(); c.restore();
    }
    function drawCone(c, k, d, ghost){
      var t = spot(k, d), p = S.pos[k] || (S.pos[k] = {x:t.x, y:t.y}), u = G.u, hop = S.hop[k], h = u*.80, up = 0, sq = 1; if(!ghost){ p.x += (t.x - p.x)*.25; p.y += (t.y - p.y)*.25; } else p = t;
      var stuck = L.fixed[k] != null && !ghost; if(stuck){ h = u*.74; sq = hop != null && hop < .5 ? 1 + .09*Math.sin(hop*38)*(1 - hop/.5) : 1 + .012*Math.sin(S.time*2.6 + k); }
      else if(hop != null && hop < .42){ up = Math.sin(Math.min(1, hop/.30)*Math.PI)*u*.16; sq = hop > .30 ? 1 - .10*Math.sin((hop - .30)/.12*Math.PI) : 1 + .05*Math.sin(hop/.30*Math.PI); } else sq = 1 + .012*Math.sin(S.time*2.6 + k);
      var ha = xy(k), pu = .5 + .5*Math.sin(S.time*4.2); arrow(c, ha.x + DX[d]*u*(.03 + .035*pu), ha.y + DY[d]*u*(.03 + .035*pu), d, u*.135, '#ff8a2a', ghost ? .6 : 1);
      var joy = S.go >= 0 && L.cars.every(function(q, i){ return routes[i].nodes.indexOf(k) < 0 || S.arr['n' + k + '_' + i] > .25; }), nm = joy ? 'tc_cheer_m' : stuck && (hop != null && hop < 1.1 || (S.time + k) % 5.2 < 1.3) ? 'tc_amazed' : d === 1 || d === 3 ? 'tc_point' : d === 0 ? 'tc_wave1' : (S.time + k) % 3.6 < .14 ? 'tc_rest_b' : 'tc_rest', im = img(nm); if(!im) return;
      if(stuck) cement(c, p.x, p.y, u);
      c.save(); if(ghost) c.globalAlpha = .55 + .15*pu; C.softShade(c, p.x + u*.03, p.y - u*.01, u*.24, u*.075, .34); c.translate(p.x, p.y - up); c.scale(1/Math.sqrt(sq), sq); if(!C.ticoneLoop(c, nm, 0, 0, h, S.time + k*.37, {left:d === 3 && !joy})) sprite(c, im, 0, 0, h, d === 3 && !joy); c.restore();
      if(stuck){ var lp = disc('g'), lw = u*.40; if(lp){ c.save(); c.beginPath(); c.rect(p.x - lw, p.y - u*.035, lw*2, u*.12); c.clip(); c.drawImage(lp, p.x - lw/2, p.y - u*.115, lw, u*.17); c.restore(); } }
    }
    function cement(c, x, y, u){
      var w = u*.52, h = u*.27, y0 = y - h*.66; C.softRect(c, x - w/2 + 1, y0 + 3, w, h, u*.05, .34); C.claySlab(c, x - w/2, y0, w, h, u*.05, '#b98a5c', {lift:0, k:.7}); C.claySlab(c, x - w/2 + u*.035, y0 + u*.03, w - u*.07, h - u*.06, u*.04, '#c3c0bd', {lift:0, k:.8});
    }

    function deckOf(k){ var p = xy(k), u = G.u; return [p.x - u*.36, p.y - u*.225, u*.72, u*.45]; }
    function deck(c, k){
      var q = deckOf(k), u = G.u, x = q[0], y = q[1], w = q[2], h = q[3], r = u*.05, i, ap = pattern(c, 'tx_asphalt', 150);
      C.softRect(c, x + u*.05, y - u*.05, w - u*.10, h + u*.16, r, .60); C.claySlab(c, x, y, w, h, r, '#b9b4bd', {lift:0, k:.6}); if(ap){ c.save(); c.globalAlpha = .34; c.fillStyle = ap; C.rrect(c, x, y + u*.05, w, h - u*.1, r*.5); c.fill(); c.restore(); }
      [x, x + w - u*.05].forEach(function(xx){ C.claySlab(c, xx, y + u*.06, u*.05, h - u*.12, u*.02, '#e2dccf', {lift:0, k:.7}); });
      c.save(); c.strokeStyle = 'rgba(255,248,228,.95)'; c.lineWidth = Math.max(1.8, u*.026); c.setLineDash([u*.085, u*.062]); c.beginPath(); c.moveTo(x + u*.08, y + h/2); c.lineTo(x + w - u*.08, y + h/2); c.stroke(); c.restore();
      [y - u*.035, y + h - u*.065].forEach(function(yy){ C.softRect(c, x, yy + 3, w, u*.10, u*.04, .42); C.claySlab(c, x - u*.01, yy, w + u*.02, u*.10, u*.042, '#5fa58a', {lift:0, k:.8}); for(i = 0; i < 5; i++){ var px = x + u*.05 + i*(w - u*.10)/4; C.claySlab(c, px - u*.042, yy - u*.022, u*.084, u*.144, u*.03, '#86c4aa', {lift:0, k:.7}); } });
    }
    function island(c, k){
      var p = xy(k), u = G.u, r = u*.29, ap = pattern(c, 'tx_asphalt', 150), win = C.season().id === 'winter', q;
      c.fillStyle = win ? '#f7f9fc' : '#efe3cb'; c.beginPath(); c.arc(p.x, p.y, r + u*.035, 0, 6.29); c.fill(); c.fillStyle = '#6d6a72'; c.beginPath(); c.arc(p.x, p.y, r, 0, 6.29); c.fill(); if(ap){ c.fillStyle = ap; c.fill(); } c.fillStyle = 'rgba(178,170,190,.30)'; c.fill();
      for(q = 0; q < 4; q++){ c.save(); c.translate(p.x, p.y); c.rotate(q*Math.PI/2); c.translate(u*.152, u*.152); c.rotate(Math.PI*.25); arrow(c, 0, 0, 0, u*.058, '#f7f2e6', .95); c.restore(); }
      var z = u*.27, dd = disc(win ? 'c' : 'l'); C.softShade(c, p.x + 1, p.y + z*.18, z*.54, z*.48, .38); if(dd) c.drawImage(dd, p.x - z/2, p.y - z/2, z, z); sprite(c, img(win ? 'map_pine_snow' : 'fd_pine'), p.x, p.y + u*.055, u*.26);
    }

    function lane(c, e){
      var h = e.charAt(0) === 'h', p = xy(+e.slice(1)), u = G.u, q; c.save(); c.translate(p.x + (h ? u/2 : 0), p.y + (h ? 0 : u/2)); if(h) c.rotate(Math.PI/2);
      c.fillStyle = 'rgba(196,84,64,.62)'; C.rrect(c, -u*.155, -u*.29, u*.31, u*.58, u*.04); c.fill(); c.strokeStyle = 'rgba(255,248,228,.9)'; c.lineWidth = Math.max(1.4, u*.018); c.stroke();
      for(q = -1; q < 2; q += 2){ c.save(); c.translate(0, q*u*.14); c.shadowColor = 'rgba(40,24,20,.4)'; c.shadowBlur = u*.03; c.shadowOffsetY = u*.012; c.fillStyle = '#fff8ea'; c.lineJoin = 'round'; c.strokeStyle = '#fff8ea'; c.lineWidth = u*.022; c.beginPath(); c.moveTo(0, -u*.085); c.lineTo(u*.05, 0); c.lineTo(0, u*.085); c.lineTo(-u*.05, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      c.restore();
    }
    function mid(e){ var h = e.charAt(0) === 'h', p = xy(+e.slice(1)); return {x:p.x + (h ? G.u/2 : 0), y:p.y + (h ? 0 : G.u/2), h:h}; }

    function post(c, k){
      var p = xy(k), u = G.u, dd = disc('c'), z = u*.66, by = {}, q; C.softShade(c, p.x + 1, p.y + z*.10, z*.52, z*.50, .34); if(dd) c.drawImage(dd, p.x - z/2, p.y - z/2, z, z);
      for(q in L.post[k]) (by[L.post[k][q]] = by[L.post[k][q]] || []).push(+q);
      Object.keys(by).forEach(function(d){ d = +d; by[d].forEach(function(i, j){ var o = (j - (by[d].length - 1)/2)*u*.17; arrow(c, p.x + DX[d]*u*.17 + (d % 2 ? 0 : o), p.y + DY[d]*u*.17 + (d % 2 ? o : 0), d, u*(by[d].length > 1 ? .105 : .135), C.COLORS[KOL[i]].c, 1); }); });
    }
    function rope(c){
      var a = xy(L.link[0]), b = xy(L.link[1]), u = G.u, mx = (a.x + b.x)/2 + (b.y - a.y)*.12, my = (a.y + b.y)/2 - (b.x - a.x)*.12 + u*.06, go = function(w, col, dash, oy){ c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.beginPath(); c.moveTo(a.x, a.y + oy); c.quadraticCurveTo(mx, my + oy, b.x, b.y + oy); c.stroke(); };
      c.save(); c.lineCap = 'round'; c.shadowColor = 'rgba(40,24,20,.45)'; c.shadowBlur = u*.06; c.shadowOffsetY = u*.04; go(u*.082, '#fff3dc', null, 0); c.shadowColor = 'transparent'; c.lineCap = 'butt'; go(u*.082, '#f0812f', [u*.075, u*.075], 0); go(u*.018, 'rgba(255,255,255,.5)', null, -u*.018); c.restore();
      [a, b].forEach(function(p){ var dd = disc('c'), z = u*.40; C.softShade(c, p.x + 1, p.y + z*.14, z*.52, z*.48, .32); if(dd) c.drawImage(dd, p.x - z/2, p.y - z/2, z, z); if(C.clayRing) C.clayRing(c, p.x, p.y, u*.17, '#f0812f', 1, 0); });
    }
    function button(c){ var m = mid(L.gate.at), u = G.u, z = u*.30, dd = disc('g'), d2 = disc(KOL[L.gate.by]); C.softShade(c, m.x + 1, m.y + z*.14, z*.54, z*.50, .34); if(dd) c.drawImage(dd, m.x - z/2, m.y - z/2, z, z); }
    function mat(c, e, i){ var m = mid(e), u = G.u, w = u*.36, h = u*.30, j; C.softRect(c, m.x - w/2 + 1, m.y - h/2 + 2, w, h, u*.04, .3); C.claySlab(c, m.x - w/2, m.y - h/2, w, h, u*.045, C.COLORS[KOL[i]].c, {lift:0, k:.7}); c.save(); c.strokeStyle = 'rgba(255,250,236,.9)'; c.lineWidth = u*.02; c.setLineDash([u*.05, u*.035]); C.rrect(c, m.x - w/2 + u*.045, m.y - h/2 + u*.045, w - u*.09, h - u*.09, u*.02); c.stroke(); c.restore(); }
    function planks(c, e){
      var m = mid(e), u = G.u, w = u*.40, g = S.arr['o' + e], f = g == null ? 0 : Math.min(1, g/.5), j; c.save(); c.translate(m.x, m.y); if(m.h) c.rotate(Math.PI/2);
      c.fillStyle = '#4b3a3a'; C.rrect(c, -w/2, -u*.20, w, u*.40, u*.05); c.fill(); c.fillStyle = 'rgba(20,12,18,.5)'; C.rrect(c, -w/2 + u*.02, -u*.18, w - u*.04, u*.13, u*.04); c.fill();
      for(j = 0; j < 4; j++){ var sh = S.go < 0 ? Math.sin(S.time*2.2 + j*1.7)*.018 : 0, z = 1 - f*(.55 + .1*j); if(z <= .05 || f >= 1) continue; c.save(); c.globalAlpha = 1 - f; c.translate((j % 2 ? 1 : -1)*u*.012, (j - 1.5)*u*.094 + f*u*.03); c.rotate(sh + f*(j % 2 ? .5 : -.4)); c.scale(z, z); C.softRect(c, -w/2 - u*.02, -u*.036, w + u*.04, u*.085, u*.02, .4); C.claySlab(c, -w/2 - u*.03, -u*.040, w + u*.06, u*.078, u*.02, ['#c08a56', '#b47c4a', '#c89662', '#ad7644'][j], {lift:0, k:.8}); c.fillStyle = 'rgba(70,40,20,.55)'; [-1, 1].forEach(function(q){ c.beginPath(); c.arc(q*w*.44, 0, u*.011, 0, 6.29); c.fill(); }); c.restore(); }
      c.restore();
    }
    function lowBridge(c, e){
      var m = mid(e), u = G.u, w = u*.56, h = u*.125, bump = S.time*9; var no = S.go < 0 && routes.some(function(r, i){ return r.why === 'low' && R.edge(L, r.nodes[r.nodes.length - 1], r.outs[r.outs.length - 1]) === e; }); c.save(); c.translate(m.x + (no ? Math.sin(bump*3)*u*.006 : 0), m.y); if(m.h) c.rotate(Math.PI/2);
      c.save(); c.translate(u*.02, u*.055); C.softRect(c, -w/2, -h/2, w, h, u*.03, .5); c.restore();
      C.claySlab(c, -w/2, -h/2, w, h, u*.035, '#f2c14e', {lift:0, k:.8}); c.save(); C.rrect(c, -w/2 + u*.07, -h/2 + u*.012, w - u*.14, h - u*.024, u*.02); c.clip(); c.fillStyle = '#4c4652'; for(var j = -4; j < 5; j++){ c.beginPath(); c.moveTo(j*u*.13, -h); c.lineTo(j*u*.13 + u*.06, -h); c.lineTo(j*u*.13 + u*.06 - h, h); c.lineTo(j*u*.13 - h, h); c.closePath(); c.fill(); } c.restore();
      c.fillStyle = 'rgba(255,255,255,.28)'; C.rrect(c, -w/2 + u*.03, -h/2 + u*.012, w - u*.06, u*.022, u*.01); c.fill();
      [-1, 1].forEach(function(q){ C.claySlab(c, q*w/2 - u*.045, -h*.68, u*.09, h*1.36, u*.03, '#a9a3b3', {lift:0, k:.9}); }); c.restore();
    }
    function gate(c){
      var m = mid(L.gate.e), u = G.u, open = routes[L.gate.by] && routes[L.gate.by].mine[L.gate.at] ? 1 : 0, w = u*.50, h = u*.085, j, col = C.COLORS[KOL[L.gate.by]].c; S.gate = S.gate == null ? open : S.gate + (open - S.gate)*.14; var a = -S.gate*1.25;
      c.save(); c.translate(m.x, m.y); if(m.h) c.rotate(Math.PI/2); c.translate(-w/2, 0); c.save(); c.rotate(a); c.save(); c.translate(u*.015, u*.04); C.softRect(c, 0, -h/2, w, h, u*.03, .42*(1 - S.gate*.4)); c.restore(); C.claySlab(c, 0, -h/2, w + u*.02, h, u*.035, '#fff6e6', {lift:0, k:.7});
      c.save(); C.rrect(c, 0, -h/2, w + u*.02, h, u*.035); c.clip(); c.globalAlpha = .92; c.fillStyle = col; for(j = 0; j < 4; j++) c.fillRect(u*.10 + j*u*.13, -h, u*.065, h*2); c.restore(); c.restore();
      var dd = disc(KOL[L.gate.by]), z = u*.19; C.softShade(c, 1, z*.16, z*.5, z*.46, .4); if(dd) c.drawImage(dd, -z/2, -z/2, z, z); c.restore();
      var b = mid(L.gate.at), d2 = disc(KOL[L.gate.by]), dn = S.arr.btn != null ? Math.max(.72, 1 - S.arr.btn*3) : open ? .84 : 1 + .06*Math.sin(S.time*4), z2 = u*.21*dn; if(d2) c.drawImage(d2, b.x - z2/2, b.y - z2/2 - u*.012*dn, z2, z2);
    }
    function parcel(c, i, at0){
      var im = img('mv_box'), u = G.u, a = S.arr['b' + i], b = S.arr['d' + i], m = b != null ? mid(L.parcel[i][1]) : a != null && at0 ? at0 : mid(L.parcel[i][0]), hh = u*.29, need = S.go < 0 && routes[i] && routes[i].why === 'parcel', up = b != null ? Math.max(0, 1 - b*4)*u*.10 : a != null ? u*.10 + Math.max(0, Math.sin(Math.min(1, a*3.4)*Math.PI))*u*.16 : need ? Math.abs(Math.sin(S.time*5))*u*.06 : Math.abs(Math.sin(S.time*2 + i))*u*.012;
      C.softShade(c, m.x + 1, m.y + hh*.36, hh*.46, hh*.18, .36); var dd = disc(KOL[i]), z = hh*1.15; if(dd && a == null){ c.save(); c.globalAlpha = .9; c.drawImage(dd, m.x - z/2, m.y - z*.06, z, z*.52); c.restore(); } sprite(c, im, m.x, m.y + hh*.44 - up, hh);
    }
    function noLeft(c, k, right){
      var p = xy(k), u = G.u, near = Object.keys(S.pos).some(function(q){ var o = S.pos[q]; return (S.cones[q] !== undefined || L.fixed[q] != null) && Math.abs(o.x - p.x - u*.27) < u*.34 && o.y > p.y - u*.42 && o.y - u*.8 < p.y - u*.1; }), x = p.x + (near ? -1 : 1)*u*.27, y = p.y - u*.24, r = u*.14, dd = disc('c'); C.softShade(c, x + 1, p.y - u*.06, u*.06, u*.03, .4); C.claySlab(c, x - u*.018, y, u*.036, u*.18, u*.016, '#8d8a93', {lift:0, k:.7});
      C.softShade(c, x + 1, y + r*.3, r*1.05, r, .34); if(dd) c.drawImage(dd, x - r, y - r, r*2, r*2);
      c.save(); c.translate(x, y); if(right) c.scale(-1, 1); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#4a4550'; c.lineWidth = r*.24; c.beginPath(); c.moveTo(r*.30, r*.50); c.lineTo(r*.30, -r*.02); c.quadraticCurveTo(r*.30, -r*.24, r*.06, -r*.24); c.lineTo(-r*.40, -r*.24); c.stroke(); c.beginPath(); c.moveTo(-r*.16, -r*.52); c.lineTo(-r*.46, -r*.24); c.lineTo(-r*.16, r*.04); c.stroke();
      c.strokeStyle = '#d9483b'; c.lineWidth = r*.20; c.beginPath(); c.arc(0, 0, r*.84, 0, 6.29); c.stroke(); c.beginPath(); c.moveTo(-r*.58, -r*.58); c.lineTo(r*.58, r*.58); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r*.06; c.beginPath(); c.arc(0, -r*.03, r*.86, 3.5, 5.9); c.stroke(); c.restore();
    }
    function mouth(c, k){ var p = xy(k); mouthAt(c, p.x, p.y, G.u*.285); }
    function load(c, w, h, i){
      var u = G.u, bw = w*1.02, bh = h*.60, y = h*.44 - bh; c.save(); c.translate(u*.03, u*.045); C.softRect(c, -bw/2, y, bw, bh, u*.03, .42); c.restore(); C.claySlab(c, -bw/2, y, bw, bh, u*.035, '#fff3dc', {lift:0, k:.9}); C.claySlab(c, -bw/2 + u*.028, y + u*.028, bw - u*.056, bh - u*.056, u*.022, C.COLORS[KOL[i]].c, {lift:0, k:.6});
    }
    function inTunnel(O, s){ return O.hide.reduce(function(m, h){ return Math.min(m, s > h[0] && s < h[1] ? 0 : Math.min(Math.abs(s - h[0]), Math.abs(s - h[1]))/(G.u*.24)); }, 1); }




    var GIFT = ['dp_cake', 'rk_stick', 'dp_flowers', 'dp_catfood', 'dp_poutine', 'dp_bagelbag', 'dp_toycar', 'dp_plant', 'dp_mittens', 'dp_umbrella', 'dp_honey', 'dp_toque'], WAIT = ['fd_p7', 'fd_p0', 'fd_p2', 'fd_p1', 'fd_p3', 'fd_p6'];
    function giftOf(i){ return GIFT[(n*5 + i*3 + 60) % GIFT.length]; }
    function trace(c, O, s0, s1){ var s, e, on = false; c.beginPath(); for(s = s0; s <= s1; s += G.u*.05){ if(O.hide.length && inTunnel(O, s) < .3){ on = false; continue; } e = at(O, s); if(on) c.lineTo(e.x, e.y); else { c.moveTo(e.x, e.y); on = true; } } e = at(O, s1); if(on) c.lineTo(e.x, e.y); }
    function ribbon(c, O, i){
      var u = G.u, a = u*.30, b = O.len - u*.02, col = C.COLORS[KOL[i]].c, po = S.pop['g' + i], f = S.ok[i] ? po == null ? 1 : Math.min(1, po/.55) : 0; if(b <= a) return; c.save(); c.lineCap = c.lineJoin = 'round';
      if(f < 1){ c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = u*.13; trace(c, O, a, b); c.stroke(); }
      if(f > 0){ var e = a + (b - a)*f; c.strokeStyle = 'rgba(30,20,30,.28)'; c.lineWidth = u*.19; c.save(); c.translate(1, 2.5); trace(c, O, a, e); c.stroke(); c.restore(); c.strokeStyle = '#fff8ea'; c.lineWidth = u*.185; trace(c, O, a, e); c.stroke(); c.strokeStyle = col; c.lineWidth = u*.13; trace(c, O, a, e); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = u*.035; c.translate(-u*.016, -u*.02); trace(c, O, a, e); c.stroke(); }
      c.restore(); }
    function wrongAt(c, O, i){
      if(S.ok[i] || S.tut === 1) return; var u = G.u, e = at(O, O.len + u*.02), z = u*.115*(1 + .07*Math.sin(S.time*4 + i)); C.softShade(c, e.x + 1.5, e.y + z*.35, z*1.05, z*.8, .34); C.clayBall(c, e.x, e.y, z, '#e2503f'); c.fillStyle = '#fff6e6'; C.rrect(c, e.x - z*.58, e.y - z*.19, z*1.16, z*.38, z*.17); c.fill(); }
    function waiting(c, i){
      var car = L.cars[i], g = goal(car), u = G.u, ok = S.ok[i], end = S.arr['c' + i], im = img(WAIT[(n + i*2 + 60) % WAIT.length]), sx = DX[car.gd] ? 0 : 1, sy = DX[car.gd] ? 1 : 0, sd = (sx ? g.x > G.W/2 : false) ? -1 : 1, x = g.x + sx*sd*u*.40, y = g.y + (sy ? u*.47 : u*.27); if(twin && i === 1) return;
      if(ok || S.go >= 0){ var gl = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, u*.52), al = .34 + .08*Math.sin(S.time*3 + i); gl.addColorStop(0, 'rgba(255,222,120,' + al.toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = gl; c.fillRect(g.x - u*.55, g.y - u*.55, u*1.1, u*1.1); }
      if(im){ var h = u*(im.height/im.width > 1.9 ? .43 : .37), w = h*im.width/im.height, hop = ok ? Math.abs(Math.sin(S.time*6 + i))*u*.055 : Math.max(0, Math.sin(S.time*1.6 + i*2) - .86)*u*.25; C.softShade(c, x + 1, y, w*.42, h*.06, .3); c.drawImage(im, x - w/2, y - h - hop, w, h); }
      if(end != null && end < 1.5){ var gi = img(giftOf(i)); if(gi){ var k = C.easeOutBack(C.clamp(end/.3, 0, 1)), gz = u*.42*k; c.save(); c.globalAlpha *= C.clamp((1.5 - end)*3, 0, 1); c.drawImage(gi, x - gz/2, y - h*1.05 - gz - end*u*.16, gz, gz*gi.height/gi.width); c.restore(); } } }
    function wish(c, i, O){
      if(S.tut === 1 || S.go >= 0 || !O) return; var po = S.pop['g' + i], a = Math.max(C.clamp((S.time - .5 - i*.3)*4, 0, 1)*C.clamp((6.2 - S.time)*3, 0, 1), po != null && S.ok[i] ? C.clamp(po*5, 0, 1)*C.clamp((1.6 - po)*4, 0, 1) : 0); if(a <= 0) return;
      var u = G.u, e = at(O, 0), im = img(giftOf(i)), car = L.cars[i], z = u*.50*C.easeOutBack(a), x = e.x + (DX[car.d] ? u*.02 : (e.x > G.W/2 ? -1 : 1)*u*.42), y = e.y - (DX[car.d] ? u*.47 : u*.06); x = C.clamp(x, z*.55 + 4, G.W - z*.55 - 4); if(!im) return;
      c.save(); c.globalAlpha *= Math.min(1, a*1.5); C.clayCard(c, x - z/2, y - z/2, z, z, {r:z*.42}); var w = z*.74, h = w*im.height/im.width; if(h > z*.78){ h = z*.78; w = h*im.width/im.height; } c.drawImage(im, x - w/2, y - h/2, w, h); c.restore(); }
    function draw(c){
      var u = G.u, t = S.time, k, q;
      if(S.go < 0) lines.forEach(function(O, i){ ribbon(c, O, i); }); L.cars.forEach(function(q, i){ waiting(c, i); });

      if(S.go < 0) for(k = 0; k < N; k++){ if(S.cones[k] !== undefined || R.special(L, k)) continue; var on = comes(k).length > 0 && ways(k).length > 0, p = xy(k), pu = .5 + .5*Math.sin(t*3 + k), dd = disc('c'), z = u*(on ? .23 + .03*pu : .11); if(dd){ c.save(); if(on) C.softShade(c, p.x + 1, p.y + z*.16, z*.5, z*.46, .3); c.globalAlpha = on ? .96 : .36; c.drawImage(dd, p.x - z/2, p.y - z/2, z, z); c.restore(); } }
      if(L.once) Object.keys(L.once).forEach(function(e){ planks(c, e); }); if(L.gate) gate(c);

      L.cars.forEach(function(car, i){
        if(twin && i === 1) return; var g = goal(car), po = S.pop['g' + i], s = po != null && po < .45 ? 1 + .22*Math.sin(po/.45*Math.PI) : S.ok[i] && (!twin || i || S.ok[1]) ? 1 + .03*Math.sin(t*5) : 1, z = u*.40*s, dd = disc(KOL[i]); var hp = housePic(KOL[i]); if(hp){ var hh = u*.56*s, hw = hh*hp.width/hp.height; C.softShade(c, g.x + 2, g.y + hh*.44, hw*.50, hh*.15, .42); c.drawImage(hp, g.x - hw/2, g.y - hh*.52, hw, hh); if(C.save.symbols) C.symbolMark(c, C.COLORS[KOL[i]].shape, g.x - hw*.17, g.y + hh*.02, hh*.10); return; }
        C.softShade(c, g.x + 1, g.y + z*.14, z*.52, z*.48, .30); if(dd) c.drawImage(dd, g.x - z/2, g.y - z/2, z, z);
        house(c, g.x, g.y - z*.01, z*.27); if(C.save.symbols) C.symbolMark(c, C.COLORS[KOL[i]].shape, g.x, g.y + z*.34, z*.10);
      });

      var decks = Object.keys(L.over).map(function(k){ return deckOf(+k); }), under = function(e){ return decks.some(function(q){ return e.x > q[0] && e.x < q[0] + q[2] && e.y > q[1] - 2 && e.y < q[1] + q[3] + 2 && Math.abs(Math.sin(e.a)) < .5; }); };
      if(S.go < 0) lines.forEach(function(O, i){ var gap = u*.168, r = u*(S.ok[i] ? .041 : .035), col = C.COLORS[KOL[i]], off = (t*u*.42) % gap; for(var s = u*.36 + off; s < O.len - u*.03; s += gap){ if(O.hide.length && inTunnel(O, s) < .45) continue; var e = at(O, s); if(under(e)) continue; var f = Math.min(1, (O.len - s)/(u*.2), (s - u*.36)/(u*.12) + .2); c.globalAlpha = Math.max(0, f)*.96; var pp = pearl(KOL[i]), pz = r*4.15; if(pp) c.drawImage(pp, e.x - pz*.49, e.y - pz*.46, pz, pz); else { c.fillStyle = col.c; c.beginPath(); c.arc(e.x, e.y, r*1.3, 0, 6.29); c.fill(); } } c.globalAlpha = 1; });

      var up = []; Object.keys(L.stops).forEach(function(e){ var h = e.charAt(0) === 'h', p = xy(+e.slice(1)), i = L.stops[e], got = S.arr['s' + e]; if(got != null && got > .5) return; up.push({y:p.y + (h ? -u*.13 : u*.62), f:function(){
        var x = p.x + (h ? u*.5 : -u*.26), y = p.y + (h ? -u*.13 : u*.62), im = img('pal_' + who[e]), j = got != null ? got/.5 : 0, need = routes[i] && routes[i].why === 'missed', hh = u*.62*(1 - j*.75), z = u*.30, dd = disc(KOL[i]); C.softShade(c, x, y, z*.55, z*.22, .26); if(dd && !j) c.drawImage(dd, x - z/2, y - z*.32, z, z*.62);
        if(im) sprite(c, im, x, y + u*.02 - Math.sin(j*Math.PI)*u*.3 - (need ? Math.abs(Math.sin(t*5))*u*.05 : 0), hh, false, 320*(j ? 2 : need ? 4 : (t + i) % 3 < 1.6 ? 1 : 0), 320); }}); });
      Object.keys(L.noright).forEach(function(k){ up.push({y:xy(+k).y - u*.07, f:function(){ noLeft(c, +k, true); }}); });
      Object.keys(L.noleft).forEach(function(k){ up.push({y:xy(+k).y - u*.07, f:function(){ noLeft(c, +k); }}); });
      Object.keys(L.fixed).forEach(function(k){ k = +k; up.push({y:spot(k, L.fixed[k]).y, f:function(){ drawCone(c, k, L.fixed[k]); }}); });
      S.order.forEach(function(k){ up.push({y:spot(k, S.cones[k]).y, f:function(){ drawCone(c, k, S.cones[k]); }}); });
      if(S.hint) up.push({y:spot(S.hint.k, S.hint.d).y, f:function(){ drawCone(c, S.hint.k, S.hint.d, true); }});

      var riding = {};
      L.cars.forEach(function(car, i){ var O = lines[i], s = 0, at0; if(!O) return; if(S.go >= 0) s = O.len*ease((S.go - i*.28)/dur(O)); if(car.bus) s = Math.max(s, G.u*.08); at0 = at(O, s); var a = S.go >= 0 && s > 0 ? at0.a : car.d*Math.PI/2, w = u*(car.bus ? .235 : car.tall ? .25 : .225), h = car.bus ? u*.60 : car.tall ? u*.52 : w*297/158, im = carPic(KOL[i], car.bus), wob = S.go < 0 ? Math.sin(t*9 + i)*u*.0022 : 0, end = S.arr['c' + i], sc = end != null ? Math.max(0, 1 - end/.35) : 1; sc *= inTunnel(O, s); if(sc <= .02) return;
        c.save(); if(decks.length && Math.abs(Math.sin(a)) < .5){ c.beginPath(); c.rect(0, 0, G.W, G.H); decks.forEach(function(q){ c.rect(q[0], q[1] - 1, q[2], q[3] + 2); }); c.clip('evenodd'); }
        c.translate(at0.x + wob, at0.y); c.rotate(a); c.scale(sc, sc); C.softRect(c, -w*.42 + 2, -h*.46 + 3, w*.84, h*.94, w*.3, .34); if(im) c.drawImage(im, -w/2, -h/2, w, h); if(car.tall && !car.bus) load(c, w, h, i); if(L.parcel && L.parcel[i] && S.arr['b' + i] != null && S.arr['d' + i] == null) riding[i] = {x:at0.x, y:at0.y}; if(C.save.symbols){ c.rotate(-a); C.symbolMark(c, C.COLORS[KOL[i]].shape, 0, 0, w*.2); } c.restore(); });
      Object.keys(L.low).forEach(function(e){ lowBridge(c, e); }); if(L.parcel) Object.keys(L.parcel).forEach(function(i){ parcel(c, +i, riding[i]); });
      if(S.go < 0) lines.forEach(function(O, i){ wrongAt(c, O, i); });
      up.sort(function(a, b){ return a.y - b.y; }).forEach(function(o){ o.f(); }); lines.forEach(function(O, i){ wish(c, i, O); });
      tray(c); if(S.tut === 1 && S.go < 0) lesson(c); held(c);
      S.floats.forEach(function(f){ c.globalAlpha = Math.min(1, (1.5 - f.t)*2.4); C.popText(c, f.txt, C.clamp(f.x, 110, G.W - 110), f.y - f.t*22, 17, {maxW:G.W - 40}); c.globalAlpha = 1; });
    }


    var WISH = 2.9, SHUT = 5.3;
    function step(){ return S.tut !== 1 || S.go >= 0 ? 0 : S.time < WISH ? 1 : S.time < SHUT ? 2 : 3; }
    function bubble(c, txt, cx, y, a, up){
      var w0, h0 = 46, x; c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.font = '800 18px "Poppins Text", sans-serif'; w0 = c.measureText(txt).width + 36; x = C.clamp(cx - w0/2, 14, G.W - 14 - w0); var y0 = up ? y - h0 - 9 : y + 9;
      if(!C.clayPlate(c, x, y0, w0, h0, {x:C.clamp(cx, x + 26, x + w0 - 26), up:up})){ C.softRect(c, x + 2, y0 + 5, w0 - 4, h0, 18, .4); c.save(); c.translate(cx, up ? y0 + h0 - 3 : y0 + 3); c.rotate(Math.PI/4); C.claySlab(c, -9, -9, 18, 18, 4, '#fff6e2', {lift:0, k:.5}); c.restore(); C.claySlab(c, x, y0, w0, h0, 18, '#fff6e2', {lift:0, k:.7}); }
      c.fillStyle = C.plateInk ? C.plateInk() : '#4a3428'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w0/2, y0 + h0/2 + 1); c.restore();
    }
    var veil = null;
    function lesson(c){
      var n = step(); if(!n) return; var u = G.u, t = S.time, car = L.cars[0], g = goal(car), a0 = xy(car.k), cx = a0.x - DX[car.d]*u*.60, cy = a0.y - DY[car.d]*u*.60, m = nextMove(), q = xy(m ? m[0].k : 0), we = Object.keys(L.work).filter(function(e){ return routes[0].nodes.length && R.edge(L, routes[0].nodes[routes[0].nodes.length - 1], routes[0].ins[routes[0].ins.length - 1]) === e; })[0], w = null, L0 = [];
      if(we){ var h = we.charAt(0) === 'h', p = xy(+we.slice(1)); w = {x:p.x + (h ? u/2 : 0), y:p.y + (h ? 0 : u/2)}; }
      if(n === 2 && !w){ S.time = SHUT; return; }
      if(n === 1) L0 = [[cx, cy, .42], [g.x, g.y, .40]]; else if(n === 2) L0 = [[w.x, w.y, .46], [cx, cy, .36]]; else L0 = [[q.x, q.y, .50], [G.W/2, G.ty, .50], [g.x, g.y, .36], [cx, cy, .34]];

      var key = n + '|' + G.W + '|' + G.H + '|' + G.u; if(!veil || veil.key !== key){ var v = document.createElement('canvas'), x = v.getContext('2d'), z = .5; v.width = Math.ceil(G.W*z); v.height = Math.ceil(G.H*z); x.scale(z, z); x.fillStyle = 'rgba(38,26,58,.60)'; x.fillRect(0, 0, G.W, G.H); x.globalCompositeOperation = 'destination-out';
        L0.forEach(function(o){ var r = o[2]*u, gr = x.createRadialGradient(o[0], o[1], r*.72, o[0], o[1], r*1.25); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(o[0], o[1], r*1.25, 0, 6.29); x.fill(); }); veil = {key:key, v:v, was:veil && veil.v, t:S.time}; }
      var f = Math.min(1, (S.time - veil.t)*3.2), in0 = Math.min(1, t*2.2); c.save(); if(veil.was && f < 1){ c.globalAlpha = in0*(1 - f); c.drawImage(veil.was, 0, 0, G.W, G.H); } c.globalAlpha = in0*(veil.was ? f : 1); c.drawImage(veil.v, 0, 0, G.W, G.H); c.restore();
      if(n === 1){ if(C.clayRing) C.clayRing(c, g.x, g.y, u*(.29 + .02*Math.sin(t*5)), '#ffb52e', Math.min(1, t*2), .4); bubble(c, C.t('cnWish'), cx, cy - u*.30, Math.min((t - .35)*4, (WISH - t)*5), true); }
      if(n === 2){ if(C.clayRing) C.clayRing(c, w.x, w.y, u*(.33 + .015*Math.sin(t*6)), '#ff7a59', Math.min(1, (t - WISH)*4), .4); bubble(c, C.t('cnShut'), w.x, w.y + u*.34, Math.min((t - WISH - .1)*4, (SHUT - t)*5), false); }
    }
    function dur(O){ return first ? Math.max(2.4, O.len/(G.u*1.15)) : Math.max(1.5, Math.min(4.6, O.len/(G.u*1.7))); }
    function ease(v){ v = Math.max(0, Math.min(1, v)); return v < .5 ? 2*v*v*.9 + v*.1 : 1 - (1 - v)*(1 - v)*2*.9 - (1 - v)*.1; }
    function house(c, x, y, r){ c.save(); c.translate(x, y); c.lineJoin = 'round'; c.shadowColor = 'rgba(60,30,10,.35)'; c.shadowBlur = r*.3; c.shadowOffsetY = r*.12; c.fillStyle = c.strokeStyle = '#fff8e8'; c.lineWidth = r*.22; c.beginPath(); c.moveTo(0, -r); c.lineTo(r, -r*.12); c.lineTo(r*.72, -r*.12); c.lineTo(r*.72, r*.82); c.lineTo(-r*.72, r*.82); c.lineTo(-r*.72, -r*.12); c.lineTo(-r, -r*.12); c.closePath(); c.stroke(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(120,72,40,.8)'; C.rrect(c, -r*.2, r*.18, r*.4, r*.66, r*.08); c.fill(); c.restore(); }
    function tray(c){
      var w = Math.max(120, L.K*46 + 30), x = G.W/2 - w/2 + (S.trayT > 0 ? Math.sin(S.trayT*50)*5 : 0), y = G.ty - 24, left = L.K - used(); C.softRect(c, x + 2, y + 4, w - 4, 48, 20, .24); if(!C.clayPill(c, x, y, w, 48, '#eadcc4', {lift:0})) C.claySlab(c, x, y, w, 48, 22, '#f3e3c6', {lift:0, k:.6});
      for(var i = 0; i < L.K; i++){ var cx = G.W/2 + (i - (L.K - 1)/2)*46 + (S.trayT > 0 ? Math.sin(S.trayT*50)*5 : 0); C.softShade(c, cx, y + 41, 15, 4, .22); if(i < left - (S.held && S.held.from == null ? 1 : 0)) { var bn = (S.time + i*1.3) % 4.1 < .14 ? 'tc_rest_b' : 'tc_rest', by = y + 42 - Math.abs(Math.sin(S.time*2 + i))*1.2; if(!C.ticoneLoop(c, bn, cx, by, 50, S.time + i*.5, null)) sprite(c, img(bn), cx, by, 50); } else { var dd = disc('c'); c.globalAlpha = .55; if(dd) c.drawImage(dd, cx - 11, y + 26, 22, 14); c.globalAlpha = 1; } }
    }
    function update(dt){
      S.time += dt; var k; for(k in S.hop) S.hop[k] += dt; for(k in S.pop) S.pop[k] += dt; for(k in S.arr) S.arr[k] += dt; if(S.trayT > 0) S.trayT -= dt; if(S.hint && (S.hint.t -= dt) <= 0) S.hint = null;
      for(var f = S.floats.length - 1; f >= 0; f--){ S.floats[f].t += dt; if(S.floats[f].t > 1.5) S.floats.splice(f, 1); }
      if(S.go >= 0 && !S.won){
        if(S.go === 0){ C.sfx.go(); C.haptic([12, 40, 12]); }
        S.go += dt; var all = true;
        lines.forEach(function(O, i){
          var v = (S.go - .35 - i*.28)/dur(O), s = O.len*ease((S.go - i*.28)/dur(O)), p = at(O, s), r = routes[i];
          r.nodes.forEach(function(k){ if((S.cones[k] !== undefined || L.fixed[k] != null) && S.arr['n' + k + '_' + i] == null){ var q = xy(k); if(Math.hypot(q.x - p.x, q.y - p.y) < G.u*.3){ S.arr['n' + k + '_' + i] = 0; S.hop[k] = 0; C.sfx.liftTone(); } } });
          Object.keys(r.got).forEach(function(e){ if(L.stops[e] === i && S.arr['s' + e] == null){ var h = e.charAt(0) === 'h', q = xy(+e.slice(1)); if(Math.hypot(q.x + (h ? G.u/2 : 0) - p.x, q.y + (h ? 0 : G.u/2) - p.y) < G.u*.22){ S.arr['s' + e] = 0; sound('happy', .5, 1.1, C.sfx.coin); C.fx.burst(p.x, p.y - G.u*.2, 4, 'stars'); } } });
          var by = function(e){ var m = mid(e); return Math.hypot(m.x - p.x, m.y - p.y) < G.u*.16; };
          if(L.once) Object.keys(L.once).forEach(function(e){ if(r.mine[e] && S.arr['q' + e] == null && by(e)) S.arr['q' + e] = 0; if(S.arr['q' + e] > .3 && S.arr['o' + e] == null && r.mine[e] && !by(e)){ S.arr['o' + e] = 0; sound('board_fall', .5, 1.1, C.sfx.drop); C.haptic(16); var om = mid(e); C.fx.burst(om.x, om.y, 5, 'mix'); } });
          if(L.gate && L.gate.by === i && S.arr.btn == null && by(L.gate.at)){ S.arr.btn = 0; sound('ding', .5, 1.1, C.sfx.coin); C.haptic(12); }
          if(L.parcel && L.parcel[i]){ if(S.arr['b' + i] == null){ if(by(L.parcel[i][0])){ S.arr['b' + i] = 0; sound('clay_pick', .7, 1.1, C.sfx.lift); C.haptic(12); } } else if(S.arr['d' + i] == null && by(L.parcel[i][1])){ S.arr['d' + i] = 0; sound('clay_drop', .8, 1, C.sfx.drop); C.haptic(18); C.fx.burst(p.x, p.y - G.u*.1, 6, 'stars'); } }
          if((S.go - i*.28)/dur(O) >= 1){ if(S.arr['c' + i] == null){ S.arr['c' + i] = 0; S.pop['g' + i] = 0; C.sfx.coin(); sound('doorbell', .38, 1 + i*.06); C.haptic(18); var g = goal(L.cars[i]); C.fx.burst(g.x, g.y, 9, 'mix'); } } else all = false;
        });
        if(all && first && !S.thx){ S.thx = 1; var gh = goal(L.cars[0]); S.floats.push({x:G.W/2, y:gh.y + G.u*.52, t:-.7, txt:C.t('cnThanks')}); }
        if(all && S.arr['c' + (L.cars.length - 1)] > (first ? 1.35 : 1.05)){ S.won = true; var st = first || S.moves <= L.K + (L.K > 2 ? 2 : 1) ? 3 : S.moves <= 2*L.K + 3 ? 2 : 1; var pay = 10 + (st === 3 ? 10 : 0); if(api.coins) api.coins(pay, true); inst.status = 'won'; inst.result = {stars:st, coins:pay};
          api.refresh(); }
      }
    }
    var press = null;
    function hit(x, y){
      var b = null, bd = G.u*.52, k; S.order.forEach(function(q){ var p = S.pos[q]; if(p){ var d = Math.hypot(p.x - x, p.y - G.u*.32 - y); if(d < G.u*.30 && d < bd){ bd = d; b = q; } } }); if(b != null) return b;
      for(k = 0; k < N; k++){ var p = xy(k), d = Math.hypot(p.x - x, p.y - y); if(d < bd){ bd = d; b = k; } } return b;
    }
    function slot(i){ return {x:G.W/2 + (i - (L.K - 1)/2)*46, y:G.ty}; }
    function near(x, y){ var b = null, bd = G.u*.62, q; for(q = 0; q < N; q++){ var p = xy(q), d = Math.hypot(p.x - x, p.y - y); if(d < bd){ bd = d; b = q; } } return b; }
    function held(c){
      var h = S.held; if(!h) return; var u = G.u, k = near(h.x, h.y - LIFT), hh = Math.max(56, u*.86), sw = Math.sin(S.time*7)*.05 + C.clamp((h.x - h.px)*.012, -.22, .22); h.px += (h.x - h.px)*.25;
      if(k != null && !R.special(L, k)){ var p = xy(k); if(C.clayRing) C.clayRing(c, p.x, p.y, u*.33, '#6fd694', 1, S.time*.5); }
      C.softShade(c, h.x + 5, h.y - LIFT + hh*.18, u*.20, u*.06, .30); c.save(); c.translate(h.x, h.y - LIFT - hh*.62); c.rotate(sw); if(!C.ticoneLoop(c, 'tc_wave1', 0, hh*.80, hh, S.time, null)) sprite(c, img('tc_wave1'), 0, hh*.80, hh); c.restore();
    }
    var LIFT = 26;
    function pointer(type, x, y){
      S.quiet = S.time;
      if(type === 'down' && !S.over && step() && step() < 3){ S.time = step() === 1 ? WISH : SHUT; press = null; return; }
      if(type === 'down' && !S.over && Math.abs(y - G.ty) < 40 && Math.abs(x - G.W/2) < Math.max(70, L.K*23 + 24)){ if(used() < L.K){ S.held = {x:x, y:y, px:x, sx:x, sy:y, from:null}; C.sfx.lift(); C.haptic(8); } press = null; return; }
      if(S.held && type === 'move'){ S.held.x = x; S.held.y = y; return; }
      if(S.held && type === 'up'){
        var H = S.held, to = near(x, y - LIFT); if(to == null) to = near(x, y); S.held = null; press = null; if(Math.hypot(x - H.sx, y - H.sy) < 14) return;
        if(H.from != null){ if(to === H.from || to == null){ if(to == null) set(H.from, null); return; } if(S.cones[to] !== undefined || R.special(L, to)){ C.sfx.bumpTone(); return; } set(H.from, null); }
        if(to != null){ if(S.cones[to] === undefined) touch(to); } else if(S.tut === 1) touch(null); return;
      }
      if(press && type === 'move' && press.k != null && S.cones[press.k] !== undefined && S.tut !== 1 && !S.over && Math.hypot(x - press.x, y - press.y) > G.u*.62){ S.held = {x:x, y:y, px:x, sx:press.x, sy:press.y, from:press.k}; press = null; C.sfx.lift(); return; }
      if(type === 'down'){ press = {x:x, y:y, k:hit(x, y)}; return; } if(type !== 'up' || !press) return;
      var dx = x - press.x, dy = y - press.y, k = press.k; press = null; if(k == null && S.tut !== 1) return;
      if(Math.hypot(dx, dy) > Math.max(20, G.u*.3)) touch(k, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); else touch(k);
    }

    function nextMove(){
      if(S.over) return null; var on = [], k, best = null; routes.forEach(function(r){ r.nodes.forEach(function(q){ if(on.indexOf(q) < 0) on.push(q); }); });
      for(k in S.cones) if(L.sol[k] == null && (used() >= L.K || comes(+k).length)) return [{k:+k, off:1}];
      on.concat(Object.keys(L.sol).map(Number)).forEach(function(q){ if(best == null && L.sol[q] != null && S.cones[q] !== L.sol[q]) best = q; });
      return best == null ? null : [{k:best, d:L.sol[best]}];
    }
    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.down = function(){}; inst.pointer = pointer;
    inst.booster = function(id){ if(id !== 'hint' || S.over) return false; var m = nextMove(); if(!m) return false; if(!api.spend(C.COST.hint)) return false; if(m[0].off) S.hop[m[0].k] = 0; else S.hint = {k:m[0].k, d:m[0].d, t:6}; C.sfx.lift(); api.refresh(); return true; };
    inst.boosterState = function(){ return {disabled:S.over, on:!!S.hint, cost:C.COST.hint}; };
    inst.hud = function(){ return {main:String(L.K - used()), sub:C.t(L.K - used() === 1 ? 'cnLeft1' : 'cnLeft')}; };
    inst.progress = function(){ return S.go >= 0 ? 1 : S.ok.filter(Boolean).length/L.cars.length*.8 + .2*used()/L.K; };
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return L.K; }; inst.busy = function(){ return S.go >= 0; };
    inst.state = S; inst.__level = L; inst.__cell = xy; inst.__touch = touch; inst.__ways = ways; inst.focus = function(){ return null; };
    inst.nextMove = nextMove; inst.where = function(m){ return xy(m.k); };
    inst.spot = function(id){
      var u = G.u, node = function(k){ var p = xy(+k); return {x:p.x, y:p.y, r:u*.46}; }, st = function(e){ var h = e.charAt(0) === 'h', p = xy(+e.slice(1)); return {x:p.x + (h ? u/2 : 0), y:p.y + (h ? 0 : u/2), r:u*.36}; }, keys = function(o, f){ return Object.keys(o).map(f); };
      if(id === 'cn_two'){ var a = []; L.cars.forEach(function(q){ var p = xy(q.k), g = goal(q); a.push({x:p.x - DX[q.d]*u*.6, y:p.y - DY[q.d]*u*.6, r:u*.40}, {x:g.x, y:g.y, r:u*.38}); }); return a; }
      return id === 'cn_lift' ? keys(L.stops, st) : id === 'cn_way' ? keys(L.way, st) : id === 'cn_lane' ? keys(L.lane, st) : id === 'cn_fixed' ? keys(L.fixed, node) : id === 'cn_round' ? keys(L.round, node) : id === 'cn_over' ? keys(L.over, node) : id === 'cn_noleft' ? keys(L.noleft, node) : id === 'cn_tun' ? keys(L.tun, node) : id === 'cn_noright' ? keys(L.noright, node) : id === 'cn_post' ? keys(L.post, node) : id === 'cn_once' ? keys(L.once, st) : id === 'cn_link' ? L.link.map(node) : id === 'cn_gate' ? [st(L.gate.at), st(L.gate.e)] :
        id === 'cn_parcel' ? L.parcel[Object.keys(L.parcel)[0]].map(st) : id === 'cn_low' ? L.cars.filter(function(q){ return q.tall; }).map(function(q){ var p = xy(q.k); return {x:p.x - DX[q.d]*u*.6, y:p.y - DY[q.d]*u*.6, r:u*.42}; }).concat(keys(L.low, st)) : id === 'cn_twin' ? L.cars.slice(0, 2).map(function(q){ var p = xy(q.k); return {x:p.x - DX[q.d]*u*.6, y:p.y - DY[q.d]*u*.6, r:u*.40}; }).concat([{x:goal(L.cars[0]).x, y:goal(L.cars[0]).y, r:u*.38}]) : null;
    };
    inst.coachNow = function(){ return !S.over && !S.held && (S.tut === 1 ? S.time > SHUT : n === 0 && S.time - S.quiet > 2.2); };
    inst.coachMove = function(){ var m = nextMove(); if(!m) return null; var p = xy(m[0].k);
      if(S.cones[m[0].k] === undefined && used() < L.K && (S.tut === 1 || n === 0)){ var t0 = slot(used()); return {kind:'drag', x:t0.x, y:t0.y, x2:p.x, y2:p.y, r:31, r2:G.u*.33, trail:0, carry:function(c, x, y, a){ var h = Math.max(54, G.u*.78); C.softShade(c, x + 4, y + h*.30, h*.26, h*.08, .3*a); c.save(); c.globalAlpha *= Math.max(0, a); sprite(c, img('tc_wave1'), x, y + h*.32, h); c.restore(); }, by:p.y - G.u*.80, text:C.t('coCone')}; } return {kind:'tap', x:p.x, y:p.y, r:G.u*.33, by:p.y - G.u*.80, text:C.t(S.cones[m[0].k] !== undefined ? 'coConeTurn' : S.tut ? 'coCone' : 'coConeIdle')}; };
    if(api.firstTime) S.tut = 1;
    return inst;
  }
  window.ConeArt = {carPic:carPic, housePic:housePic, disc:disc, pearl:pearl, arrowPic:arrowPic, pattern:pattern, mouthAt:mouthAt, preload:preload};
  window.Games = window.Games || {};
  window.Games.cone = {
    voice:{liftTone:['toot', 0.34], go:['car_go', 1.00]},
    mouth:mouthAt, warm:preload, id:'cone', titleKey:'gameCone', boosters:['hint'], ambience:'amb_street', sounds:['cone_set', 'cone_up', 'turn', 'doorbell', 'happy', 'board_fall', 'ding', 'clay_pick', 'clay_drop'], generate:function(n){ return R.generate(n); }, create:create};
})();
