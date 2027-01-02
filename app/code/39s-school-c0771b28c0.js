








(function(){
  'use strict';
  var C = window.Core, UI = null;
  function L(){ return C.save.lang === 'fr' ? 'fr' : 'en'; }
  function img(n){ return 'assets/ui/' + n + '.webp'; }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]; }); }



  var GR = [
    {t:['First words', 'Premiers mots'], x:'num1', L:[
      {t:['Animals', 'Les animaux'], w:[['fd_cat', 'cat', 'le chat'], ['fd_dog', 'dog', 'le chien'], ['fd_pigeon', 'pigeon', 'le pigeon']]},
      {t:['Fruit', 'Les fruits'], w:[['dp_apples', 'apples', 'les pommes'], ['dp_bananas', 'bananas', 'les bananes'], ['fd_pumpkins', 'pumpkins', 'les citrouilles']]},
      {t:['Breakfast', 'Le déjeuner'], w:[['dp_bread', 'bread', 'le pain'], ['dp_milk', 'milk', 'le lait'], ['dp_eggs', 'eggs', 'les œufs']]},
      {t:['Sweet things', 'Les douceurs'], w:[['dp_cake', 'cake', 'le gâteau'], ['dp_cookies', 'cookies', 'les biscuits'], ['dp_honey', 'honey', 'le miel']]}]},
    {t:['At the corner store', 'Au dépanneur'], x:'num2', L:[
      {t:['In the fridge', 'Au frigo'], w:[['dp_cheese', 'cheese', 'le fromage'], ['dp_jam', 'jam', 'la confiture'], ['bk_butter', 'butter', 'le beurre']]},
      {t:['Something to drink', 'Quelque chose à boire'], w:[['dp_coffee', 'coffee', 'le café'], ['dp_lemonade', 'lemonade', 'la limonade'], ['dp_soup', 'soup', 'la soupe']]},
      {t:['On the shelf', 'Sur la tablette'], w:[['dp_cereal', 'cereal', 'les céréales'], ['dp_pickles', 'pickles', 'les cornichons'], ['dp_icecream', 'ice cream', 'la crème glacée']]},
      {t:['For the house', 'Pour la maison'], w:[['dp_candle', 'candle', 'la chandelle'], ['dp_sponge', 'sponge', 'l’éponge'], ['dp_toothpaste', 'toothpaste', 'le dentifrice']]}]},
    {t:['Winter', 'L’hiver'], x:'col', L:[
      {t:['Dressing warm', 'S’habiller chaudement'], w:[['dp_toque', 'toque', 'la tuque'], ['dp_mittens', 'mittens', 'les mitaines'], ['fd_snowman', 'snowman', 'le bonhomme de neige']]},
      {t:['Snow and rain', 'Neige et pluie'], w:[['fd_pine', 'fir tree', 'le sapin'], ['dp_scraper', 'ice scraper', 'le grattoir'], ['dp_umbrella', 'umbrella', 'le parapluie']]},
      {t:['Hockey', 'Le hockey'], w:[['rk_puck', 'puck', 'la rondelle'], ['rk_stick', 'hockey stick', 'le bâton de hockey'], ['ks_stadium', 'whistle', 'le sifflet']]},
      {t:['Sugar shack', 'La cabane à sucre'], w:[['sy_bucket', 'bucket', 'le seau'], ['sy_logs', 'logs', 'les bûches'], ['dp_syruptin', 'maple syrup', 'le sirop d’érable']]}]},
    {t:['On the street', 'Dans la rue'], x:'sign', L:[
      {t:['Getting around', 'Se déplacer'], w:[['fd_bike', 'bicycle', 'le vélo'], ['fd_scooter', 'scooter', 'la trottinette'], ['fd_bench', 'bench', 'le banc']]},
      {t:['On the sidewalk', 'Sur le trottoir'], w:[['fd_mailbox', 'mailbox', 'la boîte aux lettres'], ['fd_lamp', 'street lamp', 'le lampadaire'], ['fd_hydrant', 'fire hydrant', 'la borne-fontaine']]},
      {t:['Keeping it clean', 'Garder ça propre'], w:[['fd_bin', 'garbage can', 'la poubelle'], ['fd_rbin', 'recycling bin', 'le bac de recyclage'], ['fd_meter', 'parking meter', 'le parcomètre']]},
      {t:['In front of the house', 'Devant la maison'], w:[['fd_door', 'door', 'la porte'], ['fd_tree_su', 'tree', 'l’arbre'], ['dp_flowers', 'flowers', 'les fleurs']]}]},
    {t:['People', 'Les gens'], x:'hi', L:[
      {t:['At work', 'Au travail'], w:[['nb_baker', 'baker', 'le boulanger'], ['nb_chef', 'cook', 'le cuisinier'], ['nb_mail', 'mail carrier', 'le facteur']]},
      {t:['More jobs', 'D’autres métiers'], w:[['nb_nurse', 'nurse', 'l’infirmière'], ['nb_painter', 'painter', 'la peintre'], ['nb_musician', 'musician', 'le musicien']]},
      {t:['Out and about', 'En ville'], w:[['nb_cyclist', 'cyclist', 'le cycliste'], ['nb_student', 'student', 'l’étudiante'], ['nb_kid', 'child', 'l’enfant']]},
      {t:['The family', 'La famille'], w:[['nb_gran', 'grandmother', 'la grand-mère'], ['nb_grandpa', 'grandfather', 'le grand-père'], ['nb_dad', 'father', 'le père']]}]},
    {t:['At home', 'À la maison'], x:'place', L:[
      {t:['The living room', 'Le salon'], w:[['mv_chair', 'chair', 'la chaise'], ['mv_bookcase', 'bookcase', 'la bibliothèque'], ['mv_mirror', 'mirror', 'le miroir']]},
      {t:['Big machines', 'Les gros appareils'], w:[['mv_stove', 'stove', 'la cuisinière'], ['mv_washer', 'washing machine', 'la laveuse'], ['mv_toolbox', 'toolbox', 'le coffre à outils']]},
      {t:['Small things', 'Les petites choses'], w:[['mv_key', 'key', 'la clé'], ['mv_books', 'books', 'les livres'], ['dp_plant', 'plant', 'la plante']]},
      {t:['Moving day', 'Le déménagement'], w:[['mv_record', 'record player', 'le tourne-disque'], ['mv_stroller', 'stroller', 'la poussette'], ['mv_rocker', 'rocking chair', 'la chaise berçante']]}]},
    {t:['Bakery and market', 'Boulangerie et marché'], x:'say', L:[
      {t:['At the bakery', 'À la boulangerie'], w:[['bk_plain', 'bagel', 'le bagel'], ['bk_oven', 'oven', 'le four'], ['bk_flour', 'flour', 'la farine']]},
      {t:['In the kitchen', 'Dans la cuisine'], w:[['bk_basket_empty', 'basket', 'le panier'], ['bk_pot', 'pot', 'le chaudron'], ['ks_market', 'tomato', 'la tomate']]},
      {t:['At the market', 'Au marché'], w:[['ks_atwater', 'tulip', 'la tulipe'], ['ks_plateau', 'paintbrush', 'le pinceau'], ['ks_feather', 'feather', 'la plume']]},
      {t:['Odds and ends', 'Un peu de tout'], w:[['dp_bell', 'bell', 'la cloche'], ['dp_sunglasses', 'sunglasses', 'les lunettes de soleil'], ['dp_toycar', 'toy car', 'la petite auto']]}]},
    {t:['The city', 'La ville'], x:'mix', L:[
      {t:['By the water', 'Au bord de l’eau'], w:[['lm_bridge', 'bridge', 'le pont'], ['ks_lachine', 'boat', 'le bateau'], ['mv_canoe', 'canoe', 'le canot']]},
      {t:['Around town', 'Dans le quartier'], w:[['fd_house1', 'house', 'la maison'], ['fd_shop0', 'shop', 'le magasin'], ['lm_rink', 'skating rink', 'la patinoire']]},
      {t:['A party', 'Une fête'], w:[['pt_bal_r', 'balloon', 'le ballon'], ['pt_star', 'star', 'l’étoile'], ['rw_crown', 'crown', 'la couronne']]},
      {t:['The big finish', 'La grande finale'], w:[['rw_trophy', 'trophy', 'le trophée'], ['bs_lock', 'padlock', 'le cadenas'], ['rw_bolt', 'lightning', 'l’éclair']]}]}
  ];
  var W = []; GR.forEach(function(g){ g.L.forEach(function(l){ l.w.forEach(function(w){ W.push(w); }); }); });

  var SG = [
    ['sign_arret', 'Stop', 'Arrêt'], ['sign_cross', 'People crossing', 'Passage pour piétons'], ['sign_detour', 'Detour: road work', 'Détour : travaux'],
    ['sign_oneway', 'One way', 'Sens unique'], ['sign_nopark', 'Not allowed', 'Interdit']
  ];

  var NUM = [['1', 'one', 'un'], ['2', 'two', 'deux'], ['3', 'three', 'trois'], ['4', 'four', 'quatre'], ['5', 'five', 'cinq'],
             ['6', 'six', 'six'], ['7', 'seven', 'sept'], ['8', 'eight', 'huit'], ['9', 'nine', 'neuf'], ['10', 'ten', 'dix']];
  var COL = [['#e2564b', 'red', 'rouge'], ['#4a8fd8', 'blue', 'bleu'], ['#5fb06a', 'green', 'vert'], ['#f2cf4a', 'yellow', 'jaune'],
             ['#fdfaf2', 'white', 'blanc'], ['#2c2a33', 'black', 'noir'], ['#f29ac0', 'pink', 'rose'], ['#9a6a44', 'brown', 'brun']];
  var HI = [['', 'hello', 'bonjour'], ['', 'thank you', 'merci'], ['', 'please', 's’il vous plaît'], ['', 'goodbye', 'au revoir'], ['', 'welcome', 'bienvenue'],
            ['', 'excuse me', 'excusez-moi'], ['', 'yes', 'oui'], ['', 'no', 'non'], ['', 'good evening', 'bonsoir'], ['', 'see you tomorrow', 'à demain']];
  var SAY = [['', 'Where is the métro?', 'Où est le métro?'], ['', 'How much is it?', 'C’est combien?'], ['', 'I am hungry.', 'J’ai faim.'], ['', 'It is cold.', 'Il fait froid.'],
             ['', 'Have a good day!', 'Bonne journée!'], ['', 'I do not understand.', 'Je ne comprends pas.'], ['', 'My name is Ti-Cône.', 'Je m’appelle Ti-Cône.'], ['', 'I love Montréal.', 'J’aime Montréal.']];
  var XP = {num1:NUM.slice(0, 5), num2:NUM.slice(5), col:COL, hi:HI, say:SAY};
  var XKIND = {num1:'n', num2:'n', col:'c', hi:'p', say:'p'};
  var TEACH = {w:'market', s:'stadium', l:'ramezay', n:'bakery', c:'plateau', p:'oratory'};
  var TX = {
    en:{klass:'Class', test:'Grade test', grade:'Grade {n}', words:'Today’s words', teach:'Three new words today. Look closely, then I will ask you.', start:'Start', skip:'Skip the class',
        inOther:'In French', w1:'Tap “{w}”', w2:'How do you say this in French?', s1:'What does this sign mean?', s2:'Tap the sign that means: {w}', l1:'Tap: {w}', l2:'Which place is this?',
        n:'How do you say this number in French?', c:'What colour is this, in French?', p:'What does this mean?',
        yes:['Yes!', 'Exactly.', 'Well done!', 'That is it!'], yesN:'Well done, {name}!', no:'Not quite. Look: {a}.', again:'One more time, this one.',
        done:'Class done!', testDone:'Test passed!', score:'{n} of {m} right the first time', practice:'Practice: no coins this time.', cont:'Continue',
        end:['Good work. See you at the next class.', 'You learn fast!', 'Every right answer, first time. Bravo!'], endN:'Bravo, {name}! Every answer right the first time.',
        card:'School', cardSub:'A class every 25 levels, a test at the end of each grade', next:'Next class after level {n}', allDone:'Every class done. Bravo!', tap:'Tap a finished class to practise it.', back:'Done', testShort:'Test'},
    fr:{klass:'Classe', test:'Test de fin d’année', grade:'{n} année', words:'Les mots du jour', teach:'Trois nouveaux mots aujourd’hui. Regarde bien, je te pose la question après.', start:'Commencer', skip:'Passer la classe',
        inOther:'En anglais', w1:'Touche « {w} »', w2:'Comment dit-on ceci en anglais?', s1:'Que veut dire ce panneau?', s2:'Touche le panneau qui veut dire : {w}', l1:'Touche : {w}', l2:'Quel est cet endroit?',
        n:'Comment dit-on ce nombre en anglais?', c:'Quelle est cette couleur, en anglais?', p:'Qu’est-ce que ça veut dire?',
        yes:['Oui!', 'Exactement.', 'Bravo!', 'C’est ça!'], yesN:'Bravo, {name}!', no:'Pas tout à fait. Regarde : {a}.', again:'Encore une fois, celle-ci.',
        done:'Classe terminée!', testDone:'Test réussi!', score:'{n} sur {m} du premier coup', practice:'Pratique : pas de pièces cette fois.', cont:'Continuer',
        end:['Beau travail. On se revoit à la prochaine classe.', 'Tu apprends vite!', 'Tout bon du premier coup. Bravo!'], endN:'Bravo, {name}! Tout bon du premier coup.',
        card:'École', cardSub:'Une classe tous les 25 niveaux, un test à la fin de chaque année', next:'Prochaine classe après le niveau {n}', allDone:'Toutes les classes sont faites. Bravo!', tap:'Touche une classe terminée pour la pratiquer.', back:'Terminé', testShort:'Test'}
  };
  function tx(k){ return TX[L()][k]; }
  function gradeLabel(g){ return L() === 'fr' ? tx('grade').replace('{n}', g === 1 ? '1re' : g + 'e') : tx('grade').replace('{n}', g); }
  function mine(w){ return L() === 'fr' ? w[2] : w[1]; }
  function theirs(w){ return L() === 'fr' ? w[1] : w[2]; }
  function lt(t){ return t[L() === 'fr' ? 1 : 0]; }
  function rng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }
  function pick3(r, n, right, lo, hi){
    var o = [right], guard = 0; lo = Math.max(0, lo); hi = Math.min(n, hi); if(hi - lo < 3){ lo = 0; hi = n; }
    while(o.length < 3 && guard++ < 200){ var c = lo + Math.floor(r()*(hi - lo)); if(o.indexOf(c) < 0) o.push(c); }
    for(var i = o.length - 1; i > 0; i--){ var j = Math.floor(r()*(i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
    return o;
  }
  function places(){ return window.Restore && window.Restore.list ? window.Restore.list() : []; }



  function build(stop){
    var k = Math.max(1, Math.min(40, Math.round(stop/25))), test = k % 5 === 0, g = Math.ceil(k/5), G = GR[g - 1], r = rng(stop*7919 + 13), N = W.length, P = places(), qs = [], fresh = [];
    var li = test ? 3 : (k - 1) % 5, n = (g - 1)*4 + li + 1, base = (n - 1)*3;
    function word(i, hard){ qs.push({sub:'w', form:hard ? 'w2' : 'w1', a:i, o:pick3(r, N, i, i - 9, i + 10)}); }
    function sign(i, hard){ qs.push({sub:'s', form:hard ? 's2' : 's1', a:i, o:pick3(r, SG.length, i, 0, SG.length)}); }
    function place(i, hard){ if(P.length >= 3) qs.push({sub:'l', form:hard ? 'l2' : 'l1', a:i % P.length, o:pick3(r, P.length, i % P.length, 0, P.length)}); else sign(i % SG.length, hard); }
    function extra(kind, j){
      if(kind === 'mix') kind = ['hi', 'say', 'place', 'sign', 'col', 'num2'][j % 6];
      if(kind === 'sign') return sign(j % SG.length, j % 2 === 1);
      if(kind === 'place') return place(j, j % 2 === 1);
      var pool = XP[kind], i = j % pool.length; qs.push({sub:XKIND[kind], form:'x', pool:kind, a:i, o:pick3(r, pool.length, i, 0, pool.length)});
    }
    if(test){
      var g0 = (g - 1)*12, seen = [];
      for(var q = 0; q < 4; q++){ var wi = g0 + Math.floor(r()*12); while(seen.indexOf(wi) >= 0) wi = g0 + (wi - g0 + 1) % 12; seen.push(wi); word(wi, q % 2 === 1); }
      var e0 = Math.floor(r()*40); extra(G.x, e0); extra(G.x, e0 + 1); extra(G.x, e0 + 3); place(g + Math.floor(r()*14), g > 3);
    } else {
      fresh = [base, base + 1, base + 2];
      word(base, g > 5); word(base + 1, false); word(base + 2, g > 2);
      if(n > 1){ var back = Math.floor(r()*base); word(back, true); }
      extra(G.x, li + (g - 1)*3 + Math.floor(r()*2));
    }
    return {k:k, test:test, grade:g, lesson:test ? -1 : li, title:test ? '' : lt(G.L[li].t), theme:lt(G.t), qs:qs, fresh:fresh};
  }

  function who(sub){ var id = TEACH[sub], S = window.RestoreStory && window.RestoreStory[id]; return {id:id, name:S ? S.who[L()] : ''}; }
  function say(sub, text, mood){
    var t = who(sub);
    return '<div class="rs-say' + (mood ? ' m-' + mood : '') + '"><i class="rs-face" style="background-image:url(' + img('ch_' + t.id + (mood ? '_' + mood : '')) + ')' + (window.Restore && window.Restore.blinkCSS ? window.Restore.blinkCSS(t.id) : '') + '"></i><p><b>' + esc(t.name) + '</b><span id="skLine">' + esc(text) + '</span></p></div>';
  }
  function setSay(sub, text, mood){
    var b = document.querySelector('#overlay .sk .rs-say'); if(!b) return;
    b.className = 'rs-say' + (mood ? ' m-' + mood : ''); b.querySelector('.rs-face').style.backgroundImage = 'url(' + img('ch_' + who(sub).id + (mood ? '_' + mood : '')) + ')';
    var s = document.getElementById('skLine'); if(s) s.textContent = text;
  }
  function head(S){ return '<h2>' + esc(S.test ? tx('test') : tx('klass')) + '</h2><p class="sk-sub">' + esc(gradeLabel(S.grade) + ' · ' + (S.test ? S.theme : S.title)) + '</p>'; }
  function card(){ var c = document.querySelector('#overlay .card'); if(c) c.classList.add('rscard', 'skcard'); }
  function label(q){ var P = places(), i = q.a; if(q.form === 'x'){ var it = XP[q.pool][i]; return (q.sub === 'n' ? it[0] + ' = ' : '') + theirs(it) + (q.sub === 'n' ? '' : ' · ' + mine(it)); }
    return q.sub === 'w' ? theirs(W[i]) + ' · ' + mine(W[i]) : q.sub === 's' ? SG[i][L() === 'fr' ? 2 : 1] : P[i].name; }
  function pic(sub, i){ var P = places(); return sub === 'w' ? img(W[i][0]) : sub === 's' ? img(SG[i][0]) : P[i].img; }

  var cur = null;
  function show(stop, opt, done){
    if(!UI){ if(done) done(); return; }
    opt = opt || {};
    var S = build(stop); S.i = 0; S.right = 0; S.total = S.qs.length; S.practice = !!opt.practice; S.done = done; S.stop = stop; cur = S;
    S.qs.forEach(function(q){ if(q.form !== 'x') q.o.forEach(function(i){ var im = new Image(); im.src = pic(q.sub, i); }); });
    if(S.fresh.length) teach(S); else ask(S);
  }
  function finish(S, skipped){ cur = null; UI.close(); if(S.done) S.done(skipped ? null : {right:S.right, total:S.total}); }

  function teach(S){
    UI.open('<div class="sk">' + head(S) + say('w', tx('teach'), '') + '<p class="sk-h">' + esc(tx('words')) + '</p><div class="sk-teach">' +
      S.fresh.map(function(i){ return '<div class="sk-new"><i style="background-image:url(' + img(W[i][0]) + ')"></i><b>' + esc(theirs(W[i])) + '</b><small>' + esc(mine(W[i])) + '</small></div>'; }).join('') +
      '</div><div class="stack"><button class="btn" id="skGo">' + esc(tx('start')) + '</button><button class="linkbtn" id="skSkip">' + esc(tx('skip')) + '</button></div></div>');
    card();
    document.getElementById('skGo').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); ask(S); };
    document.getElementById('skSkip').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); finish(S, true); };
  }

  function ask(S){
    var q = S.qs[S.i]; if(!q){ end(S); return; }
    var f = q.form, textOpts = f === 'w2' || f === 's1' || f === 'l2' || f === 'x', P = places(), X = f === 'x' ? XP[q.pool] : null;
    var prompt = f === 'x' ? tx(q.sub) : f === 'w1' ? tx('w1').replace('{w}', theirs(W[q.a])) : f === 'w2' ? tx('w2') : f === 's1' ? tx('s1') : f === 's2' ? tx('s2').replace('{w}', SG[q.a][L() === 'fr' ? 2 : 1]) : f === 'l1' ? tx('l1').replace('{w}', P[q.a].name) : tx('l2');
    var opts = q.o.map(function(i, n){
      return textOpts ? '<button class="sk-txt" data-n="' + n + '">' + esc(f === 'x' ? (q.sub === 'p' ? mine(X[i]) : theirs(X[i])) : f === 'w2' ? theirs(W[i]) : f === 's1' ? SG[i][L() === 'fr' ? 2 : 1] : P[i].name) + '</button>'
                      : '<button class="sk-opt' + (q.sub === 'l' ? ' wide' : '') + '" data-n="' + n + '"><i style="background-image:url(' + pic(q.sub, i) + ')"></i><small></small></button>';
    }).join('');
    UI.open('<div class="sk">' + head(S) + say(q.sub, q.again ? tx('again') : prompt, '') +
      (f === 'w1' ? '<p class="sk-tag">' + esc(tx('inOther')) + '</p><p class="sk-word">' + esc(theirs(W[q.a])) + '</p>' : '') +
      (f === 'x' ? (q.sub === 'c' ? '<div class="sk-pic sk-swatch"><i style="background-color:' + X[q.a][0] + '"></i></div>' : q.sub === 'n' ? '<p class="sk-num">' + esc(X[q.a][0]) + '</p>' : '<p class="sk-tag">' + esc(tx('inOther')) + '</p><p class="sk-word sk-phrase">' + esc(theirs(X[q.a])) + '</p>')
        : textOpts ? '<div class="sk-pic' + (q.sub === 'l' ? ' wide' : '') + '"><b style="background-image:url(' + pic(q.sub, q.a) + ')"></b></div>' : '') +
      '<div class="' + (textOpts ? 'sk-txts' : 'sk-opts') + '">' + opts + '</div>' +
      '<div class="sk-dots">' + S.qs.map(function(x, n){ return '<i class="' + (n < S.i ? (x.miss ? 'miss' : 'ok') : n === S.i ? 'now' : '') + '"></i>'; }).join('') + '</div></div>');
    card();
    var locked = false, btns = document.querySelectorAll('#overlay .sk [data-n]');
    Array.prototype.forEach.call(btns, function(b){
      b.onclick = function(){
        if(locked) return; locked = true;
        var n = +b.dataset.n, ok = q.o[n] === q.a, rightBtn = btns[q.o.indexOf(q.a)];
        rightBtn.classList.add('right'); if(!ok) b.classList.add('wrong');
        if(!textOpts) Array.prototype.forEach.call(btns, function(x, m){ x.querySelector('small').textContent = q.sub === 'w' ? theirs(W[q.o[m]]) : q.sub === 's' ? SG[q.o[m]][L() === 'fr' ? 2 : 1] : ''; });
        if(ok){
          if(!q.again && !q.miss) S.right++;
          S.run = (S.run || 0) + 1;
          if(S.run % 3 === 0 && !C.save.calm){ var ovl = document.getElementById('overlay'); if(ovl){ var pw = document.createElement('img'); pw.className = 'praise'; pw.alt = ''; pw.src = img(['fx_bravo', 'fx_super', 'fx_wow'][(S.run/3 - 1) % 3]); ovl.appendChild(pw); setTimeout(function(){ if(pw.parentNode) pw.parentNode.removeChild(pw); }, 1500); } }
          if(C.sfx.star) C.sfx.star(Math.min(3, S.right)); if(C.haptic) C.haptic(12);
          var nm = C.who && C.who(), y = tx('yes');
          setSay(q.sub, nm && S.right > 0 && S.right % 3 === 0 ? tx('yesN').replace('{name}', nm) : y[(S.i + S.stop) % y.length], 'h');
        } else {
          q.miss = true; S.run = 0; if(C.sfx.bump) C.sfx.bump(); if(C.haptic) C.haptic(30);
          setSay(q.sub, tx('no').replace('{a}', label(q)), 'w');
          if(!q.again) S.qs.push({sub:q.sub, form:q.form, pool:q.pool, a:q.a, o:q.o, again:true, miss:true});
        }
        setTimeout(function(){ if(cur !== S) return; S.i++; ask(S); }, ok ? 1050 : 2300);
      };
    });
  }

  function end(S){
    var first = S.right, stars = first >= S.total ? 3 : first >= Math.ceil(S.total*0.6) ? 2 : 1, coins = S.practice ? 0 : first*(S.test ? 5 : 3), nm = C.who && C.who();
    if(!S.practice){
      var sv = C.save.school = C.save.school && typeof C.save.school === 'object' ? C.save.school : {}; sv[S.stop] = Math.max(sv[S.stop] || 0, stars);
      if(coins && UI.addCoins) UI.addCoins(coins, true); C.persist();
    }
    if(C.sfx.win) C.sfx.win(); if(C.haptic) C.haptic([20, 40, 30]);
    var line = stars === 3 ? (nm ? tx('endN').replace('{name}', nm) : tx('end')[2]) : tx('end')[stars - 1];
    UI.open('<div class="sk sk-end">' + head(S) + '<img class="sk-tc" alt="" src="' + img(stars === 3 ? 'tc_clap' : stars === 2 ? 'tc_talk' : 'tc_shrug') + '"><div class="sk-stars">' + [1, 2, 3].map(function(n){ return '<img alt="" class="' + (n <= stars ? 'on' : '') + '" src="' + img('icon_star') + '">'; }).join('') + '</div>' +
      '<p class="sk-big">' + esc(S.test ? tx('testDone') : tx('done')) + '</p><p class="sk-score">' + esc(tx('score').replace('{n}', first).replace('{m}', S.total)) + '</p>' +
      say('w', line, stars >= 2 ? 'h' : '') +
      (coins ? '<div class="earn"><i class="coin"></i>+' + coins + '</div>' : S.practice ? '<p class="small">' + esc(tx('practice')) + '</p>' : '') +
      '<div class="stack"><button class="btn" id="skEnd">' + esc(tx('cont')) + '</button></div></div>');
    card(); if(stars === 3 && UI.confetti) UI.confetti();
    document.getElementById('skEnd').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); finish(S, false); };
  }

  function report(after){
    if(!UI){ if(after) after(); return; }
    var sv = C.save.school && typeof C.save.school === 'object' ? C.save.school : {}, reached = C.save.reached || 1, nextStop = 0, rows = '';
    for(var st = 25; st <= 1000 && !nextStop; st += 25) if(reached <= st) nextStop = st;
    GR.forEach(function(G, gi){
      var chips = '';
      for(var j = 0; j < 5; j++){
        var stop = gi*125 + (j + 1)*25, got = sv[stop] || 0, open = reached > stop, test = j === 4;
        chips += '<button class="sc-ch' + (test ? ' test' : '') + (got ? ' got' : open ? ' open' : ' lock') + '" data-stop="' + stop + '"' + (open ? '' : ' disabled') + '>' +
          '<b>' + esc(test ? tx('testShort') : lt(G.L[j].t)) + '</b><i>' + (got ? '★★★'.slice(0, got) : open ? '·' : '') + '</i></button>';
      }
      rows += '<div class="sc-gr' + (reached > gi*125 ? '' : ' far') + '"><div class="sc-gh"><i class="gb" style="background-image:url(' + img('gr_b' + (gi + 1)) + ')"><b>' + (gi + 1) + '</b></i><span><b>' + esc(gradeLabel(gi + 1)) + '</b><small>' + esc(lt(G.t)) + '</small></span></div><div class="sc-chs">' + chips + '</div></div>';
    });
    UI.open('<div class="sk sc"><h2>' + esc(tx('card')) + '</h2><p class="sk-sub">' + esc(nextStop ? tx('next').replace('{n}', nextStop) : tx('allDone')) + '</p>' +
      '<div class="sc-list">' + rows + '</div><p class="small sc-tip">' + esc(tx('tap')) + '</p><div class="stack"><button class="btn alt" id="scBack">' + esc(tx('back')) + '</button></div></div>');
    card();
    var list = document.querySelector('#overlay .sc-list'), cur0 = document.querySelector('#overlay .sc-gr:not(.far):last-of-type'), act = document.querySelectorAll('#overlay .sc-gr:not(.far)');
    if(list && act.length) list.scrollTop = Math.max(0, act[act.length - 1].offsetTop - list.offsetTop - 8);
    Array.prototype.forEach.call(document.querySelectorAll('#overlay .sc-ch:not([disabled])'), function(b){
      b.onclick = function(){ if(C.sfx.tap) C.sfx.tap(); show(+b.dataset.stop, {practice:true}, function(){ report(after); }); };
    });
    document.getElementById('scBack').onclick = function(){ if(C.sfx.tap) C.sfx.tap(); UI.close(); if(after) after(); };
  }

  window.School = {
    init:function(ui){ UI = ui; }, show:show, build:build, report:report, grades:GR.length,
    latest:function(reached){ return Math.max(25, Math.floor((Math.max(1, reached) - 1)/25)*25); },
    __state:function(){ return cur ? {i:cur.i, total:cur.total, right:cur.right, q:cur.qs[cur.i] ? {form:cur.qs[cur.i].form, ok:cur.qs[cur.i].o.indexOf(cur.qs[cur.i].a), again:!!cur.qs[cur.i].again} : null, n:cur.qs.length} : null; },
    words:W.length, signs:SG.length
  };
})();
