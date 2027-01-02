




(function(){
  'use strict';
  var C = window.Core, E = null, PER = 5, OF = 3, trio = {stop:0, i:0}, list = null;
  var PC = [['stairs', 'Winter stairs', 'Escaliers d’hiver'], ['rink', 'The rink at dusk', 'La patinoire au crépuscule'], ['sugarshack', 'The sugar shack', 'La cabane à sucre'], ['canal', 'The canal in spring', 'Le canal au printemps'],
            ['alley', 'A summer lane', 'Une ruelle d’été'], ['fireworks', 'Fireworks on the river', 'Feux d’artifice sur le fleuve'], ['market', 'The autumn market', 'Le marché d’automne'], ['lookout', 'The lookout', 'Le belvédère']];

  var SHORT = {traffic:[1, 5], bagel:[1, 3], cone:[1, 6], syrup:[2, 8], signs:[1, 6], move:[1, 5], bus:[1, 7], dep:[1, 4], metro:[1, 5], swap:[0, 4]};
  var TX = {en:{t:'Daily tour', sub:'Three short levels. New every day.', go:'Start', on:'Continue', back:'Later', close:'Close', done:'Today’s tour is done!', next:'A new tour in {t}', stamps:'{a} of {b} stamps', more:'Finish a tour to win a stamp. {b} stamps uncover the postcard.', all:'You have every postcard!',
      snow:'Snow day: one missed day a week is forgiven.', used:'Snow day used this week.', cards:'My postcards', one:'Round {i} of 3', nextB:'Next round', got:'New postcard!', gotS:'You won a stamp!', streak:'{n} days in a row', streak1:'First day', lock:'Not yet',
      trio:'Trio!', trioS:'Three small jobs in a row', trioN:'Trio {i} of 3', last:'Last one!', save:'Keep it'},
            fr:{t:'Tournée du jour', sub:'Trois petits niveaux. Nouveaux chaque jour.', go:'Commencer', on:'Continuer', back:'Plus tard', close:'Fermer', done:'Tournée terminée!', next:'Nouvelle tournée dans {t}', stamps:'Timbres : {a} sur {b}', more:'Termine une tournée pour gagner un timbre. {b} timbres dévoilent la carte.', all:'Tu as toutes les cartes!',
      snow:'Jour de neige\u00a0: un jour manqué par semaine est pardonné.', used:'Jour de neige déjà pris cette semaine.', cards:'Mes cartes', one:'Manche {i} sur 3', nextB:'Manche suivante', got:'Nouvelle carte!', gotS:'Tu gagnes un timbre!', streak:'{n} jours de suite', streak1:'Premier jour', lock:'Pas encore',
      trio:'Trio!', trioS:'Trois petites tâches de suite', trioN:'Trio {i} sur 3', last:'La dernière!', save:'Je la garde'}};
  function tx(k, o){ var s = (TX[C.save.lang] || TX.en)[k] || k; for(var q in (o || {})) s = s.replace('{' + q + '}', o[q]); return s; }
  function hash(a){ a = Math.imul(a ^ a >>> 15, 2246822519) >>> 0; a = Math.imul(a ^ a >>> 13, 3266489917) >>> 0; return ((a ^ a >>> 16) >>> 0)/4294967296; }
  function num(v, lo, hi){ v = Math.floor(+v); return v >= lo && v <= hi ? v : lo; }
  function st(){
    var s = C.save.tour; if(!s || typeof s !== 'object' || Array.isArray(s)) s = C.save.tour = {};
    s.stamps = num(s.stamps, 0, PER*PC.length); if(typeof s.snow !== 'string') s.snow = '';
    var d = E.dayIndex(); if(s.d !== d || !Array.isArray(s.g) || s.g.length !== OF || s.g.some(function(g){ return !SHORT[g]; })){ s.last = Array.isArray(s.g) && s.d === d - 1 ? s.g.slice(0, OF) : []; s.d = d; s.g = pick(d, s.last); s.i = 0; s.st = []; }
    s.i = num(s.i, 0, OF); if(!Array.isArray(s.st)) s.st = []; return s;
  }
  function known(){ return Object.keys(SHORT).filter(function(g){ return E.best(g) != null && window.Games[g]; }); }
  function pick(d, not){
    var K = known(), k; if(K.length - not.length >= OF) K = K.filter(function(g){ return not.indexOf(g) < 0; });
    K.sort(function(a, b){ return hash(d*131 + a.charCodeAt(0)*7 + a.length*31 + a.charCodeAt(1)) - hash(d*131 + b.charCodeAt(0)*7 + b.length*31 + b.charCodeAt(1)); }); k = K.slice(0, OF);
    while(k.length < OF) k.push(k[k.length - 1] || 'traffic'); return k;
  }
  function level(g, seed){ var r = SHORT[g], top = Math.min(r[1], E.best(g) == null ? r[0] : E.best(g)), lo = Math.min(top, Math.max(r[0], top - 2)); return lo + Math.floor(hash(seed)*(top - lo + 1)); }
  function round(i){ var s = st(), seed = s.d*37 + i*1009 + 5; return {kind:'day', id:s.g[i], n:level(s.g[i], seed), salt:1 + Math.floor(hash(seed + 77)*9e8), i:i, of:OF}; }
  function week(d){ return Math.floor((d + 3)/7); }
  function streak(){ var q = C.save.daily || {}, s = C.save.tour || {}, d = E.dayIndex(); if(!q.last) return 0; var gap = d - E.indexOf(q.last); return gap <= 1 && gap >= 0 ? (q.streak || 0) : gap === 2 && s.snow !== 'w' + week(d) ? (q.streak || 0) : 0; }
  function done(){ return !!(C.save.daily && C.save.daily.last === E.dayKey()); }


  function tiles(ids, at){ return '<div class="tr-row">' + ids.map(function(g, i){ return '<span class="tr-g' + (i < at ? ' ok' : i === at ? ' now' : '') + '"><img alt="" src="assets/ui/ic_' + g + '.webp"><small>' + C.t(window.Games[g].titleKey) + '</small>' + (i < at ? '<i class="tr-ok"></i>' : '') + '</span>'; }).join('') + '</div>'; }
  function pcHTML(k, open, cls){ var h = '', j; for(j = 0; j < PER; j++) h += '<i class="' + (j < open ? 'on' : '') + '" style="left:' + j*20 + '%"></i>'; return '<div class="tr-pc ' + (cls || '') + '"><span style="background-image:url(assets/ui/tpc_' + PC[k][0] + '.webp)">' + (open >= PER ? '' : h) + '</span></div>'; }
  function now(){ var s = st(), k = Math.floor(s.stamps/PER); return {k:Math.min(k, PC.length - 1), on:k >= PC.length ? PER : s.stamps % PER, full:k >= PC.length, got:Math.min(k, PC.length)}; }
  function snowHTML(){ var s = st(), used = s.snow === 'w' + week(s.d); return '<p class="tr-snow' + (used ? ' used' : '') + '"><img alt="" src="assets/ui/tour_snow.webp"><span>' + tx(used ? 'used' : 'snow') + '</span></p>'; }
  function card(){
    var s = st(), dn = done(), p = now(), n = streak();
    E.open('<h2>' + tx('t') + '</h2><p class="tr-sub">' + (dn ? tx('done') : tx('sub')) + '</p>' + tiles(s.g, dn ? OF : s.i) +
      '<div class="tr-mid">' + pcHTML(p.k, p.on) + '<div class="tr-txt"><b>' + (p.full ? tx('all') : tx('stamps', {a:p.on, b:PER})) + '</b>' + (p.full ? '' : '<p>' + tx('more', {b:PER}) + '</p>') + (n ? '<p class="tr-n">' + (n === 1 ? tx('streak1') : tx('streak', {n:n})) + '</p>' : '') + '</div></div>' + snowHTML() +
      '<div class="stack">' + (dn ? '<p class="tr-next">' + tx('next', {t:E.untilMidnight()}) + '</p>' : '<button class="btn" id="trGo">' + tx(s.i ? 'on' : 'go') + '</button>') +
      (p.got ? '<button class="btn alt" id="trCards">' + tx('cards') + '</button>' : '') + '<button class="linkbtn" id="trX">' + tx(dn ? 'close' : 'back') + '</button></div>', 'trcard');
    on('trGo', function(){ E.close(); E.play(round(st().i)); }); on('trCards', function(){ gallery(card); }); on('trX', function(){ E.close(); E.after(); });
  }
  function on(id, f){ var b = document.getElementById(id); if(b) b.onclick = function(){ if(C.sfx.tap) C.sfx.tap(); f(); }; }
  function gallery(back){
    var p = now(); E.open('<h2>' + tx('cards') + '</h2><div class="tr-all">' + PC.map(function(q, k){ var ok = k < p.got; return '<button type="button" class="' + (ok ? 'ok' : 'no') + '" data-k="' + k + '"' + (ok ? '' : ' disabled') + '>' + (ok ? pcHTML(k, PER, 'mini') : '<span class="tr-blank"><img alt="" src="assets/ui/tour_stamp.webp"></span>') + '<small>' + (ok ? q[C.save.lang === 'fr' ? 2 : 1] : tx('lock')) + '</small></button>'; }).join('') +
      '</div><div class="stack"><button class="btn" id="trB">' + C.t('done') + '</button></div>', 'trcard');
    on('trB', back); Array.prototype.forEach.call(document.querySelectorAll('.tr-all .ok'), function(b){ b.onclick = function(){ if(C.sfx.tap) C.sfx.tap(); big(+b.getAttribute('data-k'), function(){ gallery(back); }); }; });
  }
  function big(k, after, fresh){ E.open('<h2>' + (fresh ? tx('got') : PC[k][C.save.lang === 'fr' ? 2 : 1]) + '</h2>' + pcHTML(k, PER, 'big') + (fresh ? '<p class="tr-sub">' + PC[k][C.save.lang === 'fr' ? 2 : 1] + '</p>' : '') + '<div class="stack"><button class="btn" id="trB">' + (fresh ? tx('save') : C.t('done')) + '</button></div>', 'trcard'); if(fresh) E.party(); on('trB', after); }


  function won(T, res){
    if(T.kind === 'map'){ trio.i = T.i + 1; return between(trio.ids, trio.i, tx('trioN', {i:trio.i}), function(){ E.stop(trio.stop); }); }
    var s = st(); if(done()) return card();
    if(T.i === s.i){ s.st[s.i] = num(res && res.stars, 1, 3); s.i++; C.persist(); }
    if(s.i < OF) return between(s.g, s.i, tx('one', {i:s.i}), function(){ E.play(round(st().i)); });
    var d = C.save.daily || (C.save.daily = {}), gap = d.last ? s.d - E.indexOf(d.last) : 99, run = streak(); if(gap === 2 && run) s.snow = 'w' + week(s.d);
    d.streak = run + 1; d.last = E.dayKey(); d.best = Math.max(d.best || 0, d.streak);
    var full = s.stamps >= PER*PC.length, k = Math.floor(s.stamps/PER); if(!full) s.stamps++; C.persist(); var fresh = !full && s.stamps % PER === 0;
    E.finish(T, res, d.streak, function(pay, more){
      var p = fresh ? {k:k, on:PER} : now();
      E.open('<h2>' + tx('done') + '</h2>' + tiles(s.g, OF) + '<div class="tr-mid">' + pcHTML(p.k, p.on, full ? '' : 'press') + '<div class="tr-txt"><b>' + (full ? tx('all') : tx('gotS')) + '</b>' + (full ? '' : '<p>' + tx('stamps', {a:p.on, b:PER}) + '</p>') + '<p class="tr-n">' + (d.streak === 1 ? tx('streak1') : tx('streak', {n:d.streak})) + '</p></div></div>' +
        '<div class="earn"><i class="coin"></i>+' + pay + ' <span class="small">' + C.t('earned') + '</span></div>' + more + '<div class="stack"><button class="btn" id="trB">' + C.t(fresh ? 'next' : 'backToMap') + '</button></div>', 'trcard');
      E.party(); if(!full && C.snd){ setTimeout(function(){ C.snd('bookthud', .5); if(C.haptic) C.haptic(22); }, 620); }
      on('trB', function(){ if(fresh) big(k, function(){ E.close(); E.map(); }, true); else { E.close(); E.map(); } });
    });
  }
  function between(ids, at, title, go){
    if(C.sfx.star) C.sfx.star(at - 1); if(C.haptic) C.haptic([15, 30, 20]);
    E.open('<h2>' + title + '</h2>' + tiles(ids, at) + '<div class="tr-cone">' + C.conePose(at === 2 ? 'cheer' : 'wink') + '</div>' + (at === 2 ? '<p class="tr-sub">' + tx('last') + '</p>' : '') + '<div class="stack"><button class="btn" id="trGo">' + tx('nextB') + '</button></div>', 'trcard'); on('trGo', function(){ E.close(); go(); });
  }


  function stops(){
    if(list) return list; list = {}; var a = 32, w, s, ok; while(a < 990){ w = a < 140 ? 10 : 20; for(s = a + 2; s < a + w; s++){ ok = E.plain(s); if(ok){ list[s] = 1; break; } } a += w; } return list; }
  function at(stop){ return !!(E && stop >= 32 && stops()[stop]); }
  function games(stop){ var own = E.gameFor(stop), near = [E.gameFor(stop - 1), E.gameFor(stop + 1)], K = known().filter(function(g){ return g !== own; }), far = K.filter(function(g){ return near.indexOf(g) < 0; }); if(far.length >= 2) K = far; K.sort(function(a, b){ return hash(stop*97 + a.charCodeAt(0)*13 + a.length) - hash(stop*97 + b.charCodeAt(0)*13 + b.length); }); return K.slice(0, 2).concat(own); }
  function enter(stop){
    if(!at(stop) || E.stars(stop) > 0){ if(trio.stop !== stop) trio = {stop:0, i:0}; return null; }
    if(trio.stop !== stop){ var ids = games(stop); if(ids.length < 3) return null; trio = {stop:stop, i:0, ids:ids}; }
    if(trio.i >= 2) return null; var g = trio.ids[trio.i], seed = stop*61 + trio.i*7 + 3; return {kind:'map', stop:stop, id:g, n:level(g, seed), salt:1 + Math.floor(hash(seed + 9)*9e8), i:trio.i, of:OF, first:trio.i === 0};
  }
  window.Tour = {init:function(e){ E = e; }, card:card, won:won, enter:enter, at:at, stops:stops, tx:tx, done:done, streak:streak, round:round, state:st, gallery:gallery, title:function(T){ return T.kind === 'map' ? tx('trioN', {i:T.i + 1}) : tx('t') + ' ' + (T.i + 1) + '/3'; },
    part:function(stop){ return trio.stop === stop && trio.i >= 2; }, PER:PER, PC:PC, SHORT:SHORT};
})();
