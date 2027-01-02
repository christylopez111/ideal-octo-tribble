





(function(){
  'use strict';
  var C = window.Core, SLOTS = 7;
  var ITEMS = ['dp_milk', 'dp_bread', 'dp_apples', 'dp_bananas', 'dp_eggs', 'dp_cheese', 'dp_cookies', 'dp_coffee', 'dp_jam', 'dp_cereal',
               'dp_soup', 'dp_icecream', 'dp_tp', 'dp_batt', 'dp_bulb', 'dp_umbrella', 'dp_plant', 'dp_mittens', 'dp_toque', 'dp_sunscreen',
               'dp_catfood', 'dp_scraper', 'dp_flowers', 'dp_popsicle',

               'dp_poutine', 'dp_curds', 'dp_syruptin', 'dp_hockeytape', 'dp_milkbag', 'dp_cards', 'dp_pickles', 'dp_toycar', 'dp_honey',
               'dp_sponge', 'dp_cake', 'dp_dogbone', 'dp_cocoa', 'dp_toothpaste', 'dp_lemonade', 'dp_candle', 'dp_icebag', 'dp_sunglasses',

               'dp_bagelbag', 'dp_carrots', 'dp_chips', 'dp_firewood', 'dp_maplecandy', 'dp_meatpie', 'dp_shovel', 'dp_sprucebeer', 'dp_sugarpie'];
  var DP_NEW = {}; ITEMS.slice(24).forEach(function(nm, i){ DP_NEW[nm] = 9 + i*3; });
  var WINTER = ['dp_mittens', 'dp_toque', 'dp_scraper', 'dp_cocoa', 'dp_shovel', 'dp_firewood'], SUMMER = ['dp_sunscreen', 'dp_popsicle', 'dp_flowers', 'dp_icebag', 'dp_sunglasses', 'dp_lemonade'];

  var KCOL = [['#a9d4f5','#6aa8de'], ['#f7d29a','#e0a75a'], ['#f6a9a4','#e06c66'], ['#fff1a0','#f0cf4e'], ['#ffe0c2','#f0b27a'], ['#fff3b8','#f2d36b'],
              ['#e9c4a2','#c48a5c'], ['#d9b8a0','#a87656'], ['#f3a8c8','#d8679a'], ['#ffd59e','#f0a04a'], ['#f5b39a','#de7a58'], ['#f8c9e0','#e590b8'],
              ['#d8e6f5','#a9c2e0'], ['#c9e9b4','#86c463'], ['#fff2a8','#efc93e'], ['#c7b8f0','#9380d8'], ['#bfe6c4','#6fbf7c'], ['#f5b2b2','#d96a6a'],
              ['#b8d8f5','#6f9fd8'], ['#fff0a8','#f0b93e'], ['#e6d2b8','#b8936a'], ['#b8e8f0','#5cbcd0'], ['#f8c0d8','#e07aa8'], ['#ffd0b0','#f59a62'],
              ['#f7d9a0','#d9a55a'], ['#fff6d8','#e8d79a'], ['#e3c08a','#b9864a'], ['#cfd6de','#8e9aa8'], ['#dbeaf7','#9fbfdc'], ['#f7b0a8','#d9685e'],
              ['#cfe8b0','#8cbf5c'], ['#b8d4f0','#6f98cc'], ['#ffe0a0','#e8a83a'], ['#fff2a0','#d8c040'], ['#fde2c8','#e8b088'], ['#ecd5b5','#c49a68'],
              ['#dcc0a8','#a4785a'], ['#d0ecf8','#78b8e0'], ['#fff4b0','#ecd250'], ['#fff0d0','#e8c890'], ['#d8f0fa','#88c8e8'], ['#f0d4b0','#c8945a'],
              ['#f3d9b0','#d0a468'], ['#ffd0a0','#f08a3c'], ['#ffe59a','#e8b93a'], ['#e0c4a0','#a87850'], ['#f7c890','#d98a3a'], ['#f0d2a0','#c89050'],
              ['#c8dcf0','#7f9fc8'], ['#bfe0c0','#5fa878'], ['#f5d8a8','#d9a050']];
  var PEOPLE = ['nb_gran', 'nb_teen', 'nb_dad', 'nb_rain', 'nb_cap', 'nb_kid', 'nb_nurse', 'nb_student', 'nb_rink', 'nb_baker', 'nb_host',
                'nb_cyclist', 'nb_grandpa', 'nb_lady', 'nb_boy', 'nb_musician', 'nb_berries', 'nb_chef', 'nb_scarf', 'nb_painter', 'nb_mail', 'nb_dog', 'nb_plaid'];
  function img(n){ return C.uiImg(n); }
  function preload(){ ITEMS.concat(PEOPLE, C.nbSad(PEOPLE), ['dp_bg', 'dp_bg_plateau', 'dp_bg_oldmtl', 'dp_bg_mileend', 'dp_tile', 'dp_tray', 'bk_bagempty', 'bk_bag_new', 'nb_owner', 'dp_register', 'dp_bell', 'dp_box', 'dp_cooler', 'dp_cat', 'dp_startag']).forEach(img); }

  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }
  function motes(){ var o = []; for(var i = 0; i < 22; i++) o.push({x:Math.random(), y:0.12 + Math.random()*0.5, vx:(Math.random() - .5)*0.006, vy:-0.002 - Math.random()*0.004, r:0.8 + Math.random()*1.6, ph:Math.random()*6}); return o; }

  function mulberry32(a){
    return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
  }
  function params(n){





    var D = {n:n, triples:n <= 1 ? 7 : n <= 3 ? 8 : n <= 6 ? 10 : n <= 12 ? 12 : n <= 20 ? 14 : n < 40 ? 15 : n < 65 ? 16 : 18,
            kinds:Math.min(n < 40 ? 14 : n < 65 ? 15 : 16, (n < 4 ? 5 : 4) + Math.floor(n/2)), layers:n <= 1 ? 1 : n <= 5 ? 2 : n <= 12 ? 3 : 4,
            slots:n <= 2 ? 3 : n === 4 ? 5 : n <= 6 ? 4 : n <= 10 ? 5 : n <= 12 ? 7 : n <= 20 ? 6 : 7, see:n <= 12 ? 2 : 3, hold:n <= 2 ? 1 : n <= 20 ? 2 : 3, mix:n <= 20 ? .2 : .26,
            cats:n >= 50 ? 2 : n >= 3 ? 1 : 0, cool:n >= 40 ? [3, 3] : n >= 28 ? [4] : n >= 7 ? [3] : [], star:n >= 5, order:true};

    if(n >= 9 && [28, 40, 50].indexOf(n) < 0){ var i = n % 7;
      if(i === 1){ D.cool = []; D.star = false; }
      else if(i === 2) D.cats = 0;
      else if(i === 3){ D.cats = 0; D.cool = []; D.star = false; D.slots = 6; }
      else if(i === 4) D.cool = [];
      else if(i === 5) D.star = false;
      else if(i === 6){ D.cats = 0; D.star = false; } }
    return D;
  }



  function wanted(st, k){
    var b = null, i, p, j, c;
    for(i = 0; i < st.seat.length; i++){ if(st.seat[i] < 0) continue; p = st.people[st.seat[i]]; for(j = 0; j < 3; j++) if(p.want[j] === k && !p.got[j] && (!st.ord || j === p.got[0] + p.got[1] + p.got[2])){ c = p.got[0] + p.got[1] + p.got[2]; if(!b || c > b.c) b = {s:i, p:st.seat[i], j:j, c:c}; break; } }
    return b;
  }
  function put(st, k){
    var ev = [], w = wanted(st, k), i, more = true, p;
    if(!w){ ev.push({tray:addToTray(st.tray, k), k:k}); return ev; }
    st.people[w.p].got[w.j] = 1; ev.push({bag:w.p, s:w.s, j:w.j, k:k, from:-1});
    while(more){ more = false;
      for(i = 0; i < st.seat.length; i++){ if(st.seat[i] < 0) continue; p = st.people[st.seat[i]]; if(p.got[0] && p.got[1] && p.got[2]){ st.seat[i] = st.next < st.people.length ? st.next++ : -1; ev.push({full:1, s:i, next:st.seat[i]}); more = true; } }
      for(i = 0; i < st.tray.length; i++){ w = wanted(st, st.tray[i]); if(w){ st.people[w.p].got[w.j] = 1; ev.push({bag:w.p, s:w.s, j:w.j, k:st.tray[i], from:i}); st.tray.splice(i, 1); more = true; break; } } }
    return ev;
  }
  function fresh(L){ return {ord:!!(L.ord || (L.P && L.P.order)), tiles:L.tiles.map(function(t){ return {k:t.k, x:t.x, y:t.y, l:t.l, q:t.q, qi:t.qi, gone:!!t.gone}; }), people:L.people.map(function(p){ return {want:p.want.slice(), got:p.got ? p.got.slice() : [0, 0, 0]}; }),
                             seat:L.seat ? L.seat.slice() : L.people.slice(0, L.P.see).map(function(p, i){ return i; }), next:L.next != null ? L.next : Math.min(L.P.see, L.people.length), tray:(L.tray || []).slice()}; }


  function covers(a, b){ if(a.q || b.q) return a.q === b.q && a.qi < b.qi; return a.l > b.l && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2; }
  function coolX(q){ return q === 1 ? 10 : 0; }
  function freeList(tiles){
    var out = [];
    for(var i = 0; i < tiles.length; i++){
      var t = tiles[i]; if(t.gone) continue;
      var ok = true;
      for(var j = 0; j < tiles.length && ok; j++) if(!tiles[j].gone && covers(tiles[j], t)) ok = false;
      if(ok) out.push(i);
    }
    return out;
  }
  function addToTray(tray, k){
    var at = tray.length;
    for(var i = tray.length - 1; i >= 0; i--) if(tray[i] === k){ at = i + 1; break; }
    tray.splice(at, 0, k);
    return at;
  }
  function simulate(st0, rng, seq){
    var st = fresh(st0), path = [], peak = st.tray.length, T = st.tiles, cnt = [], fr = [], full = st0.P ? st0.P.slots : SLOTS, i, j, a, b;
    var und = st0.und || (st0.und = T.map(function(t, a){ var o = []; T.forEach(function(q, b){ if(a !== b && covers(t, q)) o.push(b); }); return o; }));
    for(i = 0; i < T.length; i++) cnt.push(0); for(a = 0; a < T.length; a++) if(!T[a].gone) for(j = 0; j < und[a].length; j++) cnt[und[a][j]]++;
    for(i = 0; i < T.length; i++) if(!T[i].gone && !cnt[i]) fr.push(i);
    var left = T.filter(function(t){ return !t.gone; }).length;
    while(left > 0){
      if(!fr.length) return null; var best = -1, bs = -1e9;
      if(seq) best = seq[path.length];
      else fr.forEach(function(i){
        var t = st.tiles[i], w = wanted(st, t.k), s = (w ? 200 + w.c*10 : 0) + t.l*6 + rng()*24;
        if(!w && st.tray.indexOf(t.k) >= 0) s -= 8;
        if(s > bs){ bs = s; best = i; }
      });
      if(best == null || fr.indexOf(best) < 0) return null;
      T[best].gone = true; left--; path.push(best); fr.splice(fr.indexOf(best), 1); for(j = 0; j < und[best].length; j++){ b = und[best][j]; if(!--cnt[b] && !T[b].gone) fr.push(b); }
      put(st, T[best].k); peak = Math.max(peak, st.tray.length); if(st.tray.length >= full) return null;
    }
    return {path:path, peak:peak};
  }
  function layout(P, rng){
    var C0 = 6, R0 = P.layers > 2 ? 5 : 6, slots = [], k;
    for(var l = 0; l < P.layers; l++){
      var cols = C0 - l, rows = R0 - l;
      for(var j = 0; j < rows; j++) for(var i = 0; i < cols; i++) slots.push({x:2*i + l, y:2*j + l, l:l});
    }

    var cool = [];
    (P.cool || []).forEach(function(cnt, ci){
      for(var qi = 0; qi < cnt; qi++) cool.push({x:coolX(ci + 1), y:1, l:0, q:ci + 1, qi:qi});
      slots = slots.filter(function(sl){ return !(Math.abs(sl.x - coolX(ci + 1)) < 2 && sl.y < 4); });
    });
    var total = P.triples*3 - cool.length, chosen = [], perLayer = [];
    var weights = [1, 0.7, 0.5, 0.35].slice(0, P.layers), ws = weights.reduce(function(a, b){ return a + b; }, 0);
    for(k = 0; k < P.layers; k++) perLayer.push(Math.round(total*weights[k]/ws));
    perLayer[0] += total - perLayer.reduce(function(a, b){ return a + b; }, 0);
    for(k = 0; k < P.layers; k++){
      var pool = slots.filter(function(s){ return s.l === k; });
      if(k > 0) pool = pool.filter(function(s){
        return chosen.filter(function(t){ return t.l === k - 1 && Math.abs(t.x - s.x) < 2 && Math.abs(t.y - s.y) < 2; }).length >= 2;
      });

      for(var p = pool.length - 1; p > 0; p--){ var q = Math.floor(rng()*(p + 1)), tt = pool[p]; pool[p] = pool[q]; pool[q] = tt; }
      var want = Math.min(perLayer[k], pool.length), took = [];
      for(var m = 0; m < pool.length && took.length < want; m++){
        var s = pool[m]; if(took.indexOf(s) >= 0) continue;
        took.push(s);
        var mx = (C0 - 1 - k)*2 + 2*k - s.x;
        var twin = pool.filter(function(o){ return o.x === mx && o.y === s.y && took.indexOf(o) < 0; })[0];
        if(twin && took.length < want) took.push(twin);
      }
      chosen = chosen.concat(took);
      if(took.length < perLayer[k] && k + 1 < P.layers) perLayer[k + 1] += perLayer[k] - took.length;
    }
    chosen = cool.concat(chosen);
    return chosen.slice(0, Math.floor(chosen.length/3)*3);
  }



  function removalOrder(spots, rng){
    var tiles = spots.map(function(s){ return {x:s.x, y:s.y, l:s.l, q:s.q, qi:s.qi, gone:false}; }), seq = [];
    while(seq.length < tiles.length){
      var fr = freeList(tiles), i = fr[Math.floor(rng()*fr.length)];
      tiles[i].gone = true; seq.push(i);
    }
    return seq;
  }
  function deal(P, rng, pool){
    var spots = layout(P, rng), np = spots.length/3, seq = removalOrder(spots, rng), kinds = pool.slice(0, Math.max(3, Math.min(P.kinds, np*3))), i, j, a, b;
    var room = [], seat = [], next = Math.min(P.see, np), held = 0, own = []; for(i = 0; i < np; i++){ room.push(3); own.push([]); } for(i = 0; i < next; i++) seat.push(i);
    seq.forEach(function(at){
      var now = seat.filter(function(p){ return p >= 0 && room[p] > 0; }), later = []; for(b = next; b < Math.min(np, next + 3); b++) if(room[b] > 0) later.push(b);
      var wait = later.length && held < P.hold && rng() < P.mix, p = wait || !now.length ? later[Math.floor(rng()*later.length)] : now[Math.floor(rng()*now.length)];
      own[p].push(at); room[p]--; if(seat.indexOf(p) < 0) held++;
      for(a = 0; a < seat.length; a++) while(seat[a] >= 0 && room[seat[a]] === 0){ seat[a] = next < np ? next++ : -1; if(seat[a] >= 0) held -= 3 - room[seat[a]]; }
    });
    var tiles = spots.map(function(sp){ return {k:0, x:sp.x, y:sp.y, l:sp.l, q:sp.q, qi:sp.qi, gone:false}; }), use = kinds.map(function(){ return 0; });
    var people = own.map(function(o){
      var ks = kinds.map(function(k, i){ return {k:k, i:i, u:use[i] + rng()*.9}; }).sort(function(x, y){ return x.u - y.u; }).slice(0, 3); ks.forEach(function(q){ use[q.i]++; });
      o.forEach(function(at, m){ tiles[at].k = ks[m].k; }); return {want:ks.map(function(q){ return q.k; })};
    });
    if(!P.order) people.forEach(function(p){ for(j = 2; j > 0; j--){ i = Math.floor(rng()*(j + 1)); a = p.want[j]; p.want[j] = p.want[i]; p.want[i] = a; } });
    return {tiles:tiles, kinds:kinds.filter(function(k, i){ return use[i]; }), seq:seq, people:people, P:P};
  }
  function generate(n, o){
    var P = params(n), seed = (o && o.seed != null ? o.seed : n*7919) + 17, rng = mulberry32(seed);
    var season = (C.season && C.season().id) || 'summer';
    var pool = ITEMS.map(function(x, i){ return i; }).filter(function(i){
      if(DP_NEW[ITEMS[i]] != null && n < DP_NEW[ITEMS[i]]) return false;
      return season === 'winter' ? SUMMER.indexOf(ITEMS[i]) < 0 : WINTER.indexOf(ITEMS[i]) < 0;
    });
    for(var p = pool.length - 1; p > 0; p--){ var q = Math.floor(rng()*(p + 1)), tt = pool[p]; pool[p] = pool[q]; pool[q] = tt; }
    var fresh = pool.filter(function(i){ return DP_NEW[ITEMS[i]] === n; })[0];
    if(fresh != null){ pool.splice(pool.indexOf(fresh), 1); pool.unshift(fresh); }

    var best = null, target = P.order ? (n <= 20 ? 24 : 22) : n <= 3 ? 24 : n <= 8 ? 21 : n <= 20 ? 17 : n <= 45 ? 14 : 12;
    for(var tries = 0; tries < (P.order ? 26 : 14); tries++){
      var d = deal(P, rng, pool), wins = 0, sum = 0, own = simulate(d, rng, d.seq); if(!own) continue;
      for(var r = 0; r < 24; r++){ var g = simulate(d, rng); if(g){ wins++; sum += g.peak; } }
      d.wins = wins; d.par = Math.max(1, own.peak, wins ? Math.round(sum/wins) : 0);
      if(!best || Math.abs(wins - target) < Math.abs(best.wins - target)) best = d;
      if(Math.abs(wins - target) <= 2) break;
    }

    var special = -1;
    if(P.star){
      var inCool = {}; best.tiles.forEach(function(t){ if(t.q) inCool[t.k] = 1; });
      var cand = best.kinds.filter(function(k){ return !inCool[k]; }); if(!cand.length) cand = best.kinds;
      special = cand[Math.floor(rng()*cand.length)];
    }
    return {P:P, tiles:best.tiles, people:best.people, wins:best.wins, par:best.par, seq:best.seq, special:special};
  }


  function create(level, n, api){
    preload();
    var f0 = fresh(level), S = {ord:f0.ord, tiles:f0.tiles, people:f0.people, seat:f0.seat, next:f0.next, tray:[], fly:[], history:[], view:[], done:false, lucie:0, hopTray:0,
             cats:[], catFx:[], coolT:{1:0, 2:0}, special:level.special != null ? level.special : -1, starDone:false,
             time:0, over:false, winT:-1, peak:0,
             parts:[], floats:[], shake:-1, winWait:0, intro:0, motes:motes(), hint:-1, hintT:0, tut:api.firstTime ? 1 : 0, earned:0};
    var SLOTS = Math.min(7, level.P.slots + (api.fails >= 2 ? 1 : 0)), par = Math.min(SLOTS - 2, level.par || 3), G = null, inst = {status:'play', result:null, lose:null, tip:null, boosters:['undo', 'hint'], subtitle:null, showHud:true, clayLight:true};

    (function(){
      var fr = freeList(S.tiles).filter(function(i){ return !S.tiles[i].q; });
      for(var c0 = 0; c0 < ((level.P && level.P.cats) || 0) && fr.length > 3; c0++){ var at = (n*3 + c0*7) % fr.length; S.cats.push(fr[at]); fr.splice(at, 1); }
    })();
    (function(){ var said = false, has = {};

      [['dp_order', 'dpOrderTip', S.ord], ['dp_bags', 'dpBagsTip', !api.firstTime && !S.ord], ['dp_wait', 'newDpWait', n >= 4 && !C.save.relax && !api.firstTime], ['dp_cat', 'dpCatTip', S.cats.length > 0], ['dp_cool', 'dpCoolTip', S.tiles.some(function(t){ return t.q; })], ['dp_star', 'dpStarTip', S.special >= 0]].forEach(function(q){
        if(!said && q[2]) said = C.newTip(inst, api, q[0], q[1]);
      });
      level.tiles.forEach(function(t){ has[ITEMS[t.k]] = 1; });
      Object.keys(DP_NEW).forEach(function(nm){ if(!said && has[nm]) said = C.newTip(inst, api, 'dpn_' + nm, 'newDp_' + nm.slice(3)); });
    })();
    function who(i){ return PEOPLE[(i + n*2) % PEOPLE.length]; }




    var PATIENT = n >= 4 && !C.save.relax && !api.firstTime, WAITS = {}, STAY = (function(){
      var st = fresh(level), seq = level.seq || [], cur = st.seat.slice(), since = {}, stay = {}, taps = 0; cur.forEach(function(p){ if(p >= 0) since[p] = 0; });
      seq.forEach(function(ti){ taps++; put(st, level.tiles[ti].k).forEach(function(e){ if(!e.full) return; var out = cur[e.s]; if(out >= 0) stay[out] = taps - (since[out] || 0); cur[e.s] = e.next; if(e.next >= 0) since[e.next] = taps; }); });
      return stay; })();
    function waitOf(p){
      if(WAITS[p]) return WAITS[p]; var V = Math.max(1, S.seat.filter(function(q){ return q >= 0; }).length), taps = Math.max(3, STAY[p] || 3*V), sec = 3.6 - 1.4*Math.min(1, n/48);
      return (WAITS[p] = {t:0, max:Math.round((9 + taps*sec)*(S.time < 1 ? 1.2 : 1)*(n < 2 ? 1.15 : 1)*(api.fails ? 1.25 : 1)*(api.hard ? .88 : 1)*(api.room || 1)), cross:0, pop:0}); }
    function more(ask){ var w = PATIENT && !S.over && !S.done ? S.view.filter(function(v){ return v.cur >= 0 && v.ph === 'wait'; }).map(function(v){ return waitOf(v.cur); }).filter(function(v){ return v.t > 2 && !v.cross; }) : []; if(!ask) w.forEach(function(v){ v.t = Math.max(0, v.t - 20); }); return w.length > 0; }
    more.has = PATIENT;
    function waitStep(dt){
      if(!PATIENT || S.over || S.done) return;
      S.view.forEach(function(v, i){ if(v.cur < 0 || v.ph !== 'wait') return; var w = waitOf(v.cur), p = S.people[v.cur]; if(w.pop > 0) w.pop -= dt; if(!S.go || w.cross || (p.got[0] && p.got[1] && p.got[2])) return; w.t += dt;
        if(w.t >= w.max){ w.cross = 1; w.pop = 1; S.crossN = (S.crossN || 0) + 1; var r = seatRect(i); float(r.x + r.w/2, r.y + r.h*.3, C.t('syLate'), '#ff8a65', 17); sound('grumble', .6, 1, C.sfx.bumpTone); C.haptic(20); if(api.stat) api.stat('dep_cross'); } });
    }
    function waitBar(c, i, v, lx, ly, lw){
      if(!PATIENT || S.done || v.ph !== 'wait') return; var w = waitOf(v.cur), u = 1 - w.t/w.max, bw = lw - 8, x = lx + 4, y = ly - 17, low = u < .25 && !w.cross && !C.save.calm ? Math.sin(S.time*14)*1.2 : 0;
      C.claySlab(c, x - 5 + low, y - 5, bw + 10, 18, 9, '#fbefd9', {lift:2, k:.5, rim:.3, pill:1}); C.clayBar(c, x + low, y, bw, 8, C.clamp(u, .001, 1), u > .5 ? '#6cc487' : u > .25 ? '#f0a030' : '#e8413c');
      if(w.cross && C.nbFace(who(v.cur), true) === who(v.cur)) C.crossFace(c, x + bw/2, y + 4, 11*(1 + .35*Math.max(0, w.pop)));
    }
    function crossCost(){ var k = S.crossN || 0; return !k ? 0 : k <= Math.max(1, Math.round(S.people.length*.2)) ? 1 : 2; }

    function seatView(){ S.people.forEach(function(p){ p.in = p.got.slice(); }); S.view = S.seat.map(function(p){ return {cur:p, ph:p < 0 ? 'none' : 'wait', t:0, queue:[], hop:0}; }); }
    seatView(); S.view.forEach(function(v, i){ v.ph = 'in'; v.t = -.25 - i*.16; });

    function layoutG(g){
      G = g; var W = G.W, H = G.H;
      G.top = Math.max(38, Math.min(52, H*0.07)); G.bot = Math.min(44, H*.055); G.top += C.cutTop || 0;
      var cf = 0.835;
      G.counter = H - G.bot - 92;
      G.bs = Math.max(W/1080, H/1920, G.counter/(cf*1920)); G.bx = (W - 1080*G.bs)/2; G.by = G.counter - cf*1920*G.bs;

      G.card = {x:8, y:G.top + 4, w:W - 16, h:Math.max(92, Math.min(150, H*.162))};
      var bx0 = 10, by0 = G.card.y + G.card.h + 8, bw = W - 20, bh = G.counter - 14 - by0;

      var xs = S.tiles.map(function(t){ return t.x; }), ys = S.tiles.map(function(t){ return t.q ? 0 : t.y; });
      if(S.tiles.some(function(t){ return t.q; })) ys.push(2);
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var spanX = (x1 - x0)/2 + 1, spanY = (y1 - y0)/2 + 1;
      G.T = Math.min(bw/(spanX + 0.3), bh/(spanY + 0.5), 92);
      G.ox = bx0 + (bw - G.T*spanX)/2 - x0*G.T/2; G.oy = by0 + (bh - G.T*spanY)/2 - y0*G.T/2 + G.T*0.15;
      var px = Math.max(4, G.ox + x0*G.T/2 - 13), px1 = Math.min(W - 4, G.ox + x1*G.T/2 + G.T + 13), py = Math.max(G.card.y + G.card.h - 4, G.oy + y0*G.T/2 - G.T*.34 - 10); G.pile = {x:px, y:py, w:px1 - px, h:G.counter + 2 - py};
      var tw = Math.min(W - 16, SLOTS*58 + 40), th = Math.min(W - 16, 446)*.218; G.tray = {x:(W - tw)/2, y:G.counter + 8, w:tw, h:th};
      G.slot = (tw - 34)/SLOTS;
    }
    function coolRect(q){ var h = G.T*1.92, w = h*379/640; return {x:G.ox + coolX(q)*G.T/2 + (G.T - w)/2, y:G.oy + G.T*0.02, w:w, h:h}; }
    function coolLeft(q){ var a = []; S.tiles.forEach(function(t, i){ if(t.q === q && !t.gone) a.push(i); }); return a.sort(function(x, y){ return S.tiles[x].qi - S.tiles[y].qi; }); }
    function tilePos(t){
      if(t.q){ var r = coolRect(t.q); return {x:r.x + r.w*0.40 - G.T/2, y:r.y + r.h*0.74 - G.T/2}; }
      return {x:G.ox + t.x*G.T/2 - t.l*G.T*0.04, y:G.oy + t.y*G.T/2 - t.l*G.T*0.1};
    }
    function slotPos(i){ return {x:G.tray.x + 17 + G.slot*(i + 0.5), y:G.tray.y + G.tray.h*0.46}; }
    function free(){ return freeList(S.tiles); }
    function hitTile(px, py){
      var fr = free(), best = -1, bl = -1;
      fr.forEach(function(i){
        var p = tilePos(S.tiles[i]);
        if(S.tiles[i].q){ var r = coolRect(S.tiles[i].q); if(px >= r.x - 3 && px <= r.x + r.w + 3 && py >= r.y - 3 && py <= r.y + r.h + 3 && bl < 0){ bl = 0; best = i; } return; }
        if(px >= p.x - 3 && px <= p.x + G.T + 3 && py >= p.y - 3 && py <= p.y + G.T + 3 && S.tiles[i].l > bl){ bl = S.tiles[i].l; best = i; }
      });
      return best;
    }

    function tapTile(i, at0){
      if(i < 0 || S.over) return;
      var ci = S.cats.indexOf(i);
      if(ci >= 0){ hopCat(ci); return; }
      var t = S.tiles[i];
      S.history.push({tiles:S.tiles.map(function(x){ return x.gone; }), tray:S.tray.slice(), got:JSON.stringify(S.people.map(function(p){ return p.got; })), seat:S.seat.slice(), next:S.next, peak:S.peak, cats:S.cats.slice(), star:S.starDone});
      t.gone = true; S.tut = 0; S.hint = -1; S.go = true;
      if(t.q) S.coolT[t.q] = 0.22;
      if(S.cats.length && S.tiles.filter(function(x){ return !x.gone; }).length <= 9){
        S.cats.forEach(function(ct){ var a = catAt(ct); S.catFx.push({x0:a.x, y0:a.y, x1:a.x + (a.x < G.W/2 ? -1 : 1)*G.T*1.5, y1:G.counter - G.T*0.3, t:0, T:0.5, leave:true, to:-1}); });
        S.cats = [];
      }
      var from = at0 ? {x:at0.x - G.T/2, y:at0.y - G.T/2} : tilePos(t), was = S.tray.map(function(k, i){ return slotPos(i); }), ev = put(S, t.k), n0 = 0;
      ev.forEach(function(e){
        if(e.tray != null){ var to = slotPos(e.tray); S.fly.push({k:e.k, x0:from.x + G.T/2, y0:from.y + G.T/2, tx:to.x, ty:to.y, at:e.tray, t:0, low:!!at0}); S.hopTray = .3; }
        else if(e.bag != null){ var a = e.from < 0 ? {x:from.x + G.T/2, y:from.y + G.T/2, s:G.T} : {x:was[e.from].x, y:was[e.from].y, s:G.slot*.96}; if(e.from >= 0) was.splice(e.from, 1);
          S.fly.push({k:e.k, x0:a.x, y0:a.y, s0:a.s, bag:e.bag, seat:e.s, j:e.j, t:e.from < 0 ? 0 : -.05*(++n0), low:!!at0 && e.from < 0}); }
        else S.view[e.s].queue.push(e.next);
      });
      S.peak = Math.max(S.peak, S.tray.length);
      sound('pick*', .6, 1, C.sfx.liftTone); C.haptic(6);
      if(ev.some(function(e){ return e.bag != null; }) && C.step) C.step();
      if(n0 && C.sfx.chime){
        for(var ch = 0; ch < Math.min(7, n0); ch++) setTimeout(function(ch){ C.sfx.chime(3 + ch); C.haptic(6); }, 150 + ch*95, ch);
        if(n0 >= 2){ var cg = slotPos(0); C.fx.burst((slotPos(Math.max(0, SLOTS - 1)).x + cg.x)/2, cg.y - 14, 5 + n0*3, 'stars', {size:15, spread:2.4}); }
        if(n0 >= 3) C.fx.praise(n0 >= 4 ? 'wow' : 'super', G.W/2, G.counter - 60, {w:Math.min(180, G.W*.44), T:.9});
      }
      if(ev[0].bag != null && t.k === S.special && !S.starDone){
        S.starDone = true; api.coins(12); S.earned += 12; var bp = bagPos(ev[0].s); float(bp.x, bp.y + 30, '+12', '#ffd34d', 22); if(C.sfx.star) C.sfx.star(2); if(api.stat) api.stat('dep_special');
      }
      if(S.tiles.every(function(x){ return x.gone; }) && !S.tray.length){ S.over = true; S.done = true;
      } else if(S.tray.length >= SLOTS){
        S.rescued = true; S.over = true; S.fullN = (S.fullN || 0) + 1;
        if(!S.ord || S.fullN < 3 || C.save.relax) setTimeout(function(){ if(inst.status === 'play' && S.tray.length >= SLOTS) rescue(); }, 520); else
        setTimeout(function(){ if(S.over && inst.status === 'play' && S.tray.length >= SLOTS){ inst.status = 'lost'; inst.lose = {title:C.t('stuckDep'), sub:C.t(S.ord ? 'stuckDepOrd' : 'stuckDepSub'), extraStop:false, undo:!S.ord}; api.refresh(); } }, 500);
      }
      api.refresh();
    }

    function catAt(i){ var p = tilePos(S.tiles[i]); return {x:p.x + G.T*0.56, y:p.y + G.T*0.7}; }
    function hopCat(ci){
      var from = S.cats[ci], a = catAt(from), F = S.tiles[from];
      var fr = free().filter(function(i){ return !S.tiles[i].q && i !== from && S.cats.indexOf(i) < 0; });
      S.hint = -1; S.tut = 0;
      if(!fr.length){
        S.cats.splice(ci, 1);
        S.catFx.push({x0:a.x, y0:a.y, x1:a.x + (a.x < G.W/2 ? -1 : 1)*G.T*1.5, y1:G.counter - G.T*0.3, t:0, T:0.5, leave:true, to:-1});
      } else {
        var inTray = {}; S.tray.forEach(function(k){ inTray[k] = 1; });
        var calm = fr.filter(function(i){ return !inTray[S.tiles[i].k] && S.tiles[i].k !== F.k; }); if(calm.length) fr = calm;
        fr.sort(function(p, q){ var P = S.tiles[p], Q = S.tiles[q]; return (Math.abs(Q.x - F.x) + Math.abs(Q.y - F.y)) - (Math.abs(P.x - F.x) + Math.abs(P.y - F.y)); });
        var to = fr[Math.floor(Math.random()*Math.min(3, fr.length))], b = catAt(to);
        S.cats[ci] = to; S.catFx.push({x0:a.x, y0:a.y, x1:b.x, y1:b.y, t:0, T:0.34, leave:false, to:to});
      }
      sound('ui_whoosh', .35, 1.5, C.sfx.liftTone); C.haptic(8); api.refresh();
    }

    function seatRect(i){ var w = G.card.w/S.view.length; return {x:G.card.x + i*w, y:G.card.y, w:w, h:G.card.h}; }
    function bagPos(i){ var r = seatRect(i), v = S.view.length; return {x:r.x + r.w*(v > 2 ? .73 : .68), y:r.y + r.h*.47}; }
    function landed(f){
      var v = S.view[f.seat], p = S.people[f.bag], b = bagPos(f.seat); p.in[f.j] = 1; v.hop = .34;
      C.fx.burst(b.x, b.y - 8, 4, 'mix'); sound('basket', .55, 1 + .08*(p.in[0] + p.in[1] + p.in[2]), C.sfx.dropTone); C.haptic(8);
      if(p.in[0] && p.in[1] && p.in[2]){
        v.ph = 'thanks'; v.t = 0; v.say = C.t('dpThanks' + (1 + (f.bag + n) % 4)); if(!(PATIENT && waitOf(f.bag).cross)){ api.coins(2); S.earned += 2; } if(api.stat) api.stat('serve');
        burst(b.x, b.y, '#ffd34d', 12); sound('pack', .8, 1, C.sfx.clear); sound('register', .45); C.haptic([10, 20, 10]);
      }
    }


    function rescue(){
      var i, j, need = {}, k; S.people.forEach(function(p, m){ p.want.forEach(function(v, q){ if(!p.got[q] && need[v] == null) need[v] = m; }); });
      S.tray.slice().sort(function(a, b){ return need[b] - need[a]; }).slice(0, 3).forEach(function(v){
        S.tray.splice(S.tray.indexOf(v), 1);
        for(j = S.history.length - 1, i = -1; j >= 0 && i < 0; j--) S.tiles.forEach(function(t, m){ if(i < 0 && t.gone && t.k === v && !S.history[j].tiles[m]) i = m; });
        if(i < 0) S.tiles.forEach(function(t, m){ if(t.gone && t.k === v) i = m; });
        if(i >= 0){ S.tiles[i].gone = false; var p = tilePos(S.tiles[i]); burst(p.x + G.T/2, p.y + G.T/2, '#ffe9b8', 8); }
      });
      var fr = free().filter(function(m){ return !S.tiles[m].q; }), used = {}, asks = [];
      S.seat.forEach(function(q){ if(q >= 0) S.people[q].want.forEach(function(v, a){ if(!S.people[q].got[a]) asks.push(v); }); });
      if(S.ord){ asks = []; for(j = 0; j < 3; j++) S.seat.forEach(function(q){ if(q < 0) return; var g = S.people[q].got, o = g[0] + g[1] + g[2] + j; if(o < 3) asks.push(S.people[q].want[o]); }); }
      asks.forEach(function(v){ for(var a = 0; a < fr.length; a++) if(!used[fr[a]] && S.tiles[fr[a]].k === v){ used[fr[a]] = 1; return; }
        for(var b = 0; b < fr.length; b++){ var m = fr[b]; if(used[m] || asks.indexOf(S.tiles[m].k) >= 0) continue;
          for(a = 0; a < S.tiles.length; a++){ var t = S.tiles[a]; if(t.gone || t.q || t.k !== v || used[a] || fr.indexOf(a) >= 0) continue;
            k = S.tiles[m].k; S.tiles[m].k = v; t.k = k; used[m] = 1; var p = tilePos(S.tiles[m]); burst(p.x + G.T/2, p.y + G.T/2, '#ffd34d', 6); return; } } });
      S.history = []; S.hint = -1; S.fly = []; seatView(); S.over = false; S.winT = -1; S.winWait = 0;
      sound('ui_whoosh', .5, 1.1, C.sfx.coin); C.haptic([10, 30, 14]); api.toast(C.t(S.ord && !C.save.relax ? (S.fullN === 1 ? 'dpFull1' : 'dpFull2') : 'rescueDep')); if(api.stat) api.stat('rescue'); if(api.repaint) api.repaint(); api.refresh();
    }
    function undo(){
      if(S.winT >= 0 || !S.history.length){ if(!S.history.length) api.toast(C.t('noMoves')); return false; }
      if(!api.spend(C.COST.undo)) return false;
      var h = S.history.pop();
      S.tiles.forEach(function(t, i){ t.gone = h.tiles[i]; }); S.tray = h.tray; S.seat = h.seat; S.next = h.next; S.starDone = h.star; JSON.parse(h.got).forEach(function(q, i){ S.people[i].got = q; }); seatView(); S.done = false;
      if(h.cats){ S.cats = h.cats.slice(); S.catFx = []; }
      S.peak = h.peak; S.fly = []; S.over = false; S.winT = -1; S.winWait = 0; inst.status = 'play'; inst.lose = null;
      sound('ui_whoosh', .4, 1.2, C.sfx.liftTone); api.refresh(); return true;
    }
    function hint(){
      if(S.over) return false;
      if(!api.spend(C.COST.hint)) return false;
      S.hint = inst.nextMove(); S.hintT = 5; C.sfx.coin(); return true;
    }
    function burst(x, y, col, k){
      C.fx.burst(x, y, Math.min(9, Math.max(3, Math.round(k*0.6))), 'mix');
      for(var i = 0; i < k; i++){ var a = Math.random()*6.28, sp = 60 + Math.random()*150;
        S.parts.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 90, rot:Math.random()*6, vr:(Math.random() - .5)*12, life:0, T:.6 + Math.random()*.4, c:Math.random() < .4 ? '#fff' : col}); }
    }
    function float(x, y, text, col, size){ S.floats.push({x:x, y:y, text:text, color:col, size:size, t:0, T:1}); }




    var DP_BGS = [['dp_bg_plateau', 'spring summer'], ['dp_bg_oldmtl', 'fall'], ['dp_bg_mileend', 'winter'],
                  ['dp_bg_italy', 'spring summer fall'], ['dp_bg_night', 'fall winter'], ['dp_bg_chinatown', 'winter'], ['dp_bg_storm', 'winter']],
        DP_CF = {dp_bg:0.835, dp_bg_plateau:0.705, dp_bg_oldmtl:0.66, dp_bg_mileend:0.67, dp_bg_italy:0.745, dp_bg_night:0.744, dp_bg_chinatown:0.745, dp_bg_storm:0.762};
    function paintStatic(c){
      var nm = C.placeBgName ? C.placeBgName('dp_bg', DP_BGS) : 'dp_bg', bg = img(nm), cf = DP_CF[nm] || 0.835;
      if(!bg){ bg = img('dp_bg'); cf = 0.835; nm = 'dp_bg'; }
      var bs = Math.max(G.W/1080, G.H/1920, G.counter/(cf*1920)), bx = (G.W - 1080*bs)/2, by = G.counter - cf*1920*bs;
      if(bg){ c.drawImage(bg, bx, by, 1080*bs, 1920*bs); if(C.amb) C.amb.bg(nm, bx, by, bs); }
      else { c.fillStyle = '#efe3c8'; c.fillRect(0, 0, G.W, G.H); }
      if(by + 1920*bs < G.H){ c.fillStyle = '#8a5a34'; c.fillRect(0, by + 1920*bs, G.W, G.H); }

      var q = G.pile; if(q){
        C.softRect(c, q.x + 4, q.y + 6, q.w, q.h, 20, .26, 1); C.claySlab(c, q.x, q.y, q.w, q.h, 20, '#b98a5e', {lift:3, k:.6, rim:.25}); C.claySlab(c, q.x + 7, q.y + 7, q.w - 14, q.h - 14, 15, '#dcb888', {lift:0, k:.45, rim:.15});
        c.save(); C.rrect(c, q.x + 7, q.y + 7, q.w - 14, q.h - 14, 15); c.clip(); var n0 = Math.max(3, Math.round(q.h/64)), i0; for(i0 = 1; i0 < n0; i0++){ var yy = q.y + 7 + (q.h - 14)*i0/n0; c.fillStyle = 'rgba(112,72,40,.20)'; c.fillRect(q.x, yy, q.w, 2); c.fillStyle = 'rgba(255,240,214,.20)'; c.fillRect(q.x, yy + 2, q.w, 1.5); }
        var g1 = c.createLinearGradient(0, q.y + 7, 0, q.y + 30); g1.addColorStop(0, 'rgba(84,50,26,.34)'); g1.addColorStop(1, 'rgba(84,50,26,0)'); c.fillStyle = g1; c.fillRect(q.x, q.y + 7, q.w, 24); g1 = c.createLinearGradient(q.x + 7, 0, q.x + 24, 0); g1.addColorStop(0, 'rgba(84,50,26,.26)'); g1.addColorStop(1, 'rgba(84,50,26,0)'); c.fillStyle = g1; c.fillRect(q.x + 7, q.y, 18, q.h); c.restore();
      }
    }


    var DISC = {};
    function disc(k, s){
      var key = k + ':' + Math.round(s); if(DISC[key]) return DISC[key];
      var d = Math.ceil(s*0.84), cv = document.createElement('canvas'); cv.width = cv.height = d;
      var x = cv.getContext('2d'), col = KCOL[k % KCOL.length], r = d/2;
      var g = x.createRadialGradient(r*0.8, r*0.7, r*0.1, r, r, r);
      g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      x.fillStyle = g; x.beginPath(); x.arc(r, r, r - 1, 0, 6.283); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(1.5, d*0.04); x.beginPath(); x.arc(r, r, r - d*0.05, Math.PI*1.05, Math.PI*1.6); x.stroke();
      return (DISC[key] = cv);
    }
    function drawTile(c, k, x, y, s, dim, lift){
      var tl = img('dp_tile'), it = img(ITEMS[k]);
      c.save();
      if(tl && C.drawLit) C.drawLit(c, tl, x + s/2, y + s/2 - (lift || 0), s, s, {lift:4 + (lift || 0), shade:0.8});
      else {
        C.softRect(c, x + s*0.04, y + s*0.08, s, s, s*0.18, .22, 1);
        if(tl) c.drawImage(tl, x, y - (lift || 0), s, s); else { c.fillStyle = '#f3ead8'; C.rrect(c, x, y, s, s, s*0.18); c.fill(); }
      }
      var dc = disc(k, s); c.save(); c.globalAlpha *= .5; c.drawImage(dc, x + (s - dc.width)/2, y + (s - dc.height)/2 - (lift || 0), dc.width, dc.height); c.restore();
      if(it){ var iw = s*0.98, ih = iw*it.height/it.width; if(ih > s*1.02){ ih = s*1.02; iw = ih*it.width/it.height; }
        if(C.drawLit) C.drawLit(c, it, x + s/2, y + s/2 - s*0.075 - (lift || 0), iw, ih, {lift:s*0.085, shade:0.9, soft:0.8, shadow:0.46});
        else c.drawImage(it, x + (s - iw)/2, y + (s - ih)/2 - s*0.02 - (lift || 0), iw, ih); }
      if(dim){ c.fillStyle = 'rgba(70,45,25,' + (dim*0.62) + ')'; C.rrect(c, x, y, s, s, s*0.18); c.fill(); }
      c.restore();
    }

    function drawPeople(c){
      S.view.forEach(function(v, i){
        if(v.cur < 0 || v.ph === 'none') return;
        var r = seatRect(i), p = S.people[v.cur], im = img(C.nbFace(who(v.cur), PATIENT && WAITS[v.cur] && WAITS[v.cur].cross && v.ph === 'wait')) || img(who(v.cur)), n3 = S.view.length > 2, k = v.ph === 'in' ? C.easeOutBack(C.clamp(v.t/.38, 0, 1)) : 1, out = v.ph === 'out' ? C.easeInOut(C.clamp(v.t/.34, 0, 1)) : 0, joy = v.ph === 'thanks' ? Math.abs(Math.sin(v.t*8))*7*(1 - v.t/.8) : 0;
        if(v.ph === 'in' && v.t <= 0) return;
        var side = i === 0 ? -1 : i === S.view.length - 1 ? 1 : 0, dx = side*r.w*.9*out, dy = (side ? 0 : -r.h*out) + (1 - k)*r.h*.5, ls = Math.min(r.h*.31, (r.w - 14)/3 - 1), ly = r.y + r.h - ls - 5, a0 = (v.ph === 'in' ? C.clamp(v.t/.2, 0, 1) : 1)*(1 - out);
        c.save(); c.translate(dx, dy); c.globalAlpha = a0;
        if(im){ var h = (ly - r.y)*1.32, w = h*im.width/im.height; C.body(c, im, r.x + r.w*(n3 ? .36 : .37), ly + 4 - joy, w, h, S.time + i, {seed:v.cur*1.7 + i, big:1.4, turn:v.ph === 'thanks' ? 0 : .25}); }

        var b = bagPos(i), hop = v.hop > 0 ? Math.sin(v.hop/.34*Math.PI) : 0, full = v.ph === 'thanks' && v.t > .16 || v.ph === 'out', bi = img(full ? 'bk_bag_new' : 'bk_bagempty'), bh = (ly - r.y)*.74, bw = bi ? bh*bi.width/bi.height : bh*.75, by = ly + 3 - bh/2 - joy*1.3;
        if(!full) p.want.forEach(function(q, j){ if(!p.in[j]) return; drawItem(c, q, b.x + (j - 1)*bw*.27, by - bh*.47 - hop*3 + (j === 1 ? -3 : 0), bw*.62, 1); });
        if(bi){ c.save(); c.translate(b.x, by + bh/2); c.scale(1 + hop*.1, 1 - hop*.1); if(!full) { c.beginPath(); c.rect(-bw, -bh*.93, bw*2, bh*1.2); c.clip(); } if(C.drawLit) C.drawLit(c, bi, 0, -bh/2, bw, bh, {lift:4, shade:.7}); else c.drawImage(bi, -bw/2, -bh, bw, bh); c.restore(); }

        var lw = ls*3 + 12, lx = r.x + (r.w - lw)/2; C.clayCard(c, lx - 2, ly - 3, lw + 4, ls + 7); waitBar(c, i, v, lx, ly, lw);
        var nx = S.ord && v.ph !== 'thanks' && v.ph !== 'out' ? p.got[0] + p.got[1] + p.got[2] : -1;
        p.want.forEach(function(q, j){ var x = lx + 4 + j*(ls + 2), dc = disc(q, ls), inb = p.in[j], isN = j === nx, wait = nx >= 0 && j > nx, br = isN ? .5 + .5*Math.sin(S.time*4 + i) : 0;
          if(isN){ c.save(); c.globalAlpha = a0; C.clayCard(c, x - 3 - br, ly - 4 - br, ls + 6 + br*2, ls + 8 + br*2, '#ffd98a'); c.restore(); }
          c.save(); c.globalAlpha = a0*(inb ? .35 : wait ? .25 : .55); c.drawImage(dc, x + (ls - dc.width)/2, ly + (ls - dc.height)/2); c.restore();
          drawItem(c, q, x + ls/2, ly + ls/2, ls*(wait ? .74 : isN ? .98 + br*.04 : .94), inb ? .4 : wait ? .62 : 1);
          if(inb){ c.save(); c.lineCap = c.lineJoin = 'round'; [['rgba(40,90,50,.45)', 6.5, 1.5], ['#58b368', 5, 0], ['rgba(255,255,255,.5)', 1.6, -1.2]].forEach(function(z){ c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(x + ls*.24, ly + ls*.54 + z[2]); c.lineTo(x + ls*.44, ly + ls*.74 + z[2]); c.lineTo(x + ls*.8, ly + ls*.3 + z[2]); c.stroke(); }); c.restore(); } });
        c.restore();
        if(v.ph === 'thanks' && v.say){ var u = C.easeOutBack(C.clamp(v.t/.2, 0, 1)); c.save(); c.font = '600 14px "Fredoka", sans-serif'; var tw = c.measureText(v.say).width + 20, bx = C.clamp(r.x + r.w/2, tw/2 + 6, G.W - tw/2 - 6); c.translate(bx, r.y - r.h*.22); c.scale(u, u); C.clayCard(c, -tw/2, -13, tw, 26); c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v.say, 0, 1); c.restore(); }
      });
      if(S.lucie > 0){
        var o = img('nb_owner'), g = G.card, e = C.easeOutBack(C.clamp(S.lucie/.4, 0, 1)); if(!o) return; var oh = g.h*1.02, ow = oh*o.width/o.height, jump = Math.abs(Math.sin(S.lucie*6))*6;
        c.save(); c.globalAlpha = C.clamp(S.lucie/.2, 0, 1); C.body(c, o, G.W*.5, g.y + g.h - 28 + (1 - e)*g.h*.5 - jump, ow, oh, S.time, {seed:4, big:1.6, turn:0});
        c.font = '600 17px "Fredoka", sans-serif'; var say = C.t('dpAllHave'), sw = Math.min(G.W*.8, c.measureText(say).width + 34); c.translate(G.W*.5, g.y + g.h - 18); c.scale(e, e); C.clayCard(c, -sw/2, -18, sw, 36); c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(say, 0, 1); c.restore();
      }
    }

    function drawItem(c, k, cx, cy, s, a){
      var it = img(ITEMS[k]); if(!it || !it.width) return;
      var iw = s, ih = iw*it.height/it.width; if(ih > s){ ih = s; iw = ih*it.width/it.height; }
      c.save(); c.globalAlpha *= a; c.drawImage(it, cx - iw/2, cy - ih/2, iw, ih); c.restore();
    }
    function drawTag(c, x, y, s, seed){
      var im = img('dp_startag'); if(!im || !im.width) return;
      var g = 0.5 + 0.5*Math.sin(S.time*3 + seed);
      c.save(); c.translate(x, y);
      var gl = c.createRadialGradient(0, s*0.52, 0, 0, s*0.52, s*0.62); gl.addColorStop(0, 'rgba(255,214,90,' + (0.5 + 0.25*g).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,214,90,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(0, s*0.52, s*0.62, 0, 6.283); c.fill();
      c.rotate(Math.sin(S.time*2.2 + seed)*0.14);
      c.shadowColor = 'rgba(60,35,15,.45)'; c.shadowBlur = 3; c.shadowOffsetY = 2;
      c.drawImage(im, -s*0.39, -s*0.06, s*0.78, s); c.restore();
    }
    function drawCoolers(c){
      [1, 2].forEach(function(q){
        if(!S.tiles.some(function(t){ return t.q === q; })) return;
        var r = coolRect(q), im = img('dp_cooler'), left = coolLeft(q), k = C.clamp((S.intro - 0.25)/0.38, 0, 1);
        c.save(); c.globalAlpha = Math.min(1, k*3); c.translate(0, (C.easeOutBack(k) - 1)*G.T*1.4);
        if(im && im.width){ if(C.drawLit) C.drawLit(c, im, r.x + r.w/2, r.y + r.h/2, r.w, r.h, {lift:5, shade:0.8}); else c.drawImage(im, r.x, r.y, r.w, r.h); }
        var gx = r.x + r.w*0.40, gy0 = r.y + r.h*0.14, gy1 = r.y + r.h*0.87, s = Math.min(G.T*0.6, (gy1 - gy0)/Math.max(3, left.length));
        var slide = S.coolT[q] > 0 ? s*C.easeInOut(S.coolT[q]/0.22) : 0;
        left.forEach(function(i, j){
          var cy = gy1 - s*(j + 0.5) - slide, front = j === 0;
          if((S.hold && S.hold.i === i && S.hold.moved) || (S.back && S.back.i === i)) return;
          drawItem(c, S.tiles[i].k, gx, cy + (front && !S.over ? Math.sin(S.time*3)*1.2 : 0), s*(front ? 0.96 : 0.8), front ? 1 : 0.62);
        });
        c.fillStyle = 'rgba(222,242,252,.2)'; C.rrect(c, r.x + r.w*0.13, gy0 - r.h*0.03, r.w*0.55, gy1 - gy0 + r.h*0.06, r.w*0.06); c.fill();
        if(left.length && S.hint === left[0]){ c.strokeStyle = '#ffd34d'; c.lineWidth = 3; c.globalAlpha = .6 + .4*Math.sin(S.time*6); C.rrect(c, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); c.stroke(); }
        c.restore();
      });
    }
    function drawCat(c, x, y, sq, a){
      var im = img('dp_cat'); if(!im || !im.width) return;
      var w = G.T*0.86, h = w*385/608, br = 1 + 0.035*Math.sin(S.time*2.1);
      c.save(); c.globalAlpha *= a; c.translate(x, y + h*0.5); c.scale(1 + sq*0.12, br*(1 - sq*0.18));
      if(C.drawLit) C.drawLit(c, im, 0, -h*0.5, w, h, {lift:3, shade:0.75}); else c.drawImage(im, -w/2, -h, w, h);
      c.restore();
    }
    function drawCats(c){
      var a0 = C.clamp((S.intro - 0.8)/0.25, 0, 1);
      S.cats.forEach(function(i){
        if(a0 <= 0 || S.catFx.some(function(f){ return f.to === i; })) return;
        var p = catAt(i); drawCat(c, p.x, p.y, 0, a0);
      });
      S.catFx.forEach(function(f){
        var u = Math.min(1, f.t/f.T), e = C.easeInOut(u), x = f.x0 + (f.x1 - f.x0)*e, y = f.y0 + (f.y1 - f.y0)*e - Math.sin(u*Math.PI)*G.T*0.9;
        drawCat(c, x, y, u > 0.85 ? (u - 0.85)/0.15 : 0, f.leave ? 1 - u*u : 1);
      });
    }
    function draw(c){

      var fr = free(), isFree = {};
      fr.forEach(function(i){ isFree[i] = 1; });
      var order = S.tiles.map(function(t, i){ return i; }).filter(function(i){ return !S.tiles[i].gone && !S.tiles[i].q; }).sort(function(a, b){
        var A = S.tiles[a], B = S.tiles[b]; return A.l - B.l || A.y - B.y || A.x - B.x; });

      S.motes.forEach(function(m){ var a = 0.18 + 0.16*Math.sin(S.time*1.3 + m.ph);
        c.fillStyle = 'rgba(255,248,226,' + a.toFixed(3) + ')'; c.beginPath(); c.arc(m.x*G.W, m.y*G.H, m.r, 0, 6.283); c.fill(); });
      order.forEach(function(i, n){
        var t = S.tiles[i], p = tilePos(t), sh = S.shake === i ? Math.sin(S.time*60)*2 : 0;
        var k = C.clamp((S.intro - t.l*0.13 - (n % 9)*0.018)/0.38, 0, 1);
        if(k < 1){ c.save(); c.globalAlpha = Math.min(1, k*3); drawTile(c, t.k, p.x + sh, p.y + (C.easeOutBack(k) - 1)*G.T*1.4, G.T, isFree[i] ? 0 : 0.38); c.restore(); return; }
        if((S.hold && S.hold.i === i && S.hold.moved) || (S.back && S.back.i === i)) return;
        var pr = S.hold && S.hold.i === i ? C.easeInOut(Math.min(1, S.hold.t/0.09))*0.05 : 0; if(!pr && C.pressed() === 't' + i) pr = C.pressK('t' + i) - 1;
        drawTile(c, t.k, p.x + sh - G.T*pr/2, p.y - G.T*pr*1.3, G.T*(1 + pr), isFree[i] ? 0 : 0.38);
        if(t.k === S.special && !S.starDone){ c.save(); if(!isFree[i]) c.globalAlpha = 0.8; drawTag(c, p.x + sh + G.T*0.8, p.y - G.T*0.1, G.T*0.56, i); c.restore(); }
        if(S.hint === i){ c.save(); c.strokeStyle = '#ffd34d'; c.lineWidth = 3; c.globalAlpha = .6 + .4*Math.sin(S.time*6); C.rrect(c, p.x - 3, p.y - 3, G.T + 6, G.T + 6, 12); c.stroke(); c.restore(); }
      });
      drawCoolers(c); drawCats(c);

      var tr = img('dp_tray');
      if(tr) c.drawImage(tr, G.tray.x, G.tray.y, G.tray.w, G.tray.h);
      if(S.ord) for(var hi = 0; hi < SLOTS; hi++){
        var hp = slotPos(hi), hx = hp.x + (G.tray.x + G.tray.w/2 - hp.x)*.07, hy0 = G.tray.y + G.tray.h*.44, rx = Math.min(G.slot*.36, G.tray.h*.42), ry = G.tray.h*.145, hg = c.createLinearGradient(0, hy0 - ry, 0, hy0 + ry);
        hg.addColorStop(0, 'rgba(70,30,10,.55)'); hg.addColorStop(.6, 'rgba(70,30,10,.26)'); hg.addColorStop(1, 'rgba(255,214,170,.34)');
        c.fillStyle = hg; c.beginPath(); c.ellipse(hx, hy0, rx, ry, 0, 0, 7); c.fill();
      }
      var flying = {}; S.fly.forEach(function(f){ if(f.at != null) flying[f.at] = 1; });
      S.tray.forEach(function(k, i){
        if(flying[i]) return;
        var p = slotPos(i), s = Math.min(G.slot*0.96, G.tray.h*0.9);
        drawTile(c, k, p.x - s/2, p.y - s/2, s, 0);
      });
      if(S.tray.length >= SLOTS - 1 && !S.over){
        c.save(); c.strokeStyle = 'rgba(232,65,60,' + (.4 + .3*Math.sin(S.time*6)) + ')'; c.lineWidth = 3; C.rrect(c, G.tray.x + 4, G.tray.y + 2, G.tray.w - 8, G.tray.h - 4, 12); c.stroke(); c.restore();
      }
      var s1 = Math.min(G.slot*0.96, G.tray.h*0.9);
      drawPeople(c);
      S.fly.forEach(function(f){
        var u = C.easeInOut(C.clamp(f.t/(f.bag != null ? .3 : .22), 0, 1)), sA = f.s0 || G.T, to = f.bag != null ? bagPos(f.seat) : {x:f.tx, y:f.ty}, sB = f.bag != null ? G.card.h*.27 : s1, sz = sA + (sB - sA)*u;
        var x = f.x0 + (to.x - f.x0)*u, y = f.y0 + (to.y - f.y0)*u - Math.sin(u*Math.PI)*(f.low ? 6 : f.bag != null ? 18 : 30);
        if(f.bag != null && u > .35) drawItem(c, f.k, x, y, sz*(1 + .15*Math.sin(u*3.1)), 1); else drawTile(c, f.k, x - sz/2, y - sz/2, sz, 0);
      });
      if(S.back){ var bt = S.tiles[S.back.i], bp = tilePos(bt), bu = C.easeInOut(Math.min(1, S.back.t/0.2)); drawTile(c, bt.k, S.back.x - G.T/2 + (bp.x - S.back.x + G.T/2)*bu, S.back.y - G.T/2 + (bp.y - S.back.y + G.T/2)*bu, G.T, 0); }
      if(S.hold && S.hold.moved){
        var hd = S.hold, on = overTray(hd.x, hd.y), hs = G.T*(on ? 0.86 : 1.06), hy = hd.y - G.T*0.35;
        c.save(); c.strokeStyle = 'rgba(255,211,77,' + (on ? 0.95 : 0.45 + 0.25*Math.sin(S.time*6)).toFixed(2) + ')'; c.lineWidth = on ? 4 : 3; C.rrect(c, G.tray.x + 4, G.tray.y + 2, G.tray.w - 8, G.tray.h - 4, 12); c.stroke(); c.restore();
        C.softShade(c, hd.x + 5, hy + G.T*0.62, G.T*0.42, G.T*0.12, .2); c.save(); if(C.lean) C.lean(c, 'dp', hd.x, hy); drawTile(c, S.tiles[hd.i].k, hd.x - hs/2, hy - hs/2, hs, 0); c.restore();
      }
      S.parts.forEach(function(p){ c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1); c.translate(p.x, p.y); C.clayBall(c, 0, 0, 3.2, p.c); c.restore(); });
      S.floats.forEach(function(f){ c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1); c.font = f.size + 'px "Fredoka", sans-serif'; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore(); });
    }

    function update(dt){
      S.time += dt; if(S.hold) S.hold.t += dt; if(S.back && (S.back.t += dt) > 0.2) S.back = null; waitStep(dt);
      if(S.hintT > 0){ S.hintT -= dt; if(S.hintT <= 0) S.hint = -1; }
      S.intro += dt;
      S.motes.forEach(function(m){ m.x += m.vx*dt*3; m.y += m.vy*dt*3; if(m.y < 0.08){ m.y = 0.62; m.x = Math.random(); } if(m.x < 0) m.x += 1; if(m.x > 1) m.x -= 1; });
      if(S.coolT[1] > 0) S.coolT[1] = Math.max(0, S.coolT[1] - dt); if(S.coolT[2] > 0) S.coolT[2] = Math.max(0, S.coolT[2] - dt);
      for(var cf = S.catFx.length - 1; cf >= 0; cf--){ S.catFx[cf].t += dt; if(S.catFx[cf].t >= S.catFx[cf].T) S.catFx.splice(cf, 1); }
      for(var i = S.fly.length - 1; i >= 0; i--){ var fl = S.fly[i];
        if(fl.bag != null && (S.view[fl.seat].cur !== fl.bag || S.view[fl.seat].ph === 'in' && S.view[fl.seat].t < .2)){ fl.t = Math.min(fl.t + dt, 0); continue; }
        fl.t += dt; if(fl.bag != null){ if(fl.t > .3){ S.fly.splice(i, 1); landed(fl); } } else if(fl.t > .24){ S.fly.splice(i, 1); sound('basket', .45, .9, C.sfx.dropTone); } }
      S.view.forEach(function(v, i){ v.t += dt; if(v.hop > 0) v.hop -= dt;
        if(v.ph === 'in' && v.t > .4) { v.ph = 'wait'; v.t = 0; }
        else if(v.ph === 'thanks' && v.t > (S.view[i].queue[0] >= 0 ? .62 : .8)) { v.ph = 'out'; v.t = 0; sound('ui_whoosh', .22, 1.3); }
        else if(v.ph === 'out' && v.t > .34){ v.cur = v.queue.length ? v.queue.shift() : -1; v.ph = v.cur < 0 ? 'none' : 'in'; v.t = 0; if(v.cur >= 0 && C.snd) C.snd('shop_bell', .3, 1); } });
      if(S.done && !S.fly.length && S.view.every(function(v){ return v.ph === 'none'; })){ if(!S.lucie && C.sfx.clear) C.sfx.clear(); S.lucie += dt; if(S.lucie > .7 && S.winT < 0 && inst.status === 'play') S.winT = .1; }
      for(i = S.parts.length - 1; i >= 0; i--){ var p = S.parts[i]; p.life += dt; if(p.life > p.T){ S.parts.splice(i, 1); continue; } p.vy += 520*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt; }
      for(i = S.floats.length - 1; i >= 0; i--){ var f = S.floats[i]; f.t += dt; f.y -= 30*dt; if(f.t > f.T) S.floats.splice(i, 1); }
      if(S.winT > -1 || S.winWait > 0){
        if(S.winWait > 0){ S.winWait -= dt; if(S.winWait <= 0) S.winT = 0; }
        else S.winT += dt;
        if(S.winT > 0.6){ S.winT = -1; inst.status = 'won';
          inst.result = {stars:Math.max(1, (S.peak <= par + 1 ? 3 : S.peak <= par + 2 || S.ord && S.fullN === 1 ? 2 : 1) - crossCost()), coins:S.earned}; if(api.stat) api.stat('win_dep'); api.refresh(); }
      }
    }
    function press(px, py){
      if(S.over) return -1;
      var i = hitTile(px, py);
      if(i < 0){

        for(var j = S.tiles.length - 1; j >= 0; j--){ var t = S.tiles[j]; if(t.gone) continue; var p = tilePos(t);
          if(px >= p.x && px <= p.x + G.T && py >= p.y && py <= p.y + G.T){ S.shake = j; setTimeout(function(){ S.shake = -1; }, 250); C.sfx.bumpTone(); break; } }
        return -1;
      }
      return i;
    }


    function overTray(x, y){ return y > G.tray.y - G.T*0.75 && x > G.tray.x - 20 && x < G.tray.x + G.tray.w + 20; }
    inst.touch = function(x, y){ var i = S.over ? -1 : hitTile(x, y); return i >= 0 ? 't' + i : null; };
    function pointer(kind, x, y){
      if(kind === 'down'){
        S.hold = null; var i = press(x, y); if(i < 0) return;
        if(S.cats.indexOf(i) >= 0){ tapTile(i); return; }
        S.hold = {i:i, sx:x, sy:y, x:x, y:y, moved:false, t:0}; return;
      }
      var h = S.hold; if(!h) return;
      if(kind === 'move'){
        h.x = x; h.y = y;
        if(!h.moved && Math.hypot(x - h.sx, y - h.sy) > 10){ h.moved = true; S.hint = -1; sound('pick*', .35, 1.15, C.sfx.liftTone); C.haptic(5); }
        return;
      }
      S.hold = null; if(S.over || S.tiles[h.i].gone) return;
      if(kind !== 'up'){ if(h.moved) S.back = {i:h.i, x:h.x, y:h.y - G.T*0.35, t:0}; return; }
      if(!h.moved) tapTile(h.i);
      else if(overTray(x, y) || y < G.card.y + G.card.h + G.T*.2) tapTile(h.i, {x:x, y:y - G.T*0.35});
      else { S.back = {i:h.i, x:x, y:y - G.T*0.35, t:0}; sound('ui_whoosh', .25, 1.4, C.sfx.liftTone); }
    }
    function down(px, py){ pointer('down', px, py); pointer('up', px, py); }
    inst.layout = layoutG; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.down = down; inst.pointer = pointer;
    inst.booster = function(id){ return id === 'undo' ? undo() : id === 'hint' ? hint() : false; };
    inst.boosterState = function(id){
      if(id === 'undo') return {disabled:S.winT >= 0 || !S.history.length, on:false, cost:C.COST.undo};
      if(id === 'hint') return {disabled:S.over, on:S.hintT > 0, cost:C.COST.hint};
      return {disabled:true, on:false, cost:0};
    };
    inst.hud = function(){ var left = S.people.filter(function(p){ return !(p.got[0] && p.got[1] && p.got[2]); }).length; return {main:String(left), sub:C.t('depLeft')}; };
    inst.continueAfterLoss = function(){ undo(); };
    inst.placeLow = true;
    inst.limRef = function(){ return PATIENT ? 0 : S.tiles.length; }; inst.waits = function(){ return PATIENT ? S.view.map(function(v){ return v.cur < 0 ? null : waitOf(v.cur); }) : null; }; inst.crossCost = crossCost;
    inst.state = S;
    inst.where = function(i){ var p = tilePos(S.tiles[i]); return {x:p.x + G.T/2, y:p.y + G.T/2}; };

    if(PATIENT) inst.more = more; inst.nextMove = function(){
      var fr = free(), seq = level.seq || [], i;
      for(i = 0; i < seq.length && S.tiles[seq[i]].gone; i++);
      var onTrack = seq.slice(0, i).every(function(j){ return S.tiles[j].gone; }) && S.tiles.filter(function(t){ return t.gone; }).length === i;
      if(onTrack && i < seq.length && fr.indexOf(seq[i]) >= 0) return seq[i];
      for(var sd = 0; sd < 30; sd++){ var p = simulate(S, mulberry32(9 + sd)); if(p) return p.path[0]; }
      var ask = fr.filter(function(m){ return wanted(S, S.tiles[m].k); }); return ask.length ? ask[0] : fr[0];
    };
    inst.spot = function(id){
      var fr = free(), r = G.T*.62, at = function(i){ var p = inst.where(i); return {x:p.x, y:p.y, r:r}; };
      if(id === 'about' || id === 'dp_bags' || id === 'dp_order'){ var am = fr.filter(function(i){ return wanted(S, S.tiles[i].k); })[0]; if(am == null) return null; var wt = wanted(S, S.tiles[am].k), sr = seatRect(wt.s); return [{x:sr.x + sr.w/2, y:sr.y + sr.h/2, r:Math.max(sr.w, sr.h)*.5}, at(am)]; }
      if(id === 'dp_wait'){ var s0 = seatRect(0); return [{x:s0.x + s0.w/2, y:s0.y + s0.h*.72, r:s0.w*.46}]; }
      if(id === 'dp_cat') return S.cats.map(at); if(id === 'dp_star'){ var sp = fr.filter(function(i){ return S.tiles[i].k === S.special; }); if(!sp.length) S.tiles.forEach(function(t, i){ if(t.k === S.special) sp.push(i); }); return sp.slice(-4).map(at); }
      if(id === 'dp_cool'){ var a = []; [1, 2].forEach(function(q){ if(S.tiles.some(function(t){ return t.q === q; })){ var c = coolRect(q); a.push({x:c.x + c.w/2, y:c.y + c.h/2, r:c.h*.52}); } }); return a; }
      if(id.slice(0, 4) === 'dpn_'){ var on = []; S.tiles.forEach(function(t, i){ if(ITEMS[t.k] === id.slice(4)) on.push(i); }); var vis = on.filter(function(i){ return fr.indexOf(i) >= 0; }); return (vis.length ? vis : on.slice(-2)).slice(0, 3).map(at); }
      return null;
    };
    inst.coachNow = function(){ return S.tut === 1 && !S.over; };
    inst.coachMove = function(){
      if(S.over || !G) return null;
      var fr = free(), pick = fr.filter(function(i){ return wanted(S, S.tiles[i].k) && S.cats.indexOf(i) < 0; })[0]; if(pick == null) pick = fr[0];
      if(pick == null) return null;
      var w = inst.where(pick);
      return {kind:'tap', x:w.x, y:w.y, r:G.T*0.6, text:C.t('coDep')};
    };
    return inst;
  }

  window.Games = window.Games || {};
  window.Games.dep = {warm:preload, id:'dep', titleKey:'gameDep', boosters:['undo', 'hint'], generate:generate, create:create, preload:preload,
    ambience:'amb_shop', sounds:['pick*', 'basket', 'pack', 'register', 'shop_bell', 'ui_whoosh'],
                      _logic:{freeList:freeList, simulate:simulate, params:params, mulberry32:mulberry32, put:put, fresh:fresh, wanted:wanted}};
})();
