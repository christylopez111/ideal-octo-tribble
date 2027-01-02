






(function(){
  'use strict';
  var C = window.Core, L = null, DIM = .56, TIMED = {traffic:1, find:1, bagel:1};
  function clear(){ if(L) document.documentElement.classList.remove('teaching'); lit(null); L = null; }
  function lit(id){ var a = document.querySelectorAll('.boost.teach'); for(var i = 0; i < a.length; i++) a[i].classList.remove('teach'); if(id){ var b = document.querySelector('[data-boost="' + id + '"]'); if(b) b.classList.add('teach'); return b; } return null; }

  function start(o){
    clear(); if(window.__noLesson || (!o.steps.length && !o.hand)){ if(o.done) o.done(); return false; }
    L = {o:o, G:o.G, i:0, t:-(o.wait || .75), life:0, fade:1, hand:false, bad:0, here:0, veil:null, was:null, vt:0, key:'', said:-1, hop:9};
    if(!o.steps.length) hand(); return true;
  }
  function step(){ return L && !L.hand && L.fade === 1 ? L.o.steps[L.i] : null; }
  function dur(s){ return Math.max(2.7, Math.min(7.5, 1.5 + s.text.length*.058)); }
  function active(){ return !!L && L.fade === 1; }
  function busy(){ return !!(L && !L.hand && L.fade === 1); }
  function holds(){ return busy() && L.t >= 0 && (TIMED[L.o.id] || L.o.game.timed); }
  function hand(){ L.hand = true; L.t = 0; lit(null); document.documentElement.classList.remove('teaching'); if(L.o.done){ var f = L.o.done; L.o.done = null; f(); } if(!L.o.hand) end(); }
  function end(){ if(L && L.fade === 1){ L.fade = .999; lit(null); document.documentElement.classList.remove('teaching'); if(L.o.done){ var f = L.o.done; L.o.done = null; f(); } } }
  function next(){ L.i++; L.t = 0; if(L.i >= L.o.steps.length) hand(); }
  function tick(dt){
    if(!L) return; if(L.fade < 1){ L.fade -= dt*3.4; if(L.fade <= 0) clear(); return; }
    if(L.o.game.status !== 'play'){ end(); return; }
    L.t += dt; L.life += dt; L.hop += dt; if(L.here > 0) L.here -= dt; var s = step();
    if(s){ if(L.t >= 0 && L.said !== L.i){ L.said = L.i; L.hop = 0; document.documentElement.classList.add('teaching'); if(s.pw) lit(s.pw); if(C.sfx.pop) C.sfx.pop(); C.haptic(8); } if(L.t > dur(s)) next(); return; }
    var g = L.o.game, asked = g.coachNow && g.coachNow(); if(asked) L.asked = 1; if((L.asked && !asked && !L.down) || L.t > 40 || (!L.asked && L.t > 9)) end();
  }

  function lights(){
    var g = L.o.game, s = step(), a = null;
    if(s){ try { a = s.pw ? null : g.spot ? g.spot(s.spot) : null; } catch(e){ a = null; } return (a || []).filter(function(q){ return q && isFinite(q.x) && isFinite(q.y); }).slice(0, 9).map(function(q){ return q.w ? {x:q.x, y:q.y, w:q.w, h:q.h, r:q.h/2} : {x:q.x, y:q.y, r:Math.max(24, q.r || 34)}; }); }
    var m = g.coachMove && g.coachNow && g.coachNow() ? g.coachMove() : null; if(!m) return null;
    if(m.path && m.path.length) m = {kind:'drag', path:m.path, r:m.r, r2:m.r2, x:m.path[0].x, y:m.path[0].y, x2:m.path[m.path.length - 1].x, y2:m.path[m.path.length - 1].y}; var r = Math.max(30, (m.r || 26)*1.45); a = [{x:m.x, y:m.y, r:r}]; if(m.kind === 'drag' || m.kind === 'swipe'){ var n = Math.max(1, Math.min(6, Math.round(Math.hypot(m.x2 - m.x, m.y2 - m.y)/Math.max(30, r*.9)))); if(m.path) m.path.forEach(function(q){ a.push({x:q.x, y:q.y, r:r}); }); else for(var i = 1; i <= n; i++) a.push({x:m.x + (m.x2 - m.x)*i/n, y:m.y + (m.y2 - m.y)*i/n, r:Math.max(30, i === n ? (m.r2 || m.r || 26)*1.45 : r*.8)}); }
    return a;
  }
  function makeVeil(a, dim){
    var G = L.G, z = .5, v = document.createElement('canvas'), x = v.getContext('2d'); v.width = Math.ceil(G.W*z); v.height = Math.ceil(G.H*z); x.scale(z, z);
    x.fillStyle = 'rgba(38,26,58,' + dim + ')'; x.fillRect(0, 0, G.W, G.H); x.globalCompositeOperation = 'destination-out';
    a.forEach(function(o){ if(o.w){ x.save(); x.shadowColor = '#000'; x.shadowBlur = 9; x.fillStyle = '#000'; C.rrect(x, o.x - o.w/2, o.y - o.h/2, o.w, o.h, Math.min(18, o.h/2.2)); x.fill(); x.fill(); x.restore(); return; } var R = o.r*1.55, g = x.createRadialGradient(o.x, o.y, o.r*.82, o.x, o.y, R); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(o.x, o.y, R, 0, 6.29); x.fill(); }); return v;
  }
  function draw(c){
    if(!L || L.t < 0 && !L.hand) return; var G = L.G, s = step(), a = L.fade < 1 ? null : lights();
    if(a){
      var dim = s ? (a.length ? DIM : .30) : .40, key = dim + '|' + G.W + '|' + G.H + '|' + a.map(function(q){ return Math.round(q.x/3) + ',' + Math.round(q.y/3) + ',' + Math.round((q.w || q.r)/3); }).join(';');
      if(key !== L.key){ L.key = key; L.was = L.va > .05 ? L.veil : null; L.veil = makeVeil(a, dim); L.vt = L.life; }
    }
    L.va = (L.va || 0) + ((a ? 1 : 0) - (L.va || 0))*.14;
    if(L.veil){ var f = Math.min(1, (L.life - L.vt)*3.4); c.save(); if(L.was && f < 1){ c.globalAlpha = L.fade*L.va*(1 - f); c.drawImage(L.was, 0, 0, G.W, G.H); } c.globalAlpha = L.fade*L.va*f; c.drawImage(L.veil, 0, 0, G.W, G.H); c.restore(); }
    if(s && a){
      a.forEach(function(q, i){ if(q.w){ frame(c, q); return; } if(i < 6 && q.r < 92 && C.clayRing) C.clayRing(c, q.x, q.y, q.r*(1.06 + .035*Math.sin(L.life*5 + i)), '#f8cf7c', Math.min(1, L.t*3), L.life*.3 + i); });
      bubble(c, s, a);
    } else if(L.hand && L.here > 0 && a && a[0] && C.clayRing) C.clayRing(c, a[0].x, a[0].y, a[0].r*(1 + 1.3*L.here), '#ff7a59', Math.min(1, L.here*2.4), 0);
  }

  function frame(c, q){
    if(C.clayRope){ var w0 = q.w + 10, h0 = q.h + 10; c.save(); c.globalAlpha = Math.min(1, L.t*3); C.clayRope(c, q.x - w0/2, q.y - h0/2, w0, h0, Math.min(20, h0/2.2), '#f8cf7c', 7, 1 + .012*Math.sin(L.life*5)); c.restore(); return; }
    var g = 4 + 2*Math.sin(L.life*5), w = q.w + g*2, h = q.h + g*2; c.save(); c.globalAlpha = Math.min(1, L.t*3); c.lineJoin = 'round';
    [['rgba(60,30,10,.28)', 9, 3], ['#d98f1c', 8, 0], ['#f8cf7c', 6, -1], ['rgba(255,240,200,.75)', 2, -2.2]].forEach(function(s){ c.strokeStyle = s[0]; c.lineWidth = s[1]; C.rrect(c, q.x - w/2, q.y - h/2 + s[2], w, h, Math.min(20, h/2.2)); c.stroke(); }); c.restore();
  }

  function bubble(c, s, a){
    var G = L.G, t = L.t, d = dur(s), top = 1e9, bot = -1e9, W = Math.min(G.W - 28, 366), figH = 86, tx = 80, lines = [], cur = '', y, fs = 17;
    c.save(); c.font = '800 ' + fs + 'px "Poppins Text", sans-serif'; s.text.split(' ').forEach(function(w){ var q = cur ? cur + ' ' + w : w; if(c.measureText(q).width > W - tx - 34 && cur){ lines.push(cur); cur = w; } else cur = q; }); if(cur) lines.push(cur);
    var h = Math.max(74, lines.length*22 + 26); a.forEach(function(q){ top = Math.min(top, q.y - (q.w ? q.h/2 + 8 : q.r*1.2)); bot = Math.max(bot, q.y + (q.w ? q.h/2 + 8 : q.r*1.2)); });
    if(s.pw) y = G.H - h - 22; else if(!a.length) y = G.H*.44 - h/2; else { var up = top - 14 - h, dn = bot + 30; y = dn + h < G.H - 16 ? dn : up > 96 ? up : (top - 96 > G.H - bot ? Math.max(92, up) : Math.min(G.H - h - 14, dn)); if(bot - top > G.H*.62) y = Math.max(96, Math.min(G.H - h - 16, (top + bot)/2 - h/2)); }
    y = Math.max(92, Math.min(G.H - h - 12, y));
    var on = Math.min(1, t*4.5), off = Math.min(1, (d - t)*5), k = (C.easeOutBack ? .72 + .28*C.easeOutBack(on) : on)*Math.max(.01, .9 + .1*off), x = (G.W - W)/2, cx = G.W/2, cy = y + h/2;
    c.globalAlpha = Math.max(0, Math.min(on*1.4, off, 1)); c.translate(cx, cy + Math.sin(L.life*2.1)*1.4); c.scale(k, k); c.translate(-cx, -cy);
    if(!C.clayPlate(c, x, y, W, h)){ C.softRect(c, x + 3, y + 6, W - 6, h, 22, .42); C.claySlab(c, x, y, W, h, 24, '#fff6e2', {lift:0, k:.7}); }
    var mood = t % 3.1 < 1.5 ? 'tc_point' : 'tc_wave1', im = C.uiImg(mood), hop = L.hop < .5 ? Math.sin(L.hop/.5*Math.PI)*12 : Math.max(0, Math.sin(L.life*3.2))*2;
    if(im && im.naturalWidth){ var fw = figH*im.naturalWidth/im.naturalHeight; if(C.softShade) C.softShade(c, x + tx/2 + 2, y + h - 11, 24, 5, .24); if(!C.ticone(c, mood, x + tx/2 + 2, y + h - 10 - hop, figH, L.life, null)) c.drawImage(im, x + tx/2 + 2 - fw/2, y + h - 10 - figH - hop, fw, figH); }
    c.fillStyle = C.plateInk ? C.plateInk() : '#4a3428'; c.textAlign = 'left'; c.textBaseline = 'middle'; var y0 = y + h/2 - (lines.length - 1)*11; lines.forEach(function(l, i){ c.fillText(l, x + tx + 6, y0 + i*22 + 1); });
    if(t > 1.1){ var q = .5 + .5*Math.sin((t - 1.1)*5 - 1.57), px = x + W - 26 + q*3, py = y + h - 22; c.globalAlpha *= Math.min(1, (t - 1.1)*2)*.9; c.fillStyle = '#e8894f'; c.beginPath(); c.moveTo(px - 4, py - 6); c.quadraticCurveTo(px + 5, py - 1, px + 5, py); c.quadraticCurveTo(px + 5, py + 1, px - 4, py + 6); c.quadraticCurveTo(px - 6, py, px - 4, py - 6); c.fill(); }
    c.restore();
  }

  function pointer(type, x, y){
    if(!L || L.fade < 1) return false;
    if(!L.hand){ if(type === 'down'){ L.eat = true; if(L.t > .3) next(); } return true; }
    if(L.eat){ if(type === 'up') L.eat = false; return true; }
    if(type === 'down'){ var g = L.o.game, m = g.coachNow && g.coachNow() && g.coachMove ? g.coachMove() : null; L.down = true; if(!m || m.kind === 'swipe' || L.bad > 2) return false; if(m.path && m.path.length) m = {x:m.path[0].x, y:m.path[0].y, r:m.r};
      if(Math.hypot(x - m.x, y - m.y) > Math.max(62, (m.r || 26)*2.1)){ L.bad++; L.here = .7; L.skip = true; if(C.sfx.bumpTone) C.sfx.bumpTone(); return true; } return false; }
    if(L.skip){ if(type === 'up'){ L.skip = L.down = false; } return true; }
    if(type === 'up'){ L.down = false; L.ups = (L.ups || 0) + 1; if(L.ups >= 3) end(); }
    return false;
  }
  function size(G){ if(L){ L.G = G; L.key = ''; } }
  window.Lesson = {start:start, stop:clear, tick:tick, draw:draw, pointer:pointer, active:active, busy:busy, holds:holds, size:size, __state:function(){ return L && {i:L.i, t:L.t, hand:L.hand, fade:L.fade, step:step(), lights:L.fade === 1 ? lights() : null, y:0}; }};
})();
