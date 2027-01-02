

(function(){
  'use strict';
  var C = window.Core, NEED = 12, PAY = 60, E = null, year = 0;
  var T = {en:{row:'Medal of the month', sub:'Win a level on {n} different days in {m}.', left:'{k} more days', left1:'1 more day', has:'You have it!', rib:'Medals', got:'You won the medal of {m}!', gotS:'You came to play on {n} days. It stays in your case.', next:'A new medal starts on the first of the month.', none:'No medal yet in {y}. The days can lie anywhere in the month.', some:'{k} of 12 medals in {y}', thanks:'Into the case', back:'Back',
      m:['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']},
    fr:{row:'Médaille du mois', sub:'Gagne un niveau {n} jours différents en {m}.', left:'Encore {k} jours', left1:'Encore 1 jour', has:'Tu l’as!', rib:'Médailles', got:'Tu gagnes la médaille {de}!', gotS:'Tu es venu jouer {n} jours. Elle reste dans ta boîte.', next:'Une nouvelle médaille commence le premier du mois.', none:'Pas encore de médaille en {y}. Les jours peuvent être n’importe quand dans le mois.', some:'{k} médailles sur 12 en {y}', thanks:'Dans la boîte', back:'Retour',
      m:['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']}};
  function tx(k, o){ var L = T[C.save.lang] || T.en, s = L[k]; for(var q in (o || {})) s = s.replace('{' + q + '}', o[q]); return s; }
  function mname(i){ return (T[C.save.lang] || T.en).m[i]; }
  function de(i){ var w = T.fr.m[i]; return /^[aeiouâéèô]/.test(w) ? 'd’' + w : 'de ' + w; }
  function key(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function pic(i){ return 'assets/ui/md_' + ('0' + (i + 1)).slice(-2) + '.webp'; }
  function st(d){ d = d || new Date(); var s = C.save.medal, k = key(d); if(!s || typeof s !== 'object' || Array.isArray(s)) s = C.save.medal = {m:k, d:[], got:{}}; if(!Array.isArray(s.d)) s.d = []; if(!s.got || typeof s.got !== 'object') s.got = {}; if(s.m !== k){ s.m = k; s.d = []; } return s; }

  function day(d){ d = d || new Date(); var s = st(d), n = d.getDate(); if(s.d.indexOf(n) < 0){ s.d.push(n); if(s.d.length >= NEED && !s.got[s.m]){ s.got[s.m] = 1; s.show = s.m; } C.persist(); } }
  function dots(n){ var h = ''; for(var i = 0; i < NEED; i++) h += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return '<span class="md-dots" aria-hidden="true">' + h + '</span>'; }
  function row(){ var d = new Date(), s = st(d), n = Math.min(NEED, s.d.length), has = !!s.got[s.m], k = NEED - n;
    return '<button class="md-row" id="gMedal"><img alt="" class="' + (has ? '' : 'dim') + '" src="' + pic(d.getMonth()) + '"><span class="md-t"><b>' + tx('row') + '</b><small>' + (has ? tx('has') : k === 1 ? tx('left1') : tx('left', {k:k})) + '</small>' + dots(has ? NEED : n) + '</span></button>'; }

  function shelf(back){ var d = new Date(), s = st(d), h = '', i, n = 0; if(!year) year = d.getFullYear(); for(i = 0; i < 12; i++){ var g = !!s.got[year + '-' + ('0' + (i + 1)).slice(-2)], now = year === d.getFullYear() && i === d.getMonth(); if(g) n++; h += '<div class="md-c' + (g ? ' on' : '') + (now ? ' now' : '') + '"><img alt="" src="' + pic(i) + '"><small>' + mname(i).slice(0, C.save.lang === 'fr' ? 4 : 3) + '</small></div>'; }
    var ys = Object.keys(s.got).map(function(k){ return +k.slice(0, 4); }).filter(function(y, j, a){ return y > 2000 && a.indexOf(y) === j; }), lo = Math.min.apply(null, ys.concat(d.getFullYear()));
    E.open('<h2>' + tx('rib') + ' ' + year + '</h2><p class="small">' + (n ? tx('some', {k:n, y:year}) : tx('none', {y:year})) + '</p><div class="md-case">' + h + '</div>' + (year === d.getFullYear() && !s.got[s.m] ? '<p class="small">' + tx('sub', {n:NEED, m:mname(d.getMonth())}) + '</p>' : '<p class="small">' + tx('next') + '</p>') +
      '<div class="stack">' + (lo < year ? '<button class="btn alt" id="mdPrev">' + (year - 1) + '</button>' : year < d.getFullYear() ? '<button class="btn alt" id="mdPrev">' + d.getFullYear() + '</button>' : '') + '<button class="btn" id="mdOk">' + tx('back') + '</button></div>');
    var p = document.getElementById('mdPrev'); if(p) p.onclick = function(){ year = lo < year ? year - 1 : d.getFullYear(); shelf(back); };
    document.getElementById('mdOk').onclick = function(){ year = 0; back(); }; }

  function pending(){ var s = C.save.medal; return !!(s && s.show && s.got && s.got[s.show]); }
  function show(after){ var s = C.save.medal, i = Math.max(0, Math.min(11, +String(s.show).slice(5) - 1)); delete s.show; C.persist(); E.coins(PAY);
    E.open('<h2>' + tx('got', {m:mname(i), de:de(i)}) + '</h2><div class="md-big"><img alt="" src="' + pic(i) + '"></div><p>' + tx('gotS', {n:NEED}) + '</p><div class="earn"><i class="coin"></i>+' + PAY + '</div><div class="stack"><button class="btn" id="mdOk">' + tx('thanks') + '</button></div>');
    if(C.sfx.clear) C.sfx.clear(); if(C.snd){ C.snd('gift*', .5); C.snd('mbox*', .3, 1, .5); } C.haptic([20, 40, 30]); if(C.fx && E.party) E.party();
    document.getElementById('mdOk').onclick = function(){ E.close(); after(); }; }
  window.Medal = {init:function(e){ E = e; }, day:day, row:row, shelf:shelf, pending:pending, show:show, st:st, need:NEED};
})();
