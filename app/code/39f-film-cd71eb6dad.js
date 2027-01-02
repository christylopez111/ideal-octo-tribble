





(function(){
  'use strict';
  var C = window.Core;
  var SHOT = 2.8, FADE = 0.75, TITLE = 3.0;


  var SHOTS = [
    {img:'film_1', focus:[0.5, 0.6], steam:[], amb:'amb_fire', fx:'oven_in',
     en:['Bagels from the wood oven', 'Rolled by hand, baked all night'], fr:['Bagels du four à bois', 'Roulés à la main, cuits toute la nuit']},
    {img:'film_2', focus:[0.5, 0.52], steam:[], amb:'amb_shack', fx:'pour',
     en:['Maple taffy on snow', 'Roll it on a stick, quick!'], fr:['Tire d’érable sur la neige', 'Enroule-la sur un bâton, vite!']},
    {img:'film_3', focus:[0.48, 0.47], steam:[[0.47, 0.36]], amb:'amb_bakery', fx:'crunch',
     en:['Poutine', 'Fries, squeaky curds and gravy'], fr:['Poutine', 'Frites, fromage en grains et sauce brune']},
    {img:'film_4', focus:[0.46, 0.47], steam:[], amb:'amb_shop', fx:'dough',
     en:['Smoked meat on rye', 'Piled high, with mustard'], fr:['Smoked meat sur pain de seigle', 'Bien garni, avec moutarde']},
    {img:'film_5', focus:[0.5, 0.5], steam:[[0.5, 0.33]], amb:'amb_shack', fx:'pour',
     en:['Sugar shack breakfast', 'Pancakes drowned in maple syrup'], fr:['Repas de cabane à sucre', 'Crêpes noyées de sirop d’érable']},
    {img:'film_6', focus:[0.42, 0.55], steam:[], amb:'amb_street', fx:'clink0',
     en:['Café au lait on the terrace', 'A croissant, and the city wakes up'], fr:['Café au lait en terrasse', 'Un croissant, et la ville se réveille']}
  ];
  var END = {en:['Hungry yet?', 'Montréal is waiting.'], fr:['Une petite faim?', 'Montréal t’attend.']};
  var SKIP = {en:'Skip', fr:'Passer'};

  function pic(n){ return C.uiImg(n); }
  function preload(){ SHOTS.forEach(function(s){ pic(s.img); }); pic('logo'); }

  var root = null, cv = null, ctx = null, t = 0, last = 0, onDone = null, raf = 0, fired = {}, calm = false;
  function lang(){ return C.save.lang === 'fr' ? 'fr' : 'en'; }
  function total(){ return SHOTS.length*SHOT + TITLE; }

  function build(){
    root = document.createElement('div'); root.id = 'film'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Détour!');
    cv = document.createElement('canvas'); root.appendChild(cv);
    var b = document.createElement('button'); b.className = 'film-skip'; b.type = 'button'; b.textContent = SKIP[lang()];
    b.addEventListener('click', function(e){ e.stopPropagation(); C.sfx.tap && C.sfx.tap(); finish(); });
    root.appendChild(b);
    root.addEventListener('pointerdown', function(){ C.ensureAudio && C.ensureAudio(); });
    document.body.appendChild(root);
    ctx = cv.getContext('2d'); size();
    window.addEventListener('resize', size);
  }
  function size(){
    if(!cv) return;
    var d = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(window.innerWidth*d); cv.height = Math.round(window.innerHeight*d);
    cv.style.width = window.innerWidth + 'px'; cv.style.height = window.innerHeight + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function cover(im, W, H, z, focus){
    var s = Math.max(W/im.width, H/im.height)*z, w = im.width*s, h = im.height*s;
    var x = W/2 - focus[0]*w, y = H/2 - focus[1]*h;
    x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y));
    return {x:x, y:y, w:w, h:h, s:s};
  }
  function steam(c, r, pts, tt, a){
    pts.forEach(function(p, j){
      var bx = r.x + p[0]*r.w, by = r.y + p[1]*r.h, u = r.s*120;
      for(var i = 0; i < 4; i++){
        var ph = (tt*0.35 + i/4 + j*0.17) % 1, sx = bx + Math.sin(tt*0.8 + i*1.9 + j)*u*0.12, sy = by - ph*u*1.1;
        C.smoke(c, sx, sy, u*(0.14 + ph*0.34), 0.5*a*Math.sin(Math.PI*Math.min(1, ph*1.15)), tt*0.25 + i + j);
      }
    });
  }

  function caption(c, W, H, lines, k){
    if(k <= 0) return;
    var e = C.easeOutBack(Math.min(1, k)), y = H - 132 + (1 - e)*40, pw = Math.min(W - 36, 360), px = (W - pw)/2;
    c.save(); c.globalAlpha = Math.min(1, k*1.6);
    C.claySlab(c, px, y, pw, 78, 26, C.ink('#fbefe2', '#54497f'), {lift:8, k:0.8, rim:0});
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = C.ink('#4a3428'); c.font = '25px "Fredoka", "Poppins Text", sans-serif'; C.fitText(c, lines[0], W/2, y + 28, pw - 28);
    c.fillStyle = C.ink('#8a6a56', '#d8ccf0'); c.font = '700 14px "Poppins Text", sans-serif'; C.fitText(c, lines[1], W/2, y + 56, pw - 28);
    c.restore();
  }
  function grade(c, W, H, a){
    c.save(); c.globalAlpha = a;
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,170,90,.35)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    var g = c.createRadialGradient(W/2, H*0.52, Math.min(W, H)*0.35, W/2, H*0.52, Math.max(W, H)*0.75);
    g.addColorStop(0, 'rgba(30,16,8,0)'); g.addColorStop(1, 'rgba(30,16,8,.45)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.restore();
  }
  function draw(){
    var W = window.innerWidth, H = window.innerHeight, c = ctx, i;
    c.fillStyle = '#20130c'; c.fillRect(0, 0, W, H);
    var n = SHOTS.length, endAt = n*SHOT;
    for(i = 0; i < n; i++){
      var s = SHOTS[i], t0 = i*SHOT, lt = t - t0;
      if(lt < -FADE || (lt > SHOT + FADE && i < n - 1)) continue;
      var im = pic(s.img); if(!im) continue;
      var a = i === 0 ? Math.min(1, (lt + 0.001)/0.6) : C.clamp((lt + FADE)/FADE, 0, 1);
      if(i === n - 1 && t > endAt) a *= 1 - C.clamp((t - endAt)/0.9, 0, 0.55);
      var z = calm ? 1.02 : 1.02 + 0.09*C.clamp((lt + FADE)/(SHOT + FADE*2), 0, 1);
      var r = cover(im, W, H, z, s.focus);
      c.save(); c.globalAlpha = a; c.drawImage(im, r.x, r.y, r.w, r.h);
      if(s.steam.length) steam(c, r, s.steam, t, 1);
      c.restore();
    }
    grade(c, W, H, 1);
    for(i = 0; i < n; i++){
      var lt2 = t - i*SHOT;
      if(lt2 >= 0 && lt2 < SHOT) caption(c, W, H, SHOTS[i][lang()], C.clamp((lt2 - 0.35)/0.45, 0, 1)*C.clamp((SHOT - lt2)/0.35, 0, 1));
    }
    if(t > endAt){
      var k = C.clamp((t - endAt - 0.3)/0.6, 0, 1), out = C.clamp((total() - t)/0.5, 0, 1), logo = pic('logo');
      c.save(); c.globalAlpha = out;
      c.fillStyle = 'rgba(32,18,10,' + (0.45*k).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
      if(logo){ var lw = Math.min(W*0.78, 330)*(0.6 + 0.4*C.easeOutBack(k)), lh = logo.height*lw/logo.width; c.globalAlpha = out*k; c.drawImage(logo, W/2 - lw/2, H*0.36 - lh/2, lw, lh); }
      var k2 = C.clamp((t - endAt - 0.9)/0.5, 0, 1), L = END[lang()];
      c.globalAlpha = out*k2; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#fff4e6'; c.font = '30px "Fredoka", "Poppins Text", sans-serif'; c.fillText(L[0], W/2, H*0.56 + (1 - k2)*14);
      c.fillStyle = '#ffd9a8'; c.font = '700 16px "Poppins Text", sans-serif'; c.fillText(L[1], W/2, H*0.56 + 36 + (1 - k2)*14);
      c.restore();
    }
    var fin = C.clamp((t - total() + 0.5)/0.5, 0, 1);
    if(t < 0.35){ c.fillStyle = 'rgba(32,18,10,' + (1 - t/0.35).toFixed(3) + ')'; c.fillRect(0, 0, W, H); }
    if(fin > 0){ c.fillStyle = 'rgba(32,18,10,' + fin.toFixed(3) + ')'; c.fillRect(0, 0, W, H); }
  }
  function sounds(){
    SHOTS.forEach(function(s, i){
      var at = i*SHOT + 0.15;
      if(t >= at && !fired[i]){ fired[i] = 1; if(C.setAmbience) C.setAmbience(s.amb); if(C.snd) C.snd(s.fx, 0.55, 1); }
    });
    if(t >= SHOTS.length*SHOT + 0.4 && !fired.end){ fired.end = 1; if(C.snd) C.snd('happy', 0.6, 1); }
  }
  function loop(now){
    var dt = last ? Math.min(0.05, (now - last)/1000) : 0; last = now;
    if(!document.hidden) t += dt;
    sounds(); draw();
    if(t >= total()) return finish();
    raf = requestAnimationFrame(loop);
  }
  function finish(){
    if(!root) return;
    if(root.className === 'album'){ closeAlbum(); return; }
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    var r = root; root = null; r.classList.add('gone');
    setTimeout(function(){ if(r.parentNode) r.parentNode.removeChild(r); }, 420);
    if(C.setAmbience && !pc) C.setAmbience(null);
    var d = onDone; onDone = null; if(d) d();
  }




  var ALB = {en:'Taste of Montréal', fr:'Saveurs de Montréal'};
  var pc = null;
  function T(k, n){ var v = C.t ? C.t(k) : k; return n != null ? String(v).replace('{n}', n) : v; }
  function postcard(i, done){
    if(root || pc) return;
    var s = SHOTS[i]; if(!s) return;
    pic(s.img);
    pc = {i:i, t:0, done:done || null};
    root = document.createElement('div'); root.id = 'film'; root.className = 'postcard'; root.setAttribute('role', 'dialog');
    cv = document.createElement('canvas'); root.appendChild(cv);
    var b = document.createElement('button'); b.className = 'film-go'; b.type = 'button'; b.textContent = T('dishGo');
    b.addEventListener('click', function(e){ e.stopPropagation(); C.sfx.tap && C.sfx.tap(); finish(); });
    root.appendChild(b);
    if(C.canShare && C.canShare()){
      var sb = document.createElement('button'); sb.className = 'film-share'; sb.type = 'button'; sb.setAttribute('aria-label', T('dishShare'));
      sb.innerHTML = '<i></i><span>' + T('dishShare') + '</span>';
      sb.addEventListener('click', function(e){ e.stopPropagation(); C.sfx.tap && C.sfx.tap(); shareDish(i); });
      root.appendChild(sb); root.classList.add('can-share');
    }
    document.body.appendChild(root); ctx = cv.getContext('2d'); size(); window.addEventListener('resize', size);
    calm = !!(C.save.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
    if(C.snd){ C.snd('happy', 0.6, 1); setTimeout(function(){ if(pc) C.snd(s.fx, 0.5, 1); }, 500); }
    C.haptic && C.haptic(14);
    last = 0; onDone = function(){ var d = pc && pc.done; pc = null; if(d) d(); };
    raf = requestAnimationFrame(pcLoop);
  }

  function shareDish(i){
    var s = SHOTS[i], im = pic(s.img), lg = pic('logo'), L = lang(); if(!im || !C.shareCanvas) return;
    var W = 1080, H = 1350, sc = document.createElement('canvas'), c = sc.getContext('2d'); sc.width = W; sc.height = H;
    var r = cover(im, W, H, 1.02, s.focus); c.fillStyle = '#20130c'; c.fillRect(0, 0, W, H); c.drawImage(im, r.x, r.y, r.w, r.h);
    var g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(32,19,12,.55)'); g.addColorStop(1, 'rgba(32,19,12,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 330);
    g = c.createLinearGradient(0, H - 480, 0, H); g.addColorStop(0, 'rgba(32,19,12,0)'); g.addColorStop(1, 'rgba(32,19,12,.6)'); c.fillStyle = g; c.fillRect(0, H - 480, W, 480);
    if(lg){ var lw = 430, lh = lw*lg.height/lg.width; c.save(); c.shadowColor = 'rgba(30,15,10,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.drawImage(lg, (W - lw)/2, 46, lw, lh); c.restore(); }
    var px = 90, ph = 216, py = H - ph - 74, pw = W - 180;
    c.save(); c.shadowColor = 'rgba(30,15,10,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#fbefe2';
    c.beginPath(); if(c.roundRect) c.roundRect(px, py, pw, ph, 54); else c.rect(px, py, pw, ph); c.fill(); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#b4532f'; c.font = '700 34px "Poppins Text", sans-serif'; C.fitText(c, ALB[L] + ' · ' + (i + 1) + '/' + SHOTS.length, W/2, py + 52, pw - 70);
    c.fillStyle = '#4a3428'; c.font = '62px "Fredoka", "Poppins Text", sans-serif'; C.fitText(c, s[L][0], W/2, py + 116, pw - 70);
    c.fillStyle = '#7a6252'; c.font = '500 32px "Poppins Text", sans-serif'; C.fitText(c, s[L][1], W/2, py + 174, pw - 70);
    C.shareCanvas(sc, T('dishShareText').replace('{d}', s[L][0]) + ' ' + C.shareUrl);
  }
  function pcLoop(now){
    var dt = last ? Math.min(0.05, (now - last)/1000) : 0; last = now; if(!pc) return;
    pc.t += dt; drawCard(); raf = requestAnimationFrame(pcLoop);
  }
  function drawCard(){
    var W = window.innerWidth, H = window.innerHeight, c = ctx, s = SHOTS[pc.i], im = pic(s.img), t = pc.t;
    c.fillStyle = '#20130c'; c.fillRect(0, 0, W, H);
    if(im){
      var z = calm ? 1.03 : 1.03 + 0.05*Math.min(1, t/8), r = cover(im, W, H, z, s.focus), a = Math.min(1, t/0.5);
      c.save(); c.globalAlpha = a; c.drawImage(im, r.x, r.y, r.w, r.h); if(s.steam.length) steam(c, r, s.steam, t, 1); c.restore();
    }
    grade(c, W, H, 1);
    var k = C.clamp((t - 0.25)/0.5, 0, 1), e = C.easeOutBack(k), L = lang();
    if(k > 0){
      var tw = Math.min(W - 40, 300), tx = (W - tw)/2, ty = 34 + (1 - e)*-30 + (window.visualViewport ? 0 : 0);
      c.save(); c.globalAlpha = k;
      C.claySlab(c, tx, ty, tw, 64, 22, C.ink('#fbefe2', '#54497f'), {lift:6, k:0.8, rim:0});
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = C.ink('#b4532f', '#ffb48f'); c.font = '700 13px "Poppins Text", sans-serif'; C.fitText(c, ALB[L] + ' · ' + (pc.i + 1) + '/' + SHOTS.length, W/2, ty + 20, tw - 24);
      c.fillStyle = C.ink('#4a3428'); c.font = '19px "Fredoka", "Poppins Text", sans-serif'; C.fitText(c, T('dishNew'), W/2, ty + 43, tw - 24);
      c.restore();
    }
    caption(c, W, H - 64, s[L], C.clamp((t - 0.6)/0.45, 0, 1));
  }
  function album(n){
    if(root || pc) return;
    preload();
    root = document.createElement('div'); root.id = 'film'; root.className = 'album'; root.setAttribute('role', 'dialog');
    var L = lang(), h = '<div class="alb-card card"><h2>' + ALB[L] + '</h2><div class="alb-grid">';
    SHOTS.forEach(function(s, i){
      var got = i < n;
      h += '<button type="button" class="alb-dish' + (got ? '' : ' locked') + '" data-i="' + i + '"' + (got ? '' : ' disabled') + '>' +
           '<span class="alb-pic" style="background-image:url(assets/ui/' + s.img + '.webp)"></span>' +
           '<span class="alb-name">' + (got ? s[L][0] : T('dishChapter', i + 1)) + '</span></button>';
    });
    h += '</div><button type="button" class="btn alb-done">' + T('albumDone') + '</button></div>';
    root.innerHTML = h; document.body.appendChild(root);
    root.querySelector('.alb-done').addEventListener('click', function(){ C.sfx.tap && C.sfx.tap(); closeAlbum(); });
    Array.prototype.forEach.call(root.querySelectorAll('.alb-dish:not(.locked)'), function(b){
      b.addEventListener('click', function(){ var i = +b.getAttribute('data-i'); C.sfx.tap && C.sfx.tap(); closeAlbum(); postcard(i, function(){ album(n); }); });
    });
  }
  function closeAlbum(){ if(!root) return; var r = root; root = null; if(r.parentNode) r.parentNode.removeChild(r); }
  window.DetourFilm = {
    postcard:postcard, album:album,
    preload:preload,
    playing:function(){ return !!root || !!pc; },
    play:function(done){
      if(root) return;
      preload(); onDone = done || null; t = 0; last = 0; fired = {}; calm = !!(C.save.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
      build(); C.ensureAudio && C.ensureAudio();
      raf = requestAnimationFrame(loop);
    },
    skip:finish,

    seek:function(sec){ t = sec; fired = {}; for(var i = 0; i < SHOTS.length; i++) if(sec > i*SHOT + 0.15) fired[i] = 1; if(ctx) draw(); }
  };
})();
