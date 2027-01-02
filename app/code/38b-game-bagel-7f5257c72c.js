





(function(){
  'use strict';
  var C = window.Core;
  var RAW = ['bk_sesraw', 'bk_popraw', 'bk_evraw'], BAKED = ['bk_ses', 'bk_pop', 'bk_ev'], TRAYS = ['bk_trayses', 'bk_traypop', 'bk_trayev'];



  var KIND = [{raw:'bk_sesraw', baked:'bk_ses', tray:'bk_trayses', col:'#f3dc94', en:'Sesame', fr:'Sésame'},
              {raw:'bk_popraw', baked:'bk_pop', tray:'bk_traypop', col:'#b4bede', en:'Poppy', fr:'Pavot'},
              {raw:'bk_evraw', baked:'bk_ev', tray:'bk_trayev', col:'#f3bf9b', en:'Everything', fr:'Tout garni'},
              {raw:'bk_cheeseraw', baked:'bk_cheese', tray:'bk_traycheese', col:'#f6d39a', en:'Cheese', fr:'Fromage'},
              {raw:'bk_blueraw', baked:'bk_blue', tray:'bk_trayblue', col:'#b9c4f0', en:'Blueberry', fr:'Bleuet'},
              {raw:'bk_cinraw', baked:'bk_cin', tray:'bk_traycin', col:'#e2b69c', en:'Cinnamon', fr:'Cannelle'}];
  var TOP = [null, {tub:'bk_tub_cream', half:'bk_half_cream', col:'#b3d8ec', en:'Cream cheese', fr:'Fromage à la crème', sen:'Cream', sfr:'Fromage'},
             {tub:'bk_tub_salmon', half:'bk_half_salmon', col:'#f4b7a6', en:'Smoked salmon', fr:'Saumon fumé', sen:'Salmon', sfr:'Saumon'},
             {tub:'bk_tub_maple', half:'bk_half_maple', col:'#ecc797', en:'Maple butter', fr:'Beurre d’érable', sen:'Maple', sfr:'Érable'},
             {tub:'bk_tub_honey', half:'bk_half_honey', col:'#f3d78c', en:'Honey', fr:'Miel', sen:'Honey', sfr:'Miel'},
             {tub:'bk_tub_straw', half:'bk_half_straw', col:'#f1a9b0', en:'Strawberry jam', fr:'Confiture de fraises', sen:'Jam', sfr:'Confiture'}];

  var MENU_AT = {k:[[27, 2, 5], [42, 1, 4], [61, 0, 3]], t:[[34, 3], [52, 4], [78, 5]]};
  function menuFor(n){
    var r = C.pieceRng(n*4409 + 17), k = [0, 1, 2], t = [1, 2], fresh = null;
    MENU_AT.k.forEach(function(q){ var roll = r(); if(n >= q[0] && (n - q[0] < 3 || roll < 0.5)) k[q[1]] = q[2]; if(n === q[0]) fresh = {k:q[1]}; });
    var have = [1, 2]; MENU_AT.t.forEach(function(q){ if(n >= q[0]) have.push(q[1]); });
    if(have.length > 2){ var a = have[Math.floor(r()*have.length)], b; do { b = have[Math.floor(r()*have.length)]; } while(b === a); t = [Math.min(a, b), Math.max(a, b)]; }
    MENU_AT.t.forEach(function(q){ if(n >= q[0] && n - q[0] < 3 && t.indexOf(q[1]) < 0) t[1] = q[1]; if(n === q[0]) fresh = {t:t.indexOf(q[1]) + 1}; });
    return {k:k, t:t, fresh:fresh};
  }
  var PEOPLE = ['nb_owner', 'nb_baker', 'nb_host', 'nb_rink', 'nb_gran', 'nb_teen', 'nb_dad', 'nb_rain', 'nb_cap', 'nb_kid', 'nb_nurse', 'nb_student',
                'nb_cyclist', 'nb_grandpa', 'nb_lady', 'nb_boy', 'nb_musician', 'nb_berries', 'nb_chef', 'nb_scarf', 'nb_painter', 'nb_mail', 'nb_dog', 'nb_plaid'];
  var BOIL = 1.5, RINGS = 3, POT = 3, BASKET = 4;


  function keepOf(n){ return n < 1 ? 1e9 : n <= 3 ? 10 : n <= 11 ? 8 : 6.5; }


  var KCOL = ['#f3dc94', '#b4bede', '#f3bf9b'], KNAME = {en:['Sesame', 'Poppy', 'Everything'], fr:['Sésame', 'Pavot', 'Tout garni']};
  function kname(k){ var L = KNAME[C.save.lang] || KNAME.en; return L[k]; }



  var TOPS = 3, TNAME = {en:['', 'Cream cheese', 'Smoked salmon'], fr:['', 'Fromage à la crème', 'Saumon fumé']};
  function tname(t){ var L = TNAME[C.save.lang] || TNAME.en; return L[t]; }
  function kindOf(code){ return code % 3; }
  function topOf(code){ return Math.floor(code/3); }
  function img(n){ return C.uiImg(n); }
  function preload(){ C.nbSad(PEOPLE).forEach(img); ['bk_fire', 'bk_rack', 'bk_box', 'bk_boxfull', 'bk_tray', 'pill_cream', 'pill_orange', 'pill_white', 'bk_bg', 'bk_bg_summer', 'bk_bg_fall', 'bk_bg_night', 'bk_dough', 'bk_ring', 'bk_boiled', 'bk_burnt', 'bk_board', 'bk_pot', 'bk_basket_art', 'bk_basket_empty', 'bk_bag', 'bk_tub_cream', 'bk_tub_salmon', 'bk_half_cream', 'bk_half_salmon', 'bk_frozen', 'bk_flour', 'bk_flourspill', 'bk_tubempty', 'bk_crate', 'pw_mitt', 'pw_coffee'].concat(RAW, BAKED, TRAYS).forEach(img); }
  function preloadMenu(m){ m.k.forEach(function(i){ img(KIND[i].raw); img(KIND[i].baked); img(KIND[i].tray); }); m.t.forEach(function(i){ img(TOP[i].tub); img(TOP[i].half); }); }

  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }
  function mulberry32(a){
    return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
  }
  function params(n){
    return {n:n, orders:n < 1 ? 2 : Math.min(12, 4 + Math.floor(n/2)), kinds:n < 1 ? 1 : n <= 4 ? 2 : 3,
            most:n <= 3 ? 1 : n <= 8 ? 2 : 3, counter:n <= 2 ? 1 : n <= 8 ? 2 : 3,
            patience:n < 1 ? 70 : Math.max(26, 44 - n), bake:3.5, burn:n <= 5 ? 6 : n <= 11 ? 5 : 4.2, oven:n <= 4 ? 3 : 4,
            tops:n <= 2 ? 0 : n <= 10 ? 1 : 2, frozen:0, refreeze:0, flour:0, seeds:0, crate:0};
  }




  var BK_NEW = {frozen:2, flour:6, seeds:9, crate:17, box:5, fire:12, phone:22, rack:11}, COOL = 4.5, BK_PW = {pin:4, mitt:8, coffee:14};


  function pieces(P, n){
    var fresh = Object.keys(BK_NEW).some(function(k){ return BK_NEW[k] === n; }), soon = function(k){ return !fresh && n > BK_NEW[k] && n <= BK_NEW[k] + 3; };  
    if(n >= BK_NEW.fire){ var rf = C.pieceRng(n*4801 + 61); if(n < BK_NEW.fire + 4 || rf() < 0.55) P.fire = n < 78 ? 27 : 22; }
    if(n >= BK_NEW.phone){ var rp = C.pieceRng(n*5557 + 83); if(n < BK_NEW.phone + 3 || rp() < 0.6) P.phone = n < 40 ? 1 : 2; if(n === BK_NEW.phone) P.fire = 0; }
    var r = C.pieceRng(n*7919 + 5), r1 = r(), r2 = r(), r3 = r(), r4 = r();
    if(n === BK_NEW.frozen || soon('frozen') || (n > BK_NEW.frozen && r1 < 0.55)){ P.frozen = n < 20 ? 2 : 3; P.refreeze = n >= 34 ? 1 : 0; }
    if(n === BK_NEW.flour || soon('flour') || (n > BK_NEW.flour && r2 < 0.5)) P.flour = Math.max(11, 22 - Math.floor((n - BK_NEW.flour)/8));
    if(n === BK_NEW.seeds || soon('seeds') || (n > BK_NEW.seeds && r3 < 0.5)) P.seeds = n < 40 ? 4 : 3;
    if(n >= BK_NEW.box){ var rb = C.pieceRng(n*6007 + 29); if(n < BK_NEW.box + 3 || rb() < 0.6) P.box = n >= 40 ? 2 : 1; }
    if((n === BK_NEW.crate || soon('crate') || (n > BK_NEW.crate && r4 < 0.45)) && P.oven >= 4) P.crate = n < 50 ? 2 : 3;


    if(n === BK_NEW.rack || (!fresh && n > BK_NEW.rack && n <= BK_NEW.rack + 2) || (!fresh && n > BK_NEW.rack + 2 && C.pieceRng(n*6761 + 41)() < .45)){ P.rack = 1; P.box = 0; if(n <= BK_NEW.rack + 1){ P.fire = 0; P.seeds = 0; P.crate = 0; P.flour = 0; } }
    return P;
  }
  function generate(n, o){
    var P = pieces(params(n), n), rng = mulberry32((o && o.seed != null ? o.seed : n*6151) + 9), orders = [], used = [];
    for(var i = 0; i < P.orders; i++){
      var cnt = 1 + Math.floor(rng()*P.most), want = [];
      if(i === 0) cnt = 1;
      for(var j = 0; j < cnt; j++){
        var code = Math.floor(rng()*P.kinds);
        if(P.tops && rng() < 0.55) code += 3*(1 + Math.floor(rng()*P.tops));
        want.push(code);
      }
      if(P.tops && i === 1 && !want.some(function(c2){ return c2 >= 3; })) want[0] = want[0] % 3 + 3;
      want.sort();
      var who; do { who = PEOPLE[Math.floor(rng()*PEOPLE.length)]; } while(used.indexOf(who) >= 0 && used.length < 8);
      used.push(who); if(used.length > 6) used.shift();
      orders.push({who:who, want:want});
    }
    if(P.box){
      var bx = mulberry32(n*3571 + 13), at = 1 + Math.floor(bx()*2);
      for(var q = 0; q < P.box && at < orders.length; q++, at += 3 + Math.floor(bx()*2)){
        var a = Math.floor(bx()*P.kinds), b2 = (a + 1 + Math.floor(bx()*(P.kinds - 1))) % P.kinds, c3 = 3 - a - b2, mixes = [[a, a, a, b2, b2, b2], [a, a, b2, b2, c3, c3], [a, a, a, b2, b2, c3], [a, a, a, a, b2, b2]];
        orders[at].want = mixes[Math.floor(bx()*mixes.length)].slice().sort(); orders[at].box = 1;
      }
    }
    return {P:P, orders:orders, menu:menuFor(n)};
  }

  function create(level, n, api){
    preload();
    var P = level.P;

    var MENU = level.menu || {k:[0, 1, 2], t:[1, 2]}; preloadMenu(MENU);
    var RAW = MENU.k.map(function(i){ return KIND[i].raw; }), BAKED = MENU.k.map(function(i){ return KIND[i].baked; }), TRAYS = MENU.k.map(function(i){ return KIND[i].tray; }), KCOL = MENU.k.map(function(i){ return KIND[i].col; });
    var FR = C.save.lang === 'fr', TOPS_ON = [null].concat(MENU.t.map(function(i){ return TOP[i]; }));
    function kname(k){ var q = KIND[MENU.k[k]]; return FR ? q.fr : q.en; }
    function tname(t){ var q = TOPS_ON[t]; return q ? (FR ? q.fr : q.en) : ''; }
    var S = {rings:0, pot:[], oven:[], basket:[], counter:[], orders:level.orders.map(function(o){ return {who:o.who, want:o.want.slice(), box:o.box || 0, got:[], t:0, state:'wait', hop:0, mood:0, x:0}; }),
      next:0, arriveT:0.6, fly:[], parts:[], floats:[], time:0, over:false, winT:-1, mistakes:0, served:0, earned:0, sel:-1, bsel:-1, drag:null,
      hint:null, hintT:0, tut:api.firstTime ? 1 : 0, doughHop:0, msg:null, intro:0, embers:[], flour:[], wisp:[{dx:-0.15, ph:0}, {dx:0.05, ph:0.33}, {dx:0.2, ph:0.66}],
      ice:P.frozen || 0, iceHop:0, cover:-1, coverT:P.flour ? 7 : 0, coverIn:0, seedsLeft:[P.seeds, P.seeds, P.seeds], refill:[0, 0, 0],
      crate:P.crate ? {i:(P.oven || 4) - 1, taps:P.crate, shake:0} : null, crateGone:null, mittT:0, refroze:0, fire:1, logHop:0, logs:[], phone:P.phone ? {left:P.phone, ring:0, wait:10, hop:0} : null};
    for(var i = 0; i < POT; i++) S.pot.push(null);
    for(i = 0; i < P.oven; i++) S.oven.push(null);
    S.hotT = [];
    for(i = 0; i < P.counter; i++) S.counter.push(-1);
    var G = null, inst = {status:'play', result:null, lose:null, tip:null, boosters:['hint'].concat(C.pw.open(n, BK_PW)), subtitle:null, showHud:true, clayLight:true};
    if(MENU.fresh && !api.firstTime) inst.tip = C.t('bkNew') + ' ' + (MENU.fresh.k != null ? kname(MENU.fresh.k) : tname(MENU.fresh.t)) + '.';
    var KEEP = keepOf(n);

    (function(){ var said = false;
      if(KEEP < 1e8) said = C.newTip(inst, api, 'bk_soft', 'newBkSoft');
      [['frozen', 'newBkFrozen'], ['flour', 'newBkFlour'], ['seeds', 'newBkSeeds'], ['crate', 'newBkCrate'], ['box', 'newBkBox'], ['rack', 'newBkRack'], ['fire', 'newBkFire'], ['phone', 'newBkPhone']].forEach(function(q){ if(!said && P[q[0]]) said = C.newTip(inst, api, 'bk_' + q[0], q[1]); });
      [['pin', 'newPwPin'], ['mitt', 'newPwMitt'], ['coffee', 'newPwCoffee']].forEach(function(q){ if(!said && n >= BK_PW[q[0]]) said = C.newTip(inst, api, 'pw_' + q[0], q[1]); });
    })();
    function freeOven(){ for(var i = 0; i < S.oven.length; i++) if(S.oven[i] === null && !(S.crate && S.crate.i === i)) return i; return -1; }
    function flour(p){ for(var i = 0; i < 10; i++){ var a = Math.random()*6.283, v = 20 + Math.random()*50;
      S.flour.push({x:p.x + Math.cos(a)*G.B*0.3, y:p.y + Math.sin(a)*G.B*0.2, vx:Math.cos(a)*v, vy:Math.sin(a)*v*0.6 - 10, r:3 + Math.random()*4, t:0, T:0.5 + Math.random()*0.4}); } }
    function who(oi){ var im = img(S.orders[oi].who); return im ? S.orders[oi].who : PEOPLE[oi % 12]; }


    function layoutG(g){
      G = g; var W = G.W, H = G.H;
      G.top = Math.min(104, H*0.13); G.bot = 96; G.top += C.cutTop || 0;
      G.bs = Math.max(W/1080, H/1920); G.bx = (W - 1080*G.bs)/2; G.by = (H - 1920*G.bs)/2;
      G.B = Math.min(58, W*0.14);
      G.ledge = G.by + 0.292*1920*G.bs;
      G.cardH = 84; G.cardY = H - G.bot - G.cardH - 4;
      var top = G.ledge + G.B*0.6, bot = G.cardY - 8, row = (bot - top)/3;
      G.trayY = top + row*0.5; G.potY = top + row*1.5; G.boardY = top + row*2.5; G.row = row;
      G.trW = Math.min((W - 40)/3, 120); G.trH = G.trW*245/360; fitTrays();
      G.potW = Math.min(W*0.42, 170, row*1.15*360/300); G.potH = G.potW*300/360; G.potX = W*0.28;
      G.bkW = Math.min(W*0.34, 130, row*1.1*300/238); G.bkH = G.bkW*238/300; G.bkX = W*0.76;
      G.bdW = Math.min(W - 30, 330, row*1.05*400/249); G.bdH = G.bdW*249/400; G.bdX = W/2;
      if(P.tops){ G.bdW = Math.min(G.bdW, W*0.6); G.bdH = G.bdW*249/400; G.bdX = 10 + G.bdW/2; }
      G.tubR = Math.min(G.B*0.8, (W - G.bdW - 20)*0.42, row*(P.tops > 1 ? 0.27 : 0.36));
      G.stepY = 9 + (C.cutTop || 0);
    }
    function tubPos(t){
      var x = G.W - 10 - G.tubR*1.25;
      if(P.tops < 2) return {x:x, y:G.boardY};
      return {x:x, y:G.boardY - G.tubR*0.55 + (t === 1 ? -1 : 1)*G.tubR*1.25};
    }
    function ovenSlot(i){ var w = Math.min(G.W*0.66, 290), x0 = (G.W - w)/2; return {x:x0 + w*(i + 0.5)/P.oven, y:G.ledge - G.B*0.18}; }


    function fitTrays(bn){ if(!G) return; var W = G.W, x0 = 0, x1 = W; if((bn || (BK_BGS ? bgName() : '')) === 'bk_bg'){ x0 = Math.max(0, G.bx + 205*G.bs); x1 = Math.min(W, G.bx + 842*G.bs); }
      G.trX0 = x0; G.trX1 = x1; G.trW = x1 - x0 < W - 1 ? Math.max(84, Math.min(120, (x1 - x0 - 20)/3)) : Math.min((W - 40)/3, 120); G.trH = G.trW*245/360; }
    function trayPos(k){ var W = G.W, x0 = G.trX0 || 0, x1 = G.trX1 || W, gap, st; if(x1 - x0 < W - 1){ gap = Math.max(6, (x1 - x0 - 3*G.trW)/2); st = (x0 + x1)/2 - (3*G.trW + 2*gap)/2; } else { gap = (W - 3*G.trW)/4; st = gap; } return {x:st + G.trW/2 + k*(G.trW + gap), y:G.trayY}; }
    function potSlot(i){ return {x:G.potX + (i - 1)*G.potW*0.27, y:G.potY - G.potH*0.22 + (i === 1 ? -G.B*0.12 : 0)}; }
    function basketSlot(i){ return {x:G.bkX + (i % 2 - 0.5)*G.bkW*0.34, y:G.potY - G.bkH*0.12 + (i < 2 ? 0 : -G.B*0.28)}; }
    function doughPos(){ return {x:G.bdX - G.bdW*0.3, y:G.boardY - G.bdH*0.04}; }
    function ringSlot(i){ return {x:G.bdX + G.bdW*(-0.02 + i*0.19), y:G.boardY - G.bdH*0.04}; }
    function cardRect(s){ var gap = 8, w = (G.W - 16 - gap*(S.counter.length - 1))/S.counter.length;
      w = Math.min(w, 170); var x0 = (G.W - (w*S.counter.length + gap*(S.counter.length - 1)))/2;
      return {x:x0 + s*(w + gap), y:G.cardY, w:w, h:G.cardH}; }
    function hit(p, x, y, r){ return Math.hypot(p.x - x, p.y - y) <= r; }


    function coolDown(dt){ for(var j = 0; j < S.hotT.length; j++) if(S.hotT[j] > 0){ S.hotT[j] -= dt; if(S.hotT[j] <= 0 && P.rack){ S.hotT[j] = 0; sound('ding', .28, 1.25); C.haptic(5); } } if(S.hotHop && (S.hotHop.t -= dt) <= 0) S.hotHop = null; }
    function needs(){
      var need = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      S.counter.forEach(function(oi){ if(oi < 0) return; var o = S.orders[oi]; o.want.forEach(function(k){ need[k]++; }); o.got.forEach(function(k){ need[k]--; }); });
      S.fly.forEach(function(f){ if(f.to === 'card') need[f.k]--; });
      return need;
    }
    function needKind(need, k){ return need[k] + need[k + 3] + need[k + 6]; }
    function spreadFor(need, k){ for(var t = 1; t < TOPS; t++) if(need[k + 3*t] > 0) return t; return 0; }
    function dough(){
      if(S.ice > 0){ say('bkFrozen'); return false; }
      if(S.rings >= RINGS){ say('bkBoardFull'); return false; }
      S.rings++; S.doughHop = 0.25; sound('dough', .6, 1, C.sfx.liftTone); C.haptic(5); flour(doughPos()); step(1); return true;
    }
    function boil(at){
      var free = S.pot.indexOf(null);
      if(!S.rings) return false;
      if(free < 0){ say('bkPotFull'); return false; }
      S.rings--; var from = at || ringSlot(S.rings);
      S.fly.push({img:'bk_ring', x0:from.x, y0:from.y, tx:potSlot(free).x, ty:potSlot(free).y, t:0, T:0.25, to:'pot', slot:free});
      S.pot[free] = {t:-0.25}; sound('clay_pick', .45, 1.1, C.sfx.liftTone); setTimeout(function(){ sound('splash', .6); }, 230); step(2); return true;
    }
    function seed(p, k){
      var b = S.pot[p]; if(!b || b.t < BOIL) return false;
      if(S.cover === k){ say('bkFloured'); return false; }
      if(P.seeds && S.seedsLeft[k] <= 0){ say('bkNoSeeds'); return false; }
      var free = freeOven();
      if(free < 0){ say(S.crate ? 'bkCrateWay' : 'bkOvenFull'); return false; }
      if(P.seeds) S.seedsLeft[k]--;
      S.pot[p] = null; S.sel = -1;
      var tp = trayPos(k), os = ovenSlot(free);
      S.fly.push({img:RAW[k], x0:tp.x, y0:tp.y, tx:os.x, ty:os.y, t:-0.15, T:0.35, to:'oven', slot:free, dip:{x:potSlot(p).x, y:potSlot(p).y}});
      S.oven[free] = {k:k, t:-0.5};
      sound('seeds', .7, 1, C.sfx.dropTone); setTimeout(function(){ sound('oven_in', .55); }, 300); C.haptic(6); step(3); return true;
    }

    function ovenTo(i, to){
      var b = S.oven[i]; if(!b || b.t < P.bake || b.t >= P.bake + P.burn) return false;
      var k = b.k, os = ovenSlot(i);
      if(to.tub != null){
        var code = k + 3*to.tub, s3 = P.rack ? -1 : cardFor(code), tp = tubPos(to.tub);
        if(s3 < 0 && S.basket.length >= BASKET){ say(P.rack ? 'bkRackFull' : 'bkNoSpread'); return false; }
        S.oven[i] = null; tubHop[to.tub] = 0.3; if(!C.save.seenTwist.bk_spread){ C.save.seenTwist.bk_spread = 1; C.persist(); }
        sound('dough', .45, 1.35, C.sfx.dropTone); C.haptic(6);
        float(tp.x, tp.y - G.tubR*1.2, tname(to.tub), '#fffaf0', 14);
        if(s3 >= 0){ var cr3 = cardRect(s3);
          S.fly.push({img:BAKED[k], k:code, x0:tp.x, y0:tp.y - G.tubR*0.3, tx:cr3.x + cr3.w*0.68, ty:cr3.y + cr3.h*0.45, t:-0.18, T:0.35, to:'card', slot:s3, oi:S.counter[s3]}); }
        else { var bs3 = basketSlot(S.basket.length); S.basket.push(code); S.hotT.push(COOL + .35);
          S.fly.push({img:BAKED[k], k:code, x0:tp.x, y0:tp.y - G.tubR*0.3, tx:bs3.x, ty:bs3.y, t:-0.18, T:0.35, to:'basket'}); }
        step(5); return true;
      }
      if(to.card != null && !P.rack){
        var s = to.card, oi = S.counter[s], o = oi >= 0 ? S.orders[oi] : null;
        var want = o ? o.want.filter(function(x){ return x === k; }).length : 0;
        var got = o ? o.got.filter(function(x){ return x === k; }).length + S.fly.filter(function(f){ return f.to === 'card' && f.slot === s && f.k === k; }).length : 0;
        if(o && o.state === 'here' && want <= got && o.want.some(function(x){ return x % 3 === k && x >= 3; })){ say('bkSpreadFirst'); spreadHint(i); return false; }
        if(!o || o.state !== 'here' || want <= got){ say('bkNotThis'); return false; }
        var cr = cardRect(s); S.oven[i] = null;
        S.fly.push({img:BAKED[k], k:k, x0:to.x, y0:to.y, tx:cr.x + cr.w*0.68, ty:cr.y + cr.h*0.45, t:0, T:0.25, to:'card', slot:s, oi:oi});
        sound('clay_pick', .5, 1.2, C.sfx.liftTone); C.haptic(6); step(4); return true;
      }
      if(S.basket.length >= BASKET){ say(P.rack ? 'bkRackFull' : 'bkBasketFull'); return false; }
      S.oven[i] = null; var bs = basketSlot(S.basket.length); S.basket.push(k); S.hotT.push(COOL + .35);
      S.fly.push({img:BAKED[k], k:k, x0:to.x, y0:to.y, tx:bs.x, ty:bs.y, t:0, T:0.25, to:'basket'});
      sound('clay_pick', .5, 1.2, C.sfx.liftTone); step(4); return true;
    }
    function ovenTap(i){
      var b = S.oven[i]; if(!b || b.t < P.bake) return false;
      var os = ovenSlot(i);
      if(b.t >= P.bake + P.burn){
        S.oven[i] = null; puff(os.x, os.y, '#5a4a40'); sound('bin', .6, 1, C.sfx.bumpTone); return true;
      }
      var k = b.k, need = needs();
      if(P.rack) S.basket.forEach(function(q){ need[q]--; });
      if(need[k] <= 0 && spreadFor(need, k)){ say('bkSpreadFirst'); spreadHint(i); return false; }
      if(need[k] > 0 && !P.rack){
        var s = cardFor(k); var cr = cardRect(s), oi = S.counter[s];
        S.oven[i] = null;
        S.fly.push({img:BAKED[k], k:k, x0:os.x, y0:os.y, tx:cr.x + cr.w*0.68, ty:cr.y + cr.h*0.45, t:0, T:0.4, to:'card', slot:s, oi:oi});
        sound('clay_pick', .5, 1.2, C.sfx.liftTone); C.haptic(6); step(4); return true;
      }
      if(S.basket.length >= BASKET){ say(P.rack ? 'bkRackFull' : 'bkBasketFull'); return false; }
      S.oven[i] = null;
      var bs = basketSlot(S.basket.length); S.basket.push(k); S.hotT.push(COOL + .35);
      S.fly.push({img:BAKED[k], k:k, x0:os.x, y0:os.y, tx:bs.x, ty:bs.y, t:0, T:0.35, to:'basket'});
      sound('clay_pick', .5, 1.2, C.sfx.liftTone); step(4); return true;
    }

    function iceBits(p, n2){ for(var i = 0; i < n2; i++){ var a = Math.random()*6.283, v = 50 + Math.random()*90;
      S.parts.push({x:p.x, y:p.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 70, g:380, rot:Math.random()*6, vr:(Math.random() - .5)*14, life:0, T:.55 + Math.random()*.3, c:Math.random() < .5 ? '#dff1fb' : '#a9d6ee'}); } }
    function thaw(){
      if(S.ice <= 0) return false;
      S.ice--; S.iceHop = 0.25; var p = doughPos(); iceBits(p, 7); C.haptic(8);
      sound('clay_pick', .6, 0.7, C.sfx.bumpTone); if(C.snd) C.snd('squeak*', .28);
      if(S.ice <= 0){ iceBits(p, 14); float(p.x, p.y - G.B*0.8, C.t('bkThawed'), '#e8f6ff', 17); sound('splash', .4, 1.4); if(C.snd) C.snd('ice_snap', .5); C.fx.burst(p.x, p.y, 5, 'stars'); }
      S.hint = null; S.hintT = 0; return true;
    }
    function clearFlour(){
      if(S.cover < 0) return false; var tp = trayPos(S.cover); flour(tp); flour({x:tp.x + G.trW*0.2, y:tp.y});
      S.cover = -1; S.coverT = P.flour; sound('dough', .5, 1.5, C.sfx.liftTone); C.haptic(6); float(tp.x, tp.y - G.trH*0.6, C.t('bkCleared'), '#fffaf0', 14);
      S.hint = null; S.hintT = 0; return true;
    }
    function refillTray(k){
      if(!P.seeds || S.seedsLeft[k] > 0 || S.refill[k] > 0) return false;
      S.refill[k] = 1.1; sound('basket', .55, 0.9, C.sfx.liftTone); C.haptic(6); S.hint = null; S.hintT = 0; return true;
    }

    function shelfY(){ return Math.max(74 + (C.cutTop || 0) + G.B*0.56, G.ledge - G.B*1.92); }
    function logPos(){ return {x:G.W - Math.max(G.B*0.78, G.W*0.125), y:shelfY()}; }
    function phonePos(){ return {x:Math.max(G.B*0.78, G.W*0.125), y:shelfY()}; }
    function lowFire(){ return !!P.fire && S.fire < 0.32; }
    function feed(){
      if(!P.fire) return false; var p = logPos(), F2 = fire(); S.logHop = 0.3; C.haptic(10); sound('pack', .5, 0.75, C.sfx.dropTone);
      S.logs.push({x0:p.x, y0:p.y, x1:G.bx + F2.mx*G.bs, y1:G.by + F2.fb*G.bs, t:0}); S.hint = null; S.hintT = 0; return true;
    }
    function answer(){
      var ph = S.phone; if(!ph || !(ph.ring > 0)) return false; ph.ring = 0; ph.left--; ph.wait = 16; ph.hop = 0.35; var p = phonePos(), r = mulberry32(n*911 + ph.left*37 + 5), want = [], q; for(q = 0; q < 2 + Math.floor(r()*2); q++) want.push(Math.floor(r()*P.kinds)); want.sort();
      S.orders.splice(S.next, 0, {who:'nb_mail', want:want, box:0, bag:1, got:[], t:0, state:'wait', hop:0, mood:0, x:0}); sound('clay_pick', .6, 0.9, C.sfx.liftTone); C.haptic([8, 20, 8]);
      float(G.W/2, p.y - G.B*0.2, C.t('bkPhoneYes'), '#fffaf0', 17); C.fx.burst(p.x, p.y, 5, 'stars'); S.hint = null; S.hintT = 0; return true;
    }
    function crateTap(){
      if(!S.crate) return false; S.crate.taps--; S.crate.shake = 0.3; C.haptic(10);
      var p = ovenSlot(S.crate.i); puff(p.x, p.y + G.B*0.2, 'rgba(160,120,80,.5)', 5); sound('pack', .6, 0.8, C.sfx.bumpTone);
      if(S.crate.taps <= 0){ S.crateGone = {x:p.x, y:p.y, t:0}; S.crate = null; float(p.x, p.y - G.B*0.7, C.t('bkCleared'), '#fffaf0', 15); sound('basket', .5, 1.1); }
      S.hint = null; S.hintT = 0; return true;
    }
    function pin(){
      if(S.over || (S.rings >= RINGS && !S.ice)) return false;
      if(!C.pw.pay(api, 'pin')) return false;
      var p = doughPos(); if(S.ice){ S.ice = 0; iceBits(p, 16); }
      S.rings = RINGS; S.doughHop = 0.25; flour(p); flour(ringSlot(1)); sound('dough', .7, 0.9, C.sfx.liftTone); C.haptic([8, 20, 8]);
      float(p.x, p.y - G.B*0.9, C.t('bkPinDone'), '#fffaf0', 17); C.fx.burst(p.x, p.y, 6, 'mix'); return true;
    }
    function mitt(){
      if(S.over || S.mittT > 0) return false;
      if(!C.pw.pay(api, 'mitt')) return false;
      S.mittT = 12; S.oven.forEach(function(b){ if(b && b.t >= P.bake && b.t < P.bake + P.burn) b.t = P.bake + 0.01; });
      sound('oven_in', .6, 1.2); C.haptic(10); float(G.W/2, G.ledge - G.B*1.1, C.t('bkMittOn'), '#e8f6ff', 17); return true;
    }
    function coffee(){
      var here = S.counter.filter(function(oi){ return oi >= 0 && S.orders[oi].state === 'here'; });
      if(S.over || !here.length) return false;
      if(!C.pw.pay(api, 'coffee')) return false;
      here.forEach(function(oi){ var o = S.orders[oi]; o.t = 0; o.hop = 0.35; o.cup = 1.6; });
      sound('pack', .5, 1.3, C.sfx.dropTone); C.haptic(8); float(G.W/2, G.cardY - 20, C.t('bkCoffeeOn'), '#f6e08f', 17); return true;
    }
    function cardFor(k){
      var best = -1, bt = -1;
      S.counter.forEach(function(oi, s){ if(oi < 0) return; var o = S.orders[oi];
        var want = o.want.filter(function(x){ return x === k; }).length, got = o.got.filter(function(x){ return x === k; }).length + S.fly.filter(function(f){ return f.to === 'card' && f.slot === s && f.k === k; }).length;
        if(want > got && o.t > bt){ bt = o.t; best = s; } });
      return best;
    }


    function wantsLeft(s, k){ var oi = S.counter[s]; if(oi == null || oi < 0) return 0; var o = S.orders[oi]; if(!o || o.state !== 'here') return 0;
      return o.want.filter(function(x){ return x === k; }).length - o.got.filter(function(x){ return x === k; }).length
        - S.fly.filter(function(f){ return f.to === 'card' && f.slot === s && f.k === k; }).length; }
    function whoWants(k){ var out = []; S.counter.forEach(function(oi, s){ if(wantsLeft(s, k) > 0) out.push(s); }); return out; }
    function serveBasket(j, s){
      var k = S.basket[j]; if(k == null || wantsLeft(s, k) <= 0){ say('bkNotTheirs'); return false; }
      if(P.rack && S.hotT[j] > 0){ say('bkHot'); S.hotHop = {j:j, t:.3}; return false; }
      var bp = basketSlot(j), cr = cardRect(s); S.basket.splice(j, 1); S.hotT.splice(j, 1); S.bsel = -1;
      S.fly.push({img:BAKED[k % 3], k:k, x0:bp.x, y0:bp.y, tx:cr.x + cr.w*0.68, ty:cr.y + cr.h*0.45, t:0, T:0.32, to:'card', slot:s, oi:S.counter[s]});
      sound('clay_pick', .45, 1.2, C.sfx.liftTone); C.haptic(8); S.hint = null; S.hintT = 0; return true;
    }
    function cardAt(x, y){ var c2 = -1; S.counter.forEach(function(oi, s2){ if(oi < 0) return; var cr = cardRect(s2); if(x >= cr.x && x <= cr.x + cr.w && y >= cr.y - 10 && y <= cr.y + cr.h + 10) c2 = s2; }); return c2; }
    function fromBasket(){
      for(var j = 0; j < S.basket.length; j++){
        var k = S.basket[j], s = cardFor(k); if(s < 0) continue;
        var bp = basketSlot(j), cr = cardRect(s);
        S.basket.splice(j, 1); S.hotT.splice(j, 1); j--;
        S.fly.push({img:BAKED[k % 3], k:k, x0:bp.x, y0:bp.y, tx:cr.x + cr.w*0.68, ty:cr.y + cr.h*0.45, t:-0.2, T:0.4, to:'card', slot:s, oi:S.counter[s]});
      }
    }
    function deliver(f){
      var o = S.orders[f.oi]; if(!o || o.state !== 'here') return;
      o.got.push(f.k); o.hop = 0.35; sound('pack', .45, 1.3, C.sfx.dropTone);
      if(o.got.length >= o.want.length){
        o.state = 'leaving'; o.leaveT = 0; o.mood = 1;
        var cr = cardRect(f.slot); var pay = o.box ? 14 : o.bag ? 12 : 6; api.coins(pay); S.earned += pay; S.served++;
        float(cr.x + cr.w/2, cr.y - 8, '+' + pay, '#f6e08f', 20); burst(cr.x + cr.w/2, cr.y + cr.h/2, '#f6e08f', 12); sound('register', .6, 1, C.sfx.clear); C.haptic([10, 20, 10]);
        if(api.stat) api.stat('serve');
        var nowY = S.time; if(S.served % 3 === 0 || nowY - (S.lastServe == null ? -9 : S.lastServe) < 3.5) C.fx.praise('yum', cr.x + cr.w/2, cr.y - 34, {w:Math.min(150, G.W*0.36)});
        S.lastServe = nowY;
      }
    }
    function step(k){ if(S.tut && S.tut === k) S.tut = k + 1; if(S.tut > 4) S.tut = 0; S.hint = null; S.hintT = 0; if(n <= 3 || S.tut) cheer(k); }
    var tubHop = [0, 0, 0];
    function spreadHint(i){ var need = needs(), b = S.oven[i]; if(!b) return; var t = spreadFor(need, b.k); if(t){ S.hint = {a:'top', i:i, t:t}; S.hintT = 3; } }

    function cheer(k){
      var key = ['', 'bkDidRoll', 'bkDidBoil', 'bkDidSeed', 'bkDidServe', 'bkDidSpread'][k]; if(!key) return;
      var p = k === 1 ? doughPos() : k === 2 ? {x:G.potX, y:G.potY - G.potH*0.4} : k === 3 ? {x:G.W/2, y:G.trayY - G.trH*0.5} : {x:G.W/2, y:G.cardY - 20};
      float(p.x, p.y - 10, C.t(key), '#fffaf0', 15);
    }
    function say(key){ S.msg = {text:C.t(key), t:1.8}; C.sfx.bumpTone(); }


    function what(x, y){
      if(S.crate && hit(ovenSlot(S.crate.i), x, y, G.B*0.7)) return {a:'crate'};
      if(P.fire && hit(logPos(), x, y, G.B*0.72)) return {a:'logs'}; if(S.phone && hit(phonePos(), x, y, G.B*0.72)) return {a:'phone'};
      for(var i = 0; i < S.oven.length; i++) if(S.oven[i] && hit(ovenSlot(i), x, y, G.B*0.62)) return {a:'oven', i:i};
      for(i = 0; i < POT; i++) if(S.pot[i] && hit(potSlot(i), x, y, G.B*0.6)) return {a:'pot', i:i};
      for(i = 0; i < 3 && i < P.kinds; i++){ var tp = trayPos(i); if(Math.abs(x - tp.x) < G.trW/2 && Math.abs(y - tp.y) < G.trH/2) return {a:'tray', k:i}; }
      for(i = 1; i <= P.tops; i++) if(hit(tubPos(i), x, y, G.tubR*1.15)) return {a:'tub', t:i};
      var bj = -1, bd = G.B*(P.rack ? .62 : .5); for(i = S.basket.length - 1; i >= 0; i--){ var bq = basketSlot(i), bdd = Math.hypot(bq.x - x, bq.y - y); if(bdd <= bd){ bd = bdd; bj = i; } } if(bj >= 0) return {a:'bk', j:bj}; 
      if(S.basket.length && Math.abs(x - G.bkX) < G.bkW*0.5 && Math.abs(y - G.potY) < G.bkH*0.5) return {a:'bk', j:S.basket.length - 1};


      var dq = doughPos(), dd = Math.hypot(dq.x - x, dq.y - y), rd = 1e9;
      for(i = 0; i < S.rings; i++){ var rq = ringSlot(i); rd = Math.min(rd, Math.hypot(rq.x - x, rq.y - y)); }
      if(rd <= G.B*0.8 && rd < dd*1.25) return {a:'ring'};
      if(dd <= G.B*0.85) return {a:'dough'};
      if(Math.abs(x - G.potX) < G.potW/2 && Math.abs(y - G.potY) < G.potH/2) return {a:'potBody'};
      if(Math.abs(x - G.bdX) < G.bdW/2 && Math.abs(y - G.boardY) < G.bdH/2) return {a:'board'};
      return null;
    }
    function pointer(kind, x, y){
      if(S.over) return;
      if(kind === 'down'){
        var w = what(x, y), ob = w && w.a === 'oven' ? S.oven[w.i] : null;
        S.drag = null;
        var done = w && (w.a === 'crate' ? crateTap()
          : w.a === 'logs' ? feed() : w.a === 'phone' ? (answer() || true)
          : (w.a === 'dough' || (w.a === 'board' && !S.rings)) && S.ice > 0 ? thaw()
          : w.a === 'tray' && S.cover === w.k ? clearFlour()
          : w.a === 'tray' && P.seeds && S.seedsLeft[w.k] <= 0 ? (refillTray(w.k) || true) : false);
        if(done){ S.downAt = null; api.refresh(); return; }
        if(w && w.a === 'pot' && S.pot[w.i] && S.pot[w.i].t >= BOIL) S.drag = {kind:'boiled', i:w.i, sx:x, sy:y, x:x, y:y, moved:false};
        else if(w && w.a === 'ring' && S.rings > 0) S.drag = {kind:'ring', sx:x, sy:y, x:x, y:y, moved:false};
        else if(ob && ob.t >= P.bake && ob.t < P.bake + P.burn) S.drag = {kind:'baked', i:w.i, k:ob.k, sx:x, sy:y, x:x, y:y, moved:false};


        else if(w && (w.a === 'dough' || (w.a === 'board' && !S.rings))){ S.press = {t:0, x:x, y:y, made:0}; sound('dough', .25, 1.3); }
        else if(w && w.a === 'tub') S.drag = {kind:'tub', t:w.t, sx:x, sy:y, x:x, y:y, moved:false};
        else if(w && w.a === 'tray') S.drag = {kind:'tray', k:w.k, sx:x, sy:y, x:x, y:y, moved:false};
        else if(w && w.a === 'bk') S.drag = {kind:'bk', j:w.j, k:S.basket[w.j], sx:x, sy:y, x:x, y:y, moved:false};
        S.downAt = w; return;
      }
      if(kind === 'move'){ if(S.drag){ S.drag.x = x; S.drag.y = y; if(Math.hypot(x - S.drag.sx, y - S.drag.sy) > 12) S.drag.moved = true; }
        if(S.press){ var pm = Math.hypot(x - S.press.x, y - S.press.y);
          if(pm > 12 && S.rings > 0){ S.press = null; S.downAt = null; S.drag = {kind:'ring', sx:x, sy:y, x:x, y:y, moved:true}; sound('clay_pick', .45, 1.1, C.sfx.liftTone); }
          else if(pm > 40) S.press = null; }
        return; }
      if(kind !== 'up') return;
      var pr = S.press; S.press = null;
      if(pr){ S.downAt = null; if(!pr.made) say('bkHold'); api.refresh(); return; }
      var d = S.drag; S.drag = null;
      if(d && d.kind === 'ring' && S.rings > 0 && (d.moved || d.fresh)){
        var tr = what(x, y);
        if(d.moved && (tr && (tr.a === 'potBody' || tr.a === 'pot') || (Math.abs(x - G.potX) < G.potW*0.6 && Math.abs(y - G.potY) < G.potH*0.7)) && S.pot.indexOf(null) >= 0) boil({x:x, y:y - 10});
        else if(d.moved && !d.fresh && hit(doughPos(), x, y, G.B*0.7) && S.ice <= 0){ S.rings--; S.doughHop = 0.25; sound('dough', .5, 0.85, C.sfx.dropTone); C.haptic(5); }
        else { if(tr && (tr.a === 'potBody' || tr.a === 'pot')) say('bkPotFull'); S.lay = {x:x, y:y - 10, t:0}; }
        S.downAt = null; api.refresh(); return;
      }
      if(d && d.moved){
        var t = what(x, y);
        if(d.kind === 'boiled'){ if(t && t.a === 'tray') seed(d.i, t.k); }
        else if(d.kind === 'dough'){ dough(); }
        else if(d.kind === 'tub'){
          var oi2 = -1; S.oven.forEach(function(b2, j){ if(b2 && b2.t >= P.bake && b2.t < P.bake + P.burn && hit(ovenSlot(j), x, y, G.B*0.8)) oi2 = j; });
          if(oi2 >= 0) ovenTo(oi2, {tub:d.t}); else say('bkNothingGolden');
        }
        else if(d.kind === 'tray'){
          var pi = -1; for(var j2 = 0; j2 < POT; j2++) if(S.pot[j2] && S.pot[j2].t >= BOIL && hit(potSlot(j2), x, y, G.B*0.8)) pi = j2;
          if(pi < 0 && Math.abs(x - G.potX) < G.potW*0.6 && Math.abs(y - G.potY) < G.potH*0.7) pi = S.pot.findIndex(function(b){ return b && b.t >= BOIL; });
          if(pi >= 0) seed(pi, d.k);
        }
        else if(d.kind === 'bk'){ var cb = cardAt(x, y); if(cb >= 0) serveBasket(d.j, cb); }
        else if(d.kind === 'baked'){
          var tu = 0; for(var ti = 1; ti <= P.tops; ti++) if(hit(tubPos(ti), x, y, G.tubR*1.35)) tu = ti;
          if(tu){ ovenTo(d.i, {tub:tu, x:x, y:y}); api.refresh(); return; }
          var card = -1; S.counter.forEach(function(oi, s2){ if(oi < 0) return; var cr = cardRect(s2); if(x >= cr.x && x <= cr.x + cr.w && y >= cr.y - 10 && y <= cr.y + cr.h + 10) card = s2; });
          if(card >= 0) ovenTo(d.i, {card:card, x:x, y:y});
          else if(Math.abs(x - G.bkX) < G.bkW*0.6 && Math.abs(y - G.potY) < G.bkH*0.7) ovenTo(d.i, {basket:true, x:x, y:y});
        }
        api.refresh(); return;
      }
      var a = S.downAt; S.downAt = null;
      if(S.bsel >= 0 && !a){ var cs = cardAt(x, y); if(cs >= 0){ serveBasket(S.bsel, cs); api.refresh(); return; } }
      if(!a) { S.sel = -1; S.bsel = -1; return; }

      var tapKey = a.a + ':' + (a.i != null ? a.i : a.k != null ? a.k : a.j != null ? a.j : a.t);
      if(S.lastTap && S.lastTap.key === tapKey && S.time - S.lastTap.t < 0.28){ api.refresh(); return; }
      S.lastTap = {key:tapKey, t:S.time};
      if(a.a === 'bk'){
        var kb = S.basket[a.j], who = kb == null ? [] : whoWants(kb);
        if(who.length === 1) serveBasket(a.j, who[0]);
        else if(who.length > 1){ S.bsel = S.bsel === a.j ? -1 : a.j; if(S.bsel >= 0) say('bkPickWho'); }
        else if(P.rack && kb != null && S.basket.length >= BASKET){
          var bb = basketSlot(a.j); S.basket.splice(a.j, 1); S.hotT.splice(a.j, 1); puff(bb.x, bb.y, '#e9c48b'); sound('bin', .5, 1.1, C.sfx.bumpTone); S.mistakes++; float(bb.x, bb.y - 16, C.t('bkBirds'), '#fffaf0', 14); }
        else say('bkNobodyYet');
        api.refresh(); return;
      }
      S.bsel = -1;
      if(a.a === 'dough' || a.a === 'board'){ if(S.rings && a.a === 'board') boil(); else dough(); }
      else if(a.a === 'ring' || a.a === 'potBody'){ if(S.rings) boil(); }
      else if(a.a === 'pot'){ if(S.pot[a.i] && S.pot[a.i].t >= BOIL){ S.sel = S.sel === a.i ? -1 : a.i; sound('clay_pick', .45, 1.2, C.sfx.liftTone); if(S.tut === 3) S.tutSel = 1; } }
      else if(a.a === 'tray'){ if(S.sel >= 0) seed(S.sel, a.k); else { var ready = S.pot.findIndex(function(b){ return b && b.t >= BOIL; }); if(ready >= 0) seed(ready, a.k); } }
      else if(a.a === 'oven') ovenTap(a.i);
      else if(a.a === 'tub'){
        var nd = needs(), pick = -1;
        S.oven.forEach(function(b2, j){ if(pick < 0 && b2 && b2.t >= P.bake && b2.t < P.bake + P.burn && nd[b2.k + 3*a.t] > 0) pick = j; });
        if(pick < 0) S.oven.forEach(function(b2, j){ if(pick < 0 && b2 && b2.t >= P.bake && b2.t < P.bake + P.burn) pick = j; });
        if(pick >= 0) ovenTo(pick, {tub:a.t}); else say('bkNothingGolden');
      }
      api.refresh();
    }





    var BK_BGS = [['bk_bg_summer', 'spring summer'], ['bk_bg_fall', 'fall'], ['bk_bg_night', 'winter'], ['bk_bg_market', 'spring summer'], ['bk_bg_truck', 'spring summer fall'], ['bk_bg_cafe', 'fall winter'], ['bk_bg_festival', 'summer']];
    var FIRE = {bk_bg:{mx:537, top:335, base:522, hw:112, fb:505}, bk_bg_summer:{mx:677, top:330, base:430, hw:82, fb:418},
                bk_bg_fall:{mx:545, top:335, base:410, hw:74, fb:400}, bk_bg_night:{mx:663, top:208, base:318, hw:94, fb:305}};
    function bgName(){ var n = C.placeBgName ? C.placeBgName('bk_bg', BK_BGS) : 'bk_bg'; return img(n) ? n : 'bk_bg'; }
    function fire(){ return FIRE[bgName()] || FIRE.bk_bg; }
    function paintStatic(c){
      var bn = bgName(), bg = img(bn); fitTrays(bn);
      if(bg){ c.drawImage(bg, G.bx, G.by, 1080*G.bs, 1920*G.bs); if(C.amb) C.amb.bg(bn, G.bx, G.by, G.bs); } else { c.fillStyle = '#efe3c8'; c.fillRect(0, 0, G.W, G.H); }
    }

    function obj(c, name, x, y, w, o){
      var im = img(name); if(!im) return; o = o || {}; var h = w*im.height/im.width, sc = o.scale == null ? 1 : o.scale;
      if(sc <= 0.01) return;
      c.save(); if(o.alpha != null) c.globalAlpha = o.alpha;
      if(sc !== 1){ c.translate(x, y); c.scale(sc, sc); c.translate(-x, -y); }
      var lf = o.lift == null ? 6 : o.lift;
      if(o.shadow !== 0){
        var sy0 = y + h*0.36 + lf*0.7, rx = w*0.5*(1 + lf*0.01), ry = Math.max(4, h*0.16), sa = 0.34/(1 + lf*0.06);
        c.save(); c.translate(x + w*0.05 + lf*0.3, sy0); c.scale(1, ry/rx);
        var sg = c.createRadialGradient(0, 0, rx*0.15, 0, 0, rx); sg.addColorStop(0, 'rgba(60,34,14,' + sa.toFixed(3) + ')'); sg.addColorStop(1, 'rgba(60,34,14,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(0, 0, rx, 0, 6.283); c.fill(); c.restore();
      }
      if(C.drawLit) C.drawLit(c, im, x, y, w, h, {lift:Math.max(4, lf*1.3), rot:o.rot, warm:o.warm, shade:o.shade, shadow:o.shadow == null ? 0.5 : o.shadow});
      else { c.translate(x, y); if(o.rot) c.rotate(o.rot); c.drawImage(im, -w/2, -h/2, w, h); }
      c.restore();
    }
    function spr(c, name, x, y, w, alpha, rot){
      var im = img(name); if(!im) return; var h = w*im.height/im.width;
      c.save(); if(alpha != null) c.globalAlpha = alpha; c.translate(x, y); if(rot) c.rotate(rot); c.drawImage(im, -w/2, -h/2, w, h); c.restore();
    }

    function softRing(c, b, x, y){ if(KEEP > 1e8 || !b) return; var u = (b.t - BOIL)/KEEP; if(u < .3) return; ring(c, x, y, G.B*0.56, 1 - u, u > .65 ? '#f09c94' : '#f6c08a'); }
    function ring(c, x, y, r, u, col){
      C.clayArc(c, x, y, r, 0, 6.283, '#f6ecd9', 6.4); if(u > 0.01) C.clayArc(c, x, y, r, -Math.PI/2, -Math.PI/2 + 6.283*C.clamp(u, 0, 1), col, 6.4);
    }
    function kindDot(c, k, x, y, r){ if(P.kinds > 1) C.clayBall(c, x, y, r, KCOL[k]); }

    function spread(c, t, x, y, w, alpha){
      if(!t) return; var r = w*0.36;
      c.save(); if(alpha != null) c.globalAlpha *= alpha;
      [[-0.55, -0.25], [-0.1, -0.5], [0.4, -0.35], [0.55, 0.15], [-0.45, 0.25]].forEach(function(q, i){
        C.clayBall(c, x + q[0]*r, y + q[1]*r - r*0.1, r*(0.36 - i*0.02), '#fbf7ee'); });
      if(t === 2){ c.lineCap = 'round';
        [[-0.6, -0.1, 0.1, -0.45, '#f4b7a6'], [-0.2, 0.25, 0.55, -0.1, '#f4b7a6']].forEach(function(q){
          c.beginPath(); c.moveTo(x + q[0]*r, y + q[1]*r); c.quadraticCurveTo(x + (q[0] + q[2])*r*0.5, y + (q[1] + q[3])*r*0.5 - r*0.35, x + q[2]*r, y + q[3]*r);
          C.claySnake(c, q[4], r*0.3); }); }
      c.restore();
    }
    var HALF = [''].concat(MENU.t.map(function(i){ return TOP[i].half; }));
    function bagelPic(c, code, x, y, w, alpha, rot){
      var t = topOf(code);
      if(t && img(HALF[t])){ spr(c, HALF[t], x, y, w*1.08, alpha, rot); return; }
      spr(c, BAKED[code % 3], x, y, w, alpha, rot); spread(c, t, x, y, w, alpha);
    }
    function drawTubs(c){
      for(var t = 1; t <= P.tops; t++){
        var p = tubPos(t), R2 = G.tubR, hp = tubHop[t] > 0 ? Math.sin(tubHop[t]/0.3*Math.PI)*0.08 : 0;
        var over = S.drag && S.drag.kind === 'baked' && S.drag.moved && hit(p, S.drag.x, S.drag.y, R2*1.35);
        var sc = 1 + hp + (over ? 0.1 : 0), TQ = TOPS_ON[t], tim = img(TQ.tub);
        if(tim){
          obj(c, TQ.tub, p.x, p.y - R2*0.15, R2*2.1, {scale:sc, lift:over ? 10 : 5});
          c.save(); c.font = '700 ' + Math.round(Math.max(10, R2*0.32)) + 'px "Fredoka", sans-serif'; var nm2 = FR ? TQ.sfr : TQ.sen, nw2 = c.measureText(nm2).width + 14;
          C.claySlab(c, p.x - nw2/2, p.y + R2*0.62, nw2, 17, 8.5, TQ.col, {lift:2, k:0.5, rim:0.35, pill:1});
          c.fillStyle = '#5a3a22'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm2, p.x, p.y + R2*0.62 + 9); c.restore();
        } else {
        c.save(); c.translate(p.x, p.y); c.scale(sc, sc);
        C.softShade(c, R2*0.1, R2*0.62, R2*1.05, R2*0.32, .22, 1);
        C.claySlab(c, -R2, -R2*0.35, R2*2, R2*0.95, R2*0.45, t === 1 ? '#b3d8ec' : '#f4b7a6', {lift:3, k:0.6, rim:0.4});
        c.fillStyle = 'rgba(40,24,20,.25)'; c.beginPath(); c.ellipse(0, -R2*0.35, R2*0.92, R2*0.32, 0, 0, 6.283); c.fill();
        c.fillStyle = '#fbf7ee'; c.beginPath(); c.ellipse(0, -R2*0.38, R2*0.82, R2*0.26, 0, 0, 6.283); c.fill();
        C.clayBall(c, -R2*0.2, -R2*0.48, R2*0.22, '#fffdf6'); C.clayBall(c, R2*0.25, -R2*0.42, R2*0.18, '#fffdf6');
        if(t === 2){ c.lineCap = 'round'; c.beginPath(); c.moveTo(-R2*0.55, -R2*0.4); c.quadraticCurveTo(0, -R2*0.8, R2*0.55, -R2*0.42); C.claySnake(c, '#f4b7a6', R2*0.22); }
        c.font = '700 ' + Math.round(Math.max(9, R2*0.3)) + 'px "Fredoka", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#5a3a22'; c.fillText(t === 1 ? C.t('bkCream') : C.t('bkSalmon'), 0, R2*0.18);
        c.restore();
        }
        var nd = needs(), want = 0; for(var k = 0; k < 3; k++) want += nd[k + 3*t];
        if(want > 0){ c.save(); c.font = '700 12px "Fredoka", sans-serif'; var lab = '×' + want, lw = c.measureText(lab).width + 12;
          C.claySlab(c, p.x + R2*0.5, p.y - R2*1.05, lw, 18, 9, '#f6efe4', {lift:2, k:0.5, rim:0.3, pill:1});
          c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, p.x + R2*0.5 + lw/2, p.y - R2*1.05 + 9); c.restore(); }
        var hintOn2 = S.hintT > 0 && S.hint && S.hint.a === 'top' && S.hint.t === t;
        if(hintOn2 || over) glow(c, p.x, p.y - R2*0.1, R2*1.25);
      }
    }


    function drawSteps(c){
      if(P.fire || P.phone) return;
      var keys = ['bkS1', 'bkS2', MENU.k.some(function(i){ return i > 2; }) ? 'bkS3b' : 'bkS3', 'bkS4'].concat(P.tops ? ['bkS5'] : []).concat(['bkS6']);
      var mv = inst.nextMove(), act = !mv ? (S.oven.some(function(b){ return b && b.t < P.bake; }) ? 3 : -1)
        : mv.a === 'dough' ? 0 : mv.a === 'boil' ? 1 : mv.a === 'seed' ? 2 : mv.a === 'top' ? 4 : 5;
      if(!P.tops && act === 5) act = 4; else if(!P.tops && act > 4) act = 4;
      if(P.tops && act === 5) act = 5;
      var n2 = keys.length, gap = 5, w = Math.min(74, (G.W - 14 - gap*(n2 - 1))/n2), x0 = (G.W - (w*n2 + gap*(n2 - 1)))/2, y = G.stepY, h = 28;
      c.save(); c.font = '700 12.5px "Fredoka", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for(var i = 0; i < n2; i++){
        var x = x0 + i*(w + gap), on = i === act, pu = on ? 1 + 0.05*Math.sin(S.time*6) : 1;
        c.save(); c.translate(x + w/2, y + h/2); c.scale(pu, pu);
        c.globalAlpha = on ? 1 : 0.9;
        C.claySlab(c, -w/2, -h/2, w, h, 14, on ? '#f4b486' : '#ebdcc4', {lift:on ? 3 : 2, k:0.5, rim:0.4, pill:1});
        c.fillStyle = on ? '#5a2e0c' : '#7a5638'; C.fitText(c, (i + 1) + ' ' + C.t(keys[i]), 0, 1, w - 8);
        c.restore();
        if(i < n2 - 1){ c.fillStyle = 'rgba(120,80,40,.35)'; c.beginPath(); c.moveTo(x + w + 0.5, y + h/2 - 3); c.lineTo(x + w + gap - 0.5, y + h/2); c.lineTo(x + w + 0.5, y + h/2 + 3); c.fill(); }
      }
      c.restore();
    }

    function shelf(c, p, name, w, hop, rot, lev){
      var im = img(name); if(!im) return; var h = w*im.height/im.width, sw = G.B*1.36, sy = p.y + h*0.46;
      C.softRect(c, p.x - sw/2 + 2, sy + 4, sw, G.B*0.17, 5, .34); C.claySlab(c, p.x - sw/2, sy, sw, G.B*0.17, 5, '#b07a4c', {lift:2, k:.7});
      obj(c, name, p.x, p.y, w, {scale:1 + hop, rot:rot, lift:3});
      if(lev >= 0){ var gw = sw*0.86, gx = p.x - gw/2, gy = sy + G.B*0.24; c.fillStyle = 'rgba(60,34,18,.55)'; C.rrect(c, gx, gy, gw, 7, 3.5); c.fill(); c.fillStyle = lev < .32 ? '#f09c94' : lev < .6 ? '#f6c08a' : '#f3dc94'; C.rrect(c, gx + 1, gy + 1, Math.max(5, (gw - 2)*lev), 5, 2.5); c.fill(); }
    }
    function glow(c, x, y, r){ var b = calmN() ? 1 : 1 + 0.035*Math.sin(S.time*7); C.clayRope(c, x - r, y - r, r*2, r*2, r, '#f6e08f', 5.4, b); }
    function calmN(){ return !!C.save.calm; }



    function flames(c){


      var fim = img('bk_fire'); if(fim){
        var F0 = fire(), z = G.bs, X = G.bx + F0.mx*z, tp = G.by + F0.top*z, bs0 = G.by + F0.base*z, r = F0.hw*z, y1 = G.by + F0.fb*z, full = (y1 - tp)*.98, still = !!C.save.calm, fzz = (1 + .16*(S.flare || 0))*(P.fire ? .34 + .72*S.fire : 1), fh = full*Math.min(1.12, fzz), fr = still ? 3 : Math.floor(S.time*12) % 16, br = still ? 1 : 1 + .05*Math.sin(S.time*7) + .03*Math.sin(S.time*17);
        c.save(); c.beginPath(); c.moveTo(X - r, bs0); c.lineTo(X - r, tp + r*0.85); c.quadraticCurveTo(X - r, tp, X, tp); c.quadraticCurveTo(X + r, tp, X + r, tp + r*0.85); c.lineTo(X + r, bs0); c.closePath(); c.clip();
        var back = c.createRadialGradient(X, y1, r*.15, X, y1 - full*.35, r*1.5); back.addColorStop(0, C.night ? '#a8481c' : '#b8541f'); back.addColorStop(.45, '#6b2715'); back.addColorStop(1, '#2c1210'); c.fillStyle = back; c.fillRect(X - r, tp - 2, r*2, y1 - tp + 4);
        c.drawImage(fim, (fr % 4)*360, Math.floor(fr/4)*300, 360, 300, X - r*1.10, y1 + 3*z - fh, r*2.20, fh);
        c.globalCompositeOperation = 'lighter'; var gl = c.createRadialGradient(X, y1, 2, X, y1, r*1.25); gl.addColorStop(0, 'rgba(255,170,70,' + (.30*br*Math.min(1, fzz)).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gl; c.fillRect(X - r, tp, r*2, bs0 - tp); c.restore(); return;
      }
      var F = fire(), s = G.bs, t = S.time, mx = G.bx + F.mx*s, top = G.by + F.top*s, base = G.by + F.base*s, hw = F.hw*s, k = F.hw/112, i;
      c.save();
      c.beginPath(); c.moveTo(mx - hw, base); c.lineTo(mx - hw, top + hw*0.85); c.quadraticCurveTo(mx - hw, top, mx, top);
      c.quadraticCurveTo(mx + hw, top, mx + hw, top + hw*0.85); c.lineTo(mx + hw, base); c.closePath(); c.clip();
      c.globalCompositeOperation = 'lighter';
      var fz = (1 + 0.38*(S.flare || 0))*(P.fire ? 0.28 + 0.80*S.fire : 1);
      for(i = 0; i < 7; i++){
        var fx = mx + (-60 + i*20)*s*k + Math.sin(t*2.1 + i)*4*s*k, fb = G.by + F.fb*s;
        var hg = fz*(52 + 48*Math.abs(Math.sin(i*1.7 + 0.4)))*s*k*(0.72 + 0.22*Math.sin(t*(5.5 + i*0.8) + i*2.1) + 0.08*Math.sin(t*17 + i*3));
        var wd = (13 + 5*((i*7) % 3))*s*k, sw = Math.sin(t*3.1 + i*1.3)*8*s*k;
        c.beginPath(); c.moveTo(fx - wd, fb);
        c.bezierCurveTo(fx - wd, fb - hg*0.45, fx + sw*0.3 - wd*0.5, fb - hg*0.72, fx + sw, fb - hg);
        c.bezierCurveTo(fx + sw*0.3 + wd*0.5, fb - hg*0.72, fx + wd, fb - hg*0.45, fx + wd, fb); c.closePath();
        var g = c.createLinearGradient(0, fb, 0, fb - hg);
        g.addColorStop(0, 'rgba(255,190,80,.42)'); g.addColorStop(0.45, 'rgba(255,120,30,.30)'); g.addColorStop(1, 'rgba(255,70,20,0)');
        c.fillStyle = g; c.fill();
        if(i % 2 === 0){
          var hc = hg*0.55, wc = wd*0.55;
          c.beginPath(); c.moveTo(fx - wc, fb); c.quadraticCurveTo(fx - wc, fb - hc*0.6, fx + sw*0.5, fb - hc); c.quadraticCurveTo(fx + wc, fb - hc*0.6, fx + wc, fb); c.closePath();
          var g2 = c.createLinearGradient(0, fb, 0, fb - hc); g2.addColorStop(0, 'rgba(255,236,150,.4)'); g2.addColorStop(1, 'rgba(255,200,90,0)');
          c.fillStyle = g2; c.fill();
        }
      }
      for(i = 0; i < 3; i++){
        var lp = (t*1.3 + i*0.37) % 1, lx = mx + Math.sin(i*2.7 + Math.floor(t*1.3 + i*0.37)*1.9)*hw*0.45, ly = G.by + F.fb*s - (70 + lp*60)*s*k*fz, lr = (9 - lp*6)*s*k;
        c.fillStyle = 'rgba(255,140,50,' + (0.35*(1 - lp)).toFixed(3) + ')';
        c.beginPath(); c.ellipse(lx + Math.sin(t*6 + i)*3, ly, lr*0.6, lr, 0, 0, 6.283); c.fill();
      }
      c.restore();
    }
    function steam(c, x, y, w, seed){
      var t = S.time;
      for(var i = 0; i < 4; i++){
        var ph = (t*0.42 + seed*0.37 + i/4) % 1, sx = x + Math.sin(t*0.9 + i*1.7 + seed)*w*0.14 + (i - 1.5)*w*0.06, sy = y - w*0.1 - ph*w*0.95;
        C.smoke(c, sx, sy, w*(0.16 + ph*0.38), 0.55*Math.sin(Math.PI*Math.min(1, ph*1.15)), t*0.3 + i + seed);
      }
    }



    function bakeTray(c){
      var im = img('bk_tray'), a = ovenSlot(0), b = ovenSlot(P.oven - 1), x0 = a.x - G.B*1.02, x1 = b.x + G.B*1.02, w = x1 - x0, h = G.B*1.08, y0 = a.y - h*0.5 + G.B*0.12;
      var baking = S.oven.some(function(q){ return q && q.t >= 0; });
      c.save();
      c.shadowColor = 'rgba(40,24,14,.32)'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.shadowOffsetX = 10000;
      c.fillStyle = '#000'; C.rrect(c, x0 + w*0.03 - 10000, y0 + h*0.25, w*0.94, h*0.68, h*0.3); c.fill();
      c.shadowColor = 'transparent';
      if(im){
        var IW = im.naturalWidth, IH = im.naturalHeight, k = h/IH, cap = 260, dc = Math.min(cap*k, w/2), mw = Math.max(0, w - dc*2);
        c.drawImage(im, 0, 0, cap, IH, x0, y0, dc + 0.5, h);
        if(mw > 0) c.drawImage(im, cap, 0, IW - cap*2, IH, x0 + dc, y0, mw + 0.5, h);
        c.drawImage(im, IW - cap, 0, cap, IH, x0 + dc + mw, y0, dc, h);
        if(baking){ c.globalAlpha = 0.1 + 0.06*Math.sin(S.time*3); c.fillStyle = '#f6c08a'; C.rrect(c, x0 + w*0.1, y0 + h*0.22, w*0.8, h*0.5, h*0.2); c.fill(); }
      } else { C.claySlab(c, x0, y0 + h*0.15, w, h*0.7, h*0.3, '#b9805a', {lift:3, k:0.7, rim:0}); }
      c.restore();
    }
    function draw(c){ fitTrays();
      var hintOn = S.hintT > 0 && S.hint, need = needs(), names = [];
      flames(c);

      var F0 = fire(), fx = G.bx + F0.mx*G.bs, fy = G.by + (F0.top + F0.base)/2*G.bs, fr = F0.hw*1.9*G.bs;
      var fl = 0.17 + 0.06*Math.sin(S.time*7.3) + 0.05*Math.sin(S.time*13.1 + 1) + 0.03*Math.sin(S.time*3.1) + 0.03*Math.sin(S.time*23.7) + 0.14*(S.flare || 0); if(P.fire) fl *= 0.25 + 0.85*S.fire;
      c.save(); c.globalCompositeOperation = 'lighter';
      var gl = c.createRadialGradient(fx, fy, 0, fx, fy, fr); gl.addColorStop(0, 'rgba(255,150,60,' + fl.toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      c.fillStyle = gl; c.fillRect(fx - fr, fy - fr, fr*2, fr*2);
      var fby = G.by + F0.base*G.bs, frw = F0.hw*2.6*G.bs;
      c.save(); c.translate(fx, fby); c.scale(1, 0.32);
      var gf = c.createRadialGradient(0, 0, 0, 0, 0, frw); gf.addColorStop(0, 'rgba(255,140,50,' + (fl*0.8).toFixed(3) + ')'); gf.addColorStop(1, 'rgba(255,110,40,0)');
      c.fillStyle = gf; c.fillRect(-frw, -frw, frw*2, frw*2); c.restore();
      S.embers.forEach(function(e){ var u = e.t/e.T, tw = 0.75 + 0.25*Math.sin(S.time*30 + e.r*9); c.fillStyle = 'rgba(255,' + Math.round(210 - u*130) + ',80,' + (0.95*(1 - u)*tw).toFixed(3) + ')';
        c.beginPath(); c.arc(e.x, e.y, e.r*(1 - u*0.5), 0, 6.283); c.fill();
        if(e.r > 2.2){ c.strokeStyle = c.fillStyle; c.lineWidth = e.r*0.6; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x - e.vx*0.05, e.y - e.vy*0.06); c.stroke(); } });
      c.restore();
      S.flour.forEach(function(d){ var u = d.t/d.T; c.fillStyle = 'rgba(255,252,244,' + (0.7*(1 - u)).toFixed(3) + ')';
        c.beginPath(); c.arc(d.x, d.y, d.r*(0.6 + u*1.2), 0, 6.283); c.fill(); });
      if(P.fire) shelf(c, logPos(), 'bg_logs', G.B*1.22, S.logHop > 0 ? Math.sin(S.logHop/0.3*Math.PI)*0.10 : lowFire() ? 0.06*Math.abs(Math.sin(S.time*5)) : 0, 0, S.fire);
      if(S.phone){ var rg = S.phone.ring > 0 && S.phone.ring % 1.1 > 0.35; shelf(c, phonePos(), 'bg_phone', G.B*1.18, S.phone.hop > 0 ? Math.sin(S.phone.hop/0.35*Math.PI)*0.12 : 0, rg && !C.save.calm ? Math.sin(S.time*48)*0.07 : 0, S.phone.ring > 0 ? S.phone.ring/10 : -1); if(S.phone.ring > 0) glow(c, phonePos().x, phonePos().y, G.B*0.76); }
      if(P.fire && (lowFire() || hintOn && S.hint.a === 'logs')) glow(c, logPos().x, logPos().y, G.B*0.76);
      S.logs.forEach(function(g){ var u = C.easeInOut(Math.min(1, g.t)), sz = G.B*(1.1 - u*0.55); spr(c, 'bg_logs', g.x0 + (g.x1 - g.x0)*u, g.y0 + (g.y1 - g.y0)*u - Math.sin(u*Math.PI)*G.B*0.6, sz, 1 - Math.max(0, u - .85)*4, -u*3.2); });

      bakeTray(c);
      S.oven.forEach(function(b, i){
        var p = ovenSlot(i);
        c.save(); C.softShade(c, p.x, p.y + G.B*0.3, G.B*0.42, G.B*0.1, .16, 1); c.restore();
        if(S.crate && S.crate.i === i){
          var csh = S.crate.shake > 0 ? Math.sin(S.crate.shake*60)*0.08 : 0;
          obj(c, 'bk_crate', p.x, p.y - G.B*0.05, G.B*1.3, {rot:csh, lift:4, warm:0.6});
          for(var ct = 0; ct < S.crate.taps; ct++) C.clayBall(c, p.x - (S.crate.taps - 1)*6 + ct*12, p.y + G.B*0.55, 4.5, '#f4b486');
          if(hintOn && S.hint.a === 'crate') glow(c, p.x, p.y, G.B*0.75);
          return;
        }
        if(!b || b.t < 0) return;
        if(S.mittT > 0 && b.t >= P.bake && b.t < P.bake + P.burn){ c.save(); c.globalAlpha = 0.35 + 0.15*Math.sin(S.time*5); c.fillStyle = '#bfe6ff';
          c.beginPath(); c.arc(p.x, p.y, G.B*0.62, 0, 6.283); c.fill(); c.restore(); }
        if(S.drag && S.drag.kind === 'baked' && S.drag.i === i && S.drag.moved) return;
        if(b.t >= P.bake && b.t < P.bake + P.burn) kindDot(c, b.k, p.x - G.B*0.42, p.y - G.B*0.42, 7);
        var u = b.t/P.bake;
        if(b.t < P.bake){ obj(c, RAW[b.k], p.x, p.y, G.B, {lift:3, warm:1}); obj(c, BAKED[b.k], p.x, p.y, G.B, {alpha:C.clamp(u*u, 0, 1), shadow:0, warm:1}); ring(c, p.x, p.y, G.B*0.58, u, '#f6c08a'); return; }
        var over = b.t - P.bake;
        if(over < P.burn){
          var warn = over > P.burn*0.55, wob = warn ? Math.sin(S.time*30)*0.06 : 0;
          var hop2 = warn ? 0 : Math.abs(Math.sin(S.time*4))*3;
          obj(c, BAKED[b.k], p.x, p.y - hop2, G.B*1.04, {rot:wob, lift:3 + hop2, warm:1});
          if(!warn) steam(c, p.x, p.y - hop2, G.B, i);
          obj(c, 'bk_burnt', p.x, p.y, G.B*1.04, {alpha:C.clamp((over - P.burn*0.5)/(P.burn*0.5), 0, 0.85), rot:wob, shadow:0, warm:1});
          if(warn){ ring(c, p.x, p.y, G.B*0.6, 1 - (over - P.burn*0.55)/(P.burn*0.45), '#f09c94'); if(Math.random() < 0.15) puff(p.x + (Math.random() - .5)*G.B*0.5, p.y - G.B*0.3, 'rgba(90,80,70,.6)', 1); }
          else glow(c, p.x, p.y, G.B*0.6);
          if(needKind(need, b.k) > 0 && !warn){ c.save(); C.clayBall(c, p.x + G.B*0.42, p.y - G.B*0.42, 9, '#a3d8c2'); c.fillStyle = '#2f5f4c'; c.font = '700 11px "Fredoka", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✓', p.x + G.B*0.42, p.y - G.B*0.42 + 1); c.restore(); }
        } else obj(c, 'bk_burnt', p.x, p.y, G.B, {lift:3, warm:1});
        if(hintOn && S.hint.a === 'oven' && S.hint.i === i) glow(c, p.x, p.y, G.B*0.7);
      });
      if(S.crateGone){ var cu = S.crateGone.t/0.7; obj(c, 'bk_crate', S.crateGone.x - cu*G.W*0.7, S.crateGone.y - Math.sin(cu*Math.PI)*G.B, G.B*1.3*(1 - cu*0.3), {rot:-cu*0.8, alpha:1 - cu*0.6, lift:10}); }
      if(S.mittT > 0){ var mp = ovenSlot(0), mx2 = Math.max(G.B*0.55, mp.x - G.B*1.25), my2 = mp.y - G.B*0.75;
        ring(c, mx2, my2, G.B*0.5, S.mittT/12, '#a9d2ee'); obj(c, 'pw_mitt', mx2, my2, G.B*0.78, {lift:8, rot:-0.2 + Math.sin(S.time*3)*0.06}); }

      for(var k = 0; k < P.kinds; k++){
        var tp = trayPos(k), over2 = S.drag && S.drag.moved && Math.abs(S.drag.x - tp.x) < G.trW/2 && Math.abs(S.drag.y - tp.y) < G.trH/2;
        var ek = C.easeOutBack(C.clamp((S.intro - 0.1 - k*0.08)/0.4, 0, 1));
        var empty = P.seeds && S.seedsLeft[k] <= 0 && !(S.refill[k] > 0), refl = S.refill[k] > 0 ? 1 - S.refill[k]/1.1 : 1;
        if(empty){
          obj(c, 'bk_tubempty', tp.x, tp.y, G.trW*0.6, {scale:ek*(1 + 0.04*Math.sin(S.time*5)), lift:5, warm:0.3});
          c.save(); c.font = '700 12px "Fredoka", sans-serif'; var rt = C.t('bkRefill'), rw = c.measureText(rt).width + 18;
          C.claySlab(c, tp.x - rw/2, tp.y - G.trH*0.62, rw, 19, 9.5, '#f4b486', {lift:2, k:0.5, rim:0.35, pill:1});
          c.fillStyle = '#5a2e0c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rt, tp.x, tp.y - G.trH*0.62 + 10); c.restore();
        } else obj(c, TRAYS[k], tp.x, tp.y, G.trW, {scale:(over2 ? 1.08 : 1)*ek*(0.6 + 0.4*C.easeOutBack(refl)), alpha:Math.min(1, ek*2), lift:over2 ? 9 : 5, warm:0.3});
        if(S.refill[k] > 0) ring(c, tp.x, tp.y, G.trH*0.45, refl, '#f6c08a');
        if((S.sel >= 0 || (hintOn && S.hint.a === 'seed' && S.hint.k === k)) && !S.over){ C.clayRope(c, tp.x - G.trW/2, tp.y - G.trH/2, G.trW, G.trH, 12, '#f6e08f', 5.4, calmN() ? 1 : 1 + 0.015*Math.sin(S.time*7)); }
        if(P.seeds && !empty && ek > 0.6) for(var sd = 0; sd < P.seeds; sd++) C.clayBall(c, tp.x - G.trW*0.42 + sd*9, tp.y - G.trH*0.61, 3.6, sd < S.seedsLeft[k] ? KCOL[k] : 'rgba(120,90,60,.3)');
        if(S.cover === k){
          var fe = C.easeOutBack(C.clamp(S.coverIn/0.35, 0, 1));
          obj(c, img('bk_flourspill') ? 'bk_flourspill' : 'bk_flour', tp.x, tp.y - G.trH*0.02, G.trW*0.84, {scale:fe, lift:3, shadow:0});
          if(S.coverIn < 0.7){ var pu = S.coverIn/0.7; C.smoke(c, tp.x, tp.y - G.trH*(0.2 + pu*0.5), G.trW*(0.18 + pu*0.25), 0.6*(1 - pu), S.time*2, true); }
          if(hintOn && S.hint.a === 'flour') glow(c, tp.x, tp.y, G.trW*0.5);
        }
        if(hintOn && S.hint.a === 'refill' && S.hint.k === k) glow(c, tp.x, tp.y, G.trW*0.45);
        if(ek > 0.6 && P.kinds > 1) (function(k, tp, al){ names.push(function(){ c.save(); c.globalAlpha = al; c.font = '700 12px "Fredoka", sans-serif';
          var nm = kname(k), nw = c.measureText(nm).width + 18, nx = tp.x - nw/2, ny = tp.y + G.trH*0.42;
          C.claySlab(c, nx, ny, nw, 19, 9.5, KCOL[k], {lift:2, k:0.5, rim:0.35, pill:1});
          c.fillStyle = '#5a3a22'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, tp.x, ny + 10); c.restore(); }); })(k, tp, Math.min(1, (ek - 0.6)*2.5));
        if(needKind(need, k) > 0){ c.save(); c.font = '700 12px "Fredoka", sans-serif'; var lab = '×' + needKind(need, k), lw = c.measureText(lab).width + 12;
          C.claySlab(c, tp.x + G.trW*0.5 - lw, tp.y - G.trH*0.62, lw, 18, 9, '#f6efe4', {lift:2, k:0.5, rim:0.3, pill:1});
          c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, tp.x + G.trW*0.5 - lw/2, tp.y - G.trH*0.62 + 9); c.restore(); }
      }

      var ep = C.easeOutBack(C.clamp((S.intro - 0.35)/0.4, 0, 1)), eb = C.easeOutBack(C.clamp((S.intro - 0.45)/0.4, 0, 1));
      obj(c, 'bk_pot', G.potX, G.potY, G.potW, {scale:ep, alpha:Math.min(1, ep*2), lift:12, warm:0.35});
      if(P.rack && img('bk_rack')) obj(c, 'bk_rack', G.bkX, G.potY, G.bkW*1.12, {scale:eb, alpha:Math.min(1, eb*2), lift:8}); else obj(c, img('bk_basket_art') ? 'bk_basket_art' : img('bk_basket_empty') ? 'bk_basket_empty' : 'bk_basket', G.bkX, G.potY, G.bkW, {scale:eb, alpha:Math.min(1, eb*2), lift:10});
      if(S.pot.some(Boolean) || Math.sin(S.time*0.7) > 0.3){
        S.wisp.forEach(function(w){ var u = (S.time*0.35 + w.ph) % 1;
          C.smoke(c, G.potX + w.dx*G.potW + Math.sin(u*5 + w.ph*9)*10, G.potY - G.potH*0.3 - u*G.potH*1.0, G.potW*(0.1 + u*0.2), 0.42*Math.sin(u*Math.PI), u*2 + w.ph*6); }); }
      S.pot.forEach(function(b, i){
        if(!b || b.t < 0) return; if(S.drag && S.drag.kind === 'boiled' && S.drag.i === i && S.drag.moved) return;
        var p = potSlot(i), bob = Math.sin(S.time*5 + i*2)*2.5, boiled = b.t >= BOIL;
        var sw = boiled && KEEP < 1e8 ? C.clamp((b.t - BOIL)/KEEP, 0, 1) : 0, sz = G.B*0.9*(1 + .14*sw*sw), shk = sw > .6 ? Math.sin(S.time*26)*.05 : 0;
        obj(c, 'bk_ring', p.x, p.y + bob, sz, {shadow:0, rot:shk}); obj(c, 'bk_boiled', p.x, p.y + bob, sz, {alpha:C.clamp(b.t/BOIL, 0, 1), shadow:0, rot:shk});
        if(!boiled){ ring(c, p.x, p.y, G.B*0.5, b.t/BOIL, '#a9d2ee'); if(Math.random() < 0.3) puff(p.x + (Math.random() - .5)*G.B*0.6, p.y - G.B*0.2, 'rgba(255,255,255,.8)', 1); }
        else { if(S.sel === i || (hintOn && S.hint.a === 'seed' && S.hint.p === i)) glow(c, p.x, p.y, G.B*0.55); softRing(c, b, p.x, p.y); }
      });
      S.basket.forEach(function(k2, j){ var bp = basketSlot(j); if(S.fly.some(function(f){ return f.to === 'basket' && f.t < f.T && j === S.basket.length - 1; })) return;
        if(S.drag && S.drag.kind === 'bk' && S.drag.j === j && S.drag.moved) return;
        if(S.bsel === j) glow(c, bp.x, bp.y, G.B*0.55); if(k2 >= 3 && img(HALF[topOf(k2)])) obj(c, HALF[topOf(k2)], bp.x, bp.y, G.B*0.84, {lift:2}); else { obj(c, BAKED[k2 % 3], bp.x, bp.y, G.B*0.78, {lift:2}); spread(c, topOf(k2), bp.x, bp.y, G.B*0.78); }
        if(P.rack){ var hu = Math.max(0, Math.min(1, S.hotT[j]/COOL)); if(hu > 0){ steam(c, bp.x, bp.y, G.B*.9, j + 5); ring(c, bp.x, bp.y, G.B*.5, hu, '#f0a08c'); } else if(whoWants(k2).length) glow(c, bp.x, bp.y, G.B*.46); } else if(j >= S.basket.length - 2) steam(c, bp.x, bp.y, G.B*0.8, j + 5); });
      names.forEach(function(f){ f(); });

      var ed = C.easeOutBack(C.clamp((S.intro - 0.55)/0.4, 0, 1));
      obj(c, 'bk_board', G.bdX, G.boardY, G.bdW, {scale:ed, alpha:Math.min(1, ed*2), lift:5});
      var dp = doughPos(), dh = S.doughHop > 0 ? Math.sin(S.doughHop/0.25*Math.PI)*0.12 : 0, pk = S.press ? S.press.t/HOLD : 0;

      if(S.ice > 0){
        var ih = S.iceHop > 0 ? Math.sin(S.iceHop/0.25*Math.PI)*0.1 : 0, ish = S.iceHop > 0 ? Math.sin(S.iceHop*80)*0.06 : 0;
        obj(c, 'bk_frozen', dp.x, dp.y, G.B*1.32, {scale:(1 + ih)*ed, alpha:Math.min(1, ed*2), lift:6, rot:ish});
        var cracks = (P.frozen || 3) - S.ice; c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.lineCap = 'round';
        for(var ck = 0; ck < cracks; ck++){ var ca = -0.6 + ck*2.1; c.beginPath(); c.moveTo(dp.x, dp.y);
          c.lineTo(dp.x + Math.cos(ca)*G.B*0.25, dp.y + Math.sin(ca)*G.B*0.2); c.lineTo(dp.x + Math.cos(ca + 0.4)*G.B*0.45, dp.y + Math.sin(ca + 0.4)*G.B*0.38); c.stroke(); }
        c.restore();
        if(hintOn && S.hint.a === 'thaw') glow(c, dp.x, dp.y, G.B*0.78);
      } else
      obj(c, 'bk_dough', dp.x, dp.y, G.B*1.25, {scale:(1 + dh - 0.07*Math.sin(pk*Math.PI))*ed, alpha:Math.min(1, ed*2), lift:6 - pk*3});
      if(hintOn && S.hint.a === 'dough') glow(c, dp.x, dp.y, G.B*0.75);
      for(var r = 0; r < S.rings; r++){ var rp = ringSlot(r); if(S.drag && S.drag.kind === 'ring' && (S.drag.moved || S.drag.fresh) && r === S.rings - 1) continue; if(S.lay && r === S.rings - 1){ var lu = C.easeInOut(Math.min(1, S.lay.t/0.2)); rp = {x:S.lay.x + (rp.x - S.lay.x)*lu, y:S.lay.y + (rp.y - S.lay.y)*lu}; } obj(c, 'bk_ring', rp.x, rp.y, G.B*0.95, {lift:3 + (S.lay && r === S.rings - 1 ? 10*(1 - lu) : 0)}); if(hintOn && S.hint.a === 'boil' && r === S.rings - 1) glow(c, rp.x, rp.y, G.B*0.6); }
      if(S.press){
        var rr = G.B*0.78;
        ring(c, dp.x, dp.y, rr, pk, '#f6c08a');
      }
      if(P.tops) drawTubs(c);

      S.counter.forEach(function(oi, s){
        if(oi < 0) return; var o = S.orders[oi], cr = cardRect(s);
        var slide = o.state === 'arriving' ? (1 - C.easeInOut(Math.min(1, o.inT/0.45)))*G.W : o.state === 'leaving' ? Math.max(0, o.leaveT - 0.6)*G.W*1.6 : 0;
        c.save(); c.translate(slide*(s < S.counter.length/2 ? -1 : 1), -(o.hop > 0 ? Math.sin(o.hop/0.35*Math.PI)*8 : 0));
        C.clayCard(c, cr.x, cr.y, cr.w, cr.h);
        var bk8 = S.bsel >= 0 ? S.basket[S.bsel] : null;
        if(bk8 != null && wantsLeft(s, bk8) > 0){ C.clayRope(c, cr.x - 1, cr.y - 1, cr.w + 2, cr.h + 2, 18, '#f6e08f', 5.4, calmN() ? 1 : 1 + 0.01*Math.sin(S.time*7)); }
        var face = img(C.nbFace(who(oi), (o.state === 'leaving' && o.mood < 0) || (o.state === 'here' && o.t > o.pat*0.88))) || img(who(oi)), fs = Math.min(cr.h - 30, cr.w*0.31);
        if(face){ c.save(); C.rrect(c, cr.x + 6, cr.y + 6, fs, fs, 12); c.clip(); var fk = fs/Math.min(face.width, face.height)*1.15;
          var br = Math.sin(S.time*1.9 + s*2)*0.018, impatient = o.state === 'here' && o.t > o.pat*0.7 ? Math.sin(S.time*14)*1.5 : 0;
          c.translate(cr.x + 6 + fs/2 + impatient, cr.y + 6 + fs); c.scale(1 - br*0.5, 1 + br); c.translate(-(cr.x + 6 + fs/2), -(cr.y + 6 + fs));
          C.body(c, face, cr.x + 6 + fs/2, cr.y + 6 + face.height*fk*0.96, face.width*fk, face.height*fk, S.time, {seed:s*2.1 + oi, big:1.5, turn:.35*Math.sin(S.time*.4 + s)}); c.restore();
          if(o.bag){ var bgi = img('bg_bag'), bgh = fs*0.62; if(bgi) spr(c, 'bg_bag', cr.x + 6 + fs*0.86, cr.y + 6 + fs*0.74, bgh*bgi.width/bgi.height); } }


        var n2 = o.want.length, gx = cr.x + fs + 11, colW = cr.x + cr.w - 6 - gx, ay = cr.y + 5, ah2 = cr.h - 5 - 17, gotLeft = o.got.slice();
        var words = function(txt, x, y, px, col, maxW, bold){ c.font = (bold ? '700 ' : '600 ') + px + 'px "Fredoka", "Poppins Text", sans-serif'; var tw = c.measureText(txt).width; if(tw > maxW){ px = Math.max(7.5, px*maxW/tw); c.font = (bold ? '700 ' : '600 ') + px.toFixed(1) + 'px "Fredoka", "Poppins Text", sans-serif'; } c.fillStyle = col; c.fillText(txt, x, y); };
        if(o.box){
          var bim = img('bk_box'), bw6 = Math.min(colW, (ah2 - 13)*(bim ? bim.width/bim.height : 1.78)), bh6 = bw6/(bim ? bim.width/bim.height : 1.78), bx6 = gx + (colW - bw6)/2, by6 = ay + 1;
          if(bim) c.drawImage(bim, bx6, by6, bw6, bh6);
          o.want.forEach(function(k3, j){
            var gi = gotLeft.indexOf(k3), has = gi >= 0; if(has) gotLeft.splice(gi, 1);
            var qx = bx6 + bw6*[0.258, 0.496, 0.756][j % 3], qy = by6 + bh6*(j < 3 ? 0.27 : 0.57), qs = Math.min(bw6*0.235, bh6*0.36);
            C.clayBall(c, qx, qy, qs*0.55, KCOL[k3 % 3]); bagelPic(c, k3, qx, qy, qs*0.86, 1);
            if(has){ c.save(); c.fillStyle = 'rgba(255,250,240,.62)'; c.beginPath(); c.arc(qx, qy, qs*0.58, 0, 6.283); c.fill(); c.fillStyle = '#4f8f72'; c.font = '700 ' + Math.round(qs*0.95) + 'px "Fredoka", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✓', qx, qy + 1); c.restore(); }
          });
          c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; words(C.t('bkBox6') + ' ' + o.got.length + '/6', gx + colW/2, ay + ah2 - 5, 10.5, '#4a2f1c', colW, true); c.restore();
        } else o.want.forEach(function(k3, j){
          var gi = gotLeft.indexOf(k3), has = gi >= 0; if(has) gotLeft.splice(gi, 1);
          var kd = k3 % 3, tp = topOf(k3), TQ2 = tp ? TOPS_ON[tp] : null, l1 = kname(kd), l2 = TQ2 ? '+ ' + (FR ? TQ2.sfr : TQ2.sen) : '', px0, py0, ps;
          c.save(); c.textBaseline = 'middle';
          if(n2 === 1){
            ps = Math.min(34, ah2 - (l2 ? 25 : 14)); px0 = gx + colW/2; py0 = ay + ps/2 + 1;
            if(P.kinds > 1){ c.save(); c.globalAlpha = has ? 0.35 : 1; C.clayBall(c, px0, py0, ps*0.52, KCOL[kd]); c.restore(); }
            bagelPic(c, k3, px0, py0, P.kinds > 1 ? ps*0.74 : ps*0.9, has ? 0.35 : 1);
            c.globalAlpha = has ? 0.4 : 1; c.textAlign = 'center';
            words(l1, px0, ay + ps + 8, 11.5, '#4a2f1c', colW, true); if(l2) words(l2, px0, ay + ps + 20, 10.5, '#9a6440', colW, true);
          } else {
            var rowH = ah2/n2; ps = Math.min(rowH - 2, 25); px0 = gx + ps/2; py0 = ay + rowH*(j + 0.5);
            if(P.kinds > 1){ c.save(); c.globalAlpha = has ? 0.35 : 1; C.clayBall(c, px0, py0, ps*0.52, KCOL[kd]); c.restore(); }
            bagelPic(c, k3, px0, py0, P.kinds > 1 ? ps*0.74 : ps*0.9, has ? 0.35 : 1);
            c.globalAlpha = has ? 0.4 : 1; c.textAlign = 'left'; var tx = gx + ps + 4, tw2 = colW - ps - 4;
            if(l2){ words(l1, tx, py0 - 5, n2 === 2 ? 10.5 : 9.5, '#4a2f1c', tw2, true); words(l2, tx, py0 + 5.5, n2 === 2 ? 9.5 : 8.8, '#9a6440', tw2, true); }
            else words(l1, tx, py0, n2 === 2 ? 11 : 10, '#4a2f1c', tw2, true);
          }
          c.restore();
          if(has){ c.save(); c.fillStyle = '#4f8f72'; c.font = '700 ' + Math.round(ps*0.8) + 'px "Fredoka", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✓', px0, py0 + 1); c.restore(); }
        });

        var u = 1 - o.t/o.pat, bw = cr.w - 16, by = cr.y + cr.h - 13;
        C.clayBar(c, cr.x + 12, by - 2, bw - 8, 7, C.clamp(u, 0.001, 1), u > 0.5 ? '#c6eed2' : u > 0.25 ? '#f6c08a' : '#f09c94');
        if(o.state === 'leaving' && o.mood > 0) spr(c, o.box ? 'bk_boxfull' : 'bk_bag', cr.x + cr.w - 18, cr.y + 18, o.box ? 32 : 26);
        if(o.cup > 0) spr(c, 'pw_coffee', cr.x + fs*0.85, cr.y + fs*0.82, Math.min(30, fs*0.5), Math.min(1, o.cup*2), Math.sin(S.time*4)*0.08);
        if(o.mood < 0){ C.clayBall(c, cr.x + fs, cr.y + 12, 9, '#f09c94'); c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round';
          c.beginPath(); c.arc(cr.x + fs, cr.y + 17, 4, Math.PI*1.15, Math.PI*1.85); c.stroke(); c.restore(); }
        c.restore();
      });
      if(S.next < S.orders.length){
        var wt = C.t('bkWaiting').replace('{n}', S.orders.length - S.next);
        c.save(); c.font = '700 12px "Fredoka", sans-serif'; var ww = c.measureText(wt).width + 22, wh = 20, wx = P.tops ? 10 : G.W - 10 - ww, wy = G.cardY - wh - 8;
        C.claySlab(c, wx, wy, ww, wh, wh/2, '#ebdcc4', {lift:2, k:0.5, rim:0.3, pill:1});
        c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wt, wx + ww/2, wy + wh/2 + 0.5); c.restore(); }

      S.fly.forEach(function(f){
        if(f.t < 0){ if(f.dip) spr(c, 'bk_boiled', f.dip.x + (f.x0 - f.dip.x)*(1 + f.t/0.15), f.dip.y + (f.y0 - f.dip.y)*(1 + f.t/0.15), G.B*0.9); else spr(c, f.img, f.x0, f.y0, G.B*0.9); return; }
        var u = C.easeInOut(Math.min(1, f.t/f.T)), sz = f.to === 'card' ? G.B*(1 - u*0.45) : G.B*0.92;
        var fxp = f.x0 + (f.tx - f.x0)*u, fyp = f.y0 + (f.ty - f.y0)*u - Math.sin(u*Math.PI)*36;
        if(f.k != null && f.k >= 3 && img(HALF[topOf(f.k)])) obj(c, HALF[topOf(f.k)], fxp, fyp, sz*1.05, {rot:u*0.6, lift:4 + Math.sin(u*Math.PI)*30});
        else { obj(c, f.img, fxp, fyp, sz, {rot:u*3, lift:4 + Math.sin(u*Math.PI)*30}); if(f.k != null && f.k >= 3) spread(c, topOf(f.k), fxp, fyp, sz); }
      });
      if(S.drag && (S.drag.moved || S.drag.fresh)){
        var dk = S.drag.kind; c.save(); if(C.lean) C.lean(c, 'bg', S.drag.x, S.drag.y - 10);
        if(dk === 'tub') obj(c, TOPS_ON[S.drag.t].tub, S.drag.x, S.drag.y - 14, G.tubR*2.1, {lift:18});
        else if(dk === 'tray'){ var tpi = trayPos(S.drag.k); c.save(); c.globalAlpha = 0.9; obj(c, TRAYS[S.drag.k], S.drag.x, S.drag.y - 12, G.trW*0.7, {lift:18}); c.restore(); }
        else obj(c, dk === 'ring' || dk === 'dough' ? 'bk_ring' : dk === 'baked' || dk === 'bk' ? BAKED[S.drag.k % 3] : 'bk_boiled', S.drag.x, S.drag.y - 10, G.B*1.05, {lift:18});
        if(dk === 'boiled') softRing(c, S.pot[S.drag.i], S.drag.x, S.drag.y - 10);
        c.restore();
      }
      if(!S.over) drawSteps(c);
      if(S.msg && S.msg.t > 0){
        c.save(); c.globalAlpha = Math.min(1, S.msg.t*2); c.font = '600 15px "Fredoka", sans-serif'; var mw = c.measureText(S.msg.text).width + 28;
        C.claySlab(c, (G.W - mw)/2, G.cardY - 46, mw, 32, 16, '#f6efe4', {lift:3, pill:1});
        c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.msg.text, G.W/2, G.cardY - 30); c.restore();
      }
      S.parts.forEach(function(p){ c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1)*(p.a || 1); c.translate(p.x, p.y);
        if(p.round){ c.fillStyle = p.c; c.beginPath(); c.arc(0, 0, p.r*(1 + p.life), 0, 6.283); c.fill(); } else { C.clayBall(c, 0, 0, 3.2, p.c); } c.restore(); });
      S.floats.forEach(function(f){ c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1); c.font = f.size + 'px "Fredoka", sans-serif'; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore(); });
    }
    function burst(x, y, col, k){
      C.fx.burst(x, y, Math.min(9, Math.max(3, Math.round(k*0.6))), 'mix');
      for(var i = 0; i < k; i++){ var a = Math.random()*6.28, sp = 60 + Math.random()*150;
        S.parts.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 90, g:420, rot:Math.random()*6, vr:(Math.random() - .5)*12, life:0, T:.6 + Math.random()*.4, c:Math.random() < .4 ? '#fff' : col}); }
    }
    function puff(x, y, col, k){ for(var i = 0; i < (k || 6); i++) S.parts.push({x:x, y:y, vx:(Math.random() - .5)*20, vy:-30 - Math.random()*30, g:-10, round:true, r:3 + Math.random()*4, life:0, T:.8, c:col, a:.8}); }
    function float(x, y, text, col, size){ S.floats.push({x:x, y:y, text:text, color:col, size:size, t:0, T:1.1}); }


    var HOLD = 0.55;
    function update(dt){
      if(S.press && !S.over){
        S.press.t += dt;
        if(S.press.t >= HOLD && !S.press.made){
          var hp = S.press; hp.made++; if(dough()){ S.press = null; S.downAt = null; S.drag = {kind:'ring', fresh:1, sx:hp.x, sy:hp.y, x:hp.x, y:hp.y, moved:false}; } C.haptic && C.haptic(10); api.refresh(); }
      }
      if(S.lay && (S.lay.t += dt) > 0.2) S.lay = null;
      S.time += dt; S.intro += dt; coolDown(dt);
      S.flare = Math.max(0, (S.flare || 0) - dt*1.6); S.flareAt = (S.flareAt == null ? 1.5 : S.flareAt) - dt;
      var burst = 0; if(S.flareAt <= 0){ S.flare = 1; S.flareAt = 2.2 + Math.random()*3.5; burst = 5 + Math.floor(Math.random()*5); }
      for(var eb2 = 0; eb2 < burst + (Math.random() < dt*7 ? 1 : 0); eb2++){ var F1 = fire(), ex = G.bx + F1.mx*G.bs, ey = G.by + (F1.top + F1.hw*0.4)*G.bs;
        S.embers.push({x:ex + (Math.random() - .5)*F1.hw*1.3*G.bs, y:ey, vx:(Math.random() - .5)*(burst ? 40 : 14), vy:-30 - Math.random()*(burst ? 80 : 40), r:1.2 + Math.random()*(burst ? 2.2 : 1.6), t:0, T:1 + Math.random()*0.8}); }
      S.embers.forEach(function(e){ e.t += dt; e.x += (e.vx + Math.sin(S.time*5 + e.y*0.1)*10)*dt; e.y += e.vy*dt; }); S.embers = S.embers.filter(function(e){ return e.t < e.T; });
      S.flour.forEach(function(d){ d.t += dt; d.x += d.vx*dt; d.y += d.vy*dt; d.vx *= 0.92; d.vy = d.vy*0.92 - 6*dt; }); S.flour = S.flour.filter(function(d){ return d.t < d.T; });
      if(S.hintT > 0) S.hintT -= dt;
      if(S.msg) S.msg.t -= dt;
      if(S.doughHop > 0) S.doughHop -= dt;

      if(S.iceHop > 0) S.iceHop -= dt;
      if(S.mittT > 0) S.mittT -= dt;
      if(S.crate && S.crate.shake > 0) S.crate.shake -= dt;
      if(S.crateGone){ S.crateGone.t += dt; if(S.crateGone.t > 0.7) S.crateGone = null; }
      if(P.flour && !S.over && S.intro > 1){
        if(S.cover < 0){ S.coverT -= dt;
          if(S.coverT <= 0){ var opts = []; for(var fk = 0; fk < P.kinds; fk++) if(!(S.refill[fk] > 0)) opts.push(fk);
            if(opts.length){ S.cover = opts[Math.floor(Math.random()*opts.length)]; S.coverIn = 0; var ftp = trayPos(S.cover); flour(ftp); sound('dough', .45, 0.75); } else S.coverT = 2; } }
        else S.coverIn += dt;
      }
      for(var rk = 0; rk < 3; rk++) if(S.refill[rk] > 0){ S.refill[rk] -= dt;
        if(S.refill[rk] <= 0){ S.refill[rk] = 0; S.seedsLeft[rk] = P.seeds; var rtp = trayPos(rk); sound('seeds', .6, 1.1); float(rtp.x, rtp.y - G.trH*0.6, C.t('bkRefilled'), '#fffaf0', 14); } }
      if(P.refreeze && !S.refroze && S.served >= 3 && S.ice <= 0){ S.refroze = 1; S.ice = 2; var rp0 = doughPos(); iceBits(rp0, 8); float(rp0.x, rp0.y - G.B*0.8, C.t('bkRefrozen'), '#e8f6ff', 16); sound('splash', .35, 0.6); }
      if(S.logHop > 0) S.logHop -= dt;
      if(P.fire && !S.over && S.intro > 1){ var wasLow = lowFire(); S.fire = Math.max(0, S.fire - dt/P.fire); if(!wasLow && lowFire()){ var lp9 = logPos(); float(G.W/2, lp9.y - G.B*0.2, C.t('bkFireLow'), '#f6e08f', 17); sound('grumble', .3, 1.4); S.logHop = 0.3; } }
      S.logs = S.logs.filter(function(g){ g.t += dt/0.45; if(g.t < 1) return true; S.fire = 1; S.flare = 1; for(var e9 = 0; e9 < 9; e9++) S.embers.push({x:g.x1 + (Math.random() - .5)*G.B, y:g.y1 - G.B*0.2, vx:(Math.random() - .5)*70, vy:-60 - Math.random()*90, r:1.4 + Math.random()*2, t:0, T:0.8 + Math.random()*0.6}); sound('oven_in', .5, 0.8); return false; });
      if(S.phone && !S.over && S.intro > 1){ var ph = S.phone; if(ph.hop > 0) ph.hop -= dt;
        if(ph.ring > 0){ var pb9 = ph.ring; ph.ring -= dt; if(Math.floor(pb9/1.1) !== Math.floor(ph.ring/1.1)){ sound('shop_bell', .4, 1.35); C.haptic(6); } if(ph.ring <= 0){ ph.left--; ph.wait = 14; float(phonePos().x + G.B*0.6, phonePos().y, C.t('bkPhoneNo'), '#ffffff', 14); } }
        else if(ph.left > 0 && (ph.wait -= dt) <= 0 && S.next < S.orders.length){ ph.ring = 10; sound('shop_bell', .45, 1.35); C.haptic([10, 40, 10]); } }
      S.orders.forEach(function(o){ if(o.cup > 0) o.cup -= dt; });
      for(var th2 = 0; th2 < 3; th2++) if(tubHop[th2] > 0) tubHop[th2] -= dt;
      S.pot.forEach(function(b, i){
        if(!b) return; var was = b.t; if(!(S.mittT > 0 && b.t >= BOIL)) b.t += dt; if(!(was < BOIL + KEEP && b.t >= BOIL + KEEP)) return;
        var held = S.drag && S.drag.kind === 'boiled' && S.drag.i === i && S.drag.moved, p = held ? {x:S.drag.x, y:S.drag.y - 10} : potSlot(i); if(S.drag && S.drag.kind === 'boiled' && S.drag.i === i) S.drag = null; if(S.sel === i) S.sel = -1;
        S.pot[i] = null; S.mistakes++; float(p.x, p.y - G.B*0.6, C.t('bkSoft'), '#f6b49c', 18); puff(p.x, p.y, 'rgba(255,244,220,.9)', 10); if(!held && C.fx && C.fx.burst) C.fx.burst(p.x, p.y, 5, 'mix'); sound('splash', .7, .8, C.sfx.bumpTone); C.haptic([12, 30, 18]); api.refresh();
      });
      S.oven.forEach(function(b, i){
        if(!b) return; var was = b.t; if(!(S.mittT > 0 && b.t >= P.bake)) b.t += b.t < P.bake && lowFire() ? dt*0.4 : dt;
        if(was < P.bake && b.t >= P.bake){ sound('ding', .45, 1 + i*0.04, C.sfx.dropTone); }
        if(was < P.bake + P.burn && b.t >= P.bake + P.burn){ if(S.drag && S.drag.kind === 'baked' && S.drag.i === i) S.drag = null; S.mistakes++; var p = ovenSlot(i); float(p.x, p.y - G.B*0.6, C.t('bkBurnt'), '#f6b49c', 18); puff(p.x, p.y, 'rgba(60,50,45,.7)', 10); sound('sizzle', .7, 1, C.sfx.bumpTone); }
      });
      for(var i = S.fly.length - 1; i >= 0; i--){ var f = S.fly[i]; f.t += dt; if(f.t >= f.T){ S.fly.splice(i, 1); if(f.to === 'card') deliver(f); else if(f.to === 'basket') sound('basket', .45); } }

      S.counter.forEach(function(oi, s){
        if(oi < 0) return; var o = S.orders[oi];
        if(o.hop > 0) o.hop -= dt;
        if(o.state === 'arriving'){ o.inT += dt; if(o.inT >= 0.45){ o.state = 'here'; } return; }
        if(o.state === 'here'){
          o.t += dt;
          if(o.t >= o.pat && !S.fly.some(function(f){ return f.to === 'card' && f.slot === s; })){
            o.state = 'leaving'; o.leaveT = 0; o.mood = -1; S.mistakes++; var cr = cardRect(s); float(cr.x + cr.w/2, cr.y - 8, C.t('bkLeft'), '#f6b49c', 17); sound('grumble', .6, 1, C.sfx.bumpTone);
          }
          return;
        }
        if(o.state === 'leaving'){ o.leaveT += dt; if(o.leaveT > 1.2){ o.state = o.mood > 0 ? 'done' : 'gone'; S.counter[s] = -1; S.arriveT = Math.max(S.arriveT, 1.2); } }
      });
      if(S.next < S.orders.length && S.counter.indexOf(-1) >= 0){
        S.arriveT -= dt;
        if(S.arriveT <= 0){
          var s2 = S.counter.indexOf(-1), o2 = S.orders[S.next];
          if(C.snd) C.snd('shop_bell', .3);
          o2.state = 'arriving'; o2.inT = 0; o2.t = 0; o2.pat = P.patience*(api.room || 1) + o2.want.length*7 + o2.want.filter(function(x){ return x >= 3; }).length*6 + (S.next === 0 ? 20 : 0) + (P.rack ? 10 : 0);
          S.counter[s2] = S.next++; S.arriveT = S.next < P.counter ? 1.4 : 2.4;
        }
      }
      for(i = S.parts.length - 1; i >= 0; i--){ var p2 = S.parts[i]; p2.life += dt; if(p2.life > p2.T){ S.parts.splice(i, 1); continue; } p2.vy += (p2.g || 0)*dt; p2.x += p2.vx*dt; p2.y += p2.vy*dt; if(p2.rot != null) p2.rot += (p2.vr || 0)*dt; }
      for(i = S.floats.length - 1; i >= 0; i--){ var fl = S.floats[i]; fl.t += dt; fl.y -= 30*dt; if(fl.t > fl.T) S.floats.splice(i, 1); }
      if(!S.over && S.next >= S.orders.length && S.counter.every(function(v){ return v < 0; }) && !S.fly.length){ S.over = true; S.winT = 0; }
      if(S.winT >= 0){
        S.winT += dt;
        if(S.winT > 0.5){ S.winT = -1; inst.status = 'won';
          inst.result = {stars:S.mistakes === 0 ? 3 : S.mistakes <= 2 ? 2 : 1, coins:S.earned}; api.refresh(); }
      }
    }
    function hint(){
      if(S.over) return false;
      var mv = inst.nextMove(); if(!mv) return false;
      if(!api.spend(C.COST.hint)) return false;
      S.hint = mv; S.hintT = 5; C.sfx.coin(); return true;
    }
    inst.layout = layoutG; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.pointer = pointer;
    inst.down = function(x, y){ pointer('down', x, y); pointer('up', x, y); };
    inst.booster = function(id){ return id === 'hint' ? hint() : id === 'pin' ? pin() : id === 'mitt' ? mitt() : id === 'coffee' ? coffee() : false; };
    inst.boosterState = function(id){
      if(id === 'hint') return {disabled:S.over, on:S.hintT > 0, cost:C.COST.hint};
      if(id === 'pin') return C.pw.state(id, S.over || (S.rings >= RINGS && !S.ice));
      if(id === 'mitt') return C.pw.state(id, S.over, S.mittT > 0);
      if(id === 'coffee') return C.pw.state(id, S.over || !S.counter.some(function(oi){ return oi >= 0 && S.orders[oi].state === 'here'; }));
      return {disabled:true, on:false, cost:0};
    };
    inst.hud = function(){ return {main:String(S.orders.length - S.served - S.orders.filter(function(o){ return o.state === 'gone'; }).length), sub:C.t('bkLeftHud')}; };
    inst.limRef = function(){ return S.orders.length; };
    inst.state = S; inst.__at = function(){ return {ring:S.rings ? ringSlot(S.rings - 1) : null, pot:{x:G.potX, y:G.potY}, tray:[0, 1, 2].map(trayPos), oven:S.oven.map(function(b, i){ return ovenSlot(i); }), card:S.counter.map(function(oi, s){ var r = cardRect(s); return {x:r.x + r.w/2, y:r.y + r.h/2}; })}; };
    inst.busy = function(){ return S.fly.length > 0; };

    inst.nextMove = function(){
      if(S.over) return null;
      if(S.phone && S.phone.ring > 0 && S.phone.ring < 9) return {a:'phone'}; if(lowFire() && !S.logs.length) return {a:'logs'};
      var need = needs(), i;
      for(i = 0; i < S.basket.length; i++) if(whoWants(S.basket[i]).length && !(P.rack && S.hotT[i] > 0)) return {a:'bk', j:i};
      for(i = 0; i < S.oven.length; i++){ var b = S.oven[i]; if(b && b.t >= P.bake && b.t < P.bake + P.burn){
        if(P.rack){ if(S.basket.length >= BASKET){ var fr = S.basket.findIndex(function(k){ return !whoWants(k).length; }); if(fr >= 0) return {a:'bk', j:fr}; continue; } }
        var nd = need; if(P.rack){ nd = need.slice(); S.basket.forEach(function(k){ nd[k]--; }); }
        if(nd[b.k] > 0) return {a:'oven', i:i};
        var tt = spreadFor(nd, b.k); if(tt) return {a:'top', i:i, t:tt};
        if(S.basket.length < BASKET) return {a:'oven', i:i}; } }
      for(i = 0; i < S.oven.length; i++){ b = S.oven[i]; if(b && b.t >= P.bake + P.burn) return {a:'oven', i:i}; }
      if(S.cover >= 0 && S.pot.some(function(b3){ return b3 && b3.t >= BOIL; })) return {a:'flour', k:S.cover};

      var short = [needKind(need, 0), needKind(need, 1), needKind(need, 2)];
      S.oven.forEach(function(b2){ if(b2 && b2.t < P.bake + P.burn) short[b2.k]--; });
      S.basket.forEach(function(k){ short[k % 3]--; });
      var want = -1, most = 0; short.forEach(function(v, k){ if(v > most && k < P.kinds){ most = v; want = k; } });
      if(want < 0 && S.next < S.orders.length){ var up = S.orders[S.next].want, left = up.map(function(x){ return x % 3; });
        S.oven.forEach(function(b2){ if(b2){ var j = left.indexOf(b2.k); if(j >= 0) left.splice(j, 1); } });
        S.basket.forEach(function(k){ var j = left.indexOf(k % 3); if(j >= 0) left.splice(j, 1); });
        if(left.length && S.basket.length + S.oven.filter(Boolean).length < BASKET) want = left[0]; }
      var ready = S.pot.findIndex(function(b2){ return b2 && b2.t >= BOIL; });
      if(want >= 0 && S.cover === want) return {a:'flour', k:want};
      if(want >= 0 && P.seeds && S.seedsLeft[want] <= 0) return S.refill[want] > 0 ? null : {a:'refill', k:want};
      if(want >= 0 && ready >= 0 && freeOven() < 0 && S.crate) return {a:'crate'};
      if(want >= 0 && ready >= 0 && freeOven() >= 0) return {a:'seed', p:ready, k:want};
      var inPot = S.pot.filter(Boolean).length, total = Math.max(0, short.reduce(function(a, v){ return a + Math.max(0, v); }, 0)) + (S.next < S.orders.length ? 1 : 0);
      if(S.rings && S.pot.indexOf(null) >= 0 && inPot < total) return {a:'boil'};
      if(S.rings + inPot < total && S.rings < RINGS) return S.ice > 0 ? {a:'thaw'} : {a:'dough'};
      return null;
    };
    inst.where = function(m){


      if(m.a === 'oven'){
        var o6 = ovenSlot(m.i), b6 = S.oven[m.i], s6 = b6 ? cardFor(b6.k) : -1, to6;
        if(s6 >= 0){ var cr6 = cardRect(s6); to6 = {x:cr6.x + cr6.w*0.6, y:cr6.y + cr6.h*0.5}; } else to6 = {x:G.bkX, y:G.potY};
        return {x:o6.x, y:o6.y, drag:true, x2:to6.x, y2:to6.y};
      }
      if(m.a === 'bk'){ var b7 = basketSlot(m.j), w7 = whoWants(S.basket[m.j])[0], cr7 = w7 >= 0 ? cardRect(w7) : null;
        return cr7 ? {x:b7.x, y:b7.y, drag:true, x2:cr7.x + cr7.w*0.6, y2:cr7.y + cr7.h*0.5} : b7; }
      if(m.a === 'dough'){ var d6 = doughPos(); return {x:d6.x, y:d6.y, hold:HOLD + 0.1}; }
      if(m.a === 'thaw') return doughPos(); if(m.a === 'logs') return logPos(); if(m.a === 'phone') return phonePos();
      if(m.a === 'flour' || m.a === 'refill') return trayPos(m.k);
      if(m.a === 'crate') return S.crate ? ovenSlot(S.crate.i) : {x:G.W/2, y:G.H/2};
      if(m.a === 'boil'){ var r6 = ringSlot(S.rings - 1); return {x:r6.x, y:r6.y, drag:true, x2:G.potX, y2:G.potY}; }
      if(m.a === 'top'){ var o5 = ovenSlot(m.i), t5 = tubPos(m.t); return {x:o5.x, y:o5.y, drag:true, x2:t5.x, y2:t5.y}; }
      if(m.a === 'boil') return ringSlot(S.rings - 1);
      if(m.a === 'seed'){ var p = potSlot(m.p), t = trayPos(m.k); return {x:p.x, y:p.y, drag:true, x2:t.x, y2:t.y}; }
      return {x:G.W/2, y:G.H/2};
    };
    inst.spot = function(id){
      var b = G.B, at = function(p, k){ return p ? {x:p.x, y:p.y, r:b*(k || .75)} : null; }, card = function(s){ var r = cardRect(s); return {x:r.x + r.w/2, y:r.y + r.h/2, w:r.w + 8, h:r.h + 8}; };
      if(id === 'about') return [card(Math.max(0, S.counter.findIndex(function(v){ return v >= 0; }))), at(doughPos())];
      return id === 'bk_soft' ? [at({x:G.potX, y:G.potY - G.potH*.1}, 1.35)] : id === 'bk_frozen' ? [at(doughPos())] : id === 'bk_flour' || id === 'bk_seeds' ? [0, 1, 2].map(function(i){ return at(trayPos(i)); }) : id === 'bk_crate' && S.crate ? [at(ovenSlot(S.crate.i))] : id === 'bk_box' ? [card(Math.max(0, S.counter.findIndex(function(v){ return v >= 0; })))] : id === 'bk_fire' ? [at(logPos(), .9)] : id === 'bk_phone' ? [at(phonePos(), .9)] : id === 'bk_rack' ? [at({x:G.bkX, y:G.potY - G.bkH*.2}, 1.3)] : null;
    };
    inst.coachNow = function(){
      if(!S.over && P.tops && !S.spreadShown){ var mv2 = inst.nextMove(); if(mv2 && mv2.a === 'top' && !C.save.seenTwist.bk_spread) return true; }
      return S.tut > 0 && !S.over && S.counter.some(function(v){ return v >= 0; }); };
    inst.coachMove = function(){
      var mv = inst.nextMove(); if(!mv || !G) return null;
      var w = inst.where(mv), txt = C.t(mv.a === 'thaw' ? 'coBagelThaw' : mv.a === 'flour' ? 'coBagelFlour' : mv.a === 'refill' ? 'coBagelRefill' : mv.a === 'crate' ? 'coBagelCrate' : mv.a === 'logs' ? 'coBagelLogs' : mv.a === 'phone' ? 'coBagelPhone' : mv.a === 'dough' ? 'coBagelDough' : mv.a === 'boil' ? 'coBagelBoil' : mv.a === 'seed' ? 'coBagelSeed' : mv.a === 'top' ? 'coBagelSpread' : 'coBagelServe');
      return w.drag ? {kind:'drag', x:w.x, y:w.y, x2:w.x2, y2:w.y2, r:G.B*0.55, text:txt} : w.hold ? {kind:'hold', x:w.x, y:w.y, r:G.B*0.6, text:txt} : {kind:'tap', x:w.x, y:w.y, r:G.B*0.6, text:txt};
    };
    return inst;
  }
  window.Games = window.Games || {};
  window.Games.bagel = {warm:preload, id:'bagel', titleKey:'gameBagel', boosters:['hint'], ambience:'amb_bakery', sounds:['dough', 'splash', 'seeds', 'oven_in', 'ding', 'sizzle', 'bin', 'pack', 'register', 'grumble', 'basket', 'clay_pick', 'shop_bell'], generate:generate, create:create, preload:preload, _logic:{params:params, generate:generate}};
})();
