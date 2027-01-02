


(function(){
  'use strict';
  var C = window.Core, SL = window.SignLogic;

  function create(level, n, api){
    var P = level.P, cap = level.cap;
    var S = {
      poles: SL.clone(level.poles),
      frozen: {},
      held: null,
      drag: null,
      anim: null,
      moves: 0, history: [],
      time: 0, over: false, winT: -1,
      shake: {}, done: {}, hintMove: null, hintT: 0, bounce: {}, popT: {},
      parts: [], floats: [], cap: cap
    };
    level.frozen.forEach(function(id){ S.frozen[id] = 2; });
    S.hidden = {};
    (level.hidden || []).forEach(function(id){ S.hidden[id] = 1; });

    var G = null, flakes = C.makeSnow(30);

    var FACES = level.faces && level.faces.list ? level.faces.list : null;
    function face(t){ return FACES && FACES[t] != null ? FACES[t] : t; }

    var TAGS = level.tags && (level.tags.nest != null || level.tags.short != null || level.tags.out != null || level.tags.gate != null || level.tags.some(function(t){ return t >= 0; })) ? level.tags : null;

    var NEST = TAGS && TAGS.nest != null ? {pole:TAGS.nest, k:TAGS.nestK || 1, open:false, t:0, shake:0} : null;
    if(NEST){ C.uiImg('sg_nest'); C.uiImg('sg_bird'); }

    var SHORT = TAGS && TAGS.short != null ? TAGS.short : -1, OUT = TAGS && TAGS.out != null ? TAGS.out : -1;
    var GATE = TAGS && TAGS.gate != null ? {pole:TAGS.gate, t:0, open:false, shake:0} : null;
    if(OUT >= 0) C.uiImg('sg_trailer'); if(GATE) C.uiImg('sg_barrier');
    ['sg_q', 'sg_post', 'sg_postend', C.season().banks ? 'sg_block_w' : 'sg_block'].forEach(function(n){ C.uiImg(n); });
    function gateShut(i){ return !!GATE && !GATE.open && i === GATE.pole; }
    function gateCheck(){
      if(!GATE) return; var shut = SL.gateClosed(S.poles, cap, TAGS) >= 0;
      if(!GATE.open && !shut){ GATE.open = true; GATE.t = 0; var q = G.pos[GATE.pole]; burst({x:q.x, y:q.y - G.poleH*0.3}, '#f5a05c', 12); api.toast(C.t('sgGateOpen')); C.sfx.liftTone(); if(C.haptic) C.haptic([10, 30, 10]); }
      else if(GATE.open && shut){ GATE.open = false; GATE.t = 0; }
    }
    function sayNo(i){ S.shake[i] = .3; C.sfx.bumpTone(); if(C.haptic) C.haptic(14); if(gateShut(i)){ GATE.shake = .4; api.toast(C.t('sgGateSaid')); } else if(i === OUT) api.toast(C.t('sgOutSaid')); else if(i === SHORT && S.poles[i].length >= 2) api.toast(C.t('sgShortSaid')); }
    function nestShut(i){ return !!NEST && !NEST.open && i === NEST.pole; }
    function nestLeft(){ var c = 0; for(var i = 0; i < S.poles.length; i++) if(isDone(i)) c++; return Math.max(0, NEST.k - c); }
    function nestCheck(){
      if(!NEST) return; var left = nestLeft();
      if(!NEST.open && left <= 0){ NEST.open = true; NEST.t = 0; var q = G.pos[NEST.pole]; burst({x:q.x, y:q.y - G.poleH}, '#c9d3e2', 12); api.toast(C.t('sgNestOff')); C.sfx.liftTone(); if(C.haptic) C.haptic([10, 30, 10]); }
      else if(NEST.open && left > 0){ NEST.open = false; NEST.t = 0; }
    }
    function nestSay(i){ NEST.shake = .4; S.shake[i] = .25; C.sfx.bumpTone(); if(C.haptic) C.haptic(14); var l = Math.max(1, nestLeft()); api.toast(C.t(l > 1 ? 'sgNestSaid2' : 'sgNestSaid').replace('{n}', l)); }



    var CHAIN = TAGS && TAGS.chain && TAGS.chain.some(function(v){ return v; }) ? TAGS.chain : null;
    var inst = {
      status:'play', result:null, lose:null, tip:null,
      boosters:['undo','hint'], subtitle:null, showHud:true,
      twist:(level.hidden || []).length ? 'mystery' : null
    };


    var tagSaid = !api.firstTime && ((GATE && C.newTip(inst, api, 'sg_gate', 'sgGateTip')) || (OUT >= 0 && C.newTip(inst, api, 'sg_out', 'sgOutTip')) || (SHORT >= 0 && C.newTip(inst, api, 'sg_short', 'sgShortTip')));
    if(!tagSaid) tagSaid = !!((level.frozen || []).length && !api.firstTime && C.newTip(inst, api, 'sg_frozen', 'newSgFrozen'));
    if(!tagSaid) tagSaid = !!(CHAIN && !api.firstTime && C.newTip(inst, api, 'sg_chain', 'sgChainTip'));
    if(!tagSaid) tagSaid = !!(NEST && !api.firstTime && C.newTip(inst, api, 'sg_nest', 'sgNestTip'));
    if(!tagSaid) tagSaid = !!(TAGS && !api.firstTime && C.newTip(inst, api, 'sg_tags', 'sgTagTip'));
    if(!tagSaid) (FACES || []).some(function(f){ if(f < 8 || C.save.seenTut['sg_' + f] || !C.SIGNS[f]) return false; C.save.seenTut['sg_' + f] = 1; C.persist(); if(!api.firstTime) inst.tip = C.t('sgNew') + ' ' + (C.SIGNS[f].name[C.save.lang] || C.SIGNS[f].name.en) + '.'; return true; });


    function canDrop(i, type){
      var p = S.poles[i];
      if(p.length >= SL.capOf(i, cap, TAGS) || nestShut(i) || gateShut(i) || i === OUT) return false;
      return !p.length || p[p.length-1] === type;
    }
    function isDone(i){ return SL.placed(S.poles, i, cap, TAGS); }
    function fullSet(i){ var p = S.poles[i]; if(p.length !== cap) return false; for(var j = 1; j < p.length; j++) if(p[j] !== p[0]) return false; return true; }
    function frozenAt(i){
      var p = S.poles[i];
      if(!p.length) return 0;
      return S.frozen[i + ':' + (p.length-1)] || 0;
    }
    function anyMove(){
      if(S.held) {
        for(var j = 0; j < S.poles.length; j++) if(j !== S.held.from && canDrop(j, S.held.type)) return true;
        return true;
      }
      return SL.legalMoves(S.poles, {cap:cap, tags:TAGS}).length > 0;
    }


    function layout(g){
      G = g;
      var W = G.W, H = G.H, nP = S.poles.length;
      G.top = Math.min(96, H*0.14); G.top += C.cutTop || 0;
      G.bottomPad = 48;
      G.rows = nP <= 5 ? 1 : 2;
      G.perRow = Math.ceil(nP/G.rows);
      var usableH = H - G.top - G.bottomPad;
      G.rowH = usableH/G.rows;
      G.colW = (W - 16)/G.perRow;
      G.slot = Math.min(G.colW - 8, (G.rowH - 40)/cap);
      G.pitch = Math.min(G.slot*1.42, (G.rowH - 46)/cap);
      G.signW = G.slot*0.96;
      G.poleH = G.pitch*cap;
      G.pos = [];
      for(var i = 0; i < nP; i++){
        var row = Math.floor(i/G.perRow), col = i % G.perRow;
        var inRow = Math.min(G.perRow, nP - row*G.perRow);
        var rowW = inRow*G.colW, x0 = (W - rowW)/2;
        var cx = x0 + col*G.colW + G.colW/2;

        var baseY = G.top + row*G.rowH + G.rowH/2 + G.poleH/2;
        G.pos.push({x:cx, y:baseY});
      }
    }
    function slotXY(i, idx){
      var p = G.pos[i];
      return {x:p.x, y:p.y - G.pitch*0.5 - idx*G.pitch};
    }
    function liftXY(i){
      var p = G.pos[i];
      return {x:p.x, y:p.y - G.poleH - G.slot*0.55};
    }
    function poleAt(px, py){
      for(var i = 0; i < G.pos.length; i++){
        var p = G.pos[i];
        var x0 = p.x - G.colW/2, x1 = p.x + G.colW/2;
        var y1 = p.y + 16, y0 = p.y - G.poleH - G.slot*0.95;
        if(px >= x0 && px <= x1 && py >= y0 && py <= y1) return i;
      }
      return -1;
    }

    function poleNear(px, py){
      var best = -1, bd = 1e9;
      for(var i = 0; i < G.pos.length; i++){
        var p = G.pos[i], top = p.y - G.poleH - G.slot*1.6, bot = p.y + 30;
        var dx = Math.abs(px - p.x), dy = py < top ? top - py : py > bot ? py - bot : 0;
        if(dx > G.colW*0.75 || dy > G.slot*1.2) continue;
        var d = dx + dy*1.5;
        if(d < bd){ bd = d; best = i; }
      }
      return best;
    }

    function lift(i){
      var p = S.poles[i];
      if(!p.length) return;
      if(isDone(i)){ S.shake[i] = .25; C.sfx.bumpTone(); return; }
      if(nestShut(i)){ nestSay(i); return; }
      if(gateShut(i)){ sayNo(i); return; }
      if(CHAIN && CHAIN[i] && p.length === 1){
        S.shake[i] = .34; S.boltT = .34; C.sfx.bumpTone(); if(C.haptic) C.haptic([14, 36, 14]);
        var nowT = Date.now(); if(!S.chainSaid || nowT - S.chainSaid > 1600){ S.chainSaid = nowT; api.toast(C.t('sgChainSaid')); }
        return;
      }
      var key = i + ':' + (p.length-1);
      if(S.frozen[key]){
        S.frozen[key]--;
        S.shake[i] = .3; C.sfx.bumpTone(); C.haptic(18);
        if(S.frozen[key] <= 0){ delete S.frozen[key]; burst(slotXY(i, p.length-1), '#cfe6f7', 10); if(C.snd) C.snd('ice_snap', .45); }
        else { api.toast(C.t('frozen')); if(C.snd) C.snd('squeak*', .32); }
        return;
      }
      S.held = {type:p[p.length-1], from:i, t:0};
      p.pop();
      C.sfx.liftTone(); C.haptic(6);
      S.hintMove = null;
    }
    function drop(i, at){
      var h = S.held;
      if(i === h.from){
        if(at){ goHome(at); return; }
        S.poles[i].push(h.type); S.held = null; C.sfx.dropTone();
        return;
      }
      if(!canDrop(i, h.type)){
        if(nestShut(i)) nestSay(i); else sayNo(i);
        if(at) goHome(at);
        return;
      }
      var from = at || liftXY(h.from), to = slotXY(i, S.poles[i].length);
      S.anim = {type:h.type, x:from.x, y:from.y, x0:from.x, y0:from.y, x1:to.x, y1:to.y, t:0, T:.22, to:i};
      S.history.push({from:h.from, to:i, type:h.type});
      S.held = null; S.moves++; S.tut = 0;
      C.sfx.dropTone(); C.haptic(8);
      api.refresh();
    }
    function goHome(at){
      var h = S.held, to = slotXY(h.from, S.poles[h.from].length);
      S.anim = {type:h.type, x0:at.x, y0:at.y, x1:to.x, y1:to.y, t:0, T:.2, to:h.from, back:true};
      S.held = null; C.sfx.dropTone();
    }
    function settle(a){
      S.poles[a.to].push(a.type);
      S.anim = null;
      S.bounce[a.to] = .26;
      if(a.back) return;
      var sp = S.poles[a.to]; if(sp.length > 1 && sp[sp.length - 2] === a.type && C.step) C.step();
      if(TAGS && fullSet(a.to) && !isDone(a.to)){
        S.shake[a.to] = .3; C.sfx.bumpTone();
        if(!S.wrongSaid){ S.wrongSaid = true; api.toast(C.t('sgTagWrong')); }
      }
      if(S.done[a.to] && !isDone(a.to)) S.done[a.to] = false;
      if(isDone(a.to) && !S.done[a.to]){
        S.done[a.to] = true; S.popT[a.to] = .45;

        Object.keys(S.frozen).forEach(function(k){ var z = k.split(':'); if(+z[0] !== a.to) return; delete S.frozen[k]; burst(slotXY(+z[0], +z[1]), '#cfe6f7', 14); if(C.snd) C.snd('ice_snap', .5); C.haptic([10, 30, 16]); });


        for(var hq = 0; hq < S.poles[a.to].length; hq++) if(S.hidden[a.to + ':' + hq]){ delete S.hidden[a.to + ':' + hq]; burst(slotXY(a.to, hq), '#ffffff', 16); S.unveil = 1.1; C.sfx.liftTone(); }
        C.sfx.clear(); C.haptic([10,30,10]);
        var pos = slotXY(a.to, Math.floor(cap/2));
        burst(pos, '#ffd34d', 20);
        api.coins(6);
        S.earned = (S.earned || 0) + 6;
        float(pos.x, pos.y - G.pitch, '+6', '#ffd34d', 18);
      }
      nestCheck(); gateCheck();
      if(SL.isSolved(S.poles, {cap:cap, tags:TAGS})){
        S.over = true; S.winT = 0; api.refresh();
      } else if(!anyMove() && shuffle()){
      } else if(!anyMove() && !S.rescued && api.rescue && api.rescue()){ rescue();
      } else if(!anyMove()){
        S.over = true; inst.status = 'lost';
        inst.lose = {title:C.t('stuckSigns'), sub:C.t('stuckSignsSub'), extraStop:false, undo:true};
        api.refresh();
      }
    }






    function shuffle(){
      if(S.shuf || S.held) return false;
      var P0 = {cap:cap, tags:TAGS}, room = [], loose = [], i, j, k, short = [];
      for(i = 0; i < S.poles.length; i++){
        if(isDone(i) || nestShut(i) || gateShut(i) || i === OUT) continue; var p = S.poles[i], keep = CHAIN && CHAIN[i] && p.length ? 1 : 0;
        for(j = keep; j < p.length; j++) loose.push(p[j]); (i === SHORT ? short : room).push({i:i, keep:keep, base:p.slice(0, keep), free:SL.capOf(i, cap, TAGS) - keep});
      }
      if(loose.length < 2 || !room.length) return false;
      var kinds = {}, order = []; loose.forEach(function(t){ if(kinds[t] == null){ kinds[t] = 0; order.push(t); } kinds[t]++; });
      function deal(swaps){
        var st = SL.clone(S.poles), R = room.map(function(r){ return {i:r.i, keep:r.keep, free:r.free, list:r.base.slice(), own:-1}; }), left = {}, t, q, a, b;
        short.forEach(function(r){ st[r.i] = r.base.slice(); }); order.forEach(function(t){ left[t] = kinds[t]; });

        order.forEach(function(t){ for(q = 0; q < R.length; q++) if(R[q].own < 0 && R[q].keep && R[q].list[0] === t){ R[q].own = t; return; } });
        order.forEach(function(t){ if(R.some(function(r){ return r.own === t; })) return; var h = TAGS ? SL.tagHome(TAGS, t) : -1; for(q = 0; q < R.length; q++) if(R[q].own < 0 && !R[q].keep && R[q].i === h){ R[q].own = t; return; } });
        var rest = order.filter(function(t){ return !R.some(function(r){ return r.own === t; }); }), spare = R.filter(function(r){ return r.own < 0 && !r.keep; });
        spare.sort(function(x, y){ return (TAGS && TAGS[x.i] >= 0 ? 1 : 0) - (TAGS && TAGS[y.i] >= 0 ? 1 : 0) || Math.random() - .5; });
        rest.sort(function(){ return Math.random() - .5; }).forEach(function(t, z){ if(spare[z]) spare[z].own = t; });
        R.forEach(function(r){ if(r.own >= 0) while(left[r.own] > 0 && r.list.length - r.keep < r.free){ r.list.push(r.own); left[r.own]--; } });
        order.forEach(function(t){ for(q = 0; q < R.length && left[t] > 0; q++) while(left[t] > 0 && R[q].list.length - R[q].keep < R[q].free && R[q].own >= 0){ R[q].list.push(t); left[t]--; } });
        order.forEach(function(t){ for(q = 0; q < R.length && left[t] > 0; q++) while(left[t] > 0 && R[q].list.length - R[q].keep < R[q].free){ R[q].list.push(t); left[t]--; } });
        for(t in left) if(left[t] > 0){ var sh = short[0]; if(!sh) return null; while(left[t] > 0 && st[sh.i].length < SL.capOf(sh.i, cap, TAGS)){ st[sh.i].push(+t); left[t]--; } if(left[t] > 0) return null; }
        var full = R.filter(function(r){ return r.list.length > r.keep; });
        if(swaps > 2 && full.length > 1) full.forEach(function(a, z){ var b = full[(z + 1) % full.length], ia = a.keep + Math.floor(Math.random()*(a.list.length - a.keep)), ib = b.keep + Math.floor(Math.random()*(b.list.length - b.keep)), v = a.list[ia]; if(a !== b && v !== b.list[ib]){ a.list[ia] = b.list[ib]; b.list[ib] = v; } });
        for(k = 0; k < swaps && full.length > 1; k++){ a = full[Math.floor(Math.random()*full.length)]; b = full[Math.floor(Math.random()*full.length)]; if(a === b){ k--; if(full.length < 2) break; continue; }
          var ia = a.keep + Math.floor(Math.random()*(a.list.length - a.keep)), ib = b.keep + Math.floor(Math.random()*(b.list.length - b.keep)), v = a.list[ia]; if(v === b.list[ib]) continue; a.list[ia] = b.list[ib]; b.list[ib] = v; }
        R.forEach(function(r){ st[r.i] = r.list; });
        return st;
      }
      var best = null, sol = null, tries = 0, sw0 = Math.max(3, Math.round(loose.length*0.45));

      while(tries < 30 && !best){
        var swaps = tries < 8 ? sw0 : tries < 16 ? Math.max(3, Math.round(sw0*0.5)) : tries < 24 ? 3 : 1 + (tries % 2), st = deal(swaps); tries++; if(!st) continue;
        if(SL.isSolved(st, P0) || !SL.legalMoves(st, P0).length) continue;
        if(tries <= 24 && room.some(function(r){ return SL.placed(st, r.i, cap, TAGS); })) continue;
        var so = SL.greedy(st, cap, Math.random, tries <= 16 ? 14 : tries <= 24 ? 40 : 160, TAGS); if(so && so.length){ best = st; sol = so; }
      }
      if(!best) return false;
      S.shufN = (S.shufN || 0) + 1;
      S.shuf = {t:0, to:best, poles:room.concat(short).map(function(r){ return r.i; }), need:sol.length}; S.hintMove = null; S.history = [];
      S.shuf.poles.forEach(function(q){ S.shake[q] = .5; }); C.sfx.bumpTone(); if(C.haptic) C.haptic([12, 40, 12, 40, 18]); api.toast(C.t('sgShuffle')); if(api.stat) api.stat('shuffle'); api.refresh();
      return true;
    }
    function shuffled(){
      var Q = S.shuf; S.shuf = null; Q.poles.forEach(function(q){
        var k; for(k in S.frozen) if(+k.split(':')[0] === q) delete S.frozen[k]; for(k in S.hidden) if(+k.split(':')[0] === q) delete S.hidden[k];
        S.poles[q] = Q.to[q].slice(); S.done[q] = isDone(q); if(!S.done[q]) delete S.done[q]; S.popT[q] = .45; S.bounce[q] = .26;
        if(G && G.pos && G.pos[q] && S.poles[q].length) burst(slotXY(q, Math.max(0, S.poles[q].length - 1)), '#ffd34d', 8);
      });
      nestCheck(); gateCheck(); C.sfx.dropTone(); if(C.sfx.star) C.sfx.star(1); if(C.haptic) C.haptic([10, 30, 14]);
      if(window.Limit && Limit.give && Limit.left && Limit.left() != null && Limit.kind('signs') === 'm'){ var short = Math.ceil(Q.need*1.4) + 3 - Limit.left(); if(short > 0) Limit.give(short);  }
      api.refresh();
    }
    function rescue(){
      S.rescued = true; S.poles.push([]); S.hintMove = null; if(G) layout(G); if(api.repaint) api.repaint();
      var q = G && G.pos && G.pos[S.poles.length - 1]; if(q) burst({x:q.x, y:q.y - G.poleH*0.5}, '#ffd34d', 18);
      C.sfx.coin(); C.haptic([10, 30, 14]); api.toast(C.t('rescueSigns')); if(api.stat) api.stat('rescue'); api.refresh();
    }
    function undo(){
      if(S.anim || S.winT >= 0) return false;
      if(S.held){ S.poles[S.held.from].push(S.held.type); S.held = null; C.sfx.dropTone(); return true; }
      if(!S.history.length){ api.toast(C.t('noMoves')); return false; }
      if(!api.spend(C.COST.undo)) return false;
      var m = S.history.pop();
      S.poles[m.to].pop(); S.poles[m.from].push(m.type);
      if(S.done[m.to] && !isDone(m.to)) delete S.done[m.to];
      nestCheck(); gateCheck();
      S.moves = Math.max(0, S.moves - 1);
      S.over = false; inst.status = 'play'; inst.lose = null;
      C.sfx.liftTone(); api.refresh();
      return true;
    }
    function hint(){
      if(S.anim || S.over) return false;
      if(!api.spend(C.COST.hint)) return false;
      if(S.held){ S.poles[S.held.from].push(S.held.type); S.held = null; }
      var pm = planned(S.poles), sol = pm ? [pm] : null;
      if(!sol || !sol.length){ api.toast(C.t('noMoves')); return false; }
      S.hintMove = sol[0]; S.hintT = 4;
      C.sfx.coin();
      return true;
    }


    function burst(pos, colour, n){
      C.fx.burst(pos.x, pos.y, Math.min(9, Math.max(3, Math.round(n*0.6))), 'mix');
      for(var i = 0; i < n; i++){
        var a = Math.random()*Math.PI*2, sp = 70 + Math.random()*170;
        S.parts.push({x:pos.x, y:pos.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 110,
                      rot:Math.random()*6, vr:(Math.random()-.5)*14, life:0,
                      T:.7 + Math.random()*.4, c:Math.random() < .4 ? '#ffffff' : colour});
      }
    }
    function float(x, y, text, colour, size){ S.floats.push({x:x, y:y, text:text, color:colour, size:size, t:0, T:1}); }




    var BG = {winter:'sg_bg_w', spring:'sg_bg_sp', summer:'sg_bg_su', fall:'sg_bg_fa'};


  var STREETS = ['sg_bg_grey', 'sg_bg_plateau', 'sg_bg_brick', 'sg_bg_old', 'sg_bg_ivy', 'sg_bg_fall', 'sg_bg_tree'];
  STREETS.forEach(function(n){ C.uiImg(n); });
  function streetPic(){
    var id = C.seasonId ? C.seasonId() : 'winter', p = window.Places && Places.current && Places.current();
    if(id !== 'winter' && p){
      var nm = String(p.name || p.id || ''), h = 0; for(var i = 0; i < nm.length; i++) h = (h*31 + nm.charCodeAt(i)) | 0; h = Math.abs(h);
      var f = window.__bgForce && window.__bgForce.sg_bg; if(f && C.uiImg(f)) return C.uiImg(f);
      var fit = STREETS.filter(function(n){ return n !== 'sg_bg_fall' || id === 'fall'; });
      if(h % 5){ var alt = C.uiImg(fit[h % fit.length]); if(alt) return alt; }
    }
    return C.uiImg(BG[id] || 'sg_bg_w');
  }

    function nightOver(c){
      var im = C.uiImg('sg_lit'); if(!im || !im.naturalWidth || !streetPic()) return;
      var sc = Math.max(G.W/1080, G.H/1920); c.drawImage(im, (G.W - 1080*sc)/2, G.H - 1920*sc, 1080*sc, 460*sc);
    }
    function paintStatic(c){
      var W = G.W, H = G.H, i;
      var pic = streetPic();
      if(pic){
        var sc = Math.max(W/1080, H/1920), pw = 1080*sc, ph = 1920*sc;
        c.drawImage(pic, (W - pw)/2, H - ph, pw, ph);
        return;
      }
      var sn = C.season();
      var sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, sn.sky[0]); sky.addColorStop(.45, sn.sky[1]); sky.addColorStop(1, sn.sky[2]);
      c.fillStyle = sky; c.fillRect(0, 0, W, H);

      var bh = G.top + 24;
      window.Places.drawBand(c, 0, 0, W, bh + 2, {});
      var x;

      C.clayFlat(c, 0, bh, W, H - bh, sn.ground, 0.75);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1;
      for(var gx = 0; gx < W; gx += 46){ c.beginPath(); c.moveTo(gx + .5, bh); c.lineTo(gx + .5, bh + 26); c.stroke(); }
      c.fillStyle = sn.verge;
      c.beginPath(); c.moveTo(0, bh);
      for(var sx = 0; sx <= W; sx += 30) c.quadraticCurveTo(sx + 15, bh + ((sx/30) % 2 ? 18 : 10), sx + 30, bh + 7);
      c.lineTo(W, bh + 22); c.lineTo(0, bh + 22); c.closePath(); c.fill();
      C.clayShade(c, 0, bh, W, 22, 0.5);

      var roadY = H - 34;
      C.clayFlat(c, 0, roadY, W, H - roadY, '#605b66', 0.8);
      c.save(); c.shadowColor = 'rgba(30,18,24,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
      c.fillStyle = sn.verge; C.rrect(c, -6, roadY - 9, W + 12, 11, 5); c.fill(); c.restore();
      C.rrect(c, -6, roadY - 9, W + 12, 11, 5); C.clayShade(c, 0, roadY - 9, W, 11, 0.7);
      C.clayLine(c, [[0, roadY + 17], [W, roadY + 17]], '#f2c66a', 3.2, [16, 12]);
      window.Places.shade(c, 0, bh + 2, W, H - bh - 2);
    }

    function drawNest(c){
      if(!NEST) return; var u = NEST.open ? NEST.t/1.15 : 0; if(u >= 1) return;
      var ni = C.uiImg('sg_nest'), bi = C.uiImg('sg_bird'); if(!ni || !ni.width) return;
      var q = G.pos[NEST.pole], w = Math.min(G.colW*1.02, G.signW*1.12), h = w*ni.height/ni.width, calm = C.save.calm;
      var x = q.x + (NEST.shake > 0 ? Math.sin(S.time*50)*3*(NEST.shake/.4) : 0), y = q.y - G.poleH + G.slot*0.1;
      if(!NEST.open){
        var br = calm ? 1 : 1 + 0.025*Math.sin(S.time*2.1);
        c.save(); c.translate(x, y); c.scale(1, br); c.drawImage(ni, -w/2, -h, w, h); c.restore();
        var l = nestLeft(), r = Math.max(8, G.signW*0.17), bx = x + w*0.36, by = y - h*0.12;
        C.clayCount(c, bx, by, r, Math.max(1, l), '#fff6e2', '#5a4630');
        return;
      }

      var nk = C.clamp(1 - (u - 0.15)/0.4, 0, 1);
      if(nk > 0){ c.save(); c.globalAlpha = nk; c.translate(x, y); c.scale(nk, nk); c.beginPath(); c.rect(-w/2, -h*0.52, w, h*0.6); c.clip(); c.drawImage(ni, -w/2, -h, w, h); c.restore(); }
      var f = Math.max(0, (u - 0.12)/0.88), dir = q.x > G.W/2 ? -1 : 1, flap = calm ? 0 : Math.sin(S.time*34)*0.14*(f > 0 ? 1 : 0), cr = u < 0.12 ? 1 - 0.12*Math.sin(u/0.12*Math.PI) : 1;
      if(bi && bi.width){ c.save(); c.globalAlpha = f > 0.8 ? (1 - f)/0.2 : 1; c.translate(q.x + dir*f*f*G.W*0.55, y - h*0.3 - f*(G.poleH*0.5 + 210*f)); c.rotate(dir*0.25*f); c.scale(-dir*(1 + flap), cr*(1 - flap)); c.drawImage(bi, -w/2, -h*0.7, w, h); c.restore(); }
    }

    function drawGate(c){
      if(!GATE) return; var u = GATE.open ? GATE.t/0.6 : 0; if(u >= 1) return;
      var q = G.pos[GATE.pole], w = Math.min(G.colW*1.02, G.signW*1.42), im = C.uiImg('sg_barrier'), ar = im && im.width ? im.height/im.width : 0.62, h = w*ar;
      var x = q.x + (GATE.shake > 0 ? Math.sin(S.time*50)*3*(GATE.shake/.4) : 0), y = q.y + 3;
      c.save(); c.globalAlpha = 1 - u*u; c.translate(x, y - u*G.poleH*0.45); c.rotate(u*0.35);
      if(im && im.width) c.drawImage(im, -w/2, -h, w, h);
      else {
        [-0.36, 0.36].forEach(function(s){ C.claySlab(c, s*w - w*0.045, -h*0.86, w*0.09, h*0.86, w*0.03, '#a79fa8', {lift:2}); });
        C.claySlab(c, -w/2, -h, w, h*0.7, h*0.14, '#f08a4b', {lift:3});
        c.save(); C.rrect(c, -w/2, -h, w, h*0.7, h*0.14); c.clip(); c.strokeStyle = 'rgba(255,250,240,.92)'; c.lineWidth = w*0.1;
        for(var k = -3; k < 5; k++){ c.beginPath(); c.moveTo(k*w*0.24 - w*0.1, -h*0.2); c.lineTo(k*w*0.24 + w*0.12, -h*1.1); c.stroke(); } c.restore();
      }
      var art = im && im.width, sr = w*(art ? 0.196 : 0.27), sy = -h*(art ? 0.676 : 0.64); if(!art) C.clayBall(c, 0, sy, sr, '#fff6e2');
      C.drawSign(c, face(TAGS.gateT), 0, sy, sr*(art ? 1.62 : 1.35), sr*(art ? 1.62 : 1.35));
      c.restore();
    }

    function drawTrailer(c, x, y){
      var w = G.signW*1.5, im = C.uiImg('sg_trailer'), ar = im && im.width ? im.height/im.width : 0.34, h = w*ar, r = C.save.calm ? 0 : Math.sin(S.time*2.2)*0.012;
      c.save(); c.translate(x, y + 14); c.rotate(r);
      C.softShade(c, 0, 1, w*0.5, h*0.18, .2);
      if(im && im.width) c.drawImage(im, -w*0.585, -h, w, h);
      else {
        C.claySlab(c, -w/2, -h*0.95, w, h*0.5, h*0.16, '#6fa7c9', {lift:2});
        [-0.3, 0.3].forEach(function(s){ C.clayBall(c, s*w, -h*0.26, h*0.27, '#4b4a55'); C.clayBall(c, s*w, -h*0.26, h*0.11, '#d8d2d6'); });
      }
      c.restore();
    }
    function clayPole(){
      var a = C.uiImg('sg_postend'), b = C.uiImg('sg_post'), snow = !!C.season().banks, d = C.uiImg(snow ? 'sg_block_w' : 'sg_block');
      return a && a.width && b && b.width && d && d.width ? {end:a, shaft:b, foot:d, snow:snow} : null;
    }
    function drawPole(c, i){
      var p = G.pos[i], shake = S.shake[i] || 0;
      var ox = shake > 0 ? Math.sin(S.time*60)*3*(shake/.3) : 0;
      var x = p.x + ox, baseY = p.y, topY = baseY - (i === SHORT ? G.pitch*2 : G.poleH) - 6;



      var pw = Math.max(7, G.signW*.185), im = clayPole(), foot = i === OUT ? null : im && im.foot; if(i === OUT){ drawTrailer(c, x, p.y); baseY -= G.signW*0.2; }
      if(im){
        var u = pw, step = u*0.56613, footY = p.y + 13, px0 = im.shaft.width/1.24, lowY = im.snow ? 1.0 : 0.62, zero = foot ? footY - 0.42*u : baseY, from = foot ? zero - 5*step : baseY;
        if(foot){ var ww = foot.width/px0*u, wh = foot.height/px0*u; C.softShade(c, x, zero + u*0.05, u*2.75, u*0.62, .3); }
        var end = topY - pw*0.3, room = from - end - 1.23*u, nn = Math.max(0, Math.round(room/step)), st = nn ? room/nn : step, shaft = i === SHORT ? C.tintArt('sg_post', '#f3c25a') || im.shaft : im.shaft, cap = i === SHORT ? C.tintArt('sg_postend', '#f3c25a') || im.end : im.end;
        C.softRect(c, x - pw/2 + 2, end + 3, pw, from - end, pw*0.2, .16);
        for(var q0 = 0, yb = from; q0 < nn; q0 += 8){
          var kk = Math.min(8, nn - q0), hh = kk*st, sh0 = shaft.height*kk/8; c.drawImage(shaft, 0, shaft.height - sh0, shaft.width, sh0, x - 0.62*u, yb - hh - 0.4, 1.24*u, hh + 0.8); yb -= hh;
        }
        c.drawImage(cap, x - 0.62*u, yb - cap.height/px0*u, 1.24*u, cap.height/px0*u + 0.4);
        if(foot) c.drawImage(foot, x - ww/2, zero + lowY*u - wh, ww, wh);
      } else {
        C.softShade(c, x, baseY + 7, G.signW*.5, 7, .2);
        var grad = c.createLinearGradient(x - pw/2, 0, x + pw/2, 0);
        grad.addColorStop(0, '#9e959f'); grad.addColorStop(.32, '#ddd6d9'); grad.addColorStop(.62, '#b4abb3'); grad.addColorStop(1, '#857c88');
        c.fillStyle = grad; C.rrect(c, x - pw/2, topY, pw, baseY - topY, pw/2); c.fill();
        C.clayBall(c, x, topY + 1, pw*(i === SHORT ? 1.15 : 0.72), i === SHORT ? '#f3c25a' : '#c7bfc5');
      }
      if(i === SHORT) for(var sq = 0; sq < 2; sq++){
        if(sq < S.poles[i].length) continue; var sp = slotXY(i, sq); C.clayFrame(c, sp.x - G.signW*0.46, sp.y - G.slot*0.42, G.signW*0.92, G.slot*0.84, G.slot*0.24, '#fff6e2', {w:2.6, alpha:0.8}); }

      if(TAGS && TAGS[i] >= 0 && !(CHAIN && CHAIN[i])){
        var tw = G.signW*0.5, th = G.slot*0.46, ty = topY - th*0.62, ok = !!S.done[i], bobT = ok ? 0 : Math.sin(S.time*2.4 + i)*1.2;
        c.save(); c.translate(0, bobT);
        C.claySlab(c, x - tw*0.62, ty - th*0.62, tw*1.24, th*1.24, th*0.3, ok ? '#ffe9a3' : '#fff6e2', {lift:2.5});
        C.drawSign(c, face(TAGS[i]), x, ty, tw, th);
        c.restore();
      }

      if(S.done[i]){
        c.save();
        c.strokeStyle = 'rgba(255,208,70,' + (.55 + .35*Math.sin(S.time*3)) + ')';
        c.lineWidth = 3;
        C.rrect(c, x - G.signW*.62, topY - 4, G.signW*1.24, baseY - topY + 10, 10);
        c.stroke(); c.restore();
      }

      var list = S.poles[i];
      var bnc = S.bounce[i] || 0, pop = S.popT[i] || 0;
      for(var j = 0; j < list.length; j++){
        var pos = slotXY(i, j), yy = pos.y;
        var sw = G.signW, sh = G.slot*.92;
        if(pop > 0){
          var pu = 1 + .14*Math.sin(Math.PI*(1 - pop/.45));
          sw *= pu; sh *= pu;
        }
        if(bnc > 0 && j === list.length - 1){
          var bu = bnc/.26;
          sw *= 1 + .16*bu; sh *= 1 - .16*bu; yy += G.slot*.09*bu;
        }
        c.save(); c.translate(ox, 0);

        c.fillStyle = '#7f7682'; C.rrect(c, pos.x - pw*.8, yy - 2, pw*1.6, 4, 2); c.fill();

        var key = i + ':' + j;
        if(S.hidden[key]){

          var sq2 = C.uiImg('sg_q'), snT = sq2 && sq2.width ? sq2 : C.uiImg('tile_snow');
          if(snT){ C.softRect(c, pos.x - sw*.48, yy - sh*.44 + 4, sw*.96, sh*.92, sh*.24, .26); c.drawImage(snT, pos.x - sw*.52, yy - sh*.5, sw*1.04, sh*1.0);
            if(snT !== sq2) C.popText(c, '?', pos.x, yy + 1, sh*.58, {fill:'#7d98b5', outline:0, shadow:false, weight:700, maxW:sw}); c.restore(); continue; }
          C.softRect(c, pos.x - sw*.5, yy - sh*.46 + 3, sw, sh*.92, sh*.3, .3);
          var sg = c.createLinearGradient(0, yy - sh*.5, 0, yy + sh*.5);
          sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#cfdeeb');
          c.fillStyle = sg; C.rrect(c, pos.x - sw*.5, yy - sh*.46, sw, sh*.92, sh*.3); c.fill();
          c.strokeStyle = 'rgba(140,165,190,.7)'; c.lineWidth = 1.5; c.stroke();
          c.fillStyle = '#8aa4bf'; c.font = '400 ' + Math.round(sh*.55) + 'px "Fredoka", "Poppins Text", sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', pos.x, yy + 1);
          c.restore();
          continue;
        }
        C.drawSignEdge(c, face(list[j]), pos.x, yy + Math.max(2, sh*.085), sw, sh, 'rgba(22,30,42,.45)');
        C.drawSignEdge(c, face(list[j]), pos.x, yy + Math.max(1, sh*.045), sw, sh, 'rgba(40,52,68,.7)');
        C.drawSign(c, face(list[j]), pos.x, yy, sw, sh);
        if(CHAIN && CHAIN[i] && j === 0){

          var br = Math.max(4, sh*0.075);
          [-0.38, 0.38].forEach(function(dy){
            var bx = pos.x, by = yy + sh*dy;
            c.fillStyle = 'rgba(20,28,40,.38)'; c.beginPath(); c.arc(bx + 0.7, by + 1.1, br, 0, 6.283); c.fill();
            C.clayBall(c, bx, by, br, '#cdd0d6');
            c.save(); c.strokeStyle = 'rgba(64,72,86,.9)'; c.lineWidth = Math.max(1, br*0.3); c.lineCap = 'round';
            c.beginPath(); c.moveTo(bx - br*0.48, by); c.lineTo(bx + br*0.48, by); c.moveTo(bx, by - br*0.48); c.lineTo(bx, by + br*0.48); c.stroke(); c.restore();
          });
        }
        if(S.frozen[key]){
          c.save();
          var icI = C.uiImg('rk_iceblock');
          if(icI){ c.globalAlpha = .74; c.drawImage(icI, pos.x - sw*.56, yy - sh*.56, sw*1.12, sh*1.12); c.globalAlpha = 1; }
          else { C.shapePath(c, 'circle', pos.x, yy, sw*.52);
          c.fillStyle = 'rgba(190,225,250,.62)'; c.fill();
          c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.stroke(); }
          c.fillStyle = 'rgba(255,255,255,.9)';
          for(var k = 0; k < 3; k++){
            var a = S.time*.6 + k*2.1, rr = sw*.3;
            c.beginPath(); c.arc(pos.x + Math.cos(a)*rr, yy + Math.sin(a)*rr, 2, 0, Math.PI*2); c.fill();
          }
          c.restore();
        }
        c.restore();
      }

      if(S.hintMove && S.hintT > 0){
        var pulse = (Math.sin(S.time*6) + 1)/2;
        if(i === S.hintMove[0] || i === S.hintMove[1]){
          C.clayFrame(c, x - G.signW*.64, topY - 6, G.signW*1.28, baseY - topY + 12, 10, i === S.hintMove[0] ? '#ffd246' : '#6ee68c', {w:3.6, alpha:.5 + .5*pulse});
        }
      }
    }
    function draw(c){
      var i;
      for(i = 0; i < S.poles.length; i++) drawPole(c, i);
      drawGate(c);
      drawNest(c);
      if(S.held){

        for(i = 0; i < S.poles.length; i++){
          if(i === S.held.from || !canDrop(i, S.held.type)) continue;
          var tp = slotXY(i, S.poles[i].length), on = S.drag && S.drag.on && poleNear(S.drag.x, S.drag.y) === i;
          C.clayFrame(c, tp.x - G.signW*0.55, tp.y - G.slot*0.5, G.signW*1.1, G.slot*0.95, G.slot*0.25, '#3ee07a', {w:on ? 5.5 : 4, alpha:on ? 0.95 : 0.5 + 0.25*Math.sin(S.time*5)});
        }
        var lp = S.drag && S.drag.on ? {x:S.drag.x, y:S.drag.y - G.slot*0.9} : liftXY(S.held.from);
        var bob = S.drag && S.drag.on ? 0 : Math.sin(S.time*6)*2;
        var shx = C.lean ? 5 : 3; c.save();
        c.globalAlpha = .22;
        C.drawSign(c, face(S.held.type), lp.x + shx + 3, lp.y + 12 + bob, G.signW, G.slot*.92);
        c.restore(); c.save(); if(C.lean) C.lean(c, 'sg', lp.x, lp.y);
        C.drawSignEdge(c, face(S.held.type), lp.x, lp.y + bob + 5, G.signW*1.06, G.slot*.98, 'rgba(22,30,42,.45)');
        C.drawSign(c, face(S.held.type), lp.x, lp.y + bob, G.signW*1.06, G.slot*.98); c.restore();
      }
      if(S.anim){
        var a = S.anim, u = C.easeInOut(Math.min(1, a.t/a.T));
        var x = a.x0 + (a.x1 - a.x0)*u, y = a.y0 + (a.y1 - a.y0)*u - (a.back ? 10 : 26)*Math.sin(Math.PI*u);
        C.drawSignEdge(c, face(a.type), x, y + 4, G.signW, G.slot*.92, 'rgba(22,30,42,.4)');
        C.drawSign(c, face(a.type), x, y, G.signW, G.slot*.92);
      }
      S.parts.forEach(function(p){
        c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1);
        c.translate(p.x, p.y); C.clayBall(c, 0, 0, 3.2, p.c); c.restore();
      });
      S.floats.forEach(function(f){
        c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1);
        c.font = f.size + 'px "Fredoka", "Poppins Text", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore();
      });
      if(S.tut === 1 && S.time > .7){
        var pulse = (Math.sin(S.time*5) + 1)/2, target = 0;
        for(i = 0; i < S.poles.length; i++) if(S.poles[i].length && !isDone(i) && !frozenAt(i)){ target = i; break; }
        var p = G.pos[target];
        C.clayFrame(c, p.x - G.signW*.66, p.y - G.poleH - 10, G.signW*1.32, G.poleH + 24, 12, '#fff6e2', {w:4.2, alpha:.55 + .4*pulse});
      }
      C.drawSnow(c, flakes);
    }


    function starsFor(){

      var ref = level.ref || 24;
      var cost = S.shufN || 0;
      if(S.moves <= Math.round(ref*0.8)) return Math.max(1, 3 - cost);
      if(S.moves <= Math.round(ref*1.05)) return Math.max(1, 2 - cost);
      return 1;
    }
    function update(dt){
      if(GATE){ if(GATE.shake > 0) GATE.shake -= dt; if(GATE.open && GATE.t < 1) GATE.t += dt; }
      C.stepSnow(flakes, dt, G.W, G.H);
      S.time += dt;
      for(var key in S.shake){ S.shake[key] -= dt; if(S.shake[key] <= 0) delete S.shake[key]; }
      for(var bk in S.bounce){ S.bounce[bk] -= dt; if(S.bounce[bk] <= 0) delete S.bounce[bk]; }
      for(var pk in S.popT){ S.popT[pk] -= dt; if(S.popT[pk] <= 0) delete S.popT[pk]; }
      if(NEST){ NEST.t += dt; if(NEST.shake > 0) NEST.shake -= dt; }
      if(S.hintT > 0){ S.hintT -= dt; if(S.hintT <= 0) S.hintMove = null; }
      if(S.anim){ S.anim.t += dt; if(S.anim.t >= S.anim.T) settle(S.anim); }
      if(S.shuf){ S.shuf.t += dt; if(S.shuf.t >= .5) shuffled(); }

      for(var hk in S.hidden){
        var parts = hk.split(':'), pi = +parts[0], si = +parts[1];
        if(S.poles[pi].length - 1 === si && !(S.held && S.held.from === pi && S.poles[pi].length === si)){
          delete S.hidden[hk];
          var sp = slotXY(pi, si); burst(sp, '#ffffff', 12); C.sfx.liftTone();
        }
      }
      for(var i = S.parts.length - 1; i >= 0; i--){
        var p = S.parts[i]; p.life += dt;
        if(p.life > p.T){ S.parts.splice(i,1); continue; }
        p.vy += 580*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
      }
      for(var f = S.floats.length - 1; f >= 0; f--){
        var fl = S.floats[f]; fl.t += dt; fl.y -= 32*dt;
        if(fl.t > fl.T) S.floats.splice(f,1);
      }

      if(S.unveil > 0) S.unveil -= dt;
      if(S.winT >= 0 && !(S.unveil > 0)){
        S.winT += dt;
        if(S.winT > .7){
          S.winT = -1; inst.status = 'won';
          inst.result = {stars:starsFor(), coins:S.earned || 0};
          api.refresh();
        }
      }
    }



    function landNow(){ if(S.anim && !S.over) settle(S.anim); }
    function down(px, py){
      landNow(); if(S.over || S.anim || S.shuf) return;
      var i = poleAt(px, py);
      if(i < 0) return;
      if(S.held) drop(i); else lift(i);
      api.refresh();
    }



    var press = null;
    function pointer(kind, px, py){
      if(kind === 'down'){
        press = null; landNow();
        if(S.over || S.anim || S.shuf) return;
        var i = poleAt(px, py);
        if(S.held){
          press = {x:px, y:py, i:i, carry:i === S.held.from};
          if(press.carry) S.drag = {x:px, y:py, on:false};
          return;
        }
        if(i < 0) return;
        lift(i);
        if(S.held){ press = {x:px, y:py, i:i, carry:true, fresh:true}; S.drag = {x:px, y:py, on:false}; }
        api.refresh();
        return;
      }
      if(!press) return;
      if(kind === 'move'){
        if(press.carry && S.held && S.drag){
          S.drag.x = px; S.drag.y = py;
          if(!S.drag.on && Math.hypot(px - press.x, py - press.y) > 10){ S.drag.on = true; S.hintMove = null; }
        }
        return;
      }

      var pr = press; press = null;
      var dragged = S.drag && S.drag.on, at = dragged ? {x:S.drag.x, y:S.drag.y - G.slot*0.9} : null;
      S.drag = null;
      if(!S.held || S.over || S.anim) return;
      if(dragged){
        var t = poleNear(px, py);
        if(t < 0 || t === S.held.from) goHome(at); else drop(t, at);
      } else if(!pr.fresh){
        var j = pr.i >= 0 ? pr.i : poleAt(px, py);
        if(j >= 0) drop(j);
      }
      api.refresh();
    }
    function booster(id){
      if(id === 'undo') return undo();
      if(id === 'hint') return hint();
      return false;
    }
    function boosterState(id){
      if(id === 'undo') return {disabled:!!S.anim || (!S.history.length && !S.held), on:false, cost:C.COST.undo};
      if(id === 'hint') return {disabled:S.over || !!S.anim, on:S.hintT > 0, cost:C.COST.hint};
      return {disabled:true, on:false, cost:0};
    }
    function hud(){ return {main:String(S.moves), sub:C.t('moves') + ' · ★★★ ' + Math.round((level.ref || 24)*0.8)}; }

    inst.nightOver = nightOver; inst.layout = layout; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw;
    inst.down = down; inst.pointer = pointer; inst.booster = booster; inst.boosterState = boosterState; inst.hud = hud;
    inst.continueAfterLoss = function(){ undo(); };
    inst.sets = function(){ var k = 0, m = 0; for(var i = 0; i < S.poles.length; i++){ m += S.poles[i].length; if(isDone(i)) k++; } return [k, Math.max(1, Math.round(m/cap))]; }; inst.rescueRef = level.ref || 24;
    inst.progress = function(){ var k = 0; for(var i = 0; i < S.poles.length; i++) if(S.poles[i].length && isDone(i)) k++; return k/Math.max(1, level.types || (level.P && level.P.types) || 4); };
    inst.busy = function(){ return !!S.shuf; }; inst.__shuffle = function(){ return shuffle(); }; inst.__tagsOf = function(){ return TAGS; }; inst.__S = S;
    inst.count = function(){ return S.moves; }; inst.limRef = function(){ return level.ref || 24; };
    inst.state = S;
    inst.polePos = function(i){ return G ? G.pos[i] : null; };


    var plan = null, cache = {key:null, mv:null};
    inst.spot = function(id){
      var r = G.signW*.62, top = function(i){ return i < 0 ? null : {x:G.pos[i].x, y:G.pos[i].y - G.poleH - G.slot*.2, r:r}; }, pole = function(i){ return i == null || i < 0 ? null : {x:G.pos[i].x, y:G.pos[i].y - G.poleH*.5, r:Math.max(r, G.poleH*.62)}; };
      if(id === 'about'){ var m = inst.coachMove(); return m ? [{x:m.x, y:m.y, r:r}, {x:m.x2 != null ? m.x2 : m.x, y:m.y2 != null ? m.y2 : m.y, r:r}] : null; }
      if(id === 'mystery') return Object.keys(S.hidden).slice(0, 6).map(function(q){ var a = q.split(':'), z = slotXY(+a[0], +a[1]); return {x:z.x, y:z.y, r:r*.8}; });
      if(id === 'sg_frozen') return Object.keys(S.frozen).slice(0, 6).map(function(q){ var a = q.split(':'), z = slotXY(+a[0], +a[1]); return {x:z.x, y:z.y, r:r*.9}; });
      return id === 'sg_gate' && GATE ? [pole(GATE.pole)] : id === 'sg_out' ? [pole(OUT)] : id === 'sg_short' ? [pole(SHORT)] : id === 'sg_nest' && NEST ? [pole(NEST.pole)] : id === 'sg_chain' && CHAIN ? CHAIN.map(function(v, i){ return v ? {x:G.pos[i].x, y:slotXY(i, 0).y, r:r} : null; }) : id === 'sg_tags' && TAGS ? TAGS.map(function(t, i){ return t >= 0 ? top(i) : null; }) : null;
    };
    inst.coachNow = function(){ return S.tut === 1 && !S.over; };


    function planned(poles){
      var K = function(q){ return q.map(function(p){ return p.join(','); }).join('|'); }, key = K(poles); plan = plan || {};
      if(plan[key]) return plan[key];
      if(!planned.own){ planned.own = 1; if(level.path && level.path.length){ var q0 = SL.clone(level.poles || S.poles); level.path.forEach(function(m){ if(!q0[m[0]] || !q0[m[0]].length) return; plan[K(q0)] = m; q0[m[1]].push(q0[m[0]].pop()); }); if(plan[key]) return plan[key]; } }
      var sol = SL.greedy(poles, cap, Math.random, 240, TAGS) || SL.greedy(poles, cap, Math.random, 900, TAGS); if(!sol || !sol.length) return null;
      plan = {}; var q = SL.clone(poles); sol.forEach(function(m){ plan[K(q)] = m; q[m[1]].push(q[m[0]].pop()); }); return plan[key] || sol[0];
    }
    inst.coachMove = function(){
      if(S.over || S.anim || (S.drag && S.drag.on)) return null;
      var key = S.poles.map(function(p){ return p.join(','); }).join('|') + (S.held ? '#' + S.held.from : '');
      if(key !== cache.key){
        cache.key = key; cache.mv = null;
        var poles = SL.clone(S.poles); if(S.held) poles[S.held.from].push(S.held.type);
        cache.mv = planned(poles);
      }
      if(S.held){
        var b = cache.mv && cache.mv[0] === S.held.from ? cache.mv[1] : -1;
        for(var j = 0; b < 0 && j < S.poles.length; j++) if(j !== S.held.from && canDrop(j, S.held.type)) b = j;
        if(b < 0) return null;
        var lp = liftXY(S.held.from), tp = slotXY(b, S.poles[b].length);
        return {kind:'drag', x:lp.x, y:lp.y, x2:tp.x, y2:tp.y, r:G.signW*0.55, text:C.t(S.poles[b].length ? 'coSignDrop' : 'coSignEmpty')};
      }
      if(!cache.mv) return null;
      var a = cache.mv[0], b2 = cache.mv[1], fp = slotXY(a, S.poles[a].length - 1), to = slotXY(b2, S.poles[b2].length);
      return {kind:'drag', x:fp.x, y:fp.y, x2:to.x, y2:to.y, r:G.signW*0.55, text:C.t(S.poles[b2].length ? 'coSign' : 'coSignEmpty')};
    };
    inst.where = function(i){ var q = slotXY(i, 0); return {x:q.x, y:q.y}; };
    if(api.firstTime) S.tut = 1;
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.signs = {
    voice:{liftTone:['sign_lift', 0.26], dropTone:['sign_drop', 0.46], clear:['sign_done', 0.46], bumpTone:['sign_no', 0.83]},
    id:'signs', titleKey:'gameSigns', boosters:['undo','hint'],
    generate:function(n){ return SL.generate(n); },
    create:create
  };
})();
