




(function(){
  'use strict';
  var C = window.Core, SL = window.SyrupLogic, CAP = SL.CAP, SAP = SL.SAP, HID = SL.HID;


  var KIND = [{m:'#ffcf72', f:'#f3aa45', st:'sy_sun', sp:'sy_sun_s'}, {m:'#ee8226', f:'#cf6416', st:'sy_leaf', sp:'sy_leaf_s'},
              {m:'#9a4c1a', f:'#823c12', st:'sy_tree', sp:'sy_tree_s'}, {m:'#4f250e', f:'#421d0a', st:'sy_moon', sp:'sy_moon_s'},
              {m:'#d8f3fa', f:'#c6dde4', st:'sy_drop', sp:'sy_drop_s'},

              {m:'#7f93ee', f:'#5b6fd0', sym:'circle'}, {m:'#f283b0', f:'#d9508a', sym:'diamond'}, {m:'#a5dc72', f:'#76b84a', sym:'tri'},
              {m:'#ee6464', f:'#c83e3e', sym:'square'}, {m:'#bf96ee', f:'#9468d0', sym:'star'}, {m:'#78dccd', f:'#48b8a8', sym:'ring'},
              {m:'#a6dcf8', f:'#6fbce8', sym:'box'}, {m:'#dfee6a', f:'#b8c83a', sym:'kite'}];



  function luma(hex){ var n = parseInt(hex.slice(1), 16); return (0.299*(n >> 16 & 255) + 0.587*(n >> 8 & 255) + 0.114*(n & 255))/255; }
  function mix2(hex, to, f){ var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16); return 'rgb(' + [16, 8, 0].map(function(sh){ var x = a >> sh & 255, y = b >> sh & 255; return Math.round(x + (y - x)*f); }).join(',') + ')'; }
  function inkOf(k){ var K = KIND[k]; return luma(K.m) < 0.45 ? ['#f6e6c8', 'rgba(40,18,6,.6)'] : [mix2(K.f, '#2a1406', 0.85), 'rgba(255,250,235,.42)']; }


  var STRIPS = ['sy_strip1', 'sy_strip2', 'sy_strip3'], TINT = {};
  function strip(k, hid, vi){
    var key = (hid ? 'h' : k) + '_' + vi, t = TINT[key]; if(t) return t;
    var im = img(STRIPS[vi % 3]); if(!im) return null;
    var cv = document.createElement('canvas'); cv.width = 240; cv.height = Math.round(240*im.height/im.width);
    var g = cv.getContext('2d'); g.fillStyle = hid ? '#e9eef2' : KIND[k].m; g.fillRect(0, 0, cv.width, cv.height);
    if(vi >= 3){ g.translate(cv.width, 0); g.scale(-1, 1); }
    g.globalCompositeOperation = 'hard-light'; g.drawImage(im, 0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, cv.width, cv.height);
    return (TINT[key] = cv);
  }
  var ROPE = {};
  function ropeTex(k){
    if(ROPE[k]) return ROPE[k]; var t = strip(k, false, 1); if(!t) return null; var x = t.width*.12, w = Math.round(t.width*.76), y = t.height*.2, h = Math.round(t.height*.6), cv = document.createElement('canvas'), g; cv.width = w*3; cv.height = h; g = cv.getContext('2d');
    g.drawImage(t, x, y, w, h, 0, 0, w, h); g.drawImage(t, x, y, w, h, w*2, 0, w, h); g.translate(w*2, 0); g.scale(-1, 1); g.drawImage(t, x, y, w, h, 0, 0, w, h); cv.per = w*2; return (ROPE[k] = cv); }
  var STAMP = {};
  function stamp(k){
    if(STAMP[k]) return STAMP[k]; var mk = KIND[k].sp && img(KIND[k].sp); if(!mk) return null;
    var cv = document.createElement('canvas'); cv.width = cv.height = 96; var c = cv.getContext('2d'), ink = inkOf(k);
    function lay(col, dx, dy){ var t = document.createElement('canvas'); t.width = t.height = 96; var g = t.getContext('2d'); g.drawImage(mk, 6, 6, 84, 84); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 96, 96); c.drawImage(t, dx, dy); }
    lay(ink[1], 2, 2.6); lay(ink[0], 0, 0); return (STAMP[k] = cv);
  }
  function pressed(c, k, cx, cy, sz){
    var K = KIND[k]; if(!K || !K.sym) return;
    var r = sz*0.42, kind = K.sym === 'ring' ? 'circle' : K.sym === 'box' ? 'square' : K.sym === 'kite' ? 'diamond' : K.sym, ink = inkOf(k), open = K.sym === 'ring' || K.sym === 'box' || K.sym === 'kite', d = Math.max(0.7, r*0.1);
    c.save();
    [[ink[1], d, d*1.25], [ink[0], 0, 0]].forEach(function(q){ C.shapePath(c, kind, cx + q[1], cy + q[2], r); if(open){ c.lineWidth = Math.max(2, r*0.38); c.strokeStyle = q[0]; c.stroke(); } else { c.fillStyle = q[0]; c.fill(); } });
    c.restore();
  }
  function symbol(c, k, cx, cy, sz){
    var K = KIND[k]; if(!K || !K.sym) return;
    var r = sz*0.42, kind = K.sym === 'ring' ? 'circle' : K.sym === 'box' ? 'square' : K.sym === 'kite' ? 'diamond' : K.sym;
    c.save();
    C.softShade(c, cx + r*0.08, cy + r*0.16, r, r*0.96, .30, 1);
    C.shapePath(c, kind, cx, cy, r);
    if(K.sym === 'ring' || K.sym === 'box' || K.sym === 'kite'){ c.lineWidth = Math.max(2, r*0.38); c.strokeStyle = '#fffaf0'; c.stroke(); }
    else { c.fillStyle = '#fffaf0'; c.fill(); }
    c.restore();
  }
  var VES = {bottle:{img:'sy_bottle', w:173, h:360, body:[0.05, 0.415, 0.86, 0.935], mouth:[0.40, 0.03]},
             jug:{img:'sy_jug_body', w:225, h:400, body:[0.05, 0.33, 0.95, 0.915], mouth:[0.5, 0.2]},




             small:{img:'sy_small', w:261, h:619, body:[0.04, 0.42, 0.96, 0.95], mouth:[0.5, 0.02], cap:3, sc:0.72, cork:[0.264, 0, 0.739, 0.113]},
             tall:{img:'sy_tall', w:216, h:640, body:[0.03, 0.415, 0.97, 0.955], mouth:[0.5, 0.02], cap:5, sc:1.08, cork:[0.315, 0, 0.685, 0.078]},
             funnel:{img:'sy_funnel', w:224, h:640, body:[0.04, 0.495, 0.96, 0.955], mouth:[0.5, 0.02], cap:4, sc:1.08, cork:null},

             barrel:{img:'sy_barrel', w:548, h:572, body:[0.5931, 0.1731, 0.8339, 0.6906], mouth:[0.53, 0.02], tap:[0.115, 0.715], cap:3, sc:0.62, cork:null, mask:'sy_barrel_g'},

             cup:{img:'sy_cup', w:288, h:230, body:[0.07, 0.36, 0.735, 0.90], mouth:[0.40, 0.08], cap:1, sc:0.40, cork:null},

             vat:{img:'sy_vat', w:413, h:1100, body:[0.045, 0.165, 0.955, 0.962], mouth:[0.5, 0.035], cap:12, sc:2.15, cork:null}};
  var TYPES = ['bottle', 'small', 'tall', 'funnel', 'bottle', 'barrel', 'cup', 'vat'], WAXCAP = {w:0.222, h:0.361};




  var SHOPS = {shack:{img:'sy_bg', counter:0.745}, old:{img:'sy_bg_old', counter:0.878}, market:{img:'sy_bg_market', counter:0.878},
               cafe:{img:'sy_bg_cafe', counter:0.755}, downtown:{img:'sy_bg_downtown', counter:0.755}, xmas:{img:'sy_bg_xmas', counter:0.755},
               bush:{img:'sy_bg_bush', counter:0.718}, cabin:{img:'sy_bg_cabin', counter:0.745}, hall:{img:'sy_bg_hall', counter:0.778}, porch:{img:'sy_bg_porch', counter:0.80},
               store:{img:'sy_bg_store', counter:0.755}};



  function placeHash(p){ var h = 7, nm = String(p.name || p.id || ''); for(var i = 0; i < nm.length; i++) h = (h*31 + nm.charCodeAt(i)) | 0; return Math.abs(h); }
  function shopFor(){
    var f = window.__bgForce && window.__bgForce.sy_bg;
    if(f) for(var k in SHOPS) if(SHOPS[k].img === f) return SHOPS[k];
    var p = window.Places && Places.current && Places.current(), want = 'shack';
    if(p){
      var hh = placeHash(p);
      if(p.style === 'park') want = (p.season === 'winter' || p.season === 'spring') ? ['shack', 'bush', 'porch'][hh % 3] : 'shack';
      else if(p.season === 'winter') want = ['xmas', 'cabin', 'porch'][hh % 3];
      else if(p.season === 'fall' && hh % 2) want = 'hall';
      else if(p.style === 'greystone' || p.style === 'victorian') want = 'old';
      else if(p.style === 'glass') want = 'downtown';
      else if(p.style === 'triplex') want = 'cafe';
      else if(p.style === 'brick'){
        var h = 0, nm = String(p.name || p.id || ''); for(var i = 0; i < nm.length; i++) h = (h*31 + nm.charCodeAt(i)) | 0;
        want = (h & 1) ? 'cafe' : 'market';
      }
      else want = 'market';
    }
    return SHOPS[want] ? SHOPS[want] : SHOPS.shack;
  }
  var PEOPLE = ['nb_gran', 'nb_teen', 'nb_dad', 'nb_rain', 'nb_cap', 'nb_kid', 'nb_nurse', 'nb_student', 'nb_rink', 'nb_owner', 'nb_baker',
                'nb_cyclist', 'nb_grandpa', 'nb_lady', 'nb_boy', 'nb_musician', 'nb_berries', 'nb_chef', 'nb_scarf', 'nb_painter', 'nb_mail', 'nb_dog', 'nb_plaid'];
  var PRE = ['sy_bg', 'sy_vat', 'sy_bottle', 'sy_small', 'sy_tall', 'sy_funnel', 'sy_barrel', 'sy_barrel_g', 'sy_bow', 'sy_tag', 'sy_cup', 'sy_waxcap', 'sy_goldcap', 'sy_jug', 'sy_jug_body', 'sy_jug_handle', 'sy_shelf', 'sy_evap', 'sy_frost', 'sy_snowtray', 'sy_tire', 'sy_roll', 'sy_stick0', 'sy_logs', 'sy_bucket',
             'sy_sun', 'sy_leaf', 'sy_tree', 'sy_moon', 'sy_drop', 'sy_sun_s', 'sy_leaf_s', 'sy_tree_s', 'sy_moon_s', 'sy_drop_s', 'sy_strip1', 'sy_strip2', 'sy_strip3'].concat(PEOPLE, C.nbSad(PEOPLE));
  function img(n){ return C.uiImg(n); }
  function preload(){ PRE.forEach(img); }

  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }




  var CACHE = {}, CN = 0;

  var CORK = [0.255, 0, 0.675, 0.106], CORK0 = CORK;
  var corkCv = null;
  function corkPic(){
    if(corkCv) return corkCv; var sp = img('sy_bottle'); if(!sp) return null;
    var x0 = Math.floor(CORK[0]*sp.width), y1 = Math.ceil(CORK[3]*sp.height), cw = Math.ceil(CORK[2]*sp.width) - x0;
    corkCv = document.createElement('canvas'); corkCv.width = cw; corkCv.height = y1;
    corkCv.getContext('2d').drawImage(sp, x0, 0, cw, y1, 0, 0, cw, y1); return corkCv;
  }



  var INNER = {};
  function innerMask(v, sp, W, H){
    var k = v + W + 'x' + H; if(INNER[k]) return INNER[k];
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'), d = Math.max(2, W*0.055), i, a;
    if(VES[v].mask){ var mk = img(VES[v].mask); if(!mk) return cv; c.drawImage(mk, 0, 0, W, H); return (INNER[k] = cv); }
    c.drawImage(sp, 0, 0, W, H);
    c.globalCompositeOperation = 'destination-in';
    for(i = 0; i < 12; i++){ a = i*Math.PI/6; c.drawImage(sp, Math.cos(a)*d, Math.sin(a)*d, W, H); }
    for(i = 0; i < 6; i++){ a = i*Math.PI/3 + 0.5; c.drawImage(sp, Math.cos(a)*d*0.55, Math.sin(a)*d*0.55, W, H); }
    if(Object.keys(INNER).length > 24) INNER = {};
    return (INNER[k] = cv);
  }
  var POOL = {};

  function scratch(sl, role){ return sl ? (POOL[role] || (POOL[role] = document.createElement('canvas'))) : document.createElement('canvas'); }
  function vessel(v, layers, part, w, h, want, nocork, sl){
    var sp = img(VES[v].img); if(!sp) return null;
    var dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(8, Math.round(w*dpr)), H = Math.max(8, Math.round(h*dpr));
    var key = v + W + 'x' + H + ':' + layers.join(',') + (part ? '+' + part.k + '@' + part.u.toFixed(2) : '') + (want ? '/' + want.join('') : '') + (nocork ? '-c' : '');
    if(!sl && CACHE[key]) return CACHE[key];
    var b = VES[v].body, bx0 = b[0]*W, bx1 = b[2]*W, by0 = b[1]*H, by1 = b[3]*H, band = (by1 - by0)/(VES[v].cap || CAP);
    var ix = (bx1 - bx0)*0.055, gy = Math.max(0.6, band*0.055), rr = band*0.22;
    var CK = VES[v].cork === undefined ? CORK : VES[v].cork; if(!CK) nocork = false;
    var cv = scratch(sl, 'cv'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'); c.drawImage(sp, 0, 0, W, H);
    if(want){
      var G2 = scratch(sl, 'g2'); G2.width = W; G2.height = H;
      var g2 = G2.getContext('2d');
      var lx0 = W*0.15, lx1 = W*0.85, lr = Math.min(band*0.32, W*0.06);
      for(var wi = layers.length + (part ? 1 : 0); wi < want.length; wi++){
        var wy1 = by1 - wi*band;
        var wt = strip(want[wi], false, (want[wi]*5 + wi*2) % 6);
        g2.globalAlpha = 0.55; if(wt) g2.drawImage(wt, lx0, wy1 - band + 2, lx1 - lx0, band - 4); else { g2.fillStyle = KIND[want[wi]].f; C.rrect(g2, lx0, wy1 - band + 2, lx1 - lx0, band - 4, lr); g2.fill(); }
      }
      g2.globalAlpha = 1; g2.globalCompositeOperation = 'destination-in'; g2.drawImage(innerMask(v, sp, W, H), 0, 0);
      c.drawImage(G2, 0, 0);
      for(wi = layers.length + (part ? 1 : 0); wi < want.length; wi++){
        var ws = img(KIND[want[wi]].st), wsz = Math.min(band*0.66, (lx1 - lx0)*0.3);
        if(ws){ c.globalAlpha = 0.95; c.drawImage(ws, (bx0 + bx1)/2 - wsz/2, by1 - wi*band - band/2 - wsz/2, wsz, wsz); c.globalAlpha = 1; }
      }
    }
    if(nocork){
      c.clearRect(CK[0]*W - 2, 0, (CK[2] - CK[0])*W + 4, CK[3]*H - 1);
      c.fillStyle = 'rgba(70,40,20,.85)'; c.beginPath(); c.ellipse((CK[0] + CK[2])/2*W, CK[3]*H + H*0.006, (CK[2] - CK[0])*W*0.36, H*0.012, 0, 0, 6.283); c.fill();
    }
    var all = layers.map(function(x){ return {k:x & 15, hid:!!(x & HID), u:1}; });
    if(part) all.push({k:part.k, hid:false, u:part.u});
    if(all.length){
      var L = scratch(sl, 'l'); L.width = W; L.height = H;
      var l = L.getContext('2d'), y = by1;
      var xm = (bx0 + bx1)/2;
      function lay(a, ai, yb, yt, lean){
        var tp = strip(a.k, a.hid, (a.k*5 + ai*2) % 6), sx = bx0 + ix, sw = bx1 - bx0 - ix*2, sy = yt + gy, sh2 = Math.max(1, yb - yt - gy*2);
        l.save();
        if(lean){ var yc = (yb + yt)/2; l.translate(xm, yc); l.transform(1, -2*lean/(bx1 - bx0), 0, 1, 0, 0); l.translate(-xm, -yc); }
        l.shadowColor = 'rgba(70,40,18,.5)'; l.shadowBlur = Math.max(1.5, band*0.14); l.shadowOffsetY = Math.max(0.8, band*0.07);
        if(tp) l.drawImage(tp, sx, sy, sw, sh2); else { l.fillStyle = a.hid ? '#e9eef2' : KIND[a.k].m; C.rrect(l, sx, sy, sw, sh2, Math.min(rr, sh2/2)); l.fill(); }
        l.restore();
      }
      var yb = by1, db = 0;
      all.forEach(function(a, ai){
        var yt = yb - band*a.u, dt = sl ? sl.d*band*(ai === all.length - 1 ? 1 : 0.6) : 0;
        lay(a, ai, yb, yt, sl ? (db + dt)/2 : 0); yb = yt; db = dt;
      });
      var gs = l.createLinearGradient(bx0, 0, bx1, 0);
      gs.addColorStop(0, 'rgba(60,30,10,.22)'); gs.addColorStop(.35, 'rgba(0,0,0,0)'); gs.addColorStop(1, 'rgba(60,30,10,.28)');
      l.globalCompositeOperation = 'source-atop'; l.fillStyle = gs; l.fillRect(bx0, by0 - band, bx1 - bx0, by1 - by0 + band*2); l.globalCompositeOperation = 'source-over';
      var IM = innerMask(v, sp, W, H);
      l.globalCompositeOperation = 'destination-in'; l.drawImage(IM, 0, 0);
      c.globalCompositeOperation = 'multiply'; c.drawImage(L, 0, 0);
      c.globalCompositeOperation = 'source-over';

      var Fx = scratch(sl, 'fx'); Fx.width = W; Fx.height = H;
      var cMain = c; c = Fx.getContext('2d');
      y = by1;
      all.forEach(function(a){
        var hh = band*a.u, cy = y - hh/2, s = Math.min(band*0.58, (bx1 - bx0)*(v === 'jug' ? 0.27 : 0.36));
        if(a.hid){
          var fr = img('sy_frost');
          if(fr){ var fw = (bx1 - bx0)*0.96, fh = Math.min(hh*1.25, fw*fr.height/fr.width); c.drawImage(fr, (bx0 + bx1)/2 - fw/2, cy - fh/2, fw, fh); }
        } else if(a.u > 0.6){
          var sp = KIND[a.k].sp ? stamp(a.k) : null, st = sp ? null : KIND[a.k].st ? img(KIND[a.k].st) : null, s2 = Math.min(band*0.76, (bx1 - bx0)*(v === 'jug' ? 0.32 : 0.44));
          if(sp) c.drawImage(sp, (bx0 + bx1)/2 - s2/2, cy - s2/2, s2, s2);
          else if(st){ c.globalAlpha = a.k === SAP ? 0.9 : 1; c.drawImage(st, (bx0 + bx1)/2 - s/2, cy - s/2, s, s); c.globalAlpha = 1; }
          else if(KIND[a.k].sym) pressed(c, a.k, (bx0 + bx1)/2, cy, s*1.12);
        }
        y -= hh;
      });
      c.globalCompositeOperation = 'destination-in'; c.drawImage(IM, 0, 0);
      c = cMain; c.drawImage(Fx, 0, 0);
    }
    if(sl) return cv;
    if(++CN > 60){ CACHE = {}; CN = 0; }


    var ready = KIND.every(function(k){ return (!k.st || img(k.st)) && (!k.sp || img(k.sp)); }) && img('sy_frost') && STRIPS.every(function(n){ return img(n); });
    if(!part && ready) CACHE[key] = cv;
    return cv;
  }

  function create(level, n, api){
    preload();
    var S = {s:SL.clone(level.state), sel:null, anim:null, moves:0, history:[], time:0, over:false, winT:-1,
             parts:[], floats:[], shake:{}, bounce:{}, leave:[], enter:{}, boil:0, cust:{}, drag:null, snap:null, tut:api.firstTime ? 1 : 0, hintMove:null, hintT:0};
    var SPARE_MAX = 2;
    var G = null, inst = {status:'play', result:null, lose:null, tip:null, boosters:['undo', 'hint'].concat(C.pw.open(n, {spare:6})), subtitle:null, showHud:true, clayLight:true,
                          twist:level.P.big ? 'vat' : level.state.sort ? (level.P.hidden ? 'frost' : 'sort') : level.state.pan && (n <= 12 || !(C.save.seenTwist || {}).evap) ? 'evap' :  (level.P.hidden && n <= 22) ? 'frost' : null};
    var SORT = !!level.state.sort, capped = {}, capHit = {}, PATIENT = !level.P.sort && n >= 4 && !C.save.relax, WAITS = {};
    if(S.s.t) S.s.t = S.s.t.slice();
    var said = PATIENT && C.newTip(inst, api, 'sy_wait', 'newSyWait'); if(!said) said = inst.boosters.indexOf('spare') >= 0 && C.newTip(inst, api, 'pw_spare', 'newPwSpare');

    [['fun', 'syFunTip'], ['small', 'sySmallTip'], ['tall', 'syTallTip'], ['wax', SORT ? 'syWaxTipS' : 'syWaxTipO'], ['barrel', 'syBarrelTip'], ['bow', 'syBowTip'], ['tag', 'syTagTip'], ['cup', 'syCupTip']].forEach(function(q){
      if(!said && level.P.tw && level.P.tw[q[0]] && S.s.t && (q[0] !== 'barrel' || S.s.t.indexOf(SL.T_BAR) >= 0) && (q[0] !== 'bow' || S.s.bow) && (q[0] !== 'tag' || S.s.tag)) said = C.newTip(inst, api, 'sy_' + q[0], q[1]);
    });
    S.slosh = {}; S.selPrev = null; S.dragPX = null; S.flip = 1;

    function slosh(id, v, wave, hop){
      if(C.save.calm || !id || id === 'p') return;
      var q = S.slosh[id] || (S.slosh[id] = {a:0, v:0, w:0, wv:0, y:0, yv:0, tg:0});
      S.flip = -S.flip; q.v += v*S.flip; if(wave) q.wv += wave*14; if(hop) q.y += hop;
    }
    function sloshOf(id, lean, rip){
      var q = S.slosh[id], d = (q ? q.a : 0) + (lean || 0), w = (q ? q.w : 0) + (rip || 0);
      if(Math.abs(d) < 0.004 && Math.abs(w) < 0.004) return null;
      return {d:C.clamp(d, -0.8, 0.8), w:C.clamp(w, -0.28, 0.28)};
    }
    function hopOf(id){ var q = S.slosh[id]; return q ? q.y : 0; }

    function leanOf(rot, ty, bx){
      if(!rot || C.save.calm) return 0;
      var vv = VES[ty] || VES.bottle, b = vv.body, half = (b[2] - b[0])*bx.w/2, band = (b[3] - b[1])*bx.h/(vv.cap || CAP);
      return C.clamp(Math.tan(C.clamp(rot, -1.2, 1.2))*half/band, -0.8, 0.8);
    }
    function sloshStep(dt){
      var h = Math.min(0.033, dt), id, q, lift0 = G ? G.bh*0.1 : 0;
      if(S.sel !== S.selPrev){
        var held = S.drag && S.drag.moved;
        if(S.selPrev && S.selPrev[0] === 'b' && !(S.anim && S.anim.from === S.selPrev)) slosh(S.selPrev, 4.2, 0.16, S.snap && S.snap.id === S.selPrev ? 0 : -lift0);
        if(S.sel && S.sel[0] === 'b') slosh(S.sel, 5.0, 0.20, held ? 0 : lift0);
        S.selPrev = S.sel;
      }
      for(id in S.slosh) S.slosh[id].tg = 0;
      if(S.drag && S.drag.moved && S.drag.id !== 'p' && !C.save.calm){
        if(S.dragPX != null && dt > 0){
          var vx = (S.drag.x - S.dragPX)/dt, dq = S.slosh[S.drag.id] || (S.slosh[S.drag.id] = {a:0, v:0, w:0, wv:0, y:0, yv:0, tg:0});
          dq.tg = C.clamp(-vx*0.0011, -0.6, 0.6);
        }
        S.dragPX = S.drag.x;
      } else S.dragPX = null;
      for(id in S.slosh){
        q = S.slosh[id];
        q.v += (-(q.a - q.tg)*95 - q.v*5.5)*h; q.a += q.v*h;
        q.wv += (-q.w*170 - q.wv*7)*h; q.w += q.wv*h;
        q.yv += (-q.y*230 - q.yv*18)*h; q.y += q.yv*h;
        if(Math.abs(q.a) < 0.004 && Math.abs(q.v) < 0.03 && Math.abs(q.w) < 0.004 && Math.abs(q.wv) < 0.03 && Math.abs(q.y) < 0.3 && Math.abs(q.yv) < 2 && !q.tg) delete S.slosh[id];
      }
    }
    inst.dbg = function(){ return S; };
    function vt(id, st){ var t = (st || S.s).t; return TYPES[t ? t[+id.slice(1)] || 0 : 0]; }
    function sealed(id, st){ st = st || S.s; return !!st.t && st.w === +id.slice(1); }
    function loose(ty){ return ty !== 'funnel' && ty !== 'barrel' && ty !== 'cup' && ty !== 'vat'; }
    function waxCap(c, box, pic, dy, sq, al){
      var wc = img(pic || 'sy_waxcap'); if(!wc) return;
      var h = box.h*WAXCAP.h, w = box.h*WAXCAP.w, x = box.x + box.w*(CORK0[0] + CORK0[2])/2 - w/2, y = box.y - box.h*0.012 + (dy || 0);
      if(!sq && al == null){ c.drawImage(wc, x, y, w, h); return; }
      c.save(); if(al != null) c.globalAlpha *= al; c.translate(x + w/2, y + h); c.scale(1 + (sq || 0)*.5, 1 - (sq || 0)); c.drawImage(wc, -w/2, -h, w, h); c.restore();
    }



    function finalB(id, st){ st = st || S.s; if(!st.sort || id[0] !== 'b') return false; var x = st.b[+id.slice(1)]; return !!x && SL.uniformFull(x) && !(x[0] & HID) && SL.rightPlace(st, +id.slice(1)); }


    function waitOf(qi){
      if(WAITS[qi]) return WAITS[qi]; var V = S.s.at.filter(function(v){ return v >= 0; }).length || 1, per = (level.ref || 20)/Math.max(1, level.P.orders), f = 6.5 - 2.3*Math.min(1, n/60);
      var first = S.time < 1 ? S.s.at.indexOf(qi) : -1; return (WAITS[qi] = {t:0, max:Math.round((14 + f*per*(1 + (V - 1)*.7))*(first >= 0 ? 1.15 + first*.15 : 1)*(n < 4 ? 1.15 : 1)*(api.room || 1)*(api.fails ? 1.2 : 1)), cross:0, pop:0});
    }
    function waitStep(dt){
      if(!PATIENT || S.over) return; S.s.at.forEach(function(qi, i){
        if(qi < 0) return; var w = waitOf(qi); if(w.pop > 0) w.pop -= dt; if(!S.go || S.enter[i] || w.cross || (S.anim && S.anim.to === 'o' + i)) return; w.t += dt;
        if(w.t >= w.max){ w.cross = 1; w.pop = 1; S.crossN = (S.crossN || 0) + 1; var sl = G.slot[i]; float(sl.x, sl.y - G.jh*1.15, C.t('syLate'), '#ff8a65', 17); sound('grumble', .6, 1, C.sfx.bumpTone); C.haptic(20); S.shake['o' + i] = .3; }
      });
    }
    function waitBar(c, i, qi){
      if(!PATIENT || S.over || S.enter[i]) return; var w = waitOf(qi), u = 1 - w.t/w.max, b = vesselBox('o' + i), bw = Math.min(b.w*1.25, 96), x = b.x + b.w/2 - bw/2, y = b.y + b.h + 9, low = u < .25 && !w.cross && !C.save.calm ? Math.sin(S.time*14)*1.2 : 0;
      C.claySlab(c, x - 5 + low, y - 5, bw + 10, 18, 9, '#fbefd9', {lift:2, k:.5, rim:.3, pill:1}); C.clayBar(c, x + low, y, bw, 8, C.clamp(u, .001, 1), u > .5 ? '#6cc487' : u > .25 ? '#f0a030' : '#e8413c');
      if(w.cross && C.nbFace(person(qi), true) === person(qi)) C.crossFace(c, x + bw/2, y + 4, 11*(1 + .35*Math.max(0, w.pop)));
    }
    function person(qi){ return PEOPLE[(qi + n*3) % PEOPLE.length]; }


    function layout(g){
      G = g;
      var W = G.W, H = G.H, nb = S.s.b.length;
      G.top = Math.min(104, H*0.13); G.bot = 100; G.top += C.cutTop || 0;

      S.shop = level.P.big ? SHOPS.store : shopFor(); img(S.shop.img);
      if(C.setAmbience) C.setAmbience(/^sy_bg(_bush|_cabin|_porch)?$/.test(S.shop.img) ? 'amb_shack' : S.shop.img === 'sy_bg_xmas' ? 'amb_street' : 'amb_shop');
      G.bs = Math.max(W/1080, H/1920); G.bx = (W - 1080*G.bs)/2; G.by = Math.min(0, (H - 1920*G.bs)/2);

      var want = H - G.bot - 34, nat = G.by + S.shop.counter*1920*G.bs;
      if(nat > want) G.by -= nat - want;
      G.counter = Math.min(G.by + S.shop.counter*1920*G.bs, want);


      var slots = S.s.at.length, left = 8, avail = W - 16, i, r;
      G.pan = null;
      if(S.s.pan){ G.pw = Math.min(100, W*0.25); G.ph = G.pw*396/420; G.pan = {x:left + G.pw/2, y:G.counter + G.pw*0.08}; left += G.pw + 4; avail -= G.pw + 4; }
      var sw = avail/slots;
      G.jh = Math.min(124, sw*1.3); G.jw = G.jh*VES.jug.w/VES.jug.h;
      G.ch = Math.min(G.jh*1.7, sw*2.1, 185);
      G.slot = [];
      for(i = 0; i < slots; i++) G.slot.push({x:left + sw*(i + 0.5) - Math.min(14, sw*0.12), y:G.counter + G.jh*0.12, w:sw});

      G.rows = nb <= 5 ? 1 : 2; G.per = Math.ceil(nb/G.rows);
      var zone0 = G.top + 6, zone1 = G.counter - G.ch*0.92 - 4, rowH = (zone1 - zone0)/G.rows;
      if(SORT){
        G.rows = nb <= 5 ? 1 : nb <= 10 ? 2 : 3; G.per = Math.ceil(nb/G.rows);
        zone0 = G.top + 10; rowH = (G.counter + 15 - zone0)/(G.rows - 0.1); G.ch = 0;
      }
      G.bh = Math.min(rowH*0.8, 156, ((W - 24)/G.per - 10)/0.48); G.bw = G.bh*VES.bottle.w/VES.bottle.h;
      G.pos = [];
      for(i = 0; i < nb; i++){
        r = Math.floor(i/G.per); var col = i % G.per, inRow = Math.min(G.per, nb - r*G.per);
        var gap = Math.min(G.bw*0.5, (W - 24 - inRow*G.bw)/Math.max(1, inRow - 1)), rowW = inRow*G.bw + (inRow - 1)*gap;
        var x = (W - rowW)/2 + col*(G.bw + gap) + G.bw/2, base = zone0 + (r + 1)*rowH - rowH*0.1;
        G.pos.push({x:x, y:base});
      }
      G.shelves = [];
      for(r = 0; r < G.rows; r++) G.shelves.push(zone0 + (r + 1)*rowH - rowH*0.1);

      var VI = SORT && S.s.t ? S.s.t.indexOf(SL.T_VAT) : -1; G.rowIdx = null;
      if(VI >= 0){
        var ids = []; for(i = 0; i < nb; i++) if(i !== VI) ids.push(i);
        var nbot = ids.length, perT = Math.ceil((nbot + 2)/4), nTop = Math.min(nbot, perT*2), nB = Math.max(1, Math.ceil((nbot - nTop)/2)), vk = VES.vat.sc*VES.vat.w/VES.vat.h, rowsI = [[], [], [], []];
        G.rows = 4; G.per = perT; zone0 = Math.max(46 + (C.cutTop || 0), G.top - 46); rowH = (G.counter + 15 - zone0)/(4 - 0.1); G.ch = 0;
        G.bh = Math.min(rowH*0.8, 156, ((W - 24)/perT - 6)/0.48, (W - 34 - 4*(nB - 1))/(vk + 0.48*nB)); G.bw = G.bh*VES.bottle.w/VES.bottle.h;
        var vw = G.bh*vk;
        for(i = 0; i < nbot; i++) rowsI[i < perT ? 0 : i < nTop ? 1 : i < nTop + nB ? 2 : 3].push(ids[i]);
        G.pos = []; G.rowIdx = rowsI;

        var gT = Math.min(G.bw*0.5, (W - 24 - perT*G.bw)/Math.max(1, perT - 1)), gB = Math.min(G.bw*0.5, (W - 34 - vw - nB*G.bw)/Math.max(1, nB - 1));
        var BW = Math.max(perT*G.bw + (perT - 1)*gT, vw + 10 + nB*G.bw + (nB - 1)*gB), L0 = (W - BW)/2;
        rowsI.forEach(function(row, r2){
          var xa = r2 < 2 ? L0 : L0 + vw + 10, xb = L0 + BW, n2 = row.length, gp = Math.min(r2 < 2 ? gT : gB, (xb - xa - n2*G.bw)/Math.max(1, n2 - 1)), rw = n2*G.bw + (n2 - 1)*gp, base = zone0 + (r2 + 1)*rowH - rowH*0.1;
          row.forEach(function(bi, col){ G.pos[bi] = {x:(xa + xb - rw)/2 + col*(G.bw + gp) + G.bw/2, y:base}; });
        });
        G.pos[VI] = {x:L0 + vw/2, y:zone0 + 4*rowH - rowH*0.1};
        G.shelves = []; for(r = 0; r < 4; r++) G.shelves.push(zone0 + (r + 1)*rowH - rowH*0.1);
      }
    }
    function vesselBox(id){
      if(id === 'p') return G.pan ? {x:G.pan.x - G.pw/2, y:G.pan.y - G.ph, w:G.pw, h:G.ph} : null;
      if(id[0] === 'o'){ var sl = G.slot[+id.slice(1)]; return {x:sl.x + G.jw*0.2 - G.jw/2, y:sl.y - G.jh, w:G.jw, h:G.jh}; }
      var p = G.pos[+id.slice(1)], lift = S.sel === id ? G.bh*0.1 : 0, vv = VES[vt(id)], vh = G.bh*(vv.sc || 1), vw = vh*vv.w/vv.h;
      return {x:p.x - vw/2, y:p.y - vh - lift, w:vw, h:vh};
    }
    function mouthXY(id){
      var bx = vesselBox(id);
      if(id === 'p') return {x:bx.x + bx.w*0.55, y:bx.y + bx.h*0.4};
      var v = id[0] === 'o' ? VES.jug : VES[vt(id)];
      return {x:bx.x + bx.w*v.mouth[0], y:bx.y + bx.h*v.mouth[1]};
    }
    function hit(px, py, skip, pad){
      var ids = [], i;
      for(i = 0; i < S.s.b.length; i++) ids.push('b' + i);
      for(i = 0; i < S.s.at.length; i++) if(S.s.at[i] >= 0) ids.push('o' + i);
      if(S.s.pan) ids.push('p');
      for(i = 0; i < ids.length; i++){
        if(ids[i] === skip) continue;
        var b = vesselBox(ids[i]); if(!b) continue;
        var padX = Math.max(0, (48 - b.w)/2) + 4 + (pad || 0);
        if(px >= b.x - padX && px <= b.x + b.w + padX && py >= b.y - 14 - (pad || 0) && py <= b.y + b.h + 12 + (pad || 0)) return ids[i];
      }
      return null;
    }




    function panHome(){ var pb = vesselBox('p'); return {x:pb.x + pb.w*0.55, y:pb.y + pb.h*0.2}; }
    function panR(){ return Math.max(17, vesselBox('p').w*0.16); }
    function portion(c, x, y, r, gk){ var gs = img(KIND[gk].st); C.clayBall(c, x, y, r, KIND[gk].f); if(gs) c.drawImage(gs, x - r*0.72, y - r*0.72, r*1.44, r*1.44); }
    function panOut(){ var st = S.s, i; if(!st.pan || st.pan.syrup < 0) return null; for(i = 0; i < st.at.length; i++) if(SL.amount(st, 'p', 'o' + i)) return ['p', 'o' + i]; return null; }
    function canSource(id){ return id === 'p' ? !!(S.s.pan && S.s.pan.syrup >= 0) : id[0] === 'b' && !!SL.source(S.s, id) && !(finalB(id) && !targets(id).length); }
    function targets(from){
      var out = [], i;
      for(i = 0; i < S.s.b.length; i++) if(SL.amount(S.s, from, 'b' + i)) out.push('b' + i);
      for(i = 0; i < S.s.at.length; i++) if(SL.amount(S.s, from, 'o' + i)) out.push('o' + i);
      if(S.s.pan && SL.amount(S.s, from, 'p')) out.push('p');
      return out;
    }
    function tap(id){
      if(S.over || S.shuf) return; S.actT = S.time;
      if(S.anim){ S.queued = id; return; }
      S.hintMove = null;
      if(id && id[0] === 'b' && sealed(id)){
        S.shake[id] = .3; C.sfx.bumpTone(); C.haptic(15); api.toast(C.t(SORT ? 'sySealedS' : 'sySealedO')); return;
      }
      if(id && finalB(id) && !canSource(id) && !S.doneSaid){ S.doneSaid = true; api.toast(C.t('syDoneB')); }
      if(!S.sel){
        if(!id) return;
        if(canSource(id)){ S.sel = id; sound('clay_pick', .55, 1.1, C.sfx.liftTone); C.haptic(6); return; }
        S.shake[id] = .3; C.sfx.bumpTone(); C.haptic(15);
        return;
      }
      if(!id || id === S.sel){ S.sel = null; sound('clay_drop', .4, 1.2, C.sfx.dropTone); return; }
      if(SL.amount(S.s, S.sel, id)){ pour(S.sel, id); return; }
      if(canSource(id)){ S.sel = id; sound('clay_pick', .55, 1.1, C.sfx.liftTone); C.haptic(6); return; }
      S.shake[id] = .3; C.sfx.bumpTone(); C.haptic(18);
      if(S.s.tag && id === 'b' + S.s.tag.i){ S.tagT = .6; api.toast(C.t('syTagNo')); }
      if(id[0] === 'o'){ api.toast(C.t('syNotNext')); if(S.cust[+id.slice(1)]) S.cust[+id.slice(1)].no = 0.5; }
    }
    function pour(from, to, start){
      var nmv = SL.amount(S.s, from, to), src = from === 'p' ? [S.s.pan.syrup, 1] : SL.source(S.s, from);
      S.history.push(SL.clone(S.s));
      var before = SL.clone(S.s);
      S.anim = {from:from, to:to, n:nmv, k:src[0], t:0, T:start ? 1.0 : SORT ? 0.95 : 1.2, before:before, start:start || null, slotQ:to[0] === 'o' ? S.s.at[+to.slice(1)] : -1};
      if(!start && S.sel === from && from[0] === 'b'){ var lb = vesselBox(from); S.anim.start = {x:lb.x + lb.w/2, y:lb.y + lb.h/2}; }
      S.sel = null; S.moves++; S.tut = 0; if(from === 'p' && to[0] === 'o') C.save.panOut = (C.save.panOut || 0) + 1;
      C.haptic(8);


      if(C.snd){
        var T = S.anim.T;
        if(to[0] === 'o'){ C.snd('turn', .3, 1.4, T*0.1); C.snd('turn', .3, 1.25, T*0.9); }
        if(from !== 'p'){ C.snd('pop', .55, 0.7, T*0.2); C.snd('clay_pick', .45, 0.9, T*0.92); }
        if(to[0] === 'b'){ C.snd('pop', .45, 0.85, T*0.15); C.snd('clay_pick', .4, 1.05, T*0.95); }
        if(!C.snd('pour', .75, 1.05/(T*0.46), T*0.32)) C.sfx.liftTone();
      } else C.sfx.liftTone();
      api.refresh();
    }
    function settle(a){
      var slot = a.to[0] === 'o' ? +a.to.slice(1) : -1, wasQ = slot >= 0 ? S.s.at[slot] : -1;
      SL.apply(S.s, a.from, a.to);
      S.anim = null; S.bounce[a.to] = .28; slosh(a.from, 3.4, 0.08);
      if(a.before.t && a.before.w >= 0 && S.s.w < 0){
        var wid = 'b' + a.before.w, wm = mouthXY(wid);
        burst(wm, '#c8372d', 18); float(wm.x, wm.y - 18, C.t('syOpen'), '#fffaf0', 15);
        sound('pop', .75, 0.8); sound('ding', .45, 1.1); C.haptic([10, 25, 12]); S.bounce[wid] = .35;
      }
      if(a.to[0] === 'o' && S.cust[+a.to.slice(1)]) S.cust[+a.to.slice(1)].hop = 0.45;
      sound('clay_drop', .3, 1.3);
      if(SORT && a.to[0] === 'b'){
        var tb = S.s.b[+a.to.slice(1)]; if(tb.length > a.n && C.step) C.step();
        if(SL.uniformFull(tb) && !(tb[0] & HID) && !SL.rightPlace(S.s, +a.to.slice(1))){
          S.shake[a.to] = .3; C.sfx.bumpTone(); if(!S.bowSaid){ S.bowSaid = true; api.toast(C.t('syBowWrong')); }
        } else if(SL.uniformFull(tb) && !(tb[0] & HID) && !capped[a.to]){
          capped[a.to] = S.time; var nCap = Object.keys(capped).length, mb = mouthXY(a.to);
          sound('pop', .7, 1.2); sound('ding', .5, 0.9 + nCap*0.06); C.haptic([10, 25, 12]);
          burst(mb, KIND[SL.kindOf(tb[0])].f, 14); burst(mb, '#fff6d8', 8);
          float(mb.x, mb.y - 16, C.t('sySorted'), '#fffaf0', 15);
        }
      }
      if(a.to === 'p' && S.s.pan.syrup >= 0){ S.boil = 1.4; sound('boil', .7, 1, C.sfx.coin); burst(mouthXY('p'), '#ffffff', 14); }
      if(slot >= 0 && S.s.at[slot] !== wasQ){
        var sl = G.slot[slot];
        S.leave.push({x:sl.x, y:sl.y, who:person(wasQ), q:a.before.q[wasQ], t:0});
        if(S.s.at[slot] >= 0) S.enter[slot] = 0.6;
        sound('happy', .6, 1, C.sfx.clear); C.sfx.coin(); C.haptic([10, 30, 10]);
        var cross = PATIENT && waitOf(wasQ).cross; if(!cross){ api.coins(6); S.earned = (S.earned || 0) + 6; } if(api.stat) api.stat('serve'); S.yumN = (S.yumN || 0) + 1; if(S.yumN % 2 === 0 && !cross) C.fx.praise('yum', G.W/2, G.H*0.3, {w:Math.min(150, G.W*0.36)});
        if(!cross) float(sl.x, sl.y - G.jh*1.2, '+6', '#ffd34d', 20); burst({x:sl.x, y:sl.y - G.jh*0.6}, '#ffd34d', 18);
      }
      if(SL.done(S.s)){ S.over = true; S.winT = 0; sound('crunch', .7, 1, C.sfx.clear); if(api.stat) api.stat('taffy'); api.refresh(); return; }

      if(!SL.moves(S.s).length && shuffle()){ api.refresh(); return; }

      if(!SL.moves(S.s).length && !S.autoSpare && (S.spares || 0) < SPARE_MAX){ S.autoSpare = true; addSpare(true); }
      if(!SL.moves(S.s).length){
        S.over = true; inst.status = 'lost';
        inst.lose = {title:C.t('stuckSyrup'), sub:C.t('stuckSyrupSub'), extraStop:false, undo:true};
      }
      api.refresh();
      if(S.queued && !S.over){ var q = S.queued; S.queued = null; tap(q); }
    }
    function undo(){
      if(S.anim || S.winT >= 0) return false;
      if(S.sel){ S.sel = null; return true; }
      if(!S.history.length){ api.toast(C.t('noMoves')); return false; }
      if(!api.spend(C.COST.undo)) return false;
      S.s = S.history.pop(); S.leave = []; S.enter = {}; S.slosh = {};
      S.moves = Math.max(0, S.moves - 1);
      S.over = false; inst.status = 'play'; inst.lose = null;
      sound('ui_whoosh', .4, 1.2, C.sfx.liftTone); api.refresh();
      return true;
    }






    function shuffle(){
      if(S.shuf) return false;
      var s0 = S.s, kd = SL.kindOf, loose = [], bag = [], i, counts = {}, order = [];
      for(i = 0; i < s0.b.length; i++){ var x = s0.b[i]; if((s0.t && s0.w === i) || (s0.tag && s0.tag.i === i)) continue; if(SORT && SL.uniformFull(x) && !(x[0] & SL.HID) && SL.rightPlace(s0, i)) continue;
        x.forEach(function(v){ bag.push(kd(v)); }); loose.push({i:i, ty:s0.t ? s0.t[i] || 0 : 0, cap:SL.capOf(s0, i)}); }
      if(bag.length < 2 || loose.length < 2) return false;
      bag.forEach(function(k){ if(counts[k] == null){ counts[k] = 0; order.push(k); } counts[k]++; });
      function deal(swaps){
        var st = SL.clone(s0), left = {}, k, q, z; loose.forEach(function(l){ st.b[l.i] = []; }); order.forEach(function(k){ left[k] = counts[k]; });
        var homes = loose.filter(function(l){ return l.ty !== SL.T_CUP && l.ty !== SL.T_VAT; }).sort(function(a, b){ return (a.cap >= SL.CAP ? 0 : 1) - (b.cap >= SL.CAP ? 0 : 1) || Math.random() - .5; }), ks = order.slice().sort(function(){ return Math.random() - .5; });
        if(st.bow){ var hb = homes.filter(function(l){ return l.i === st.bow.i; })[0]; if(hb && ks.indexOf(st.bow.k) >= 0){ homes.splice(homes.indexOf(hb), 1); homes.unshift(hb); ks.splice(ks.indexOf(st.bow.k), 1); ks.unshift(st.bow.k); } }
        ks.forEach(function(k, z){ var h = homes[z]; if(!h) return; while(left[k] > 0 && st.b[h.i].length < Math.min(h.cap, SL.CAP)){ st.b[h.i].push(k); left[k]--; } });
        ks.forEach(function(k){ for(q = 0; q < homes.length && left[k] > 0; q++) while(left[k] > 0 && st.b[homes[q].i].length < homes[q].cap){ st.b[homes[q].i].push(k); left[k]--; } });
        for(k in left) if(left[k] > 0){ var cu = loose.filter(function(l){ return l.ty === SL.T_CUP && !st.b[l.i].length; })[0]; if(!cu || left[k] > 1) return null; st.b[cu.i].push(+k); left[k] = 0; }
        var full = homes.filter(function(l){ return st.b[l.i].length > 0; });
        if(swaps > 2 && full.length > 1) full.forEach(function(a, z){ var b = full[(z + 1) % full.length], A = st.b[a.i], B = st.b[b.i], ia = Math.floor(Math.random()*A.length), ib = Math.floor(Math.random()*B.length), v = A[ia]; if(a !== b && v !== B[ib]){ A[ia] = B[ib]; B[ib] = v; } });
        for(z = 0; z < swaps - (swaps > 2 ? Math.floor(full.length/2) : 0) && full.length > 1; z++){ var a = full[Math.floor(Math.random()*full.length)], b = full[Math.floor(Math.random()*full.length)]; if(a === b) continue;
          var A = st.b[a.i], B = st.b[b.i], ia = Math.floor(Math.random()*A.length), ib = Math.floor(Math.random()*B.length), v = A[ia]; if(v === B[ib]) continue; A[ia] = B[ib]; B[ib] = v; }
        return st;
      }
      var best = null, sol = null, tries = 0, sw0 = Math.max(2, Math.round(bag.length*0.22));
      while(tries < 18 && !best){
        var swaps = tries < 6 ? sw0 : tries < 12 ? Math.max(2, Math.round(sw0*0.5)) : 1 + (tries % 2), st = deal(swaps); tries++; if(!st) continue;
        if(SL.done(st) || !SL.moves(st).length) continue;
        if(tries <= 14 && SORT && loose.some(function(l){ return SL.uniformFull(st.b[l.i]); })) continue;
        var so = SL.solve(st, Math.random, tries < 12 ? 20 : 40); if(so && so.length){ best = st; sol = so; }
      }
      if(!best) return false;
      S.shufN = (S.shufN || 0) + 1;
      S.shuf = {t:0, to:best, ids:loose.map(function(l){ return 'b' + l.i; }), need:Math.min(sol.length, Math.round(bag.length*0.9) + 4)};  S.sel = null; S.hintMove = null; S.hintT = 0; S.queued = null; S.history = [];
      S.shuf.ids.forEach(function(id){ S.shake[id] = .3; }); C.sfx.bumpTone(); if(C.haptic) C.haptic([12, 40, 12, 40, 18]); api.toast(C.t('syShuffle')); if(api.stat) api.stat('shuffle');
      return true;
    }
    function shuffled(){
      var Q = S.shuf; S.shuf = null; S.s = Q.to; Q.ids.forEach(function(id){ delete capped[id]; S.bounce[id] = .28; var m = mouthXY(id); if(m) burst(m, '#fff6d8', 6); });
      sound('pour', .6, 1.1, C.sfx.dropTone); if(C.sfx.star) C.sfx.star(1); if(C.haptic) C.haptic([10, 30, 14]);
      if(window.Limit && Limit.give && Limit.left && Limit.left() != null && Limit.kind('syrup') === 'm'){ var short = Math.ceil(Q.need*1.4) + 3 - Limit.left(); if(short > 0) Limit.give(short);  }
      if(api.repaint) api.repaint(); api.refresh();
    }
    function addSpare(free){
      if(S.winT >= 0 || (!free && S.anim)) return false;
      if((S.spares || 0) >= SPARE_MAX){ api.toast(C.t('sySpareMax')); return false; }
      if(!free && !C.pw.pay(api, 'spare')) return false;
      S.spares = (S.spares || 0) + 1;
      S.s.b.push([]); S.history.forEach(function(h){ if(h && h.b) h.b.push([]); });
      if(S.s.t) S.s.t.push(0);
      S.sel = null; S.hintMove = null; S.hintT = 0; S.over = false; inst.status = 'play'; inst.lose = null;
      if(G) layout(G); if(api.repaint) api.repaint();
      S.bounce['b' + (S.s.b.length - 1)] = 0.4;
      sound('pop', .6, 1.1, C.sfx.coin); C.haptic([10, 30, 14]);
      api.toast(C.t(free ? 'sySpareFree' : 'sySpareAdded')); api.refresh();
      return true;
    }
    function hint(){
      if(S.anim || S.over) return false;
      var sol = SL.solve(S.s, Math.random, 50);
      if(!sol || !sol.length){ api.toast(C.t('noMoves')); return false; }
      if(!api.spend(C.COST.hint)) return false;
      S.sel = null;
      S.hintMove = sol[0]; S.hintT = 5; C.sfx.coin();
      return true;
    }


    function burst(pos, colour, k){
      C.fx.burst(pos.x, pos.y, Math.min(9, Math.max(3, Math.round(k*0.6))), 'mix');
      for(var i = 0; i < k; i++){
        var a = Math.random()*Math.PI*2, sp = 60 + Math.random()*160;
        S.parts.push({x:pos.x, y:pos.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 100, rot:Math.random()*6, vr:(Math.random() - .5)*12,
                      life:0, T:.7 + Math.random()*.4, c:Math.random() < .4 ? '#ffffff' : colour});
      }
    }
    function float(x, y, text, colour, size){ S.floats.push({x:x, y:y, text:text, color:colour, size:size, t:0, T:1}); }


    function paintStatic(c){
      var W = G.W, H = G.H, bg = img(S.shop.img) || img('sy_bg');
      if(bg){ c.drawImage(bg, G.bx, G.by, 1080*G.bs, 1920*G.bs); if(C.amb) C.amb.bg(img(S.shop.img) ? S.shop.img : 'sy_bg', G.bx, G.by, G.bs); }
      else { var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9d3ae'); g.addColorStop(1, '#b98a5a'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      if(G.by + 1920*G.bs < H){
        if(bg) c.drawImage(bg, 0, bg.height*0.9844, bg.width, bg.height*0.0156, G.bx, G.by + 1920*G.bs - 1, 1080*G.bs, H - (G.by + 1920*G.bs) + 1);
        else { c.fillStyle = '#7d5634'; c.fillRect(0, G.by + 1920*G.bs, W, H); } }
      var sh = img('sy_shelf');
      G.shelves.forEach(function(y, r){
        if(SORT && r === G.rows - 1) return;
        var inRow = Math.min(G.per, S.s.b.length - r*G.per), xs = G.rowIdx ? G.rowIdx[r].map(function(bi){ return G.pos[bi].x; }) : G.pos.slice(r*G.per, r*G.per + inRow).map(function(p){ return p.x; }); if(!xs.length) return;
        var x0 = Math.min.apply(null, xs) - G.bw*0.9, x1 = Math.max.apply(null, xs) + G.bw*0.9, w = x1 - x0;
        if(sh){ var hh = w*170/640, kS = c.getTransform ? Math.abs(c.getTransform().a) || 1 : 1;
          c.save(); c.shadowColor = 'rgba(46,26,10,.46)'; c.shadowBlur = Math.max(8, hh*0.34)*kS; c.shadowOffsetY = Math.max(4, hh*0.2)*kS; c.shadowOffsetX = 0;
          c.drawImage(sh, x0, y - hh*0.2, w, hh); c.restore(); if(C.amb) C.amb.hole(x0, y - hh*0.2, w, hh); }
        else { c.fillStyle = '#a0703f'; C.rrect(c, x0, y - 4, w, 14, 5); c.fill(); }
      });
      if(G.pan){
        var lg = img('sy_logs'); if(lg){ var lw = G.pw*0.55; c.drawImage(lg, G.pan.x - G.pw*0.62, G.counter - lw*0.55, lw, lw*199/260); }
      }
    }
    function drawVessel(c, v, layers, part, bx, rot, alpha, want, nocork, fold, sl){
      var cv = vessel(v, layers, part, bx.w, bx.h, want, nocork, sl);
      c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
      c.translate(bx.x + bx.w/2, bx.y + bx.h/2); if(rot) c.rotate(rot);
      if(!rot && v !== 'jug') C.softShade(c, bx.w*.12, bx.h*.07, bx.w*.50, bx.h*.42, .17, 1);
      C.softShade(c, rot ? 0 : 2, bx.h/2 - 2, bx.w*0.48, bx.h*0.045, .26, 1);
      var hd = v === 'jug' ? img('sy_jug_handle') : null, th = (fold || 0)*2.1, behind = th > Math.PI/2;
      function handle(){
        if(!hd) return; var pv = -bx.h/2 + 0.31*bx.h, sy = Math.cos(th);
        c.save(); c.translate(0, pv); c.scale(1, Math.abs(sy) < 0.04 ? 0.04*(sy < 0 ? -1 : 1) : sy); c.translate(0, -pv);
        if(behind) c.globalAlpha *= 0.85;
        c.drawImage(hd, -bx.w/2, -bx.h/2, bx.w, bx.h); c.restore();
      }
      if(behind) handle();
      if(cv) c.drawImage(cv, -bx.w/2, -bx.h/2, bx.w, bx.h);
      else { c.fillStyle = '#efe6d6'; C.rrect(c, -bx.w/2, -bx.h/2 + bx.h*0.3, bx.w, bx.h*0.7, bx.w*0.25); c.fill(); }
      if(!behind) handle();
      c.restore();
    }

    function handleFold(id){
      var a = S.anim; if(!a || a.to !== id) return 0;
      var u = a.t/a.T;
      return u < 0.06 ? 0 : u < 0.26 ? C.easeInOut((u - 0.06)/0.2) : u < 0.84 ? 1 : u < 0.99 ? 1 - C.easeInOut((u - 0.84)/0.15) : 0;
    }
    function orderLayers(slot, st){
      var qi = st.at[slot]; if(qi < 0) return [];
      return st.q[qi].slice(0, st.f[slot]);
    }
    function drawCustomer(c, who, x, base, alpha, mood){
      var p = img(who), h = G.ch;
      if(!p) return;
      var w = h*p.width/p.height, ph = (who.length*1.7 + (mood && mood.slot || 0)*2.3) % 6.28, t = S.time;
      var breathe = Math.sin(t*1.8 + ph), rot = 0.022*Math.sin(t*0.8 + ph*1.4), lift = 0;
      var cyc = (t + ph*1.3) % (5.5 + ph*0.4);
      if(cyc < 0.34) lift += Math.sin(cyc/0.34*Math.PI)*h*0.035;
      if(mood && mood.hop > 0) lift += Math.sin((0.45 - mood.hop)/0.45*Math.PI)*h*0.07;
      if(mood && mood.no > 0) rot += 0.07*Math.sin(t*28)*(mood.no/0.5);
      if(mood && mood.walk) lift += Math.abs(Math.sin(t*12))*h*0.04;
      c.save(); c.globalAlpha = alpha;
      c.translate(x, base - lift); if(mood && mood.no > 0) c.rotate(rot);
      C.body(c, p, 0, 0, w, h*(1 + 0.006*breathe), t, {seed:ph, big:1.6, turn:mood && mood.walk ? .9 : mood && mood.no > 0 ? Math.sin(t*20)*.5 : .25*Math.sin(t*.5 + ph)}); c.restore();
    }
    function draw(c){
      var a = S.anim, st = a ? a.before : S.s, u = a ? a.t/a.T : 0, i;

      for(i = 0; i < st.at.length; i++){
        if(st.at[i] < 0) continue;
        var sl = G.slot[i], e = S.enter[i] || 0;
        var cm = S.cust[i] || (S.cust[i] = {hop:0, no:0}); cm.slot = i; cm.walk = e > 0;
        drawCustomer(c, C.nbFace(person(st.at[i]), PATIENT && WAITS[st.at[i]] && WAITS[st.at[i]].cross), sl.x - G.jw*0.35 - e*G.W*0.4, G.counter + 4, 1 - e/0.6, cm);
      }
      S.leave.forEach(function(L){ drawCustomer(c, L.who, L.x - G.jw*0.35 + L.t*G.W*0.6, G.counter + 4, Math.max(0, 1 - L.t*1.6), {walk:true, hop:0, no:0}); });
      var bg = img(S.shop.img) || img('sy_bg');
      if(bg){ var sy = (G.counter - G.by)/G.bs, pk = bg.width/1080; c.drawImage(bg, 0, sy*pk, bg.width, bg.height - sy*pk, G.bx, G.counter, 1080*G.bs, (1920 - sy)*G.bs); }

      if(G.pan){
        var pb = vesselBox('p'), ev = img('sy_evap'), pan = st.pan, sh = S.shake.p || 0, ox = sh > 0 ? Math.sin(S.time*60)*3 : 0;
        if(ev) c.drawImage(ev, pb.x + ox, pb.y, pb.w, pb.h);
        var pw = panWanted(), ps = Math.max(22, Math.min(30, pb.w*0.2));
        if(pw && C.clayRing) C.clayRing(c, pb.x + pb.w/2, pb.y + pb.h*0.46, Math.max(pb.w, pb.h)*(0.52 + 0.022*Math.sin(S.time*4)), '#ffb52e', 0.75 + 0.25*Math.sin(S.time*4), S.time*0.35);
        for(var d = 0; d < CAP; d++){
          var dx = pb.x + pb.w/2 + (d - (CAP - 1)/2)*ps*1.08, full = d < pan.sap, dy = pb.y - ps*0.42 - (pw && !full ? Math.max(0, Math.sin(S.time*4 - d*0.7))*3 : 0), dr = img('sy_drop');
          C.clayBall(c, dx, dy, ps*0.5, full ? '#fff6e6' : '#e6dccb'); c.save(); c.globalAlpha = full ? 1 : 0.34; if(dr) c.drawImage(dr, dx - ps*0.4, dy - ps*0.4, ps*0.8, ps*0.8); c.restore();
        }
        if(pan.syrup >= 0 || S.boil > 0){
          var gk = pan.syrup >= 0 ? pan.syrup : pan.g, pulse = 1 + 0.08*Math.sin(S.time*5), r = panR()*pulse, ph = panHome(), away = (S.drag && S.drag.moved && S.drag.id === 'p') || (a && a.from === 'p' && a.start);
          if(S.psnap && !away){ var kp = C.easeInOut(Math.min(1, S.psnap.t/0.2)); portion(c, S.psnap.x + (ph.x - S.psnap.x)*kp, S.psnap.y + (ph.y - S.psnap.y)*kp, r, gk); }
          else if(!away) portion(c, ph.x, ph.y - (pan.syrup >= 0 && !C.save.calm ? Math.abs(Math.sin(S.time*2.6))*3 : 0), r, gk);
        } else {
          var gp = img(KIND[pan.g].st); if(gp){ c.save(); c.globalAlpha = 0.92; C.clayBall(c, pb.x + pb.w*0.47 + 13, pb.y + pb.h*0.43 + 13, 16, KIND[pan.g].f); c.drawImage(gp, pb.x + pb.w*0.47, pb.y + pb.h*0.43, 26, 26); c.restore(); }
        }
        if(S.sel === 'p' || (S.hintMove && S.hintMove[0] === 'p')) ring(c, pb, '#ffd34d');
      }

      for(i = 0; i < st.at.length; i++){
        if(st.at[i] < 0) continue;
        var bx = vesselBox('o' + i), e2 = S.enter[i] || 0, sj = S.shake['o' + i] || 0, bn = S.bounce['o' + i] || 0;
        bx = {x:bx.x - e2*G.W*0.4 + (sj > 0 ? Math.sin(S.time*60)*3 : 0), y:bx.y + bn*4, w:bx.w, h:bx.h};
        var lay = orderLayers(i, st), part = a && a.to === 'o' + i && u > 0.35 && u < 0.75 ? {k:a.k, u:a.n*(u - 0.35)/0.4} : null;
        if(part && part.u > 1){ lay = lay.concat([a.k]); part.u -= 1; }
        if(part && part.u > 1){ lay = lay.concat([a.k]); part.u -= 1; }
        drawVessel(c, 'jug', lay, part && part.u > 0.02 ? part : null, bx, 0, 1 - e2/0.6, st.q[st.at[i]], false, handleFold('o' + i), sloshOf('o' + i, 0, part && !C.save.calm ? Math.sin(S.time*24)*0.05 : 0));
        if(!S.over && !e2){
          var jb = VES.jug.body, band = (jb[3] - jb[1])*bx.h/CAP, nf = st.f[i] + (part ? Math.ceil(part.u) : 0);
          if(nf < CAP){
            C.clayFrame(c, bx.x + bx.w*0.13, bx.y + jb[3]*bx.h - (nf + 1)*band + 1, bx.w*0.74, band - 2, Math.min(band*0.34, bx.w*0.07), '#fff6e2', {w:2.6, alpha:.6 + .35*Math.sin(S.time*5)});
          }
        }
        if(S.sel && SL.amount(S.s, S.sel, 'o' + i)) ring(c, bx, '#3ee07a', 1);
        if(S.hintMove && S.hintMove[1] === 'o' + i) ring(c, bx, '#3ee07a');
        waitBar(c, i, st.at[i]);
      }
      S.leave.forEach(function(L){
        var bx = {x:L.x + G.jw*0.2 + L.t*G.W*0.6 - G.jw/2, y:G.counter + G.jh*0.12 - G.jh, w:G.jw, h:G.jh};
        drawVessel(c, 'jug', L.q, null, bx, 0, Math.max(0, 1 - L.t*1.6), L.q);
      });

      var VATP = !!(a && a.from !== 'p' && a.from[0] === 'b' && a.to[0] === 'b' && vt(a.from, a.before) === 'vat');
      for(i = 0; i < st.b.length; i++){
        var id = 'b' + i; if(a && a.from === id) continue; if(VATP && a.to === id) continue;
        if(S.drag && S.drag.moved && S.drag.id === id) continue;
        if(S.snap && S.snap.id === id) continue;
        var b = vesselBox(id), s2 = S.shake[id] || 0, b2 = S.bounce[id] || 0;
        var box = {x:b.x + (s2 > 0 ? Math.sin(S.time*60)*3*(s2/.3) : 0), y:b.y + b2*5 + hopOf(id), w:b.w, h:b.h*(1 - b2*0.05)}, pk = C.pressK(id); if(pk !== 1){ box.y += box.h*(1 - pk); box.h *= pk; box.x -= box.w*(1 - pk)*.35; box.w *= 1 + (1 - pk)*.7; }
        var layers = st.b[i], prt = null;
        if(a && a.to === id && u > 0.35){
          var add = Math.min(1, (u - 0.35)/0.4)*a.n; layers = layers.slice();
          while(add >= 1){ layers.push(a.k); add -= 1; }
          if(add > 0.02) prt = {k:a.k, u:add};
        }

        var ty = vt(id, st), tcork = !!(a && a.to === id && u >= 0.12 && u < 0.96) && loose(ty);
        drawVessel(c, ty, layers, prt, box, 0, null, null, tcork, 0, sloshOf(id, 0, prt && !C.save.calm ? Math.sin(S.time*24)*0.05 : 0));
        if(tcork) drawShelfCork(c, box, u, ty);
        if(sealed(id, st)) waxCap(c, box);
        else if(SORT && capped[id] != null && loose(ty) && finalB(id, st)){
          var ct = S.time - capped[id], cf = C.save.calm ? 1 : Math.min(1, ct/.26), cq = !C.save.calm && ct > .26 && ct < .62 ? Math.sin((ct - .26)/.36*Math.PI)*.16*(1 - (ct - .26)/.36) : 0;
          waxCap(c, box, 'sy_goldcap', -(1 - cf*cf)*box.h*.42, cq, Math.min(1, ct/.12));
        }
        if(st.bow && st.bow.i === i) drawBow(c, box, st, i);
        if(st.tag && st.tag.i === i) drawTag(c, box, st, i);
        if(S.sel === id) ring(c, box, '#ffd34d');
        else if(S.sel && SL.amount(S.s, S.sel, id)) ring(c, box, '#3ee07a', 1);
        if(S.hintMove && (S.hintMove[0] === id || S.hintMove[1] === id)) ring(c, box, S.hintMove[0] === id ? '#ffd34d' : '#3ee07a');
      }
      if(S.snap){
        var hb = vesselBox(S.snap.id), ks = C.easeInOut(Math.min(1, S.snap.t/0.2));
        drawVessel(c, vt(S.snap.id, st), st.b[+S.snap.id.slice(1)], null, {x:S.snap.x - hb.w/2 + (hb.x + hb.w/2 - S.snap.x)*ks, y:S.snap.y - hb.h/2 + (hb.y + hb.h/2 - S.snap.y)*ks, w:hb.w, h:hb.h}, 0, null, null, false, 0, sloshOf(S.snap.id));
      }
      if(S.drag && S.drag.moved && S.drag.id === 'p' && S.s.pan && S.s.pan.syrup >= 0){
        var pov = S.drag.over, pok = pov && SL.amount(S.s, 'p', pov), hx0 = S.drag.x + S.drag.ox, hy0 = S.drag.y + S.drag.oy, hr = panR()*(pok ? 1.3 : 1.16);
        if(pok){ var pob = vesselBox(pov); ring(c, pob, '#3ee07a'); ring(c, {x:pob.x - 3, y:pob.y - 3, w:pob.w + 6, h:pob.h + 6}, '#3ee07a'); }
        C.softShade(c, hx0, hy0 + hr*1.3, hr*0.8, hr*0.26, .22); portion(c, hx0, hy0, hr, S.s.pan.syrup);
      } else
      if(S.drag && S.drag.moved){
        var db = vesselBox(S.drag.id), over = S.drag.over, ok = over && SL.amount(S.s, S.drag.id, over);
        var dcx = S.drag.x + S.drag.ox, dcy = S.drag.y + S.drag.oy;
        if(ok){ var ob = vesselBox(over); ring(c, ob, '#3ee07a'); ring(c, {x:ob.x - 3, y:ob.y - 3, w:ob.w + 6, h:ob.h + 6}, '#3ee07a'); }
        var drot = ok ? 0.35 : 0.06*Math.sin(S.time*6);
        drawVessel(c, vt(S.drag.id, st), st.b[+S.drag.id.slice(1)], null, {x:dcx - db.w/2, y:dcy - db.h/2, w:db.w, h:db.h}, drot, null, null, false, 0, sloshOf(S.drag.id, leanOf(drot, vt(S.drag.id, st), db)));
      }
      if(a && a.from !== 'p' && vt(a.from, a.before) === 'barrel')drawBarrelPour(c, a, u);
      else if(VATP) drawVatPour(c, a, u);
      else if(a && a.from !== 'p') drawPouring(c, a, u);
      else if(a && a.from === 'p' && a.start){
        var pm0 = mouthXY(a.to), pr0 = panR()*1.16, pe = C.easeInOut(C.clamp(u/0.3, 0, 1)), pbx = a.start.x + (pm0.x - pr0*0.9 - a.start.x)*pe, pby = a.start.y + (pm0.y - pr0*1.7 - a.start.y)*pe, pk = 1 - C.clamp((u - 0.36)/0.46, 0, 1);
        drawStream(c, {x:pbx + pr0*0.3, y:pby + pr0*0.5}, a, u); if(pk > 0.03) portion(c, pbx, pby, pr0*(0.3 + 0.7*pk), a.k);
      }
      else if(a && a.from === 'p') drawStream(c, mouthXY('p'), a, u);

      S.parts.forEach(function(p){
        c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1);
        c.translate(p.x, p.y); C.clayBall(c, 0, 0, 3.2, p.c); c.restore();
      });
      S.floats.forEach(function(f){
        c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1);
        c.font = f.size + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore();
      });
      if(S.boil > 0 && G.pan){
        var pb2 = vesselBox('p');
        for(var k = 0; k < 5; k++){
          var ph = (S.time*0.9 + k*0.2) % 1;
          c.save(); c.globalAlpha = (1 - ph)*0.7*Math.min(1, S.boil); c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(pb2.x + pb2.w*(0.3 + k*0.11) + Math.sin(ph*6 + k)*6, pb2.y - ph*60, 6 + ph*10, 0, Math.PI*2); c.fill(); c.restore();
        }
      }
      if(S.winT >= 0) drawTaffy(c, S.winT);
    }




    function panWanted(){ var st = S.s, pan = st.pan, i; if(!pan || pan.syrup >= 0) return false; for(i = 0; i < st.at.length; i++){ var qi = st.at[i]; if(qi >= 0 && st.q[qi][st.f[i]] === pan.g) return true; } return false; }
    function panMove(){
      if(!panWanted()) return null; var mv = SL.moves(S.s), best = null, i;
      for(i = 0; i < mv.length; i++){ if(mv[i][1][0] === 'o') return null; if(mv[i][1] === 'p' && (!best || mv[i][2] > best[2])) best = mv[i]; }
      return best;
    }
    function ring(c, b, col, soft){
      var k = C.save.calm ? .5 : 0.5 + 0.5*Math.sin(S.time*5), g = 6 + k*1.6, x = b.x - g, y = b.y - g, w = b.w + g*2, h = b.h + g*2, r = Math.min(16, w*0.3);
      var lw = soft ? .6 : 1; c.save(); c.lineJoin = 'round'; c.globalAlpha = (0.78 + 0.22*k)*(soft ? .6 : 1);
      c.strokeStyle = mixHex(col, '#2a1406', 0.42); c.lineWidth = 7*lw; C.rrect(c, x, y + 1.6, w, h, r); c.stroke();
      c.strokeStyle = col; c.lineWidth = 5.5*lw; C.rrect(c, x, y, w, h, r); c.stroke();
      c.strokeStyle = mixHex(col, '#ffffff', 0.6); c.lineWidth = 1.8*lw; c.globalAlpha *= 0.85; C.rrect(c, x - 0.8, y - 1.2, w, h, r); c.stroke();
      c.restore();
    }


    function drawVatPour(c, a, u){
      var home = vesselBox(a.from), tb = vesselBox(a.to), ty = vt(a.to, a.before), v = VES.vat, lean = 0.36;
      var g = C.easeInOut(C.clamp(u/0.3, 0, 1)), bk = C.easeInOut(C.clamp((u - 0.8)/0.2, 0, 1)), go = bk > 0 ? 1 - bk : g, rot = lean*go;
      var px = home.x + home.w/2, py = home.y + home.h, mlx = home.w*0.40, mly = -home.h/2 + home.h*v.mouth[1];
      function lipAt(q){ var cx = px + Math.sin(q)*home.h/2, cy = py - Math.cos(q)*home.h/2; return {cx:cx, cy:cy, x:cx + mlx*Math.cos(q) - mly*Math.sin(q), y:cy + mlx*Math.sin(q) + mly*Math.cos(q)}; }
      var now = lipAt(rot), full = lipAt(lean);
      var layers = a.before.b[+a.from.slice(1)].slice(), take = u <= 0.35 ? 0 : Math.min(1, (u - 0.35)/0.4)*a.n, prt = null;
      while(take >= 1 && layers.length){ layers.pop(); take -= 1; }
      if(take > 0.02 && layers.length){ var top = layers.pop(); prt = {k:top & 15, u:1 - take}; }
      var tv = VES[ty] || VES.bottle, mdx = (tv.mouth[0] - 0.5)*tb.w, mdy = tv.mouth[1]*tb.h;
      var sx = full.x + G.bw*0.16 - mdx - tb.w/2, sy = full.y + Math.max(24, G.bh*0.28) - mdy, box = {x:tb.x + (sx - tb.x)*go, y:tb.y + (sy - tb.y)*go, w:tb.w, h:tb.h};
      var tl = a.before.b[+a.to.slice(1)].slice(), add = u <= 0.35 ? 0 : Math.min(1, (u - 0.35)/0.4)*a.n, tprt = null;
      while(add >= 1){ tl.push(a.k); add -= 1; } if(add > 0.02) tprt = {k:a.k, u:add};
      var open = u >= 0.12 && u < 0.96 && loose(ty);
      if(open) drawShelfCork(c, tb, u, ty);
      drawVessel(c, 'vat', layers, prt, {x:now.cx - home.w/2, y:now.cy - home.h/2, w:home.w, h:home.h}, rot, null, null, false, 0, sloshOf(a.from, leanOf(rot, 'vat', home)));
      drawVessel(c, ty, tl, tprt, box, 0, null, null, open, 0, sloshOf(a.to, 0, tprt && !C.save.calm ? Math.sin(S.time*24)*0.05 : 0));
      if(u > 0.32 && u < 0.9){ if(u <= 0.8) a.lip = {x:now.x, y:now.y}; drawStream(c, u <= 0.8 ? now : (a.lip || now), a, u, {x:box.x + tb.w/2 + mdx, y:box.y + mdy}, {x:0.3, y:1}, Math.max(7, G.bw*0.2)); }
    }
    function drawBarrelPour(c, a, u){
      var home = vesselBox(a.from), m = mouthXY(a.to), T = VES.barrel.tap, right = m.x > G.W*0.56, tx = right ? 1 - T[0] : T[0];
      var up = {x:m.x - home.w*tx, y:m.y - home.h*T[1] - Math.max(16, G.bh*0.16)}, s0 = a.start ? {x:a.start.x - home.w/2, y:a.start.y - home.h/2} : home;
      var g = C.easeInOut(C.clamp(u/0.3, 0, 1)), bk = C.easeInOut(C.clamp((u - 0.8)/0.2, 0, 1)), lift = Math.sin(Math.min(1, u < 0.5 ? u/0.3 : (1 - u)/0.2)*Math.PI/2)*G.bh*0.06;
      var x = bk > 0 ? up.x + (home.x - up.x)*bk : s0.x + (up.x - s0.x)*g, y = (bk > 0 ? up.y + (home.y - up.y)*bk : s0.y + (up.y - s0.y)*g) - lift*0.3;
      var all = a.before.b[+a.from.slice(1)], lay = u > 0.58 ? all.slice(a.n) : all;
      if(u > 0.3 && u < 0.82) drawStream(c, {x:x + home.w*tx, y:y + home.h*T[1]}, a, u, null, {x:0, y:1}, Math.max(5, G.bw*0.13));
      c.save(); if(right){ c.translate(x + home.w/2, 0); c.scale(-1, 1); c.translate(-(x + home.w/2), 0); }
      drawVessel(c, 'barrel', lay, null, {x:x, y:y, w:home.w, h:home.h}, 0, null, null, false, 0, null); c.restore();
    }

    function drawTag(c, box, st, i){
      var im = img('sy_tag'); if(!im) return;
      var h = box.h*0.50, w = h*im.width/im.height, k = st.tag.k, r = w*0.36, x = box.x + box.w*0.66, y = box.y + box.h*0.24, no = S.tagT > 0 ? Math.sin(S.time*45)*S.tagT*0.4 : 0;
      c.save(); c.translate(x, y); c.rotate(-0.10 + no + (C.save.calm ? 0 : Math.sin(S.time*1.9 + i)*0.05)); c.shadowColor = 'rgba(50,28,10,.38)'; c.shadowBlur = 6; c.shadowOffsetX = 1; c.shadowOffsetY = 3; c.drawImage(im, -w*0.62, 0, w, h); c.shadowColor = 'transparent';
      var cx = -w*0.12, cy = h*0.70; c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(cx, cy, r*1.14, 0, 6.283); c.fill(); c.fillStyle = KIND[k].f; c.beginPath(); c.arc(cx, cy, r*0.96, 0, 6.283); c.fill();
      var gi = KIND[k].st ? img(KIND[k].st) : null; if(gi) c.drawImage(gi, cx - r*0.74, cy - r*0.74, r*1.48, r*1.48); else if(KIND[k].sym) symbol(c, k, cx, cy, r*1.4);
      c.restore();
    }

    function drawBow(c, box, st, i){
      var im = img('sy_bow'); if(!im) return;
      var ok = SL.uniformFull(st.b[i]) && SL.rightPlace(st, i), w = box.w*1.12, h = w*im.height/im.width, x = box.x + box.w*0.465, y = box.y + box.h*0.30, k = st.bow.k, r = box.w*0.215;
      c.save(); c.translate(x, y); if(!C.save.calm) c.rotate(Math.sin(S.time*1.7 + i)*0.035); c.drawImage(im, -w/2, -h*0.42, w, h);
      c.fillStyle = 'rgba(70,40,10,.3)'; c.beginPath(); c.arc(1, 2.5, r*1.12, 0, 6.283); c.fill();
      c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(0, 0, r*1.12, 0, 6.283); c.fill(); c.fillStyle = KIND[k].f; c.beginPath(); c.arc(0, 0, r*0.94, 0, 6.283); c.fill();
      var gi = KIND[k].st ? img(KIND[k].st) : null; if(gi) c.drawImage(gi, -r*0.72, -r*0.72, r*1.44, r*1.44); else if(KIND[k].sym) symbol(c, k, 0, 0, r*1.35);
      if(ok){ C.clayRope(c, -r*1.3, -r*1.3, r*2.6, r*2.6, r*1.3, '#f6e08f', Math.min(5, r*0.4), C.save.calm ? 1 : 1 + 0.03*Math.sin(S.time*4)); }
      c.restore();
    }
    function drawShelfCork(c, box, u, ty){
      var cp = corkPic(); if(!cp) return;
      var CORK = VES[ty || 'bottle'].cork || CORK0;
      var cw = (CORK[2] - CORK[0])*box.w, ch = CORK[3]*box.h;
      var top = {x:box.x + (CORK[0] + CORK[2])/2*box.w, y:box.y + CORK[3]/2*box.h, a:0, lift:2};
      var park = {x:box.x + box.w*0.86, y:box.y + box.h - ch*0.5 - 1, a:0, lift:3}, k;
      var p = park;
      if(u < 0.26){ k = C.easeInOut((u - 0.12)/0.14);
        p = {x:top.x + (park.x - top.x)*k, y:top.y + (park.y - top.y)*k - Math.sin(k*Math.PI)*box.h*0.25, a:k*6.283, lift:2 + Math.sin(k*Math.PI)*16 + k}; }
      else if(u >= 0.84){ k = C.easeInOut((u - 0.84)/0.12);
        p = {x:park.x + (top.x - park.x)*k, y:park.y + (top.y - park.y)*k - Math.sin(k*Math.PI)*box.h*0.2, a:-k*3.1416*2, lift:3 + Math.sin(k*Math.PI)*14 - k}; }
      if(C.drawLit) C.drawLit(c, cp, p.x, p.y, cw, ch, {rot:p.a, lift:p.lift, shade:0.6});
      else { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.drawImage(cp, -cw/2, -ch/2, cw, ch); c.restore(); }
    }
    function drawPouring(c, a, u){
      var home = vesselBox(a.from), m = mouthXY(a.to), fty = vt(a.from, a.before), v = VES[fty], CORK = v.cork || CORK0;
      var ang = 1.62, mxl = (v.mouth[0] - 0.5)*home.w, myl = (v.mouth[1] - 0.5)*home.h;
      var rmx = mxl*Math.cos(ang) - myl*Math.sin(ang), rmy = mxl*Math.sin(ang) + myl*Math.cos(ang);
      var px = m.x - 8 - rmx, py = m.y - Math.max(70, G.jh*0.85) - rmy;
      var hx = home.x + home.w/2, hy = home.y + home.h/2, cx, cy, rot, go;
      if(u < 0.3){
        var k0 = C.easeInOut(u/0.3), sx = a.start ? a.start.x : hx, sy = a.start ? a.start.y : hy;
        cx = sx + (px - sx)*k0; cy = sy + (py - sy)*k0; rot = ang*k0; go = k0;
      } else if(u > 0.8){
        var k1 = C.easeInOut((u - 0.8)/0.2);
        cx = px + (hx - px)*k1; cy = py + (hy - py)*k1; rot = ang*(1 - k1); go = 1 - k1;
      } else { cx = px; cy = py; rot = ang; go = 1; }
      var layers = a.before.b[+a.from.slice(1)].slice(), take = u <= 0.35 ? 0 : Math.min(1, (u - 0.35)/0.4)*a.n, prt = null;
      while(take >= 1 && layers.length){ layers.pop(); take -= 1; }
      if(take > 0.02 && layers.length){ var top = layers.pop(); prt = {k:top & 15, u:1 - take}; }

      var cw = (CORK[2] - CORK[0])*home.w, ch = CORK[3]*home.h, clx = ((CORK[0] + CORK[2])/2 - 0.5)*home.w, cly = (CORK[3]/2 - 0.5)*home.h;
      function onBottle(){ return {x:cx + clx*Math.cos(rot) - cly*Math.sin(rot), y:cy + clx*Math.sin(rot) + cly*Math.cos(rot), a:rot, lift:2}; }

      var park = {x:C.clamp(m.x - G.jw*0.55 - cw*0.6, cw, G.W - cw), y:G.counter + G.jh*0.12 - ch*0.5 - 1, a:0, lift:3};
      if(a.to[0] === 'b') park = {x:home.x + home.w*0.5, y:home.y + home.h - ch*0.5 - 1, a:0, lift:3};
      var cork = null, nocork = u >= 0.16 && u < 0.96;
      if(!loose(fty)) nocork = false;
      if(!nocork) cork = null;
      else if(u < 0.3){ var e1 = C.easeInOut((u - 0.16)/0.14), b0 = onBottle();
        cork = {x:b0.x + (park.x - b0.x)*e1, y:b0.y + (park.y - b0.y)*e1 - Math.sin(e1*Math.PI)*home.h*0.22, a:b0.a + (park.a - b0.a)*e1 + e1*6.283, lift:2 + Math.sin(e1*Math.PI)*18 + e1}; }
      else if(u < 0.82) cork = park;
      else { var e2 = C.easeInOut((u - 0.82)/0.14), b1 = onBottle();
        cork = {x:park.x + (b1.x - park.x)*e2, y:park.y + (b1.y - park.y)*e2 - Math.sin(e2*Math.PI)*home.h*0.16, a:park.a + (b1.a - park.a)*e2, lift:3 + Math.sin(e2*Math.PI)*16 - e2}; }
      drawVessel(c, fty, layers, prt, {x:cx - home.w/2, y:cy - home.h/2, w:home.w, h:home.h}, rot, null, null, nocork, 0, sloshOf(a.from, leanOf(rot, fty, home)));
      var cp = cork && corkPic();
      if(cp){ if(C.drawLit) C.drawLit(c, cp, cork.x, cork.y, cw, ch, {rot:cork.a, lift:cork.lift, shade:0.6});
        else { c.save(); c.translate(cork.x, cork.y); c.rotate(cork.a); c.drawImage(cp, -cw/2, -ch/2, cw, ch); c.restore(); } }
      if(u > 0.32 && u < 0.9){
        var sx = cx + rmx*go/1, sy = cy + rmy*go/1, lipW = home.w*0.3;


        var lip = {x:sx + Math.cos(rot)*lipW*0.42, y:sy + Math.sin(rot)*lipW*0.42};
        if(u <= 0.8) a.lip = lip; else lip = a.lip || lip;
        drawStream(c, lip, a, u, m, {x:Math.sin(ang)*0.3, y:-Math.cos(ang)*0.3 + 1}, Math.max(7, home.w*0.16));
      }
    }


    function mixHex(hex, to, f){ var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16), o = [16, 8, 0].map(function(sh){ var x = (a >> sh) & 255, y = (b >> sh) & 255; return Math.round(x + (y - x)*f); });
      return 'rgb(' + o.join(',') + ')'; }






    function drawStream(c, from, a, u, to, dir, w0){
      to = to || mouthXY(a.to);
      if(u < 0.32 || u > 0.9) return;
      dir = dir || {x:0.5, y:0.4}; w0 = w0 || Math.max(7, G.bw*0.17);
      var col = KIND[a.k].f, hi = mixHex(col, '#fff7e6', 0.42), lo = mixHex(col, '#2a1406', 0.3), edge = mixHex(col, '#2a1406', 0.5);
      var ex = to.x, ey = to.y + 2, L = Math.max(10, Math.hypot(ex - from.x, ey - from.y));
      var dl = Math.hypot(dir.x, dir.y) || 1, d0 = {x:dir.x/dl, y:dir.y/dl};
      var P0 = from, C1 = {x:from.x + d0.x*L*0.2, y:from.y + d0.y*L*0.2}, C2 = {x:ex, y:ey - L*0.4}, P1 = {x:ex, y:ey};
      function at(t){ var m = 1 - t; return {x:m*m*m*P0.x + 3*m*m*t*C1.x + 3*m*t*t*C2.x + t*t*t*P1.x, y:m*m*m*P0.y + 3*m*m*t*C1.y + 3*m*t*t*C2.y + t*t*t*P1.y}; }
      var g = C.clamp((u - 0.32)/0.08, 0, 1), f = C.clamp((u - 0.70)/0.08, 0, 1);
      var t0 = f, t1 = g;
      c.save();

      c.beginPath(); c.rect(-1e4, -1e4, 2e4, 1e4 + ey - 1); c.clip();
      if(t1 > t0 + 0.01 && u < 0.79){
        var N = 28, L1 = [], R1 = [], mid = [];
        for(var i = 0; i <= N; i++){
          var t = t0 + (t1 - t0)*i/N, p = at(t), q = at(Math.min(1, t + 0.01)), pp = at(Math.max(0, t - 0.01));
          var tx = q.x - pp.x, ty = q.y - pp.y, tl = Math.hypot(tx, ty) || 1, nx = -ty/tl, ny = tx/tl;
          var w = w0*(1.12 - 0.5*Math.sqrt(t));
          if(f > 0) w *= C.clamp((t - t0)/0.18, 0.15, 1);
          if(t < 0.06) w *= 1 + (0.06 - t)*3;
          w *= 1 + .055*Math.sin(t*15 - S.time*11) + .035*Math.sin(t*34 - S.time*17);
          var wob = Math.sin(t*10 - S.time*13)*0.9*t*(1 - t)*2;
          p = {x:p.x + nx*wob, y:p.y + ny*wob}; mid.push({x:p.x, y:p.y, w:w, nx:nx, ny:ny});
          L1.push({x:p.x + nx*w/2, y:p.y + ny*w/2}); R1.push({x:p.x - nx*w/2, y:p.y - ny*w/2});
        }
        var outline = function(){
          c.beginPath(); c.moveTo(L1[0].x, L1[0].y);
          for(var j = 1; j < L1.length; j++){ var mx = (L1[j - 1].x + L1[j].x)/2, my = (L1[j - 1].y + L1[j].y)/2; c.quadraticCurveTo(L1[j - 1].x, L1[j - 1].y, mx, my); }
          var e1 = mid[mid.length - 1]; c.arc(e1.x, e1.y, e1.w/2, Math.atan2(e1.ny, e1.nx), Math.atan2(-e1.ny, -e1.nx), true);
          for(j = R1.length - 1; j > 0; j--){ var mx2 = (R1[j].x + R1[j - 1].x)/2, my2 = (R1[j].y + R1[j - 1].y)/2; c.quadraticCurveTo(R1[j].x, R1[j].y, mx2, my2); }
          var s0 = mid[0]; c.arc(s0.x, s0.y, s0.w/2, Math.atan2(-s0.ny, -s0.nx), Math.atan2(s0.ny, s0.nx), true);
          c.closePath();
        };

        var head = g < 1 ? mid[mid.length - 1] : null;
        c.lineJoin = 'round';
        outline(); c.strokeStyle = edge; c.lineWidth = 2; c.globalAlpha = 0.55; c.stroke(); c.globalAlpha = 1;
        var minx = 1e9, maxx = -1e9; mid.forEach(function(m){ minx = Math.min(minx, m.x - m.w/2); maxx = Math.max(maxx, m.x + m.w/2); });
        var sg = c.createLinearGradient(minx, 0, maxx, 0); sg.addColorStop(0, hi); sg.addColorStop(0.42, col); sg.addColorStop(1, lo);
        outline(); c.fillStyle = sg; c.fill();

        var tx2 = ropeTex(a.k); if(tx2){ var per = tx2.per, arc = 0, sc = tx2.height/(w0*1.3), q3 = Math.min(3, window.devicePixelRatio || 1), ox = minx - w0, oy = Infinity, ex = maxx + w0, ey = -Infinity; mid.forEach(function(m){ oy = Math.min(oy, m.y - w0); ey = Math.max(ey, m.y + w0); });
          var W3 = Math.ceil((ex - ox)*q3), H3 = Math.ceil((ey - oy)*q3), cv3 = ropeTex.cv || (ropeTex.cv = document.createElement('canvas')); if(cv3.width < W3) cv3.width = W3; if(cv3.height < H3) cv3.height = H3;
          var g3 = cv3.getContext('2d'); g3.setTransform(1, 0, 0, 1, 0, 0); g3.clearRect(0, 0, cv3.width, cv3.height); g3.setTransform(q3, 0, 0, q3, -ox*q3, -oy*q3);
          for(var j2 = 0; j2 < mid.length - 1; j2++){ var A = mid[j2], B = mid[j2 + 1], ln = Math.hypot(B.x - A.x, B.y - A.y); if(ln < .2) continue; var back = j2 ? 1.5 : A.w*.7, over = j2 === mid.length - 2 ? B.w*.7 : 1.5, px0 = ((((arc - S.time*150 - back)*sc) % per) + per) % per;
            g3.save(); g3.translate(A.x, A.y); g3.rotate(Math.atan2(B.y - A.y, B.x - A.x)); g3.drawImage(tx2, px0, 0, Math.min((ln + back + over)*sc, tx2.width - px0), tx2.height, -back, -w0*.66, ln + back + over, w0*1.32); g3.restore(); arc += ln; }
          c.save(); outline(); c.clip(); c.globalAlpha = .72; c.drawImage(cv3, 0, 0, W3, H3, ox, oy, W3/q3, H3/q3);
          c.globalAlpha = 1; var rd = c.createLinearGradient(minx, 0, maxx, 0); rd.addColorStop(0, 'rgba(255,244,220,.20)'); rd.addColorStop(.4, 'rgba(255,244,220,0)'); rd.addColorStop(.6, 'rgba(50,22,6,0)'); rd.addColorStop(1, 'rgba(50,22,6,.34)'); c.fillStyle = rd; outline(); c.fill(); c.restore(); }
        var gp = C.grainPattern ? C.grainPattern(c) : null; if(gp){ c.save(); c.globalAlpha = 0.28; c.fillStyle = gp; outline(); c.fill(); c.restore(); }
        if(head){ var hr = head.w*0.62; c.fillStyle = edge; c.beginPath(); c.arc(head.x, head.y + 0.5, hr + 1, 0, 6.283); c.fill();
          var hg = c.createRadialGradient(head.x - hr*0.35, head.y - hr*0.35, hr*0.1, head.x, head.y, hr); hg.addColorStop(0, hi); hg.addColorStop(0.55, col); hg.addColorStop(1, lo);
          c.fillStyle = hg; c.beginPath(); c.arc(head.x, head.y, hr, 0, 6.283); c.fill(); }

      }
      if(u >= 0.78){
        var gq = C.clamp((u - 0.78)/0.05, 0, 1), fq = C.clamp((u - 0.83)/0.07, 0, 1), dr = w0*0.45*(0.4 + 0.6*gq);
        var dx2 = from.x + (ex - from.x)*fq, dy2 = from.y + dr + (ey - from.y)*fq*fq;
        c.fillStyle = edge; c.beginPath(); c.ellipse(dx2, dy2 + 0.5, dr + 1, dr*(1 + fq*0.35) + 1, 0, 0, 6.283); c.fill();
        var dg = c.createRadialGradient(dx2 - dr*0.35, dy2 - dr*0.4, dr*0.1, dx2, dy2, dr*1.2); dg.addColorStop(0, hi); dg.addColorStop(0.6, col); dg.addColorStop(1, lo);
        c.fillStyle = dg; c.beginPath(); c.ellipse(dx2, dy2, dr, dr*(1 + fq*0.35), 0, 0, 6.283); c.fill();
      }
      c.restore();
      return;
      var col = KIND[a.k].f, dark = mixHex(col, '#2a1406', 0.32), light = mixHex(col, '#fff6e2', 0.5);
      var grow = Math.min(1, (u - 0.32)/0.06), fall = Math.min(1, (0.78 - u)/0.06);
      var w0 = Math.max(5, G.bw*0.15)*Math.min(grow, fall), N = 26, pts = [];
      var cx1 = from.x + 8, cy1 = (from.y + to.y)/2, ex = to.x, ey = to.y + 6;
      var start = u > 0.72 ? (u - 0.72)/0.06 : 0;
      for(var i = 0; i <= N; i++){
        var t = i/N; if(t < start) continue;
        var x = (1 - t)*(1 - t)*from.x + 2*(1 - t)*t*cx1 + t*t*ex, y = (1 - t)*(1 - t)*from.y + 2*(1 - t)*t*cy1 + t*t*ey;
        var lump = 1 + 0.18*Math.sin(t*16 - S.time*22) + 0.08*Math.sin(t*37 - S.time*31);
        pts.push({x:x, y:y, r:w0/2*lump*(0.85 + 0.3*t)});
      }
      if(!pts.length) return;
      c.save();
      pts.forEach(function(p){ c.fillStyle = dark; c.beginPath(); c.arc(p.x + 0.8, p.y + 0.6, p.r + 1.4, 0, 6.283); c.fill(); });
      pts.forEach(function(p){ c.fillStyle = col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); });
      var gp = C.grainPattern ? C.grainPattern(c) : null;
      if(gp){ c.globalAlpha = 0.5; c.fillStyle = gp; pts.forEach(function(p){ c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1; }
      c.fillStyle = light; c.globalAlpha = 0.55;
      pts.forEach(function(p, i){ if(i % 2) return; c.beginPath(); c.arc(p.x - p.r*0.38, p.y - p.r*0.1, p.r*0.28, 0, 6.283); c.fill(); });
      c.globalAlpha = 1;

      var bl = w0*(0.62 + 0.1*Math.sin(S.time*18));
      c.fillStyle = dark; c.beginPath(); c.ellipse(ex + 0.8, ey + 1, bl*1.05 + 1.2, bl*0.5 + 1, 0, 0, 6.283); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(ex, ey, bl*1.05, bl*0.5, 0, 0, 6.283); c.fill();
      c.fillStyle = light; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(ex - bl*0.35, ey - bl*0.15, bl*0.3, bl*0.12, 0, 0, 6.283); c.fill();
      c.restore();
    }



    function drawTaffy(c, t){
      var W = G.W, cx = W/2, cy = G.H*0.42, tr = img('sy_snowtray'), tf = img('sy_tire'), rl = img('sy_roll'), st = img('sy_stick0'), E = C.easeInOut, cl = function(a, b){ return Math.max(0, Math.min(1, (t - a)/(b - a))); };
      var k = Math.min(1, t/0.35), tw = Math.min(W*0.7, 300)*E(k);


      c.save(); c.fillStyle = 'rgba(46,28,14,' + 0.62*k + ')'; c.fillRect(0, 0, W, G.H); c.restore();
      if(tw > 4){
        var pr = tw*0.62;
        c.save(); c.globalAlpha = k; C.softShade(c, cx + 4, cy + pr*0.18, pr*1.02, pr*0.8, .22, 1);
        if(C.clayBall) C.clayBall(c, cx, cy + pr*0.06, pr*0.86, '#f3e3cc'); else { c.fillStyle = '#f3e3cc'; c.beginPath(); c.arc(cx, cy, pr*0.86, 0, 6.283); c.fill(); }
        c.restore();
      }
      if(tr && tw > 4) c.drawImage(tr, cx - tw/2, cy - tw*224/376/2, tw, tw*224/376);
      if(!tf || !rl || !st || t < 0.35) return;
      var fw = tw*0.72, z = fw/400, ox = cx - fw*0.52, oy = cy - tw*0.285, A = [62, 186], B = [322, 62], ax = B[0] - A[0], ay = B[1] - A[1], L = Math.hypot(ax, ay), ux = ax/L, uy = ay/L;
      var pour = E(cl(0.38, 1.0)), down = E(cl(0.95, 1.2)), roll = E(cl(1.22, 2.05)), lift = E(cl(2.05, 2.4)), far = L + 60, q = L*(1 - roll), end = roll > 0 ? q : -40 + (far + 40)*pour;
      if(roll < 1){
        c.save(); c.translate(ox, oy); c.scale(z, z); c.beginPath(); c.moveTo(A[0] - ux*80 - uy*300, A[1] - uy*80 + ux*300); c.lineTo(A[0] - ux*80 + uy*300, A[1] - uy*80 - ux*300); c.lineTo(A[0] + ux*end + uy*300, A[1] + uy*end - ux*300); c.lineTo(A[0] + ux*end - uy*300, A[1] + uy*end + ux*300); c.closePath(); c.clip();
        c.save(); c.globalAlpha = 0.28; if('filter' in c) c.filter = 'brightness(0.25)'; c.drawImage(tf, 6, 12, 400, 260); c.restore(); c.drawImage(tf, 0, 0, 400, 260); c.restore();
        if(pour < 1 && pour > 0.02){
          var hx = ox + (A[0] + ux*Math.min(end, L))*z, hy = oy + (A[1] + uy*Math.min(end, L))*z, lg = c.createLinearGradient(hx - 5, 0, hx + 5, 0); lg.addColorStop(0, '#b5651a'); lg.addColorStop(0.45, '#eda63a'); lg.addColorStop(1, '#a9560f');
          c.save(); c.fillStyle = lg; c.beginPath(); c.moveTo(hx - 3, -10); c.lineTo(hx + 3, -10); c.quadraticCurveTo(hx + 2.4, hy - 40, hx + 5, hy); c.lineTo(hx - 5, hy); c.quadraticCurveTo(hx - 2.4, hy - 40, hx - 3, -10); c.fill(); c.restore();
        }
      }
      if(down > 0){
        var sx = ox + (A[0] + ux*Math.max(6, q - 6))*z, sy = oy + (A[1] + uy*Math.max(6, q - 6))*z - (1 - down)*110, g = Math.pow(roll, 0.62), wob = roll > 0 && roll < 1 ? Math.sin(t*26)*0.05 : 0, rot = (-1.2 + wob)*(1 - lift), pop = lift > 0 ? 1 + 0.5*lift + 0.12*Math.sin(lift*Math.PI) : 1, s2 = tw*0.5/300*pop;
        var X = sx + (cx - sx)*lift, Y = sy + (cy - tw*0.16 - sy)*lift + (lift >= 1 ? Math.sin((t - 2.4)*5)*3 : 0);
        if(lift < 1 && roll > 0){ c.save(); c.globalAlpha = 0.25*(1 - lift); c.fillStyle = '#3a1c08'; c.beginPath(); c.ellipse(sx + 5, sy + 13*g + 4, 40*s2*(1 + g), 13*s2*(1 + g), -0.45, 0, 6.283); c.fill(); c.restore(); }
        c.save(); c.globalAlpha = down; c.translate(X, Y); c.rotate(rot); c.scale(s2, s2); c.drawImage(st, -208, -109, 300, 312);
        if(g > 0.02){ c.scale(0.45 + 0.55*g, 0.45 + 0.55*g); c.globalAlpha = Math.min(1, g*4); c.drawImage(rl, -208, -109, 300, 312); }
        c.restore();
      }
      if(t >= 0.4 && !S.tf1){ S.tf1 = 1; sound('pour', .5, 1.15); } if(t >= 1.22 && !S.tf2){ S.tf2 = 1; sound('dough', .5, 1.2); } if(t >= 2.1 && !S.tf3){ S.tf3 = 1; sound('clay_pick', .6, 1.3, C.sfx.liftTone); C.fx.burst(cx, cy - tw*0.2, 9, 'mix'); }
    }


    function starsFor(){ return Math.max(1, starsMoves() - (S.crossN || 0) - (S.shufN || 0)); }
    function starsMoves(){
      var ref = level.ref || 20;
      var easy = n <= 12;
      if(S.moves <= Math.round(ref*(easy ? 1.15 : 1.0))) return 3;
      if(S.moves <= Math.round(ref*(easy ? 1.6 : 1.3))) return 2;
      return 1;
    }
    function update(dt){
      S.time += dt; if(S.tagT > 0) S.tagT -= dt;
      for(var k1 in S.shake){ if(S.shake[k1] === .3) slosh(k1, 7.5, 0.08); S.shake[k1] -= dt; if(S.shake[k1] <= 0) delete S.shake[k1]; }
      for(var k2 in S.bounce){ if(S.bounce[k2] === .28) slosh(k2, 1.5, 0.22); S.bounce[k2] -= dt; if(S.bounce[k2] <= 0) delete S.bounce[k2]; }
      sloshStep(dt);
      for(var k3 in S.enter){ S.enter[k3] -= dt; if(S.enter[k3] <= 0) delete S.enter[k3]; }
      if(S.boil > 0) S.boil -= dt; waitStep(dt); if(S.shuf){ S.shuf.t += dt; if(S.shuf.t >= .5) shuffled(); }
      for(var k4 in S.cust){ var cu = S.cust[k4]; if(cu.hop > 0) cu.hop -= dt; if(cu.no > 0) cu.no -= dt; }
      if(SORT && !S.anim) for(var ci = 0; ci < S.s.b.length; ci++){
        var cid = 'b' + ci, fin = finalB(cid);
        if(fin && capped[cid] == null) capped[cid] = S.time; else if(!fin && capped[cid] != null){ delete capped[cid]; delete capHit[cid]; }
        if(fin && !capHit[cid] && S.time - capped[cid] >= .26){ capHit[cid] = 1; if(loose(vt(cid))){ sound('clay_drop', .5, .85); C.haptic(8); S.bounce[cid] = Math.max(S.bounce[cid] || 0, .2); } }
      }
      if(S.snap){ S.snap.t += dt; if(S.snap.t > 0.2) S.snap = null; } if(S.psnap){ S.psnap.t += dt; if(S.psnap.t > 0.2) S.psnap = null; }
      if(S.hintT > 0){ S.hintT -= dt; if(S.hintT <= 0) S.hintMove = null; }
      for(var j = S.leave.length - 1; j >= 0; j--){ S.leave[j].t += dt; if(S.leave[j].t > 0.7) S.leave.splice(j, 1); }
      if(S.anim){ S.anim.t += dt; if(S.anim.t >= S.anim.T) settle(S.anim); }
      for(var i = S.parts.length - 1; i >= 0; i--){
        var p = S.parts[i]; p.life += dt;
        if(p.life > p.T){ S.parts.splice(i, 1); continue; }
        p.vy += 560*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
      }
      for(var f = S.floats.length - 1; f >= 0; f--){ var fl = S.floats[f]; fl.t += dt; fl.y -= 30*dt; if(fl.t > fl.T) S.floats.splice(f, 1); }
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > 2.9){
          S.winT = -1; inst.status = 'won';
          inst.result = {stars:starsFor(), coins:S.earned || 0};
          api.refresh();
        }
      }
    }


    function down(px, py){ tap(hit(px, py)); api.refresh(); }
    inst.touch = function(px, py){ if(S.over || S.anim) return null; var id = hit(px, py); return id && id[0] === 'b' ? id : null; };
    function pointer(kind, px, py){ if(kind === 'down') S.go = true;
      if(kind === 'down'){
        if(S.over || S.anim){ S.drag = null; return; }
        var id = hit(px, py);
        S.drag = {id:id, sx:px, sy:py, x:px, y:py, moved:false, over:null, ox:0, oy:0};
        return;
      }
      var d = S.drag; if(!d) return;
      if(kind === 'move'){
        d.x = px; d.y = py;
        if(!d.moved && Math.hypot(px - d.sx, py - d.sy) > 12 && d.id && (d.id[0] === 'b' || d.id === 'p') && !(d.id[0] === 'b' && vt(d.id) === 'vat') && canSource(d.id) && !S.anim){
          var hb = vesselBox(d.id), hp = d.id === 'p' ? panHome() : {x:hb.x + hb.w/2, y:hb.y + hb.h/2};
          d.moved = true; d.ox = hp.x - d.sx; d.oy = hp.y - d.sy; if(d.id === 'p'){ d.oy = Math.min(d.oy, -panR()*1.5); S.psnap = null; }
          S.sel = d.id; S.hintMove = null; sound('clay_pick', .55, 1.1, C.sfx.liftTone); C.haptic(6);
        }
        if(d.moved){
          var o = hit(px, py, d.id, 16);
          if(!o){ var hb2 = vesselBox(d.id); o = d.id === 'p' ? hit(px + d.ox, py + d.oy, 'p', 12) : hit(px + d.ox, py + d.oy - hb2.h*0.35, d.id, 10); }
          if(o !== d.over && o && SL.amount(S.s, d.id, o)) C.haptic(4);
          d.over = o;
        }
        return;
      }
      if(kind === 'up'){
        S.drag = null;
        if(!d.moved && d.id && d.id[0] === 'b' && vt(d.id) === 'vat'){ var vo = hit(px, py, d.id, 16); if(vo && vo !== d.id && SL.amount(S.s, d.id, vo)){ S.sel = null; pour(d.id, vo); api.refresh(); return; } }
        if(!d.moved){ tap(hit(px, py)); api.refresh(); return; }
        var from = d.id, cx = d.x + d.ox, cy = d.y + d.oy;
        if(d.over && SL.amount(S.s, from, d.over)){ pour(from, d.over, {x:cx, y:cy}); api.refresh(); return; }
        S.sel = null; if(from === 'p') S.psnap = {x:cx, y:cy, t:0}; else S.snap = {id:from, x:cx, y:cy, t:0}; sound('clay_drop', .4, 1.2, C.sfx.dropTone);
        if(d.over && d.over !== from){ S.shake[d.over] = .3; C.sfx.bumpTone(); if(d.over[0] === 'o'){ api.toast(C.t('syNotNext')); if(S.cust[+d.over.slice(1)]) S.cust[+d.over.slice(1)].no = 0.5; } }
        api.refresh();
      }
    }
    function booster(id){ if(id === 'undo') return undo(); if(id === 'hint') return hint(); if(id === 'spare') return addSpare(false); return false; }
    function boosterState(id){
      if(id === 'undo') return {disabled:!!S.anim || S.winT >= 0 || (!S.history.length && !S.sel), on:false, cost:C.COST.undo};
      if(id === 'hint') return {disabled:S.over || !!S.anim, on:S.hintT > 0, cost:C.COST.hint};
      if(id === 'spare') return C.pw.state('spare', !!S.anim || S.winT >= 0 || (S.spares || 0) >= SPARE_MAX);
      return {disabled:true, on:false, cost:0};
    }
    function hud(){ return {main:String(S.moves), sub:C.t('moves') + ' · ★★★ ' + (level.ref || 20)}; }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = down; inst.pointer = pointer; inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.continueAfterLoss = function(){ undo(); };
    inst.sets = function(){ var m = level.P.sort ? Math.max(1, level.P.kinds) : Math.max(1, level.P.orders); return [Math.round(inst.progress()*m), m]; }; inst.rescueRef = level.ref || 20;
    inst.progress = function(){ if(level.P.sort) return Object.keys(capped).length/Math.max(1, level.P.kinds); var wait = 0; S.s.at.forEach(function(v){ if(v >= 0) wait++; }); return (S.s.next - wait)/Math.max(1, S.s.q.length); };
    inst.more = function(ask){ var w = PATIENT && !S.over ? S.s.at.filter(function(q){ return q >= 0; }).map(waitOf).filter(function(v){ return v.t > 2; }) : []; if(!ask) w.forEach(function(v){ v.t = Math.max(0, v.t - 20); }); return w.length > 0; };
    if(PATIENT) inst.more.has = true; else inst.more = null;
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return PATIENT ? 0 : level.ref || 20; }; inst.waits = function(){ return PATIENT ? S.s.at.map(function(q){ return q < 0 ? null : waitOf(q); }) : null; };
    inst.state = S; inst.__pour = function(f, t){ pour(f, t); }; inst.busy = function(){ return !!S.shuf; }; inst.__shuffle = function(){ return shuffle(); };
    inst.__capped = function(){ return capped; }; inst.panOut = panOut; inst.panMove = panMove; inst.panWanted = panWanted;
    inst.where = function(id){ var b = G && vesselBox(id); return b ? {x:b.x + b.w/2, y:b.y + b.h/2} : null; };


    var plan = null;
    inst.nextMove = function(){
      var k = SL.key(S.s);
      if(plan){ var j = plan.keys.indexOf(k); if(j >= 0) return plan.moves[j]; }
      var sol = SL.solve(S.s, SL.mulberry32(7), 30); if(!sol || !sol.length){ plan = null; return null; }
      var t = SL.clone(S.s), keys = [];
      sol.forEach(function(m){ keys.push(SL.key(t)); SL.apply(t, m[0], m[1]); });
      plan = {moves:sol, keys:keys};
      return sol[0];
    };


    var cache = {key:null, mv:null};
    inst.spot = function(id){
      var v = function(q){ var b = vesselBox(q); return b ? {x:b.x + b.w/2, y:b.y + b.h/2, r:Math.max(b.w, b.h)*.56} : null; }, all = function(f){ return S.s.b.map(function(b, i){ return f(b, i) ? v('b' + i) : null; }).filter(Boolean); }, ty = {sy_small:SL.T_SMALL || 1, sy_tall:SL.T_TALL || 2, sy_fun:SL.T_FUN || 3, sy_wax:SL.T_WAX || 4, sy_barrel:SL.T_BAR, sy_cup:SL.T_CUP}[id];
      if(id === 'about'){ var m = inst.coachMove(); return m ? [{x:m.x, y:m.y, r:Math.max(40, (m.r || 30)*1.1)}, m.x2 != null ? {x:m.x2, y:m.y2, r:Math.max(40, (m.r || 30)*1.1)} : null] : null; }
      if(id === 'sy_wait' && G){ var vb = vesselBox('o0'); return [{x:vb.x + vb.w/2, y:vb.y + vb.h*.62, r:vb.w*.95}]; }
      if(id === 'vat') return S.s.t ? all(function(b, i){ return S.s.t[i] === SL.T_VAT; }) : null;
      return id === 'evap' ? [v('p')] : id === 'frost' ? all(function(b){ return b.some(function(q){ return q & HID; }); }) : id === 'sy_bow' && S.s.bow ? [v('b' + S.s.bow.i)] : id === 'sy_tag' && S.s.tag ? [v('b' + S.s.tag.i)] : ty != null && S.s.t ? all(function(b, i){ return S.s.t[i] === ty; }) : null;
    };
    inst.coachNow = function(){ return !S.over && (S.tut === 1 || (!S.anim && !S.shuf && S.time - (S.actT || 0) > 5 && (!!panMove() || ((C.save.panOut || 0) < 2 && !!panOut())))); };
    inst.coachMove = function(){
      if(S.over || S.anim || !G) return null;
      var pm = S.tut === 1 ? null : panMove(), po = S.tut === 1 || pm || (C.save.panOut || 0) >= 2 ? null : panOut();
      if(po){ var qf = panHome(), qt = inst.where(po[1]); if(qt) return S.sel === 'p' ? {kind:'tap', x:qt.x, y:qt.y, r:G.bw*0.6, text:C.t('coSyrupServe')} : {kind:'drag', x:qf.x, y:qf.y, x2:qt.x, y2:qt.y, r:G.bw*0.6, text:C.t('coSyrupServe')}; }
      if(pm){ var pf = inst.where(pm[0]), pt = inst.where('p'); if(pf && pt) return S.sel === pm[0] ? {kind:'tap', x:pt.x, y:pt.y, r:G.bw*0.6, text:C.t('coSyrupBoil')} : {kind:'drag', x:pf.x, y:pf.y, x2:pt.x, y2:pt.y, r:G.bw*0.6, text:C.t('coSyrupBoil')}; }
      var key = JSON.stringify([S.s.b, S.s.at, S.s.f, S.s.pan]);
      if(key !== cache.key){ cache.key = key; var sol = SL.solve(S.s, SL.mulberry32(3), 30); cache.mv = sol && sol[0]; }
      if(!cache.mv) return null;
      var f = inst.where(cache.mv[0]), t = inst.where(cache.mv[1]);
      if(S.sel === cache.mv[0]) return {kind:'tap', x:t.x, y:t.y, r:G.bw*0.6, text:C.t(cache.mv[1][0] === 'o' ? 'coSyrupJug' : cache.mv[1] === 'p' ? 'coSyrupPan' : 'coSyrup')};
      return {kind:'drag', x:f.x, y:f.y, x2:t.x, y2:t.y, r:G.bw*0.6, text:C.t(cache.mv[1][0] === 'o' ? 'coSyrupJug' : cache.mv[1] === 'p' ? 'coSyrupPan' : 'coSyrup')};
    };
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.syrup = {
    warm:preload,
    id:'syrup', titleKey:'gameSyrup', boosters:['undo', 'hint'],
    sounds:['pour', 'boil', 'happy', 'crunch', 'clay_pick', 'clay_drop', 'ui_whoosh', 'turn', 'pop', 'ding'],
    generate:function(n, o){ return SL.generate(n, o && o.seed); },
    create:create, preload:preload
  };
})();
