






(function(){
  'use strict';
  var C = window.Core;
  var LIGHTS = {
    fest:[822,38,256,37,341,79,741,78,436,107,645,107,540,120,239,135,838,135,447,142,632,142,196,153,293,153,786,154,881,153,398,156,681,156,345,161,734,161,183,169,895,170,153,174,926,175,169,179,910,178],
    xmas:[696,233,696,241,702,269,696,274,702,334,716,349,719,351,716,356,677,357,673,361,675,367,387,369,479,372,319,375,725,376,778,377,700,379,394,379,484,381,471,383,312,385,783,386,753,386,466,389,489,390,702,391,721,392,683,396,402,396,460,398,793,400,281,402,261,404,454,405,499,406,742,408,449,412,652,414,313,414,303,415,311,417,427,424,655,425,412,425,436,427,450,430,702,431,673,432,460,433,779,434,471,434,791,434,707,435,713,439,477,439,734,446,561,449,612,449,580,450,570,450,590,450,474,457,342,459,526,459,507,460,360,461,367,461,743,462,337,463,645,467,723,472,684,477],
    dusk:[127,430,132,434,146,438,47,442,194,446,77,448,74,450,166,457,54,457,183,458,183,463,116,463,198,473,170,474,221,478,742,494,737,495,672,503,741,503,1012,504,177,523,632,549,211,564,38,601,368,608,383,619,320,628,401,630,255,642,289,659,372,661,360,662,360,678,670,710,203,716,742,720,641,726,877,727,846,731,604,734,206,735,915,737,478,746,460,770,981,784,421,801,402,807,945,829,957,833,1023,862,1012,886,327,889,304,904,997,923,250,943,989,955,979,982,196,1001,966,1004,165,1021,134,1034,938,1063,104,1079,926,1105,86,1114,95,1115,79,1135,70,1141,913,1144,57,1157,880,1211,865,1235,107,1267,138,1281,812,1304,259,1331,766,1341,442,1359,384,1359,718,1369,709,1371,528,1371,584,1385,646,1386]
  };
  var WARM = '255,214,150', MILK = '255,238,205';
  function R(x0, y0, x1, y1){ return [x0, y0, x1, y0, x1, y1, x0, y1]; }
  var XMAS_WIN = [212, 125, 871, 125, 829, 236, 829, 589, 259, 589, 259, 254];

  var SCENES = {
    sy_bg:          [{fall:'winter', poly:[R(185, 420, 900, 895)], n:24, sc:0.62}, {lamp:[14, 1090, 100], flick:1}],
    sy_bg_old:      [{lamp:[985, 322, 130]}],
    sy_bg_market:   [{lamp:[1005, 795, 110]}],
    sy_bg_xmas:     [{fall:'winter', poly:[XMAS_WIN], n:26, sc:0.55}, {tw:'xmas', s:30, inside:XMAS_WIN}, {lamp:[1030, 875, 115], flick:1}],
    sy_bg_cafe:     [{fall:'summer', poly:[R(118, 140, 329, 589), R(353, 140, 727, 589), R(753, 140, 965, 589)], n:7, sc:0.6}, {steam:[152, 1256], w:44, h:220}],
    sy_bg_downtown: [{lamp:[67, 750, 100], a:0.4, col:MILK}, {lamp:[152, 822, 80], a:0.4, col:MILK}, {lamp:[927, 822, 80], a:0.4, col:MILK}, {lamp:[1010, 750, 100], a:0.4, col:MILK}],
    dp_bg:          [{fall:'winter', poly:[R(155, 184, 926, 599)], n:22, sc:0.55}],
    dp_bg_plateau:  [{fall:'summer', poly:[R(576, 610, 819, 1003), R(340, 467, 533, 589), R(561, 446, 833, 581)], n:6, sc:0.6}, {lamp:[340, 339, 100], a:0.4}, {lamp:[1071, 245, 100], a:0.4}],
    dp_bg_oldmtl:   [{fall:'fall', poly:[R(425, 437, 654, 854)], cut:[R(572, 437, 582, 854), R(425, 644, 654, 657)], n:6, sc:0.55}],
    dp_bg_mileend:  [{fall:'winter', poly:[R(228, 612, 476, 1130)], cut:[R(344, 612, 359, 1130), R(228, 726, 476, 749), R(228, 862, 476, 892), R(228, 1002, 476, 1030)], n:16, sc:0.5},
                     {lamp:[145, 492, 110]}, {lamp:[936, 492, 110]}, {lamp:[966, 1243, 105], flick:1}],
    sy_bg_bush:     [{fall:'winter', poly:[R(0, 0, 1080, 1374)], n:30, sc:0.7}, {steam:[702, 362], w:26, h:150}],
    sy_bg_cabin:    [{fall:'winter', poly:[R(424, 196, 656, 428)], cut:[R(532, 196, 552, 428), R(424, 296, 656, 314)], n:5, sc:0.4}, {lamp:[96, 746, 120], flick:1}, {lamp:[989, 743, 120], flick:1}],
    sy_bg_hall:     [],
    sy_bg_porch:    [{fall:'winter', poly:[R(0, 0, 1080, 245)], n:8, sc:0.55}],
    dp_bg_night:    [{fall:'winter', poly:[R(152, 112, 928, 588)], cut:[R(152, 208, 928, 237), R(351, 112, 375, 210), R(700, 112, 716, 210), {e:[740, 180, 106, 60]}], n:18, sc:0.5}, {lamp:[740, 215, 130], a:0.5}],
    dp_bg_chinatown:[{fall:'winter', poly:[R(172, 146, 912, 580)], cut:[R(150, 528, 214, 600), R(862, 552, 940, 600)], n:18, sc:0.5}, {lamp:[76, 250, 90], a:0.3}, {lamp:[1010, 250, 90], a:0.3}],
    dp_bg_italy:    [{fall:'summer', poly:[R(183, 117, 897, 583)], n:6, sc:0.6}],
    dp_bg_storm:    [{fall:'winter', poly:[R(145, 103, 933, 593)], n:34, sc:0.6}],
    bk_bg:          [{fall:'winter', poly:[[975, 165, 1080, 115, 1080, 500, 975, 500]], n:6, sc:0.5}],
    bk_bg_summer:   [{fall:'summer', poly:[R(200, 75, 392, 370)], n:3, sc:0.55}],
    bk_bg_fall:     [],
    bk_bg_market:   [{lamp:[525, 402, 120], flick:1, a:0.45}],
    bk_bg_truck:    [{lamp:[540, 406, 120], flick:1, a:0.45}],
    bk_bg_festival: [{lamp:[540, 406, 120], flick:1, a:0.45}, {tw:'fest', s:30}],
    bk_bg_cafe:     [{lamp:[540, 406, 120], flick:1, a:0.45}, {lamp:[99, 170, 70], a:0.3}, {lamp:[200, 170, 70], a:0.3}, {lamp:[883, 170, 70], a:0.3}],
    bk_bg_night:    [{fall:'winter', poly:[[140, 0, 255, 0, 255, 95, 143, 95], R(278, 0, 375, 95), [146, 123, 255, 123, 255, 223, 150, 223], R(278, 123, 375, 223)], n:6, sc:0.45}],
    rk_bg:          [{fall:'winter', full:1, n:44, sc:1.1}],
    rk_bg_dusk:     [{fall:'winter', full:1, n:40, sc:1.1}, {tw:'dusk', s:34}],
    rk_bg_royal:    [{fall:'winter', full:1, n:44, sc:1.1}],
    rk_bg_oldport:  [{fall:'winter', full:1, n:44, sc:1.1}],
    mv_bg:          [{fall:'summer', full:1, n:9, sc:1}],
    mv_bg_spring: [{fall:'spring', full:1, n:12, sc:1}],
    mv_bg_evening: [{fall:'summer', full:1, n:7, sc:1}],
    mv_bg_market: [{fall:'summer', full:1, n:7, sc:1}],
    mv_bg_canal: [{fall:'summer', full:1, n:9, sc:1}],
    mv_bg_lane: [{fall:'summer', full:1, n:9, sc:1}],
    mv_bg_oldmtl: [{fall:'summer', full:1, n:7, sc:1}],
    mv_bg_winter: [{fall:'winter', full:1, n:36, sc:1}],
    mv_bg_autumn: [{fall:'fall', full:1, n:14, sc:1}]
  };


  var live = [], holes = [], T = 0, SPR = {}, scratch = null;
  function sprite(kind, col){
    var key = kind + col; if(SPR[key]) return SPR[key];
    var S = kind === 'puff' ? 64 : 96, cv = document.createElement('canvas'); cv.width = cv.height = S;
    var x = cv.getContext('2d'); if(!x) return null;
    var g = x.createRadialGradient(S/2, S/2, 0, S/2, S/2, S/2);
    if(kind === 'puff'){ g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(250,252,255,.4)'); g.addColorStop(0.78, 'rgba(150,160,178,.14)'); g.addColorStop(1, 'rgba(150,160,178,0)'); }
    else { g.addColorStop(0, 'rgba(' + col + ',.9)'); g.addColorStop(0.18, 'rgba(' + col + ',.5)'); g.addColorStop(0.5, 'rgba(' + col + ',.16)'); g.addColorStop(1, 'rgba(' + col + ',0)'); }
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    return (SPR[key] = cv);
  }
  function flakes(n, w, h){
    var f = [], i;
    for(i = 0; i < n; i++) f.push({x:Math.random()*w, y:Math.random()*h, r:.8 + Math.random()*1.8, vy:14 + Math.random()*26,
      ph:Math.random()*6.28, sp:Math.random(), rot:Math.random()*6.28, vr:(Math.random() - .5)*2.4});
    return f;
  }
  function inPoly(p, x, y){
    var ins = false;
    for(var i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i])*(y - p[i + 1])/(p[j + 1] - p[i + 1]) + p[i]) ins = !ins;
    return ins;
  }
  function inHole(x, y){ for(var i = 0; i < holes.length; i++){ var h = holes[i]; if(x > h[0] && x < h[0] + h[2] && y > h[1] && y < h[1] + h[3]) return true; } return false; }
  function place(p, bx, by, bs){ var q = []; for(var i = 0; i < p.length; i += 2) q.push(bx + p[i]*bs, by + p[i + 1]*bs); return q; }
  function add(e, bx, by, bs){
    var o = {k:null, ph:Math.random()*6.28}, i;
    if(e.fall){
      o.k = 'fall'; o.sid = e.fall; o.sc = e.sc || 1;
      if(e.full){ o.full = 1; o.x = bx; o.y = by; o.w = 1080*bs; o.h = 1920*bs; }
      else if(e.box){ o.x = e.box[0]; o.y = e.box[1]; o.w = e.box[2]; o.h = e.box[3]; o.round = e.round || 0; }
      else {
        o.polys = e.poly.map(function(p){ return place(p, bx, by, bs); });
        o.cuts = (e.cut || []).map(function(c){ return c.e ? {e:[bx + c.e[0]*bs, by + c.e[1]*bs, c.e[2]*bs, c.e[3]*bs]} : place(c, bx, by, bs); });
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        o.polys.forEach(function(p){ for(var i = 0; i < p.length; i += 2){ x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } });
        o.x = x0; o.y = y0; o.w = x1 - x0; o.h = y1 - y0;
      }
      o.f = flakes(e.n, o.w/o.sc, o.h/o.sc);
    } else if(e.lamp){
      o.k = 'lamp'; o.x = bx + e.lamp[0]*bs; o.y = by + e.lamp[1]*bs; o.r = e.lamp[2]*bs; o.a = e.a || 0.6; o.flick = e.flick; o.col = e.col || WARM;
    } else if(e.tw){
      o.k = 'tw'; o.p = []; var L = LIGHTS[e.tw];
      for(i = 0; i + 1 < L.length; i += 2) if(!e.inside || inPoly(e.inside, L[i], L[i + 1]))
        o.p.push({x:bx + L[i]*bs, y:by + L[i + 1]*bs, ph:Math.random()*6.28, sp:0.7 + Math.random()*1.6});
      o.s = e.s*bs;
    } else if(e.steam){
      o.k = 'steam'; o.x = bx + e.steam[0]*bs; o.y = by + e.steam[1]*bs; o.w = e.w*bs; o.h = e.h*bs; o.p = []; o.t = 0;
    }
    if(o.k) live.push(o);
  }
  function bg(name, bx, by, bs){ (SCENES[name] || []).forEach(function(e){ add(e, bx, by, bs); }); }

  function region(x, y, w, h, o){ add({fall:o.fall, box:[x, y, w, h], round:o.round, n:o.n || 10, sc:o.sc || 0.6}, 0, 0, 1); }
  function clear(){ live = []; holes = []; }

  function hole(x, y, w, h){ holes.push([x, y, w, h]); live.forEach(function(o){ o.mask = null; }); }
  function off(){ return !!C.save.calm; }

  function step(dt){
    if(!live.length || off()) return;
    dt = Math.min(dt, 0.05); T += dt;
    for(var i = 0; i < live.length; i++){
      var o = live[i], j;
      if(o.k === 'fall') C.stepSnow(o.f, dt, o.w/o.sc, o.h/o.sc, o.sid);
      else if(o.k === 'steam'){
        o.t -= dt; if(o.t <= 0 && o.p.length < 7){ o.t = 0.42 + Math.random()*0.25; o.p.push({u:0, L:2.2 + Math.random()*0.8, dx:(Math.random() - .5)*0.4}); }
        for(j = o.p.length - 1; j >= 0; j--){ o.p[j].u += dt/o.p[j].L; if(o.p[j].u >= 1) o.p.splice(j, 1); }
      }
    }
  }
  function polyPath(c, p){ c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }

  function maskOf(o, S){
    if(o.mask && o.maskS === S) return o.mask;
    var mw = Math.max(1, Math.ceil(o.w*S)), mh = Math.max(1, Math.ceil(o.h*S));
    var m = document.createElement('canvas'); m.width = mw; m.height = mh;
    var x = m.getContext('2d'); if(!x) return null;
    x.setTransform(S, 0, 0, S, -o.x*S, -o.y*S);
    x.fillStyle = '#fff'; x.beginPath(); o.polys.forEach(function(p){ polyPath(x, p); }); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.beginPath();
    o.cuts.forEach(function(c){ if(c.e){ x.moveTo(c.e[0] + c.e[2], c.e[1]); x.ellipse(c.e[0], c.e[1], c.e[2], c.e[3], 0, 0, Math.PI*2); } else polyPath(x, c); });
    holes.forEach(function(h){ x.rect(h[0], h[1], h[2], h[3]); });
    x.fill();
    o.mask = m; o.maskS = S; return m;
  }
  function fallInto(c, o, list){ c.translate(o.x, o.y); c.scale(o.sc, o.sc); C.drawSnow(c, list, o.sid); }
  function drawFall(c, o, q){
    var keep = o.f.length, n = Math.max(1, Math.ceil(keep*q)), list = n < keep ? o.f.slice(0, n) : o.f;
    if(o.polys && (o.cuts.length || holes.length || o.polys.length > 1)){
      var tr = c.getTransform ? c.getTransform() : null, S = Math.min(2, tr ? Math.hypot(tr.a, tr.b) : 2);
      var m = maskOf(o, S); if(!m) return;
      if(!scratch) scratch = document.createElement('canvas');
      if(scratch.width < m.width || scratch.height < m.height){ scratch.width = Math.max(scratch.width, m.width); scratch.height = Math.max(scratch.height, m.height); }
      var x = scratch.getContext('2d'); if(!x) return;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, m.width, m.height);
      x.setTransform(S, 0, 0, S, -o.x*S, -o.y*S); fallInto(x, o, list);
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0);
      x.globalCompositeOperation = 'source-over';
      c.drawImage(scratch, 0, 0, m.width, m.height, o.x, o.y, m.width/S, m.height/S);
      return;
    }
    c.save();
    if(!o.full || holes.length){
      c.beginPath();
      if(o.polys) polyPath(c, o.polys[0]);
      else if(o.round && C.rrect) C.rrect(c, o.x, o.y, o.w, o.h, o.round);
      else c.rect(o.x, o.y, o.w, o.h);
      if(o.full) for(var j = 0; j < holes.length; j++) c.rect(holes[j][0], holes[j][1], holes[j][2], holes[j][3]);
      c.clip('evenodd');
    }
    fallInto(c, o, list);
    c.restore();
  }
  function clearOfHoles(c){
    if(!holes.length) return;
    c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4);
    for(var i = 0; i < holes.length; i++) c.rect(holes[i][0], holes[i][1], holes[i][2], holes[i][3]);
    c.clip('evenodd');
  }
  function draw(c){
    if(!live.length || off()) return;
    var q = amb.q == null ? 1 : amb.q;
    for(var i = 0; i < live.length; i++){
      var o = live[i], j, s;
      if(o.k === 'fall'){ drawFall(c, o, q); continue; }
      c.save(); clearOfHoles(c);
      if(o.k === 'lamp' && (s = sprite('glow', o.col))){
        var br = o.flick ? 0.78 + 0.12*Math.sin(T*7.3 + o.ph) + 0.1*Math.sin(T*13.1 + o.ph*2) : 0.8 + 0.2*Math.sin(T*1.3 + o.ph);
        c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, o.a*br*(C.night ? 1.6 : 1));
        var R0 = o.r*(0.94 + 0.06*br)*(C.night ? 1.35 : 1); c.drawImage(s, o.x - R0, o.y - R0, R0*2, R0*2);
      } else if(o.k === 'tw' && q >= 0.6 && (s = sprite('glow', WARM))){
        c.globalCompositeOperation = 'screen';
        for(j = 0; j < o.p.length; j++){ var p = o.p[j], v = Math.sin(T*p.sp + p.ph); if(v <= 0.15) continue;
          c.globalAlpha = v*v*0.85; var z = o.s*(0.8 + 0.3*v); c.drawImage(s, p.x - z/2, p.y - z/2, z, z); }
      } else if(o.k === 'steam' && (s = sprite('puff', ''))){
        for(j = 0; j < o.p.length; j++){ var u = o.p[j].u, rad = o.w*(0.35 + 0.9*u);
          c.globalAlpha = Math.min(1, u*5)*(1 - u)*0.75;
          var px = o.x + o.p[j].dx*o.w + Math.sin(u*5 + j)*o.w*0.25 + u*o.w*0.6, py = o.y - u*o.h;
          c.drawImage(s, px - rad, py - rad, rad*2, rad*2); }
      }
      c.restore();
    }
  }
  var amb = {bg:bg, region:region, hole:hole, clear:clear, step:step, draw:draw, q:1, SCENES:SCENES,
    _live:function(){ return live; },
    kinds:function(){ return live.map(function(o){ return o.k + (o.sid ? ':' + o.sid : ''); }).join(' '); }};
  C.amb = amb;
})();
