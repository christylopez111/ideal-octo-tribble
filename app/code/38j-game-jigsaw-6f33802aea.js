



(function(){
  'use strict';
  var C = window.Core;
  function lang(){ return C.save.lang === 'fr' ? 'fr' : 'en'; }
  function T(k){ return C.t(k); }

  var PZ = [
    {id:'lookout', img:'jgs_lookout', at:1, en:'The lookout at sunset', fr:'Le belvédère au coucher du soleil'},
    {id:'oldmtl', img:'chap_oldmtl', at:1, en:'Old Montréal', fr:'Vieux-Montréal'},
    {id:'tale1', img:'tale_o1', at:5, en:'The keepers, part 1', fr:'Les gardiens, partie 1'},
    {id:'stairs', img:'jgs_stairs', at:10, en:'Spiral staircases', fr:'Les escaliers en colimaçon'},
    {id:'bagel', img:'film_1', fy:0.6, at:20, en:'Bagels from the wood oven', fr:'Bagels du four à bois'},
    {id:'marketday', img:'jgs_marketday', at:30, en:'Market morning', fr:'Matin au marché'},
    {id:'plateau', img:'chap_plateau', at:40, en:'The Plateau', fr:'Le Plateau'},
    {id:'tale2', img:'tale_o2', at:55, en:'The keepers, part 2', fr:'Les gardiens, partie 2'},
    {id:'fireworks', img:'jgs_fireworks', at:70, en:'Fireworks over the bridge', fr:'Feux d’artifice sur le pont'},
    {id:'taffy', img:'film_2', fy:0.52, at:85, en:'Maple taffy on snow', fr:'Tire d’érable sur la neige'},
    {id:'royal', img:'chap_royal', at:100, en:'Mount Royal', fr:'Mont Royal'},
    {id:'canalsummer', img:'jgs_canalsummer', at:115, en:'Summer on the canal', fr:'L’été au canal'},
    {id:'tale3', img:'tale_o3', at:130, en:'The keepers, part 3', fr:'Les gardiens, partie 3'},
    {id:'poutine', img:'film_3', fy:0.47, at:150, en:'Poutine', fr:'Poutine'},
    {id:'dome', img:'jgs_dome', at:170, en:'The glass dome in autumn', fr:'Le dôme en automne'},
    {id:'port', img:'chap_port', at:190, en:'The Old Port', fr:'Le Vieux-Port'},
    {id:'tale4', img:'tale_o4', at:210, en:'The keepers, part 4', fr:'Les gardiens, partie 4'},
    {id:'skating', img:'jgs_skating', at:230, en:'Skating by the big wheel', fr:'Patin près de la grande roue'},
    {id:'smoked', img:'film_4', fy:0.47, at:250, en:'Smoked meat on rye', fr:'Smoked meat sur pain de seigle'},
    {id:'market', img:'chap_market', at:275, en:'Market day', fr:'Jour de marché'},
    {id:'lanterns', img:'jgs_lanterns', at:300, en:'Lantern street', fr:'La rue des lanternes'},
    {id:'shack', img:'film_5', fy:0.52, at:325, en:'Sugar shack breakfast', fr:'Repas de cabane à sucre'},
    {id:'islands', img:'chap_islands', at:350, en:'The islands', fr:'Les îles'},
    {id:'sugarwoods', img:'jgs_sugarwoods', at:380, en:'Sugar shack in the woods', fr:'La cabane dans l’érablière'},
    {id:'cafe', img:'film_6', fy:0.55, at:410, en:'Café au lait on the terrace', fr:'Café au lait en terrasse'},
    {id:'fest', img:'chap_fest', at:440, en:'Festival night', fr:'Soir de festival'},
    {id:'stacked', img:'jgs_stacked', at:470, en:'The stacked houses', fr:'Les maisons empilées'},
    {id:'lachine', img:'chap_lachine', at:500, en:'Lachine Canal', fr:'Canal de Lachine'},
    {id:'snowday', img:'jgs_snowday', at:540, en:'Snow day', fr:'Lendemain de tempête'},
    {id:'mileend', img:'chap_mileend', at:580, en:'Mile End', fr:'Mile End'},
    {id:'parkmusic', img:'jgs_parkmusic', at:620, en:'Music in the park', fr:'Musique au parc'},
    {id:'xmas', img:'chap_xmas', at:660, en:'Holiday lights', fr:'Lumières des fêtes'}
  ];
  var SIZES = [[3, 4], [4, 5], [5, 7]], PAY = [10, 20, 35], AGAIN = 3, GHOST = [0.22, 0.12, 0];
  function rng(seed){ var a = seed >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
  function generate(pi, o){ o = o || {}; return {pi:pi, pz:PZ[pi], size:o.size || 0, seed:o.seed || 1, turn:o.turn != null ? !!o.turn : !!jig().turn}; }
  function srcRect(im, pz){
    var w = im.width, h = Math.min(im.height, w*4/3), y = Math.max(0, Math.min(im.height - h, im.height*(pz.fy == null ? 0.5 : pz.fy) - h/2));
    if(h < w*4/3){ w = h*3/4; }
    return {x:(im.width - w)/2, y:y, w:w, h:h};
  }

  function edges(cols, rows, R){
    var t = 0.1, j = 0.04, H = [], V = [], r, c;
    function one(){
      var f = R() < 0.5 ? 1 : -1, a = (R()*2 - 1)*j, b = (R()*2 - 1)*j, cc = (R()*2 - 1)*j, d = (R()*2 - 1)*j, e = (R()*2 - 1)*j;
      return [[0, 0], [0.2, a], [0.5 + b + d, -t + cc], [0.5 - t + b, t + cc], [0.5 - 2*t + b - d, 3*t + cc], [0.5 + 2*t + b - d, 3*t + cc],
              [0.5 + t + b, t + cc], [0.5 + b + d, -t + cc], [0.8, e], [1, 0]].map(function(p){ return [p[0], p[1]*f]; });
    }
    for(r = 0; r <= rows; r++){ H[r] = []; for(c = 0; c < cols; c++) H[r][c] = (r === 0 || r === rows) ? null : one(); }
    for(c = 0; c <= cols; c++){ V[c] = []; for(r = 0; r < rows; r++) V[c][r] = (c === 0 || c === cols) ? null : one(); }
    return {H:H, V:V};
  }
  function trace(x, E, r, c, cw, ch, ox, oy){
    function P(px, py){ return [ox + (px - c)*cw, oy + (py - r)*ch]; }
    function seg(pts, rev){
      var q = rev ? pts.slice().reverse() : pts;
      for(var i = 1; i < 10; i += 3){ var a = P(q[i][0], q[i][1]), b = P(q[i + 1][0], q[i + 1][1]), d = P(q[i + 2][0], q[i + 2][1]); x.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
    }
    function hp(rr, cc){ var e = E.H[rr][cc]; return e ? e.map(function(p){ return [cc + p[0], rr + p[1]]; }) : null; }
    function vp(cc, rr){ var e = E.V[cc][rr]; return e ? e.map(function(p){ return [cc + p[1], rr + p[0]]; }) : null; }
    var p = P(c, r), e; x.beginPath(); x.moveTo(p[0], p[1]);
    e = hp(r, c); if(e) seg(e, false); else { p = P(c + 1, r); x.lineTo(p[0], p[1]); }
    e = vp(c + 1, r); if(e) seg(e, false); else { p = P(c + 1, r + 1); x.lineTo(p[0], p[1]); }
    e = hp(r + 1, c); if(e) seg(e, true); else { p = P(c, r + 1); x.lineTo(p[0], p[1]); }
    e = vp(c, r); if(e) seg(e, true); else { p = P(c, r); x.lineTo(p[0], p[1]); }
    x.closePath();
  }


  function nine(c, im, x, y, w, h, t){
    var W = im.width, H = im.height, cs = Math.round(W*0.126), k = t/cs, ew = (W - 2*cs)*k, eh = (H - 2*cs)*k, i, n;
    c.drawImage(im, cs, cs, W - 2*cs, H - 2*cs, x + t - 1, y + t - 1, w - 2*t + 2, h - 2*t + 2);
    function run(hz, sx, sy, sw, sh, dx, dy, len){
      var step = hz ? ew : eh; n = Math.ceil(len/step);
      c.save(); c.beginPath(); if(hz) c.rect(dx, dy, len, t); else c.rect(dx, dy, t, len); c.clip();
      for(i = 0; i < n; i++){
        c.save();
        if(hz){ c.translate(dx + i*step + (i % 2 ? step : 0), dy); if(i % 2) c.scale(-1, 1); c.drawImage(im, sx, sy, sw, sh, 0, 0, step + 0.6, t); }
        else { c.translate(dx, dy + i*step + (i % 2 ? step : 0)); if(i % 2) c.scale(1, -1); c.drawImage(im, sx, sy, sw, sh, 0, 0, t, step + 0.6); }
        c.restore();
      }
      c.restore();
    }
    run(true, cs, 0, W - 2*cs, cs, x + t, y, w - 2*t); run(true, cs, H - cs, W - 2*cs, cs, x + t, y + h - t, w - 2*t);
    run(false, 0, cs, cs, H - 2*cs, x, y + t, h - 2*t); run(false, W - cs, cs, cs, H - 2*cs, x + w - t, y + t, h - 2*t);
    c.drawImage(im, 0, 0, cs, cs, x, y, t, t); c.drawImage(im, W - cs, 0, cs, cs, x + w - t, y, t, t);
    c.drawImage(im, 0, H - cs, cs, cs, x, y + h - t, t, t); c.drawImage(im, W - cs, H - cs, cs, cs, x + w - t, y + h - t, t, t);
  }
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function create(level, n, api){
    var pz = level.pz, cols = SIZES[level.size][0], rows = SIZES[level.size][1], N = cols*rows, R = rng(level.seed*7919 + 13);
    var E = edges(cols, rows, R), G = null;
    var S = {im:null, src:null, q:Math.min(window.devicePixelRatio || 1, 3), pieces:[], order:[], placed:0, time:0, phase:'load', pt:0, tx:0, txGoal:null, tv:0,
             drag:null, press:null, hint:null, combo:0, lastPlace:-99, edgesDone:false, winT:-1, board:null, blur:null, fly:0, earned:0, moves:0, misses:0, built:false};
    var inst = {status:'play', result:null, lose:null, tip:null, boosters:['hint', 'magnet'], subtitle:pz[lang()], showHud:true, clayLight:false};
    for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++) S.pieces.push({r:r, c:c, i:r*cols + c, st:'home', x:0, y:0, s:1, rot:0, q:0, qa:0, qt:0, delay:0, cv:null, edge:r === 0 || c === 0 || r === rows - 1 || c === cols - 1});
    (function(){ var o = S.pieces.map(function(p){ return p.i; }); for(var k = o.length - 1; k > 0; k--){ var m = Math.floor(R()*(k + 1)), t = o[k]; o[k] = o[m]; o[m] = t; } S.shuffled = o; })();
    var TURN = !!level.turn, QT = 1.5707963267948966;
    if(!C.save.seenTut.jigsaw) inst.tip = T('jgTip'); else if(TURN && !C.save.seenTut.jigTurn) inst.tip = T('jgTurnTip');

    function upright(p){ p.q = 0; p.qt = Math.ceil((p.qa - 0.01)/(QT*4))*QT*4; }
    function turn(p){ p.q = (p.q + 1) % 4; p.qt += QT; sound('clay_pick', 0.5, 1.25 + p.q*0.06, C.sfx.tap); C.haptic(5); if(!C.save.seenTut.jigTurn){ C.save.seenTut.jigTurn = 1; C.persist(); api.tip(null); } }

    function home(p){ return {x:G.bx + (p.c + 0.5)*G.cw, y:G.by + (p.r + 0.5)*G.ch}; }
    function slot(k){ var col = Math.floor(k/2), row = k % 2; return {x:G.tray.x + 18 + col*G.ws + G.ws/2 - S.tx, y:G.tray.y + 13 + row*G.hs + G.hs/2}; }
    function maxT(){ return Math.max(0, Math.ceil(S.order.length/2)*G.ws + 36 - G.tray.w); }
    function layout(g){
      G = g; var W = G.W, H = G.H;
      G.top = 18 + (C.cutTop || 0); G.bot = 14;
      var avail = H - G.top - G.bot - 12, th = Math.max(96, Math.min(132, avail*0.2)), bh = avail - th - 26, bw = bh*3/4;
      if(bw > W - 40){ bw = W - 40; bh = bw*4/3; th = Math.min(184, avail - 26 - bh); }
      G.bw = bw; G.bh = bh; G.bx = (W - bw)/2; G.by = G.top + 12 + (avail - th - 26 - bh)/2;
      G.cw = bw/cols; G.ch = bh/rows;
      G.tray = {x:8, y:H - G.bot - th - 2, w:W - 16, h:th};
      G.hs = (th - 26)/2; G.ts = Math.min(0.66, G.hs/(G.ch*1.5), 78/(G.cw*1.5)); G.ws = G.cw*1.5*G.ts + 6;
      S.built = false; S.tx = Math.min(S.tx, maxT());
      if(S.im) build();
    }


    function buildPiece(p){
      var q = S.q, mx = G.cw*0.36, my = G.ch*0.36, w = G.cw + 2*mx, h = G.ch + 2*my;
      var cv = p.cv || (p.cv = document.createElement('canvas')); cv.width = Math.ceil(w*q); cv.height = Math.ceil(h*q);
      var x = cv.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h);
      trace(x, E, p.r, p.c, G.cw, G.ch, mx, my);
      x.save(); x.clip();
      x.drawImage(S.im, S.src.x, S.src.y, S.src.w, S.src.h, mx - p.c*G.cw, my - p.r*G.ch, G.bw, G.bh);
      var bv = Math.max(1.1, Math.min(2, G.cw*0.022)); x.lineJoin = 'round'; x.lineWidth = bv*1.7;
      x.save(); x.translate(bv, bv); trace(x, E, p.r, p.c, G.cw, G.ch, mx, my); x.strokeStyle = 'rgba(255,255,255,.5)'; x.stroke(); x.restore();
      x.save(); x.translate(-bv, -bv); trace(x, E, p.r, p.c, G.cw, G.ch, mx, my); x.strokeStyle = 'rgba(40,20,10,.4)'; x.stroke(); x.restore();
      x.restore();
      trace(x, E, p.r, p.c, G.cw, G.ch, mx, my); x.strokeStyle = 'rgba(50,28,14,.55)'; x.lineWidth = 0.8; x.stroke();
      p.mx = mx; p.my = my; p.w = w; p.h = h;
    }
    function build(){
      S.src = srcRect(S.im, pz);
      S.pieces.forEach(buildPiece);
      var q = S.q, b = S.board || (S.board = document.createElement('canvas')); b.width = Math.ceil(G.bw*q); b.height = Math.ceil(G.bh*q);
      var x = b.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, G.bw, G.bh);
      S.pieces.forEach(function(p){ if(p.st === 'placed') stamp(p); });
      if(!S.blur){ S.blur = document.createElement('canvas'); S.blur.width = 30; S.blur.height = 54; var bx = S.blur.getContext('2d'), k = Math.max(30/S.src.w, 54/S.src.h); bx.drawImage(S.im, S.src.x, S.src.y, S.src.w, S.src.h, (30 - S.src.w*k)/2, (54 - S.src.h*k)/2, S.src.w*k, S.src.h*k); }
      S.pieces.forEach(function(p){ if(p.st === 'home' || p.st === 'placed'){ var h = home(p); p.x = h.x; p.y = h.y; p.s = 1; } });
      S.built = true; if(api.repaint) api.repaint();
    }
    function stamp(p){ var x = S.board.getContext('2d'); x.drawImage(p.cv, p.c*G.cw - p.mx, p.r*G.ch - p.my, p.w, p.h); }
    function paintStatic(c){
      var W = G.W, H = G.H;
      c.fillStyle = '#3a2c34'; c.fillRect(0, 0, W, H);
      if(S.blur){ c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(S.blur, -W*0.06, -H*0.06, W*1.12, H*1.12); c.restore(); }
      c.fillStyle = 'rgba(38,24,30,.5)'; c.fillRect(0, 0, W, H);
      var vg = c.createRadialGradient(W/2, H*0.45, H*0.2, W/2, H*0.45, H*0.75); vg.addColorStop(0, 'rgba(20,10,14,0)'); vg.addColorStop(1, 'rgba(20,10,14,.45)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);

      var te = C.uiImg('jg_tray'), tim = te && te.img !== undefined ? te.img : te, FT = 20;
      if(tim){
        c.save(); c.shadowColor = 'rgba(15,6,10,.55)'; c.shadowBlur = 22; c.shadowOffsetY = 9; c.fillStyle = '#c98f55'; rr(c, G.bx - 14, G.by - 14, G.bw + 28, G.bh + 28, 12); c.fill(); c.restore();
        nine(c, tim, G.bx - 16, G.by - 16, G.bw + 32, G.bh + 32, FT);
        c.fillStyle = 'rgba(30,18,16,.28)'; c.fillRect(G.bx, G.by, G.bw, G.bh);
      } else {
        c.save(); c.shadowColor = 'rgba(15,6,10,.55)'; c.shadowBlur = 22; c.shadowOffsetY = 9;
        var fg = c.createLinearGradient(0, G.by - 12, 0, G.by + G.bh + 12); fg.addColorStop(0, '#fff3de'); fg.addColorStop(1, '#ecd2ae'); c.fillStyle = fg;
        rr(c, G.bx - 11, G.by - 11, G.bw + 22, G.bh + 22, 18); c.fill(); c.restore();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; rr(c, G.bx - 10, G.by - 10, G.bw + 20, G.bh + 20, 17); c.stroke();
        c.fillStyle = '#2f232b'; rr(c, G.bx - 2, G.by - 2, G.bw + 4, G.bh + 4, 5); c.fill();
      }
      if(S.im && GHOST[level.size]){ c.save(); c.globalAlpha = GHOST[level.size]; c.drawImage(S.im, S.src.x, S.src.y, S.src.w, S.src.h, G.bx, G.by, G.bw, G.bh); c.restore(); }
      c.save(); c.beginPath(); c.rect(G.bx, G.by, G.bw, G.bh); c.clip(); c.strokeStyle = 'rgba(255,240,220,' + (level.size === 2 ? 0.1 : 0.07) + ')'; c.lineWidth = 1;
      S.pieces.forEach(function(p){ if((p.r + p.c) % 2 === 0){ trace(c, E, p.r, p.c, G.cw, G.ch, G.bx + p.c*G.cw, G.by + p.r*G.ch); c.stroke(); } }); c.restore();
      var ig = c.createLinearGradient(0, G.by, 0, G.by + 16); ig.addColorStop(0, 'rgba(10,4,8,.45)'); ig.addColorStop(1, 'rgba(10,4,8,0)'); c.fillStyle = ig; c.fillRect(G.bx, G.by, G.bw, 16);

      var t = G.tray;
      if(tim){
        c.save(); c.shadowColor = 'rgba(15,6,10,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#c98f55'; rr(c, t.x + 2, t.y + 2, t.w - 4, t.h - 4, 12); c.fill(); c.restore();
        nine(c, tim, t.x, t.y, t.w, t.h, FT);
      } else {
        c.save(); c.shadowColor = 'rgba(15,6,10,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
        var tg = c.createLinearGradient(0, t.y, 0, t.y + t.h); tg.addColorStop(0, '#f6e4c6'); tg.addColorStop(1, '#e2c49a'); c.fillStyle = tg; rr(c, t.x, t.y, t.w, t.h, 20); c.fill(); c.restore();
        c.fillStyle = 'rgba(92,58,32,.2)'; rr(c, t.x + 5, t.y + 5, t.w - 10, t.h - 10, 15); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.5; rr(c, t.x + 1, t.y + 1, t.w - 2, t.h - 2, 19); c.stroke();
      }
    }
    function sound(n, v, rate, fb){ if(!(C.snd && C.snd(n, v, rate)) && fb) fb(); }

    function toTray(p, at){
      p.st = 'tray'; var k = at == null ? S.order.length : Math.max(0, Math.min(S.order.length, at)); S.order.splice(k, 0, p.i); p.slotWas = k;
    }
    function place(p, slow){
      var k = S.order.indexOf(p.i); if(k >= 0) S.order.splice(k, 1);
      upright(p); p.st = 'fly'; p.ft = 0; p.fd = slow ? 0.42 : 0.11; p.fx0 = p.x; p.fy0 = p.y; p.fs0 = p.s; S.fly++;
      if(S.hint && S.hint.p === p) S.hint = null;
    }
    function landed(p){
      p.st = 'placed'; S.fly--; var h = home(p); p.x = h.x; p.y = h.y; p.s = 1; stamp(p); S.placed++;
      S.combo = (S.time - S.lastPlace < 5) ? S.combo + 1 : 1; S.lastPlace = S.time;
      sound('clay_drop', 0.7, 1 + Math.min(S.combo, 9)*0.05, C.sfx.drop || C.sfx.tap); C.haptic(S.combo >= 3 ? [8, 20, 10] : 8);
      if(C.fx && C.fx.burst) C.fx.burst(h.x, h.y, S.combo >= 3 ? 7 : 4, 'stars');
      if(C.fx && C.fx.praise && S.placed < N){ if(S.combo === 4) C.fx.praise('bravo', G.W/2, G.by + G.bh*0.3, {w:Math.min(170, G.W*0.44)}); else if(S.combo === 8) C.fx.praise('super', G.W/2, G.by + G.bh*0.3, {w:Math.min(170, G.W*0.44)}); else if(S.combo === 12) C.fx.praise('wow', G.W/2, G.by + G.bh*0.3, {w:Math.min(170, G.W*0.44)}); }
      if(!C.save.seenTut.jigsaw){ C.save.seenTut.jigsaw = 1; C.persist(); api.tip(null); }
      if(!S.edgesDone && N > 12 && S.placed < N && S.pieces.every(function(q){ return !q.edge || q.st === 'placed'; })){
        S.edgesDone = true; S.frameT = 1.2; api.toast(T('jgEdges')); api.coins(5); S.earned += 5; if(C.sfx.star) C.sfx.star(1);
      }
      if(S.placed === N){ S.winT = 0; S.frameT = 2; sound('crate_done', 0.8, 1, C.sfx.coin); C.haptic([20, 40, 30]); if(C.fx && C.fx.burst){ C.fx.burst(G.W/2, G.by + G.bh*0.4, 26, 'confetti'); C.fx.burst(G.bx + G.bw*0.2, G.by + G.bh*0.7, 10, 'stars'); C.fx.burst(G.bx + G.bw*0.8, G.by + G.bh*0.7, 10, 'stars'); } }
      api.refresh();
    }
    function update(dt){
      if(S.phase === 'gone') return;
      S.time += dt;
      if(!S.im){ S.im = C.uiImg(pz.img); if(S.im && S.im.img !== undefined) S.im = S.im.img; if(S.im && G) build(); if(!S.im) return; }
      if(!S.built && G) build();
      if(!S.trayIn){ var tq = C.uiImg('jg_tray'); if(tq && (tq.img || tq.width)){ S.trayIn = true; if(api.repaint) api.repaint(); } }
      if(S.phase === 'load'){ S.phase = 'show'; S.pt = 0; }
      if(S.phase === 'show'){
        S.pt += dt;
        if(S.pt > 1.15 && !(api.cardUp && api.cardUp())){
          S.phase = 'play'; S.shuffled.forEach(function(i, k){ var p = S.pieces[i]; p.st = 'tray'; p.delay = 0.05 + k*(N > 20 ? 0.016 : 0.03); p.rot = (R() - 0.5)*0.5; if(TURN){ p.q = R() < 0.2 ? 0 : 1 + Math.floor(R()*3); p.qt = p.q*QT; } S.order.push(i); });
          sound('board_fall', 0.5, 1.1, C.sfx.whoosh); if(api.shake) api.shake(0.18); if(api.repaint) api.repaint();
        }
        return;
      }

      if(!S.press || S.press.mode !== 'scroll'){
        if(S.txGoal != null){ S.tx += (S.txGoal - S.tx)*Math.min(1, dt*9); if(Math.abs(S.txGoal - S.tx) < 1) S.txGoal = null; }
        else if(Math.abs(S.tv) > 4){ S.tx += S.tv*dt; S.tv *= Math.pow(0.04, dt); }
        var mt = maxT(); if(S.tx < 0){ S.tx += (0 - S.tx)*Math.min(1, dt*14); S.tv = 0; } else if(S.tx > mt){ S.tx += (mt - S.tx)*Math.min(1, dt*14); S.tv = 0; }
      }
      if(S.press && !S.press.mode && S.press.p && S.time - S.press.t0 > 0.16) pick(S.press.p, S.press.x, S.press.y);
      S.pieces.forEach(function(p){
        if(p.qa !== p.qt){ p.qa += (p.qt - p.qa)*Math.min(1, dt*(p.st === 'fly' ? 22 : 13)); if(Math.abs(p.qt - p.qa) < 0.004) p.qa = p.qt; }
        if(p.st === 'tray'){
          if(p.delay > 0){ p.delay -= dt; return; }
          var k = S.order.indexOf(p.i), t = slot(k), e = Math.min(1, dt*11);
          p.x += (t.x - p.x)*e; p.y += (t.y - p.y)*e; p.s += (G.ts - p.s)*e; p.rot += (0 - p.rot)*Math.min(1, dt*6);
        } else if(p.st === 'drag'){
          var d = S.drag, lift = Math.min(1, (S.time - d.t0)/0.12)*Math.min(64, G.ch*0.85 + 14), e2 = Math.min(1, dt*26);
          p.x += (d.x - p.x)*e2; p.y += (d.y - lift - p.y)*e2; p.s += (1.06 - p.s)*Math.min(1, dt*16);
        } else if(p.st === 'fly'){
          p.ft += dt; var u = Math.min(1, p.ft/p.fd), v = 1 - Math.pow(1 - u, 3), h = home(p);
          p.x = p.fx0 + (h.x - p.fx0)*v; p.y = p.fy0 + (h.y - p.fy0)*v - Math.sin(u*Math.PI)*(p.fd > 0.2 ? 26 : 0); p.s = p.fs0 + (1 - p.fs0)*v;
          if(u >= 1) landed(p);
        }
      });
      if(!S.tipGone && inst.tip){ S.tipT = (S.tipT || 0) + dt; if(S.tipT > 3.5) tipOff(); }
      if(S.hint){ S.hint.t -= dt; if(S.hint.t <= 0 || S.hint.p.st === 'placed'){ S.hint = null; api.refresh(); } }
      if(S.frameT > 0) S.frameT -= dt;
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > 2.1 && inst.status === 'play'){
          var first = TURN ? !doneBit(pz.id, level.size + 3) : !doneBit(pz.id, level.size), coins = Math.round((first ? PAY[level.size] : AGAIN)*(TURN ? 1.5 : 1));
          inst.status = 'won'; inst.result = {stars:level.size + 1, coins:coins + S.earned, first:first, time:Math.round(S.time), pieces:N, turn:TURN}; api.refresh();
        }
      }
    }
    function near(p){ var h = home(p), dx = p.x - h.x, dy = p.y - h.y; return Math.sqrt(dx*dx + dy*dy) < Math.max(22, Math.min(G.cw, G.ch)*0.44); }
    function pick(p, x, y){
      var k = S.order.indexOf(p.i); if(k < 0) return; S.order.splice(k, 1); p.slotWas = k;
      p.st = 'drag'; S.drag = {p:p, x:x, y:y, t0:S.time}; S.press = {mode:'drag'}; S.tv = 0; S.moves++;
      sound('clay_pick', 0.6, 1, C.sfx.tap); C.haptic(6);
    }
    function trayHit(px, py){
      var t = G.tray; if(px < t.x || px > t.x + t.w || py < t.y - 6 || py > t.y + t.h + 6) return null;
      var col = Math.floor((px - t.x - 18 + S.tx)/G.ws), row = py < t.y + 13 + G.hs ? 0 : 1, k = col*2 + row;
      return {k:k, p:k >= 0 && k < S.order.length ? S.pieces[S.order[k]] : null};
    }

    function tipOff(){ if(inst.tip && !S.tipGone){ S.tipGone = true; api.tip(null); } }
    function pointer(kind, px, py){
      if(S.phase !== 'play' || S.winT >= 0) return;
      if(kind === 'down') tipOff();
      if(kind === 'down'){
        S.press = null; var h = trayHit(px, py);
        if(!h) return;
        S.txGoal = null;
        if(h.p && h.p.delay <= 0 && maxT() < 2 && !TURN){ pick(h.p, px, py); return; }
        S.press = {p:h.p && h.p.delay <= 0 ? h.p : null, x:px, y:py, x0:px, y0:py, t0:S.time, mode:null, lx:px, lt:S.time}; S.tv = 0;
      } else if(kind === 'move'){
        if(S.drag){ S.drag.x = px; S.drag.y = py; return; }
        var pr = S.press; if(!pr) return;
        if(!pr.mode){
          var dx = px - pr.x0, dy = py - pr.y0;
          if(pr.p && (dy < -7 || (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)))) { pick(pr.p, px, py); return; }
          if(Math.abs(dx) > 8) pr.mode = 'scroll';
        }
        if(pr.mode === 'scroll'){
          var now = S.time, ddx = px - pr.x; S.tx -= ddx; if(now > pr.lt){ S.tv = S.tv*0.5 - (px - pr.lx)/Math.max(0.008, now - pr.lt)*0.5; pr.lx = px; pr.lt = now; }
          if(pr.p && py < G.tray.y - 14){ pick(pr.p, px, py); return; }
        }
        pr.x = px; pr.y = py;
      } else if(kind === 'up'){
        if(S.drag){
          var p = S.drag.p; S.drag = null; S.press = null;
          if(near(p) && p.q === 0){ place(p, false); return; }
          if(near(p)){ toTray(p, p.slotWas); S.combo = 0; api.toast(T('jgTurnTip')); sound('thud', 0.3, 1.4, C.sfx.bumpSoft); C.haptic(4); return; }
          var h2 = trayHit(px, py), back = h2 ? h2.k : p.slotWas, onBoard = py < G.tray.y - 10;
          toTray(p, back);
          if(onBoard){ S.combo = 0; S.misses++; sound('thud', 0.35, 1.2, C.sfx.bumpSoft); C.haptic(4); }
          return;
        }
        if(S.press && S.press.mode === 'scroll'){ var mt = maxT(); if(S.tx < 0 || S.tx > mt) S.tv = 0; }
        else if(TURN && S.press && !S.press.mode && S.press.p && S.press.p.st === 'tray') turn(S.press.p);
        S.press = null;
      }
    }
    function drawPiece(c, p, glow){
      var w = p.w*p.s, h = p.h*p.s;
      c.save(); c.translate(p.x, p.y); if(p.rot || p.qa) c.rotate(p.rot + p.qa);
      if(glow){ c.shadowColor = glow; c.shadowBlur = 16; }
      c.drawImage(p.cv, -w/2, -h/2, w, h); c.restore();
    }
    function draw(c){
      if(!S.built) return;
      if(S.phase === 'show' || S.phase === 'load'){
        var z = 1 + Math.sin(Math.min(1, S.pt/1.15)*Math.PI)*0.012;
        c.save(); c.translate(G.bx + G.bw/2, G.by + G.bh/2); c.scale(z, z); c.drawImage(S.im, S.src.x, S.src.y, S.src.w, S.src.h, -G.bw/2, -G.bh/2, G.bw, G.bh); c.restore();
        return;
      }
      c.drawImage(S.board, G.bx, G.by, G.bw, G.bh);
      if(S.frameT > 0){ c.save(); c.globalAlpha = Math.min(1, S.frameT)*0.9; c.strokeStyle = '#ffd35a'; c.lineWidth = 4; c.shadowColor = '#ffd35a'; c.shadowBlur = 14; rr(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, 12); c.stroke(); c.restore(); }
      var t = S.time, hp = S.hint ? S.hint.p : (S.drag && near(S.drag.p) ? S.drag.p : null);
      if(hp){
        c.save(); c.globalAlpha = S.hint ? 0.55 + 0.35*Math.sin(t*7) : 0.8; trace(c, E, hp.r, hp.c, G.cw, G.ch, G.bx + hp.c*G.cw, G.by + hp.r*G.ch);
        c.fillStyle = 'rgba(255,220,110,.3)'; c.fill(); c.strokeStyle = '#ffe07a'; c.lineWidth = 2.5; c.shadowColor = '#ffd35a'; c.shadowBlur = 12; c.stroke(); c.restore();
      }

      var tr = G.tray; c.save(); c.beginPath(); c.rect(tr.x + 15, 0, tr.w - 30, tr.y + tr.h - 3); c.clip();
      for(var k = 0; k < S.order.length; k++){
        var p = S.pieces[S.order[k]]; if(p.delay > 0) continue;
        if(p.x < -G.ws || p.x > G.W + G.ws) continue;
        if(S.hint && S.hint.p === p){ var s0 = p.s; p.s = s0*(1 + 0.1*Math.sin(t*7)); drawPiece(c, p, '#ffd35a'); p.s = s0; } else drawPiece(c, p, null);
      }
      c.restore();
      S.pieces.forEach(function(p){ if(p.st === 'tray' && p.delay > 0){ var h = home(p); p.x = h.x; p.y = h.y; p.s = 1; c.drawImage(p.cv, p.x - p.w/2, p.y - p.h/2, p.w, p.h); } });
      S.pieces.forEach(function(p){ if(p.st === 'fly') drawPiece(c, p, null); });
      if(S.drag){ var d = S.drag.p; c.save(); c.shadowColor = 'rgba(15,6,10,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 9; if(C.lean) C.lean(c, 'jg', d.x, d.y, .8); c.translate(d.x, d.y); if(d.qa) c.rotate(d.qa); c.drawImage(d.cv, -d.w*d.s/2, -d.h*d.s/2, d.w*d.s, d.h*d.s); c.restore(); }

      var mt = maxT(); if(mt > 2){ var a1 = Math.min(1, S.tx/30), a2 = Math.min(1, (mt - S.tx)/30); fade(c, tr.x + 15, tr.y + 15, 26, tr.h - 30, a1, true); fade(c, tr.x + tr.w - 41, tr.y + 15, 26, tr.h - 30, a2, false); }
      if(S.winT >= 0){
        var a = Math.min(1, S.winT/0.6), bz = 1 + Math.sin(Math.min(1, S.winT/0.5)*Math.PI)*0.025;
        c.save(); c.translate(G.bx + G.bw/2, G.by + G.bh/2); c.scale(bz, bz); c.globalAlpha = a; c.drawImage(S.im, S.src.x, S.src.y, S.src.w, S.src.h, -G.bw/2, -G.bh/2, G.bw, G.bh); c.restore();
        var u = (S.winT - 0.35)/0.9; if(u > 0 && u < 1){ c.save(); c.beginPath(); c.rect(G.bx, G.by, G.bw, G.bh); c.clip(); var gx = G.bx - G.bw*0.6 + u*G.bw*2.2, sg = c.createLinearGradient(gx - 70, 0, gx + 70, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.transform(1, 0, -0.35, 1, G.bh*0.2, 0); c.fillStyle = sg; c.fillRect(G.bx - G.bw, G.by, G.bw*3, G.bh); c.restore(); }
      }
    }
    function fade(c, x, y, w, h, a, left){ if(a <= 0.02) return; var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(left ? 0 : 1, 'rgba(30,16,10,' + (0.5*a) + ')'); g.addColorStop(left ? 1 : 0, 'rgba(30,16,10,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
    function hint(){
      if(S.phase !== 'play' || S.winT >= 0 || !S.order.length || S.hint) return false;
      if(!api.spend(C.COST.hint)) return false;

      var vis = S.order.filter(function(i, k){ var s = slot(k); return s.x > G.tray.x + G.ws*0.5 && s.x < G.tray.x + G.tray.w - G.ws*0.5; });
      var pool = vis.length ? vis : S.order, p = S.pieces[pool[Math.floor(R()*pool.length)]];
      S.hint = {p:p, t:6}; if(p.q) upright(p);
      if(!vis.length){ var k = S.order.indexOf(p.i); S.txGoal = Math.max(0, Math.min(maxT(), Math.floor(k/2)*G.ws + G.ws/2 + 18 - G.tray.w/2)); }
      if(C.sfx.star) C.sfx.star(0); api.refresh(); return true;
    }
    function magnet(){
      if(S.phase !== 'play' || S.winT >= 0 || !S.order.length) return false;
      if(!api.spend(C.COST.magnet)) return false;
      var n3 = Math.min(3, S.order.length), ids = S.order.slice(0, n3);
      ids.forEach(function(i, k){ var p = S.pieces[i]; setTimeout(function(){ if(p.st === 'tray' && inst.status === 'play') place(p, true); }, k*170); });
      sound('ui_whoosh', 0.4, 1.2, C.sfx.whoosh); api.refresh(); return true;
    }
    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.pointer = pointer;
    inst.booster = function(id){ return id === 'hint' ? hint() : id === 'magnet' ? magnet() : false; };
    inst.boosterState = function(id){
      var off = S.phase !== 'play' || S.winT >= 0 || !S.order.length;
      if(id === 'hint') return {disabled:off, on:!!S.hint, cost:C.COST.hint};
      if(id === 'magnet') return {disabled:off || S.fly > 0, on:false, cost:C.COST.magnet};
      return {disabled:true, on:false, cost:0};
    };
    inst.hud = function(){ return {main:S.placed + '/' + N, sub:T('jgPieces')}; };
    inst.dispose = function(){ S.pieces.forEach(function(p){ if(p.cv){ p.cv.width = p.cv.height = 0; p.cv = null; } }); if(S.board){ S.board.width = S.board.height = 0; S.board = null; } S.built = false; S.im = null; S.phase = 'gone'; };
    inst.dbg = function(){ return S; };
    inst.turn = function(i){ var p = S.pieces[i]; if(p && p.st === 'tray') turn(p); return p ? p.q : -1; };
    inst.where = function(i){ var p = S.pieces[i], h = home(p); return {x:p.x, y:p.y, hx:h.x, hy:h.y, st:p.st}; };
    return inst;
  }


  var api = null;
  function jig(){ var j = C.save.jig; if(!j || typeof j !== 'object') j = C.save.jig = {s:{}, seen:0}; if(!j.s) j.s = {}; return j; }
  function doneBit(id, size){ return !!((jig().s[id] || 0) >> size & 1); }
  function starsOf(id){ var b = jig().s[id] || 0; return (b & 1) + (b >> 1 & 1) + (b >> 2 & 1); }
  function isOpen(i){ return (C.save.reached || 1) >= PZ[i].at; }
  function openCount(){ var n = 0; PZ.forEach(function(p, i){ if(isOpen(i)) n++; }); return n; }
  function starTotal(){ var n = 0; PZ.forEach(function(p){ n += starsOf(p.id); }); return n; }
  function hasNew(){ return openCount() > (jig().seen || 0); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function stars3(n){ var h = '<span class="jg-st">'; for(var k = 0; k < 3; k++) h += '<i' + (k < n ? ' class="on"' : '') + '></i>'; return h + '</span>'; }
  function gallery(){
    var L = lang(), j = jig(), seen = j.seen || 0, k = 0;
    var h = '<h2>' + T('jgTitle') + '</h2><p class="small jg-sub">' + T('jgSub').replace('{n}', starTotal()).replace('{m}', PZ.length*3) + '</p><div class="jg-g">';
    PZ.forEach(function(p, i){
      var o = isOpen(i); if(o) k++;
      h += '<button type="button" class="jg-t' + (o ? '' : ' lock') + (o && seen > 0 && k > seen ? ' new' : '') + '" data-i="' + i + '" aria-label="' + esc(p[L]) + '"><i style="background-image:url(assets/ui/jg_' + p.id + '.webp)"></i>' +
           (o ? stars3(starsOf(p.id)) : '<span class="jg-lk"><u></u><b>' + T('level') + ' ' + p.at + '</b></span>') + '</button>';
    });
    h += '</div><div class="stack"><button class="btn alt" id="jgFree">' + T('jgFree') + '</button><button class="btn alt" id="jgBack">' + T('back') + '</button></div>';
    api.open(h); document.querySelector('#overlay .card').classList.add('jgcard');
    j.seen = openCount(); C.persist(); if(api.homeRefresh) api.homeRefresh();
    Array.prototype.forEach.call(document.querySelectorAll('#overlay .jg-t'), function(b){
      b.onclick = function(){ var i = +b.dataset.i; if(!isOpen(i)){ api.toast(T('jgLocked').replace('{n}', PZ[i].at)); return; } pickSize(i); };
    });
    document.getElementById('jgFree').onclick = function(){ api.close(); api.free(); };
    document.getElementById('jgBack').onclick = function(){ api.close(); };
  }
  function pickSize(i){
    var p = PZ[i], L = lang();
    var h = '<h2>' + esc(p[L]) + '</h2><div class="jg-pic"><i style="background-image:url(assets/ui/jg_' + p.id + '.webp)"></i></div><div class="stack jg-sizes">';
    SIZES.forEach(function(s, k){
      var d = doneBit(p.id, k);
      h += '<button class="btn' + (k ? ' alt' : '') + ' jg-sz" data-k="' + k + '"><span class="jg-st"><i' + (d ? ' class="on"' : '') + '></i></span><b>' + T('jgN').replace('{n}', s[0]*s[1]) + '</b><span class="jg-pay"><i class="coin sm"></i><em data-k="' + k + '"></em></span></button>';
    });
    h += '<div class="jg-turn"><span><b>' + T('jgTurn') + '</b><small>' + T('jgTurnSub') + '</small></span><button class="switch" role="switch" id="jgTurn" aria-checked="' + !!jig().turn + '" aria-label="' + T('jgTurn') + '"></button></div>';
    h += '<button class="btn alt" id="jgBack2">' + T('back') + '</button></div>';
    api.open(h); document.querySelector('#overlay .card').classList.add('jgcard');
    Array.prototype.forEach.call(document.querySelectorAll('#overlay .jg-sz'), function(b){ b.onclick = function(){ api.close(); api.start(i, +b.dataset.k); }; });
    document.getElementById('jgBack2').onclick = function(){ gallery(); };
    function pays(){ var t = !!jig().turn; Array.prototype.forEach.call(document.querySelectorAll('#overlay .jg-pay em'), function(e){ var k = +e.dataset.k, d = doneBit(p.id, t ? k + 3 : k); e.textContent = Math.round((d ? AGAIN : PAY[k])*(t ? 1.5 : 1)); }); }
    var sw = document.getElementById('jgTurn'); sw.onclick = function(){ var j = jig(); j.turn = j.turn ? 0 : 1; sw.setAttribute('aria-checked', !!j.turn); C.persist(); if(C.sfx.tap) C.sfx.tap(); pays(); };
    pays();
  }
  function win(cur, res){
    var p = PZ[cur.pi], L = lang(), j = jig(); res = res || {stars:1, coins:0};
    j.s[p.id] = (j.s[p.id] || 0) | (1 << cur.size) | (res.turn ? 8 << cur.size : 0);
    api.addCoins(res.coins || 0); C.persist(); if(C.sfx.win) C.sfx.win(); C.haptic([20, 40, 30]);
    var next = cur.size < 2 ? cur.size + 1 : -1, share = C.canShare && C.canShare();
    var mm = Math.floor((res.time || 0)/60), ss = (res.time || 0) % 60;
    var h = '<h2>' + T('jgDone') + '</h2><div class="jg-pic done"><i style="background-image:url(assets/ui/jg_' + p.id + '.webp)"></i></div>' +
      '<p class="jg-name"><b>' + esc(p[L]) + '</b><span class="small">' + T('jgN').replace('{n}', res.pieces || 0) + ' · ' + mm + ':' + (ss < 10 ? '0' : '') + ss + '</span></p>' + api.starRow(starsOf(p.id)) +
      '<div class="earn"><i class="coin"></i>+' + (res.coins || 0) + ' <span class="small">' + T('earned') + '</span></div><div class="stack">' +
      (next >= 0 ? '<button class="btn" id="jgNext">' + T('jgNext').replace('{n}', SIZES[next][0]*SIZES[next][1]) + '</button>' : '') +
      (share ? '<button class="btn alt" id="jgShare">' + T('dishShare') + '</button>' : '') +
      '<button class="btn' + (next >= 0 ? ' alt' : '') + '" id="jgAll">' + T('jgTitle') + '</button></div>';
    api.open(h, true); document.querySelector('#overlay .card').classList.add('jgcard');
    var nb = document.getElementById('jgNext'); if(nb) nb.onclick = function(){ api.close(); api.start(cur.pi, next); };
    var sb = document.getElementById('jgShare'); if(sb) sb.onclick = function(){ shareIt(p); };
    document.getElementById('jgAll').onclick = function(){ api.close(); api.leave(); };
  }

  function shareIt(p){
    var e = C.uiImg(p.img), im = e && e.img !== undefined ? e.img : e, le = C.uiImg('logo'), lg = le && le.img !== undefined ? le.img : le; if(!im || !C.shareCanvas) return;
    var W = 1080, H = 1350, sc = document.createElement('canvas'), c = sc.getContext('2d'), s = srcRect(im, p), L = lang(); sc.width = W; sc.height = H;
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fbefe2'); g.addColorStop(1, '#f1dcc0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var pw = 760, ph = pw*4/3, px = (W - pw)/2, py = 190;
    c.save(); c.shadowColor = 'rgba(60,35,20,.4)'; c.shadowBlur = 36; c.shadowOffsetY = 16; c.fillStyle = '#fff8ec'; rr(c, px - 22, py - 22, pw + 44, ph + 44, 34); c.fill(); c.restore();
    c.save(); rr(c, px, py, pw, ph, 16); c.clip(); c.drawImage(im, s.x, s.y, s.w, s.h, px, py, pw, ph); c.restore();
    if(lg){ var lw = 330, lh = lw*lg.height/lg.width; c.drawImage(lg, (W - lw)/2, 20, lw, lh); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a3428'; c.font = '54px "Fredoka", "Poppins Text", sans-serif'; C.fitText(c, p[L], W/2, py + ph + 78, W - 160);
    C.shareCanvas(sc, T('jgShareText').replace('{d}', p[L]) + ' ' + C.shareUrl);
  }
  window.Games = window.Games || {};
  window.Games.jigsaw = {id:'jigsaw', titleKey:'gameJigsaw', boosters:['hint', 'magnet'], generate:generate, create:create, bonus:true,
    sounds:['clay_drop', 'clay_pick', 'board_fall', 'crate_done', 'thud', 'ui_whoosh'], _logic:{edges:edges, rng:rng, PZ:PZ, SIZES:SIZES}};
  window.Jigsaw = {init:function(a){ api = a; }, gallery:gallery, pickSize:pickSize, win:win, list:PZ, sizes:SIZES, isOpen:isOpen, openCount:openCount, starTotal:starTotal, starMax:function(){ return PZ.length*3; }, hasNew:hasNew, starsOf:starsOf};
})();
