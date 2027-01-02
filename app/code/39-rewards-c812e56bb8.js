












(function(){
  'use strict';
  var C = window.Core;
  var UI = null;


  var LOOKS = {
    helmet:[{id:'orange', hex:'#ff6b1a', price:0}, {id:'red', hex:'#e8413c', price:150}, {id:'blue', hex:'#2f6fe0', price:150},
            {id:'mint', hex:'#2ec4a6', price:200}, {id:'night', hex:'#2a2f37', price:250}, {id:'chrome', hex:'#dfe6ee', price:0, chest:true}],
    shirt:[{id:'teal', hex:'#1fb5a8', price:0}, {id:'maple', hex:'#d93a32', price:150}, {id:'lemon', hex:'#ffd21f', price:150},
           {id:'grape', hex:'#8f5fd0', price:200}, {id:'snow', hex:'#f2f4f6', price:200}, {id:'navy', hex:'#24355c', price:250}],
    frame:[{id:'red', hex:'#e8413c', price:0}, {id:'chrome', hex:'#c9d2dc', price:200}, {id:'lime', hex:'#7be33a', price:250},
           {id:'grape', hex:'#8f5fd0', price:250}, {id:'black', hex:'#1f252e', price:300}, {id:'gold', hex:'#ffcc33', price:0, chest:true}]
  };
  var SLOTS = ['helmet', 'shirt', 'frame'];
  function look(slot, id){ var l = LOOKS[slot]; for(var i = 0; i < l.length; i++) if(l[i].id === id) return l[i]; return l[0]; }


  var POOL = {
    win:{n:[2, 3, 4, 5], coins:15, kind:'level'},      stars3:{n:[2, 3, 3, 4], coins:20, kind:'level'},
    hard:{n:[1, 1, 2, 2], coins:25, kind:'level'},     streak:{n:[2, 3, 3, 4], coins:20, kind:'level'},
    tricks:{n:[5, 10, 15, 20], coins:50, kind:'bmx'},  runcoins:{n:[25, 50, 80, 120], coins:60, kind:'bmx'},
    ride:{n:[300, 500, 800, 1200], coins:70, kind:'bmx'},

    serve:{n:[3, 5, 8, 12], coins:15, kind:'shack'},    taffy:{n:[1, 2, 3, 4], coins:20, kind:'shack'},
    daily:{n:[1, 1, 1, 1], coins:20, kind:'any'},     coins:{n:[30, 50, 80, 120], coins:12, kind:'any'}
  };
  function today(off){
    var d = new Date(); d.setDate(d.getDate() + (off || 0));
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function st(){
    var s = C.save.rw;
    if(!s || !s.v){
      s = C.save.rw = {v:1, daily:{day:0, last:''}, missions:null, rank:1, chests:0, run:0, setReady:false,
                       owned:{helmet:['orange'], shirt:['teal'], frame:['red']}, wear:{helmet:'orange', shirt:'teal', frame:'red'}};
    }
    if(!s.missions) s.missions = newSet(s.rank);

    s.missions.forEach(function(m, i){
      if(POOL[m.k] && POOL[m.k].kind === 'bmx' && !m.done){
        var r = Math.min(3, Math.max(0, s.rank - 1)), k = Math.random() < 0.5 ? 'serve' : 'taffy';
        s.missions[i] = {k:k, n:POOL[k].n[r], prog:0, coins:POOL[k].coins + r*10, done:false};
      }
    });
    return s;
  }

  function newSet(rank){
    var r = Math.min(3, Math.max(0, rank - 1)), out = [], used = {};
    ['level', 'shack', 'any'].forEach(function(kind){
      var keys = Object.keys(POOL).filter(function(k){ return POOL[k].kind === kind && !used[k]; });
      if(kind === 'any' && UI && UI.dailyDone && UI.dailyDone()) keys = keys.filter(function(k){ return k !== 'daily'; });
      var k = keys[Math.floor(Math.random()*keys.length)]; used[k] = 1;
      out.push({k:k, n:POOL[k].n[r], prog:0, coins:POOL[k].coins + r*10, done:false});
    });
    return out;
  }
  function missionText(m){
    var key = m.k === 'hard' && m.n === 1 ? 'mHard1' : m.k === 'taffy' && m.n === 1 ? 'mTaffy1' : 'm_' + m.k;
    return C.t(key).replace('{n}', m.n);
  }

  function event(k, v){
    var s = st(), done = [];
    if(k === 'win' || k === 'stars3') weekTick();
    if(k === 'win') s.run = (s.run || 0) + 1;
    if(k === 'lose') s.run = 0;
    s.missions.forEach(function(m){
      if(m.done) return;
      if(m.k === 'streak' && (k === 'win' || k === 'lose')) m.prog = Math.max(m.prog, s.run);
      else if(m.k === k) m.prog = k === 'ride' ? Math.max(m.prog, v) : m.prog + (v == null ? 1 : v);
      if(m.prog >= m.n){ m.prog = m.n; m.done = true; done.push(m); }
    });
    done.forEach(function(m){ UI.addCoins(m.coins, true); });
    if(done.length && s.missions.every(function(m){ return m.done; })) s.setReady = true;
    C.persist();
    return done;
  }
  function bonusRate(){ return Math.min(1.25, 1 + 0.05*(st().rank - 1)); }


  var STAR_STEP = 12, GIFTS = [10, 15, 20, 'time', 30, 40, 'chest'];
  function starChestsReady(totalStars){ return Math.max(0, Math.floor(totalStars/STAR_STEP) - st().chests); }
  function daily(){
    var s = st(), d = s.daily, t = today();
    if(d.last === t) return {ready:false, day:d.day};
    var wk = Math.floor((Date.now()/864e5 + 4)/7), cv = C.save.cover || {}, ok = d.last === today(-2) && cv.gift !== wk;
    return {ready:true, day:d.last === today(-1) || ok ? d.day : 0, cover:ok ? wk : 0};
  }
  function hasNews(totalStars){ return daily().ready || st().setReady || starChestsReady(totalStars) > 0 || weekReady(); }




  var RIB_MID = [84, 83, 86, 87, 86, 82, 78, 72, 66, 59, 56, 52, 52, 54], RIB_H = 155;
  function ribMid(px){ var f = (Math.min(799, Math.max(150, px)) - 150)/50, i = Math.floor(f), u = f - i; return RIB_MID[i]*(1 - u) + RIB_MID[i + 1]*u; }
  function fitRib(){
    var b = document.querySelector('#overlay .rwc .rib b'); if(!b || !b.clientWidth || !/ribbon_/.test(getComputedStyle(b).backgroundImage)) return;
    if(!b.dataset.fit){
      var txt = b.textContent; b.textContent = ''; b.dataset.fit = '1';
      txt.split('').forEach(function(ch){ var sp = document.createElement('span'); sp.className = 'rl'; sp.textContent = ch === ' ' ? '\u00a0' : ch; b.appendChild(sp); });
    }
    var W = b.clientWidth, H = b.clientHeight, k = W/1000, top = (H - RIB_H*k)/2, fs = parseFloat(getComputedStyle(b).fontSize) || 20;
    Array.prototype.forEach.call(b.querySelectorAll('.rl'), function(sp){
      sp.style.transform = '';
      var cx = sp.offsetLeft + sp.offsetWidth/2, px = cx/k, y = top + ribMid(px)*k, slope = (ribMid(px + 25) - ribMid(px - 25))/50;
      var cy = sp.offsetTop + sp.offsetHeight/2 - fs*0.05;
      sp.style.transform = 'translateY(' + (y - cy - fs*0.16).toFixed(1) + 'px) rotate(' + (Math.atan(slope)*57.3).toFixed(1) + 'deg)';
    });
  }






  var FEST = [
    {id:'snow',   en:'Snow Festival',    fr:'Fête d’hiver',              tok:'ev_snow',  bn:'ev_bn_snow',   tone:''},
    {id:'maple',  en:'Maple Week',       fr:'Temps des sucres',          tok:'ev_maple', bn:'ev_bn_maple',  tone:'red'},
    {id:'market', en:'Market Days',      fr:'Jours de marché',           tok:'ev_apple', bn:'ev_bn_market', tone:'green'},
    {id:'fire',   en:'Fireworks Nights', fr:'Nuits des feux',            tok:'ev_fire',  bn:'ev_bn_fire',   tone:''}];
  var TIERS = [{n:6, coins:20, m:'bronze'}, {n:14, coins:40, m:'silver'}, {n:24, coins:70, m:'gold'}];
  var WEEK = {goal:TIERS[2].n, coins:TIERS[2].coins};
  function weekStart(){ var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
  function fest(){ var wk = Math.round((weekStart() - new Date(2026, 11, 21))/(7*864e5)); return FEST[((wk % 4) + 4) % 4]; }
  function festName(F){ F = F || fest(); return C.save.lang === 'fr' ? F.fr : F.en; }
  function evImg(n){ return 'assets/ui/' + n + '.webp'; }
  function week(){
    var s = st(), k = weekStart(), key = k.getFullYear() + '-' + (k.getMonth() + 1) + '-' + k.getDate();
    if(!s.wk || s.wk.key !== key) s.wk = {key:key, n:0, got:0, just:false};
    if(typeof s.wk.got !== 'number') s.wk.got = 0;
    return s.wk;
  }
  function weekTick(){
    var w = week();
    if(w.n < WEEK.goal){ w.n++; w.just = true; }
  }
  function reached(w){ return TIERS.filter(function(t){ return w.n >= t.n; }).length; }
  function weekReady(){ var w = week(); return reached(w) > w.got; }
  function nextTier(w){ return TIERS[Math.min(TIERS.length - 1, reached(w))]; }
  function weekLeft(){
    var end = weekStart(); end.setDate(end.getDate() + 7);
    var m = Math.max(0, Math.floor((end - new Date())/60000)), d = Math.floor(m/1440), h = Math.floor((m % 1440)/60);
    return d > 0 ? C.t('tDH').replace('{d}', d).replace('{h}', h) : C.t('tHM').replace('{h}', h).replace('{m}', m % 60);
  }

  var HATS = {tuque:[.50,.17,1.028], beret:[.58,.10,0.631], chef:[.56,.115,0.831], explorer:[.70,.13,0.642], sailor:[.56,.13,0.631], flowers:[.50,.16,0.538], cowboy:[.80,.11,0.615], propeller:[.48,.15,0.888], pilot:[.56,.26,0.812], top:[.60,.09,0.846], tricorn:[.72,.13,0.469], crown:[.44,.10,0.685]}, HORD = Object.keys(HATS);
  function myHats(){ return (C.save.hats || []).filter(function(h){ return HATS[h]; }); }
  function winHat(){ var have = myHats(), h = HORD.filter(function(q){ return have.indexOf(q) < 0; })[0]; if(!h) return null; C.save.hats = have.concat([h]); C.save.hat = h; C.persist(); if(window.__hat) window.__hat(); return h; }
  function hatRow(){ var have = myHats(); return '<div class="ht-t">' + C.t('hatsT') + ' <b>' + have.length + '/' + HORD.length + '</b></div><div class="ht-row">' + HORD.map(function(h){ var on = have.indexOf(h) >= 0; return '<button class="ht' + (on ? C.save.hat === h ? ' on' : '' : ' no') + '" data-h="' + h + '"' + (on ? '' : ' disabled') + ' aria-label="' + C.t('hatsT') + '"><img alt="" src="assets/ui/ht_' + h + '.webp"></button>'; }).join('') + '</div>'; }
  function hatTaps(){ [].forEach.call(document.querySelectorAll('#overlay .ht:not(.no)'), function(b){ b.onclick = function(){ var h = b.getAttribute('data-h'); C.save.hat = C.save.hat === h ? '' : h; C.persist(); if(C.sfx.tap) C.sfx.tap(); C.haptic(8); if(window.__hat) window.__hat(); [].forEach.call(document.querySelectorAll('#overlay .ht'), function(q){ q.classList.toggle('on', q.getAttribute('data-h') === C.save.hat); }); }; }); }
  function weekChip(){
    var w = week(), F = fest();
    return {n:w.n, goal:nextTier(w).n, ready:weekReady(), got:w.got >= TIERS.length, left:weekLeft(), title:festName(F), img:evImg(F.tok)};
  }
  function showWeek(after){
    var w = week(), F = fest(), ready = weekReady(), r = reached(w), last = TIERS[TIERS.length - 1].n, sid = C.season().id, sp = pic('sprig-' + sid);
    var title = festName(F), pct = Math.round(Math.min(1, w.n/last)*100);
    var say = w.got >= TIERS.length ? C.t('festDone') : ready ? C.t('festReady') : C.t('festBody');
    var marks = TIERS.map(function(t, i){
      return '<em class="' + (i < w.got ? 'got' : i < r ? 'ready' : '') + '" style="left:' + (t.n/last*100).toFixed(1) + '%"><img alt="" src="' + evImg('md_' + t.m) + '"><b>' + t.n + '</b></em>';
    }).join('');
    var html = '<div class="rwc ' + F.tone + ' fest">' +
      '<div class="rib"><b' + (title.length > 13 ? ' class="long"' : '') + '>' + title + '</b>' + (sp ? '<i class="l" style="background-image:url(' + sp + ')"></i><i class="r" style="background-image:url(' + sp + ')"></i>' : '') + '</div>' +
      '<div class="ev-bn"><img alt="" src="' + evImg(F.bn) + '"></div>' +
      '<p class="wk-say">' + say + '</p>' +
      '<div class="ev-track"><img class="tok" alt="" src="' + evImg(F.tok) + '"><span><i style="width:' + pct + '%"></i></span>' + marks + '</div>' +
      '<div class="wk-time"><i></i>' + weekLeft() + ' · <b>' + Math.min(w.n, last) + '/' + last + '</b></div>' +
      hatRow() +
      '<div class="stack"><button class="btn cont" id="wkGo">' + (ready ? C.t('collect') : C.t('continueBtn')) + '</button></div></div>';
    UI.open(html);
    var card = document.querySelector('#overlay .card');
    if(card) card.classList.add('rwcard');
    hatTaps();
    document.getElementById('wkGo').onclick = function(){
      C.sfx.tap();
      if(!weekReady()){ if(after) after(); else { UI.close(); UI.refresh(); } return; }
      var r2 = reached(w), coins = 0, best = TIERS[r2 - 1], won = []; for(var hq = Math.max(1, w.got); hq < r2; hq++){ var hw = winHat(); if(hw) won.push(hw); }
      for(var i = w.got; i < r2; i++){ coins += TIERS[i].coins; if(i === 1) Bag.add('start', 1); }
      w.got = r2;
      var s = st(); s.medals = s.medals || {}; s.medals[F.id] = Math.max(s.medals[F.id] || 0, r2);
      UI.addCoins(coins, true); C.persist(); C.sfx.clear(); C.haptic([20, 40, 30]);
      showReward({title:title, coins:coins, img:evImg('md_' + best.m), note:C.t('medal_' + best.m), tone:F.tone}, won.length ? function(){ (function nextHat(i){ if(i >= won.length){ if(after) after(); else { UI.close(); UI.refresh(); } return; } C.sfx.clear(); showReward({title:C.t('hatNew'), coins:0, img:evImg('ht_' + won[i]), note:C.t('hatNote'), tone:F.tone}, function(){ nextHat(i + 1); }); })(0); } : after);
    };
  }



  function openChest(coins, exclusive){
    var s = st(), pool = [];
    SLOTS.forEach(function(slot){
      LOOKS[slot].forEach(function(l){
        if(s.owned[slot].indexOf(l.id) < 0 && (exclusive ? true : !l.chest)) pool.push({slot:slot, l:l});
      });
    });
    if(exclusive){ var ex = pool.filter(function(p){ return p.l.chest; }); if(ex.length) pool = ex; }
    var prize = null;
    if(prize) s.owned[prize.slot].push(prize.l.id);
    UI.addCoins(coins, true); C.persist();
    return {coins:coins, prize:prize};
  }


  function swatch(hex, big){ return '<i class="sw' + (big ? ' big' : '') + '" style="background:' + hex + '"></i>'; }



  var ART = {};
  function canvas2(w, h){ var cv = document.createElement('canvas'); cv.width = w*2; cv.height = h*2; var c = cv.getContext('2d'); c.scale(2, 2); return {cv:cv, c:c}; }
  function starPath(c, x, y, r, sy){
    c.beginPath();
    for(var i = 0; i < 10; i++){ var a = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*0.48 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr, y + Math.sin(a)*rr*(sy || 1)); }
    c.closePath();
  }
  function sparkle(c, x, y, r){
    c.fillStyle = '#ffffff'; c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  }
  function coinFlat(c, x, y, rx, ry, th){
    c.fillStyle = '#c98a10'; c.beginPath(); c.ellipse(x, y + th, rx, ry, 0, 0, Math.PI*2); c.fill();
    c.fillRect(x - rx, y, rx*2, th);
    c.fillStyle = 'rgba(255,255,255,.18)'; for(var k = -3; k <= 3; k++) c.fillRect(x + k*rx/4 - 1, y + 2, 2, th - 2);
    var g = c.createRadialGradient(x - rx*0.35, y - ry*0.5, 2, x, y, rx);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ffd34d'); g.addColorStop(1, '#eba918');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#d99a12'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, rx*0.78, ry*0.74, 0, 0, Math.PI*2); c.stroke();
  }
  function coinUp(c, x, y, r, tilt){
    c.save(); c.translate(x, y); c.rotate(tilt);
    c.fillStyle = '#c98a10'; c.beginPath(); c.ellipse(4, 0, r*0.86, r, 0, 0, Math.PI*2); c.fill();
    var g = c.createRadialGradient(-r*0.35, -r*0.45, 2, 0, 0, r);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.55, '#ffd34d'); g.addColorStop(1, '#eba918');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r*0.86, r, 0, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#d99a12'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(0, 0, r*0.68, r*0.8, 0, 0, Math.PI*2); c.stroke();
    starPath(c, 0, 0, r*0.5); c.fillStyle = '#ffe680'; c.fill(); c.strokeStyle = '#d99a12'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function art(kind){
    if(ART[kind]) return ART[kind];
    var o, c, i, url = '';
    try {
      if(kind === 'coins'){
        o = canvas2(220, 170); c = o.c;
        c.fillStyle = 'rgba(120,80,20,.16)'; c.beginPath(); c.ellipse(112, 150, 82, 13, 0, 0, Math.PI*2); c.fill();
        sprigLeaf(c, 52, 96, 34, -0.7);
        for(i = 0; i < 6; i++) coinFlat(c, 96 + (i % 2 ? 3 : -2), 132 - i*14, 44, 15, 10);
        starPath(c, 97, 62, 15, 0.38); c.fillStyle = '#ffe680'; c.fill(); c.strokeStyle = '#d99a12'; c.lineWidth = 1.4; c.stroke();
        coinUp(c, 158, 112, 32, 0.28);
        sparkle(c, 70, 70, 7); sparkle(c, 128, 88, 5); sparkle(c, 178, 76, 6); sparkle(c, 120, 138, 4);
      } else if(kind === 'chest'){
        o = canvas2(220, 170); c = o.c;
        c.fillStyle = 'rgba(120,80,20,.18)'; c.beginPath(); c.ellipse(110, 152, 84, 13, 0, 0, Math.PI*2); c.fill();
        function rr(x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
        function wood(y0, y1){ var g2 = c.createLinearGradient(0, y0, 0, y1); g2.addColorStop(0, '#e9a75e'); g2.addColorStop(1, '#a8652e'); return g2; }
        function goldG(y0, y1){ var g3 = c.createLinearGradient(0, y0, 0, y1); g3.addColorStop(0, '#ffe58a'); g3.addColorStop(1, '#d9961a'); return g3; }
        c.lineJoin = 'round';

        rr(38, 80, 144, 66, 10); c.fillStyle = wood(80, 146); c.fill(); c.lineWidth = 3; c.strokeStyle = '#5c3416'; c.stroke();
        c.strokeStyle = 'rgba(92,52,22,.35)'; c.lineWidth = 1.5;
        [98, 116, 132].forEach(function(y){ c.beginPath(); c.moveTo(42, y); c.lineTo(178, y); c.stroke(); });

        c.beginPath(); c.moveTo(34, 84); c.lineTo(34, 58); c.quadraticCurveTo(34, 24, 110, 24); c.quadraticCurveTo(186, 24, 186, 58); c.lineTo(186, 84); c.closePath();
        c.fillStyle = wood(24, 84); c.fill(); c.lineWidth = 3; c.strokeStyle = '#5c3416'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(90, 40, 44, 8, -0.08, 0, Math.PI*2); c.fill();

        [[52, 22], [146, 22]].forEach(function(bd){
          rr(bd[0], 26, bd[1], 120, 5); c.fillStyle = goldG(26, 146); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#8a5a10'; c.stroke();
          [40, 70, 104, 130].forEach(function(y){ c.fillStyle = '#fff2b8'; c.beginPath(); c.arc(bd[0] + bd[1]/2, y, 2.4, 0, Math.PI*2); c.fill(); });
        });
        rr(30, 78, 160, 12, 5); c.fillStyle = goldG(78, 90); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#8a5a10'; c.stroke();

        rr(92, 72, 36, 42, 8); c.fillStyle = goldG(72, 114); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#8a5a10'; c.stroke();
        sprigLeaf(c, 110, 86, 11, 0, '#fff0a8', '#b8800f');
        c.fillStyle = '#5c3416'; c.beginPath(); c.arc(110, 101, 3.2, 0, Math.PI*2); c.fill(); c.fillRect(108.6, 101, 2.8, 8);
        sparkle(c, 44, 30, 7); sparkle(c, 176, 40, 6); sparkle(c, 150, 70, 4);
      } else if(kind === 'stars'){
        o = canvas2(220, 150); c = o.c;
        [[58, 88, 34, -0.25], [162, 88, 34, 0.25], [110, 72, 48, 0]].forEach(function(p){
          c.save(); c.translate(p[0], p[1]); c.rotate(p[3]);
          starPath(c, 3, 6, p[2]); c.fillStyle = '#d18a0e'; c.fill();
          var g = c.createLinearGradient(0, -p[2], 0, p[2]); g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#f5b621');
          starPath(c, 0, 0, p[2]); c.fillStyle = g; c.fill();
          c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#e6a216'; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-p[2]*0.18, -p[2]*0.32, p[2]*0.28, p[2]*0.12, -0.5, 0, Math.PI*2); c.fill();
          c.restore();
        });
        sparkle(c, 40, 44, 7); sparkle(c, 184, 48, 6); sparkle(c, 112, 16, 5);
      } else if(kind.indexOf('sprig-') === 0){
        o = canvas2(80, 80); c = o.c;
        var sid = kind.slice(6);
        if(sid === 'winter'){
          [[30, 30, 1], [56, 50, 0.7]].forEach(function(f){
            c.save(); c.translate(f[0], f[1]); c.scale(f[2], f[2]); c.lineCap = 'round';
            for(var pass = 0; pass < 2; pass++){
              c.lineWidth = pass ? 3 : 6.5; c.strokeStyle = pass ? '#ffffff' : '#7fb8e2';
              for(i = 0; i < 6; i++){ c.save(); c.rotate(i*Math.PI/3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.moveTo(0, -13); c.lineTo(-6, -19); c.moveTo(0, -13); c.lineTo(6, -19); c.stroke(); c.restore(); }
            }
            c.restore();
          });
          sprigLeaf(c, 22, 60, 14, 0.9, '#3f9a52', '#24693a'); c.fillStyle = '#e8413c';
          [[30, 58], [35, 63], [27, 65]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], 3.6, 0, Math.PI*2); c.fill(); });
        } else if(sid === 'fall'){
          sprigLeaf(c, 50, 50, 20, 0.7, '#f2a33a', '#b86f14');
          sprigLeaf(c, 26, 50, 18, -0.6, '#e0572e', '#a83a1c');
          sprigLeaf(c, 38, 30, 24, 0.05, '#d9432a', '#9c2e18');
        } else {
          var spring = sid === 'spring', pet = spring ? '#ffb8d2' : '#ffd23f', petD = spring ? '#e076a0' : '#d99a0c';
          sprigLeaf(c, 22, 58, 14, -0.9, '#5fb85a', '#3a8a3a'); sprigLeaf(c, 58, 60, 12, 0.9, '#5fb85a', '#3a8a3a');
          [[40, 36, 1], [22, 30, 0.7], [58, 40, 0.65]].forEach(function(f){
            c.save(); c.translate(f[0], f[1]); c.scale(f[2], f[2]);
            for(i = 0; i < (spring ? 5 : 10); i++){
              c.save(); c.rotate(i*Math.PI*2/(spring ? 5 : 10));
              c.fillStyle = petD; c.beginPath(); c.ellipse(0, spring ? -11 : -15, spring ? 8 : 5, spring ? 11 : 10, 0, 0, Math.PI*2); c.fill();
              c.fillStyle = pet; c.beginPath(); c.ellipse(0, spring ? -10.5 : -14, spring ? 6.5 : 4, spring ? 9.5 : 8.5, 0, 0, Math.PI*2); c.fill();
              c.restore();
            }
            c.fillStyle = spring ? '#ffe680' : '#8a4a1c'; c.beginPath(); c.arc(0, 0, spring ? 5.5 : 8, 0, Math.PI*2); c.fill();
            c.restore();
          });
        }
      }
      url = o ? o.cv.toDataURL() : '';
    } catch(e){ url = ''; }
    return (ART[kind] = url);
  }


  var KIT = false, KIT_BASE = 'assets/ui/';
  (function(){
    try {
      var im = new Image();
      im.onload = function(){ KIT = true; document.documentElement.classList.add('uikit'); if(UI && UI.refresh) UI.refresh(); };
      im.src = KIT_BASE + 'icon_coin.webp';
    } catch(e){}
  })();
  function pic(kind, coins){
    if(KIT){
      var f = {coins:coins >= 100 ? 'reward_coins_big' : 'reward_coins_small', chest:'reward_chest_open', chestClosed:'reward_chest_closed',
               stars:'reward_stars', gift:'reward_gift', day1:'day_coins_1', day2:'day_coins_2', day3:'day_coins_3', check:'icon_check'}[kind];
      if(!f && kind.indexOf('sprig-') === 0) f = 'deco_' + kind.slice(6);
      if(f) return KIT_BASE + f + '.webp';
    }
    if(kind === 'chestClosed' || kind === 'gift') return art('chest');
    if(/^day\d$/.test(kind)) return art('coins');
    if(kind === 'check') return '';
    return art(kind);
  }

  function sprigLeaf(c, x, y, r, rot, col, deep){
    var sn = C.season(), P = [[0,-1],[0.16,-0.6],[0.45,-0.78],[0.38,-0.38],[0.86,-0.5],[0.66,-0.14],[0.82,0.04],[0.36,0.12],[0.44,0.42],[0.06,0.26],[0.04,0.72]];
    col = col || (sn.id === 'fall' ? '#e2703a' : sn.id === 'winter' ? '#5fae7a' : '#6cc04a');
    deep = deep || (sn.id === 'fall' ? '#b04a20' : '#3f8a4a');
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.beginPath();
    P.forEach(function(p, k){ c[k ? 'lineTo' : 'moveTo'](p[0]*r, p[1]*r); });
    for(var k = P.length - 2; k >= 0; k--) c.lineTo(-P[k][0]*r, P[k][1]*r);
    c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = deep; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.moveTo(0, r*0.7); c.lineTo(0, -r*0.8); c.moveTo(0, -r*0.1); c.lineTo(r*0.6, -r*0.4); c.moveTo(0, -r*0.1); c.lineTo(-r*0.6, -r*0.4);
    c.strokeStyle = deep; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }


  function rewardHTML(o){
    var sid = C.season().id, sp = pic('sprig-' + sid);
    return '<div class="rwc' + (o.tone ? ' ' + o.tone : '') + '">' +
      '<div class="rib"><b' + (String(o.title).length > 13 ? ' class="long"' : '') + '>' + o.title + '</b>' + (sp ? '<i class="l" style="background-image:url(' + sp + ')"></i><i class="r" style="background-image:url(' + sp + ')"></i>' : '') + '</div>' +
      '<div class="show"><div class="rays"></div>' +
        (o.coins ? '<div class="bub"><b>+' + o.coins + '</b><i class="coin"></i></div>' : '') +
        '<img alt=""' + (o.img ? ' class="medal"' : '') + ' src="' + (o.img || pic(o.art || 'coins', o.coins)) + '"></div>' +
      (o.prize ? '<p class="prize">' + swatch(o.prize.l.hex, true) + '<span>' + C.t('newLook') + ' <b>' +
                 C.t('look_' + o.prize.slot + '_' + o.prize.l.id) + '</b> (' + C.t('slot_' + o.prize.slot).toLowerCase() + ')</span></p>' : '') +
      (o.note ? '<p class="small">' + o.note + '</p>' : '') +
      '<div class="stack"><button class="btn cont" id="' + (o.id || 'rwOk') + '">' + (o.btn || C.t('continueBtn')) + '</button></div></div>';
  }

  function showReward(o, after){
    UI.open(rewardHTML(o), true);
    var card = document.querySelector('#overlay .card');
    if(card) card.classList.add('rwcard');
    var b = document.getElementById(o.id || 'rwOk');
    if(b) b.onclick = function(){ C.sfx.tap(); if(after) after(); else { UI.close(); UI.refresh(); } };
  }
  function gotCard(title, got, next, isChest, after){
    showReward({title:title, coins:got.coins, art:isChest ? 'chest' : 'coins', prize:got.prize, note:next}, after);
  }

  function showDaily(after){
    var dd = daily(), s = st(), sp = pic('sprig-' + C.season().id);
    var html = '<div class="rwc dly"><div class="rib"><b' + (C.t('dailyGift').length > 13 ? ' class="long"' : '') + '>' + C.t('dailyGift') + '</b>' +
      (sp ? '<i class="l" style="background-image:url(' + sp + ')"></i><i class="r" style="background-image:url(' + sp + ')"></i>' : '') + '</div>' +
      '<p class="small">' + C.t('dailyGiftSub') + '</p><div class="cal">';
    GIFTS.forEach(function(g, i){
      var state = i < dd.day ? 'got' : i === dd.day ? (dd.ready ? 'now' : 'got') : '';
      var im = g === 'time' ? Bag.icon('time') : g === 'chest' ? pic('chestClosed') : pic(i < 2 ? 'day1' : i < 4 ? 'day2' : 'day3');
      html += '<span class="cd ' + state + (g === 'chest' ? ' big' : '') + '"><small>' + C.t('dayN').replace('{n}', i + 1) + '</small>' +
              (KIT ? '<img alt="" src="' + im + '">' : g === 'chest' ? '<i class="mini-chest"></i>' : '<i class="coin"></i>') +
              (g === 'chest' ? '' : g === 'time' ? '<b>+1</b>' : '<b>' + g + '</b>') +
              (state === 'got' && KIT ? '<img class="ck" alt="" src="' + pic('check') + '">' : '') + '</span>';
    });
    html += '</div>';
    if(dd.ready) html += '<div class="stack"><button class="btn cont" id="dgGo">' + C.t('collect') + '</button></div></div>';
    else html += '<p class="small">' + C.t('dailyBack').replace('{x}', giftName(GIFTS[s.daily.day])) + '</p><div class="stack"><button class="btn cont" id="dgOk">' + C.t('continueBtn') + '</button></div></div>';
    UI.open(html);
    var dcard = document.querySelector('#overlay .card');
    if(dcard) dcard.classList.add('rwcard');
    var go = document.getElementById('dgGo'), ok = document.getElementById('dgOk');
    if(ok) ok.onclick = function(){ UI.close(); if(after) after(); };
    if(go) go.onclick = function(){
      var g = GIFTS[dd.day], got;
      if(dd.cover){ (C.save.cover || (C.save.cover = {})).gift = dd.cover; } s.daily.last = today(); s.daily.day = (dd.day + 1) % 7; C.persist();
      if(g === 'time') Bag.add('time', 1); if(g === 'chest') Bag.add('start', 1);
      if(g === 'time'){ C.sfx.clear(); C.haptic(30); showReward({title:C.t('dailyGift'), coins:0, img:Bag.icon('time'), note:C.t('bag_time') + ' +1 · ' + C.t('dailyBack').replace('{x}', giftName(GIFTS[s.daily.day]))}, function(){ UI.close(); UI.refresh(); if(after) after(); }); return; }
      got = g === 'chest' ? openChest(60, true) : (UI.addCoins(g, true), {coins:g, prize:null});
      C.sfx.clear(); C.haptic(30); if(C.snd){ C.snd('gift*', .5); C.snd('mbox*', .3, 1, .9); }
      gotCard(C.t('dailyGift'), got, C.t('dayN').replace('{n}', dd.day + 1) + ' · ' + C.t('dailyBack').replace('{x}', giftName(GIFTS[s.daily.day])), g === 'chest',
              function(){ UI.close(); UI.refresh(); if(after) after(); });
    };
  }
  function giftName(g){ return g === 'time' ? C.t('bag_time') : g === 'chest' ? C.t('aChest') : g + ' ' + C.t('coinsWord'); }


  function asker(i){
    var met = window.Restore && window.Restore.keepers ? window.Restore.keepers() : [], day = Math.floor(Date.now()/864e5);
    if(!met.length) return {img:'tc_thumb', who:'Ti-Cône'};
    var k = met[(day*3 + i*5) % met.length];
    return {img:'ch_' + k.id, who:k.who, id:k.id};
  }
  function missionRow(m, i){
    var pct = Math.round(m.prog/m.n*100), ak = asker(i || 0);
    return '<div class="ms has-f' + (m.done ? ' done' : '') + '"><i class="mf" style="background-image:url(assets/ui/' + ak.img + '.webp)' + (ak.id && window.Restore.blinkCSS ? window.Restore.blinkCSS(ak.id) : '') + '"></i>' +
           '<span class="mt"><small>' + C.t('askBy').replace('{who}', ak.who) + '</small>' + missionText(m) + '</span>' +
           '<span class="mr"><i class="coin sm"></i>' + m.coins + '</span>' +
           '<span class="mb"><i style="width:' + pct + '%"></i></span><span class="mp">' + (m.done ? '✓' : m.prog + '/' + m.n) + '</span></div>';
  }
  var cityNow = null;
  function showGoals(totalStars, extra){
    var s = st(), sc = starChestsReady(totalStars), into = totalStars % STAR_STEP, dd = daily();
    var html = '<h2>' + C.t('goals') + '</h2>' +
      '<div id="gCityBox">' + (window.CityGoal ? window.CityGoal.html() : '') + '</div><div class="pane gl-p">' + (window.Medal ? window.Medal.row() : '') +
      '<p class="rank">' + (s.rank === 1 ? C.t('rank1Lbl') : C.t('rankLbl').replace('{r}', s.rank).replace('{p}', Math.round((bonusRate() - 1)*100))) + '</p>' +
      '<div class="msl">' + s.missions.map(missionRow).join('') + '</div>' +
      (s.setReady ? '<button class="btn" id="gSet">' + C.t('openSetChest') + '</button>'
                  : '<p class="small">' + C.t('setHint') + '</p>') +
      '<div class="grow"><span>' + C.t('starChest') + '</span>' +
        (sc > 0 ? '<button class="btn mini" id="gStar">' + C.t('open') + '</button>'
                : '<span class="mb wide"><i style="width:' + Math.round(into/STAR_STEP*100) + '%"></i></span><b>' + into + '/' + STAR_STEP + '</b>') + '</div>' +
      '<div class="grow"><span>' + festName() + '</span>' +
        (weekReady() ? '<button class="btn mini" id="gWeek">' + C.t('collect') + '</button>'
                     : '<span class="mb wide"><i style="width:' + Math.round(Math.min(1, week().n/WEEK.goal)*100) + '%"></i></span><b>' + Math.min(week().n, WEEK.goal) + '/' + WEEK.goal + '</b>' +
                       '<button class="btn mini alt" id="gWeek">' + C.t('open') + '</button>') + '</div>' +
      '<div class="grow"><span>' + C.t('dailyGift') + '</span>' +
        (dd.ready ? '<button class="btn mini" id="gDaily">' + C.t('collect') + '</button>' : '<b class="soft">' + C.t('tomorrow') + '</b>') + '</div>' +
      '</div><div class="stack">' +
      (extra ? '<button class="btn alt" id="gExtra">' + extra.label + '</button>' : '') +
      '<button class="btn" id="gOk">' + C.t('done') + '</button></div>';
    UI.open(html); document.getElementById('gOk').closest('.card').classList.add('glcard');
    var back = function(){ showGoals(totalStars, extra); };
    function city(){
      var cb = document.getElementById('gCity'); if(cb) cb.onclick = function(){ var c = window.CityGoal.collect(); if(!c) return; UI.addCoins(c, true); C.sfx.clear(); C.haptic(30); gotCard(C.t('cityRib'), {coins:c, prize:null}, C.t('cityMore'), false, back); }; }
    city(); cityNow = function(){ var bx = document.getElementById('gCityBox'); if(!bx) return; bx.innerHTML = window.CityGoal.html(); city(); };
    document.getElementById('gOk').onclick = function(){ UI.close(); UI.refresh(); };

    if(extra) document.getElementById('gExtra').onclick = extra.go;
    var b;
    if((b = document.getElementById('gMedal'))) b.onclick = function(){ C.sfx.tap(); window.Medal.shelf(back); };
    if((b = document.getElementById('gDaily'))) b.onclick = function(){ showDaily(back); };
    if((b = document.getElementById('gWeek'))) b.onclick = function(){ showWeek(back); };
    if((b = document.getElementById('gStar'))) b.onclick = function(){
      s.chests++; var got = openChest(20, false); C.sfx.clear(); C.haptic(30);
      gotCard(C.t('starChest'), got, '', true, back);
    };
    if((b = document.getElementById('gSet'))) b.onclick = function(){
      var got = openChest(50, s.rank % 2 === 0);
      s.rank++; s.setReady = false; s.missions = newSet(s.rank); C.persist(); C.sfx.clear(); C.haptic(40);
      gotCard(C.t('rankUp').replace('{r}', s.rank), got, C.t('rankLbl').replace('{r}', s.rank).replace('{p}', Math.round((bonusRate() - 1)*100)), true, back);
    };
  }
  var previewCache = {};
  function preview(w){
    var key = JSON.stringify(st().wear);
    if(previewCache[key]) return previewCache[key];
    var url = null;
    try { if(window.Kit3D && window.Kit3D.available() && window.Kit3D.riderPreview) url = window.Kit3D.riderPreview(outfit(), 260, 260); } catch(e){ url = null; }
    if(url) previewCache[key] = url;
    return url;
  }
  function showGarage(slot, back){
    var s = st(), pv = preview();
    var html = '<h2>' + C.t('garage') + '</h2>' +
      (pv ? '<img class="gprev" alt="" src="' + pv + '">' : '<div class="gprev flat">' + SLOTS.map(function(sl){ return swatch(look(sl, s.wear[sl]).hex, true); }).join('') + '</div>') +
      '<div class="seg gtabs" role="group">' + SLOTS.map(function(sl){
        return '<button data-slot="' + sl + '" aria-pressed="' + (sl === slot) + '">' + C.t('slot_' + sl) + '</button>'; }).join('') + '</div>' +
      '<div class="glist">';
    LOOKS[slot].forEach(function(l){
      var owned = s.owned[slot].indexOf(l.id) >= 0, worn = s.wear[slot] === l.id;
      var act = worn ? '<b class="soft">' + C.t('wearing') + '</b>'
              : owned ? '<button class="btn mini" data-wear="' + l.id + '">' + C.t('wear') + '</button>'
              : l.chest ? '<b class="soft">' + C.t('chestOnly') + '</b>'
              : '<button class="btn mini buy" data-buy="' + l.id + '"><i class="coin sm"></i>' + l.price + '</button>';
      html += '<div class="gi' + (worn ? ' on' : '') + '">' + swatch(l.hex) + '<span>' + C.t('look_' + slot + '_' + l.id) + '</span>' + act + '</div>';
    });
    html += '</div><div class="stack" style="margin-top:12px"><button class="btn" id="gaOk">' + C.t('done') + '</button></div>';
    UI.open(html);
    var ov = document.getElementById('overlay');
    ov.querySelectorAll('[data-slot]').forEach(function(b){ b.onclick = function(){ showGarage(b.dataset.slot, back); }; });
    ov.querySelectorAll('[data-wear]').forEach(function(b){ b.onclick = function(){ s.wear[slot] = b.dataset.wear; C.persist(); C.sfx.tap(); showGarage(slot, back); }; });
    ov.querySelectorAll('[data-buy]').forEach(function(b){ b.onclick = function(){
      var l = look(slot, b.dataset.buy);
      if(!UI.spend(l.price)) return;
      s.owned[slot].push(l.id); s.wear[slot] = l.id; C.persist(); C.sfx.clear(); C.haptic(20); showGarage(slot, back);
    }; });
    document.getElementById('gaOk').onclick = function(){ if(back) back(); else { UI.close(); UI.refresh(); } };
  }

  function outfit(){
    var s = st();
    return {helmet:look('helmet', s.wear.helmet).hex, shirt:look('shirt', s.wear.shirt).hex, frame:look('frame', s.wear.frame).hex};
  }

  function nextGoalHTML(justDone, brief){
    var s = st(), out = '', w = week();
    if(brief && w.just && !weekReady()) w.just = false;
    if(w.just){
      w.just = false;
      var nt = nextTier(w);
      out += '<div class="goal' + (weekReady() ? ' ok' : '') + '"><img class="gtok" alt="" src="' + evImg(fest().tok) + '"><b>' + festName() + '</b> ' +
        (weekReady() ? C.t('festReady') : C.t('festTick').replace('{a}', Math.min(w.n, nt.n)).replace('{b}', nt.n).replace('{m}', C.t('medalW_' + nt.m))) + '</div>';
    }
    (justDone || []).forEach(function(m){
      out += '<div class="goal ok"><b>' + C.t('missionDone') + '</b> ' + missionText(m) + ' <span><i class="coin sm"></i>+' + m.coins + '</span></div>';
    });
    if(s.setReady){ out += '<div class="goal ok"><b>' + C.t('openSetChest') + '</b></div>'; return out; }
    var open = s.missions.filter(function(m){ return !m.done; }).sort(function(a, b){ return b.prog/b.n - a.prog/a.n; })[0];
    if(open && !brief) out += '<div class="goal gbar"><b>' + C.t('mission') + '</b> ' + missionText(open) + ' <span>' + open.prog + '/' + open.n + '</span>' +
                    '<i class="gb"><i style="width:' + Math.round(open.prog/open.n*100) + '%"></i></i></div>';
    return out;
  }

  window.Rewards = {HATS:HATS, winHat:winHat, giftReady:function(){ return !!daily().ready; }, fitRib:fitRib, cityCame:function(){ if(cityNow) cityNow(); }, 
    init:function(ui){ UI = Object.create(ui); UI.open = function(h){ var r = ui.open.apply(ui, arguments); fitRib(); requestAnimationFrame(fitRib); return r; }; st(); },
    event:event, bonusRate:bonusRate, daily:daily, hasNews:hasNews, starChestsReady:starChestsReady,
    showDaily:showDaily, showGoals:showGoals, showGarage:showGarage, outfit:outfit, nextGoalHTML:nextGoalHTML,
    missions:function(){ return st().missions; }, rank:function(){ return st().rank; }, LOOKS:LOOKS,
    showReward:showReward, showWeek:showWeek, weekChip:weekChip, fest:function(){ return fest(); }, art:pic
  };
})();
