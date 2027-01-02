/* The credits (v151, new in v153). A full screen of its own: the lookout on the mountain, by day or by night, a slow roll of clay plates (every
   licence named), the voice of 1906, and at the end the friends and Ti-Cône stand on the terrace and wave (39p-puppet.js; (v156) hands only, no jumping). It rolls by itself;
   a finger on it takes over, and it goes on by itself later.
   window.DetourCredits.open(done) */
(function(){
  'use strict';
  var C = window.Core, root = null, raf = 0, done = null, was = null, pals = null;
  function T(a){ return C.save.lang === 'fr' ? a[1].replace(/« /g, '«\u00a0').replace(/ ([»:])/g, '\u00a0$1') : a[0]; }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var CLOSE = ['Close', 'Fermer'], TITLE = ['Credits', 'Générique'];
  var ROLL = [
    {h:['Music', 'Musique'], b:['MintoDog'], p:['Calm streets: “Cozy Puzzle In-Game 2”, opengameart.org, CC0', 'Rues calmes : « Cozy Puzzle In-Game 2 », opengameart.org, CC0'],
     p2:['The other tunes were made for this game, with Google Gemini', 'Les autres airs ont été faits pour ce jeu, avec Google Gemini']},
    {h:['Old tunes', 'Airs anciens'], b:['Jean-Baptiste Lafrenière'], p:['“Raggity-Rag”, published in Montréal in 1907', '« Raggity-Rag », publié à Montréal en 1907'],
     p2:['“La Bastringue” and “À la claire fontaine”: traditional. Recorded for this game, with the MuseScore General sounds (MIT License)', '« La Bastringue » et « À la claire fontaine » : traditionnels. Enregistrés pour ce jeu, avec les sons MuseScore General (licence MIT)']},
    {h:['The voice from 1906', 'La voix de 1906'], b:['Édouard Le Bel'], p:['“Vive la Canadienne”, with Achille Fortier, 5 November 1906. Library of Congress National Jukebox, public domain', '« Vive la Canadienne », avec Achille Fortier, 5 novembre 1906. Library of Congress National Jukebox, domaine public'], p2:['Cleaned for this game, with a new band around it', 'Nettoyée pour ce jeu, avec un nouvel orchestre autour']},
    {h:['Sounds and models', 'Sons et modèles'], b:['Kenney'], p:['kenney.nl, CC0. The other sounds were made for this game', 'kenney.nl, CC0. Les autres sons ont été faits pour ce jeu']},
    {h:['Vehicle models', 'Modèles des véhicules'], b:['00amza, vladek27, SpatialNeglect, parsafarvadian, DanielZhabotinsky, Kenney'], p:['City vehicles by 00amza, the round car by parsafarvadian, the van by DanielZhabotinsky, the police car by SpatialNeglect, the jeep and the sedan by vladek27: licence CC BY 4.0 (creativecommons.org/licenses/by/4.0). The long bus, the box truck and the minibus by vladek27. All from sketchfab.com. The fire truck and the tractor by Kenney (kenney.nl), CC0', 'Véhicules de ville de 00amza, petite voiture ronde de parsafarvadian, fourgonnette de DanielZhabotinsky, voiture de police de SpatialNeglect, jeep et berline de vladek27 : licence CC BY 4.0 (creativecommons.org/licenses/by/4.0). Autobus articulé, camion cube et minibus de vladek27. Tous de sketchfab.com. Camion de pompiers et tracteur de Kenney (kenney.nl), CC0'],
     p2:['Reshaped and repainted in clay for this game', 'Remodelés et repeints en pâte à modeler pour ce jeu']},
    {h:['Letters', 'Caractères'], b:['Fredoka, Poppins'], p:['Fredoka by Milena Brandão, Poppins by Indian Type Foundry. SIL Open Font License', 'Fredoka de Milena Brandão, Poppins d’Indian Type Foundry. Licence SIL Open Font']},
    {h:['3D engine', 'Moteur 3D'], b:['three.js'], p:['Copyright 2010-2021 three.js authors. MIT License', 'Copyright 2010-2021 les auteurs de three.js. Licence MIT']}];
  var END = {h:['Thank you for playing!', 'Merci de jouer!'], p:['With love from Montréal', 'Avec amour, de Montréal']};
  var PALS = ['raccoon', 'beaver', 'goose', 'fox', 'moose', 'bear', 'owl', 'squirrel'];
  function calm(){ return !!C.save.calm || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function friends(){
    var all = window.Fresh && window.Fresh.pals ? window.Fresh.pals() : [], mine = window.Fresh && window.Fresh.mine ? window.Fresh.mine() : null, out = [];
    PALS.forEach(function(p){ if(all.indexOf(p) >= 0) out.push(p); }); all.forEach(function(p){ if(out.length < 6 && out.indexOf(p) < 0) out.push(p); });
    if(mine && all.indexOf(mine) >= 0) out = [mine].concat(out.filter(function(p){ return p !== mine; }));
    return out.slice(0, 5);
  }
  function plate(r, i){
    return '<section class="cr-p" style="--i:' + (i % 2 ? 1 : -1) + '"><h3>' + esc(T(r.h)) + '</h3><b class="' + (r.big ? 'big' : '') + '">' + esc(r.b.length > 1 ? T(r.b) : r.b[0]) + '</b><p>' + esc(T(r.p)).replace(/In-Game 2/g, '<span style="white-space:nowrap">In-Game 2</span>') + '</p>' + (r.p2 ? '<p>' + esc(T(r.p2)) + '</p>' : '') + '</section>';
  }
  function dark(){ return document.documentElement.classList.contains('night'); }

  function cast(me){
    if(!window.DetourPuppet) return null;
    var cv = me.querySelector('.cr-pals'), W = me.clientWidth, H = me.clientHeight, ph = Math.max(H, W*2576/1449), w = Math.min(W, 560, ph*.52), x0 = (W - w)/2, cone = w*.4, f = w*.33, hh = Math.ceil(ph*.15 + cone*1.5);
    cv.style.height = Math.min(H, hh) + 'px'; var B = Math.min(H, hh), L = friends().slice(0, 4), at = [[.145, .152, .9], [.285, .106, 1], [.74, .106, 1], [.89, .152, .9]], list = [];
    L.forEach(function(p, i){ var q = at[i]; list.push({id:p, x:x0 + w*q[0], y:B - ph*q[1], size:f*q[2], d:[.1, 1.5, 2.6, .8][i]}); });
    list.push({id:'ticone', x:x0 + w*.505, y:B - ph*.066, size:cone*384/383, d:0}); list.sort(function(a, b){ return a.y - b.y; });
    cv.classList.add('in'); return window.DetourPuppet.stage(cv, list, {light:dark() ? {x:-.42, y:.2, a:.44, t:[.80, .80, .95]} : {x:.5, y:.2, a:.42, t:[1.03, .985, .93]}});
  }
  function close(){
    if(!root) return; if(pals) pals.stop(); pals = null; var r = root; root = null; cancelAnimationFrame(raf); document.removeEventListener('keydown', key, true); r.classList.add('gone'); setTimeout(function(){ r.remove(); }, 380);
    if(was) C.setMusic(was); was = null; var d = done; done = null; if(d) d();
  }
  function key(e){ if(e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); close(); } }
  function open(cb, ver){
    if(root) return; done = cb || null; was = C.musicNow ? C.musicNow() : null; C.setMusic('credits');
    root = document.createElement('div'); root.id = 'credits'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', T(TITLE));
    var STARS = [[83.8, 9.2, 9], [12.3, 21.5, 8], [29.7, 23.8, 8], [9.3, 6.1, 7], [26.8, 3.8, 6], [77.1, 12.4, 6], [57.6, 16.5, 6], [69.4, 27.4, 6], [16.9, 20.3, 6], [40.4, 6.1, 6]], LEAF = ['gold', 'orange', 'red', 'brown', 'gold', 'orange'];
    root.innerHTML = '<div class="cr-bg" aria-hidden="true"><i class="cr-glow"></i>' + (dark() ? STARS.map(function(q, i){ return '<i class="cr-st" style="left:' + q[0] + '%;top:' + q[1] + '%;width:' + q[2]*2.6 + 'px;animation-delay:-' + (i*.73).toFixed(2) + 's"></i>'; }).join('') : '') + '</div>' +
      (calm() ? '' : '<div class="cr-lf" aria-hidden="true">' + LEAF.map(function(c, i){ return '<i style="left:' + (4 + i*17) + '%;--w:' + (17 + (i*7) % 9) + 'px;--t:' + (13 + (i*5) % 7) + 's;--e:-' + (i*3.7).toFixed(1) + 's;background-image:url(assets/ui/fx_leaf_' + c + '.webp)"></i>'; }).join('') + '</div>') +
      '<canvas class="cr-pals" aria-hidden="true"></canvas><div class="cr-roll" tabindex="0"><div class="cr-in"><img class="cr-logo" src="assets/ui/logo.webp" alt="Détour!"><h2>' + esc(T(TITLE)) + '</h2>' + ROLL.map(plate).join('') +
      '<section class="cr-end"><div class="cr-ty"><b>' + esc(T(END.h)) + '</b><p>' + esc(T(END.p)) + '</p>' + (ver ? '<small>Détour! ' + esc(ver) + '</small>' : '') + '</div></section></div></div>' +
      '<button class="film-skip cr-x" type="button">' + esc(T(CLOSE)) + '</button>';
    document.body.appendChild(root); document.addEventListener('keydown', key, true);
    var roll = root.querySelector('.cr-roll'), inn = root.querySelector('.cr-in'), me = root, here = false, t0 = 0, seen = -1, fly = null, from = 0, wait = 0, touch = false;
    root.querySelector('.cr-x').onclick = function(){ C.sfx.tap(); close(); };


    function gone(){ return fly ? Math.min(from, (fly.currentTime || 0)/1000*30) : 0; }
    function halt(){ if(!fly) return; var y = gone(); fly.cancel(); fly = null; roll.scrollTop += Math.round(y); }
    function glide(){
      clearTimeout(wait); if(root !== me || fly || touch || calm() || !inn.animate) return; from = roll.scrollHeight - roll.clientHeight - roll.scrollTop; if(from < 2) return;
      fly = inn.animate([{transform:'translate3d(0,0,0)'}, {transform:'translate3d(0,' + -from + 'px,0)'}], {duration:from/30*1000, easing:'linear', fill:'forwards'});
      fly.onfinish = function(){ if(root === me) halt(); };
    }
    function later(ms){ clearTimeout(wait); wait = setTimeout(glide, ms); }
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function(n){ roll.addEventListener(n, function(){ if(n === 'touchstart') touch = true; halt(); later(2600); }, {passive:true}); });
    ['touchend', 'touchcancel'].forEach(function(n){ roll.addEventListener(n, function(){ touch = false; later(2600); }, {passive:true}); });
    roll.addEventListener('scroll', function(){ if(!fly) later(2600); }, {passive:true});
    later(1700);
    (function tick(now){
      if(root !== me) return; raf = requestAnimationFrame(tick); now = now || performance.now();
      var ch = roll.clientHeight, left = roll.scrollHeight - ch - roll.scrollTop - gone();
      if(!here && left < ch*1.1){ here = true; t0 = now; pals = cast(me); }
      var see = Math.max(0, Math.min(1, (ch*.62 - left)/(ch*.40))); if(here && Math.abs(see - seen) > .004){ seen = see; var pc = root.querySelector('.cr-pals'); if(pc) pc.style.opacity = (see*see*(3 - 2*see)).toFixed(3); }
      if(pals && seen > 0 && (!calm() || now - t0 < 1500)) pals.draw(calm() ? 3 : (now - t0)/1000);
    })();
  }
  window.DetourCredits = {open:open, close:close, isOpen:function(){ return !!root; }, pals:function(){ return pals; }};
})();
