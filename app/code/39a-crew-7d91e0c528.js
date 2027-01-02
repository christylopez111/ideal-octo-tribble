



(function(){
  'use strict'; var C = window.Core, api = null, S = null;
  var FOUND = [[300, ['owl', 'turtle', 'raccoon', 'hare']], [500, ['cat', 'porcupine', 'bee', 'ladybug']], [700, ['mouse', 'husky', 'beaver', 'cardinal']], [900, ['pigeon', 'bear', 'squirrel', 'duck']]];
  var ROLE = {owl:0, cat:0, mouse:0, pigeon:0, turtle:1, porcupine:1, husky:1, bear:1, raccoon:2, bee:2, beaver:2, squirrel:2, hare:3, ladybug:3, cardinal:3, duck:3};
  var BEST = {find:0, cone:0, metro:0, traffic:1, plow:1, dep:1, move:2, signs:2, swap:2, bagel:2, bus:3, syrup:3};
  var TX = {
    roles:[['Scout', 'Guard', 'Builder', 'Runner'], ['Éclaireur', 'Gardien', 'Bâtisseur', 'Coureur']],
    title:['Who comes along?', 'Qui vient avec toi?'], one:['Choose one friend.', 'Choisis un ami.'], two:['Choose two friends.', 'Choisis deux amis.'],
    found:['Four lost friends!', 'Quatre amis perdus!'], foundT:['Each one has a power. Five good moves in a row wake it up, then tap your friend.', 'Chacun a un pouvoir. Cinq bons coups de suite le réveillent, puis touche ton ami.'],
    slot:['Now two friends can come along!', 'Maintenant, deux amis peuvent venir!'], go:['Let’s go!', 'On y va!'], good:['Good here', 'Idéal ici'],
    wait:['Five good moves in a row wake up your friend.', 'Cinq bons coups de suite réveillent ton ami.'], used:['Your friend is resting until the next level.', 'Ton ami se repose jusqu’au prochain niveau.'],
    ready:['{n} is ready! Tap to use the power.', '{n}, c’est prêt! Touche pour utiliser le pouvoir.'], dbl:['{n} is twice as strong now!', '{n} : deux fois plus de force!'], gone:['The raccoon is gone. Somebody else comes along.', 'Le raton laveur est parti. Quelqu’un d’autre vient avec toi.'],
    btn:['Your friend', 'Ton ami'], got:['From the raccoon’s bag:', 'Du sac du raton laveur :'], saved:['The husky saved your winning streak!', 'Le husky a sauvé ta série de victoires!']
  };
  var DO = {
    owl:['Shows your next 3 right moves.', 'Montre tes 3 prochains bons coups.'], cat:['Shows a move each time you are stuck for 10 seconds.', 'Montre un coup chaque fois que tu bloques 10 secondes.'],
    mouse:['Sneaks in the best helper of the level, free.', 'Apporte en cachette la meilleure aide du niveau, gratuite.'], pigeon:['Brings a hint right away, and one more later.', 'Apporte un indice tout de suite, et un autre plus tard.'],
    turtle:['Your next 4 moves cost nothing, or the clock stops for 15 seconds.', 'Tes 4 prochains coups ne coûtent rien, ou l’horloge s’arrête 15 secondes.'], porcupine:['Your next 3 mistakes cost nothing.', 'Tes 3 prochaines erreurs ne coûtent rien.'],
    husky:['If you lose, your winning streak is safe. Also 1 move or 5 seconds more.', 'Si tu perds, ta série de victoires est sauvée. Et 1 coup ou 5 secondes de plus.'], bear:['Forgives one mistake and gives 2 moves or 8 seconds more.', 'Pardonne une erreur et donne 2 coups ou 8 secondes de plus.'],
    raccoon:['Pulls a surprise power out of his bag for yours.', 'Sort un pouvoir surprise de son sac pour le tien.'], bee:['Finishes one thing that is almost done.', 'Termine une chose presque finie.'],
    beaver:['Makes 3 right moves.', 'Fait 3 bons coups.'], squirrel:['Makes 2 right moves now and 2 more a little later.', 'Fait 2 bons coups, puis 2 autres un peu plus tard.'],
    hare:['Brings 3 moves or 12 seconds more.', 'Apporte 3 coups ou 12 secondes de plus.'], ladybug:['Doubles the level’s coins.', 'Double les pièces du niveau.'],
    cardinal:['Her song wakes up your other friend at once.', 'Son chant réveille tout de suite ton autre ami.'], duck:['One more coin for every good move.', 'Une pièce de plus pour chaque bon coup.']
  };
  function L(a){ return a[C.save.lang === 'fr' ? 1 : 0]; } function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
  function name(id){ return window.Fresh && Fresh.avName ? Fresh.avName(id) : id; }
  function save(){ var v = C.save.crew; if(!v || typeof v !== 'object' || Array.isArray(v)) v = C.save.crew = {team:[], seen:0, slots:0}; if(!Array.isArray(v.team)) v.team = []; return v; }
  function away(id, stop){ return id === 'raccoon' && stop > 500 && stop <= 1300; }
  function groups(stop){ return FOUND.filter(function(g){ return stop > g[0]; }).length; }
  function have(stop){ var o = []; FOUND.forEach(function(g){ if(stop > g[0]) g[1].forEach(function(id){ if(!away(id, stop)) o.push(id); }); }); return o; }
  function slots(stop){ return stop > 700 ? 2 : 1; }
  function here(){ var g = api && api.game(); return !!g && api.playing(true) && !g.isEndless && !g.isDaily && !g.isJigsaw && api.stop() > FOUND[0][0]; }
  function team(stop){ var h = have(stop), v = save(), n = slots(stop), t = v.team.filter(function(id, i, a){ return h.indexOf(id) >= 0 && a.indexOf(id) === i; }).slice(-n); for(var i = 0; t.length < n && i < h.length; i++) if(t.indexOf(h[i]) < 0) t.push(h[i]); return t; }


  function more(m, t){ var k = api.limit(); if(k){ api.give(k === 'm' ? m : t); return true; } return api.time(); }
  var POWER = {
    owl:function(w){ S.by = 'owl'; S.show = w ? 6 : 3; S.key = ''; return true; },
    cat:function(w){ S.watch = w ? 8 : 4; S.idle = 0; return true; },
    mouse:function(w, id){ return api.strong(w) || api.play(w ? 6 : 3, id); },
    pigeon:function(w, id){ var ok = api.hint(); if(ok) api.later(w ? 9000 : 14000, function(){ api.hint(); }); else { S.by = id; S.show = w ? 4 : 2; S.key = ''; } return true; },
    turtle:function(w, id){ var k = api.limit(); if(k){ if(k === 'm') S.free = w ? 8 : 4; else S.still = w ? 30 : 15; return true; } return api.time() || api.play(w ? 4 : 2, id); },
    porcupine:function(w){ S.shield = w ? 7 : 3; return true; },
    husky:function(w){ S.husky = true; more(w ? 3 : 1, w ? 12 : 5); return true; },
    bear:function(w){ S.shield = Math.max(S.shield, w ? 3 : 1); more(w ? 4 : 2, w ? 16 : 8); return true; },
    raccoon:function(w){ var n = w ? 2 : 1, got = []; for(var i = 0; i < n; i++) got.push(api.bag()); api.toast(L(TX.got) + ' ' + got.join(', ')); return true; },
    bee:function(w, id){ return api.play(w ? 12 : 6, id, w ? 2 : 1); },
    beaver:function(w, id){ return api.play(w ? 6 : 3, id); },
    squirrel:function(w, id){ var ok = api.play(w ? 4 : 2, id); if(ok) api.later(9000, function(){ api.play(w ? 4 : 2, id); }); return ok; },
    hare:function(w, id){ return more(w ? 6 : 3, w ? 24 : 12) || api.play(w ? 4 : 2, id); },
    ladybug:function(w){ S.coins = w ? 3 : 2; return true; },
    cardinal:function(w, id){ var o = S.team.filter(function(t){ return t.id !== id && !t.used; })[0]; if(!o) return api.play(w ? 5 : 3, id); o.charge = Math.min(2, o.charge + (w ? 2 : 1)); cheer(o); return true; },
    duck:function(w){ S.duck = w ? 2 : 1; S.duckN = 20; return true; }
  };
  function start(){
    S = null; if(!here()) { paint(); return; } var st = api.stop();
    S = {game:api.game(), stop:st, team:team(st).map(function(id){ return {id:id, charge:0, used:false}; }), run:0, got:0, show:0, showT:0, mark:null, watch:0, idle:0, free:0, still:0, shield:0, husky:false, coins:1, duck:0, duckN:0, left:null}; paint();
  }
  function on(){ return !!S && S.game === api.game(); }
  function cheer(t){ if(C.snd) C.snd('kalimba', .45, t.charge > 1 ? 1.35 : 1.15); C.haptic(t.charge > 1 ? [14, 40, 14, 40, 26] : [12, 30, 20]); paint(); var b = document.querySelector('.crewb[data-crew="' + t.id + '"]'); if(b){ b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); }
    var tw = C.save.seenTwist = C.save.seenTwist || {}, key = t.charge > 1 ? 'crewDbl' : 'crewReady'; if(!tw[key] || t.charge > 1){ tw[key] = 1; C.persist(); api.toast(L(t.charge > 1 ? TX.dbl : TX.ready).replace('{n}', name(t.id))); } }
  function run(n){
    if(!on()) return false; S.run = n; var tn = performance.now(); if(S.duck && S.duckN > 0 && n > 0 && tn - (S.dT || 0) > 500){ S.dT = tn; S.duckN--; api.coins(S.duck); }
    if((n === 5 && S.got === 0) || (n === 10 && S.got === 1)){ S.got++; var t = S.team.filter(function(q){ return !q.used && !q.charge; })[0] || S.team.filter(function(q){ return !q.used && q.charge < 2; })[0]; if(t){ t.charge++; cheer(t); return true; } } paint(); return true;
  }
  function bad(){
    if(!on()) return false; var tb = performance.now(); if(tb - (S.bT || 0) < 350) return S.bR; S.bT = tb; S.bR = S.shield > 0;
    if(S.shield > 0){ S.shield--; if(api.limit()) api.give(api.limit() === 'm' ? 1 : 3); if(C.snd) C.snd('cone_set', .5, 1.2); paint(); return true; } S.run = 0; paint(); return false;
  }
  function use(id){
    if(!on() || api.busy() || S.game.status !== 'play') return; var t = S.team.filter(function(q){ return q.id === id; })[0]; if(!t) return; C.ensureAudio();
    if(t.used){ api.toast(L(TX.used)); return; } if(!t.charge){ if(!api.moved()) pick(); else api.toast(L(TX.wait)); return; }
    var two = t.charge > 1, did = false; try { did = POWER[id](two, id); } catch(e){ did = false; console.warn('crew', id, e); } if(!did){ api.toast(C.t('goldNot')); return; }
    t.used = true; t.charge = 0; C.haptic(two ? [24, 30, 30, 40, 50] : [20, 30, 30]); if(C.snd) C.snd('magic', .4); api.sparks(two); hop(id, two); (window.__crewUsed = window.__crewUsed || []).push([S.stop, id, two]); paint(); api.refresh();
  }
  function hop(id, two){ if(C.save.calm || api.calm()) return; var im = document.createElement('img'); im.className = 'crewhop' + (two ? ' two' : ''); im.alt = ''; im.src = 'assets/ui/av_' + id + '.webp'; document.body.appendChild(im); setTimeout(function(){ if(im.parentNode) im.parentNode.removeChild(im); }, 1150); }

  function marker(m, id){ var q = api.screenAt(m.x, m.y); if(!S.mark){ S.mark = document.createElement('div'); S.mark.className = 'crewmark'; document.body.appendChild(S.mark); } if(S.mark.dataset.id !== id){ S.mark.dataset.id = id; S.mark.innerHTML = '<i></i><img alt="" src="assets/ui/av_' + id + '.webp">'; } S.mark.style.transform = 'translate(' + q.x.toFixed(0) + 'px,' + q.y.toFixed(0) + 'px)'; S.mark.style.opacity = 1; }
  function unmark(){ if(S && S.mark){ if(S.mark.parentNode) S.mark.parentNode.removeChild(S.mark); S.mark = null; } }
  function update(dt){
    if(!S) return; if(!on() || S.game.status !== 'play'){ unmark(); return; }
    if(S.still > 0){ api.hold(dt); S.still -= dt; if(S.still <= 0) paint(); }
    var l = api.left(); if(S.free > 0 && S.left != null && l != null && l < S.left){ var d = Math.min(S.free, S.left - l); S.free -= d; api.give(d); l = api.left(); if(S.free <= 0) paint(); } S.left = l;
    S.showT += dt; if(S.showT < .25) return; S.showT = 0; var m = S.show > 0 || S.watch > 0 ? api.next() : null, key = m ? Math.round(m.x) + ',' + Math.round(m.y) + ',' + Math.round(m.x2 || 0) + ',' + Math.round(m.y2 || 0) : '';
    if(S.show > 0){ if(m){ if(S.key && key !== S.key){ S.show--; if(S.show <= 0){ S.key = ''; unmark(); paint(); return; } } S.key = key; marker(m, S.by || S.team[0].id); } return; }
    if(S.watch > 0 && m){ if(key !== S.key){ if(S.mark) S.watch--; S.key = key; S.idle = 0; unmark(); if(S.watch <= 0) paint(); } else { S.idle += .25; if(S.idle >= 10) marker(m, 'cat'); } }
  }

  function paint(){
    var bx = document.getElementById('crewBox'); if(!bx) return; bx.hidden = !on(); if(!on()) return;
    S.team.forEach(function(t, i){ var b = bx.children[i]; if(!b || b.dataset.crew !== t.id){ bx.innerHTML = S.team.map(function(q){ return '<button class="crewb" data-crew="' + q.id + '"><u></u><img alt="" src="assets/ui/av_' + q.id + '.webp"><b></b></button>'; }).join(''); bx.querySelectorAll('.crewb').forEach(function(x){ x.onclick = function(){ use(x.dataset.crew); }; }); b = bx.children[i]; }
      var busy = (t.id === 'owl' && S.show > 0) || (t.id === 'cat' && S.watch > 0) || (t.id === 'turtle' && (S.free > 0 || S.still > 0)) || ((t.id === 'porcupine' || t.id === 'bear') && S.shield > 0) || (t.id === 'duck' && S.duckN > 0 && S.duck) || (t.id === 'ladybug' && S.coins > 1) || (t.id === 'husky' && S.husky);
      var nextUp = S.team.filter(function(q){ return !q.used && !q.charge; })[0] || S.team.filter(function(q){ return !q.used && q.charge < 2; })[0], p = nextUp === t && S.got < 2 ? Math.max(0, Math.min(1, (S.run - S.got*5)/5)) : 0;
      b.className = 'crewb' + (t.charge ? ' on' : '') + (t.charge > 1 ? ' pair' : '') + (t.used ? busy ? ' busy' : ' off' : '') + (b.classList.contains('in') ? ' in' : ''); b.style.setProperty('--p', Math.round(p*360) + 'deg'); b.querySelector('b').textContent = t.charge > 1 ? '×2' : ''; b.setAttribute('aria-label', name(t.id) + '. ' + L(DO[t.id])); });
  }
  function pick(first, after){
    var st = api.stop(), h = have(st), n = slots(st), cur = team(st), best = BEST[api.gameId()], v = save(), newest = first ? FOUND[Math.max(0, groups(st) - 1)][1] : [];
    if(first) h.sort(function(a, b){ return (newest.indexOf(b) >= 0) - (newest.indexOf(a) >= 0); });
    api.open('<h2>' + esc(L(first === 'slot' ? TX.slot : first ? TX.found : TX.title)) + '</h2><p class="small cw-p">' + esc(first && first !== 'slot' ? L(TX.foundT) : L(n > 1 ? TX.two : TX.one)) + '</p><div class="cw-g">' + h.map(function(id){ return '<button class="cw' + (cur.indexOf(id) >= 0 ? ' on' : '') + ' r' + ROLE[id] + '" data-cw="' + id + '"><i><img alt="" src="assets/ui/av_' + id + '.webp"></i><span><strong>' + esc(name(id)) + '</strong><em>' + esc(L(TX.roles)[ROLE[id]]) + '</em>' + (ROLE[id] === best ? '<em class="gd">' + esc(L(TX.good)) + '</em>' : '') + '<small>' + esc(L(DO[id])) + '</small></span></button>'; }).join('') + '</div><div class="stack"><button class="btn" id="cwGo">' + esc(L(TX.go)) + '</button></div>');
    var card = document.querySelector('#overlay .card'); if(card) card.classList.add('cwcard');
    document.querySelectorAll('#overlay [data-cw]').forEach(function(b){ b.onclick = function(){ var id = b.dataset.cw, i = cur.indexOf(id); if(C.sfx.tap) C.sfx.tap(); if(i >= 0){ if(n === 1) return; cur.splice(i, 1); cur.push(id); } else { cur.push(id); while(cur.length > n) cur.shift(); } document.querySelectorAll('#overlay [data-cw]').forEach(function(x){ x.classList.toggle('on', cur.indexOf(x.dataset.cw) >= 0); }); }; });
    document.getElementById('cwGo').onclick = function(){ v.team = cur.slice(); v.seen = groups(st); v.slots = n; C.persist(); if(C.sfx.tap) C.sfx.tap(); api.close(); start(); if(after) after(); };
  }
  function hello(){
    if(!on()) return false; var v = save(), st = S.stop, g = groups(st); if(g > (v.seen | 0)){ pick(slots(st) > (v.slots || 1) && v.slots ? 'slot' : true); return true; } return false;
  }
  window.Crew = {init:function(a){ api = a; }, start:start, on:function(){ return !!api && on(); }, run:run, bad:bad, update:update, paint:paint, hello:hello, pick:pick, use:use, have:have, FOUND:FOUND, team:team, coins:function(){ return on() ? S.coins : 1; }, husky:function(){ return on() && S.husky; }, savedTx:function(){ return L(TX.saved); }, state:function(){ return S; }, from:FOUND[0][0], end:unmark};
})();
