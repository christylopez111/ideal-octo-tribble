







(function(){
  'use strict';
  var C = window.Core, api = null;
  function fr(){ return C.save.lang === 'fr'; }
  function T(k){ var v = TX[k]; return v ? v[fr() ? 1 : 0] : k; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]; }); }
  function ui(n){ return 'assets/ui/' + n + '.webp'; }
  function calm(){ return !!(C.save.calm || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)); }

  var TX = {
    friends:['Friends', 'Amis'], friendsSub:['{a} of {b} met', '{a} sur {b} rencontrés'],
    albumTxt:['Pick who stands in for you. A new friend joins with every chapter.', 'Choisis qui te représente. Un nouvel ami arrive à chaque chapitre.'],
    letter:['My letter', 'Ma lettre'], chap:['Ch. {n}', 'Ch. {n}'], done:['Done', 'Terminé'],
    newFriend:['A new friend!', 'Un nouvel ami!'], newFriendTxt:['{n} wants to travel with you.', '{n} veut voyager avec toi.'],
    wear:['Travel together', 'Voyager ensemble'], later:['Later', 'Plus tard'],
    bonus:['Bonus', 'Boni'], careful:['no wrong moves', 'aucun faux pas'], pure:['no helpers', 'sans coup de pouce'], both:['no wrong moves, no helpers', 'aucun faux pas, sans coup de pouce'],
    won:['Bonus earned!', 'Boni gagné!'], dare:['Double dare', 'Double défi'], dareSub:['No wrong moves and no helpers', 'Aucun faux pas et sans coup de pouce'],
    gold:['Golden level!', 'Niveau doré!'], goldSub:['A surprise: double coins', 'Surprise : pièces en double'], goldWon:['Golden level', 'Niveau doré'],
    ask:['{n} needs a hand!', '{n} a besoin d’aide!'], askSub:['Clear this one for a thank-you gift', 'Réussis ce niveau pour un cadeau'], thanks:['{n} says thank you!', '{n} te dit merci!'],
    pigeon:['The pigeon', 'Le pigeon'],
    frames:['Frames', 'Cadres'], noFrame:['None', 'Aucun'], newFrame:['A new frame!', 'Un nouveau cadre!'], newFrameTxt:['The {n} frame, for travelling this far.', 'Le cadre {n}, pour avoir voyagé si loin.'], wearFrame:['Wear it', 'Le porter'],
    privRow:['Privacy', 'Confidentialité'], privSub:['What the game sends, and how to stop it', 'Ce que le jeu envoie, et comment l’arrêter'], privNum:['Your random number', 'Ton numéro au hasard'], privNone:['none yet', 'pas encore'],
    pickT:['Choose a travel friend', 'Choisis un ami de voyage'], pickTxt:['It comes along on some levels and cheers you on. More friends join as you travel.', 'Il t’accompagne dans certains niveaux et t’encourage. D’autres amis se joindront à toi en chemin.'],
    pickBtn:['Choose a friend', 'Choisis un ami'], pickGo:['Travel with the {n}', 'Voyager avec {n}'], meet:['The {n} cheers you on. When it shows a ?, tap it for a hand!', '{N} t’encourage. Quand un ? apparaît, touche ton ami pour un coup de pouce!'], help:['The {n} gives you a hand!', '{N} te donne un coup de pouce!'],
    soonFriend:['New friend in {n}', 'Nouvel ami dans {n}'], soonNew:['Something new in {n}', 'Du nouveau dans {n}'], soonOne:['New friend next level', 'Nouvel ami au prochain niveau'], soonNewOne:['Something new next level', 'Du nouveau au prochain niveau'],
    m_snow:['Snowfall', 'Il neige'], m_flurry:['Blowing snow', 'Poudrerie'], m_leaves:['Falling leaves', 'Feuilles au vent'], m_rain:['Light rain', 'Petite pluie'],
    m_fog:['Misty morning', 'Matin brumeux'], m_petals:['Blossom time', 'Pétales au vent'], m_motes:['Sunny day', 'Grand soleil'], m_fire:['Firefly evening', 'Soirée de lucioles']
  };


  var AV = ['squirrel', 'cat', 'pigeon', 'raccoon', 'beaver', 'owl', 'husky', 'cardinal', 'fox', 'otter', 'frog', 'bluejay', 'moose', 'goose', 'bee', 'chipmunk', 'bear', 'beluga',
            'ladybug', 'groundhog', 'deer', 'seal', 'monarch', 'duck', 'wolf', 'polarbear', 'bat', 'gull', 'lynx', 'puffin', 'skunk', 'porcupine', 'loon', 'hare', 'turtle', 'mouse'];
  var AVN = {squirrel:['Squirrel', 'L’écureuil'], cat:['Cat', 'Le chat'], pigeon:['Pigeon', 'Le pigeon'], raccoon:['Raccoon', 'Le raton laveur'], beaver:['Beaver', 'Le castor'], owl:['Snowy owl', 'Le harfang des neiges'],
    husky:['Husky', 'Le husky'], cardinal:['Cardinal', 'Le cardinal'], fox:['Fox', 'Le renard'], otter:['Otter', 'La loutre'], frog:['Frog', 'La grenouille'], bluejay:['Blue jay', 'Le geai bleu'],
    moose:['Moose', 'L’orignal'], goose:['Goose', 'La bernache'], bee:['Bumblebee', 'Le bourdon'], chipmunk:['Chipmunk', 'Le tamia'], bear:['Black bear', 'L’ours noir'], beluga:['Beluga', 'Le béluga'],
    ladybug:['Ladybug', 'La coccinelle'], groundhog:['Groundhog', 'La marmotte'], deer:['Deer', 'Le chevreuil'], seal:['Seal', 'Le phoque'], monarch:['Monarch', 'Le monarque'], duck:['Duck', 'Le canard'],
    wolf:['Wolf', 'Le loup'], polarbear:['Polar bear', 'L’ours polaire'], bat:['Bat', 'La chauve-souris'], gull:['Gull', 'Le goéland'], lynx:['Lynx', 'Le lynx'], puffin:['Puffin', 'Le macareux'],
    skunk:['Skunk', 'La mouffette'], porcupine:['Porcupine', 'Le porc-épic'], loon:['Loon', 'Le huard'], hare:['Hare', 'Le lièvre'], turtle:['Turtle', 'La tortue'], mouse:['Mouse', 'La souris']};
  var FREE = 3;
  function chapterNow(){ return Math.floor((Math.max(1, C.save.reached || 1) - 1)/25) + 1; }

  var FRAMES = ['gold', 'maple', 'ice', 'fest', 'forest', 'crown'];
  var FRN = {gold:['Gold', 'Or'], maple:['Maple', 'Érable'], ice:['Ice', 'Glace'], fest:['Festival', 'Festival'], forest:['Forest', 'Forêt'], crown:['Crown', 'Couronne']};
  function frCount(){ return Math.max(0, Math.min(FRAMES.length, chapterNow() - 34)); }
  function frame(){ var k = FRAMES.indexOf(C.save.frame); return k >= 0 && k < frCount() ? C.save.frame : ''; }
  function frName(id){ return (FRN[id] || [id, id])[fr() ? 1 : 0]; }

  function avatar(size, col, letter, faceId, frameId){
    var f = faceId === undefined ? face() : faceId, g = frameId === undefined ? frame() : frameId;
    return '<span class="pav' + (size ? ' ' + size : '') + (f ? ' face' : '') + (g ? ' frm frm-' + g : '') + '" style="background:' + col + '" aria-hidden="true">' +
      (f ? '<span class="pv"><img alt="" src="' + ui('av_' + f) + '"></span>' : esc(letter)) + (g === 'crown' ? '<i class="crn"></i>' : '') + '</span>';
  }
  function avCount(){ return Math.min(AV.length, FREE + chapterNow() - 1); }
  function avHas(id){ var k = AV.indexOf(id); return k >= 0 && k < avCount(); }
  function face(){ return C.save.face && avHas(C.save.face) ? C.save.face : ''; }
  function avName(id){ return (AVN[id] || [id, id])[fr() ? 1 : 0]; }
  function avChapter(k){ return k - FREE + 2; }
  function album(after){
    var n = avCount(), cur = face();
    function tile(id, k){
      var open = k < n;
      return '<button class="av-t' + (open ? '' : ' lock') + (id === cur ? ' on' : '') + '"' + (open ? ' data-av="' + id + '" aria-label="' + esc(avName(id)) + '"' : ' disabled aria-label="' + esc(T('chap').replace('{n}', avChapter(k))) + '"') + '>' +
        '<img alt="" loading="lazy" src="' + ui('av_' + id) + '">' + (open ? '' : '<small>' + esc(T('chap').replace('{n}', avChapter(k))) + '</small>') + '</button>';
    }
    api.open('<h2>' + esc(T('friends')) + '</h2><p class="small av-p">' + esc(T('albumTxt')) + '</p>' +
      '<div class="av-g">' + '<button class="av-t ltr' + (cur ? '' : ' on') + '" data-av="" aria-label="' + esc(T('letter')) + '"><b>' + esc(api.initial()) + '</b></button>' + AV.map(tile).join('') + '</div>' +
      '<p class="av-h">' + esc(T('frames')) + '</p><div class="av-fr">' + [''].concat(FRAMES).map(function(id, k){
        var open = k === 0 || k - 1 < frCount(), on = id === frame();
        return '<button class="av-f' + (open ? '' : ' lock') + (on ? ' on' : '') + '"' + (open ? ' data-fr="' + id + '"' : ' disabled') + ' aria-label="' + esc(id ? frName(id) : T('noFrame')) + '">' +
          avatar('mid', open ? api.colour() : '#e9e2d6', '', '', id) + '<small>' + esc(open ? (id ? frName(id) : T('noFrame')) : T('chap').replace('{n}', 34 + k)) + '</small></button>'; }).join('') + '</div>' +
      '<div class="stack"><button class="btn" id="avDone">' + esc(T('done')) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('avcard');
    document.querySelectorAll('#overlay [data-fr]').forEach(function(b){
      b.onclick = function(){ C.save.frame = b.dataset.fr; C.persist(); if(C.sfx.tap) C.sfx.tap(); document.querySelectorAll('#overlay .av-f').forEach(function(x){ x.classList.toggle('on', x === b); }); };
    });
    document.querySelectorAll('#overlay [data-av]').forEach(function(b){
      b.onclick = function(){
        C.save.face = b.dataset.av; C.persist(); if(C.sfx.tap) C.sfx.tap();
        document.querySelectorAll('#overlay .av-t').forEach(function(x){ x.classList.toggle('on', x === b); });
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      };
    });
    document.getElementById('avDone').onclick = function(){ api.close(); if(after) after(); };
  }
  function frameNew(after){
    var n = frCount(), seen = C.save.frSeen || 0;
    if(n <= seen){ if(after) after(); return false; }
    var id = FRAMES[n - 1]; C.save.frSeen = n; C.persist();
    api.open('<h2>' + esc(T('newFrame')) + '</h2><div class="av-nf">' + avatar('big', api.colour(), api.initial(), undefined, id) + '</div>' +
      '<p class="av-nm">' + esc(frName(id)) + '</p><p class="small">' + esc(T('newFrameTxt').replace('{n}', frName(id))) + '</p>' +
      '<div class="stack"><button class="btn" id="avWear">' + esc(T('wearFrame')) + '</button><button class="linkbtn" id="avLater">' + esc(T('later')) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('avcard');
    if(C.sfx.star) C.sfx.star(2); if(C.haptic) C.haptic([14, 30, 18]); if(api.confetti) api.confetti();
    document.getElementById('avWear').onclick = function(){ C.save.frame = id; C.persist(); if(C.sfx.coin) C.sfx.coin(); api.close(); api.homeRefresh(); if(after) after(); };
    document.getElementById('avLater').onclick = function(){ api.close(); if(after) after(); };
    return true;
  }

  function privacy(after){
    var MAIL = 'christylopez111@gmail.com';
    var F = fr(), pid = C.save.pid || '', st = api.statsLabel ? api.statsLabel() : ['Game', 'Share play stats'];
    var L = F ? [
      'Détour! ne demande ni ton vrai nom, ni courriel, ni numéro de téléphone, ni photos, ni position. Il n’y a aucune publicité et rien à acheter.',
      'Ta progression, ton surnom et ton ami restent sur cet appareil. Si la sauvegarde Google est activée dans les réglages du téléphone, Android en garde aussi une copie dans ton compte Google. Nous ne la voyons pas. Si tu choisis « Sauvegarder avec Google », le jeu garde ta partie dans un espace réservé au jeu dans ton Google Drive. Nous ne recevons rien.',
      'Pour rendre les niveaux meilleurs, si tu dis oui, le jeu envoie des statistiques sans ton nom : le niveau commencé, gagné ou perdu, le temps, les étoiles, la version du jeu, la langue et un numéro au hasard créé sur cet appareil. Pour arrêter : Réglages > ' + st[0] + ' > ' + st[1] + '.',
      'Après la première victoire, le jeu demande ton âge une fois. Le téléphone retient seulement ton groupe d’âge. Si tu as moins de 14 ans, le jeu ne nous envoie rien : ni statistiques, ni commentaires, ni rapports d’erreur.',
      'Si tu envoies un commentaire, ton message part avec ce même numéro. N’y écris rien de personnel.',
      'Ces données vont dans la base de données du jeu, sur notre propre site. Seul le créateur du jeu peut les lire. Elles ne sont ni vendues ni partagées. Tu peux tout effacer dans Réglages, Jeu.',
      'Pour tout effacer sur cet appareil, désinstalle le jeu. Pour faire retirer tes statistiques, envoie ton numéro par Réglages > Commentaires ou à ' + MAIL + '.'
    ] : [
      'Détour! does not ask for your real name, email, phone number, photos or location. It has no ads and nothing to buy.',
      'Your progress, your nickname and your friend stay on this device. If Google backup is on in the phone’s settings, Android also keeps a copy in your Google account. We cannot see it. If you choose “Save with Google”, the game keeps your progress in a space only the game uses in your own Google Drive. We receive nothing.',
      'To make levels better, and only if you say yes, the game sends play statistics without your name: the level started, won or lost, the time taken, the stars, the game version, the language and a random number made on this device. To stop this: Settings > ' + st[0] + ' > ' + st[1] + '.',
      'After the first win, the game asks your age once. The phone remembers only your age group. If you are under 14, the game sends us nothing: no statistics, no feedback and no error reports.',
      'If you send feedback, your message goes with that same number. Please do not write anything personal in it.',
      'This data goes to the game’s own database, on our own site. Only the game’s maker can read it. It is never sold or shared. You can delete all of it in Settings, Game.',
      'To erase everything on this device, uninstall the game. To have your statistics removed, send your number through Settings > Feedback or to ' + MAIL + '.'
    ];
    api.open('<h2>' + esc(T('privRow')) + '</h2><div class="pv-txt">' + L.map(function(x){ return '<p>' + esc(x) + '</p>'; }).join('') +
      '<p class="pv-id">' + esc(T('privNum')) + ': <b>' + esc(pid || T('privNone')) + '</b></p></div>' +
      '<div class="stack"><button class="btn" id="pvDone">' + esc(T('done')) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('pvcard');
    document.getElementById('pvDone').onclick = function(){ api.close(); if(after) after(); };
  }
  function lowName(id){ var n = avName(id); return fr() ? n.charAt(0).toLowerCase() + n.slice(1) : n.toLowerCase(); }

  function firstFriend(after){
    if(C.save.frOn){ if(after) after(); return false; }
    if(face()){ C.save.frOn = 1; C.persist(); if(after) after(); return false; }
    if((C.save.frAsk || 0) >= 2){ if(after) after(); return false; }
    C.save.frAsk = (C.save.frAsk || 0) + 1; C.persist();
    var ids = AV.slice(0, FREE), pick = '', pickAt = 0;
    api.open('<h2>' + esc(T('pickT')) + '</h2><p class="small ff-p">' + esc(T('pickTxt')) + '</p><div class="ff-row">' + ids.map(function(id){
        return '<button class="ff-t" data-ff="' + id + '" aria-label="' + esc(avName(id)) + '"><span><i style="background-image:url(' + ui('pal_' + id) + ')"></i></span><b>' + esc(fr() ? avName(id) : avName(id)) + '</b></button>'; }).join('') +
      '</div><div class="stack"><button class="btn" id="ffGo" disabled>' + esc(T('pickBtn')) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('avcard', 'ffcard');
    document.querySelectorAll('#overlay [data-ff]').forEach(function(b){
      if(C.friendLive && C.friend3.has(b.dataset.ff)) C.friendLive(b.querySelector('span'), b.dataset.ff, function(tn){ return pick === b.dataset.ff ? {mood:tn - pickAt < .75 ? 'cheer' : 'wave'} : null; }, {tall:1.02, foot:.03, face:1});
      b.onclick = function(){
        pick = b.dataset.ff; pickAt = performance.now()/1000; if(C.sfx.tap) C.sfx.tap(); if(C.haptic) C.haptic(10);
        document.querySelectorAll('#overlay .ff-t').forEach(function(x){ x.classList.toggle('on', x === b); x.querySelector('i').style.backgroundPosition = (x === b ? POSE.wave : POSE.stand)*100/9 + '% 0'; });
        var go = document.getElementById('ffGo'); go.disabled = false; go.textContent = T('pickGo').replace('{n}', lowName(pick));
      };
    });
    document.getElementById('ffGo').onclick = function(){
      if(!pick) return;
      C.save.face = pick; C.save.frOn = 1; C.persist(); if(C.sfx.coin) C.sfx.coin(); if(api.confetti) api.confetti();
      setTimeout(function(){ api.close(); api.homeRefresh(); if(after) after(); }, 650);
    };
    return true;
  }

  function avatarNew(after){
    var n = avCount(), seen = Math.max(FREE, C.save.avSeen || 0);
    if(n <= seen){ if(after) after(); return false; }
    var id = AV[n - 1]; C.save.avSeen = n; C.persist();
    api.open('<h2>' + esc(T('newFriend')) + '</h2><div class="av-new"><i></i><img alt="" src="' + ui('av_' + id) + '"></div>' +
      '<p class="av-nm">' + esc(avName(id).replace(/^(Le |La |L’)/, function(m){ return m; })) + '</p><p class="small">' + esc(T('newFriendTxt').replace('{n}', avName(id))) + '</p>' +
      '<div class="stack"><button class="btn" id="avWear">' + esc(T('wear')) + '</button><button class="linkbtn" id="avLater">' + esc(T('later')) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('avcard');
    if(C.sfx.star) C.sfx.star(2); if(C.haptic) C.haptic([14, 30, 18]); if(api.confetti) api.confetti();
    document.getElementById('avWear').onclick = function(){ C.save.face = id; C.persist(); if(C.sfx.coin) C.sfx.coin(); api.close(); api.homeRefresh(); if(after) after(); };
    document.getElementById('avLater').onclick = function(){ api.close(); if(after) after(); };
    return true;
  }


  var CAREFUL = {bus:1, signs:1, find:1, metro:1, dep:1, rink:1, move:1, syrup:1, bagel:1, swap:1};
  var OUTDOORS = {cone:1, bus:1, signs:1, traffic:1, plow:1, move:1, rink:1};
  function rnd(stop, salt){ var x = Math.imul(stop ^ (salt*0x9E3779B1), 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0)/4294967296; }
  var WEATHER = {winter:['snow', 'flurry', 'snow', '', ''], fall:['leaves', 'rain', 'fog', 'leaves', '', ''], spring:['petals', 'rain', 'petals', '', ''], summer:['motes', 'fire', 'motes', '', '']};
  function plan(stop){
    var id = api.gameFor(stop), k = ((stop - 1) % 25) + 1, plain = stop < 8 || api.isFinale(stop) || api.levelNum(stop) === 1;
    var special = plain ? '' : k === 5 && CAREFUL[id] ? 'dare' : k === 10 ? 'ask' : k === 13 ? 'gold' : '';
    var goal = '';
    if(!plain){
      if(special === 'dare') goal = 'both';
      else { var r = rnd(stop, 1); goal = r < 0.3 ? '' : r < 0.68 && CAREFUL[id] ? 'careful' : 'pure'; }
    }
    var pl = api.place(stop) || {}, cal = C.seasonId ? C.seasonId() : pl.season, list = WEATHER[(pl.season === 'winter') !== (cal === 'winter') ? cal : pl.season] || [''],  mood = list[Math.floor(rnd(stop, 2)*list.length)] || '';
    if(mood === 'fire' && !(pl.mood === 'dusk' || pl.mood === 'golden')) mood = 'motes';
    if(mood === 'fog' && pl.mood && pl.mood !== 'morning') mood = 'leaves';
    if(!OUTDOORS[id]) mood = '';
    var pal = !plain && id !== 'find' && (!!special || rnd(stop, 3) < 0.36);
    return {stop:stop, game:id, special:special, goal:goal, mood:mood, pal:pal};
  }
  function goalText(g){ return T(g === 'both' ? 'both' : g); }
  function goalCoins(g){ return g === 'both' ? 12 : 5; }
  function keeper(){
    var R = window.Restore && window.Restore.now ? window.Restore.now() : null, id = R ? R.id : 'pigeon';
    var S = window.RestoreStory && window.RestoreStory[id], who = S && S.who ? String(S.who[fr() ? 'fr' : 'en']).split(',')[0] : T('pigeon');
    return {id:id, who:who};
  }

  var cur = null;
  function splash(kind, img, title, sub, delay){
    if(calm() || !api.fxLayer) return;
    var forLevel = cur;
    setTimeout(function show(){
      if(!cur || cur !== forLevel || api.screen() !== 'game') return;
      if(api.busy && api.busy()){ setTimeout(show, 500); return; }
      var d = document.createElement('div'); d.className = 'fx-hard fr-sp ' + kind;
      d.innerHTML = '<img alt="" src="' + img + '"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small>';
      api.fxLayer().appendChild(d);
      if(C.snd) C.snd('ui_whoosh', .3, kind === 'gold' ? 1.1 : .85); if(kind === 'gold' && C.sfx.star) setTimeout(function(){ C.sfx.star(2); }, 320);
      if(C.haptic) C.haptic([20, 40, 20]);
      setTimeout(function(){ d.classList.add('out'); }, 1500);
      setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1950);
    }, delay || 0);
  }
  var banEl = null, banT = 0;
  function banner(html, ms){
    var st = document.getElementById('stage'); if(!st) return;
    if(!banEl){ banEl = document.createElement('div'); banEl.className = 'fr-ban'; banEl.setAttribute('role', 'status'); st.appendChild(banEl); }
    banEl.innerHTML = html; banEl.classList.remove('show'); banEl.classList.toggle('withpal', !!(cur && cur.p.pal && C.save.pal !== false)); void banEl.offsetWidth; banEl.classList.add('show');
    clearTimeout(banT); banT = setTimeout(function(){ if(banEl) banEl.classList.remove('show'); }, ms || 3600);
  }
  function levelStart(stop, o){
    o = o || {};
    var p = plan(stop), meet = C.save.frOn === 1 && !C.save.frMet && !!face() && p.game !== 'find' && C.save.pal !== false;
    if(o.intro) p = {stop:stop, game:p.game, special:'', goal:'', mood:p.mood, pal:false};
    var gi = window.__detour && window.__detour.inst && window.__detour.inst(); if(gi && gi.noPal) p = {stop:stop, game:p.game, special:p.special, goal:p.goal, mood:p.mood, pal:false}, meet = false;
    if(meet) p = {stop:stop, game:p.game, special:p.special, goal:p.goal, mood:p.mood, pal:true};
    cur = {p:p, miss:0, used:0, lost:false, earned:!!(C.save.bonus && C.save.bonus[stop]), first:!!o.fresh};
    var wait = (o.hard ? 1950 : 0) + (o.intro ? 400 : 0);
    if(p.special === 'gold') splash('gold', ui('rw_trophy'), T('gold'), T('goldSub'), wait + 250);
    else if(p.special === 'ask' && o.fresh){ var kp = keeper(); cur.kp = kp; splash('ask', ui('ch_' + kp.id + '_w'), T('ask').replace('{n}', kp.who), T('askSub'), wait + 250); }
    else if(p.special === 'dare') splash('dare', ui('rw_bolt'), T('dare'), T('dareSub'), wait + 250);
    var bits = [];
    if(p.goal && !cur.earned) bits.push('<img alt="" src="' + ui('rw_bolt') + '"><span><b>' + esc(T('bonus')) + '</b> ' + esc(goalText(p.goal)) + '</span><i class="coin sm"></i><em>+' + goalCoins(p.goal) + '</em>');
    else if(p.mood) bits.push('<span class="md">' + esc(T('m_' + p.mood)) + '</span>');
    if(bits.length && !o.intro) setTimeout(function(){ if(cur && cur.p === p && api.screen() === 'game') banner(bits.join(''), 4200); }, wait + (p.special ? 2300 : 900));
    if(meet){
      C.save.frMet = 1; C.persist(); var fid = face();
      (function say(n){ setTimeout(function(){
        if(!cur || cur.p !== p || api.screen() !== 'game') return;
        if((api.busy && api.busy()) || !pal.on){ if(n < 40) say(n + 1); return; }
        if(C.snd) C.snd('birdflute', .3); banner('<img class="bust" alt="" src="' + ui('av_' + fid) + '"><span>' + esc(T('meet').replace('{n}', lowName(fid)).replace('{N}', avName(fid))) + '</span>', 5600);
      }, n ? 600 : wait + (bits.length ? 5400 : 3200)); })(0);
    }
    weather(p.mood, p.special === 'gold');
    palHide(true); if(p.pal && C.save.pal !== false) palCome(wait + (p.special ? 2400 : 1300));
  }
  function goalLive(){ return cur && cur.p.goal && !cur.earned && !cur.lost; }
  function lose(){
    if(!goalLive()) return;
    cur.lost = true; if(C.haptic) C.haptic(8);
    api.refresh();
    var m = document.querySelector('.fr-mk'); if(m){ m.classList.add('drop'); }
  }

  function miss(){ if(!cur || !cur.live || !api.playing()) return; cur.miss++; palReact('oops', 1150); if(cur.p.goal === 'careful' || cur.p.goal === 'both') lose(); }
  function used(){ if(!cur || !api.playing()) return; cur.used++; if(cur.p.goal === 'pure' || cur.p.goal === 'both') lose(); }

  function mark(){
    if(!cur || !cur.p.goal || cur.earned || api.screen() !== 'game') return '';
    return '<img class="fr-mk' + (cur.lost ? ' lost' : '') + '" alt="" src="' + ui('rw_bolt') + '">';
  }

  function levelWin(stop, o){
    if(!cur || cur.p.stop !== stop) return '';
    var p = cur.p, html = '', add = 0;
    if(p.goal && !cur.earned && !cur.lost){
      C.save.bonus = C.save.bonus || {}; C.save.bonus[stop] = 1; cur.earned = true; add += goalCoins(p.goal);
      html += '<p class="fr-win"><img alt="" src="' + ui('rw_bolt') + '"><span>' + esc(T('won')) + '</span><i class="coin sm"></i><b>+' + goalCoins(p.goal) + '</b></p>';
    }
    if(o.fresh && p.special === 'gold' && o.bonus > 0){ add += o.bonus; html += '<p class="fr-win gold"><img alt="" src="' + ui('rw_trophy') + '"><span>' + esc(T('goldWon')) + '</span><i class="coin sm"></i><b>+' + o.bonus + '</b></p>'; }
    if(o.fresh && p.special === 'ask' && cur.kp){ add += 10; html += '<p class="fr-win ask"><img alt="" src="' + ui('ch_' + cur.kp.id + '_h') + '"><span>' + esc(T('thanks').replace('{n}', cur.kp.who)) + '</span><i class="coin sm"></i><b>+10</b></p>'; }
    if(add > 0) api.addCoins(add);
    stopWeather(); palLeave();
    return html;
  }
  function levelEnd(){ stopWeather(); palHide(true); if(banEl) banEl.classList.remove('show'); }











  var POSE = {stand:0, wave:1, cheer:2, clap:3, oops:4, think:5, walk1:6, walk2:7, run1:8, run2:9};
  var pal = {box:null, mv:null, el:null, id:'', on:false, pose:'stand', up:false, busy:0, timers:[], iv:0, last:0, touch:0, mused:false, cls:'off now', ask:false, askT:0, ducked:false, duck:0};
  function palClear(){ pal.timers.forEach(clearTimeout); pal.timers = []; if(pal.iv){ clearInterval(pal.iv); pal.iv = 0; } }
  function palLater(fn, ms){ pal.timers.push(setTimeout(fn, ms)); }
  function palPose(p){ pal.mood = p === 'stand' ? 'rest' : p; pal.pose = p; if(pal.el) pal.el.style.backgroundPosition = (POSE[p]*100/9) + '% 0'; if(pal.fig) pal.fig.pose(POSE[p], performance.now()/1000, /^(walk|run)/.test(p)); }


  function palFig(){
    if(calm() || !window.DetourPuppet || !pal.el || pal.live) return;
    if(!pal.fig || pal.fig.id !== pal.id){ if(pal.cv) pal.cv.remove(); pal.cv = document.createElement('canvas'); pal.cv.className = 'soft'; pal.el.appendChild(pal.cv); pal.fig = window.DetourPuppet.figure(pal.cv, pal.id); pal.fig.size(112, 132, 132); pal.box.classList.remove('soft'); pal.soft = false; pal.fig.pose(POSE[pal.pose], 0, true); }
    if(!pal.raf) pal.raf = requestAnimationFrame(palTick);
  }
  function palTick(){
    pal.raf = 0; if(!pal.fig || !pal.box || /\boff\b/.test(pal.cls)) return; pal.raf = requestAnimationFrame(palTick);
    var now = performance.now()/1000, busy = !/\bpeek\b/.test(pal.cls) || now - pal.fig.tp < 1.2; pal.odd = !pal.odd; if((!busy || C.save.battery) && pal.odd) return;
    var ok = pal.fig.draw(now, {x:66, y:129, css:112, wave:pal.pose === 'wave' ? 1 : 0, hop:/\bhop\b/.test(pal.cls) && pal.pose === 'cheer', shake:/\bshake\b/.test(pal.cls), walk:/^walk/.test(pal.pose) ? 6.7 : /^run/.test(pal.pose) ? 9 : 0});
    if(ok && !pal.soft){ pal.soft = true; pal.box.classList.add('soft'); }
  }
  function palSet(cls){ pal.cls = cls; if(pal.box) pal.box.className = 'fr-pal ' + cls + (pal.ask ? ' ask' : '') + (pal.soft ? ' soft' : ''); if(!/\boff\b/.test(cls)) palFig(); pal.up = /\bup\b/.test(cls); }
  function palZone(x, y){ if(!pal.box) return false; var r = pal.box.getBoundingClientRect(); return r.width > 0 && x >= r.left - 18 && y >= r.top - 14; }
  function palAsk(on){ pal.ask = !!on; pal.askT = on ? performance.now() + 7000 : 0; palSet(pal.cls); }
  function palDuck(ms){
    if(!pal.on || !pal.box || !api.playing()) return;
    pal.duck = Math.max(pal.duck, performance.now() + ms);
    if(!pal.ducked){ pal.ducked = true; pal.busy = 0; pal.ask = false; pal.askT = 0; palPose('stand'); palSet('off'); }
  }
  function palHide(now){
    palClear(); pal.on = false; pal.busy = 0; pal.ask = false; pal.askT = 0; pal.ducked = false; pal.duck = 0;
    if(pal.box){ palSet(now ? 'off now' : 'off'); }
  }
  function palCome(delay){
    var st = document.getElementById('stage'); if(!st) return;
    var id = face() || AV[avCount() - 1];
    if(!pal.box){
      pal.box = document.createElement('div'); pal.box.className = 'fr-pal off now'; pal.box.setAttribute('aria-hidden', 'true');
      pal.box.innerHTML = '<span><i></i></span><u class="q">?</u><b class="hit"></b>'; st.appendChild(pal.box); pal.mv = pal.box.firstChild; pal.el = pal.mv.firstChild;

      st.addEventListener('pointerdown', function(e){
        if(!pal.on || e.target === pal.box.lastChild) return;
        if(pal.ask) palAsk(false);
        if(palZone(e.clientX, e.clientY)) palDuck(7000);
      }, true);
      st.addEventListener('pointermove', function(e){ if(pal.on && !pal.ducked && (e.buttons || e.pressure > 0) && palZone(e.clientX, e.clientY)) palDuck(7000); }, true);
      pal.box.lastChild.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); palHelp(); });
    }
    if(pal.id !== id){ pal.id = id; pal.el.style.backgroundImage = 'url(' + ui('pal_' + id) + ')'; if(pal.live){ pal.live.stop(); pal.live = null; } if(C.friendLive && C.friend3.has(id)) pal.live = C.friendLive(pal.mv, id, function(){ return pal.box.classList.contains('off') && pal.box.classList.contains('now') ? false : {mood:pal.mood}; }, {tall:.80, foot:.012}); }
    var im = new Image(); im.src = ui('pal_' + id);
    palLater(function come(){
      if(!cur || api.screen() !== 'game') return;
      if(api.busy && api.busy()){ palLater(come, 600); return; }
      pal.on = true; pal.touch = performance.now(); pal.mused = false; pal.ask = false; pal.askT = 0; pal.ducked = false; pal.duck = 0;
      if(calm()){ palPose('stand'); palSet('peek'); palWatch(); return; }
      palPose('stand'); palSet('off now'); void pal.box.offsetWidth; palLater(function(){ palPose('wave'); palSet('up'); }, 60);
      palLater(function(){ palPose('stand'); palSet('peek'); palWatch(); }, 2500);
    }, delay || 0);
  }
  function palWatch(){
    if(pal.iv) clearInterval(pal.iv);
    pal.iv = setInterval(function(){
      if(!pal.on || api.screen() !== 'game'){ palHide(true); return; }
      var now = performance.now(), f = api.focus ? api.focus() : null;
      if(f && palZone(f.x, f.y)) palDuck(2500);
      if(pal.ducked){ if(now > pal.duck && api.playing()){ pal.ducked = false; palPose('stand'); palSet('peek'); } return; }
      if(pal.ask && now > pal.askT) palAsk(false);
      if(!pal.mused && !pal.busy && api.playing() && now - pal.touch > 14000){
        pal.mused = true; palReact('think', 2600);
        if(cur && !cur.helped && api.freeHelp) palAsk(true);
      }
    }, 300);
  }
  function palReact(pose, ms, hop){
    if(!pal.on || !pal.box || api.screen() !== 'game' || pal.ducked) return;
    var now = performance.now();
    if(pose === 'oops'){ if(now - (pal.lastOops || 0) < 3500) return; pal.lastOops = now; }
    if(pal.busy && now < pal.busy && pose !== 'cheer') return;
    pal.last = now; pal.busy = now + ms;
    palPose(pose); palSet(calm() ? 'peek' : 'up' + (hop ? ' hop' : pose === 'oops' ? ' shake' : ''));
    palLater(function(){ if(!pal.on || performance.now() < pal.busy - 30) return; pal.busy = 0; palPose('stand'); palSet('peek'); }, ms + 20);
  }

  function palHelp(){
    if(!pal.on || !cur || !api.playing()) return;
    palAsk(false);
    if(cur.helped || !api.freeHelp){ palReact('think', 1300); if(C.haptic) C.haptic(6); return; }
    if(!api.freeHelp()){ palReact('think', 1300); return; }
    cur.helped = true; pal.busy = 0; palReact('wave', 1700);
    if(C.sfx.star) C.sfx.star(1); if(C.haptic) C.haptic([10, 26, 12]);
    banner('<img class="bust" alt="" src="' + ui('av_' + pal.id) + '"><span>' + esc(T('help').replace('{n}', lowName(pal.id)).replace('{N}', avName(pal.id))) + '</span>', 3200);
  }
  function palLeave(){
    if(!pal.on) return;
    palClear(); pal.busy = 0; pal.ask = false; pal.askT = 0; pal.ducked = false; pal.duck = 0;
    if(calm()){ palPose('cheer'); palSet('peek'); pal.on = false; return; }
    palPose('cheer'); palSet('up hop');
    palLater(function(){ palPose('stand'); palSet('off'); }, 1300);
    palLater(function(){ palHide(true); }, 2100);
    pal.on = false;
  }


  var wx = {cv:null, c:null, kind:'', gold:false, parts:[], raf:0, t0:0, last:0, W:0, H:0, dpr:1};
  function stopWeather(){ wx.kind = ''; wx.gold = false; if(wx.raf){ cancelAnimationFrame(wx.raf); wx.raf = 0; } if(wx.cv) wx.cv.style.display = 'none'; }
  function weather(kind, gold){
    stopWeather();
    if((!kind && !gold) || calm()) return;
    var st = document.getElementById('stage'); if(!st) return;
    if(!wx.cv){ wx.cv = document.createElement('canvas'); wx.cv.className = 'fr-wx'; wx.cv.setAttribute('aria-hidden', 'true'); st.appendChild(wx.cv); wx.c = wx.cv.getContext('2d'); }
    wx.kind = kind; wx.gold = !!gold; if(kind === 'rain' && C.setAmbience) C.setAmbience('amb_rain'); wx.cv.style.display = '';
    wx.dpr = Math.min(2.5, window.devicePixelRatio || 1); wx.W = st.clientWidth; wx.H = st.clientHeight;
    wx.cv.width = Math.round(wx.W*wx.dpr); wx.cv.height = Math.round(wx.H*wx.dpr);
    var n = kind === 'snow' ? 70 : kind === 'flurry' ? 64 : kind === 'rain' ? 44 : kind === 'leaves' ? 14 : kind === 'petals' ? 18 : kind === 'motes' ? 20 : kind === 'fire' ? 12 : kind === 'fog' ? 4 : 0;
    if(C.save.battery) n = Math.round(n*0.6);
    wx.parts = [];
    for(var i = 0; i < n; i++) wx.parts.push(seed(kind, true));
    if(gold) for(var g = 0; g < 14; g++) wx.parts.push(seed('gold', true));
    wx.t0 = wx.last = performance.now(); wx.raf = requestAnimationFrame(tick);
  }
  function seed(kind, anywhere){
    var r = Math.random, p = {k:kind, x:r()*wx.W, y:anywhere ? r()*wx.H : -12, a:r()*6.28, s:0.6 + r()*0.8, ph:r()*6.28};
    if(kind === 'snow'){ p.vy = 22 + r()*26; p.vx = -6 + r()*12; p.r = .8 + r()*r()*1.4; }
    else if(kind === 'flurry'){ p.vy = 34 + r()*30; p.vx = 60 + r()*50; p.r = .7 + r()*r()*1.2; if(!anywhere && r() < 0.5){ p.x = -10; p.y = r()*wx.H; } }
    else if(kind === 'rain'){ p.vy = 420 + r()*160; p.vx = -46; p.r = 13 + r()*10; }
    else if(kind === 'leaves'){ p.vy = 26 + r()*22; p.vx = 10 + r()*22; p.r = 6.5 + r()*4.5; p.col = ['#e08a3c', '#d9a03a', '#c8602e', '#b9772a'][Math.floor(r()*4)]; p.va = (r() - .5)*3; }
    else if(kind === 'petals'){ p.vy = 20 + r()*18; p.vx = 8 + r()*16; p.r = 4.2 + r()*2.8; p.col = ['#ffd9e2', '#fff1f4', '#ffe3ea'][Math.floor(r()*3)]; p.va = (r() - .5)*4; }
    else if(kind === 'motes'){ p.vy = -(4 + r()*8); p.vx = 3 + r()*6; p.r = 2 + r()*2.6; if(!anywhere) p.y = wx.H + 8; }
    else if(kind === 'fire'){ p.vy = 0; p.vx = 0; p.r = 2 + r()*1.6; p.cx = p.x; p.cy = wx.H*(0.15 + r()*0.7); p.rx = 20 + r()*40; p.ry = 12 + r()*24; p.sp = 0.3 + r()*0.4; }
    else if(kind === 'fog'){ p.vy = 0; p.vx = 7 + r()*7; p.y = wx.H*(0.12 + r()*0.76); p.r = wx.W*(0.5 + r()*0.35); p.x = r()*wx.W*1.6 - wx.W*0.3; }
    else if(kind === 'gold'){ p.vy = 16 + r()*20; p.vx = -4 + r()*8; p.r = 2 + r()*2.6; }
    return p;
  }

  var FLAKE_DOT = null; function flakeDot(){ if(!FLAKE_DOT){ var v = FLAKE_DOT = document.createElement('canvas'), x = v.getContext('2d'); v.width = v.height = 40; x.fillStyle = 'rgba(255,255,255,.92)'; x.shadowColor = 'rgba(60,80,110,.35)'; x.shadowBlur = 5; x.beginPath(); x.arc(20, 20, 15.5, 0, 6.283); x.fill(); } return FLAKE_DOT; }
  function tick(now){
    wx.raf = 0;
    if(!wx.kind && !wx.gold) return;
    if(api.screen() !== 'game'){ stopWeather(); return; }
    wx.raf = requestAnimationFrame(tick);
    if(now - wx.last < 30) return;
    var dt = Math.min(0.06, (now - wx.last)/1000), t = (now - wx.t0)/1000, c = wx.c, W = wx.W, H = wx.H; wx.last = now;
    c.setTransform(wx.dpr, 0, 0, wx.dpr, 0, 0); c.clearRect(0, 0, W, H);
    for(var i = 0; i < wx.parts.length; i++){
      var p = wx.parts[i], k = p.k;
      if(k === 'fire'){
        p.x = p.cx + Math.cos(t*p.sp + p.ph)*p.rx; p.y = p.cy + Math.sin(t*p.sp*1.3 + p.ph)*p.ry;
        var gl = 0.35 + 0.65*Math.max(0, Math.sin(t*1.7 + p.ph*3));
        var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*4); g.addColorStop(0, 'rgba(255,244,150,' + (0.75*gl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,230,120,0)');
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r*4, 0, 6.283); c.fill();
        continue;
      }
      p.x += (p.vx + (k === 'snow' || k === 'petals' || k === 'leaves' ? Math.sin(t*1.1 + p.ph)*14 : 0))*dt; p.y += p.vy*dt;
      if(k === 'fog'){
        if(p.x - p.r > W) p.x = -p.r;
        var fg = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); fg.addColorStop(0, 'rgba(255,255,255,.13)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = fg; c.save(); c.translate(p.x, p.y); c.scale(1, 0.34); c.translate(-p.x, -p.y); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); c.restore();
        continue;
      }
      if(p.y > H + 14 || p.x > W + 20 || p.x < -24 || p.y < -20){ wx.parts[i] = seed(k, false); continue; }
      if(k === 'snow' || k === 'flurry'){ var fs = p.r*2.5; c.drawImage(flakeDot(), p.x - fs/2, p.y - fs/2, fs, fs); }
      else if(k === 'rain'){ c.strokeStyle = 'rgba(214,232,250,.6)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.r*0.11, p.y - p.r); c.stroke(); }
      else if(k === 'leaves' || k === 'petals'){
        p.a += p.va*dt; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, 0.55 + 0.4*Math.sin(t*2 + p.ph)); c.globalAlpha = k === 'leaves' ? 0.86 : 0.9;
        c.fillStyle = p.col; c.beginPath(); c.ellipse(0, 0, p.r, p.r*0.62, 0, 0, 6.283); c.fill(); c.restore();
      }
      else if(k === 'motes'){ c.fillStyle = 'rgba(255,246,196,' + (0.45 + 0.3*Math.sin(t*1.3 + p.ph)).toFixed(3) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }
      else if(k === 'gold'){
        var tw = 0.5 + 0.5*Math.sin(t*3 + p.ph); c.save(); c.translate(p.x, p.y); c.rotate(0.785); c.fillStyle = 'rgba(255,214,90,' + (0.5 + 0.45*tw).toFixed(3) + ')';
        var q = p.r*(0.8 + 0.5*tw); c.fillRect(-q/2, -q/2, q, q); c.restore();
      }
    }
  }


  var bolt = null, sil = {}, nextCache = {at:-1, v:null};
  function img1(name){ var im = new Image(); im.src = ui(name); return im; }
  function drawStop(c, i, x, y, R){
    if(!C.save.bonus || !C.save.bonus[i]) return;
    if(!bolt) bolt = img1('rw_bolt');
    if(!bolt.complete || !bolt.naturalWidth) return;
    var h = R*0.78, w = h*bolt.naturalWidth/bolt.naturalHeight;
    c.save(); c.translate(x - R*0.78, y - R*0.6); c.rotate(-0.2); c.drawImage(bolt, -w/2, -h/2, w, h); c.restore();
  }
  function shadowOf(id){
    if(sil[id]) return sil[id].ok ? sil[id].cv : null;
    var s = sil[id] = {ok:false, cv:null}, im = img1('av_' + id);
    im.onload = function(){
      var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var x = cv.getContext('2d');
      x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a5568'; x.fillRect(0, 0, cv.width, cv.height); s.cv = cv; s.ok = true;
    };
    return null;
  }

  var pin = {id:'', im:null, x:null, dir:1};
  function drawPin(c, x, y, R, time, walking){
    var id = face(); if(!id) return false;
    if(pin.id !== id){ pin.id = id; pin.im = img1('pal_' + id); }
    var im = pin.im; if(!im.complete || !im.naturalWidth) return false;
    if(walking && pin.x != null && Math.abs(x - pin.x) > 0.25) pin.dir = x > pin.x ? 1 : -1;
    if(!walking) pin.dir = 1; pin.x = x;
    if(C.friend3 && C.friend3.ready(id)){ var by = walking || calm() ? 0 : Math.sin(time*2.6)*1.4; C.softShade(c, x, y - R*.7 + 1, 15 - Math.abs(by), 4.5, .24); if(C.friendLoop(c, id, walking ? 'walk' : 'rest', x, y - R*.7 - Math.abs(by)*.3, 66, time, pin.dir)) return true; }
    var S = 86, pose = walking ? (Math.floor(time/0.13) % 2 ? 6 : 7) : 0, bob = walking || calm() ? 0 : Math.sin(time*2.6)*1.4, fy = y - R*0.7;
    c.save();
    C.softShade(c, x, fy + 1, 15 - Math.abs(bob), 4.5, .24);
    var CS = im.naturalHeight;
    c.translate(x, fy - S*(CS - 2)/CS - Math.abs(bob)); if(pin.dir < 0) c.scale(-1, 1);
    c.drawImage(window.__mapDusk ? window.__mapDusk(im, 'pal_' + id, 0.8) : im, pose*CS, 0, CS, CS, -S/2, 0, S, S);
    c.restore(); return true;
  }

  function nextNew(){
    var r = Math.min(C.save.reached || 1, 1000);
    if(nextCache.at === r) return nextCache.v;
    var v = null, s;
    for(s = r + 1; s <= Math.min(1000, r + 25) && !v; s++){
      if(api.newAt(s)) v = {stop:s, kind:'new'};
      else if((s - 1) % 25 === 0 && FREE + Math.floor((s - 1)/25) <= AV.length) v = {stop:s, kind:'friend', id:AV[FREE + Math.floor((s - 1)/25) - 1]};
    }
    nextCache = {at:r, v:v}; return v;
  }
  function soon(){
    var v = nextNew(); if(!v) return null;
    var n = v.stop - Math.min(C.save.reached || 1, 1000), lv = n + ' ' + (fr() ? 'niveaux' : 'levels');
    return {stop:v.stop, id:v.id || '', kind:v.kind, text:n <= 1 ? T(v.kind === 'friend' ? 'soonOne' : 'soonNewOne') : T(v.kind === 'friend' ? 'soonFriend' : 'soonNew').replace('{n}', lv)};
  }

  function drawSoon(c, x, y, R, time){
    var v = nextNew(); if(!v) return;
    var bob = calm() ? 0 : Math.sin(time*2.4)*2.5, by = y - R - 30 + bob, r = 19;
    c.save();
    c.fillStyle = 'rgba(30,36,48,.2)'; c.beginPath(); c.arc(x, by + 3, r, 0, 6.283); c.fill();
    c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, by, r, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(x - 6, by + r - 3); c.lineTo(x + 6, by + r - 3); c.lineTo(x, by + r + 6); c.closePath(); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = '#f2cf63'; c.beginPath(); c.arc(x, by, r - 1.5, 0, 6.283); c.stroke();
    var sh = v.kind === 'friend' ? shadowOf(v.id) : null;
    if(sh){ c.beginPath(); c.arc(x, by, r - 3.5, 0, 6.283); c.clip(); var hh = (r - 3)*2*0.92, ww = hh*sh.width/sh.height; c.globalAlpha = 0.8; c.drawImage(sh, x - ww/2, by - hh/2 + 2, ww, hh); }
    else { c.font = '22px "Fredoka", "Poppins Text", sans-serif'; c.fillStyle = '#b07a2c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, by + 1.5); }
    c.restore();
  }


  function drawPill(c, W, H, time){
    var v = soon(); if(!v) return null;
    c.save(); c.font = '600 12.5px "Poppins Text", "Poppins", sans-serif';
    var tw = Math.min(W - 86, c.measureText(v.text).width), h = 34, w = tw + 54, x = 10, y = H - h - 12, r = 15, cx = x + 19, cy = y + h/2;
    var pulse = calm() ? 0 : Math.max(0, Math.sin(time*2.2));
    C.claySlab(c, x, y, w, h, h/2, C.ink('#f6efe4', '#5d5490'), {lift:3, pill:1});
    C.clayBall(c, cx, cy, r - 1 + pulse*1.2, '#ffdf98');
    var sh = v.kind === 'friend' ? shadowOf(v.id) : null;
    if(sh){ c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.clip(); var hh = r*2*0.92, ww = hh*sh.width/sh.height; c.globalAlpha = 0.82; c.drawImage(sh, cx - ww/2, cy - hh/2 + 2, ww, hh); c.restore(); }
    else { c.font = '19px "Fredoka", "Poppins Text", sans-serif'; c.fillStyle = '#b07a2c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', cx, cy + 1); c.font = '600 12.5px "Poppins Text", "Poppins", sans-serif'; }
    c.fillStyle = C.ink('#4a3428'); c.textAlign = 'center'; c.textBaseline = 'middle'; C.fitText(c, v.text, x + 41 + tw/2, cy + 0.5, tw, false);
    c.restore();
    return {x:x, y:y, w:w, h:h};
  }
  window.Fresh = {avName:avName,
    pals:function(){ return AV.slice(); }, mine:function(){ return C.save.face || null; },
    init:function(a){ api = a; if(C.save.pal === undefined) C.save.pal = true;
      document.addEventListener('pointerdown', function(e){ pal.touch = performance.now(); pal.mused = false; if(cur && !cur.live && api.screen() === 'game' && e.target && e.target.closest && e.target.closest('#stage, #bar')) cur.live = true; }, true); },
    praise:function(m){ if(m >= 5) palReact('cheer', 1500, true); else palReact('clap', 1300); }, __pal:function(){ return {on:pal.on, id:pal.id, pose:pal.pose, up:pal.up, busy:pal.busy, ask:pal.ask, ducked:pal.ducked, cls:pal.cls}; }, __palIdle:function(){ pal.touch = performance.now() - 15000; pal.mused = false; pal.busy = 0; }, palReact:function(p, ms, hop){ palReact(p, ms, hop); }, palHelp:function(){ palHelp(); }, plan:plan, levelStart:levelStart, levelWin:levelWin, levelEnd:levelEnd, miss:miss, used:used, mark:mark,
    face:face, faceSrc:function(){ var f = face(); return f ? ui('av_' + f) : ''; }, album:album, avatarNew:avatarNew, count:avCount, total:AV.length, list:AV, name:avName,
    drawStop:drawStop, drawSoon:drawSoon, drawPill:drawPill, soon:soon, sub:function(){ return T('friendsSub').replace('{a}', avCount()).replace('{b}', AV.length); }, title:function(){ return T('friends'); },
    firstFriend:firstFriend, frameNew:frameNew, frame:frame, frames:FRAMES, frCount:frCount, avatar:avatar, drawPin:drawPin, privacy:privacy, privRow:function(){ return [T('privRow'), T('privSub')]; }, __cur:function(){ return cur; }, __wx:function(){ return {kind:wx.kind, gold:wx.gold, n:wx.parts.length, on:!!wx.raf}; }
  };
})();
