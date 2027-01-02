





(function(){
  'use strict';
  var C = window.Core, env = null, on = null, ROOM = 44, FREE = 10;
  var KIND = {signs:'m', syrup:'m', swap:'m', cone:'m', move:'m', plow:'m', bus:'t', dep:'t', rink:'t', bagel:'t', metro:'t'};
  var SEC = {bus:[2.8, 10], dep:[2.7, 12], rink:[4.6, 18], bagel:[10.5, 14], metro:[9, 15]};
  var WIDE = {signs:[1.32, 1.16], syrup:[1.5, 1.3], swap:[1.7, 1.45], cone:[1.6, 1.38], move:[1.5, 1.35], plow:[1.7, 1.45], t:[1.4, 1.1]};
  var HILL = {swap:.85, move:.85, cone:.85, bagel:.86};
  var TX = {en:{m:'moves left', m1:'move left', out:'Out of moves!', late:'Time is up!', outS:'So close. A few more moves would do it.', lateS:'So close. A little more time would do it.', more:'5 more moves', moreT:'20 more seconds'},
            fr:{m:'coups restants', m1:'coup restant', out:'Plus de coups!', late:'Temps écoulé!', outS:'Si près. Quelques coups de plus et ça y était.', lateS:'Si près. Un peu plus de temps et ça y était.', more:'5 coups de plus', moreT:'20 secondes de plus'}};
  function tx(k){ return (TX[C.save.lang] || TX.en)[k]; }
  function rnd(n){ var a = (n*2654435761) >>> 0; a ^= a >>> 15; a = Math.imul(a, 2246822519) >>> 0; a ^= a >>> 13; return (a >>> 0)/4294967296; }
  function at(stop){
    if(!env || !(stop > FREE) || !KIND[env.gameFor(stop)]) return false; if(env.gameFor(stop) === 'syrup' && env.num && !window.SyrupLogic.params(env.num(stop)).sort) return false;
    if(env.gameFor(stop) === 'dep' && env.num && env.num(stop) >= 4) return false;
    if(env.gameFor(stop) === 'cone' && env.num && window.RoadLogic && window.RoadLogic.params(env.num(stop)).on.roll) return false;
    if(window.Rescue && Rescue.at(stop)) return false; if(env.first && env.gameFor(stop) !== 'plow' && env.first(env.gameFor(stop)) === stop) return false;
   
    return true; }
  function amount(stop, id, ref, fails){
    var u = Math.min(1, Math.max(0, (stop - FREE)/(1000 - FREE))), e = Math.pow(u, .55), w = WIDE[id] || WIDE.t, f = (w[0] + (w[1] - w[0])*e)*(env.hard(stop) ? (HILL[id] || .9)*(stop >= 50 ? .94 : 1) : 1)*(1 + .2*Math.min(3, fails || 0))*(env.skill ? env.skill(stop) : 1)*(env.news(stop) || stop % 25 === 0 ? 1.1 : 1);
    if(KIND[id] === 'm') f = Math.max(f, (env.hard(stop) ? 1.25 : 1.3)*(env.skill ? .6 + .4*env.skill(stop) : 1)*(1 + .12*Math.min(3, fails || 0)));
    if(KIND[id] === 'm') return Math.max(Math.ceil(ref*f), ref + 2 + (fails ? 2 : 0)); var s = SEC[id]; return Math.max(30, Math.round((ref*s[0]*f + s[1])/5)*5); }
  function overNow(g){ var S = g.state; return !!(S && (S.over || S.won || S.winT >= 0)); }
  function count(){ return on.game.count ? on.game.count() : 0; }
  function left(){ return on.kind === 'm' ? Math.max(0, on.max - count()) : Math.max(0, on.max - on.t); }
  var L = window.Limit = {room:0, at:at, amount:amount, kind:function(id){ return KIND[id]; }, init:function(e){ env = e; }, tx:tx,
    prepare:function(stop){ on = null; L.room = stop && !C.save.relax && at(stop) ? ROOM : 0; return !!L.room; },
    start:function(stop, game, api, fails, G){
      on = null; if(!L.room || !game) return; var id = env.gameFor(stop), ref = game.limRef ? game.limRef() : 0; if(!ref || (game.state && game.state.fuel != null)) return;
      on = {game:game, api:api, id:id, kind:KIND[id], ref:ref, max:amount(stop, id, ref, fails), max0:amount(stop, id, ref, fails), lit:3, fell:0, t:0, go:false, idle:0, last:-1, seen:0, pop:0, out:false, used:0};
      var wh = game.where; game.where = function(id){ return /^lim_/.test(id) ? [{x:G.W/2, y:(C.cutTop || 0) - L.room + 23, r:46}] : wh ? wh.apply(game, arguments) : null; };
      if(!game.tip && !game.news) C.newTip(game, api, 'lim_' + on.kind, on.kind === 'm' ? 'limNewM' : 'limNewT');
      var was = game.continueAfterLoss; game.continueAfterLoss = function(){ if(on && on.out){ on.out = false; on.used++; on.max += on.kind === 'm' ? 5 : 20; on.idle = 0; on.pop = 1; on.game.status = 'play'; if(C.sfx.star) C.sfx.star(1); } else if(was) was(); };
    },
    stop:function(){ on = null; L.room = 0; }, active:function(){ return !!on; }, stars:stars, marks:marks, state:function(){ return on; }, left:function(){ return on ? left() : null; }, give:function(k){ if(on && k > 0){ on.max += on.kind === 'm' ? Math.ceil(k) : k; on.pop = 1; on.idle = 0; } },  touch:function(){ if(on) on.go = true; },
    update:function(dt){
      if(!on || on.out || on.game.status !== 'play') return; var S = on.game.state || {}; on.pop = Math.max(0, on.pop - dt*2.4); if(overNow(on.game)) return;
      if(on.kind === 't'){
        if(on.fell > 0) on.fell -= dt; if(!on.go) return; var a = Math.ceil(left()); on.t += dt; var b = Math.ceil(left());
        var st = stars(); if(st < on.lit){ on.lit = st; on.fell = .5; if(C.snd) C.snd('ui_tap', .45, .7); if(C.haptic) C.haptic(8); }
        if(b !== a && b <= 10){ on.pop = 1; if(b > 0 && C.snd) C.snd('ui_tap', .5, b <= 3 ? 1.35 : 1.1); if(C.haptic && b <= 3 && b > 0) C.haptic(12); }
        if(left() <= 0) lose();
      } else {
        var n = left(); if(n !== on.last){ if(on.last >= 0) on.pop = 1; on.last = n; on.idle = 0; if(n > 0 && n <= 3 && C.snd) C.snd('ui_tap', .5, 1.1); }
        if(n <= 0 && !(on.game.busy && on.game.busy()) && !S.anim){ on.idle += dt; if(on.idle > 1.5) lose(); } else on.idle = 0;
      }
    },
    draw:function(c, G){
      if(!on) return; var top = (C.cutTop || 0) - L.room, n = Math.ceil(left()), low = !on.cash && (on.kind === 'm' ? n <= 3 : n <= 10), big = on.kind === 'm' ? String(n) : Math.floor(n/60) + ':' + ('0' + n%60).slice(-2), sm = on.kind === 'm' ? tx(n === 1 ? 'm1' : 'm') : '';
      c.save(); c.font = '600 21px "Fredoka", "Poppins Text", sans-serif'; var w1 = c.measureText(big).width; c.font = '700 12.5px "Poppins Text", "Poppins", sans-serif'; var w2 = sm ? c.measureText(sm).width + 7 : 0, ic = on.kind === 't' ? 25 : 0, sr = on.kind === 't' ? 58 : 0, w = Math.max(on.kind === 't' ? 100 : 118, w1 + w2 + ic + 34) + sr, h = 34, x = (G.w || G.W)/2 - w/2, y = top + 6, p = C.save.calm ? 0 : on.pop, beat = low && !C.save.calm ? .02*Math.sin((on.game.state && on.game.state.time || 0)*7) : 0;
      c.translate(x + w/2, y + h/2); c.scale(1 + .10*p + beat, 1 + .10*p + beat); c.translate(-(x + w/2), -(y + h/2));
      C.claySlab(c, x, y, w, h, h/2, low ? '#e2604c' : '#fff3df', {lift:4, k:.6, rim:.3, pill:1});
      var ink = low ? '#ffffff' : '#4a2f55', tx0 = x + (w - sr - (w1 + w2 + ic))/2; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      if(ic){ var r = 9.5, cx = tx0 + r, cy = y + h/2, a = -Math.PI/2 + Math.PI*2*(1 - left()/on.max); C.clayBall(c, cx, cy, r, low ? '#ffd9cf' : '#f6b64c'); C.clayLine(c, [[cx, cy], [cx + Math.cos(a)*r*.62, cy + Math.sin(a)*r*.62]], '#5a3a2a', 2.4); }
      c.fillStyle = ink; c.font = '600 21px "Fredoka", "Poppins Text", sans-serif'; c.fillText(big, tx0 + ic, y + h/2 + 7.3); if(sm){ c.font = '700 12.5px "Poppins Text", "Poppins", sans-serif'; c.fillText(sm, tx0 + ic + w1 + 7, y + h/2 + 5); }
      if(sr) for(var q = 0; q < 3; q++){ var sx = x + w - sr + 1 + q*18, sy = y + h/2, lit = q < on.lit, f = q === on.lit && on.fell > 0 ? on.fell/.5 : 0; C.clayStar(c, sx, sy, 7.6, lit); if(f > 0){ c.save(); c.globalAlpha *= f; C.clayStar(c, sx + (1 - f)*4, sy + (1 - f)*(1 - f)*26, 7.6*(.7 + .3*f), true); c.restore(); } }
      c.restore();
    }};


  function marks(){ if(!on || on.kind !== 't') return null; var s = SEC[on.id], base = on.ref*s[0]*1.05 + s[1], t3 = Math.min(base, on.max0*.8); return [t3, t3 + (on.max0 - t3)*.55]; }
  function stars(){ if(!on) return 3; if(on.used) return 1; if(on.cash && on.lit) return on.lit; if(on.kind === 't'){ var m = marks(); return on.t <= m[0] ? 3 : on.t <= m[1] ? 2 : 1; } if(on.id === 'move'){ var c = count(); return c <= on.ref + 1 ? 3 : c <= on.ref + 4 ? 2 : 1; } return 3; }
  function lose(){
    on.out = true; var m = on.kind === 'm', g = on.game; g.lose = {title:tx(m ? 'out' : 'late'), sub:tx(m ? 'outS' : 'lateS'), revive:true, reviveTxt:tx(m ? 'more' : 'moreT')}; g.status = 'lost'; on.api.refresh(); }
})();
