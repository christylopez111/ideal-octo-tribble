










(function(){
  'use strict';
  var C = window.Core, UI = null, starsFn = function(){ return 0; };
  var LM = [
    {id:'clock',     en:'Old Port Clock Tower',   fr:'Tour de l’Horloge'},
    {id:'notredame', en:'Notre-Dame Basilica',    fr:'Basilique Notre-Dame'},
    {id:'plateau',   en:'Plateau staircases',     fr:'Escaliers du Plateau'},
    {id:'bakery',    en:'Mile End bagel bakery',  fr:'Boulangerie du Mile End'},
    {id:'market',    en:'Jean-Talon Market',      fr:'Marché Jean-Talon'},
    {id:'cross',     en:'Mount Royal Cross',      fr:'Croix du mont Royal'},
    {id:'stadium',   en:'Olympic Stadium',        fr:'Stade olympique'},
    {id:'biosphere', en:'The Biosphere',          fr:'La Biosphère'},
    {id:'habitat',   en:'Habitat 67',             fr:'Habitat 67'},
    {id:'lachine',   en:'Lachine Canal',          fr:'Canal de Lachine'},

    {id:'bonsecours',en:'Bonsecours Market',      fr:'Marché Bonsecours'},
    {id:'ramezay',   en:'Château Ramezay',        fr:'Château Ramezay'},
    {id:'atwater',   en:'Atwater Market',         fr:'Marché Atwater'},
    {id:'oratory',   en:'Saint Joseph’s Oratory', fr:'Oratoire Saint-Joseph'}
  ];



  var MORE = [
    {id:'bridge',     en:'Jacques-Cartier Bridge', fr:'Pont Jacques-Cartier', st:1, at:251},
    {id:'chalet',     en:'Mount Royal Chalet',     fr:'Chalet du Mont-Royal', st:1, at:330},
    {id:'beaver',     en:'Beaver Lake',            fr:'Lac aux Castors',      st:1, at:410},
    {id:'garden',     en:'Botanical Garden',       fr:'Jardin botanique',     st:1, at:501},
    {id:'lafontaine', en:'La Fontaine Park',       fr:'Parc La Fontaine',     st:1, at:580},
    {id:'windsor',    en:'Windsor Station',        fr:'Gare Windsor',         st:1, at:660},
    {id:'levis',      en:'Lévis Tower',            fr:'Tour de Lévis',        st:1, at:751},
    {id:'stage',      en:'Festival stage',         fr:'Scène des festivals',  st:1, at:850}
  ];
  LM = LM.concat(MORE);
  var STEPS = 5;
  var TXT = {
    en:{title:'Restore Montréal', step:['Clear the rubble', 'Repair', 'Paint', 'Decorate', 'Bring it to life'], go:'Restore', need:'{n} more ★ needed.<span> Win levels to earn stars!</span>',
        have:'You have {n} ★', done:'Restored!', allDone:'Montréal is fully restored. Thank you!', allDoneN:'Montréal is fully restored. Thank you, {name}!', back:'Done', chip:'Restore', chipReady:'Ready!',
        newBit:'{x} is back!', lockedL:'Coming up next', opens:'Opens at level {n}', opensNote:'This neighbour arrives at level {n}.'},
    fr:{title:'Rénove Montréal', step:['Dégager les débris', 'Réparer', 'Peindre', 'Décorer', 'Lui redonner vie'], go:'Rénover', need:'Encore {n} ★.<span> Gagne des niveaux pour en obtenir!</span>',
        have:'Tu as {n} ★', done:'Rénové!', allDone:'Montréal est entièrement rénovée. Merci!', allDoneN:'Montréal est entièrement rénovée. Merci, {name}!', back:'Terminé', chip:'Rénover', chipReady:'Prêt!',
        newBit:'{x} est de retour!', lockedL:'À venir', opens:'Ouvre au niveau {n}', opensNote:'Ce voisin arrive au niveau {n}.'}
  };
  function tx(k){ var L = TXT[C.save.lang === 'fr' ? 'fr' : 'en']; return L[k]; }
  function nameOf(l){ return C.save.lang === 'fr' ? l.fr : l.en; }


  function cost(i, s){ return Math.round((24 + 7*i)*[4, 4, 5, 5, 6][s]/24); }
  function st(){
    var r = C.save.restore;
    if(!r || typeof r !== 'object'){ r = C.save.restore = {done:0, spent:0}; }
    if(!(r.done >= 0)) r.done = 0; if(!(r.spent >= 0)) r.spent = 0;
    return r;
  }
  function have(){ return Math.max(0, starsFn() - st().spent); }

  function opensAt(c){ var l = c ? LM[c.i] : null; return l && l.at && c.s === 0 && (C.save.reached || 1) < l.at ? l.at : 0; }
  function cur(){ var d = st().done; return d >= LM.length*STEPS ? null : {i:Math.floor(d/STEPS), s:d % STEPS}; }
  function img(n){ return 'assets/ui/' + n + '.webp'; }

  var STAGED = {};
  function stages(l, cb){
    if(STAGED[l.id] !== undefined){ cb(STAGED[l.id]); return; }
    var ims = [], left = STEPS, bad = false;
    for(var k = 1; k <= STEPS; k++) (function(k){
      var im = new Image(); ims[k] = im;
      im.onload = im.onerror = function(e){ if(e.type === 'error') bad = true; if(--left === 0){ STAGED[l.id] = bad ? null : ims; cb(STAGED[l.id]); } };
      im.src = img('lm_' + l.id + '_st' + k);
    })(k);
  }
  function finalImg(l){ return STAGED[l.id] || l.st ? img('lm_' + l.id + '_st' + STEPS) : img('lm_' + l.id + '_1'); }
  function chip(){
    var c = cur();
    if(!c) return {img:finalImg(LM[LM.length - 1]), label:tx('done'), ready:false};
    var need = cost(c.i, c.s), gate = opensAt(c);
    if(gate) return {img:img('lm_' + LM[c.i].id + '_0'), label:tx('opens').replace('{n}', gate), ready:false};
    return {img:img('lm_' + LM[c.i].id + '_0'), label:have() >= need ? tx('chipReady') : have() + ' / ' + need + ' ★', ready:have() >= need};
  }


  var anim = null;
  function drawScene(cv, a, b, p, t, sparks){
    var c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    if(!a.complete || !b.complete || !a.naturalWidth) return;
    var k = Math.min(W/a.naturalWidth, H/a.naturalHeight), w = a.naturalWidth*k, h = a.naturalHeight*k, x = (W - w)/2, y = (H - h)/2;

    c.save(); C.softShade(c, W/2, y + h*0.94, w*0.42, h*0.06, .18); c.restore();
    c.drawImage(a, x, y, w, h);
    if(p > 0){
      var edge = y + h*(1 - p);
      c.save(); c.beginPath(); c.moveTo(x - 2, y + h + 2);
      for(var i = 0; i <= 24; i++){ var u = i/24, xx = x + w*u, yy = p >= 1 ? y - 20 : edge + Math.sin(u*9 + t*3)*h*0.018 + Math.sin(u*23 - t*2)*h*0.008; c.lineTo(xx, yy); }
      c.lineTo(x + w + 2, y + h + 2); c.closePath(); c.clip();
      var bk = Math.min(W/b.naturalWidth, H/b.naturalHeight), bw = b.naturalWidth*bk, bh = b.naturalHeight*bk;
      c.drawImage(b, (W - bw)/2, (H - bh)/2, bw, bh); c.restore();
      if(p < 1 && p > 0.01){
        c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createLinearGradient(0, edge - h*0.04, 0, edge + h*0.03);
        g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(0.6, 'rgba(255,236,180,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = g; c.fillRect(x, edge - h*0.04, w, h*0.07); c.restore();
      }
    }
    (sparks || []).forEach(function(s){
      var u = s.t/s.T; if(u >= 1) return;
      if(s.dust){ C.smoke(c, s.x, s.y, s.r*(1 + u*1.8), 0.55*(1 - u), s.t, true); return; }
      c.save(); c.globalAlpha = 1 - u; c.translate(s.x, s.y); c.rotate(s.t*4 + s.r);
      c.fillStyle = s.col; c.beginPath();
      for(var j = 0; j < 8; j++){ var rr = j % 2 ? s.r*0.35 : s.r; c.lineTo(Math.cos(j*0.785)*rr, Math.sin(j*0.785)*rr); }
      c.closePath(); c.fill(); c.restore();
    });
  }


  var WK = {
    clear:{r:453/456, m:.661, q:[[0,.22,0],[1,.30,.08,'scratch',12],[2,.20,.1],[3,.13,.3,'ui_whoosh'],[4,.24,.5,'thud',14],[1,.28,.58,'scratch',12],[2,.18,.6],[3,.13,.8,'ui_whoosh'],[4,.24,1,'thud',14],[5,.55,1]]},
    repair:{r:434/450, m:.645, q:[[0,.20,0],[1,.10,0],[2,.20,0],[3,.06,0],[4,.20,.34,'thud_heavy',26],[1,.10,.34],[2,.16,.34],[3,.06,.34],[4,.20,.67,'thud_heavy',26],[1,.10,.67],[2,.22,.67],[3,.06,.67],[4,.24,1,'thud_heavy',34],[5,.6,1]]},
    paint:{r:416/448, m:.572, q:[[0,.34,0,'pour'],[1,.24,.02],[2,.18,.14,'roll*',6],[3,.16,.28],[4,.22,.46],[3,.14,.54,'roll*',6],[2,.18,.66],[3,.16,.8,'roll*',6],[4,.24,1],[5,.65,1]]},
    decor:{r:404/447, m:.624, q:[[0,.34,0,'clay_pick'],[1,.30,.15],[2,.26,.35],[3,.30,.6],[4,.34,.9,'cone_set',16],[5,.16,1,'happy'],[4,.12,1],[5,.16,1],[4,.12,1],[5,.5,1]]},
    open:{r:486/465, m:.554, q:[[0,.42,0],[1,.24,.1,'flick',18],[2,.36,.4],[3,.24,.7,'happy'],[4,.34,1,null,24],[3,.16,1],[4,.34,1,null,16],[5,.6,1]]}
  }, WKS = ['clear', 'repair', 'paint', 'decor', 'open'];
  function wkImg(s){ return img('wk_' + WKS[s]); }
  function worker(card, cv, s){
    var w = WK[WKS[s]], el = document.createElement('div'), cr = card.getBoundingClientRect(), v = cv.getBoundingClientRect(), z = cr.width/(card.offsetWidth || cr.width), h = Math.max(104, Math.min(196, v.height/z*.60)), k = -1, T = 0, skip = false;
    el.className = 'rs-wk'; el.innerHTML = '<i></i>'; var i = el.firstChild; i.style.backgroundImage = 'url(' + wkImg(s) + ')'; el.style.height = h.toFixed(0) + 'px'; el.style.width = (h*w.r).toFixed(0) + 'px';
    var mid = Math.min((v.right - cr.left)/z - h*.36, card.clientWidth - h*.42); el.style.left = (mid - h*w.r*w.m).toFixed(0) + 'px'; el.style.top = ((v.bottom - cr.top)/z - h - 3).toFixed(0) + 'px'; card.appendChild(el);
    w.q.forEach(function(q){ T += q[1]; }); function tap(){ skip = true; } cv.addEventListener('pointerdown', tap); el.addEventListener('pointerdown', tap);
    return {T:T, el:el, off:function(){ cv.removeEventListener('pointerdown', tap); el.classList.add('bye'); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 240); },
      u:function(t){ if(skip) t = Math.max(t, T); var a = 0, n, q, was; for(n = 0; n < w.q.length - 1 && t >= a + w.q[n][1]; n++) a += w.q[n][1]; q = w.q[n];
        if(n !== k){ for(var b = skip ? n : k + 1; b <= n; b++){ var e = w.q[b]; if(e[3] && !skip && C.snd) C.snd(e[3], .5, .94 + Math.random()*.12); if(e[4] && !skip) C.haptic([e[4]]); } k = n; i.style.backgroundPosition = (q[0]*20) + '% 0'; if(q[4] >= 20 && !skip){ cv.classList.remove('rs-hit'); void cv.offsetWidth; cv.classList.add('rs-hit'); } }
        was = n ? w.q[n - 1][2] : 0; return {p:was + (q[2] - was)*Math.min(1, (t - a)/Math.min(q[1], .16)), moving:q[2] > was && t - a < .2, end:t >= T}; }};
  }
  function startReveal(cv, a, b, p0, p1, done, wk){
    if(anim) cancelAnimationFrame(anim.raf);
    var t0 = performance.now(), sparks = [], last = t0, D = p1 >= 1 ? 1700 : 1300, calm = !!C.save.calm;
    function step(now){
      var t = (now - t0)/1000, dt = Math.min(0.05, (now - last)/1000); last = now;
      var wu = wk ? wk.u(t) : null, u = calm ? 1 : wu ? (wu.end ? 1 : Math.min(.999, t/wk.T)) : Math.min(1, (now - t0)/D), e = wu ? wu.p : u < 0.5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3)/2, p = p0 + (p1 - p0)*e;
      var W = cv.width, H = cv.height;
      if(!calm && u < 1 && (!wu || wu.moving)){
        var k2 = Math.min(W/a.naturalWidth, H/a.naturalHeight), h2 = a.naturalHeight*k2, y2 = (H - h2)/2, ey = y2 + h2*(1 - p);
        if(Math.random() < 0.6) sparks.push({x:W*(0.2 + Math.random()*0.6), y:ey, r:W*0.05, t:0, T:0.9, dust:true});
        for(var q = 0; q < 2; q++) sparks.push({x:W*(0.15 + Math.random()*0.7), y:ey + (Math.random() - 0.5)*10, r:3 + Math.random()*5, t:0, T:0.5 + Math.random()*0.5,
          col:['#ffe08a', '#fff4d0', '#ffd0e0', '#c8f0d8'][(Math.random()*4) | 0], vy:-40 - Math.random()*60});
      }
      sparks.forEach(function(s){ s.t += dt; if(s.vy) s.y += s.vy*dt; else s.y -= 14*dt; });
      sparks = sparks.filter(function(s){ return s.t < s.T; });
      drawScene(cv, a, b, p, t, sparks);
      if(u < 1 || sparks.length) anim = {raf:requestAnimationFrame(step)};
      else { anim = null; if(done) done(); }
    }
    anim = {raf:requestAnimationFrame(step)};
  }


  var FACE = {};
  function faceOf(id, cb){
    if(FACE[id] !== undefined){ if(cb) cb(FACE[id]); return; }
    var im = new Image(); im.onload = function(){ FACE[id] = true; if(cb) cb(true); }; im.onerror = function(){ FACE[id] = false; if(cb) cb(false); };
    im.src = img('ch_' + id);
  }
  function story(l){ var S = window.RestoreStory && window.RestoreStory[l.id]; if(!S) return null; var L = C.save.lang === 'fr' ? 'fr' : 'en'; return {who:S.who[L], ask:S[L].ask, r:S[L].r, ti:S[L].ti}; }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]; }); }
  var TI = 'Ti\u2011Cône';



  var MOOD = {};
  function moodsOf(id, cb){
    if(MOOD[id] !== undefined){ if(cb && MOOD[id] !== 0) cb(); return; }
    MOOD[id] = 0; var left = 2, ok = true, end = function(){ if(--left === 0){ MOOD[id] = ok ? 2 : 1; if(cb) cb(); } };
    ['w', 'h'].forEach(function(m){ var im = new Image(); im.onload = end; im.onerror = function(){ ok = false; end(); }; im.src = img('ch_' + id + '_' + m); });
  }


  function blinkCSS(id){ var h = 0, i; for(i = 0; i < id.length; i++) h = (h*31 + id.charCodeAt(i)) % 97; return ';--bl:url(' + img('ch_' + id + '_b') + ');--bd:-' + (h % 40)/10 + 's'; }
  function faceImg(id, mood){ return img('ch_' + id + (mood && MOOD[id] === 2 ? '_' + mood : '')); }
  function moodAt(s){ return s === 0 ? 'w' : s >= 4 ? 'h' : ''; }
  function sayHTML(l, who, text, cone, mood){
    var has = !cone && FACE[l.id] === true;
    return '<div class="rs-say' + (cone ? ' cone' : '') + (has && mood ? ' m-' + mood : '') + '"' + (has ? ' data-mood="' + (mood || '') + '"' : '') + '><i class="rs-face" style="background-image:url(' + (has ? faceImg(l.id, mood) : img(cone ? 'tc_thumb' : 'tc_point')) + ')' + (has ? blinkCSS(l.id) : '') + '"></i>' +
      '<p><b>' + esc(cone ? TI : who) + '</b>' + esc(text) + '</p></div>';
  }

  function finale(l, after){
    var S = story(l); if(!S){ after(); return; }
    var pages = [[false, S.who, S.r[4]], [true, TI, S.ti], ['keep', (C.who() ? dtx('givesN').replace('{name}', C.who()) : dtx('gives')).replace('{who}', S.who.split(',')[0]), keepName(l)]], k = 0;
    (function page(){
      var pg = pages[k], has = !pg[0] && FACE[l.id] === true; if(pg[0] === 'keep' && C.sfx.star) C.sfx.star(3);
      UI.open('<div class="rs rs-story"><h2>' + esc(nameOf(l)) + '</h2>' +
        '<div class="rs-big' + (pg[0] === 'keep' ? ' keep' : '') + (has ? ' m-h' : '') + '" style="background-image:url(' + (pg[0] === 'keep' ? img('ks_' + l.id) : has ? faceImg(l.id, 'h') : img(pg[0] ? 'tc_amazed' : 'tc_cheer')) + ')"></div>' +
        '<p class="rs-who">' + esc(pg[1]) + '</p><p class="rs-line">' + esc(pg[2]) + '</p>' +
        '<div class="stack"><button class="btn" id="rsNext">' + (k < pages.length - 1 ? (C.save.lang === 'fr' ? 'Suivant' : 'Next') : C.t('continueBtn')) + '</button></div></div>');
      var card = document.querySelector('#overlay .card'); if(card) card.classList.add('rscard', 'rs-again');
      var b = document.getElementById('rsNext');
      if(b) b.onclick = function(){ if(C.sfx.tap) C.sfx.tap(); k++; if(k < pages.length) page(); else after(); };
    })();
  }


  var DC = {lamp:['Lamp', 'Lampadaire', 122], bench:['Bench', 'Banc', 72], planter:['Flowers', 'Fleurs', 74], tree:['Tree', 'Arbre', 128], fountain:['Fountain', 'Fontaine', 84],
            stall:['Stall', 'Kiosque', 108], flags:['Flags', 'Fanions', 112], bike:['Bike', 'Vélo', 74], sign:['Sign', 'Panneau', 88], pet:['A regular', 'Un habitué', 72],
            statue:['Statue', 'Statue', 108], extra:['Surprise', 'Surprise', 80]};
  var SPOTS = {clock:['lamp', 'bench', 'flags', 'pet', 'statue'], notredame:['lamp', 'planter', 'bench', 'statue', 'pet'], plateau:['tree', 'bike', 'planter', 'pet', 'bench'],
               bakery:['sign', 'bench', 'bike', 'planter', 'pet'], market:['stall', 'planter', 'sign', 'extra', 'flags'], cross:['tree', 'bench', 'lamp', 'statue', 'extra'],
               stadium:['flags', 'stall', 'bench', 'statue', 'tree'], biosphere:['tree', 'fountain', 'sign', 'bench', 'bike'], habitat:['planter', 'tree', 'lamp', 'fountain', 'bike'],
               lachine:['bike', 'bench', 'tree', 'flags', 'pet'], bonsecours:['lamp', 'stall', 'flags', 'planter', 'bench'], ramezay:['fountain', 'planter', 'tree', 'bench', 'statue'],
               atwater:['stall', 'bike', 'planter', 'extra', 'sign'], oratory:['lamp', 'planter', 'tree', 'fountain', 'statue'],
               bridge:['lamp', 'flags', 'bench', 'bike', 'sign'], chalet:['bench', 'planter', 'lamp', 'statue', 'pet'], beaver:['bench', 'tree', 'bike', 'planter', 'pet'],
               garden:['planter', 'fountain', 'bench', 'tree', 'statue'], lafontaine:['bench', 'lamp', 'planter', 'bike', 'pet'], windsor:['lamp', 'sign', 'bench', 'planter', 'stall'],
               levis:['tree', 'bench', 'flags', 'lamp', 'statue'], stage:['flags', 'stall', 'lamp', 'planter', 'extra']};
  var NSPOT = 5;
  var DTX = {
    en:{title:'Decorate', add:'Add', pick:'Pick one of the three', full:'Fully decorated!', chip:'Decorate', keeps:'Keepsakes', gives:'{who} gives you a keepsake:', givesN:'{who} has a keepsake for you, {name}:', allN:'It has never looked this good. Thank you, {name}.', need:'{n} more ★ needed',
        ask:{lamp:'It gets dark early here. Which lamp do you like?', bench:'People will want to sit and look. Pick a bench.', planter:'A little colour by the door? Choose the flowers.',
             tree:'Some shade would be nice. Which tree?', fountain:'I have always wanted a fountain here. Which one?', stall:'A stall would bring people. What should it sell?',
             flags:'Something to flutter in the wind. Your pick.', bike:'People will come by bike. Which one parks here?', sign:'Visitors need to find us. Choose a sign.',
             pet:'Every good place has a regular. Who moves in?', statue:'A statue for the square! Which one?', extra:'One last touch, just for fun. You choose.'},
        thanks:['Perfect. I would not change a thing.', 'Look at that. It feels like home.', 'Good eye! Everyone will notice.', 'Yes! That is the one I hoped for.'],
        all:'It has never looked this good. Thank you, truly.',
        keep:{clock:'the clock key', notredame:'a bronze bell', plateau:'a paintbrush', bakery:'a sesame bagel', market:'a ripe tomato', cross:'a pine cone', stadium:'a whistle',
              biosphere:'a leaf under glass', habitat:'rolled plans', lachine:'a toy boat', bonsecours:'a thimble and thread', ramezay:'a trowel', atwater:'a red tulip', oratory:'a hand bell',
              bridge:'three green rivets', chalet:'binoculars', beaver:'a little oar', garden:'a seedling', lafontaine:'a tiny accordion', windsor:'a red lantern', levis:'a spyglass', stage:'a stage mic'}},
    fr:{title:'Décorer', add:'Ajouter', pick:'Choisis un des trois', full:'Entièrement décoré!', chip:'Décorer', keeps:'Souvenirs', gives:'{who} t’offre un souvenir :', givesN:'{who} a un souvenir pour toi, {name} :', allN:'Ça n’a jamais été aussi beau. Merci, {name}.', need:'Encore {n} ★',
        ask:{lamp:'Il fait noir tôt, ici. Quel lampadaire préfères-tu?', bench:'Les gens voudront s’asseoir et regarder. Choisis un banc.', planter:'Un peu de couleur près de la porte? Choisis les fleurs.',
             tree:'Un peu d’ombre ferait du bien. Quel arbre?', fountain:'J’ai toujours voulu une fontaine ici. Laquelle?', stall:'Un kiosque attirerait du monde. Qu’est-ce qu’on y vend?',
             flags:'Quelque chose qui flotte au vent. À toi de choisir.', bike:'Les gens viendront à vélo. Lequel se stationne ici?', sign:'Les visiteurs doivent nous trouver. Choisis un panneau.',
             pet:'Tout bon endroit a son habitué. Qui s’installe?', statue:'Une statue pour la place! Laquelle?', extra:'Une dernière touche, juste pour le plaisir. Tu choisis.'},
        thanks:['Parfait. Je ne changerais rien.', 'Regarde-moi ça. On se sent chez soi.', 'Bon œil! Tout le monde va le remarquer.', 'Oui! C’est celui que j’espérais.'],
        all:'Ça n’a jamais été aussi beau. Merci, vraiment.',
        keep:{clock:'la clé de l’horloge', notredame:'une cloche de bronze', plateau:'un pinceau', bakery:'un bagel au sésame', market:'une tomate mûre', cross:'une cocotte de pin', stadium:'un sifflet',
              biosphere:'une feuille sous la loupe', habitat:'des plans roulés', lachine:'un petit bateau', bonsecours:'un dé et du fil', ramezay:'une petite pelle', atwater:'une tulipe rouge', oratory:'une clochette',
              bridge:'trois rivets verts', chalet:'des jumelles', beaver:'une petite rame', garden:'une pousse', lafontaine:'un accordéon', windsor:'une lanterne', levis:'une longue-vue', stage:'un micro'}}
  };
  function dtx(k){ return DTX[C.save.lang === 'fr' ? 'fr' : 'en'][k]; }
  function dname(t){ return DC[t][C.save.lang === 'fr' ? 1 : 0]; }
  function decOf(id){ var r = st(); if(!r.dec || typeof r.dec !== 'object') r.dec = {}; var a = r.dec[id]; if(!a || a.length !== NSPOT){ a = r.dec[id] = [-1, -1, -1, -1, -1]; } return a; }
  function decLeft(id){ return decOf(id).filter(function(v){ return v < 0; }).length; }
  function decCost(i){ return 3 + Math.floor(i/3); }
  function restored(){ return Math.min(LM.length, Math.floor(st().done/STEPS)); }
  function decTodo(){ for(var j = 0; j < restored(); j++) if(decLeft(LM[j].id) > 0) return j; return -1; }
  function keepName(l){ return dtx('keep')[l.id] || ''; }
  var DIM = {};
  function dimg(n){ if(!DIM[n]){ DIM[n] = new Image(); DIM[n].src = img(n); } return DIM[n]; }

  function drawDecor(cv, lm, id, sel, T, pops){
    var c = cv.getContext('2d'), W = cv.width, H = cv.height, a = decOf(id), types = SPOTS[id];
    c.clearRect(0, 0, W, H);
    if(lm.complete && lm.naturalWidth){
      var k = Math.min(W*0.80/lm.naturalWidth, H*0.70/lm.naturalHeight), w = lm.naturalWidth*k, h = lm.naturalHeight*k;
      c.drawImage(lm, (W - w)/2, H*0.725 - h, w, h);
    }
    var cx = W/2, cy = H*0.835, rx = W*0.485, ry = H*0.125;
    c.save();
    var kp = dimg('kp_' + id);
    C.softShade(c, cx, cy + 20, rx*0.98, ry*0.95, .16);
    c.fillStyle = '#b79f84'; c.beginPath(); c.ellipse(cx, cy + 12, rx, ry, 0, 0, 6.283); c.fill();
    var g = c.createRadialGradient(cx - rx*0.3, cy - ry*0.6, 10, cx, cy, rx); g.addColorStop(0, '#f1e6d2'); g.addColorStop(1, '#dccbb0');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.283); c.fill();
    if(kp.complete && kp.naturalWidth){
      var kh = H*0.27, kw = kh*kp.naturalWidth/kp.naturalHeight, kx = W*0.905, ky = H*0.80;
      window.Core.softShade(c, kx, H*0.80, kw*0.4, 7, .2);
      window.Core.body(c, kp, kx, ky, kw, kh, T || 0, {still:T == null || !!(window.Core.save && window.Core.save.calm), seed:1.3});
    }
    c.strokeStyle = 'rgba(150,125,95,.28)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(cx, cy, rx*0.72, ry*0.66, 0, 0, 6.283); c.stroke(); c.beginPath(); c.ellipse(cx, cy, rx*0.42, ry*0.34, 0, 0, 6.283); c.stroke();
    c.restore();
    var order = [0, 1, 2, 3, 4].map(function(i){ var x = 0.15 + i*0.175; return {i:i, x:W*x, y:cy + ry*(0.02 + 0.36*Math.cos(Math.PI*(x - 0.5)*1.25))}; }).sort(function(p, q){ return p.y - q.y; });
    order.forEach(function(sp){
      var i = sp.i, t = types[i], style = a[i], ghost = false;
      if(sel && sel.slot === i && sel.style >= 0 && style !== sel.style){ style = sel.style; ghost = a[i] < 0; }
      if(style < 0){
        var on = sel && sel.slot === i, pr = on ? 1 + 0.08*Math.sin(T*5) : 1;
        c.save(); c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = on ? 'rgba(245,150,60,.95)' : 'rgba(150,125,95,.55)';
        c.beginPath(); c.ellipse(sp.x, sp.y, 30*pr, 11*pr, 0, 0, 6.283); c.stroke(); c.restore();
        return;
      }
      var im = dimg('dc_' + t + (style + 1)); if(!im.complete || !im.naturalWidth) return;
      var hh = DC[t][2]*1.32, sc = Math.min(hh/im.naturalHeight, 138/im.naturalWidth), w2 = im.naturalWidth*sc, h2 = im.naturalHeight*sc, pop = 1;
      pops.forEach(function(p){ if(p.slot === i){ var u = Math.min(1, (T - p.t0)/0.45); pop = u < 1 ? 1 + 0.35*Math.sin(u*Math.PI)*(1 - u) + (u < 0.25 ? -0.3*(1 - u/0.25) : 0) : 1; } });
      c.save();
      C.softShade(c, sp.x, sp.y, w2*0.42, Math.max(5, w2*0.1), .2);
      if(ghost) c.globalAlpha = 0.72 + 0.2*Math.sin(T*5);
      c.translate(sp.x, sp.y + 4); c.scale(pop, pop); c.drawImage(im, -w2/2, -h2, w2, h2);
      c.restore();
    });
    pops.forEach(function(p){
      var u = (T - p.t0)/0.8; if(u >= 1) return;
      var sp = order.filter(function(o){ return o.i === p.slot; })[0];
      for(var q = 0; q < 9; q++){ var an = q*0.7 + p.t0, d = 26 + 60*u; c.save(); c.globalAlpha = 1 - u; c.fillStyle = q % 2 ? '#ffd76a' : '#fff';
        c.beginPath(); c.arc(sp.x + Math.cos(an)*d, sp.y - 40 + Math.sin(an)*d*0.7, 4*(1 - u) + 1, 0, 6.283); c.fill(); c.restore(); }
    });
  }
  function showDecor(j, after, keepSel){
    var n = restored(); if(n < 1){ show(after); return; }
    j = Math.max(0, Math.min(n - 1, j));
    var l = LM[j], id = l.id, a = decOf(id), types = SPOTS[id], S = story(l), need = decCost(j);
    var next = a.indexOf(-1), sel = keepSel || {slot:next >= 0 ? next : 0, style:next >= 0 ? -1 : a[0]}, pops = [], said = null;
    function bubble(){
      var txt = said || (next < 0 ? (C.who() ? dtx('allN').replace('{name}', C.who()) : dtx('all')) : dtx('ask')[types[sel.slot]] || dtx('pick'));
      return S ? sayHTML(l, S.who, txt, false, said || next < 0 ? 'h' : '') : '';
    }
    for(var s = 0; s < NSPOT; s++) for(var v = 0; v < 3; v++) dimg('dc_' + types[s] + (v + 1));
    function html(){
      var chips = '', ch = '', t = types[sel.slot], placed = a[sel.slot] >= 0;
      for(var i = 0; i < NSPOT; i++){
        var open = a[i] >= 0 || i === next;
        chips += '<button class="dc-spot' + (i === sel.slot ? ' on' : '') + (a[i] >= 0 ? ' got' : '') + '" data-i="' + i + '"' + (open ? '' : ' disabled') + ' aria-label="' + esc(dname(types[i])) + '">' +
          '<i style="background-image:url(' + img('dc_' + types[i] + ((a[i] >= 0 ? a[i] : 0) + 1)) + ')"></i></button>';
      }
      for(var v2 = 0; v2 < 3; v2++) ch += '<button class="dc-opt' + ((sel.style === v2 || (sel.style < 0 && a[sel.slot] === v2)) ? ' on' : '') + '" data-v="' + v2 + '"><i style="background-image:url(' + img('dc_' + t + (v2 + 1)) + ')"></i></button>';
      var can = !placed && sel.style >= 0, ok = have() >= need;
      return '<div class="rs rs-dec"><h2>' + dtx('title') + '</h2>' +
        '<p class="rs-name dc-nav">' + (n > 1 ? '<button class="dc-arr" id="dcPrev" aria-label="‹">‹</button>' : '') + '<span>' + esc(nameOf(l)) + ' <span>' + (NSPOT - decLeft(id)) + '/' + NSPOT + '</span></span>' +
          (n > 1 ? '<button class="dc-arr" id="dcNext" aria-label="›">›</button>' : '') + '</p>' +
        '<canvas class="rs-cv" width="640" height="560"></canvas>' +
        '<div class="dc-spots">' + chips + '</div>' + bubble() +
        '<p class="dc-what">' + esc(dname(t)) + '</p><div class="dc-opts">' + ch + '</div>' +
        '<div class="stack">' +
          (placed ? '' : '<button class="btn" id="dcAdd"' + (can && ok ? '' : ' disabled') + '>' + (can && !ok ? dtx('need').replace('{n}', need - have()) : dtx('add') + ' · ' + need + ' ★') + '</button>') +
          '<button class="btn alt" id="dcBack">' + tx('back') + '</button></div></div>';
    }
    var lm = new Image(), cv = null, raf = 0, T0 = performance.now(), alive = true;
    function frame(){ if(!alive || !cv || !document.body.contains(cv)){ alive = false; return; } drawDecor(cv, lm, id, sel, (performance.now() - T0)/1000, pops); raf = requestAnimationFrame(frame); }
    function paint(first){
      UI.open(html());
      var card = document.querySelector('#overlay .card'); if(card){ card.classList.add('rscard'); if(!first) card.classList.add('rs-again'); }
      cv = document.querySelector('#overlay .rs-cv'); cancelAnimationFrame(raf); alive = true; frame();
      var q = function(s2){ return document.querySelectorAll('#overlay ' + s2); };
      [].forEach.call(q('.dc-spot'), function(b){ b.onclick = function(){ if(C.sfx.tap) C.sfx.tap(); var i = +b.getAttribute('data-i'); sel = {slot:i, style:a[i] >= 0 ? a[i] : -1}; said = null; paint(); }; });
      [].forEach.call(q('.dc-opt'), function(b){ b.onclick = function(){
        var v = +b.getAttribute('data-v'); if(C.sfx.tap) C.sfx.tap();
        if(a[sel.slot] >= 0){ if(a[sel.slot] !== v){ a[sel.slot] = v; C.persist(); pops.push({slot:sel.slot, t0:(performance.now() - T0)/1000}); } sel.style = v; }
        else sel.style = v;
        paint();
      }; });
      var add = document.getElementById('dcAdd');
      if(add) add.onclick = function(){
        if(add.disabled || sel.style < 0 || a[sel.slot] >= 0 || have() < need) return;
        var r = st(); r.spent += need; a[sel.slot] = sel.style; C.persist();
        if(C.sfx.star) C.sfx.star(2); if(C.haptic) C.haptic([10, 30, 10]);
        pops.push({slot:sel.slot, t0:(performance.now() - T0)/1000});
        next = a.indexOf(-1); said = next < 0 ? (C.who() ? dtx('allN').replace('{name}', C.who()) : dtx('all')) : dtx('thanks')[(j + sel.slot) % 4];
        if(next < 0){ if(C.sfx.win) C.sfx.win(); if(C.snd){ C.snd('magic', .35, 1, .1); C.snd('fw_run', .45, 1, .25); } if(UI.confetti) UI.confetti(); if(UI.toast) UI.toast(dtx('full')); sel = {slot:sel.slot, style:a[sel.slot]}; }
        else sel = {slot:next, style:-1};
        var keepSaid = said; paint(); said = keepSaid;
      };
      var bk = document.getElementById('dcBack'); if(bk) bk.onclick = function(){ alive = false; cancelAnimationFrame(raf); show(after); };
      var pv = document.getElementById('dcPrev'), nx = document.getElementById('dcNext');
      if(pv) pv.onclick = function(){ alive = false; if(C.sfx.tap) C.sfx.tap(); showDecor((j + n - 1) % n, after); };
      if(nx) nx.onclick = function(){ alive = false; if(C.sfx.tap) C.sfx.tap(); showDecor((j + 1) % n, after); };
    }
    lm.src = finalImg(l); stages(l, function(){ lm.src = finalImg(l); });
    faceOf(id, function(){ paint(true); }); moodsOf(id, function(){ paint(true); });
  }

  function showKeeps(after){
    var n = restored(), cells = '';
    LM.forEach(function(x, j){
      var got = j < n, S = story(x);
      cells += '<div class="ks' + (got ? ' got' : '') + '"><i style="background-image:url(' + img('ks_' + x.id) + ')"></i><small>' + (got ? esc(keepName(x)) : '?') + '</small></div>';
    });
    UI.open('<div class="rs rs-keeps"><h2>' + dtx('keeps') + '</h2><p class="rs-name">' + n + '/' + LM.length + '</p><div class="ks-grid' + (LM.length > 16 ? ' many' : '') + '">' + cells + '</div>' +
      '<div class="stack"><button class="btn alt" id="ksBack">' + tx('back') + '</button></div></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('rscard');
    document.getElementById('ksBack').onclick = function(){ show(after); };
  }




  function haveHtml(){ var t = tx('have'), k = t.indexOf('{n}'); return '<i>' + t.slice(0, k) + '</i>' + have() + t.slice(k + 3); }

  function show(after, again){
    var c = cur(), r = st(), i = c ? c.i : LM.length - 1, l = LM[i];
    var thumbs = LM.map(function(x, j){
      var state = j < (c ? c.i : LM.length) ? 'done' : j === i && c ? 'now' : 'lock';
      var pic = state === 'done' ? finalImg(x) : state === 'now' && c.s > 0 && STAGED[x.id] ? img('lm_' + x.id + '_st' + c.s) : img('lm_' + x.id + '_0');
      return '<i class="rs-th ' + state + (state === 'done' && decLeft(x.id) === 0 ? ' full' : '') + '" data-j="' + j + '" title="' + nameOf(x) + '" style="background-image:url(' + pic + ')"></i>';
    }).join('');
    var stepDots = '';
    for(var s = 0; s < STEPS; s++) stepDots += '<b class="' + (!c || s < c.s ? 'on' : s === c.s ? 'now' : '') + '"></b>';
    var need = c ? cost(c.i, c.s) : 0, gate = opensAt(c), ok = c && !gate && have() >= need;
    var S = story(l), say = !S ? '' : !c ? sayHTML(l, '', S.ti, true) : sayHTML(l, S.who, c.s === 0 ? (C.who() ? C.who() + '! ' : '') + S.ask : S.r[c.s - 1], false, moodAt(c.s));
    var fix = function(){ var bx = document.querySelector('#overlay .rs:not(.rs-dec):not(.rs-story) .rs-say:not(.cone)'), f = bx && bx.querySelector('.rs-face'); if(!f || !c || FACE[l.id] !== true) return;
      var m = moodAt(c.s); f.style.backgroundImage = 'url(' + faceImg(l.id, m) + ')'; bx.classList.toggle('m-w', m === 'w' && MOOD[l.id] === 2); bx.classList.toggle('m-h', m === 'h' && MOOD[l.id] === 2); };
    if(FACE[l.id] === undefined) faceOf(l.id, fix); if(MOOD[l.id] !== 2) moodsOf(l.id, fix);
    UI.open('<div class="rs">' +
      '<h2>' + tx('title') + '</h2>' +
      '<p class="rs-name">' + nameOf(l) + ' <span>' + (i + 1) + '/' + LM.length + '</span></p>' +
      '<canvas class="rs-cv" width="640" height="560"></canvas>' +
      '<div class="rs-steps">' + stepDots + '</div>' +
      (c ? '<p class="rs-task">' + tx('step')[c.s] + '</p>' : '<p class="rs-task">' + esc(C.who() ? tx('allDoneN').replace('{name}', C.who()) : tx('allDone')) + '</p>') + say +
      '<div class="rs-chips"><span class="rs-have">' + haveHtml() + '</span>' +
        (restored() > 0 ? '<button class="rs-chipb" id="rsDec">' + dtx('chip') + (decTodo() >= 0 ? '<b></b>' : '') + '</button><button class="rs-chipb" id="rsKeeps">' + dtx('keeps') + ' ' + restored() + '/' + LM.length + '</button>' : '') + '</div>' +
      '<div class="rs-strip' + (LM.length > 14 ? ' many' : '') + '">' + thumbs + '</div>' +
      '<div class="stack">' +
      (c ? '<button class="btn' + (ok ? ' cont' : '') + '" id="rsGo"' + (ok ? '' : ' disabled') + '>' + (gate ? tx('opens').replace('{n}', gate) : tx('go') + ' · ' + need + ' ★') + '</button>' +
           (ok ? '' : '<p class="small rs-need">' + (gate ? tx('opensNote').replace('{n}', gate) : tx('need').replace('{n}', need - have())) + '</p>') : '') +
      '<button class="btn alt" id="rsBack">' + tx('back') + '</button></div></div>');
    var card = document.querySelector('#overlay .card'); if(card){ card.classList.add('rscard'); if(again) card.classList.add('rs-again'); }
    var cv = document.querySelector('#overlay .rs-cv'), a = new Image(), b = new Image(), p = c ? c.s/STEPS : 1, staged = null;
    stages(l, function(st){
      staged = st; var loaded = 0;
      function ready(){ if(++loaded === 2) drawScene(cv, a, b, staged ? (c ? 0 : 1) : p, 0, []); }
      a.onload = b.onload = ready;
      if(staged){ var s0 = c ? c.s : STEPS - 1; a.src = s0 === 0 ? img('lm_' + l.id + '_0') : img('lm_' + l.id + '_st' + s0); b.src = img('lm_' + l.id + '_st' + (s0 + 1)); }
      else { a.src = img('lm_' + l.id + '_0'); b.src = img('lm_' + l.id + '_1'); }
    });
    var dcb = document.getElementById('rsDec'), ksb = document.getElementById('rsKeeps');
    if(dcb) dcb.onclick = function(){ if(anim) return; if(C.sfx.tap) C.sfx.tap(); var t0 = decTodo(); showDecor(t0 >= 0 ? t0 : restored() - 1, after); };
    if(ksb) ksb.onclick = function(){ if(anim) return; if(C.sfx.tap) C.sfx.tap(); showKeeps(after); };
    [].forEach.call(document.querySelectorAll('#overlay .rs-th.done'), function(el){ el.onclick = function(){ if(anim) return; if(C.sfx.tap) C.sfx.tap(); showDecor(+el.getAttribute('data-j'), after); }; });
    document.getElementById('rsBack').onclick = function(){ if(anim){ cancelAnimationFrame(anim.raf); anim = null; } UI.close(); if(after) after(); else if(UI.refresh) UI.refresh(); };
    if(c){ var pre = new Image(); pre.src = wkImg(c.s); }
    var go = document.getElementById('rsGo');
    if(go) go.onclick = function(){
      if(gate || have() < need || go.disabled) return;
      go.disabled = true;
      r.spent += need; r.done += 1; C.persist();
      var hv = document.querySelector('#overlay .rs-have'); if(hv) hv.innerHTML = haveHtml();
      if(C.sfx.star) C.sfx.star(c.s); C.haptic([10, 30, 10]);
      var p1 = staged ? 1 : (c.s + 1)/STEPS, last = c.s + 1 >= STEPS;
      var cardEl = document.querySelector('#overlay .card'), wk = cardEl && !C.save.calm ? worker(cardEl, cv, c.s) : null;
      startReveal(cv, a, b, staged ? 0 : p, p1, function(){
        if(wk) wk.off();
        if(last){
          if(C.sfx.win) C.sfx.win(); C.haptic([20, 40, 30]); if(C.snd){ C.snd('fw*', .45, 1, .15); C.snd('fwhistle*', .3, 1, .7); C.snd('fw*', .4, 1, 1.3); }
          if(UI.toast) UI.toast(tx('newBit').replace('{x}', nameOf(l)));
          var ov = document.getElementById('overlay');
          if(ov && !C.save.calm){ var w = document.createElement('img'); w.className = 'praise'; w.alt = ''; w.src = img('fx_wow'); ov.appendChild(w); }
          setTimeout(function(){ finale(l, function(){
            if(!cur() && window.DetourTale && !DetourTale.seen('end')){ UI.close(); DetourTale.play('end', function(){ show(after); }); }
            else show(after);
          }); }, 1700);
        } else show(after, true);
      }, wk);
      if(last && UI.confetti) setTimeout(UI.confetti, wk ? 1250 : 0);
    };
  }

  window.Restore = {
    init:function(ui, stars){ UI = ui; if(stars) starsFn = stars; st(); },
    show:show, chip:chip, have:have, allDone:function(){ return !cur(); }, steps:function(){ return st().done || 0; }, blinkCSS:blinkCSS,
    keepers:function(){
      var c = cur(), last = c ? (c.s > 0 ? c.i : c.i - 1) : LM.length - 1, out = [], i, S;
      for(i = 0; i <= last && i < LM.length; i++){ S = story(LM[i]); if(S && S.who) out.push({id:LM[i].id, who:S.who.split(',')[0]}); }
      return out;
    },
    now:function(){ var c = cur(); if(!c) return null; var n = cost(c.i, c.s); return {id:LM[c.i].id, need:n, have:have(), ready:!opensAt(c) && have() >= n}; }, list:function(){ return LM.map(function(l){ return {id:l.id, name:nameOf(l), img:finalImg(l)}; }); },
    preload:function(){ var c = cur(); if(!c) return; faceOf(LM[c.i].id); moodsOf(LM[c.i].id); var im = new Image(); im.src = img('lm_' + LM[c.i].id + '_0'); stages(LM[c.i], function(){}); },
    __state:function(){ return {st:st(), have:have(), cur:cur()}; }, __finale:function(i){ finale(LM[i], function(){ show(); }); }, __decor:function(j){ showDecor(j); }, __keeps:function(){ showKeeps(); }
  };
})();
