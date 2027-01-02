















(function(){
  'use strict';
  var C = window.Core, FL = window.FindLogic;

  var PENALTY = 5, COMBO_GAP = 3.5, COMBO_TIME = 2, INTRO = 1.1;

  var WORDS = {
    en:{house:'house', shop:'shop', awning:'awning', door:'door', flowers:'flowers', dish:'satellite dish', tree:'tree',
        lamp:'lamp post', sign:'sign', person:'person', coat:'coat', hydrant:'hydrant', bin:'bin',
        mailbox:'mailbox', ticone:'Ti-Cône', cat:'cat', dog:'dog', pigeon:'pigeon', bench:'bench', car:'car', van:'van',
        bike:'bike', scooter:'scooter', rbin:'recycling bin', news:'newspaper box', meter:'parking meter', shrub:'potted plant',
        planter:'flower planter', snowman:'snowman', pumpkins:'pumpkins',
        raccoon:'raccoon', squirrel:'squirrel', skateboard:'skateboard', hockeynet:'hockey net', stroller:'stroller', flowercart:'flower cart', icecream:'ice cream cart', boxes:'boxes', guitar:'guitar', wagon:'apple wagon',
        lightOn:'Light on', lightOff:'Light off', colour:'{n} colour', gone:'{n} gone', 'new':'New {n}', swap:'{n} to {m}',
        intro:'Find {n} changes', combo:'Combo!', timeUp:'Time’s up!', timeUpSub:'You found {f} of {n}. The ones you missed were circled in red. You’ll get them next time!'},
    fr:{house:'maison', shop:'commerce', awning:'auvent', door:'porte', flowers:'fleurs', dish:'antenne', tree:'arbre',
        lamp:'lampadaire', sign:'panneau', person:'passant', coat:'manteau', hydrant:'borne-fontaine', bin:'poubelle',
        mailbox:'boîte aux lettres', ticone:'Ti-Cône', cat:'chat', dog:'chien', pigeon:'pigeon', bench:'banc', car:'auto', van:'camionnette',
        bike:'vélo', scooter:'trottinette', rbin:'bac de recyclage', news:'boîte à journaux', meter:'parcomètre', shrub:'plante en pot',
        planter:'jardinière', snowman:'bonhomme de neige', pumpkins:'citrouilles',
        raccoon:'raton laveur', squirrel:'écureuil', skateboard:'planche à roulettes', hockeynet:'but de hockey', stroller:'poussette', flowercart:'charrette de fleurs', icecream:'chariot de crème glacée', boxes:'boîtes', guitar:'guitare', wagon:'chariot de pommes',
        lightOn:'Lumière allumée', lightOff:'Lumière éteinte', colour:'Couleur : {n}', gone:'En moins : {n}', 'new':'En plus : {n}', swap:'{n} → {m}',
        intro:'Trouve {n} changements', combo:'Combo!', timeUp:'Temps écoulé!', timeUpSub:'Tu en as trouvé {f} sur {n}. Ceux qui t’ont échappé étaient encerclés en rouge. La prochaine fois, c’est la bonne!'}
  };
  function word(k){ var L = WORDS[C.save.lang] || WORDS.en; return L[k] != null ? L[k] : (WORDS.en[k] || k); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function labelFor(e){
    if(e.type === 'lightOn' || e.type === 'lightOff') return word(e.type);
    var n = e.name ? e.name[C.save.lang === 'fr' ? 1 : 0] : word(e.what || e.kind);
    if(e.type === 'swap') return cap(word('swap').replace('{n}', n).replace('{m}', word(e.kindB)));
    return cap(word(e.type).replace('{n}', n));
  }


  var HUES = [0, 25, 48, 140, 175, 212, 272, 330];
  var CAR_RULE = [{h:[190, 235], s:0.25, nat:212}, {h:[36, 64], s:0.3, nat:48}, {h:[135, 180], s:0.15, nat:158, sat:1.7},
                  {h:[10, 40], s:0.3, nat:25}, {h:[25, 70], s:0.06, v:0.55, sset:0.38, light:0.97, nat:-99}, {h:[340, 18], s:0.3, nat:0}];

  var PERSON_RULE = [{h:[160, 205], s:0.15}, null, null, null, {h:[195, 245], s:0.2}, null, {h:[85, 160], s:0.2}, null];
  var KIND_TINT = {
    door:{pic:'fd_door', rule:{h:[5, 50], s:0.2}, to:[null, 0, 130, 210, 172, 48]},
    hydrant:{pic:'fd_hydrant', rule:{h:[340, 20], s:0.35}, to:[null, 48, 135, 212]},
    bin:{pic:'fd_bin', rule:{h:[85, 175], s:0.15}, to:[null, 200, 30]},
    mailbox:{pic:'fd_mailbox', rule:{h:[340, 20], s:0.35}, to:[null, 212]},
    bench:{pic:'fd_bench', rule:{h:[12, 48], s:0.25}, to:[null, 0, 212, 135]},
    sign:{pic:'fd_sign', rule:{h:[190, 235], s:0.25}, to:[null, 135, 0, 48, 25, 272]},
    stroller:{pic:'fd_stroller', rule:{h:[140, 200], s:0.12}, to:[null, 330, 48, 272]},
    icecream:{pic:'fd_icecream', rule:{h:[340, 20], s:0.22}, to:[null, 212, 135, 272]}
  };
  var PLAIN = {lamp:'fd_lamp', cat:'fd_cat', dog:'fd_dog', pigeon:'fd_pigeon', bike:'fd_bike', scooter:'fd_scooter', rbin:'fd_rbin',
               news:'fd_news', meter:'fd_meter', planter:'fd_planter', shrub:'fd_shrub', snowman:'fd_snowman', pumpkins:'fd_pumpkins',
               ticone:'tc_wave', dish:'fd_dish',
               raccoon:'fd_raccoon', squirrel:'fd_squirrel', skateboard:'fd_skateboard', hockeynet:'fd_hockeynet', flowercart:'fd_flowercart', boxes:'fd_boxes', guitar:'fd_guitar', wagon:'fd_wagon'};
  var FLIPS = {raccoon:1, squirrel:1, stroller:1, flowercart:1, icecream:1, guitar:1, wagon:1, hockeynet:1, person:1, cat:1, dog:1, pigeon:1, bike:1, scooter:1};
  var TREE = {summer:'su', spring:'sp', fall:'fa', winter:'wi'};
  var PICS = ['fd_bg_s', 'fd_bg_w', 'fd_house0', 'fd_house1', 'fd_house2', 'fd_house3', 'fd_shop0', 'fd_shop1', 'fd_awn0', 'fd_awn1',
              'fd_awn2', 'fd_awn3', 'fd_door', 'fd_fbox0', 'fd_fbox1', 'fd_dish', 'fd_car0', 'fd_car1', 'fd_car2', 'fd_car3', 'fd_car4',
              'fd_car5', 'fd_p0', 'fd_p1', 'fd_p2', 'fd_p3', 'fd_p4', 'fd_p5', 'fd_p6', 'fd_p7', 'fd_st_tree_su', 'fd_st_tree_sp', 'fd_st_tree_fa', 'fd_st_tree_wi', 'fd_st_pine', 'fd_st_pine_snow',
              'fd_lamp', 'fd_sign', 'fd_hydrant', 'fd_bin', 'fd_mailbox', 'fd_bench', 'fd_cat', 'fd_dog',
              'fd_pigeon', 'fd_bike', 'fd_scooter', 'fd_rbin', 'fd_news', 'fd_meter', 'fd_planter', 'fd_shrub', 'fd_snowman',
              'fd_pumpkins', 'tc_wave', 'fd_raccoon', 'fd_squirrel', 'fd_skateboard', 'fd_hockeynet', 'fd_stroller', 'fd_flowercart', 'fd_icecream', 'fd_boxes', 'fd_guitar', 'fd_wagon'];
  function preload(){ PICS.forEach(function(n){ C.uiImg(n); }); }



  var TINTED = {}, FLIPPED = {};
  function tinted(name, rule, to){
    var im = C.uiImg(name);
    if(!im || !rule || to == null) return im;
    var key = name + '|' + to + '|' + (rule.sat || 1);
    if(TINTED[key] !== undefined) return TINTED[key] || im;
    TINTED[key] = null;
    try {
      var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      var id = g.getImageData(0, 0, w, h), d = id.data, h0 = rule.h[0], h1 = rule.h[1], smin = rule.s, vmin = rule.v || 0;
      var sm = rule.sat || 1, sset = rule.sset || 0, lm = rule.light || 1, wrap = h0 > h1, H = to/60, k = Math.floor(H) % 6, f = H - Math.floor(H);
      for(var i = 0; i < d.length; i += 4){
        if(d[i + 3] < 8) continue;
        var r = d[i]/255, gg = d[i + 1]/255, b = d[i + 2]/255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dd = mx - mn;
        if(dd < 0.004 || mx < vmin) continue;
        var s = dd/mx;
        if(s < smin) continue;
        var hh = mx === r ? (gg - b)/dd : mx === gg ? 2 + (b - r)/dd : 4 + (r - gg)/dd;
        hh = (hh*60 + 360) % 360;
        if(wrap ? (hh < h0 && hh > h1) : (hh < h0 || hh > h1)) continue;
        s = Math.min(1, Math.max(s*sm, sset));
        var v = Math.min(1, mx*lm), p = v*(1 - s), q = v*(1 - f*s), t = v*(1 - (1 - f)*s), R, Gc, B;
        if(k === 0){ R = v; Gc = t; B = p; } else if(k === 1){ R = q; Gc = v; B = p; } else if(k === 2){ R = p; Gc = v; B = t; }
        else if(k === 3){ R = p; Gc = q; B = v; } else if(k === 4){ R = t; Gc = p; B = v; } else { R = v; Gc = p; B = q; }
        d[i] = R*255; d[i + 1] = Gc*255; d[i + 2] = B*255;
      }
      g.putImageData(id, 0, 0);
      cv.__id = 'fdt|' + key;
      return (TINTED[key] = cv);
    } catch(e){ return im; }
  }
  function flipped(im){
    if(!im) return im;
    var key = im.__id || im.src;
    if(FLIPPED[key]) return FLIPPED[key];
    try {
      var cv = document.createElement('canvas'); cv.width = im.naturalWidth || im.width; cv.height = im.naturalHeight || im.height;
      var g = cv.getContext('2d'); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0);
      cv.__id = 'fdf|' + key;
      return (FLIPPED[key] = cv);
    } catch(e){ return im; }
  }

  function picture(it, kind, hue, sn){
    var im;
    if(kind === 'house'){
      var pat = it.pat || 0, base = pat ? (hue === 0 ? 'fd_house1' : 'fd_house3') : (hue === 0 ? 'fd_house0' : 'fd_house2');
      var to = [null, null, pat ? 338 : 268, pat ? 44 : 160][hue % 4];
      return tinted(base, pat ? {h:[65, 175], s:0.1, sat:hue === 3 ? 1.7 : 1.5} : {h:[190, 245], s:0.1}, to);
    }
    if(kind === 'shop') return C.uiImg('fd_shop' + (hue % 2));
    if(kind === 'flowers'){
      if(hue % 4 === 1) return C.uiImg('fd_fbox1');
      return tinted('fd_fbox0', {h:[338, 12], s:0.4}, [null, null, 320, 272][hue % 4]);
    }
    if(kind === 'car' || kind === 'van'){
      var m = kind === 'van' ? 4 : (it.model === 4 ? 0 : it.model || 0), R = CAR_RULE[m], tc = HUES[hue % 8];
      if(Math.abs(tc - R.nat) < 14) tc = null;
      if(tc === 140) R = {h:R.h, s:R.s, v:R.v, sset:R.sset, light:R.light, sat:(R.sat || 1)*0.6};
      return tinted('fd_car' + m, R, tc);
    }
    if(kind === 'person'){ var pv = (it.v || 0) % 8, pr = PERSON_RULE[pv]; im = pr ? tinted('fd_p' + pv, pr, HUES[hue % 8]) : C.uiImg('fd_p' + pv); }
    else if(kind === 'tree') im = C.uiImg(it.pic === 'pine' ? (sn === 'winter' ? 'fd_st_pine_snow' : 'fd_st_pine') : 'fd_st_tree_' + (TREE[sn] || 'su'));
    else if(KIND_TINT[kind]){ var T = KIND_TINT[kind]; im = tinted(T.pic, T.rule, T.to[(hue || 0) % T.to.length]); }
    else im = C.uiImg(PLAIN[kind]);
    return FLIPS[kind] && it.flip ? flipped(im) : im;
  }

  function create(level, n, api){
    var S = {
      found:{}, nFound:0, time:0, left:level.time, T:level.time, over:false,
      rings:[], misses:[], floats:[], chips:[], sparks:[], hintId:null, hintT:0,
      lastFind:-99, combo:0, bonus:0, revealT:-1, winT:-1, tick:0, shakeT:0, rt:-1, wait:0
    };
    if(api.room && api.room !== 1) S.T = S.left = Math.round(level.time*api.room);
    if(api.ease){ S.T = S.left = Math.round(level.time*(1 + 0.35*api.ease)); }
    var G = null, comp = [null, null], boxes = [{}, {}], LOOK = level.look || '';
    var inst = {
      status:'play', result:null, lose:null, tip:null,
      boosters:['zoom'], subtitle:null, showHud:true
    };
    var itemById = {};
    level.items.forEach(function(it){ itemById[it.id] = it; });
    var PL = level.place ? FL.SCENE[level.place] : null, NEED = PL ? ['fs_' + level.place, 'fs_' + level.place + '_t'].concat(C.night && FL.DARK[level.place] ? ['fs_' + level.place + '_dark'] : []).concat(C.night && (FL.LIT[level.place] || []).length ? ['fs_' + level.place + '_n'] : []).concat(C.night && FL.SKY[level.place] ? ['fs_' + level.place + '_s'] : []).concat(C.night && !FL.ROOM[level.place] ? ['fs_' + level.place + '_f'] : []) : PICS; NEED.forEach(function(q){ C.uiImg(q); });


    function layout(g){
      G = g;
      G.top = 62; G.band = 0; G.top += C.cutTop || 0;
      var pad = 12, gap = 14, availW = g.W - pad*2, availH = g.H - G.top - 10;

      var stackW = availW, ASP = PL ? FL.WIN : 0.92, stackH = Math.min((availH - gap)/2, stackW/ASP);
      var sideW = (availW - gap)/2, sideH = Math.min(availH, sideW/ASP); if(PL){ stackW = Math.min(stackW, stackH*FL.SW); sideW = Math.min(sideW, sideH*FL.SW); }
      G.stacked = stackW*stackH >= sideW*sideH;
      if(G.stacked){
        G.paneW = stackW; G.paneH = stackH;
        var y0 = G.top + (availH - stackH*2 - gap)/2;
        var px0 = (g.W - stackW)/2; G.panes = [{x:px0, y:y0}, {x:px0, y:y0 + stackH + gap}];
      } else {
        G.paneW = sideW; G.paneH = sideH;
        var y1 = G.top + (availH - sideH)/2;
        var sx0 = (g.W - sideW*2 - gap)/2; G.panes = [{x:sx0, y:y1}, {x:sx0 + sideW + gap, y:y1}];
      }

      var cv = document.getElementById('cv'), px = cv && cv.width ? cv.width/g.W : 1;
      function snap(v){ return Math.round(v*px)/px; }
      G.paneW = snap(G.paneW); G.paneH = snap(G.paneH);
      G.panes.forEach(function(P){ P.x = snap(P.x); P.y = snap(P.y); });

      G.U = PL ? G.paneH : Math.min(G.paneH, G.paneW/FL.ASPECT);

      var room = PL ? Math.max(0, FL.SW/2 - G.paneW/2/G.U) : 0; G.dx = PL ? C.clamp(level.ox, -room, room) - level.ox : 0;
      boxes = [{}, {}];
      comp = [null, null]; veil = null;
      S.tx = S.gx = G.panes[1].x + G.paneW*0.5; S.ty = S.gy = G.panes[1].y + G.paneH*0.66;
    }

    function toPane(p, x, y){ var P = G.panes[p]; return {x:P.x + G.paneW/2 + x*G.U, y:P.y + G.paneH - G.U + y*G.U}; }
    function shownIn(it, p){ return !(p === 0 ? it.only === 'B' : it.only === 'A'); }


    function place(p, out, g, w, h){
      var bg = C.uiImg('fs_' + level.place), sh = C.uiImg('fs_' + level.place + '_t'), U = G.U, k = U/1200, NT = !!C.night; g.fillStyle = '#bcd3df'; g.fillRect(0, 0, G.paneW, G.paneH); if(!bg || !sh) return {cv:out, missing:1, nt:NT};
      g.save(); g.translate(G.paneW/2 + (level.ox + G.dx)*U, 0); g.scale(level.flip ? -k : k, k); g.translate(-800, 0); g.drawImage(bg, 0, 0, 1600, 1200);
      function things(g, im){ var z = im ? im.width/sh.width : 1; level.items.forEach(function(it){ var t = PL[it.scn], v = p ? it.B : it.A, j = t.fix ? (v === 2 ? 0 : -1) : v ? Math.min(v, t.s.length/2) - 1 : -1, a = t.a; if(j >= 0) g.drawImage(im || sh, t.s[2*j]*z, t.s[2*j + 1]*z, a[2]*z, a[3]*z, a[0], a[1], a[2], a[3]); }); }
      things(g);
      if(NT){




        if(FL.DARK && FL.DARK[level.place]){
          var dk = C.uiImg('fs_' + level.place + '_dark'), fm2 = C.uiImg('fs_' + level.place + '_f'); if((!dk || !fm2) && inst.state && S.time < 9){ g.restore(); return {cv:out, missing:1, nt:NT}; }
          if(dk && fm2){
            g.drawImage(dk, 0, 0, 1600, 1200); var mn2 = FL.SKY[level.place]; if(mn2){ var mg2 = g.createRadialGradient(mn2[0], mn2[1], 32, mn2[0], mn2[1], 210); mg2.addColorStop(0, 'rgba(255,238,190,.42)'); mg2.addColorStop(.35, 'rgba(214,206,220,.16)'); mg2.addColorStop(1, 'rgba(180,186,230,0)'); g.fillStyle = mg2; g.fillRect(mn2[0] - 230, mn2[1] - 230, 460, 460); C.clayBall(g, mn2[0], mn2[1], 46, '#ffeec4'); }
            level.items.forEach(function(it){ var t = PL[it.scn], v = p ? it.B : it.A; if(t.fix || !v) return; var b = t.id === 'kite' && t.c ? [t.b[0], t.b[1], t.b[0] + (t.b[2] - t.b[0])*.5, t.b[3]] : t.b, bw = b[2] - b[0]; if(b[3] < 700) return; C.softShade(g, (b[0] + b[2])/2 + bw*.06, b[3] - 3, bw*.50, Math.max(5, bw*.085), .42); });
            var v2 = document.createElement('canvas'); v2.width = w; v2.height = h; var x2 = v2.getContext('2d'); x2.setTransform(g.getTransform()); x2.imageSmoothingQuality = 'high'; things(x2, fm2); x2.globalCompositeOperation = 'source-atop'; x2.fillStyle = 'rgba(22,30,92,.07)';  x2.fillRect(0, 0, 1600, 1200);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(v2, 0, 0); g.restore();
            g.globalCompositeOperation = 'screen';
            level.items.forEach(function(it){ if(it.kind !== 'lamp' || !(p ? it.B : it.A)) return; var b = PL[it.scn].b, cx = (b[0] + b[2])/2, hh = b[3] - b[1], cy = b[1] + hh*.13, r = hh*.62, m = g.createRadialGradient(cx, cy, 0, cx, cy, r); m.addColorStop(0, 'rgba(255,240,190,1)'); m.addColorStop(.07, 'rgba(255,212,126,.85)'); m.addColorStop(.3, 'rgba(255,176,84,.24)'); m.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = m; g.fillRect(cx - r, cy - r, 2*r, 2*r); });
            g.globalCompositeOperation = 'source-over'; g.restore(); if(p === 1) out = LOOK === 'mirror' ? mirrored(out) : LOOK === 'old' ? aged(out) : LOOK === 'duo' ? mirrored(aged(out)) : out; return {cv:out, missing:0, nt:NT}; } }
        var room = FL.ROOM[level.place], sm = FL.SKY[level.place] ? C.uiImg('fs_' + level.place + '_s') : null, fm = room ? null : C.uiImg('fs_' + level.place + '_f'); if(((FL.SKY[level.place] && !sm) || (!room && !fm)) && inst.state && S.time < 9){  g.restore(); return {cv:out, missing:1, nt:NT}; }
        var over = function(op, q){ g.globalCompositeOperation = op; g.fillStyle = q; g.fillRect(0, 0, 1600, 1200); g.globalCompositeOperation = 'source-over'; };
        var own = function(){ var v = document.createElement('canvas'); v.width = w; v.height = h; var x = v.getContext('2d'); x.setTransform(g.getTransform()); x.imageSmoothingQuality = 'high'; return x; }, lay = function(x){ g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(x.canvas, 0, 0); g.restore(); };
        var q = g.createLinearGradient(0, 0, 0, 1200); if(room){ q.addColorStop(0, '#7f7bb0'); q.addColorStop(1, '#b9a9c4'); } else { q.addColorStop(0, '#4a5aa6'); q.addColorStop(.5, '#5868b4'); q.addColorStop(1, '#6a78c0'); }
        over('multiply', q);
        if(sm){
          var sx = own(), sg = sx.createLinearGradient(0, 0, 0, 620); sx.drawImage(sm, 0, 0, 1600, 1200); sx.globalCompositeOperation = 'source-in'; sg.addColorStop(0, '#111a45'); sg.addColorStop(.55, '#24306d'); sg.addColorStop(1, '#4b4f94'); sx.fillStyle = sg; sx.fillRect(0, 0, 1600, 1200); sx.globalCompositeOperation = 'source-atop';
          for(var si = 0; si < 64; si++){ var h1 = Math.sin(si*127.1 + 3.7)*43758.5453, h2 = Math.sin(si*311.7 + 9.2)*24634.6345, px1 = (h1 - Math.floor(h1))*1600, py1 = Math.pow(h2 - Math.floor(h2), 1.3)*520, sr = 1.9 + (si % 5)*.75; sx.fillStyle = 'rgba(255,244,214,' + (.5 + (si % 3)*.22)*(1 - py1/700) + ')'; sx.beginPath(); sx.arc(px1, py1, sr, 0, 6.29); sx.fill(); }
          var mn = FL.SKY[level.place], mx = mn[0], my = mn[1], mr = 46, mg = sx.createRadialGradient(mx, my, mr*.7, mx, my, mr*4.6); mg.addColorStop(0, 'rgba(255,238,190,.5)'); mg.addColorStop(.35, 'rgba(214,206,220,.2)'); mg.addColorStop(1, 'rgba(180,186,230,0)'); sx.fillStyle = mg; sx.fillRect(mx - mr*5, my - mr*5, mr*10, mr*10); C.clayBall(sx, mx, my, mr, '#ffeec4'); lay(sx);
        }
        if(fm){
          var tx = own(), tq = tx.createLinearGradient(0, 0, 0, 1200); things(tx, fm); tx.globalCompositeOperation = 'source-atop'; things(tx); tq.addColorStop(0, 'rgba(34,42,112,.36)'); tq.addColorStop(1, 'rgba(34,42,112,.26)'); tx.fillStyle = tq; tx.fillRect(0, 0, 1600, 1200); g.globalAlpha = .82; lay(tx); g.globalAlpha = 1;
        }


        var S = 1600/2212, lights = (FL.LIT[level.place] || []).filter(function(f, i){ return f[4] || i % 3 !== 2; }), nm = lights.length ? C.uiImg('fs_' + level.place + '_n') : null; if(lights.length && !nm){ g.restore(); return {cv:out, missing:1, nt:NT}; }
        if(nm){
          var mk = nm.width/1600, lc = document.createElement('canvas'), lx = lc.getContext('2d'); lc.width = nm.width; lc.height = nm.height;
          lights.forEach(function(f){ var x = Math.max(0, f[0]*S*mk - 2), y = Math.max(0, f[1]*S*mk - 2), ww = Math.min(nm.width - x, (f[2] - f[0])*S*mk + 4), hh = Math.min(nm.height - y, (f[3] - f[1])*S*mk + 4); if(ww <= 0 || hh <= 0) return; lx.globalAlpha = f[4] ? .52 : .92; lx.drawImage(nm, x, y, ww, hh, x, y, ww, hh); });
          lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-in'; var lg = lx.createLinearGradient(0, 0, 0, lc.height); lg.addColorStop(0, '#ffd27c'); lg.addColorStop(1, '#ffb45c'); lx.fillStyle = lg; lx.fillRect(0, 0, lc.width, lc.height); lx.globalCompositeOperation = 'destination-out'; lx.scale(mk, mk); things(lx);
          g.globalCompositeOperation = 'screen'; g.drawImage(lc, 0, 0, lc.width/mk, lc.height/mk);
          lights.forEach(function(f){ var x = f[0]*S, y = f[1]*S, ww = (f[2] - f[0])*S, hh = (f[3] - f[1])*S, r = Math.max(ww, hh)*1.15, cx = x + ww/2, cy = y + hh/2, m = g.createRadialGradient(cx, cy, r*.2, cx, cy, r); m.addColorStop(0, 'rgba(255,170,70,' + (f[4] ? .13 : .17) + ')'); m.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = m; g.fillRect(cx - r, cy - r, 2*r, 2*r); });
        }
        g.globalCompositeOperation = 'screen';
        level.items.forEach(function(it){ if(it.kind !== 'lamp' || !(p ? it.B : it.A)) return; var b = PL[it.scn].b, cx = (b[0] + b[2])/2, hh = b[3] - b[1], cy = b[1] + hh*.13, r = hh*.62, m = g.createRadialGradient(cx, cy, 0, cx, cy, r); m.addColorStop(0, 'rgba(255,240,190,1)'); m.addColorStop(.07, 'rgba(255,212,126,.85)'); m.addColorStop(.3, 'rgba(255,176,84,.24)'); m.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = m; g.fillRect(cx - r, cy - r, 2*r, 2*r);
          g.save(); g.translate(cx, b[3] - hh*.02); g.scale(1, .3); var r2 = hh*1.15, m2 = g.createRadialGradient(0, 0, 0, 0, 0, r2); m2.addColorStop(0, 'rgba(255,190,104,.62)'); m2.addColorStop(.5, 'rgba(255,172,86,.24)'); m2.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = m2; g.fillRect(-r2, -r2, 2*r2, 2*r2); g.restore(); });
      }
      g.restore(); if(p === 1) out = LOOK === 'mirror' ? mirrored(out) : LOOK === 'old' ? aged(out) : LOOK === 'duo' ? mirrored(aged(out)) : out;
      return {cv:out, missing:0, nt:NT};
    }

    function compose(p){
      var cv = document.getElementById('cv'), px = cv && cv.width ? cv.width/G.W : 2;
      var w = Math.round(G.paneW*px), h = Math.round(G.paneH*px), f = Math.min(1, Math.sqrt(1.8e6/(w*h)));
      w = Math.max(2, Math.round(w*f)); h = Math.max(2, Math.round(h*f));
      var out = document.createElement('canvas'); out.width = w; out.height = h;
      var g = out.getContext('2d'), k = w/G.paneW, U = G.U, ox = G.paneW/2, oy = G.paneH - U, missing = 0;
      g.scale(k, k); g.imageSmoothingQuality = 'high';
      if(PL) return place(p, out, g, w, h);
      var sn = C.seasonId ? C.seasonId() : 'summer';
      function X(x){ return ox + x*U; } function Y(y){ return oy + y*U; }
      function R(b){ return {x0:X(b.x0), x1:X(b.x1), y0:Y(b.y0), y1:Y(b.y1)}; }
      function need(im){ if(!im) missing++; return im; }

      var bg = need(C.uiImg(sn === 'winter' ? 'fd_bg_w' : 'fd_bg_s'));
      g.fillStyle = '#a9cfe2'; g.fillRect(0, 0, G.paneW, G.paneH);
      if(bg){ var bs = U/1000; g.drawImage(bg, ox - 900*bs, oy - 400*bs, 1800*bs, 1400*bs); }
      var items = level.items.filter(function(it){ return shownIn(it, p); });
      function kindOf(it){ return p === 1 && it.kindB ? it.kindB : it.kind; }
      function hueOf(it){ return p === 1 && it.hueB != null ? it.hueB : it.hue || 0; }

      var half = G.paneW/2/U, extra = [];
      for(var xi = 1; 0.44 + xi*0.44 - 0.2 < half; xi++){
        [-1, 1].forEach(function(sd){
          var hs = (level.items.length*7 + xi*3 + (sd > 0 ? 5 : 0)) % 4, ps = (xi + (sd > 0 ? 1 : 0) + level.items.length) % 2;
          extra.push({kind:'house', row:'b', px:sd*(0.44 + xi*0.44), hue:hs, pat:ps, deco:1});
        });
      }
      extra.forEach(function(it){ var dh = {kind:'door', row:'b', host:it, hue:(it.hue + it.pat*3) % 6, deco:1}; extra.push(dh); });
      items = extra.concat(items);


      var NT = !!C.night, base = g, sheet = function(){ var v = document.createElement('canvas'); v.width = w; v.height = h; var x = v.getContext('2d'); x.scale(k, k); x.imageSmoothingQuality = 'high'; return x; };
      function wash(x, c0, c1){ var cp = document.createElement('canvas'); cp.width = w; cp.height = h; cp.getContext('2d').drawImage(x.canvas, 0, 0); x.save(); x.globalCompositeOperation = 'multiply'; var q = x.createLinearGradient(0, 0, 0, G.paneH); q.addColorStop(0, c0); q.addColorStop(1, c1); x.fillStyle = q; x.fillRect(0, 0, G.paneW, G.paneH); x.globalCompositeOperation = 'destination-in'; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(cp, 0, 0); x.restore(); }
      if(NT){
        base.save(); base.globalCompositeOperation = 'multiply'; var sk = base.createLinearGradient(0, 0, 0, G.paneH); sk.addColorStop(0, '#2b3a78'); sk.addColorStop(.34, '#5a65a8'); sk.addColorStop(.62, '#8287bd'); sk.addColorStop(1, '#969cca'); base.fillStyle = sk; base.fillRect(0, 0, G.paneW, G.paneH); base.restore();
        for(var si = 0; si < 34; si++){ var sq = Math.sin(si*127.1 + 3.7)*43758.5453, sw1 = Math.sin(si*311.7 + 9.2)*24634.6345, sx = (sq - Math.floor(sq))*G.paneW, sy = (sw1 - Math.floor(sw1))*G.paneH*.30, sr = U*(.0016 + (si % 4)*.0008); base.fillStyle = 'rgba(255,247,222,' + (.55 + (si % 3)*.18) + ')'; base.beginPath(); base.arc(sx, sy, sr, 0, 6.29); base.fill(); }
        var mx = G.paneW*.86, my = G.paneH*.10, mr = U*.034, mg = base.createRadialGradient(mx, my, mr*.6, mx, my, mr*3.4); mg.addColorStop(0, 'rgba(255,240,196,.55)'); mg.addColorStop(1, 'rgba(255,240,196,0)'); base.fillStyle = mg; base.fillRect(mx - mr*4, my - mr*4, mr*8, mr*8); C.clayBall(base, mx, my, mr, '#fff1c9'); g = sheet();
      }
      var evening = [];
      function busyWin(h, f, c){ return level.items.concat(level.edits || []).some(function(q){ var o = q.host && (typeof q.host === 'object' ? q.host.id : q.host); return (q.kind === 'light' || q.kindB === 'light' || /light/.test(q.type || '')) && (o == null || o === h.id || q.id === h.id) && q.f === f && q.c === c; }); }

      items.filter(function(it){ return it.kind === 'house' || it.kind === 'shop'; }).forEach(function(it){
        var b = R(FL.boxOf(it, null, level.items)), im = need(picture(it, it.kind, hueOf(it), sn)), bw = b.x1 - b.x0;
        var sg = g.createLinearGradient(0, b.y1 - U*0.01, 0, b.y1 + U*0.022);
        sg.addColorStop(0, 'rgba(40,30,22,.32)'); sg.addColorStop(1, 'rgba(40,30,22,0)');
        g.fillStyle = sg; g.fillRect(b.x0 + bw*0.02, b.y1 - U*0.01, bw*1.0, U*0.032);
        if(im) g.drawImage(im, b.x0, b.y0, bw, b.y1 - b.y0);
        if(im && sn === 'winter') snowCap(g, im, b);
        if(it.kind === 'house'){

          for(var fl = 0; fl < 3; fl++) for(var c2 = 0; c2 < 2; c2++){
            if(fl === 0 && c2 === 1) continue;
            var wb = R(FL.boxOf({kind:'light', host:it, f:fl, c:c2}, 'light', level.items)); if(NT){ if(FL.lit(it, fl, c2) || (!busyWin(it, fl, c2) && (Math.abs(Math.round(it.px*97)) + fl*5 + c2*3) % 4)) evening.push(wb); } else if(FL.lit(it, fl, c2)) glow(g, wb);
          }
        } else {
          if(NT){ var sw0 = b.x1 - b.x0, sh0 = b.y1 - b.y0; [[.138, .265, .155, .325], [.740, .866, .155, .325], [.138, .265, .425, .588], [.740, .866, .425, .588]].forEach(function(q, z){ if((Math.abs(Math.round(it.px*97)) + z) % 3) evening.push({x0:b.x0 + q[0]*sw0, x1:b.x0 + q[1]*sw0, y0:b.y0 + q[2]*sh0, y1:b.y0 + q[3]*sh0}); }); [[.135, .592, .712, .922], [.745, .845, .755, .905]].forEach(function(q){ evening.push({x0:b.x0 + q[0]*sw0, x1:b.x0 + q[1]*sw0, y0:b.y0 + q[2]*sh0, y1:b.y0 + q[3]*sh0, shop:1}); }); }
          var aw = need(C.uiImg('fd_awn' + ((p === 1 && it.awB != null ? it.awB : it.aw) % 4)));
          var ab = R(FL.boxOf(it, 'awning', level.items));
          if(aw) C.drawLit(g, aw, (ab.x0 + ab.x1)/2, (ab.y0 + ab.y1)/2, ab.x1 - ab.x0, ab.y1 - ab.y0, {lift:U*0.012, shadow:0.42, shade:0.6});
        }
      });
      if(NT){
        items.forEach(function(it){ if(it.host && kindOf(it) === 'light') evening.push(R(FL.boxOf(it, 'light', level.items))); });
        wash(g, '#8a92cb', '#a2a7d8'); evening.forEach(function(q){ if(q.shop){ g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,176,70,.62)'; g.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); g.restore(); } else { var lw = (q.x1 - q.x0)*.07, lh = (q.y1 - q.y0)*.05, lg = g.createLinearGradient(0, q.y0, 0, q.y1); lg.addColorStop(0, 'rgba(255,212,112,.95)'); lg.addColorStop(1, 'rgba(255,154,48,.95)'); g.fillStyle = lg; g.fillRect(q.x0 + lw, q.y0 + lh, q.x1 - q.x0 - 2*lw, q.y1 - q.y0 - 2*lh); g.fillStyle = 'rgba(120,72,40,.55)'; g.fillRect(q.x0 + lw, (q.y0 + q.y1)/2 - lh*.35, q.x1 - q.x0 - 2*lw, lh*.7); } });
        base.drawImage(g.canvas, 0, 0, G.paneW, G.paneH);
        evening.forEach(function(q){ var a = (q.x0 + q.x1)/2, b = (q.y0 + q.y1)/2, rr = Math.max(q.x1 - q.x0, q.y1 - q.y0)*(q.shop ? 1.0 : 1.5), hg = base.createRadialGradient(a, b, rr*.25, a, b, rr); hg.addColorStop(0, 'rgba(255,170,66,.42)'); hg.addColorStop(1, 'rgba(255,186,92,0)'); base.save(); base.globalCompositeOperation = 'screen'; base.fillStyle = hg; base.fillRect(a - rr, b - rr, rr*2, rr*2); base.restore(); }); g = sheet();
      }

      items.filter(function(it){ return it.host; }).forEach(function(it){
        var kd = kindOf(it), b = R(FL.boxOf(it, kd, level.items)), bw = b.x1 - b.x0, bh = b.y1 - b.y0, im;
        if(kd === 'light'){ if(!NT) glow(g, b); return; }
        im = need(kd === 'door' ? tinted('fd_door', KIND_TINT.door.rule, KIND_TINT.door.to[hueOf(it) % 6]) : picture(it, kd, hueOf(it), sn));
        if(!im) return;
        if(kd === 'door'){
          g.save(); g.shadowColor = 'rgba(30,20,12,.35)'; g.shadowBlur = U*0.006; g.drawImage(im, b.x0, b.y0, bw, bh); g.restore();
        } else C.drawLit(g, im, b.x0 + bw/2, b.y0 + bh/2, bw, bh, {lift:U*(kd === 'dish' ? 0.006 : 0.008), shadow:0.4, shade:0.7});
      });

      var ground = items.filter(function(it){ return !it.host && it.kind !== 'house' && it.kind !== 'shop'; });
      ground.sort(function(a, b){ return FL.ROW[a.row].base - FL.ROW[b.row].base || a.px - b.px; });
      ground.forEach(function(it){
        var kd = kindOf(it), b = R(FL.boxOf(it, kd, level.items)), im = need(picture(it, kd, hueOf(it), sn));
        if(!im) return;
        var bw = b.x1 - b.x0, bh = b.y1 - b.y0, cx = (b.x0 + b.x1)/2;
        if(kd === 'tree') pit(g, cx, b.y1, bw);
        shadow(g, im, cx, b.y1, bw, bh, it.row, kd);
        C.drawLit(g, im, cx, b.y1 - bh/2, bw, bh, {lift:0, shadow:0, shade:0.75});
      });
      if(NT){
        wash(g, '#949bd0', '#b0b4e0'); base.drawImage(g.canvas, 0, 0, G.paneW, G.paneH); g = base;
        ground.forEach(function(it){ if(kindOf(it) !== 'lamp') return; var b = R(FL.boxOf(it, 'lamp', level.items)), a = (b.x0 + b.x1)/2, hh = b.y1 - b.y0, y = b.y0 + hh*.20, r = hh*.80, q; g.save(); g.globalCompositeOperation = 'screen';
          q = g.createRadialGradient(a, y, 0, a, y, r); q.addColorStop(0, 'rgba(255,232,160,1)'); q.addColorStop(.10, 'rgba(255,206,110,.85)'); q.addColorStop(.42, 'rgba(255,176,74,.32)'); q.addColorStop(1, 'rgba(255,180,84,0)'); g.fillStyle = q; g.fillRect(a - r, y - r, r*2, r*2);
          g.translate(a, b.y1 - hh*.01); g.scale(1, .22); q = g.createRadialGradient(0, 0, 0, 0, 0, hh*.62); q.addColorStop(0, 'rgba(255,196,100,.75)'); q.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, hh*.62, 0, 6.29); g.fill(); g.restore(); });
      }
      if(p === 1 && !missing) out = LOOK === 'mirror' ? mirrored(out) : LOOK === 'old' ? aged(out) : LOOK === 'duo' ? mirrored(aged(out)) : out;
      return {cv:out, missing:missing, nt:NT};
    }

    function mirrored(cv){ var o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; var x = o.getContext('2d'); x.translate(cv.width, 0); x.scale(-1, 1); x.drawImage(cv, 0, 0); return o; }
    function aged(cv){
      var x = cv.getContext('2d'), w = cv.width, h = cv.height, i; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'overlay'; x.fillStyle = 'rgba(232,196,140,.55)'; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ffe6bd'; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
      var g = x.createRadialGradient(w/2, h/2, Math.min(w, h)*0.42, w/2, h/2, Math.max(w, h)*0.72); g.addColorStop(0, 'rgba(70,44,20,0)'); g.addColorStop(1, 'rgba(70,44,20,.3)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.lineCap = 'round'; for(i = 0; i < 5; i++){ var a = (i*0.37 + 0.11) % 1, b = (i*0.61 + 0.23) % 1; x.strokeStyle = 'rgba(255,246,226,.22)'; x.lineWidth = Math.max(1, w/700); x.beginPath(); x.moveTo(a*w, 0); x.quadraticCurveTo((a + 0.03)*w, h*0.5, (a + (b - 0.5)*0.1)*w, h*(0.35 + b*0.6)); x.stroke(); }
      x.restore(); return cv;
    }


    var veil = null, FOGR = 0.115, TORCH = 0.2;
    function fogSheet(){
      if(veil && veil.w === G.paneW) return veil; var s = 0.5, cv = document.createElement('canvas'); cv.width = Math.ceil(G.paneW*s); cv.height = Math.ceil(G.paneH*s);
      veil = {cv:cv, w:G.paneW, s:s, seen:0}; frost(veil.cv.getContext('2d'), 1); return veil;
    }
    function frost(x, a){
      var w = x.canvas.width, h = x.canvas.height, i, r = C.pieceRng(77 + n), g = x.createLinearGradient(0, 0, w*0.3, h); g.addColorStop(0, '#eaf1f5'); g.addColorStop(0.55, '#dbe6ec'); g.addColorStop(1, '#cddbe4');
      x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, w, h);
      if(a === 1){ for(i = 0; i < 90; i++){ var px = r()*w, py = r()*h, pr = 1 + r()*r()*5; x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(px, py, pr, 0, 6.283); x.fill(); x.fillStyle = 'rgba(120,150,170,.22)'; x.beginPath(); x.arc(px + pr*0.25, py + pr*0.3, pr*0.72, 0, 6.283); x.fill(); } }
      x.restore();
    }
    function fogAt(x, y){
      var V = fogSheet(), P = G.panes[1]; try { return V.cv.getContext('2d').getImageData(Math.max(0, Math.min(V.cv.width - 1, Math.round((x - P.x)*V.s))), Math.max(0, Math.min(V.cv.height - 1, Math.round((y - P.y)*V.s))), 1, 1).data[3]/255; } catch(e){ return 0; }
    }
    function wipe(x0, y0, x1, y1){
      var V = fogSheet(), P = G.panes[1], c2 = V.cv.getContext('2d'), R2 = G.paneH*FOGR*V.s, d = Math.hypot(x1 - x0, y1 - y0), k, m = Math.max(1, Math.ceil(d/(G.paneH*FOGR*0.3)));
      c2.save(); c2.globalCompositeOperation = 'destination-out';
      for(k = 0; k <= m; k++){ var cx = (x0 + (x1 - x0)*k/m - P.x)*V.s, cy = (y0 + (y1 - y0)*k/m - P.y)*V.s, g = c2.createRadialGradient(cx, cy, R2*0.55, cx, cy, R2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c2.fillStyle = g; c2.beginPath(); c2.arc(cx, cy, R2, 0, 6.283); c2.fill(); }
      c2.restore(); V.touched = true;
    }
    function inSecond(x, y){ var P = G.panes[1]; return x >= P.x && x <= P.x + G.paneW && y >= P.y && y <= P.y + G.paneH; }
    var fg = null;
    inst.touch = function(){ return null; };
    function pointer(type, x, y){
      if(S.rt < 0) return;
      if(type === 'down'){
        fg = {x:x, y:y, sx:x, sy:y, moved:0, clear:true};
        if(!inSecond(x, y) || S.over) return;
        if(LOOK === 'torch'){ fg.clear = Math.hypot(S.tx - x, S.ty - y) < G.paneH*TORCH*0.86; if(!fg.clear){ S.gx = x; S.gy = y; C.sfx.tap(); } }
        else { fg.clear = fogAt(x, y) < 0.35; if(!fg.clear){ wipe(x, y, x, y); if(C.snd) C.snd('ui_whoosh', 0.12, 1.5); C.haptic(6); } }
        return;
      }
      if(!fg) return;
      if(type === 'move'){
        fg.moved = Math.max(fg.moved, Math.hypot(x - fg.sx, y - fg.sy));
        if(fg.moved > 6 && !S.over){ if(LOOK === 'torch'){ if(inSecond(x, y)){ S.gx = x; S.gy = y; } } else if(inSecond(fg.sx, fg.sy)) wipe(fg.x, fg.y, x, y); }
        fg.x = x; fg.y = y; return;
      }
      var q = fg; fg = null; if(q.moved < 12 && q.clear) down(q.sx, q.sy);
    }
    function clearAround(id){ if(LOOK !== 'fog' && LOOK !== 'mist') return; var b = hitBox(1, id); if(b) wipe(b.rx - b.r*0.4, b.ry, b.rx + b.r*0.4, b.ry); }
    function drawVeil(c){
      if(LOOK !== 'fog' && LOOK !== 'mist' && LOOK !== 'torch') return;
      var P = G.panes[1], W = G.paneW, H = G.paneH, open = S.winT >= 0 ? Math.min(1, S.winT/0.6) : S.revealT >= 0 ? Math.min(1, S.revealT/0.5) : 0; if(open >= 1) return;
      c.save(); C.rrect(c, P.x, P.y, W, H, 10); c.clip(); c.globalAlpha = 1 - open;
      if(LOOK === 'torch'){
        var r = H*TORCH*(1 + 0.012*Math.sin(S.time*5)), g = c.createRadialGradient(S.tx, S.ty, r*0.62, S.tx, S.ty, r*1.12); g.addColorStop(0, 'rgba(14,18,46,0)'); g.addColorStop(0.7, 'rgba(14,18,46,.45)'); g.addColorStop(1, 'rgba(14,18,46,.965)');
        c.fillStyle = g; c.fillRect(P.x, P.y, W, H);
        var w2 = c.createRadialGradient(S.tx, S.ty, 0, S.tx, S.ty, r); w2.addColorStop(0, 'rgba(255,226,150,.2)'); w2.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = w2; c.fillRect(P.x, P.y, W, H);
      } else {
        c.globalAlpha *= 0.965; c.drawImage(fogSheet().cv, P.x, P.y, W, H);
        if(!veil.touched && S.time > INTRO && !C.save.calm){
          var u = (S.time*0.45) % 1, fx = P.x + W*(0.28 + 0.44*u), fy = P.y + H*(0.52 + 0.09*Math.sin(u*9)); c.globalAlpha = 0.9*Math.sin(u*Math.PI)*(1 - open);
          C.clayBall(c, fx, fy, 13, '#ffffff');
        }
      }
      c.restore();
    }

    function glow(g, b){
      var iw = (b.x1 - b.x0)*0.07, ih = (b.y1 - b.y0)*0.05;
      g.save(); g.globalCompositeOperation = 'screen';
      var gr = g.createLinearGradient(0, b.y0, 0, b.y1);
      gr.addColorStop(0, 'rgba(255,214,128,.96)'); gr.addColorStop(1, 'rgba(255,172,72,.92)');
      g.fillStyle = gr; g.fillRect(b.x0 + iw, b.y0 + ih, b.x1 - b.x0 - 2*iw, b.y1 - b.y0 - 2*ih);
      g.restore();
    }

    var CAPS = {};
    function capLine(im){
      var key = im.__id || im.src;
      if(CAPS[key] !== undefined) return CAPS[key];
      CAPS[key] = null;
      try {
        var N = 90, h = Math.round(N*(im.naturalHeight || im.height)/(im.naturalWidth || im.width));
        var cv = document.createElement('canvas'); cv.width = N; cv.height = h;
        var x = cv.getContext('2d'); x.drawImage(im, 0, 0, N, h);
        var d = x.getImageData(0, 0, N, h).data, top = [];
        for(var i = 0; i < N; i++){
          var y = 0;
          while(y < h*0.3 && d[(y*N + i)*4 + 3] < 120) y++;
          top.push(y < h*0.3 ? y/h : null);
        }
        CAPS[key] = top;
      } catch(e){}
      return CAPS[key];
    }
    function snowCap(g, im, b){
      var top = capLine(im);
      if(!top) return;
      var bw = b.x1 - b.x0, bh = b.y1 - b.y0, N = top.length, t = bh*0.016, i, run = [];
      function flush(){
        if(run.length < 2){ run = []; return; }
        var pass;
        for(pass = 0; pass < 2; pass++){
          g.beginPath();
          run.forEach(function(q, k){ var px = b.x0 + q[0]*bw, py = b.y0 + q[1]*bh - t*(0.9 + 0.35*Math.sin(q[0]*53)) + (pass ? 0 : t*0.45);
            if(k) g.lineTo(px, py); else g.moveTo(px, py); });
          for(var k = run.length - 1; k >= 0; k--) g.lineTo(b.x0 + run[k][0]*bw, b.y0 + run[k][1]*bh + t*0.35 + (pass ? 0 : t*0.45));
          g.closePath();
          g.fillStyle = pass ? '#f7fbff' : 'rgba(120,140,165,.35)'; g.fill();
        }
        run = [];
      }
      for(i = 0; i < N; i++){
        var y = top[i];
        if(y == null || (run.length && Math.abs(y - run[run.length - 1][1]) > 0.012)){ flush(); if(y == null) continue; }
        run.push([(i + 0.5)/N, y]);
      }
      flush();
    }

    function pit(g, cx, base, w){
      var pw = w*0.62, ph = pw*0.2;
      g.save(); g.translate(cx, base - ph*0.25);
      C.softShade(g, pw*0.04, ph*0.18, pw/2 + 2, ph/2 + 1.5, .25);
      g.fillStyle = '#c9c2b8'; g.beginPath(); g.ellipse(0, 0, pw/2 + 1.5, ph/2 + 1, 0, 0, Math.PI*2); g.fill();
      var sg = g.createRadialGradient(-pw*0.1, -ph*0.15, 1, 0, 0, pw/2);
      sg.addColorStop(0, '#7b5a40'); sg.addColorStop(1, '#4e3424');
      g.fillStyle = sg; g.beginPath(); g.ellipse(0, ph*0.05, pw/2 - 1, ph/2 - 0.8, 0, 0, Math.PI*2); g.fill();
      var gp = C.grainPattern && C.grainPattern(g); if(gp){ g.globalAlpha = 0.4; g.fillStyle = gp; g.fill(); }
      g.restore();
    }


    function shadow(g, im, cx, base, w, h, row, kind){
      var flat = kind === 'car' || kind === 'van' || kind === 'bench' || kind === 'bike' || kind === 'planter' || kind === 'pumpkins' || kind === 'skateboard' || kind === 'wagon' || kind === 'flowercart' || kind === 'boxes' || kind === 'guitar' || kind === 'raccoon';
      g.save(); g.translate(cx + w*0.03, base - h*0.01); g.scale(1, 0.16);
      var r = w*(flat ? 0.52 : 0.62), rg = g.createRadialGradient(0, 0, 0, 0, 0, r);
      rg.addColorStop(0, 'rgba(34,26,18,.42)'); rg.addColorStop(0.6, 'rgba(34,26,18,.2)'); rg.addColorStop(1, 'rgba(34,26,18,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, r, 0, Math.PI*2); g.fill(); g.restore();
      var qw = Math.max(4, Math.round(w/3)*3), qh = Math.max(4, Math.round(qw*h/w)), L = C.litSprite ? C.litSprite(im, qw, qh, {shade:0.75}) : null;
      if(!L) return;
      var sx = w/L.w, sy = h/L.h, squash = row === 's' ? 0.16 : 0.24, shear = 0.5;
      g.save(); g.globalAlpha = 0.27; g.translate(cx, base); g.transform(1, 0, -shear, squash, 0, 0); g.scale(sx, sy);
      g.drawImage(L.sh, -L.w/2 - L.p, -L.h - L.p);
      g.restore();
    }



    function hitBox(p, id){
      if(boxes[p][id]) return boxes[p][id];
      var it = itemById[id];
      if(!it) return null;
      var kind = it.kind === 'shop' && it.awB != null ? 'awning' : p === 1 && it.kindB ? it.kindB : it.kind;
      var r = FL.boxOf(it, kind, level.items); if(G.dx) r = {x0:r.x0 + G.dx, x1:r.x1 + G.dx, y0:r.y0, y1:r.y1}; if(p === 1 && (LOOK === 'mirror' || LOOK === 'duo')) r = {x0:-r.x1, x1:-r.x0, y0:r.y0, y1:r.y1};
      var a = toPane(p, r.x0, r.y0), z = toPane(p, r.x1, r.y1);
      var b = {x0:a.x, y0:a.y, x1:z.x, y1:z.y}, hw = (b.x1 - b.x0)/2, hh = (b.y1 - b.y0)/2;

      return (boxes[p][id] = {x:(b.x0 + b.x1)/2, y:(b.y0 + b.y1)/2, w:b.x1 - b.x0, h:b.y1 - b.y0,
                              rx:(b.x0 + b.x1)/2, ry:(b.y0 + b.y1)/2, r:C.clamp(Math.max(hw, hh) + 7, 17, G.paneH*0.17)});
    }


    function down(x, y){
      if(S.rt < 0) return;
      if(S.over) return;
      var pane = -1, i;
      for(i = 0; i < 2; i++){
        var P = G.panes[i];
        if(x >= P.x && x <= P.x + G.paneW && y >= P.y && y <= P.y + G.paneH) pane = i;
      }
      if(pane < 0) return;
      var best = boxPick(pane, x, y);
      if(best === 'again') return;
      if(best) found(best, pane);
      else miss(x, y);
      api.refresh();
    }


    function boxPick(pane, x, y){
      var best = null, bestA = 1e9, near = null, nd = 20, again = false;
      for(var i = 0; i < level.edits.length; i++){
        var e = level.edits[i], b = hitBox(pane, e.id);
        if(!b) continue;
        var inBox = Math.abs(x - b.x) <= b.w/2 + 6 && Math.abs(y - b.y) <= b.h/2 + 6;
        if(S.found[e.id]){ if(inBox) again = true; continue; }
        if(inBox){ var area = b.w*b.h; if(area < bestA){ bestA = area; best = e; } }
        else { var d = Math.hypot(b.x - x, b.y - y); if(d < nd){ nd = d; near = e; } }
      }
      return best || (again ? 'again' : near);
    }

    function tapPoint(p, id){
      var b = hitBox(p, id);
      if(!b) return b;
      var e = level.edits.filter(function(q){ return q.id === id; })[0], saved = S.found;
      S.found = {};
      for(var gy = 0; gy <= 6; gy++) for(var gx = 0; gx <= 6; gx++){
        var tx = b.x - b.w/2 + b.w*(gx + 0.5)/7, ty = b.y - b.h/2 + b.h*(gy + 0.5)/7, P = G.panes[p];
        if(tx < P.x + 4 || tx > P.x + G.paneW - 4 || ty < P.y + 4 || ty > P.y + G.paneH - 4) continue;
        if(boxPick(p, tx, ty) === e){ S.found = saved; return {x:tx, y:ty}; }
      }
      S.found = saved;
      return b;
    }
    function found(e, pane){
      S.found[e.id] = 1; S.nFound++;
      var quick = S.time - S.lastFind < COMBO_GAP;
      S.combo = quick ? S.combo + 1 : 0; S.lastFind = S.time;
      for(var i = 0; i < 2; i++){
        var bb = hitBox(i, e.id);
        if(!bb) continue;
        S.rings.push({id:e.id, p:i, t:0});
        for(var k = 0; k < 10; k++){
          var a = k/10*Math.PI*2 + Math.random()*0.3;
          S.sparks.push({x:bb.rx, y:bb.ry, vx:Math.cos(a)*(70 + Math.random()*50), vy:Math.sin(a)*(70 + Math.random()*50), t:0,
                         c:k % 2 ? '#ffd34d' : '#fff8ee'});
        }
      }
      S.chips.push({id:e.id, p:pane, t:0, txt:labelFor(e)}); clearAround(e.id);
      var coins = 8;
      if(S.combo > 0){
        coins += 4; S.bonus += 4; S.left = Math.min(S.T, S.left + COMBO_TIME);
        S.floats.push({x:G.W/2, y:G.panes[0].y + 22, t:0, txt:word('combo') + ' +' + COMBO_TIME + 's', col:'#ff8a1f', big:true});
        C.sfx.coin();
      }
      api.coins(coins);
      C.sfx.board(S.nFound*2); if(C.snd) C.snd('found', 0.5); C.haptic(14);
      if(S.hintId === e.id){ S.hintId = null; S.hintT = 0; }
      if(S.tut){ S.tut = 0; api.tip(null); }
      if(S.nFound >= level.edits.length) win();
    }
    function miss(x, y){
      S.left = Math.max(C.save.relax ? 1 : 0, S.left - PENALTY); S.shakeT = 0.3;
      S.misses.push({x:x, y:y, t:0});
      S.floats.push({x:x, y:y - 14, t:0, txt:'−' + PENALTY + 's', col:'#e03b30'});
      C.sfx.bump(); C.haptic(24);
      if(S.left <= 0) timeUp();
    }
    function win(){
      S.over = true; S.winT = 0;
      var used = (S.T - S.left)/S.T;
      var stars = used <= 0.5 ? 3 : used <= 0.8 ? 2 : 1;

      S.pendWin = {stars:stars, coins:S.nFound*8 + S.bonus};
      C.sfx.clear ? C.sfx.clear() : C.sfx.coin(); C.haptic([12, 30, 18]); api.refresh();
    }
    function timeUp(){
      S.over = true; S.revealT = 0; S.left = 0;
      C.haptic([30, 40, 30]);
    }
    function booster(id){
      if(id !== 'zoom' || S.over) return false;
      var left = level.edits.filter(function(e){ return !S.found[e.id]; });
      if(!left.length){ api.toast(C.t('noMoves')); return false; }
      if(!api.spend(C.COST.zoom)) return false;
      S.hintId = left[Math.floor(Math.random()*left.length)].id;
      S.hintT = 5;
      C.sfx.lift(); api.refresh();
      return true;
    }
    function boosterState(){ return {disabled:S.over, on:S.hintT > 0, cost:C.COST.zoom}; }
    function hud(){ return {main:S.nFound + '/' + level.edits.length, sub:C.t('found')}; }

    function update(dt){

      if(S.rt < 0){
        if(allIn() || S.wait > 3){ S.rt = 1; comp = [null, null]; if(api.repaint) api.repaint(); }
        else { S.wait += dt; return; }
      }
      S.time += dt;
      if(LOOK === 'torch'){ var tk = Math.min(1, dt*13); S.tx += (S.gx - S.tx)*tk; S.ty += (S.gy - S.ty)*tk; }
      if(LOOK === 'mist' && veil && !S.over && !(fg && fg.moved > 6)){ S.mt = (S.mt || 0) + dt; if(S.mt > 0.45){ S.mt = 0; frost(veil.cv.getContext('2d'), 0.035); } }
      if(stale() && allIn() && api.repaint) api.repaint();
      var covered = !!(api.placeUp && api.placeUp());
      if(!S.over && S.time > INTRO && !covered){
        if(!C.save.relax) S.left -= dt;
        if(S.left < 6 && Math.ceil(S.left) !== S.tick){ S.tick = Math.ceil(S.left); if(S.left > 0) C.sfx.tap(); }
        if(S.left <= 0) timeUp();
      }
      if(S.revealT >= 0){
        S.revealT += dt;
        if(S.revealT > 2.2 && inst.status === 'play'){
          inst.status = 'lost';
          inst.lose = {title:word('timeUp'), sub:word('timeUpSub').replace('{f}', S.nFound).replace('{n}', level.edits.length)};
          api.refresh();
        }
      }
      if(S.shakeT > 0) S.shakeT -= dt;
      if(S.hintT > 0){ S.hintT -= dt; if(S.hintT <= 0) S.hintId = null; }
      if(S.winT >= 0){ S.winT += dt; if(S.pendWin && S.winT > 0.9){ inst.result = S.pendWin; S.pendWin = null; inst.status = 'won'; api.refresh(); } }
      var i;
      for(i = 0; i < S.rings.length; i++) S.rings[i].t += dt;
      age(S.misses, 0.7, dt); age(S.floats, 1.1, dt); age(S.chips, 1.9, dt); age(S.sparks, 0.55, dt);
      for(i = 0; i < S.sparks.length; i++){ var s = S.sparks[i]; s.x += s.vx*dt; s.y += s.vy*dt; s.vx *= 0.9; s.vy *= 0.9; }
    }
    function age(list, life, dt){ for(var i = list.length - 1; i >= 0; i--){ list[i].t += dt; if(list[i].t > life) list.splice(i, 1); } }


    var lastCompose = 0;
    function allIn(){ for(var i = 0; i < NEED.length; i++) if(!C.uiImg(NEED[i])) return false; return true; }
    function paintStatic(c){
      var g = c.createLinearGradient(0, 0, 0, G.H);
      g.addColorStop(0, '#e7eef7'); g.addColorStop(1, '#f4f8fc');
      c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      var now = Date.now();
      for(var p = 0; p < 2; p++){

        if(S.rt < 0 && !allIn()){ paintPhoto(c, p); continue; }
        if(!comp[p] || comp[p].nt !== !!C.night || (comp[p].missing && (now - lastCompose > 300 || allIn()))){ comp[p] = compose(p); lastCompose = now; }
        paintPhoto(c, p);
      }
    }
    function paintPhoto(c, p){
      var P = G.panes[p], W = G.paneW, H = G.paneH;

      C.claySlab(c, P.x - 6, P.y - 6, W + 12, H + 12, 15, '#fbf3e6', {lift:4, k:0.5, rim:0.45});
      c.save();
      C.rrect(c, P.x, P.y, W, H, 10); c.clip();
      if(comp[p]) c.drawImage(comp[p].cv, P.x, P.y, W, H);
      var ins = c.createLinearGradient(0, P.y, 0, P.y + 10);
      ins.addColorStop(0, 'rgba(60,40,30,.22)'); ins.addColorStop(1, 'rgba(60,40,30,0)');
      c.fillStyle = ins; c.fillRect(P.x, P.y, W, 10);
      c.restore();
      C.clayRim(c, P.x, P.y, W, H, 10, '#f3e7d6', 2.6);
    }

    inst.nightOver = function(c){ for(var p = 0; p < 2; p++) if(comp[p] && comp[p].nt) paintPhoto(c, p); };
    function stale(){ return (comp[0] && comp[0].missing) || (comp[1] && comp[1].missing); }


    function clayRing(c, x, y, r, col, w){ c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); C.claySnake(c, col, w); }

    function clayPill(c, cx, cy, txt, col, font, hgt){
      c.font = font;
      var tw = c.measureText(txt).width + hgt*0.95;
      C.claySlab(c, cx - tw/2, cy - hgt/2, tw, hgt, hgt/2, col, {lift:3, k:0.55, rim:0.4, pill:1});
      c.fillStyle = 'rgba(0,0,0,.18)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(txt, cx, cy + 2);
      c.fillStyle = '#ffffff'; c.fillText(txt, cx, cy + 0.5);
      return tw;
    }
    function draw(c){
      if(S.rt < 0 || S.time < 0.32){ developing(c); if(S.rt < 0) return; }
      var i, t;
      drawVeil(c);

      for(i = 0; i < S.rings.length; i++){
        var r = S.rings[i], rb = hitBox(r.p, r.id);
        if(!rb) continue;
        var u = Math.min(1, r.t/0.35), pop = 1 + Math.sin(u*Math.PI)*0.25, rad = rb.r*(0.55 + 0.45*u)*pop;
        clayRing(c, rb.rx, rb.ry, rad, '#3fb556', 5.2);
      }
      for(i = 0; i < S.sparks.length; i++){
        var sp = S.sparks[i]; c.globalAlpha = Math.max(0, 1 - sp.t/0.55);
        C.clayBall(c, sp.x, sp.y, 3.2, sp.c);
      }
      c.globalAlpha = 1;

      if(S.hintId){
        var pul = (Math.sin(S.time*6) + 1)/2;
        for(i = 0; i < 2; i++){
          var hb = hitBox(i, S.hintId);
          if(!hb) continue;
          c.globalAlpha = 0.55 + pul*0.45;
          clayRing(c, hb.rx, hb.ry, hb.r + 4 + pul*6, '#a46ad8', 5);
          c.globalAlpha = 1;
        }
      }

      if(S.revealT >= 0){
        var a = Math.min(1, S.revealT/0.3), pr = 1 + Math.sin(S.time*7)*0.06;
        level.edits.forEach(function(e){
          if(S.found[e.id]) return;
          for(var p = 0; p < 2; p++){
            var bb = hitBox(p, e.id);
            if(!bb) continue;
            c.globalAlpha = a; clayRing(c, bb.rx, bb.ry, bb.r*pr, '#e2493c', 5.2);
          }
        });
        c.globalAlpha = 1;
      }

      for(i = 0; i < S.misses.length; i++){
        var m = S.misses[i], d = 9;
        c.globalAlpha = Math.max(0, 1 - m.t/0.7);
        C.clayLine(c, [[m.x - d, m.y - d], [m.x + d, m.y + d]], '#e2493c', 5);
        C.clayLine(c, [[m.x + d, m.y - d], [m.x - d, m.y + d]], '#e2493c', 5);
      }
      c.globalAlpha = 1;

      var laid = [];
      for(i = 0; i < S.chips.length; i++){
        var ch = S.chips[i], cb = hitBox(ch.p, ch.id); t = ch.t;
        if(!cb) continue;
        ch.x = cb.rx; ch.y = cb.ry - cb.r - 8;
        var al = t < 0.15 ? t/0.15 : t > 1.5 ? Math.max(0, 1 - (t - 1.5)/0.4) : 1;
        c.globalAlpha = al;
        c.font = '900 14px "Poppins Text", sans-serif';
        var tw = c.measureText(ch.txt).width + 26, cx = C.clamp(ch.x, tw/2 + 6, G.W - tw/2 - 6), cy = Math.max(G.top + 12, ch.y - t*10);
        if(ch.dy == null){ ch.dy = 0; for(var hp = 0; hp < 8; hp++){ var dz = (hp % 2 ? 1 : -1)*Math.ceil(hp/2)*30, hit = laid.some(function(q){ return Math.abs(q[0] - cx) < (q[2] + tw)/2 + 4 && Math.abs(q[1] - (cy + dz)) < 29; }); if(!hit && cy + dz > G.top + 12){ ch.dy = dz; break; } } } cy += ch.dy; laid.push([cx, cy, tw]);
        clayPill(c, cx, cy, ch.txt, '#3fb556', '900 14px "Poppins Text", sans-serif', 27);
      }
      c.globalAlpha = 1;
      for(i = 0; i < S.floats.length; i++){
        var f = S.floats[i];
        c.globalAlpha = Math.max(0, 1 - f.t/1.1);
        c.font = (f.big ? '900 18px' : '900 16px') + ' "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(f.txt, f.x, f.y - f.t*26);
        c.fillStyle = f.col || '#2fae47'; c.fillText(f.txt, f.x, f.y - f.t*26);
      }
      c.globalAlpha = 1;
      drawHud(c);

      if(S.time < INTRO + 0.4 && !S.over){
        var k2 = S.time < 0.25 ? S.time/0.25 : S.time > INTRO ? Math.max(0, 1 - (S.time - INTRO)/0.4) : 1;
        var msg = word('intro').replace('{n}', level.edits.length);
        c.globalAlpha = k2;
        var my = G.stacked ? G.panes[1].y - 7 : G.panes[0].y + G.paneH/2;
        clayPill(c, G.W/2, my, msg, '#4a566b', '400 25px "Fredoka", "Poppins Text", sans-serif', 46);
        c.globalAlpha = 1;
      }
    }


    function developing(c){
      var fade = S.rt < 0 ? 1 : 1 - S.time/0.32, t = S.wait + S.time, p;
      for(p = 0; p < 2; p++){
        var P = G.panes[p], W = G.paneW, H = G.paneH;
        c.save(); C.rrect(c, P.x, P.y, W, H, 10); c.clip();
        c.globalAlpha = fade; c.fillStyle = '#f3ebdf'; c.fillRect(P.x, P.y, W, H);
        var sx = P.x - W*0.6 + ((t*0.9) % 1)*W*2.2, g = c.createLinearGradient(sx - W*0.3, 0, sx + W*0.3, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(P.x, P.y, W, H);
        if(S.rt < 0) for(var d = 0; d < 3; d++){
          var hop = Math.max(0, Math.sin(t*6 - d*0.7))*8;
          C.clayBall(c, P.x + W/2 + (d - 1)*22, P.y + H/2 - hop, 6.5, ['#f2a65a', '#7cc3a5', '#8fb2e0'][d]);
        }
        c.restore();
      }
      c.globalAlpha = 1;
    }

    function drawHud(c){
      var nD = level.edits.length, i;
      var slotW = Math.min(34, (G.W - 120)/nD - 6), gapW = 7, totW = nD*slotW + (nD - 1)*gapW, y = 16;
      for(i = 0; i < nD; i++){
        var sx = G.W/2 - totW/2 + i*(slotW + gapW), got = i < S.nFound;
        C.clayPip(c, sx, y - 8, slotW, 16, got, '#6cc487');
      }

      var sh = S.shakeT > 0 ? Math.sin(S.shakeT*60)*4*S.shakeT/0.3 : 0;
      var bx = 52 + sh, bw = G.W - 52 - 20, by = 40, frac = C.clamp(S.left/S.T, 0, 1);
      var col = frac > 0.5 ? '#6cc487' : frac > 0.22 ? '#f0b04a' : '#e8705f';
      var urgent = S.left < 6 && !S.over;
      C.clayBar(c, bx, by - 7, bw, 14, frac, col);

      [0.5, 0.2].forEach(function(m){
        var mx = bx + bw*m;
        C.clayLine(c, [[mx, by - 4.5], [mx, by + 4.5]], '#fff8ee', 2.4);
      });
      var secs = Math.max(0, Math.ceil(S.left));
      c.font = '400 ' + (urgent ? 20 : 18) + 'px "Fredoka", "Poppins Text", sans-serif';
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillStyle = urgent && Math.floor(S.time*4) % 2 ? C.ink('#e03b30', '#ff9a8c') : C.ink('#3a4659');
      c.fillText(C.save.relax ? '∞' : secs + 's', bx - 8, by + 1);
    }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = down; inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.dispose = function(){ comp = [null, null]; TINTED = {}; FLIPPED = {}; CAPS = {}; };
    inst.__S = S; inst.__hitBox = hitBox; inst.__edits = level.edits; inst.__level = level;
    inst.__is3d = function(){ return false; }; inst.__label = labelFor; inst.__tapPoint = tapPoint;
    inst.canEase = true;

    var coachId = null;
    inst.coachNow = function(){ return S.tut === 1 && S.time > INTRO + 0.6 && !S.over; };
    inst.coachMove = function(){
      if(S.over || S.time < INTRO || !(S.tut || (api.fails || 0) >= 1)) return null;
      if(!coachId || S.found[coachId]){
        var left = level.edits.filter(function(e){ return !S.found[e.id]; });
        coachId = left.length ? left[0].id : null;
      }
      if(!coachId) return null;
      var tp = tapPoint(1, coachId) || tapPoint(0, coachId);
      if(!tp) return null;
      return {kind:'tap', x:tp.x, y:tp.y, r:30, text:C.t('coFind')};
    };
    inst.handMove = function(){ if(S.over || S.time < INTRO) return null; var q = level.edits.filter(function(e){ return !S.found[e.id]; })[0], t = q && (tapPoint(1, q.id) || tapPoint(0, q.id)); return t ? {x:t.x, y:t.y} : null; };
    inst.more = function(ask){ if(S.over || S.left > S.T - 5) return false; if(!ask) S.left = Math.min(S.T, S.left + 20); return true; }; inst.more.has = true;
    inst.spot = function(id){
      var a = G.panes, pn = function(p, k){ return {x:p.x + G.paneW/2, y:p.y + G.paneH/2, w:G.paneW + 4, h:G.paneH + 4}; }; if(id === 'about') return [pn(a[0], .47), pn(a[1], .47)]; if(id === 'fd_' + LOOK) return [pn(a[1], .47)];
      return level.star && id === 'fd_' + level.star ? [0, 1].map(function(p){ var it = level.items.filter(function(q){ return q.type === level.star || q.kind === level.star; })[0], b = it && hitBox(p, it.id); return b ? {x:b.x, y:b.y, r:Math.max(30, Math.max(b.w, b.h)*.6)} : null; }) : null;
    };
    if(api.firstTime) S.tut = 1;
    if(LOOK === 'fog' || LOOK === 'mist' || LOOK === 'torch') inst.pointer = pointer;
    inst.__look = LOOK; inst.__fogAt = fogAt; inst.__torch = function(){ return {x:S.tx, y:S.ty, r:G.paneH*TORCH}; };
    if(C.newTip) (level.rules || []).some(function(k){ return C.newTip(inst, api, 'fd_' + k, 'newFd_' + k); });
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.find = {
    voice:{tap:['glass', 0.18], board:['spark', 0.32], bump:['paper', 0.43]},
    warm:preload,
    id:'find', titleKey:'gameFind', boosters:['zoom'],
    ambience:'amb_street', sounds:['found', 'ui_whoosh'],
    generate:function(n){ return FL.generate(n); },
    create:create, preload:preload
  };
})();
