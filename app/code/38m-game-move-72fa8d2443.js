





(function(){
  'use strict';
  var C = window.Core;

  var PIECES = {
    fridge:{c:[[0,0],[1,0],[0,1],[1,1]], img:'mv_fridge', heavy:1}, stove:{c:[[0,0],[1,0],[0,1],[1,1]], img:'mv_stove', heavy:1},
    mattress:{c:[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]], img:'mv_mattress'}, table:{c:[[0,0],[1,0],[0,1],[1,1]], img:'mv_table'},
    desk:{c:[[0,0],[1,0],[0,1]], img:'mv_desk', fill:1}, carpet:{c:[[0,0],[0,1],[0,2]], img:'mv_carpet'},
    couch:{c:[[0,0],[0,1]], img:'mv_couch'}, bookcase:{c:[[0,0],[0,1]], img:'mv_bookcase'}, bike:{c:[[0,0],[0,1]], img:'mv_bike'},
    dresser:{c:[[0,0],[1,0]], img:'mv_dresser'}, box2:{c:[[0,0],[1,0]], img:'mv_box2'},

    tetI:{c:[[0,0],[1,0],[2,0],[3,0]], tet:'I', img:'mv_table'}, tetT:{c:[[0,0],[1,0],[2,0],[1,1]], tet:'T', img:'mv_table'}, tetS:{c:[[1,0],[2,0],[0,1],[1,1]], tet:'S', img:'mv_table'}, tetZ:{c:[[0,0],[1,0],[1,1],[2,1]], tet:'Z', img:'mv_table'},
    tetL:{c:[[0,0],[0,1],[1,1],[2,1]], tet:'L', img:'mv_table'}, tetJ:{c:[[2,0],[0,1],[1,1],[2,1]], tet:'J', img:'mv_table'},
    armchair:{c:[[0,0]], img:'mv_armchair'}, chair:{c:[[0,0]], img:'mv_chair'}, lamp:{c:[[0,0]], img:'mv_lamp'},
    box:{c:[[0,0]], img:'mv_box'}, washer:{c:[[0,0]], img:'mv_washer'},
    plant:{c:[[0,0]], img:'mv_plant', doors:1}, fragile:{c:[[0,0]], img:'mv_fragile', fragile:1}, trunk:{c:[[0,0],[1,0]], img:'mv_trunk'}, floorlamp:{c:[[0,0],[1,0]], img:'mv_floorlamp'},
    piano:{c:[[0,0],[1,0]], img:'mv_piano'}, hockey:{c:[[0,0],[1,0]], img:'mv_hockey'}, crib:{c:[[0,0],[1,0]], img:'mv_crib'},
    aquarium:{c:[[0,0],[1,0]], img:'mv_aquarium'}, guitar:{c:[[0,0],[1,0]], img:'mv_guitar'}, xmasbox:{c:[[0,0],[1,0]], img:'mv_xmasbox'},
    bbq:{c:[[0,0]], img:'mv_bbq'}, laundry:{c:[[0,0]], img:'mv_laundry'}, officechair:{c:[[0,0]], img:'mv_officechair'},
    mirror:{c:[[0,0],[1,0]], img:'mv_mirror'}, tvstand:{c:[[0,0],[1,0]], img:'mv_tvstand'}, bench:{c:[[0,0],[1,0]], img:'mv_bench'}, stroller:{c:[[0,0],[1,0]], img:'mv_stroller'},

    canoe:{c:[[0,0],[1,0],[2,0]], img:'mv_canoe'}, toboggan:{c:[[0,0],[1,0],[2,0]], img:'mv_toboggan'}, ladder:{c:[[0,0],[1,0],[2,0]], img:'mv_ladder'}, clock:{c:[[0,0],[1,0],[2,0]], img:'mv_clock'},
    foosball:{c:[[0,0],[1,0],[0,1],[1,1]], img:'mv_foosball'}, drums:{c:[[0,0],[1,0],[0,1],[1,1]], img:'mv_drums'}, snowblower:{c:[[0,0],[1,0]], img:'mv_snowblower'},
    tyres:{c:[[0,0]], img:'mv_tyres'}, aircon:{c:[[0,0]], img:'mv_aircon'},
    ironing:{c:[[0,0],[0,1],[0,2]], img:'mv_ironing'}, microwave:{c:[[0,0]], img:'mv_microwave'}, toolbox:{c:[[0,0]], img:'mv_toolbox'},
    boxstack:{c:[[0,0]], img:'mv_boxstack'}, foldmattress:{c:[[0,0],[1,0]], img:'mv_foldmattress'},
    cattree:{c:[[0,0]], img:'mv_cattree'}, nightstand:{c:[[0,0]], img:'mv_nightstand'}, coatrack:{c:[[0,0]], img:'mv_coatrack'},
    rocker:{c:[[0,0]], img:'mv_rocker', find:1}, record:{c:[[0,0]], img:'mv_record', find:1}, fern:{c:[[0,0]], img:'mv_fern', find:1}, books:{c:[[0,0]], img:'mv_books', find:1}
  };
  var BIG = ['mattress', 'fridge', 'stove', 'table', 'desk', 'carpet', 'couch', 'bookcase', 'bike', 'dresser', 'box2'];
  var SMALL = ['armchair', 'chair', 'lamp', 'box', 'washer'];


  var MV_FURN = {piano:28, hockey:31, crib:34, aquarium:37, guitar:40, xmasbox:43, bbq:46, laundry:49, officechair:52, mirror:55,
                 tvstand:58, microwave:61, bench:64, toolbox:67, cattree:70, nightstand:73, stroller:76, coatrack:79, ironing:82, boxstack:85, foldmattress:88,
                 canoe:33, tyres:39, foosball:45, toboggan:51, drums:57, ladder:63, snowblower:69, clock:75, aircon:81};
  function isSmall(name){ return SMALL.indexOf(name) >= 0 || (MV_FURN[name] != null && PIECES[name].c.length === 1); }
  var FLOOR = [0.27, 0.272, 0.735, 0.725];
  var TW = 753, TH = 900;
  function img(n){ return C.uiImg(n); }





  var TK = {W:970, H:1962, F0:176, F1:796, F2:800, Fo:1868, Fs:1655, top:560, roofEnd:1710};


  var LOADS = ['fruit', 'veg', 'candy', 'parcel', 'winter', 'bakery', 'pets', 'garden', 'beach', 'sport', 'toy', 'fest', 'road', 'sugar', 'dairy', 'flower', 'tool', 'camp', 'fish'], LD_ST = {winter:'winter', fruit:'market', veg:'market', candy:'evening', parcel:'oldmtl', bakery:'evening', pets:'spring', garden:'lane', beach:'canal', sport:'canal', toy:'autumn', fest:'evening', road:'', sugar:'winter', dairy:'lane', flower:'market', tool:'oldmtl', camp:'canal', fish:'market'};
  var LD_PL = {winter:'c', fruit:'c', veg:'b', candy:'c', parcel:'d', bakery:'c', pets:'c', garden:'a', beach:'c', sport:'a', toy:'c', fest:'b', road:'b', sugar:'a', dairy:'a', flower:'c', tool:'a', camp:'c', fish:'c'}, LD_FR = {winter:'d', fruit:'b', veg:'a', candy:'a', parcel:'b', bakery:'b', pets:'b', garden:'b', beach:'b', sport:'c', toy:'d', fest:'d', road:'d', sugar:'b', dairy:'b', flower:'d', tool:'d', camp:'b', fish:'b'}, TWO = {candy:'ef', pets:'ef', beach:'ef'};
  var LD_AT = null;
  function loadOf(n){
    if(!LD_AT){ LD_AT = {}; var last = [], busy = {}, k, i = 0, t; [MV_FURN, MV_NEW, MV_PW].forEach(function(o){ for(k in o) busy[o[k]] = 1; }); for(t = 2; t <= 400; t++) if(!busy[t]){ var w = i % 2 ? Math.max(0, ((i - 1)/2) - 1 - (i*7 % 3)) : i/2, g = 0; if(i % 2) while(g++ < 19 && (last.indexOf(LOADS[w % 19]) >= 0 || LOADS[w % 19] === LOADS[((i + 1)/2) % 19])) w += i < 8 ? 5 : 1; LD_AT[t] = LOADS[w % LOADS.length]; last.push(LD_AT[t]); if(last.length > 4) last.shift(); i++; } }
    return LD_AT[n] || null; }
  function dress(lv, n){
    var ld = loadOf(n); if(!ld) return null; var a = n % 4, b = n % 3, out = lv.pieces.map(function(p){ var pc = PIECES[p.name], k = pc.c.length, z = size(pc.c);
      if(pc.find || p.name === 'trunk') return null; if(pc.doors) return LD_PL[ld]; if(pc.fragile) return LD_FR[ld];
      if(pc.tet) return pc.tet; var ef = TWO[ld] || 'efg'; return k === 1 ? 'abcd'.charAt(a++ % 4) : k === 2 ? ef.charAt(b++ % ef.length) : k === 6 ? 'k' : k === 4 ? 'i' : z[0] === 2 ? 'j' : 'h'; }); return {ld:ld, skin:out}; }
  var LD_BASE = {e:[2, 1], f:[2, 1], g:[2, 1], h:[3, 1], k:[3, 2]};

  var MV_BGS = {spring:['spring', 'market', 'oldmtl', 'lane', 'canal', 'evening', ''], summer:['lane', 'market', 'canal', 'oldmtl', '', 'evening'], fall:['autumn', 'market', 'oldmtl', 'evening', 'autumn', '', 'canal'], winter:['winter', 'evening', 'market', 'winter', 'oldmtl', 'autumn']};
  var STREET = {};
  function streetName(n){
    var id = C.seasonId ? C.seasonId() : 'summer', L = MV_BGS[id] || MV_BGS.summer, Q = STREET[id] || (STREET[id] = ['', '']), i, w, k, ld;
    for(i = Q.length; i <= n; i++){ ld = loadOf(i); w = ld ? LD_ST[ld] : null; k = L[(i - 2) % L.length]; if(w !== null && L.indexOf(w) >= 0) k = w; for(var g = 0; k === Q[i - 1] && g < L.length; g++) k = L[(i - 1 + g) % L.length]; Q[i] = k; }
    return n >= 1 && Q[n] ? 'mv_bg_' + Q[n] : 'mv_bg'; }


  var KERB0 = 541, KERB1 = 987, WALK = 504, SLIM = 52, PARK = 88, SIDE0 = 90, SIDE1 = 880;
  function preload(){ ['mv_wheelwell', 'mv_cat', 'mv_key', 'pw_bubble', 'mv_bg', 'mv_tk_open', 'mv_tk_sdl', 'mv_tk_sdr', 'mv_tk_dl', 'mv_tk_dr', 'mv_truck_cover'].concat(Object.keys(PIECES).map(function(k){ return PIECES[k].img; })).forEach(img); }

  function sound(n, v, r, fb){ if(!(C.snd && C.snd(n, v, r)) && fb) fb(); }
  function mulberry32(a){
    return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
  }
  function rot(cells, r){
    r = ((r % 4) + 4) % 4;
    var out = cells.map(function(c){ var x = c[0], y = c[1]; for(var i = 0; i < r; i++){ var t = x; x = -y; y = t; } return [x, y]; });
    var mx = Math.min.apply(null, out.map(function(c){ return c[0]; })), my = Math.min.apply(null, out.map(function(c){ return c[1]; }));
    return out.map(function(c){ return [c[0] - mx, c[1] - my]; });
  }
  function size(cells){ return [Math.max.apply(null, cells.map(function(c){ return c[0]; })) + 1, Math.max.apply(null, cells.map(function(c){ return c[1]; })) + 1]; }
  function params(n){
    var g = n <= 0 ? [3, 3] : n <= 1 ? [4, 4] : n <= 2 ? [5, 5] : [5, 6];
    return {n:n, furn:Object.keys(MV_FURN).filter(function(k){ return n >= MV_FURN[k]; }), cols:g[0], rows:g[1], finds:n <= 3 ? 0 : n <= 10 ? 1 : 2, heavy:n <= 1 ? 0 : n <= 6 ? 1 : 2,
            maxSmall:Math.max(2, Math.round(g[0]*g[1]*(n <= 5 ? 0.25 : 0.15)))};
  }


  function pack(P, rng){
    var W = P.cols, H = P.rows, grid = [], out = [], used = {}, i;
    for(i = 0; i < W*H; i++) grid.push(-1);
    (P.wells || []).forEach(function(w){ grid[w[1]*W + w[0]] = 9999; });
    var heavyLeft = 0, findLeft = P.finds, smallLeft = P.maxSmall, steps = 0;

    var hv = ['fridge', 'stove'].slice(0, P.heavy), xs = [];
    if(rng() < 0.5) hv.reverse();
    for(var tries = 0; tries < 30 && xs.length < hv.length; tries++){
      var hx = Math.floor(rng()*(W - 1));
      if(xs.every(function(v){ return Math.abs(v - hx) >= 2; })) xs.push(hx);
    }
    if(xs.length < hv.length) return null;
    hv.forEach(function(name, j){ var x0 = xs[j], y0 = H - 2;
      PIECES[name].c.forEach(function(c){ grid[(y0 + c[1])*W + x0 + c[0]] = out.length; });
      out.push({name:name, x:x0, y:y0, r:Math.floor(rng()*4)}); used[name] = 1; });
    function lonely(){
      if(smallLeft > 0 || findLeft > 0) return false;
      for(var j = 0; j < W*H; j++){ if(grid[j] >= 0) continue; var x = j % W, y = Math.floor(j/W);
        if((x === 0 || grid[j - 1] >= 0) && (x === W - 1 || grid[j + 1] >= 0) && (y === 0 || grid[j - W] >= 0) && (y === H - 1 || grid[j + W] >= 0)) return true; }
      return false;
    }
    function firstFree(){ for(var j = 0; j < W*H; j++) if(grid[j] < 0) return j; return -1; }
    function fits(cells, x, y){ return cells.every(function(c){ var cx = x + c[0], cy = y + c[1]; return cx >= 0 && cx < W && cy < H && grid[cy*W + cx] < 0; }); }
    function go(){
      if(++steps > 1500) return false;
      var f = firstFree(); if(f < 0) return findLeft <= 0;
      if(lonely()) return false;
      var fx = f % W, fy = Math.floor(f/W), cands = [];
      var order = BIG.concat(P.furn.filter(function(k){ return PIECES[k].c.length > 1; }));
      for(var o = order.length - 1; o > 0; o--){ var q = Math.floor(rng()*(o + 1)), t = order[o]; order[o] = order[q]; order[q] = t; }
      var smalls = SMALL.concat(P.furn.filter(function(k){ return PIECES[k].c.length === 1; })), sm = smalls[Math.floor(rng()*smalls.length)];
      order.splice(Math.floor(rng()*(order.length + 1)), 0, sm);
      if(findLeft > 0) order.splice(Math.floor(rng()*(order.length + 1)), 0, 'find');
      order.forEach(function(name){
        if(name === 'find'){ cands.push({name:'find', cells:[[0,0]], r:0, x:fx, y:fy}); return; }
        var pc = PIECES[name];
        if(pc.heavy && heavyLeft <= 0) return;
        if(used[name] && (name !== 'box2' || used[name] >= 2) && !isSmall(name)) return;
        if(isSmall(name) && smallLeft <= 0) return;
        var seen = {};
        [0, 1, 2, 3].forEach(function(r){
          var cl = rot(pc.c, r), key = JSON.stringify(cl.slice().sort());
          if(seen[key]) return; seen[key] = 1;
          var ax = Math.min.apply(null, cl.filter(function(c){ return c[1] === 0; }).map(function(c){ return c[0]; }));
          var x = fx - ax, y = fy;
          if(!fits(cl, x, y)) return;
          if(pc.heavy && !cl.some(function(c){ return y + c[1] === H - 1; })) return;
          cands.push({name:name, cells:cl, r:r, x:x, y:y});
        });
      });
      cands.sort(function(a, b){ return ((PIECES[b.name] || {}).heavy || 0) - ((PIECES[a.name] || {}).heavy || 0); });
      for(var k = 0; k < cands.length; k++){
        var cd = cands[k], name = cd.name, pc = PIECES[name];
        cd.cells.forEach(function(c){ grid[(cd.y + c[1])*W + cd.x + c[0]] = out.length; });
        out.push({name:name, x:cd.x, y:cd.y, r:cd.r}); used[name] = (used[name] || 0) + 1;
        if(name === 'find') findLeft--; else if(pc.heavy) heavyLeft--; else if(isSmall(name)) smallLeft--;
        if(go()) return true;
        out.pop(); used[name]--;
        if(name === 'find') findLeft++; else if(pc.heavy) heavyLeft++; else if(isSmall(name)) smallLeft++;
        cd.cells.forEach(function(c){ grid[(cd.y + c[1])*W + cd.x + c[0]] = -1; });
        if(steps > 1500) return false;
      }
      return false;
    }
    return go() ? out : null;
  }


  var TET0 = 7, TETN = null;
  function tetAt(n){ if(!TETN){ TETN = {}; for(var i = TET0, c = 0; i <= 400; i++) if(loadOf(i)) TETN[i] = c++; } return TETN[n]; }
  function tetSpec(t, rng){
    var F = [[4, 5, 'TLODD1111'], [4, 5, 'TJLOD11'], [4, 5, 'STLDDD11'], [5, 5, 'ZSTLDDD111'], [5, 5, 'ITJZOD111'], [5, 5, 'TSLJODD1']]; if(t < F.length) return F[t];
    var K = 'ITSZLJ', big = t % 3 === 2, hard = t % 5 === 4, m = (big ? 6 : 5) + (hard && big ? 1 : 0), out = '', used = {}, sq = rng() < .35 ? 1 : 0, g = 0; if(sq){ out += 'O'; m--; }
    while(m > 0 && g++ < 99){ var k = K.charAt(Math.floor(rng()*6)); if((used[k] || 0) >= (k === 'I' ? 1 : 2)) continue; used[k] = (used[k] || 0) + 1; out += k; m--; }
    var left = (big ? 30 : 25) - out.length*4; while(left >= 2 && (left > 3 || rng() < .7)){ out += 'D'; left -= 2; } while(left-- > 0) out += '1'; return [5, big ? 6 : 5, out]; }
  function packTet(W, H, bag, rng){
    var NM = {O:'table', D:'box2', 1:'box'}, grid = [], out = [], count = {}, steps = 0, i, cache = {}; for(i = 0; i < W*H; i++) grid.push(-1); bag.split('').forEach(function(k){ count[k] = (count[k] || 0) + 1; });
    function ways(k){ if(cache[k]) return cache[k]; var nm = NM[k] || 'tet' + k, seen = {}, o = []; [0, 1, 2, 3].forEach(function(r){ var cl = rot(PIECES[nm].c, r), key = JSON.stringify(cl.slice().sort()); if(seen[key]) return; seen[key] = 1; o.push({r:r, c:cl, ax:Math.min.apply(null, cl.filter(function(c){ return c[1] === 0; }).map(function(c){ return c[0]; }))}); }); return (cache[k] = o); }
    function go(){
      if(++steps > 6000) return false; var f = grid.indexOf(-1); if(f < 0) return true; var fx = f % W, fy = Math.floor(f/W), ks = Object.keys(count).filter(function(k){ return count[k] > 0; }).map(function(k){ return [k, rng()*(k === '1' ? .55 : k === 'D' ? .8 : 1.2)]; }).sort(function(a, b){ return b[1] - a[1]; });
      for(var a = 0; a < ks.length; a++){ var k = ks[a][0], ws = ways(k).slice().sort(function(){ return rng() - .5; });
        for(var b = 0; b < ws.length; b++){ var w = ws[b], x = fx - w.ax; if(!w.c.every(function(c){ var cx = x + c[0], cy = fy + c[1]; return cx >= 0 && cx < W && cy < H && grid[cy*W + cx] < 0; })) continue;
          w.c.forEach(function(c){ grid[(fy + c[1])*W + x + c[0]] = out.length; }); out.push({name:NM[k] || 'tet' + k, x:x, y:fy, r:w.r}); count[k]--; if(go()) return true; count[k]++; out.pop(); w.c.forEach(function(c){ grid[(fy + c[1])*W + x + c[0]] = -1; }); if(steps > 6000) return false; } }
      return false; }
    if(!go()) return null; var sm = SMALL.slice(), dm = ['box2', 'dresser', 'bookcase'], a1 = Math.floor(rng()*5), d1 = 0; out.forEach(function(p){ if(p.name === 'box') p.name = sm[a1++ % 5]; else if(p.name === 'box2'){ var nm = dm[d1++ % 3]; if(nm === 'bookcase'){ p.r = (p.r + 1) % 2; } p.name = nm; } }); return out;
  }

  function generate(n, o){
    var lv = generate0(n, o), want = Object.keys(MV_NEW).filter(function(k){ return MV_NEW[k] === n && k !== 'lamp'; })[0];
    if(!want || (o && o.seed != null)) return lv;
    for(var k = 1; k < 40 && !lv.P[want]; k++) lv = generate0(n, {seed:n*104729 + k*7907});
    return lv;
  }
  function withFurn(n, o){
    var lv = generate(n, o), fw = Object.keys(MV_FURN).filter(function(k){ return MV_FURN[k] === n; })[0];
    if(!fw || (o && o.seed != null)) return lv;
    for(var k = 1; k < 60 && !lv.pieces.some(function(p){ return p.name === fw; }); k++) lv = generate0(n, {seed:n*104729 + k*6151});
    return lv;
  }

  var NORM = {};
  function shapeOf(nm){ if(NORM[nm]) return NORM[nm]; return (NORM[nm] = [0, 1, 2, 3].map(function(q){ return rot(PIECES[nm].c, q).map(function(c){ return c.join(''); }).sort().join('.'); }).sort()[0]); }
  function setOf(lv){ return lv.P.cols + 'x' + lv.P.rows + (lv.P.wells ? 'w ' : ' ') + lv.sol.map(function(q){ return shapeOf(q.name); }).sort().join(' '); }
  var SETS = {};


  var TRUCK2 = 24;
  function loadsOf(n){ if(n < 2 || n % 6 === 5) return [0]; if(n >= TRUCK2 && n % 3 === 0) return n >= 50 && n % 2 === 0 ? [0, 0, 1] : [0, 1]; return [0, 0]; }
  function fresh(n, o){
    var lv = first(n, o), ls = o && o.single ? [0] : loadsOf(n), had = [setOf(lv)], i, k, v;
    for(i = 1; i < ls.length; i++){ var up = ls[i] === ls[i - 1], got = null;
      for(k = 1; k < 240 && !got; k++){ v = generate0(n, {seed:n*104729 + i*50021 + k*3571 + (o && o.seed != null ? o.seed*13 : 0), up:up, more:1}); if(v.P.cols === lv.P.cols && v.P.rows === lv.P.rows && !!v.P.tet === !!lv.P.tet && had.indexOf(setOf(v)) < 0) got = v; }
      if(got){ got.truck = ls[i]; had.push(setOf(got)); (lv.more = lv.more || []).push(got); } }
    return lv;
  }
  function first(n, o){
    var lv = withFurn(n, o); if(n < 2 || (o && o.seed != null)) return lv;
    var old = [], i, k, nw = Object.keys(MV_NEW).filter(function(q){ return MV_NEW[q] === n && q !== 'lamp'; })[0], fw = Object.keys(MV_FURN).filter(function(q){ return MV_FURN[q] === n; })[0], ok = function(v){ return (!nw || v.P[nw]) && (!fw || v.pieces.some(function(p){ return p.name === fw; })); };
    for(i = Math.max(0, n - 6); i < n; i++) old.push(SETS[i] || (SETS[i] = setOf(withFurn(i))));
    for(k = 1; k < 90 && old.indexOf(setOf(lv)) >= 0; k++){ var v2 = generate0(n, {seed:n*104729 + k*9173}); if(ok(v2)) lv = v2; }
    SETS[n] = setOf(lv); return lv;
  }
  function generate0(n, o){
    var P = params(n), rng = mulberry32((o && o.seed != null ? o.seed : n*104729) + 5), sol = null, t; if(o && o.up) P.heavy = 0; if(o && o.more) P.more = 1;


    if(n >= MV_NEW.well && !(o && o.up) && (n === MV_NEW.well || rng() < (n <= MV_NEW.well + 4 ? 2 : 0.5)) && P.rows >= 5){
      var wy = 1 + Math.floor(rng()*(P.rows - 3)); P.wells = [[0, wy], [P.cols - 1, wy]]; P.well = 1; }
    var tt = tetAt(n); if(tt != null){
      for(t = 0; t < 40 && !sol; t++){ var sp = tetSpec(!(o && o.more) ? tt : tt < 3 ? Math.floor(rng()*3) : 6 + Math.floor(rng()*40), rng);  P.cols = sp[0]; P.rows = sp[1]; P.wells = null; P.well = 0; P.heavy = 0; P.finds = 0; sol = packTet(sp[0], sp[1], sp[2], rng); } P.tet = sol ? 1 : 0; P.tetNo = tt; }
    for(t = 0; t < 60 && !P.tet && (!sol || (sol.length > 14 && t < 40)); t++) sol = pack(P, rng) || sol;
    if(!sol){ P.maxSmall += 3; for(t = 0; t < 60 && !sol; t++) sol = pack(P, rng); }
    var finds = ['rocker', 'record', 'fern', 'books'], fi = Math.floor(rng()*4);
    sol.forEach(function(p){ if(p.name === 'find'){ p.name = finds[fi % 4]; fi++; } });

    var pieces = sol.map(function(p, i){ var pc = PIECES[p.name], sym = pc.c.length === 1 || p.name === 'fridge' || p.name === 'stove' || p.name === 'table';
      return {name:p.name, r:sym ? p.r : Math.floor(rng()*4), sol:i, k:pc.c.length + rng()*0.9 - (pc.find ? 10 : 0)}; });
    pieces.sort(function(a, b){ return b.k - a.k; });
    var lv = {P:P, sol:sol, pieces:pieces.map(function(p){ return {name:p.name, r:p.r, sol:p.sol}; }), cat:null, keyUnder:-1};
    return newPieces(lv, n);
  }



  var MV_NEW = {plant:1, fragile:6, cat:15, trunk:20, lamp:25, well:30}, MV_PW = {bubble:10, tape:12};
  function newPieces(lv, n){
    var P = lv.P, sol = lv.sol, R = C.pieceRng(n*31337 + 11 + (lv.seedK || 0)), W = P.cols, H = P.rows, r1 = R(), r2 = R(), r3 = R(), r4 = R(), r5 = R(), r6 = R();
    function cellsSol(q){ return rot(PIECES[q.name].c, q.r).map(function(c){ return [q.x + c[0], q.y + c[1]]; }); }
    var heavyCells = {}; sol.forEach(function(q){ if(PIECES[q.name].heavy) cellsSol(q).forEach(function(c){ heavyCells[c[0] + ',' + c[1]] = 1; }); });
    function single(q){ var pc = PIECES[q.name]; return pc.c.length === 1 && !pc.find && !pc.heavy && !pc.doors && !pc.fragile; }
    function pickOne(list){ return list.length ? list[Math.floor(R()*list.length)] : null; }
    P.plant = P.fragile = P.cat = P.trunk = 0;
    if(n === MV_NEW.plant || (n > MV_NEW.plant && (r1 < 0.5 || n <= MV_NEW.plant + 4))){
      var pl = pickOne(sol.filter(function(q){ return single(q) && q.y === H - 1; }));
      if(pl){ pl.name = 'plant'; pl.r = 0; P.plant = 1; } }
    if(P.heavy && (n === MV_NEW.fragile || (n > MV_NEW.fragile && (r2 < 0.5 || n <= MV_NEW.fragile + 5)))){
      var safe = sol.filter(function(q){ if(!single(q)) return false; var x = q.x, y = q.y;
        return ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(function(d){ return heavyCells[(x + d[0]) + ',' + (y + d[1])]; }); });
      for(var f = 0; f < (n >= 30 ? 2 : 1); f++){ var fr = pickOne(safe.filter(function(q){ return q.name !== 'fragile'; })); if(fr){ fr.name = 'fragile'; fr.r = 0; P.fragile++; } } }
    if(!P.more && (n === MV_NEW.trunk || (n > MV_NEW.trunk && (r3 < 0.45 || n <= MV_NEW.trunk + 4)))){
      var tr = pickOne(sol.filter(function(q){ return q.name === 'dresser' || q.name === 'box2'; }));
      if(tr){ tr.name = 'trunk'; P.trunk = 1; }
    }
    if(n >= MV_NEW.lamp && r4 < 0.6){
      var lp = pickOne(sol.filter(function(q){ return q.name === 'dresser' || q.name === 'box2'; }));
      if(lp) lp.name = 'floorlamp';
    }
    lv.pieces.forEach(function(p){ p.name = sol[p.sol].name; if(PIECES[p.name].c.length === 1 && !PIECES[p.name].find) p.r = sol[p.sol].r; });
    if(P.trunk){
      var under = lv.pieces.map(function(p, i){ return i; }).filter(function(i){ var nm = lv.pieces[i].name; return nm !== 'trunk' && !PIECES[nm].find; });
      lv.keyUnder = under.length ? under[Math.floor(r5*under.length)] : -1;
      if(lv.keyUnder < 0) P.trunk = 0;
    }
    if(!P.more && (n === MV_NEW.cat || (n > MV_NEW.cat && r6 < 0.45))){
      var cc = Math.floor(R()*W*H), wl = (P.wells || []).map(function(w){ return w[1]*W + w[0]; });
      while(wl.indexOf(cc) >= 0) cc = (cc + 1) % (W*H);
      lv.cat = {x:cc % W, y:Math.floor(cc/W), taps:n < 40 ? 2 : 3, hop:n >= 45 ? 1 : 0}; P.cat = 1;
    }
    return lv;
  }

  function create(level, n, api){
    preload();
    var P = level.P, DR = dress(level, n);
    if(DR) DR.skin.forEach(function(k){ if(k) img('ld_' + DR.ld + '_' + k); });
    var LOADS2 = [level].concat(level.more || []), at = 0, CNT = Math.max.apply(null, LOADS2.map(function(l){ return l.pieces.length; })), ALL = LOADS2.reduce(function(s, l){ return s + l.pieces.length; }, 0), LATER = function(){ return LOADS2.slice(at + 1).reduce(function(s, l){ return s + l.sol.filter(function(q){ return !PIECES[q.name].find; }).length; }, 0); };
    function shelfOf(i){ var t = LOADS2[i].truck || 0, a = 0, b = 0; LOADS2.forEach(function(l, j){ if((l.truck || 0) === t){ b++; if(j < i) a++; } }); return [a, b]; }
    var S = {deckT:-1, below:null, arrT:-1, rev:false, load:DR ? DR.ld : null, pieces:level.pieces.map(function(q, i){ return {name:q.name, r:q.r, vis:q.r, sol:q.sol, slot:i, at:null, skin:DR ? DR.skin[i] : null}; }),
      grid:[], drag:null, time:0, over:false, winT:-1, openT:-1, takeBacks:0, parts:[], floats:[], bounce:{}, msg:null,
      tut:api.firstTime ? 1 : 0, earned:0, drive:0, hintAt:null, history:[], dust:[], smoke:[], puff:[], puffT:0, shakeT:0, intro:0,
      cat:level.cat ? {x:level.cat.x, y:level.cat.y, taps:level.cat.taps, hop:level.cat.hop, shake:0, out:null} : null,
      locked:!!P.trunk, keyUnder:level.keyUnder, keyT:-1, wrapped:false};
    for(var i = 0; i < P.cols*P.rows; i++) S.grid.push(-1);
    (P.wells || []).forEach(function(w){ S.grid[w[1]*P.cols + w[0]] = -2; });
    var G = null, inst = {status:'play', result:null, lose:null, tip:null, subtitle:null, showHud:true, clayLight:true,
      boosters:['hint'].concat(C.pw.open(n, MV_PW).filter(function(id){ return id !== 'bubble' || P.fragile; }))};
    (function(){ var said = false;
      if(LOADS2.some(function(l){ return l.truck; })) said = C.newTip(inst, api, 'mv_truck2', 'newMvTruck2'); if(!said && LOADS2.length > 1) said = C.newTip(inst, api, 'mv_shelf', 'newMvShelf');
      if(P.tet && !said) said = C.newTip(inst, api, 'mv_tet', 'newMvTet');
      if(S.load && !said) said = C.newTip(inst, api, 'ld_' + S.load, 'newLd_' + S.load);
      [['well', 'newMvWell'], ['plant', 'newMvPlant'], ['fragile', 'newMvFragile'], ['cat', 'newMvCat'], ['trunk', 'newMvTrunk']].forEach(function(q){ if(!said && P[q[0]]) said = C.newTip(inst, api, 'mv_' + q[0], q[1]); });
      if(!said && P.fragile && n >= MV_PW.bubble) said = C.newTip(inst, api, 'pw_bubble', 'newPwBubble');
      if(!said && n >= MV_PW.tape) said = C.newTip(inst, api, 'pw_tape', 'newPwTape');
      if(!S.load) Object.keys(MV_FURN).forEach(function(k){ if(!said && level.pieces.some(function(p){ return p.name === k; })) said = C.newTip(inst, api, 'mv_f_' + k, 'newMvF_' + k); });
    })();
    function dust(p, gx, gy){
      var sz = size(cellsOf(p)), cx = G.gx + (gx + sz[0]/2)*G.c, cy = G.gy + (gy + sz[1]/2)*G.c, n = 6 + sz[0]*sz[1]*2;
      for(var i = 0; i < n; i++){ var a = Math.random()*6.283, rr = (0.3 + Math.random()*0.3)*Math.max(sz[0], sz[1])*G.c;
        S.dust.push({x:cx + Math.cos(a)*rr, y:cy + Math.sin(a)*rr, vx:Math.cos(a)*(30 + Math.random()*40), vy:Math.sin(a)*(30 + Math.random()*40), r:3 + Math.random()*5, t:0, T:0.5 + Math.random()*0.3}); }
    }

    function cellsOf(p, r){ return rot(PIECES[p.name].c, r == null ? p.r : r); }
    function waiting(){ return S.pieces.filter(function(p){ return !p.at; }); }
    function mainLeft(){ return S.pieces.filter(function(p){ return !p.at && !PIECES[p.name].find; }).length; }
    function layoutG(g){
      G = g; var W = G.W, H = G.H;
      G.top = Math.min(104, H*0.13); G.bot = P.tet ? 30 : 96; G.top += C.cutTop || 0;
      G.bs = Math.max(W/1080, H/1920); G.bx = (W - 1080*G.bs)/2; G.by = (H - 1920*G.bs)/2;
      var cnt = CNT;
      G.perRow = cnt <= 5 ? cnt : Math.min(7, Math.ceil(cnt/2)); G.curbRows = Math.ceil(cnt/G.perRow);
      G.slotW = (W - 28)/G.perRow; G.slotH = P.tet ? Math.min(G.slotW*1.32, 104, H*.125) : Math.min(G.slotW*1.05, cnt <= 5 ? 96 : G.curbRows > 2 ? 58 : 70);
      G.curb = {x:8, w:W - 16, h:G.curbRows*G.slotH + 14}; G.curb.y = H - G.bot - G.curb.h - 6;


      var bandTop = G.top + 4, bandBot = G.curb.y - 4;
      var fwPic = TK.F2 - TK.F0, cellPic = fwPic/P.cols, fhPic = cellPic*P.rows, below = TK.H - TK.Fo, above = TK.F1 - TK.top;
      var s = Math.min(0.62*(W - 8)/fwPic, (bandBot - bandTop)/(above + fhPic + below));
      G.c = cellPic*s; G.ts = s; G.tw = TK.W*s; G.fhPic = fhPic; G.cutO = TK.Fo - fhPic; G.cutS = TK.Fs - fhPic;
      var yBot = bandBot + 6;
      G.join = yBot - (below + fhPic)*s; G.ty = G.join - TK.F1*s; G.th = yBot - G.ty;
      G.tx = (W - G.tw)/2; G.gx = G.tx + TK.F0*s; G.gy = G.join;
      G.rs = Math.max(G.bs, (SIDE1 - SIDE0 + 2*PARK)*s/(2*(KERB1 - KERB0) - 84)); G.ry = (H - 1920*G.rs)/2;
    }
    function slotBox(i){ var r = Math.floor(i/G.perRow), cI = i % G.perRow, inRow = Math.min(G.perRow, S.pieces.length - r*G.perRow);
      var x0 = G.curb.x + (G.curb.w - inRow*G.slotW)/2;
      return {x:x0 + cI*G.slotW + 3, y:G.curb.y + 7 + r*G.slotH + 3, w:G.slotW - 6, h:G.slotH - 6}; }
    function curbScale(p){ var b = slotBox(p.slot), sz = size(cellsOf(p)); return Math.min((b.w - 6)/sz[0], (b.h - 6)/sz[1], G.c*0.56); }
    function curbXY(p){ var b = slotBox(p.slot), cs = curbScale(p), sz = size(cellsOf(p)); return {x:b.x + (b.w - sz[0]*cs)/2, y:b.y + (b.h - sz[1]*cs)/2, cs:cs}; }
    function drawPiece(c, p, x, y, cs, alpha, lift){
      var pc = PIECES[p.name], im = img(pc.img), base = size(pc.c), sz = size(cellsOf(p)), turn = 0;
      if(p.skin){ var li = img('ld_' + S.load + '_' + p.skin); if(li){ im = li; var lb = LD_BASE[p.skin]; if(lb){ turn = base[1] > base[0] ? 1 : 0; base = lb; } } }
      var w0 = base[0]*cs, h0 = base[1]*cs, W1 = sz[0]*cs, H1 = sz[1]*cs, ang = ((p.vis == null ? p.r : p.vis) + turn)*Math.PI/2;
      c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
      var pad = Math.max(1.5, cs*0.04);
      if(im && C.drawLit){
        var iw0, ih0;
        if(pc.fill){ iw0 = w0 - pad*2; ih0 = h0 - pad*2; }
        else { var k0 = Math.min((w0 - pad*2)/im.width, (h0 - pad*2)/im.height); iw0 = im.width*k0; ih0 = im.height*k0; }
        C.drawLit(c, im, x + W1/2, y + H1/2, iw0, ih0, {rot:ang, lift:lift ? 18 : Math.max(3, cs*0.08), shade:0.7, shadow:lift ? 0.3 : 0.42});
        wrapOver(c, p, x, y, W1, H1); c.restore(); return;
      }
      c.translate(x + W1/2, y + H1/2); c.rotate(ang);
      if(lift){ C.softRect(c, -w0/2 + 6, -h0/2 + 10, w0 - 4, h0 - 4, cs*0.2, .22); }
      if(im){
        var iw, ih;
        if(pc.fill){ iw = w0 - pad*2; ih = h0 - pad*2; }
        else { var k = Math.min((w0 - pad*2)/im.width, (h0 - pad*2)/im.height); iw = im.width*k; ih = im.height*k; }
        c.drawImage(im, -iw/2, -ih/2, iw, ih);
      } else { c.fillStyle = '#c9a77a'; C.rrect(c, -w0/2 + 2, -h0/2 + 2, w0 - 4, h0 - 4, 8); c.fill(); }
      c.restore();
    }
    function wrapOver(c, p, x, y, W1, H1){
      if(!S.wrapped || !PIECES[p.name].fragile) return; var bw = img('pw_bubble'); if(!bw) return;
      c.save(); c.globalAlpha *= 0.72; var k = Math.min(W1/bw.width, H1/bw.height)*1.05; c.drawImage(bw, x + W1/2 - bw.width*k/2, y + H1/2 - bw.height*k/2, bw.width*k, bw.height*k); c.restore();
    }
    function canPlace(p, gx, gy, r){
      var cl = cellsOf(p, r), heavy = PIECES[p.name].heavy, ok = true, back = false;
      var me = S.pieces.indexOf(p), cat = false, own = {};
      cl.forEach(function(c){ var x = gx + c[0], y = gy + c[1]; own[x + ',' + y] = 1;
        if(x < 0 || y < 0 || x >= P.cols || y >= P.rows || (S.grid[y*P.cols + x] >= 0 && S.grid[y*P.cols + x] !== me) || S.grid[y*P.cols + x] === -2) ok = false;
        if(S.cat && !S.cat.out && S.cat.x === x && S.cat.y === y) cat = true;
        if(y === P.rows - 1) back = true; });
      if(!ok) return 'no';
      if(cat) return 'cat';
      if((heavy || PIECES[p.name].doors) && !back) return heavy ? 'heavy' : 'doors';
      if(!S.wrapped && (PIECES[p.name].fragile || heavy)){
        var bad = false;
        cl.forEach(function(c){ [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var x = gx + c[0] + d[0], y = gy + c[1] + d[1];
          if(own[x + ',' + y] || x < 0 || y < 0 || x >= P.cols || y >= P.rows) return; var o = S.grid[y*P.cols + x]; if(o < 0 || o === me) return;
          var on = PIECES[S.pieces[o].name]; if((PIECES[p.name].fragile && on.heavy) || (heavy && on.fragile)) bad = true; }); });
        if(bad) return 'fragile';
      }
      return 'ok';
    }
    function cellAt(px, py){ return {x:Math.floor((px - G.gx)/G.c), y:Math.floor((py - G.gy)/G.c)}; }
    function dropCell(d){ return {x:Math.round((d.x - d.ox - G.gx)/G.c), y:Math.round((d.y - d.oy - G.gy)/G.c)}; }
    function setCells(p, v){ cellsOf(p).forEach(function(c){ S.grid[(p.at.y + c[1])*P.cols + p.at.x + c[0]] = v; }); }
    function place(p, gx, gy){
      p.at = {x:gx, y:gy}; setCells(p, S.pieces.indexOf(p)); S.puts = (S.puts || 0) + 1;
      var cells = PIECES[p.name].c.length;
      S.bounce[p.slot] = 0.25; C.haptic(PIECES[p.name].heavy ? [12, 30, 12] : 8); S.tut = 0; S.hintAt = null;
      sound(PIECES[p.name].heavy ? 'thud_heavy' : cells >= 3 ? 'thud' : 'clay_drop', PIECES[p.name].heavy ? .8 : .65, cells >= 3 ? 1 : 1.15, C.sfx.dropTone);
      dust(p, gx, gy);
      if(PIECES[p.name].heavy) S.shakeT = 0.18;
      if(PIECES[p.name].find && !p.paid){ p.paid = true; sound('found', .5); api.coins(5); S.earned += 5; float(G.gx + (gx + 0.5)*G.c, G.gy + gy*G.c, '+5', '#ffd34d', 18); }
      if(!mainLeft()){ S.over = true; if(LOADS2[at + 1] && (LOADS2[at + 1].truck || 0) === (level.truck || 0)){ S.deckT = 0; S.drag = null; sound('found', .7, 1, C.sfx.clear); C.haptic([8, 30, 8]); float(G.gx + P.cols*G.c/2, G.gy + P.rows*G.c*.9, C.t('mvShelfDone'), '#ffe9a8', 24); } else { S.winT = 0; C.sfx.clear(); } }
    }
    function nextLoad(){
      at++; level = LOADS2[at]; P = level.P; DR = dress(level, n); S.load = DR ? DR.ld : null;
      S.pieces = level.pieces.map(function(q, i){ return {name:q.name, r:q.r, vis:q.r, sol:q.sol, slot:i, at:null, skin:DR ? DR.skin[i] : null}; });
      S.grid = []; for(var j = 0; j < P.cols*P.rows; j++) S.grid.push(-1); (P.wells || []).forEach(function(w){ S.grid[w[1]*P.cols + w[0]] = -2; });
      S.cat = null; S.locked = false; S.keyUnder = -1; S.wrapped = false; S.bounce = {}; S.hintAt = null; S.drag = null; S.tut = 0;
    }
    function lift(p){ setCells(p, -1); p.at = null; }
    function say(key){ S.msg = {text:C.t(key), t:2.2}; }

    inst.touch = function(px, py){ if(S.over || !G || curbOff() > 2) return null; var ws = waiting(), i, b; for(i = 0; i < ws.length; i++){ b = slotBox(ws[i].slot); if(px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return 'm' + ws[i].slot; } return null; };
    function pointer(kind, px, py){
      if(S.over) return;
      if(kind === 'down' && G && curbOff() > 2) return;
      if(kind === 'down'){
        S.drag = null;
        var cc0 = cellAt(px, py);
        if(S.cat && !S.cat.out && cc0.x === S.cat.x && cc0.y === S.cat.y){ shoo(); api.refresh(); return; }
        if(keyShown() && (function(){ var kb = slotBox(S.pieces[S.keyUnder].slot); return px >= kb.x && px <= kb.x + kb.w && py >= kb.y && py <= kb.y + kb.h; })()){ unlock(); api.refresh(); return; }
        var ws = waiting();
        for(var i = 0; i < ws.length; i++){
          var p = ws[i], b = slotBox(p.slot);
          if(px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h){
            if(p.name === 'trunk' && S.locked){ S.bounce[p.slot] = 0.25; S.lockShake = 0.35; say('mvLocked'); C.sfx.bumpTone(); C.haptic(12); return; }
            var cx = curbXY(p);
            S.drag = {p:p, from:'curb', sx:px, sy:py, x:px, y:py, moved:false, ox:(px - cx.x)*G.c/cx.cs, oy:(py - cx.y)*G.c/cx.cs}; return;
          }
        }
        var ce = cellAt(px, py);
        if(ce.x >= 0 && ce.y >= 0 && ce.x < P.cols && ce.y < P.rows && S.grid[ce.y*P.cols + ce.x] >= 0){
          var q = S.pieces[S.grid[ce.y*P.cols + ce.x]];
          S.drag = {p:q, from:'truck', sx:px, sy:py, x:px, y:py, moved:false, ox:px - (G.gx + q.at.x*G.c), oy:py - (G.gy + q.at.y*G.c), was:{x:q.at.x, y:q.at.y}};
        }
        return;
      }
      var d = S.drag; if(!d) return;
      if(kind === 'move'){
        d.x = px; d.y = py;
        if(!d.moved && Math.hypot(px - d.sx, py - d.sy) > 10){ d.moved = true; if(d.from === 'truck') lift(d.p); sound(d.from === 'truck' ? 'scrape' : 'clay_pick', .55, 1, C.sfx.liftTone); }
        return;
      }
      if(kind === 'up'){
        S.drag = null;
        if(!d.moved){
          if(d.from === 'truck'){ remember(); lift(d.p); S.takeBacks++; sound('scrape', .55, 1.1, C.sfx.liftTone); }
          else { d.p.r = d.p.r + 1; sound('turn', .6, 1, C.sfx.liftTone); C.haptic(5); S.tut = S.tut ? 2 : 0; }
          api.refresh(); return;
        }
        var dc = dropCell(d), ok = canPlace(d.p, dc.x, dc.y);
        if(ok === 'ok'){
          if(d.from === 'truck' && (dc.x !== d.was.x || dc.y !== d.was.y)) S.takeBacks++;
          remember(d.from === 'truck' ? d.was : null, d.p); place(d.p, dc.x, dc.y);
        } else {
          C.sfx.bumpTone(); C.haptic(15);
          var near = dc.x > -2 && dc.y > -2 && dc.x < P.cols + 1 && dc.y < P.rows + 1;
          if(ok === 'heavy') say('mvHeavy'); else if(ok === 'doors') say('mvPlant'); else if(ok === 'fragile') say(S.load ? 'mvFragile2' : 'mvFragile'); else if(ok === 'cat') say('mvCat'); else if(near) say('mvNoRoom');
          if(d.from === 'truck'){ S.takeBacks++; }
        }
        api.refresh();
      }
    }
    function remember(){  }

    function keyShown(){ return S.locked && S.keyUnder >= 0 && !!S.pieces[S.keyUnder].at; }
    function shoo(){
      var ct = S.cat; ct.taps--; ct.shake = 0.3; C.haptic(8); sound('turn', .5, 1.4, C.sfx.liftTone);
      var cx = G.gx + (ct.x + 0.5)*G.c, cy = G.gy + (ct.y + 0.5)*G.c;
      if(ct.taps > 0) return;
      if(ct.hop > 0){
        var free = []; for(var j = 0; j < P.cols*P.rows; j++){ var x = j % P.cols, y = Math.floor(j/P.cols); if(S.grid[j] === -1 && !(x === ct.x && y === ct.y)) free.push(j); }
        if(free.length){ var to = free[Math.floor(Math.random()*free.length)]; ct.hop--; ct.taps = 2; ct.from = {x:ct.x, y:ct.y, t:0}; ct.x = to % P.cols; ct.y = Math.floor(to/P.cols);
          float(cx, cy - G.c*0.5, C.t('mvCatHop'), '#fffaf0', 15); return; }
      }
      ct.out = {x:cx, y:cy, t:0}; float(cx, cy - G.c*0.5, C.t('mvCatGone'), '#fffaf0', 17); burst(cx, cy, '#f0a050', 8);
    }
    function unlock(){
      var kb = slotBox(S.pieces[S.keyUnder].slot), tk = S.pieces.filter(function(p){ return p.name === 'trunk'; })[0];
      S.locked = false; S.keyT = 0; S.keyFrom = {x:kb.x + kb.w/2, y:kb.y + kb.h/2}; S.keyTo = tk ? (function(){ var b2 = slotBox(tk.slot); return {x:b2.x + b2.w/2, y:b2.y + b2.h/2}; })() : S.keyFrom;
      sound('found', .6, 1.1); C.haptic([8, 20, 8]); float(S.keyFrom.x, S.keyFrom.y - 20, C.t('mvKeyFound'), '#ffd34d', 17); C.fx.burst(S.keyFrom.x, S.keyFrom.y, 6, 'stars');
    }
    function bubble(){
      if(S.over || S.wrapped || !P.fragile) return false;
      if(!C.pw.pay(api, 'bubble')) return false;
      S.wrapped = true; sound('clay_pick', .6, 1.4, C.sfx.liftTone); C.haptic(8); say('mvWrapped'); return true;
    }
    function solPick(){
      var pick = null;
      waiting().some(function(q){ if(q.name === 'trunk' && S.locked) return false; var s2 = level.sol[q.sol]; if(canPlace(q, s2.x, s2.y, s2.r) === 'ok' && !PIECES[q.name].find){ pick = q; return true; } return false; });
      return pick;
    }
    function tape(){
      if(S.over) return false;
      var pick = solPick();
      if(!pick){
        var bad = S.pieces.filter(function(q){ var s3 = level.sol[q.sol]; return q.at && (q.at.x !== s3.x || q.at.y !== s3.y || ((q.r - s3.r) % 4 + 4) % 4 !== 0); })[0];
        if(!bad && !(S.cat && !S.cat.out)) return false;
        if(!C.pw.pay(api, 'tape')) return false;
        if(bad) lift(bad); if(S.cat && !S.cat.out){ S.cat.hop = 0; S.cat.taps = 1; shoo(); }
        pick = solPick(); if(!pick){ api.refresh(); return true; }
      } else if(!C.pw.pay(api, 'tape')) return false;
      var s4 = level.sol[pick.sol]; pick.r = s4.r; pick.vis = s4.r; place(pick, s4.x, s4.y);
      float(G.gx + (s4.x + 0.5)*G.c, G.gy + s4.y*G.c, C.t('mvTaped'), '#fffaf0', 16); return true;
    }
    function hint(){
      if(S.over) return false;
      var pick = null;
      waiting().some(function(p){ if(p.name === 'trunk' && S.locked) return false; var s = level.sol[p.sol]; if(canPlace(p, s.x, s.y, s.r) === 'ok' && !PIECES[p.name].find){ pick = p; return true; } return false; });
      if(!pick) waiting().some(function(p){ var s = level.sol[p.sol]; if(canPlace(p, s.x, s.y, s.r) === 'ok'){ pick = p; return true; } return false; });
      if(!pick){

        var bad = S.pieces.filter(function(p){ var s = level.sol[p.sol]; return p.at && (p.at.x !== s.x || p.at.y !== s.y || ((p.r - s.r) % 4 + 4) % 4 !== 0); })[0];
        if(!bad) return false;
        if(!api.spend(C.COST.hint)) return false;
        S.hintAt = {take:bad, t:4}; say('mvHintTake'); C.sfx.coin(); return true;
      }
      if(!api.spend(C.COST.hint)) return false;
      var s = level.sol[pick.sol];
      while(((pick.r - s.r) % 4 + 4) % 4) pick.r++;
      S.hintAt = {p:pick, x:s.x, y:s.y, t:5};
      C.sfx.coin(); return true;
    }

    function paintStatic(c){
      var mn = streetName(n), bg = img(mn);
      if(!bg){ mn = 'mv_bg'; bg = img(mn); }
      if(bg){ G.farSide = null; var pk = parked(0); street(c, bg, pk.x0, pk.x1, G.ry, G.rs, 1, 1); if(C.amb) C.amb.bg(mn, pk.x0 - KERB0*G.rs, G.ry, G.rs); } else { c.fillStyle = '#b9b6ae'; c.fillRect(0, 0, G.W, G.H); }
    }



    var DOOR = {px:163, py:760, a0:147.4*Math.PI/180, x0:0, y0:698, rx0:575};




    var CLOSE_L = 0.32, CLOSE_R = 0.78, SLAM = 0.34, CURB_IN = 0.8;
    function curbOff(){
      var far = G.H - G.curb.y + 10;
      if(S.winT >= 0){ var u = C.clamp(S.winT/0.3, 0, 1); return u*u*u*far; }
      if(S.over && inst.status === 'won') return far;
      if(S.deckT >= 0 && !S.below){ var ud = C.clamp((S.deckT - .15)/0.3, 0, 1); return ud*ud*ud*far; }
      if(S.openT < 0) return far;
      var v = C.clamp((S.openT - CURB_IN)/0.45, 0, 1); return (1 - C.easeOutCubic(v))*far;
    }
    function slam(t, t0){
      if(t < t0) return 0;
      var u = (t - t0)/SLAM;
      if(u < 1) return u*u*u;
      var r = (t - t0 - SLAM)/0.28;
      return r < 1 ? 1 - 0.08*Math.sin(r*Math.PI)*(1 - r*0.4) : 1;
    }
    function doorK(side){
      if(S.winT >= 0) return slam(S.winT, side ? CLOSE_R : CLOSE_L);
      if(S.over && inst.status === 'won') return 1;
      if(at > 0) return 0;
      if(S.openT < 0) return 1;
      var u = C.clamp((S.openT - (side ? 0.32 : 0.18))/0.55, 0, 1);
      return 1 - C.easeOutBack(u);
    }
    function drawDoors(c, dl, dr){
      var kl = doorK(0), kr = doorK(1), sx = G.tw/753, sy = G.th/900;
      c.save(); c.translate(G.tx, G.ty); c.scale(sx, sy);

      var s = 1 + 0.35*C.clamp(kl, 0, 1);
      c.save(); c.translate(DOOR.px, DOOR.py); c.rotate(-DOOR.a0*kl + DOOR.a0); c.scale(s, 1); c.rotate(-DOOR.a0);
      c.drawImage(dl, DOOR.x0 - DOOR.px, DOOR.y0 - DOOR.py); c.restore();

      var rpx = 753 - DOOR.px, ra0 = Math.PI - DOOR.a0;
      s = 1 + 0.35*C.clamp(kr, 0, 1);
      c.save(); c.translate(rpx, DOOR.py); c.rotate(DOOR.a0*kr + ra0); c.scale(s, 1); c.rotate(-ra0);
      c.drawImage(dr, DOOR.rx0 - rpx, DOOR.y0 - DOOR.py); c.restore();

      var shut = C.clamp((Math.min(kl, kr) - 0.86)/0.14, 0, 1);
      if(shut > 0) closedBack(c, shut);
      c.restore();
    }


    function closedBack(c, a){
      var x0 = 137, x1 = 616, y0 = 694, y1 = 792, mid = (x0 + x1)/2;
      c.save(); c.globalAlpha = a;
      C.softRect(c, x0 + 4, y0 + 8, x1 - x0, y1 - y0, 14, .22);
      [[x0, mid - 1.5], [mid + 1.5, x1]].forEach(function(h){
        if(C.claySlab) C.claySlab(c, h[0], y0, h[1] - h[0], y1 - y0, 12, '#efe8dc', {lift:3, k:0.7, rim:0.6});
        else { c.fillStyle = '#efe8dc'; C.rrect(c, h[0], y0, h[1] - h[0], y1 - y0, 12); c.fill(); }
        c.strokeStyle = 'rgba(120,96,70,.28)'; c.lineWidth = 3; C.rrect(c, h[0] + 12, y0 + 12, h[1] - h[0] - 24, y1 - y0 - 24, 8); c.stroke();
      });
      c.fillStyle = 'rgba(70,50,30,.55)'; c.fillRect(mid - 2, y0 + 4, 4, y1 - y0 - 8);
      [mid - 16, mid + 16].forEach(function(hx){
        c.fillStyle = '#6d6a66'; C.rrect(c, hx - 4, y0 + 10, 8, y1 - y0 - 20, 4); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(hx - 2.5, y0 + 13, 2, y1 - y0 - 26);
        c.fillStyle = '#4f4c49'; C.rrect(c, hx - 7, (y0 + y1)/2 - 9, 14, 18, 5); c.fill();
      });
      [x0 + 3, x1 - 11].forEach(function(hx){ [y0 + 16, y1 - 28].forEach(function(hy){ c.fillStyle = '#5d5a57'; C.rrect(c, hx, hy, 8, 12, 3); c.fill(); }); });
      c.restore();
    }


    function sy(py, shut){ return py <= TK.F1 ? G.ty + py*G.ts : G.join + (py - (shut ? G.cutS : G.cutO))*G.ts; }
    function drawTele(c, im, e, shut){
      if(!im) return; e = e || 0; var k = im.width/TK.W, s = G.ts, cut = shut ? G.cutS : G.cutO;
      c.drawImage(im, 0, 0, im.width, (TK.F1 + e)*k, G.tx, G.ty, G.tw, (TK.F1 + e)*s + 0.5);
      c.drawImage(im, 0, (cut + e)*k, im.width, (TK.H - cut - e)*k, G.tx, G.join + e*s, G.tw, (TK.H - cut - e)*s);
      if(!e){
        var g = c.createLinearGradient(0, G.join, 0, G.join + 34*s); g.addColorStop(0, 'rgba(90,58,28,.22)'); g.addColorStop(1, 'rgba(90,58,28,0)');
        c.fillStyle = g; c.fillRect(G.gx, G.join, (TK.F2 - TK.F0)*s, 34*s);
      }
    }
    var ROOF0 = 1.22, ROOFT = 0.45;
    function roofK(){ return S.winT >= 0 ? C.easeInOut(C.clamp((S.winT - ROOF0)/ROOFT, 0, 1)) : 0; }



    var Z0 = 1.75, ZT = 0.75, ZBG = 1, ZTRUCK = 0.34, DRIVE0 = 2.65;


    var END = 4.85;
    function pose(){
      if(S.arrT >= 0){ var zq = pose1(); var ua = 1 - C.clamp(S.arrT/ARR, 0, 1); zq.d = -G.H*.8*ua*ua*(1.35 - .35*ua); zq.x = 0; zq.a = 0; zq.t = 0; return zq; } return pose1(); }
    var ARR = 1.5;
    function pose1(){
      var zt = 1 - (1 - ZTRUCK)*zoomK(), pvx = G.W/2, pvy = G.ty + G.th*0.55, pk = parked(zoomK()), len = G.th*zt, t = Math.max(0, S.winT - DRIVE0), d = len*.46*Math.pow(t, 2.05), wb = len*.56, W = 250*G.ts*zt;
      function side(s){ var q = C.clamp((s - wb)/(len*1.35), 0, 1); return W*q*q*q*(q*(q*6 - 15) + 10); }
      var xr = side(d), xf = side(d + wb), rx = pvx + pk.dx + (G.tx + G.tw/2 - pvx)*zt, ry = pvy + (G.ty + G.th*.80 - pvy)*zt;
      return {zt:zt, len:len, wid:G.tw*zt, d:d, x:xr, a:Math.atan2(xf - xr, wb), rx:rx, ry:ry, t:t, W:W}; }
    function spot(p, u, v){ var x = (u - .5)*p.wid, y = (v - .80)*p.len, cs = Math.cos(p.a), sn = Math.sin(p.a); return {x:p.rx + p.x + x*cs - y*sn, y:p.ry - p.d + x*sn + y*cs}; }
    function underTruck(c, p, k){
      if(p.d > 2 && C.seasonId && C.seasonId() === 'winter'){ c.save(); c.lineCap = 'round'; c.lineWidth = p.wid*.075; c.strokeStyle = 'rgba(96,104,122,.20)'; [.2, .8].forEach(function(u){ c.beginPath(); for(var i = 0; i <= 22; i++){ var q = {wid:p.wid, len:p.len, rx:p.rx, ry:p.ry, d:p.d*i/22}; var s0 = pose0(p, q.d); q.x = s0.x; q.a = s0.a; var z = spot(q, u, .84); i ? c.lineTo(z.x, z.y) : c.moveTo(z.x, z.y); } c.stroke(); }); c.restore(); }
      c.save(); c.translate(p.rx + p.x, p.ry - p.d); c.rotate(p.a); for(var j = 0; j < 5; j++){ var g = (4 - j)*p.wid*.022; c.fillStyle = 'rgba(38,28,44,' + (.085*k).toFixed(3) + ')'; C.rrect(c, -p.wid*.43 - g + p.wid*.055, -p.len*.77 - g + p.wid*.075, p.wid*.86 + g*2, p.len*.95 + g*2, p.wid*.12 + g); c.fill(); } c.restore(); }
    function pose0(p, d){ var wb = p.len*.56; function side(s){ var q = C.clamp((s - wb)/(p.len*1.35), 0, 1); return p.W*q*q*q*(q*(q*6 - 15) + 10); } var a = side(d), b = side(d + wb); return {x:a, a:Math.atan2(b - a, wb)}; }
    function glow(c, x, y, r, col, a){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a.toFixed(3) + ')'); g.addColorStop(.35, 'rgba(' + col + ',' + (a*.5).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
    function lamps(c, p){
      var on = S.winT > 2.45, brake = on && p.t < .12, r = p.wid*.15, z; if(!on) return;
      [.13, .87].forEach(function(u){ z = spot(p, u, .985); glow(c, z.x, z.y, r*(brake ? 1.5 : 1), '236,62,44', brake ? .85 : .38); });
      if(p.t < 1.35 && ((S.winT - 2.45) % .42) < .24) [.06, .98].forEach(function(v){ z = spot(p, .9, v); glow(c, z.x, z.y, r*1.35, '255,170,46', .9); });
      [.24, .76].forEach(function(u){ z = spot(p, u, -.05); glow(c, z.x, z.y, p.wid*.34, '255,236,178', C.night ? .5 : .26); }); }
    function zoomK(){ return S.winT >= 0 ? C.easeInOut(C.clamp((S.winT - Z0)/ZT, 0, 1)) : 0; }

    function parked(zk){
      var zt = 1 - (1 - ZTRUCK)*zk, zb = 1 - (1 - ZBG)*zk, pvx = G.W/2, at = function(u){ return pvx + (G.tx + u*G.ts - pvx)*zt; }, x0 = at(SIDE0 - PARK), dx = zk*Math.max(0, G.W - (1080 - KERB0)*G.rs*ZBG - (pvx + (G.tx + (SIDE0 - PARK)*G.ts - pvx)*ZTRUCK)), own = (x0 += dx) + (KERB1 - KERB0)*G.rs*zb;
      return {x0:x0, dx:dx, x1:Math.max(own, zk ? own : at(SIDE1 + PARK), zk ? own : G.W - (1080 - KERB1)*G.rs), own:own}; }

    function street(c, bg, x0, x1, y0, s, slim, wide){
      var W = 1080*s, H = 1920*s, L = x0 - KERB0*s, k = SLIM*slim, q = bg.width/1080, hs = bg.height, j, i, wd = x1 - x0 > (KERB1 - KERB0)*s + 1 ? wide : 0;
      for(j = Math.floor(-y0/H); y0 + j*H < G.H; j++){
        c.save(); c.translate(0, y0 + (j % 2 ? (j + 1)*H : j*H)); c.scale(1, j % 2 ? -1 : 1);
        c.drawImage(bg, WALK*q, 0, bg.width - WALK*q, hs, L + WALK*s, 0, W - WALK*s, H + 1);
        c.drawImage(bg, 0, 0, (WALK - k)*q, hs, L + k*s, 0, (WALK - k)*s + 1, H + 1);
        for(i = L + k*s; i > 0; i -= W){ c.save(); c.translate(i, 0); c.scale(-1, 1); c.drawImage(bg, 0, 0, W + 1, H + 1); c.restore(); }
        for(i = L + W; i < G.W; i += 2*W){ c.save(); c.translate(i + W, 0); c.scale(-1, 1); c.drawImage(bg, 0, 0, W + 1, H + 1); c.restore(); c.drawImage(bg, i + W, 0, W + 1, H + 1); }
        if(wd > 0){ var f = farSide(bg, x1 - x0), a = c.globalAlpha; c.globalAlpha = a*wd; c.drawImage(f.cv, x1 + (f.u - KERB1)*s, 0, (1080 - f.u)*s + 1, H + 1); c.globalAlpha = a; }
        c.restore();
      }
    }

    function farSide(bg, w){
      if(G.farSide && G.farSide.bg === bg) return G.farSide;
      var u = Math.max(KERB0 + 8, 2*KERB1 - KERB0 - w/G.rs - 72), q = bg.width/1080, cv = document.createElement('canvas'), k = Math.min(1, G.rs*2.6/q); cv.width = Math.max(1, Math.round((1080 - u)*q*k)); cv.height = Math.max(1, Math.round(bg.height*k));
      var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 44*q*k, 0); c.imageSmoothingQuality = 'high'; c.drawImage(bg, u*q, 0, (1080 - u)*q, bg.height, 0, 0, cv.width, cv.height);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
      return (G.farSide = {bg:bg, cv:cv, u:u}); }


    function drawBack(c){
      var s = G.ts, kl = doorK(0), kr = doorK(1), sdl = img('mv_tk_sdl'), sdr = img('mv_tk_sdr'), dl = img('mv_tk_dl'), dr = img('mv_tk_dr');
      [[sdl, kl, 0], [sdr, kr, 894]].forEach(function(d){
        if(!d[0]) return; var v = C.clamp(1 - d[1]*2, 0, 1.06); if(v <= 0.01) return;
        var hy = sy(1893), h = (1962 - 1330)*s, x = G.tx + d[2]*s, w = 76*s;
        c.save(); c.globalAlpha = Math.min(1, v*2.5);
        c.drawImage(d[0], x, hy - (1893 - 1330)*s*v, w, h*v); c.restore();
      });
      [[dl, kl, 0, 100], [dr, kr, 485, 870]].forEach(function(d){
        if(!d[0]) return; var w = C.clamp((d[1] - 0.5)*2, 0, 1.06); if(w <= 0.01) return;
        var piv = d[3], x0 = G.tx + (piv + (d[2] - piv)*w)*s, y0 = sy(1655, true);
        c.save(); c.globalAlpha = Math.min(1, w*3);
        c.drawImage(d[0], x0, y0, 485*s*w, (1962 - 1655)*s);
        if(w < 0.98){ c.globalAlpha = 0.25*(1 - w); c.fillStyle = '#3a2a20'; c.fillRect(x0, y0, 485*s*w, (1962 - 1655)*s); }
        c.restore();
      });
      var rk = roofK(), cov = img('mv_truck_cover');
      if(rk > 0 && cov){
        var yTop = sy(TK.top), yEnd = sy(TK.roofEnd, true), lead = yTop + rk*(yEnd - yTop);
        c.save(); c.beginPath(); c.rect(G.tx - 2, yTop - 4, G.tw + 4, lead - yTop + 4); c.clip(); drawTele(c, cov, 34, true); c.restore();
        if(rk < 1){ var g = c.createLinearGradient(0, lead, 0, lead + 22*s); g.addColorStop(0, 'rgba(50,32,20,.3)'); g.addColorStop(1, 'rgba(50,32,20,0)');
          c.fillStyle = g; c.fillRect(G.tx + 90*s, lead, 790*s, 22*s); }
      }
    }
    function seamPuff(){
      var x = G.tx + G.tw*0.5, y = sy(1700, true);
      for(var i = 0; i < 9; i++) S.dust.push({x:x + (Math.random() - .5)*G.tw*0.5, y:y + (Math.random() - .5)*8, vx:(Math.random() - .5)*60, vy:10 + Math.random()*40, r:4 + Math.random()*6, t:0, T:0.5 + Math.random()*0.4});
    }

    var SH0 = .5, SH1 = 1.2;
    function shelf(c, tr){
      var w = P.cols*G.c, h = P.rows*G.c, u = S.deckT >= 0 ? C.easeInOut(C.clamp((S.deckT - SH0)/(SH1 - SH0), 0, 1)) : 1, off = (u - 1)*(h + 14), z = 1 + .012*Math.sin(Math.min(1, u)*Math.PI);
      c.beginPath(); c.rect(G.gx - 6, G.gy, w + 12, h + 14); c.clip(); c.translate(0, off);
      for(var i = 0; i < 4; i++){ c.fillStyle = 'rgba(60,34,14,.09)'; C.rrect(c, G.gx - 3, G.gy, w + 6, h + 3 + i*3, 6); c.fill(); }
      if(tr){ var k = tr.width/TK.W; c.drawImage(tr, TK.F0*k, (TK.F1 + 40)*k, (TK.F2 - TK.F0)*k, Math.min(G.fhPic - 44, TK.Fo - TK.F1 - 60)*k, G.gx, G.gy, w, h); } else { c.fillStyle = '#e6cda6'; c.fillRect(G.gx, G.gy, w, h); }
      c.fillStyle = 'rgba(176,104,52,.24)'; c.fillRect(G.gx, G.gy, w, h);
      c.lineJoin = 'round'; c.strokeStyle = '#a8713f'; c.lineWidth = 7; C.rrect(c, G.gx - 1, G.gy + 1, w + 2, h - 1, 5); c.stroke(); c.strokeStyle = 'rgba(255,232,200,.55)'; c.lineWidth = 2; C.rrect(c, G.gx - 2.5, G.gy - .5, w + 5, h + 2, 6); c.stroke();
    }
    function draw(c){

      var tr = img('mv_tk_open'), dy = 0, jx = 0, jy = 0, zk = zoomK(), pvx = G.W/2, pvy = G.ty + G.th*0.55;
      if(zk > 0){
        var zb = 1 - (1 - ZBG)*zk, zt = 1 - (1 - ZTRUCK)*zk, pk = parked(zk), far = parked(0), sb = img(streetName(n)) || img('mv_bg'), ps = pose();
        if(sb) street(c, sb, pk.x0, pk.x0 + (far.x1 - far.x0)*zb, pvy + (G.ry - pvy)*zb, G.rs*zb, 1 - zk, C.clamp(1 - zk*2.2, 0, 1));
        underTruck(c, ps, zk); c.save(); c.translate(ps.rx + ps.x, ps.ry - ps.d); c.rotate(ps.a); c.translate(-ps.rx, -ps.ry); c.translate(pvx + pk.dx, pvy); c.scale(zt, zt); c.translate(-pvx, -pvy);
      }
      if(S.shakeT > 0){ jx = (Math.random() - .5)*S.shakeT*20; jy = (Math.random() - .5)*S.shakeT*14; }
      if(S.winT > 2.45){ var ek = S.winT < 2.75 ? 2.6 : S.winT < DRIVE0 + 1 ? .9 : .5; jx += Math.sin(S.time*71)*ek*.7; jy += Math.sin(S.time*58)*ek; }
      c.save(); c.translate(jx, dy + jy);
      if(tr) drawTele(c, tr);
      else { c.fillStyle = '#efe8dc'; c.fillRect(G.gx - 10, G.gy - 10, G.c*P.cols + 20, G.c*P.rows + 20); }
      if(S.below){ var bl = S.below; S.below = null; bl.forEach(function(p){ if(p.at) drawPiece(c, p, G.gx + p.at.x*G.c, G.gy + p.at.y*G.c, G.c); }); S.below = bl; }
      c.save(); if(shelfOf(at)[0] > 0) shelf(c, tr);


      c.save();
      for(var y = 0; y < P.rows; y++) for(var x = 0; x < P.cols; x++){
        if(S.grid[y*P.cols + x] === -2){
          var wim = img('mv_wheelwell'), wx = G.gx + x*G.c, wyy = G.gy + y*G.c;
          if(wim && C.drawLit) C.drawLit(c, wim, wx + G.c/2, wyy + G.c/2, G.c*0.92, G.c*0.92, {lift:3, shade:0.75, shadow:0.35});
          else if(wim) c.drawImage(wim, wx + G.c*0.04, wyy + G.c*0.04, G.c*0.92, G.c*0.92);
          else { c.fillStyle = '#9a9ea4'; C.rrect(c, wx + 4, wyy + 4, G.c - 8, G.c - 8, G.c*0.2); c.fill(); }
          continue;
        }
        if(S.grid[y*P.cols + x] >= 0) continue;
        var px = G.gx + x*G.c + 3, py = G.gy + y*G.c + 3, w = G.c - 6;
        c.fillStyle = 'rgba(120,70,30,.10)'; C.rrect(c, px, py, w, w, G.c*0.14); c.fill();
        c.strokeStyle = 'rgba(255,245,230,.55)'; c.lineWidth = 1.5; C.rrect(c, px + 0.5, py + 1, w, w, G.c*0.14); c.stroke();
      }
      c.restore();
      c.restore();

      var heavyWaiting = S.pieces.some(function(p){ return !p.at && PIECES[p.name].heavy; }), dragHeavy = S.drag && S.drag.moved && PIECES[S.drag.p.name].heavy;
      if(heavyWaiting || dragHeavy){
        c.save(); c.fillStyle = 'rgba(255,190,60,' + ((dragHeavy ? 0.3 : 0.14) + 0.08*Math.sin(S.time*3)) + ')';
        c.fillRect(G.gx, G.gy + (P.rows - 1)*G.c, P.cols*G.c, G.c); c.restore();
      }
      S.pieces.forEach(function(p){
        if(!p.at) return;
        var b = S.bounce[p.slot] || 0;
        drawPiece(c, p, G.gx + p.at.x*G.c, G.gy + p.at.y*G.c - Math.sin(Math.max(0, b)/0.25*Math.PI)*6, G.c);
      });
      if(S.cat){
        var ct = S.cat, cim = img('mv_cat');
        if(cim){
          var cx0 = G.gx + (ct.x + 0.5)*G.c, cy0 = G.gy + (ct.y + 0.5)*G.c, cw = G.c*0.92, chh = cw*cim.height/cim.width, k2 = 1, al = 1;
          if(ct.from && ct.from.t < 0.4){ var u0 = C.easeInOut(ct.from.t/0.4); cx0 = G.gx + (ct.from.x + 0.5 + (ct.x - ct.from.x)*u0)*G.c; cy0 = G.gy + (ct.from.y + 0.5 + (ct.y - ct.from.y)*u0)*G.c - Math.sin(u0*Math.PI)*G.c*0.8; }
          if(ct.out){ var u1 = ct.out.t/0.7; cx0 = ct.out.x + u1*G.W*0.8; cy0 = ct.out.y - Math.sin(Math.min(1, u1)*Math.PI)*G.c; al = 1 - u1; }
          var br = 1 + Math.sin(S.time*2.2)*0.025, sh = ct.shake > 0 ? Math.sin(ct.shake*70)*0.1 : 0;
          if(al > 0){ if(C.drawLit) C.drawLit(c, cim, cx0, cy0, cw*k2, chh*k2*br, {rot:sh, lift:4, shade:0.7, shadow:0.4}); else c.drawImage(cim, cx0 - cw/2, cy0 - chh/2, cw, chh); }
          if(!ct.out){ for(var tp2 = 0; tp2 < ct.taps; tp2++) C.clayBall(c, cx0 - (ct.taps - 1)*5 + tp2*10, cy0 + G.c*0.4, 3.8, '#f4b486');
            c.save(); c.font = '700 ' + Math.round(G.c*0.2) + 'px "Fredoka", sans-serif'; c.fillStyle = 'rgba(255,255,255,' + (0.6 + 0.4*Math.sin(S.time*2)) + ')'; c.textAlign = 'center';
            c.fillText('z', cx0 + G.c*0.32, cy0 - G.c*0.3 - (S.time*8 % 8)); c.restore(); }
        }
      }
      if(S.hintAt && S.hintAt.t > 0){
        c.save(); var a = 0.35 + 0.25*Math.sin(S.time*6);
        if(S.hintAt.p) drawPiece(c, S.hintAt.p, G.gx + S.hintAt.x*G.c, G.gy + S.hintAt.y*G.c, G.c, a);
        else if(S.hintAt.take && S.hintAt.take.at){ var tk = S.hintAt.take, sz = size(cellsOf(tk));
          c.strokeStyle = 'rgba(232,65,60,' + (a + 0.3) + ')'; c.lineWidth = 4; C.rrect(c, G.gx + tk.at.x*G.c + 2, G.gy + tk.at.y*G.c + 2, sz[0]*G.c - 4, sz[1]*G.c - 4, 10); c.stroke(); }
        c.restore();
      }
      drawBack(c);
      S.dust.forEach(function(d){ var u = d.t/d.T; c.fillStyle = 'rgba(232,214,186,' + (0.55*(1 - u)).toFixed(3) + ')';
        c.beginPath(); c.arc(d.x, d.y, d.r*(0.6 + u), 0, 6.283); c.fill(); });
      c.restore();

      S.smoke.forEach(function(d){ var u = d.t/d.T; C.smoke(c, d.x, d.y, d.r*(1.1 + u*2.8), 0.8*(1 - u)*Math.min(1, u*6 + 0.3), d.t*0.8 + d.r, true); });
      if(zk > 0){
        c.restore(); lamps(c, ps); S.puff.forEach(function(d){ var u = d.t/d.T; C.smoke(c, d.x, d.y, d.r*(1 + u*2.4), .95*(1 - u)*Math.min(1, u*6 + .3), d.t*.8 + d.r, true); });
        var vg = c.createRadialGradient(G.W/2, G.H*0.5, Math.min(G.W, G.H)*0.35, G.W/2, G.H*0.5, Math.max(G.W, G.H)*0.75);
        vg.addColorStop(0, 'rgba(30,24,30,0)'); vg.addColorStop(1, 'rgba(30,24,30,' + (0.3*zk).toFixed(3) + ')');
        c.fillStyle = vg; c.fillRect(0, 0, G.W, G.H);
      }


      var cOff = curbOff(); c.save(); c.translate(0, cOff);
      C.clayTray(c, 'curb' + S.pieces.length, G.curb.x, G.curb.y, G.curb.w, G.curb.h, S.pieces.map(function(p){ var b = slotBox(p.slot); return [b.x, b.y, b.w, b.h]; }));
      S.pieces.forEach(function(p){
        var b = slotBox(p.slot);
        if(p.at || (S.drag && S.drag.p === p && S.drag.moved)) return;
        var cx = curbXY(p), pc = PIECES[p.name];
        var k = S.openT < 0 ? 0 : C.clamp((S.openT - CURB_IN - 0.25 - p.slot*0.06)/0.4, 0, 1);
        if(k < 1){ c.save(); c.globalAlpha = Math.min(1, k*3); drawPiece(c, p, cx.x, cx.y + (1 - C.easeOutBack(k))*40, cx.cs); c.restore(); return; }
        var lsh = p.name === 'trunk' && S.lockShake > 0 ? Math.sin(S.lockShake*70)*3 : 0;
        var pk = C.pressK('m' + p.slot); if(pk !== 1){ c.save(); c.translate(b.x + b.w/2, b.y + b.h/2); c.scale(pk, pk); c.translate(-b.x - b.w/2, -b.y - b.h/2); drawPiece(c, p, cx.x + lsh, cx.y, cx.cs); c.restore(); } else drawPiece(c, p, cx.x + lsh, cx.y, cx.cs);
        if(p.name === 'trunk' && S.locked){ var kim = img('mv_key'); C.clayBall(c, b.x + 12, b.y + 12, 9, '#8a6a4a'); c.save(); c.strokeStyle = '#fff4dc'; c.lineWidth = 2; c.beginPath(); c.arc(b.x + 12, b.y + 9, 3.5, Math.PI, 0); c.stroke(); c.restore(); }
        var tagK = pc.heavy ? 'mvHeavyTag' : pc.find ? 'mvFind' : pc.doors ? 'mvDoorsTag' : pc.fragile && !S.wrapped ? 'mvFragileTag' : p.name === 'trunk' && S.locked ? 'mvLockedTag' : null;
        if(tagK){
          c.save(); c.font = '700 10px "Fredoka", sans-serif'; var tx = C.t(tagK), tw = c.measureText(tx).width + 10;
          C.claySlab(c, b.x + b.w - tw - 2, b.y + 1, tw, 17, 8.5, pc.heavy || pc.doors ? '#e08a2c' : pc.fragile ? '#d9534f' : p.name === 'trunk' ? '#8a6a4a' : '#3aa565', {lift:2, k:0.5, rim:0.3, pill:1});
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, b.x + b.w - tw/2 - 2, b.y + 10); c.restore();
        }
        if(S.hintAt && S.hintAt.p === p && S.hintAt.t > 0){ C.clayRope(c, b.x, b.y, b.w, b.h, 10, '#f6e08f', 5, C.save.calm ? 1 : 1 + 0.015*Math.sin(S.time*6)); }
      });
      if(keyShown()){
        var kb = slotBox(S.pieces[S.keyUnder].slot), kk = img('mv_key'), bob = Math.sin(S.time*5)*3;
        C.clayRope(c, kb.x, kb.y, kb.w, kb.h, 10, '#f6e08f', 5, C.save.calm ? 1 : 1 + 0.015*Math.sin(S.time*7));
        if(kk){ var kh = Math.min(kb.h*0.8, kb.w*0.8), kw = kh*kk.width/kk.height; c.drawImage(kk, kb.x + kb.w/2 - kw/2, kb.y + kb.h/2 - kh/2 + bob, kw, kh); }
      }
      if(S.keyT >= 0 && S.keyT < 0.6 && S.keyFrom){ var ku = C.easeInOut(S.keyT/0.6), kk2 = img('mv_key');
        if(kk2){ var kx = S.keyFrom.x + (S.keyTo.x - S.keyFrom.x)*ku, ky = S.keyFrom.y + (S.keyTo.y - S.keyFrom.y)*ku - Math.sin(ku*Math.PI)*50, ks = 34; c.drawImage(kk2, kx - ks*0.45, ky - ks/2, ks*0.9, ks); } }
      c.restore();

      var d = S.drag;
      if(d && d.moved){
        var dc = dropCell(d), ok = canPlace(d.p, dc.x, dc.y), cl = cellsOf(d.p);
        var inside = cl.some(function(q){ var cx = dc.x + q[0], cy = dc.y + q[1]; return cx >= 0 && cy >= 0 && cx < P.cols && cy < P.rows; });
        if(inside){
          c.save(); c.globalAlpha = 0.5; var pvc = ok === 'ok' ? '#3ee07a' : ok === 'heavy' || ok === 'doors' || ok === 'fragile' ? '#f0a030' : '#e8413c';
          cl.forEach(function(q){ var cx = dc.x + q[0], cy = dc.y + q[1]; if(cx >= 0 && cy >= 0 && cx < P.cols && cy < P.rows) C.claySlab(c, G.gx + cx*G.c + 2.5, G.gy + cy*G.c + 2.5, G.c - 5, G.c - 5, Math.min(7, G.c*0.16), pvc, {lift:0}); });
          c.restore();
        }
        c.save(); if(C.lean) C.lean(c, 'mv', d.x, d.y - 8, .8); drawPiece(c, d.p, d.x - d.ox, d.y - d.oy - 8, G.c, 0.96, true); c.restore();
      }
      if(S.msg && S.msg.t > 0){
        c.save(); c.globalAlpha = Math.min(1, S.msg.t*2); c.font = '600 15px "Fredoka", sans-serif'; var mw = c.measureText(S.msg.text).width + 28;
        C.claySlab(c, (G.W - mw)/2, G.curb.y - 42, mw, 34, 17, '#f6efe4', {lift:3, pill:1});
        c.fillStyle = '#6b4a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.msg.text, G.W/2, G.curb.y - 25); c.restore();
      }
      S.parts.forEach(function(p){ c.save(); c.globalAlpha = C.clamp(1 - p.life/p.T, 0, 1); c.translate(p.x, p.y); C.clayBall(c, 0, 0, 3.2, p.c); c.restore(); });
      S.floats.forEach(function(f){ c.save(); c.globalAlpha = C.clamp(1 - f.t/f.T, 0, 1); c.font = f.size + 'px "Fredoka", sans-serif'; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = 'rgba(17,24,36,.75)'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.color; c.fillText(f.text, f.x, f.y); c.restore(); });
    }
    function float(x, y, text, col, sz){ S.floats.push({x:x, y:y, text:text, color:col, size:sz, t:0, T:1}); }
    function burst(x, y, col, nn){ C.fx.burst(x, y, Math.min(9, Math.max(3, Math.round(nn*0.6))), 'mix'); for(var i = 0; i < nn; i++){ var a = Math.random()*Math.PI*2, v = 80 + Math.random()*160;
      S.parts.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 120, rot:Math.random()*6, vr:(Math.random() - .5)*10, c:col, life:0, T:0.8 + Math.random()*0.4}); } }
    function update(dt){
      S.time += dt; S.intro += dt;
      if(S.deckT >= 0){
        var wd = S.deckT; S.deckT += dt;
        if(wd < SH0 && S.deckT >= SH0){ S.below = S.pieces; nextLoad(); S.openT = CURB_IN - .75; sound('scrape', .55, .8); }
        if(wd < SH1 && S.deckT >= SH1){ sound('thud', .65, .9); C.haptic([12, 25, 8]); S.shakeT = .14; for(var sd = 0; sd < 8; sd++) S.dust.push({x:G.gx + Math.random()*P.cols*G.c, y:G.gy + P.rows*G.c, vx:(Math.random() - .5)*50, vy:8 + Math.random()*24, r:3 + Math.random()*4, t:0, T:.5 + Math.random()*.3}); }
        if(S.deckT >= 1.5){ S.deckT = -1; S.below = null; S.over = false; api.refresh(); }
      }
      if(S.arrT >= 0){ S.arrT += dt; if(S.arrT >= ARR + .25){ S.arrT = -1; S.rev = true; S.winT = 2.4; S.puff = []; sound('ratchet', .45, 1.1); } }
      if(S.rev){ S.winT -= dt*1.55; if(S.winT <= 0){ S.winT = -1; S.rev = false; S.openT = 9; S.over = false; sound('turn', .35, .8); api.refresh(); } }
      if(S.openT < 0 && !(api.cardUp && api.cardUp()) && S.time > 0.3){ S.openT = 0; }
      if(S.openT >= 0){ var wasO = S.openT; S.openT += dt; if(wasO < 0.2 && S.openT >= 0.2) sound('turn', .35, 0.8); }
      if(S.shakeT > 0) S.shakeT -= dt;
      if(S.lockShake > 0) S.lockShake -= dt;
      if(S.keyT >= 0){ S.keyT += dt; if(S.keyT > 0.7) S.keyT = -1; }
      if(S.cat){ if(S.cat.shake > 0) S.cat.shake -= dt; if(S.cat.from) S.cat.from.t += dt; if(S.cat.out){ S.cat.out.t += dt; if(S.cat.out.t > 0.7) S.cat = null; } }
      S.dust.forEach(function(d){ d.t += dt; d.x += d.vx*dt; d.y += d.vy*dt; d.vx *= 0.9; d.vy *= 0.9; }); S.dust = S.dust.filter(function(d){ return d.t < d.T; });
      if(S.winT > 2.45){ var pp = pose(); S.puffT -= dt; if(S.puffT <= 0 && pp.d < G.H*1.1){ S.puffT = pp.t < .9 ? .07 : .12; var tz = spot(pp, .22, 1.02); S.puff.push({x:tz.x, y:tz.y, vx:-8 - Math.random()*16, vy:16 + Math.random()*22, r:pp.wid*(pp.t < .9 ? .15 : .10)*(.8 + Math.random()*.5), t:0, T:pp.t < .9 ? 1.15 : .8}); } }
      S.puff.forEach(function(d){ d.t += dt; d.x += d.vx*dt; d.y += d.vy*dt; d.vx *= .97; d.vy *= .97; }); S.puff = S.puff.filter(function(d){ return d.t < d.T; });
      S.smoke.forEach(function(d){ d.t += dt; d.x += d.vx*dt; d.y += d.vy*dt; }); S.smoke = S.smoke.filter(function(d){ return d.t < d.T; });
      S.pieces.forEach(function(p){ var d = p.r - p.vis; if(Math.abs(d) > 0.001) p.vis += d*Math.min(1, dt*14); else p.vis = p.r; });
      for(var k in S.bounce){ S.bounce[k] -= dt; if(S.bounce[k] <= 0) delete S.bounce[k]; }
      if(S.msg) S.msg.t -= dt;
      if(S.hintAt){ S.hintAt.t -= dt; if(S.hintAt.t <= 0) S.hintAt = null; }
      for(var i = S.parts.length - 1; i >= 0; i--){ var p = S.parts[i]; p.life += dt; if(p.life > p.T){ S.parts.splice(i, 1); continue; } p.vy += 520*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt; }
      for(i = S.floats.length - 1; i >= 0; i--){ var f = S.floats[i]; f.t += dt; f.y -= 30*dt; if(f.t > f.T) S.floats.splice(i, 1); }
      if(S.winT >= 0 && S.arrT < 0 && !S.rev){
        var was = S.winT; S.winT += dt;
        if(was < 0.05 && S.winT >= 0.05) burst(G.gx + P.cols*G.c/2, G.gy + P.rows*G.c/2, '#ffd34d', 26);
        var tl = CLOSE_L + SLAM, tr2 = CLOSE_R + SLAM;
        if(was < tl && S.winT >= tl){ sound('thud', .6, 1.15); C.haptic(14); S.shakeT = Math.max(S.shakeT, 0.12); }
        if(was < tr2 && S.winT >= tr2){ sound('thud_heavy', .7, 1.05); sound('ratchet', .45, 1.3); C.haptic([16, 30, 10]); S.shakeT = Math.max(S.shakeT, 0.18); seamPuff(); }
        if(was < ROOF0 && S.winT >= ROOF0) sound('scrape', .4, 0.75);
        if(was < ROOF0 + ROOFT && S.winT >= ROOF0 + ROOFT){ sound('thud', .55, 0.9); C.haptic(12); S.shakeT = Math.max(S.shakeT, 0.1); }
        if(was < 2.45 && S.winT >= 2.45) sound('truck', .75, 1);
        if(S.winT > END && LOADS2[at + 1]){ nextLoad(); S.arrT = 0; S.winT = 2.46; S.puff = []; sound('truck', .5, .9); return; }
        if(S.winT > END){ S.winT = -1; inst.status = 'won';
          inst.result = {stars:S.takeBacks <= LOADS2.length - 1 ? 3 : S.takeBacks <= 3*LOADS2.length ? 2 : 1, coins:S.earned}; api.refresh(); }
      }
    }
    inst.layout = layoutG; inst.paintStatic = paintStatic; inst.update = update; inst.draw = draw; inst.pointer = pointer;
    inst.down = function(px, py){ pointer('down', px, py); pointer('up', px, py); };
    inst.booster = function(id){ return id === 'hint' ? hint() : id === 'bubble' ? bubble() : id === 'tape' ? tape() : false; };
    inst.boosterState = function(id){
      if(id === 'hint') return {disabled:S.over, on:!!(S.hintAt && S.hintAt.t > 0), cost:C.COST.hint};
      if(id === 'bubble') return C.pw.state(id, S.over || !P.fragile, S.wrapped);
      if(id === 'tape') return C.pw.state(id, S.over);
      return {disabled:true, on:false, cost:0};
    };
    inst.hud = function(){ var sf = shelfOf(at), two = LOADS2[LOADS2.length - 1].truck, sub = [];
      if(two) sub.push(C.t('mvTruckN') + ' ' + ((level.truck || 0) + 1) + '/2'); if(sf[1] > 1) sub.push(C.t('mvShelfN') + ' ' + (sf[0] + 1) + '/' + sf[1]); if(!sub.length && S.load) sub.push(C.t('ld_' + S.load));
      return {main:String(mainLeft() + LATER()), sub:(two && sf[1] > 1 ? '' : C.t('mvLeft') + (sub.length ? ' · ' : '')) + sub.join(' · ')}; };
    inst.count = function(){ return S.puts || 0; }; inst.limRef = function(){ return ALL; }; inst.loads = function(){ return {at:at, of:LOADS2.length, trucks:LOADS2.map(function(l){ return l.truck || 0; })}; }; inst.busy = function(){ return !!S.drag; };
    inst.state = S;


    inst.street = function(){ var p = parked(0), k = G.ts, nm = streetName(n); return {cm:Math.round((G.tx + SIDE0*k - p.x0)/((SIDE1 - SIDE0)*k)*240), left:Math.round(p.x0), right:Math.round(p.x1), truckR:Math.round(G.tx + SIDE1*k), name:nm, shown:img(nm) ? nm : 'mv_bg'}; };
    inst.noPal = !!P.tet || LOADS2.length > 1; inst.__auto = function(k){ level.sol.forEach(function(q, i){ var pc = S.pieces.filter(function(x){ return x.sol === i; })[0]; if(k-- > 0 && pc && !pc.at){ pc.r = q.r; place(pc, q.x, q.y); } }); };
    inst.nextMove = function(){
      if(S.over) return null;
      if(S.cat && !S.cat.out && (!S.cat.from || S.cat.from.t > 0.4)) return [{cat:1}];
      if(keyShown()) return [{key:1}];
      var pick = null;
      waiting().some(function(p){ if(p.name === 'trunk' && S.locked) return false; var s = level.sol[p.sol]; if(canPlace(p, s.x, s.y, s.r) === 'ok'){ pick = p; return true; } return false; });
      if(!pick) return null;
      var s = level.sol[pick.sol];
      if(((pick.r - s.r) % 4 + 4) % 4) return [{turn:S.pieces.indexOf(pick)}];
      return [{drag:S.pieces.indexOf(pick), x:s.x, y:s.y}];
    };
    inst.where = function(a){
      if(a.cat) return {x:G.gx + (S.cat.x + 0.5)*G.c, y:G.gy + (S.cat.y + 0.5)*G.c};
      if(a.key){ var kb = slotBox(S.pieces[S.keyUnder].slot); return {x:kb.x + kb.w/2, y:kb.y + kb.h/2 + curbOff()}; }
      var p = S.pieces[a.turn != null ? a.turn : a.drag], cx = curbXY(p), sz = size(cellsOf(p));

      var c0 = cellsOf(p)[0], gx = cx.x + (c0[0] + 0.5)*cx.cs, gy = cx.y + (c0[1] + 0.5)*cx.cs;
      if(a.turn != null) return {x:gx, y:gy};
      return {x:gx, y:gy, drag:true, x2:G.gx + (a.x + c0[0] + 0.5)*G.c, y2:G.gy + (a.y + c0[1] + 0.5)*G.c};
    };
    inst.spot = function(id){
      var pc = function(f){ return S.pieces.filter(function(p){ return !p.at && f(p); }).slice(0, 3).map(function(p){ var b = slotBox(p.slot); return {x:b.x + b.w/2, y:b.y + b.h/2, r:Math.min(b.w, b.h)*.56}; }); }, k = id.slice(0, 5) === 'mv_f_' ? id.slice(5) : id.slice(3);
      if(id === 'mv_shelf' || id === 'mv_truck2') return [{x:G.gx + P.cols*G.c/2, y:G.gy + P.rows*G.c/2, w:P.cols*G.c + 10, h:P.rows*G.c + 10}];
      if(id === 'about') return [{x:G.gx + P.cols*G.c/2, y:G.gy + P.rows*G.c/2, w:P.cols*G.c + 10, h:P.rows*G.c + 10}].concat(pc(function(){ return true; }));
      if(id === 'mv_well') return (P.wells || []).map(function(w){ return {x:G.gx + (w[0] + .5)*G.c, y:G.gy + (w[1] + .5)*G.c, r:G.c*.7}; }); if(id === 'mv_cat') return S.cat ? [{x:G.gx + (S.cat.x + .5)*G.c, y:G.gy + (S.cat.y + .5)*G.c, r:G.c*.75}] : null;
      if(/^ld_|^mv_tet$/.test(id)) return S.pieces.filter(function(p){ return !p.at && (id !== 'mv_tet' || PIECES[p.name].tet); }).slice(0, 4).map(function(p){ var b = slotBox(p.slot); return {x:b.x + b.w/2, y:b.y + b.h/2, r:Math.min(b.w, b.h)*.56}; });
      return pc(function(p){ return p.name === k; });
    };
    inst.coachNow = function(){ return S.tut >= 1 && !S.over && !S.pieces.some(function(p){ return p.at; }); };
    inst.coachMove = function(){
      var mv = inst.nextMove(); if(!mv || !G) return null;
      var w = inst.where(mv[0]);
      return w.drag ? {kind:'drag', x:w.x, y:w.y, x2:w.x2, y2:w.y2, r:G.c*0.6, text:C.t('coMove')} : {kind:'tap', x:w.x, y:w.y, r:G.slotH*0.45, text:C.t(mv[0].cat ? 'coMoveCat' : mv[0].key ? 'coMoveKey' : 'coMoveTurn')};
    };
    return inst;
  }
  window.Games = window.Games || {};

  function warm(n){ preload(); if(n == null) return; try { img(streetName(n)); var DR = dress(withFurn(n), n); if(DR) DR.skin.forEach(function(k){ if(k) img('ld_' + DR.ld + '_' + k); }); } catch(e){} }
  window.Games.move = {warm:warm, streetName:streetName, loadOf:loadOf, LOADS:LOADS, tetAt:tetAt, __cells:function(q){ return rot(PIECES[q.name].c, q.r).map(function(c){ return [q.x + c[0], q.y + c[1]]; }); }, id:'move', titleKey:'gameMove', boosters:['hint'], ambience:'amb_street', sounds:['thud', 'thud_heavy', 'clay_drop', 'clay_pick', 'scrape', 'turn', 'truck', 'found', 'ratchet'], shape:shapeOf, generate:fresh, loadsOf:loadsOf, create:create, preload:preload, _logic:{pack:pack, params:params, rot:rot, generate:withFurn, PIECES:PIECES}};
})();
