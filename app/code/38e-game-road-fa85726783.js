


(function(){
  'use strict';
  var ON = true, C = window.Core, R = window.RoadLogic, OLD = window.Games.cone, A = window.ConeArt, DX = R.DX, DY = R.DY, PI = Math.PI;
  C.addStrings({
    rdMixed:'The street is all mixed up!', introRoad:'Tap a street piece: it turns. Build the road from the car to its house!', coRoad:'Tap to turn it!', rdHome:'cars home', rdBolt:'Bolted down!', rdWorks:'Road works!', rdBridge:'The bridge stays!', rdGarden:'Just a garden', rdOne:'Wrong way!', rdMiss:'Pick up the friend!', rdOnIt:'The car is on it!', rdHonk:'Beep! No road!', rdDrive:'Drive!', rdMore1:'One more coin is waiting', rdMoreN:'{n} more coins are waiting',
    newRd_roll:'New: the car is already driving! Build the road in front of it. If the road ends, it honks and a star goes.', newRd_coins:'New: three coins on the road! Short roads get home too, but only the clever one picks up all three.',
    newRd_first:'New streets! Tap a piece and it turns. Build the road from the car to its house.', newRd_works:'New: road works! No street goes through there. Go around.', newRd_bolt:'New: bolted pieces! They cannot turn, so build the road through them.', newRd_two:'Two cars now! Each one drives to the house of its own colour.', newRd_bridge:'New: a bridge! One road goes over it, the other one under it.',
    newRd_stop:'A friend is waiting! The road has to come by.', newRd_tie:'New: a rope! These two pieces always turn together.', newRd_one:'New: one-way pieces! Cars only drive the way the arrow points.', newRd_snow:'New: snow! Tap once to brush it off, then turn the piece.', newRd_tunnel:'New: a tunnel! In at one end, out at the other.', newRd_three:'Three cars! Take them one by one.'
  }, {
    rdMixed:'La rue est toute mêlée!', introRoad:'Touche un morceau de rue : il tourne. Fais la route de l’auto jusqu’à sa maison!', coRoad:'Touche pour le tourner!', rdHome:'autos rentrées', rdBolt:'Bien vissé!', rdWorks:'Travaux!', rdBridge:'Le pont ne bouge pas!', rdGarden:'Juste un jardin', rdOne:'Mauvais sens!', rdMiss:'Va chercher l’ami!', rdOnIt:'L’auto est dessus!', rdHonk:'Bip! Plus de route!', rdDrive:'En route!', rdMore1:'Il reste une pièce', rdMoreN:'Il reste {n} pièces',
    newRd_roll:'Nouveau : l’auto roule déjà! Fais la route devant elle. Si la route s’arrête, elle klaxonne et une étoile part.', newRd_coins:'Nouveau : trois pièces d’or sur la route! Un petit chemin mène aussi à la maison, mais seul le bon chemin les ramasse toutes.',
    newRd_first:'De nouvelles rues! Touche un morceau, il tourne. Fais la route de l’auto jusqu’à sa maison.', newRd_works:'Nouveau : des travaux! Aucune rue ne passe là. Fais le tour.', newRd_bolt:'Nouveau : des morceaux vissés! Ils ne tournent pas, fais passer la route par là.', newRd_two:'Deux autos maintenant! Chacune va à la maison de sa couleur.', newRd_bridge:'Nouveau : un pont! Une route passe dessus, l’autre dessous.',
    newRd_stop:'Un ami attend! La route doit passer le prendre.', newRd_tie:'Nouveau : une corde! Ces deux morceaux tournent toujours ensemble.', newRd_one:'Nouveau : des sens uniques! Les autos roulent seulement comme la flèche.', newRd_snow:'Nouveau : la neige! Touche une fois pour l’enlever, puis tourne le morceau.', newRd_tunnel:'Nouveau : un tunnel! On entre d’un côté, on sort de l’autre.', newRd_three:'Trois autos! Une à la fois.'
  });
  function img(n){ return C.uiImg(n); }
  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }
  var WHO = ['cat', 'squirrel', 'pigeon', 'raccoon', 'beaver', 'owl', 'fox', 'otter', 'frog', 'husky', 'cardinal', 'moose', 'goose'];
  function preload(){ A.preload(); ['fd_tree_su', 'fd_tree_sp', 'fd_tree_fa', 'mt_work', 'pl_houses', 'pl_houses_su', 'bs_barrier', 'mt_roll', 'fd_lamp', 'fd_mailbox', 'fd_snowman', 'st_fence', 'st_light', 'st_sign', 'bf_' + C.seasonId()].forEach(img); }
  function create(L, n, api){
    var N = L.W*L.H, G = null, r = window.DetourLogic.mulberry32(n*131 + 7), look = [], i, KOL = [0, 1, 2], S = {rot:L.R.slice(), snow:{}, spin:{}, shake:{}, melt:{}, lit:[], ok:[], pop:{}, arr:{}, floats:[], time:0, quiet:0, moves:0, go:-1, over:false, won:false, hold:0, hint:null, tut:0, honks:0, got:{}, gotN:0, s:0, back:null, halt:null, wait:false, from:null};
    var inst = {status:'play', result:null, lose:null, tip:null, subtitle:null, showHud:true, boosters:['hint']}, TILE = {}, routes = [], lines = [], stops = {};
    for(i = 0; i < 120; i++) look.push(r()); L.P.forEach(function(p, k){ if(p.snow) S.snow[k] = 1; }); L.snowOn = function(k){ return !!S.snow[k]; };
    preload(); L.cars.forEach(function(q){ if(q.stop != null){ stops[q.stop] = {who:WHO[Math.floor(r()*WHO.length)], i:q.i}; img('pal_' + stops[q.stop].who); } });
    var ROLL = !!L.roll && !(C.save && C.save.relax), COINS = L.coins || null, F0 = Math.floor(r()*WHO.length), FAM = L.cars.map(function(q, i){ return WHO[(F0 + i*5) % WHO.length]; }); FAM.forEach(function(w){ img('pal_' + w); }); img('si_heart'); if(COINS) img('icon_coin');
    var first = n < 0, TW = C.save && (C.save.seenTwist = C.save.seenTwist || {}); if(first && api.firstTime) S.tut = 1; if(n === 0 && TW) delete TW.new_rd_first;
    if(n === 0) C.newTip(inst, api, 'rd_first', 'newRd_first'); else if(L.P0 && L.P0.fresh) C.newTip(inst, api, 'rd_' + L.P0.fresh, 'newRd_' + L.P0.fresh);
    function xy(k){ return {x:G.ox + (k % L.W)*G.u, y:G.oy + Math.floor(k/L.W)*G.u}; }
    function goal(q){ var p = xy(q.gk); return {x:p.x + DX[q.gd]*G.u*.86, y:p.y + DY[q.gd]*G.u*.86}; }


    function lineOf(q, w){
      var u = G.u, P = [], hide = [], ends = [], p = xy(q.k), d = q.d, j, t; P.push([p.x - DX[d]*u*.86, p.y - DY[d]*u*.86], [p.x - DX[d]*u*.5, p.y - DY[d]*u*.5]);
      w.way.forEach(function(z){ ends.push(P.length - 1); var c = xy(z.k);
        if(z.tun === 1){ P.push([c.x, c.y]); hide.push(P.length - 1); return; } if(z.tun === 2){ P.push([c.x, c.y], [c.x + DX[z.b]*u*.5, c.y + DY[z.b]*u*.5]); return; }
        if((z.a + z.b) % 2 === 0){ P.push([c.x, c.y], [c.x + DX[z.b]*u*.5, c.y + DY[z.b]*u*.5]); return; }
        var cx = c.x + (DX[z.a] + DX[z.b])*u*.5, cy = c.y + (DY[z.a] + DY[z.b])*u*.5, a0 = Math.atan2(c.y + DY[z.a]*u*.5 - cy, c.x + DX[z.a]*u*.5 - cx), a1 = Math.atan2(c.y + DY[z.b]*u*.5 - cy, c.x + DX[z.b]*u*.5 - cx), da = a1 - a0; while(da > PI) da -= 2*PI; while(da < -PI) da += 2*PI;
        for(j = 1; j <= 8; j++){ t = a0 + da*j/8; P.push([cx + Math.cos(t)*u*.5, cy + Math.sin(t)*u*.5]); } });
      if(w.ok){ var g = goal(q); P.push([g.x - DX[q.gd]*u*.10, g.y - DY[q.gd]*u*.10]); }
      var O = [], len = 0; P.forEach(function(v, m){ if(m) len += hide.indexOf(m - 1) >= 0 ? u*.6 : Math.hypot(v[0] - P[m - 1][0], v[1] - P[m - 1][1]); O.push({x:v[0], y:v[1], s:len}); }); O.len = len; ends.push(P.length - 1); O.edge = ends.map(function(m){ return O[m].s; }); O.hide = hide.map(function(m){ return [O[m].s, O[m + 1] ? O[m + 1].s : O[m].s]; }); return O;
    }
    function at(O, s){ s = Math.max(0, Math.min(O.len, s)); var q = 1; while(q < O.length - 1 && O[q].s < s) q++; var a = O[q - 1], b = O[q], t = b.s > a.s ? (s - a.s)/(b.s - a.s) : 0; return {x:a.x + (b.x - a.x)*t, y:a.y + (b.y - a.y)*t, a:Math.atan2(b.x - a.x, -(b.y - a.y))}; }
    function dark(O, s){ return O.hide.reduce(function(m, h){ return Math.min(m, s > h[0] && s < h[1] ? 0 : Math.min(Math.abs(s - h[0]), Math.abs(s - h[1]))/(G.u*.20)); }, 1); }
    function common(a, b){ var s = 0, j; for(j = 0; j < Math.min(a.length, b.length); j++){ if(Math.abs(a[j].x - b[j].x) > .5 || Math.abs(a[j].y - b[j].y) > .5) break; s = a[j].s; } return s; }
    function think(first){
      var was = lines, w0 = S.ok; routes = R.drives(L, S.rot); S.ok = routes.map(function(q){ return q.ok; }); if(COINS) S.near = COINS.filter(function(k){ return routes[0].way.some(function(z){ return z.k === k; }); }); if(!G) return;
      lines = L.cars.map(function(q, j){ return lineOf(q, routes[j]); }); lines.forEach(function(O, j){ O.dash = dashesOn(O, routes[j].way); }); lines.forEach(function(O, j){ S.lit[j] = was[j] && !first ? Math.min(S.lit[j], common(was[j], O)) : G.u*.36; });
      routes.forEach(function(q, j){ if(!first && q.why === 'missed' && (!w0[j])){ var g = goal(L.cars[j]); S.floats = [{x:g.x, y:g.y - G.u*.4, t:0, txt:C.t('rdMiss')}]; } });
    }



    var STREET = (function(){
      var p = window.Places && window.Places.current && window.Places.current(), a = (p && p.area && p.area.en) || '', A2 = {b:'#77737c', t:'tx_asphalt', z:150, over:'rgba(186,178,198,.30)', d:1, id:'asphalt'};
      if(!p) return A2; if(/Old Montréal|international|Chinatown/.test(a)) return {b:'#9c958f', t:'bsg_cobble', z:128, e:'#e9dfcf', id:'cobble'}; if(/Old Port|Île|Nuns|Cité du Havre|Habitat|Lachine|LaSalle/.test(a)) return {b:'#b58a5e', t:'bsg_pier', z:150, e:'#f3e6cd', id:'pier'};
      if(/Parc|Park|Mount Royal|Big O|Oratory|campus/.test(a)) return {b:'#cdb892', t:'bsg_gravel', z:120, e:'#f3ead6', id:'gravel'}; if(/Griffintown|Saint-Henri|Pointe|Hochelaga|Burgundy|Centre-Sud|Little Italy|Back lanes|Village/.test(a)) return {b:'#b3694f', t:'bsg_brick', z:132, e:'#f1e2ca', id:'brick'}; return A2; })(); if(STREET.t !== 'tx_asphalt') img(STREET.t); img('rd3_' + STREET.id);
    function road(c, p, u, w, style, dash){
      c.save(); c.lineWidth = w; c.strokeStyle = style; c.lineCap = 'butt'; if(dash) c.setLineDash(dash); c.beginPath();
      if(p.t === 's' || p.t === 'x'){ c.moveTo(0, -u*.52); c.lineTo(0, u*.52); } else if(p.t === 'c') c.arc(u*.5, -u*.5, u*.5, PI*.5, PI); else if(p.t === 't'){ c.moveTo(0, -u*.52); c.lineTo(0, u*.06); } c.stroke(); c.restore(); }


    function road3(c, shape, u){ var im = img('rd3_' + STREET.id); if(!im || !im.naturalWidth) return false; var z = im.naturalWidth/3; c.drawImage(im, (shape % 3)*z, Math.floor(shape/3)*z, z, z, -u/2, -u/2, u, u); return true; }
    function street3(c, p, q, u){
      if(!img('rd3_' + STREET.id) || !img('rd3_' + STREET.id).naturalWidth) return false; q = ((q % 4) + 4) % 4;
      if(p.t === 's' || p.t === 'x') return road3(c, q % 2, u); if(p.t === 'c') return road3(c, 2 + q, u);
      if(p.t === 't'){ c.save(); c.rotate(q*PI/2); c.beginPath(); c.rect(-u*.5, -u*.54, u, u*.60); c.clip(); c.rotate(-q*PI/2); road3(c, q % 2, u); c.restore(); return true; } return false; }


    function spotsOf(p, q){ var o = [], i, t; q = ((q % 4) + 4) % 4;
      if(p.t === 's' || p.t === 'x') for(i = 0; i < 4; i++) o.push([0, (i + .5)/4 - .5, 0]); else if(p.t === 'c') for(i = 0; i < 3; i++){ t = PI*.5 + (i + .5)/3*PI*.5; o.push([.5 + .5*Math.cos(t), -.5 + .5*Math.sin(t), t]); } else if(p.t === 't') o.push([0, -.375, 0]);
      return o.map(function(e){ var v = spin2(e[0], e[1], q); return [v[0], v[1], e[2] + q*PI/2]; }); }
    function mark(c, x, y, a, u, lit){ var w = u*(lit ? .048 : .034), h = u*(lit ? .130 : .112); c.save(); c.translate(x, y); if(!lit){ c.save(); c.translate(u*.006, u*.011); c.rotate(a); c.fillStyle = 'rgba(40,30,40,.30)'; C.rrect(c, -w/2, -h/2, w, h, w/2); c.fill(); c.restore(); }
      c.rotate(a); c.fillStyle = lit ? '#ffc93f' : '#fbf1da'; C.rrect(c, -w/2, -h/2, w, h, w/2); c.fill(); if(lit){ c.fillStyle = '#fff1b4'; C.rrect(c, -w*.27, -h*.38, w*.54, h*.76, w*.27); c.fill(); } c.restore(); }
    function dashesOn(O, way){ var D = [], u = G.u, arc = 8*u*Math.sin(PI/32); way.forEach(function(z, m){ var s0 = O.edge[m], n, i, len; if(s0 == null) return; if(z.tun === 1){ D.push(s0 + u*.125); return; } if(z.tun === 2){ D.push(s0 + u*.975); return; }
        n = (z.a + z.b) % 2 === 0 ? 4 : 3; len = n === 4 ? u : arc; for(i = 0; i < n; i++) D.push(s0 + (i + .5)/n*len); });
      return D.filter(function(s){ return s <= O.len; }).map(function(s){ var e = at(O, s); return {s:s, x:e.x, y:e.y, a:e.a}; }); }
    function prop(c, nm, x, foot, h){ var im = img(nm); if(!im || !im.naturalWidth) return; var w = h*im.naturalWidth/im.naturalHeight; C.softShade(c, x + h*.05, foot - h*.02, Math.max(w*.42, h*.10), h*.07, .30); c.drawImage(im, x - w/2, foot - h, w, h); if(GLOW && nm === 'fd_lamp') GLOW.push([x, foot - h*.86, h*.5]); }
    function spin2(x, y, q){ for(; q > 0; q--){ var t = x; x = -y; y = t; } return [x, y]; }
    function roof(c, x, y, z, v, win){ var im = img(win ? 'pl_houses' : 'pl_houses_su'); if(!im) return; var ri = Math.floor(v*8) % 8; if(GLOW) PANES[win ? 'w' : 's'][ri].forEach(function(p){ GLOW.push([x + ((p[0] + p[2]/2)/185 - .5)*z, y + ((p[1] + p[3]/2)/185 - .5)*z, 0, p[2]/185*z, p[3]/185*z]); }); if(win) C.softRect(c, x - z*.42, y - z*.36, z*.88, z*.86, z*.1, .30); else C.softRect(c, x - z*.35, y - z*.16, z*.78, z*.68, z*.1, .36); c.drawImage(im, (ri % 4)*256, Math.floor(ri/4)*256, 256, 256, x - z/2, y - z/2, z, z); }
    function tree(c, x, foot, h, win, sn){ var im = img(win ? 'map_pine_snow' : sn === 'spring' ? 'fd_tree_sp' : sn === 'fall' ? 'fd_tree_fa' : 'fd_tree_su'); if(!im) return; var w = h*im.naturalWidth/im.naturalHeight; C.softShade(c, x + h*.07, foot - h*.03, h*.30, h*.10, .28); c.drawImage(im, x - w/2, foot - h, w, h); }
    function paintTile(c, k, q, u){
      var p = L.P[k], sn = C.season().id, win = sn === 'winter', s = u*.955, h = s/2, rr = u*.15, v = look[(k*7 + 3) % 120], v2 = look[(k*5 + 11) % 120], ap;
      C.softRect(c, -h + 1, -h + u*.068, s, s, rr, .42); C.claySlab(c, -h, -h + u*.045, s, s, rr, win ? '#a9b8cc' : '#6d9457', {lift:0, k:.4}); C.claySlab(c, -h, -h, s, s, rr, win ? '#eef3f8' : '#94c47d', {lift:0, k:.6});
      c.save(); C.rrect(c, -h, -h, s, s, rr); c.clip(); var pt = A.pattern(c, win ? 'pl_snow' : 'tx_grass', win ? 260 : 190); if(pt){ c.globalAlpha = .82; c.fillStyle = pt; c.fillRect(-h, -h, s, s); c.globalAlpha = 1; }
      if(p.t !== 'g' && p.t !== 'w'){
        if(!street3(c, p, q, u)){ c.save(); c.rotate(q*PI/2); road(c, p, u, u*.50, win ? 'rgba(70,90,130,.16)' : 'rgba(50,50,20,.20)'); road(c, p, u, u*.43, win ? '#fbfcfe' : STREET.e || '#f1e6cf'); road(c, p, u, u*.355, STREET.b); ap = A.pattern(c, STREET.t, STREET.z); if(ap) road(c, p, u, u*.355, ap); if(STREET.over) road(c, p, u, u*.355, STREET.over); if(STREET.d) road(c, p, u, Math.max(1.5, u*.022), 'rgba(255,244,220,.85)', [u*.085, u*.0637]); c.restore(); } else if(STREET.id !== 'asphalt') spotsOf(p, q).forEach(function(e){ mark(c, e[0]*u, e[1]*u, e[2], u, false); }); }
      c.restore();
      var put = function(x, y){ var o = spin2(x*u, y*u, q); return {x:o[0], y:o[1]}; }, o;
      if(p.t === 's' && !p.tie){ o = [put(-.335, v < .5 ? -.2 : .2), put(.335, v < .5 ? .2 : -.2)]; o.sort(function(a, b){ return a.y - b.y; }).forEach(function(z, j){ var w = j ? v : v2; if(w < .36) tree(c, z.x, z.y + u*.13, u*(.30 + .05*v), win, sn); else if(w < .58) roof(c, z.x, z.y, u*(win ? .25 : .32), w, win); else if(w < .74) prop(c, 'fd_lamp', z.x, z.y + u*.17, u*.44); else if(w < .88 && win) prop(c, 'fd_snowman', z.x, z.y + u*.15, u*.30); else if(w < .88) tree(c, z.x, z.y + u*.13, u*.31, win, sn); else if(w < .94 || !win) prop(c, 'fd_mailbox', z.x, z.y + u*.14, u*.27); else prop(c, 'st_fence', z.x, z.y + u*.12, u*.19); }); }
      if(p.t === 'c'){ o = [put(-.29, .29), put(.375, -.375)]; roof(c, o[0].x, o[0].y, u*(win ? .33 : .45), v, win); tree(c, o[1].x, o[1].y + u*.09, u*.21, win, sn); if(v2 > .4){ o = put(v2 > .7 ? -.36 : .33, v2 > .7 ? -.30 : .36); if(v2 > .86 && win) prop(c, 'fd_snowman', o.x, o.y + u*.12, u*.27); else if(v2 > .78 || (v2 > .56 && v2 <= .7)) prop(c, 'fd_lamp', o.x, o.y + u*.15, u*.40); else tree(c, o.x, o.y + u*.11, u*.25, win, sn); } }
      if(p.t === 't'){ o = [put(-.34, .32), put(.34, .32)]; o.sort(function(a, b){ return a.y - b.y; }).forEach(function(z, j){ if(j && v > .5) prop(c, 'fd_lamp', z.x, z.y + u*.15, u*.40); else tree(c, z.x, z.y + u*.12, u*.26, win, sn); }); A.mouthAt(c, 0, 0, u*.27); }
      if(p.t === 'g'){ if(p.v % 3){ roof(c, -u*(win ? .02 : .07), -u*(win ? .06 : .03), u*(win ? .62 : .80), v, win); if(win && v2 > .5) prop(c, 'st_fence', -u*.14, u*.44, u*.20); tree(c, u*.31, u*.38, u*.32, win, sn); } else { tree(c, -u*.22, u*.02, u*.42, win, sn); tree(c, u*.22, -u*.04, u*.38, win, sn); if(win && v > .45) prop(c, 'fd_snowman', u*.02, u*.40, u*.40); else tree(c, u*.02, u*.38, u*.46, win, sn); } }
      if(p.t === 'w'){ var im = img('mt_work'), z = u*.74, ba = img('bs_barrier'); C.softRect(c, -z/2 + 1, -z/2 + 3, z, z, z*.14, .3); if(im) c.drawImage(im, -z/2, -z/2, z, z); if(ba){ var bw = ba.naturalWidth/3, w9 = u*.62, h9 = w9*ba.naturalHeight/bw; C.softShade(c, 1, u*.02 + h9*.52, w9*.46, u*.04, .4); c.drawImage(ba, bw, 0, bw, ba.naturalHeight, -w9/2, u*.02 - h9*.46, w9, h9); } }
      if(p.t === 'x') deck(c, u, q);
      if(p.one != null){ var ar = A.arrowPic('#fff4dc'); if(ar){ var ah = u*.40, aw = ah*ar.width/ar.height; c.save(); c.rotate(q*PI/2); c.shadowColor = 'rgba(40,24,20,.5)'; c.shadowBlur = u*.05; c.shadowOffsetY = u*.02; c.drawImage(ar, -aw/2, -ah/2, aw, ah); c.restore(); } }
      if(p.tie != null){ c.save(); C.rrect(c, -h + u*.035, -h + u*.035, s - u*.07, s - u*.07, rr*.8); c.lineWidth = u*.062; c.strokeStyle = '#fff3dc'; c.stroke(); c.setLineDash([u*.085, u*.085]); c.strokeStyle = '#f0812f'; c.stroke(); c.restore(); }
      if(p.bolt){ c.save(); C.rrect(c, -h + u*.028, -h + u*.028, s - u*.056, s - u*.056, rr*.85); c.lineWidth = u*.05; c.strokeStyle = 'rgba(60,40,50,.30)'; c.save(); c.translate(0, u*.016); c.stroke(); c.restore(); c.strokeStyle = '#e8b04a'; c.stroke(); c.lineWidth = u*.014; c.strokeStyle = 'rgba(255,246,214,.75)'; c.translate(0, -u*.012); c.stroke(); c.restore();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function(z, j){ var x = z[0]*u*.385, y = z[1]*u*.385, b = u*.085; C.softShade(c, x + 1, y + b*.5, b*1.1, b*.8, .45); C.clayBall(c, x, y, b, '#f0b94f'); c.save(); c.translate(x, y); c.rotate(.5 + j*1.1); c.strokeStyle = 'rgba(96,56,20,.85)'; c.lineWidth = b*.30; c.lineCap = 'round'; c.beginPath(); c.moveTo(-b*.5, 0); c.lineTo(b*.5, 0); c.moveTo(0, -b*.5); c.lineTo(0, b*.5); c.stroke(); c.restore(); }); }
    }
    function deck(c, u, q){
      var x = -u*.47, y = -u*.215, w = u*.94, h = u*.43, ap = A.pattern(c, 'tx_asphalt', 150), j; C.softRect(c, x + u*.05, y - u*.05, w - u*.10, h + u*.16, u*.05, .60); C.claySlab(c, x, y, w, h, u*.05, '#b9b4bd', {lift:0, k:.6}); if(ap){ c.save(); c.globalAlpha = .34; c.fillStyle = ap; C.rrect(c, x, y + u*.05, w, h - u*.1, u*.02); c.fill(); c.restore(); }
      for(j = 0; j < 4; j++) mark(c, ((j + .5)/4 - .5)*u, 0, PI/2, u, false);
      [y - u*.03, y + h - u*.065].forEach(function(yy){ C.softRect(c, x, yy + 3, w, u*.10, u*.04, .42); C.claySlab(c, x, yy, w, u*.10, u*.042, '#5fa58a', {lift:0, k:.8}); for(j = 0; j < 6; j++) C.claySlab(c, x + u*.02 + j*(w - u*.12)/5, yy - u*.022, u*.084, u*.144, u*.03, '#86c4aa', {lift:0, k:.7}); }); }
    var artN = 0, GLOW = null;

    var PANES = {w:[[[26,122,22,32],[76,122,20,32]],[[25,122,22,32],[75,122,20,32]],[[113,122,34,33]],[[100,122,20,32],[133,122,22,32]],[[26,121,22,31],[76,121,20,31]],[[17,122,90,40],[130,122,40,32]],[[18,145,100,26]],[[113,121,32,34]]],
      s:[[[37,115,16,32],[82,115,16,32]],[[107,122,26,26]],[[32,134,72,26],[114,124,36,34]],[[30,122,70,34]],[[43,91,16,20],[83,90,16,24],[125,91,16,20],[43,134,16,22]],[[43,90,16,20],[85,90,16,20],[128,90,16,20],[43,134,16,20]],[[35,107,38,38],[113,107,40,38]],[[40,98,20,20],[80,98,22,20],[125,98,20,20],[40,134,22,20],[125,134,22,20]]]};
    function litPane(c, x, y, w, h, k){ var g = c.createLinearGradient(x, y, x, y + h), r = Math.max(w, h)*1.25, cx = x + w/2, cy = y + h/2, m = c.createRadialGradient(cx, cy, 0, cx, cy, r); c.save(); c.globalCompositeOperation = 'screen';
      g.addColorStop(0, 'rgba(255,176,74,' + (.72*k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,206,112,' + (.95*k).toFixed(3) + ')'); c.fillStyle = g; C.rrect(c, x, y, w, h, Math.min(w, h)*.12); c.fill();
      m.addColorStop(0, 'rgba(255,186,92,' + (.30*k).toFixed(3) + ')'); m.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = m; c.fillRect(cx - r, cy - r, r*2, r*2); c.restore(); }
    var HOMEN = {};
    function homeNight(im, q){ var key = q + '_' + im.width; if(HOMEN[key]) return HOMEN[key]; var v = document.createElement('canvas'), x; v.width = im.width; v.height = im.height; x = v.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(168,162,212)'; x.fillRect(0, 0, v.width, v.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return (HOMEN[key] = v); }

    function homeLight(c, x, y, w, h, k){ if(k <= 0) return; [[.738, .628], [.798, .622], [.738, .728], [.798, .722]].forEach(function(p){ c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(255,190,84,' + (.92*k).toFixed(3) + ')'; C.rrect(c, x + w*p[0], y + h*p[1], w*.044, h*.078, w*.008); c.fill(); c.restore(); });
      var cx = x + w*.79, cy = y + h*.70, r = w*.26, m = c.createRadialGradient(cx, cy, 0, cx, cy, r); m.addColorStop(0, 'rgba(255,190,96,' + (.42*k).toFixed(3) + ')'); m.addColorStop(1, 'rgba(255,176,84,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = m; c.fillRect(cx - r, cy - r, r*2, r*2); c.restore(); }

    function homeGlow(c, g, u, v){ if(v <= 0) return; c.save(); c.translate(g.x, g.y + u*.10); c.scale(1, .82); c.globalCompositeOperation = C.night ? 'screen' : 'source-over'; var R = u*.62, m = c.createRadialGradient(0, 0, u*.12, 0, 0, R); m.addColorStop(0, 'rgba(255,200,104,' + v.toFixed(3) + ')'); m.addColorStop(.55, 'rgba(255,184,88,' + (v*.45).toFixed(3) + ')'); m.addColorStop(1, 'rgba(255,176,80,0)'); c.fillStyle = m; c.fillRect(-R, -R, R*2, R*2); c.restore(); }
    function tileCv(k, q){
      var NT = !!C.night, key = k + '_' + q + (NT ? 'n' : ''); if(TILE[key]) return TILE[key]; var u = G.u, z = Math.min(3, window.devicePixelRatio || 1), v = document.createElement('canvas'), w = Math.ceil(u*1.16*z); v.width = v.height = w; var x = v.getContext('2d'); x.setTransform(z, 0, 0, z, w/2, w/2); var m0 = C.uiImg.miss; GLOW = NT ? [] : null; paintTile(x, k, q, u); v.css = w/z;
      if(NT){
        var cp = document.createElement('canvas'); cp.width = cp.height = w; cp.getContext('2d').drawImage(v, 0, 0); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(150,146,196)'; x.fillRect(0, 0, w, w); x.restore();
        x.save(); x.globalCompositeOperation = 'screen'; GLOW.forEach(function(g){ if(g[3]){ litPane(x, g[0] - g[3]/2, g[1] - g[4]/2, g[3], g[4], 1); return; } var r = Math.max(g[2]*.95, u*.2), m = x.createRadialGradient(g[0], g[1], r*.1, g[0], g[1], r); m.addColorStop(0, 'rgba(255,196,110,.62)'); m.addColorStop(.5, 'rgba(255,176,90,.22)'); m.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = m; x.fillRect(g[0] - r, g[1] - r, r*2, r*2); }); x.restore();
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(cp, 0, 0); x.restore(); GLOW = null; } if(C.uiImg.miss === m0) TILE[key] = v; return v; }
    function snowOn(c, x, y, u, f, k){
      var g = 1 - f, j; c.save(); c.globalAlpha *= Math.min(1, g*1.6); c.translate(x, y); c.scale(.7 + .3*g, .7 + .3*g); var s = u*.90; C.softRect(c, -s/2, -s/2 + 4, s, s, u*.2, .30); C.claySlab(c, -s/2, -s/2, s, s, u*.24, '#eef4fc', {lift:0, k:.6}); for(j = 0; j < 5; j++){ var a = look[(k*3 + j*7) % 120], b = look[(k*11 + j*5) % 120]; C.clayBall(c, (a - .5)*u*.52, (b - .5)*u*.50, u*(.13 + .07*a), '#f8fbff'); } c.restore(); }


    function layout(g){
      G = g; G.top = 58 + (C.cutTop || 0); var foot = 74, avW = g.W - 20, avH = g.H - G.top - 26 - foot; G.u = Math.floor(Math.min(avW/(L.W + 1.16), avH/(L.H + 1.16), 118)); G.cell = G.u; G.bw = Math.min(avW, Math.round((L.W + 1.16)*G.u)); G.bh = Math.round((L.H + 1.16)*G.u); G.bx = Math.round((g.W - G.bw)/2);
      var spare = avH - G.bh; G.band = spare >= 110 ? Math.min(220, spare - 34) : 0; G.by = G.band ? Math.round(G.top + G.band + 20) : Math.round(G.top + Math.max(0, spare)/2); G.ox = G.bx + G.bw/2 - (L.W - 1)*G.u/2; G.oy = G.by + G.bh/2 - (L.H - 1)*G.u/2; G.ty = G.by + G.bh + 12 + foot - 14; TILE = {}; S.go = S.go >= 0 ? 0 : -1; lines = []; think(true); if(S.go >= 0) S.lit = lines.map(function(O){ return O.len; }); }
    function stub(c, x, y, d, u, win){ if(img('rd3_' + STREET.id) && img('rd3_' + STREET.id).naturalWidth){ var cx = x + DX[d]*u*.79, cy = y + DY[d]*u*.79, hx = d % 2 ? u*.335 : u*.32, hy = d % 2 ? u*.32 : u*.335; c.save(); c.beginPath(); c.rect(cx - hx, cy - hy, hx*2, hy*2); c.clip(); c.translate(cx, cy); road3(c, d % 2, u); c.restore(); return; } c.save(); c.translate(x, y); c.rotate(d*PI/2); var p = {t:'s'}, seg = function(w, st, da){ c.lineWidth = w; c.strokeStyle = st; c.setLineDash(da || []); c.beginPath(); c.moveTo(0, -u*.46); c.lineTo(0, -u*1.12); c.stroke(); }; seg(u*.50, win ? 'rgba(70,90,130,.16)' : 'rgba(50,50,20,.20)'); seg(u*.43, win ? '#fbfcfe' : STREET.e || '#f1e6cf'); seg(u*.355, STREET.b); var ap = A.pattern(c, STREET.t, STREET.z); if(ap) seg(u*.355, ap); if(STREET.over) seg(u*.355, STREET.over); c.restore(); }
    function paintStatic(c){
      var sn = C.season().id, win = sn === 'winter', u = G.u, PL = window.Places, g = c.createLinearGradient(0, 0, 0, G.H), k; g.addColorStop(0, win ? '#dfe6f0' : '#efe4d2'); g.addColorStop(1, win ? '#f2f3f8' : '#f7eedd'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); C.clayFlat(c, 0, 0, G.W, G.H, null, .7);
      if(G.band && PL.current()){ var ww = G.W - 24; c.save(); C.rrect(c, 12, G.top, ww, G.band, 14); c.clip(); PL.drawBand(c, 12, G.top, ww, G.band, {}); c.restore(); C.clayRim(c, 12, G.top, ww, G.band, 14, '#fff6ea', 3.4); if(C.amb && PL.drawBand.last) C.amb.region(15, G.top + 3, ww - 6, G.band - 6, {fall:PL.drawBand.last.season, n:14, sc:.65, round:11}); }
      if(C.amb) C.amb.region(G.bx, G.by, G.bw, G.bh, {fall:sn, n:10, sc:.8, round:16});
      C.softRect(c, G.bx - 4, G.by - 1, G.bw + 8, G.bh + 10, 20, .30); C.claySlab(c, G.bx - 6, G.by - 6, G.bw + 12, G.bh + 12, 20, win ? '#c9d3e2' : '#b98a5c', {lift:0, k:.6}); c.save(); C.rrect(c, G.bx, G.by, G.bw, G.bh, 15); c.clip(); c.fillStyle = win ? '#e6edf4' : '#86b771'; c.fillRect(G.bx, G.by, G.bw, G.bh); var pt = A.pattern(c, win ? 'pl_snow' : 'tx_grass', win ? 260 : 190); if(pt){ c.fillStyle = pt; c.fillRect(G.bx, G.by, G.bw, G.bh); }
      L.cars.forEach(function(q){ var a = xy(q.k), b = xy(q.gk); stub(c, a.x, a.y, (q.d + 2) % 4, u, win); stub(c, b.x, b.y, q.gd, u, win); });

      L.cars.forEach(function(q, i){ var a = xy(q.k), sx = a.x - DX[q.d]*u*.80, sy = a.y - DY[q.d]*u*.80, px = -DY[q.d], py = DX[q.d]; prop(c, 'st_light', sx + px*u*.37, sy + py*u*.37 + u*.20, u*.58); if(!i) prop(c, 'st_sign', sx - px*u*.40, sy - py*u*.40 + u*.18, u*.40); });

      var x0 = G.ox - u*.5, y0 = G.oy - u*.5, w = L.W*u, h = L.H*u; C.claySlab(c, x0 - u*.035, y0 - u*.035, w + u*.07, h + u*.07, u*.16, win ? '#9fb0c6' : '#8a6a4c', {lift:0, k:.5}); c.save(); C.rrect(c, x0 - u*.02, y0 - u*.02, w + u*.04, h + u*.04, u*.15); c.clip(); g = c.createLinearGradient(0, y0, 0, y0 + u*.3); g.addColorStop(0, 'rgba(40,20,20,.42)'); g.addColorStop(1, 'rgba(40,20,20,0)'); c.fillStyle = g; c.fillRect(x0 - 4, y0 - 4, w + 8, u*.34); c.restore();

      var ports = {}, T = [], j; L.cars.forEach(function(q){ ports[q.k + '_' + (q.d + 2) % 4] = 1; ports[q.gk + '_' + q.gd] = 1; }); for(j = 0; j < L.W; j++){ if(!ports[j + '_0']) T.push([G.ox + j*u, G.oy - u*.60, .30]); if(!ports[(L.H - 1)*L.W + j + '_2']) T.push([G.ox + j*u, G.oy + (L.H - 1)*u + u*1.02, .40]); } for(j = 0; j < L.H; j++){ if(!ports[j*L.W + '_3']) T.push([G.ox - u*.79, G.oy + j*u + u*.18, .36]); if(!ports[j*L.W + L.W - 1 + '_1']) T.push([G.ox + (L.W - 1)*u + u*.79, G.oy + j*u + u*.18, .36]); }
      T.sort(function(a, b){ return a[1] - b[1]; }).forEach(function(z, q){ if(look[(q*3 + 17) % 120] < .30) return; tree(c, z[0] + (look[(q*5) % 120] - .5)*u*.2, z[1], u*z[2], win, sn); });
      c.restore(); C.clayRim(c, G.bx, G.by, G.bw, G.bh, 15, win ? '#ffffff' : '#fff1d6', 3);
      C.boardFrame(c, G.bx - 7, G.by - 7, G.bw + 14, G.bh + 14, 15);
    }


    function say(k, key){ var p = xy(k); S.floats = [{x:p.x, y:p.y - G.u*.3, t:0, txt:C.t(key)}]; }
    function turn(k, free){
      if(S.over || k == null) return false; var p = L.P[k];
      if(p.t === 'g' || p.t === 'w' || p.t === 'x' || p.bolt){ S.shake[k] = 0; say(k, p.bolt ? 'rdBolt' : p.t === 'w' ? 'rdWorks' : p.t === 'x' ? 'rdBridge' : 'rdGarden'); C.sfx.bumpTone(); C.haptic(8); return false; }
      if(ROLL && locked(k)){ S.shake[k] = 0; say(k, 'rdOnIt'); C.sfx.bumpTone(); C.haptic(8); return false; }
      S.from = S.from == null ? S.time : S.from; S.wait = false;
      if(S.snow[k]){ delete S.snow[k]; S.melt[k] = 0; if(!free) S.moves++; sound('scrape', .5, 1.25, C.sfx.tap); C.haptic(12); var q = xy(k); C.fx.burst(q.x, q.y, 7, 'mix'); think(); api.refresh(); return true; }
      if(!free) S.moves++; [k].concat(p.tie != null ? [p.tie] : []).forEach(function(z){ S.rot[z] = (S.rot[z] + 1) % 4; S.spin[z] = 0; }); sound('turn', .55, 1 + .06*(S.moves % 3), C.sfx.tap); C.haptic(10); S.hint = null; think(); api.refresh(); return true; }

    var TILE_T = ROLL ? Math.max(1.5, (L.need*Math.max(1.25, 2.25 - n*.018) + 6)/L.cars[0].path.length) : 0, NOSE = .24;
    function locked(k){ var O = lines[0], w = routes[0] && routes[0].way; if(!O || !w) return false; for(var m = 0; m < w.length; m++) if(w[m].k === k) return O.edge[m] < S.s + G.u*NOSE; return false; }
    function rightTo(){ var w = routes[0].way, P0 = L.cars[0].path, m = 0; while(m < w.length && m < P0.length && w[m].k === P0[m].k && w[m].b === P0[m].b) m++; return m; }
    function lose1(){ if(S.honks < 2) S.fell = 0; S.honks++; }
    function roll(dt){
      if(S.ease > 0){ S.ease -= dt; dt *= .4; }
      var O = lines[0], u = G.u, w = routes[0], ok = w.ok, end = ok ? O.len : Math.max(0, O.len - u*NOSE), v = u/TILE_T, all = !COINS || (S.near || []).length + S.gotN >= COINS.length; if(S.fell != null) S.fell += dt;
      if(S.from == null){ if(S.time > 7) S.from = S.time; else return; } if(S.time - S.from < 1.1) return; if(!S.off){ S.off = 1; C.sfx.go(); C.haptic([12, 40, 12]); }
      if(S.back != null){ S.s = Math.max(S.back, S.s - dt*v*2.6); if(S.s <= S.back){ S.back = null; S.stay = S.wrong; } return; }
      if(S.stay != null){ var z0 = w.way[S.stay[0]]; if(z0 && z0.k === S.stay[1] && z0.b === S.stay[2]) return; S.stay = null; S.halt = null; }
      if(ok && S.lit[0] >= O.len && all){ v *= 3.2; S.over = true; }
      if(S.s < end - .5){ S.s = Math.min(end, S.s + dt*v); if(S.s < end - .5){ S.halt = null; } }
      if(!ok && S.s >= end - .5){ if(S.halt == null){ S.halt = 0; S.told = false; } S.halt += dt;
        if(S.halt > .35 && !S.told){ S.told = true; lose1(); var p = at(O, S.s); S.floats = [{x:p.x, y:p.y - u*.40, t:0, txt:C.t('rdHonk')}]; sound('horn1', .5, 1.12, C.sfx.bumpTone); C.haptic([18, 50, 18]); api.refresh(); }
        if(S.halt > 1.25){ var m = rightTo(); if(m < w.way.length){ S.back = Math.max(0, O.edge[m] - u*(NOSE + .02)); S.wrong = [m, w.way[m].k, w.way[m].b]; if(S.back >= S.s) S.back = null; else sound('ui_whoosh', .3, .8); } } }
      pick(at(O, S.s)); var st = L.cars[0].stop; if(st != null && S.arr['s' + st] == null){ var q = xy(st), p2 = at(O, S.s); if(Math.hypot(q.x - p2.x, q.y - p2.y) < u*.34){ S.arr['s' + st] = 0; sound('happy', .5, 1.1, C.sfx.coin); C.fx.burst(p2.x, p2.y - u*.2, 5, 'stars'); } }
      if(ok && S.s >= O.len - .5){ S.over = true; home(0); }
    }
    function pick(p){ if(COINS) COINS.forEach(function(k){ if(S.got[k] != null) return; var q = xy(k); if(Math.hypot(q.x - p.x, q.y - p.y) < G.u*.32){ S.got[k] = 0; S.gotN++; C.sfx.coin(); C.haptic(14); C.fx.burst(q.x, q.y, 7, 'stars'); } }); }

    function home(j){ if(S.arr['c' + j] != null) return; S.arr['c' + j] = 0; S.pop['g' + j] = 0; C.sfx.coin(); sound('doorbell', .38, 1 + j*.06); C.haptic(18); var g = goal(L.cars[j]); C.fx.burst(g.x, g.y, 9, 'mix'); }
    function starsNow(){ var a = ROLL ? Math.max(1, 3 - S.honks) : 3, b = COINS ? Math.max(1, S.gotN) : 3; return Math.min(a, b); }
    function next(){
      for(var j = 0; j < L.cars.length; j++){ if(S.ok[j]) continue; var w = L.cars[j].path; for(var m = 0; m < w.length; m++){ var k = w[m].k, p = L.P[k]; if(S.snow[k] || !R.same(p, S.rot[k], L.sol[k])) return k; } } return null; }
    function dur(O){ return first ? Math.max(2.4, O.len/(G.u*1.5)) : Math.max(1.5, Math.min(4.4, O.len/(G.u*2.0))); }
    function ease(v){ v = Math.max(0, Math.min(1, v)); return v < .5 ? 2*v*v*.9 + v*.1 : 1 - (1 - v)*(1 - v)*1.8 - (1 - v)*.1; }
    function update(dt){
      S.time += dt; ['spin', 'shake', 'melt', 'pop', 'arr', 'got'].forEach(function(a){ for(var k in S[a]) S[a][k] += dt; }); for(var f = S.floats.length - 1; f >= 0; f--){ S.floats[f].t += dt; if(S.floats[f].t > 1.4) S.floats.splice(f, 1); } if(S.hint && (S.hint.t -= dt) <= 0) S.hint = null; if(!G) return;
      var full = true; lines.forEach(function(O, j){ var a = S.lit[j], b = Math.min(O.len, a + dt*G.u*9); if(b > a){ var ta = Math.floor((a - G.u*.36)/G.u), tb = Math.floor((b - G.u*.36)/G.u); if(tb > ta && S.time > .5) sound('clay_pick', .30, Math.min(1.9, .9 + tb*.07)); S.lit[j] = b; }
        if(b < O.len) full = false; else if(S.ok[j] && S.pop['h' + j] == null){ S.pop['h' + j] = 0; C.sfx.star(Math.min(2, S.ok.filter(Boolean).length - 1)); C.haptic(16); var g = goal(L.cars[j]); C.fx.burst(g.x, g.y, 7, 'stars'); } if(!S.ok[j]) delete S.pop['h' + j]; });
      if(ROLL){ if(!S.won) roll(dt); }
      else if(COINS && S.go < 0 && !S.over && full && S.ok[0] && S.near.length < COINS.length && !S.leave){
        if(!S.wait){ S.wait = true; S.waitT = 0; S.more = COINS.length - S.near.length; } S.waitT += dt; if(window.Limit && Limit.active() && Limit.left() === 0) S.leave = 1;
      }
      else if(S.go < 0 && full && S.ok.length && S.ok.every(Boolean)){ S.over = true; S.wait = false; S.hold += dt; if(S.hold > .42){ S.go = 0; api.refresh(); } }
      if(S.go >= 0 && !S.won){
        if(S.go === 0){ C.sfx.go(); C.haptic([12, 40, 12]); } S.go += dt; var all = true;
        lines.forEach(function(O, j){ var v = (S.go - j*.28)/dur(O), p = at(O, O.len*ease(v)), st = L.cars[j].stop; if(st != null && S.arr['s' + st] == null){ var q = xy(st); if(Math.hypot(q.x - p.x, q.y - p.y) < G.u*.34){ S.arr['s' + st] = 0; sound('happy', .5, 1.1, C.sfx.coin); C.fx.burst(p.x, p.y - G.u*.2, 5, 'stars'); } }
          pick(p); if(v >= 1) home(j); else all = false; });
        if(all && first && !S.thx){ S.thx = 1; var gh = goal(L.cars[0]); S.floats.push({x:G.W/2, y:gh.y + G.u*.62, t:-.5, txt:C.t('cnThanks')}); }
        if(all) finish();
      } else if(ROLL && !S.won && S.arr.c0 != null) finish();
    }
    function finish(){
      if(S.arr['c' + (L.cars.length - 1)] < (S.skip ? .3 : 2.1)) return;
      S.won = true; var best = ROLL || COINS ? starsNow() : first || S.moves <= L.need + 2 ? 3 : S.moves <= L.need*1.5 + 3 ? 2 : 1, pay = 10 + (best === 3 ? 10 : 0) + S.gotN*2; if(api.coins) api.coins(pay, true); inst.status = 'won'; inst.result = {stars:best, coins:pay}; api.refresh(); }
    function driveAt(){ var q = L.cars[0], p = xy(q.k); return {x:C.clamp(p.x - DX[q.d]*G.u*.86, 60, G.W - 60), y:p.y - DY[q.d]*G.u*.86}; }
    function hit(x, y){ var a = Math.round((x - G.ox)/G.u), b = Math.round((y - G.oy)/G.u); return a >= 0 && b >= 0 && a < L.W && b < L.H ? b*L.W + a : null; }

    var WISH = 2.8, MIXED = 5.0;
    function step(){ return S.tut !== 1 || S.over ? 0 : S.time < WISH ? 1 : S.time < MIXED ? 2 : 3; }
    function pointer(type, x, y){ if(type !== 'down') return; S.quiet = S.time; if(S.arr['c' + (L.cars.length - 1)] > .5) S.skip = 1; if(S.over) return; var q = step(), k = hit(x, y);
      if(S.wait){ var dv = driveAt(); if(Math.abs(x - dv.x) < 74 && y > dv.y - G.u*.95 && y < dv.y + G.u*.45 && k == null){ S.leave = 1; S.wait = false; C.sfx.tap(); return; } }
      if(q && q < 3){ S.time = q === 1 ? WISH : MIXED; return; }
      if(q === 3){ var w = next(); if(k !== w){ var p = xy(w); S.floats = [{x:p.x, y:p.y - G.u*.42, t:0, txt:C.t('cnHere')}]; C.sfx.tap(); C.haptic(6); return; } S.tut = 2; }
      turn(k); }
    function bubble(c, txt, cx, y, a, up){
      var w0, h0 = 46, x, y0; if(a <= 0) return; c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.font = '800 18px "Poppins Text", sans-serif'; w0 = c.measureText(txt).width + 36; x = C.clamp(cx - w0/2, 14, G.W - 14 - w0); y0 = up ? y - h0 - 9 : y + 9;
      if(!C.clayPlate(c, x, y0, w0, h0, {x:C.clamp(cx, x + 26, x + w0 - 26), up:up})){ C.softRect(c, x + 2, y0 + 5, w0 - 4, h0, 18, .4); C.claySlab(c, x, y0, w0, h0, 18, '#fff6e2', {lift:0, k:.7}); } c.fillStyle = C.plateInk ? C.plateInk() : '#4a3428'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w0/2, y0 + h0/2 + 1); c.restore(); }
    var veil = null;
    function lesson(c){
      var q = step(); if(!q) return; var u = G.u, t = S.time, car = L.cars[0], g = goal(car), a0 = xy(car.k), cx = a0.x - DX[car.d]*u*.86, cy = a0.y - DY[car.d]*u*.86, w = L.way.filter(function(k){ return !R.same(L.P[k], S.rot[k], L.sol[k]); }).map(xy), H = q === 1 ? [[cx, cy, .44], [g.x, g.y, .50]] : q === 2 ? w.map(function(p){ return [p.x, p.y, .60]; }) : [[w[0].x, w[0].y, .62], [g.x, g.y, .46], [cx, cy, .36]], key = q + '|' + G.W + '|' + G.H + '|' + u;
      if(!veil || veil.key !== key){ var v = document.createElement('canvas'), x = v.getContext('2d'), z = .5; v.width = Math.ceil(G.W*z); v.height = Math.ceil(G.H*z); x.scale(z, z); x.fillStyle = 'rgba(38,26,58,.58)'; x.fillRect(0, 0, G.W, G.H); x.globalCompositeOperation = 'destination-out'; H.forEach(function(o){ var r = o[2]*u, gr = x.createRadialGradient(o[0], o[1], r*.72, o[0], o[1], r*1.25); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(o[0], o[1], r*1.25, 0, 6.29); x.fill(); }); veil = {key:key, v:v, was:veil && veil.v, t:t}; }
      var f = Math.min(1, (t - veil.t)*3.2), in0 = Math.min(1, t*2.2); c.save(); if(veil.was && f < 1){ c.globalAlpha = in0*(1 - f); c.drawImage(veil.was, 0, 0, G.W, G.H); } c.globalAlpha = in0*(veil.was ? f : 1); c.drawImage(veil.v, 0, 0, G.W, G.H); c.restore();
      if(q === 1){ if(C.clayRing) C.clayRing(c, g.x, g.y, u*(.38 + .02*Math.sin(t*5)), '#ffb52e', Math.min(1, t*2), .4); bubble(c, C.t('cnWish'), cx, cy - u*.30, Math.min((t - .35)*4, (WISH - t)*5), true); }
      if(q === 2){ w.forEach(function(p, j){ if(C.clayRing) C.clayRing(c, p.x, p.y, u*(.46 + .015*Math.sin(t*6 + j)), '#ff7a59', Math.min(1, (t - WISH)*4 - j*.5), .4); }); bubble(c, C.t('rdMixed'), G.W/2, G.oy + (L.H - 1)*u + u*.42, Math.min((t - WISH - .1)*4, (MIXED - t)*5), false); } }


    function trace(c, O, s0, s1){ var s, e, on = false; c.beginPath(); for(s = s0; s <= s1; s += G.u*.05){ if(O.hide.length && dark(O, s) < .5){ on = false; continue; } e = at(O, s); if(on) c.lineTo(e.x, e.y); else { c.moveTo(e.x, e.y); on = true; } } if(!O.hide.length || dark(O, s1) >= .5){ e = at(O, s1); if(on) c.lineTo(e.x, e.y); } }

    function roll3(c, O, s0, s1, col){
      var im = C.tintArt && img('mt_roll') && img('mt_roll').naturalWidth ? C.tintArt('mt_roll', col) : null; if(!im || !im.width) return false;
      var u = G.u, RH = im.height, th = u*.150, sc = th/(RH*.865), hh = RH*sc, u0 = 66, U = im.width - u0*2, uu = 0, m = 0, q, first = null, last = null;
      function lit(a){ return Math.max(0, Math.min(1, .5 + 1.25*(-.5*Math.sin(a) + .86*Math.cos(a)))); }
      function put(x, y, a, len, su, sw, mir, al, turn, o){ c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a); c.scale(mir ? -1 : 1, turn ? -1 : 1); c.drawImage(im, su, 0, sw, RH, -len/2 - o, -hh/2, len + o*2, hh); c.restore(); }
      for(q = 1; q < O.length; q++){
        var A0 = O[q - 1], B0 = O[q], sa = Math.max(s0, A0.s), sb = Math.min(s1, B0.s); if(sb - sa < .01 || B0.s - A0.s < .01) continue; if(O.hide.some(function(h){ return (sa + sb)/2 > h[0] && (sa + sb)/2 < h[1]; })) continue;
        var ang = Math.atan2(B0.y - A0.y, B0.x - A0.x), parts = Math.max(1, Math.ceil((sb - sa)/(u*.5))), i;
        for(i = 0; i < parts; i++){ var a1 = sa + (sb - sa)*i/parts, b1 = sa + (sb - sa)*(i + 1)/parts, t = ((a1 + b1)/2 - A0.s)/(B0.s - A0.s), x = A0.x + (B0.x - A0.x)*t, y = A0.y + (B0.y - A0.y)*t, len = b1 - a1, k = len/sc; if(uu + k > U){ m++; uu = 0; }
          var su = u0 + (m % 2 ? U - uu - k : uu), w = lit(ang), ov = B0.s - A0.s < u*.2 ? len*.24 + .4 : .4; if(w < 1) put(x, y, ang, len, su, k, m % 2, 1, true, ov); if(w > 0) put(x, y, ang, len, su, k, m % 2, w, false, ov); uu += k;
          if(!first) first = {x:x - Math.cos(ang)*len/2, y:y - Math.sin(ang)*len/2, a:ang}; last = {x:x + Math.cos(ang)*len/2, y:y + Math.sin(ang)*len/2, a:ang}; } }
      [[first, -1], [last, 1]].forEach(function(e){ var p = e[0], o = e[1]; if(!p) return; var el = u0*sc; put(p.x + Math.cos(p.a)*o*el/2, p.y + Math.sin(p.a)*o*el/2, p.a, el, o > 0 ? im.width - u0 : 0, u0, false, 1, lit(p.a) < .5, .4); });
      return true; }
    function ribbon(c, O, j){
      var u = G.u, a = Math.max(u*.34, ROLL ? S.s + u*.16 : 0), b = S.lit[j], col = C.COLORS[KOL[j]].c, ok = S.ok[j] && b >= O.len, e; if(b <= a + 1) return;
      c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,186,56,.17)'; c.lineWidth = u*.25; trace(c, O, a, b); c.stroke(); c.strokeStyle = 'rgba(255,216,120,.24)'; c.lineWidth = u*.12; trace(c, O, a, b); c.stroke(); c.restore();
      (O.dash || []).forEach(function(d){ if(d.s < a || d.s > b) return; if(O.hide.length && dark(O, d.s) < .7) return; var f = Math.min(1, (b - d.s)/(u*.22)), w = C.save.calm ? 1 : 1 + .09*Math.sin(S.time*3.6 - d.s/u*1.7); c.save(); c.translate(d.x, d.y); c.scale(f*w, f*w); mark(c, 0, 0, d.a, u, true); c.restore(); });
      if(L.cars.length > 1){ var gap = u*.68, off = (S.time*u*.5) % gap, s, pp = A.pearl(KOL[j]), z = u*.095; if(pp) for(s = a + off; s < b - u*.06; s += gap){ if(O.hide.length && dark(O, s) < .7) continue; e = at(O, s); c.drawImage(pp, e.x - z/2, e.y - z/2, z, z); } }
      if(!ok && S.go < 0){ e = at(O, b); var pu = .5 + .5*Math.sin(S.time*5 + j); if(C.clayRing) C.clayRing(c, e.x, e.y, u*(.10 + .035*pu), '#fff8ea', .9, 0); C.clayBall(c, e.x, e.y, u*.062, col); } }
    function rope(c){ if(!L.tie) return; var a = xy(L.tie[0]), b = xy(L.tie[1]), u = G.u, d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x)/d, uy = (b.y - a.y)/d, sw = Math.sin(S.time*1.6)*u*.03, x0 = a.x + ux*u*.36, y0 = a.y + uy*u*.36, x1 = b.x - ux*u*.36, y1 = b.y - uy*u*.36, mx = (a.x + b.x)/2 - uy*u*.20 + sw, my = (a.y + b.y)/2 + ux*u*.20 + u*.05, go = function(w, col, da){ c.lineWidth = w; c.strokeStyle = col; c.setLineDash(da || []); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); };
      c.save(); c.lineCap = 'round'; c.shadowColor = 'rgba(40,24,20,.45)'; c.shadowBlur = u*.06; c.shadowOffsetY = u*.05; go(u*.075, '#fff3dc'); c.shadowColor = 'transparent'; c.lineCap = 'butt'; go(u*.075, '#f0812f', [u*.08, u*.08]); c.restore(); [[x0, y0], [x1, y1]].forEach(function(p){ C.softShade(c, p[0] + 1, p[1] + u*.03, u*.08, u*.06, .35); C.clayBall(c, p[0], p[1], u*.062, '#f0812f'); }); }

    function spots(q, i){ var g = goal(q), u = G.u, side = q.gd % 2, x0 = G.bx + u*.22, x1 = G.bx + G.bw - u*.22, f = function(x, y){ return {x:C.clamp(x, x0, x1), y:y}; }; return side ? [f(g.x + (q.gd === 1 ? -u*.10 : u*.10), g.y + u*.66), f(g.x + (q.gd === 1 ? -u*.04 : u*.04), g.y - u*.33), f(g.x + (q.gd === 1 ? -u*.34 : u*.34), g.y + u*.50)] : [f(g.x + u*.42, g.y + u*.27), f(g.x - u*.44, g.y + u*.24), f(g.x - u*.76, g.y + u*.29)]; }
    function family(c, q, i, behind){
      var u = G.u, im = img('pal_' + FAM[i]), a = S.arr['c' + i], g = goal(q), t = S.time, Z = spots(q, i), ok = S.ok[i] && S.lit[i] >= (lines[i] || {len:1e9}).len; if(!im || u < 40) return;
      Z.forEach(function(z, m){
        if(m && a == null) return; if((z.y < g.y) !== behind) return; var small = m !== 1, h = u*(small ? .46 : .66), x = z.x, y = z.y, fr = 0, hop = 0, al = 1;
        if(a == null){ var w = (t + i*1.7) % 4.6; fr = ok ? 2 : w < 1.1 ? 1 : 0; hop = ok ? Math.abs(Math.sin(t*5.2 + i))*u*.07 : 0; }
        else { var d = m ? Math.min(1, Math.max(0, (a - m*.12)/.42)) : 1; if(m && a < m*.12) return; x = g.x + (z.x - g.x)*C.easeOutCubic(d); y = g.y + u*.16 + (z.y - g.y - u*.16)*C.easeOutCubic(d); fr = d < 1 ? 8 + Math.floor(a*9) % 2 : 2; hop = d < 1 ? 0 : Math.abs(Math.sin((a + m*.13)*(C.save.calm ? 3 : 6.4)))*u*.12; al = m ? Math.min(1, d*4) : 1; }
        c.save(); c.globalAlpha *= al; C.softShade(c, x, y, h*.26, h*.075, .32 - hop/u); c.translate(x, y - hop); if(fr >= 8 && z.x < g.x) c.scale(-1, 1); c.drawImage(im, 320*fr, 0, 320, im.naturalHeight, -h/2, -h*.97, h, h*im.naturalHeight/320); c.restore(); });
    }
    function hearts(c, q, i){
      var a = S.arr['c' + i]; if(a == null || a > 2.6) return; var g = goal(q), u = G.u, im = img('si_heart'), m; 
      for(m = 0; m < 3; m++){ var s2 = (a*.8 + m*.33) % 1, r2 = u*(.05 + .07*s2); c.save(); c.globalAlpha *= (1 - s2)*.75; C.clayBall(c, g.x + u*.13 + Math.sin(s2*4 + m)*u*.05, g.y - u*.30 - s2*u*.46, r2, '#f6f2ee'); c.restore(); }
      if(im) for(m = 0; m < 4; m++){ var h0 = a - .35 - m*.22; if(h0 < 0 || h0 > 1.3) continue; var e = h0/1.3, z = u*.20*(e < .2 ? C.easeOutBack(e/.2) : 1); c.save(); c.globalAlpha *= Math.min(1, (1 - e)*2.4); c.translate(C.clamp(g.x + (m % 2 ? 1 : -1)*u*(.18 + .10*m) + Math.sin(h0*4 + m)*u*.06, z, G.W - z), g.y - u*.20 - e*u*.75); c.rotate(Math.sin(h0*5 + m)*.18); c.drawImage(im, -z/2, -z/2, z, z*im.naturalHeight/im.naturalWidth); c.restore(); }
    }

    function marks(c){
      var y = G.ty - 30, i, x0 = G.W/2 + 62; if(COINS){ var im = img('icon_coin'); for(i = 0; i < 3 && im; i++){ var has = i < S.gotN, on = !has && i < S.gotN + (S.near || []).filter(function(k){ return S.got[k] == null; }).length, z = 24*(on ? 1 + .08*Math.sin(S.time*6 + i) : 1); c.save(); c.globalAlpha *= has ? 1 : on ? .85 : .28; C.softShade(c, x0 + i*27, y + 12, 9, 3, .3); c.drawImage(im, x0 + i*27 - z/2, y - z/2, z, z*im.naturalHeight/im.naturalWidth); c.restore(); } }
      if(ROLL){ var x1 = COINS ? G.W/2 - 62 - 2*27 : x0; for(i = 0; i < 3; i++){ var lit = i < Math.max(1, 3 - S.honks), fl = i === Math.max(1, 3 - S.honks) && S.fell != null && S.fell < .6 ? S.fell/.6 : 1; C.clayStar(c, x1 + i*27, y, 11, lit); if(fl < 1){ c.save(); c.globalAlpha *= 1 - fl; C.clayStar(c, x1 + i*27 + fl*5, y + fl*fl*34, 11*(1 - .3*fl), true); c.restore(); } } } }
    function driveBubble(c){ var p = driveAt(), t = S.time; bubble(c, C.t(S.more === 1 ? 'rdMore1' : 'rdMoreN').replace('{n}', S.more), G.W/2, G.ty - 72, Math.min(1, S.waitT*3), true); bubble(c, C.t('rdDrive'), p.x, p.y - G.u*.26 - Math.abs(Math.sin(t*4))*3, Math.min(1, S.waitT*4), true); }
    function draw(c){
      var u = G.u, t = S.time, k, j;
      for(k = 0; k < N; k++){
        if(S.spin[k] != null && S.spin[k] < .26) continue; piece(c, k); } for(k = 0; k < N; k++) if(S.spin[k] != null && S.spin[k] < .26) piece(c, k);
      lines.forEach(function(O, q){ ribbon(c, O, q); });
      for(k = 0; k < N; k++) if(L.P[k].t === 'x') over(c, k);
      if(COINS) COINS.forEach(function(q, m){ var g0 = S.got[q]; if(g0 != null && g0 > .5) return; if(S.snow[q]) return; var p = xy(q), on = (S.near || []).indexOf(q) >= 0, im = img('icon_coin'), z = u*(.31 + (on ? .035*Math.sin(t*6 + m) : 0)), hop = on ? Math.abs(Math.sin(t*4.2 + m*.7))*u*.07 : Math.sin(t*2 + m)*u*.012, f = g0 != null ? g0/.5 : 0; if(!im) return;
        C.softShade(c, p.x, p.y + z*.52, z*.46, z*.16, .42*(1 - f)); c.save(); c.globalAlpha *= 1 - f*f; c.translate(p.x, p.y - hop - f*u*.5); c.scale((C.save.calm ? 1 : .74 + .26*Math.abs(Math.cos(t*1.7 + m*1.1)))*(1 + f*.3), 1 + f*.3); c.drawImage(im, -z/2, -z/2, z, z*im.naturalHeight/im.naturalWidth); c.restore(); });
      rope(c); for(k = 0; k < N; k++) if(S.snow[k] || (S.melt[k] != null && S.melt[k] < .45)){ var ps = xy(k); snowOn(c, ps.x, ps.y, u, S.snow[k] ? 0 : S.melt[k]/.45, k); }
      if(S.hint){ var hp = xy(S.hint.k); if(C.clayRing) C.clayRing(c, hp.x, hp.y, u*(.44 + .02*Math.sin(t*6)), '#ffb52e', 1, .4); }
      L.cars.forEach(function(q, i){ family(c, q, i, true); });
      L.cars.forEach(function(q, i){
        var g = goal(q), ok = S.ok[i] && S.lit[i] >= (lines[i] || {len:1e9}).len, po = S.pop['g' + i] != null ? S.pop['g' + i] : S.pop['h' + i], s = po != null && po < .45 ? 1 + .20*Math.sin(po/.45*PI) : ok ? 1 + .025*Math.sin(t*5) : 1, hp2 = A.housePic(KOL[i]); var ar = S.arr['c' + i], wel = ar != null ? Math.min(1, ar*3)*(.92 + .08*Math.sin(t*4)) : 0; homeGlow(c, g, u, Math.max(wel*.78, ok || S.go >= 0 ? .34 : C.night ? .22 : 0));
        if(hp2){ var hh = u*.56*s, hw = hh*hp2.width/hp2.height; C.softShade(c, g.x + 2, g.y + hh*.44, hw*.50, hh*.15, .42); c.drawImage(C.night ? homeNight(hp2, KOL[i]) : hp2, g.x - hw/2, g.y - hh*.52, hw, hh); homeLight(c, g.x - hw/2, g.y - hh*.52, hw, hh, Math.max(wel, C.night ? .8 : 0)); if(C.save.symbols) C.symbolMark(c, C.COLORS[KOL[i]].shape, g.x, g.y + hh*.02, u*.07); } });
      L.cars.forEach(function(q, i){ family(c, q, i, false); });
      Object.keys(stops).forEach(function(z){ var st = stops[z], p = xy(+z), got = S.arr['s' + z], im = img('pal_' + st.who); if(got != null && got > .5) return; var jj = got != null ? got/.5 : 0, q = u*.30, x = p.x + u*.27, y = p.y + u*.40, hh = u*.62*(1 - jj*.75), dd = A.disc(KOL[st.i]), on = routes[st.i] && routes[st.i].got; C.softShade(c, x, y, q*.55, q*.22, .26); if(dd && !jj) c.drawImage(dd, x - q/2, y - q*.32, q, q*.62); if(im) c.drawImage(im, 320*(jj ? 2 : on ? 3 : (t + st.i) % 3 < 1.6 ? 1 : 0), 0, 320, im.naturalHeight, x - hh/2, y + u*.02 - hh - Math.sin(jj*PI)*u*.3 - (on ? Math.abs(Math.sin(t*5))*u*.05 : 0), hh, hh); });
      var decks = []; for(k = 0; k < N; k++) if(L.P[k].t === 'x'){ var pd = xy(k); decks.push([pd.x - u*.47, pd.y - u*.245, u*.94, u*.49]); }
      L.cars.forEach(function(q, i){ var O = lines[i], s = 0; if(!O) return; if(ROLL) s = S.s; else if(S.go >= 0) s = O.len*ease((S.go - i*.28)/dur(O)); var p = at(O, s), a = s > 0 ? p.a : q.d*PI/2, w = u*.235, h = w*297/158, im = A.carPic(KOL[i]), wob = S.go < 0 || ROLL ? Math.sin(t*(ROLL ? 26 : 9) + i)*u*(ROLL && S.halt != null ? .010 : .0022) : 0, end = S.arr['c' + i], sc = end != null ? Math.max(0, 1 - Math.max(0, end - .15)/.25) : 1, dk = O.hide.length ? Math.max(0, Math.min(1, dark(O, s))) : 1, joy = S.ok[i] && !ROLL && S.go < 0 && S.lit[i] >= O.len ? Math.abs(Math.sin(t*9))*u*.03 : 0; if(sc*dk <= .02) return;
        c.save(); if(decks.length && Math.abs(Math.sin(a)) < .5){ c.beginPath(); c.rect(0, 0, G.W, G.H); decks.forEach(function(z){ c.rect(z[0], z[1], z[2], z[3]); }); c.clip('evenodd'); } c.translate(p.x + wob, p.y - joy); c.rotate(a); c.scale(sc*dk, sc*dk); C.softRect(c, -w*.42 + 2, -h*.46 + 3, w*.84, h*.94, w*.3, .34); if(im) c.drawImage(im, -w/2, -h/2, w, h); if(C.save.symbols){ c.rotate(-a); C.symbolMark(c, C.COLORS[KOL[i]].shape, 0, 0, w*.2); } c.restore(); });
      L.cars.forEach(function(q, i){ hearts(c, q, i); });
      if(ROLL || COINS) marks(c); if(S.wait) driveBubble(c);

      var nm = S.go >= 0 || S.hold > 0 || S.arr.c0 != null || (ROLL && S.ok[0]) ? 'tc_cheer_m' : ROLL && S.halt != null ? 'tc_amazed' : (t % 7) < 2.4 ? 'tc_wave1' : (t % 4.1) < .14 ? 'tc_rest_b' : 'tc_rest', tx = G.W/2, th = 66; C.softShade(c, tx + 2, G.ty - 3, 28, 9, .32); if(!C.ticoneLoop(c, nm, tx, G.ty, th, t, null)){ var ti = img(nm); if(ti) c.drawImage(ti, tx - th*ti.naturalWidth/ti.naturalHeight/2, G.ty - th, th*ti.naturalWidth/ti.naturalHeight, th); }
      if(S.tut === 1) lesson(c);
      S.floats.forEach(function(f){ if(f.t < 0) return; c.globalAlpha = Math.min(1, (1.4 - f.t)*2.6); C.popText(c, f.txt, C.clamp(f.x, 110, G.W - 110), f.y - f.t*20, 17, {maxW:G.W - 40}); c.globalAlpha = 1; });
    }
    function over(c, k){
      var p = xy(k), u = G.u, cv = tileCv(k, 0), d = u*.47, h = u*.245, z = cv.width/cv.css; c.save(); c.beginPath(); c.rect(p.x - d, p.y - h, d*2, h*2); c.clip(); c.drawImage(cv, p.x - cv.css/2, p.y - cv.css/2, cv.css, cv.css); lines.forEach(function(O, j){ if(routes[j].way.some(function(q){ return q.k === k && q.a % 2; })) ribbon(c, O, j); }); c.restore(); }
    function piece(c, k){ var p = xy(k), sp = S.spin[k], sh = S.shake[k], cv = tileCv(k, S.rot[k]), a = 0, s = 1, dx = 0; if(sp != null && sp < .26){ var f = sp/.26; a = -(1 - C.easeOutBack(f))*PI/2; s = 1 + .07*Math.sin(f*PI); } if(sh != null && sh < .35) dx = Math.sin(sh*46)*(1 - sh/.35)*G.u*.035;
      if(!a && s === 1 && !dx){ c.drawImage(cv, p.x - cv.css/2, p.y - cv.css/2, cv.css, cv.css); return; } c.save(); c.translate(p.x + dx, p.y); c.rotate(a); c.scale(s, s); c.drawImage(cv, -cv.css/2, -cv.css/2, cv.css, cv.css); c.restore(); }

    inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.down = function(){}; inst.pointer = pointer; inst.artLate = function(){ TILE = {}; };
    inst.booster = function(id){ if(id !== 'hint' || S.over) return false; var k = next(); if(ROLL && k != null && locked(k)){ say(k, 'rdOnIt'); return false; } if(k == null || !api.spend(C.COST.hint)) return false; var g = 0; delete S.snow[k]; while(!R.same(L.P[k], S.rot[k], L.sol[k]) && g++ < 4) turn(k, true); S.hint = {k:k, t:1.6}; var p = xy(k); C.fx.burst(p.x, p.y, 8, 'stars'); C.sfx.lift(); think(); api.refresh(); return true; };
    inst.boosterState = function(){ return {disabled:S.over, on:!!S.hint, cost:C.COST.hint}; };
    inst.hud = function(){ return {main:S.ok.filter(Boolean).length + '/' + L.cars.length, sub:C.t('rdHome')}; };
    inst.progress = function(){ if(S.go >= 0) return 1; var all = 0, good = 0; L.way.forEach(function(k){ all++; if(R.same(L.P[k], S.rot[k], L.sol[k]) && !S.snow[k]) good++; }); return Math.min(.96, S.ok.filter(Boolean).length/L.cars.length*.7 + .3*good/all); };
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return ROLL ? 0 : COINS ? Math.round(L.need*1.35) + 3 : L.need; }; inst.limWide = [1.95, 1.45]; inst.busy = function(){ return S.over; };
    inst.more = function(ask){ if(!ROLL || S.over) return false; if(!ask) S.ease = 20; return true; };
    inst.state = S; inst.__level = L; inst.__roll = function(){ return ROLL ? {t:TILE_T, honks:S.honks, s:S.s, line:lines[0] && lines[0].len, back:S.back} : null; }; inst.__street = STREET.id; inst.__home = home; inst.__cell = xy; inst.__w = function(){ return G.W; }; inst.__turn = turn; inst.__next = next; inst.focus = function(){ return null; }; inst.nextMove = function(){ var k = next(); return k == null ? null : [{k:k}]; }; inst.where = function(m){ return xy((m[0] || m).k); };
    inst.spot = function(id){ var u = G.u, f = function(t){ return function(k){ var p = xy(k); return {x:p.x, y:p.y, r:u*.52}; }; }(), all = []; L.P.forEach(function(p, k){ if(id === 'rd_works' ? p.t === 'w' : id === 'rd_bolt' ? p.bolt : id === 'rd_bridge' ? p.t === 'x' : id === 'rd_tie' ? p.tie != null : id === 'rd_one' ? p.one != null : id === 'rd_snow' ? S.snow[k] : id === 'rd_tunnel' ? p.t === 't' : id === 'rd_stop' ? stops[k] : id === 'rd_coins' ? COINS && COINS.indexOf(k) >= 0 : false) all.push(k); });
      if(id === 'rd_first' || id === 'rd_roll' || id === 'rd_two' || id === 'rd_three' || id === 'about'){ var a = []; L.cars.forEach(function(q){ var p = xy(q.k), g = goal(q); a.push({x:p.x - DX[q.d]*u*.86, y:p.y - DY[q.d]*u*.86, r:u*.40}, {x:g.x, y:g.y, r:u*.42}); }); if(id === 'rd_first'){ var k = next(); if(k != null) a.push(f(k)); } return a; } return all.length ? all.map(f) : null; };
    inst.coachNow = function(){ return !S.over && (S.tut === 1 ? step() === 3 : S.tut === 2 ? S.time - S.quiet > .9 : n <= 0 && S.time - S.quiet > 1.8); }; inst.coachMove = function(){ var k = next(); if(k == null) return null; var p = xy(k); return {kind:'tap', x:p.x, y:p.y, r:G.u*.40, by:p.y - G.u*.80, text:C.t('coRoad')}; };
    return inst;
  }
  function warm(n){ OLD.warm(); preload(); if(n != null) try { R.generate(n).cars.forEach(function(){}); } catch(e){} }
  window.Games.coneOld = OLD;
  if(ON) window.Games.cone = Object.assign({}, OLD, {warm:warm, sounds:OLD.sounds.concat(['scrape', 'clay_pick']), generate:function(n){ return R.generate(n); }, create:create});
})();
