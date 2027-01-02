

(function(){
  'use strict';
  var C = window.Core, R = window.SwapLogic;
  function pic(n){ var e = C.uiImg(n), im = e && e.img !== undefined ? e.img : e; return im && (im.naturalWidth || im.width) ? im : null; }
  var PH = {};
  function photo(src){ var e = PH[src]; if(!e){ var pk = Object.keys(PH); if(pk.length > 3) delete PH[pk[0]]; e = PH[src] = new Image(); e.onerror = function(){ e.bad = 1; }; e.src = src; } return e.complete && e.naturalWidth ? e : null; }


  function preload(n, place){ C.uiImg('sw_tape'); C.uiImg('bf_' + C.seasonId());
    ['tc_rest', 'tc_rest_b', 'tc_cheer', 'tc_clap', 'tc_amazed'].forEach(C.uiImg); if(n == null || !R.params) return;
    try { var P = R.params(n), s = P.photo && place && window.Places ? window.Places.photoSrc(place) : null; if(P.two){ var T = twoOf(n); C.uiImg(T.img); C.uiImg(T.img + '_eve'); } else if(s) photo(s); else C.uiImg(painting(n, P.W*P.H, P.turn).img); } catch(e){} }
  function twoOf(n){ var T2 = ((window.Jigsaw && window.Jigsaw.list) || []).filter(function(p){ return /^chap_/.test(p.img) && p.at <= Math.max(12, C.save.reached || 1); }); return T2.length ? T2[((n % T2.length) + T2.length) % T2.length] : {img:'chap_oldmtl', en:'Old Montréal', fr:'Vieux-Montréal'}; }





  var TW = {jgs_lookout:[2,4,6,6,5], chap_oldmtl:[2,5,4,8,12], tale_o1:[0,2,3,0,8], jgs_stairs:[0,8,5,6,8], film_1:[0,5,8,8,9], jgs_marketday:[0,0,0,2,0], chap_plateau:[2,4,2,2,7], tale_o2:[0,2,7,8,9], jgs_fireworks:[4,9,14,12,21], film_2:[0,0,2,0,0], chap_royal:[0,0,2,0,5], jgs_canalsummer:[0,2,2,0,0], tale_o3:[0,4,8,14,15], film_3:[7,12,15,17,23], jgs_dome:[0,0,0,12,6], chap_port:[0,2,9,11,12], tale_o4:[0,0,4,7,9], jgs_skating:[2,4,6,8,10], film_4:[4,10,15,16,22], chap_market:[2,2,2,5,5], jgs_lanterns:[2,4,6,6,9], film_5:[0,4,6,8,10], chap_islands:[3,3,7,6,11], jgs_sugarwoods:[0,2,0,2,2], film_6:[0,2,6,0,2], chap_fest:[2,4,6,7,11], jgs_stacked:[6,2,2,4,7], chap_lachine:[0,0,3,4,7], jgs_snowday:[0,0,0,0,0], chap_mileend:[0,2,5,5,14], jgs_parkmusic:[5,10,11,18,16], chap_xmas:[2,4,5,8,13]};
  function twins(img, N){ var r = TW[img], i = N <= 12 ? 0 : N <= 20 ? 1 : N <= 24 ? 2 : N <= 30 ? 3 : 4; return r ? r[i]/[12, 20, 24, 30, 35][i] : 0; }
  function painting(n, N, turn){
    var L = (window.Jigsaw && window.Jigsaw.list) || [], open = L.filter(function(p){ return p.at <= Math.max(12, C.save.reached || 1); }), keep;
    if(N > 12 || turn){ keep = open.filter(function(p){ return !/^film_/.test(p.img); }); if(keep.length >= 3) open = keep; }


    keep = open.filter(function(p){ return twins(p.img, N)*N <= 2.01; }); if(keep.length >= 3) open = keep;
    if(N > 12 && open.length > 3){ keep = open.slice().sort(function(a, b){ return twins(a.img, N) - twins(b.img, N) || a.at - b.at; }).slice(0, Math.max(3, Math.ceil(open.length/2))); open = open.filter(function(p){ return keep.indexOf(p) >= 0; }); }
    var q = open.length, k = [7, 5, 11, 13].filter(function(z){ return q % z; })[0]; return q ? open[((n*k) % q + q) % q] : {img:'jgs_lookout', en:'', fr:''}; }
  function lang(){ return C.save.lang === 'fr' ? 'fr' : 'en'; }

  function create(L, n, api){
    var P = L.P, W = P.W, H = P.H, N = W*H, st = R.clone(L.st), G = null, first = !!api.firstTime;
    var place = window.Places && window.Places.current && window.Places.current(), src = null, art = null, two = null;
    if(P.photo && place) src = window.Places.photoSrc(place); if(P.two){ var T2 = ((window.Jigsaw && window.Jigsaw.list) || []).filter(function(p){ return /^chap_/.test(p.img) && p.at <= Math.max(12, C.save.reached || 1); }); two = T2.length ? T2[((n % T2.length) + T2.length) % T2.length] : {img:'chap_oldmtl', en:'Old Montréal', fr:'Vieux-Montréal'}; } else if(!src) art = painting(n, N, P.turn);
    var name = P.two ? two[lang()] : src ? (place.name && (place.name[lang()] || place.name.en || place.name)) || '' : art[lang()];
    var S = {time:0, moves:0, over:false, won:false, winT:-1, drag:null, press:null, pos:[], ang:[], hop:{}, seams:[], peel:[], thaw:{}, hist:[], hint:null, shake:null, cone:9, sad:9, combo:0, last:-9, peek:0, peekOn:false, tut:first ? 1 : 0, ready:0, quiet:0};
    var inst = {status:'play', result:null, lose:null, tip:null, subtitle:typeof name === 'string' ? name : '', showHud:true, boosters:['undo', 'hint'], clayLight:true};
    preload();
    (function(){ var said = false; [['pin', Object.keys(st.pin).length, 'newSwPin'], ['turn', st.q.some(function(q){ return q; }), 'newSwTurn'], ['frost', Object.keys(st.frost).length, 'newSwFrost'], ['two', st.two, 'newSwTwo'], ['tape', st.tape && st.tape.length, 'newSwTape'], ['old', P.old, 'newSwOld'], ['blind', P.blind, 'newSwBlind'], ['lock', Object.keys(st.lock).length, 'newSwLock'], ['mirror', P.mirror, 'newSwMirror']].forEach(function(q){ if(!said && q[1] && !first) said = C.newTip(inst, api, 'sw_' + q[0], q[2]); }); })();
    for(var i = 0; i < N; i++){ S.pos[st.at[i]] = {x:0, y:0, c:i}; S.ang[i] = st.q[i]*Math.PI/2; }


    function sources(){
      function part(im, w, h, fy){ var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(iw/w, ih/h), sw = w*k, sh = h*k; return [im, (iw - sw)/2, Math.max(0, Math.min(ih - sh, ih*(fy == null ? .5 : fy) - sh/2)), sw, sh]; }
      if(P.two){ var a = pic(two.img), b = pic(two.img + '_eve'); if(!(a && b) && S.time > 6){ a = a || pic('jgs_lookout'); b = b || pic('jgs_marketday'); } return a && b ? [part(a, W, H/2, .5).concat([0, H/2]), part(b, W, H/2, .5).concat([H/2, H/2])] : null; }
      var im = src ? photo(src) || (PH[src] && PH[src].bad ? pic('jgs_lookout') : null) : pic(art.img); if(!im && S.time > 6) ['jgs_lookout', 'chap_oldmtl', 'jgs_marketday'].some(function(k){ im = pic(k); return im; });
      return im ? [part(im, W, H, art ? art.fy : .5).concat([0, H])] : null;
    }
    var SRC = null, tiles = {}, src1 = sources; sources = function(){ var s = src1(); return s && P.old ? s.map(aged) : s; };
    function aged(s){
      var v = document.createElement('canvas'), x = v.getContext('2d'), k = Math.min(1, 1100/Math.max(s[3], s[4])); v.width = Math.round(s[3]*k); v.height = Math.round(s[4]*k); x.drawImage(s[0], s[1], s[2], s[3], s[4], 0, 0, v.width, v.height);
      x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, v.width, v.height); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#f6e2bd'; x.fillRect(0, 0, v.width, v.height); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(255,238,205,.10)'; x.fillRect(0, 0, v.width, v.height); return [v, 0, 0, v.width, v.height, s[5], s[6]];
    }
    function drawPart(c, x, y, w, h, row, col, rows, cols){
      SRC.forEach(function(s){ var r0 = Math.max(row, s[5]), r1 = Math.min(row + rows, s[5] + s[6]); if(r1 <= r0) return; var kx = s[3]/W, ky = s[4]/s[6]; c.drawImage(s[0], s[1] + col*kx, s[2] + (r0 - s[5])*ky, cols*kx, (r1 - r0)*ky, x, y + (r0 - row)*h/rows, w, (r1 - r0)*h/rows); });
    }
    function round4(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r[0], y); c.lineTo(x + w - r[1], y); c.quadraticCurveTo(x + w, y, x + w, y + r[1]); c.lineTo(x + w, y + h - r[2]); c.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h); c.lineTo(x + r[3], y + h); c.quadraticCurveTo(x, y + h, x, y + h - r[3]); c.lineTo(x, y + r[0]); c.quadraticCurveTo(x, y, x + r[0], y); c.closePath(); }

    function tile(t, mask, frost){
      var key = t + '|' + mask + '|' + (frost ? 1 : 0) + '|' + Math.round(G.s*10) + (SRC ? '' : '|empty');   if(tiles[key]) return tiles[key];
      var d = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1)), M = 7, s = G.s, v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = Math.ceil((s + M*2)*d); c.scale(d, d); c.translate(M, M);
      var g = 1.7, x0 = mask & 8 ? -1.2 : g, x1 = mask & 2 ? s + 1.2 : s - g, y0 = mask & 1 ? -1.2 : g, y1 = mask & 4 ? s + 1.2 : s - g - 1.5, R0 = s*.13, r = [mask & 9 ? 0 : R0, mask & 3 ? 0 : R0, mask & 6 ? 0 : R0, mask & 12 ? 0 : R0], w = x1 - x0, h = y1 - y0;
      if(!(mask & 4)){ c.fillStyle = '#b99a74'; round4(c, x0, y0 + 3.6, w, h, r); c.fill(); c.fillStyle = '#e7d3b2'; round4(c, x0, y0 + 2, w, h, r); c.fill(); }
      c.save(); round4(c, x0, y0, w, h, r); c.clip();
      if(frost){ var q = c.createLinearGradient(0, 0, s, s); q.addColorStop(0, '#f7fbff'); q.addColorStop(.55, '#dcecf7'); q.addColorStop(1, '#c6dceb'); c.fillStyle = q; c.fillRect(-1, -1, s + 2, s + 2); var rn = (t*2654435761 >>> 0)/4294967296;
        c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; for(var f = 0; f < 3; f++){ var fx = s*(.24 + ((rn*7 + f*.37) % 1)*.52), fy = s*(.22 + ((rn*13 + f*.53) % 1)*.56), fr = s*(.17 - f*.035); c.lineWidth = Math.max(1.4, s*.026); for(var a6 = 0; a6 < 6; a6++){ var an = a6*Math.PI/3 + rn; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(an)*fr, fy + Math.sin(an)*fr); var bx = fx + Math.cos(an)*fr*.62, by = fy + Math.sin(an)*fr*.62; c.moveTo(bx, by); c.lineTo(bx + Math.cos(an + .8)*fr*.3, by + Math.sin(an + .8)*fr*.3); c.moveTo(bx, by); c.lineTo(bx + Math.cos(an - .8)*fr*.3, by + Math.sin(an - .8)*fr*.3); c.stroke(); } }
      } else if(SRC) drawPart(c, -(t % W)*s, -Math.floor(t/W)*s, W*s, H*s, 0, 0, H, W); else { c.fillStyle = '#ead9bf'; c.fillRect(-1, -1, s + 2, s + 2); }
      var gp = C.grainPattern && C.grainPattern(c); if(gp){ c.globalAlpha = .28; c.fillStyle = gp; c.fillRect(-1, -1, s + 2, s + 2); c.globalAlpha = 1; }

      [[!(mask & 1), x0, y0, x1, y0, 0, 1, 'rgba(255,255,255,'], [!(mask & 8), x0, y0, x0, y1, 1, 0, 'rgba(255,255,255,'], [!(mask & 4), x0, y1, x1, y1, 0, -1, 'rgba(70,36,20,'], [!(mask & 2), x1, y0, x1, y1, -1, 0, 'rgba(70,36,20,']].forEach(function(e){ if(!e[0]) return; var z = s*.10, q = c.createLinearGradient(e[1], e[2], e[1] + e[5]*z, e[2] + e[6]*z); q.addColorStop(0, e[7] + '.50)'); q.addColorStop(.4, e[7] + '.16)'); q.addColorStop(1, e[7] + '0)'); c.fillStyle = q; c.fillRect(-1, -1, s + 2, s + 2); });
      c.restore(); return (tiles[key] = v);
    }

    function layout(g){
      var top = 26 + (C.cutTop || 0), bot = 20; G = {W:g.W, H:g.H, top:top}; G.th = Math.max(72, Math.min(112, g.H*.14)); var hd = G.th + 22;
      G.s = Math.min((g.W - 44)/W, (g.H - top - bot - hd - 40)/H, 150); G.bw = G.s*W; G.bh = G.s*H; G.bx = (g.W - G.bw)/2; var free = g.H - top - bot - hd - G.bh - 30; G.hy = top + 4 + Math.max(0, free*.30); G.by = G.hy + hd + 12 + Math.max(0, free*.18);
      var cw = Math.min(g.W - 32, Math.max(250, G.bw + 24)); G.hx = (g.W - cw)/2; G.hw = cw; var tw = G.th*W/H; if(tw > cw*.42){ tw = cw*.42; } G.tw = tw; tiles = {}; st.at.forEach(function(t, c){ var p = S.pos[t]; p.x = cx(c); p.y = cy(c); });
    }
    function cx(c){ return G.bx + (c % W + .5)*G.s; } function cy(c){ return G.by + (Math.floor(c/W) + .5)*G.s; }
    function thumb(){ var h = G.tw*H/W; return {x:G.hx + 13, y:G.hy + (G.th + 22 - h)/2, w:G.tw, h:h}; }
    function paintStatic(c){
      var w = G.W, h = G.H, src2 = SRC || (tiles = {}, SRC = sources()); c.fillStyle = '#d9c7ae'; c.fillRect(0, 0, w, h);
      if(src2){ var b = document.createElement('canvas'), x = b.getContext('2d'); b.width = 26; b.height = 48; var a = src2[0], k = Math.max(26/a[3], 48/a[4]); x.drawImage(a[0], a[1], a[2], a[3], a[4], (26 - a[3]*k)/2, (48 - a[4]*k)/2, a[3]*k, a[4]*k); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(b, -w*.07, -h*.07, w*1.14, h*1.14); c.restore(); }
      c.fillStyle = 'rgba(250,240,224,.46)'; c.fillRect(0, 0, w, h); var gp = C.grainPattern && C.grainPattern(c); if(gp){ c.save(); c.globalAlpha = .7; c.fillStyle = gp; c.fillRect(0, 0, w, h); c.restore(); }

      C.softRect(c, G.hx + 3, G.hy + 7, G.hw - 6, G.th + 20, 22, .36); C.claySlab(c, G.hx, G.hy, G.hw, G.th + 22, 22, '#fbefd9', {lift:0, k:.8});
      var f = 13, X = G.bx - f, Y = G.by - f, FW = G.bw + f*2, FH = G.bh + f*2; C.softRect(c, X + 3, Y + 9, FW - 6, FH, 24, .46); C.claySlab(c, X, Y, FW, FH, 24, '#c98f5a', {lift:0, k:1});
      c.save(); C.rrect(c, G.bx - 4, G.by - 4, G.bw + 8, G.bh + 8, 13); c.fillStyle = '#7d5a45'; c.fill(); c.clip(); c.shadowColor = 'rgba(30,14,8,.75)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.strokeStyle = '#6b4a38'; c.lineWidth = 5; C.rrect(c, G.bx - 7, G.by - 7, G.bw + 14, G.bh + 14, 15); c.stroke(); c.restore();
      for(var k0 = 0; k0 < N; k0++){ c.fillStyle = 'rgba(255,232,205,.10)'; C.rrect(c, cx(k0) - G.s/2 + 4, cy(k0) - G.s/2 + 4, G.s - 8, G.s - 8, G.s*.13); c.fill(); }
      [[X + 8, Y + 8], [X + FW - 8, Y + 8], [X + 8, Y + FH - 8], [X + FW - 8, Y + FH - 8]].forEach(function(q){ screw(c, q[0], q[1], 4.6); });
      C.boardFrame(c, G.bx - 14, G.by - 14, G.bw + 28, G.bh + 28, 16);
    }
    function screw(c, x, y, r){ C.softShade(c, x, y + r*.5, r*1.1, r*.8, .35); C.clayBall(c, x, y, r, '#e7b85c'); c.save(); c.translate(x, y); c.rotate(.7); c.strokeStyle = 'rgba(96,60,20,.75)'; c.lineWidth = Math.max(1.2, r*.28); c.lineCap = 'round'; c.beginPath(); c.moveTo(-r*.5, 0); c.lineTo(r*.5, 0); c.stroke(); c.restore(); }


    function sound(id, v, r, f){ if(C.snd) C.snd(id, v, 1, r || 1); else if(f) f(); }
    function cellAt(x, y){ var a = Math.floor((x - G.bx)/G.s), b = Math.floor((y - G.by)/G.s); return a < 0 || b < 0 || a >= W || b >= H ? -1 : b*W + a; }
    function links(s){ var k = {}; for(var c = 0; c < N; c++){ if(c % W < W - 1 && R.joined(s, s.at[c], s.at[c + 1], false)) k[s.at[c] + '-' + s.at[c + 1]] = [c, 0]; if(c + W < N && R.joined(s, s.at[c], s.at[c + W], true)) k[s.at[c] + '-' + s.at[c + W]] = [c, 1]; } return k; }
    function settle(ns, count, thaw, open, off){
      (off || []).forEach(function(q){ var a = ns.at.indexOf(q[0]), b = ns.at.indexOf(q[1]); S.peel.push({x:(cx(a) + cx(b))/2, y:(cy(a) + cy(b))/2, r:Math.floor(a/W) === Math.floor(b/W) ? 0 : Math.PI/2, t:0}); C.fx.burst((cx(a) + cx(b))/2, (cy(a) + cy(b))/2, 9, 'stars', {size:12, spread:2.4}); sound('latch*', .5, 1.1, C.sfx.liftTone); C.haptic([8, 20, 8]); });
      var was = links(st); S.hist.push({st:R.clone(st), moves:S.moves}); if(S.hist.length > 60) S.hist.shift(); st = ns; if(count) S.moves++; S.hint = null; S.tut = 0; S.quiet = S.time;
      (thaw || []).forEach(function(c){ S.thaw[st.at[c]] = 0; C.fx.burst(cx(c), cy(c), 10, 'snow'); sound('snow', .5, 1.2, C.sfx.pop); });
      (open || []).forEach(function(t){ var c = st.at.indexOf(t); S.hop[t] = 0; C.fx.burst(cx(c) + G.s*.3, cy(c) - G.s*.3, 9, 'stars', {size:10, spread:2}); sound('ratchet', .5, 1.1, C.sfx.liftTone); });
      var now = links(st), nw = Object.keys(now).filter(function(k){ return !was[k]; }); nw.forEach(function(k){ S.seams.push({c:now[k][0], d:now[k][1], t:-.10 - Math.random()*.08}); });
      if(nw.length){ S.combo = S.time - S.last < 6 ? S.combo + 1 : 1; S.last = S.time; S.cone = 0; var z = Math.min(8, S.combo + nw.length - 1); setTimeout(function(){ sound('clay_drop', .75, .94 + z*.045, C.sfx.drop); sound('ding', .30, .84 + z*.075, C.sfx.liftTone); C.haptic(nw.length > 2 ? [10, 26, 16] : 10); }, 90); if(C.sfx.good) C.sfx.good(); } else { S.combo = 0; sound('clay_drop', .55, .82, C.sfx.drop); C.haptic(5); }
      if(R.done(st)){ S.over = true; S.winT = 0; } else if(!S.turnSaid && st.q.some(function(q){ return q; }) && st.at.every(function(t, c){ return t === c; })){ S.turnSaid = true; api.toast(C.t('swTurnLeft')); } api.refresh();
    }
    function sizeOf(cells){ return cells.length; }
    inst.touch = function(x, y){ if(S.over || !G || !SRC) return null; var c = cellAt(x, y); return c < 0 ? null : 's' + R.groupAt(st, c).slice().sort(function(a, b){ return a - b; })[0]; };
    function pointer(type, x, y){
      if(S.over || !G || !SRC) return; S.quiet = S.time;
      if(type === 'down'){ var t = thumb(); if(x > G.hx && x < G.hx + G.hw && y > G.hy && y < G.hy + G.th + 22){ S.peekOn = true; C.sfx.lift && C.sfx.lift(); return; }
        var c = cellAt(x, y); if(c < 0){ S.press = null; return; } S.press = {x:x, y:y, c:c, t:S.time}; return; }
      if(type === 'move'){
        if(S.peekOn) return; var p = S.press; if(!p) return;
        if(!S.drag){ if(Math.hypot(x - p.x, y - p.y) < 8) return; var g = R.groupAt(st, p.c), pin = g.filter(function(q){ return st.pin[st.at[q]] || st.lock[st.at[q]]; })[0]; if(pin != null){ bump(pin); S.press = null; return; } S.drag = {cells:g, x:x, y:y, ox:p.x, oy:p.y, t:0}; sound('clay_pick', .6, 1.05, C.sfx.lift); C.haptic(6); }
        S.drag.x = x; S.drag.y = y; return;
      }
      if(type === 'up'){
        if(S.peekOn){ S.peekOn = false; return; } var pr = S.press, d = S.drag; S.press = S.drag = null; if(!pr) return;
        if(!d){ tap(pr.c); return; } var v = aim(d); if(!v){ C.sfx.lift && sound('clay_drop', .4, .8, C.sfx.drop); return; } var r = R.move(st, d.cells, v[0], v[1]); if(!r) return; if(r.pin != null){ bump(r.pin); return; } settle(r.st, true, r.thaw, r.open, r.off);
      }
    }

    function aim(d){
      var dx = Math.round((d.x - d.ox)/G.s), dy = Math.round((d.y - d.oy)/G.s), a = 99, b = -99, e = 99, f = -99; d.cells.forEach(function(c){ var X = c % W, Y = Math.floor(c/W); a = Math.min(a, X); b = Math.max(b, X); e = Math.min(e, Y); f = Math.max(f, Y); });
      dx = Math.max(-a, Math.min(W - 1 - b, dx)); dy = Math.max(-e, Math.min(H - 1 - f, dy)); return dx || dy ? [dx, dy] : null;
    }
    function bump(c){ S.shake = {c:c, t:.45}; S.sad = 0; C.sfx.bumpTone ? C.sfx.bumpTone() : sound('thud', .5); C.haptic([8, 30, 8]); if(C.sfx.miss) C.sfx.miss(); }
    function tap(c){
      var t = st.at[c]; if(st.pin[t] || st.lock[t]){ bump(c); return; } if(st.frost[t]){ S.hop[t] = 0; sound('snow_tick', .6, 1.1, C.sfx.tap); return; }
      if(!P.turn || R.groupAt(st, c).length > 1){ S.hop[t] = 0; C.sfx.tap && C.sfx.tap(); return; }
      var ns = R.clone(st); ns.q[t] = (ns.q[t] + 1) % 4; S.ang[t] += 0; S.spin = S.spin || {}; S.spin[t] = (S.spin[t] || 0) + 1; sound('turn', .6, 1.05, C.sfx.liftTone); settle(ns, false, [], R.unlock(ns));
    }
    function update(dt){
      S.time += dt; if(!SRC && (SRC = sources())){ tiles = {}; if(api.repaint) api.repaint(); } if(SRC && S.ready < 1) S.ready = Math.min(1, S.ready + dt*1.6);
      S.cone += dt; S.sad += dt; if(S.shake && (S.shake.t -= dt) <= 0) S.shake = null; if(S.hint && (S.hint.t -= dt) <= 0) S.hint = null; S.peek += ((S.peekOn ? 1 : 0) - S.peek)*Math.min(1, dt*11); var k, e = 1 - Math.exp(-dt*15);
      for(k in S.hop) if((S.hop[k] += dt) > .4) delete S.hop[k]; for(k = S.peel.length - 1; k >= 0; k--) if((S.peel[k].t += dt) > .55) S.peel.splice(k, 1); for(k in S.thaw) if((S.thaw[k] += dt) > .7) delete S.thaw[k]; for(k = S.seams.length - 1; k >= 0; k--){ var z = S.seams[k], b0 = z.t < 0; z.t += dt; if(b0 && z.t >= 0){ var sx = cx(z.c) + (z.d ? 0 : G.s/2), sy = cy(z.c) + (z.d ? G.s/2 : 0); C.fx.burst(sx, sy, 3, 'stars', {size:9, spread:1.6}); } if(z.t > .7) S.seams.splice(k, 1); }
      var v = S.drag && aim(S.drag), nx = v ? R.move(st, S.drag.cells, v[0], v[1]) : null, prev = nx && nx.st ? nx.st : null; if(S.drag) S.drag.t += dt; S.view = v; S.bad = nx && nx.pin != null;
      var held = {}; if(S.drag) S.drag.cells.forEach(function(c){ held[st.at[c]] = c; });
      (prev || st).at.forEach(function(t, c){ var p = S.pos[t], hx = cx(c), hy = cy(c); if(held[t] != null){ hx = cx(held[t]) + S.drag.x - S.drag.ox; hy = cy(held[t]) + S.drag.y - S.drag.oy - Math.min(1, S.drag.t*8)*G.s*.10; p.x += (hx - p.x)*Math.min(1, dt*34); p.y += (hy - p.y)*Math.min(1, dt*34); } else { p.x += (hx - p.x)*e; p.y += (hy - p.y)*e; } });
      for(k = 0; k < N; k++){ var turns = L.st.q[k] + ((S.spin && S.spin[k]) || 0); S.ang[k] += (turns*Math.PI/2 - S.ang[k])*Math.min(1, dt*14); }
      if(S.winT >= 0){ var w0 = S.winT; S.winT += dt; if(w0 < .35 && S.winT >= .35){ C.fx.burst(G.W/2, G.by + G.bh*.3, 26, 'mix', {size:16, spread:3.6}); sound('happy', .5, 1, C.sfx.coin); C.haptic([14, 40, 14, 40, 22]); } if(!S.won && S.winT > 1.75){ S.won = true; var s3 = first || S.moves <= L.par + Math.max(1, Math.ceil(L.par*.4)), s2 = S.moves <= L.par*2 + 2, star = s3 ? 3 : s2 ? 2 : 1, pay = 10 + (star === 3 ? 10 : 0); if(api.coins) api.coins(pay, true); inst.status = 'won'; inst.result = {stars:star, coins:pay}; api.refresh(); } }
    }

    function cloth(c, x, y, w, h){
      st.at.forEach(function(t, q){ if(t === q && !st.q[t] && !st.frost[t]) return; var a = x + (q % W)*w/W, b = y + Math.floor(q/W)*h/H; c.fillStyle = (q + Math.floor(q/W)) % 2 ? '#c9b6dc' : '#bfaad5'; c.fillRect(a - .3, b - .3, w/W + .6, h/H + .6); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(a + w/W/2, b + h/H/2, Math.min(w/W, h/H)*.16, 0, 6.29); c.fill(); });
    }
    function maskOf(s, c){ var t = s.at[c], m = 0; if(c >= W && R.joined(s, s.at[c - W], t, true)) m |= 1; if(c % W < W - 1 && R.joined(s, t, s.at[c + 1], false)) m |= 2; if(c + W < N && R.joined(s, t, s.at[c + W], true)) m |= 4; if(c % W && R.joined(s, s.at[c - 1], t, false)) m |= 8; return m; }

    function rim(c){
      if(!G.frm){ var fv = document.createElement('canvas'), fz = Math.min(3, window.devicePixelRatio || 1), fx; fv.width = Math.ceil((G.bw + 104)*fz); fv.height = Math.ceil((G.bh + 104)*fz); fx = fv.getContext('2d'); fx.scale(fz, fz); if(C.boardFrame(fx, 38, 38, G.bw + 28, G.bh + 28, 16, {flat:1})) G.frm = fv; }
      if(G.frm) c.drawImage(C.eveIm ? C.eveIm(G.frm, 'sw_frame', 1) : G.frm, G.bx - 52, G.by - 52, G.bw + 104, G.bh + 104); }
    function draw(c){
      if(!G) return; if(!SRC){  }
      var held = {}, i, whole = S.winT >= 0 ? Math.min(1, S.winT/.5) : 0, th = thumb(), s = G.s, calm = C.save.calm;

      c.save(); C.claySlab(c, th.x - 4, th.y - 4, th.w + 8, th.h + 8, 8, '#fff6e2', {lift:3}); if(SRC){ c.save(); C.rrect(c, th.x, th.y, th.w, th.h, 5); c.clip(); if(P.mirror){ c.translate(th.x*2 + th.w, 0); c.scale(-1, 1); } drawPart(c, th.x, th.y, th.w, th.h, 0, 0, H, W); c.restore(); if(P.blind) cloth(c, th.x, th.y, th.w, th.h); } if(st.two){ c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(th.x, th.y + th.h/2); c.lineTo(th.x + th.w, th.y + th.h/2); c.stroke(); } screw(c, th.x + th.w/2, th.y - 3, 5); c.restore();
      var tx = th.x + th.w + 18, tw = G.hx + G.hw - tx - 66, words = String(inst.subtitle || '').split(' '), lines = [], cur = ''; c.save(); c.font = '600 19px "Fredoka", "Poppins Text", sans-serif'; words.forEach(function(q){ var z = cur ? cur + ' ' + q : q; if(cur && c.measureText(z).width > tw){ lines.push(cur); cur = q; } else cur = z; }); if(cur) lines.push(cur); lines = lines.slice(0, 3);
      c.fillStyle = C.night ? '#f6e8d2' : '#4a3428'; c.textBaseline = 'middle'; c.textAlign = 'left'; var y0 = G.hy + (G.th + 22)/2 - (lines.length*22 + 18)/2 + 11; lines.forEach(function(q, z){ c.fillText(q, tx, y0 + z*22); });
      var got = N - R.groups(st).length, pw = Math.min(tw, 150), pr = got/(N - 1), py = y0 + lines.length*22 + 1; S.pr = (S.pr || 0) + (pr - (S.pr || 0))*.12; C.clayBar(c, tx + 3, py + 1, pw - 6, 8, S.pr > .02 ? Math.min(1, S.pr) : 0, '#6cc487'); c.restore();

      var cone = S.winT >= 0 ? (S.winT % .5 < .25 ? 'tc_cheer' : 'tc_clap') : S.cone < .9 ? 'tc_cheer' : S.sad < .8 ? 'tc_amazed' : (S.time % 3.7 < .13 ? 'tc_rest_b' : 'tc_rest'), im = pic(cone), ch = 64, hopY = S.winT >= 0 ? Math.abs(Math.sin(S.winT*7))*10 : S.cone < .45 ? Math.sin(S.cone/.45*Math.PI)*13 : Math.max(0, Math.sin(S.time*2.2))*1.6; if(calm) hopY *= .3;
      if(im){ var iw = ch*im.naturalWidth/im.naturalHeight, ix = G.hx + G.hw - 38; C.softShade(c, ix + 2, G.hy + G.th + 8, 26, 7, .30); if(!C.ticoneLoop(c, cone === 'tc_cheer' || cone === 'tc_clap' ? 'tc_cheer_m' : cone, ix, G.hy + G.th + 11 - hopY, ch, S.time, null)) c.drawImage(im, ix - iw/2, G.hy + G.th + 11 - ch - hopY, iw, ch); }
      if(S.drag) S.drag.cells.forEach(function(q){ held[st.at[q]] = 1; });

      if(S.drag && S.view){ c.save(); S.drag.cells.forEach(function(q){ var a = cx(q) + S.view[0]*s, b = cy(q) + S.view[1]*s; c.fillStyle = S.bad ? 'rgba(255,122,89,.20)' : 'rgba(140,226,170,.22)'; C.rrect(c, a - s/2 + 3, b - s/2 + 3, s - 6, s - 6, s*.13); c.fill(); C.clayFrame(c, a - s/2 + 4, b - s/2 + 4, s - 8, s - 8, s*.13, S.bad ? '#f27f63' : '#5fd08c', {w:4.2}); }); c.restore(); }


      var idle = S.time - (S.quiet || 0), WOB = null, wk, wrong = [], turned = [];
      if(!S.over && S.ready >= 1 && !S.drag && SRC){ for(wk = 0; wk < N; wk++){ var wt = st.at[wk]; if(st.q[wt]) turned.push(wt); if(wt !== wk || st.q[wt]) wrong.push(wt); }
        if(wrong.length && wrong.length <= 2 && idle > 3) WOB = wrong; else if(turned.length && idle > 9) WOB = turned; } S.wob = WOB ? WOB.length : 0;
      function one(cell, lift){
        var t = st.at[cell], p = S.pos[t], m = maskOf(st, cell), hop = S.hop[t] != null ? Math.sin(S.hop[t]/.4*Math.PI)*s*.08 : 0, x = p.x, y = p.y - hop, a = S.ang[t], enter = Math.max(0, Math.min(1, (S.ready - (cell % 7)*.05)*1.5)), sc = (lift ? 1.05 : 1)*(.6 + .4*(C.easeOutBack ? C.easeOutBack(enter) : enter)); if(S.shake && S.shake.c === cell) x += Math.sin(S.shake.t*46)*4;
        var prk = C.pressed(); if(prk && prk[0] === 's'){ var gpk = R.groupAt(st, cell) || [cell]; if('s' + Math.min.apply(null, gpk) === prk){ var pkv = C.pressK(prk); if(gpk.length > 1) y += (1 - pkv)*s*.55; else sc *= pkv; } }
        var rock = WOB && WOB.indexOf(t) >= 0; if(rock && !C.save.calm) a += Math.sin(S.time*9)*.075*Math.max(0, Math.sin(S.time*1.9)); var v = tile(t, m, st.frost[t]), z = s + 14; c.save(); c.globalAlpha = enter; c.translate(x, y); if(Math.abs(a % (Math.PI*2)) > .002) c.rotate(a); if(sc !== 1) c.scale(sc, sc); c.drawImage(v, -z/2, -z/2, z, z); if(S.thaw[t] != null){ c.globalAlpha = enter*(1 - S.thaw[t]/.7); c.drawImage(tile(t, m, true), -z/2, -z/2, z, z); } c.restore(); if(rock && C.save.calm && C.clayRing) C.clayRing(c, x, y, s*.5, '#ffd34d', .85, 0); if(st.pin[t]) screw(c, x + s*.36, y - s*.36, Math.max(5, s*.085)); if(st.lock[t]){ var lr = Math.max(10, s*.17), lx = x + s*.30, ly = y - s*.30; C.softShade(c, lx, ly + lr*.7, lr, lr*.6, .4); C.clayBall(c, lx, ly, lr, '#e0785c'); C.popText(c, String(Math.max(1, st.lock[t] - R.count(st))), lx, ly + 1, lr*1.35, {fill:'#fff6e2', outline:0, shadow:false, weight:700}); }
      }
      if(whole < 1) for(i = 0; i < N; i++) if(!held[st.at[i]]) one(i, false);
      function tape(x, y, r, al, k){ var ti = C.uiImg('sw_tape'), tw = s*.92*(k || 1), th2; if(!ti) return; th2 = tw*ti.height/ti.width; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(r); C.softRect(c, -tw/2 + 2, -th2/2 + 4, tw - 2, th2 - 2, 5, .30); c.drawImage(ti, -tw/2, -th2/2, tw, th2); c.restore(); }
      function tapes(lift){ if(st.tape && whole < 1 && S.ready >= .7) st.tape.forEach(function(q){ if(!!held[q[0]] !== lift) return; var a = S.pos[q[0]], b = S.pos[q[1]], ca = st.at.indexOf(q[0]), cb = st.at.indexOf(q[1]); tape((a.x + b.x)/2, (a.y + b.y)/2, Math.floor(ca/W) === Math.floor(cb/W) ? .05 : Math.PI/2 + .05, Math.min(1, (S.ready - .7)*3.4)); }); }
      tapes(false); S.peel.forEach(function(q){ var u = q.t/.55; tape(q.x + 26*u, q.y - 34*u + 60*u*u, q.r + .9*u, 1 - u*u, 1 - .25*u); });
      rim(c);

      S.seams.forEach(function(q){ if(q.t < 0) return; var u = q.t/.7, x = cx(q.c) + (q.d ? 0 : s/2), y = cy(q.c) + (q.d ? s/2 : 0), l = s*(.2 + .34*Math.min(1, u*3)), w = s*.16*(1 - u) + 2, g; c.save(); c.globalAlpha = (1 - u)*.95; c.translate(x, y); if(!q.d) c.rotate(Math.PI/2); g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(.5, 'rgba(255,250,225,1)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(-l, -w, l*2, w*2); c.restore(); });
      if(S.hint){ var hg = S.hint, pu = 1 + .05*Math.sin(S.time*6); c.save(); (hg.cells || [hg.turn]).forEach(function(q){ if(C.clayRing) C.clayRing(c, cx(q), cy(q), s*.40*pu, '#ffb52e', 1, S.time*.4); if(hg.cells && C.clayRing) C.clayRing(c, cx(q) + hg.dx*s, cy(q) + hg.dy*s, s*.40*pu, '#6fd694', .9, -S.time*.4); }); c.restore(); }
      if(S.drag){ var sh = Math.min(1, S.drag.t*8); S.drag.cells.forEach(function(q){ var p = S.pos[st.at[q]]; C.softRect(c, p.x - s/2 + 5, p.y - s/2 + 9 + 8*sh, s - 8, s - 6, 12, .34*sh); }); c.save(); if(C.lean){ var lq = S.pos[st.at[S.drag.cells[0]]]; C.lean(c, 'sw', lq.x, lq.y, .7); } S.drag.cells.forEach(function(q){ one(q, sizeOf(S.drag.cells) === 1); }); c.restore(); }
      tapes(true);

      if(whole > 0 && SRC){ var pop = 1 + .025*Math.sin(Math.min(1, S.winT/.6)*Math.PI), bw = G.bw*pop, bh = G.bh*pop, x0 = G.W/2 - bw/2, y1 = G.by + G.bh/2 - bh/2; c.save(); c.globalAlpha = whole; C.rrect(c, x0, y1, bw, bh, 9); c.clip(); drawPart(c, x0, y1, bw, bh, 0, 0, H, W); var lx = x0 - bw*.4 + (S.winT - .45)/.9*bw*1.8, lg = c.createLinearGradient(lx, y1, lx + bw*.35, y1 + bw*.12); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,252,235,.55)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fillRect(x0, y1, bw, bh); c.restore(); }
      if(whole > 0) rim(c);

      if(S.peek > .02 && SRC && S.winT < 0){ c.save(); c.globalAlpha = Math.min(1, S.peek); var k = .5 + .5*S.peek, w3 = th.w + (G.bw - th.w)*k, h3 = th.h + (G.bh - th.h)*k, x3 = th.x + th.w/2 + (G.W/2 - th.x - th.w/2)*S.peek - w3/2, y3 = th.y + th.h/2 + (G.by + G.bh/2 - th.y - th.h/2)*S.peek - h3/2; C.softRect(c, x3, y3 + 8, w3, h3, 16, .5); c.fillStyle = '#fffdf7'; C.rrect(c, x3 - 7, y3 - 7, w3 + 14, h3 + 14, 14); c.fill(); C.rrect(c, x3, y3, w3, h3, 9); c.clip(); if(P.mirror){ c.translate(x3*2 + w3, 0); c.scale(-1, 1); } drawPart(c, x3, y3, w3, h3, 0, 0, H, W); if(P.blind) cloth(c, x3, y3, w3, h3); c.restore(); }
    }
    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.down = function(){}; inst.pointer = pointer;
    inst.booster = function(id){
      if(S.over) return false;
      if(id === 'undo'){ if(!S.hist.length || !api.spend(C.COST.undo)) return false; var h = S.hist.pop(); for(var t = 0; t < N; t++) if(h.st.q[t] !== st.q[t]){ S.spin = S.spin || {}; S.spin[t] = (S.spin[t] || 0) + ((h.st.q[t] - st.q[t] + 4) % 4); } st = h.st; S.moves = h.moves; sound('ui_whoosh', .4, 1, C.sfx.lift); api.refresh(); return true; }
      if(id !== 'hint') return false; var m = R.next(st); if(!m || !api.spend(C.COST.hint)) return false; S.hint = Object.assign({t:6}, m); C.sfx.lift && C.sfx.lift(); api.refresh(); return true;
    };
    inst.boosterState = function(id){ return {disabled:S.over || (id === 'undo' && !S.hist.length), on:id === 'hint' && !!S.hint, cost:C.COST[id]}; };
    inst.hud = function(){ return {main:String(S.moves), sub:C.t(S.moves === 1 ? 'swMove1' : 'swMoves') + ' · ★★★ ' + (L.par + Math.max(1, Math.ceil(L.par*.4)))}; };
    inst.praiseAt = function(){ return {y:G.hy + G.th*.5 + 11, w:150}; };
    inst.progress = function(){ return S.over ? 1 : R.count(st)/Math.max(1, N - 1); };
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return L.par; };
    inst.state = S; inst.__level = L; inst.__st = function(){ return st; }; inst.focus = function(){ return null; };
    inst.nextMove = function(){ var m = S.over ? null : R.next(st); return m ? [m] : null; };
    inst.where = function(m){ if(m.turn != null) return {x:cx(m.turn), y:cy(m.turn)}; var c = m.cells[0]; return {x:cx(c), y:cy(c), drag:true, x2:cx(c) + m.dx*G.s, y2:cy(c) + m.dy*G.s}; };
    inst.spot = function(id){
      var r = G.s*.52, at = function(t){ var c = st.at.indexOf(+t); return {x:cx(c), y:cy(c), r:r}; }, th = thumb(), board = {x:G.W/2, y:G.by + G.bh/2, w:G.bw + 12, h:G.bh + 12};
      if(id === 'about') return [{x:th.x + th.w/2, y:th.y + th.h/2, w:th.w + 12, h:th.h + 12}, board]; if(id === 'sw_two' || id === 'sw_blind' || id === 'sw_mirror') return [{x:th.x + th.w/2, y:th.y + th.h/2, w:th.w + 14, h:th.h + 14}];
      if(id === 'sw_old') return [board]; return id === 'sw_tape' ? (st.tape || []).map(function(q){ var a = st.at.indexOf(q[0]), b = st.at.indexOf(q[1]); return {x:(cx(a) + cx(b))/2, y:(cy(a) + cy(b))/2, w:Math.abs(cx(a) - cx(b)) + G.s, h:Math.abs(cy(a) - cy(b)) + G.s}; }) : id === 'sw_lock' ? Object.keys(st.lock).map(at) : id === 'sw_pin' ? Object.keys(st.pin).map(at) : id === 'sw_frost' ? Object.keys(st.frost).map(at) : id === 'sw_turn' ? st.q.map(function(q, t){ return q ? at(t) : null; }) : null;
    };
    inst.waiting = function(){ if(!SRC && (SRC = sources())) tiles = {}; return !SRC; };
    inst.coachNow = function(){ return S.tut === 1 && !S.over && !S.drag && S.ready >= 1; };
    inst.coachMove = function(){ var m = R.next(st); if(!m || S.over) return null; var w = inst.where(m); return w.drag ? {kind:'drag', x:w.x, y:w.y, x2:w.x2, y2:w.y2, r:G.s*.36, trail:7, text:C.t('coSwap')} : {kind:'tap', x:w.x, y:w.y, r:G.s*.36, text:C.t('coSwapTurn')}; };
    return inst;
  }
  window.Games = window.Games || {};
  window.Games.swap = {warm:preload, id:'swap', titleKey:'gameSwap', boosters:['undo', 'hint'], ambience:'amb_shop', sounds:['clay_pick', 'clay_drop', 'ding', 'turn', 'snow', 'snow_tick', 'ratchet', 'happy', 'ui_whoosh'], generate:function(n){ return R.generate(n); }, create:create};
})();
