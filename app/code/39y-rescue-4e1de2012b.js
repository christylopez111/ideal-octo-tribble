




(function(){
  'use strict';
  var C = window.Core, FIX = {9:1, 17:1, 25:1, 32:1, 41:1, 47:1, 56:1}, env = null, on = null, IW = 1236, IH = 330, PX = 100;
  var TX = {en:{title:'So close!', snow:'The snowball was faster this time. Ti\u2011Cône is fine, only a little cold.', bagel:'The bagel was faster this time. Ti\u2011Cône is fine, only full of sesame seeds.', back:'Push it back', safe:'Ti\u2011Cône is safe!', splash:'Save Ti\u2011Cône!', sub:'It is rolling down the mountain!'},
            fr:{title:'Si près!', snow:'La boule de neige a été plus rapide. Ti\u2011Cône va bien, il a juste un peu froid.', bagel:'Le bagel a été plus rapide. Ti\u2011Cône va bien, il est juste plein de graines de sésame.', back:'Repousser', safe:'Ti\u2011Cône est sauvé!', splash:'Sauve Ti\u2011Cône!', sub:'Ça dévale la montagne!'}};
  function tx(k){ return (TX[C.save.lang] || TX.en)[k]; }
  function calm(){ return !!C.save.calm || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function im(n){ var i = C.uiImg(n); return i && (i.naturalWidth || i.width) ? i : null; }
  function at(stop){
    if(!env || !(stop >= 1)) return false; if(stop <= 60) return !!FIX[stop];
    var b = Math.floor((stop - 61)/20), s0 = 61 + b*20;
    for(var s = s0 + 6; s < s0 + 19; s++) if(/^(signs|syrup)$/.test(env.gameFor(s)) && !env.hard(s)) return s === stop;
    return false;
  }
  function kind(){ return C.seasonId && C.seasonId() === 'winter' ? 'snow' : 'bagel'; }
  function hill(){ var s = C.seasonId ? C.seasonId() : 'summer'; return s === 'winter' ? 'rq_hill_winter' : s === 'fall' ? 'rq_hill_fall' : 'rq_hill_summer'; }
  var R = window.Rescue = {room:0, at:at, init:function(e){ env = e; },
    prepare:function(stop){ on = null; var y = stop && at(stop); R.room = y ? (env.gameFor(stop) === 'signs' ? 56 : 66) : 0; if(y) [hill(), kind() === 'snow' ? 'rq_snow' : 'rq_bagel', 'rq_track', 'rq_sign', 'rq_sign_summer', 'rq_sign_fall', 'tc_amazed', 'tc_sad', 'tc_clap', 'tc_think', 'tc_cheer_m', 'tc_worry', 'tc_fear', 'tc_panic', 'pl_drift', 'sg_barrier', 'sign_arret'].forEach(function(n){ C.uiImg(n); }); return y; },
    start:function(stop, game, api, fails){
      if(!R.room || !game || !game.sets) return; var d = game.sets(), ref = game.rescueRef || 12;
      on = {game:game, api:api, kind:kind(), hill:hill(), t:0, T:(14 + ref*4.3)*(1 + .3*Math.min(3, fails || 0)), p:0, x:12.1, ang:0, done:d[0], total:d[1], mode:'roll', m:0, bars:[], parts:[], time:0, bump:0, beat:0, pose:'tc_worry', drum:0};
      var was = game.continueAfterLoss; game.continueAfterLoss = function(){ if(on && on.mode === 'lost') again(); else if(was) was(); };
    },
    stop:function(){ on = null; R.room = 0; }, active:function(){ return !!on; }, state:function(){ return on; }, tx:tx,
    busy:function(){ return !!on && on.mode === 'won' && on.m < 2.3; }, blocks:function(){ return !!on && on.mode === 'lost'; },



    badge:function(c, x, y, r, t){
      var s = im(kind() === 'snow' ? 'rq_snow' : 'rq_bagel'); if(!s) return; t = t || 0; var f = Math.floor(t*5) % 12, fw = s.width/12, R1 = r*1.5, snow = kind() === 'snow'; x -= r*.45; y -= r*.35;

      var sn = C.seasonId ? C.seasonId() : 'summer', sg = im(sn === 'winter' ? 'rq_sign' : sn === 'fall' ? 'rq_sign_fall' : 'rq_sign_summer');
      if(sg && sg.width){ var k = R1/254, kk = C.save.calm ? 1 : 1 + Math.sin(t*4)*.07, dx = x + (426.1 - 255.3)*k, dy = y + (80.6 - 256.3)*k;
        C.softShade(c, x + 1, y + R1*.80, R1*.86, R1*.32, .34); c.drawImage(sg, x - 255.3*k, y - 256.3*k, sg.width*k, sg.height*k);
        c.save(); c.beginPath(); c.arc(dx, dy, 80*k*kk, 0, 6.29); c.clip(); c.drawImage(sg, 340, 0, sg.width - 340, 167, dx - 86.1*k*kk, dy - 80.6*k*kk, (sg.width - 340)*k*kk, 167*k*kk); c.restore(); return; }
      C.softShade(c, x + 1, y + R1*.78, R1*.86, R1*.34, .34); C.clayBall(c, x, y, R1, '#f2c23e');
      c.save(); c.beginPath(); c.arc(x, y, R1*.80, 0, 6.29); c.clip(); c.fillStyle = snow ? '#a9cde8' : '#f3cf8c'; c.fillRect(x - R1, y - R1, R1*2, R1*2);
      c.fillStyle = snow ? '#f4f9ff' : '#d9ecc0'; c.beginPath(); c.moveTo(x - R1, y + R1*.80); c.lineTo(x + R1, y - R1*.20); c.lineTo(x + R1, y + R1); c.lineTo(x - R1, y + R1); c.closePath(); c.fill();
      var b = R1*.46, hop = Math.abs(Math.sin(t*5))*R1*.05, bx = x + R1*.12, by = y - R1*.18 - hop;
      if(C.clayArc){ C.clayArc(c, bx, by, b*1.2, -1.15, -.4, '#ffffff', Math.max(1.6, R1*.07)); C.clayArc(c, bx, by, b*1.42, -1.0, -.55, '#ffffff', Math.max(1.3, R1*.055)); }
      if(snow) snowball(c, -t*1.6, bx, by, b); else c.drawImage(s, f*fw, 0, fw, s.height, bx - b, by - b, b*2, b*2);
      c.restore();
      var k = 1 + Math.sin(t*4)*.07, dr = R1*.36*k, dx = x + R1*.70, dy = y - R1*.70; C.softShade(c, dx + .5, dy + dr*.8, dr*.8, dr*.3, .3); C.clayBall(c, dx, dy, dr, '#e2564b');
      c.save(); c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + Math.round(dr*1.5) + 'px "Fredoka", "Poppins Text", sans-serif'; c.fillText('!', dx, dy + dr*.06); c.restore();
    },
    more:function(){ if(!on || on.mode !== 'roll' || on.t < 1) return false; on.t = Math.max(0, on.t - on.T*.35); on.bump = 1; if(C.snd) C.snd('thud_heavy', .6, 1.1); return true; },
    update:update, draw:draw};
  function again(){ on.used = 1; on.mode = 'roll'; on.m = 0; on.t = on.T*.30; on.game.status = 'play'; on.game.lose = null; on.bump = 1; if(C.snd) C.snd('thud_heavy', .7, 1.1); on.api.refresh(); }
  function sm(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return t*t*(3 - 2*t); }


  var GW = [.34, .35, .38, .42, .50, .62, .78, 1.00, 1.30, 1.65, 2.05, 2.45, 2.75, 3.00, 3.20];
  function ground(x){
    if((on ? on.hill : hill()) !== 'rq_hill_winter') return (.50 + 1.62*sm((x - 3)/10.2) + .10*Math.sin(x*1.7)*sm((x - 3)/3) - .04)*.98;
    x = x < 0 ? 0 : x > 13.999 ? 13.999 : x; var i = Math.floor(x), t = x - i, p0 = GW[Math.max(0, i - 1)], p1 = GW[i], p2 = GW[i + 1], p3 = GW[Math.min(14, i + 2)];
    return .5*((2*p1) + (p2 - p0)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t*t + (3*p1 - p0 - 3*p2 + p3)*t*t*t);
  }
  function rad(){ return on.kind === 'snow' ? .46 + .34*Math.min(1, on.p) : .66; }
  function puff(x, y, n, col, v){ for(var i = 0; i < n; i++){ var a = Math.random()*6.283, s = (.4 + Math.random())*v; on.parts.push({x:x, y:y, vx:Math.cos(a)*s, vy:Math.abs(Math.sin(a))*s*1.1 + .4, r:.05 + Math.random()*.10, t:0, T:.7 + Math.random()*.5, c:col[i % col.length]}); } }
  var SN = ['#f7f6f2', '#edece8', '#e1e1dc'], CR = ['#d99a4e', '#f5e6c0', '#c47f35', '#f7ecd2'];
  function update(dt){
    if(!on) return; var o = on, g = o.game, r, hit = 2.02; o.time += dt;
    for(var i = o.parts.length - 1; i >= 0; i--){ var q = o.parts[i]; q.t += dt; if(q.t > q.T){ o.parts.splice(i, 1); continue; } q.vy -= 5.2*dt; q.x += q.vx*dt; q.y += q.vy*dt; }
    o.bars.forEach(function(b){ b.t += dt; }); o.bars = o.bars.filter(function(b){ return b.t < b.T; });
    if(o.bump > 0) o.bump = Math.max(0, o.bump - dt*1.6);
    if(o.mode === 'roll'){
      if(g.status !== 'play') return;
      var d = g.sets(); o.total = d[1];
      if(d[0] > o.done){
        o.done = d[0]; r = rad();
        if(d[0] >= d[1]){ o.mode = 'won'; o.m = 0; o.bars.push({x:o.x - r - .62, t:0, T:9, last:1}); if(C.snd) C.snd('cone_set', .6, .8); return; }
        o.bars.push({x:Math.max(3.0, o.x - r - .55), t:0, T:2.6}); o.t = Math.max(0, o.t - Math.max(5, o.T*.10)); o.bump = 1; if(C.snd){ C.snd('thud_heavy', .55, 1.15); C.snd('cone_set', .5, 1); } if(C.haptic) C.haptic([14, 24, 14]); if(!calm()) o.api.shake(.12);
        puff(o.x - r, ground(o.x) + r*.8, 8, o.kind === 'snow' ? SN : CR, 1.3);
      } else if(d[0] < o.done) o.done = d[0];
      o.t += dt; if(C.save.relax) o.t = Math.min(o.t, o.T*.32);
      var u = Math.min(1, o.t/o.T); o.p = 1 - Math.pow(1 - u, 1.75); r = rad(); var want = 12.1 - (12.1 - hit - r)*o.p, was = o.x; o.x += (want - o.x)*(1 - Math.exp(-dt*(o.bump > 0 ? 5 : 12))); o.ang += (was - o.x)/r;


      if(o.low == null || o.x < o.low) o.low = o.x;
      if(o.kind === 'snow' && !calm()){ o.spray = (o.spray || 0) + Math.max(0, was - o.x)*7 + dt*(.6 + 1.6*o.p); while(o.spray >= 1){ o.spray -= 1; var gy0 = ground(o.x); o.parts.push({x:o.x + r*(.15 + Math.random()*.55), y:gy0 + r*(.05 + Math.random()*.35), vx:.35 + Math.random()*1.1, vy:.9 + Math.random()*1.5, r:.028 + Math.random()*.05, t:0, T:.45 + Math.random()*.45, c:SN[(Math.random()*3) | 0]}); } }
      o.pose = o.bump > .3 ? 'tc_clap' : o.p < .45 ? 'tc_worry' : o.p < .80 ? 'tc_fear' : 'tc_panic';
      o.drum -= dt; var near = Math.max(0, (o.p - .55)/.45);
      if(o.drum <= 0 && !C.save.relax){ if(near > 0){ if(C.snd) C.snd('thud', .16 + .26*near, .55 + .1*near); if(C.haptic && near > .5) C.haptic(6 + Math.round(8*near)); o.beat = 1; } else if(C.snd) C.snd('snow', .16, .5); o.drum = 1.25 - .72*near; }
      o.beat = Math.max(0, o.beat - dt*3);
      if(u >= 1){ o.mode = 'lost'; o.m = 0; puff(1.5, .9, 26, o.kind === 'snow' ? SN : CR, 2.3); if(C.snd){ C.snd('crunch', .8, .7); C.snd('thud_heavy', .7, .8); } if(C.haptic) C.haptic(60); if(!calm()) o.api.shake(.4); }
      return;
    }
    var m0 = o.m; o.m += dt;
    if(o.mode === 'won'){
      r = rad(); var bx = o.bars.length ? o.bars[o.bars.length - 1].x : 3;
      if(o.m < .30){ var v = (o.x - bx - r*.92)*Math.min(1, dt*9); o.x -= v; o.ang += v/r; }
      if(m0 < .30 && o.m >= .30){ if(C.snd){ C.snd('thud_heavy', .8, .9); C.snd('crunch', .6, 1); } if(C.haptic) C.haptic([30, 40, 30]); if(!calm()) o.api.shake(.22); puff(o.x - r*.5, ground(o.x) + r, 30, o.kind === 'snow' ? SN : CR, 2.4); }
      if(o.kind !== 'snow' && o.m > .30){ o.x += dt*3.4*Math.min(1, (o.m - .30)*2.2); o.ang -= dt*3.4*Math.min(1, (o.m - .30)*2.2)/r; }
      if(m0 < .75 && o.m >= .75){ o.pose = 'tc_cheer_m'; if(C.snd) C.snd('happy', .5, 1.1); if(C.sfx.star) C.sfx.star(1); }
      if(m0 < 2.3 && o.m >= 2.3) o.api.refresh();
    } else if(o.mode === 'lost' && m0 < 1.55 && o.m >= 1.55){
      g.lose = {title:tx('title'), sub:tx(o.kind), revive:!o.used, free:true, reviveTxt:tx('back')};  g.status = 'lost'; o.api.refresh();
    }
  }




  function trail(c, tk, up, dn){
    var TW = tk.width, TH = tk.height, per = TW/3.4, i, pa, pb, ua, ub, s0, w, o, e, wx;
    function tri(p){ var t = Math.floor(p/TW), q = p - t*TW; return t % 2 ? TW - q : q; }
    for(i = 0; i + 1 < up.length; i++){
      pa = (12.1 - up[i][2])*per; pb = (12.1 - up[i + 1][2])*per; if(pb - pa < .5) continue; ua = tri(pa + .01); ub = tri(pb - .01); s0 = Math.min(ua, ub); w = Math.abs(ub - ua); if(w < .5) continue;
      o = ub >= ua ? i : i + 1; e = ub >= ua ? i + 1 : i; wx = Math.min(w + 1, TW - s0);
      c.save(); c.transform((up[e][0] - up[o][0])/w, (up[e][1] - up[o][1])/w, (dn[o][0] - up[o][0])/TH, (dn[o][1] - up[o][1])/TH, up[o][0], up[o][1]); c.drawImage(tk, s0, 0, wx, TH, 0, 0, wx, TH); c.restore();
    }
  }
  var SB = null;
  function snowball(c, a, x, y, R1, g){
    var s = im('rq_snow'); if(!s) return; var n = s.height, k = Math.max(0, Math.min(2.999, (g == null ? .45 : g)*3)), i = Math.floor(k), f = k - i, b; f = f < .3 ? 0 : f > .7 ? 1 : (f - .3)/.4;
    if(!SB){ SB = document.createElement('canvas'); SB.width = SB.height = n; } b = SB.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, n, n);
    b.translate(n/2, n/2); b.rotate(a); b.drawImage(s, i*n, 0, n, n, -n/2, -n/2, n, n); if(f > 0){ b.globalAlpha = f; b.drawImage(s, (i + 1)*n, 0, n, n, -n/2, -n/2, n, n); b.globalAlpha = 1; }
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-atop'; b.drawImage(s, 4*n, 0, n, n, 0, 0, n, n); b.globalCompositeOperation = 'source-over'; c.drawImage(SB, x - R1, y - R1, R1*2, R1*2);
  }
  function roll(c, x, y, r){
    if(on.kind === 'snow'){ snowball(c, -on.ang, x, y, r*1.09, Math.min(1, Math.max(0, (12.1 - on.x)/9.2))); return; } var s = im('rq_bagel'); if(!s) return; var th = 2.0943951, a = ((on.ang % th) + th) % th, f = Math.floor(a/th*12) % 12, fw = s.width/12, R1 = r*1.10;
    c.drawImage(s, f*fw, 0, fw, s.height, x - R1, y - R1, R1*2, R1*2);
  }
  function draw(c, G){
    if(!on) return; var o = on, cut = (C.cutTop || 0) - R.room, W = Math.min(G.W - 14, 620), k = (W - 16)/IW, H = IH*k + 16, x0 = (G.W - W)/2, y0 = 5 + cut, u = PX*k, still = calm();
    var ix = x0 + 8, iy = y0 + 8, iw = W - 16, ih = IH*k, X = function(x){ return ix + x*u; }, Y = function(y){ return iy + ih - y*u; }, pic = im(o.hill), pl = im('ui_card');
    C.softRect(c, x0 + 3, y0 + 6, W - 6, H, 18, .34);
    if(pl) C.nineSlice(c, pl, 0, 0, pl.width, pl.height, x0, y0, W, H, 62, 15); else { c.fillStyle = '#efe2c8'; C.rrect(c, x0, y0, W, H, 16); c.fill(); }
    c.save(); C.rrect(c, ix, iy, iw, ih, 11); c.clip();
    if(pic) c.drawImage(pic, ix, iy, iw, ih); else { c.fillStyle = '#e8eef8'; c.fillRect(ix, iy, iw, ih); }
    if(C.night){ c.fillStyle = 'rgba(28,34,92,.40)'; c.fillRect(ix, iy, iw, ih); var gl = c.createRadialGradient(X(1.4), Y(1.1), 2, X(1.4), Y(1.1), 2.6*u); gl.addColorStop(0, 'rgba(255,206,120,.55)'); gl.addColorStop(1, 'rgba(255,206,120,0)'); c.fillStyle = gl; c.fillRect(ix, iy, iw, ih); }
    var r = rad(), gx = o.x, gy = ground(gx), lost = o.mode === 'lost', won = o.mode === 'won', free = won && o.m > .75;

    var tcx = 1.28, tcy = ground(tcx) - .10, th = 1.52, ps = im(o.pose) || im('tc_sad'), tremble = !still && o.p > .8 && o.mode === 'roll' ? Math.sin(o.time*38)*.012 : 0, hop = free && !still ? Math.abs(Math.sin((o.m - .75)*7))*.34*Math.max(0, 1 - (o.m - .75)/1.4) : 0, sink = lost ? Math.min(1, o.m/.15)*.62 : free ? 0 : .10;
    C.softShade(c, X(tcx + .10), Y(tcy + .06), .62*u, .15*u, .26);
    if(ps && window.DetourSolid){ var tw = th*(ps.naturalWidth || ps.width)/(ps.naturalHeight || ps.height); c.save(); c.beginPath(); c.rect(ix, iy, iw, Y(tcy) - iy + 1); c.clip(); window.DetourSolid.draw(c, ps, X(tcx + tremble), Y(tcy + hop - sink*th), tw*u, th*u, o.time, {still:still, seed:.4, big:1.1}); c.restore(); }
    if(o.kind === 'snow'){ var dr = im('pl_drift'); if(dr){ var dh = lost ? .92 : free ? .30 : .42; c.save(); c.beginPath(); c.ellipse(X(tcx + .04), Y(tcy - .02), (lost ? 1.15 : .86)*u, dh*u, 0, Math.PI, 0); c.ellipse(X(tcx + .04), Y(tcy - .02), (lost ? 1.15 : .86)*u, .16*u, 0, 0, Math.PI); c.clip(); c.drawImage(dr, X(tcx - 1.2), Y(tcy + dh + .06), 2.4*u, (dh + .34)*u*1.5); c.restore(); } }
    else if(!free){ c.save(); c.translate(X(tcx + .05), Y(tcy + .02)); var sg = c.createLinearGradient(0, -.2*u, 0, .2*u); sg.addColorStop(0, '#d98a35'); sg.addColorStop(1, '#a85c1c'); c.fillStyle = sg; c.beginPath(); c.ellipse(0, 0, .86*u, .17*u, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,236,190,.55)'; c.beginPath(); c.ellipse(-.30*u, -.05*u, .26*u, .035*u, -.05, 0, 6.283); c.fill(); c.restore(); }

    var br = im('sg_barrier');
    o.bars.forEach(function(b){ if(!br) return; var h = .98, w = h*br.width/br.height, up = Math.min(1, b.t/.16), out = b.last ? 0 : Math.max(0, (b.t - b.T + .5)/.5), by = ground(b.x), wob = still ? 0 : Math.sin(b.t*26)*.10*Math.max(0, 1 - b.t/.7);
      c.save(); c.globalAlpha *= 1 - out; C.softShade(c, X(b.x), Y(by), w*.42*u, .10*u, .22); c.translate(X(b.x), Y(by - .04)); c.rotate(wob + out*.9); c.scale(1, C.easeOutBack ? C.easeOutBack(up) : up); c.drawImage(br, -w/2*u, -h*u, w*u, h*u); var sa = im('sign_arret'); if(sa) c.drawImage(sa, -.27*u, -(h*.676 + .27)*u, .54*u, .54*u); c.restore(); });

    var gone = won && o.kind === 'snow' && o.m > .30 ? Math.min(1, (o.m - .30)/.22) : lost && o.m > .1 && o.kind === 'snow' ? Math.min(1, (o.m - .1)/.25) : 0;
    if(o.kind === 'snow' && o.low != null && o.low < 12){
      var up = [], dn = [], xa; for(xa = Math.min(12.1, 13); xa >= o.low - .001; xa -= .2){ var xr = Math.max(xa, o.low), rr = .46 + .34*Math.min(1, Math.max(0, (12.1 - xr)/9.2)), yy = ground(xr) + .03, hw = rr*.22; up.push([X(xr), Y(yy + hw), xr]); dn.push([X(xr), Y(yy - hw*.75)]); }
      if(up.length > 1){ c.save(); c.globalAlpha *= 1 - gone*.5; c.beginPath(); up.forEach(function(q, i){ if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); for(var di = dn.length - 1; di >= 0; di--) c.lineTo(dn[di][0], dn[di][1]); c.closePath(); var tk = im('rq_track'); c.fillStyle = tk ? 'rgba(150,153,147,.10)' : 'rgba(132,156,198,.26)'; c.fill();
        if(tk) trail(c, tk, up, dn); else { c.beginPath(); dn.forEach(function(q, i){ if(i) c.lineTo(q[0], q[1] + 1.5); else c.moveTo(q[0], q[1] + 1.5); }); c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); } c.restore(); }
    }
    if(gone < 1 && gx < 14){ var jig = still ? 0 : Math.abs(Math.sin(o.time*7.3))*.035, sq = still || o.mode !== 'roll' ? 0 : Math.max(0, 1 - jig/.035)*.055; c.save(); c.globalAlpha *= 1 - gone; C.softShade(c, X(gx + r*.35), Y(gy + .02), r*(.95 + sq*2)*u, .17*u, .34);
      if(o.kind === 'snow' && o.mode === 'roll'){ var bk = still ? 0 : Math.sin(o.time*9)*.012; C.clayBall(c, X(gx - r*.78), Y(gy + r*.10 + bk), r*.20*u, '#f1f0ec'); C.clayBall(c, X(gx - r*.55), Y(gy + r*.04 - bk), r*.24*u, '#f7f6f2'); C.clayBall(c, X(gx - r*.98), Y(gy + r*.03), r*.13*u, '#e6e6e1'); }
      c.translate(X(gx), Y(gy)); c.scale(1 + sq*.8, 1 - sq); c.translate(-X(gx), -Y(gy)); roll(c, X(gx), Y(gy + r*.93 + jig), r*u*(1 + gone*.35)); c.restore(); }
    o.parts.forEach(function(q){ var a = 1 - q.t/q.T; c.globalAlpha = Math.min(1, a*2); C.clayBall(c, X(q.x), Y(q.y), Math.max(.6, q.r*u), q.c); c.globalAlpha = 1; });
    if(o.mode === 'roll' && o.beat > 0 && o.p > .6){ c.strokeStyle = 'rgba(236,96,60,' + (.65*o.beat*Math.min(1, (o.p - .6)*3)).toFixed(3) + ')'; c.lineWidth = 5; C.rrect(c, ix + 1.5, iy + 1.5, iw - 3, ih - 3, 10); c.stroke(); }
    c.restore();
  }
})();
