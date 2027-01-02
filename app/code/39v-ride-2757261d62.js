






(function(){
  'use strict';
  var C = window.Core, api = null, raf = 0, ov = function(){ return document.getElementById('overlay'); };
  function fr(){ return C.save.lang === 'fr'; }
  function T(en, f){ return (fr() ? f : en).replace(/ ([:»!?])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]; }); }
  function still(){ return !!C.save.calm || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function has(id){ var i = C.uiImg(id); return i && i.naturalWidth ? i : null; }

  var WHO = {
    clock:  {n:['Captain Émile', 'Capitaine Émile'], face:'ch_clock_h', kp:'kp_clock', snd:'rail_tick', ride:'cart', x:30},
    bakery: {n:['Sami', 'Sami'], face:'ch_bakery_h', kp:'kp_bakery', snd:'bike', ride:'bike', x:330},
    bus:    {n:['The bus driver', 'La chauffeuse d’autobus'], face:'rd_deck', snd:'bus_go', ride:'deck'},
    dep:    {n:['Lucie', 'Lucie'], face:'nb_owner', kp:'kp_dep', snd:'rail_tick', ride:'wagon', x:738},
    plateau:{n:['Rosalie', 'Rosalie'], face:'ch_plateau_h', kp:'kp_plateau', snd:'bike', ride:'trike', x:196},
    metro:  {n:['Yvette', 'Yvette'], face:'ch_windsor_h', kp:'kp_windsor', snd:'metro_in', ride:'metro', road:'cart', x:30},
    rink:   {n:['Olivier', 'Olivier'], face:'nb_rink', kp:'kp_rink', snd:'sled', ride:'sled', x:770},
    plow:   {n:['Marc', 'Marc'], face:'nb_plaid', snd:'plow', ride:'plow'},
    cross:  {n:['Théo', 'Théo'], face:'ch_cross_h', snd:'truck', ride:'park'},
    market: {n:['Pia', 'Pia'], face:'ch_market_h', kp:'kp_market', snd:'rail_tick', ride:'stall', x:-36},
    sea:    {n:['Captain Émile', 'Capitaine Émile'], face:'ch_clock_h', kp:'kp_clock', snd:'splash', ride:'boat', road:'cart', x:30, keep:'clock'}
  };


  var RD = {
    cart: {im:'rd_cart', w:689, h:408, cone:[440, 158], ext:[-80, 689], f:[[210,52, 290,70, 400,84, 480,92, 560,101, 640,104, 640,408, 210,408]], sp:[[441, 277, 'rd_cart_sp', 197, 1]]},
    bike: {im:'rd_bike', w:762, h:461, cone:[612, 166], ext:[0, 762], f:[[472,66, 495,80, 560,85, 620,86, 690,84, 735,75, 752,62, 762,461, 472,461]], sp:[[521, 352, 'rd_bike_sp', 157, 0], [133, 331, 'rd_bike_sp', 157, 0]]},
    wagon:{im:'rd_wagon', w:682, h:380, cone:[240, 222], ext:[0, 830], f:[[6,156, 40,163, 240,164, 440,161, 474,150, 474,380, 6,380]], sp:[]},
    sled: {im:'rd_sled', w:728, h:302, cone:[212, 118], ext:[0, 870], f:[[28,46, 60,52, 200,50, 385,52, 390,302, 28,302]], sp:[]},
    plow: {im:'rd_plow', w:762, h:384, cone:[180, 196], ext:[0, 762], f:[[6,132, 60,137, 290,138, 312,122, 335,96, 345,384, 6,384]], sp:[]},
    trike:{im:'rd_trike', w:740, h:447, cone:[528, 196], ext:[0, 740], f:[[348,137, 440,138, 540,140, 700,138, 716,146, 724,447, 348,447]], sp:[[545, 357, 'rd_trike_sp', 141, 0], [108, 298, 'rd_trike_sp', 135, 0]]},
    park: {im:'rd_park', w:709, h:460, cone:[172, 276], ext:[0, 709], f:[[6,213, 60,215, 330,214, 338,206, 352,118, 358,460, 6,460]], sp:[]},
    stall:{im:'rd_market', w:644, h:532, cone:[352, 342, .60], ext:[-150, 644], f:[[84,338, 350,337, 626,336, 626,532, 84,532], [66,0, 644,0, 644,172, 66,172]], sp:[[200, 470, 'rd_market_sp', 95, 0], [507, 470, 'rd_market_sp', 95, 0]]},
    deck: {im:'rd_deck', w:718, h:493, cone:[300, 172], ext:[0, 718], f:[[0,155, 718,155, 718,493, 0,493], [60,117, 545,117, 545,136, 60,136]], sp:[]},
    metro:{im:'rd_metro', w:784, h:411, cone:[390, 318, .56], ext:[150, 650], f:[[0,309, 784,309, 784,411, 0,411]], sp:[], big:1},
    boat: {im:'rd_boat', w:744, h:312, cone:[548, 186], ext:[0, 744], f:[[6,186, 150,203, 300,203, 420,200, 560,177, 640,150, 700,112, 744,60, 744,312, 6,312], [296,186, 480,149, 486,163, 306,208]], sp:[], sit:['ch_clock_h', 226, 200, 310], water:1}
  }, HAVE = {kp_clock:1, kp_bakery:1, kp_plateau:1, kp_windsor:1, kp_market:1}, CONE = 212;

  var LINE = ['clock', 'bakery', 'bus', 'plateau', 'dep', 'metro', 'plow', 'clock', 'rink', 'bakery', 'bus', 'cross'];

  var TOWN = [['clock', 'plow', 'dep', 'bus', 'market'], ['plateau', 'bakery', 'dep', 'metro', 'bus'], ['cross', 'plateau', 'bus', 'cross', 'rink'], ['sea', 'clock', 'market', 'bus', 'sea'], ['market', 'dep', 'bakery', 'plateau', 'market'],
    ['sea', 'cross', 'metro', 'bus', 'sea'], ['bus', 'plateau', 'metro', 'dep', 'bus'], ['bakery', 'sea', 'cross', 'plow', 'sea'], ['plateau', 'bakery', 'metro', 'market', 'bakery'], ['rink', 'plow', 'clock', 'rink', 'plow']];

  var ALT = {
    505:['bus', 'I do not know anything about Lights. I only know that you are standing in the rain. Get in.', 'Je ne connais rien aux Lumières. Je sais juste que tu es sous la pluie. Monte.'],
    580:['plow', 'Nobody talks at my table any more. So I talk to Gisèle. And to you.', 'Plus personne ne parle à ma table. Alors je parle à Gisèle. Et à toi.'],
    585:['dep', 'I saw your hop from my window. I told the whole street. Twice.', 'J’ai vu ton saut de ma fenêtre. Je l’ai raconté à toute la rue. Deux fois.'],
    600:['market', 'His cart is still in front of the tower. Nobody dares to move it.', 'Sa charrette est toujours devant la tour. Personne n’ose y toucher.'],
    630:['bus', 'I save his seat on the bus. I know, I know. It is only a habit.', 'Je garde sa place dans l’autobus. Je sais, je sais. C’est juste une habitude.'],
    650:['metro', 'Some doors in my station have no number. Please do not ask me why.', 'Certaines portes de ma station n’ont pas de numéro. Ne me demande pas pourquoi.'],
    685:['dep', 'Biscuit does not like your brother. Biscuit likes everybody. Think about that.', 'Biscuit n’aime pas ton frère. Biscuit aime tout le monde. Penses-y.'],
    700:['metro', 'I brought him soup every night, for years. I should have told you.', 'Je lui ai apporté de la soupe chaque soir, pendant des années. J’aurais dû te le dire.'],
    740:['plow', 'Three Lights gone. The Grey is as close as the end of my street.', 'Trois Lumières disparues. Le Gris est au bout de ma rue.'],
    755:['market', 'You bought all my carrots this morning. No? Then who was it?', 'Tu as acheté toutes mes carottes ce matin. Non? Alors, c’était qui?'],
    830:['dep', 'My shop has no orange paint left. Not one drop. Strange, no?', 'Il ne reste plus de peinture orange dans mon magasin. Pas une goutte. Bizarre, non?'],
    835:['bus', 'You waved at me twice today, on two different streets. At the same time.', 'Tu m’as saluée deux fois aujourd’hui, dans deux rues différentes. En même temps.'],
    850:['market', 'The wedding is soon. I made two hundred carrot cakes. I may have panicked.', 'Le mariage approche. J’ai fait deux cents gâteaux aux carottes. J’ai peut-être paniqué.'],
    880:['plow', 'It is the last street with lights in the windows. We hold it. All of us.', 'C’est la dernière rue avec des fenêtres allumées. On la garde. Tous ensemble.'],
    900:['metro', 'Listen. Far out on the river. No. I thought I heard something.', 'Écoute. Loin sur le fleuve. Non. J’ai cru entendre quelque chose.'],
    935:['bus', 'Somebody is out on the water every night, diving. In this cold!', 'Quelqu’un est sur l’eau chaque nuit, à plonger. Par ce froid!'],
    950:['dep', 'I baked his favourite cake. Do not tell anybody. He does not deserve it. Here.', 'J’ai fait son gâteau préféré. Ne le dis à personne. Il ne le mérite pas. Tiens.']
  };
  function of0(seg){ return LINE[seg] || TOWN[Math.floor(seg/5) % 10][seg % 5]; }
  function of(seg){ var z = ALT[(seg + 1)*5]; return z ? z[0] : of0(seg); }
  function segOf(stop){ return Math.floor((Math.max(1, stop) - 1)/5); }
  function won(stop){ return (C.save.stars[stop] || 0) > 0; }
  function count(){ var n = 0, i; for(i = 5; i <= 1000; i += 5) if(won(i)) n++; return n; }

  var SAY = {
    5:['clock', 'Thank you, little one! My knees are tired. But I know a baker with a very big basket on his bike.', 'Merci, mon petit! Mes genoux sont fatigués. Mais je connais un boulanger avec un très grand panier sur son vélo.'],
    10:['bakery', 'My bread is waiting. The bus goes much farther than I do. Say hello to the river!', 'Mon pain m’attend. L’autobus va bien plus loin que moi. Salue le fleuve pour moi!'],
    15:['bus', 'My line ends here. Rosalie is waiting with her tricycle. Watch out, the paint is still wet!', 'Ma ligne s’arrête ici. Rosalie t’attend avec son triporteur. Attention, la peinture est encore fraîche!'],
    20:['plateau', 'My tricycle does not like stairs. But Lucie has a red wagon, and she never walks alone.', 'Mon triporteur n’aime pas les escaliers. Mais Lucie a une voiturette rouge, et elle ne se promène jamais seule.'],
    25:['dep', 'Your first page is full! Now take the métro: Yvette is keeping a place for you.', 'Ta première page est pleine! Maintenant, prends le métro : Yvette te garde une place.'],
    30:['metro', 'Last stop! It is snowing hard up there. You need something big. Something very, very big.', 'Terminus! Il neige fort là-haut. Il te faut quelque chose de gros. De très, très gros.'],
    35:['plow', 'The street is clear! A gentleman with a white beard has been asking for you.', 'La rue est dégagée! Un monsieur à barbe blanche te cherche partout.'],
    40:['clock', 'Did you miss me? The ice is ready, and I know a young man with a sled.', 'Je t’ai manqué? La glace est prête, et je connais un jeune homme avec un traîneau.'],
    45:['rink', 'My ice needs a rest. Sami is waiting for you, and his basket is still warm.', 'Ma glace a besoin de repos. Sami t’attend, et son panier est encore chaud.'],
    50:['bakery', 'Second page full! Climb onto the open deck: the mountain is straight ahead.', 'Deuxième page pleine! Monte à l’étage de l’autobus : la montagne est droit devant.'],
    55:['bus', 'My bus cannot climb any higher. But Théo, the park ranger, can!', 'Mon autobus ne monte pas plus haut. Mais Théo, le gardien du parc, oui!'],
    60:['cross', 'Twelve stamps already! Before you go on, there is something you must see.', 'Déjà douze timbres! Avant de repartir, il y a quelque chose que tu dois voir.']
  };

  function person(w){ return w === 'sea' ? 'clock' : w; }
  var STEP = null;
  function stepOf(seg){
    if(!STEP){ STEP = []; var n = {}, s, p; for(s = LINE.length; s < 200; s++){ p = person(of0(s)); STEP[s] = n[p] = (n[p] || 0) + 1; } }
    return (STEP[seg] || 1) - 1; }
  function line(stop){
    var q = SAY[stop], s = segOf(stop), w = of(s); if(q) return {who:q[0], t:T(q[1], q[2])}; q = ALT[stop]; if(q) return {who:q[0], t:T(q[1], q[2])};
    var L = (window.TALES || {})[person(w)] || [['Thank you, Ti-Cône!', 'Merci, Ti-Cône!']], m = L[Math.min(stepOf(s), L.length - 1)];
    return {who:w, t:T(m[0], m[1])};
  }
  function mid(w){ return fr() ? low(w) : w.replace(/^The /, 'the '); }
  function name(w){ return WHO[w].n[fr() ? 1 : 0]; }


  var PASTEL = ['#cfe6f3', '#ffdccb', '#d5eed9', '#fdeab8', '#e2daf8', '#ffd9d3'];
  function stampHTML(stop, cls, tag){
    var p = Places.forStop(stop), ph = Places.photoSrc(p), got = won(stop);
    tag = tag || 'span';
    return '<' + tag + ' class="bk-st ' + (cls || '') + (got ? ' got' : '') + '" data-s="' + stop + '"' + (tag === 'button' ? ' type="button" aria-label="' + esc(Places.name(p)) + '"' : ' aria-hidden="true"') + '><i class="bk-slot"></i>' +
      (got ? '<i class="bk-in"><b' + (ph ? ' class="ph"' : ' style="background-color:' + PASTEL[(stop/5) % PASTEL.length | 0] + '"') + '><img alt="" src="' + (ph || 'assets/ui/lm_' + p.lm + '.webp') + '"></b></i>' : '') + '</' + tag + '>';
  }


  function big(stop, from){
    var o = ov(), old = o.querySelector('.bk-big'); if(old) old.remove(); if(!won(stop)) return;
    var p = Places.forStop(stop), d = document.createElement('div'), card = o.querySelector('.card'), gone = false; d.className = 'bk-big'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', Places.name(p));
    d.innerHTML = '<div class="bk-bigin">' + stampHTML(stop) + '<div class="bk-bigtx"><b>' + esc(Places.name(p)) + '</b><p>' + esc(p.fact ? p.fact[fr() ? 'fr' : 'en'] : '') + '</p><span>' + T('Level ' + stop, 'Niveau ' + stop) + '</span></div><button type="button" class="btn">' + T('Close', 'Fermer') + '</button></div>';
    o.appendChild(d); var st = d.querySelector('.bk-st'), a = from && from.getBoundingClientRect(), b = st.getBoundingClientRect();
    if(a && b.width && !still() && st.animate) st.animate([{transform:'translate(' + (a.left + a.width/2 - b.left - b.width/2) + 'px,' + (a.top + a.height/2 - b.top - b.height/2) + 'px) scale(' + a.width/b.width + ')'}, {transform:'none'}], {duration:300, easing:'cubic-bezier(.2,.9,.3,1.12)'});
    if(C.snd) C.snd('page*', .35, 1.1);
    function off(){ if(gone) return; gone = true; clearInterval(tm); d.classList.add('out'); setTimeout(function(){ d.remove(); }, still() ? 0 : 160); }
    var tm = setInterval(function(){ if(!card || !card.isConnected || o.hidden) off(); }, 250);
    d.addEventListener('click', function(e){ e.stopPropagation(); if(C.sfx.tap) C.sfx.tap(); off(); });
  }
  function rowHTML(page, neu){ var h = '', i; for(i = 1; i <= 5; i++){ var s = page*25 + i*5; h += stampHTML(s, s === neu ? 'neu' : ''); } return '<div class="bk-row">' + h + '</div>'; }


  function strip(stop){
    var k = (stop - 1) % 5 + 1, w = WHO[of(segOf(stop))], left = 5 - k, i, d = '';
    for(i = 1; i <= 5; i++) d += '<i class="' + (i < k ? 'on' : i === k ? 'on now' : '') + '"></i>';
    return '<div class="rd-strip"><img class="rd-face" alt="" src="assets/ui/' + w.face + '.webp"><span class="rd-mid"><b>' +
      (left ? T(left === 1 ? '1 level to your next stamp' : left + ' levels to your next stamp', left === 1 ? 'Encore 1 niveau avant ton timbre' : 'Encore ' + left + ' niveaux avant ton timbre') : T('A stamp is waiting for you!', 'Un timbre t’attend!')) +
      '</b><span class="rd-dots">' + d + '</span></span><img class="rd-seal' + (left ? '' : ' go') + '" alt="" src="assets/ui/bk_seal.webp"></div>';
  }


  function draw(c, who, x, y, s, t, o){
    o = o || {}; var r = WHO[who], R = RD[o.road && r.road || r.ride], tn = o.tint || function(q){ return q; }, im = has(R.im), mv = o.moving ? 1 : 0, calm = still();
    var b = calm ? 0 : mv*Math.abs(Math.sin(t*9))*5, lag = calm ? 0 : mv*Math.abs(Math.sin(t*9 - .9))*9, sway = calm ? 0 : Math.sin(t*(mv ? 4.5 : 1.7))*(mv ? .035 : .018), pk = has(o.pose || 'tc_wave1') ? o.pose || 'tc_wave1' : 'tc_rest', pose = has(pk);
    var kp = r.kp && HAVE[r.kp] && !o.solo && !R.big && !R.sit ? has(r.kp) : null, mid = o.solo ? R.w/2 : (R.ext[0] + R.ext[1])/2, S = function(q){ return {w:q.naturalWidth || q.width, h:q.naturalHeight || q.height}; }; if(!im) return;
    im = tn(im, R.im); c.save(); c.translate(x, y); if(R.water && !calm){ c.translate(0, Math.sin(t*1.6)*4*s); c.rotate(Math.sin(t*1.1)*.014); } c.scale(s, s); c.translate(-mid, 0);
    if(C.softShade && !R.water) C.softShade(c, R.w*.5, -8, R.w*.45, 24, .30);
    if(kp){ kp = tn(kp, r.kp); var kh = 500, kw = kh*S(kp).w/S(kp).h, st = calm ? 0 : mv*Math.sin(t*9); if(C.softShade) C.softShade(c, r.x, 0, 96, 17, .2); c.save(); c.translate(r.x, -Math.abs(st)*9); c.rotate(st*.02); C.body(c, kp, 0, 0, kw, kh, t, {seed:1.3, turn:r.x > 400 ? -.35 : .6}); c.restore(); }
    c.translate(0, 8 - R.h - b);
    function wheels(front){ R.sp.forEach(function(q){ var sp = q[4] === front && has(q[2]); if(!sp) return; sp = tn(sp, q[2]); c.save(); c.translate(q[0], q[1]); c.rotate(o.roll || 0); c.drawImage(sp, -q[3]/2, -q[3]/2, q[3], q[3]); c.restore(); }); }
    wheels(0); c.drawImage(im, 0, 0, R.w, R.h);
    if(R.sit){ var rw = has(R.sit[0]); if(rw){ rw = tn(rw, R.sit[0]); var rh = R.sit[3], rr = rh*S(rw).w/S(rw).h; c.save(); c.translate(R.sit[1], R.sit[2] + 60); c.rotate(calm ? 0 : Math.sin(t*(mv ? 3 : 1.2))*.03); C.body(c, rw, 0, 0, rr, rh, t, {seed:1.3, turn:.5}); c.restore(); } }
    if(pose){ pose = tn(pose, pk); var cw = CONE*(R.cone[2] || 1), ch = cw*S(pose).h/S(pose).w; c.save(); c.translate(R.cone[0], R.cone[1] - lag + b); c.rotate(sway); C.body(c, pose, 0, 0, cw, ch, t, {seed:.4}); c.restore(); }
    c.save(); c.beginPath(); R.f.forEach(function(f){ for(var i = 0; i < f.length; i += 2) c[i ? 'lineTo' : 'moveTo'](f[i], f[i + 1]); c.closePath(); }); c.clip(); c.drawImage(im, 0, 0, R.w, R.h); c.restore();
    wheels(1); c.restore();
  }

  function riding(){ return won(1); }


  var RB = {"cart":{"w":416,"h":310,"c":[261,101,187],"f":[[105,67,202,120,412,53,412,205,105,205]]},"bike":{"w":407,"h":378,"c":[312,76,147],"f":[[215,51,295,97,401,35,401,162,215,162]]},"wagon":{"w":370,"h":357,"c":[160,208,174],"f":[[3,191,33,228,98,250,128,246,303,153,303,289,3,289]]},"sled":{"w":411,"h":275,"c":[157,93,164],"f":[[20,75,102,130,270,56,270,187,20,187]]},"plow":{"w":443,"h":320,"c":[134,162,164],"f":[[5,141,106,200,262,128,262,266,5,266]]},"trike":{"w":404,"h":297,"c":[284,81,172],"f":[[139,51,232,93,401,42,401,221,139,221],[111,18,168,18,212,42,212,94,168,84,111,45]]},"metro":{"w":438,"h":320,"c":[271,219,103],"f":[]},"boat":{"w":407,"h":252,"c":[308,93,134],"f":[]},"park":{"w":422,"h":321,"c":[143,174,160],"f":[[4,144,101,200,268,141,268,266,4,266]]},"deck":{"w":404,"h":353,"c":[178,134,131],"f":[[8,105,114,158,339,80,339,279,8,279]]},"stall":{"w":378,"h":366,"c":[221,228,137],"f":[[34,216,123,279,368,196,368,338,34,338],[23,4,375,4,375,97,350,101,350,195,338,199,338,102,134,161,134,267,118,267,118,164,23,109]]}};
  var BK_IM = {stall:'rb_market'}, dirX = 1, lastX = null, SEAT = {cart:.17, bike:.17, trike:.17, sled:.15, wagon:-.20, plow:.15, park:.15, deck:.10, stall:-.05, boat:.12};
  function back(c, who, x, y, s, t, o){
    var r = WHO[who], k = o.road && r.road || r.ride, R = RB[k], nm = BK_IM[k] || 'rb_' + k, im = R && has(nm); if(!im) return false; var calm = still(), mv = o.moving ? 1 : 0, tn = o.tint || function(q){ return q; };
    var kp = r.kp && HAVE[r.kp] && !o.solo && k !== 'metro' && k !== 'boat' ? has(r.kp) : null, b = calm ? 0 : mv*Math.abs(Math.sin(t*9))*3.4, sw = calm ? 0 : Math.sin(t*(mv ? 4.5 : 1.7))*(mv ? .04 : .02); im = tn(im, nm);
    c.save(); c.translate(x, y); c.scale(s*o.dir, s); if(k === 'boat' && !calm){ c.translate(0, Math.sin(t*1.6)*4); c.rotate(Math.sin(t*1.1)*.02); }
    if(C.softShade && k !== 'boat') C.softShade(c, 6, -26, R.w*.46, 30, .30);
    if(kp){ kp = tn(kp, r.kp); var kh = 330, kw = kh*(kp.naturalWidth || kp.width)/(kp.naturalHeight || kp.height), st = calm ? 0 : mv*Math.sin(t*9); c.save(); c.translate(-R.w*.5 - 34, -8 - Math.abs(st)*7); c.scale(o.dir, 1); c.rotate(st*.03); if(C.softShade) C.softShade(c, 0, 4, 62, 12, .22); C.body(c, kp, 0, 0, kw, kh, t, {seed:1.3, turn:.3*o.dir}); c.restore(); }
    c.translate(-R.w/2, -R.h - b); c.rotate(calm ? 0 : mv*Math.sin(t*9)*.008); c.drawImage(im, 0, 0, R.w, R.h);


    var p = has(o.pose) || has('tc_rest'), sd = SEAT[k] || 0; if(p){ p = tn(p, o.pose); var ch0 = R.c[2]*(k === 'wagon' ? .80 : 1), cy0 = R.c[1] + ch0*sd; c.save(); c.translate(R.c[0] - (k === 'wagon' ? 10 : 0), cy0); c.scale(o.dir, 1);
      if(C.softShade){ C.softShade(c, ch0*.05, -ch0*.03, ch0*.36, ch0*.11, .62); C.softShade(c, ch0*.24, ch0*.00, ch0*.34, ch0*.10, .46); } c.scale(o.dir, 1); c.rotate(sw*.6); C.body(c, p, 0, 0, ch0*(p.naturalWidth || p.width)/(p.naturalHeight || p.height), ch0, t, {seed:.4}); c.restore(); }
    if(R.f.length){ c.beginPath(); R.f.forEach(function(f){ for(var i = 0; i < f.length; i += 2) c[i ? 'lineTo' : 'moveTo'](f[i], f[i + 1]); c.closePath(); }); c.clip(); c.drawImage(im, 0, 0, R.w, R.h); }
    c.restore(); return true;
  }

  function beside(moving, near, dir){
    if(!riding()) return false; var s = Math.min(C.save.reached || 1, 1000), w = of(segOf(moving ? Math.max(1, s - 1) : s)), r = WHO[w], k = r.road || r.ride; if(moving) dir = dirX;
    return !!r.kp && !!HAVE[r.kp] && k !== 'metro' && k !== 'boat' && !(!moving && near === ({metro:'windsor', sea:'clock'}[w] || w)) && dir < 0; }
  function token(c, x, y, R, t, moving, near, dir){
    if(!riding()) return false; var s = Math.min(C.save.reached || 1, 1000), md = window.__mapDusk;
    var w = of(segOf(moving ? Math.max(1, s - 1) : s)), solo = !moving && near === ({metro:'windsor', sea:'clock'}[w] || w); if(lastX != null && moving && Math.abs(x - lastX) > .12) dirX = x > lastX ? 1 : -1; lastX = x; if(!moving && dir) dirX = dir;
    if(back(c, w, x, y - R*.45, .225, t, {road:1, dir:dirX, solo:solo, moving:moving, pose:moving ? 'tc_cheer_m' : 'tc_wave1', air:window.__mapAir ? window.__mapAir() : null, tint:md ? function(im, k){ return md(im, k, .8); } : null})) return true;
    draw(c, w, x, y - R*.45, .142, t, {roll:x*.06 + y*.05, solo:!moving && near === ({metro:'windsor', sea:'clock'}[w] || w), road:1, moving:moving, pose:moving ? 'tc_cheer_m' : 'tc_wave1', air:window.__mapAir ? window.__mapAir() : null, tint:md ? function(im, k){ return md(im, k, .8); } : null}); return true;
  }

  function hello(){
    var s = Math.min(C.save.reached || 1, 1000), n = 5 - (s - 1) % 5, w = mid(name(of(Math.min(199, segOf(s) + 1)))); if(s >= 1000) return '';
    return n === 1 ? T('One more level, and ' + w + ' takes me further!', 'Encore un niveau, et ' + w + ' m’emmène plus loin!') : T(n + ' more levels, and ' + w + ' takes me further!', 'Encore ' + n + ' niveaux, et ' + w + ' m’emmène plus loin!');
  }
  function low(w){ return /^La /.test(w) ? 'la ' + w.slice(3) : /^Capitaine/.test(w) ? 'le ' + w.replace('C', 'c') : w; }



  var SC = {"metro":{"s":1.26,"b":[725,791],"d":0,"p":[["b",0,106,161,670,636],["L",110,45,54,669,676,706,725],["R",159,29,40,747,686,757,723]]},"clock":{"s":1.0,"b":[1013,723],"d":0,"p":[["b",0,317,401,860,346],["L",321,115,128,805,462,901,582],["R",440,104,117,1080,455,1096,561]]},"bus":{"s":0.76,"b":[1097,463],"d":4,"p":[["b",0,134,135,1028,325],["L",138,62,67,997,383,1045,445],["R",204,63,72,1129,379,1141,443]]},"plow":{"s":1.0,"b":[510,626],"d":0,"p":[["b",0,150,222,438,405],["L",154,67,50,410,539,470,579],["R",225,49,53,542,517,551,563]]},"cross":{"s":1.0,"b":[622,705],"d":0,"p":[["b",0,209,217,523,497],["L",213,74,74,501,581,566,645],["R",291,61,71,661,550,673,615]]},"bakery":{"s":1.0,"b":[1114,586],"d":0,"p":[["b",0,254,294,1008,298],["L",258,91,105,991,385,1067,481],["R",353,108,101,1220,413,1233,503]]},"dep":{"s":1.1,"b":[542,817],"d":0,"p":[["b",0,256,311,408,519],["R",260,73,88,619,617,633,698]]},"plateau":{"s":1.0,"b":[1042,694],"d":0,"p":[["b",0,304,324,889,378],["L",308,99,101,861,516,944,608],["R",411,93,96,1114,498,1128,582]]},"rink":{"s":1.0,"b":[467,734],"d":0,"p":[["b",0,237,315,353,428],["L",241,104,100,297,548,387,633],["R",349,95,98,546,535,561,618]]},"market":{"s":1.25,"b":[995,783],"d":17,"p":[["b",0,201,284,903,505],["L",205,62,65,890,584,942,639],["R",271,55,55,1059,600,1068,645]],"f":[[854,405,875,463,897,470,922,457,933,463,955,475,976,457,995,470,1013,475,1034,456,1049,470,1071,475,1096,459,1128,477,1128,405],[796,764,1230,804,1230,854,796,854]]},"sea":{"s":0.94,"b":[1146,787],"d":0,"p":[["b",0,217,343,1037,454],["L",221,71,78,1016,551,1073,621],["R",296,69,76,1209,552,1222,621]]}};
  var AIRB = {metro:'dust', clock:'sun', bus:'glint', plow:'snow', cross:'leaf', bakery:'dust', dep:'sun', plateau:'petal', rink:'snow', sea:'glint', market:'sun'}, WET = {bus:[300, 268, 900, 90], sea:[720, 250, 860, 190]};
  function hasScene(who){ return !!SC[who]; }
  function picture(cv, who){
    var c = cv.getContext('2d'), J = SC[who], t0 = performance.now(), last = 0, ev = !!C.night, kind = AIRB[who], G = [], i; for(i = 0; i < 26; i++) G.push([(i*.618) % 1, (i*.377 + .13) % 1, .6 + (i*.271 % 1)*.8, i*1.7]);
    C.uiImg('rs_' + who); C.uiImg('rs_' + who + '_t'); cancelAnimationFrame(raf);
    (function tick(now){
      if(!cv.isConnected || ov().hidden) return; raf = requestAnimationFrame(tick); now = now || performance.now(); if(now - last < 15) return; last = now;
      var t = (now - t0)/1000, q = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, calm = still(); if(!W) return; if(cv.width !== Math.round(W*q)){ cv.width = Math.round(W*q); cv.height = Math.round(H*q); }
      var im = has('rs_' + who), sh = has('rs_' + who + '_t'), z = calm ? 1.02 : 1.035 + .035*Math.sin(t*.24 - 1.2) + .05*Math.max(0, 1 - t/1.1)*Math.max(0, 1 - t/1.1), cov = Math.max(W/1600, H/1200)*z, fx = calm ? 0 : Math.sin(t*.19)*7; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#cbb9a4'; c.fillRect(0, 0, cv.width, cv.height); if(!im || !sh) return;
      c.imageSmoothingQuality = 'high'; c.setTransform(q*cov, 0, 0, q*cov, q*(W/2 - (800 + fx)*cov), q*(H/2 - (600 - 62*Math.min(1, Math.max(0, W/H - 1.333)/.8))*cov)); if(who === 'sea' && !calm){ c.translate(800, 760); c.rotate(.008*Math.sin(t*1.1)); c.scale(1.022, 1.022); c.translate(-800, -760 + 5*Math.sin(t*1.5)); } c.drawImage(im, 0, 0, 1600, 1200);
      var hop = calm ? 0 : Math.max(0, Math.sin(t*2.1 - .4)), sw = calm ? 0 : Math.sin(t*2.1)*.024, up = calm ? 0 : -hop*hop*5; c.save(); c.translate(J.b[0], J.b[1] + J.d); c.rotate(sw); c.scale(J.s, J.s*(1 + (calm ? 0 : .012*Math.sin(t*4.2)))); c.translate(-J.b[0], -J.b[1]);
      J.p.forEach(function(p){ c.save(); if(p.length > 6){ var sg = p[0] === 'L' ? 1 : -1, a = calm ? 0 : sg*(.05 + .17*Math.sin(t*6.2 + (sg > 0 ? 0 : 1.1))*(.55 + .45*Math.sin(t*.9 + (sg > 0 ? 0 : 2)))); c.translate(p[6], p[7]); c.rotate(a); c.translate(-p[6], -p[7]); } c.drawImage(sh, p[1], 0, p[2], p[3], p[4], p[5], p[2], p[3]); c.restore(); }); c.restore(); void up;
      if(J.f){ c.save(); c.beginPath(); J.f.forEach(function(f){ for(var k = 0; k < f.length; k += 2) c[k ? 'lineTo' : 'moveTo'](f[k], f[k + 1]); c.closePath(); }); c.clip(); c.drawImage(im, 0, 0, 1600, 1200); c.restore(); }
      if(!calm) G.forEach(function(g, k){ if(kind === 'glint'){ if(k > 13) return; var tw = Math.max(0, Math.sin(t*1.7*g[2] + g[3])); c.fillStyle = 'rgba(255,255,255,' + (.75*tw*tw).toFixed(2) + ')'; c.beginPath(); var wt = WET[who]; c.ellipse(wt[0] + g[0]*wt[2], wt[1] + g[1]*wt[3], 9*tw, 2.2*tw, 0, 0, 6.283); c.fill(); return; }
        var x, y, s; if(kind === 'snow'){ x = (g[0]*1700 + 34*Math.sin(t*.7 + g[3]) + t*12) % 1700 - 50; y = (g[1]*1260 + t*74*g[2]) % 1260 - 30; s = 3.2*g[2] + 1.5; c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill(); return; }
        if(kind === 'leaf' || kind === 'petal'){ if(k > 11) return; x = (g[0]*1760 + t*46*g[2] + 40*Math.sin(t*.8 + g[3])) % 1760 - 80; y = (g[1]*1300 + t*58*g[2]) % 1300 - 50; s = kind === 'leaf' ? 13*g[2] : 9*g[2]; c.save(); c.translate(x, y); c.rotate(t*g[2] + g[3]); c.scale(1, .35 + .5*Math.abs(Math.sin(t*1.6*g[2] + g[3]))); c.fillStyle = kind === 'leaf' ? ['#d8622a', '#e8a53a', '#b8402c'][k % 3] : ['#f6cdd6', '#fbe6ea', '#eeb2c2'][k % 3]; c.beginPath(); c.ellipse(0, 0, s, s*.62, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-s*.2, -s*.2, s*.45, s*.22, 0, 0, 6.283); c.fill(); c.restore(); return; }
        if(k > 15) return; x = (g[0]*1600 + 26*Math.sin(t*.4 + g[3])) % 1600; y = 1180 - ((g[1]*1150 + t*15*g[2]) % 1150); s = 1.7 + 2.2*g[2]; c.fillStyle = 'rgba(255,240,205,' + (.34*(.5 + .5*Math.sin(t*1.1 + g[3]))).toFixed(2) + ')'; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill(); });
      c.setTransform(q, 0, 0, q, 0, 0); if(ev && kind !== 'dust'){ c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8f93c9'; c.fillRect(0, 0, W, H); c.restore(); } else if(ev){ c.fillStyle = 'rgba(46,38,92,.22)'; c.fillRect(0, 0, W, H); }
    })(t0);
  }


  function view(cv, who, stop){
    var c = cv.getContext('2d'), t0 = performance.now(), last = t0, pos = 0, v = 0, ev = !!C.night, win = C.seasonId && C.seasonId() === 'winter', se = C.seasonId ? C.seasonId() : 'summer', T0 = 2.7, seed = stop*7 % 11, Rq = RD[WHO[who].ride], tall = Rq.big ? Rq.h + 30 : Math.max(540, Rq.h - Rq.cone[1] + 300*(Rq.cone[2] || 1)), wide = Rq.ext[1] - Rq.ext[0] + 40, air = ev ? 'rgba(58,48,104,.30)' : win ? 'rgba(196,200,220,.15)' : 'rgba(222,206,178,.15)', AIRED = {};

    function aired(im, k){ if(AIRED[k]) return AIRED[k]; var q = document.createElement('canvas'), x; q.width = im.naturalWidth || im.width; q.height = im.naturalHeight || im.height; x = q.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = air; x.fillRect(0, 0, q.width, q.height); return (AIRED[k] = q); }
    function hazed(im, k){ return Rq.water || !win ? aired(im, k) : im; }
    var tree = win ? 'map_tree_winter' : se === 'fall' ? 'map_tree_fall' : se === 'spring' ? 'map_tree_spring' : 'map_tree'; ['fd_house0', 'fd_house1', 'fd_house2', 'fd_house3', 'fd_lamp', tree, 'sky_cloud1', 'sky_cloud2', 'tc_cheer_m', 'tc_laugh', 'tc_wave1', win ? 'fd_bg_w' : 'fd_bg_s'].concat(RD[WHO[who].ride].water ? ['lm_clocktower', 'lm_bridge', 'lm_dome', 'lm_biosphere', 'lm_habitat'] : []).forEach(C.uiImg);
    cancelAnimationFrame(raf);
    (function tick(now){
      if(!cv.isConnected || ov().hidden) return; raf = requestAnimationFrame(tick); now = now || performance.now(); if(now - last < 15 && now !== t0) return;
      var dt = Math.min(.05, Math.max(0, (now - last)/1000)), t = (now - t0)/1000, q = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; last = now; if(!W) return;
      if(cv.width !== Math.round(W*q)){ cv.width = Math.round(W*q); cv.height = Math.round(H*q); }
      var go = still() ? 0 : t < T0 ? Math.min(1, t/.5)*Math.min(1, Math.max(0, (T0 - t)/.9)) : 0; pos += go*150*dt; c.setTransform(q, 0, 0, q, 0, 0);
      function row(list, sp, hh, base, k, f){ var i0 = Math.floor(pos*k/sp) - 1; for(var i = i0; i < i0 + Math.ceil(W/sp) + 3; i++){ var n = list[((i + seed) % list.length + list.length) % list.length], im = n && has(n); if(!im) continue; if(f) im = f(im, n); var w = hh*(im.naturalWidth || im.width)/(im.naturalHeight || im.height); c.drawImage(im, i*sp - pos*k + sp/2 - w/2, base - hh, w, hh); } }
      var g, i;
      if(Rq.water){
        g = c.createLinearGradient(0, 0, 0, H*.62); g.addColorStop(0, ev ? '#3a3566' : '#a8c6dc'); g.addColorStop(1, ev ? '#7a6699' : '#f3e3d2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        row(['sky_cloud1', 'sky_cloud2'], 190, 28, H*.26, .10); row(['lm_clocktower', 'lm_bridge', 'lm_dome', 'lm_biosphere', 'lm_habitat'], 132, H*.36, H*.60, .28, hazed);
        g = c.createLinearGradient(0, H*.58, 0, H); g.addColorStop(0, ev ? '#5d5a92' : '#a9c3cf'); g.addColorStop(.35, ev ? '#454a80' : '#7ba6bb'); g.addColorStop(1, ev ? '#2c3262' : '#4c7c98'); c.fillStyle = g; c.fillRect(0, H*.58, W, H);
        c.lineCap = 'round'; for(i = 0; i < 26; i++){ var wy = H*(.62 + .37*((i*.618) % 1)), z = (wy/H - .58)/.42, wx = ((i*71.3 - pos*(.35 + z*.8) + Math.sin(t*.7 + i)*6) % (W + 60) + W + 60) % (W + 60) - 30; c.strokeStyle = 'rgba(255,255,255,' + (.10 + .22*z).toFixed(2) + ')'; c.lineWidth = 1 + 1.6*z; c.beginPath(); c.moveTo(wx - 7 - 9*z, wy); c.quadraticCurveTo(wx, wy - 2 - 2*z, wx + 7 + 9*z, wy); c.stroke(); }
      } else {
        var bg = has(win ? 'fd_bg_w' : 'fd_bg_s'); if(bg){ var bw = Math.max(W*1.02, H*1.28*bg.naturalWidth/bg.naturalHeight), bh = bw*bg.naturalHeight/bg.naturalWidth, k0 = Math.floor(pos/bw); for(i = k0; i < k0 + 3; i++){ c.save(); c.translate(i*bw - pos + (i % 2 ? bw : 0), H - bh*1.0); if(i % 2) c.scale(-1, 1); c.drawImage(bg, 0, 0, bw + .6, bh); c.restore(); } }
        row(['fd_house0', 'fd_house2', 'fd_house1', 'fd_house3'], H*.70, H*.86, H*.715, 1, hazed); row([tree, 'fd_lamp', null, 'fd_lamp', tree, null], H*.70/2*1.5, H*.46, H*.745, 1, hazed);
        if(ev){ c.fillStyle = 'rgba(46,38,92,.42)'; c.fillRect(0, 0, W, H); }
      }
      draw(c, who, W*.5, H*(Rq.water ? .95 : .94), Math.min(H*.86/tall, W*.90/wide), t, {tint:aired, air:ev ? [.227, .188, .408, .30] : win ? [.769, .784, .863, .15] : [.871, .808, .698, .15], roll:pos*.030, moving:go > .05, pose:go > .05 ? (t % 2 < 1.1 ? 'tc_cheer_m' : 'tc_laugh') : 'tc_wave1'});
      if(Rq.water){ c.fillStyle = ev ? 'rgba(44,50,98,.55)' : 'rgba(76,124,152,.50)'; c.beginPath(); c.moveTo(0, H); for(i = 0; i <= 24; i++) c.lineTo(i*W/24, H*.925 + Math.sin(i*.9 + t*1.8 - pos*.05)*1.6); c.lineTo(W, H); c.closePath(); c.fill(); }
      g = c.createRadialGradient(W*.18, -H*.1, 10, W*.35, H*.3, W*.95); g.addColorStop(0, ev ? 'rgba(255,190,120,.20)' : 'rgba(255,238,205,.34)'); g.addColorStop(.55, 'rgba(255,238,205,0)'); g.addColorStop(1, ev ? 'rgba(20,14,50,.34)' : 'rgba(70,50,90,.20)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(win && !still()){ c.fillStyle = 'rgba(255,255,255,.9)'; for(i = 0; i < 22; i++){ var sx = ((i*53.7 + 14*Math.sin(t*.8 + i) - pos*.9) % (W + 10) + W + 10) % (W + 10), sy = (i*31.3 + t*(22 + i % 5*5)) % H; c.beginPath(); c.arc(sx, sy, 1.1 + i % 3*.5, 0, 6.283); c.fill(); } }
    })(t0);
  }


  function due(stop){ return stop % 5 === 0 && won(stop) && !((C.save.seenTwist || {})['st_' + stop]); }
  function scene(stop, done){
    (C.save.seenTwist = C.save.seenTwist || {})['st_' + stop] = 1; C.persist();
    var L = line(stop), seg = segOf(stop), page = Math.floor((stop - 1)/25), full = stop % 25 === 0, p = Places.forStop(stop), next = Places.forStop(stop + 1), coins = full ? 20 : 8, n = count();
    api.open('<div class="rd"><h2>' + (full ? T('Page full!', 'Page pleine!') : T('A thank-you stamp!', 'Un timbre merci!')) + '</h2><div class="rd-view"><canvas></canvas></div>' +
      '<div class="rd-say"><span class="rd-f"><img alt="" src="assets/ui/' + WHO[L.who].face + '.webp">' + (/^ch_/.test(WHO[L.who].face) ? '<img class="rd-lid" alt="" src="assets/ui/' + WHO[L.who].face.replace(/_[hw]$/, '') + '_b.webp">' : '') + '</span><p><b>' + esc(name(L.who)) + '</b>' + esc(L.t) + '</p></div>' + rowHTML(page, stop) +
      '<div class="earn"><i class="coin"></i>+' + coins + ' <span class="small">' + esc(Places.name(p)) + '</span></div>' +
      '<div class="stack"><button class="btn" id="rdGo">' + T('Take me there!', 'On y va!') + '</button></div></div>');
    api.coins(coins); var card = ov().querySelector('.card'); var now3 = of(Math.min(199, seg + 1)); (hasScene(now3) ? picture : view)(card.querySelector('canvas'), now3, stop);
    var w = WHO[of(Math.min(199, seg + 1))]; if(C.snd) C.snd(w.snd, .3, 1);
    setTimeout(function(){ if(!card.isConnected) return; var s = card.querySelector('.bk-st.neu'); if(!s) return; s.classList.add('in'); setTimeout(function(){ if(!card.isConnected) return; if(C.snd) C.snd('bookthud', .5, 1); if(C.haptic) C.haptic([0, 26]); card.classList.add('hit'); if(api.fly) api.fly(coins); }, still() ? 0 : 230); }, still() ? 0 : 950);
    card.querySelectorAll('.bk-st.got').forEach(function(e){ e.addEventListener('click', function(){ if(C.sfx.tap) C.sfx.tap(); big(+e.getAttribute('data-s'), e); }); });
    document.getElementById('rdGo').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); api.close(); if(done) done(); };
    void next; void n;
  }


  function book(page){
    var last = Math.floor((Math.min(C.save.reached || 1, 1000) - 1)/25), pg = page == null ? last : Math.max(0, Math.min(last, page)), ch = api.chapter(pg), n = 0, i, st = '';
    for(i = 1; i <= 5; i++){ var s = pg*25 + i*5; if(won(s)) n++; st += stampHTML(s, '', 'button'); }
    var seen = 0; for(var k in C.save.stars) if(C.save.stars[k] > 0) seen++;
    api.open('<div class="rd bk"><h2>' + T('Travel book', 'Carnet de voyage') + '</h2><div class="bk-pic"><img alt="" src="assets/ui/' + ch.pic + '.webp"><b>' + esc(ch.name) + '</b></div><div class="bk-row">' + st + '</div>' +
      '<p class="bk-fact" aria-live="polite">' + (n ? T('Tap a stamp: it has a story.', 'Touche un timbre : il a une histoire.') : T('Five stamps fill this page.', 'Cinq timbres remplissent cette page.')) + '</p>' +
      '<div class="bk-nav"><button class="bk-ar l" id="bkL" aria-label="' + T('Previous page', 'Page précédente') + '"' + (pg > 0 ? '' : ' disabled') + '></button><span><b>' + count() + '</b> ' + T(count() === 1 ? 'stamp' : 'stamps', count() === 1 ? 'timbre' : 'timbres') + ' · <b>' + seen + '</b> ' + T(seen === 1 ? 'place seen' : 'places seen', seen === 1 ? 'lieu vu' : 'lieux vus') +
      '</span><button class="bk-ar" id="bkR" aria-label="' + T('Next page', 'Page suivante') + '"' + (pg < last ? '' : ' disabled') + '></button></div><div class="stack"><button class="btn" id="bkOk">' + T('Close', 'Fermer') + '</button></div></div>');
    var card = ov().querySelector('.card'), fact = card.querySelector('.bk-fact');
    card.querySelectorAll('.bk-st').forEach(function(e){ e.onclick = function(){ var s = +e.getAttribute('data-s'), p = Places.forStop(s); if(C.sfx.tap) C.sfx.tap(); if(!won(s) && C.snd) C.snd('latch*', .3); big(s, e); card.querySelectorAll('.bk-st').forEach(function(x){ x.classList.toggle('sel', x === e); });
      fact.innerHTML = won(s) ? '<b>' + esc(Places.name(p)) + '</b> ' + esc(p.fact ? p.fact[fr() ? 'fr' : 'en'] : '') : esc(T('This stamp comes with level ' + s + '.', 'Ce timbre arrive au niveau ' + s + '.')); }; });
    document.getElementById('bkL').onclick = function(){ if(C.snd) C.snd('page*', .45, 1); book(pg - 1); }; document.getElementById('bkR').onclick = function(){ if(C.snd) C.snd('page*', .45, 1.06); book(pg + 1); };
    document.getElementById('bkOk').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); if(C.snd) C.snd('case_close', .3); api.close(); };
  }
  function warm(){ var s = segOf(Math.min(C.save.reached || 1, 1000)); [of(s), of(s + 1)].forEach(function(w){ var r = WHO[w]; [RD[r.ride], RD[r.road || r.ride]].forEach(function(R){ C.uiImg(R.im); if(R.sit) C.uiImg(R.sit[0]); R.sp.forEach(function(q){ C.uiImg(q[2]); }); }); if(HAVE[r.kp]) C.uiImg(r.kp); C.uiImg(r.face); }); ['tc_wave1', 'tc_cheer_m', 'tc_laugh', 'bk_stamp', 'bk_slot', 'bk_seal'].forEach(C.uiImg); }
  window.Ride = {beside:beside, init:function(a){ api = a; }, strip:strip, due:due, scene:scene, book:book, token:token, riding:riding, draw:draw, warm:warm, hello:hello, count:count, of:of, segOf:segOf, name:name, left:function(stop){ return 5 - ((stop - 1) % 5); }, line:line, WHO:WHO, SAY:SAY, ALT:ALT};
})();
