


(function(){
  'use strict';
  var C = window.Core, Games = window.Games;
  var $ = function(s){ return document.querySelector(s); };


  var DISTRICTS = [{
    id:'downtown', nameKey:'d1', subKey:'d1sub', stops:1000,
    landmarkKey:'pc1', postcardKey:'pc1txt',
    sky:['#9fc4e4','#dce9f5'], brick:'#9b4838'
  }];
























  var ROUTE = [['traffic',-1],['bagel',0],['cone',-1],['traffic',0],['syrup',0],['bagel',1],['signs',-1],['cone',0],['signs',0],['move',0],
               ['bus',-1],['syrup',1],['move',1],['traffic',1],['bus',0],['find',0],['signs',1],['dep',0],['syrup',2],['bus',1],
               ['metro',-2],['move',2],['metro',-1],['bagel',2],['signs',2],['swap',0],['dep',1],['bus',2],['metro',0],['traffic',2],
               ['find',1],['syrup',4],['plow',-1],['move',3],['cone',1],['bus',3],['signs',4],['plow',0],['dep',2],['swap',1],
               ['syrup',6],['move',4],['find',2],['metro',1],['bus',4],['bagel',3],['signs',6],['move',5],['cone',2],['bus',5],
               ['dep',3],['find',3],['syrup',8],['metro',2],['move',6],['signs',8],['bus',6],['move',7],['swap',2],['syrup',9],
               ['dep',4],['signs',10],['cone',3],['syrup',10],['signs',12],['dep',5],['syrup',11],['cone',4],['traffic',3],['move',8],
               ['cone',5],['dep',7],['plow',3],['cone',6],['signs',14],['dep',8],['bagel',4],['cone',8],['metro',3],['find',4],
               ['dep',11],['metro',6],['cone',9],['find',7],['metro',9],['find',10],['syrup',12],['cone',10],['find',12],['bus',8],
               ['syrup',13],['bus',9],['swap',3],['find',14],['traffic',4],['move',9],['swap',5],['find',17],['syrup',15],['swap',6],
               ['plow',5],['bus',11],['find',18],['syrup',16],['swap',8],['bus',13],['syrup',17],['find',20],['dep',12],['swap',9],
               ['bus',15],['find',21],['syrup',18],['swap',10],['bus',17],['traffic',5],['find',22],['syrup',19],['traffic',6],['bus',18],
               ['bagel',5],['swap',11],['syrup',20],['bagel',6],['traffic',9],['bus',19],['swap',12],['bagel',7],['traffic',12],['move',10],
               ['cone',11],['bagel',8],['swap',13],['traffic',13],['move',11],['plow',8],['traffic',14],['plow',11],['metro',10],['traffic',16],
               ['plow',14],['signs',15],['traffic',17],['plow',16],['signs',17],['metro',13],['traffic',18],['signs',19],['plow',18],['metro',16],
               ['move',12],['metro',18],['signs',20],['metro',21],['plow',19],['move',13],['metro',22],['bagel',9],['plow',21],['bagel',11],
               ['move',14],['bus',20],['bagel',12],['plow',23],['signs',21],['bagel',13],['move',15],['signs',22],['bagel',14],['move',16],
               ['bus',21],['move',17],['syrup',21],['bus',22],['find',23],['bus',23],['signs',23],['bus',24],['syrup',22],['signs',25],
               ['cone',12],['syrup',23],['cone',14],['traffic',19],['bus',25],['signs',26],['traffic',20],['cone',16],['traffic',21],['dep',14],
               ['syrup',24],['move',18],['cone',17],['swap',14],['find',24],['signs',27],['find',25],['bus',26],['cone',18],['find',27],
               ['metro',23],['syrup',25],['traffic',22],['find',28],['metro',25],['syrup',26],['find',30],['metro',27],['move',19],['swap',15],
               ['dep',16],['bus',28],['signs',28],['bus',29],['bagel',16],['bus',30],['syrup',27],['move',20],['swap',16],['move',21],
               ['signs',29],['move',22],['traffic',23],['syrup',28],['traffic',24],['bagel',17],['traffic',25],['bus',31],['bagel',18],['syrup',29],
               ['bagel',20],['plow',26],['dep',18],['plow',27],['swap',17],['signs',30],['bus',32],['plow',28],['syrup',30],['signs',31],
               ['syrup',31],['metro',29],['syrup',32],['move',23],['traffic',26],['bus',33],['move',24],['signs',32],['swap',18],['traffic',27],
               ['swap',19],['dep',20],['find',31],['swap',20],['bagel',21],['bus',34],['syrup',33],['metro',30],['find',32],['signs',33],
               ['move',25],['metro',32],['traffic',28],['bus',35],['move',26],['syrup',34],['bus',36],['traffic',29],['syrup',35],['bus',37],
               ['traffic',30],['syrup',36],['traffic',31],['signs',34],['find',33],['dep',23],['signs',36],['plow',31],['cone',21],['move',27],
               ['cone',22],['bagel',22],['syrup',37],['bagel',24],['cone',24],['bagel',25],['signs',37],['bus',38],['syrup',38],['bus',39],
               ['find',34],['bus',40],['find',36],['swap',21],['find',37],['metro',34],['dep',25],['traffic',32],['move',28],['syrup',39],
               ['signs',38],['swap',22],['plow',32],['traffic',33],['syrup',40],['metro',36],['bus',41],['move',29],['signs',39],['bus',42],
               ['traffic',34],['syrup',42],['swap',23],['bus',43],['dep',27],['signs',40],['metro',37],['syrup',43],['traffic',35],['bagel',26],
               ['move',30],['signs',41],['move',31],['bus',44],['move',32],['plow',34],['syrup',44],['find',38],['traffic',36],['bus',45],
               ['bagel',27],['metro',39],['cone',25],['signs',42],['swap',24],['syrup',45],['plow',36],['swap',25],['bus',46],['swap',26],
               ['traffic',38],['syrup',46],['traffic',39],['find',40],['syrup',47],['traffic',40],['cone',26],['dep',29],['bus',47],['signs',43],
               ['bagel',29],['find',41],['metro',41],['syrup',48],['move',33],['bus',48],['signs',44],['syrup',49],['dep',31],['bus',49],
               ['swap',27],['plow',38],['bagel',31],['traffic',41],['signs',46],['plow',39],['syrup',50],['plow',41],['cone',28],['move',34],
               ['metro',43],['plow',43],['find',42],['bus',50],['syrup',51],['find',44],['traffic',42],['find',45],['signs',47],['bagel',32],
               ['bus',51],['swap',28],['move',35],['syrup',52],['metro',44],['traffic',43],['bus',52],['signs',48],['metro',45],['move',36],
               ['syrup',53],['dep',33],['cone',29],['bagel',33],['traffic',44],['bus',53],['swap',29],['syrup',54],['swap',30],['syrup',56],
               ['signs',49],['swap',31],['move',37],['bus',54],['traffic',45],['signs',51],['move',38],['bus',55],['metro',46],['traffic',46],
               ['syrup',57],['bagel',34],['cone',31],['dep',35],['signs',52],['find',47],['syrup',58],['find',48],['bus',56],['find',49],
               ['move',39],['traffic',47],['metro',48],['bagel',35],['bus',57],['syrup',59],['cone',32],['move',40],['bagel',36],['signs',53],
               ['plow',45],['dep',37],['bus',58],['traffic',48],['signs',54],['traffic',49],['syrup',60],['move',41],['traffic',50],['syrup',61],
               ['cone',33],['syrup',62],['cone',35],['swap',32],['metro',50],['plow',47],['cone',36],['plow',48],['bus',59],['signs',56],
               ['bus',60],['metro',51],['plow',50],['bus',61],['find',51],['move',42],['bagel',38],['syrup',63],['metro',52],['dep',39],
               ['traffic',51],['signs',57],['swap',33],['syrup',64],['find',52],['move',43],['bagel',39],['bus',62],['traffic',52],['syrup',65],
               ['dep',41],['signs',58],['find',53],['metro',54],['bus',63],['move',44],['traffic',53],['syrup',66],['swap',34],['find',54],
               ['bagel',40],['syrup',67],['signs',59],['bus',64],['traffic',54],['move',45],['metro',56],['find',55],['bus',66],['signs',60],
               ['traffic',56],['syrup',68],['bagel',42],['swap',35],['signs',61],['syrup',69],['move',46],['bus',67],['dep',43],['traffic',57],
               ['move',47],['plow',52],['cone',37],['syrup',70],['find',57],['metro',57],['bus',68],['bagel',43],['signs',62],['swap',36],
               ['traffic',58],['syrup',71],['move',48],['bus',69],['cone',38],['find',58],['dep',45],['syrup',72],['signs',63],['plow',54],
               ['traffic',59],['bus',70],['swap',37],['bagel',44],['metro',59],['move',49],['syrup',73],['signs',64],['traffic',60],['bus',71],
               ['cone',39],['find',59],['syrup',74],['move',50],['bagel',46],['traffic',61],['bus',72],['metro',61],['plow',56],['syrup',75],
               ['signs',66],['plow',58],['swap',38],['syrup',76],['plow',59],['dep',48],['bus',73],['find',61],['traffic',62],['syrup',77],
               ['move',51],['cone',43],['bagel',47],['signs',67],['metro',62],['syrup',78],['bus',74],['traffic',63],['swap',39],['traffic',64],
               ['bus',75],['move',52],['traffic',65],['find',62],['syrup',79],['find',64],['bagel',48],['find',65],['bus',76],['signs',68],
               ['syrup',80],['bus',77],['signs',69],['dep',50],['syrup',81],['move',53],['metro',64],['cone',44],['bagel',49],['bus',78],
               ['swap',40],['signs',71],['traffic',66],['move',54],['syrup',82],['bus',79],['signs',72],['metro',66],['swap',41],['cone',45],
               ['dep',52],['syrup',83],['traffic',67],['bagel',51],['plow',61],['bus',80],['cone',46],['syrup',84],['move',55],['bus',81],
               ['traffic',68],['signs',73],['find',66],['syrup',85],['bagel',52],['metro',68],['plow',63],['move',56],['traffic',69],['bus',82],
               ['swap',43],['bus',83],['signs',74],['bus',84],['dep',54],['syrup',86],['find',68],['swap',44],['cone',49],['signs',75],
               ['traffic',71],['syrup',87],['swap',45],['traffic',72],['swap',46],['bagel',53],['metro',70],['swap',47],['move',57],['syrup',88],
               ['find',69],['signs',76],['plow',65],['dep',56],['plow',67],['syrup',89],['move',58],['plow',68],['bus',85],['bagel',56],
               ['find',70],['metro',71],['traffic',73],['signs',77],['syrup',90],['bus',86],['find',71],['cone',51],['move',59],['traffic',74],
               ['syrup',91],['bagel',57],['bus',87],['signs',78],['traffic',75],['syrup',92],['metro',73],['move',60],['find',72],['bus',88],
               ['dep',58],['bagel',58],['signs',79],['bus',89],['syrup',93],['traffic',76],['bus',90],['cone',52],['find',74],['cone',54],
               ['signs',80],['move',61],['syrup',94],['cone',56],['bus',91],['metro',75],['traffic',77],['swap',48],['bagel',59],['syrup',95],
               ['move',62],['signs',81],['bus',92],['traffic',78],['dep',60],['syrup',97],['find',75],['plow',71],['move',63],['metro',77],
               ['bus',93],['swap',49],['traffic',79],['signs',82],['syrup',98],['bagel',60],['find',76],['move',64],['bus',94],['plow',72],
               ['traffic',80],['dep',62],['syrup',99],['signs',83],['syrup',101],['move',65],['syrup',102],['bus',95],['bagel',61],['find',77],
               ['swap',50],['traffic',81],['metro',79],['signs',84],['find',78],['bus',96],['move',66],['metro',80],['bus',97],['plow',74],
               ['traffic',82],['syrup',103],['traffic',83],['bagel',62],['traffic',84],['signs',85],['swap',51],['dep',64],['syrup',104],['find',79],
               ['move',67],['bus',98],['syrup',105],['signs',86],['cone',59],['bagel',64],['bus',99],['cone',60],['plow',76],['find',81],
               ['plow',77],['swap',52],['move',68],['plow',79],['syrup',106],['metro',82],['signs',87],['bus',100],['traffic',86],['syrup',107],
               ['bagel',65],['find',82],['signs',88],['move',69],['bus',101],['traffic',87],['syrup',108],['dep',66],['bus',102],['metro',84],
               ['swap',53],['cone',61],['bus',103],['bagel',66],['signs',89],['syrup',109],['move',70],['metro',86],['traffic',88],['bus',104],
               ['find',83],['syrup',110],['move',71],['find',85],['syrup',111],['find',86],['dep',68],['signs',90],['cone',62],['traffic',89],
               ['swap',54],['bagel',68],['bus',105],['syrup',112],['signs',91],['traffic',90],['bus',106],['syrup',113],['move',72],['metro',88],
               ['signs',92],['traffic',91],['swap',55],['bus',107],['syrup',114],['bagel',69],['plow',81],['dep',70],['traffic',92],['signs',93],
               ['syrup',115],['find',87],['move',73],['bus',108],['cone',64],['swap',56],['metro',89],['syrup',116],['bagel',71],['traffic',93],
               ['bus',109],['find',88],['plow',83],['signs',94],['move',74],['syrup',117],['traffic',94],['bus',110],['bagel',72],['bus',111],
               ['syrup',118],['bus',112],['dep',72],['find',89],['swap',57],['signs',95],['cone',67],['syrup',119],['metro',91],['signs',96],
               ['bagel',73],['metro',93],['move',75],['signs',97],['traffic',95],['move',76],['syrup',120],['traffic',96],['plow',85],['syrup',121],
               ['plow',86],['find',90],['syrup',122],['plow',88],['bus',113],['swap',59],['dep',75],['traffic',97],['cone',68],['bus',114],
               ['move',77],['syrup',123],['bagel',74],['find',92],['bus',115],['metro',96],['signs',99],['traffic',98],['swap',60],['bus',116],
               ['swap',61],['syrup',124],['swap',62],['dep',77],['syrup',125],['bus',117],['find',93],['move',78],['signs',100],['metro',97],
               ['traffic',99],['bagel',75],['syrup',126],['cone',70],['signs',101],['traffic',100],['syrup',127],['bus',118],['move',79],['find',95],
               ['bagel',77],['syrup',128],['traffic',101],['bus',119],['signs',102],['plow',90],['traffic',102],['syrup',129],['dep',79],['move',80],
               ['find',96],['metro',98],['bus',120],['move',81],['syrup',130],['bus',121],['signs',103],['bagel',78],['cone',73],['bus',122],
               ['syrup',131],['traffic',103],['plow',92],['traffic',104],['signs',104],['traffic',106],['bus',123],['swap',63],['find',98],['metro',100],
               ['syrup',132],['bagel',79],['move',82],['syrup',133],['signs',106],['bus',124],['dep',81],['cone',75],['bagel',81],['find',99],
               ['bus',125],['signs',107],['plow',94],['swap',64],['plow',96],['syrup',134],['bus',126],['plow',97],['move',83],['metro',102],
               ['traffic',107],['bus',127],['syrup',135],['bagel',82],['dep',83],['find',100],['syrup',136],['signs',108],['move',84],['traffic',108],
               ['bus',128],['swap',66],['cone',76],['metro',104],['syrup',137],['signs',109],['traffic',109],['syrup',138],['bus',129],['find',102],
               ['move',85],['swap',67],['syrup',139],['bagel',83],['signs',110],['dep',86],['bus',130],['move',86],['traffic',110],['bus',131],
               ['metro',105],['signs',111],['syrup',140],['traffic',111],['find',103],['bagel',84],['syrup',141],['cone',79],['bus',132],['syrup',142],
               ['move',87],['swap',68],['traffic',112],['syrup',143],['metro',107],['signs',112],['find',105],['bagel',86],['plow',99],['bus',133],
               ['syrup',144],['traffic',113],['move',88],['signs',113],['cone',82],['bus',134],['dep',87],['swap',69],['syrup',145],['find',106],
               ['metro',109],['bagel',87],['syrup',146],['traffic',114],['bus',135],['syrup',147],['plow',101],['signs',114],['move',89],['dep',88]];
  if(window.FindLogic) window.FindLogic.order = ROUTE.filter(function(r){ return r[0] === 'find'; }).map(function(r){ return r[1]; });








  var BUILT_IN_STOPS = DISTRICTS[0].stops, LEVELS_KEY = 'detour-levels-6', LEVELS_GEN = 6;
  try { localStorage.removeItem('detour-levels'); localStorage.removeItem('detour-levels-4'); localStorage.removeItem('detour-levels-5'); } catch(e){}
  var LEVEL_GAMES = ['bus', 'metro', 'signs', 'traffic', 'run', 'plow', 'find', 'syrup', 'dep', 'move', 'bagel', 'cone', 'swap'];
  function levelsCheck(o){
    if(!o || o.v !== 1 || o.gen !== LEVELS_GEN || !Array.isArray(o.route) || o.route.length < BUILT_IN_STOPS || o.route.length > 1500) return null;
    var route = [];
    for(var i = 0; i < o.route.length; i++){
      var r = o.route[i];
      if(!Array.isArray(r) || LEVEL_GAMES.indexOf(r[0]) < 0 || !(r[1] === (r[1] | 0)) || r[1] < -9 || r[1] > 200) return null;
      route.push([r[0], r[1]]);
    }
    return {route:route, stops:route.length, id:String(o.id || '').slice(0, 40)};
  }
  function levelsUse(L){
    ROUTE.length = 0; L.route.forEach(function(r){ ROUTE.push(r); });
    DISTRICTS[0].stops = L.stops;
  }
  (function(){
    try{ var L = levelsCheck(JSON.parse(localStorage.getItem(LEVELS_KEY) || 'null')); if(L) levelsUse(L); }catch(e){}
  })();

  function levelsUnlock(){
    if(C.save.reached < DISTRICTS[0].stops && C.save.stars[C.save.reached]) C.save.reached++;
  }
  levelsUnlock();




  var HOSTS = ['https://updates.detourmontreal.com/', 'https://detour-updates.pages.dev/', 'https://raw.githubusercontent.com/christylopez111/ideal-octo-tribble/main/'];
  var SIGN_KEY = 'BHkUPSzF1484VpjjeZ6xbnk7qe9ITJhGdSAzq4N6NNGjoDMwDXmWoCy1yuZW2xdHkemVBmbyKtZc993KWnBw3H4=', signKey = null;
  function unb64(s){ var b = atob(s), a = new Uint8Array(b.length), i; for(i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function signedText(o, field){
    if(!o || typeof o[field] !== 'string' || typeof o.sig !== 'string' || !window.crypto || !crypto.subtle) return Promise.reject(new Error('unsigned'));
    var data = new TextEncoder().encode(o[field]);
    return (signKey || (signKey = crypto.subtle.importKey('raw', unb64(SIGN_KEY), {name:'ECDSA', namedCurve:'P-256'}, false, ['verify'])))
      .then(function(k){ return crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, k, unb64(o.sig), data); })
      .then(function(ok){ if(!ok) throw new Error('signature'); return o[field]; });
  }
  function levelsFetch(){
    var urls = HOSTS.map(function(h){ return h + 'levels-signed.json'; }), k = 0;
    (function next(){
      if(k >= urls.length || !window.fetch) return;
      fetch(urls[k++] + '?t=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(w){ return signedText(w, 'body'); }).then(function(t){ var o = JSON.parse(t);
        try { metricsUrl(o && o.metrics); } catch(e){}
        var L = levelsCheck(o); if(!L) return;
        try{ localStorage.setItem(LEVELS_KEY, JSON.stringify({v:1, gen:LEVELS_GEN, route:L.route, id:L.id})); }catch(e){}
      }).catch(next);
    })();
  }



  var MREG = {oldmtl:['Old Montréal', 'Quartier international'], port:['Old Port', 'Île Notre-Dame', 'Île Sainte-Hélène'],
              plateau:['Plateau-Mont-Royal', 'Parc La Fontaine', 'The Main', 'Latin Quarter', 'Parc Jeanne-Mance'],
              mileend:['Mile End', 'Outremont', 'Petite-Patrie', 'Rosemont–La Petite-Patrie', 'Rosemont', 'Villeray'],
              canal:['Lachine', 'Lachine Canal', 'Saint-Henri', 'Griffintown', 'Pointe-Saint-Charles', 'Verdun', 'LaSalle'],
              fest:['Quartier des spectacles', 'Sainte-Catherine East']};
  var MREG_ON = true;
  function musicFor(p){
    if(!p) return 'calm';
    if(!MREG_ON) return p.season === 'winter' ? 'snow' : p.season === 'summer' ? 'swing' : 'calm';
    var a = p.area && p.area.en, d = new Date(), xmas = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6), reg = null;
    for(var k in MREG) if(MREG[k].indexOf(a) >= 0){ reg = k; break; }
    if(reg === 'fest' && p.season === 'winter') return xmas ? 'xmas' : 'snow';
    if(reg) return reg;
    if(p.season === 'winter') return xmas ? 'xmas' : 'snow';
    return p.season === 'summer' ? 'swing' : 'calm';
  }

  function isHardStop(stop){
    var id = gameFor(stop), n = levelNumFor(stop);
    return isFinale(stop) || PEAK[stop] === 1 || (id !== 'run' && n >= 5 && n % 5 === 0);
  }






  function skill(){ var v = +C.save.skill || 0; return Math.max(-1, Math.min(1, v)); }
  function skillK(stop){ var v = skill(); return v > 0 ? (softAt(stop) ? 1 : 1 - .14*v) : 1 - .22*v; }
  function skillStep(won){
    if(!gameStop || gameStop <= 10 || !game || game.isDaily || game.isEndless || game.isJigsaw || C.save.relax || starsAt(gameStop) > 0) return;
    if(!won){ C.save.skill = Math.max(-1, skill() - .14); return; } if(failsAt(gameStop) > 0 || game.soft) return;
    var on = window.Limit && Limit.state(), r = game.leftR != null ? game.leftR : on && !on.used ? Math.max(0, Math.min(.6, (Limit.left() || 0)/Math.max(1, on.max0))) : on ? 0 : (game.result && game.result.stars === 3 ? .35 : .1);
    C.save.skill = Math.min(1, skill() + .02 + .1*r);
  }

  function runGift(kind){ var q = C.save.streak || 0, k = q >= 10 ? 4 : q >= 5 ? 3 : q >= 3 ? 2 : 0; return kind === 'm' ? k : k*5; }
  var PEAK = {}, backStop = 0;
  function makePeaks(){ var s, last = 13, own = function(q){ var id = gameFor(q), n = levelNumFor(q); return n >= 5 && n % 5 === 0; };
    for(s = 19; s < DISTRICTS[0].stops - 1; s++){ if(own(s)){ last = s; continue; } if(s - last < ((window.NEWS_AT || []).indexOf(s) >= 0 ? 8 : 6) || (gameFor(s) === 'dep' && levelNumFor(s) < 2) || own(s + 1) || own(s - 1) || s % 25 === 0 || firstStopOf(gameFor(s)) === s || levelNumFor(s) < 1 || !(window.Limit && Limit.at(s))) continue; PEAK[s] = 1; last = s; } }
  function softAt(stop){ return stop > 1 && !isFinale(stop) && ((isHardStop(stop - 1) && !isHardStop(stop)) || backStop === stop) ? 1 : 0; }
  function comeBack(stop){ var now = Date.now(), was = C.save.playAt || 0; if(was && now - was > 6*3600e3) backStop = stop; C.save.playAt = now; }
  function firstStopOf(id){ for(var i = 1; i <= 60; i++) if(gameFor(i) === id) return i; return -1; }
  function gameFor(stop){ var g = ROUTE[(stop - 1) % ROUTE.length][0]; return g === 'run' ? 'syrup' : g; }
  function isFinale(stop){ return stop === DISTRICTS[0].stops; }


  function gradeOf(stop){ return Math.max(1, Math.min(8, Math.floor((stop - 1)/125) + 1)); }
  function gradeName(g){ return C.save.lang === 'fr' && g === 1 ? '1re année' : C.t('gradeN').replace('{n}', g); }
  function isWallStop(stop){
    if(!(stop > 25) || isFinale(stop) || !isHardStop(stop)) return false;
    var hi = Math.ceil(stop/25)*25;
    for(var s2 = Math.min(hi, DISTRICTS[0].stops - 1); s2 > stop; s2--) if(isHardStop(s2)) return false;
    return true;
  }
  function isExamStop(stop){ return isWallStop(stop) && Math.ceil(stop/25) % 5 === 0; }
  function tagOf(stop){
    if(isFinale(stop)) return 'fin';
    if(isExamStop(stop)) return 'exam'; if(isWallStop(stop)) return 'wall'; if(isHardStop(stop)) return 'hard';
    if(stop > 1 && isHardStop(stop - 1)) return 'easy';
    var ln = levelNumFor(stop), k = ln % 5; return ln < 3 || k === 1 || k === 2 ? 'easy' : 'med';
  }
  function levelNumFor(stop){
    var i = (stop - 1) % ROUTE.length, lap = Math.floor((stop - 1)/ROUTE.length), id = gameFor(stop), most = 0;
    ROUTE.forEach(function(r){ if((r[0] === 'run' ? 'syrup' : r[0]) === id) most = Math.max(most, r[1]); });
    return ROUTE[i][1] + lap*most;
  }
  function totalStops(){ return DISTRICTS.reduce(function(a,d){ return a + d.stops; }, 0); }
  function starsAt(stop){ return C.save.stars[stop] || 0; }
  function totalStars(){
    var t = 0;
    for(var k in C.save.stars) t += C.save.stars[k];
    return t;
  }


  var cv = $('#cv'), ctx = cv.getContext('2d'), stage = $('#stage');
  var bg = document.createElement('canvas'), bgx = bg.getContext('2d');
  var mqReduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var reduceMotion = mqReduce || !!C.save.calm;
  var APP_VERSION = 203;
  var dpr = 1, k = 1, bgDirty = true;
  var G = {W:420, H:800};
  var screen = 'map', game = null, gameStop = 0, paused = false;
  var map = {scroll:0, maxScroll:0, target:null, drag:null, time:0, flakes:C.makeSnow(26), pulse:0, burst:[]};




  var liveAt = 0, leaving = false;
  function live(hid){ if(leaving) return; try{ if(screen === 'game' && liveAt && game && game.status === 'play') localStorage.setItem('detour-live', JSON.stringify({stop:liveAt, t:Date.now(), hid:hid ? 1 : 0, v:APP_VERSION, up:Math.round(performance.now()/1000), mb:C.uiImg.held()})); else localStorage.removeItem('detour-live'); }catch(e){} }
  var RS_STEPS = [1, 0.8, 0.66, 0.66], gov = {buf:[], since:0, good:0};
  function rsStep(){
    var g = C.save.gfx || 'auto';
    if(g === 'best' || g === 'good') return 0;
    if(C.save.rs == null){ C.save.rs = (navigator.deviceMemory && navigator.deviceMemory <= 3) ? 1 : 0; }
    return Math.max(0, Math.min(3, C.save.rs | 0));
  }
  function govern(gap, now){
    if(gov.late || (C.save.gfx || 'auto') !== 'auto' || document.hidden || screen === 'home' || gap > 250) return;
    gov.buf.push(gap); if(gov.buf.length > 90) gov.buf.shift();
    if(gov.buf.length < 90 || now - gov.since < 3000) return;
    var srt = gov.buf.slice().sort(function(a, b){ return a - b; }), med = srt[45];


    if(gov.cap) return;
    if(gov.was && med > gov.was*.88 && Math.abs(med - 33.3) < 2.6){ C.save.rs = gov.from; gov.cap = 1; gov.buf = []; C.persist(); regrain(med); return; }
    if(med > 24 && rsStep() < 3){ if(!gov.was) gov.from = rsStep(); gov.was = med; C.save.rs = rsStep() + 1; gov.since = now; gov.buf = []; gov.good = 0; C.persist(); regrain(med); return; } gov.was = 0;
    if(med < 17.5){ gov.good += gap; if(gov.good > 20000 && rsStep() > 0 && !gov.ups){ gov.ups = 1; C.save.rs = rsStep() - 1; gov.since = now; gov.buf = []; gov.good = 0; C.persist(); regrain(med); } }
    else gov.good = 0;
  }


  function regrain(med){ if(screen === 'game' && game && game.status === 'play' && med < 45) gov.late = 1; else layout(); }
  function layout(soft){
    var r = stage.getBoundingClientRect();
    var w = Math.max(200, r.width), h = Math.max(300, r.height);


    var g0 = C.save.gfx || 'auto', cap = g0 === 'best' ? 4 : g0 === 'auto' ? 1600/w : 2.5;
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, Math.max(cap, 1.5), 2200/w)*RS_STEPS[rsStep()]);
    if(soft === 1 && gov.late) dpr = gov.dpr || dpr;
    var nw = Math.round(w*dpr), nh = Math.round(h*dpr), same = cv.width === nw && cv.height === nh;
    if(soft === 1 && same) return;
    if(!(soft === 1 && gov.late)) gov.late = 0; gov.dpr = dpr;
    if(!same){ cv.width = nw; cv.height = nh; bg.width = nw; bg.height = nh; }
    k = w/G.W; G.H = h/k;
    if(screen === 'game' && game) game.layout(G);
    else layoutMap();
    bgDirty = true;
    if(!same && lastT > 0) try{ render(); }catch(e){}
  }


  var ZONES = [
    {key:'z1', kind:'city',     col:'#ef8a6b', deep:'#c0603f'},
    {key:'z2', kind:'river',    col:'#4fa3d9', deep:'#2f78ad'},
    {key:'z3', kind:'park',     col:'#5bb36a', deep:'#3a8a49'},
    {key:'z4', kind:'islands',  col:'#2fb3b0', deep:'#1d8583'},
    {key:'z5', kind:'festival', col:'#c46ad0', deep:'#93439e'}
  ];
  var CHEST_COINS = [25, 30, 40, 50, 80];
  var TAU = Math.PI*2;


  var ZONES2 = [{en: 'Old Montréal', fr: 'Vieux-Montréal', kind: 'city'}, {en: 'Old Port', fr: 'Vieux-Port', kind: 'river'}, {en: 'Downtown', fr: 'Centre-ville', kind: 'city'}, {en: 'Mount Royal', fr: 'Mont Royal', kind: 'park'}, {en: 'Plateau summer', fr: 'Plateau en été', kind: 'festival'}, {en: 'Saint-Henri', fr: 'Saint-Henri', kind: 'city'}, {en: 'Lachine Canal', fr: 'Canal de Lachine', kind: 'river'}, {en: 'Verdun', fr: 'Verdun', kind: 'river'}, {en: 'Lachine', fr: 'Lachine', kind: 'river'}, {en: 'Île Notre-Dame', fr: 'Île Notre-Dame', kind: 'islands'}, {en: 'Côte-des-Neiges', fr: 'Côte-des-Neiges', kind: 'city'}, {en: 'Outremont', fr: 'Outremont', kind: 'city'}, {en: 'Petite-Patrie', fr: 'Petite-Patrie', kind: 'festival'}, {en: 'Rosemont', fr: 'Rosemont', kind: 'park'}, {en: 'Hochelaga', fr: 'Hochelaga', kind: 'city'}, {en: 'Ahuntsic', fr: 'Ahuntsic', kind: 'park'}, {en: 'Saint-Michel', fr: 'Saint-Michel', kind: 'park'}, {en: 'Westmount and NDG', fr: 'Westmount et NDG', kind: 'city'}, {en: 'Latin Quarter', fr: 'Quartier latin', kind: 'festival'}, {en: 'Festival square', fr: 'Place des festivals', kind: 'festival'}];
  function zoneOf(stop){ return Math.floor((Math.max(1, stop) - 1)/5); }



  var CH_PICS = [
    {img:'map_ch_oldmtl', kind:'city', en:'Old Montréal', fr:'Vieux-Montréal', season:'spring'},
    {img:'map_ch_plateau', kind:'city', en:'The Plateau', fr:'Le Plateau', season:'summer'},
    {img:'map_ch_royal', kind:'park', en:'Mount Royal', fr:'Mont Royal', season:'fall'},
    {img:'map_ch_port', kind:'river', en:'The Old Port', fr:'Le Vieux-Port', season:'summer'},
    {img:'map_ch_market', kind:'festival', en:'Jean-Talon Market', fr:'Marché Jean-Talon', season:'fall'},
    {img:'map_ch_islands', kind:'islands', en:'The islands', fr:'Les îles', season:'summer'},
    {img:'map_ch_fest', kind:'festival', en:'Festival quarter', fr:'Quartier des spectacles', season:'summer'},
    {img:'map_ch_lachine', kind:'river', en:'Lachine Canal', fr:'Canal de Lachine', season:'spring'},
    {img:'map_ch_mileend', kind:'city', en:'Mile End', fr:'Mile End', season:'fall'},
    {img:'map_ch_xmas', kind:'festival', en:'Christmas in the city', fr:'Noël en ville', season:'winter'}];
  function chapterOf(z){ return Math.floor(Math.max(0, z)/5); }
  function mapSeason(){ return map.zones ? chPic(zoneAtY(G.H*0.5 - map.scroll)).season : null; }
  function chPic(z){ return CH_PICS[chapterOf(z) % CH_PICS.length]; }
  var zoneCache = {};
  function zoneDef(z){
    z = Math.max(0, z);
    if(zoneCache[z]) return zoneCache[z];
    var per = ZONES.length + ZONES2.length, base = z % per, Z, src;
    if(base < ZONES.length){ src = ZONES[base]; Z = {key:src.key, kind:src.kind, col:src.col, deep:src.deep}; }
    else {
      var e = ZONES2[base - ZONES.length];
      src = ZONES.filter(function(q){ return q.kind === e.kind; })[0] || ZONES[0];
      Z = {name:e, kind:e.kind, col:src.col, deep:src.deep};
    }
    Z.lap = Math.floor(z/per);
    var ch = chPic(z), src2 = ZONES.filter(function(q){ return q.kind === ch.kind; })[0] || ZONES[0];
    Z.kind = ch.kind; Z.col = src2.col; Z.deep = src2.deep; Z.name = {en:ch.en, fr:ch.fr}; Z.lap = Math.floor(chapterOf(z)/CH_PICS.length);
    return (zoneCache[z] = Z);
  }
  function zoneName(z){
    var Z = zoneDef(z), nm = Z.name ? (C.save.lang === 'fr' ? Z.name.fr : Z.name.en) : C.t(Z.key);
    return Z.lap ? nm + ' ' + ['', 'II', 'III', 'IV', 'V'][Math.min(Z.lap, 4)] : nm;
  }
  function chestCoins(z){ return CHEST_COINS[Math.min(z, CHEST_COINS.length - 1)]; }


  var LANES = {"map_ch_fest":[[80,20,354],[95,80,296],[572,80,296],[590,20,354]],"map_ch_islands":[[70,30,344],[85,100,290],[140,107,283],[330,107,283],[420,104,286],[592,100,288],[606,30,344]],"map_ch_lachine":[[72,40,334],[86,101,276],[582,101,276],[598,40,334]],"map_ch_market":[[60,30,344],[72,105,270],[180,105,270],[262,94,282],[560,86,294],[576,30,344]],"map_ch_mileend":[[66,40,334],[80,100,268],[118,114,264],[300,107,270],[568,92,286],[584,30,344]],"map_ch_oldmtl":[[68,40,334],[80,102,272],[296,105,268],[330,96,270],[400,94,278],[574,92,290],[590,30,344]],"map_ch_plateau":[[50,40,334],[62,93,290],[614,93,290],[628,40,334]],"map_ch_port":[[92,30,344],[104,84,284],[376,84,288],[392,96,281],[432,96,281],[448,84,288],[566,84,288],[580,20,354]],"map_ch_royal":[[50,30,344],[72,100,268],[140,107,254],[180,107,258],[250,104,284],[330,96,276],[420,96,276],[600,92,288],[616,30,344]],"map_ch_xmas":[[118,40,334],[136,107,262],[230,107,262],[300,104,278],[420,94,280],[540,90,280],[556,30,344]]};
  function chapBottom(ci){
    var th = G.W*16/9, last = Math.max(1, ci)*25, y = stopY0(last) - (map.spacing + map.gap)*0.63;
    return ci > 0 ? y : y + Math.ceil((map.bottom + 230 - y)/th)*th;
  }
  function laneAt(y){
    var N = DISTRICTS[0].stops, ci = 0, hi = Math.ceil(N/25) - 1, lo2 = 0, mid;
    while(lo2 < hi){ mid = (lo2 + hi + 1) >> 1; if(y < chapBottom(mid)) lo2 = mid; else hi = mid - 1; } ci = lo2;
    var L = LANES[chPic(ci*5).img]; if(!L) return [30, G.W - 30];
    var th = G.W*16/9, up = chapBottom(ci) - y, tt = Math.floor(up/th), row = 664*(1 - (up - tt*th)/th), a = 20, b = 354, j;
    if(row <= L[0][0] || row >= L[L.length - 1][0]){ a = 20; b = 354; }
    else for(j = 1; j < L.length; j++) if(row <= L[j][0]){ var u = (row - L[j - 1][0])/(L[j][0] - L[j - 1][0]); a = L[j - 1][1] + (L[j][1] - L[j - 1][1])*u; b = L[j - 1][2] + (L[j][2] - L[j - 1][2])*u; break; }
    if(tt % 2){ j = a; a = 374 - b; b = 374 - j; }
    return [a*G.W/374, b*G.W/374];
  }
  function laneRange(y, r, pad){
    var a = 0, b = G.W, d; for(d = -r; d <= r; d += 12){ var q = laneAt(y + d); if(q[0] > a) a = q[0]; if(q[1] < b) b = q[1]; } return [a + pad, b - pad];
  }
  function stopX(i){
    if(map.sx && map.sx[i] != null) return map.sx[i];
    return G.W/2 + Math.sin(i*0.82)*map.amp;
  }
  function stopY0(i){ return map.bottom - (i - 1)*map.spacing - zoneOf(i)*map.gap; }
  function catmull(p0, p1, p2, p3, t){
    var t2 = t*t, t3 = t2*t;
    return {
      x:0.5*(2*p1.x + (p2.x - p0.x)*t + (2*p0.x - 5*p1.x + 4*p2.x - p3.x)*t2 + (3*p1.x - p0.x - 3*p2.x + p3.x)*t3),
      y:0.5*(2*p1.y + (p2.y - p0.y)*t + (2*p0.y - 5*p1.y + 4*p2.y - p3.y)*t2 + (3*p1.y - p0.y - 3*p2.y + p3.y)*t3)
    };
  }
  function layoutMap(){
    var d = DISTRICTS[0], N = d.stops, i, z, s;
    map.gap = 118;


    var sp0 = Math.max(100, Math.min(122, G.H/6.6)), thp = G.W*16/9, best = 0, nP;
    for(nP = 2; nP < 12; nP++){ var sq = (nP*thp - 5*map.gap)/25; if(sq >= 100 && sq <= 140 && (!best || Math.abs(sq - sp0) < Math.abs(best - sp0))) best = sq; }
    map.spacing = best || sp0;
    map.amp = Math.min(112, G.W*0.27);
    map.bottom = G.H - 190;

    map.sx = null; var sx = [0], lr;
    for(i = 1; i <= N; i++){ lr = laneRange(stopY0(i), 54, 35); var hf = Math.min(map.amp, Math.max(12, (lr[1] - lr[0])/2)), md = (lr[0] + lr[1])/2; md = Math.max(lr[0] + hf, Math.min(lr[1] - hf, G.W/2)); sx.push(md + Math.sin(i*0.82)*hf); }
    map.sx = sx;
    sx[1] = G.W/2; if(N > 1) sx[2] = G.W/2 + (sx[2] - G.W/2)*0.6;
    var pts = [{x:G.W/2, y:stopY0(1) + 150}];
    for(i = 1; i <= N; i++) pts.push({x:stopX(i), y:stopY0(i)});
    map.finish = {x:G.W/2, y:stopY0(N) - map.spacing*1.05};
    pts.push(map.finish);
    var curve = [];
    for(i = 0; i < pts.length - 1; i++){
      var p0 = pts[Math.max(0, i - 1)], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for(s = 0; s < 16; s++) curve.push(catmull(p0, pts[i], pts[i + 1], p3, s/16));
    }
    curve.push(pts[pts.length - 1]);

    for(s = 0; s < 9; s++){
      curve.forEach(function(q){ var l2 = laneAt(q.y), lo = l2[0] + 28, hi2 = l2[1] - 28; if(q.x < lo) q.x = lo; else if(q.x > hi2) q.x = hi2; });
      var old = curve.map(function(q){ return q.x; }); for(i = 2; i < curve.length - 2; i++){ curve[i].x = (old[i - 2] + 2*old[i - 1] + 3*old[i] + 2*old[i + 1] + old[i + 2])/9; }
    }
    for(i = 0; i < 32 && i < curve.length; i++){ var eu = C.clamp((i - 16)/16, 0, 1); eu = eu*eu*(3 - 2*eu); curve[i].x = G.W/2 + (curve[i].x - G.W/2)*eu; }
    for(i = 1; i <= N; i++) map.sx[i] = curve[i*16].x;
    map.curve = curve;
    map.pathD = null; map.zoneD = null;
    if(typeof Path2D === 'function'){
      map.pathD = new Path2D();
      curve.forEach(function(q, k){ if(k) map.pathD.lineTo(q.x, q.y); else map.pathD.moveTo(q.x, q.y); });
    }

    map.zones = [];
    for(z = 0; z*5 < N; z++){
      var first = z*5 + 1, last = Math.min(N, z*5 + 5);
      var bot = z === 0 ? chapBottom(0) : map.zones[z - 1].top;
      var top = last >= N ? map.finish.y - 1400 : stopY0(last) - (map.spacing + map.gap)*0.63;
      map.zones.push({i:z, first:first, last:last, top:top, bot:bot});
    }
    map.chests = map.zones.map(function(zn){
      var st = zn.last, yy = st >= N ? stopY0(st) - map.spacing*0.41 : stopY0(st) - (map.spacing + map.gap)*0.2;
      var px = pathXAt(yy), side = px > G.W/2 ? -1 : 1;
      return {stop:st, zone:zn.i, x:px + side*84, y:yy};
    });
    map.maxScroll = Math.max(0, 70 - (map.finish.y - 200));
    buildScenery();
  }
  function stopPos(i){
    return {x:stopX(i), y:stopY0(i) + map.scroll};
  }
  function zoneAtY(yc){
    var zs = map.zones || [];
    for(var z = 0; z < zs.length; z++) if(yc <= zs[z].bot && yc > zs[z].top) return z;
    return zs.length && yc > zs[0].bot ? 0 : Math.max(0, zs.length - 1);
  }


  var coinTxt = $('#coinTxt'), coinBox = $('#coinBox'), tipEl = $('#tip'), toastEl = $('#toast'), ov = $('#overlay');
  var bar = $('#bar'), titleMain = $('#titleMain'), titleSub = $('#titleSub'), btnBack = $('#btnBack');


  var streakN = 0, streakT = 0;


  var runN = 0, runT = 0, wordT = 0;


  var WORDS = {bravo:1, 'super':2, wow:3}, wordN = 0;
  function bigWord(w, o){ var now = performance.now(), gap = gameStop && gameStop <= 10 ? 4000 : 9000; if(now - wordT < (WORDS[w] > wordN ? gap*.5 : gap)) return false; wordT = now; wordN = WORDS[w]; C.fx.praise(w, G.W/2, cheerY(G.H*0.46), o); return true; }
  function runUp(){
    var now = performance.now(); if(now - runT < 650){ return; } runN = now - runT < 8000 ? runN + 1 : 1; runT = now; goldRun(runN);
    if(now - streakT < 500) return; if(runN >= 2 && C.sfx.chime) C.sfx.chime(Math.min(9, runN));
    if((runN === 5 || runN === 10 || (runN > 10 && runN % 7 === 3)) && bigWord(runN === 5 ? 'super' : 'wow', {w:cheerW(Math.min(190, G.W*0.46)), T:0.9})){ if(C.snd) C.snd('kalimba', .2, runN === 5 ? 1 : 1.12); }
  }
  ['bump', 'bumpTone', 'miss'].forEach(function(q){ var f = C.sfx[q]; if(typeof f === 'function') C.sfx[q] = function(){ if(!(window.Crew && Crew.bad())) runN = 0; return f.apply(this, arguments); }; });
  C.step = runUp;
  function cheerStreak(){
    var now = performance.now();
    streakN = now - streakT < 2200 ? streakN + 1 : 1; streakT = now;
    if(screen !== 'game' || !game) return;
    if(streakN >= 2 && C.sfx.chime) C.sfx.chime(streakN);
    var sw = false; if(streakN === 3) sw = bigWord('super', {w:cheerW(Math.min(200, G.W*0.48)), T:0.9});
    else if(streakN === 5 || (streakN > 5 && streakN % 3 === 2)) sw = bigWord('wow', {w:cheerW(Math.min(200, G.W*0.48)), T:0.9});
    if(C.snd && sw) C.snd('kalimba', .22, streakN === 5 ? 1.12 : 1);
  }



  var PG = {bar:document.getElementById('lvlBar'), p:0, was:0, g:null, m0:0, praiseT:0};
  function progressNow(){
    var g = game, h, m, k; if(!g) return 0;
    try {
      if(g.progress) return g.progress();
      h = g.hud ? g.hud() : null; if(!h) return 0; m = /^\s*(\d+)\s*\/\s*(\d+)/.exec(h.main); if(m) return +m[1]/Math.max(1, +m[2]);
      k = +h.main; if(!(k >= 0)) return 0; PG.m0 = Math.max(PG.m0, k); return PG.m0 ? 1 - k/PG.m0 : 0;
    } catch(e){ return 0; }
  }
  function paintProgress(){
    if(!PG.bar) return; var on = screen === 'game' && !!game && !game.isEndless; PG.bar.hidden = !on; if(!on){ PG.g = null; return; }
    if(PG.g !== game){ PG.g = game; PG.p = PG.was = 0; PG.m0 = 0; runN = 0; PG.bar.classList.remove('full'); PG.bar.firstChild.style.width = ''; }
    var p = game.status === 'won' ? 1 : Math.max(0, Math.min(1, progressNow())), f = PG.bar.firstChild; if(p === PG.p && f.style.width) return;
    var was = PG.p; PG.p = p; f.style.width = (p*100).toFixed(1) + '%'; PG.bar.classList.toggle('full', p >= 0.999);
    if(p > was && game.status === 'play' && screen === 'game') runUp();
    if(p <= was || p <= PG.was || game.status !== 'play' || p >= 0.999) return;
    var marks = gameStop && gameStop <= 40 ? [0.33, 0.66] : [0.5, 0.8], hit = -1; marks.forEach(function(q, i){ if(PG.was < q && p >= q) hit = i; }); PG.was = p;
    if(hit < 0) return; if(C.sfx.star) C.sfx.star(hit); C.haptic([8, 24, 8]); PG.bar.classList.remove('hop'); void PG.bar.offsetWidth; PG.bar.classList.add('hop');
    if(window.Fresh && window.Fresh.palReact) window.Fresh.palReact('cheer', 1400, true);
    if(performance.now() - streakT > 900 || streakN < 3) bigWord(hit ? 'super' : 'bravo', {w:cheerW(Math.min(190, G.W*0.46)), T:0.95});
  }

  var FIRST_GIFTS = {2:20, 5:25, 7:30, 13:40, 19:50, 28:60}, fgNow = 0;



  var PLAY_RATE = .2;


  var OPEN_ALL = false;
  function payRate(stop){ var s = stop || 1; return s <= 20 ? 1 : s <= 60 ? .85 : s <= 150 ? .7 : s <= 400 ? .55 : .45; }
  function payPlay(d){ if(!(d > 0) || !game) return d; var f = d*PLAY_RATE*payRate(game.isDaily || game.isJigsaw || game.isEndless ? C.save.reached : gameStop) + (game.payFrac || 0), k = Math.floor(f + 1e-6); game.payFrac = f - k; game.paid = (game.paid || 0) + k; return k; }

  if(C.save.eco !== 2){ var ecoR = Math.max(1, C.save.reached || 1), ecoCap = 120 + 25*Math.min(ecoR, 20) + 10*Math.max(0, ecoR - 20); if(C.save.coins > ecoCap) C.save.coins = ecoCap; C.save.eco = 2; C.persist(); }
  function firstGift(after){
    var k = fgNow; fgNow = 0; C.save.seenTwist['fg_' + k] = 1; addCoins(FIRST_GIFTS[k], true); C.persist(); if(C.sfx.clear) C.sfx.clear(); if(C.haptic) C.haptic([15, 30, 15]);
    window.Rewards.showReward({title:C.t('fgTitle'), coins:FIRST_GIFTS[k], art:'chest', tone:'green', note:C.t('fgNote').replace('{n}', k)}, function(){ closeOverlay(); after(); });
  }
  function addCoins(d, quiet){
    if(d > 0 && !quiet) cheerStreak();
    if(window.__coinLog && d) window.__coinLog.push([d, String(new Error().stack || '').split('\n').slice(2, 5).join(' < ')]);
    C.save.coins = Math.max(0, C.save.coins + d); C.persist();
    coinTxt.textContent = C.save.coins;
    if(d > 0){ coinBox.classList.remove('bump'); void coinBox.offsetWidth; coinBox.classList.add('bump'); }
    if(d > 0 && !quiet) rewardEvent('coins', d);
  }


  var rwDone = [];
  function rewardEvent(k, v){
    if(!window.Rewards) return [];
    var done = window.Rewards.event(k, v);
    done.forEach(function(m){ rwDone.push(m); });
    if(done.length && screen === 'game' && game && game.status === 'play'){
      toast(C.t('missionDone') + ' +' + done.reduce(function(a, m){ return a + m.coins; }, 0)); C.sfx.clear();
    }
    return done;
  }
  function spend(n){
    if(C.save.coins < n){ toast(C.t('notEnough')); return false; }
    addCoins(-n); return true;
  }
  var toastTimer = 0;
  function toast(msg){
    toastEl.textContent = msg; toastEl.classList.add('show');

    clearTimeout(toastTimer); toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, Math.max(1300, String(msg).length*60));
  }



  var tipTimer = 0, tipAt = 0;
  function tipArm(ms){ clearTimeout(tipTimer); tipTimer = setTimeout(function(){
      if(!tipEl.classList.contains('show')) return;
      if((typeof placeTag !== 'undefined' && placeTag && placeTag.classList.contains('show')) || (typeof ov !== 'undefined' && ov && !ov.hidden) || (typeof paused !== 'undefined' && paused)){ tipAt = performance.now(); tipArm(1500); return; }
      tipEl.classList.remove('show'); }, ms); }
  function tip(msg){ if(msg){ tipEl.innerHTML = C.conePose('point', 'tippose') + '<span>' + esc(msg) + '</span>'; tipEl.classList.add('show'); tipAt = performance.now(); tipArm(Math.max(3200, Math.min(6000, 2400 + String(msg).length*40))); } else { clearTimeout(tipTimer); tipEl.classList.remove('show'); } }



  var GOLD = {traffic:['allstop', 'slowmo'], bus:['busmagnet', 'shuffle', 'stop'], bagel:['coffee', 'pin', 'mitt', 'hint'], plow:['blade', 'salt', 'hint'], move:['tape', 'bubble', 'hint'], syrup:['spare', 'hint'], find:['zoom'], metro:['hint']}, GOLDA = {signs:4, cone:3, swap:2, dep:3}, goldBusy = false, goldN = 0, goldGot = 0, goldFor = null;
  function goldGame(){ if(screen !== 'game' || !game || game.isEndless || game.isDaily || game.isJigsaw || gameStop < 8 || (window.Crew && gameStop > Crew.from)) return null; var id = gameFor(gameStop); return GOLD[id] || GOLDA[id] ? id : null; }
  function goldRun(n){
    if(window.Crew && Crew.on()){ if(game.status === 'play') Crew.run(n); return; }
    var id = goldGame(); if(!id || game.status !== 'play') return; if(goldFor !== game){ goldFor = game; goldN = goldGot = 0; }
    if(!((n === 5 && goldGot === 0) || (n === 10 && goldGot === 1))) return; goldGot++; goldN++; if(goldN > 1) C.step && C.haptic([14, 40, 14, 40, 26]); (window.__goldHits = window.__goldHits || []).push(gameStop); goldShow(true);
  }
  function goldShow(fly){
    var b = document.getElementById('goldBtn'); if(!b) return; var id = goldGame(), on = id && goldFor === game && goldN > 0; b.hidden = !on; if(window.Crew && Crew.on()) Crew.paint(); else bar.classList.toggle('many', game && game.boosters.length + (on ? 1 : 0) > 2); if(!on) return;
    b.classList.toggle('pair', goldN > 1); b.innerHTML = '<img alt="" src="assets/ui/gp_' + id + '.webp">' + (goldN > 1 ? '<img class="two" alt="" src="assets/ui/gp_' + id + '.webp"><b>\u00d72</b>' : ''); b.setAttribute('aria-label', C.t('goldBtn')); if(!fly) return;
    if(C.snd) C.snd('kalimba', .45, 1.2); C.haptic([12, 30, 20]);
    if(!reduceMotion && !C.save.calm){ var t = b.getBoundingClientRect(), im = document.createElement('img'); im.className = 'goldfly'; im.alt = ''; im.src = 'assets/ui/gp_' + id + '.webp'; im.style.setProperty('--dx', (t.left + t.width/2 - window.innerWidth/2).toFixed(0) + 'px'); im.style.setProperty('--dy', (t.top + t.height/2 - window.innerHeight*.42).toFixed(0) + 'px');
      document.body.appendChild(im); b.classList.add('wait'); setTimeout(function(){ if(im.parentNode) im.parentNode.removeChild(im); b.classList.remove('wait'); b.classList.add('in'); if(C.snd) C.snd('cone_set', .5, 1.1); }, 900); } else b.classList.add('in');
    if(goldN > 1 && C.save.seenTwist.gold){ var ft = !C.save.seenTwist.goldPair; C.save.seenTwist.goldPair = 1; setTimeout(function(){ if(goldN > 1) (ft ? tip : toast)(C.t(ft ? 'goldPairTip' : 'goldPair')); }, 950); }
    if(!C.save.seenTwist.gold){ C.save.seenTwist.gold = 1; C.persist(); setTimeout(function(){ tip(C.t('goldTip')); }, 950); }
  }

  function goldNext(){ var g = game, m, w, id0 = gameFor(gameStop); if(id0 === 'find') return g.handMove ? g.handMove() : null; if(id0 === 'bus' && g.nextMove){ m = g.nextMove(); if(m){ w = g.where(m[0]); return {x:w.x, y:w.y}; } } if(id0 === 'dep'){ m = g.nextMove && g.nextMove(); if(m == null) return null; w = g.where(m); return {x:w.x, y:w.y}; } m = g.coachMove && g.coachMove(); return m && m.x != null ? m : null; }
  function goldAuto(n, pic, parts){
    var g = game, s0 = parts && g.sets ? g.sets()[0] : 0, left = n, img, tries = 0, id = gameFor(gameStop), slow = /^(traffic|bus|bagel)$/.test(id), done = 0; if(!slow && !goldNext()) return false; goldBusy = true; if(ptr){ ptr = null; C.pressOff(); }
    img = document.createElement('img'); img.className = 'goldhand'; img.alt = ''; img.src = 'assets/ui/' + (pic || 'gp_' + id) + '.webp'; document.body.appendChild(img);
    function at(x, y){ var q = cv.getBoundingClientRect(); img.style.transform = 'translate(' + (q.left + x*k - 26).toFixed(0) + 'px,' + (q.top + y*k - 34).toFixed(0) + 'px)'; }
    function end(){ goldBusy = false; img.classList.add('off'); setTimeout(function(){ if(img.parentNode) img.parentNode.removeChild(img); }, 260); refresh(); }
    function go(){
      if(game !== g || screen !== 'game' || g.status !== 'play' || left <= 0 || (parts && g.sets && g.sets()[0] >= s0 + parts)) return end(); if(paused || !ov.hidden) return setTimeout(go, 300);
      var S = g.state || {}, m = S.anim || (g.busy && g.busy()) ? null : goldNext(); if(!m){ if(++tries > (slow ? 70 : 14)) return end(); return setTimeout(go, 130); } tries = 0; left--; at(m.x, m.y);
      setTimeout(function(){ if(game !== g || g.status !== 'play') return end(); var mv = S.moves, drag = m.x2 != null;
        if(g.pointer){ g.pointer('down', m.x, m.y); if(drag) for(var i = 1; i <= 6; i++) g.pointer('move', m.x + (m.x2 - m.x)*i/6, m.y + (m.y2 - m.y)*i/6); if(drag) at(m.x2, m.y2); if(m.kind === 'hold'){ setTimeout(function(){ if(game === g && g.status === 'play') g.pointer('up', m.x, m.y); refresh(); setTimeout(go, 430); }, 700); C.haptic(12); return; } g.pointer('up', drag ? m.x2 : m.x, drag ? m.y2 : m.y); } else g.down(m.x, m.y);
        if(typeof mv === 'number' && S.moves > mv) S.moves = mv; C.fx.burst(drag ? m.x2 : m.x, drag ? m.y2 : m.y, 8, 'mix', {size:13, spread:2.4}); C.haptic(12); refresh(); setTimeout(go, 430); }, 250);
    }
    go(); return true;
  }


  function goldPair(id){
    var g = game, L = window.Limit && Limit.active() && Limit.state(), did; function later(ms, f){ setTimeout(function t(){ if(game !== g || g.status !== 'play' || screen !== 'game') return; if(paused || !ov.hidden || goldBusy) return setTimeout(t, 300); f(); }, ms); }
    if(GOLDA[id]) did = goldAuto(GOLDA[id]*2 + 2);
    else if(id === 'traffic'){ did = freeGift(['slowmo']); var d2 = freeGift(['allstop']); if(did !== d2) later(5000, function(){ freeGift(GOLD.traffic); }); did = did || d2; }
    else if(id === 'metro'){ did = freeGift(['hint']); if(did){ later(1500, function(){ freeGift(['hint']); }); later(3200, function(){ freeGift(['hint']); }); } }
    else { did = freeGift(GOLD[id]); if(did || goldNext()){ if(!did) did = goldAuto(4); else later(1300, function(){ goldAuto(3); }); } }
    if(did && L) Limit.give(L.kind === 'm' ? 3 : 10); return did;
  }
  window.__goldBusy = function(){ return goldBusy; };
  function goldUse(){
    if(goldBusy) return;
    var id = goldGame(); if(!id || goldN < 1 || goldFor !== game || game.status !== 'play' || paused || !ov.hidden) return; C.ensureAudio();
    C.pw.gift = true; var did = false, two = goldN > 1; try { did = two ? goldPair(id) : GOLDA[id] ? goldAuto(GOLDA[id]) : freeHelp(GOLD[id]); } finally { C.pw.gift = false; } if(!did){ toast(C.t('goldNot')); return; }
    goldN -= two ? 2 : 1; C.haptic(two ? [24, 30, 30, 40, 50] : [20, 30, 30]); if(C.snd){ C.snd('magic', .4); if(two) setTimeout(function(){ C.snd('kalimba', .45, 1.35); }, 180); } C.fx.burst(G.W/2, Math.max(96, G.H*.3), two ? 46 : 26, 'mix', {size:two ? 22 : 18, spread:3.8}); if(two) bigWord('wow', {w:cheerW(Math.min(220, G.W*0.5)), T:1}); goldShow(false);
  }
  window.__gold = function(n){ goldRun(n); return {n:goldN, got:goldGot, id:goldGame()}; };






  var BAG_AT = 11, BAGK = ['time', 'hand', 'start'], BAGP = {time:120, hand:140, start:160}, BAGI = {time:'icon_clock', hand:'jp_strong', start:'si_flag'}, bagTouched = null, bagOpen = false;
  function bag(){ var b = C.save.bag; if(!b || typeof b !== 'object' || Array.isArray(b)) b = C.save.bag = {time:2, hand:2, start:2}; BAGK.forEach(function(q){ b[q] = Math.max(0, Math.min(99, b[q] | 0)); }); var j = jar(); if(j.h > 0){ b.hand = Math.min(99, b.hand + j.h); j.h = 0; } return b; }
  function bagAdd(q, n){ var b = bag(); b[q] = Math.min(99, b[q] + (n || 1)); C.persist(); bagShow(); }
  function bagWon(q, n){ return '<p class="fr-win bagwin"><img alt="" src="assets/ui/' + BAGI[q] + '.webp"><span>' + C.t('bag_' + q) + '</span><b>+' + (n || 1) + '</b></p>'; }
  function bagHere(){ return screen === 'game' && !!game && !game.isEndless && !game.isDaily && !game.isJigsaw && gameStop >= BAG_AT; }
  function bagShow(){
    var b = document.getElementById('bagBtn'); if(!b) return; var q = bag(), n = q.time + q.hand + q.start; b.hidden = !bagHere(); var t = b.querySelector('b'); t.textContent = n; t.style.display = n ? '' : 'none'; b.setAttribute('aria-label', C.t('bagBtn') + ' ' + n);
  }

  function bagCan(q){
    var g = game; if(!bagHere() || g.status !== 'play' || goldBusy) return 'goldNot';
    if(q === 'time') return window.Rescue && Rescue.active() && Rescue.more || (window.Limit && Limit.active()) || g.more && g.more(true) || gameFor(gameStop) === 'traffic' ? '' : g.more && g.more.has ? 'bagFull' : 'bagNoLimit';
    if(q === 'start' && bagTouched === g) return 'bagLate'; return '';
  }
  function bagTime(){
    var g = game, L = window.Limit && Limit.active() && Limit.state(); if(window.Rescue && Rescue.active() && Rescue.more) return Rescue.more(); if(L){ Limit.give(L.kind === 'm' ? 5 : 20); return true; }
    if(g.more && g.more(true)) return !!g.more(); return gameFor(gameStop) === 'traffic' && freeGift(['allstop', 'slowmo']);
  }
  function freeGift(ids){ C.pw.gift = true; try { return freeHelp(ids); } finally { C.pw.gift = false; } }
  function bagHand(n){ if(gameFor(gameStop) === 'metro'){ var ok = freeGift(['hint']); if(ok && n > 3){ var g = game; setTimeout(function(){ if(game === g && g.status === 'play') freeGift(['hint']); }, 1500); } return ok; } return goldAuto(n, BAGI.hand); }
  function bagUse(q){
    var why = bagCan(q), b = bag(), buy = b[q] < 1; if(why){ toast(C.t(why)); return false; } if(buy && C.save.coins < BAGP[q]){ toast(C.t('notEnough')); return false; }
    C.ensureAudio(); var did = q === 'time' ? bagTime() : bagHand(q === 'start' ? 6 : 3); if(!did){ toast(C.t('goldNot')); return false; }
    if(buy) addCoins(-BAGP[q]); else b[q]--; C.persist(); bagTray(false); if(window.Fresh) window.Fresh.used(); rewardEvent('helper'); logPlay('hint'); C.haptic([20, 30, 30]); if(C.snd) C.snd('magic', .4);
    C.fx.burst(G.W/2, Math.max(96, G.H*.3), 20, 'mix', {size:16, spread:3.4}); if(q === 'time') toast(C.t('bagDone_time')); bagShow(); refresh(); return true;
  }
  function bagTray(on, title){
    var t = document.getElementById('bagTray'); if(!on){ bagOpen = false; if(t){ t.classList.add('off'); setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); }, 200); } return; }
    if(t) t.parentNode.removeChild(t); var b = bag(); t = document.createElement('div'); t.id = 'bagTray'; t.className = 'bagtray'; bagOpen = true;
    t.innerHTML = '<p>' + C.t(title || 'bagTitle') + '</p><div>' + BAGK.map(function(q){ var why = bagCan(q); return '<button data-bag="' + q + '"' + (why ? ' class="no"' : '') + '><i><img alt="" src="assets/ui/' + BAGI[q] + '.webp">' + (b[q] ? '<b>' + b[q] + '</b>' : '') + '</i><strong>' + C.t('bag_' + q) + '</strong><span>' + C.t(why && why !== 'goldNot' ? why : 'bagDo_' + q) + '</span>' + (b[q] ? '' : '<em><i class="coin sm"></i>' + BAGP[q] + '</em>') + '</button>'; }).join('') + '</div>';
    stage.appendChild(t); t.addEventListener('pointerdown', function(e){ e.stopPropagation(); }); t.querySelectorAll('[data-bag]').forEach(function(x){ x.onclick = function(){ C.sfx.tap(); bagUse(x.dataset.bag); }; }); if(C.snd) C.snd('ui_whoosh', .25, 1.2);
  }

  function crewHello(){
    if(!window.Crew || !Crew.on() || (navigator.webdriver && !window.__crewTest)) return; var g = game;
    (function wait(k){ if(game !== g || screen !== 'game' || g.status !== 'play' || k > 80) return; if(paused || !ov.hidden || document.querySelector('.hsplash, .lesson') || (window.Lesson && Lesson.active && Lesson.active()) || placeTag.classList.contains('show')) return setTimeout(function(){ wait(k + 1); }, 250); Crew.hello(); })(0);
  }
  function bagHello(){
    if(!bagHere()) return; var g = game, tw = C.save.seenTwist = C.save.seenTwist || {}, first = !tw.bag, hard = g.isHard && starsAt(gameStop) === 0 && bag().start > 0; if(!first && !hard) return; if(navigator.webdriver && !window.__bagTest) return;
    (function wait(k){ if(game !== g || screen !== 'game' || g.status !== 'play' || bagTouched === g || k > 60) return; if(paused || !ov.hidden || bagOpen || document.querySelector('.hsplash, .lesson') || (window.Lesson && Lesson.active && Lesson.active()) || placeTag.classList.contains('show') || tipEl.classList.contains('show')) return setTimeout(function(){ wait(k + 1); }, 400);
      if(first){ tw.bag = 1; C.persist(); } bagTray(true, first ? 'bagFirst' : 'bagHard'); })(0);
  }
  window.Bag = {add:bagAdd, won:bagWon, icon:function(q){ return 'assets/ui/' + BAGI[q] + '.webp'; }, get:bag, use:bagUse, can:bagCan, tray:bagTray, touched:function(){ bagTouched = game; }};


  function boIcon(id){ return '<img alt="" class="bimg in" data-bo="' + id + '" src="assets/ui/bo_' + id + '.webp">'; }
  function boosterBtn(id){
    var labels = {stop:'stopBtn', tow:'tow', undo:'undo', hint:'hint', allstop:'allStop', zoom:'zoomBtn', hat:'hatBtn', magnet:'magnetBtn'};
    var icon = '<img alt="" class="bimg" data-bo="' + id + '" src="assets/ui/bo_' + id + '.webp">';
    return '<button class="boost" data-boost="' + id + '">' + icon +
      '<span class="txt"><span class="lbl">' + C.t(labels[id] || (id + 'Btn')) + '</span>' +
      '<span class="cost"><i class="coin sm"></i>' + C.COST[id] + '</span></span></button>';
  }
  function buildBar(){
    var bkb = document.getElementById('bkBtn'); if(bkb && window.Ride){ var bkn = Ride.count(), bkNew = Math.max(0, bkn - ((C.save.seenTwist && C.save.seenTwist.bk_seen) || 0)), bkB = bkb.querySelector('b'); bkb.hidden = screen !== 'map' || bkn < 1; bkB.textContent = bkNew; bkB.style.display = bkNew > 0 ? '' : 'none'; bkb.setAttribute('aria-label', (C.save.lang === 'fr' ? 'Carnet de voyage : ' : 'Travel book: ') + bkn); }
    if(screen !== 'game' || !game){ bar.innerHTML = ''; bar.hidden = true; if(window.Crew) Crew.end(); return; }
    bar.hidden = false;
    var html = '<button class="goldb" id="goldBtn" hidden></button>' + (window.Crew && Crew.on() ? '<span class="crewbox" id="crewBox"></span>' : '') + game.boosters.map(boosterBtn).join('') +
      (bagHere() ? '<button class="bagb" id="bagBtn"><img alt="" src="assets/ui/bg_bag.webp"><b></b></button>' : '<button class="iconbtn painted" id="btnRestart" aria-label="' + C.t('restart') + '">' +
      paintedImg('restart') + '</button>');
    bar.innerHTML = html;
    bar.classList.toggle('many', game.boosters.length + (window.Crew && Crew.on() ? Crew.state().team.length : 0) > 2); bar.classList.toggle('crowd', !!(window.Crew && Crew.on()) && game.boosters.length + Crew.state().team.length > 5);
    bar.querySelectorAll('[data-boost]').forEach(function(b){
      b.onclick = function(){ C.ensureAudio(); if(stuck.on === b.dataset.boost){ glowOff(); if(freeHelp([b.dataset.boost])){ if(window.Fresh) window.Fresh.used(); return; } } var c0 = C.save.coins, r0 = game ? game.booster(b.dataset.boost) : false; if(window.Fresh && game && (r0 || C.save.coins < c0)) window.Fresh.used(); refresh(); };
    });
    bagTray(false); if($('#btnRestart')) $('#btnRestart').onclick = function(){ C.ensureAudio(); if(ov.hidden) restartCurrent(); };
    if($('#bagBtn')){ $('#bagBtn').onclick = function(){ C.ensureAudio(); if(!paused && ov.hidden && game && game.status === 'play') bagTray(!bagOpen); }; bagShow(); }
    $('#goldBtn').onclick = goldUse; goldShow(false);
    refresh();
  }



  function setArt(b, art){
    if(b.dataset.art === art) return;
    b.dataset.art = art;
    b.classList.add('painted');
    b.innerHTML = paintedImg(art);
  }
  function fitTitle(){
    if(!game) return;

      titleMain.style.whiteSpace = 'nowrap'; titleMain.style.fontSize = ''; if(titleMain.scrollWidth > titleMain.clientWidth + 0.5 && game.isHard){ var hs = titleMain.querySelector('.hard'); if(hs && hs.textContent === C.t('hard')) hs.textContent = C.t('hardS'); if(hs){ hs.style.marginLeft = '4px'; hs.style.paddingLeft = hs.style.paddingRight = '5px'; } }
var shrink = function(to){ for(var fz = 17; fz >= to && titleMain.scrollWidth > titleMain.clientWidth + 0.5; fz--){ titleMain.style.fontSize = fz + 'px'; var hq = titleMain.querySelector('.hard'); if(hq) hq.style.fontSize = Math.max(8.5, fz*0.58) + 'px'; } };
      shrink(14); var tn = titleMain.firstChild; if(titleMain.scrollWidth > titleMain.clientWidth + 0.5){ if(tn && tn.nodeType === 3 && /^Niveau /.test(tn.nodeValue)){ tn.nodeValue = tn.nodeValue.replace('Niveau ', 'Niv. '); titleMain.style.fontSize = ''; } shrink(12); }
      if(titleMain.scrollWidth > titleMain.clientWidth + 0.5){ var hw = titleMain.querySelector('.hard'), w1 = hw && hw.textContent.trim().split(' '); if(w1 && w1.length > 1) hw.textContent = w1[w1.length - 1].charAt(0).toUpperCase() + w1[w1.length - 1].slice(1); }
  }
  function refresh(){
    document.documentElement.lang = C.save.lang;
    paintProgress();

    var gb = document.getElementById('gear'), inLvl = screen === 'game' && !!game;
    if(gb) setArt(gb, inLvl ? 'pause' : 'gear');
    if(gb) gb.setAttribute('aria-label', C.t(inLvl ? 'pauseBtn' : 'settings'));
    paintUpdDot();
    coinTxt.textContent = C.save.coins;
    coinBox.setAttribute('aria-label', C.t('coinsLbl') || 'Coins');
    if(screen === 'map'){
      titleMain.textContent = C.t('mapTitle');
      titleSub.textContent = totalStars() + ' ' + C.t('stars');
      btnBack.hidden = false;
      btnBack.setAttribute('aria-label', C.t('home'));
      setArt(btnBack, 'home');

      if(C.seasonId() === 'summer'){ var sk = btnBack.querySelector('.hsmk'); if(sk) sk.remove(); }
      else if(!btnBack.querySelector('.hsmk')){ var sm = document.createElement('span'); sm.className = 'hsmk'; for(var si = 0; si < 6; si++){ var pf = document.createElement('i'); pf.style.animationDelay = (-si*0.75).toFixed(2) + 's'; pf.style.setProperty('--w', (Math.sin(si*2.2)*1.6).toFixed(1) + 'px'); sm.appendChild(pf); } btnBack.appendChild(sm); }
    } else if(game){
      var lvl = DISTRICTS[0];
      var hardMark = game.isFinale ? '<span class="hard fin">' + C.t('finale') + '</span>'
                   : game.isExam ? '<span class="hard">' + C.t('exam') + '</span>' : game.isWall ? '<span class="hard">' + C.t('wall') + '</span>'
                   : game.isHard ? '<span class="hard">' + C.t('hard') + '</span>' : '';
      titleMain.innerHTML = game.isDaily ? (game.tour ? Tour.title(game.tour) : C.t('daily')) : game.isJigsaw ? C.t('gameJigsaw') : game.isEndless ? C.t('endless') : C.t('level') + ' ' + gameStop + hardMark + (window.Fresh ? window.Fresh.mark() : '');
      fitTitle(); titleMain.querySelectorAll('img').forEach(function(q){ if(!q.complete) q.onload = fitTitle; });
      var h = (game.showHud && game.hud) ? game.hud() : null;


      titleSub.textContent = h ? (h.main + ' ' + h.sub)
        : (C.t(Games[game.isDaily ? dayGame() : game.isJigsaw ? 'jigsaw' : game.isEndless ? 'syrup' : gameFor(gameStop)].titleKey) + (game.subtitle ? ' · ' + game.subtitle : ''));
      btnBack.hidden = false;
      btnBack.setAttribute('aria-label', C.t('backToMap'));
      setArt(btnBack, 'back');
      bar.querySelectorAll('[data-boost]').forEach(function(b){
        var st = game.boosterState(b.dataset.boost);
        b.disabled = !!st.disabled;
        b.classList.toggle('on', !!st.on);

        if((b.dataset.boost === 'undo' && !game.undoUsed) || stuck.on === b.dataset.boost) st.free = true; var price = st.cost != null ? st.cost : C.COST[b.dataset.boost], byStar = !st.free && jarPays(price), label = st.free ? C.t('free') : byStar ? '★' + jar().h : String(price);
        if(b.dataset.price !== label){
          b.dataset.price = label;
          var ce = b.querySelector('.cost');
          if(ce) ce.innerHTML = st.free ? label : byStar ? '<i class="starp"></i>' + jar().h : '<i class="coin sm"></i>' + label;
        }
      });

      if(game.status === 'won' && ov.hidden && !(window.Rescue && Rescue.busy()) && !(window.Beats && Beats.isOpen())){ if(!cashOut() && !grandFinish()) showWin(); }
      if(game.status === 'lost' && ov.hidden){
        logPlay('lose'); rewardEvent('lose');
        if(!game.isEndless && !game.isDaily){
          if((C.save.streak || 0) > 0) game.runWas = C.save.streak; if(window.Crew && Crew.husky()){ if(C.save.streak) setTimeout(function(){ toast(Crew.savedTx()); }, 900); } else C.save.streak = 0; skillStep(false);
          C.save.fails = C.save.fails || {}; C.save.fails[gameStop] = failsAt(gameStop) + 1;
          C.persist();
        }
        showLose();
      }
    }
  }




  var replayHold = false, replayHeld = 0;


  var JAR = 30;
  function jar(){ var j = C.save.jar; if(!j || typeof j !== 'object') j = C.save.jar = {n:0, h:totalStars() >= JAR ? 1 : 0}; j.n = Math.max(0, j.n | 0); j.h = Math.max(0, j.h | 0); return j; }

  function undoFree(n){ return n === C.COST.undo && !!game && !game.undoUsed && screen === 'game'; }
  function jarPays(){ return false; }
  function jarUse(){ var j = jar(); j.h--; C.persist(); if(C.sfx.star) C.sfx.star(2); C.fx.burst(G.W/2, G.H*.86, 14, 'mix'); toast(C.t('jarUsed').replace('{n}', j.h)); rewardEvent('helper'); return true; }
  function jarAdd(k){ var j = jar(), was = j.n; if(!(k > 0)) return ''; j.n += k; var full = 0; while(j.n >= JAR){ j.n -= JAR; bagAdd('hand', 1); full++; }
    return '<div class="sjar' + (full ? ' full' : '') + '"><i class="ic"></i><span class="tr"><b style="width:' + Math.round((full ? 1 : j.n/JAR)*100) + '%"></b><em>' + (full ? JAR : j.n) + '/' + JAR + '</em></span><span class="tx">' + C.t(full ? 'jarFull' : was + k <= 6 && !j.h ? 'jarNew' : 'jarNext') + '</span></div>'; }
  function makeApi(firstTime, fails, replay, soft){
    var lost = fails || 0; soft = soft || 0; fails = lost + soft; replayHold = !!replay; replayHeld = 0;
    return {
      coins:function(d, q){ if(d > 0){ d = payPlay(d); if(!d) return; } if(replayHold && d > 0){ replayHeld += d; return; } addCoins(d, q); }, spend:function(n){ if(undoFree(n)){ game.undoUsed = true; if(C.sfx.star) C.sfx.star(0); return true; } return jarPays(n) ? jarUse() : spend(n); }, toast:toast, tip:tip, refresh:refresh, stat:rewardEvent,
      rescue:function(){ return !gameStop || gameStop >= 10; },
      repaint:function(){ bgDirty = true; },
      shake:function(t){ var e = performance.now() + Math.min(0.5, t || 0.3)*1000; if(e > shakeEnd) shakeEnd = e; },
      cardUp:function(){ return !ov.hidden || !!pendingPlace; },
      placeUp:function(){ return placeTag.classList.contains('show') || !!pendingPlace || !ov.hidden; },
      t:C.t, firstTime:firstTime, fails:fails, stop:gameStop,
      soft:soft && lost < 2 ? 1 : 0, room:gameStop ? skillK(gameStop) : 1, hard:!!gameStop && isHardStop(gameStop), ease:lost >= 4 ? 2 : lost >= 2 || soft ? 1 : 0
    };
  }
  function failsAt(stop){ return (C.save.fails && C.save.fails[stop]) || 0; }








  var coach = {idle:0, mv:null, t:0, idleUsed:false, byIdle:false, told:false};
  setTimeout(function(){ ['co_hand', 'co_ring', 'co_pearl'].forEach(C.uiImg); }, 900);
  function coachReset(){ coach.idle = 0; coach.mv = null; coach.t = 0; coach.idleUsed = false; coach.byIdle = false; coach.told = false; }
  function coachTick(dt){
    if(screen !== 'game' || !game || paused || game.status !== 'play' || !game.coachMove){ coach.mv = null; return; }
    if(window.Lesson && Lesson.busy()){ coach.mv = null; coach.idle = coach.after || 0; return; } coach.after = 0;
    if(ptr){ coach.told = true; if(coach.mv && coach.byIdle) coach.idleUsed = true; coach.idle = 0; coach.mv = null; return; }
    coach.idle += dt;
    var fails = game.isDaily || game.isEndless ? 0 : failsAt(gameStop);

    if(!game.isDaily && gameStop && C.save.seenTut[gameFor(gameStop)]){ coach.mv = null; return; }
    var asked = game.coachNow && game.coachNow();
    var idleAt = fails >= 2 ? 3.5 : fails >= 1 ? 5 : (gameStop <= 12 || game.isDaily || firstStopOf(gameFor(gameStop)) === gameStop) ? 8 : 0;

    var due = asked ? coach.idle > 0.4 : C.save.hints !== false && idleAt > 0 && coach.idle > idleAt && (!coach.idleUsed || fails >= 1);
    coach.byIdle = !asked;
    if(!due){ coach.mv = null; return; }


    if(!asked && !coach.told && gameStop > 1 && !game.isDaily && window.Lesson && !Lesson.active()){
      var gid = gameFor(gameStop), ik = gid === 'cone' ? 'newRd_first' : 'intro' + gid.charAt(0).toUpperCase() + gid.slice(1), it = C.t(ik); coach.told = true;
      if(!/^(traffic|find|bagel)$/.test(gid) && it && it !== ik && Lesson.start({game:game, id:gid, G:G, steps:[{text:it, spot:gid === 'cone' ? 'rd_first' : 'about'}], hand:false, wait:.05})){ hidePlace(); coach.idle = 0; coach.after = idleAt - .8; return; }
    }
    var mv = game.coachMove();
    if(!mv){ coach.mv = null; return; }
    if(!coach.mv){
      coach.t = 0; if(placeTag.classList.contains('show')) hidePlace();
      if(!asked) logPlay('hint');
    }
    coach.mv = mv; coach.t += dt;
  }

  var RINGS = {};
  function ringPic(col){
    var im = C.uiImg('co_ring'); if(!im || RINGS[col]) return RINGS[col] || null; var v = document.createElement('canvas'), x = v.getContext('2d'), n = im.width; v.width = v.height = n;
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return (RINGS[col] = v);
  }
  function clayRing(c, x, y, r, col, al, turn){
    var im = ringPic(col), z = r*300/119; if(!im){ c.save(); c.globalAlpha *= al; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.stroke(); c.restore(); return; }
    c.save(); c.translate(x, y); c.globalAlpha *= al; c.shadowColor = 'rgba(40,24,16,.34)'; c.shadowBlur = 6; c.shadowOffsetY = 3; if(turn) c.rotate(turn); c.drawImage(im, -z/2, -z/2, z, z); c.restore();
  }
  C.clayRing = clayRing;
  function drawHand(c, x, y, sc, press){
    var im = C.uiImg('co_hand');
    if(im){ var hh = 104*sc*(press ? .93 : 1), k = hh/420; c.save(); c.translate(x, y); c.rotate(-0.40); c.shadowColor = 'rgba(40,24,16,.36)'; c.shadowBlur = press ? 6 : 12; c.shadowOffsetX = press ? 1 : 4; c.shadowOffsetY = press ? 3 : 8; c.drawImage(im, -113.5*k, -4*k, im.naturalWidth*k, hh); c.restore(); return; }
    c.save(); c.translate(x, y); c.rotate(-0.38); c.scale(sc*(press ? 0.92 : 1), sc*(press ? 0.92 : 1));

    c.shadowColor = 'rgba(40,24,16,.32)'; c.shadowBlur = 9; c.shadowOffsetX = 2; c.shadowOffsetY = 4;
    c.fillStyle = '#fff4e6'; c.strokeStyle = 'rgba(122,82,58,.75)'; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-7, 6); c.arc(0, 6, 7, Math.PI, 0); c.lineTo(7, 30);
    c.quadraticCurveTo(12, 25, 16, 30); c.quadraticCurveTo(21, 27, 24, 33); c.quadraticCurveTo(30, 32, 30, 40);
    c.lineTo(29, 56); c.quadraticCurveTo(28, 70, 14, 72); c.lineTo(0, 72); c.quadraticCurveTo(-12, 70, -15, 60);
    c.lineTo(-21, 44); c.quadraticCurveTo(-23, 36, -15, 37); c.lineTo(-7, 46); c.closePath();
    c.fill(); c.shadowColor = 'transparent'; c.shadowOffsetX = 0;
    c.save(); c.clip();
    var hg = c.createLinearGradient(-20, 0, 30, 72);
    hg.addColorStop(0, 'rgba(255,255,255,.55)'); hg.addColorStop(0.45, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(150,90,60,.32)');
    c.fillStyle = hg; c.fillRect(-25, -2, 60, 78);
    var gp = C.grainPattern && C.grainPattern(c); if(gp){ c.globalAlpha = 0.45; c.fillStyle = gp; c.fillRect(-25, -2, 60, 78); c.globalAlpha = 1; }
    c.restore();
    c.stroke();
    c.strokeStyle = 'rgba(122,82,58,.45)'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(7, 31); c.lineTo(7, 39); c.moveTo(16, 31); c.lineTo(16, 39); c.moveTo(24, 34); c.lineTo(24, 41); c.stroke();
    c.restore();
  }
  function coachBubble(c, txt, x, y, below){
    if(!txt) return;
    c.save();
    c.font = '800 17px "Poppins Text", sans-serif';
    var maxW = Math.min(G.W - 36, 300), words = txt.split(' '), lines = [], cur = '';
    words.forEach(function(w){ var t2 = cur ? cur + ' ' + w : w; if(c.measureText(t2).width > maxW - 28 && cur){ lines.push(cur); cur = w; } else cur = t2; });
    if(cur) lines.push(cur);
    var bw = Math.max.apply(null, lines.map(function(l){ return c.measureText(l).width; })) + 40, bh = lines.length*22 + 18;
    var bx = C.clamp(x - bw/2, 14, G.W - 14 - bw), by = below ? y : y - bh;
    by = C.clamp(by, 74, G.H - bh - 70);
    if(!C.clayPlate(c, bx, by, bw, bh)){ C.softRect(c, bx + 2, by + 5, bw - 4, bh, 16, .42); C.claySlab(c, bx, by, bw, bh, 17, '#fff6e2', {lift:0, k:.7}); }
    c.fillStyle = C.plateInk ? C.plateInk() : '#4a3428'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(function(l, i){ c.fillText(l, bx + bw/2, by + 20 + i*22); });
    c.restore();
  }
  function drawCoach(c){
    var m = coach.mv; if(!m) return;
    var a = Math.min(1, coach.t*3), sc = Math.max(0.8, Math.min(1.05, G.W/400));
    c.save(); c.globalAlpha = a;
    var pts = m.path || (m.kind === 'tap' || m.kind === 'hold' ? [{x:m.x, y:m.y}] : [{x:m.x, y:m.y}, {x:m.x2, y:m.y2}]);
    var p0 = pts[0], pe = pts[pts.length - 1], per = m.kind === 'tap' ? 1.1 : m.kind === 'hold' ? 1.7 : m.kind === 'swipe' ? 1.2 : 1.8;
    var ph = (coach.t % per)/per, hx, hy, press = false, i;

    var wv = (coach.t*.62) % 1, r0 = Math.max(24, m.r || 26); clayRing(c, p0.x, p0.y, r0*(1.02 + .62*(1 - (1 - wv)*(1 - wv))), '#ffb52e', Math.min(1, wv*8)*Math.pow(1 - wv, 1.4)*.85, wv*.5);
    clayRing(c, p0.x, p0.y, r0*(1 + .035*Math.sin(coach.t*5)), '#ffb52e', 1, .6);
    if(m.kind === 'drag'){ clayRing(c, pe.x, pe.y, Math.max(22, m.r2 || m.r || 26)*(1 + .05*Math.sin(coach.t*4 + 1)), '#6fd694', 1, coach.t*.35); }
    if(m.kind === 'hold'){
      press = ph > 0.18 && ph < 0.82;
      var lift2 = ph < 0.18 ? 1 - ph/0.18 : ph > 0.82 ? (ph - 0.82)/0.18 : 0;
      hx = p0.x + lift2*18; hy = p0.y + lift2*26;
      if(press){ var fk = (ph - 0.18)/0.64; C.clayArc(c, p0.x, p0.y, (m.r || 26)*0.8, -Math.PI/2, -Math.PI/2 + fk*6.283, '#fffaf0', 5); }
    } else if(m.kind === 'tap'){
      var dn = ph > 0.3 && ph < 0.55; press = dn;
      var lift = ph < 0.3 ? 1 - ph/0.3 : ph > 0.7 ? (ph - 0.7)/0.3 : 0;
      hx = p0.x + lift*18; hy = p0.y + lift*26;
      if(ph > 0.3 && ph < 0.8){ var rr = (ph - 0.3)/0.5; clayRing(c, p0.x, p0.y, 9 + rr*22, '#fff0d2', (1 - rr)*.95); }
    } else {

      var u = ph < 0.15 ? 0 : ph < 0.75 ? (function(v){ return v*v*(3 - 2*v); })((ph - 0.15)/0.6) : 1;
      press = ph > 0.08 && ph < 0.82;
      var lens = [0], tot = 0;
      for(i = 1; i < pts.length; i++){ tot += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); lens.push(tot); }
      var want = u*tot, k = 1; while(k < pts.length - 1 && lens[k] < want) k++;
      var seg = Math.max(1e-6, lens[k] - lens[k - 1]), f = (want - lens[k - 1])/seg;
      hx = pts[k - 1].x + (pts[k].x - pts[k - 1].x)*f; hy = pts[k - 1].y + (pts[k].y - pts[k - 1].y)*f;
      if(u > 0 && m.trail !== 0){
        c.globalAlpha = a*(ph > 0.85 ? Math.max(0, 1 - (ph - 0.85)/0.15) : 0.9);
        var tr = [[pts[0].x, pts[0].y]]; for(i = 1; i < k; i++) tr.push([pts[i].x, pts[i].y]); tr.push([hx, hy]); C.clayLine(c, tr, m.col || '#fffaf0', m.trail || 10); c.globalAlpha = a;
      }
      if(ph > 0.88){ hx += (ph - 0.88)*120; hy += (ph - 0.88)*160; }
    }
    if(m.carry && press) m.carry(c, hx, hy, Math.min(1, (ph - .08)*9, (.82 - ph)*9));
    drawHand(c, hx, hy, sc, press);

    var midY = (p0.y + pe.y)/2, below = midY < G.H*0.45;
    if(m.by != null) below = false; coachBubble(c, m.text, (p0.x + pe.x)/2, m.by != null ? m.by : below ? Math.max(p0.y, pe.y) + 118*sc : Math.min(p0.y, pe.y) - 40, below);
    c.restore();
  }





  var playT0 = Date.now();

  var hidAt = 0; document.addEventListener('visibilitychange', function(){ if(document.hidden) hidAt = Date.now(); else if(hidAt){ playT0 += Date.now() - hidAt; hidAt = 0; } });
  window.__detourLog = function(e, extra){ logPlay(e, extra); };





  var MET = {url:'https://updates.detourmontreal.com/api/e'};
  try { localStorage.removeItem('detour.metUrl'); } catch(e){}
  function metricsUrl(u){
    if(typeof u !== 'string' || !/^https:\/\/([a-z0-9-]+\.)?detourmontreal\.com\/[\w\/-]{1,40}$/.test(u)) return;
    MET.url = u; MET.from = 'list'; setTimeout(cityAsk, 3500);
  }

  function cityAsk(always){ if(window.CityGoal && maySend() && C.save.statYes === 1 && C.save.stats !== false) window.CityGoal.ask(MET.url.replace(/e$/, 'city'), always === true); }
  if(window.CityGoal){ window.CityGoal.wire({refresh:function(){ if(window.Rewards && window.Rewards.cityCame) window.Rewards.cityCame(); }}); setTimeout(cityAsk, 6000); }



  function ageGroup(v){ try { if(v) localStorage.setItem('detour-young', v); return v || localStorage.getItem('detour-young') || (localStorage.getItem('detour-age') === 'y' ? '0' : ''); } catch(e){ return v || ageGroup.v || ''; } }
  function maySend(){ return ageGroup() === '0'; }
  C.young = function(){ return ageGroup() === '1'; };
  function ageSet(n){
    var y = n < 14; ageGroup.v = y ? '1' : '0'; ageGroup(ageGroup.v); gAge(n >= 16 ? 'y' : 'n');
    if(y){ if((C.save.reached || 1) <= 2) delete C.save.pid; forgetMe(function(ok){ if(ok){ delete C.save.pid; C.persist(); } }); } else setTimeout(function(){ metFlush(); fbFlush(); repFlush(); cityAsk(); }, 1500);
  }


  function statSet(yes){ C.save.statYes = yes ? 1 : -1; C.save.stats = !!yes; if(!yes) C.save.metq = []; C.persist(); if(yes) setTimeout(function(){ metFlush(); cityAsk(); }, 800); }
  function askStats(cb){
    if(C.save.statYes || C.young() || !ageGroup() || (navigator.webdriver && !window.__ageTest)) return cb();
    if(C.save.stats === false){ C.save.statYes = -1; C.persist(); return cb(); }
    openOverlay('<h2>' + C.t('stAskT') + '</h2>' + C.conePose('think') + '<p>' + C.t('stAskQ') + '</p><div class="stack"><button class="btn" id="stYes">' + C.t('stAskY') + '</button><button class="btn" id="stNo">' + C.t('stAskN') + '</button></div>');
    $('#stYes').onclick = function(){ C.sfx.tap(); statSet(true); closeOverlay(); cb(); }; $('#stNo').onclick = function(){ C.sfx.tap(); statSet(false); closeOverlay(); cb(); };
  }
  function askAge(cb0){
    var cb = function(){ askStats(cb0); };
    if(ageGroup() || (navigator.webdriver && !window.__ageTest)) return cb();
    openOverlay('<h2>' + C.t('ageT') + '</h2>' + C.conePose('think') + '<p>' + C.t('ageWhy') + '</p><div class="nm-row age-row"><input id="ageIn" type="text" inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="done" aria-label="' + C.t('ageT') + '"></div>' +
      '<div class="stack"><button class="btn" id="ageOk" disabled>' + C.t('ageOk') + '</button></div>');
    ageField(function(n){ ageSet(n); closeOverlay(); cb(); });
  }
  function ageField(done){
    var inp = $('#ageIn'), ok = $('#ageOk'), val = function(){ var n = parseInt(inp.value, 10); return n >= 1 && n <= 120 ? n : 0; };
    inp.oninput = function(){ inp.value = inp.value.replace(/[^0-9]/g, ''); ok.disabled = !val(); };
    inp.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); inp.blur(); } };
    ok.onclick = function(){ var n = val(); if(!n) return; C.sfx.tap(); done(n); };
  }
  if(C.young() && C.save.pid) setTimeout(function(){ forgetMe(function(){}); }, 12000);
  function metPush(rec){
    if(C.save.stats === false || C.young()) return;
    if(!C.save.pid) C.save.pid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    var q = C.save.metq || (C.save.metq = []);
    q.push([rec.at, rec.e, rec.s || 0, rec.g || '', rec.s && rec.g !== 'endless' && rec.g !== 'daily' ? levelNumFor(rec.s) : 0, rec.stars || 0, rec.sec || 0, rec.s ? failsAt(rec.s) : 0, rec.m || 0, C.save.mseq = Math.max((C.save.mseq || 0) + 1, Date.now())]);
    if(q.length > 300) q.splice(0, q.length - 300);
  }
  function metFlush(){
    var q = C.save.metq;
    if(!MET.url || !q || !q.length || C.save.stats === false || C.save.statYes !== 1 || !maySend()) return;
    if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
    postRows('metq', 150);
  }


  var BUSY = {};
  function postRows(key, max){
    var rows = (C.save[key] || []).slice(0, max || 1e9), body; if(!rows.length || (BUSY[key] && Date.now() - BUSY[key] < 40000)) return; BUSY[key] = Date.now();
    body = JSON.stringify({pid:C.save.pid, v:APP_VERSION, lang:C.save.lang || 'en', r:rows});
    try {
      fetch(MET.url, {method:'POST', body:body, keepalive:body.length < 60000}).then(function(a){
        BUSY[key] = 0; if(!a.ok && a.status !== 400 && a.status !== 413) return;
        C.save[key] = (C.save[key] || []).filter(function(r){ return rows.indexOf(r) < 0; }); C.persist();
      }, function(){ BUSY[key] = 0; });
    } catch(e){ BUSY[key] = 0; }
  }
  window.addEventListener('online', function(){ setTimeout(function(){ metFlush(); fbFlush(); repFlush(); }, 2500); });



  function sendFeedback(kind, text){
    if(C.young()) return;
    if(!C.save.pid) C.save.pid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

    text = String(text == null ? '' : text).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, 1000); if(/^\s*[=+\-@]/.test(text)) text = "'" + text;
    var row = [Date.now(), 'feedback', C.save.reached || 0, kind, 0, totalStars(), 0, 0, text];
    (C.save.fbq || (C.save.fbq = [])).push(row); if(C.save.fbq.length > 20) C.save.fbq.shift();
    C.persist(); fbFlush();
  }
  function fbFlush(){
    var q = C.save.fbq;
    if(!MET.url || !q || !q.length || !maySend()) return;
    if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
    postRows('fbq');
  }




  var RP = {n:0, seen:{}};
  function phoneLine(){
    var ua = navigator.userAgent, m = (ua.match(/\(([^)]*)\)/) || [])[1] || '', cr = (ua.match(/Chrome\/(\d+)/) || [])[1] || '';
    return m.replace(/^Linux; /, '').replace(/; wv$/, '').replace(/ Build\/[^;)]*/, '').slice(0, 80) + (cr ? ', WebView ' + cr : '');
  }
  function repNote(kind, text){
    if(C.young()) return;
    var K = window.Kit3D, nm = (C.save.named && C.save.name || '').trim();
    text = String(text || '').replace(/https?:\/\/[^\s)]*\//g, '').replace(/[\u0000-\u001f]+/g, ' '); if(nm.length > 1) text = text.split(nm).join('...');
    if(/^\s*[=+\-@]/.test(text)) text = "'" + text;
    if(!C.save.pid) C.save.pid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    var row = [Date.now(), kind, game ? gameStop : C.save.reached || 0, game && !game.isDaily && !game.isJigsaw && !game.isEndless ? gameFor(gameStop) : screen || '', 0, totalStars(), Math.round((Date.now() - RP.t0)/1000), 0,
      (text.slice(0, 620) + ' | v' + APP_VERSION + (window.DetourNative && window.DetourNative.appVersion ? ' app ' + window.DetourNative.appVersion() : '') + ' | ' + phoneLine() + ' | ' + (K && K.gpu ? K.gpu() || '' : '') + (C.save.safe ? ' lighter x' + C.save.safe : '')).slice(0, 950)];
    var q = C.save.erq || (C.save.erq = []); q.push(row); if(q.length > 12) q.splice(0, q.length - 12); C.persist(); if(C.save.rep === 1) setTimeout(repFlush, 1500);
  }
  function repFlush(){
    var q = C.save.erq; if(C.save.rep !== 1 || !MET.url || !q || !q.length || !maySend()) return;
    if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
    postRows('erq');
  }
  function repError(msg, src, line, col, err){
    var where = String(src || '').split('/').pop() + (line ? ':' + line + ':' + (col || 0) : ''), key = msg + where; if(RP.seen[key] || RP.n >= 6 || !msg || /ResizeObserver loop|^Script error\.?$/.test(msg)) return;
    RP.seen[key] = 1; RP.n++; repNote('error', msg + ' at ' + where + (err && err.stack ? ' | ' + String(err.stack).split('\n').slice(1, 5).map(function(l){ return l.trim(); }).join(' < ') : ''));
  }
  RP.t0 = Date.now();
  setTimeout(function(){ try { var N = window.DetourNative, j = N && N.javaCrash ? N.javaCrash() : ''; if(j) repNote('crash', 'app: ' + j); } catch(e){} }, 1500);
  window.addEventListener('error', function(e){ try { if(e.message) repError(e.message, e.filename, e.lineno, e.colno, e.error); } catch(x){} });
  window.addEventListener('unhandledrejection', function(e){ try { var r = e.reason; if(r && r.name === 'NotAllowedError' || r && r.name === 'AbortError') return; repError('promise: ' + (r && r.message || r), '', 0, 0, r); } catch(x){} });
  function repSet(on){ C.save.rep = on ? 1 : -1; if(!on) C.save.erq = []; C.persist(); if(on) repFlush(); }

  function askReport(){
    if(C.save.rep || !maySend() || !(C.save.erq || []).some(function(r){ return r[1] === 'crash'; }) || !ov.hidden || screen === 'game' || (window.DetourFilm && DetourFilm.playing()) || (window.DetourTale && DetourTale.playing())) return false;
    openOverlay('<h2>' + C.t('repT') + '</h2>' + C.conePose('think') + '<p>' + C.t('repQ') + '</p><div class="stack"><button class="btn" id="rpYes">' + C.t('repYes') + '</button><button class="linkbtn" id="rpNo">' + C.t('repNo') + '</button></div>');
    $('#rpYes').onclick = function(){ closeOverlay(); repSet(true); toast(C.t('repThanks')); }; $('#rpNo').onclick = function(){ closeOverlay(); repSet(false); };
    return true;
  }
  (function wait(k){ if(k > 40 || C.save.rep) return; setTimeout(function(){ if(!askReport()) wait(k + 1); }, 3000); })(0);
  setTimeout(repFlush, 9000);
  setTimeout(fbFlush, 20000);
  setInterval(metFlush, 90000);
  document.addEventListener('visibilitychange', function(){ if(document.hidden) metFlush(); });
  setTimeout(metFlush, 15000);
  if(C.save.stats === undefined) C.save.stats = true;

  if(!C.save.born && !Object.keys(C.save.stars || {}).length) C.save.born = Date.now();
  setTimeout(function(){ try { metPush({e:'open', at:new Date().toISOString().slice(0, 16)}); C.persist(); metFlush(); } catch(e){} }, 9000);

  function forgetMe(done){
    var id = C.save.pid; C.save.metq = []; C.save.fbq = []; C.save.erq = []; if(!id){ C.persist(); return done(true); } C.persist();
    if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && !window.__forgetTest) return done(true);
    fetch(window.__forgetTest || MET.url.replace(/e$/, 'forget'), {method:'POST', body:JSON.stringify({pid:id})}).then(function(r){ if(!r.ok) throw 0; delete C.save.pid; C.persist(); done(true); }).catch(function(){ done(false); });
  }


  function dayStreakTick(){
    var k = dayKey(), ds = C.save.dstreak || (C.save.dstreak = {day:'', n:0});
    if(ds.day === k) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    var y2 = new Date(); y2.setDate(y2.getDate() - 2); var wk = Math.floor((Date.now()/864e5 + 4)/7), cv = C.save.cover || (C.save.cover = {}), ok = ds.n > 1 && ds.day === dayKey(y2) && cv.streak !== wk;
    if(ok){ cv.streak = wk; setTimeout(function(){ toast(C.t('coverT')); }, 2400); }
    ds.n = ds.day === dayKey(y) || ok ? ds.n + 1 : 1; ds.day = k; C.persist();
  }
  function widgetPush(){
    var N = window.DetourNative; if(!N || !N.widget) return;
    try {
      var ds = C.save.dstreak || {day:'', n:0}, wk = window.Rewards && window.Rewards.weekChip ? window.Rewards.weekChip() : null, cl = function(k){ return C.tn(k, 9).replace(/\u2060/g, ''); };
      N.widget(JSON.stringify({day:ds.day, streak:ds.n, stars:totalStars(), fest:wk ? wk.title + ' · ' + wk.n + '/' + wk.goal : '',
        t:{done:cl('wDone'), gift:cl('wGift'), late:cl('wLate'), lateS:cl('wLateS'), sleep:cl('wSleep')}}));
    } catch(e){}
  }
  setTimeout(widgetPush, 2600);
  document.addEventListener('visibilitychange', function(){ if(document.hidden) widgetPush(); });
  function logPlay(e, extra){
    if(e === 'win'){ dayStreakTick(); if(window.Medal) Medal.day(); setTimeout(widgetPush, 80); }
    try {
      if(!game && e !== 'start') return;
      var L = C.save.plog || (C.save.plog = []);
      var rec = {e:e, s:gameStop, g:game ? (game.isDaily ? 'daily' : game.isJigsaw ? 'jigsaw' : game.isEndless ? 'endless' : gameFor(gameStop)) : '',
                 sec:Math.round((Date.now() - playT0)/1000), at:new Date().toISOString().slice(0, 16)};
      for(var k in (extra || {})) rec[k] = extra[k];
      L.push(rec); if(L.length > 500) L.splice(0, L.length - 500);
      metPush(rec); if(e === 'win' && C.save.born && !C.save.ttw){ C.save.ttw = Math.max(1, Math.round((Date.now() - C.save.born)/1000)); metPush({e:'first', at:rec.at, sec:C.save.ttw}); } if(e === 'win' && rec.stars && window.CityGoal) window.CityGoal.won(rec.stars);
      C.persist();
    } catch(err){}
  }
  function playLogText(){
    var L = C.save.plog || [], by = {}, out = [];
    L.forEach(function(r){
      if(r.g === 'endless' || r.g === 'daily' || !r.s) return;
      var o = by[r.s] || (by[r.s] = {g:r.g, tries:0, wins:0, lost:0, quit:0, secs:[], stars:0, hints:0, skip:0});
      if(r.e === 'hint') o.hints++;
      if(r.e === 'skip') o.skip++;
      if(r.e === 'start') o.tries++;
      if(r.e === 'win'){ o.wins++; o.secs.push(r.sec); o.stars = Math.max(o.stars, r.stars || 0); }
      if(r.e === 'lose') o.lost++;
      if(r.e === 'quit' || r.e === 'retry') o.quit++;
    });
    out.push('Détour play log (' + new Date().toISOString().slice(0, 10) + ', version ' + APP_VERSION + ', graphics ' + (C.save.gfx || 'auto') + (C.save.safe ? ' lighter x' + C.save.safe : '') +
             (window.Kit3D && window.Kit3D.gpu ? ', ' + window.Kit3D.gpu() : '') + ', ' + ((navigator.userAgent.match(/\(([^)]*)\)/) || [])[1] || '') +
             ', ' + ((navigator.userAgent.match(/Chrome\/[\d.]+/) || [''])[0]) + ')');
    (C.save.crashes || []).forEach(function(c){ out.push('closed unexpectedly ' + c.at + ' v' + c.v + ': ' + c.how + '; ' + c.where + '; graphics ' + c.gfx + (c.why ? '; ' + c.why : '')); });
    (C.save.exits || []).forEach(function(e){ out.push('android exit ' + e.at + ': ' + e.why + ' (code ' + e.reason + ', status ' + e.status + ', importance ' + e.imp + ', ' + e.mb + ' MB)' + (e.desc && e.desc !== 'null' ? ': ' + e.desc : '')); });
    if(C.save.safe) out.push('lighter graphics step ' + C.save.safe + (window.Kit3D && window.Kit3D.config ? (window.Kit3D.config().gl1 ? ', WebGL 1' : '') + (window.Kit3D.config().aa ? '' : ', no antialias') : ''));
    out.push('stop, game, tries, wins, lost, gave up, stalled (hand shown), skipped, best stars, seconds to win');
    Object.keys(by).sort(function(a, b){ return a - b; }).forEach(function(s){
      var o = by[s]; out.push([s, o.g, o.tries, o.wins, o.lost, o.quit, o.hints, o.skip, o.stars, o.secs.join(' ')].join(', '));
    });
    out.push(''); out.push(JSON.stringify(L.slice(-200)));
    return out.join('\n');
  }

  function warmTraffic(from){
    if(!window.TrafficArt) return;

    if(!window.TrafficArt.ordinal) window.TrafficArt.ordinal = function(stop){
      var k = 0, i; for(i = 1; i < stop; i++) if(gameFor(i) === 'traffic') k++; return k;
    };
    setTimeout(function(){
      try {
        var d = DISTRICTS[0], i;
        for(i = from; i < Math.min(d.stops + 1, from + 6); i++) if(gameFor(i) === 'traffic'){ window.TrafficArt.warm(Places.forStop(i), i); break; }

        var seen = {};
        for(i = from; i < Math.min(d.stops + 1, from + 4); i++){ var gm = gameFor(i), M = window.Games[gm]; if(!seen[gm] && M && M.warm){ seen[gm] = 1; try { M.warm(levelNumFor(i), Places.forStop(i)); } catch(e){} } }
      } catch(e){}
    }, 900);
  }


  function chapterNow(){ return Math.floor((Math.max(1, C.save.reached) - 1)/25) + 1; }
  window.__chName = function(n){ var cp = CH_PICS[(n - 1) % CH_PICS.length]; return C.save.lang === 'fr' ? cp.fr : cp.en; };
  function chapterCard(num, done){
    if(!window.DetourTale || !DetourTale.chapter){ if(done) done(); return; }
    var cp = CH_PICS[(num - 1) % CH_PICS.length];
    DetourTale.chapter(cp.img.replace('map_ch_', ''), (C.save.lang === 'fr' ? 'Chapitre ' : 'Chapter ') + num, C.save.lang === 'fr' ? cp.fr : cp.en, done);
  }
  function maybeChapter(){
    var num = chapterNow(); if((C.save.chSeen || 0) >= num || navigator.webdriver || (reduceMotion && !(window.DetourTale && DetourTale.seen('open1') && !DetourTale.seen('open')))) return;
    setTimeout(function(){
      if(screen !== 'map' || !ov.hidden || (window.DetourTale && DetourTale.playing())) return;
      C.save.chSeen = num; C.persist(); if(C.sfx.star) C.sfx.star(2); chapterCard(num, function(){ if(window.Fresh && !C.save.frOn && !window.Fresh.face()){ window.Fresh.firstFriend(); return; }
        if(window.Fresh) window.Fresh.avatarNew(function(){ window.Fresh.frameNew(function(){ window.Fresh.firstFriend(); }); }); });
    }, 900);
  }

  function maybeFriend(){
    if(navigator.webdriver || !window.Fresh || C.save.frOn || C.save.reached < 4) return;
    setTimeout(function(){ if(screen !== 'map' || !ov.hidden || (window.DetourTale && DetourTale.playing())) return; window.Fresh.firstFriend(); }, 1500);
  }
  Tour.init({dayIndex:dayIndex, dayKey:function(){ return dayKey(); }, indexOf:function(k){ var a = String(k).split('-'); return Math.floor(Date.UTC(+a[0], a[1] - 1, +a[2])/864e5) || 0; }, untilMidnight:function(){ return untilMidnight(); }, gameFor:gameFor, stars:function(s){ return starsAt(s); },
    best:(function(){ var M = null, R = 0; return function(g){ var s, n, k; if(!M || R !== C.save.reached){ M = {}; R = C.save.reached; for(s = 1; s < R; s++){ k = gameFor(s); n = levelNumFor(s); if(M[k] == null || n > M[k]) M[k] = n; } } return M[g] == null ? null : M[g]; }; })(),
    plain:function(s){ return (window.NEWS_AT || []).indexOf(s) < 0 && !isHardStop(s) && !isWallStop(s) && !isFinale(s) && !(window.Rescue && Rescue.at(s)) && !/^(plow|find|rink)$/.test(gameFor(s)); },
    open:function(h, cls){ openOverlay(h); var c = ov.querySelector('.card'); if(c && cls) c.classList.add(cls); }, close:function(){ closeOverlay(); }, after:function(){ if(!homeEl.hidden) showHome(); else if(screen === 'game' && game && game.tour) goMap(C.save.reached); },
    play:function(T){ if(!homeEl.hidden) leaveHome(function(){ startRound(T); }); else startRound(T); }, stop:function(s){ startStop(s); }, map:function(){ goMap(C.save.reached); }, party:function(){ partyBurst(ov); },
    finish:function(T, res, n, show){ var pay = Math.min(10 + n*5, 40); logPlay('win', {stars:(res && res.stars) || 1}); addCoins(pay); C.persist(); rewardEvent('daily'); rewardEvent('win'); C.sfx.win(); C.haptic([20, 40, 30]); show(pay, window.Rewards ? window.Rewards.nextGoalHTML(rwDone) : ''); }});
  if(window.Rescue) Rescue.init({gameFor:gameFor, hard:isHardStop});
  if(window.Limit) Limit.init({gameFor:gameFor, num:levelNumFor, hard:isHardStop, skill:skillK, first:firstStopOf, news:function(s){ return (window.NEWS_AT || []).indexOf(s) >= 0; }}); makePeaks();
  function goMap(scrollToStop){
    if(window.Rescue) Rescue.stop(); if(window.Limit) Limit.stop();
    if(game && game.status === 'play') logPlay('quit');
    if(game && game.dispose) game.dispose();
    if(window.Fresh) window.Fresh.levelEnd();
    document.querySelectorAll('.fx-hard').forEach(function(e){ e.remove(); });
    var cameFrom = screen; screen = 'map'; game = null; paused = false; C.gameVoice(null); applyNight(); screenIn(cameFrom); maybeChapter(); maybeFriend();
    Places.leave(); hidePlace(); C.setMusic('map'); if(C.setAmbience) C.setAmbience(null); map.amb = null; map.ambT = 0.4;
    warmTraffic(Math.max(1, C.save.reached));
    tip(null); layoutMap();
    if(scrollToStop){
      var want = map.bottom - stopY0(Math.min(scrollToStop, DISTRICTS[0].stops)) - G.H*0.42;
      if(scrollToStop >= DISTRICTS[0].stops && C.save.reached > DISTRICTS[0].stops) want = map.maxScroll;
      map.scroll = C.clamp(want, 0, map.maxScroll);
    }

    var seen = C.save.mapSeen || 0, r2 = Math.min(C.save.reached, DISTRICTS[0].stops);
    map.walk = null;
    if(seen && r2 === seen + 1 && !reduceMotion) map.walk = {from:seen, to:r2, t:-0.35};
    if(seen !== r2){ C.save.mapSeen = r2; C.persist(); }
    buildBar(); bgDirty = true; refresh();
  }
  function walkPos(){
    var w = map.walk, u = C.easeInOut(C.clamp(w.t/0.9, 0, 1)), cv = map.curve;
    var i0 = w.from*16, i1 = w.to*16, f = i0 + (i1 - i0)*u, k = Math.floor(f), q0 = cv[Math.min(k, cv.length - 1)], q1 = cv[Math.min(k + 1, cv.length - 1)], fr = f - k;
    return {x:q0.x + (q1.x - q0.x)*fr, y:q0.y + (q1.y - q0.y)*fr + map.scroll - (window.Ride && Ride.riding() ? 0 : Math.abs(Math.sin(u*Math.PI*3))*10)};
  }

  var placeTag = $('#placeTag'), placeTimer = 0, pendingPlace = null;
  function esc(t){ return String(t).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]; }); }
  Places.onPhoto(function(){ bgDirty = true; });
  if(C.onUiImg) C.onUiImg(function(){ bgDirty = true; });

  stage.addEventListener('pointerdown', function(){ stuck.t = 0; if(placeTag.classList.contains('show')) hidePlace(); else if(tipEl.classList.contains('show') && performance.now() - tipAt > 700){ clearTimeout(tipTimer); tipEl.classList.remove('show'); } }, true);
  function showPlace(p){
    clearTimeout(placeTimer); placeTag.classList.remove('show');
    if(!p) return;
    placeTag.querySelector('b').textContent = Places.name(p);
    var nmLen = Places.name(p).length;
    placeTag.querySelector('b').style.fontSize = nmLen > 27 ? '15px' : nmLen > 21 ? '17.5px' : '';
    placeTag.querySelector('.ar').textContent = Places.area(p) === Places.name(p) ? '' : Places.area(p);
    placeTag.querySelector('p').textContent = Places.fact(p);
    var ph = placeTag.querySelector('.ph'), src = Places.photoSrc(p);
    ph.hidden = !src; placeTag.querySelector('.pin').hidden = !!src;
    if(src) ph.src = src;
    placeTag.querySelector('.by').textContent = Places.photoBy(p);
    var waited = 0;
    (function reveal(){

      if(tipEl.classList.contains('show') && waited < 30000){ waited += 400; placeTimer = setTimeout(reveal, 400); return; }
      placeTag.classList.toggle('low', !!(game && game.placeLow)); placeTag.classList.add('show');
      placeTimer = setTimeout(function(){ placeTag.classList.remove('show'); }, 4200);
    })();
  }
  function hidePlace(){ clearTimeout(placeTimer); placeTag.classList.remove('show'); pendingPlace = null; }
  function startStop(stop){
    toastEl.classList.remove('show');
    C.uiImg.round(); if(gov.late) layout(); liveAt = stop; setTimeout(function(){ live(false); }, 800);
    if(window.Tour && !(navigator.webdriver && !window.__trio)){ var small = Tour.enter(stop); if(small) return startRound(small); }
    C.fx.clear();
    var id = gameFor(stop), n = levelNumFor(stop), fin = isFinale(stop);
    var mod = Games[id], place = Places.forStop(stop), eP = endPic(id, stop); if(eP) setTimeout(function(){ C.uiImg(eP.src.slice(10, -5)); }, 2500);
    setTimeout(function(){ hardWarm(stop + 1); }, 3000); applyNight(); comeBack(stop); var soft = softAt(stop);
    Places.enter(place); hidePlace(); var resc = !!(window.Rescue && Rescue.prepare(stop)), lim = !!(window.Limit && Limit.prepare(stop)), beat = window.Beats && Beats.pending('b' + stop) ? 'b' + stop : null; if(beat) Beats.warm(beat);
    if(fin) n += 4;
    var level = mod.generate(n);



    C.save.said = C.save.said || {}; var again = starsAt(stop) > 0 || !!C.save.said['st' + stop], firstTime = !again && !C.save.seenTut[id];
    screen = 'game'; playedNow = true; gameStop = stop; paused = false; coachReset(); if(window.Lesson) Lesson.stop();
    C.setMusic(id === 'run' ? 'run' : id === 'syrup' ? 'sugar' : stop % 2 ? 'calm' : musicFor(place));

    if(game && game.dispose) game.dispose();
    if(C.preloadSnd) C.preloadSnd(mod.sounds || []); C.gameVoice(mod.voice);
    if(C.setAmbience){ var am = mod.ambience || (id === 'plow' ? 'amb_rink' : null); C.setAmbience(C.seasonId() === 'winter' && (!am || am === 'amb_street' || am === 'amb_park') ? 'amb_snow' : am); }
    game = mod.create(level, n, makeApi(firstTime, failsAt(stop), starsAt(stop) > 0, soft)); game.soft = soft;
    if(game.clayLight == null) game.clayLight = id !== 'find';
    game.isHard = !!(level.P && level.P.hard) || isHardStop(stop);
    game.isFinale = fin;
    game.isWall = !fin && isWallStop(stop); game.isExam = game.isWall && isExamStop(stop);
    playT0 = Date.now(); rwDone = []; combo.n = 0; logPlay('start'); picStart(); screenIn();
    game.layout(G); if(resc) Rescue.start(stop, game, makeApi(firstTime, failsAt(stop), starsAt(stop) > 0), failsAt(stop) + soft);
    var run0 = lim && starsAt(stop) === 0; if(lim) Limit.start(stop, game, makeApi(firstTime, failsAt(stop), starsAt(stop) > 0), failsAt(stop) + soft, G);
    if(run0 && Limit.active()){ var rk = Limit.state().kind, rg = runGift(rk), rn = C.save.streak || 0; if(rg){ Limit.give(rg); Limit.state().max0 += rg; setTimeout(function(g0){ if(game === g0 && screen === 'game' && game.status === 'play'){ toast(C.t(rk === 'm' ? 'runM' : 'runT').replace('{n}', rn).replace('{k}', rg)); if(C.sfx.star) C.sfx.star(1); } }, 1700, game); } }
    if(window.Crew) Crew.start(); if(!beat) tip(game.tip || null);
    buildBar(); bgDirty = true; refresh();
    if(beat){ paused = true; var mine = game; setTimeout(function(){ if(game !== mine || screen !== 'game'){ return; } Beats.play(beat, function(){ if(game !== mine) return; paused = false; begin(); }); }, reduceMotion ? 60 : 950); } else begin();
    function begin(){
    if(beat) tip(game.tip || null);

    var card = fin ? 'finale' : null, taught = !card && !again && teach(id, firstTime, place); if(taught){ coach.told = true; C.save.said['st' + stop] = 1; C.persist(); }
    if(card){ showIntro(card); pendingPlace = place; }
    else if(!taught && !resc && !(stop === 1 && firstTime) && !((place.again || 0) % 2)) showPlace(place);
    if(game.isHard && !fin) hardSplash(game.isExam ? C.t('exam') : game.isWall ? C.t('wall') : null); else if(resc && !beat && !taught) hardSplash(Rescue.tx('splash'), Rescue.tx('sub'), 'tc_amazed');
    glowOff(); stuck.t = 0; stuck.n = 0; crewHello(); bagHello();
    if(window.Fresh) window.Fresh.levelStart(stop, {fresh:starsAt(stop) === 0, hard:game.isHard && !fin, intro:!!card || taught || resc || !!beat});
    refresh();
    }
  }

  function teach(id, firstTime, place){
    var tw = C.save.seenTwist = C.save.seenTwist || {}, st = [], nw = game.news, k = 'intro' + id.charAt(0).toUpperCase() + id.slice(1), t = game.twist;
    if(firstTime && id !== 'cone' && (!tw['i_' + id] || firstStopOf(id) === gameStop)){ st.push({text:C.t(k), spot:'about'}); tw['i_' + id] = 1; }
    if(t && !tw[t] && INTRO[t]){ st.push({text:C.t(INTRO[t].body), spot:t}); tw[t] = 1; }
    if(nw && st.length < 2) st.push({text:nw.text, spot:nw.id, pw:nw.pw});
    if(window.__noLesson && nw) tip(nw.text);
    var hand = firstTime && id !== 'cone'; if(!window.Lesson || window.__noLesson || (!st.length && !hand)) return false; C.persist(); hidePlace(); var late = game.tip; if(late) tip(null);
    return Lesson.start({game:game, id:id, G:G, steps:st, hand:hand, wait:(id === 'bagel' ? 1.7 : C.save.calm || reduceMotion ? .35 : .9) + (game.isHard && !reduceMotion && !C.save.calm ? 1.5 : 0), done:function(){ if(screen !== 'game') return; if(late) tip(late); if(!firstTime && place && !(window.Rescue && Rescue.active())) showPlace(place); }});
  }

  function dayKey(d){ d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dayIndex(){ var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/86400000); }
  function dayGame(){ return game && game.tour ? game.tour.id : 'metro'; }

  function startRound(T){
    C.uiImg.round(); if(gov.late) layout(); liveAt = 0;
    if(window.Rescue){ Rescue.stop(); Rescue.prepare(0); } if(window.Limit) Limit.stop(); C.fx.clear();
    var mod = Games[T.id], place = T.kind === 'map' ? Places.forStop(T.stop) : Places.forDay(dayIndex() + T.i), level; window.__salt = T.salt; try { level = mod.generate(T.n, {seed:T.salt, single:1}); } finally { window.__salt = 0; }
    applyNight(); Places.enter(place); hidePlace(); screen = 'game'; playedNow = true; gameStop = 0; paused = false; coachReset(); if(window.Lesson) Lesson.stop();
    C.setMusic(T.id === 'syrup' ? 'sugar' : T.i % 2 ? 'calm' : musicFor(place)); if(game && game.dispose) game.dispose(); if(C.preloadSnd) C.preloadSnd(mod.sounds || []); C.gameVoice(mod.voice);
    if(C.setAmbience){ var am = mod.ambience; C.setAmbience(C.seasonId() === 'winter' && (!am || am === 'amb_street' || am === 'amb_park') ? 'amb_snow' : am); }
    game = mod.create(level, T.n, makeApi(false)); if(game.clayLight == null) game.clayLight = true; game.isDaily = true; game.tour = T;
    playT0 = Date.now(); rwDone = []; combo.n = 0; logPlay('start'); picStart(); screenIn(); game.layout(G); tip(null); buildBar(); bgDirty = true; refresh();
    if(T.first){ hardSplash(Tour.tx('trio'), Tour.tx('trioS'), 'tc_point', 'trio'); if(reduceMotion || C.save.calm) tip(Tour.tx('trio') + ' ' + Tour.tx('trioS')); }
    glowOff(); stuck.t = 0; stuck.n = 0; refresh();
  }
  function startDaily(){
    if(window.Rescue) Rescue.stop(); if(window.Limit) Limit.stop();
    var di = dayIndex(), n = [4, 5, 6, 7, 8, 6, 7][di % 7];
    var level = Games.metro.generate(n, {seed:di*7919 + 17}), place = Places.forDay(di);
    applyNight(); Places.enter(place); C.setMusic('calm');
    screen = 'game'; playedNow = true; gameStop = 0; paused = false;
    if(game && game.dispose) game.dispose();
    game = Games.metro.create(level, n, makeApi(false));
    game.isDaily = true;
    game.layout(G);
    tip(null);
    buildBar(); bgDirty = true; refresh();
    if(!teach('metro', false, place)) showPlace(place);
  }



  function startEndless(){
    if(window.Rescue) Rescue.stop(); if(window.Limit) Limit.stop();
    var di = dayIndex(), place = Places.forDay(di + 3), reached = C.save.reached || 1;
    var n = Math.max(3, Math.min(30, 3 + Math.round(reached/9)));
    applyNight(); Places.enter(place); hidePlace(); C.setMusic('calm');
    screen = 'game'; playedNow = true; gameStop = 0; paused = false; coachReset(); if(window.Lesson) Lesson.stop();
    if(game && game.dispose) game.dispose();
    var firstTime = !C.save.seenTut.syrup;
    if(C.preloadSnd) C.preloadSnd(Games.syrup.sounds || []); C.gameVoice(null);
    game = Games.syrup.create(Games.syrup.generate(n, {seed:(Date.now() % 100000) + 7}), n, makeApi(firstTime));
    game.isEndless = true;
    playT0 = Date.now(); rwDone = [];
    game.layout(G);
    tip(game.tip || null);
    buildBar(); bgDirty = true; refresh();
    if(!teach('syrup', firstTime, place)) showPlace(place);
  }

  function startJigsaw(pi, size){
    if(window.Rescue) Rescue.stop(); if(window.Limit) Limit.stop();
    hidePlace(); C.setMusic('jigsaw');
    screen = 'game'; playedNow = true; gameStop = 0; paused = false; coachReset();
    if(game && game.dispose) game.dispose();
    if(C.preloadSnd) C.preloadSnd(Games.jigsaw.sounds || []); C.gameVoice(null);
    game = Games.jigsaw.create(Games.jigsaw.generate(pi, {size:size, seed:(Date.now() % 100000) + 3}), 0, makeApi(false));
    game.isEndless = true; game.isJigsaw = {pi:pi, size:size};
    playT0 = Date.now(); rwDone = []; glowOff(); stuck.t = 0; stuck.n = 0;
    game.layout(G);
    tip(game.tip || null);
    buildBar(); bgDirty = true; refresh();
  }
  function leaveJigsaw(){ showHome(); setTimeout(function(){ if(!homeEl.hidden && ov.hidden) window.Jigsaw.gallery(); }, 420); }



  function tooWide(el){
    if(el.scrollWidth > el.clientWidth) return true;
    var g = document.createRange(); g.selectNodeContents(el); var cs = getComputedStyle(el);
    return cs.whiteSpace === 'nowrap' && g.getBoundingClientRect().width > el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 0.05;
  }
  function fitShrink(el, min){
    if(!el || !el.offsetParent) return;
    el.style.fontSize = '';
    var fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
    while(tooWide(el) && fs > min && n++ < 40){ fs -= 0.5; el.style.fontSize = fs + 'px'; }
  }
  function fitHomeTitle(){
    requestAnimationFrame(function(){
      var ev = $('#hmEvent'), rs = $('#hmRestore'), stg = $('#hmStage');
      if(ev && stg && stg.offsetWidth){
        Array.prototype.forEach.call(stg.querySelectorAll('.hm-event b, .hm-event small'), function(e){ fitShrink(e, e.tagName === 'B' ? 9.5 : 9.5); });
        var sm = ev.querySelector('small');
        if(sm && sm.scrollWidth > sm.clientWidth && sm.textContent.indexOf(' · ') > 0) sm.textContent = sm.textContent.split(' · ')[0];
      }
      var tb = Array.prototype.slice.call(document.querySelectorAll('.hm-tile b')), ts = 99;
      tb.forEach(function(e){ fitShrink(e, 10); ts = Math.min(ts, parseFloat(getComputedStyle(e).fontSize)); }); tb.forEach(function(e){ e.style.fontSize = ts + 'px'; });
      fitShrink($('#hmPlayTxt'), 13); fitShrink(document.querySelector('#hmPlaySub .pl-place'), 8.5);
    });
  }
  window.addEventListener('resize', function(){ fitHomeTitle(); });
  if(document.fonts){ if(document.fonts.ready) document.fonts.ready.then(function(){ fitHomeTitle(); }); if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function(){ fitHomeTitle(); }); }
  function showFreeWin(){
    var res = game.result || {stars:1, coins:0}, gained = 6 + (game.paid || 0);
    C.save.seenTut.syrup = 1;
    addCoins(6); C.persist();
    logPlay('win', {stars:res.stars, m:res.dist || 0}); rewardEvent('win');
    C.sfx.win(); C.haptic([20,40,30]);
    openOverlay('<h2>' + C.t(res.dist != null ? 'dgRunOver' : 'wonSyrup') + '</h2>' +
      '<div class="wob">' + C.conePose(res.stars >= 3 ? 'cheer' : 'wink') + '</div>' + starRow(res.stars) +
      (res.dist != null ? '<p class="runrec"><b>' + C.t('dgDist').replace('{m}', res.dist) + '</b><br><span class="small">' + C.t(res.record ? 'dgRecord' : 'dgBest').replace('{b}', res.best) + '</span></p>' : '') +
      '<div class="earn"><i class="coin"></i>+' + gained + ' <span class="small">' + C.t('earned') + '</span></div>' +
      (window.Rewards ? window.Rewards.nextGoalHTML(rwDone) : '') +
      '<div class="stack"><button class="btn" id="fAgain">' + C.t('freeAgain') + '</button>' +
      '<button class="btn alt" id="fHome">' + C.t('backToMap') + '</button></div>', true);
    $('#fAgain').onclick = function(){ closeOverlay(); startEndless(); };
    $('#fHome').onclick = function(){ closeOverlay(); goMap(C.save.reached); };
  }
  function restartCurrent(){
    if(game && game.status === 'play') logPlay('retry');
    if(game && game.tour) startRound(game.tour); else if(game && game.isDaily) startDaily(); else if(game && game.isJigsaw) startJigsaw(game.isJigsaw.pi, game.isJigsaw.size); else if(game && game.isEndless) startEndless(); else startStop(gameStop);
  }
  function dailyDone(){ return C.save.daily && C.save.daily.last === dayKey(); }
  function streakNow(){
    var d = C.save.daily || {};
    if(!d.last) return 0;
    var y = new Date(); y.setDate(y.getDate() - 1);
    return d.last === dayKey() || d.last === dayKey(y) ? (d.streak || 0) : 0;
  }


  var INTRO = {
    metro:{title:'gameMetro', body:'introMetro', icon:'metro'},
    plow:{title:'gamePlow', body:'introPlow', icon:'plow'},
    run:{title:'gameRun', body:'introRun', icon:'run'},
    syrup:{title:'gameSyrup', body:'introSyrup', icon:'syrup'},
    dep:{title:'gameDep', body:'introDep', icon:'dep'},
    move:{title:'gameMove', body:'introMove', icon:'move'},
    rink:{title:'gameRink', body:'introRink', icon:'rink'},
    cone:{title:'gameCone', body:'introCone', icon:'cone'}, swap:{title:'gameSwap', body:'introSwap', icon:'swap'},
    bagel:{title:'gameBagel', body:'introBagel', icon:'bagel'},
    evap:{title:'twEvap', body:'twEvapTxt', icon:'evap'},
    frost:{title:'twFrost', body:'twFrostTxt', icon:'frost'},
    vat:{title:'twVat', body:'twVatTxt', icon:'syrup'},
    sort:{title:'twSort', body:'twSortTxt', icon:'syrup'},
    work:{title:'twWork', body:'twWorkTxt', icon:'work'},
    mystery:{title:'twMystery', body:'twMysteryTxt', icon:'mystery'},
    amb:{title:'twAmb', body:'twAmbTxt', icon:'amb'}, cop:{title:'twCop', body:'twCopTxt', icon:'cop'},
    chain:{title:'twChain', body:'twChainTxt', icon:'chain'},
    stations:{title:'twStations', body:'twStationsTxt', icon:'stations'},
    snake:{title:'twSnake', body:'twSnakeTxt', icon:'snake'},
    finale:{title:'finale', body:'finaleTxt', icon:'finale'}
  };
  function introIcon(kind){
    var cv2 = document.createElement('canvas'), s = 2, R = 46;
    cv2.width = cv2.height = R*2*s;
    var c = cv2.getContext('2d'); c.scale(s, s);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(R, R, R - 2, 0, Math.PI*2); c.fill();
    c.save(); c.translate(R, R);
    if(kind === 'metro' || kind === 'stations'){
      [['#86cf9c', -14], ['#f5b07c', 0], ['#8cbbe6', 14]].forEach(function(l, i){
        c.strokeStyle = l[0]; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-26, l[1]); c.lineTo(i === 1 ? 0 : -6, l[1]); c.lineTo(i === 1 ? 0 : 6, l[1] + (i === 0 ? 10 : -10)); c.lineTo(26, l[1] + (i === 0 ? 10 : i === 2 ? -10 : 0)); c.stroke();
      });
      if(kind === 'stations'){ c.fillStyle = '#fff'; c.strokeStyle = '#f5b07c'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI*2); c.fill(); c.stroke(); }
    } else if(kind === 'snake'){
      c.strokeStyle = '#8cbbe6'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-24, -20); c.lineTo(22, -20); c.lineTo(22, -6); c.lineTo(-22, -6); c.lineTo(-22, 8); c.lineTo(22, 8); c.lineTo(22, 22); c.stroke();
      [[-24, -20], [22, 22]].forEach(function(p){ c.fillStyle = '#8cbbe6'; c.beginPath(); c.arc(p[0], p[1], 7, 0, Math.PI*2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 3, 0, Math.PI*2); c.fill(); });
    } else if(kind === 'run'){
      c.save(); c.rotate(-0.22);
      c.strokeStyle = '#ee5fae'; c.lineWidth = 3.5; c.lineCap = 'round';
      [[-40, 2], [-44, 14], [-39, 26]].forEach(function(l){ c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[0] + 12, l[1]); c.stroke(); });
      drawBMX(c, 0, 4, 26);
      c.restore();
      c.fillStyle = '#ffc83a'; c.beginPath(); c.arc(30, -26, 7, 0, Math.PI*2); c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.stroke();
    } else if(kind === 'plow'){
      c.fillStyle = '#e8792a'; C.rrect(c, -16, -10, 30, 22, 5); c.fill();
      c.fillStyle = '#2a3b52'; C.rrect(c, -4, -6, 14, 9, 3); c.fill();
      c.fillStyle = '#f6c945'; C.poly(c, [[-24, -18], [-18, -18], [-18, 18], [-24, 18]]); c.fill();
      c.fillStyle = '#4c5767'; c.beginPath(); c.arc(-8, 14, 5, 0, Math.PI*2); c.arc(8, 14, 5, 0, Math.PI*2); c.fill();
    } else if(kind === 'work' || kind === 'finale'){
      C.drawCone(c, 0, 2, 46, 0);
      if(kind === 'finale'){ C.shapePath(c, 'star', 18, -18, 10); c.fillStyle = '#ffd34d'; c.fill(); }
    } else if(kind === 'mystery'){
      C.shapePath(c, 'octagon', 0, -4, 22); c.fillStyle = '#dfeaf5'; c.fill(); c.strokeStyle = '#9fb6cc'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#6f8aa6'; c.font = '28px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, -2);
      c.strokeStyle = '#8d99a8'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, 34); c.stroke();
    } else if(kind === 'amb'){
      c.fillStyle = '#ffffff'; c.strokeStyle = '#c9d2dc'; c.lineWidth = 2; C.rrect(c, -26, -12, 52, 26, 6); c.fill(); c.stroke();
      c.fillStyle = '#e03b30'; c.fillRect(-26, 0, 52, 5); c.fillRect(-4, -9, 8, 18); c.fillRect(-9, -4, 18, 8);
      c.fillStyle = '#e03b30'; c.fillRect(-10, -18, 9, 6); c.fillStyle = '#2f6fe0'; c.fillRect(1, -18, 9, 6);
      c.fillStyle = '#2b3342'; c.beginPath(); c.arc(-14, 15, 5, 0, Math.PI*2); c.arc(14, 15, 5, 0, Math.PI*2); c.fill();
    } else if(kind === 'chain'){
      c.fillStyle = '#e8413c'; C.rrect(c, -11, -32, 22, 30, 6); c.fill();
      c.fillStyle = '#2f6fe0'; C.rrect(c, -11, 6, 22, 30, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-7, -26, 14, 7); c.fillRect(-7, 12, 14, 7);
      C.shapePath(c, 'octagon', 0, -17, 8); c.fillStyle = '#ffffff'; c.fill();
      c.strokeStyle = '#ffb020'; c.lineWidth = 3; c.lineCap = 'round';
      [[-20, 30], [20, 30], [-20, 40], [20, 40]].forEach(function(q){ c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0], q[1] + 6); c.stroke(); });
      c.fillStyle = '#ffd21f'; C.shapePath(c, 'star', 0, 2, 9); c.fill();
    }
    c.restore();
    return cv2.toDataURL();
  }


  var INTRO_ART = {metro:'ic_metro', stations:'ic_metro', snake:'ic_metro', plow:'ic_plow', run:'ic_run',
    chain:'ic_traffic', mystery:'ic_signs', finale:'ic_goals', work:'tc_point', amb:'tw_amb', cop:'tw_cop',
    syrup:'ic_syrup', evap:'sy_evap', frost:'sy_frost', dep:'ic_dep', move:'ic_move', rink:'ic_rink', bagel:'ic_bagel', cone:'ic_cone', swap:'ic_swap'};
  function showIntro(kind){
    var it = INTRO[kind], art = INTRO_ART[it.icon];
    openOverlay('<p class="tag new">' + C.t('newTag') + '</p><h2>' + C.t(it.title) + '</h2>' +
      (art ? '<img class="introic clayart' + (art.indexOf('ic_') === 0 ? ' tok' : '') + '" alt="" src="assets/ui/' + art + '.webp" data-fb="' + it.icon + '">'
           : '<img class="introic" alt="" src="' + introIcon(it.icon) + '">') +
      '<p>' + C.t(it.body) + '</p>' +
      '<div class="stack"><button class="btn" id="inGo">' + C.t('letsGo') + '</button></div>', false);
    $('#inGo').onclick = function(){ closeOverlay(); };
    if(INTRO[kind] && kind !== 'metro' && kind !== 'plow' && kind !== 'run' && kind !== 'syrup' && !/^(dep|move|rink|bagel)$/.test(kind) && kind !== 'finale'){ C.save.seenTwist[kind] = 1; C.persist(); }
  }


  function paintMapStatic(c){
    var W = G.W, H = G.H;
    var sn = C.season();
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, sn.sky[0]); g.addColorStop(.55, sn.sky[1]); g.addColorStop(1, sn.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }



  function pathXAt(contentY){
    var q = map.curve;
    if(!q || !q.length) return G.W/2;
    var n = q.length;
    if(contentY >= q[0].y) return q[0].x;
    if(contentY <= q[n - 1].y) return q[n - 1].x;
    var lo = 0, hi = n - 1;
    while(hi - lo > 1){ var mid = (lo + hi) >> 1; if(q[mid].y > contentY) lo = mid; else hi = mid; }
    var A = q[lo], B = q[hi], f = (A.y - contentY)/((A.y - B.y) || 1);
    return A.x + (B.x - A.x)*f;
  }
  var ZONE_PROPS = {


    city:     [['tree',.46],['pine',.16],['deco',.38]],
    river:    [['tree',.40],['pine',.32],['deco',.28]],
    park:     [['pine',.36],['tree',.40],['deco',.24]],
    islands:  [],
    festival: [['tree',.36],['deco',.64]]
  };
  function pickProp(list, r){
    var acc = 0;
    for(var k = 0; k < list.length; k++){ acc += list[k][1]; if(r < acc) return list[k][0]; }
    return list[list.length - 1][0];
  }

  function edgeY(yb, b, x){ return yb + Math.sin(x*0.085 + b*1.7)*7 + Math.sin(x*0.031 + b)*4; }
  function bandPath(top, bot, bTop, bBot){
    if(typeof Path2D !== 'function') return null;
    var P = new Path2D(), x, W = G.W;
    P.moveTo(-10, bBot == null ? bot : edgeY(bot, bBot, -10));
    for(x = -10; x <= W + 10; x += 14) P.lineTo(x, bBot == null ? bot : edgeY(bot, bBot, x));
    for(x = W + 10; x >= -10; x -= 14) P.lineTo(x, bTop == null ? top : edgeY(top, bTop, x));
    P.closePath();
    return P;
  }
  function ellipsePath(P, e){ P.moveTo(e.x + e.rx, e.y); P.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, TAU); }
  function buildScenery(){
    var d = DISTRICTS[0], rng = window.DetourLogic.mulberry32(99173), W = G.W;
    var items = [], yy, side, row = 0, zs = map.zones, si, k;
    var bottom = map.bottom + 90, contentTop = map.finish.y - 260;
    var feat = map.feat = {rivers:[], waters:[], isles:[], garlands:[], ponds:[], dots:[]};
    feat.rivers = []; feat.waters = [];
    zs.forEach(function(zq){
      var kindQ = 'pictured', x2, k2;

      if(kindQ === 'river' && zq.last >= zq.first + 2){
        var ry = (stopY0(zq.first + 1) + stopY0(zq.first + 2))/2, rv = {y:ry, h:34, D:null, boats:[{o:40 + zq.i*30, v:11, hue:0}, {o:250, v:-8, hue:1}]};
        if(typeof Path2D === 'function'){
          var RP = new Path2D();
          RP.moveTo(-10, ry - 34 + Math.sin(-0.45)*5);
          for(x2 = -10; x2 <= W + 10; x2 += 12) RP.lineTo(x2, ry - 34 + Math.sin(x2*0.045)*5);
          for(x2 = W + 10; x2 >= -10; x2 -= 12) RP.lineTo(x2, ry + 34 + Math.sin(x2*0.045 + 1.3)*5);
          RP.closePath(); rv.D = RP;
        }
        feat.rivers.push(rv);
      }

      if(kindQ === 'islands'){
        var isl = [], wq;
        for(si = zq.first; si <= zq.last; si++){
          var sx = stopX(si), sy = stopY0(si), pl = Places.forStop(si);
          isl.push({x:sx, y:sy + 10, rx:86, ry:56});
          if(pl && pl.lm && pl.lm !== 'garland') isl.push({x:sx > W/2 ? 50 : W - 50, y:sy + 4, rx:70, ry:52});
        }
        for(yy = zq.bot - 50; yy > zq.top + 50; yy -= 54){
          for(side = 0; side < 2; side++){
            if(rng() < 0.45) continue;
            var e = {x:side ? W - 22 - rng()*46 : 22 + rng()*46, y:yy + (rng() - .5)*20, rx:24 + rng()*16, ry:17 + rng()*7};
            var clash = Math.abs(e.x - pathXAt(e.y)) < e.rx + 40;
            for(k2 = 0; k2 < isl.length && !clash; k2++){
              var o = isl[k2];
              if(Math.abs(o.x - e.x) < o.rx + e.rx + 8 && Math.abs(o.y - e.y) < o.ry + e.ry + 8) clash = true;
            }
            if(clash) continue;
            e.small = true; isl.push(e);
            items.push({kind:rng() < .55 ? 'pine' : 'tree', abs:true, islet:true, x:e.x + (rng() - .5)*e.rx*0.6, y:e.y + 4, s:0.75 + rng()*0.2, hue:0, col:0});
          }
        }
        wq = {zone:zq.i, top:zq.top, bot:zq.bot, isles:isl, D:null};
        if(typeof Path2D === 'function'){
          wq.D = bandPath(zq.top, zq.bot, zq.i < zs.length - 1 ? zq.i : null, zq.i > 0 ? zq.i - 1 : null);
          isl.forEach(function(e2){ ellipsePath(wq.D, e2); });
        }
        feat.waters.push(wq);
        isl.forEach(function(e3){ feat.isles.push(e3); });
      }

      if(kindQ === 'festival') for(si = zq.first; si < zq.last; si += 2) feat.garlands.push({y:stopY0(si) - map.spacing*0.5, sag:22 + (si % 2)*8});


      if(false && kindQ === 'park' && zq.last >= zq.first + 2){
        var best = null;
        for(var pk = zq.first; pk < zq.last; pk++){
          var pyy = (stopY0(pk) + stopY0(pk + 1))/2 + 6, ppx = pathXAt(pyy), right = ppx < W/2;
          var inner = right ? ppx + 46 : W - (ppx - 46), outer = W - 104, room = outer - inner;
          if(!best || room > best.room) best = {room:room, y:pyy, right:right, inner:inner};
        }
        if(best && best.room >= 116){
          var pw2 = Math.min(145, best.room + 8), pcx = best.inner + best.room/2;
          feat.ponds.push({x:best.right ? pcx : W - pcx, y:best.y, rx:pw2/2.5, ry:30*pw2/145});
        }
      }
    });

    for(k = 0; k < 160; k++){
      var gy = bottom - rng()*(bottom - contentTop), gx = rng()*W, gz = zoneAtY(gy);
      if(Math.abs(gx - pathXAt(gy)) < 34) continue;
      var gk = 'pictured';
      if(gk === 'park' || gk === 'festival') feat.dots.push({x:gx, y:gy, z:gk === 'park' ? 2 : 4, c:Math.floor(rng()*5), r:rng()});
    }
    for(yy = bottom; yy > contentTop; yy -= 66, row++){
      var zn = zoneAtY(yy), znKind = zoneDef(zn).kind, list = [];
      if(!list.length){ rng(); rng(); continue; }
      if(feat.rivers.some(function(rv){ return Math.abs(yy - rv.y) < 62; })) continue;
      for(side = 0; side < 2; side++){
        if(rng() < 0.08) continue;
        var kind = pickProp(list, rng());
        items.push({kind:kind, side:side, y:yy + (rng()-.5)*22, x:38 + rng()*22,
                    s:0.9 + rng()*0.3, hue:Math.floor(rng()*6), col:Math.floor(rng()*C.COLORS.length)});

        if((kind === 'house' || kind === 'shop') && rng() < 0.55){
          var r2 = rng();
          items.push({kind:r2 < .4 ? 'tree' : r2 < .7 ? 'lamp' : 'cone', side:side, y:yy + 18 + rng()*8, x:96 + rng()*10,
                      s:0.85 + rng()*0.2, hue:0, col:0});
        }
      }
      if(false && row % 6 === 2 && (znKind === 'city' || znKind === 'park')){
        items.push({kind:'park', side:(row % 12 === 2) ? 0 : 1, y:yy, x:56, s:1, hue:row});
      }
    }

    map.marks = [];
    for(si = 1; si <= d.stops; si++){
      var plc = Places.forStop(si);
      if(!plc || !plc.lm || plc.lm === 'garland' || true) continue;
      map.marks.push({stop:si, lm:plc.lm, side:stopX(si) > W/2 ? 0 : 1, y:stopY0(si)});
    }
    var s1x = stopX(1), s1side = s1x > W/2 ? 1 : -1;



    (function(){
      var y1 = stopY0(1), boxes = [], k;
      for(k = 1; k <= 3; k++){
        var bx = stopX(k), by = stopY0(k), nm = Places.name(Places.forStop(k)) || '', lw = Math.min(130, nm.length*6.4 + 14), lx = bx > W/2 ? bx - 39 - lw : bx + 39;
        boxes.push([bx - 34, by - 36, bx + 34, by + 60]); if(nm) boxes.push([lx - 4, by - 15, lx + lw + 4, by + 15]);
      }
      var lo = W*0.22 + 40, hi = W*0.78 - 40, best = null, bestBad = 1e9;
      [[s1x - s1side*74, y1 - 36], [s1x - s1side*78, y1 - 30], [s1x - s1side*78, y1 + 30], [s1x - s1side*82, y1 + 6], [s1x + s1side*78, y1 + 34], [s1x - s1side*92, y1 - 30], [s1x - s1side*106, y1 - 4], [s1x - s1side*86, y1 - 70], [W/2, y1 - 120]].forEach(function(cd){
        var x = Math.max(lo, Math.min(hi, cd[0])), y = cd[1], b = [x - 48, y - 74, x + 48, y + 6], bad = 0;
        boxes.forEach(function(q){ var ox = Math.min(b[2], q[2]) - Math.max(b[0], q[0]), oy = Math.min(b[3], q[3]) - Math.max(b[1], q[1]); if(ox > 0 && oy > 0) bad += ox*oy; });
        for(var yy = b[1]; yy <= b[3]; yy += 8){ var d = Math.abs(pathXAt(yy) - x); if(d < 48 + 24) bad += (72 - d)*8; }
        if(bestBad > 160 && bad < bestBad){ bestBad = bad; best = {x:x, y:y}; }
      });
      map.startSign = best; if(best) best.dir = s1x >= best.x ? 1 : -1;
    })();
    var keepOut = map.chests.map(function(ch){ return {x:ch.x, y:ch.y}; });
    keepOut.push({x:map.startSign.x, y:map.startSign.y - 34, r:56});
    feat.ponds.forEach(function(p){ keepOut.push({x:p.x, y:p.y, r:70}); });
    items = items.filter(function(it){
      if(it.abs) return true;
      for(var m = 0; m < map.marks.length; m++){
        var mk = map.marks[m];
        if(it.side !== mk.side) continue;
        if(it.kind !== 'park' && Math.abs(it.y - mk.y) < 52) return false;
        if(it.kind === 'park' && it.y > mk.y - 116 && it.y < mk.y + 60) return false;
      }
      var ix = it.side ? W - it.x : it.x;
      for(m = 0; m < keepOut.length; m++){
        var ko = keepOut[m];
        if(Math.abs(ix - ko.x) < (ko.r || 56) && Math.abs(it.y - ko.y) < 40) return false;
      }
      return true;
    });
    map.scenery = settleScenery(items, keepOut);
    map.marks.forEach(function(mk){ paintedMark(mk.lm); });
  }




  var PROP_H = {house:86, shop:70, mural:62, metro:56, pine:78, tree:76, lamp:46, cone:18, bench:16, tent:52, stand:50, lights:46, deco:50, car:22};
  var PROP_RANK = {house:0, shop:0, mural:1, metro:1, tent:1, stand:1, tree:2, pine:2, bench:3, lights:3, lamp:4, deco:4, car:5, cone:6};
  function settleScenery(items, keepOut){
    var W = G.W, fixed = [], placed = [], parks = [], d = DISTRICTS[0], si;
    function hit(a, b){ return a[0] < b[2] - 2 && a[2] > b[0] + 2 && a[1] < b[3] - 2 && a[3] > b[1] + 2; }

    function file(list, b){ list.push(b); for(var k = Math.floor(b[1]/200); k <= Math.floor(b[3]/200); k++){ var L = (list.bands = list.bands || {})[k] || (list.bands[k] = []); L.push(b); } }
    function near(list, b){
      var out = [], k, seen = [];
      for(k = Math.floor(b[1]/200) - 1; k <= Math.floor(b[3]/200) + 1; k++){
        var L = list.bands && list.bands[k]; if(!L) continue;
        for(var j = 0; j < L.length; j++) if(seen.indexOf(L[j]) < 0){ seen.push(L[j]); out.push(L[j]); }
      }
      return out;
    }
    (map.marks || []).forEach(function(mk){ var x = mk.side ? W - 58 : 58; file(fixed, [x - 46, mk.y - 86, x + 46, mk.y + 32]); });
    (map.chests || []).forEach(function(ch){ file(fixed, [ch.x - 32, ch.y - 42, ch.x + 32, ch.y + 22]); });
    if(map.startSign) file(fixed, [map.startSign.x - 48, map.startSign.y - 74, map.startSign.x + 48, map.startSign.y + 6]);
    for(si = 0; si < map.zones.length - 1; si++){
      var rw0 = Math.min(W - 40, 300), ry0 = map.zones[si].top;
      file(fixed, [W/2 - rw0/2 - 4, ry0 - 26, W/2 + rw0/2 + 4, ry0 + 32]);
    }
    ((map.feat && map.feat.ponds) || []).forEach(function(pd){ file(fixed, [pd.x - pd.rx*1.3, pd.y - pd.ry*1.6, pd.x + pd.rx*1.3, pd.y + pd.ry*1.5]); });
    for(si = 1; si <= d.stops; si++){
      var sx = stopX(si), sy = stopY0(si), r = 31, nm = Places.name(Places.forStop(si)) || '';
      file(fixed, [sx - r - 4, sy - r - 8, sx + r + 4, sy + r + 34]);
      var lw = Math.min(130, nm.length*6.4 + 14), lx = sx > W/2 ? sx - r - 8 - lw : sx + r + 8;
      if(nm) file(fixed, [lx - 3, sy - 13, lx + lw + 3, sy + 13]);
    }
    function drawX(it){
      if(it.abs) return it.x;
      var x = it.side ? W - it.x : it.x, px, hw;
      if(it.kind === 'park') return it.side ? W - 70 : 70;
      px = pathXAt(it.y); hw = (HALFW[it.kind] || 12)*it.s;
      if(it.kind === 'car') return px + (it.side ? 52 : -52);
      return it.side ? Math.max(x, px + 34 + hw) : Math.min(x, px - 34 - hw);
    }
    var order = items.map(function(it, n){ return {it:it, n:n}; });
    order.sort(function(a, b){
      var ra = a.it.kind === 'park' ? -1 : (PROP_RANK[a.it.kind] != null ? PROP_RANK[a.it.kind] : 4);
      var rb = b.it.kind === 'park' ? -1 : (PROP_RANK[b.it.kind] != null ? PROP_RANK[b.it.kind] : 4);
      return ra - rb || a.n - b.n;
    });
    var keep = [];
    order.forEach(function(o){
      var it = o.it, x = drawX(it), bx;
      if(it.kind === 'park'){
        bx = [x - 52*it.s, it.y - 22, x + 52*it.s, it.y + 32];
        if(near(fixed, bx).some(function(f){ return hit(bx, f); })) return;
        file(parks, bx); it.dx = x; keep.push(o); return;
      }
      if(it.islet){ it.dx = x; keep.push(o); return; }
      var hw = (HALFW[it.kind] || 20)*it.s*0.92, h = (PROP_H[it.kind] || 40)*it.s;
      bx = [x - hw, it.y - h*0.8, x + hw, it.y + 8];
      if(near(fixed, bx).some(function(f){ return hit(bx, f); })) return;
      if(near(placed, bx).some(function(f){ return hit(bx, f); })) return;
      var big = PROP_RANK[it.kind] != null && PROP_RANK[it.kind] <= 1;
      if(big && near(parks, bx).some(function(f){ return hit(bx, f); })) return;
      if(x - hw < -6 || x + hw > W + 6) return;
      file(placed, bx); it.dx = x; keep.push(o);
    });
    keep.sort(function(a, b){ return a.n - b.n; });
    return keep.map(function(o){ return o.it; });
  }
  var HOUSE = ['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f'];
  var AWNING = ['#e04a4a','#2f8f6f','#3769c4','#e09a22'];

  function hex6(col){
    var m = /^#([0-9a-f]{3})$/i.exec(col || ''); if(m) return '#' + m[1].replace(/./g, '$&$&');
    if(/^#[0-9a-f]{6}$/i.test(col || '')) return col;
    m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(col || ''); if(!m) return '#cccccc';
    return '#' + [m[1], m[2], m[3]].map(function(v){ return ('0' + (+v).toString(16)).slice(-2); }).join('');
  }
  function mixHex(a, b, f){
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255)*(1-f) + ((pb >> 16) & 255)*f);
    var g = Math.round(((pa >> 8) & 255)*(1-f) + ((pb >> 8) & 255)*f);
    var bl = Math.round((pa & 255)*(1-f) + (pb & 255)*f);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }


  function block(c, w, h, col, dir){
    var dep = 13*dir, dy = 9;
    c.fillStyle = mixHex(col, '#111a28', .34);
    C.poly(c, [[dir*w/2, -h], [dir*w/2 + dep, -h - dy], [dir*w/2 + dep, -dy], [dir*w/2, 0]]); c.fill();
    c.fillStyle = col;
    c.fillRect(-w/2, -h, w, h);
    c.fillStyle = mixHex(col, '#111a28', .16);
    c.fillRect(dir > 0 ? w/2 - 5 : -w/2, -h, 5, h);
    var sn2 = C.season();
    c.fillStyle = sn2.snowRoof ? '#f8fcff' : mixHex(col, '#2a3442', .45);
    C.poly(c, [[-w/2 - 3*dir, -h], [w/2 + 3*dir, -h],
               [w/2 + 3*dir + dep, -h - dy], [-w/2 - 3*dir + dep, -h - dy]]); c.fill();
    c.fillStyle = sn2.snowRoof ? '#dde8f2' : mixHex(col, '#141c28', .5);
    C.poly(c, [[-w/2 - 3*dir, -h], [w/2 + 3*dir, -h],
               [w/2 + 3*dir, -h + 3.5], [-w/2 - 3*dir, -h + 3.5]]); c.fill();
  }
  function blockShadow(c, w, dir){
    c.fillStyle = 'rgba(15,22,34,.16)';
    c.beginPath(); c.ellipse(dir*6, 5, w*.68, 9, 0, 0, Math.PI*2); c.fill();
  }
  function drawHouse(c, x, y, s, hue, dir){
    if(spr(c, 'house', hue % 6, dir, x, y, 12.4*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    var w = 58, h = 72, col = HOUSE[hue % HOUSE.length];
    blockShadow(c, w, dir); block(c, w, h, col, dir);
    c.scale(dir, 1);
    c.fillStyle = '#ffe9b0';
    C.rrect(c, -w/2 + 8, -h + 13, 14, 17, 3); c.fill();
    c.fillStyle = '#cfe0ef';
    C.rrect(c, -w/2 + 30, -h + 13, 14, 17, 3); c.fill();
    C.rrect(c, -w/2 + 8, -h + 39, 14, 17, 3); c.fill();
    c.fillStyle = '#ffe9b0';
    C.rrect(c, -w/2 + 30, -h + 39, 14, 17, 3); c.fill();

    c.strokeStyle = '#2f3a47'; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(w/2 - 6, 0); c.lineTo(w/2 - 16, -16);
    c.lineTo(w/2 - 6, -26); c.lineTo(w/2 - 14, -40);
    c.stroke();
    c.restore();
  }
  function drawShop(c, x, y, s, hue, dir){
    if(spr(c, 'shop', hue % 6, dir, x, y, 11.6*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    var w = 62, h = 48, col = mixHex(HOUSE[(hue + 2) % HOUSE.length], '#ffffff', .2);
    blockShadow(c, w, dir); block(c, w, h, col, dir);
    c.scale(dir, 1);
    c.fillStyle = '#2e3a4a'; C.rrect(c, -w/2 + 6, -26, 22, 26, 2); c.fill();
    c.fillStyle = '#7a4a2c'; C.rrect(c, w/2 - 22, -24, 15, 24, 2); c.fill();
    var aw = AWNING[hue % AWNING.length];
    for(var i = 0; i < 7; i++){
      c.fillStyle = i % 2 ? aw : '#f7f3ea';
      C.poly(c, [[-w/2 + i*w/7, -h + 8], [-w/2 + (i+1)*w/7, -h + 8],
                 [-w/2 + (i+1)*w/7 + 2, -h + 20], [-w/2 + i*w/7 + 2, -h + 20]]);
      c.fill();
    }
    c.restore();
  }
  function drawMetro(c, x, y, s, dir){
    if(spr(c, 'metro', 0, dir, x, y, 12.4*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    var w = 52, h = 38;
    blockShadow(c, w, dir); block(c, w, h, '#1d4fa6', dir);
    c.fillStyle = '#12356f'; C.rrect(c, -18, -26, 36, 26, 3); c.fill();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 10px "Poppins Text", sans-serif'; c.fillText('MÉTRO', 0, -32);
    c.restore();
  }
  function drawMural(c, x, y, s, hue, dir){
    if(spr(c, 'mural', hue % 6, dir, x, y, 11.2*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    var w = 56, h = 44;
    blockShadow(c, w, dir); block(c, w, h, '#5b6673', dir);
    var pal = ['#ff6b1a','#ffd34d','#36b44a','#2f6fe0','#ee5fae'];
    for(var i = 0; i < 5; i++){
      c.fillStyle = pal[(i + hue) % pal.length];
      c.beginPath();
      c.arc(-w/2 + 10 + i*9.5, -h + 16 + (i % 2)*11, 7.5 - (i % 3), 0, Math.PI*2); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-w/2 + 4, -12, w - 8, 3);
    c.restore();
  }
  function drawPark(c, x, y, s, hue){
    c.save(); c.translate(x, y);
    var sp = C.season();
    c.fillStyle = sp.grass;
    c.beginPath(); c.ellipse(0, 0, 66, 42, 0, 0, Math.PI*2); c.fill();
    c.lineWidth = 4; c.strokeStyle = sp.vergeShade;
    c.beginPath(); c.ellipse(0, 0, 66, 42, 0, 0, Math.PI*2); c.stroke();
    if(hue % 2 && sp.id === 'winter'){
      c.fillStyle = '#cfe9f7';
      c.beginPath(); c.ellipse(4, 4, 36, 20, 0, 0, Math.PI*2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(4, 4, 24, 11, 0, .4, Math.PI*1.4); c.stroke();
      drawPine(c, -44, -8, .62);
    } else {
      drawPine(c, -30, 6, .7); drawPine(c, 26, -10, .85); drawPine(c, 38, 16, .6);
    }
    c.restore();
  }
  function drawPine(c, x, y, s){
    if(spr(c, 'pine', 0, 1, x, y, 12.5*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(15,22,34,.15)';
    c.beginPath(); c.ellipse(2, 4, 19, 6.5, 0, 0, Math.PI*2); c.fill();
    var sn3 = C.season();
    c.fillStyle = '#6a4a30'; c.fillRect(-2.5, -8, 5, 10);
    var g = sn3.pine, i;
    for(i = 0; i < 3; i++){
      var w2 = 30 - i*7, yy = -6 - i*13;
      c.fillStyle = g[i];
      C.poly(c, [[-w2/2, yy], [w2/2, yy], [0, yy - 17]]); c.fill();
      if(sn3.pineSnow){
        c.fillStyle = '#f8fcff';
        C.poly(c, [[-w2/2, yy], [-w2/2 + 6, yy], [0, yy - 8], [-2, yy - 10]]); c.fill();
      }
    }
    c.restore();
  }
  function drawTree(c, x, y, s){
    if(spr(c, 'tree', 0, 1, x, y, 10.5*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(15,22,34,.14)';
    c.beginPath(); c.ellipse(0, 3, 16, 6, 0, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#7a5a3c'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22);
    c.moveTo(0, -12); c.lineTo(-9, -24); c.moveTo(0, -15); c.lineTo(9, -26);
    c.moveTo(0, -22); c.lineTo(-5, -32); c.stroke();
    var sn4 = C.season();
    if(sn4.leaves){
      c.fillStyle = sn4.leaves;
      [[0,-26,13],[-10,-20,9],[10,-21,9],[-4,-33,8],[6,-32,7]].forEach(function(p){
        c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI*2); c.fill();
      });
      if(sn4.blossom){
        c.fillStyle = sn4.blossom;
        [[-7,-28],[5,-24],[0,-35],[9,-30]].forEach(function(p){
          c.beginPath(); c.arc(p[0], p[1], 3, 0, Math.PI*2); c.fill();
        });
      }
    } else {
      c.fillStyle = '#f8fcff';
      [[0,-22],[-9,-24],[9,-26],[-5,-32]].forEach(function(p){
        c.beginPath(); c.arc(p[0], p[1], 3.2, 0, Math.PI*2); c.fill();
      });
    }
    c.restore();
  }
  function drawLamp(c, x, y, s){
    if(spr(c, 'lamp', 0, 1, x, y, 9*s)) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(15,22,34,.14)';
    c.beginPath(); c.ellipse(0, 2, 9, 4, 0, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#3c4654'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34); c.stroke();
    c.fillStyle = '#ffd98a';
    c.beginPath(); c.arc(0, -37, 4.5, 0, Math.PI*2); c.fill();
    c.fillStyle = 'rgba(255,217,138,.22)';
    c.beginPath(); c.arc(0, -37, 10, 0, Math.PI*2); c.fill();
    c.restore();
  }

  function drawCar34(c, x, y, s, ci, dir){
    if(spr(c, 'car', ci % 9, dir, x, y + 4*s, 14.5*s)) return;
    var col = C.COLORS[ci % C.COLORS.length];
    c.save(); c.translate(x, y); c.scale(dir*s, s);
    c.fillStyle = 'rgba(15,22,34,.2)';
    c.beginPath(); c.ellipse(0, 7, 28, 6, 0, 0, Math.PI*2); c.fill();
    c.fillStyle = col.d;
    C.rrect(c, -26, -14, 52, 18, 7); c.fill();
    c.fillStyle = col.c;
    C.rrect(c, -26, -17, 52, 18, 7); c.fill();
    C.rrect(c, -15, -28, 30, 15, 6); c.fill();
    c.fillStyle = '#26384f';
    C.rrect(c, -11, -25, 11, 10, 3); c.fill();
    C.rrect(c, 2, -25, 10, 10, 3); c.fill();
    c.save(); C.rrect(c, -26, -17, 52, 18, 7); c.clip();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-26, -17, 52, 5);
    c.restore();
    c.fillStyle = '#ffe9a8';
    C.rrect(c, 22, -14, 4, 5, 2); c.fill();
    [[-14, 2],[14, 2]].forEach(function(w){
      c.fillStyle = '#2b3342';
      c.beginPath(); c.arc(w[0], w[1], 6.5, 0, Math.PI*2); c.fill();
      c.fillStyle = '#8d99a8';
      c.beginPath(); c.arc(w[0], w[1], 2.8, 0, Math.PI*2); c.fill();
    });
    c.restore();
  }
  var HALFW = {house:34, shop:30, mural:28, metro:26, pine:27, tree:28, lamp:6, cone:7, bench:12, tent:30, stand:28, lights:22, deco:25};


  function spr(c, kind, hue, dir, x, y, ppm){
    var K = window.Kit3D;
    if(!K || !K.available()) return false;
    var sp = K.sprite(kind, hue, dir);
    if(!sp) return false;
    K.drawSprite(c, sp, x, y, ppm);
    return true;
  }




  var PK = {}, PK_OK = false;
  (function(){
    var names = ['map_triplex', 'map_stonehouse', 'map_shop', 'map_tree', 'map_pine', 'map_lamp', 'map_boat', 'map_bridge',
                 'map_pond', 'map_island', 'map_tent', 'map_stand', 'map_lights', 'map_rink', 'map_snowman', 'map_bush',
                 'map_tree_spring', 'map_tree_fall', 'map_tree_winter', 'map_pine_snow', 'map_bush_fall', 'map_pumpkins'], left = names.length;
    names.forEach(function(n){
      try {
        var im = new Image();
        im.onload = function(){ PK[n] = im; if(--left === 0) PK_OK = true; };
        im.onerror = function(){ left = -1; };
        im.src = 'assets/ui/' + n + '.webp';
      } catch(e){ left = -1; }
    });
  })();
  var PK_H = {map_triplex:88, map_stonehouse:74, map_shop:70, map_tree:76, map_tree_spring:76, map_tree_fall:76, map_tree_winter:74,
              map_pine:78, map_pine_snow:78, map_lamp:48, map_boat:44, map_bridge:50,
              map_tent:70, map_stand:60, map_lights:54, map_snowman:56, map_bush:40, map_bush_fall:40, map_pumpkins:36};

  var PK_BASE = /^map_(tree|pine|bush|snowman|pumpkins)/;


  function seasonProp(kind, k){
    var sid = C.season().id;
    if(kind === 'tree') return sid === 'spring' ? 'map_tree_spring' : sid === 'fall' ? 'map_tree_fall'
                             : sid === 'winter' ? (k % 2 ? 'map_pine_snow' : 'map_tree_winter') : 'map_tree';
    if(kind === 'pine') return sid === 'winter' ? 'map_pine_snow' : 'map_pine';
    if(kind === 'deco') return sid === 'winter' ? ['map_snowman', 'map_tree_winter', 'map_pine_snow'][k % 3]
                             : sid === 'fall' ? (k % 2 ? 'map_pumpkins' : 'map_bush_fall') : 'map_bush';
    return 'map_' + kind;
  }
  function drawPropW(c, name, x, y, w){
    var im = PK[name]; if(!im) return;
    var h = im.height*w/im.width;
    c.drawImage(im, x - w/2, y - h, w, h);
  }



  var SH_SOFT = null, SH_CORE = null, SH_STEP = -1;
  function shadowBlob(a0, a1){
    var cv2 = document.createElement('canvas'), col = C.shadeRGB(C.shadeStep()); cv2.width = cv2.height = 64;
    var x2 = cv2.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + col + ',' + a0 + ')'); gr.addColorStop(.35, 'rgba(' + col + ',' + (a0*.42 + a1*.58).toFixed(3) + ')'); gr.addColorStop(.6, 'rgba(' + col + ',' + (a1*.72).toFixed(3) + ')'); gr.addColorStop(.82, 'rgba(' + col + ',' + (a1*.22).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
    return cv2;
  }
  function shReady(){ var q = C.shadeStep(); if(!SH_SOFT || SH_STEP !== q){ SH_STEP = q; SH_SOFT = shadowBlob(.46, .24); SH_CORE = shadowBlob(.7, .38); } }
  function groundShadow(c, x, y, w){
    shReady(); var ga = c.globalAlpha; c.globalAlpha = ga*shadowDay();
    c.drawImage(SH_SOFT, x - w*0.82, y - w*0.22, w*1.24, w*0.44);
    c.drawImage(SH_CORE, x - w*0.37, y - w*0.075, w*0.72, w*0.17);
    c.globalAlpha = ga;
  }


  function baseShadow(c, x, yb, w){
    shReady(); var ga = c.globalAlpha; c.globalAlpha = ga*shadowDay();
    c.drawImage(SH_SOFT, x - w*0.83, yb - w*0.3, w*1.2, w*0.48);
    c.drawImage(SH_CORE, x - w*0.6, yb - w*0.27, w*1.02, w*0.36);
    c.globalAlpha = ga;
  }
  function drawProp(c, name, x, y, s, flip){
    var im = PK[name]; if(!im) return;
    var h = PK_H[name]*s, w = im.width*h/im.height, based = PK_BASE.test(name);
    if(based){ baseShadow(c, x, y + 6, w*0.92); flip = false; }
    else if(!/^map_lights/.test(name)) groundShadow(c, x, y + 4, w*0.92);
    c.save(); c.translate(x, y + 6); if(flip) c.scale(-1, 1);
    c.drawImage(im, -w/2, -h, w, h);
    c.restore();
  }
  function drawScenery(c){
    if(!map.scenery) buildScenery();
    var W = G.W, i, it, y, x, dir;
    for(i = 0; i < map.scenery.length; i++){
      it = map.scenery[i];
      if(it.kind !== 'park') continue;
      y = it.y + map.scroll;
      if(y < -120 || y > G.H + 120) continue;
      if(PK_OK) drawPropW(c, C.season().id === 'winter' ? 'map_rink' : 'map_island', it.side ? W - 70 : 70, y + 30, 104*it.s);
      else drawPark(c, it.side ? W - 74 : 74, y, it.s, it.hue);
    }
    for(i = map.scenery.length - 1; i >= 0; i--){
      it = map.scenery[i];
      if(it.kind === 'park') continue;
      y = it.y + map.scroll;
      if(y < -110 || y > G.H + 110) continue;
      if(it.dx != null){ x = it.dx; dir = it.abs ? (x > W/2 ? -1 : 1) : (it.side ? -1 : 1); }
      else if(it.abs){ x = it.x; dir = x > W/2 ? -1 : 1; }
      else {
        dir = it.side ? -1 : 1;
        x = it.side ? W - it.x : it.x;
        var px = pathXAt(it.y), hw = (HALFW[it.kind] || 12)*it.s;
        if(it.kind === 'car') x = px + (it.side ? 52 : -52);
        else if(!it.side) x = Math.min(x, px - 34 - hw);
        else x = Math.max(x, px + 34 + hw);
      }

      var viaProp = PK_OK && /^(house|shop|tree|pine|lamp|tent|stand|lights|deco)$/.test(it.kind);
      if(!viaProp && it.kind !== 'lights') groundShadow(c, x, y + 4, 2*(HALFW[it.kind] || (it.kind === 'car' ? 22 : 12))*it.s*0.9);
      if(PK_OK && (it.kind === 'tent' || it.kind === 'stand' || it.kind === 'lights' || it.kind === 'deco')){
        drawProp(c, seasonProp(it.kind, it.hue || i), x, y, it.s, dir < 0);
        continue;
      }
      if(it.kind === 'tent' || it.kind === 'stand'){ drawShop(c, x, y, it.s*0.74, it.hue, dir); continue; }
      if(it.kind === 'lights' || it.kind === 'deco'){ drawLamp(c, x, y, it.s); continue; }
      if(PK_OK && (it.kind === 'house' || it.kind === 'shop' || it.kind === 'tree' || it.kind === 'pine' || it.kind === 'lamp')){
        var pn = it.kind === 'house' ? (it.hue % 2 ? 'map_triplex' : 'map_stonehouse') : it.kind === 'shop' ? 'map_shop' : seasonProp(it.kind, it.hue || i);
        drawProp(c, pn, x, y, it.s, dir < 0);
        continue;
      }
      if(it.kind === 'house') drawHouse(c, x, y, it.s*0.72, it.hue, dir);
      else if(it.kind === 'shop') drawShop(c, x, y, it.s*0.74, it.hue, dir);
      else if(it.kind === 'mural') drawMural(c, x, y, it.s*0.76, it.hue, dir);
      else if(it.kind === 'metro') drawMetro(c, x, y, it.s*0.76, dir);
      else if(it.kind === 'pine') drawPine(c, x, y, it.s);
      else if(it.kind === 'tree') drawTree(c, x, y, it.s);
      else if(it.kind === 'lamp') drawLamp(c, x, y, it.s);
      else if(it.kind === 'car') drawCar34(c, x, y, it.s*0.62, it.col, dir);
      else if(it.kind === 'bench') spr(c, 'bench', it.hue % 3, dir, x, y, 15*it.s);
      else if(!spr(c, 'cone', 0, 1, x, y, 18*it.s)) C.drawCone(c, x, y, 26*it.s, 0);
    }
  }

  function drawSnowbanks(c){
    return;
    var sn = C.season(), q = map.curve, i, side;
    if(!sn.banks || !q) return;
    for(i = 2; i < q.length - 2; i += 3){
      var y = q[i].y + map.scroll;
      if(y < -60 || y > G.H + 60) continue;
      if(onWater(q[i].x, q[i].y)) continue;
      var dx = q[i + 1].x - q[i - 1].x, dy = q[i + 1].y - q[i - 1].y, L = Math.hypot(dx, dy) || 1;
      var nx = -dy/L, ny = dx/L;
      for(side = -1; side <= 1; side += 2){
        var r = 9 + ((i*5) % 5);
        var cx = q[i].x + nx*side*31, cy = y + ny*side*31;
        c.fillStyle = sn.vergeShade;
        c.beginPath(); c.ellipse(cx, cy + 2.5, r, r*0.62, 0, 0, TAU); c.fill();
        c.fillStyle = sn.verge;
        c.beginPath(); c.ellipse(cx, cy, r, r*0.6, 0, 0, TAU); c.fill();
      }
    }
  }
  function onWater(x, y){
    var f = map.feat, k, j;
    if(!f) return false;
    for(k = 0; k < f.rivers.length; k++) if(Math.abs(y - f.rivers[k].y) < f.rivers[k].h + 4) return true;
    for(k = 0; k < f.waters.length; k++){
      var wq = f.waters[k];
      if(y >= wq.bot || y <= wq.top) continue;
      for(j = 0; j < wq.isles.length; j++){
        var e = wq.isles[j], u = (x - e.x)/e.rx, v = (y - e.y)/e.ry;
        if(u*u + v*v < 1) return false;
      }
      return true;
    }
    return false;
  }

  function waterCols(){
    return C.season().id === 'winter' ? {w:'#cfe6f3', d:'#b4d6ea', hi:'rgba(255,255,255,.85)'}
                                      : {w:'#86c9e6', d:'#66b2d6', hi:'rgba(255,255,255,.6)'};
  }
  function zoneGround(kind, sn){
    if(kind === 'river') return mixHex(sn.ground, sn.grass, 0.35);
    if(kind === 'park') return sn.grass;
    if(kind === 'festival') return mixHex(sn.ground, '#f2cfe0', 0.42);
    return sn.ground;
  }






  var GTILE = {pave:[190, 76], river:[150, 150], park:[150, 150], plaza:[96, 66.8], water:[200, 112.5], snow:[220, 123.75], road:[120, 67.5]};
  var GIMG = {}, GPAT = {};
  function groundImg(name){
    if(GIMG[name] !== undefined) return GIMG[name];
    GIMG[name] = null;
    try { var im = new Image(); im.onload = function(){ GIMG[name] = im; GPAT = {}; }; im.src = 'assets/ui/g_' + name + '.webp'; } catch(e){}
    return null;
  }
  function rgbOf(col){
    if(col.charAt(0) === '#'){ var v = parseInt(col.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
    var m = col.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
  }




  var ISO = [40, 0.42];
  function groundLook(kind, sn){
    var wc = waterCols();
    if(kind === 'islands') return sn.id === 'winter' ? {t:'water', base:wc.w, keep:0.15, k:0.35, sq:0.7} : {t:'water', base:wc.w, keep:0.45, k:0.56, sq:0.7};
    if(sn.id === 'winter') return {t:'snow', base:zoneGround(kind, sn), keep:0.3, k:0.5, sq:0.7};
    if(kind === 'city') return {t:'pave', base:zoneGround(kind, sn), keep:0.85, k:0.8, iso:ISO};
    if(kind === 'festival') return {t:'plaza', base:zoneGround(kind, sn), keep:0.8, k:0.78, iso:ISO};
    if(kind === 'park') return {t:'park', base:zoneGround(kind, sn), keep:0.45, k:0.72};
    return {t:'river', base:zoneGround(kind, sn), keep:0.42, k:0.72};
  }


  var WOOD = {};
  function woodDeck(c){
    var im = C.uiImg('rk_plank'), sc = k*dpr, key = sc.toFixed(3);
    if(!im) return null;
    if(WOOD[key] !== undefined) return WOOD[key];
    WOOD[key] = null;
    try {
      var TW = 150, PH = 10, N = 5, cw = Math.max(8, Math.round(TW*sc)), ch = Math.max(8, Math.round(PH*N*sc));
      var cv2 = document.createElement('canvas'); cv2.width = cw; cv2.height = ch;
      var x2 = cv2.getContext('2d'); x2.imageSmoothingQuality = 'high';
      x2.fillStyle = '#5b3a22'; x2.fillRect(0, 0, cw, ch);
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, OFF = [0.05, 0.42, 0.2, 0.6, 0.3];
      for(var i = 0; i < N; i++){
        var y0 = Math.round(i*PH*sc), y1 = Math.round((i + 1)*PH*sc) - Math.max(1, Math.round(sc*0.9));
        x2.drawImage(im, iw*OFF[i], ih*0.12, iw*0.38, ih*0.76, 0, y0, cw, y1 - y0);
        x2.fillStyle = i % 2 ? 'rgba(60,30,10,.10)' : 'rgba(255,240,220,.08)'; x2.fillRect(0, y0, cw, y1 - y0);
        x2.fillStyle = 'rgba(255,245,230,.25)'; x2.fillRect(0, y0, cw, Math.max(1, Math.round(sc*0.8)));
      }
      var pat = c.createPattern(cv2, 'repeat');
      if(pat && pat.setTransform && typeof DOMMatrix === 'function') pat.setTransform(new DOMMatrix().scale(TW/cw, PH*N/ch));
      WOOD[key] = pat;
    } catch(e){}
    return WOOD[key];
  }
  function groundPattern(c, look){
    var im = groundImg(look.t);
    if(!im) return null;
    var sc = k*dpr*(look.iso ? 1.45 : 1), key = look.t + '|' + look.base + '|' + look.keep + '|' + look.k + '|' + (look.iso ? 'iso' : look.sq || 1) + '|' + sc.toFixed(3);
    if(GPAT[key] !== undefined) return GPAT[key];
    GPAT[key] = null;
    try {
      var U = GTILE[look.t], cw = Math.max(8, Math.round(U[0]*sc)), ch = Math.max(8, Math.round(U[1]*sc));
      var cv2 = document.createElement('canvas'); cv2.width = cw; cv2.height = ch;
      var x2 = cv2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(im, 0, 0, cw, ch);
      var id = x2.getImageData(0, 0, cw, ch), d = id.data, n = d.length, M = [0, 0, 0], q;
      for(q = 0; q < n; q += 4){ M[0] += d[q]; M[1] += d[q + 1]; M[2] += d[q + 2]; }
      M = M.map(function(v){ return v/(n/4); });
      var B = rgbOf(look.base), T = [0, 1, 2].map(function(j){ return B[j]*(1 - look.keep) + M[j]*look.keep; });
      for(q = 0; q < n; q += 4){
        d[q]     = T[0] + (d[q]     - M[0])*look.k;
        d[q + 1] = T[1] + (d[q + 1] - M[1])*look.k;
        d[q + 2] = T[2] + (d[q + 2] - M[2])*look.k;
      }
      x2.putImageData(id, 0, 0);
      var pat = c.createPattern(cv2, 'repeat');
      if(pat && pat.setTransform && typeof DOMMatrix === 'function'){
        var Mx = new DOMMatrix();
        if(look.iso) Mx = Mx.scale(1, look.iso[1]).rotate(look.iso[0]);
        else if(look.sq) Mx = Mx.scale(1, look.sq);
        pat.setTransform(Mx.scale(U[0]/cw, U[1]/ch));
      }
      else if(pat){ var cv3 = document.createElement('canvas'); cv3.width = Math.round(U[0]); cv3.height = Math.round(U[1]);
        cv3.getContext('2d').drawImage(cv2, 0, 0, cv3.width, cv3.height); pat = c.createPattern(cv3, 'repeat'); }
      GPAT[key] = pat;
    } catch(e){ GPAT[key] = null; }
    return GPAT[key];
  }


  var SEAM = 44, SEAMS = {};
  function seamPic(pic, name, odd){
    var k = name + (odd ? 1 : 0) + '_' + Math.round(G.W), v = SEAMS[k]; if(v) return v;
    var W = Math.min(pic.width, Math.round(G.W*3.5)), u = W/G.W, H = Math.round(SEAM*u), sh = Math.round(SEAM*pic.width/G.W), i; v = document.createElement('canvas'); v.width = W; v.height = H*2;
    var x = v.getContext('2d');
    for(i = 0; i < 2; i++){
      var t = document.createElement('canvas'), q = t.getContext('2d'), g; t.width = W; t.height = H; q.save();
      if((i === 0) === !!odd){ q.translate(0, H); q.scale(1, -1); } else { q.translate(W, H); q.scale(-1, -1); }
      q.drawImage(pic, 0, i ? pic.height - sh - 3 : 3, pic.width, sh, 0, 0, W, H); q.restore();
      g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(i ? 1 : 0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.17)'); g.addColorStop(i ? 0 : 1, 'rgba(0,0,0,.5)');
      q.globalCompositeOperation = 'destination-in'; q.fillStyle = g; q.fillRect(0, 0, W, H); x.drawImage(t, 0, i*H);
    }
    return (SEAMS[k] = v);
  }
  function drawGrounds(c, top, bot){
    var sn = C.season(), zs = map.zones, f = map.feat, z, k, wc = waterCols();
    if(!map.zoneD){
      map.zoneD = zs.map(function(zn, zi2){
        return bandPath(zn.top, zn.bot, zi2 < zs.length - 1 ? zi2 : null, zi2 > 0 ? zi2 - 1 : null);
      });
    }
    map.chTiles = []; var missing = false;
    for(var ci = 0; ci*5 < zs.length; ci++){
      var zA = zs[ci*5], zB = zs[Math.min(zs.length - 1, ci*5 + 4)], cbot = zA.bot, ctop = zB.top;
      if(ctop > bot + 20 || cbot < top - 20) continue;
      var CP = chPic(ci*5), pic = C.uiImg(CP.img);
      if(!pic){ missing = true; continue; }
      c.save();
      if(typeof Path2D === 'function'){ var clipD = new Path2D(); for(var zz = ci*5; zz <= Math.min(zs.length - 1, ci*5 + 4); zz++) if(map.zoneD[zz]) clipD.addPath(map.zoneD[zz]); c.clip(clipD); }
      var th = G.W*pic.height/pic.width, seams = [];
      for(var tt = ci ? -1 : 0, ty = ci ? cbot + th : cbot; ty > ctop - th; tt++, ty -= th){
        if(ty - th > bot + 10 || ty < top - 10) continue;
        if(tt % 2){ c.save(); c.translate(G.W, 0); c.scale(-1, 1); c.drawImage(pic, 0, pic.width/300, pic.width, pic.height - pic.width/150, 0, ty - th, G.W, th + 1); c.restore(); }
        else c.drawImage(pic, 0, pic.width/300, pic.width, pic.height - pic.width/150, 0, ty - th, G.W, th + 1);
        if(tt >= 1) seams.push([ty, tt % 2]);
        if(tt >= 0 && ty > ctop + 40) map.chTiles.push({ci:ci, ty:ty, th:th, flip:tt % 2, clip:typeof clipD !== 'undefined' ? clipD : null});
      }
      seams.forEach(function(q){ if(q[0] > top - 60 && q[0] < bot + 60) c.drawImage(seamPic(pic, CP.img, q[1]), 0, q[0] + 1 - SEAM, G.W, SEAM*2); });
      c.restore();
      map.picDrawn = map.picDrawn || {}; map.picDrawn[ci] = 1;
    }
    for(z = 0; z < zs.length; z++){
      var zn = zs[z];
      if(zn.top > bot + 20 || zn.bot < top - 20) continue;
      if(!map.zoneD[z]) continue;
      if(C.uiImg(chPic(z).img)) continue;
      var zk = zoneDef(z).kind, gpat = groundPattern(c, groundLook(zk, sn));
      c.fillStyle = gpat || (zk === 'islands' ? wc.w : zoneGround(zk, sn));
      c.fill(map.zoneD[z]);
      if(!gpat && (zk === 'city' || zk === 'festival')){
        c.fillStyle = zk === 'festival' ? 'rgba(196,106,208,.07)' : 'rgba(120,96,70,.06)';
        for(k = 0; k < 14; k++){
          var py = zn.bot - 40 - ((k*157) % Math.max(60, zn.bot - zn.top - 60)), px2 = (k*97) % G.W;
          if(py < top - 30 || py > bot + 30) continue;
          C.rrect(c, px2 - 26, py - 9, 52, 18, 7); c.fill();
        }
      }
    }


    map.oldLand = missing; if(!f || !missing) return;

    f.rivers.forEach(function(rv){
      if(!rv.D || rv.y < top - 80 || rv.y > bot + 80) return;
      c.save();
      c.translate(0, 5); c.fillStyle = 'rgba(70,80,60,.18)'; c.fill(rv.D);
      c.translate(0, -5); c.fillStyle = groundPattern(c, groundLook('islands', sn)) || wc.w; c.fill(rv.D);
      c.clip(rv.D);
      c.strokeStyle = wc.hi; c.lineWidth = 2; c.lineCap = 'round';
      for(var k3 = 0; k3 < 9; k3++){
        var rx = ((k3*71 + map.time*(k3 % 2 ? 9 : -7)) % (G.W + 60) + G.W + 60) % (G.W + 60) - 30;
        var ryy = rv.y - 18 + (k3*13) % 36;
        c.beginPath(); c.moveTo(rx - 9, ryy); c.quadraticCurveTo(rx, ryy - 3, rx + 9, ryy); c.stroke();
      }
      c.restore();


    });

    var sand = sn.id === 'winter' ? '#f4f8fc' : '#f2deb0', cliff = sn.id === 'winter' ? '#c9d8e6' : '#d2ad74';
    f.waters.forEach(function(wq){
      if(wq.top > bot + 40 || wq.bot < top - 40) return;
      c.save();
      if(map.zoneD[wq.zone]) c.clip(map.zoneD[wq.zone]);
      c.strokeStyle = wc.hi; c.lineWidth = 2; c.lineCap = 'round';
      for(var k4 = 0; k4 < 26; k4++){
        var wy = wq.bot - 30 - ((k4*83) % Math.max(60, wq.bot - wq.top - 40)), wx = ((k4*131 + map.time*6*(k4 % 2 ? 1 : -1)) % (G.W + 40) + G.W + 40) % (G.W + 40) - 20;
        if(wy < top - 20 || wy > bot + 20) continue;
        c.beginPath(); c.moveTo(wx - 8, wy); c.quadraticCurveTo(wx, wy - 3, wx + 8, wy); c.stroke();
      }
      c.restore();
      wq.isles.forEach(function(e){
        if(e.y + e.ry < top - 20 || e.y - e.ry > bot + 30) return;
        if(false && e.small && PK_OK && sn.id !== 'winter'){ drawPropW(c, 'map_island', e.x, e.y + e.ry*1.25, e.rx*2.6); return; }
        c.fillStyle = 'rgba(40,90,110,.18)'; c.beginPath(); c.ellipse(e.x, e.y + 9, e.rx + 4, e.ry + 3, 0, 0, TAU); c.fill();
        c.fillStyle = cliff; c.beginPath(); c.ellipse(e.x, e.y + 5, e.rx, e.ry, 0, 0, TAU); c.fill();
        c.fillStyle = sand; c.beginPath(); c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, TAU); c.fill();
        c.fillStyle = sn.grass; c.beginPath(); c.ellipse(e.x, e.y - 3, e.rx - 9, e.ry - 8, 0, 0, TAU); c.fill();
      });
    });

    f.ponds.forEach(function(p){
      if(p.y < top - 60 || p.y > bot + 60) return;
      if(PK_OK){ drawPropW(c, sn.id === 'winter' ? 'map_rink' : 'map_pond', p.x, p.y + p.ry*1.15, p.rx*2.5); return; }
      c.fillStyle = sn.vergeShade; c.beginPath(); c.ellipse(p.x, p.y + 3, p.rx + 6, p.ry + 5, 0, 0, TAU); c.fill();
      c.fillStyle = wc.w; c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); c.fill();
      c.fillStyle = wc.hi; c.beginPath(); c.ellipse(p.x - p.rx*0.3, p.y - p.ry*0.35, p.rx*0.35, p.ry*0.18, 0, 0, TAU); c.fill();
      if(sn.id !== 'winter'){
        c.fillStyle = '#5fae5a';
        [[0.35, 0.2], [-0.15, 0.35], [0.5, -0.25]].forEach(function(q){
          c.beginPath(); c.arc(p.x + q[0]*p.rx, p.y + q[1]*p.ry, 5, 0.3, TAU - 0.3); c.lineTo(p.x + q[0]*p.rx, p.y + q[1]*p.ry); c.fill();
        });
      }
    });

    var CONF = ['#ff7b8a', '#ffd34d', '#6fd08c', '#6aa8ff', '#c98bff'];
    f.dots.forEach(function(dd){
      if(dd.y < top - 10 || dd.y > bot + 10) return;
      if(dd.z === 2){
        c.strokeStyle = 'rgba(40,90,40,.22)'; c.lineWidth = 1.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(dd.x - 4, dd.y - 5); c.lineTo(dd.x - 1, dd.y); c.lineTo(dd.x + 2, dd.y - 6); c.moveTo(dd.x - 1, dd.y); c.lineTo(dd.x + 5, dd.y - 3); c.stroke();
        if(dd.r < .3 && (sn.blossom || sn.id === 'summer')){ c.fillStyle = sn.blossom || '#ffe066'; c.beginPath(); c.arc(dd.x + 4, dd.y - 7, 2.4, 0, TAU); c.fill(); }
      } else {
        c.fillStyle = CONF[dd.c]; c.save(); c.translate(dd.x, dd.y); c.rotate(dd.r*6); c.fillRect(-3, -1.5, 6, 3); c.restore();
      }
    });
  }
  function drawBoat(c, b, ry){
    var span = G.W + 90, x = ((b.o + map.time*b.v) % span + span) % span - 45, y = ry + (b.hue ? 12 : -10);
    var dir = b.v > 0 ? 1 : -1;
    if(PK_OK){ drawProp(c, 'map_boat', x, y + 8 + Math.sin(map.time*2 + b.o)*1.2, 1, dir < 0); return; }
    c.save(); c.translate(x, y + Math.sin(map.time*2 + b.o)*1.2); c.scale(dir, 1);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-16, 5, 10, 2, 0, 0, TAU); c.fill();
    c.fillStyle = b.hue ? '#e8613c' : '#3a6fb0';
    c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(9, 7); c.lineTo(-10, 7); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1, -2); c.lineTo(1, -24); c.lineTo(13, -3); c.closePath(); c.fill();
    c.fillStyle = '#ffe6c4'; c.beginPath(); c.moveTo(-1, -3); c.lineTo(-1, -20); c.lineTo(-11, -3); c.closePath(); c.fill();
    c.restore();
  }


  var visPath = {key:'', D:null};
  function pathInView(){
    var top = -map.scroll - 120, bot = G.H - map.scroll + 120, key = Math.round(top/40) + ':' + (map.curve ? map.curve.length : 0);
    if(visPath.key === key && visPath.D && visPath.cv === map.curve) return visPath.D;
    visPath.cv = map.curve;
    var cv = map.curve, D = new Path2D(), on = false, i;
    for(i = 0; i < cv.length; i++){
      var q = cv[i], inside = q.y >= top - 80 && q.y <= bot + 80;
      if(!inside){ if(on && q.y < top - 80) break; continue; }
      if(!on){ if(i) D.moveTo(cv[i - 1].x, cv[i - 1].y), D.lineTo(q.x, q.y); else D.moveTo(q.x, q.y); on = true; }
      else D.lineTo(q.x, q.y);
    }
    if(on && i < cv.length) D.lineTo(cv[i].x, cv[i].y);


    var E = new Path2D(), M = new Path2D(), M2 = new Path2D();
    [-1, 1].forEach(function(sd){
      var pts = [], run = 0, last = null;
      for(var j = 0; j < cv.length; j++){ var a = cv[j]; if(a.y < top - 90) break; if(a.y > bot + 90) continue;
        var p0 = cv[Math.max(0, j - 1)], p1 = cv[Math.min(cv.length - 1, j + 1)], dx = p1.x - p0.x, dy = p1.y - p0.y, L = Math.sqrt(dx*dx + dy*dy) || 1;
        var o = sd*(21 + 0.8*Math.sin(j*0.71 + sd*2) + 0.55*Math.sin(j*1.9 + sd*5)); pts.push([a.x - dy/L*o, a.y + dx/L*o, dx/L, dy/L, j]); }
      pts.forEach(function(q, m){ if(!m) E.moveTo(q[0], q[1]); else { var pr = pts[m - 1]; E.quadraticCurveTo(pr[0], pr[1], (pr[0] + q[0])/2, (pr[1] + q[1])/2); }
        if(m && (q[4]*7 + (sd > 0 ? 3 : 0)) % 11 < 2){ var nx = -q[3], ny = q[2], s = 1.9, sl = 0.9; M.moveTo(q[0] - nx*s - q[2]*sl, q[1] - ny*s - q[3]*sl); M.quadraticCurveTo(q[0] + q[2]*0.8, q[1] + q[3]*0.8, q[0] + nx*s + q[2]*sl, q[1] + ny*s + q[3]*sl);
          M2.moveTo(q[0] - nx*s - q[2]*(sl - 1.7), q[1] - ny*s - q[3]*(sl - 1.7)); M2.quadraticCurveTo(q[0] + q[2]*2.5, q[1] + q[3]*2.5, q[0] + nx*s + q[2]*(sl + 1.7), q[1] + ny*s + q[3]*(sl + 1.7)); } });
    });
    visPath.E = E; visPath.M = M; visPath.M2 = M2;
    visPath.key = key; visPath.D = D;
    return D;
  }


  function drawRoadRolls(c, winter){
    var E = visPath.E, Q = winter ? ['#93a8c2', '#d3dfec', '#e6eef7', '#ffffff', 'rgba(104,130,164,.3)', '#b7c7da'] : ['#a0733f', '#dcb176', '#ebc88f', '#fff3d6', 'rgba(140,96,48,.34)', '#c69558'];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.translate(1.4, 3); c.strokeStyle = 'rgba(52,38,24,.11)'; c.lineWidth = 11; c.stroke(E); c.lineWidth = 8.4; c.stroke(E); c.translate(-1.4, -3);
    c.translate(0.7, 1.2); c.strokeStyle = Q[0]; c.lineWidth = 8; c.stroke(E); c.translate(-0.7, -1.2);
    c.translate(0.2, 0.4); c.strokeStyle = Q[5]; c.lineWidth = 7.8; c.stroke(E); c.translate(-0.2, -0.4);
    c.translate(-0.2, -0.3); c.strokeStyle = Q[1]; c.lineWidth = 6.6; c.stroke(E); c.translate(0.2, 0.3);
    c.translate(-0.6, -0.9); c.strokeStyle = Q[2]; c.lineWidth = 4.4; c.stroke(E); c.translate(0.6, 0.9);
    var gp = C.grainPattern && C.grainPattern(c); if(gp){ c.globalAlpha = 0.55; c.strokeStyle = gp; c.lineWidth = 8; c.stroke(E); c.globalAlpha = 1; }
    c.strokeStyle = Q[4]; c.lineWidth = 1.5; c.stroke(visPath.M);
    c.globalAlpha = 0.34; c.strokeStyle = Q[3]; c.lineWidth = 1.2; c.stroke(visPath.M2);
    c.translate(-1.3, -1.9); c.globalAlpha = 0.3; c.lineWidth = 2.6; c.stroke(E); c.globalAlpha = 0.6; c.lineWidth = 1.1; c.stroke(E);
    c.restore();
  }
  function drawPath(c){
    var P = map.pathD && typeof Path2D === 'function' && map.curve ? pathInView() : map.pathD, f = map.feat;
    if(!P) return;
    var winter = mapSeason() === 'winter';
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.translate(0, 5); c.strokeStyle = 'rgba(60,46,30,.16)'; c.lineWidth = 52; c.stroke(P);
    c.translate(0, -5);
    var edged = !!(visPath.E && P === visPath.D);
    if(!edged){ c.strokeStyle = winter ? '#c4cfdb' : '#dcbc8c'; c.lineWidth = 48; c.stroke(P); }
    c.strokeStyle = winter ? '#fbfdff' : '#fdf0dc'; c.lineWidth = edged ? 42 : 38; c.stroke(P);
    var rp = groundPattern(c, {t:'road', base:winter ? '#f4f8fc' : '#f6e8cf', keep:0, k:0.85, sq:0.8});
    if(rp){ c.strokeStyle = rp; c.lineWidth = edged ? 42 : 38; c.stroke(P); }
    c.strokeStyle = winter ? 'rgba(170,190,210,.55)' : 'rgba(220,186,130,.55)'; c.lineWidth = 5;
    c.setLineDash([1, 15]); c.stroke(P); c.setLineDash([]);
    if(edged) drawRoadRolls(c, winter);


    if(evStep()){ var ek = evStep()/8, M = winter ? [78, 70, 136] : [70, 64, 160], mx = function(v){ return Math.round(255 + (v - 255)*ek); };
      c.globalCompositeOperation = 'multiply'; c.strokeStyle = 'rgb(' + mx(M[0]) + ',' + mx(M[1]) + ',' + mx(M[2]) + ')'; c.lineWidth = edged ? 51 : 48; c.stroke(P); c.globalCompositeOperation = 'source-over'; }

    var clips = [];
    if(f && map.oldLand){ f.rivers.forEach(function(rv){ if(rv.D) clips.push([rv.D, 'nonzero']); }); f.waters.forEach(function(wq){ if(wq.D) clips.push([wq.D, 'evenodd']); }); }


    var deck = woodDeck(c);
    clips.forEach(function(cl){
      var clipD = cl[0];
      c.save();
      c.clip(clipD, cl[1]);
      c.save(); c.translate(4, 9); c.strokeStyle = 'rgba(18,40,64,.30)'; c.lineWidth = 60; c.stroke(P); c.restore();
      c.lineCap = 'butt';
      c.strokeStyle = '#5e3b22'; c.lineWidth = 64; c.setLineDash([7, 30]); c.stroke(P);
      c.strokeStyle = '#8a5a34'; c.lineWidth = 62; c.setLineDash([5, 32]); c.lineDashOffset = -1; c.stroke(P);
      c.setLineDash([]); c.lineDashOffset = 0;
      c.strokeStyle = '#6b4427'; c.lineWidth = 54; c.stroke(P);
      c.strokeStyle = '#a8764a'; c.lineWidth = 51; c.stroke(P);
      c.strokeStyle = '#c99a6a'; c.lineWidth = 49; c.stroke(P);
      c.strokeStyle = '#7b4f2d'; c.lineWidth = 45; c.stroke(P);
      c.strokeStyle = deck || '#c08a56'; c.lineWidth = 42; c.stroke(P);
      var gp = C.grainPattern && C.grainPattern(c);
      if(gp){ c.globalAlpha = 0.35; c.strokeStyle = gp; c.lineWidth = 54; c.stroke(P); c.globalAlpha = 1; }
      c.restore();
    });
    c.restore();
  }

  function drawGarlands(c){
    if(!map.oldLand) return;
    var f = map.feat, BUL = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff'];
    if(!f) return;
    f.garlands.forEach(function(g, gi){
      var y = g.y + map.scroll;
      if(y < -40 || y > G.H + 60) return;
      var pts = [];
      for(var q = 0; q <= 24; q++){ var u = q/24; pts.push([-4 + (G.W + 8)*u, (1 - u)*(1 - u)*(y - 16) + 2*(1 - u)*u*(y + g.sag*2 - 16) + u*u*(y - 16)]); }
      C.clayLine(c, pts, '#5a5560', 2.2);
      for(var k = 1; k < 18; k++){
        var t = k/18, bx = -4 + (G.W + 8)*t, by = (1 - t)*(1 - t)*(y - 16) + 2*(1 - t)*t*(y + g.sag*2 - 16) + t*t*(y - 16) + 4;
        var tw = 0.55 + 0.45*Math.sin(map.time*3 + k*1.7 + gi);
        c.fillStyle = BUL[(k + gi) % BUL.length];
        c.globalAlpha = 0.28*tw; c.beginPath(); c.arc(bx, by, 8, 0, TAU); c.fill();
        c.globalAlpha = 1; C.clayBall(c, bx, by, 4, BUL[(k + gi) % BUL.length]);
      }
    });
    c.globalAlpha = 1;
  }

  function drawStart(c){
    var y1 = stopY0(1), top = y1 + map.scroll; if(top > G.H + 60 || top < -200) return;
    var mode = window.__startMode || 1, calmS = C.save.calm || reduceMotion, word = C.t('signStart'), fr = calmS ? 0 : Math.floor(map.time*3.2) % 4;
    var cone = dusked(['tc_wave1', 'tc_wave2', 'tc_wave3', 'tc_wave2'][fr]) || dusked('tc_wave1');
    function ti(x, y, h){ if(!cone) return; var w = h*cone.width/cone.height, mv = C.aliveAt(map.time, calmS ? 'still' : 'idle', h, 2.2); sunShadow(c, x, y, w*0.72, mv.dy);
      if(litReady('ticone')) drawLit(c, 'ticone', x + 0.0275*w, y, h, mv, map.time + 3.1, false); else if(!C.ticone(c, 'tc_wave1', x + 0.0275*w, y, h, map.time, {air:window.__mapAir()})) C.alive(c, cone, x, y, w, h, mv); }
    if(mode === 1){
      var yr = y1 + 114, rim = duskIm(MK.ribbon_green, 'rg'), rw = 218; if(!rim) return; var rh = rim.height*rw/rim.width, x0 = (G.W - rw)/2, yy = yr + map.scroll;
      if(cone && !(window.Ride && Ride.riding())) ti(G.W/2 - 0.0275*60*cone.width/cone.height, y1 + 95 + map.scroll, 60);
      c.save(); C.softShade(c, x0 + rw/2 + 3, yy + rh*0.62, rw*0.42, 5, .2);
      c.drawImage(rim, x0, yy - rh*0.42, rw, rh); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = evC(RIB_INK.ribbon_green); c.fillStyle = evC('#ffffff', 0.5); ribbonText(c, word, x0, yy - rh*0.42, rw, rh, rw*0.6, 0); c.restore();
    } else if(mode === 2){
      var yb = y1 + 88, bx = pathXAt(yb), ang = Math.atan2(24, pathXAt(yb + 12) - pathXAt(yb - 12)) - Math.PI/2, q = 7.8, i, k;
      c.save(); c.translate(bx, yb + map.scroll); c.rotate(ang);
      for(k = 0; k < 2; k++) for(i = 0; i < 6; i++){ c.fillStyle = (i + k) % 2 ? '#4a4450' : '#fffaf0'; C.rrect(c, -23.4 + i*q, -q + k*q, q - 0.4, q - 0.4, 1.6); c.fill(); C.rrect(c, -23.4 + i*q, -q + k*q, q - 0.4, q - 0.4, 1.6); C.clayShade(c, -23.4 + i*q, -q + k*q, q, q, .5); }
      c.restore();
      var tx = bx - 88; C.popText(c, word.toUpperCase(), tx, yb + map.scroll + 2, 27, {fill:'#fff4dd', stroke:'#c9793c', outline:5, weight:700, maxW:104});
      ti(bx + 58, yb + map.scroll + 16, 58);
    } else {
      var yc = y1 + 96, cx = pathXAt(yc); ti(cx, yc + map.scroll, 66);
      c.fillStyle = '#efe8dc'; c.beginPath(); c.moveTo(cx - 46, yc + map.scroll - 52); c.lineTo(cx - 28, yc + map.scroll - 42); c.lineTo(cx - 46, yc + map.scroll - 34); c.closePath(); c.fill(); C.clayCard(c, cx - 134, yc + map.scroll - 61, 92, 34, {d:12});
      C.popText(c, word + '!', cx - 86, yc + map.scroll - 43.5, 18, {fill:'#c4572e', outline:0, shadow:false, weight:700, maxW:80});
    }
  }


  var CUPC = null;
  function drawTrophy(c, cup, x, by, ch, t, nk){
    var cw = ch*cup.width/cup.height, p = t % 5, br = Math.sin(t*1.9)*0.010, hop = 0, sq = 0, tilt = 0, u;
    if(p < 0.22) sq = Math.sin(p/0.22*Math.PI/2)*0.09;
    else if(p < 0.80){ u = (p - 0.22)/0.58; hop = 4*u*(1 - u)*17; sq = 0.09*Math.max(0, 1 - u*5) - 0.05*Math.sin(u*Math.PI); tilt = Math.sin(u*Math.PI*2)*0.10; }
    else if(p < 1.5){ u = (p - 0.80)/0.70; sq = 0.085*Math.exp(-u*4)*Math.cos(u*13); }
    if(nk > 0){ c.save(); c.globalCompositeOperation = 'lighter'; glowAt(c, x, by - ch*0.55 - hop, 78, '255,206,110', 0.40*nk); c.restore(); }
    C.softShade(c, x - 5 - hop*0.5, by + 1, cw*(0.40 - hop*0.004), 7 - hop*0.09, 0.34 - hop*0.008);
    var im = cup, gl = (p - 0.55)/0.75;
    if(gl > 0 && gl < 1){
      CUPC = CUPC || document.createElement('canvas'); if(CUPC.width !== cup.width || CUPC.height !== cup.height){ CUPC.width = cup.width; CUPC.height = cup.height; }
      var q = CUPC.getContext('2d'), W = cup.width, H = cup.height, gx = -W*0.4 + gl*W*1.8, g = q.createLinearGradient(gx - W*0.16, 0, gx + W*0.16, H*0.12);
      g.addColorStop(0, 'rgba(255,250,214,0)'); g.addColorStop(0.5, 'rgba(255,250,214,.72)'); g.addColorStop(1, 'rgba(255,250,214,0)');
      q.globalCompositeOperation = 'copy'; q.drawImage(cup, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = g; q.fillRect(0, 0, W, H); im = CUPC;
    }
    c.save(); c.translate(x, by + 2 - hop); c.rotate(tilt); c.scale(1 - br + sq, 1 + br - sq); c.drawImage(im, -cw/2, -ch, cw, ch); c.restore();
    [[-0.44, 0.86, 0.75], [0.40, 0.97, 1.0], [0.12, 0.62, 1.25]].forEach(function(k){ var w = (p - k[2])/0.7; if(w <= 0 || w >= 1) return;
      var r = 8*Math.sin(w*Math.PI), n = r*0.24, X = x + k[0]*cw, Y = by - k[1]*ch, a; c.save(); c.translate(X, Y); c.rotate(w*0.7); c.fillStyle = 'rgba(255,250,222,.95)'; c.shadowColor = 'rgba(255,214,110,.9)'; c.shadowBlur = 6;
      c.beginPath(); for(a = 0; a < 4; a++){ var A = a*Math.PI/2; c[a ? 'lineTo' : 'moveTo'](Math.cos(A)*r, Math.sin(A)*r); c.lineTo(Math.cos(A + Math.PI/4)*n, Math.sin(A + Math.PI/4)*n); } c.closePath(); c.fill(); c.restore(); });
  }



  function drawFinish(c){
    var x = pathXAt(map.finish.y + 6), y = map.finish.y + map.scroll; if(y > G.H + 200 || y < -60) return;
    var cup = dusked('rw_trophy'), rim = duskIm(MK.ribbon_red, 'rr'), t = C.save.calm || reduceMotion ? 0 : map.time, nk = nightK(), rw = 212, rh = rim ? rim.height*rw/rim.width : 40, yr = y + 17, by = y - 13;
    [['pt_bal_y', -92, 62, .4], ['pt_bal_r', -74, 78, 0], ['pt_bal_t', 74, 78, 1.7], ['pt_bal_y', 92, 62, 2.6]].forEach(function(b){
      var im = dusked(b[0]); if(!im) return; var h = b[2], w = h*im.width/im.height; c.save(); c.translate(x + b[1], yr); c.rotate(b[1]*0.0016 + Math.sin(t*1.1 + b[3]*2)*0.07); c.drawImage(im, -w/2, -h, w, h); c.restore(); });
    if(cup) drawTrophy(c, cup, x, by, 84, t, nk);
    if(rim){ var y0 = yr - rh*0.5; c.save(); C.softShade(c, x + 3, yr + rh*0.42, rw*0.40, 6, .16); c.drawImage(rim, x - rw/2, y0, rw, rh); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = evC(RIB_INK.ribbon_red); c.fillStyle = evC('#ffffff', 0.5); ribbonText(c, C.t('signEnd'), x - rw/2, y0, rw, rh, rw*0.6, 0); c.restore(); }
    map.finBox = {foot:by + 2, rib:yr - rh*0.5, cup:by + 2 - 84, x:x};
  }

  var RIB_OF = {city:'ribbon_red', river:'ribbon_blue', park:'ribbon_green', islands:'ribbon_blue', festival:'ribbon_red'};
  var RIB_INK = {ribbon_red:'#a2443a', ribbon_blue:'#3a6a9a', ribbon_green:'#4a7a44'};
  function drawRibbon(c, zi, y){
    var Z = zoneDef(zi), zn = map.zones[zi], locked = zn.first > C.save.reached;
    var txt = C.t('zoneN').replace('{n}', zi + 1) + ' · ' + zoneName(zi);
    if(MK_OK){
      var rk = RIB_OF[Z.kind] || 'ribbon_blue', rim = duskIm(MK[rk], rk), rw = Math.min(G.W - 40, 300), rh = rim.height*rw/rim.width;
      c.save();
      if(locked){ c.globalAlpha = 0.9; if('filter' in c) c.filter = 'saturate(0.45) brightness(1.05)'; }
      c.drawImage(rim, G.W/2 - rw/2, y - rh*0.42, rw, rh);
      if('filter' in c) c.filter = 'none';
      c.font = '17px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = evC(RIB_INK[rk]); c.fillStyle = evC('#ffffff', 0.5);
      var x0 = G.W/2 - rw/2, y0 = y - rh*0.42;
      ribbonText(c, txt, x0, y0, rw, rh, rw*0.66 - (locked ? 22 : 0), locked ? 10 : 0);
      if(locked){ var plx = G.W/2 - rw*0.33 + 8; drawPadlock(c, plx, ribbonY(x0, y0, rw, rh, plx), 0.75); }
      c.restore();
      return;
    }
    c.save();
    c.font = '17px "Fredoka", "Poppins Text", sans-serif';
    var w = Math.min(G.W - 70, c.measureText(txt).width + (locked ? 66 : 44)), h = 34, x = G.W/2 - w/2;
    var col = locked ? mixHex(Z.col, '#9aa6b4', 0.55) : Z.col, deep = locked ? mixHex(Z.deep, '#7d8795', 0.55) : Z.deep;

    c.fillStyle = deep;
    C.poly(c, [[x + 8, y - h/2 + 8], [x - 22, y - h/2 + 8], [x - 10, y + 4 + 8], [x - 22, y + h/2 + 8], [x + 8, y + h/2 + 8]]); c.fill();
    C.poly(c, [[x + w - 8, y - h/2 + 8], [x + w + 22, y - h/2 + 8], [x + w + 10, y + 4 + 8], [x + w + 22, y + h/2 + 8], [x + w - 8, y + h/2 + 8]]); c.fill();
    C.softRect(c, x, y - h/2 + 4, w, h, 8, .2);
    c.fillStyle = col; C.rrect(c, x, y - h/2, w, h, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; C.rrect(c, x + 4, y - h/2 + 3, w - 8, h*0.4, 6); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    var tx = G.W/2 + (locked ? 12 : 0);
    c.lineWidth = 3; c.strokeStyle = deep; c.lineJoin = 'round';
    C.fitText(c, txt, tx, y + 1, w - (locked ? 50 : 24), true);
    if(locked) drawPadlock(c, x + 22, y + 1, 0.8);
    c.restore();
  }


  function ribbonY(x0, y0, rw, rh, x){ var u = (x - x0)/rw; return y0 + rh*(((4.95*u - 7.21)*u + 2.74)*u + 0.261); }
  function ribbonText(c, txt, x0, y0, rw, rh, maxW, shift){
    var size = /[gjpqy]/.test(txt) ? 15.5 : 17, fam = 'px "Fredoka", "Poppins Text", sans-serif';
    c.font = size + fam; var w = c.measureText(txt).width;
    if(w > maxW){ size = Math.max(10, size*maxW/w); c.font = size + fam; w = c.measureText(txt).width; }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';


    var mH = c.measureText('H'), up1 = (mH.actualBoundingBoxAscent || size*0.7)/2, mW = c.measureText(txt), inkX = mW.actualBoundingBoxRight != null ? (mW.actualBoundingBoxRight - mW.actualBoundingBoxLeft)/2 : 0;
    var chars = Array.from ? Array.from(txt) : txt.split(''), x = x0 + rw/2 + (shift || 0) - w/2 - inkX, at = [];
    chars.forEach(function(ch){ var cw = c.measureText(ch).width, mx = x + cw/2;
      at.push({ch:ch, x:mx, y:ribbonY(x0, y0, rw, rh, mx), a:Math.atan2(ribbonY(x0, y0, rw, rh, mx + 2) - ribbonY(x0, y0, rw, rh, mx - 2), 4)}); x += cw; });
    [true, false].forEach(function(outline){
      at.forEach(function(q){ if(q.ch === ' ') return; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.translate(0, up1);
        if(outline) c.strokeText(q.ch, 0, 0); else c.fillText(q.ch, 0, 0); c.restore(); });
    });
  }
  function drawPadlock(c, x, y, s){
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#7f8996'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -4, 5.5, Math.PI, 0); c.lineTo(5.5, 0); c.moveTo(-5.5, -4); c.lineTo(-5.5, 0); c.stroke();
    c.fillStyle = '#f2c14e'; C.rrect(c, -8, -1, 16, 12, 3); c.fill();
    c.strokeStyle = '#b8891f'; c.lineWidth = 1.4; C.rrect(c, -8, -1, 16, 12, 3); c.stroke();
    c.fillStyle = '#7a5a12'; c.beginPath(); c.arc(0, 4, 1.8, 0, TAU); c.fill(); c.fillRect(-0.8, 4, 1.6, 4);
    c.restore();
  }

  function chestState(ch){ return C.save.chests && C.save.chests[ch.stop] ? 2 : starsAt(ch.stop) ? 1 : 0; }
  function drawChest(c, ch){
    var st = chestState(ch), x = ch.x, y = ch.y + map.scroll;
    if(y < -60 || y > G.H + 60) return;
    c.save(); c.translate(x, y);
    C.softShade(c, 0, 15, 27, 8, .22);
    if(st === 1){
      var gl = c.createRadialGradient(0, -6, 4, 0, -6, 52);
      gl.addColorStop(0, 'rgba(255,224,110,.75)'); gl.addColorStop(1, 'rgba(255,224,110,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(0, -6, 52, 0, TAU); c.fill();
      c.translate(0, -Math.abs(Math.sin(map.time*4))*7);
    }
    var grey = st === 0;
    if(MK_OK){
      var cim = duskIm(st === 2 ? MK.reward_chest_open : MK.reward_chest_closed, st === 2 ? 'cho' : 'chc', st === 1 ? 0.4 : 1), cw = st === 2 ? 60 : 56, chh = cim.height*cw/cim.width;
      if(grey){ c.globalAlpha = 0.75; if('filter' in c) c.filter = 'grayscale(0.9)'; }
      if(st === 2) c.globalAlpha = 0.8;
      c.drawImage(cim, -cw/2, 16 - chh, cw, chh);
      c.globalAlpha = 1; if('filter' in c) c.filter = 'none';
    }
    if(!MK_OK){
    var wood = grey ? '#bdb2a6' : '#d08a4a', woodD = grey ? '#9a8f84' : '#9c5f2c', woodL = grey ? '#cfc6bc' : '#e3a464';
    var band = grey ? '#dcd6ce' : '#f6c744', bandD = grey ? '#b9b2a8' : '#c9961c';
    c.fillStyle = woodD; C.rrect(c, -23, -9, 46, 25, 6); c.fill();
    c.fillStyle = wood; C.rrect(c, -23, -11, 46, 22, 6); c.fill();
    c.fillStyle = band; c.fillRect(-16, -11, 5, 22); c.fillRect(11, -11, 5, 22);
    if(st === 2){
      c.fillStyle = '#5c3a1d'; C.rrect(c, -20, -15, 40, 8, 3); c.fill();
      c.fillStyle = woodD; C.rrect(c, -24, -33, 48, 16, 7); c.fill();
      c.fillStyle = woodL; C.rrect(c, -24, -35, 48, 14, 7); c.fill();
      c.fillStyle = band; c.fillRect(-16, -35, 5, 14); c.fillRect(11, -35, 5, 14);
    } else {
      c.fillStyle = woodD; C.rrect(c, -24, -25, 48, 17, 8); c.fill();
      c.fillStyle = woodL; C.rrect(c, -24, -27, 48, 16, 8); c.fill();
      c.fillStyle = band; c.fillRect(-16, -27, 5, 16); c.fillRect(11, -27, 5, 16);
      c.fillStyle = bandD; C.rrect(c, -5, -15, 10, 11, 2); c.fill();
      c.fillStyle = band; C.rrect(c, -4, -14, 8, 9, 2); c.fill();
      c.fillStyle = '#5c3a1d'; c.beginPath(); c.arc(0, -11, 1.6, 0, TAU); c.fill(); c.fillRect(-0.7, -11, 1.4, 4);
      c.fillStyle = 'rgba(255,255,255,.3)'; C.rrect(c, -20, -25, 40, 4, 2); c.fill();
    }
    }
    if(st === 1){
      for(var k = 0; k < 4; k++){
        var a = map.time*1.6 + k*TAU/4, sx = Math.cos(a)*32, sy = -10 + Math.sin(a)*20, sr = 3 + 1.5*Math.sin(map.time*5 + k);
        c.fillStyle = '#fff6c8'; C.shapePath(c, 'star', sx, sy, sr); c.fill();
      }
      var lbl = '+' + chestCoins(ch.zone);
      c.font = '15px "Fredoka", "Poppins Text", sans-serif';
      var lw = c.measureText(lbl).width + 31;
      C.softRect(c, -lw/2, -60, lw, 22, 11, .18);
      c.fillStyle = '#fffaf0'; C.rrect(c, -lw/2, -62, lw, 22, 11); c.fill();
      c.fillStyle = '#f5b621'; c.beginPath(); c.arc(-lw/2 + 13.5, -51, 6.5, 0, TAU); c.fill();
      c.strokeStyle = '#b8860b'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#3a4556'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(lbl, -lw/2 + 24, -50.2);
    }
    if(grey && !MK_OK) drawPadlock(c, 0, 2, 0.75);
    c.restore();
  }
  function tapChest(ch){
    var st = chestState(ch), n = chestCoins(ch.zone);
    if(st === 1){
      C.save.chests = C.save.chests || {};
      C.save.chests[ch.stop] = 1;
      addCoins(n, true); C.persist();
      C.sfx.coin(); C.haptic([15, 30, 15]);
      for(var k = 0; k < 16; k++){
        var a = -Math.PI/2 + (Math.random() - .5)*2.2, v = 160 + Math.random()*170;
        map.burst.push({x:ch.x, y:ch.y - 16, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t:0, r:4 + Math.random()*2.5});
      }
      if(window.Rewards && window.Rewards.showReward){
        setTimeout(function(){
          if(screen !== 'map' || !ov.hidden) return;
          window.Rewards.showReward({title:C.t('zoneGift'), coins:n, art:'chest', tone:'green', note:C.t('zoneGiftNote').replace('{z}', zoneName(ch.zone))});
        }, 650);
      } else toast(C.t('chestGot').replace('{x}', n));
    } else if(st === 0){ C.sfx.bump(); toast(C.t('chestLocked').replace('{n}', ch.stop)); }
    else { C.sfx.tap(); toast(C.t('chestDone')); }
  }
  function drawBurst(c){
    map.burst.forEach(function(b){
      var y = b.y + map.scroll, a = Math.max(0, 1 - b.t/1.1);
      c.globalAlpha = a;
      c.fillStyle = '#f5b621'; c.beginPath(); c.ellipse(b.x, y, b.r*Math.abs(Math.cos(b.t*9)) + 1, b.r, 0, 0, TAU); c.fill();
      c.strokeStyle = '#b8860b'; c.lineWidth = 1.2; c.stroke();
    });
    c.globalAlpha = 1;
  }

  var RING = {bus:['#2f6fe0','#1c469c'], signs:['#ff8a1f','#b65a06'],
              traffic:['#36b44a','#1f7a31'], find:['#9a5fd0','#6a3a9a'],
              metro:['#e8413c','#a3271f'], plow:['#26a3c2','#167a93'], run:['#ee5fae','#a92d70'], cone:['#ff8a1f','#b65a06'], swap:['#2fae9d','#1b7a6d']};
  function stopRadius(i){ var cur = Math.min(C.save.reached, DISTRICTS[0].stops); return i === cur ? 31 : i <= cur ? 28 : 24; }



  var MK = {}, MK_OK = false;
  (function(){
    var names = ['bt_mint', 'bt_yellow', 'bt_coral', 'bt_lilac', 'bt_stone', 'bt_tag', 'icon_star', 'btn_crown', 'pin', 'signpost', 'start_banner',
                 'reward_chest_closed', 'reward_chest_open', 'ribbon_blue', 'ribbon_green', 'ribbon_red'], left = names.length;
    names.forEach(function(n){
      try {
        var im = new Image();
        im.onload = function(){ MK[n] = im; if(--left === 0) MK_OK = true; };
        im.onerror = function(){ left = -1; };
        im.src = 'assets/ui/' + n + '.webp';
      } catch(e){ left = -1; }
    });
  })();






  var MK_FACE = {bt_mint:[0.5, 0.45], bt_yellow:[0.5, 0.45], bt_coral:[0.5, 0.45], bt_lilac:[0.5, 0.45], bt_stone:[0.5, 0.45], btn_crown:[0.477, 0.418]};
  var MK_TINT = {bt_mint:'#86d3a8', bt_yellow:'#f2cf63', bt_coral:'#f2907a', bt_lilac:'#b5a2e6'};


  var NB = {bt_mint:'mb_mint', bt_yellow:'mb_yellow', bt_coral:'mb_coral', bt_lilac:'mb_lilac'}, NBG = {w:360, h:309, cx:179.9, cy:145.2, a:179};
  Object.keys(NB).forEach(function(k){ if(C.uiImg) C.uiImg(NB[k]); });
  var MK_INK = {bt_mint:'#3f8a64', bt_yellow:'#9a7414', bt_coral:'#b04a3c', bt_lilac:'#6a52aa', btn_crown:'#94660f'};
  var STOP_SQ = 0.8;
  function shadeHex(hex, f){
    var n = parseInt(hex.slice(1), 16), t = f > 0 ? 255 : 0, k = Math.abs(f);
    return 'rgb(' + [16, 8, 0].map(function(sh){ var v = (n >> sh) & 255; return Math.round(v + (t - v)*k); }).join(',') + ')';
  }
  var MK_W = 162, MK_W2 = 119;
  var TAG_STARS = [[0.217, 0.472], [0.498, 0.472], [0.779, 0.472]];
  function drawStopKit(c, i, x, y){
    var N = DISTRICTS[0].stops, reached = C.save.reached, cur = Math.min(reached, N);
    var open = i <= reached, current = i === cur, stars = starsAt(i), R = stopRadius(i);
    var key = !open ? 'bt_stone' : isFinale(i) ? 'btn_crown' : current ? 'bt_coral' : stars ? 'bt_yellow' : isHardStop(i) ? 'bt_lilac' : 'bt_mint';
    var im = duskIm(MK[key], key), ink = evC(MK_INK[key] || '#7b808a'), sc = R/(key === 'btn_crown' ? MK_W : MK_W2)*(current ? 1 + 0.035*Math.sin(map.time*3.2) : 1);
    if(key === 'bt_coral') sc *= 1.04;
    var w = im.width*sc, h = im.height*sc, f = MK_FACE[key];



    var pulse = current ? 1 + 0.035*Math.sin(map.time*3.2) : 1, Rr = R*1.12*pulse, th = Math.max(4, R*0.2), wall = ink;
    c.save();
    shReady();
    c.globalAlpha = shadowDay();
    c.drawImage(SH_CORE, x - Rr*1.3 + MAP_LIGHT.x*th*0.9, y + th*0.6 - Rr*STOP_SQ*1.26, Rr*2.6, Rr*STOP_SQ*2.52);
    c.globalAlpha = 1;
    var nbi = NB[key] && C.uiImg ? C.uiImg(NB[key]) : null;
    if(nbi && (nbi.naturalWidth || nbi.width)){ var kq = Rr/NBG.a, nd = duskIm(nbi, NB[key], current ? 0.7 : 1); c.drawImage(nd, x - NBG.cx*kq, y - NBG.cy*kq, NBG.w*kq, NBG.h*kq); c.restore(); }
    else {
    var gw = c.createLinearGradient(x - Rr, 0, x + Rr, 0); var lit = MAP_LIGHT.x < 0 ? 1 : 0; gw.addColorStop(lit, shadeHex(wall, 0.14)); gw.addColorStop(0.5, wall); gw.addColorStop(1 - lit, shadeHex(wall, -0.24));
    c.fillStyle = gw; c.beginPath(); c.ellipse(x, y + th, Rr, Rr*STOP_SQ, 0, 0, TAU); c.fill(); c.fillRect(x - Rr, y, Rr*2, th);
    c.translate(x, y); c.scale(1, STOP_SQ);

    if(!(MK_TINT[key] && C.clayDisc(c, 0, 0, Rr, evC(MK_TINT[key], current ? 0.7 : 1))))
      c.drawImage(im, -w*f[0], -h*f[1], w, h);
    c.restore();
    }


    var rbLow = current && window.Ride && Ride.riding && Ride.riding();
    if(window.Rescue && !starsAt(i) && Rescue.at(i)) Rescue.badge(c, x - Rr*(rbLow ? 1.0 : .80), y + Rr*(rbLow ? .46 : -.62), 13, reduceMotion || C.save.calm ? 0 : map.time);
    if(!open) return;
    var ny = key === 'btn_crown' ? y + R*0.2*STOP_SQ : y + 1, nf = key === 'btn_crown' ? R*0.8 : R*0.95;
    c.font = Math.round(nf) + 'px "Fredoka", "Poppins Text", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = MK_INK[key] ? ink : '#7b808a';
    c.save(); c.translate(x, ny); c.scale(1, 0.9);
    c.strokeText(String(i), 0, 0); c.fillStyle = evC('#ffffff', 0.4); c.fillText(String(i), 0, 0); c.restore();
    if(!isFinale(i)){
      var bx = x + R*0.88, by = y - R*0.62;
      if(drawBadge(c, gameFor(i), bx, by, 16)){ if(evStep()){ c.fillStyle = 'rgba(' + NIGHT_RGB + ',' + evA(0.8).toFixed(3) + ')'; c.beginPath(); c.arc(bx, by, 16, 0, TAU); c.fill(); } }
      else {
        c.fillStyle = 'rgba(30,36,48,.25)'; c.beginPath(); c.arc(bx, by + 1.5, 11, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 11, 0, TAU); c.fill();
        gameIcon(c, gameFor(i), bx, by, 8);
      }
    }
    if(stars){
      var pl = duskIm(MK.bt_tag, 'tag'), pw = R*2.1, ph = pl.height*pw/pl.width, px = x - pw/2, py = y + R*0.72, st = duskIm(MK.icon_star, 'st', 0.5);
      c.drawImage(pl, px, py, pw, ph);
      TAG_STARS.forEach(function(q, k){
        if(k >= stars) return;
        var sw = pw*0.2, sh = st.height*sw/st.width;
        c.drawImage(st, px + q[0]*pw - sw/2, py + q[1]*ph - sh/2 - 0.5, sw, sh);
      });
    }
  }



  function drawStop(c, i, x, y){
    if(MK_OK) return drawStopKit(c, i, x, y);
    var N = DISTRICTS[0].stops, reached = C.save.reached, cur = Math.min(reached, N);
    var open = i <= reached, current = i === cur, stars = starsAt(i);
    var R = stopRadius(i), ext = open ? 8 : 6;
    var col = !open ? ['#c6ccd4', '#99a2ae'] : isFinale(i) ? ['#f5b621', '#b8860b'] : (RING[gameFor(i)] || RING.bus);
    c.fillStyle = 'rgba(30,36,48,.22)';
    c.beginPath(); c.ellipse(x, y + ext + R*0.5, R*1.05, R*0.42, 0, 0, TAU); c.fill();
    if(current){
      var pul = (Math.sin(map.time*3.2) + 1)/2;
      c.strokeStyle = 'rgba(255,255,255,' + (.35 + .4*pul) + ')'; c.lineWidth = 4 + pul*4;
      c.beginPath(); c.arc(x, y + ext*0.5, R + 8 + pul*5, 0, TAU); c.stroke();
    }
    c.fillStyle = col[1];
    c.beginPath(); c.arc(x, y + ext, R, 0, TAU); c.fill();
    c.fillRect(x - R, y, R*2, ext);
    var g = c.createRadialGradient(x - R*0.35, y - R*0.45, R*0.1, x, y, R*1.05);
    g.addColorStop(0, mixHex(col[0], '#ffffff', 0.5)); g.addColorStop(0.55, col[0]); g.addColorStop(1, mixHex(col[0], col[1], 0.45));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, R - 3, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath(); c.ellipse(x - R*0.25, y - R*0.52, R*0.5, R*0.2, -0.35, 0, TAU); c.fill();
    if(!open){
      c.fillStyle = 'rgba(110,120,134,.25)';
      for(var k = 0; k < 5; k++){ var a = i*1.9 + k*1.3; c.beginPath(); c.arc(x + Math.cos(a)*R*0.55, y + Math.sin(a)*R*0.5, 1.6 + (k % 2), 0, TAU); c.fill(); }
      drawPadlock(c, x, y - 1, 1);
      return;
    }
    c.font = Math.round(R*0.98) + 'px "Fredoka", "Poppins Text", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = col[1];
    c.strokeText(String(i), x, y + 2); c.fillStyle = '#fff'; c.fillText(String(i), x, y + 2);
    var bx = x + R*0.74, by = y - R*0.7;
    if(isFinale(i) || !drawBadge(c, gameFor(i), bx, by, 16)){
      c.fillStyle = col[1]; c.beginPath(); c.arc(bx, by + 1.5, 12, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 12, 0, TAU); c.fill();
      if(isFinale(i)){ c.fillStyle = '#f5b621'; C.shapePath(c, 'star', bx, by, 7.5); c.fill(); }
      else gameIcon(c, gameFor(i), bx, by, 8.5);
    }
    if(stars){
      var py = y + R + ext - 2;
      C.softRect(c, x - 30, py + 2, 60, 20, 10, .16);
      c.fillStyle = '#fff8e8'; C.rrect(c, x - 30, py, 60, 20, 10); c.fill();
      for(var s = 0; s < 3; s++) starShape(c, x + (s - 1)*17, py + 10 + (s === 1 ? -2 : 1), 6.8, s < stars);
    }
  }


  var KPI = {}, KPW = {};









  var MAP_LIGHT = {x:-1};
  function shadowDay(){ var nk = 0; try { nk = nightK(); } catch(e){} return 1 - 0.5*Math.max(0, Math.min(1, nk)); }







  var DUSK = {}, DUSK_K = -1, NIGHT_RGB = '26,34,86';
  function evStep(){ var k = 0; try { k = Math.round(Math.max(0, Math.min(1, nightK()))*8); } catch(e){} if(k !== DUSK_K){ DUSK_K = k; DUSK = {}; } return k; }
  function evMul(a){ a = Math.max(0, Math.min(1.1, a)); return 'rgb(' + [84, 88, 168].map(function(v){ return Math.round(255 - (255 - v)*a); }).join(',') + ')'; }
  function evA(f){ return 0.46*(f == null ? 1 : f)*evStep()/8; }
  function evC(hex, f){ var a = evA(f); return a > 0.01 ? hex6(mixHex(hex6(hex), '#1a2256', a)) : hex; }
  function duskIm(im, id, f){
    var w = im && (im.naturalWidth || im.width); if(!w) return im; var k = evStep(); if(!k) return dayTone(im, id);
    id += '|' + (f || 1); if(DUSK[id] && DUSK[id].from === im) return DUSK[id];
    var cv = document.createElement('canvas'), x; cv.width = w; cv.height = im.naturalHeight || im.height; x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = evMul(0.62*(f || 1)*k/8); x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    cv.from = im; return (DUSK[id] = cv);
  }


  var AIR = {oldmtl:[155,148,135], plateau:[144,161,117], royal:[164,129,74], port:[201,183,158], market:[196,173,148], islands:[152,177,140], fest:[209,182,152], lachine:[154,176,137], mileend:[175,119,92], xmas:[206,212,213]}, AIRED = {};
  function dayTone(im, id){
    if(!map || !map.stops && !map.curve) return im; var ch = Math.floor((Math.max(1, map.airStop || Math.min(C.save.reached || 1, DISTRICTS[0].stops)) - 1)/25) % CH_PICS.length, q = AIR[CH_PICS[ch].img.slice(7)]; if(!q) return im;
    var a = /^(k_|pal_|rd_|kp_|tc_|l_|busside)/.test(id) ? .17 : .09, key = id + '|' + ch; if(AIRED[key] && AIRED[key].from === im) return AIRED[key];
    var cv = document.createElement('canvas'), x; cv.width = im.naturalWidth || im.width; cv.height = im.naturalHeight || im.height; x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(' + q + ',' + a + ')'; x.fillRect(0, 0, cv.width, cv.height); cv.from = im; return (AIRED[key] = cv);
  }

  window.__mapAir = function(){ var k = evStep(), q, a; if(k){ q = NIGHT_RGB.split(',').map(Number); a = +evA(.8); } else { q = AIR[CH_PICS[Math.floor((Math.min(C.save.reached || 1, DISTRICTS[0].stops) - 1)/25) % CH_PICS.length].img.slice(7)] || [180, 170, 150]; a = .15; } return [q[0]/255, q[1]/255, q[2]/255, a]; };
  function dusked(name){ return duskIm(C.uiImg(name), name); }
  window.__mapDusk = duskIm;





  var LIT = {"clock":["ship",186,302,-0.357,-0.0036,0.6205,1.0072,71,64,-0.3534,0.3022,0.2374,0.214,-0.1382,0.4092,-0.3076,0.3471,0.1565,0.3076,0.3723],"notredame":["street",116,302,-0.1652,-0.0036,0.3878,1.0072,76,60,-0.3393,0.307,0.2531,0.2011,-0.1083,0.4022,-0.2971,0.3501,0.1311,0.3016,0.3752],"plateau":["street",124,302,-0.2032,-0.0036,0.4119,1.0072,70,66,-0.3219,0.2752,0.232,0.2212,-0.1121,0.3908,-0.2761,0.3543,0.1313,0.3022,0.3795],"bakery":["rail",131,302,-0.2181,-0.0036,0.4381,1.0072,73,56,-0.3294,0.316,0.2424,0.1867,-0.1092,0.4111,-0.2828,0.3573,0.1293,0.307,0.3824],"market":["street",118,302,-0.1756,-0.0036,0.3943,1.0072,65,55,-0.3118,0.3315,0.2168,0.1828,-0.117,0.4283,-0.2715,0.371,0.1308,0.3011,0.3961],"cross":["camp",116,302,-0.1756,-0.0036,0.3871,1.0072,73,57,-0.3387,0.3136,0.2419,0.19,-0.1188,0.4194,-0.2885,0.353,0.1434,0.3065,0.3781],"stadium":["rail",132,302,-0.2136,-0.0036,0.4399,1.0072,69,55,-0.3178,0.3052,0.2298,0.1831,-0.1101,0.3842,-0.2783,0.3465,0.1293,0.307,0.3716],"biosphere":["camp",129,302,-0.2029,-0.0036,0.4309,1.0072,67,55,-0.3232,0.3088,0.2244,0.1849,-0.1209,0.4013,-0.2729,0.3501,0.1436,0.307,0.3752],"habitat":["camp",164,302,-0.3321,-0.0036,0.5476,1.0072,72,52,-0.325,0.3214,0.2406,0.1741,-0.1074,0.4039,-0.2747,0.3537,0.1436,0.307,0.3788],"lachine":["ship",195,302,-0.3856,-0.0036,0.6486,1.0072,78,61,-0.382,0.2829,0.2595,0.2036,-0.1448,0.3928,-0.3279,0.3153,0.1586,0.3117,0.3405],"bonsecours":["street",163,302,-0.3348,-0.0036,0.5422,1.0072,72,52,-0.3312,0.325,0.2406,0.1724,-0.1128,0.4075,-0.2837,0.3555,0.1311,0.3016,0.3806],"ramezay":["street",175,302,-0.3573,-0.0036,0.5817,1.0072,78,58,-0.3555,0.3016,0.2603,0.1939,-0.1173,0.4048,-0.3043,0.3339,0.1311,0.3016,0.3591],"atwater":["rail",169,302,-0.3489,-0.0036,0.5629,1.0072,78,57,-0.3453,0.304,0.259,0.1888,-0.1085,0.402,-0.2932,0.3345,0.1295,0.3076,0.3597],"oratory":["street",170,302,-0.345,-0.0036,0.5658,1.0072,78,58,-0.3414,0.3135,0.2595,0.1946,-0.1051,0.4072,-0.2928,0.3459,0.1333,0.3063,0.3712],"bridge":["rail",107,302,-0.149,-0.0036,0.3555,1.0072,71,55,-0.3268,0.3232,0.237,0.1849,-0.1119,0.4246,-0.2801,0.3555,0.1293,0.307,0.3806],"chalet":["camp",149,302,-0.2433,-0.0036,0.4973,1.0072,77,64,-0.3671,0.3214,0.2567,0.2136,-0.1325,0.4327,-0.3187,0.3609,0.1436,0.307,0.386],"beaver":["ship",169,302,-0.3289,-0.0036,0.5627,1.0072,70,59,-0.3414,0.3315,0.233,0.1953,-0.1305,0.4328,-0.2939,0.3674,0.1559,0.3065,0.3925],"garden":["camp",120,302,-0.1634,-0.0036,0.3986,1.0072,75,57,-0.3501,0.3268,0.2496,0.1903,-0.1226,0.4336,-0.3016,0.3591,0.1436,0.307,0.3842],"lafontaine":["camp",187,302,-0.3714,-0.0036,0.6241,1.0072,74,62,-0.3678,0.3219,0.2482,0.2068,-0.1418,0.4308,-0.321,0.3633,0.1439,0.3076,0.3885],"windsor":["rail",166,302,-0.336,-0.0036,0.555,1.0072,71,57,-0.327,0.3369,0.2378,0.191,-0.1123,0.4261,-0.2856,0.373,0.1297,0.3063,0.3982],"levis":["ship",137,302,-0.1817,-0.0036,0.455,1.0072,77,66,-0.3795,0.3363,0.2554,0.2194,-0.1463,0.4604,-0.3345,0.3723,0.1583,0.3129,0.3975],"stage":["rail",107,302,-0.1502,-0.0036,0.3561,1.0072,74,56,-0.3264,0.3165,0.2482,0.1871,-0.1004,0.4128,-0.2779,0.3489,0.1295,0.3076,0.3741],"ticone":["camp",209,301,-0.3391,-0.0023,0.6962,1.0023,68,73,-0.4194,0.3027,0.2258,0.2445,-0.2244,0.4998,-0.3473,0.372,0.1533,0.3277,0.4015]};
  var LT_FLAME = {"ship":0.712,"street":0.674,"rail":0.7,"camp":0.594};
  function litK(){ var k = evStep()/8; return k < 0.2 ? 0 : Math.min(1, (k - 0.2)/0.4); }
  function litReady(id){ if(!LIT[id] || !litK()) return false; var a = C.uiImg('kpl_' + id), b = C.uiImg('lt_' + LIT[id][0]); return !!(a && a.naturalWidth && b && b.naturalWidth); }
  function drawLit(c, id, x, y, h, o, t, flip){
    var d = LIT[id], im = duskIm(C.uiImg('kpl_' + id), 'l_' + id, 0.7), lm = C.uiImg('lt_' + d[0]), k = litK(), still = C.save.calm || reduceMotion;
    var ph = (t + 1.4) % 6.8, e = still || ph > 2.6 ? 0 : C.easeInOut(Math.min(1, ph/0.6))*(1 - C.easeInOut(C.clamp((ph - 1.9)/0.7, 0, 1))), look = e > 0.45;
    var arm = (still ? 0 : 0.03*Math.sin(t*1.25)) + 0.15*e, lag = still || ph > 3.4 ? 0 : 0.16*Math.sin(ph*4.6)*Math.exp(-ph*0.75), sw = (still ? 0 : 0.055*Math.sin(t*1.9)) + lag, f = flip ? -1 : 1, q = k*(0.93 + 0.07*Math.sin(t*9.1)*Math.sin(t*4.3));
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x + f*d[15]*h*0.8, y); c.scale(1, 0.44); glowAt(c, 0, 0, h*1.0, '255,158,66', 0.34*q); glowAt(c, 0, 0, h*0.40, '255,186,96', 0.15*q); c.restore();
    c.save(); c.translate(x, y - o.dy); c.rotate(o.rot); c.scale(o.sx*f*h, o.sy*h); c.translate(0, -1);
    c.drawImage(im, look ? d[1] + 4 : 0, 0, d[1], d[2], d[3], d[4], d[5], d[6]);
    var ax = d[1]*2 + 8;
    c.translate(d[13], d[14]); c.rotate(arm); c.translate(-d[13], -d[14]);
    c.drawImage(im, ax, 0, d[7], d[8], d[9], d[10], d[11], d[12]);
    c.save(); c.translate(d[15], d[16] + 0.012); c.rotate(-arm - f*o.rot + sw); c.drawImage(lm, -d[17]/2, -0.012, d[17], d[18]);
    var fy = LT_FLAME[d[0]]*d[18]; c.globalCompositeOperation = 'lighter'; glowAt(c, 0, fy, 0.50, '255,150,60', 0.20*q); glowAt(c, 0, fy, 0.10, '255,206,120', 0.40*q); c.restore();
    var fh = Math.round((d[19] - d[10])/d[12]*d[8]); c.drawImage(im, ax, 0, d[7], fh, d[9], d[10], d[11], fh/d[8]*d[12]);
    c.restore();
  }
  function sunShadow(c, x, y, w, lift){
    shReady();
    var up = lift || 0, left = MAP_LIGHT.x < 0;
    c.save(); c.globalAlpha = shadowDay()*(1 - Math.min(0.45, up*0.05));
    c.drawImage(SH_SOFT, x - w*(left ? 0.82 : 0.42) + MAP_LIGHT.x*up*0.9, y - w*0.22, w*1.24, w*0.44);
    if(up < 2.5) c.drawImage(SH_CORE, x - w*0.36, y - w*0.075, w*0.72, w*0.17);
    c.restore();
  }




  var KP_SPOT = {};
  function ovArea(a, b){ var w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w*h : 0; }
  function labelBox(i){
    var nm = Places.name(Places.forStop(i)); if(!nm) return null;
    var x = stopX(i), y = stopY0(i), r = stopRadius(i), w = Math.min(130, nm.length*6.1 + 14), left = x > G.W/2;
    return left ? [x - r - 8 - w, y - 10, x - r - 8, y + 13] : [x + r + 8, y - 10, x + r + 8 + w, y + 13];
  }
  function keeperSpot(cur, w, h, tw){
    var key = cur + '|' + G.W + '|' + G.H + '|' + Math.round(tw) + '|' + Math.round(h) + '|' + C.save.lang + '|' + (map.startSign ? 1 : 0);
    if(KP_SPOT[key]) return KP_SPOT[key];
    var cv = map.curve, x = stopX(cur), y = stopY0(cur), R = stopRadius(cur), i0 = Math.min(cur*16, cv.length - 1), best = null;
    var nd = String(cur).length, num = [x - 9 - nd*5, y - 14, x + 9 + nd*5, y + 14], disc = [x - R, y - R, x + R, y + R];
    var lab = labelBox(cur), plab = cur > 1 ? labelBox(cur - 1) : null;
    var px = cur > 1 ? stopX(cur - 1) : 0, py = cur > 1 ? stopY0(cur - 1) : 0, pdisc = cur > 1 ? [px - 28, py - 28, px + 28, py + 28] : null, pnum = cur > 1 ? [px - 16, py - 14, px + 16, py + 14] : null;
    var rib = null, zs = map.zones || [], zi;
    for(zi = 0; zi < zs.length; zi++) if(zs[zi].top > y - 90 && zs[zi].top < y + 190 && (!rib || Math.abs(zs[zi].top - y) < Math.abs((rib[1] + rib[3])/2 - y))) rib = [20, zs[zi].top - 26, G.W - 20, zs[zi].top + 26];
    var sy1 = stopY0(1), scx = cur <= 2 ? pathXAt(sy1 + 94) : 0, ss = cur <= 2 ? [scx - 27, sy1 + 32, scx + 27, sy1 + 98] : null;
    var pin = [x - 24, y - R - 64, x + 24, y - R - 4], badge = [x + R*0.7 - 15, y - R*0.75 - 15, x + R*0.7 + 15, y - R*0.75 + 15];
    var chip = [0, G.H - 60, Math.min(G.W, 262), G.H + 40], chs = (map.chests || []).filter(function(ch){ return Math.abs(ch.y - y) < 200; }).map(function(ch){ return [ch.x - 30, ch.y - 40, ch.x + 30, ch.y + 22]; });
    [52, 60, 68, 76, 84, 92, 100].forEach(function(dist){
      var k = i0, acc = 0, q = cv[i0];
      while(k > 0 && acc < dist){ var a = cv[k], b = cv[k - 1], seg = Math.hypot(a.x - b.x, a.y - b.y); if(acc + seg >= dist){ var u = (dist - acc)/seg; q = {x:a.x + (b.x - a.x)*u, y:a.y + (b.y - a.y)*u}; acc = dist; break; } acc += seg; k--; q = b; }
      if(acc < dist - 0.5) return;
      [-1, 1].forEach(function(side){
        (cur === 1 ? [9, 15, 46, 52] : [9, 15]).forEach(function(lat){
          var kx = q.x + side*lat, ky = q.y + 3;
          if(kx < 24 || kx > G.W - 24 || ky > map.bottom + 76) return;
          var body = [kx - w*0.4, ky - h, kx + w*0.4, ky];
          var cost = dist*0.35 + (lab && (lab[0] > x) === (side > 0) ? 14 : 0);
          cost += 400*ovArea(body, num) + 0.7*ovArea(body, disc) + 3*ovArea(body, pin);
          if(lab) cost += 9*ovArea(body, lab);
          if(plab) cost += 7*ovArea(body, plab);
          if(pdisc) cost += 3*ovArea(body, pdisc) + 40*ovArea(body, pnum);
          if(rib) cost += 60*ovArea(body, rib);
          if(ss) cost += 12*ovArea(body, ss);
          cost += 5*ovArea(body, chip);
          chs.forEach(function(cb){ cost += 6*ovArea(body, cb); });

          var bb = null;
          [['top', 0], ['top', -1], ['top', 1], ['side', -1], ['side', 1], ['low', -1], ['low', 1]].forEach(function(o){
            var bx0, by0, tail;
            if(o[0] === 'top'){ bx0 = C.clamp(kx - tw/2 + o[1]*(tw/2 - 12), 6, G.W - tw - 6); by0 = ky - h - 26; tail = 'down'; }
            else { bx0 = o[1] > 0 ? kx + w*0.36 + 9 : kx - w*0.36 - 9 - tw; by0 = o[0] === 'low' ? ky - h*0.52 : ky - h + 2; tail = o[1] > 0 ? 'left' : 'right'; if(bx0 < 6 || bx0 + tw > G.W - 6) return; }
            var bub = [bx0, by0, bx0 + tw, by0 + 21];
            var bc = (o[0] === 'low' ? 9 : o[0] === 'side' ? 6 : o[1] ? 2 : 0) + 400*ovArea(bub, num) + 0.5*ovArea(bub, disc) + 3*ovArea(bub, pin);
            if(lab) bc += 7*ovArea(bub, lab);
            if(plab) bc += 5*ovArea(bub, plab);
            if(pdisc) bc += 2*ovArea(bub, pdisc) + 30*ovArea(bub, pnum);
            if(ss) bc += 6*ovArea(bub, ss);
            bc += 6*ovArea(bub, badge) + 9*ovArea(bub, chip) + (rib ? 3*ovArea(bub, rib) : 0);
            chs.forEach(function(cb){ bc += 4*ovArea(bub, cb); });
            if(!bb || bc < bb.c) bb = {c:bc, x:bx0, dy:by0 - ky, tail:tail};
          });
          cost += bb.c;
          if(!best || cost < best.cost) best = {cost:cost, x:kx, y:ky, bx:bb.x, bdy:bb.dy, tail:bb.tail, side:side, dist:dist};
        });
      });
    });
    if(!best) best = {cost:0, x:C.clamp(x + (x > G.W/2 ? 1 : -1)*14, 24, G.W - 24), y:y + 40, bx:C.clamp(x - tw/2, 6, G.W - tw - 6), bdy:-h - 26, tail:'down', side:1, dist:0};
    return (KP_SPOT[key] = best);
  }
  function drawKeeper(c, x, y, cur){
    var R0 = window.Restore && window.Restore.now ? window.Restore.now() : null; map.keeper = null;
    if(!R0) return;
    var im = KPI[R0.id]; if(!im){ im = KPI[R0.id] = new Image(); im.src = 'assets/ui/kp_' + R0.id + '.webp'; }
    if(!im.complete || !im.naturalWidth) return;
    var h = map.spacing < 106 ? 66 : 74, w = h*im.naturalWidth/im.naturalHeight;
    var txt = R0.ready ? C.t('kpReady') : C.t('kpNeed').replace('{n}', R0.need - R0.have);
    c.font = '11.5px "Fredoka", "Poppins Text", sans-serif'; var tw = Math.min(118, c.measureText(txt).width) + 16;
    var spot = keeperSpot(cur || Math.min(C.save.reached, DISTRICTS[0].stops), w, h, tw), kx = spot.x, ky = spot.y + map.scroll;

    var calmK = C.save.calm || reduceMotion, mvK = {dy:0, sx:1, sy:calmK ? 1 : 1 + 0.006*Math.sin(map.time*1.7), rot:0}, bob = calmK ? 0 : Math.sin(map.time*1.3)*0.8, hopK = 0;
    c.save();
    sunShadow(c, kx, ky, w*0.95, hopK);
    if(litReady(R0.id)){
      var cs = cur || Math.min(C.save.reached, DISTRICTS[0].stops), hid = function(f){ var q = [kx + (f > 0 ? -0.44 : 0.20)*h, ky - 0.72*h, kx + (f > 0 ? -0.20 : 0.44)*h, ky - 0.32*h], v = 0;
        [cs, cs - 1].forEach(function(n){ if(n < 1) return; var nx = stopX(n), ny = stopY0(n) + map.scroll; v += 6*ovArea(q, [nx - 20, ny - 14, nx + 20, ny + 14]) + ovArea(q, [nx - 30, ny - 26, nx + 30, ny + 30]); });
        v += 4*ovArea(q, [spot.bx, ky + spot.bdy, spot.bx + tw, ky + spot.bdy + 21]); return v + (q[0] < 2 || q[2] > G.W - 2 ? 900 : 0); };
      if(map.litAt !== cs + '|' + G.W){ map.litAt = cs + '|' + G.W; map.litFlip = hid(1) > hid(-1) + 1; }
      drawLit(c, R0.id, kx, ky, h, mvK, map.time, map.litFlip);
    } else C.body(c, duskIm(im, 'k_' + R0.id, 0.8), kx, ky, w, h, map.time, {still:calmK, seed:0.6});
    c.font = '11.5px "Fredoka", "Poppins Text", sans-serif'; var bx = spot.bx, by = ky + spot.bdy - (spot.tail === 'down' ? hopK : hopK*0.5) + bob;

    c.fillStyle = evC(R0.ready ? '#f6dc93' : '#efe2c8', 0.7); c.beginPath();
    if(spot.tail === 'down'){ var tx = C.clamp(kx, bx + 10, bx + tw - 10); c.moveTo(tx - 7, by + 18); c.quadraticCurveTo(tx - 2, by + 22, tx, by + 28); c.quadraticCurveTo(tx + 2, by + 22, tx + 7, by + 18); }
    else if(spot.tail === 'left'){ c.moveTo(bx + 2, by + 3); c.quadraticCurveTo(bx - 3, by + 8, bx - 9, by + 10); c.quadraticCurveTo(bx - 3, by + 12, bx + 2, by + 17); }
    else { c.moveTo(bx + tw - 2, by + 3); c.quadraticCurveTo(bx + tw + 3, by + 8, bx + tw + 9, by + 10); c.quadraticCurveTo(bx + tw + 3, by + 12, bx + tw - 2, by + 17); }
    c.closePath(); c.fill();
    C.softRect(c, bx - 1, by + 1, tw + 2, 24, 12, .22);
    var kpl = duskIm(C.uiImg('pill_cream'), 'kpill', 0.7), pk = 26/158;
    if(kpl && (kpl.naturalWidth || kpl.width)){ var pcw = 92*pk, pIW = kpl.naturalWidth || kpl.width, pIH = kpl.naturalHeight || kpl.height, pdy = by - 3 - 13*pk, pdh = pIH*pk, pX = bx - 3 - 13*pk, pW = tw + 6 + 26*pk;
      c.drawImage(kpl, 0, 0, 105, pIH, pX, pdy, 105*pk, pdh); c.drawImage(kpl, pIW - 105, 0, 105, pIH, pX + pW - 105*pk, pdy, 105*pk, pdh); c.drawImage(kpl, 105, 0, pIW - 210, pIH, pX + 105*pk - 0.3, pdy, pW - 210*pk + 0.6, pdh);
      if(R0.ready){ c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5; c.fillStyle = '#ffd972'; C.rrect(c, bx - 3, by - 3, tw + 6, 26, 13); c.fill(); c.restore(); }
    } else { C.rrect(c, bx - 2, by - 2, tw + 4, 24, 12); c.fill(); }
    c.fillStyle = '#3a4556'; c.textAlign = 'center'; c.textBaseline = 'middle'; C.fitText(c, txt, bx + tw/2, by + 10.5, tw - 12, false);
    c.restore();
    map.keeper = {x:kx, y:ky - h/2, r:Math.max(34, h*0.55), fx:kx, fy:ky, hw:w*0.5 + 7, h:h, side:spot.side, dist:spot.dist, bx:bx, by:by, bw:tw, tail:spot.tail};
  }

  function drawToken(c, x, y, R, walking){

    map.lift = map.lift == null ? (walking ? 0 : 1) : map.lift + ((walking ? 0 : 1) - map.lift)*.14; y -= R*.62*map.lift;
    if(window.Ride && Ride.riding()){ var nx = Math.min(C.save.reached || 1, DISTRICTS[0].stops - 1), ndx = stopX(nx + 1) - stopX(nx), nr = (window.Restore && Restore.now && Restore.now() || {}).id; Ride.token(c, x - 14, y, R, map.time, !!walking, nr, ndx > 0 ? 1 : -1); return; }

    var bob = Math.sin(map.time*3)*4, tip = y - R - 6 + bob, cy = tip - 25;


    var calmP = C.save.calm || reduceMotion, spinU = calmP ? 1 : Math.min(1, (map.time % 4.4)/1.15), spinA = C.easeInOut(spinU)*TAU, spinX = Math.cos(spinA);
    if(Math.abs(spinX) < 0.08) spinX = spinX < 0 ? -0.08 : 0.08;
    if(!calmP){ x += Math.cos(map.time*1.5)*3.2; tip += Math.sin(map.time*1.5)*1.2; }
    var col = C.AVATARS[C.save.avatar] || C.AVATARS[0];
    var nm0 = String(C.save.name || '').trim();
    var cpin = C.tintArt && C.tintArt('cl_pin', hex6(evC(hex6(col), 0.6)));
    if(cpin){
      var qw = 44, qh = cpin.height*qw/cpin.width, qt = tip - qh*0.97;
      sunShadow(c, x, y - R*0.2 + 2, 22 - bob*0.8, 4 + bob);
      var face = spinX > 0 ? (nm0 ? nm0.charAt(0).toUpperCase() : '★') : '★';
      c.save(); c.translate(x, 0); c.scale(spinX, 1); c.translate(-x, 0);
      c.drawImage(cpin, x - qw*0.5, qt, qw, qh);
      var qx = x - qw*0.5 + qw*0.505, qy = qt + qh*0.358;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '17px "Fredoka", "Poppins Text", sans-serif';
      c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(40,30,30,.45)'; c.strokeText(face, qx, qy + 1);
      c.fillStyle = '#ffffff'; c.fillText(face, qx, qy + 1);
      c.restore();
      return;
    }
    if(MK_OK){
      var pin = MK.pin, pw = 42, ph = pin.height*pw/pin.width, top = tip - ph*0.94;
      C.softShade(c, x, y - R*0.2, 9 - bob*0.4, 3, .18);
      c.drawImage(pin, x - pw*0.5, top, pw, ph);
      var fx = x - pw*0.032, fy = top + ph*0.316;
      c.fillStyle = col; c.beginPath(); c.arc(fx, fy, pw*0.235, 0, TAU); c.fill();
      c.fillStyle = '#3a4556'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '15px "Fredoka", "Poppins Text", sans-serif';
      c.fillText(nm0 ? nm0.charAt(0).toUpperCase() : '★', fx, fy + 1);
      return;
    }
    C.softShade(c, x, y - R*0.2, 9 - bob*0.4, 3, .18);
    c.fillStyle = 'rgba(30,36,48,.22)';
    c.beginPath(); c.arc(x + 1.5, cy + 2, 18, Math.PI*0.8, Math.PI*2.2); c.lineTo(x + 1.5, tip + 2); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x, cy, 18, Math.PI*0.8, Math.PI*2.2); c.lineTo(x, tip); c.closePath(); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(x, cy, 13.5, 0, TAU); c.fill();
    c.fillStyle = '#3a4556'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '16px "Fredoka", "Poppins Text", sans-serif';
    var nm = String(C.save.name || '').trim();
    c.fillText(nm ? nm.charAt(0).toUpperCase() : '★', x, cy + 1);
  }



  function drawHeader(c){
    var zs = map.zones; if(!zs || !zs.length) return;
    var zi = zoneAtY(G.H*0.55 - map.scroll), zn = zs[zi], Z = zoneDef(zi), i;
    var x = 10, y = 8, w = G.W - 20, h = 50, done = 0;
    for(i = zn.first; i <= zn.last; i++) done += starsAt(i);
    c.save();
    C.claySlab(c, x, y, w, h, 20, C.ink('#ebdcc4', '#544b80'), {lift:5, k:0.9, rim:0, pill:1});
    if(!C.clayDisc(c, x + 27, y + 25, 18, hex6(Z.col), {noShadow:1})) C.clayBall(c, x + 27, y + 25, 15, Z.col, Z.deep);
    c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '16px "Fredoka", "Poppins Text", sans-serif'; c.fillText(String(zi + 1), x + 27, y + 26);

    c.font = '15px "Fredoka", "Poppins Text", sans-serif';
    var lvTxt = C.t('level') + ' ' + Math.max(1, C.save.reached), tw = c.measureText(lvTxt).width, pw = tw + 22, px = x + w - pw - 8, py = y + 12;
    if(!C.clayPill3(c, px, py - 2, pw, 30, hex6(mixHex(Z.col, '#ffffff', 0.15)), {noShadow:1})) C.claySlab(c, px, py, pw, 26, 13, mixHex(Z.col, '#ffffff', 0.25), {lift:3, k:0.85, rim:0, pill:1});
    c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.fillText(lvTxt, px + pw/2, py + 14);

    c.textAlign = 'left'; c.fillStyle = C.ink('#5a4636');
    c.font = '17px "Fredoka", "Poppins Text", sans-serif';
    C.fitText(c, zoneName(zi), x + 50, y + 19, px - x - 58);
    c.font = '700 11.5px "Poppins Text", sans-serif'; c.fillStyle = C.ink('#8a7462', '#cdc3ea');
    var sub = C.t('zStops').replace('{a}', zn.first).replace('{b}', zn.last) + '  ·  ', sw = c.measureText(sub).width;
    C.fitText(c, sub, x + 50, y + 36, px - x - 90);
    starShape(c, x + 50 + Math.min(sw, px - x - 90) + 7, y + 35, 5.6, true);
    c.fillStyle = C.ink('#8a7462', '#cdc3ea'); c.fillText(done + '/' + ((zn.last - zn.first + 1)*3), x + 50 + Math.min(sw, px - x - 90) + 15, y + 36);
    c.restore();
  }




  function nightK(){
    if(C.save.night === 'on') return 1;
    if(C.save.night === 'off') return 0;
    var d = new Date(), h = window.__forceHour != null ? window.__forceHour : d.getHours() + d.getMinutes()/60;
    if(h >= 18.5 || h < 5.5) return 1;
    if(h >= 16.5) return (h - 16.5)/2;
    if(h < 7.5) return 1 - (h - 5.5)/2;
    return 0;
  }
  function drawChapterFx(c, top, bot, mode){
    var tiles = map.chTiles || [], t = (window.performance ? performance.now() : Date.now())/1000, nk = nightK(), s = G.W/900;
    if(reduceMotion) t = 0;
    tiles.forEach(function(T){
      var F = window.MAP_FX && MAP_FX[chPic(T.ci*5).img]; if(!F) return;
      var sheet = F.atlas ? C.uiImg(F.atlas) : null, ak = sheet ? sheet.width/1024 : 1, y0 = T.ty - T.th, pt = (top - y0)/s - 160, pb = (bot - y0)/s + 160;
      c.save(); if(T.clip) c.clip(T.clip);
      c.translate(T.flip ? G.W : 0, y0); c.scale(T.flip ? -s : s, s);
      if(sheet && mode !== 'lights'){
        var row = chPic(T.ci*5).img === 'map_ch_lachine' ? Math.max(0, 1 - nk*1.7) : 1;
        F.boats.forEach(function(b, i){
          if(b[1] > pb || b[1] + b[3] < pt || row <= 0) return;
          var cx = b[0] + b[2]/2, cy = b[1] + b[3]/2, a = Math.sin(t*1.25 + i*1.7)*0.07, bob = Math.sin(t*1.6 + i)*1.6;
          c.save(); c.globalAlpha = 0.35*row*(0.5 + 0.5*Math.sin(t*1.6 + i)); c.strokeStyle = '#ffffff'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(cx, cy + b[3]*0.15, b[2]*0.55 + 3*Math.sin(t*1.6 + i), b[3]*0.32, 0, 0, 6.283); c.stroke(); c.restore();
          c.save(); c.globalAlpha = row; c.translate(cx, cy + bob); c.rotate(a); c.drawImage(sheet, b[4]*ak, b[5]*ak, b[2]*ak, b[3]*ak, -b[2]/2, -b[3]/2, b[2], b[3]); c.restore();
        });
        F.trees.forEach(function(q, i){
          if(q[1] > pb || q[1] + q[3] < pt) return;
          var gust = 0.6 + 0.4*Math.sin(t*0.31 + q[1]*0.004), a = (Math.sin(t*1.1 + i*1.3) + 0.4*Math.sin(t*2.3 + i*0.7))*0.03*gust;
          var px = q[0] + q[2]/2, py = q[1] + q[3]*0.94;
          c.save(); c.translate(px, py); c.rotate(a); c.drawImage(sheet, q[4]*ak, q[5]*ak, q[2]*ak, q[3]*ak, -q[2]/2, -q[3]*0.94, q[2], q[3]); c.restore();
        });
      }
      if(mode !== 'lights') F.fountains.forEach(function(f, i){
        if(f[1] > pb || f[3] < pt) return;
        var sx = f[0], sy = f[1], bx = f[2], by = f[3], r = f[4], k;
        c.save();



        var wx0 = sx + (F.fountains[i][2] - sx)*0.2, wy0 = sy + 46, TA = 6.283, SPOT = [[-27, 5], [28, 4], [-17, 15], [18, 15.5], [-31, -4], [31, -5]], PER = 1.5;
        c.save(); c.beginPath(); c.ellipse(wx0, wy0, 37, 23, 0, 0, TA); c.moveTo(wx0 + 20, wy0 - 9); c.ellipse(wx0, wy0 - 10, 20, 11, 0, 0, TA, true); c.rect(wx0 - 10, wy0 - 10, 20, 17); c.clip('evenodd');
        for(k = 0; k < 6; k++){ var sq = SPOT[k], n2 = (t/PER + k*0.37 + i*0.21), u2 = n2 % 1;
          for(var w2 = 0; w2 < 2; w2++){ var v2 = (u2 - 0.55 - w2*0.13 + 1) % 1/0.72; if(v2 > 1) continue;
            c.lineWidth = 1.7*(1 - v2) + 0.5; c.strokeStyle = 'rgba(240,250,255,' + ((w2 ? 0.42 : 0.72)*(1 - v2)*(1 - v2)).toFixed(3) + ')'; c.beginPath(); c.ellipse(wx0 + sq[0], wy0 + sq[1], 1.5 + 11*v2, 0.9 + 6.6*v2, 0, 0, TA); c.stroke(); } }
        for(k = 0; k < 5; k++){ var gx = wx0 - 26 + k*13 + 3*Math.sin(t*0.8 + k*1.9), gy = wy0 + 6 + 9*Math.sin(k*2.2) , ga = 0.10 + 0.16*Math.max(0, Math.sin(t*1.3 + k*1.7 + i)); c.strokeStyle = 'rgba(255,255,255,' + ga.toFixed(3) + ')'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(gx - 5, gy); c.quadraticCurveTo(gx, gy - 1.8, gx + 5, gy); c.stroke(); }
        c.restore();
        for(k = 0; k < 6; k++){ var s3 = SPOT[k], u3 = (t/PER + k*0.37 + i*0.21) % 1, ex = wx0 + s3[0], ey = wy0 + s3[1];
          if(u3 < 0.55){ for(var tr3 = 0; tr3 < 3; tr3++){ var p3 = u3/0.55 - tr3*0.05; if(p3 < 0) continue;
              var dx3 = sx + (ex - sx)*p3, dy3 = sy + (ey - sy)*p3*p3 - 13*Math.sin(3.1416*Math.min(1, p3*1.25))*(1 - p3); c.fillStyle = 'rgba(226,244,255,' + (0.85 - tr3*0.27).toFixed(2) + ')'; c.beginPath(); c.arc(dx3, dy3, 1.7 - tr3*0.4, 0, TA); c.fill(); } }
          else if(u3 < 0.78){ var v4 = (u3 - 0.55)/0.23; for(var b4 = -1; b4 < 2; b4++){ c.fillStyle = 'rgba(248,253,255,' + (0.8*(1 - v4)).toFixed(3) + ')'; c.beginPath(); c.arc(ex + b4*3.4*v4, ey - Math.sin(3.1416*v4)*(b4 ? 3.2 : 5), 1.1, 0, TA); c.fill(); } } }
        var jh = 6 + 1.6*Math.sin(t*5 + i);
        c.fillStyle = 'rgba(232,246,255,.72)'; c.beginPath(); c.ellipse(sx, sy - jh/2 + 1, 1.7, jh/2, 0, 0, TA); c.fill();
        c.restore();
      });
      var NF = window.MAP_NIGHT && MAP_NIGHT[chPic(T.ci*5).img];
      if(nk > 0 && mode === 'lights' && NF) nightFx(c, NF, t, nk, pt, pb, T.ci);
      if(mode === 'lights' && NF && NF.dials && NF.dials[0][1] - 40 < pb && NF.dials[0][1] + 40 > pt) drawDials(c, NF.dials, nk, T.flip);
      c.restore();
    });
  }



  function nhash(a, b){ var v = Math.sin(a*12.9898 + b*78.233)*43758.5453; return v - Math.floor(v); }
  function glowAt(c, x, y, r, rgb, a){
    if(a <= 0.01) return;
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(' + rgb + ',' + (a*0.35).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
  }
  var BULBS = ['255,214,140', '255,120,120', '140,220,140', '130,180,255', '255,200,90', '230,150,255'];



  function drawDials(c, D, nk, flip){
    var now = window.__clockAt || new Date(), mi = now.getMinutes() + now.getSeconds()/60, ho = now.getHours() % 12 + mi/60;
    D.forEach(function(q){
      var sx = flip ? -1 : 1, F = 0.86;
      c.save(); c.transform(q[2]*sx, q[3]*sx, 0, q[4], q[0], q[1]);
      var g = c.createRadialGradient(0, 0, 0.1, 0, 0, F), n = function(a, b){ return Math.round(a + (b - a)*nk); };
      g.addColorStop(0, 'rgb(' + n(250, 255) + ',' + n(243, 236) + ',' + n(226, 184) + ')'); g.addColorStop(1, 'rgb(' + n(228, 246) + ',' + n(217, 200) + ',' + n(196, 124) + ')');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, F, 0, 6.2832); c.fill();
      c.strokeStyle = c.fillStyle = '#3a2822'; c.lineCap = 'butt';
      for(var k = 0; k < 12; k++){ var a = k*Math.PI/6, w = k % 3 === 0; c.lineWidth = w ? 0.13 : 0.07; c.beginPath(); c.moveTo(Math.sin(a)*0.80, -Math.cos(a)*0.80); c.lineTo(Math.sin(a)*(w ? 0.58 : 0.68), -Math.cos(a)*(w ? 0.58 : 0.68)); c.stroke(); }
      c.lineCap = 'round';
      [[ho*Math.PI/6, 0.42, 0.20], [mi*Math.PI/30, 0.68, 0.13]].forEach(function(h){ c.lineWidth = h[2]; c.beginPath(); c.moveTo(-Math.sin(h[0])*0.12, Math.cos(h[0])*0.12); c.lineTo(Math.sin(h[0])*h[1], -Math.cos(h[0])*h[1]); c.stroke(); });
      c.beginPath(); c.arc(0, 0, 0.12, 0, 6.2832); c.fill();
      if(nk > 0){ c.globalCompositeOperation = 'lighter'; glowAt(c, 0, 0, 1.9, '255,206,120', 0.26*nk); }
      c.restore();
    });
  }
  function nightFx(c, N, t, nk, pt, pb, ci){
    var i, k;
    c.save();
    var atl = N.atlas ? C.uiImg(N.atlas) : null;
    (N.wins || []).forEach(function(w, i){
      if(!atl || w[1] > pb || w[1] + w[3] < pt) return;
      var ep = Math.floor((t + i*7.3)/41), on = window.__allWins || nhash(i + ci*31, ep) < 0.62*Math.min(1, nk*1.4);
      if(!on) return;
      var a = nk*(0.9 + 0.1*Math.sin(t*0.7 + i)), tv = nhash(i*3 + ci, 7) < 0.12 ? 0.75 + 0.25*Math.sin(t*9 + i*5)*Math.sin(t*2.3 + i) : 1;
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.92*a*tv;
      var wk = N.wk || 1; c.drawImage(atl, w[4], 0, w[2]*wk, w[3]*wk, w[0], w[1], w[2], w[3]);
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
      glowAt(c, w[0] + w[2]/2, w[1] + w[3]/2, (Math.max(w[2], w[3]) - (wk > 1 ? 10 : 0))*1.2, '255,206,120', 0.22*a*tv);
    });
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1;
    (N.lamps || []).forEach(function(l, i){
      if(l[1] > pb + 40 || l[1] < pt - 40) return;
      var fl = nk*(0.93 + 0.07*Math.sin(t*11 + i*3));
      glowAt(c, l[0], l[1], 30, '255,200,120', 0.6*fl); glowAt(c, l[0], l[1], 7, '255,246,210', 0.95*fl);
      c.save(); c.translate(l[0], l[1] + 34); c.scale(1, 0.45); glowAt(c, 0, 0, 34, '255,190,110', 0.3*fl); c.restore();
    });
    (N.strings || []).forEach(function(sg, si){
      if(Math.max(sg[1], sg[3]) + 20 < pt || Math.min(sg[1], sg[3]) - 20 > pb) return;
      var n = sg[5], mx = (sg[0] + sg[2])/2, my = (sg[1] + sg[3])/2 + sg[4]*2;
      for(k = 0; k < n; k++){
        var u = (k + 0.5)/n, x = (1 - u)*(1 - u)*sg[0] + 2*u*(1 - u)*mx + u*u*sg[2], y = (1 - u)*(1 - u)*sg[1] + 2*u*(1 - u)*my + u*u*sg[3] + sg[6];
        var col = N.trees ? BULBS[(k + si) % BULBS.length] : '255,222,150', tw = 0.75 + 0.25*Math.sin(t*(2.2 + (k % 3)*0.7) + k*1.7 + si);
        glowAt(c, x, y, 9, col, 0.55*nk*tw); glowAt(c, x, y, 2.6, '255,250,230', 0.9*nk*tw);
      }
    });
    (N.spots || []).forEach(function(sp, i){
      if(sp[1] > pb || sp[1] < pt - 80) return;
      var ang = Math.sin(t*0.9 + i*1.7)*0.45, L = 48, hw = 16;
      c.save(); c.translate(sp[0], sp[1]); c.rotate(ang);
      var g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, 'rgba(' + sp[2] + ',' + (0.55*nk).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + sp[2] + ',0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-2, 0); c.lineTo(2, 0); c.lineTo(hw, L); c.lineTo(-hw, L); c.closePath(); c.fill();
      c.restore(); glowAt(c, sp[0], sp[1], 7, sp[2], 0.9*nk);
    });
    (N.glows || []).forEach(function(gw, i){ if(gw[1] - gw[2] > pb || gw[1] + gw[2] < pt) return; glowAt(c, gw[0], gw[1], gw[2], gw[3], 0.55*nk*(0.9 + 0.1*Math.sin(t*1.3 + i))); });
    if(N.cross && N.cross.post[0][1] - 40 < pb && N.cross.post[1][1] + 30 > pt){
      var X0 = N.cross, br = nk*(0.94 + 0.06*Math.sin(t*1.3));
      c.lineCap = 'round'; for(var hq = 10; hq < 66; hq += 5){ c.lineWidth = hq; c.strokeStyle = 'rgba(255,232,180,' + (0.021*br).toFixed(4) + ')'; c.beginPath(); [X0.post, X0.arm].forEach(function(l){ c.moveTo(l[0][0], l[0][1]); c.lineTo(l[1][0], l[1][1]); }); c.stroke(); }
      c.fillStyle = 'rgba(255,214,140,' + (0.17*br).toFixed(3) + ')'; X0.face.forEach(function(f){ c.beginPath(); f.forEach(function(q, n0){ if(n0) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); });
      X0.bulbs.forEach(function(q, n1){ var tw3 = 0.86 + 0.14*Math.sin(t*1.8 + n1*1.3); glowAt(c, q[0], q[1], 6.5, '255,206,120', 0.42*nk*tw3); glowAt(c, q[0], q[1], 2.3, '255,252,236', nk*tw3); });
    }
    (N.faces || []).forEach(function(f){
      if(f[1] - f[3]*2 > pb || f[1] + f[3]*2 < pt) return;
      c.save(); c.translate(f[0], f[1]); c.rotate(f[4]*Math.PI/180); var fc = f[5] || '255,214,140'; c.fillStyle = 'rgba(' + fc + ',' + ((f[6] || 0.34)*nk).toFixed(3) + ')'; c.beginPath(); c.ellipse(0, 0, f[2], f[3], 0, 0, 6.283); c.fill(); c.scale(f[2]/f[3], 1); glowAt(c, 0, 0, f[3]*1.9, fc, (f[7] || 0.3)*nk); c.restore();
    });


    if(N.ff && nk > 0.3) for(k = 0, i = 0; k < N.ff.length; k += 2, i++){
      if(N.ff[k + 1] > pb || N.ff[k + 1] < pt) continue;
      var h1 = nhash(i + 3, ci + 11), per = 4.6 + h1*4.2, tt0 = t/per + nhash(i, 5), cyc = Math.floor(tt0), ph = (tt0 - cyc)*per, fa = C.fireflyAt(ph)*(0.55 + 0.45*nhash(i + 7, cyc)); if(reduceMotion) fa = i % 4 ? 0 : 0.5;
      if(fa < 0.02) continue;
      C.firefly(c, N.ff[k] + (nhash(i + 1, cyc + 3) - 0.5)*62 + Math.sin(ph*2.1 + i)*5, N.ff[k + 1] + (nhash(i + 2, cyc + 9) - 0.5)*34 - ph*7, fa*Math.min(1, (nk - 0.3)*2.2), 2.3);
    }
    if(N.wheel){
      var W = N.wheel, rot = -Math.PI/2;
      if(W[1] - W[3] < pb && W[1] + W[3] > pt) for(k = 0; k < W[4]; k++){
        var a2 = rot + k/W[4]*6.283, x2 = W[0] + Math.cos(a2)*W[2], y2 = W[1] + Math.sin(a2)*W[3], cc = BULBS[(k + Math.floor(t*3)) % BULBS.length], ch = 0.75 + 0.25*Math.sin(t*4 - k*0.9);
        glowAt(c, x2, y2, 9, cc, 0.6*nk*ch); glowAt(c, x2, y2, 2.5, '255,250,235', 0.9*nk);
      }
      if(W[1] - W[3] < pb && W[1] + W[3] > pt) glowAt(c, W[0], W[1], 12, '255,230,180', 0.7*nk);
    }
    if(N.ring && N.hub[1] - 110 < pb && N.hub[1] + 110 > pt){
      for(k = 0; k < N.ring.length; k += 2){ var rc = BULBS[((k >> 1) + Math.floor(t*3)) % BULBS.length], rh2 = 0.75 + 0.25*Math.sin(t*4 - k*0.45);
        glowAt(c, N.ring[k], N.ring[k + 1], 6.5, rc, 0.62*nk*rh2); glowAt(c, N.ring[k], N.ring[k + 1], 2, '255,250,235', 0.95*nk); }
      glowAt(c, N.hub[0], N.hub[1], 11, '255,230,180', 0.5*nk);
    }
    if(N.pts) for(k = 0, i = 0; k < N.pts.length; k += 6, i++){
      var X = N.pts[k], Y = N.pts[k + 1]; if(Y > pb || Y < pt) continue;
      var rs = N.pts[k + 2], cl = N.pts[k + 3] + ',' + N.pts[k + 4] + ',' + N.pts[k + 5], on2;
      if(N.blink){ var wv = Math.sin(t*1.5 + (i % 3)*2.094 + Math.floor(Y/90)*0.8); on2 = 0.16 + 0.84*Math.max(0, Math.min(1, 0.5 + wv*1.5)); }
      else on2 = 0.86 + 0.14*Math.sin(t*1.8 + i*1.3);
      glowAt(c, X, Y, rs*3, cl, 0.62*nk*on2); glowAt(c, X, Y, rs*0.95, '255,250,232', 0.95*nk*on2);
    }
    (N.stars || []).forEach(function(q){ if(q[1] < pb + 20 && q[1] > pt - 20) glowAt(c, q[0], q[1], 16, '255,236,150', 0.8*nk*(0.85 + 0.15*Math.sin(t*2))); });
    (N.trees || []).forEach(function(tr, ti){
      if(tr[1] > pb || tr[2] < pt) return;
      for(k = 0; k < 30; k++){
        var v = nhash(k, ti + 1), hgt = tr[2] - tr[1], yy = tr[1] + hgt*(0.12 + 0.82*Math.sqrt(nhash(k, ti + 9))), half = tr[3]*((yy - tr[1])/hgt)*0.85;
        var xx = tr[0] + (v*2 - 1)*half, tw2 = Math.max(0, Math.sin(t*(1.5 + v*2) + k*2.1));
        glowAt(c, xx, yy, 7, BULBS[k % BULBS.length], 0.7*nk*tw2); glowAt(c, xx, yy, 2, '255,252,240', 0.9*nk*tw2);
      }
      glowAt(c, tr[0], tr[1] + 2, 12, '255,236,150', 0.8*nk*(0.85 + 0.15*Math.sin(t*2)));
    });
    c.restore();
  }
  function drawNight(c, top, bot){
    var nk = nightK(); if(nk <= 0) return;

    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = evMul(1.06*nk); c.fillRect(0, top, G.W, bot - top); c.restore();
  }
  function drawMap(c){
    var d = DISTRICTS[0], i;
    if(!map.feat) buildScenery();
    var top = -map.scroll - 40, bot = G.H - map.scroll + 40;
    c.save(); c.translate(0, map.scroll);
    drawGrounds(c, top, bot);
    drawChapterFx(c, top, bot, 'scene');
    drawNight(c, top, bot);
    drawChapterFx(c, top, bot, 'lights');
    c.restore();
    drawScenery(c);
    drawMarks(c);
    drawSnowbanks(c);
    c.save(); c.translate(0, map.scroll);
    drawPath(c);
    c.restore();
    drawGarlands(c);
    for(i = 0; i < map.zones.length - 1; i++){
      var ry = map.zones[i].top + map.scroll;
      if(ry > -40 && ry < G.H + 40) drawRibbon(c, i + 1, ry);
    }
    map.chests.forEach(function(ch){ drawChest(c, ch); });
    var cur = Math.min(C.save.reached, d.stops), curPos = null, soonV = window.Fresh ? window.Fresh.soon() : null, soonAt = soonV ? soonV.stop : -1, soonPos = null;
    for(i = d.stops; i >= 1; i--){
      var pos = stopPos(i);
      if(pos.y < -70 || pos.y > G.H + 70) continue;
      if(map.walk && i === map.walk.to && map.walk.t < 1.3){
        var gu = C.clamp((map.walk.t - 0.85)/0.45, 0, 1), gs = gu <= 0 ? 0 : C.easeOutBack(gu);
        if(gu <= 0){ var keep = C.save.reached; C.save.reached = i - 1; drawStop(c, i, pos.x, pos.y); C.save.reached = keep; }
        else { c.save(); c.translate(pos.x, pos.y); c.scale(gs, gs); c.translate(-pos.x, -pos.y); drawStop(c, i, pos.x, pos.y); c.restore(); }
      } else drawStop(c, i, pos.x, pos.y);
      if(i <= C.save.reached) placeLabel(c, i, pos.x, pos.y, stopRadius(i));
      if(window.Fresh){ if(i <= C.save.reached) window.Fresh.drawStop(c, i, pos.x, pos.y, stopRadius(i)); else if(soonAt === i) soonPos = pos; }
      if(i === cur) curPos = pos;
    }



    drawStart(c);
    drawFinish(c);
    if(soonPos) window.Fresh.drawSoon(c, soonPos.x, soonPos.y, stopRadius(soonAt), map.time);
    if(map.walk && map.walk.t < 0.9){ var wp = walkPos(); drawToken(c, wp.x, wp.y, stopRadius(cur), true); }
    else if(curPos) drawToken(c, curPos.x, curPos.y, stopRadius(cur));
    if(curPos && !(map.walk && map.walk.t < 0.9)) drawKeeper(c, curPos.x, curPos.y, cur); else map.keeper = null;
    drawBurst(c);
    drawSkyLife(c);
    drawHeader(c);
    map.soon = soonV && !soonPos && window.Fresh.drawPill ? window.Fresh.drawPill(c, G.W, G.H, map.time) : null;
    if(map.soon) map.soon.stop = soonAt;
    if(!(nightK() > 0.4 && mapSeason() === 'summer')) C.drawSnow(c, map.flakes, mapSeason(), nightK());
  }




  var GULL = null;
  function gullParts(im){
    if(GULL) return GULL.ok;
    GULL = {ok:false};
    try {
      var W = im.width, H = im.height, mk = function(fn){ var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'); x.save(); x.beginPath(); fn(x); x.clip(); x.drawImage(im, 0, 0); x.restore(); return cv; };
      var cx = W*0.53, cy = H*0.52, an = -0.29, rx = W*0.47, ry = H*0.135, ax = function(X){ return cy + (X - cx)*Math.tan(an); };

      var upP = function(x){ x.moveTo(-60, -60); x.lineTo(W*0.62, -60); x.lineTo(W*0.62, ax(W*0.62)); x.lineTo(W*0.36, ax(W*0.36)); x.lineTo(W*0.36, H*0.5); x.lineTo(-60, H*0.5); x.closePath(); };
      var dnP = function(x){ x.moveTo(W*0.53, ax(W*0.53)); x.lineTo(W*0.7, ax(W*0.7)); x.lineTo(W*0.7, H*0.56); x.lineTo(W + 60, H*0.56); x.lineTo(W + 60, H + 60); x.lineTo(W*0.53, H + 60); x.closePath(); };
      GULL.up = mk(upP); GULL.dn = mk(dnP);
      var bc = document.createElement('canvas'); bc.width = W; bc.height = H; var bx = bc.getContext('2d');
      bx.drawImage(im, 0, 0); bx.globalCompositeOperation = 'destination-out'; bx.beginPath(); upP(bx); bx.fill(); bx.beginPath(); dnP(bx); bx.fill();
      bx.globalCompositeOperation = 'source-over'; bx.save(); bx.beginPath(); bx.ellipse(cx, cy, rx, ry, an, 0, 6.283); bx.clip(); bx.drawImage(im, 0, 0); bx.restore();
      GULL.body = bc;
      GULL.pu = [W*0.47, H*0.42]; GULL.pd = [W*0.62, H*0.61]; GULL.W = W; GULL.H = H; GULL.ok = true;
    } catch(e){ GULL.ok = false; }
    return GULL.ok;
  }




  function gullWing(c, cv, px, py, tx, ty, turnAt, len){
    var dx = tx - px, dy = ty - py, L = Math.sqrt(dx*dx + dy*dy), ang = Math.atan2(dy, dx), N = 9, i, x, d0, d1;
    for(i = 0; i < N; i++){
      x = (i + 0.5)/N; d0 = i ? L*i/N - 2 : -L; d1 = i === N - 1 ? L*2 : L*(i + 1)/N;
      c.save(); c.translate(px, py); c.rotate(turnAt(x) + ang); c.scale(len, 1);
      c.beginPath(); c.rect(d0, -L*2, d1 - d0, L*4); c.clip();
      c.rotate(-ang); c.translate(-px, -py); c.drawImage(cv, 0, 0); c.restore();
    }
  }
  function gullBeat(p){ return Math.sin(p + 0.45*Math.sin(p)); }
  function drawGull(c, im, tw, th, t, hz){
    var calmG = C.save.calm || reduceMotion, W = GULL.W, H = GULL.H, s = tw/W, f = hz || 2.3, ph = t*f*6.2832;
    var cyc = (t*f) % 10, env = calmG ? 0 : hz ? 1 : cyc < 6 ? Math.min(1, cyc*2, (6 - cyc)*1.4) : 0;
    var w = gullBeat(ph)*env + (1 - env)*0.3;
    c.translate(0, (w*2.6 - (1 - env)*1.5)*s*W/60 + Math.sin(t*1.1)*1.2); c.rotate(Math.sin(t*1.4)*0.03 - w*0.02*env);
    c.scale(s, s); c.translate(-W/2, -H/2);
    var lag = function(x){ return gullBeat(ph - 0.8*x)*env + (1 - env)*0.3; };
    gullWing(c, GULL.up, W*0.56, H*0.42, W*0.04, H*0.07, function(x){ return 0.42*lag(x)*(0.22 + 0.78*Math.pow(x, 1.4)); }, 1 + 0.06*w);
    gullWing(c, GULL.dn, W*0.62, H*0.63, W*0.95, H*0.95, function(x){ return -0.42*lag(x)*(0.25 + 0.75*Math.pow(x, 1.25)); }, 1 - 0.13*w);
    c.drawImage(GULL.body, 0, 0);
  }
  window.__gullTest = function(t, hz){ var im = C.uiImg('sky_gull'); if(!im || !gullParts(im)) return null; var cv = document.createElement('canvas'); cv.width = 340; cv.height = 360; var x = cv.getContext('2d'); x.fillStyle = '#a9cdea'; x.fillRect(0, 0, 340, 360); x.translate(170, 180); drawGull(x, im, 242, 260, t, hz); return cv.toDataURL('image/png'); };
  var GFR = null;
  function gullFrames(){
    if(GFR) return GFR; var im = C.uiImg('sky_gull'); if(!im || !gullParts(im)) return null;
    GFR = []; for(var i = 0; i < 14; i++){ var cv = document.createElement('canvas'), x; cv.width = 132; cv.height = 150; x = cv.getContext('2d'); x.translate(66, 75); drawGull(x, im, 106, 106*im.height/im.width, i/14/2.3, 2.3); GFR.push(cv); }
    return GFR;
  }
  var skyCloud = null, skyBirds = null, skyNextBirds = 4, skyTrav = null, skyNextTrav = 9;
  function cloudSprite(){
    var cv = document.createElement('canvas'), w = 300, h = 170, g = cv.getContext('2d');
    cv.width = w; cv.height = h;
    [[0.32, 0.55, 0.3], [0.55, 0.45, 0.34], [0.74, 0.58, 0.26], [0.48, 0.66, 0.28]].forEach(function(b){
      var x = b[0]*w, y = b[1]*h, r = b[2]*w, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(18,34,52,.5)'); gr.addColorStop(0.55, 'rgba(18,34,52,.32)'); gr.addColorStop(1, 'rgba(18,34,52,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*0.62, 0, 0, Math.PI*2); g.fill();
    });
    return cv;
  }

  var fxPage = null;
  function fxLayer(){
    if(!fxPage){ fxPage = document.createElement('div'); fxPage.id = 'fxPage'; fxPage.setAttribute('aria-hidden', 'true'); (ov.parentNode || document.body).appendChild(fxPage); }
    return fxPage;
  }
  function fxImg(cls, name, style){ return '<img alt="" class="' + cls + '" src="assets/ui/' + name + '.webp" style="' + style + '">'; }
  function partyBurst(host){
    if(reduceMotion || C.save.calm) return;
    var h = '', i, R = Math.random, fw = ['fw_gold', 'fw_red', 'fw_blue', 'fw_green'], bal = ['pt_bal_r', 'pt_bal_y', 'pt_bal_t'],
        fall = ['pt_stream_r', 'pt_stream_t', 'pt_star', 'pt_spark', 'pt_confetti', 'pt_star'];
    for(i = 0; i < 6; i++) h += fxImg('fx-fw', fw[i % 4], 'left:' + (10 + R()*80).toFixed(0) + '%;top:' + (5 + R()*30).toFixed(0) + '%;width:' + (96 + R()*70).toFixed(0) + 'px;animation-delay:' + (0.15 + i*0.2).toFixed(2) + 's');

    var hb = ''; for(i = 0; i < 6; i++) hb += fxImg('fx-bal', bal[i % 3], (i % 2 ? 'right:' : 'left:') + (1 + R()*14).toFixed(0) + '%;width:' + (50 + R()*22).toFixed(0) + 'px;--sw:' + ((i % 2 ? -1 : 1)*(10 + R()*26)).toFixed(0) + 'px;animation-delay:' + (0.2 + i*0.22).toFixed(2) + 's;animation-duration:' + (2.8 + R()*1.1).toFixed(2) + 's');
    for(i = 0; i < 12; i++) h += fxImg('fx-fall', fall[i % 6], 'left:' + (3 + R()*90).toFixed(0) + '%;width:' + (20 + R()*22).toFixed(0) + 'px;--sw:' + ((R() - 0.5)*80).toFixed(0) + 'px;--rot:' + ((R() < 0.5 ? -1 : 1)*(200 + R()*380)).toFixed(0) + 'deg;animation-delay:' + (R()*0.9).toFixed(2) + 's;animation-duration:' + (2.2 + R()*1.2).toFixed(2) + 's');
    var box = document.createElement('div'); box.className = 'fx-party'; box.innerHTML = h; var bf = document.createElement('div'); bf.className = 'fx-party front'; bf.innerHTML = hb; fxLayer().appendChild(bf);
    (host || fxLayer()).insertBefore(box, (host || fxLayer()).firstChild);
    C.haptic && C.haptic([15, 60, 15, 60, 30]);
    setTimeout(function(){ [box, bf].forEach(function(e){ if(e.parentNode) e.parentNode.removeChild(e); }); }, 5400);
  }

  var HARDBG = ['bg_hard', 'bg_hard_snow', 'bg_hard_rush', 'bg_hard_stairs', 'bg_hard_bridge', 'bg_hard_metro'];
  function hardLook(stop, g){
    var k = 0, i; for(i = 1; i < stop; i++) if(isHardStop(i) && !isWallStop(i)) k++;
    var bg = HARDBG[k % HARDBG.length]; if(g && (g.isWall || g.isExam)) bg = 'bg_hard_wall';
    var tc = bg === 'bg_hard_wall' ? 'tc_hard_push' : bg === 'bg_hard_snow' || bg === 'bg_hard_bridge' ? 'tc_hard_wind' : bg === 'bg_hard_rush' || bg === 'bg_hard_metro' ? 'tc_hard_ready' : bg === 'bg_hard_stairs' ? 'tc_hard_push' : 'tc_hard';
    return [bg, tc]; }
  function hardWarm(stop){ for(var i = stop; i < stop + 3; i++) if(isHardStop(i)){ var h = hardLook(i, {isWall:isWallStop(i)}); h.forEach(function(n){ var m = new Image(); m.src = 'assets/ui/' + n + '.webp'; }); return; } }
  function hardSplash(label, sub, pic, cls){
    if(reduceMotion || C.save.calm) return;
    var d = document.createElement('div'); d.className = 'fx-hard' + (cls ? ' ' + cls : '');
    if(!pic && !cls){ var hl = hardLook(gameStop, game); pic = hl[1]; d.classList.add('pg'); if(hl[0]) d.style.backgroundImage = 'url(assets/ui/' + hl[0] + '.webp)'; }
    d.innerHTML = '<img alt="" src="assets/ui/' + (pic || 'tc_hard') + '.webp"><b>' + esc(typeof label === 'string' && label ? label : C.t('hard')) + '</b><small>' + esc(sub || C.tn('hardSplashSub')) + '</small>';
    fxLayer().appendChild(d);
    if(C.snd) C.snd('ui_whoosh', .3, .7); C.haptic && C.haptic([30, 50, 30]);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      setTimeout(function(){ d.classList.add('out'); }, 1400);
      setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1850);
    }); });
  }
  var cloudBusy = 0;



  function softWipe(kind){
    if(reduceMotion || C.save.calm) return;
    var now = performance.now(); if(now - cloudBusy < 600) return; cloudBusy = now;
    var d = document.createElement('div'); d.className = 'fx-veil ' + (kind || 'fade');
    fxLayer().appendChild(d);
    function gone(){ if(d.parentNode) d.parentNode.removeChild(d); }
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('go'); setTimeout(gone, 720); }); });
    setTimeout(gone, 3000);
  }




  var cloudHeld = null;
  function cloudsClose(){
    if(cloudHeld) return;
    var d = document.createElement('div'); d.className = 'fx-clouds closing'; d.innerHTML = cloudsHTML();
    fxLayer().appendChild(d); cloudHeld = d; cloudBusy = 0;
    if(C.snd) C.snd('ui_whoosh', .12, 0.95);
    setTimeout(function(){ if(cloudHeld === d){ cloudHeld = null; d.classList.remove('closing'); d.classList.add('go'); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1400); } }, 3200);
  }
  function cloudsHTML(){
    var sp = '', SPK = [[18, 22], [74, 16], [50, 40], [30, 58], [80, 52], [14, 78], [62, 74], [44, 88]];
    SPK.forEach(function(q, k){ sp += '<img alt="" class="sp" src="assets/ui/' + (k % 3 ? 'pt_spark' : 'pt_star') + '.webp" style="left:' + q[0] + '%;top:' + q[1] + '%;width:' + (16 + (k*7) % 14) + 'px;animation-delay:' + (300 + k*55) + 'ms">'; });
    return '<u class="rays"></u><u class="sun"></u>' + sp +
           fxImg('l', 'fx_cloud2', 'top:-8%;--d:0ms;--k:1.1') + fxImg('r', 'fx_cloud4', 'top:12%;--d:70ms;--k:.92') + fxImg('l', 'fx_cloud1', 'top:36%;--d:130ms;--k:1') +
           fxImg('r', 'fx_cloud2', 'top:50%;--d:40ms;--k:1.12') + fxImg('l', 'fx_cloud4', 'top:70%;--d:160ms;--k:.9') + fxImg('r', 'fx_cloud1', 'top:84%;--d:100ms;--k:1.04') +
           fxImg('r f', 'fx_cloud1', 'top:-16%;--d:30ms;--k:.84') + fxImg('l f', 'fx_cloud4', 'top:20%;--d:90ms;--k:.8') +
           fxImg('r f', 'fx_cloud2', 'top:58%;--d:10ms;--k:.82') + fxImg('l f', 'fx_cloud1', 'top:88%;--d:60ms;--k:.86') +
           '<canvas class="gull" width="232" height="250"></canvas>';
  }
  function cloudsPart(){
    var now = performance.now(), d = cloudHeld; cloudHeld = null;
    if(d){ d.classList.remove('closing'); d.classList.add('held'); cloudBusy = now; }
    else { if(now - cloudBusy < 900) return; cloudBusy = now; d = document.createElement('div'); d.className = 'fx-clouds'; d.innerHTML = cloudsHTML(); fxLayer().appendChild(d); }



    (function(){ var cvG = d.querySelector('canvas.gull'), t0 = performance.now();
      (function fly(){ if(!d.parentNode) return; var im = C.uiImg('sky_gull'), x = cvG.getContext('2d');
        if(im && gullParts(im)){ x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 232, 250); x.translate(116, 125); drawGull(x, im, 176, 190, (performance.now() - t0)/1000 + 0.2, 3.1); }
        requestAnimationFrame(fly); })(); })();


    var heldFor = d.classList.contains('held') ? 40 : 0;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){ d.classList.remove('held'); d.classList.add('go'); if(C.snd) C.snd('ui_whoosh', .12, 1.3); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1400); }, heldFor); }); });
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 4000);
  }
  ['fx_cloud1', 'fx_cloud2', 'fx_cloud4'].forEach(function(n){ var im = new Image(); im.src = 'assets/ui/' + n + '.webp'; if(im.decode) im.decode().catch(function(){}); (cloudsHTML.keep = cloudsHTML.keep || []).push(im); });




  var picHold = 0, picOk = 0, picBg = false;
  function picStart(){ picHold = performance.now() + 4000; picOk = 0; picBg = true; }
  function picFrame(missed){ if(!picHold) return; if(missed || (game && game.waiting && game.waiting())) picOk = 0; else picOk++; if(picOk >= 1 || performance.now() > picHold){ picHold = 0; bgDirty = true; } }
  function whenDrawn(f){ if(picHold && screen === 'game') setTimeout(function(){ whenDrawn(f); }, 60); else f(); }
  function barrierWipe(){
    var now = performance.now(); if(now - cloudBusy < 900) return; cloudBusy = now;
    var d = document.createElement('div'); d.className = 'fx-bars';

    var bh = '';
    for(var i = 0; i < 5; i++) bh += '<i class="' + (i % 2 ? 'r' : 'l') + '" style="top:' + (i*20 - 1) + '%;animation-delay:' + (i*28) + 'ms"><u class="lp a"></u><u class="lp b"></u></i>';
    for(var pj = 1; pj < 5; pj++) bh += '<s class="pf" style="top:' + (pj*20) + '%;left:' + (pj % 2 ? 9 : 91) + '%;animation-delay:' + (90 + pj*28) + 'ms"></s><s class="pf" style="top:' + (pj*20) + '%;left:' + (pj % 2 ? 62 : 38) + '%;animation-delay:' + (120 + pj*28) + 'ms"></s>';
    d.innerHTML = bh;
    fxLayer().appendChild(d);
    if(C.snd) C.snd('ui_whoosh', .34, .62); if(C.sfx.bump) setTimeout(function(){ C.sfx.bump(); }, 110); C.haptic && C.haptic([18, 30, 26]);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){ whenDrawn(function(){ d.classList.add('go'); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1220); }); }, 260); }); });
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 7500);
  }



  var LV_WIPE = {bus:'bars', traffic:'bars', signs:'bars', syrup:'syrup', metro:'doors', plow:'snow', rink:'ice', bagel:'cloth', dep:'shutter', find:'lens', move:'box', cone:'bars', swap:'lens'};

  setTimeout(function(){ ['fx_bar1', 'fx_bar2', 'fx_lamp1', 'fx_lamp0', 'fx_syrup', 'fx_door_l', 'fx_door_r', 'fx_snow', 'fx_ice', 'fx_cloth', 'fx_shutter', 'fx_box_t', 'fx_box_b', 'fx_lens'].forEach(function(n, k){ setTimeout(function(){ try { var im = new Image(); im.decoding = 'async'; im.src = 'assets/ui/' + n + '.webp'; if(k < 7) (levelWipe.keep = levelWipe.keep || []).push(im); } catch(e){} }, k*350); }); }, 3500);
  function levelWipe(id){
    var kind = LV_WIPE[id] || 'bars';
    if(kind === 'bars') return barrierWipe();
    var now = performance.now(); if(now - cloudBusy < 900) return; cloudBusy = now;
    var d = document.createElement('div'); d.className = 'fx-lv ' + kind;
    d.innerHTML = kind === 'doors' ? '<i class="l"><b></b><u></u></i><i class="r"><b></b><u></u></i>' : kind === 'ice' ? '<i class="l"></i><i class="r"></i>' :
                  kind === 'box' ? '<i class="t"><u></u></i><i class="b"><u></u></i>' : '<i></i>';
    fxLayer().appendChild(d);
    var heavy = kind === 'doors' || kind === 'shutter' || kind === 'box';
    if(C.snd) C.snd('ui_whoosh', .3, kind === 'syrup' ? .55 : kind === 'lens' ? 1.4 : .8);
    if(heavy && C.sfx.bump) setTimeout(function(){ C.sfx.bump(); }, 150);
    if(C.haptic) C.haptic(heavy ? [16, 30, 22] : [10, 24]);
    function gone(){ if(d.parentNode) d.parentNode.removeChild(d); }
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){ whenDrawn(function(){ d.classList.add('go'); if(kind === 'lens' && C.sfx.star) C.sfx.star(0); setTimeout(gone, 1120); }); }, 280); }); });
    setTimeout(gone, 7500);
  }

  function irisClose(x, y, ms){
    var d = document.createElement('div'); d.className = 'fx-iris'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.animationDuration = (ms || 380) + 'ms';
    fxLayer().appendChild(d); if(C.snd) C.snd('ui_whoosh', .22, 1.5);

    var st = document.createElement('img'); st.className = 'fx-iris-st'; st.alt = ''; st.src = 'assets/ui/pt_star.webp'; st.style.left = x + 'px'; st.style.top = y + 'px';
    setTimeout(function(){ fxLayer().appendChild(st); if(C.sfx.star) C.sfx.star(0); }, Math.max(0, (ms || 380) - 60));
    setTimeout(function(){ d.classList.add('out'); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); if(st.parentNode) st.parentNode.removeChild(st); }, 420); }, (ms || 380) + 160);
  }

  function canShare(){ return !!(Native && Native.shareImage) || !!(navigator.canShare && window.File && navigator.share); }

  function shareCanvas(cv, text){
    try {
      if(Native && Native.shareImage){ Native.shareImage(cv.toDataURL('image/jpeg', 0.9).split(',')[1], text); logPlay('share'); return; }
      cv.toBlob(function(b){
        var f = new File([b], 'detour.jpg', {type:'image/jpeg'});
        if(navigator.canShare && navigator.canShare({files:[f]})) navigator.share({files:[f], text:text}).catch(function(){}); else toast(C.t('shareNo'));
      }, 'image/jpeg', 0.9);
      logPlay('share');
    } catch(e){ toast(C.t('shareNo')); }
  }
  C.shareCanvas = shareCanvas; C.canShare = canShare;
  var SHARE_URL = 'https://detourmontreal.com'; C.shareUrl = SHARE_URL;


  var SH_POSE = ['tc_trophy', 'tc_party', 'tc_jump', 'tc_star', 'tc_thumb'], SH_CH = {oldmtl:['oldmtl'], port:['port', 'islands'], plateau:['plateau'], mileend:['mileend', 'market'], canal:['lachine'], fest:['fest']};
  function shareScene(p, stop){
    var a = p.area && p.area.en, L = null, k; for(k in MREG) if(MREG[k].indexOf(a) >= 0) L = SH_CH[k]; if(p.season === 'winter' && (!L || L[0] === 'fest')) L = ['xmas']; if(!L) L = ['royal', 'market', 'plateau', 'port'];
    return 'chap_' + L[stop % L.length];
  }
  function shareCard(stop, stars, tries){
    var p = Places.forStop(stop), src = Places.photoSrc(p), pose = SH_POSE[stop % SH_POSE.length], scene = src ? null : shareScene(p, stop), im = RP.shIm && RP.shIm.src0 === src ? RP.shIm : null, need = ['sp_street', 'logo', pose, 'icon_star', 'ui_card'];
    if(scene) need.push(scene);
    if(src && !im){ im = RP.shIm = new Image(); im.src0 = src; im.src = src; }
    if((need.some(function(n){ return !C.uiImg(n); }) || (im && !im.naturalWidth)) && (tries || 0) < 25){ setTimeout(function(){ shareCard(stop, stars, (tries || 0) + 1); }, 100); return; }
    var W = 1080, H = 1350, cv = document.createElement('canvas'), c = cv.getContext('2d'), k0 = W/412, w = 412, h = H/k0; cv.width = W; cv.height = H; c.imageSmoothingQuality = 'high'; c.scale(k0, k0);
    var bg = C.uiImg('sp_street'), lg = C.uiImg('logo'), tc = C.uiImg(pose), st = C.uiImg('icon_star'), ph = scene ? C.uiImg(scene) : im && im.naturalWidth ? im : null;
    c.fillStyle = '#f3c9a8'; c.fillRect(0, 0, w, h);
    if(bg){ var k = Math.max(w/bg.width, h/bg.height); c.save(); if(ph && 'filter' in c) c.filter = 'blur(' + Math.round(5*k0) + 'px)'; var bk = ph ? k*1.08 : k; c.drawImage(bg, (w - bg.width*bk)/2, ph ? (h - bg.height*bk)*0.7 : h - bg.height*bk, bg.width*bk, bg.height*bk); c.restore(); }
    var g = c.createLinearGradient(0, h*0.5, 0, h); g.addColorStop(0, 'rgba(40,24,50,0)'); g.addColorStop(1, 'rgba(40,24,50,.5)'); c.fillStyle = g; c.fillRect(0, h*0.5, w, h*0.5);
    if(lg){ var lw = ph ? 206 : 244, lh = lw*lg.height/lg.width; c.save(); c.shadowColor = 'rgba(40,20,60,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.drawImage(lg, (w - lw)/2, ph ? 14 : 26, lw, lh); c.restore(); }
    if(ph){
      var pw = 334, pq = pw*2/3; c.save(); c.translate(w/2, 226); c.rotate((stop % 2 ? -1 : 1)*0.035); c.shadowColor = 'rgba(40,24,50,.45)'; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = '#fffaf0'; C.rrect(c, -pw/2 - 9, -pq/2 - 9, pw + 18, pq + 18, 14); c.fill(); c.shadowColor = 'transparent';
      C.rrect(c, -pw/2, -pq/2, pw, pq, 7); c.clip(); if(scene) c.drawImage(ph, 0, ph.height*0.09, ph.width, ph.width*2/3, -pw/2, -pq/2, pw, pq); else c.drawImage(ph, -pw/2, -pq/2, pw, pq); c.restore();
    }
    var px = 34, ph2 = 118, py = h - ph2 - 42, pw2 = w - 68;
    var cd = C.uiImg('ui_card');
    if(cd){
      var a1 = 96, b1 = 25, sW = cd.width, sH = cd.height, xs = [[0, a1, px - 4, b1], [a1, sW - a1*2, px - 4 + b1, pw2 + 8 - b1*2], [sW - a1, a1, px + pw2 + 4 - b1, b1]], ys = [[0, a1, py - 4, b1], [a1, sH - a1*2, py - 4 + b1, ph2 + 8 - b1*2], [sH - a1, a1, py + ph2 + 4 - b1, b1]];
      c.save(); c.shadowColor = 'rgba(40,24,50,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 14; c.fillStyle = '#e9dcc2'; C.rrect(c, px + 1, py + 1, pw2 - 2, ph2 - 2, 20); c.fill(); c.restore();
      ys.forEach(function(Y){ xs.forEach(function(X){ c.drawImage(cd, X[0], Y[0], X[1], Y[1], X[2] - 0.2, Y[2] - 0.2, X[3] + 0.4, Y[3] + 0.4); }); });
    } else C.clayCard(c, px, py, pw2, ph2, {d:5});
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    var cap = function(font, txt, x, y, col, mw){ c.font = font; var z = c.measureText(txt), f = z.width > mw ? mw/z.width : 1, H1 = c.measureText('H').actualBoundingBoxAscent; c.save(); c.translate(x, y); c.scale(f, f); c.fillStyle = col; c.fillText(txt, 0, H1/2); c.restore(); };
    cap('600 28px "Fredoka", "Poppins Text", sans-serif', C.t('level') + ' ' + stop, w/2, py + 25, '#4a3b5c', pw2 - 40);
    for(var i = 0; i < 3; i++){
      var R = i === 1 ? 42 : 36, sx = w/2 + (i - 1)*45 - R/2, sy = py + 61 - R/2; if(!st) break;
      c.save(); if(i >= stars){ c.globalAlpha = 0.28; if('filter' in c) c.filter = 'grayscale(1)'; } else { c.shadowColor = 'rgba(120,70,20,.4)'; c.shadowBlur = 7; c.shadowOffsetY = 5; } c.drawImage(st, sx, sy, R, R*st.height/st.width); c.restore();
    }
    cap('700 13.5px "Poppins Text", sans-serif', Places.name(p) + ' · ' + C.t(Games[gameFor(stop)].titleKey), w/2, py + 97, '#6f5f82', pw2 - 36);
    if(tc){ var th = ph ? 122 : 170, tw = th*tc.width/tc.height, tx = ph ? w - tw - 8 : w/2 - tw/2; c.save(); c.shadowColor = 'rgba(40,24,50,.4)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.drawImage(tc, tx, py - th + (ph ? 26 : 6), tw, th); c.restore(); }
    c.shadowColor = 'rgba(40,24,50,.6)'; c.shadowBlur = 10; cap('600 17px "Fredoka", "Poppins Text", sans-serif', C.t('shareDare') + '   ' + SHARE_URL.replace('https://', ''), w/2, h - 20, '#fff', w - 40); c.shadowColor = 'transparent';
    if(window.__shareTest){ window.__shareTest(cv); return; }
    shareCanvas(cv, C.t('shareText').replace('{n}', stop) + ' ' + SHARE_URL);
  }
  window.__fx = {music:function(n){ return musicFor(Places.forStop(n)); }, scratch:function(a){ showScratch(a || function(){}); }, diploma:function(g, a){ showDiploma(g, a || function(){}); }, tag:function(n){ return tagOf(n); }, soft:function(n){ return softAt(n); }, hardAt:function(n){ return isHardStop(n); }, party:function(){ partyBurst(); }, hard:hardSplash, clouds:cloudsPart, veil:softWipe, lv:levelWipe, share:shareCard, canShare:canShare, combo:function(){ return combo.n; }, bars:barrierWipe, iris:irisClose, hello:function(){ mascotSays(0); }, fresh:function(){ return window.Fresh; }, chapter:function(n, cb){ chapterCard(n || chapterNow(), cb); }, school:function(){ window.School.report(); }, klass:function(stop, practice, cb){ window.School.show(stop, {practice:!!practice}, cb || function(){}); }, afterWin:function(cb){ afterWin(cb || function(){}); }, remindTitle:function(){ return C.tn('remindHi', 14); }, tale:function(w, a){ if(window.DetourTale) DetourTale.play(w || 'open', a); }};
  var skySlow = 0, skyOff = false;
  function drawSkyLife(c){
    if(reduceMotion || skyOff) return;
    var fdt = performance.now()/1000 - (drawSkyLife.t || 0);
    if(drawSkyLife.t && fdt < 0.5){ skySlow = fdt > 0.03 ? skySlow + fdt : Math.max(0, skySlow - fdt*0.5); if(skySlow > 2.5){ skyOff = true; skyBirds = null; return; } }
    var nk = nightK(), dark = nk > 0.7; if(dark && !skyTrav && !skyBirds) return;
    var t = performance.now()/1000, k = Math.max(0, 1 - nk/0.7);
    if(!skyCloud) skyCloud = cloudSprite();
    c.save(); c.globalAlpha = 0.17*k;
    for(var i = 0; i < 3; i++){
      var spanX = G.W + 420, spanY = G.H + 520, cw = G.W*(0.78 + i*0.14), chh = cw*0.57;
      var x = ((t*(7 + i*2.5) + i*spanX*0.37) % spanX) - 300 - cw*0.2;
      var y = (((i*523 + map.scroll + t*(2.2 + i)) % spanY) + spanY) % spanY - 260;
      c.drawImage(skyCloud, x, y, cw, chh);
    }
    c.restore();
    var dt = Math.min(0.05, t - (drawSkyLife.t || t)); drawSkyLife.t = t;
    if(!skyBirds){
      if(!dark) skyNextBirds -= dt; if(window.__skyBirdsNow){ window.__skyBirdsNow = 0; skyNextBirds = 0; }
      if(skyNextBirds <= 0 && !dark){
        var dir = Math.random() < 0.5 ? 1 : -1, y0 = G.H*(0.22 + Math.random()*0.45), n = 2 + Math.floor(Math.random()*3);
        skyBirds = {dir:dir, x:dir > 0 ? -40 : G.W + 40, y:y0, v:G.W/(7 + Math.random()*3), list:[]};
        for(var b = 0; b < n; b++) skyBirds.list.push({dx:-dir*(b*34 + Math.random()*10), dy:(b % 2 ? 1 : -1)*b*14 + Math.random()*8, ph:Math.random()*6, s:0.8 + Math.random()*0.35});
      }
    } else {
      var B = skyBirds; B.x += B.dir*B.v*dt;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      B.list.forEach(function(bd){
        var x = B.x + bd.dx, y = B.y + bd.dy + Math.sin(t*1.3 + bd.ph)*6, fl = Math.sin(t*9 + bd.ph), wg = 11*bd.s, up = fl*6*bd.s;
        c.globalAlpha = 0.16*k; c.fillStyle = '#1a2a3a';
        c.beginPath(); c.ellipse(x + 26, y + 46, wg*0.8, 2.2, 0, 0, Math.PI*2); c.fill();

        var gf = gullFrames(); if(!gf){ return; }
        var gw = 40*bd.s, gh = gw*gf[0].height/gf[0].width, beat = (t*1.9 + bd.ph) % 9, fi = beat < 6.5 ? Math.floor(((beat % 1) + 1) % 1*14) : 2;
        c.globalAlpha = 1; c.save(); c.translate(x, y); if(B.dir < 0) c.scale(-1, 1); c.rotate(Math.sin(t*1.1 + bd.ph)*0.06); c.drawImage(gf[fi], -gw/2, -gh/2, gw, gh); c.restore();
      });
      c.restore();
      if((B.dir > 0 && B.x > G.W + 120) || (B.dir < 0 && B.x < -120)){ skyBirds = null; skyNextBirds = 10 + Math.random()*12; }
    }
    if(!skyTrav){
      if(!dark) skyNextTrav -= dt; if(window.__skyTravNow){ skyNextTrav = 0; }
      if(skyNextTrav <= 0 && !dark){
        var kinds = [['sky_balloon', 13, 70], ['sky_plane', 72, 92], ['sky_gull', 52, 60], ['sky_kite', 20, 64]], kd = kinds[window.__skyTravNow ? window.__skyTravNow - 1 : Math.floor(Math.random()*4)];
        window.__skyTravNow = 0;
        var td = kd[0] === 'sky_balloon' || kd[0] === 'sky_kite' ? 1 : (Math.random() < 0.5 ? 1 : -1);
        if(kd[0] === 'sky_plane' && screen === 'map' && ov.hidden && C.snd) C.snd('ui_whoosh', .1, .45);
        skyTrav = {n:kd[0], v:kd[1], w:kd[2], dir:td, x:td > 0 ? -70 : G.W + 70, y:G.H*(0.2 + Math.random()*0.4), ph:Math.random()*6}; C.uiImg(kd[0]);
      }
    } else {
      var TV = skyTrav, tim = C.uiImg(TV.n); TV.x += TV.dir*TV.v*dt;
      if(tim){
        var tw = TV.w, th = tw*tim.height/tim.width, ty = TV.y + Math.sin(t*1.1 + TV.ph)*7;
        c.save(); c.globalAlpha = 0.15*k; c.fillStyle = '#1a2a3a'; c.beginPath(); c.ellipse(TV.x + 30, ty + th*0.5 + 58, tw*0.36, 5, 0, 0, Math.PI*2); c.fill();
        c.globalAlpha = 1; c.translate(TV.x, ty); if(TV.dir < 0) c.scale(-1, 1);
        if(TV.n === 'sky_gull' && gullParts(tim)){ drawGull(c, tim, tw, th, t + TV.ph); }
        else if(TV.n === 'sky_plane'){ c.rotate(Math.sin(t*1.4 + TV.ph)*0.04 - 0.03); drawPlane(c, tim, tw, th, t); }
        else { c.rotate(Math.sin(t*1.4 + TV.ph)*0.045); c.drawImage(dusked(TV.n), -tw/2, -th/2, tw, th); }
        c.restore();
      }
      if(TV.x > G.W + 90 || TV.x < -90){ skyTrav = null; skyNextTrav = 14 + Math.random()*18; }
    }
  }


  var planeCut = null;
  function drawPlane(c, im, tw, th, t){
    if(!planeCut){
      planeCut = document.createElement('canvas'); planeCut.width = im.width; planeCut.height = im.height;
      var x = planeCut.getContext('2d'), W = im.width, H = im.height; x.drawImage(im, 0, 0);
      x.clearRect(W*0.9, 0, W*0.1, H*0.362); x.clearRect(W*0.9, H*0.515, W*0.1, H*0.32);
    }
    c.drawImage(planeCut, -tw/2, -th/2, tw, th);
    var hx = -tw/2 + tw*0.93, hy = -th/2 + th*0.44, R = th*0.33, a = t*17, bw = tw*0.03, al = c.globalAlpha;
    c.globalAlpha = al*0.3; c.fillStyle = '#f6f1e6'; c.beginPath(); c.ellipse(hx, hy, bw*0.8, R, 0, 0, Math.PI*2); c.fill();
    c.globalAlpha = al;
    for(var b = 0; b < 2; b++){
      var s = Math.cos(a + b*Math.PI), len = R*s;
      c.fillStyle = b ? '#e6dfd0' : '#f8f4ea';
      c.beginPath(); c.ellipse(hx, hy + len/2, bw*(0.42 + 0.3*Math.abs(Math.sin(a))), Math.abs(len)/2 + 0.6, 0, 0, Math.PI*2); c.fill();
    }
  }





  var LMK = {}, LMK_BAD = {};
  function paintedMark(id){
    if(LMK[id] !== undefined) return LMK[id];
    LMK[id] = null;
    try {
      var im = new Image();
      im.onload = function(){
        var dim = im;
        try {
          var cv2 = document.createElement('canvas'); cv2.width = im.width; cv2.height = im.height;
          var x2 = cv2.getContext('2d'); x2.filter = 'grayscale(0.75) brightness(1.08)'; x2.drawImage(im, 0, 0); dim = cv2;
        } catch(e){}
        LMK[id] = {img:im, dim:dim};
      };
      im.onerror = function(){ LMK_BAD[id] = 1; };
      im.src = 'assets/ui/lm_' + id + '.webp';
    } catch(e){}
    return null;
  }


  function footbridgeX(ry){
    var px = pathXAt(ry), sides = px > G.W/2 ? [66, G.W - 66] : [G.W - 66, 66];
    for(var k = 0; k < 2; k++){
      var bx = sides[k];
      if(Math.abs(bx - px) < 96) continue;
      var clash = (map.marks || []).some(function(mk){ return Math.abs(mk.y - ry) < 130 && Math.abs((mk.side ? G.W - 58 : 58) - bx) < 80; });
      if(!clash) return bx;
    }
    return null;
  }
  function drawMarks(c){
    if(!map.marks) return;
    var K = window.Kit3D, reached = C.save.reached;
    for(var i = 0; i < map.marks.length; i++){
      var mk = map.marks[i], y = mk.y + map.scroll;
      if(y < -120 || y > G.H + 60) continue;
      var x = mk.side ? G.W - 58 : 58, h = 58, open = mk.stop <= reached;
      var pm = paintedMark(mk.lm);
      if(!pm && !LMK_BAD[mk.lm]) continue;
      if(pm){
        var pw = Math.min(90, 120*pm.img.width/pm.img.height), ph = pm.img.height*pw/pm.img.width;
        c.save(); if(!open) c.globalAlpha = 0.8;
        baseShadow(c, x, y + 30, pw);
        c.drawImage(open ? pm.img : pm.dim, x - pw/2, y + 30 - ph, pw, ph);
        c.restore();
        continue;
      }
      c.save(); if(!open) c.globalAlpha = 0.5;
      var sp = K && K.available() ? K.landmarkSprite(mk.lm, true) : null;
      if(sp){
        var sc = Math.min(h/sp.h, 104/sp.w);
        c.drawImage(sp.img, x - sp.ax*sc, y + 18 - sp.ay*sc, sp.w*sc, sp.h*sc);
      } else Places.silhouette(c, mk.lm, x, y + 18, h*0.9, '#8d9aab', '#ffffff');
      c.restore();
    }
  }

  function placeLabel(c, i, x, y, r){
    var name = Places.name(Places.forStop(i));
    if(!name) return;
    c.save();
    c.font = '800 10.5px "Poppins Text", sans-serif';
    var w = Math.min(130, c.measureText(name).width + 14), left = x > G.W/2;
    var lx = left ? x - r - 8 - w : x + r + 8, ly = y - 9;

    c.shadowColor = 'rgba(70,46,20,.22)'; c.shadowBlur = 5; c.shadowOffsetY = 2;
    c.fillStyle = evC('#dccab0'); C.rrect(c, lx, ly + 2.5, w, 18, 9); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = evC('#fffaf1', 0.85); C.rrect(c, lx, ly, w, 18, 9); c.fill();
    c.fillStyle = 'rgba(255,255,255,' + (0.85*(1 - 0.75*evStep()/8)).toFixed(2) + ')'; C.rrect(c, lx + 4, ly + 2, w - 8, 5, 2.5); c.fill();
    var gp8 = C.grainPattern && C.grainPattern(c); if(gp8){ c.save(); c.globalAlpha = 0.55; c.fillStyle = gp8; C.rrect(c, lx, ly, w, 18, 9); c.fill(); c.restore(); }
    c.fillStyle = evC('#34404f'); c.textAlign = 'center'; c.textBaseline = 'middle';
    C.fitText(c, name, lx + w/2, ly + 9.5, w - 10);
    c.restore();
  }


  function drawBMX(c, x, y, r, accent){
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    var wr = r*0.42;
    c.strokeStyle = '#2a2f37'; c.lineWidth = r*0.13;
    c.beginPath(); c.arc(-r*0.62, r*0.42, wr, 0, Math.PI*2); c.stroke();
    c.beginPath(); c.arc(r*0.62, r*0.42, wr, 0, Math.PI*2); c.stroke();
    c.strokeStyle = accent || '#e8413c'; c.lineWidth = r*0.11;
    c.beginPath(); c.moveTo(-r*0.62, r*0.42); c.lineTo(-r*0.05, r*0.42); c.lineTo(r*0.42, -r*0.12); c.lineTo(-r*0.3, -r*0.08); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(r*0.42, -r*0.12); c.lineTo(r*0.62, r*0.42); c.moveTo(r*0.42, -r*0.12); c.lineTo(r*0.36, -r*0.42); c.lineTo(r*0.5, -r*0.42); c.stroke();
    c.strokeStyle = '#36598f'; c.lineWidth = r*0.15;
    c.beginPath(); c.moveTo(-r*0.18, -r*0.55); c.lineTo(r*0.12, -r*0.1); c.lineTo(-r*0.05, r*0.42); c.stroke();
    c.strokeStyle = '#1fb5a8'; c.lineWidth = r*0.2;
    c.beginPath(); c.moveTo(-r*0.18, -r*0.55); c.lineTo(r*0.15, -r*0.95); c.stroke();
    c.strokeStyle = '#c98e66'; c.lineWidth = r*0.1;
    c.beginPath(); c.moveTo(r*0.12, -r*0.88); c.lineTo(r*0.45, -r*0.42); c.stroke();
    c.fillStyle = '#ff6b1a'; c.beginPath(); c.arc(r*0.26, -r*1.12, r*0.2, Math.PI*1.05, Math.PI*2.05); c.fill();
    c.restore();
  }
  function gameIcon(c, kind, x, y, r){
    c.save(); c.translate(x, y);
    if(kind === 'metro'){
      [['#86cf9c', -r*.42], ['#f5b07c', 0], ['#8cbbe6', r*.42]].forEach(function(l){
        c.strokeStyle = l[0]; c.lineWidth = r*.24; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-r*.75, l[1]); c.lineTo(r*.75, l[1]); c.stroke();
      });
      c.fillStyle = '#fff'; c.strokeStyle = '#1b2331'; c.lineWidth = r*.1;
      c.beginPath(); c.arc(0, 0, r*.2, 0, Math.PI*2); c.fill(); c.stroke();
    } else if(kind === 'run'){
      drawBMX(c, 0, r*0.08, r*0.78);
    } else if(kind === 'syrup'){
      c.fillStyle = '#efe4cf'; C.rrect(c, -r*.42, -r*.3, r*.84, r*.95, r*.2); c.fill(); c.fillRect(-r*.16, -r*.62, r*.32, r*.36);
      c.fillStyle = '#c97f33'; C.rrect(c, -r*.42, r*.12, r*.84, r*.53, r*.18); c.fill();
    } else if(kind === 'plow'){
      c.fillStyle = '#e8792a'; C.rrect(c, -r*.45, -r*.42, r*1.0, r*.8, r*.18); c.fill();
      c.fillStyle = '#2a3b52'; C.rrect(c, -r*.05, -r*.28, r*.42, r*.3, r*.08); c.fill();
      c.fillStyle = '#f6c945'; c.fillRect(-r*.8, -r*.6, r*.24, r*1.2);
      c.fillStyle = '#2b3342'; c.beginPath(); c.arc(-r*.2, r*.45, r*.16, 0, Math.PI*2); c.arc(r*.35, r*.45, r*.16, 0, Math.PI*2); c.fill();
    } else if(kind === 'traffic'){
      c.strokeStyle = '#1f7a31'; c.lineWidth = r*.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-r*.8, 0); c.lineTo(r*.8, 0);
      c.moveTo(0, -r*.8); c.lineTo(0, r*.8); c.stroke();
      c.fillStyle = '#36b44a';
      c.beginPath(); c.arc(0, 0, r*.36, 0, Math.PI*2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, 0, r*.15, 0, Math.PI*2); c.fill();
    } else if(kind === 'find'){
      c.strokeStyle = '#6a3a9a'; c.lineWidth = r*.17;
      c.beginPath(); c.arc(-r*.12, -r*.12, r*.46, 0, Math.PI*2); c.stroke();
      c.beginPath(); c.moveTo(r*.22, r*.22); c.lineTo(r*.72, r*.72);
      c.lineCap = 'round'; c.stroke();
      c.fillStyle = '#9a5fd0';
      c.beginPath(); c.arc(-r*.12, -r*.12, r*.3, 0, Math.PI*2); c.fill();
    } else if(kind === 'bus'){
      c.fillStyle = '#2f6fe0';
      C.rrect(c, -r*.8, -r*.55, r*1.6, r*1.0, r*.3); c.fill();
      c.fillStyle = '#ffffff';
      C.rrect(c, -r*.58, -r*.34, r*.46, r*.34, r*.1); c.fill();
      C.rrect(c, r*.12, -r*.34, r*.46, r*.34, r*.1); c.fill();
      c.fillStyle = '#1c469c';
      c.beginPath(); c.arc(-r*.42, r*.5, r*.2, 0, Math.PI*2); c.fill();
      c.beginPath(); c.arc(r*.42, r*.5, r*.2, 0, Math.PI*2); c.fill();
    } else {
      c.strokeStyle = '#8d99a8'; c.lineWidth = r*.16;
      c.beginPath(); c.moveTo(0, -r*.1); c.lineTo(0, r*.72); c.stroke();
      C.shapePath(c, 'octagon', 0, -r*.22, r*.52);
      c.fillStyle = '#d6362b'; c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = r*.1; c.stroke();
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 ' + (r*.3) + 'px "Poppins Text", sans-serif';
      c.fillText('ARRÊT', 0, -r*.2);
    }
    c.restore();
  }
  function starShape(c, x, y, r, filled){
    C.shapePath(c, 'star', x, y, r);
    c.fillStyle = filled ? '#ffd34d' : 'rgba(255,255,255,.55)'; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = filled ? '#b8860b' : 'rgba(80,94,110,.5)'; c.stroke();
  }


  var mixT = 9;
  function update(dt){
    C.fx.update(Math.min(dt, 0.05));
    if((mixT += dt) > 0.7){ mixT = 0; C.nightMix(nightK()); }
    if(screen === 'map'){
      map.time += dt;
      for(var bi = map.burst.length - 1; bi >= 0; bi--){
        var bb = map.burst[bi]; bb.t += dt; bb.vy += 620*dt; bb.x += bb.vx*dt; bb.y += bb.vy*dt;
        if(bb.t > 1.1) map.burst.splice(bi, 1);
      }
      C.stepSnow(map.flakes, dt, G.W, G.H, mapSeason());

      map.ambT = (map.ambT || 0) - dt;
      if(map.ambT <= 0 && map.zones && C.setAmbience){
        map.ambT = 0.5;
        var kz = zoneDef(zoneAtY(G.H*0.5 - map.scroll)).kind, an = {river:'amb_water', islands:'amb_water', park:'amb_park', festival:'amb_fest'}[kz] || null;
        if(an !== map.amb){ map.amb = an; C.setAmbience(an); }
      }
      if(map.walk){
        var wk = map.walk, was = wk.t; wk.t += dt;
        if(was < 0 && wk.t >= 0) C.snd && (window.Ride && Ride.riding() ? C.snd(Ride.WHO[Ride.of(Ride.segOf(wk.to))].snd, .35, 1.1) : C.snd('ui_whoosh', .35, 1.1));
        if(was < 0.9 && wk.t >= 0.9){
          var np = stopPos(wk.to); C.sfx.clear(); C.haptic(12);
          for(var nb = 0; nb < 16; nb++){ var an = nb/16*TAU; map.burst.push({x:np.x, y:np.y - map.scroll, vx:Math.cos(an)*(90 + Math.random()*80), vy:Math.sin(an)*(90 + Math.random()*80) - 120, t:0, r:4 + Math.random()*3}); }
        }
        if(wk.t > 1.5) map.walk = null;
      }
      if(!map.walk && window.DetourFilm && !DetourFilm.playing() && ov.hidden && !pendingPlace && C.save.dishes < dishesEarned()){
        var di = C.save.dishes; C.save.dishes = di + 1; C.persist(); DetourFilm.postcard(di);
      }
      if(map.target != null && !map.drag){
        map.scroll += (map.target - map.scroll)*(1 - Math.exp(-dt*9));
        if(Math.abs(map.target - map.scroll) < .5){ map.scroll = map.target; map.target = null; }
      }
      return;
    }
    if(game && C.amb) C.amb.step(dt);
    if(game && !paused && !(picHold && screen === 'game')){
      if(window.Lesson) Lesson.tick(dt);
      if(!(window.Lesson && Lesson.holds())){ game.update(dt); if(window.Rescue && Rescue.active()) Rescue.update(dt); if(window.Limit && Limit.active()) Limit.update(dt); if(window.Crew) Crew.update(dt); }
      if(game.status === 'play' && !document.hidden) C.save.playS = (C.save.playS || 0) + dt;
    }
    coachTick(dt);
  }



  var combo = {n:0, t:0};
  function cheerY(y){ var a = game && game.praiseAt && game.praiseAt(); return a ? a.y : y; } function cheerW(w){ var a = game && game.praiseAt && game.praiseAt(); return a ? a.w : w; }
  function comboGood(){
    if(screen !== 'game' || !game || game.status !== 'play' || game.isEndless) return;
    var now = performance.now(); if(now - combo.t < 260) return;
    combo.n = now - combo.t < 7000 ? combo.n + 1 : 1; combo.t = now; goldRun(combo.n);
    var m = combo.n; if(!(m === 3 || m === 5 || (m >= 8 && (m - 8) % 4 === 0))) return;
    var word = m === 3 ? 'bravo' : m === 5 ? 'super' : 'wow', px = G.W/2, py = Math.max(96, G.H*0.27), pA = game.praiseAt && game.praiseAt(); if(pA) py = pA.y;
    C.fx.praise(word, px, py, {w:pA ? pA.w : Math.min(200, G.W*0.5), T:1.15}); if(window.Fresh) window.Fresh.praise(m);
    C.fx.burst(px, py + 8, m >= 8 ? 20 : 12, 'mix', {size:16, spread:3.4});
    setTimeout(function(){ if(C.sfx.star) C.sfx.star(m === 3 ? 0 : m === 5 ? 1 : 2); }, 90); C.haptic([10, 24, 14]);
  }

  function freeHelp(ids){
    if(!game || !game.booster || !game.boosterState) return false;
    var pick = null; ids.forEach(function(id){ if(pick || (game.boosters || []).indexOf(id) < 0) return; var st = game.boosterState(id); if(st && !st.disabled && !st.on) pick = id; });
    if(!pick) return false;
    var c0 = C.save.coins, ok = false; C.save.coins = c0 + 100000;
    try { ok = !!game.booster(pick); } catch(e){ ok = false; }
    C.save.coins = c0; C.persist(); refresh(); return ok;
  }


  var stuck = {t:0, n:0};
  function stuckTick(dt){
    if(screen !== 'game' || !game || paused || !ov.hidden || pendingPlace || game.status !== 'play'){ stuck.t = 0; return; }
    stuck.t += dt; PG.tick = (PG.tick || 0) + dt; if(PG.tick > 0.25){ PG.tick = 0; paintProgress(); }
    if(stuck.t < 15 || stuck.on || (gameStop >= 100 && !game.isDaily) || C.save.hints === false || (window.Lesson && Lesson.active())) return;
    if(stuck.n >= 1 && failsAt(gameStop) < 2) return;
    glowHelp();
  }

  function glowHelp(){
    var id = ['hint', 'zoom', 'hat', 'undo'].filter(function(h){ if((game.boosters || []).indexOf(h) < 0) return false; var st = game.boosterState(h); return st && !st.disabled && !st.on; })[0], b = id && bar.querySelector('[data-boost="' + id + '"]');
    if(!b) return; stuck.on = id; stuck.n++; b.classList.add('teach'); refresh(); if(C.sfx.press) C.sfx.press(); if(window.Fresh && window.Fresh.palReact) window.Fresh.palReact('think', 1500);
  }
  function glowOff(){ if(!stuck.on) return; stuck.on = ''; stuck.t = 0; var b = bar.querySelector('.boost.teach'); if(b) b.classList.remove('teach'); }
  function comboBad(){ if(window.Crew && Crew.bad()) return; combo.n = 0; if(window.Fresh && screen === 'game') window.Fresh.miss(); }
  (function(){
    ['clear', 'park'].forEach(function(k){ var f = C.sfx[k]; if(f) C.sfx[k] = function(){ comboGood(); return f.apply(this, arguments); }; });
    ['bump', 'bumpTone', 'lose', 'crash'].forEach(function(k){ var f = C.sfx[k]; if(f) C.sfx[k] = function(){ comboBad(); return f.apply(this, arguments); }; });
    var GOOD = {pack:1, crate_done:1, found:1, happy:1, register:1}, s0 = C.snd;
    if(s0) C.snd = function(n){ if(GOOD[n]) comboGood(); return s0.apply(this, arguments); };
    ['fx_bravo', 'fx_super', 'fx_wow'].forEach(function(n){ C.uiImg(n); });
  })();
  var shakeEnd = 0;

  var popT0 = 0, wipeEl = null;
  function screenIn(from){
    if(reduceMotion || C.save.calm) return;
    if(screen === 'game') levelWipe(game && game.isDaily ? dayGame() : game && game.isJigsaw ? 'move' : game && game.isEndless ? 'syrup' : gameFor(gameStop)); else if(from === 'home' || from == null) cloudsPart(); else softWipe('sweep');
    popT0 = performance.now();
    if(!wipeEl){ wipeEl = document.createElement('div'); wipeEl.id = 'wipe'; document.body.appendChild(wipeEl); }
    wipeEl.classList.remove('off'); wipeEl.classList.add('on'); void wipeEl.offsetWidth;
    requestAnimationFrame(function(){ wipeEl.classList.remove('on'); wipeEl.classList.add('off'); });
  }
  function render(){
    var miss0 = C.uiImg.miss; if(picHold && picBg) bgDirty = true;
    if(window.Kit3D) window.Kit3D.setBudget(4);
    ctx.setTransform(1,0,0,1,0,0);
    if(bgDirty){
      bgx.setTransform(1,0,0,1,0,0); bgx.clearRect(0,0,bg.width,bg.height);
      bgx.setTransform(dpr*k,0,0,dpr*k,0,0);
      if(C.amb) C.amb.clear();
      if(screen === 'map') paintMapStatic(bgx); else if(game){ game.paintStatic(bgx); if(C.night){ eveningOver(bgx); if(game.nightOver) game.nightOver(bgx); C.evePic = {cv:bg, q:dpr*k, n:(C.evePic ? C.evePic.n : 0) + 1}; } }
      bgDirty = false; picBg = C.uiImg.miss !== miss0;
    }
    ctx.clearRect(0,0,cv.width,cv.height);
    var sl = (shakeEnd - performance.now())/1000, ox = 0, oy = 0;
    if(sl > 0 && screen === 'game' && !reduceMotion){ var sa = Math.min(7, sl*16), sp = performance.now()/1000*38; ox = Math.sin(sp*1.3)*sa*dpr*k; oy = Math.cos(sp*1.1)*sa*dpr*k; }
    var pu = popT0 ? (performance.now() - popT0)/420 : 1, ps = 1;
    if(pu < 1){ ps = 0.94 + 0.06*C.easeOutBack(Math.max(0, pu)); var cx0 = cv.width/2, cy0 = cv.height*0.55; ox = ox + cx0*(1 - ps); oy = oy + cy0*(1 - ps); } else popT0 = 0;
    ctx.setTransform(ps, 0, 0, ps, ox, oy);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(dpr*k*ps,0,0,dpr*k*ps,ox,oy);
    if(screen === 'map') drawMap(ctx);
    else if(game){ if(C.amb && !reduceMotion){ C.amb.q = C.save.gfx === 'fast' || rsStep() >= 2 ? 0.5 : 1; C.amb.draw(ctx); } game.draw(ctx); if(game.clayLight && C.save.gfx !== 'fast' && rsStep() < 3) clayLight(ctx); else if(C.night && gameKind() !== 'find'){ ctx.fillStyle = 'rgba(22,18,66,.13)'; ctx.fillRect(0, 0, G.W, G.H); } if(window.Rescue && Rescue.active()) Rescue.draw(ctx, G); if(window.Limit && Limit.active()) Limit.draw(ctx, G); C.fx.draw(ctx); if(window.Lesson) Lesson.draw(ctx, G); drawCoach(ctx); }
    if(picHold && screen === 'game') picFrame(C.uiImg.miss !== miss0);
  }








  function applyNight(){
    var on = nightK() > 0.5, was = C.night; C.night = on;
    document.documentElement.classList.toggle('night', on);
    if(was !== on) bgDirty = true; return was !== on;
  }
  C.night = false;


  var nightHid = 0; document.addEventListener('visibilitychange', function(){
    if(document.hidden){ nightHid = Date.now(); return; } var gone = nightHid ? Date.now() - nightHid : 0; nightHid = 0;
    if((gone > 60000 || window.__awayTest) && applyNight() && lastT > 0) layout();
  });

  var EVE = {};
  C.eveIm = function(im, id, f){
    var w = im && (im.naturalWidth || im.width); if(!C.night || !w) return im;
    if(EVE[id] && EVE[id].from === im) return EVE[id];
    var cv2 = document.createElement('canvas'), x, q = function(v){ return Math.round(255 - (255 - v)*(f || 1)); }; cv2.width = w; cv2.height = im.naturalHeight || im.height; x = cv2.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + q(128) + ',' + q(122) + ',' + q(178) + ')'; x.fillRect(0, 0, w, cv2.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); cv2.from = im; return (EVE[id] = cv2);
  };
  C.ink = function(day, eve){ return C.night ? eve || '#f0eafc' : day; };
  setInterval(function(){ if(screen !== 'game' || !game || C.save.night) applyNight(); }, 20000);
  var EVE_K = {bus:0.55, traffic:0.45, run:0.5, jig:0.4, metro:0.85};
  function gameKind(){ return !game ? '' : game.isJigsaw ? 'jig' : game.isDaily ? dayGame() : game.isEndless ? 'syrup' : gameStop ? gameFor(gameStop) : ''; }
  function eveningOver(x){
    var W = bg.width, H = bg.height, kd = gameKind(), f = EVE_K[kd] || 1, g, mix = function(r, gr, b, a){ a *= f; return 'rgb(' + Math.round(255 - (255 - r)*a) + ',' + Math.round(255 - (255 - gr)*a) + ',' + Math.round(255 - (255 - b)*a) + ')'; };
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'multiply';
    if(kd === 'find'){ x.fillStyle = 'rgb(176,170,210)'; x.fillRect(0, 0, W, H);
      if(G.panes && G.paneW){ var q = dpr*k; x.fillStyle = 'rgb(118,112,170)'; x.beginPath(); x.rect(0, 0, W, H); G.panes.forEach(function(P){ x.rect(P.x*q, P.y*q, G.paneW*q, G.paneH*q); }); x.fill('evenodd'); }
      x.restore(); return; }
    g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(92, 98, 168, 1)); g.addColorStop(0.45, mix(128, 122, 172, 1)); g.addColorStop(1, mix(84, 84, 146, 1));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'soft-light';
    g = x.createRadialGradient(W/2, H*0.42, 0, W/2, H*0.42, H*0.5); g.addColorStop(0, 'rgba(255,196,120,.5)'); g.addColorStop(0.5, 'rgba(255,170,96,.2)'); g.addColorStop(1, 'rgba(20,20,70,.28)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.restore();
  }
  var lightCv = null, lightKey = '';
  function clayLight(c){
    var key = Math.round(G.W) + 'x' + Math.round(G.H) + (C.night ? 'n' : '');
    if(lightKey !== key){ lightKey = key; lightCv = makeLight(Math.round(G.W), Math.round(G.H)); }
    if(lightCv) c.drawImage(lightCv, 0, 0, G.W, G.H);
  }
  function makeLight(W, H){
    try{
      var cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
      var x = cv2.getContext('2d');
      if(C.night){
        var nr = Math.hypot(W, H)/2, ng = x.createRadialGradient(W/2, H*0.46, 0, W/2, H*0.46, nr*1.05);
        ng.addColorStop(0, 'rgba(54,34,64,.08)'); ng.addColorStop(0.55, 'rgba(26,20,70,.14)'); ng.addColorStop(1, 'rgba(10,8,44,.42)');
        x.fillStyle = ng; x.fillRect(0, 0, W, H); return cv2;
      }
      var top = x.createLinearGradient(0, 0, 0, H*0.5);
      top.addColorStop(0, 'rgba(255,236,204,.16)'); top.addColorStop(1, 'rgba(255,236,204,0)');
      x.fillStyle = top; x.fillRect(0, 0, W, H*0.5);
      var r = Math.hypot(W, H)/2, vg = x.createRadialGradient(W/2, H*0.46, r*0.5, W/2, H*0.46, r*1.05);
      vg.addColorStop(0, 'rgba(60,36,18,0)'); vg.addColorStop(0.7, 'rgba(60,36,18,.10)'); vg.addColorStop(1, 'rgba(50,30,14,.26)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      var gp = C.grainPattern ? C.grainPattern(x) : null;
      if(gp){ x.globalAlpha = 0.45; x.fillStyle = gp; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      return cv2;
    }catch(e){ return null; }
  }
  var lastT = performance.now();
  function frame(now){
    requestAnimationFrame(frame);
    if(window.Kit3D && window.Kit3D.frameCap) window.Kit3D.frameCap(C.save.battery ? 1000/30 : 0);
    if(C.save.battery && now - lastT < 1000/30 - 4) return;
    var raw = now - lastT, dt = Math.min(.05, Math.max(0, raw/1000)); lastT = now;
    var w0 = performance.now();
    try{ update(dt); render(); stuckTick(dt); }catch(err){ console.error(err); }
    if(fpsEl) fpsTick(raw, performance.now() - w0);
    govern(raw, now);
  }


  var fpsEl = null, fpsBuf = [], fpsTaps = [];
  function fpsTick(gap, work){
    fpsBuf.push([performance.now(), gap, work]);
    var cut = performance.now() - 2000; while(fpsBuf.length && fpsBuf[0][0] < cut) fpsBuf.shift();
    if(fpsBuf.length % 10) return;
    var worst = 0, wsum = 0; fpsBuf.forEach(function(f){ worst = Math.max(worst, f[1]); wsum += f[2]; });
    var span = Math.max(0.25, (performance.now() - fpsBuf[0][0])/1000 + 1/60), fpsNow = Math.round(fpsBuf.length/Math.min(2, span));
    fpsEl.textContent = fpsNow + ' fps · slowest ' + Math.round(worst) + ' ms · draw ' + (wsum/fpsBuf.length).toFixed(1) + ' ms';
    fpsEl.style.background = fpsNow >= 55 ? 'rgba(30,120,60,.85)' : fpsNow >= 40 ? 'rgba(170,120,20,.9)' : 'rgba(170,40,40,.9)';
  }
  function toggleFps(){
    if(fpsEl){ fpsEl.remove(); fpsEl = null; C.save.fps = 0; C.persist(); return; }
    fpsEl = document.createElement('div'); fpsEl.className = 'fpsmeter'; fpsEl.textContent = '…'; document.body.appendChild(fpsEl); C.save.fps = 1; C.persist();
  }
  coinBox.addEventListener('pointerdown', function(){
    var t = performance.now(); fpsTaps = fpsTaps.filter(function(x){ return t - x < 2000; }); fpsTaps.push(t);
    if(fpsTaps.length >= 5){ fpsTaps = []; toggleFps(); }
  });
  setTimeout(function(){ if(C.save.fps && !fpsEl) toggleFps(), C.save.fps = 1; }, 0);

  document.addEventListener('pointerdown', function(e){
    var b = e.target && e.target.closest && e.target.closest('button, .hm-tile, .alb-card');
    if(b && !b.disabled && C.sfx.press) C.sfx.press();
  }, true);




  var winStars = 0;
  var CONF = ['fx_cf1', 'fx_cf2', 'fx_cf3', 'fx_cf4', 'fx_cf5', 'fx_cf6', 'fx_dot1', 'fx_dot2', 'fx_dot3', 'fx_dot4', 'fx_st1', 'fx_st2', 'fx_ht1', 'fx_sp1'];
  function confettiHTML(){
    if(reduceMotion) return '';
    var out = '', i;
    for(i = 0; i < 30; i++){
      var sz = 16 + Math.round(Math.random()*12);
      out += '<i style="left:' + Math.round(Math.random()*100) + '%;width:' + sz + 'px;height:' + sz + 'px;background-image:url(assets/ui/' + CONF[i % CONF.length] + '.webp)' +
             ';--rz:' + Math.round(360 + Math.random()*540)*(Math.random() < 0.5 ? -1 : 1) + 'deg;--sx:' + Math.round((Math.random() - 0.5)*80) + 'px' +
             ';animation-delay:' + (Math.random()*0.6).toFixed(2) + 's;animation-duration:' + (1.9 + Math.random()*1.1).toFixed(2) + 's"></i>';
    }
    var word = winStars >= 3 ? 'wow' : winStars === 2 ? 'super' : winStars === 1 ? 'bravo' : '';
    winStars = 0;
    return '<div class="confetti" aria-hidden="true">' + out + '</div>' + (word ? '<img class="praise" alt="" src="assets/ui/fx_' + word + '.webp">' : '');
  }


  function fitCard(){
    var c = ov.querySelector('.card'); if(!c || ov.hidden) return;
    var room = ov.clientHeight - 36;


    var pic = c.querySelector('.rs-cv');
    if(pic){
      c.classList.remove('tall'); c.classList.remove('snug'); pic.style.maxHeight = '';
      var extra = c.offsetHeight - room;
      if(extra > 0) pic.style.maxHeight = Math.max(ov.clientHeight <= 720 ? 100 : 120, pic.offsetHeight - extra - 2) + 'px';
    }
    if(c.classList.contains('tall')){ if(c.scrollHeight <= room + 1) c.classList.remove('tall'); return; }
    if(c.offsetHeight > room + 1 && !c.classList.contains('snug')) c.classList.add('snug');
    if(c.offsetHeight > room + 1 && !c.classList.contains('snug2')) c.classList.add('snug2');
    if(c.offsetHeight > room + 1 && c.classList.contains('cele') && !c.classList.contains('snug3')) c.classList.add('snug3');
    if(c.offsetHeight > room + 1) c.classList.add('tall');
  }
  window.addEventListener('resize', function(){ setTimeout(fitCard, 60); });


  var LIVE = [], liveRaf = 0;
  function liven(root){
    if(C.save.calm || reduceMotion || !window.DetourSolid || !DetourSolid.ok()) return;
    root.querySelectorAll('img').forEach(function(im){
      if(im.__live || !/ui\/(tc|ch|nb|kp)_\w+\.webp/.test(im.getAttribute('src') || '') || /tc_(plate|lamp|hammer)|_[01]?$/.test(im.src) || im.offsetWidth < 52 || !im.offsetParent) return;
      var cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'livec'; im.__live = cv; im.offsetParent.appendChild(cv); LIVE.push({im:im, cv:cv, t:performance.now(), s:LIVE.length*1.9 + .6});
    });
    if(LIVE.length && !liveRaf) liveRaf = requestAnimationFrame(liveTick);
  }
  function liveTick(now){
    liveRaf = 0; LIVE = LIVE.filter(function(L){ if(L.im.isConnected && L.cv.isConnected) return true; if(L.cv.parentNode) L.cv.parentNode.removeChild(L.cv); return false; }); if(!LIVE.length) return; liveRaf = requestAnimationFrame(liveTick);
    if(now - (liveTick.at || 0) < 30) return; liveTick.at = now; var q = Math.min(3, window.devicePixelRatio || 1);
    LIVE.forEach(function(L){
      var im = L.im, w = im.offsetWidth, h = im.offsetHeight; if(!w || !im.complete || !im.naturalWidth){ im.style.opacity = ''; return; }
      var k = Math.min(w/im.naturalWidth, h/im.naturalHeight), iw = im.naturalWidth*k, ih = im.naturalHeight*k, W = Math.ceil(w*1.3), H = Math.ceil(h*1.08), low = getComputedStyle(im).objectPosition.indexOf('100%') > 0 ? h : h/2 + ih/2;
      if(L.w !== W || L.h !== H){ L.w = W; L.h = H; L.cv.width = Math.round(W*q); L.cv.height = Math.round(H*q); L.cv.style.width = W + 'px'; L.cv.style.height = H + 'px'; }
      L.cv.style.left = (im.offsetLeft - (W - w)/2) + 'px'; L.cv.style.top = (im.offsetTop - (H - h)) + 'px'; var c = L.cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
      var tn3 = (/ui\/(tc_\w+)\.webp/.exec(im.src) || [])[1]; if((tn3 && C.ticone(c, tn3, W/2, H - h + low, ih, (now - L.t)/1000, null)) || DetourSolid.draw(c, im, W/2, H - h + low, iw, ih, (now - L.t)/1000, {seed:L.s, big:1.5})) im.style.opacity = '0'; else im.style.opacity = '';
    });
  }

  C.wearHTML = function(h){ var n = window.__wear !== undefined ? window.__wear : window.Say && Say.wear ? Say.wear() : null, r = WEAR_R[n]; return r ? '<span class="wearp' + (reduceMotion || C.save.calm ? ' still' : '') + '" aria-hidden="true" style="height:' + h + 'px;width:' + Math.round(h*r) + 'px"><i style="background-image:url(assets/ui/sc_' + n + '.webp)"></i></span>' : ''; };
  var WEAR_R = {ny:1.01, carnaval:.82, love:1.107, maple:.995, bunny:.99, lilac:.774, sparkler:1.02, moving:1.057, jazz:.865, fires:.855, harvest:1.099, witch:1.056, cocoa:.751, present:1.032, yule:1.205};
  function openOverlay(html, celebrate){
    var win = !!celebrate && html.indexOf('class="starrow"') >= 0;

    ov.innerHTML = (celebrate ? confettiHTML() : '') +
      '<div class="card' + (win ? ' cele' : '') + '" role="dialog" aria-modal="true">' + (win ? '<div class="wrays" aria-hidden="true"><i></i></div>' : '') + html + '</div>';
    setTimeout(function(){ liven(ov); }, 480); setTimeout(function(){ liven(ov); }, 1400);
    var rib = function(){ if(window.Rewards && window.Rewards.fitRib) window.Rewards.fitRib(); }; rib(); requestAnimationFrame(rib); setTimeout(rib, 380); setTimeout(rib, 1230);
    fitCard(); setTimeout(fitCard, 350); setTimeout(fitCard, 1200);
    if(win && (html.match(/class="wst on"/g) || []).length === 3){
      partyBurst(ov);
      var pose = ov.querySelector('.card img.ticone');
      if(pose) pose.src = 'assets/ui/' + (game && game.isHard ? ['tc_trophy', 'jp_strong', 'jp_medal'][Math.floor(Math.random()*3)] : ['tc_jump', 'tc_party', 'tc_thumb', 'tc_star', 'jp_joy', 'jp_cool', 'jp_goofy', 'jp_magic'][Math.floor(Math.random()*8)]) + '.webp';
      if(pose && !(game && game.isHard) && Math.random() < .5){ var wh = C.wearHTML(Math.round(pose.offsetHeight || 130)); if(wh){ pose.insertAdjacentHTML('afterend', wh); pose.style.display = 'none'; } }
      var stk = ov.querySelector('.card .stack');
      if(stk && canShare() && gameStop){
        C.uiImg('sp_street'); C.uiImg('logo'); C.uiImg('tc_party');

        var sp = Places.forStop(gameStop), sb = document.createElement('button'); sb.className = 'btn sharb'; sb.id = 'wShare'; sb.setAttribute('aria-label', C.t('shareBtn'));
        sb.innerHTML = '<span class="sb-p" aria-hidden="true"><img src="' + (Places.photoSrc(sp) || 'assets/ui/' + shareScene(sp, gameStop) + '.webp') + '" alt=""><i></i><i></i><i></i></span><span class="sb-t"></span>';
        C.t('shareBtn').replace(' ', '|').split('|').forEach(function(l){ var s = document.createElement('span'); s.textContent = l; sb.querySelector('.sb-t').appendChild(s); }); stk.classList.add('wsh'); if(!stk.querySelector('#wMap')) stk.classList.add('one');
        stk.appendChild(sb); (function(st){ sb.onclick = function(){ C.sfx.tap(); sb.classList.remove('go'); void sb.offsetWidth; sb.classList.add('go'); shareCard(st, 3); }; })(gameStop);
        var sbFit = function(){ var t = sb.querySelector('.sb-t'), z = 17, room; if(!t.isConnected || !sb.clientWidth) return; room = sb.clientWidth - 33 - sb.querySelector('.sb-p').offsetWidth; do { t.style.fontSize = z + 'px'; z -= 0.5; } while(z > 11 && Math.max(t.children[0].offsetWidth, t.children[1].offsetWidth) > room); };
        requestAnimationFrame(sbFit); setTimeout(sbFit, 60); setTimeout(sbFit, 1000);
      }
    }
    if(win){
      var cd = ov.querySelector('.card'), art = cd && cd.querySelector('.wob, .wphoto');
      var place = function(){ if(!(art && art.isConnected && art.offsetHeight > 8)) return; var ri = cd.querySelector('.wrays i'), rr = ri ? ri.offsetHeight/2 : 150;
        cd.style.setProperty('--ry', Math.max(rr + 10, Math.min(cd.offsetHeight - rr - 10, art.offsetTop + art.offsetHeight/2)) + 'px'); };
      place(); requestAnimationFrame(place); setTimeout(place, 350);
      if(art) Array.prototype.forEach.call(art.querySelectorAll('img'), function(im){ if(!im.complete) im.addEventListener('load', place); });
    }
    else if(!celebrate && !reduceMotion && C.snd) C.snd('ui_whoosh', .12, 1.35);
    ov.hidden = false; paused = true;
    ov.classList.toggle('over-home', !!(homeEl && !homeEl.hidden));
  }
  function closeOverlay(){
    var bfr = document.querySelectorAll('.fx-party.front'); for(var bi = 0; bi < bfr.length; bi++) bfr[bi].parentNode.removeChild(bfr[bi]);

    ov.hidden = true; ov.innerHTML = ''; paused = screen === 'home'; ov.classList.remove('over-home'); ov.classList.remove('over-tale');
    if(pendingPlace && screen === 'game'){ var pp = pendingPlace; pendingPlace = null; showPlace(pp); }
  }
  function langSeg(){
    return '<span class="seg" role="group" aria-label="' + C.t('lang') + '">' +
      '<button data-lang="fr" lang="fr" aria-pressed="' + (C.save.lang === 'fr') + '">Français</button>' +
      '<button data-lang="en" lang="en" aria-pressed="' + (C.save.lang === 'en') + '">English</button></span>';
  }
  window.__setLang = function(l){ C.save.lang = l === 'en' ? 'en' : 'fr'; C.persist(); bgDirty = true; buildBar(); refresh(); if(screen === 'home' && !homeEl.hidden) showHome(); };
  function wireLang(after){
    ov.querySelectorAll('[data-lang]').forEach(function(b){
      b.onclick = function(){
        C.save.lang = b.dataset.lang; C.persist(); bgDirty = true; buildBar(); refresh(); after();
      };
    });
  }
  var homeEl = document.getElementById('home'), homeTimer = 0;


  var TWIST_AT = {bus:{n:0, id:'work'}, traffic:{n:1, id:'amb'}, metro:{n:0, id:'stations'}, signs:{n:0, id:'mystery'}, syrup:{n:11, id:'evap'}};
  var NEWS = {}; (window.NEWS_AT || []).forEach(function(q){ NEWS[q] = 1; });
  var FIRST = {}; function firstOf(id){ if(!FIRST[id]) for(var q = 1; q <= ROUTE.length; q++) if(gameFor(q) === id){ FIRST[id] = q; break; } return FIRST[id]; }
  function newAt(stop){
    if(NEWS[stop] && stop >= (C.save.reached || 1)) return true;
    var id = gameFor(stop), n = levelNumFor(stop), tw = TWIST_AT[id];
    if(!C.save.seenTut[id] && firstOf(id) === stop) return true;
    if(!tw || n < tw.n || C.save.seenTwist[tw.id]) return false;
    for(var s = 1; s < stop; s++) if(gameFor(s) === id && levelNumFor(s) >= tw.n) return false;
    return true;
  }
  var HRING = {bus:['#2f6fe0','#1c469c'], signs:['#ff8a1f','#b65a06'], traffic:['#36b44a','#1f7a31'],
               find:['#9a5fd0','#6a3a9a'], metro:['#e8413c','#a3271f'], plow:['#26a3c2','#167a93'], run:['#ee5fae','#a92d70'], cone:['#ff8a1f','#b65a06'], swap:['#2fae9d','#1b7a6d']};
  Object.keys(HRING).forEach(function(k){ HRING[k] = HRING[k].map(function(h){ return C.softHex(h, 0.8); }); });
  var iconCache = {};




  var ICP = {}, ICP_BAD = {};
  function paintedIcon(name){
    if(ICP_BAD[name]) return null;
    if(ICP[name] !== undefined) return ICP[name];
    ICP[name] = null;
    try {
      var im = new Image();
      im.onload = function(){ ICP[name] = im; };
      im.onerror = function(){ var n = im.tries = (im.tries || 0) + 1; if(n > 4){ ICP_BAD[name] = 1; return; } setTimeout(function(){ im.src = 'assets/ui/ic_' + name + '.webp?r=' + n; }, 500*n); };
      im.src = 'assets/ui/ic_' + name + '.webp';
    } catch(e){ ICP_BAD[name] = 1; }
    return null;
  }

  function drawBadge(c, kind, x, y, r){
    var im = paintedIcon(kind);
    if(!im) return false;
    var w = r*2.27, h = w*im.height/im.width;
    c.drawImage(im, x - w/2, y - h/2 + r*0.03, w, h);
    return true;
  }
  function paintedImg(name){ return '<img alt="" class="pi" data-pi="' + name + '" src="assets/ui/ic_' + name + '.webp">'; }
  document.addEventListener('error', function(e){
    var fb = e.target && e.target.getAttribute && e.target.getAttribute('data-fb');
    if(fb){ e.target.removeAttribute('data-fb'); e.target.classList.remove('clayart', 'tok'); e.target.src = introIcon(fb); return; }


    var t = e.target, art = t && t.getAttribute && (t.getAttribute('data-pi') || t.getAttribute('data-bo')); if(!art) return;
    var n = (+t.getAttribute('data-try') || 0) + 1; t.style.visibility = 'hidden'; if(n > 4) return;
    t.setAttribute('data-try', n); t.onload = function(){ t.style.visibility = ''; };
    setTimeout(function(){ if(t.isConnected) t.src = t.getAttribute('src').split('?')[0] + '?r=' + n; }, 400*n);
  }, true);


  function stopIcon(stop){
    var fin = isFinale(stop), kind = gameFor(stop);
    if(!fin && !ICP_BAD[kind]) return 'assets/ui/ic_' + kind + '.webp';
    return drawnIcon(fin ? 'finale' : kind, kind);
  }
  function stopImg(stop){
    var src = stopIcon(stop), pi = src.indexOf('assets/') === 0;
    return '<img alt=""' + (pi ? ' class="pi" data-pi="' + gameFor(stop) + '"' : '') + ' src="' + src + '">';
  }
  function drawnIcon(key, kind){
    var fin = key === 'finale';
    if(iconCache[key]) return iconCache[key];
    var cv2 = document.createElement('canvas'), R = 80;
    cv2.width = cv2.height = R*2;
    var c = cv2.getContext('2d'), rc = fin ? ['#f5b621','#b8860b'] : (HRING[kind] || HRING.bus);
    var g = c.createLinearGradient(0, 0, 0, R*2); g.addColorStop(0, rc[0]); g.addColorStop(1, rc[1]);
    c.fillStyle = g; c.beginPath(); c.arc(R, R, R, 0, Math.PI*2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(R, R, R*0.74, 0, Math.PI*2); c.fill();
    if(fin){ C.shapePath(c, 'star', R, R, R*0.44); c.fillStyle = '#f5b621'; c.fill(); }
    else gameIcon(c, kind, R, R + 2, R*0.5);
    return (iconCache[key] = cv2.toDataURL());
  }

  function tileTok(name, title, sub, extra){
    return '<span class="ti tok"><img alt="" class="pi" data-pi="' + name + '" src="assets/ui/ic_' + name + '.webp"></span><b>' + title + '</b>' +
           '<span class="s">' + sub + '</span>' + (extra || '');
  }
  function untilMidnight(){
    var now = new Date(), m = new Date(now); m.setHours(24, 0, 0, 0);
    var mins = Math.max(1, Math.round((m - now)/60000));
    return (mins >= 60 ? Math.floor(mins/60) + 'h ' : '') + (mins % 60) + 'm';
  }
  function updateRunTile(){
    var el = document.getElementById('hmRun');
    if(!el) return;
    el.innerHTML = tileTok('jigsaw', C.t('gameJigsaw'), window.Jigsaw.starTotal() + '/' + window.Jigsaw.starMax() + ' ★');
    el.classList.toggle('dot', window.Jigsaw.hasNew());
  }
  function updateDailyTile(){
    var el = document.getElementById('hmDaily');
    if(!el) return;
    var stk = Tour.streak(), done = dailyDone();
    el.innerHTML = tileTok('daily', C.t('dailyShort'),
      done ? C.t('dailyIn').replace('{t}', untilMidnight()) : C.t('dailyReady'),
      stk ? '<span class="badge">' + flameIcon() + stk + '</span>' : '');
    el.classList.toggle('dot', !done && !stk && !el.classList.contains('locked'));
  }


  var UNLOCK = {gift:2, run:3, goals:4, restore:6, daily:8, event:12};
  function isOpen(f){ return C.save.reached >= UNLOCK[f] || C.save.reached > 40; }
  function gateHome(){
    [['hmCard', 'goals'], ['hmDaily', 'daily'], ['hmRun', 'run']].forEach(function(q){
      var el = document.getElementById(q[0]); if(!el) return; var open = isOpen(q[1]);
      el.classList.toggle('locked', !open); el.dataset.lock = open ? '' : C.t('unlockAt').replace('{n}', UNLOCK[q[1]]);
      if(!open) el.classList.remove('dot');
      if(!el.dataset.guard){ el.dataset.guard = 1; el.addEventListener('click', function(e){ if(el.classList.contains('locked')){ e.stopImmediatePropagation(); e.preventDefault(); C.sfx.bumpTone && C.sfx.bumpTone(); toast(C.t('lockedToast').replace('{n}', UNLOCK[q[1]])); } }, true); }
    });
    if(C.save.reached <= 1) return;
    var seen = C.save.seenTwist = C.save.seenTwist || {}, ids = {goals:'hmCard', daily:'hmDaily', run:'hmRun', restore:'hmRestore', event:'hmEvent'};
    ['goals', 'restore', 'daily', 'event', 'run'].some(function(f){
      if(!isOpen(f) || seen['unl_' + f]) return false;
      seen['unl_' + f] = 1; C.persist();
      var el = document.getElementById(ids[f]);
      setTimeout(function(){ if(el){ el.classList.remove('unlocking'); void el.offsetWidth; el.classList.add('unlocking'); setTimeout(function(){ el.classList.remove('unlocking'); }, 1900); }
        toast(C.t('unl_' + f)); C.sfx.coin(); if(C.snd) C.snd('xylo', .4); }, 700);
      return true;
    });
  }
  function showHome(){
    if(!homeEl) return;
    var hmBack = homeEl.hidden;
    if(hmBack && performance.now() > 6000) softWipe('fade');
    if(hmBack && !reduceMotion && !C.save.calm){ homeEl.classList.remove('enter'); requestAnimationFrame(function(){ homeEl.classList.add('enter'); setTimeout(function(){ homeEl.classList.remove('enter'); }, 1400); }); }
    if(window.Fresh) window.Fresh.levelEnd();
    screen = 'home'; C.setMusic('home'); if(C.setAmbience) C.setAmbience(C.seasonId && C.seasonId() === 'winter' ? 'amb_snow' : null);
    Places.leave(); hidePlace(); [60, 500, 1600].forEach(function(ms){ setTimeout(fitHomeTitle, ms); });
    var d = DISTRICTS[0], next = Math.max(1, C.save.reached), i;
    var brandNew = C.save.reached === 1 && !Object.keys(C.save.stars).length;
    $('#hmTag').textContent = C.t('tagline');
    $('#hmCoins').innerHTML = '<i class="coin"></i>' + C.save.coins;
    warmTraffic(next);

    $('#hmStars').innerHTML = avatarHTML() + starIcon() + '<b>' + totalStars() + '</b>';
    $('#hmStars').setAttribute('aria-label', C.t('profile') + ': ' + C.save.name + ' · ' + totalStars() + ' ★');
    var nid = gameFor(next), gname = C.t(Games[nid].titleKey);
    $('#hmPlayIc').innerHTML = stopImg(next);
    $('#hmPlayTxt').textContent = C.t('level') + ' ' + next; fitHomeTitle();



    var tgN = newAt(next) ? 'new' : isFinale(next) ? '' : tagOf(next), tgE = document.getElementById('hmTagD') || document.createElement('em'); tgE.id = 'hmTagD';
    tgE.className = tgN === 'new' ? 'nw' : 'nw tg ' + (tgN === 'exam' ? 'wall' : tgN); tgE.textContent = tgN ? C.t(tgN + 'Short') : ''; tgE.hidden = !tgN;
    $('#hmPlayGo').textContent = C.t('play'); $('#hmPlayGo').parentNode.appendChild(tgE);

    $('#hmPlaySub').innerHTML =
      esc(isFinale(next) ? C.t('finale') : gname) +
      '<span class="nb pl-place">' + esc(Places.name(Places.forStop(next))) + '</span>';
    updateDailyTile(); updateRunTile();
    $('#hmMapBtn').innerHTML = tileTok('map', C.t('mapBtn'), C.t('level') + ' ' + next);
    if(window.Rewards){
      var ms = window.Rewards.missions(), mdone = ms.filter(function(m){ return m.done; }).length, news = window.Rewards.hasNews(totalStars()) || !!(window.CityGoal && window.CityGoal.gifts());
      $('#hmCard').innerHTML = tileTok('goals', C.t('goals'), news ? C.t('newsLbl') : C.t('goalsSub').replace('{d}', mdone));
      $('#hmCard').classList.toggle('dot', news);

      var wk = window.Rewards.weekChip(), ev = $('#hmEvent');
      if(ev){
        ev.hidden = !isOpen('event') || !(wk.ready || wk.n > 0);
        ev.classList.toggle('ready', wk.ready);
        ev.innerHTML = '<img alt="" src="' + (wk.img || window.Rewards.art('stars')) + '"><span><b>' + (wk.title || C.t('weekTitle')) + '</b><small>' +
          (wk.got ? '✓ ' + wk.left : wk.ready ? C.t('collect') : wk.n + '/' + wk.goal + ' · ' + wk.left) + '</small></span>';
      }
      var rsEl = $('#hmRestore');
      if(rsEl && window.Restore){ var rc = window.Restore.chip(); rsEl.hidden = !isOpen('restore'); rsEl.classList.toggle('ready', rc.ready);
        rsEl.innerHTML = '<img alt="" src="' + rc.img + '"><span><b>' + (C.save.lang === 'fr' ? 'Rénover' : 'Restore') + '</b><small>' + rc.label + '</small></span>'; window.Restore.preload(); }
      if(news && window.Rewards.daily().ready && !giftShown && isOpen('gift')){
        giftShown = true;
        afterEntrance(900, function(){ if(screen === 'home' && ov.hidden) window.Rewards.showDaily(function(){ setTimeout(function(){ if(!C.save.remind && RM) askRemind(); else askWidget(); }, 700); }); });
      }
    }
    homeEl.hidden = false; homeEl.classList.remove('leaving'); paused = true;
    gateHome();
    startHomeArt();
    placeHomeArt();
    clearInterval(homeTimer);
    homeTimer = setInterval(function(){
      if(screen === 'home' && !homeEl.hidden) updateDailyTile(); else clearInterval(homeTimer);
    }, 30000);
    setTimeout(function(){ askBackup(); }, 6500);
    if(!greeted){ greeted = true; (function hello(tries){ setTimeout(function(){
      if(screen !== 'home' || homeEl.hidden) return;
      if((window.DetourTale && DetourTale.playing()) || !ov.hidden || document.getElementById('splash') || (homeArt && homeArt.walking && homeArt.walking())){ if(tries < 40) hello(tries + 1); return; }
      if(homeArt && homeArt.greet) homeArt.greet(); mascotSays(0);
    }, tries ? 900 : 1400); })(0); }
  }


  function placeHomeArt(){
    if(!homeEl || homeEl.hidden) return;
    var H = homeEl.clientHeight || window.innerHeight, W = homeEl.clientWidth || window.innerWidth;
    var sg = document.getElementById('hmStage').getBoundingClientRect(), hr = homeEl.getBoundingClientRect();
    var sc = hr.height && homeEl.clientHeight ? hr.height/homeEl.clientHeight : 1;
    var top = (sg.top - hr.top)/sc, bottom = (sg.bottom - hr.top)/sc - 2, left = (sg.left - hr.left)/sc, right = (sg.right - hr.left)/sc;
    if(homeArt && homeArt.setBand) homeArt.setBand(top/H, bottom/H, left/W, right/W);
    var svg = document.querySelector('#hmArt svg');
    if(svg){ svg.style.top = (top - 10) + 'px'; svg.style.height = Math.max(120, bottom - top + 60) + 'px'; }
  }

  function afterEntrance(ms, f){
    var end = performance.now() + 8000;
    setTimeout(function look(){
      if(performance.now() < end && screen === 'home' && (document.getElementById('splash') || (homeArt && homeArt.arriving && homeArt.arriving()))) setTimeout(look, 150); else f();
    }, ms);
  }

  var MASCOT_LINES = {
    en:['Bonjour-Hi! I’m Ti⁠-⁠Cône.', 'Mind the cones!', 'Construction season is my favourite season.', 'Ready to roll?',
        'Tap Play, I’ll hold the traffic.', 'I love poutine. Don’t tell anyone.', 'Hop! Hop!', 'Next stop: you!'],
    fr:['Bonjour-Hi! Moi, c’est Ti⁠-⁠Cône.', 'Attention aux cônes!', 'La saison des cônes, c’est ma préférée.', 'Prêt à rouler?',
        'Touche Jouer, je retiens le trafic.', 'J’adore la poutine. Chut!', 'Hop! Hop!', 'Prochain arrêt : toi!']
  };
  var greeted = false, lineIx = 1, bubbleT = 0;
  function helloLine(){
    var h = new Date().getHours(), last = +C.save.seenAt || 0, away = last && Date.now() - last > 20*3600e3;
    C.save.seenAt = Date.now(); C.persist();
    return C.tn(away ? 'hiBack' : h >= 5 && h < 12 ? 'hiAm' : h >= 12 && h < 18 ? 'hiPm' : 'hiEve');
  }

  (function(){
    var ov = document.getElementById('overlay'), due = 0, said = {};
    if(!ov || !window.MutationObserver) return;
    function scan(){
      due = 0;
      var els = ov.querySelectorAll('.rs-say, .rs-line'), now = Date.now(), i, el, txt, who, b, p, key;
      for(i = 0; i < els.length; i++){
        el = els[i];
        if(el.classList.contains('rs-line')){ txt = el.textContent; b = el.parentNode && el.parentNode.querySelector('.rs-who'); who = b ? b.textContent : ''; }
        else { p = el.querySelector('p'); b = el.querySelector('b'); txt = p ? p.textContent : ''; who = el.classList.contains('cone') ? 'ticone' : b ? b.textContent : ''; }
        if(!txt || el.__said === txt) continue;
        el.__said = txt; key = who + '|' + txt;
        if(said[key] && now - said[key] < 12000) continue;
        said[key] = now; C.voice(who, txt);
      }
    }
    new MutationObserver(function(){ if(!due) due = setTimeout(scan, 60); }).observe(ov, {childList:true, subtree:true, characterData:true});
  })();
  function mascotSays(ix){
    if(!homeArt || !homeArt.mascot) return;
    var art = document.getElementById('hmArt'), b = document.getElementById('hmBubble'), m = homeArt.mascot();
    var r = {width:art.offsetWidth, height:art.offsetHeight};
    var lines = MASCOT_LINES[C.save.lang] || MASCOT_LINES.en;
    var own = window.Say ? (ix === 0 ? window.Say.home(true) : ix % 2 ? window.Say.home(false) : '') : '', hi = ix === 0 ? helloLine() : '';
    var rl = window.Ride && Ride.riding() && ix === 1 ? Ride.hello() : '';
    b.textContent = rl || own || hi || lines[ix % lines.length]; if(own) C.persist();
    var x = C.clamp(m.x*r.width, 120, r.width - 120);
    b.style.left = x + 'px'; b.style.top = Math.max(70, m.top*r.height - 14) + 'px';
    b.classList.add('show'); if(homeArt.talk) homeArt.talk(ix === 0 ? 3.4 : 2.2);
    C.voice('ticone', b.textContent);
    clearTimeout(bubbleT); bubbleT = setTimeout(function(){ b.classList.remove('show'); }, ix === 0 ? 3600 : 2400);
  }
  document.getElementById('hmArt').addEventListener('pointerdown', function(e){
    if(!homeArt || !homeArt.mascot) return;
    var r = this.getBoundingClientRect(), m = homeArt.mascot();
    var mx = r.left + m.x*r.width, top = r.top + m.top*r.height, bot = r.top + m.bottom*r.height, half = (bot - top)*0.45;
    if(e.clientX < mx - half || e.clientX > mx + half || e.clientY < top - 14 || e.clientY > bot + 10) return;
    C.ensureAudio(); homeArt.poke(); C.sfx.tap(); C.haptic(10);
    mascotSays(lineIx++);
  });
  function chip(icon, value, label){
    return '<span class="hm-chip">' + icon + '<b>' + value + '</b>' + (label ? '<span>' + label + '</span>' : '') + '</span>';
  }
  function starIcon(){ return '<img class="ic cstar" alt="" src="assets/ui/icon_star.webp">'; }
  function flameIcon(){ return '<img class="ic cl" alt="" data-pi="si_flame" src="assets/ui/si_flame.webp">'; }
  var giftShown = false;
  function lockIcon(){ return '<img class="ic cl" alt="" data-pi="si_lock" src="assets/ui/si_lock.webp">'; }



  function pcArt(d){
    window.__pcSVG = C.landmarkSVG(d.id);
    return '<img class="pcimg" src="assets/ui/pc_' + d.id + '.webp" alt="" onerror="this.outerHTML=window.__pcSVG||\'\'">';
  }
  function viewPostcard(){
    var d = DISTRICTS[0], got = C.save.postcards.indexOf(d.id) >= 0;
    openOverlay('<h2>' + C.t('postcardTitle') + '</h2>' +
      '<div class="postcard' + (got ? '' : ' locked') + '"><div class="pcart">' + pcArt(d) +
      (got ? '' : '<span class="pclock">' + lockIcon() + '</span>') + '</div>' +
      '<h2>' + C.t(d.landmarkKey) + '</h2><p>' + (got ? C.t(d.postcardKey) : C.t('pcLocked').replace('{d}', C.t(d.nameKey)).replace('{n}', d.stops)) + '</p></div>' +
      albumHTML() +
      '<div class="stack"><button class="btn" id="pcOk">' + C.t('done') + '</button></div>', false);
    $('#pcOk').onclick = function(){ closeOverlay(); };
  }

  function albumHTML(){
    var out = '', shown = {};
    for(var stop = 1; stop <= DISTRICTS[0].stops; stop++){
      var p = Places.forStop(stop), src = Places.photoSrc(p);
      if(!src || shown[p.id]) continue;
      shown[p.id] = 1;
      var open = starsAt(stop) > 0;
      out += '<figure' + (open ? '' : ' class="lockd"') + '><img src="' + src + '" alt="">' +
             '<figcaption>' + (open ? esc(Places.name(p)) + '<i>' + esc(Places.photoBy(p)) + '</i>'
                                    : esc(C.t('photoLocked').replace('{n}', stop))) + '</figcaption></figure>';
    }
    return out ? '<p class="albumTitle">' + C.t('photoAlbum') + '</p><div class="album">' + out + '</div>' : '';
  }

  function warmMap(){
    try { var z0 = Math.floor((Math.min(C.save.reached || 1, 1000) - 1)/5), seen = {};
      [z0, z0 - 1, z0 + 1, z0 + 2].forEach(function(z){ if(z < 0) return; var n = chPic(z).img; if(seen[n]) return; seen[n] = 1; var im = C.uiImg(n); if(im && im.decode) im.decode().catch(function(){}); }); } catch(e){}
  }
  function leaveHome(go, toMap){
    if(!homeEl || homeEl.hidden) return;
    C.ensureAudio(); C.sfx.coin();
    homeEl.classList.add('leaving');
    document.getElementById('hmBubble').classList.remove('show');
    var dramatic = !reduceMotion && !C.save.calm && homeArt && homeArt.mascot, clouds = toMap && !reduceMotion && !C.save.calm;
    if(toMap) warmMap();
    if(clouds){ if(homeArt && homeArt.greet) homeArt.greet(); cloudsClose(); }
    else if(dramatic){ var art = document.getElementById('hmArt'), ar = art.getBoundingClientRect(), pr = fxLayer().getBoundingClientRect(), mm = homeArt.mascot(), zk = pr.width/(fxLayer().offsetWidth || pr.width);
      if(homeArt.greet) homeArt.greet();
      irisClose((ar.left - pr.left + mm.x*ar.width)/zk, (ar.top - pr.top + (mm.top + mm.bottom)/2*ar.height)/zk, 400); }
    setTimeout(function(){ homeEl.hidden = true; homeEl.classList.remove('leaving'); stopHomeArt(); paused = false; go(); }, clouds ? 470 : dramatic ? 430 : 320);
  }


  var homeArt = null, homeRaf = 0, homeLast = 0, homeSeason = '';





  var filmBad = false, SKY = {a:[99.5, 17.33, 30.16, 185], b:[3, 10.89, 49.03, 260], c:[25.97, 26.41, 20.89, 320], d:[66.13, 26.68, 22.74, 230]},
      STARRY = {winter:[[31.2,9,12.5],[14,11.3,12.4],[71.5,5.3,10.9],[15.2,31.1,10.4],[60.8,25.9,10.1],[57.7,3.7,9.2],[42.2,21.2,9],[20.4,4.7,8.6],[9.6,28.1,8.4],[53.8,32.7,8.3]],
        fall:[[35,15.9,13.1],[11.9,11.8,12.7],[60,4.2,10.3],[27.3,4.3,9.9],[39.4,6.3,9.4],[50.6,21.5,9.4],[92.2,28.8,9.1],[56.7,10.2,8.7],[8.7,9.2,8.6],[11.2,32.4,8.5]],
        spring:[[15.5,12.2,12.6],[39.8,15.7,11.2],[11.8,30.9,10.4],[57.5,9,10],[92.7,28.7,9.7],[71.2,4.7,9.6],[40.2,6.3,9.5],[56.5,25.5,9.2],[25.7,13.7,9.1],[47.1,23.5,8.2]],
        summer:[[26.5,4.4,10.5],[40.9,15.9,10],[17.5,10.6,9.8],[61.7,26.1,9.2],[92.1,26.9,8.8],[62.1,7.6,8.7],[17.5,33.5,8.7],[7,26.6,8.6],[45.8,11.7,8.5],[47.1,34,8.3]]};
  function streetHTML(id){
    var u = 'assets/ui/', h = '<div class="hm-vid hs"><img class="hs-p" src="' + u + 'home_' + id + '.webp" alt=""><img class="hs-p hs-n" src="' + u + 'home_' + id + '_n.webp" alt=""><div class="hs-n hs-sky">';
    STARRY[id].forEach(function(q, i){ h += '<i class="hs-st" style="left:' + q[0] + '%;top:' + q[1] + '%;width:' + (q[2]*2).toFixed(0) + 'px;animation-delay:-' + (i*.83 % 3.6).toFixed(2) + 's"></i>'; });
    h += '<i class="hs-moon"></i></div>';
    Object.keys(SKY).forEach(function(k){ var q = SKY[k], x = q[0]/q[2]*100, e = 100/q[2]*100, p = (x + 104)/(e + 104);
      h += '<i class="hs-cl" style="top:' + q[1] + '%;width:' + q[2] + '%;transform:translateX(' + x.toFixed(1) + '%);--e:' + e.toFixed(1) + '%;animation-duration:' + q[3] + 's;animation-delay:-' + (p*q[3]).toFixed(1) + 's"><img class="hs-d" src="' + u + 'hs_' + id + '_' + k + '.webp" alt=""><img class="hs-n" src="' + u + 'hs_' + id + '_n_' + k + '.webp" alt=""></i>'; });
    if(id !== 'summer') [[46.6, 42.9, 1], [89.9, 38.9, 1.15]].forEach(function(q, i){ for(var n = 0; n < 9; n++) h += '<i class="hs-pf" style="left:' + (q[0] + Math.sin(n*2.4)*.25).toFixed(2) + '%;top:' + q[1] + '%;--z:' + (q[2]*(.86 + .3*Math.abs(Math.sin(n*1.7 + i)))).toFixed(2) + ';animation-delay:-' + (n*.8 + i*.35).toFixed(2) + 's"></i>'; });
    [[81.9, 65.2], [92.8, 64.6]].forEach(function(q, i){ for(var n = 0; n < 2; n++) h += '<i class="hs-pf sm" style="left:' + q[0] + '%;top:' + q[1] + '%;animation-delay:-' + (n*1.4 + i*.6).toFixed(1) + 's"></i>'; });
    return h + '</div>';
  }
  function streetAir(id){
    var h = '', i, n = id === 'winter' ? 52 : id === 'fall' ? 8 : id === 'spring' ? 10 : 0, L = ['fx_leaf_gold', 'fx_leaf_orange', 'fx_leaf_red', 'fx_leaf_brown'], B = ['fx_petal_pink', 'fx_petal_pink2', 'fx_petal_white'];
    function r(k){ var v = Math.sin((i + 1)*k)*43758.5453; return v - Math.floor(v); }
    for(i = 0; i < n; i++){
      if(id === 'winter'){
        var z = 1.6 + r(12.9)*r(5.7)*2.4, t = 21 - z*2.6 + r(3.1)*5, a = .68 + r(6.1)*.32;
        h += '<i class="sn" style="left:' + (r(78.2)*108 - 6).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;opacity:' + a.toFixed(2) + ';--dx:' + (8 + r(4.7)*26).toFixed(0) + 'px;box-shadow:' + (18 + r(2.3)*46).toFixed(0) + 'px ' + (60 + r(8.9)*150).toFixed(0) + 'px .3px -.1px #fff,-' + (14 + r(1.9)*40).toFixed(0) + 'px -' + (50 + r(7.7)*140).toFixed(0) + 'px .4px -.2px rgba(255,255,255,.95);animation-duration:' + t.toFixed(1) + 's;animation-delay:-' + (r(9.4)*t).toFixed(1) + 's"></i>';
        continue; }
      var z = 11 + r(7.3)*7, t = 13 + r(3.1)*6;
      h += '<i class="lf" style="left:' + (r(78.2)*104 - 4).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;--dx:' + (12 + r(4.7)*34).toFixed(0) + 'px;animation-duration:' + t.toFixed(1) + 's;animation-delay:-' + (r(9.4)*t).toFixed(1) + 's;background-image:url(assets/ui/' + (id === 'fall' ? L[i % 4] : B[i % 3]) + '.webp)"></i>'; }
    return h;
  }
  var TC_POSE = {tc_wave1:[1.0, 0.535], tc_wave2:[1.0, 0.535], tc_wave3:[1.0, 0.535], tc_cheer:[1.09, 0.495], tc_cheer_m:[1.006, 0.494], tc_wave1_m:[1.0, 0.535], tc_wave1_b:[1.0, 0.534], tc_walk1:[1.002, 0.499], tc_walk2:[1.0, 0.496], tc_laugh:[1.006, 0.499], tc_thumb:[1.006, 0.522], tc_wink:[0.998, 0.52], tc_think:[1.006, 0.518], tc_talk:[1, 0.548], tc_rest:[1, 0.499], tc_rest_b:[1, 0.499], tc_rest_o:[1, 0.499], tc_air:[1.008, 0.496]};
  var TC_SIZE = {tc_wave1:[381, 480], tc_wave2:[381, 480], tc_wave3:[381, 480], tc_cheer:[388, 523], tc_cheer_m:[390, 483], tc_wave1_m:[381, 480], tc_wave1_b:[381, 480], tc_walk1:[385, 481], tc_walk2:[384, 480], tc_laugh:[323, 483], tc_thumb:[366, 483], tc_wink:[366, 479], tc_think:[334, 483], tc_talk:[388, 480], tc_rest:[354, 480], tc_rest_b:[354, 480], tc_rest_o:[354, 480], tc_air:[400, 484]};
  var tcWalkedIn = false;




  var FILM_FIT = {band:0.745, feet:0.724};
  function filmHome(box){
    box.classList.remove('is3d'); box.classList.add('isvid');
    var poses = Object.keys(TC_POSE);
    var sid = STARRY[C.seasonId()] ? C.seasonId() : 'summer';
    box.innerHTML = streetHTML(sid) +
      '<div class="hm-vtop"></div><div class="hm-tc hm-tp"><i></i><img src="assets/ui/tc_plate.webp" alt=""></div><div class="hm-tc"><i></i>' +
      poses.map(function(p){ return '<img data-p="' + p + '" src="assets/ui/' + p + '.webp" alt="">'; }).join('') + '</div><div class="hs-air ' + sid + '" aria-hidden="true">' + (reduceMotion || C.save.calm ? '' : streetAir(sid)) + '</div>';
    var v = box.querySelector('.hm-vid'), tc = box.querySelector('.hm-tc:not(.hm-tp)'), tp = box.querySelector('.hm-tp'), air = false, imgs = {}, gone = false;
    var palEl = document.createElement('div'), palNow = null; palEl.className = 'hm-pal'; palEl.style.display = 'none'; tc.parentNode.insertBefore(palEl, tc);
    var nightT = 99, nkNow = -1;

    poses.forEach(function(p){ imgs[p] = tc.querySelector('img[data-p="' + p + '"]'); });
    var W = 1, H = 1, tx = 0.5, feet = 0.6, th = 0.12, t = 0, ti = 0, moving = 0, hop = -1, now = '', talk = 0, walk = -1, WALK = 1.5;
    function palPose(k, px, py){
      var pid = '';
      if(pid !== palNow){ palNow = pid; layout(); palEl.style.display = pid ? '' : 'none'; if(pid) palEl.style.backgroundImage = 'url(assets/ui/pal_' + pid + '.webp)'; }
      if(!pid) return;
      palK = k; palEl.style.backgroundPosition = (k*100/9) + '% 0'; palEl.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
    }


    var palK = 0, figN = 0, figAll = false, figT = null, figP = null, cvT = null, cvP = null, cv3 = null, NIGHT_TINT = [.78, .775, .80];

    var LIT = {winter:[[0.923, 0.888, 0.850], [0.783, 0.730, 0.678], [0.718, 0.662, 0.613], [0.578, 0.515, 0.487]], spring:[[0.918, 0.879, 0.817], [0.773, 0.717, 0.640], [0.698, 0.642, 0.572], [0.558, 0.502, 0.446]], summer:[[0.888, 0.849, 0.779], [0.728, 0.675, 0.613], [0.658, 0.609, 0.546], [0.518, 0.469, 0.427]], fall:[[0.898, 0.835, 0.765], [0.763, 0.686, 0.609], [0.698, 0.607, 0.537], [0.568, 0.477, 0.435]]}[sid];

    function lit(){ var k = Math.max(0, Math.min(1, nkNow)), m = function(a, b, f){ return [0, 1, 2].map(function(i){ return 1 + (a[i] + (b[i] - a[i])*k - 1)*f; }); }; return {tint:m(LIT[0], LIT[1], .34), shade:m(LIT[2], LIT[3], .30), rim:[1, .72, .40, .04 + .08*k]}; }
    function figs(wave, wavP, step){
      if(!window.DetourPuppet || reduceMotion || C.save.calm) return;
      var h = th*H, base = h*339/383, cell = h*440/383, w = Math.round(cell*1.14), hh = Math.round(cell*1.12), tint = nkNow > 0.5 ? NIGHT_TINT : null, T = performance.now()/1000;
      if(!(h > 20)) return;
      if(!figT){ cvT = document.createElement('canvas'); cvT.className = 'soft'; tc.appendChild(cvT); figT = window.DetourPuppet.figure(cvT, 'ticone'); }
      figT.size(cell, w, hh); 

      if(!figAll) figAll = ['tc_rest', 'tc_rest_b', 'tc_rest_o', 'tc_talk', 'tc_wave1', 'tc_wave1_m', 'tc_cheer_m', 'tc_air', 'tc_walk1', 'tc_walk2', 'tc_wink', 'tc_think', 'tc_laugh'].filter(function(k){ return !figT.has(k); }).length === 0;
      figT.pose(now, T, step || hop >= 0 || /^tc_(rest|talk|wave)/.test(now));
      cvT.style.left = (base*0.527 - w/2).toFixed(1) + 'px'; cvT.style.bottom = '-4px';


      var ok = false; if(ok){ var q3 = Math.min(3, window.devicePixelRatio || 1), W3 = Math.round(w*q3), H3 = Math.round(hh*q3); if(cvT.width !== W3 || cvT.height !== H3){ cvT.width = W3; cvT.height = H3; } var c3 = cvT.getContext('2d'); if(c3){ c3.setTransform(q3, 0, 0, q3, 0, 0); c3.clearRect(0, 0, w, hh);
        ok = C.ticone(c3, now === 'tc_rest' && wave > .05 ? 'tc_wave1' : now, w/2, hh - 4 - cell*0.01, h, T, Object.assign(lit(), {sq:hop >= 0 ? .10*Math.sin(hop*17) : null, yaw:hop >= 0 ? 0 : .26*Math.sin(T*.55) + .10*Math.sin(T*.23 + 1)})); } else ok = false; if(ok && !tc.classList.contains('soft')) tc.classList.add('soft'); }
      if(!ok) ok = figT.draw(T, {x:w/2, y:hh - 4 - cell*0.01, css:cell, wave:wave, walk:step ? 6.25 : 0, tint:tint}); if(ok && !tc.classList.contains('soft')) tc.classList.add('soft');
      if(!palNow || palEl.style.display === 'none') return;
      if(!figP || figP.id !== palNow){ if(cvP) cvP.remove(); cvP = document.createElement('canvas'); cvP.className = 'soft under'; palEl.appendChild(cvP); if(cv3) cv3.remove(); cv3 = document.createElement('canvas'); cv3.className = 'soft'; palEl.appendChild(cv3); palEl.classList.remove('soft'); figP = window.DetourPuppet.figure(cvP, palNow); }
      var pc = h*1.16, pw = Math.round(pc*1.16), ph = Math.round(pc*1.12);

      if(C.friend3 && C.friend3.ready(palNow)){
        var dA = Math.min(3, window.devicePixelRatio || 1), wA = Math.round(pw*1.34), hA = Math.round(ph*1.08), gA; if(cv3.width !== Math.round(wA*dA) || cv3.height !== Math.round(hA*dA)){ cv3.width = Math.round(wA*dA); cv3.height = Math.round(hA*dA); cv3.style.width = wA + 'px'; cv3.style.height = hA + 'px'; } cv3.style.left = ((pc - wA)/2).toFixed(1) + 'px'; cv3.style.bottom = '-3px'; cv3.style.display = '';
        gA = cv3.getContext('2d'); gA.setTransform(dA, 0, 0, dA, 0, 0); gA.clearRect(0, 0, wA, hA); C.softShade(gA, wA/2 + pc*.02, hA - 3 - pc*.022, pc*.27, pc*.042, .50); C.softShade(gA, wA/2 - pc*.068, hA - 3 - pc*.018, pc*.085, pc*.022, .55); C.softShade(gA, wA/2 + pc*.068, hA - 3 - pc*.018, pc*.085, pc*.022, .55);
        if(C.friend3(gA, palNow, step ? 'walk' : hop >= 0 ? 'cheer' : wavP > .05 ? 'wave' : 'rest', wA/2, hA - 3 - pc*.012, pc*.80, T + .37, lit())){ cvP.style.display = 'none'; palEl.classList.add('soft'); return; } }
      cvP.style.display = ''; figP.size(pc, pw, ph); figP.pose(palK, T, palK > 5);
      cvP.style.left = ((pc - pw)/2).toFixed(1) + 'px'; cvP.style.bottom = '-3px';
      ok = figP.draw(T + 0.37, {x:pw/2, y:ph - 3 - pc*0.01, css:pc, wave:wavP, walk:step ? 6.25 : 0, tint:tint}); if(ok && !palEl.classList.contains('soft')) palEl.classList.add('soft');
      if(ok){ var d3 = Math.min(3, window.devicePixelRatio || 1), w3 = Math.round(pw*1.34), h3 = Math.round(ph*1.08), g3; if(cv3.width !== Math.round(w3*d3) || cv3.height !== Math.round(h3*d3)){ cv3.width = Math.round(w3*d3); cv3.height = Math.round(h3*d3); cv3.style.width = w3 + 'px'; cv3.style.height = h3 + 'px'; } cv3.style.left = ((pc - w3)/2).toFixed(1) + 'px'; cv3.style.bottom = '-3px';
        g3 = cv3.getContext('2d'); g3.setTransform(d3, 0, 0, d3, 0, 0); g3.clearRect(0, 0, w3, h3); var solid = window.DetourSolid && DetourSolid.ctx && DetourSolid.ctx() && C.puppetBody(g3, cvP, w3/2, h3, pw, ph, T, {seed:2.4, big:1.75, turn:.14, id:palNow, rest:palK === 0 && !(wavP > .02) && !step}); cvP.classList.toggle('under', !!solid); cv3.style.display = solid ? '' : 'none'; }
    }
    function show(p){
      if(p === 'tc_wave2' || p === 'tc_wave3') p = figT && figT.soft ? 'tc_wave1' : p;
      if(p === now) return; now = p;
      poses.forEach(function(k){ imgs[k].classList.toggle('on', k === p); });
      placeHat(p);
    }
    function layout(){
      var h = th*H, base = h*339/383;
      tx = 0.5;
      tc.style.width = base + 'px'; tc.style.height = h + 'px';
      tc.style.left = (tx*W - base/2) + 'px'; tc.style.top = (feet*H - h) + 'px';
      ['width', 'height', 'left', 'top'].forEach(function(k){ tp.style[k] = tc.style[k]; }); var pi = tp.lastChild.style, pw0 = h*0.219*318/105; pi.width = pw0 + 'px'; pi.height = h*0.219 + 'px'; pi.left = (base*0.527 - pw0/2) + 'px';
      var pc = h*1.16; palEl.style.width = palEl.style.height = pc + 'px'; palEl.style.left = (tx*W - base*0.5 - pc*0.8) + 'px'; palEl.style.top = (feet*H - pc*238/240) + 'px';
      if(SC){ var zs = h*.72/274; scEl.style.width = (SC.w*zs).toFixed(1) + 'px'; scEl.style.height = (SC.h*zs).toFixed(1) + 'px'; scEl.style.left = (base/2 - SC.w*zs/2).toFixed(1) + 'px'; var gw = 274*zs; scG.style.width = (gw*1.72).toFixed(1) + 'px'; scG.style.height = (gw*.44).toFixed(1) + 'px'; scG.style.left = (base/2 - gw*.56).toFixed(1) + 'px'; scG.style.bottom = (-gw*.13).toFixed(1) + 'px'; }
      poses.forEach(function(p){
        var k = TC_POSE[p], sz = TC_SIZE[p], hh = h*k[0], ww = hh*sz[0]/sz[1];
        var s = imgs[p].style; s.height = hh + 'px'; s.width = ww + 'px'; s.left = (base*0.527 - k[1]*ww) + 'px';
      });
      if(typeof placeHat === 'function' && HTIP) placeHat();
    }

    var HTIP = {tc_wave1:.542, tc_wave2:.542, tc_wave3:.542, tc_cheer:.503, tc_cheer_m:.501, tc_wave1_m:.543, tc_wave1_b:.545, tc_walk1:.499, tc_walk2:.509, tc_laugh:.508, tc_thumb:.53, tc_wink:.53, tc_think:.525, tc_talk:.557, tc_air:.504}, hatEl = null, hatP = 'tc_rest', hatH = 0;
    function placeHat(p){
      hatP = p || hatP; var hid = C.save.hat, F = window.Rewards && Rewards.HATS && Rewards.HATS[hid]; if(!F){ hatH = 0; if(hatEl){ hatEl.remove(); hatEl = null; } return; } if(!imgs[hatP]) return;
      if(!hatEl){ hatEl = document.createElement('div'); hatEl.className = 'hm-hat'; tc.appendChild(hatEl); } if(hatEl.getAttribute('data-h') !== hid){ hatEl.setAttribute('data-h', hid); hatEl.style.backgroundImage = 'url(assets/ui/ht_' + hid + '.webp)'; }
      var s = imgs[hatP].style, ww = parseFloat(s.width) || 0, hh = parseFloat(s.height) || 0, rw = hh/TC_POSE[hatP][0]*354/480, wd = F[0]*rw; if(!ww) return; hatH = Math.max(0, wd*F[2] - F[1]*rw);
      hatEl.style.width = wd.toFixed(1) + 'px'; hatEl.style.height = (wd*F[2]).toFixed(1) + 'px'; hatEl.style.left = (parseFloat(s.left) + ww*(HTIP[hatP] || .508) - wd/2).toFixed(1) + 'px'; hatEl.style.bottom = (hh*.997 - F[1]*rw).toFixed(1) + 'px';
    }
    window.__hat = function(){ if(!gone) placeHat(); };
    show('tc_rest'); var came = false;



    var SC = null, scEl = null, scG = null, scP = [], scT = 0, scK = -1;
    (function(){ var nm = window.__wear !== undefined ? window.__wear : window.Say && Say.wear ? Say.wear() : null; if(!nm) return;
      var im = new Image(), back = function(){ tc.classList.remove('scw'); }; tc.classList.add('scw'); setTimeout(back, 2500); im.onerror = back;
      im.onload = function(){ if(gone || !im.naturalWidth) return; SC = {w:im.naturalWidth/7, h:im.naturalHeight}; scG = document.createElement('div'); scG.className = 'hm-scg'; tc.appendChild(scG); scEl = document.createElement('div'); scEl.className = 'hm-sc'; scP = [bake(im, [[0, '#fff6e6'], [.40, '#f6e3cd'], [.66, '#d3b1a2'], [1, '#a88889']]), bake(im, [[0, '#dcbd9c'], [.38, '#b99f9d'], [.68, '#8d7d92'], [1, '#6a6180']])]; scP[1].className = 'n'; scP.forEach(function(e){ scEl.appendChild(e); }); tc.appendChild(scEl); tc.classList.add('sc'); layout(); }; im.src = 'assets/ui/sc_' + nm + '.webp'; })();

    function bake(im, st){
      var c = document.createElement('canvas'), g, n, x, w = im.naturalWidth/7, h = im.naturalHeight, gr; c.width = im.naturalWidth; c.height = h; g = c.getContext('2d'); for(n = 0; n < 6; n++) g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply';
      for(n = 0; n < 7; n++){ x = n*w; gr = g.createLinearGradient(x + w/2 - h*.36, h*.12, x + w/2 + h*.34, h*.86); st.forEach(function(q){ gr.addColorStop(q[0], q[1]); }); g.fillStyle = gr; g.fillRect(x, 0, w, h); }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return c;
    }
    function season(dt){
      var ORD = [0, 1, 2, 3, 3, 4, 2, 5, 6], P = ORD.length*.1, calm = reduceMotion || C.save.calm, y = 0, sq = 1, k = 0; scT += dt; if(talk > 0 && scT > P + .25) scT = 0; if(scT > P + 1.5) scT = 0;
      if(!calm) k = scT < P ? ORD[Math.min(8, Math.floor(scT/.1))] : 0; if(k !== scK){ scK = k; scEl.setAttribute('data-k', k); scP.forEach(function(e){ e.style.transform = 'translateX(' + (-k*100/7).toFixed(4) + '%)'; }); }
      if(hop >= 0){ var u = Math.min(1, hop/.5); y = -Math.sin(Math.PI*u)*.13*th*H; } else if(!calm) sq = 1.004 + .004*Math.sin(t*2.2);
      tc.style.transform = 'translateY(' + y.toFixed(1) + 'px) scale(' + (1 + (1 - sq)*.6).toFixed(4) + ',' + sq.toFixed(4) + ')'; scG.style.transform = 'translateY(' + (-y).toFixed(1) + 'px) scale(' + (1 + y/(th*H)*1.2).toFixed(3) + ')'; moving = hop >= 0 || talk > 0 || (!calm && scT < P);
    }
    function splashUp(){ var e = document.getElementById('splash'); return !!e && !e.classList.contains('gone'); }
    function alignSplash(){
      var e = document.getElementById('splash'); if(!e || !v) return;
      var a = e.getBoundingClientRect(), b = v.getBoundingClientRect(); if(!(b.width > 50) || !a.width) return;
      var z = e.clientWidth/a.width, pos = ((b.left - a.left)*z).toFixed(1) + 'px ' + ((b.top - a.top)*z).toFixed(1) + 'px', size = (b.width*z).toFixed(1) + 'px ' + (b.height*z).toFixed(1) + 'px', d = document.documentElement.style;
      var end = ((b.bottom - a.top)*z).toFixed(1) + 'px'; d.setProperty('--spp', pos); d.setProperty('--spz', size); d.setProperty('--spb', end);
      try { localStorage.setItem('detour-street', JSON.stringify([e.clientWidth, e.clientHeight, pos, size, end])); } catch(err){}
    }
    function paintNight(){
      var nk = nightK(); if(Math.abs(nk - nkNow) < 0.004) return; nkNow = nk; box.style.setProperty('--nk', nk.toFixed(3)); box.classList.toggle('night', nk > 0.5);
    }

    setTimeout(function(){ if(!gone && window.Kit3D && window.Kit3D.available() && window.Kit3D.preload) try { window.Kit3D.preload(); } catch(e){} }, 600);
    return {
      film:true,
      setBand:function(top, bottom){
        var r = box.getBoundingClientRect(); W = box.clientWidth || r.width || window.innerWidth; H = box.clientHeight || r.height || window.innerHeight;
        var F = FILM_FIT, bot = bottom*H, wd = W, hd = wd*16/9, y0 = bot + 6 - F.band*hd;
        if(y0 > 0){ hd = (bot + 6)/F.band; wd = hd*9/16; y0 = 0; }
        var x0 = (W - wd)/2;
        v.style.width = wd + 'px'; v.style.height = hd + 'px'; v.style.left = x0 + 'px'; v.style.top = y0 + 'px';
        var mo = v.querySelector('.hs-moon'), ge = document.getElementById('hmGear'), gr = ge && ge.getBoundingClientRect();
        if(mo && gr && gr.height && r.height){ var mr = 0.048*wd, my = (gr.bottom - r.top)*H/r.height + mr*1.55; mo.style.top = ((my - y0)/hd*100).toFixed(2) + '%'; mo.style.left = ((0.934*W - x0)/wd*100).toFixed(2) + '%'; }
        nightT = 99;
        feet = (y0 + F.feet*hd)/H; th = Math.min(0.133*hd, Math.max(58, (bot - top*H)*0.62))/H; tx = 0.5;
        layout(); alignSplash();
      },
      draw:function(dt){
        t += dt;
        var held = walk >= 0 && splashUp(); if(held) walk = 0; else if(walk >= 0) tcWalkedIn = true;
        if(hop >= 0){ hop += dt; if(hop > 0.74){ hop = -1; ti = 0; } } else if(walk < 0) ti += dt;
        if(talk > 0) talk -= dt;
        if(SC){ if(air){ air = false; tc.classList.remove('air'); tp.classList.remove('on'); } walk = -1; season(dt); nightT += dt; if(nightT > 0.5){ nightT = 0; paintNight(); } return true; }
        var cyc = Math.max(0, ti - 0.4) % 9.2, x = 0;
        if(walk >= 0){
          walk += dt; var wu = Math.min(1, walk/WALK), we = 1 - Math.pow(1 - wu, 2);
          x = held ? -W : -(1 - we)*0.74*W; show(Math.floor(walk/0.16) % 2 ? 'tc_walk2' : 'tc_walk1');
          var wy = -Math.abs(Math.sin(walk*Math.PI/0.16))*0.035*th*H;
          tc.style.transform = 'translate(' + x.toFixed(1) + 'px,' + wy.toFixed(1) + 'px)';
          palPose(Math.floor((walk + 0.08)/0.16) % 2 ? 7 : 6, x*1.12, -Math.abs(Math.sin((walk + 0.08)*Math.PI/0.16))*0.03*th*H);
          figs(0, 0, true);
          if(wu >= 1){ walk = -1; hop = 0; came = true; }
        } else {

          var bl = (t % 4.3) > 4.16 || ((t + 1.7) % 9.1) > 8.97;
          var up = ti > 0.4 && cyc < 2.5, mid = up && (cyc < 0.09 || cyc > 2.41), say = talk > 0 && Math.sin(t*23) + Math.sin(t*14.3) > 0.15;
          var act = 0;
          var fly = hop >= 0.12 && hop < 0.56 && (air || !(figT && figT.soft) || figT.has('tc_air')); if(fly !== air){ air = fly; tc.classList.toggle('air', air); tp.classList.toggle('on', air); }
          show(hop >= 0 ? (fly ? 'tc_air' : 'tc_cheer_m') : mid ? 'tc_talk' : up ? (talk > 0 && !say ? 'tc_wave1_m' : 'tc_wave1') : talk > 0 ? (say ? 'tc_rest_o' : 'tc_rest') : cyc > 5.2 && cyc < 7.2 && act ? act : bl ? 'tc_rest_b' : 'tc_rest');
          var y = fly ? -Math.sin(Math.PI*(hop - 0.12)/0.44)*0.27*th*H : 0, sq = hop >= 0 && !fly ? (hop < 0.12 ? 1 - 0.10*Math.sin(Math.PI*Math.min(1, hop/0.16)) : 1 - 0.09*Math.sin(Math.PI*(hop - 0.56)/0.18)) : fly ? 1 + 0.05*Math.abs(Math.cos(Math.PI*(hop - 0.12)/0.44)) : 1;
          tc.style.transform = 'translateY(' + y.toFixed(1) + 'px) scaleY(' + sq.toFixed(3) + ')';
          var hp = hop >= 0.12 ? hop - 0.12 : -1;
          var soft = figT && figT.soft;
          palPose(hp >= 0 ? 2 : ti > 0.4 && cyc > 0.35 && cyc < 2.9 ? 1 : 0, 0, hp >= 0 ? -Math.sin(Math.PI*Math.min(1, hp/0.48))*0.2*th*H : reduceMotion || soft ? 0 : Math.sin(t*2.3)*0.8);
          moving = hop >= 0 || talk > 0 || (ti > 0.3 && cyc < 3.2) || (cyc > 5 && cyc < 7.7) || ti < 1;
          figs(up ? Math.min(1, Math.max(0, cyc - 0.09)/0.2)*Math.max(0, Math.min(1, (2.41 - cyc)/0.25)) : 0, Math.min(1, Math.max(0, (cyc - 0.5)/0.3))*Math.max(0, Math.min(1, (2.9 - cyc)/0.3)), false);
        }
        nightT += dt; if(nightT > 0.5){ nightT = 0; paintNight(); }
        return true;
      },
      mascot:function(){ var h = SC ? SC.h*th*.72/274 : th + hatH/H, top = feet - h; return {x:tx, top:top, bottom:feet}; },
      greet:function(){ if(hop < 0) ti = 0.38; }, poke:function(){ if(walk < 0){ hop = 0; scT = 0; } },  talk:function(sec){ talk = sec || 2; }, walking:function(){ return walk >= 0; }, arriving:function(){ return walk >= 0 || hop >= 0 || (came && ti < 1.7); }, busy:function(){ return walk >= 0 || moving; },
      season:sid, pause:function(){ box.classList.add('rest'); }, resume:function(){ box.classList.remove('rest'); },
      dispose:function(){ gone = true; box.classList.remove('rest', 'night'); box.innerHTML = ''; box.classList.remove('isvid'); }
    };
  }
  var COARSE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  function startHomeArt(){
    var box = document.getElementById('hmArt');
    if(!filmBad){
      if(homeArt && homeArt.film && homeArt.season === (STARRY[C.seasonId()] ? C.seasonId() : 'summer')){ homeArt.resume(); if(!homeRaf) loopHome(); return; }
      stopHomeArt();
      homeArt = filmHome(box); placeHomeArt(); homeArt.draw(0); loopHome();
      return;
    }
    var want3d = window.Kit3D && window.Kit3D.available();
    if(want3d && homeArt && homeSeason === C.seasonId()){ if(!homeRaf) loopHome(); return; }
    stopHomeArt();
    if(want3d){
      try {
        box.innerHTML = '<canvas id="hmCv" aria-hidden="true"></canvas>';
        box.classList.add('is3d');
        homeArt = window.Kit3D.homeView(document.getElementById('hmCv'));
        homeSeason = C.seasonId();
        placeHomeArt();
        homeArt.draw(0);
        loopHome();
        return;
      } catch(e){ homeArt = null; }
    }
    box.classList.remove('is3d');
    box.innerHTML = C.homeSVG();
    placeHomeArt();
  }
  function loopHome(){
    homeLast = performance.now();
    function tick(now){
      if(!homeArt || homeEl.hidden){ if(homeArt && homeArt.pause) homeArt.pause(); homeRaf = 0; return; }
      var capped = C.save.battery || (COARSE && !(homeArt.busy && homeArt.busy()));
      if(window.Kit3D && window.Kit3D.frameCap) window.Kit3D.frameCap(capped ? 1000/30 : 0);
      if(capped && now - homeLast < 1000/30 - 4){ homeRaf = requestAnimationFrame(tick); return; }
      var dt = Math.max(0, Math.min(0.05, (now - homeLast)/1000)); homeLast = now;
      if(!homeArt.draw(reduceMotion ? 0 : dt)){ stopHomeArt(); startHomeArt(); return; }
      homeRaf = requestAnimationFrame(tick);
    }
    homeRaf = requestAnimationFrame(tick);
  }
  function stopHomeArt(){
    if(homeRaf) cancelAnimationFrame(homeRaf);
    homeRaf = 0;
    if(homeArt){ homeArt.dispose(); homeArt = null; }
  }




  function flyCoins(gained){
    if(!(gained > 0) || reduceMotion) return;
    var from = ov.querySelector('.earn .coin') || ov.querySelector('.earn'), to = coinBox.querySelector('.coin') || coinBox;
    if(!from || !to) return;
    var hud = document.querySelector('.hud'), end = C.save.coins, start = Math.max(0, end - gained), n = Math.min(8, Math.max(3, Math.ceil(gained/6))), landed = 0;
    coinTxt.textContent = start; if(hud) hud.classList.add('coins-front');
    setTimeout(function(){
      var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      for(var i = 0; i < n; i++) (function(i){
        setTimeout(function(){
          var c = document.createElement('i'); c.className = 'flycoin'; c.style.animationDelay = (-Math.random()*0.46).toFixed(2) + 's'; document.body.appendChild(c);
          var x0 = a.left + a.width/2 + (Math.random() - 0.5)*30, y0 = a.top + a.height/2, x1 = b.left + b.width/2, y1 = b.top + b.height/2;
          var mx = (x0 + x1)/2 + (Math.random() - 0.5)*120, my = Math.min(y0, y1) - 60 - Math.random()*60;
          var an = c.animate([{transform:'translate(' + x0 + 'px,' + y0 + 'px) scale(.6)', opacity:0},
                              {transform:'translate(' + x0 + 'px,' + (y0 - 18) + 'px) scale(1.15)', opacity:1, offset:0.12},
                              {transform:'translate(' + mx + 'px,' + my + 'px) scale(1)', opacity:1, offset:0.55},
                              {transform:'translate(' + x1 + 'px,' + y1 + 'px) scale(.8)', opacity:1}], {duration:620 + i*25, easing:'cubic-bezier(.45,0,.55,1)'});
          an.onfinish = function(){
            c.remove(); landed++;
            coinTxt.textContent = Math.round(start + (end - start)*landed/n);
            coinBox.classList.remove('bump'); void coinBox.offsetWidth; coinBox.classList.add('bump');
            if(C.sfx.coin) C.sfx.coin(); C.haptic(6);
            if(landed >= n){ coinTxt.textContent = end; setTimeout(function(){ if(hud) hud.classList.remove('coins-front'); }, 350); }
          };
        }, i*90);
      })(i);
    }, 950);
    setTimeout(function(){ coinTxt.textContent = C.save.coins; if(hud) hud.classList.remove('coins-front'); }, 4200);
  }
  function starRow(nStars){

    for(var k = 0; k < nStars; k++) (function(k){ setTimeout(function(){ if(C.sfx.star) C.sfx.star(k); }, 380 + k*110); })(k);
    var out = '<div class="starrow">';
    for(var i = 0; i < 3; i++) out += '<span class="wst' + (i < nStars ? ' on' : '') + '">' + C.starSVG(i < nStars) + '</span>';
    return out + '</div>';
  }
  var WON_KEY = {bus:'wonBus', signs:'wonSigns', traffic:'wonTraffic', find:'wonFind', metro:'wonMetro', plow:'wonPlow', run:'wonRun', syrup:'wonSyrup', dep:'wonDep', move:'wonMove', rink:'wonRink', bagel:'wonBagel', cone:'wonCone', swap:'wonSwap'};
  function winTitle(){ if(!game.isDaily && window.Rescue && Rescue.active()) return Rescue.tx('safe'); return C.t(WON_KEY[game.isDaily ? dayGame() : gameFor(gameStop)] || 'cleared'); }
  function showDailyWin(){
    if(game.tour) return Tour.won(game.tour, game.result);
    var res = game.result || {stars:1, coins:0}, d = C.save.daily || {}, first = !dailyDone(), gained = 0;
    if(first){
      d.streak = streakNow() + 1; d.last = dayKey(); d.best = Math.max(d.best || 0, d.streak);
      C.save.daily = d;
      var dayPay = Math.min(10 + d.streak*5, 40); gained = dayPay + (game.paid || 0);
      addCoins(dayPay); C.persist();
      rewardEvent('daily'); rewardEvent('win');
    }
    C.sfx.win(); C.haptic([20,40,30]);
    openOverlay('<h2>' + C.t('dailyDone') + '</h2>' +
      '<div class="wob">' + C.conePose('cheer') + '</div>' + starRow(res.stars) +
      '<div class="streak"><span class="flame">' + flameIcon() + '</span><b>' + (d.streak || 1) + '</b> ' + C.t((d.streak || 1) < 2 ? 'streakDay' : 'streakDays') + '</div>' +
      (first ? '<div class="earn"><i class="coin"></i>+' + gained + ' <span class="small">' + C.t('earned') + '</span></div>'
             : '<p class="small">' + C.t('dailyAgain') + '</p>') +
      (window.Rewards ? window.Rewards.nextGoalHTML(rwDone) : '') +
      '<div class="stack"><button class="btn" id="dHome">' + C.t('backToMap') + '</button></div>', true);
    $('#dHome').onclick = function(){ closeOverlay(); goMap(C.save.reached); };
  }


  var ENDS = {syrup:[['1', 'Taffy on the snow!', 'De la tire sur la neige!'], ['2', 'Every jug is full!', 'Toutes les cruches sont pleines!'], ['3', 'Breakfast for everyone!', 'À table, tout le monde!'], ['4', 'A good day’s work.', 'Une belle journée de travail.']],
    bagel:[['5', 'Fresh from the oven!', 'Tout chauds, sortis du four!']], traffic:[['6', 'Everyone is through!', 'Tout le monde est passé!']], move:[['7', 'Home at last!', 'Enfin chez nous!']], dep:[['8', 'The bags are full!', 'Les sacs sont pleins!']],
    cone:[['9', 'The road is open!', 'La rue est ouverte!']], signs:[['10', 'Every sign in its place!', 'Chaque panneau à sa place!']], bus:[['11', 'All aboard!', 'Tout le monde à bord!']], metro:[['12', 'Right on time!', 'Pile à l’heure!']],
    swap:[['13', 'The picture is whole again!', 'L’image est complète!']], plow:[['14', 'The street is clear!', 'La rue est dégagée!']], find:[['15', 'Nothing escapes you!', 'Rien ne t’échappe!']]};
  function endPic(id, stop){
    var L = ENDS[id]; if(!L) return null; var k = 0, i; for(i = 1; i < stop; i++) if(gameFor(i) === id) k++; if(L.length === 1 && k % 2) return null;
    var e = L[k % L.length]; return {src:'assets/ui/end_' + e[0] + '.webp', t:C.save.lang === 'fr' ? e[2] : e[1]};
  }


  var grand = {g:null, on:false, t:0};


  var cash = {g:null, on:false};
  function cashOut(){
    if(cash.on) return true; if(cash.g === game || !window.Limit || !Limit.active() || !gameStop || C.save.calm || reduceMotion || (navigator.webdriver && !window.__cash)) return false;
    cash.g = game; var st = Limit.state(), left = Limit.left() || 0, per = st && st.kind === 'm' ? 1 : 5, n = Math.min(10, Math.floor(left/per)); if(!st || st.used || n < 1) return false;
    game.leftR = Math.min(.6, left/Math.max(1, st.max0)); cash.on = true; var mine = game, i = 0, first = starsAt(gameStop) === 0, take = left/n; st.cash = true;
    (function step(){
      if(game !== mine || screen !== 'game'){ cash.on = false; return; }
      if(i < n){ st.max -= take; st.pop = 1; if(C.sfx.chime) C.sfx.chime(2 + Math.min(7, i)); C.haptic(6); var at = game.where && game.where('lim_x'), q = at && at[0] || {x:G.W/2, y:G.H*.16}; C.fx.burst(q.x + (i % 2 ? 22 : -22), q.y + 12, 5, 'stars', {size:15, spread:2.2}); if(first && i % 2) addCoins(1, true); i++; setTimeout(step, 105); return; }
      setTimeout(function(){ cash.on = false; if(game === mine && screen === 'game' && ov.hidden && game.status === 'won' && !grandFinish()) showWin(); }, 320);
    })();
    return true;
  }
  function grandFinish(){
    if(grand.on) return true; if(grand.g === game) return false; grand.g = game;
    var sec = Math.round((Date.now() - playT0)/1000), big = game.isWall || game.isFinale;
    if(!gameStop || game.isDaily || game.isJigsaw || game.isEndless || starsAt(gameStop) > 0 || !(sec >= 70 || big) || reduceMotion || C.save.calm || (navigator.webdriver && !window.__grand)) return false;
    grand.on = true; var mine = game, d = document.createElement('div'), h = '', i, k, R = Math.random, fw = ['fw_gold', 'fw_red', 'fw_blue', 'fw_green'], X = [[22, 24], [78, 20], [50, 13], [14, 42], [86, 40], [36, 30], [66, 31], [50, 45]], W = big ? 4 : 3;
    d.className = 'fx-grand' + (big ? ' big' : ''); for(k = 0; k < W; k++) for(i = 0; i < 4; i++){ var q = X[(k*3 + i*2 + 1) % 8]; h += fxImg('fx-fw', fw[(k + i) % 4], 'left:' + (q[0] + R()*8 - 4).toFixed(0) + '%;top:' + (q[1] + R()*6 - 3).toFixed(0) + '%;width:' + (110 + R()*70).toFixed(0) + 'px;animation-delay:' + (.1 + k*.62 + i*.09).toFixed(2) + 's'); }
    for(i = 0; i < 16; i++) h += fxImg('fx-fall', ['pt_star', 'pt_confetti', 'pt_spark', 'pt_stream_r', 'pt_star', 'pt_stream_t'][i % 6], 'left:' + (3 + R()*90).toFixed(0) + '%;width:' + (22 + R()*22).toFixed(0) + 'px;--sw:' + ((R() - .5)*80).toFixed(0) + 'px;--rot:' + ((R() < .5 ? -1 : 1)*(200 + R()*380)).toFixed(0) + 'deg;animation-delay:' + (.3 + R()*1.2).toFixed(2) + 's;animation-duration:' + (2 + R()*.9).toFixed(2) + 's');
    d.innerHTML = '<i class="gv"></i>' + h + '<div class="gc">' + (!big && C.wearHTML(170) || '<img alt="" src="assets/ui/' + (big ? 'tc_trophy' : 'tc_jump') + '.webp">') + '<b>' + esc(C.t(big ? 'grandBig' : 'grandLong')) + '</b><small>' + esc(C.t('grandTime').replace('{t}', Math.floor(sec/60) + ':' + ('0' + sec % 60).slice(-2))) + '</small></div>';
    fxLayer().appendChild(d); d.style.pointerEvents = 'auto';
    for(k = 0; k < W; k++) (function(k){ setTimeout(function(){ if(!grand.on || game !== mine) return; if(C.snd){ C.snd('fwhistle*', .16); C.snd('fw*', .34, 1, .12); } C.haptic && C.haptic([12, 40, 22]); }, 60 + k*620); })(k);
    if(C.sfx.clear) C.sfx.clear();
    function go(){ if(!grand.on) return; grand.on = false; clearTimeout(grand.t); d.classList.add('out'); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 380); if(game === mine && screen === 'game' && game.status === 'won' && ov.hidden) showWin(); }
    d.onclick = go; grand.t = setTimeout(go, big ? 3500 : 2800); return true;
  }
  function showWin(){
    if(game.isDaily) return showDailyWin();
    if(game.isJigsaw){ logPlay('win', {stars:(game.result || {}).stars || 1}); rewardEvent('win'); return window.Jigsaw.win(game.isJigsaw, game.result); }
    if(game.isEndless) return showFreeWin();
    if(!game.isEndless){
      C.save.seenTut[gameFor(gameStop)] = 1; if(starsAt(gameStop) === 0) skillStep(true);
      if(C.save.fails) delete C.save.fails[gameStop];
      if(backStop === gameStop) backStop = 0;
      C.persist();
    }
    if(window.Beats) Beats.warm('a' + gameStop); if(window.Ride) Ride.warm();
    var res = game.result || {stars:1, coins:0}; if(window.Limit && Limit.active()) res.stars = Math.max(1, Math.min(res.stars, Limit.stars()));
    var bonus = Math.max(3, Math.round((game.isFinale ? 50 : game.isExam ? 20 : game.isWall ? 15 : 10)*payRate(gameStop)));

    var fresh = starsAt(gameStop) === 0, before = starsAt(gameStop), better = fresh || res.stars > before; if(fresh && FIRST_GIFTS[gameStop] && !C.save.seenTwist['fg_' + gameStop]) fgNow = gameStop;
    if(fresh){ if(game.runWas) C.save.streak = game.runWas; C.save.streak = (C.save.streak || 0) + 1; }
    var gotCard = fresh && (game.isWall || game.isFinale);
    if(gotCard) C.save.scratch = (C.save.scratch || 0) + 1;
    if(fresh && gameStop % 125 === 0) C.save.dipl = gradeOf(gameStop);
    if(fresh && gameStop % 25 === 0 && window.School) C.save.klass = gameStop;
    var streak = C.save.streak || 0, streakOn = fresh && streak >= 3;
    if(streakOn) bonus = Math.round(bonus*1.5);
    if(window.Rewards) bonus = Math.round(bonus*window.Rewards.bonusRate());

    if(!fresh) bonus = better ? Math.max(5, Math.round(bonus*(res.stars - before)/3)) : 0;
    var ck = window.Crew && fresh ? Crew.coins() : 1; if(ck > 1) bonus = bonus*ck + Math.round((game.paid || 0)*(ck - 1));
    logPlay('win', {stars:res.stars});
    if(better){ setTimeout(bkSave, 1500); rewardEvent('win'); if(res.stars === 3) rewardEvent('stars3'); if(game.isHard) rewardEvent('hard'); }
    var paidHeld = !fresh && better ? replayHeld : 0; replayHold = false; replayHeld = 0;
    if(bonus + paidHeld > 0) addCoins(bonus + paidHeld);
    var freshHTML = window.Fresh ? window.Fresh.levelWin(gameStop, {fresh:fresh, bonus:fresh ? bonus : 0}) : '';
    var gained = fresh ? (game.paid || 0) + bonus : bonus + paidHeld;
    var prev = starsAt(gameStop);
    var best = Math.max(prev, res.stars);
    var jarHTML = jarAdd(best - prev); if(fresh && gameStop >= BAG_AT && (game.isHard || game.isWall)){ var bq = game.isWall ? 'start' : 'time'; bagAdd(bq, 1); jarHTML = bagWon(bq) + jarHTML; }
    C.save.stars[gameStop] = best;
    if(OPEN_ALL ? gameStop === C.save.reached : gameStop >= C.save.reached) C.save.reached = Math.min(gameStop + 1, DISTRICTS[0].stops);
    C.persist();
    C.sfx.win(); C.haptic([20,40,30]);
    var isLast = gameStop === DISTRICTS[0].stops;
    var here = Places.forStop(gameStop), pic = Places.photoSrc(here), endP = endPic(gameFor(gameStop), gameStop);
    winStars = better ? res.stars : 0;
    openOverlay('<h2>' + winTitle() + '</h2>' +
      (endP ? '<div class="wphoto job"><img src="' + endP.src + '" alt=""><span class="wcap">' + esc(endP.t) + '</span></div>' : pic ? '<div class="wphoto"><img src="' + pic + '" alt=""><span class="wcap">' + esc(Places.name(here)) + '<i>' + esc(Places.photoBy(here)) + '</i></span></div>'
           : '<div class="wob">' + C.conePose(res.stars >= 3 ? 'cheer' : 'wink') + '</div>') + starRow(res.stars) +
      (res.stars > prev && prev > 0 ? '<p class="small">' + C.t('newBest') + '</p>' : '') +
      (better ? '<div class="earn"><i class="coin"></i>+' + gained + ' <span class="small">' + C.t('earned') + '</span></div>'
              : '<p class="small">' + (before >= 3 ? C.t('replayAll3') : C.t('replayNoCoins').replace('{n}', before)) + '</p>') +
      jarHTML + (streakOn ? '<p class="wstreak">' + C.t('streakLbl').replace('{n}', streak) + '</p>' : '') + freshHTML +
      (gotCard ? '<p class="wstreak sc-note">' + C.t('scEarned') + '</p>' : '') +
      (window.Rewards ? window.Rewards.nextGoalHTML(rwDone, fresh && !!window.Ride) : '') + (fresh && window.Ride ? Ride.strip(gameStop) : '') +
      '<div class="stack">' +
      (isLast ? '' : '<button class="btn" id="wNext">' + C.t('next') + '</button>') +
      '<button class="btn alt" id="wMap">' + C.t('backToMap') + '</button></div>', true);

    (function(){
      var cd = ov.querySelector('.card'); if(!cd) return;
      ['fit1', 'fit2', 'fit3'].some(function(k){ if(cd.offsetHeight <= window.innerHeight - 30) return true; cd.classList.add(k); return false; });
    })();

    function then(go){ return function(){ closeOverlay(); askAge(function(){ rideOn(function(){ afterWin(function(){ storyOn(function(){ function on(){ if(!C.save.named && gameStop > 1) askName(true, go); else go(); } var a = 'a' + gameStop; if(window.Beats && Beats.pending(a)) Beats.play(a, on); else on(); }); }); }); }); }; }
    if(gained > 0) flyCoins(gained);
    if(!isLast) $('#wNext').onclick = then(function(){

      if(gameStop === 3 && !C.save.mapTour && !navigator.webdriver){ C.save.mapTour = 1; C.persist(); goMap(C.save.reached); }
      else startStop(gameStop + 1);
    });
    $('#wMap').onclick = then(function(){ if(isLast){ if(window.DetourTale && DetourTale.city) DetourTale.city(DetourTale.pieces, showPostcard); else showPostcard(); } else goMap(C.save.reached); });
  }

  function rideOn(cb){ if(window.Ride && Ride.due(gameStop) && !(navigator.webdriver && !window.__beats)) Ride.scene(gameStop, cb); else cb(); }

  function storyOn(cb){
    var D = window.DetourTale; if(!D || !D.seen('open1') || D.seen('open') || D.seen('open2')) return cb();
    D.play('open2', cb);
  }

  function afterWin(cb){
    if(C.save.klass && window.School){ var ks = C.save.klass; delete C.save.klass; C.persist(); window.School.show(ks, {}, function(){ afterWin(cb); }); }
    else if(C.save.dipl){ var g = C.save.dipl; delete C.save.dipl; C.persist(); showDiploma(g, function(){ afterWin(cb); }); }
    else if(window.Medal && Medal.pending()) Medal.show(function(){ afterWin(cb); });
    else if(C.save.scratch > 0) showScratch(function(){ afterWin(cb); });
    else if(fgNow && window.Rewards && window.Rewards.showReward) firstGift(function(){ afterWin(cb); });
    else cb();
  }
  function showDiploma(g, after){
    var last = g >= 8, coins = 40 + 10*g;
    addCoins(coins, true); C.persist(); if(C.sfx.clear) C.sfx.clear(); if(C.haptic) C.haptic([20, 40, 30]);
    var o = {title:last ? C.t('gradAll') : C.t('gradeDone').replace('{g}', gradeName(g)), coins:coins, img:'assets/ui/tc_grad.webp', tone:'green',
             note:(last ? C.tn('gradAllNote') : C.tn('gradeNote').replace('{g}', gradeName(g + 1))).replace(C.who() || '\u0000', esc(C.who()))};
    if(window.Rewards && window.Rewards.showReward){
      window.Rewards.showReward(o, function(){ closeOverlay(); after(); });
      var sh = document.querySelector('#overlay .rwc .show');
      if(sh){ var b = document.createElement('i'); b.className = 'gb dip'; b.style.backgroundImage = 'url(assets/ui/gr_b' + (last ? 9 : g) + '.webp)'; b.innerHTML = last ? '' : '<b>' + g + '</b>'; sh.appendChild(b); }
      partyBurst(ov);
    } else { toast(o.title + ' +' + coins); after(); }
  }

  function showScratch(after){
    var r = Math.random(), prize = r < .4 ? 10 : r < .7 ? 20 : r < .9 ? 35 : 70, done = false, rubbed = false;
    openOverlay('<div class="rwc scr"><div class="rib"><b>' + C.t('scTitle') + '</b></div>' +
      '<p class="small" id="scHint">' + C.t('scRub') + '</p>' +
      '<div class="sc-wrap" id="scWrap"><img class="sc-card" alt="" src="assets/ui/sc_card.webp"><div class="sc-win">' +
        '<div class="sc-prize"><img alt="" src="assets/ui/sc_coin.webp"><b>+' + prize + '</b></div><canvas id="scFoil"></canvas></div></div>' +
      '<p class="small sc-every">' + C.t('scEvery') + '</p>' +
      '<div class="stack"><button class="btn cont" id="scOk" hidden>' + C.t('scCollect') + '</button><button class="btn alt" id="scShow">' + C.t('scReveal') + '</button></div></div>', false);
    var cv = $('#scFoil'), wrap = $('#scWrap'); if(!cv){ after(); return; }
    var W = 256, H = 340; cv.width = W; cv.height = H;
    var c = cv.getContext('2d'); c.fillStyle = '#b6babf'; c.fillRect(0, 0, W, H);
    var foil = new Image(); foil.onload = function(){ if(rubbed || done) return; c.globalCompositeOperation = 'source-over'; c.drawImage(foil, foil.width*.1, foil.height*.1, foil.width*.8, foil.height*.8, 0, 0, W, H); };
    foil.src = 'assets/ui/sc_foil.webp';
    var GX = 8, GY = 10, cells = {}, nCells = 0, last = null, tSnd = 0, tCurl = 0, live = 0;
    function at(e){ var b = cv.getBoundingClientRect(); return {x:(e.clientX - b.left)*W/b.width, y:(e.clientY - b.top)*H/b.height, px:e.clientX, py:e.clientY}; }
    function mark(x, y){
      var x0 = Math.floor((x - 24)/(W/GX)), x1 = Math.floor((x + 24)/(W/GX)), y0 = Math.floor((y - 24)/(H/GY)), y1 = Math.floor((y + 24)/(H/GY));
      for(var i = Math.max(0, x0); i <= Math.min(GX - 1, x1); i++) for(var j = Math.max(0, y0); j <= Math.min(GY - 1, y1); j++){
        var cx = (i + .5)*W/GX, cy = (j + .5)*H/GY;
        if(Math.hypot(cx - x, cy - y) < 26 && !cells[i + '_' + j]){ cells[i + '_' + j] = 1; nCells++; }
      }
    }
    function rub(p){
      rubbed = true; var tRub = performance.now(); if(C.snd && tRub - (rub.t || 0) > 380){ rub.t = tRub; C.snd('scratch', .32, 0.95 + Math.random()*0.1); }
      c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 46;
      c.beginPath(); c.moveTo((last || p).x, (last || p).y); c.lineTo(p.x + .01, p.y + .01); c.stroke();
      var a = last || p, n = Math.max(1, Math.ceil(Math.hypot(p.x - a.x, p.y - a.y)/12));
      for(var k = 0; k <= n; k++) mark(a.x + (p.x - a.x)*k/n, a.y + (p.y - a.y)*k/n);
      last = p;
      var now = Date.now();
      if(now - tSnd > 110){ tSnd = now; if(C.snd) C.snd('ui_whoosh', .05, 2.3 + Math.random()*.5); if(C.haptic) C.haptic(4); }
      if(now - tCurl > 130 && live < 9 && !reduceMotion){
        tCurl = now; live++;
        var wb = wrap.getBoundingClientRect(), im = document.createElement('img');
        im.className = 'sc-curl'; im.alt = ''; im.src = 'assets/ui/sc_curls.webp';
        im.style.left = (p.px - wb.left - 11) + 'px'; im.style.top = (p.py - wb.top - 11) + 'px'; im.style.setProperty('--dx', Math.round((Math.random() - .5)*50) + 'px');
        wrap.appendChild(im); setTimeout(function(){ if(im.parentNode) im.parentNode.removeChild(im); live--; }, 720);
      }
      if(nCells >= GX*GY*.55) reveal();
    }
    function reveal(){
      if(done) return; done = true;
      cv.classList.add('off');
      C.save.scratch = Math.max(0, (C.save.scratch || 1) - 1);
      addCoins(prize, true); C.persist();
      if(C.sfx.coin) C.sfx.coin(); if(C.haptic) C.haptic([15, 30, 15, 30, 40]);
      var h = $('#scHint'); if(h) h.textContent = C.t('scWon').replace('{n}', prize);
      var ok = $('#scOk'), sw = $('#scShow'); if(sw) sw.hidden = true; if(ok){ ok.hidden = false; ok.onclick = function(){ C.sfx.tap(); closeOverlay(); after(); }; }
      wrap.classList.add('won'); partyBurst(ov);
    }
    cv.addEventListener('pointerdown', function(e){ if(done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} last = null; rub(at(e)); });
    cv.addEventListener('pointermove', function(e){ if(done || !last || (e.pointerType === 'mouse' && !e.buttons)) return; e.preventDefault(); rub(at(e)); });
    cv.addEventListener('pointerup', function(){ last = null; }); cv.addEventListener('pointercancel', function(){ last = null; });
    $('#scShow').onclick = function(){ C.sfx.tap(); reveal(); };
  }

  function initial(n){ var ch = Array.from(String(n || '').trim())[0] || '?'; return ch.toLocaleUpperCase(); }
  function avatarHTML(big, col, name){
    var c = C.AVATARS[col == null ? C.save.avatar : col] || C.AVATARS[0];
    if(window.Fresh && window.Fresh.avatar) return window.Fresh.avatar(big ? 'big' : '', c, initial(name == null ? C.save.name : name));
    return '<span class="pav' + (big ? ' big' : '') + '" style="background:' + c + '" aria-hidden="true">' + esc(initial(name == null ? C.save.name : name)) + '</span>';
  }
  function playTime(sec){
    var m = Math.floor((sec || 0)/60);
    if(m < 60) return m + ' min';
    return Math.floor(m/60) + ' h ' + ('0' + (m % 60)).slice(-2);
  }
  function sinceText(){
    var p = String(C.save.since || '').split('-'), d = new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
    if(isNaN(d)) return '';
    try{ return C.t('since').replace('{d}', d.toLocaleDateString(C.save.lang === 'fr' ? 'fr-CA' : 'en-CA', {day:'numeric', month:'long', year:'numeric'})); }
    catch(e){ return C.t('since').replace('{d}', C.save.since); }
  }
  function showProfile(){
    var d = DISTRICTS[0], done = 0, i;
    for(i = 1; i <= d.stops; i++) if(starsAt(i)) done++;
    function tile(v, l){ return '<div class="rs"><b>' + v + '</b><small>' + l + '</small></div>'; }
    openOverlay('<h2>' + C.t('yourProfile') + '</h2>' +
      '<div class="pf-head">' + avatarHTML(true) + '<div class="pf-n"><b>' + esc(C.save.name) + '</b><small>' + esc(sinceText()) + '</small></div>' +
      '<button class="xbtn pf-edit" id="pfEdit" aria-label="' + C.t('editName') + '">' + ic('pen') + '</button></div>' +
      '<div class="rboard pf-stats">' +
        tile(done, C.t('stLevels')) + tile(totalStars(), C.t('stStars')) +
        tile('<i class="coin sm"></i>' + C.save.coins, C.t('stCoins')) + tile(((C.save.daily || {}).best || 0), C.t('stBestStreak')) +
        tile(playTime(C.save.playS), C.t('stTime')) + tile(Tour.streak(), C.t('stStreak')) +
      '</div>' +
      (window.Fresh ? '<button class="lrow" id="pfAv">' + ic('two') + rowText(window.Fresh.title(), window.Fresh.sub()) + ic('chev', 'chev') + '</button>' : '') +
      '<button class="lrow" id="pfBackup">' + ic('save') + rowText(C.t('backup'), C.t('backupSub')) + ic('chev', 'chev') + '</button>' +
      '<div class="stack"><button class="btn" id="pfDone">' + C.t('done') + '</button></div>');
    ov.querySelector('.card').classList.add('pfcard', 'stc');
    $('#pfEdit').onclick = function(){ askName(false, showProfile); };
    if($('#pfAv')) $('#pfAv').onclick = function(){ window.Fresh.album(showProfile); };
    var pfa = ov.querySelector('.pf-head .pav'); if(pfa && window.Fresh){ pfa.style.cursor = 'pointer'; pfa.onclick = function(){ window.Fresh.album(showProfile); }; }
    $('#pfBackup').onclick = function(){ setUI.tab = 'more'; showSettings(); setUI.sub = 'backup'; renderPane(); };
    $('#pfDone').onclick = function(){ closeOverlay(); if(!homeEl.hidden) showHome(); };
  }

  function askName(first, then){
    var pick = C.save.avatar, typed = first && !C.save.named ? '' : C.save.name, idea = C.save.name;
    openOverlay('<h2>' + C.t('nameQ') + '</h2>' +
      '<div class="nm-av" id="nmAv">' + avatarHTML(true, pick, typed || idea) + '</div>' +
      '<p class="small">' + C.t('nameTxt') + '</p>' +
      '<div class="nm-row"><input id="nmIn" type="text" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"' +
        ' aria-label="' + C.t('namePh') + '" placeholder="' + esc(idea) + '" value="' + esc(typed) + '">' +
        '<button class="nm-dice" id="nmDice" aria-label="' + C.t('roll') + '">' + ic('dice') + '</button></div>' +
      '<div class="nm-sw" role="radiogroup" aria-label="' + C.t('colourLbl') + '">' + C.AVATARS.map(function(c, k){
        return '<button role="radio" data-av="' + k + '" aria-checked="' + (k === pick) + '" aria-label="' + C.t('colourLbl') + ' ' + (k + 1) + '" style="background:' + c + '"></button>';
      }).join('') + '</div>' +
      '<div class="stack"><button class="btn" id="nmOk">' + C.t(first ? 'saveName' : 'saveBtn') + '</button>' +
      '<button class="linkbtn" id="nmSkip">' + C.t(first ? 'skipNow' : 'cancel') + '</button></div>');
    ov.querySelector('.card').classList.add('nmcard');
    var inp = $('#nmIn');
    function current(){ return C.cleanName(inp.value) || idea; }
    function paint(){ $('#nmAv').innerHTML = avatarHTML(true, pick, current()); }
    inp.oninput = paint;
    inp.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); inp.blur(); } };
    $('#nmDice').onclick = function(){
      var n = idea, k = 0; while(n === idea && k++ < 8) n = C.funName();
      idea = n; inp.value = ''; inp.placeholder = n; paint(); C.sfx.tap();
    };
    ov.querySelectorAll('[data-av]').forEach(function(b){
      b.onclick = function(){
        pick = +b.dataset.av; ov.querySelectorAll('[data-av]').forEach(function(x){ x.setAttribute('aria-checked', String(x === b)); });
        paint(); C.sfx.tap();
      };
    });
    $('#nmOk').onclick = function(){
      var was = C.who(); C.save.name = current(); C.save.avatar = pick; C.save.named = 2; C.persist();
      C.sfx.coin(); closeOverlay(); if(then) then(); else if(!homeEl.hidden) showHome();
      if(C.who() && C.who() !== was) setTimeout(function(){ toast(C.tn('nameHi')); remindPlan(); widgetPush(); }, 350);
    };
    $('#nmSkip').onclick = function(){
      if(first && !C.save.named){ C.save.named = 1; C.persist(); }
      closeOverlay(); if(then) then(); else if(!homeEl.hidden) showHome();
    };
  }
  function showPostcard(){
    var d = DISTRICTS[0];
    if(C.save.postcards.indexOf(d.id) < 0){ C.save.postcards.push(d.id); C.persist(); }
    openOverlay('<p class="small">' + C.t('postcard') + '</p>' +
      '<div class="postcard"><div class="pcart">' + pcArt(d) + '</div>' +
      '<h2>' + C.t(d.landmarkKey) + '</h2><p>' + C.t(d.postcardKey) + '</p>' +
      '<p class="sign">' + C.conePose('wave', 'pcwave') + C.t('love') + '</p></div>' +
      '<div class="stack"><button class="btn" id="pcOk">' + C.t('done') + '</button></div>', true);
    $('#pcOk').onclick = function(){ closeOverlay(); goMap(C.save.reached); };
  }
  function showLose(){
    var info = game.lose || {title:'', sub:''};
    replayHeld = 0;
    C.sfx.lose(); C.haptic(60);
    var primary = '';
    if(info.extraStop){
      primary = C.save.coins >= C.COST.stop
        ? '<button class="btn" id="lStop">' + boIcon('stop') + C.t('extraStop') + ' <span class="pcost"><i class="coin sm"></i>' + C.COST.stop + '</span></button>'
        : C.save.giftDay === dayKey() ? '' : '<button class="btn" id="lAd">' + C.t('adStop') + '</button>';
    } else if(info.undo){
      primary = '<button class="btn" id="lUndo">' + boIcon('undo') + C.t('undo') + ' <span class="pcost">' + (game.undoUsed ? '<i class="coin sm"></i>' + C.COST.undo : C.t('free')) + '</span></button>';
    } else if(info.revive){
      primary = info.free ? '<button class="btn" id="lStop">' + info.reviveTxt + '</button>' : bagHere() && bag().time > 0 ? '<button class="btn" id="lBag"><img alt="" class="bimg in" src="assets/ui/' + BAGI.time + '.webp">' + (info.reviveTxt || C.t('revive')) + ' <span class="pcost">×' + bag().time + '</span></button>' : C.save.coins >= C.COST.revive
        ? '<button class="btn" id="lStop">' + (info.reviveTxt || C.t('revive')) + ' <span class="pcost"><i class="coin sm"></i>' + C.COST.revive + '</span></button>'
        : C.save.giftDay === dayKey() ? '' : '<button class="btn" id="lAd">' + (info.reviveTxt || C.t('adRevive')) + '</button>';
    }
    var lf = game.isEndless || game.isDaily ? 0 : failsAt(gameStop);
    var canSkip = lf >= 3 && !game.isFinale && gameStop < DISTRICTS[0].stops;

    var pose = info.undo || info.revive || info.extraStop ? 'think' : 'sad';
    openOverlay('<h2>' + info.title + '</h2>' + (info.html || (C.conePose(pose).replace('tc_' + pose, (pose === 'think' ? ['tc_think', 'jp_ask', 'jp_late'] : ['tc_sad', 'jp_tired', 'jp_dizzy', 'jp_shock', 'jp_cross'])[(C.save.lp = ((C.save.lp || 0) + 1) % 60) % (pose === 'think' ? 3 : 5)]) + '<p>' + info.sub + '</p>')) +
      (primary && (game.runWas || 0) >= 3 && starsAt(gameStop) === 0 ? '<p class="wstreak">' + C.t('runKeep').replace('{n}', game.runWas) + '</p>' : '') +
      (lf >= 2 && game.canEase ? '<p class="small easier">' + C.t('easierNext') + '</p>' : '') +
      (window.Rewards ? window.Rewards.nextGoalHTML(rwDone) : '') +
      '<div class="stack">' + primary +
      '<button class="btn alt" id="lRetry">' + boIcon('restart') + C.t('retry') + '</button>' +
      (canSkip ? '<button class="btn alt" id="lSkip">' + C.t('skipLvl') + '</button>' : '') +
      '<button class="linkbtn" id="lMap">' + C.t('backToMap') + '</button></div>');
    var lk = $('#lSkip');
    if(lk) lk.onclick = function(){
      closeOverlay(); logPlay('skip');
      C.save.reached = Math.max(C.save.reached, gameStop + 1);
      C.persist(); toast(C.t('skippedTxt')); goMap(C.save.reached);
    };
    var ls = $('#lStop'), la = $('#lAd'), lu = $('#lUndo');
    if(ls) ls.onclick = function(){ if(!info.free && !spend(info.revive ? C.COST.revive : C.COST.stop)) return; closeOverlay(); game.continueAfterLoss(); refresh(); };
    if(lu) lu.onclick = function(){
      closeOverlay();
      if(!game.booster('undo')){ showLose(); }
      refresh();
    };


    var lb = $('#lBag'); if(lb) lb.onclick = function(){ if(bag().time < 1) return; bag().time--; C.persist(); closeOverlay(); game.continueAfterLoss(); bagShow(); refresh(); };
    if(la) la.onclick = function(){ C.save.giftDay = dayKey(); C.persist(); closeOverlay(); game.continueAfterLoss(); refresh(); toast(C.t('adTitle')); };
    $('#lRetry').onclick = function(){ closeOverlay(); restartCurrent(); };
    $('#lMap').onclick = function(){
      closeOverlay();
      if(game && game.isJigsaw) leaveJigsaw(); else if(game && game.isEndless) goMap(C.save.reached); else goMap(gameStop);
    };
  }
  function seasonSeg(){
    var cur = C.save.season || 'auto';
    var opts = [['auto', C.t('seasonAuto')], ['tour', C.t('seasonTour')]];
    ['winter','spring','summer','fall'].forEach(function(k){
      opts.push([k, C.save.lang === 'fr' ? C.SEASONS[k].nameFr : C.SEASONS[k].nameEn]);
    });
    return '<span class="seg season">' + opts.map(function(o){
      return '<button data-season="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</span>';
  }









  if(window.Kit3D && window.Kit3D.configure && (C.save.safe || 0) >= 2) window.Kit3D.configure({gl1:true, aa:false});
  function autoTier(){
    var K = window.Kit3D;
    if(!K || !K.available()) return 'off';
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches, safe = C.save.safe || 0;
    if(safe >= 3) return 'off';
    if(!coarse) return safe ? 'high' : 'console';


    return 'high';
  }
  function applyGraphics(){
    var K = window.Kit3D;
    if(!K || !K.setFX) return;
    var g = C.save.gfx || 'auto';

    var tier = g === 'best' ? 'console' : (g === 'good' || g === 'fast') ? 'high' : autoTier();
    var qBefore = K.quality ? K.quality() : 0, safe = C.save.safe || 0;
    var lock = g === 'fast' || (safe >= 1 && safe < 3) ? 2 : -1;
    if(K.setQuality){
      if(lock >= 0) K.setQuality(Math.max(qBefore, lock), true);
      else if(K.locked && K.locked()) K.setQuality(0, false);
    }
    var fxChanged = K.setFX(tier);
    if(!fxChanged && !(K.quality && K.quality() !== qBefore)) return;
    bgDirty = true;
    if(screen === 'game' && game) game.layout(G);
    else layoutMap();
    if(screen === 'home'){ stopHomeArt(); startHomeArt(); placeHomeArt(); }
  }
  function gfxSeg(){
    var cur = C.save.gfx || 'auto';
    return '<span class="seg">' + [['auto', 'gfxAuto'], ['best', 'gfxBest'], ['good', 'gfxGood'], ['fast', 'gfxFast']].map(function(o){
      return '<button data-gfx="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + C.t(o[1]) + '</button>';
    }).join('') + '</span>';
  }
  function nightSeg(){
    var cur = C.save.night || 'auto';
    return '<span class="seg">' + [['auto', 'nightAuto'], ['on', 'nightOn'], ['off', 'nightOff']].map(function(o){
      return '<button data-night="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + C.t(o[1]) + '</button>';
    }).join('') + '</span>';
  }






  var CLAY_IC = {music:'si_music', sound:'si_sound', amb:'si_city', game:'si_game', display:'si_screen', more:'si_more', user:'si_person', cap:'si_cap', tale:'si_tale', shield:'si_shield', heart:'si_heart', two:'si_two', upd:'si_upd', widget:'si_widget',
                 save:'si_save', book:'si_book', dish:'si_dish', chat:'si_chat', flag:'si_flag', restart:'si_restart', trash:'si_trash', globe:'si_globe', haptics:'si_vibe',
                 play:'si_play', gear:'si_gear', map:'si_map', home:'si_home', pen:'si_pen', dice:'si_dice', slash:'si_slash', left:'si_left', chev:'si_chev', x:'si_x', pause:'si_pause', lock:'si_lock', flame:'si_flame'};
  function ic(name, cls){
    var f = CLAY_IC[name]; return f ? '<img class="ic cl' + (cls ? ' ' + cls : '') + '" data-pi="' + f + '" src="assets/ui/' + f + '.webp" alt="" aria-hidden="true">' : '';
  }
  var CH_ICON = {music:'music', sfx:'sound', amb:'amb'}, CH_LBL = {music:'music', sfx:'effects', amb:'ambience'};
  function chMuted(ch){ return !!C.save.mute[ch] || !(C.save.vol[ch] > 0); }
  function setMuted(ch, m){
    C.save.mute[ch] = m;
    if(!m && !(C.save.vol[ch] > 0)) C.save.vol[ch] = ch === 'sfx' ? 0.8 : 0.6;
    C.persist(); C.ensureAudio(); C.applyAudio();
  }
  var setUI = {tab:'sound', sub:null, from:null, testN:null};
  function levelGameName(n){ var id = gameFor(n), k = 'game' + id.charAt(0).toUpperCase() + id.slice(1), t = C.t(k); return t && t !== k ? t : id; }
  function showSettings(from){
    setUI.from = from || null; setUI.sub = null;
    if(setUI.testN == null || from !== 'keep') setUI.testN = screen === 'game' && gameStop ? gameStop : Math.max(1, C.save.reached);
    var T = C.t, tabs = [['sound', 'tabSound'], ['game', 'tabGame'], ['display', 'tabDisplay'], ['more', 'tabMore']];
    openOverlay('<h2>' + T('settings') + '</h2>' +
      '<div class="tabs" role="tablist">' + tabs.map(function(t){
        return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (setUI.tab === t[0]) + '">' + ic(t[0]) + '<span>' + T(t[1]) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="pane" role="tabpanel" id="sPane"></div>' +
      '<button class="btn" id="sDone">' + T(setUI.from === 'pause' ? 'back' : 'done') + '</button>');
    ov.querySelector('.card').classList.add('setcard', 'stc');
    ov.querySelectorAll('[data-tab]').forEach(function(b){
      b.onclick = function(){
        setUI.tab = b.dataset.tab; setUI.sub = null;
        ov.querySelectorAll('[data-tab]').forEach(function(x){ x.setAttribute('aria-selected', String(x === b)); });
        renderPane(); C.sfx.tap();
      };
    });
    function leave(){ if(setUI.from === 'pause') showPause(); else closeOverlay(); }
    $('#sDone').onclick = leave;
    paintUpdDot();
    renderPane();
  }
  function rowText(label, sub){ return '<span class="rl"><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; }
  function togRow(key, label, sub){
    return '<div class="row tog">' + rowText(label, sub) + '<button class="switch" role="switch" data-key="' + key +
      '" aria-checked="' + (key === 'stats' ? C.save.statYes === 1 && C.save.stats !== false : C.save[key] !== false && !!C.save[key]) + '" aria-label="' + label + '"></button></div>';
  }
  function choiceRow(label, sub, seg){ return '<div class="row choice">' + rowText(label, sub) + seg + '</div>'; }
  function linkRow(id, icon, label, sub, cls){
    return '<button class="lrow' + (cls ? ' ' + cls : '') + '" id="' + id + '">' + ic(icon) + rowText(label, sub) + ic('chev', 'chev') + '</button>';
  }
  function volRow(ch){
    var T = C.t, lbl = T(CH_LBL[ch]), m = chMuted(ch), v = Math.round((C.save.vol[ch] || 0)*100);
    return '<div class="srow' + (m ? ' off' : '') + '" data-ch="' + ch + '">' +
      '<button class="mbtn" data-mute="' + ch + '" aria-pressed="' + m + '" aria-label="' + T(m ? 'unmute' : 'mute') + ': ' + lbl + '">' + ic(CH_ICON[ch]) + ic('slash', 'sl') + '</button>' +
      '<div class="sl"><div class="slh"><b>' + lbl + '</b><span class="pct">' + (m ? T('off') : v + '%') + '</span></div>' +
      '<input type="range" min="0" max="100" step="5" value="' + (m ? 0 : v) + '" data-vol="' + ch + '" aria-label="' + lbl + '" style="--p:' + (m ? 0 : v) + '%"></div></div>';
  }
  function backRow(){ return '<button class="bkbtn" id="sBack">' + ic('left') + C.t('back') + '</button>'; }
  function renderPane(){
    var T = C.t, pane = $('#sPane'), tab = setUI.tab, sub = setUI.sub, h = '';
    if(!pane) return;
    if(tab === 'sound'){
      h = volRow('music') + volRow('sfx') + volRow('amb') + togRow('haptics', T('haptics'), T('hapticsSub'));
    } else if(tab === 'game'){
      h = choiceRow(T('lang'), T('langSub'), langSeg()) +
        togRow('hints', T('hints'), T('hintsSub')) +
        togRow('relax', T('relaxRow'), T('relaxSub')) +
        (C.young() ? '' : togRow('stats', T('statsRow'), T('statsSub'))) +
        (RM ? '<div class="row tog">' + rowText(T('remindRow'), C.save.remind === 1 && !remindAllowed() ? T('remindBlocked') : T('remindSub')) +
              '<button class="switch" role="switch" data-key="remind" aria-checked="' + (C.save.remind === 1) + '" aria-label="' + T('remindRow') + '"></button></div>' : '') +
        (C.young() ? '' : '<div class="row tog">' + rowText(T('repRow'), T('repSub')) + '<button class="switch" role="switch" data-key="rep" aria-checked="' + (C.save.rep === 1) + '" aria-label="' + T('repRow') + '"></button></div>') +
        choiceRow(T('seasonLbl'), T('seasonSub'), seasonSeg()) +
        linkRow('sTut', 'restart', T('tutAgain'), T('tutAgainSub')) +
        (C.young() ? '' : linkRow('sForget', 'restart', T('forgetRow'), T('forgetSub').replace('{c}', C.save.pid || '...')));
    } else if(tab === 'display'){
      h = choiceRow(T('nightLbl'), T('nightSub'), nightSeg()) +
        choiceRow(T('gfxLbl'), T('gfxSub'), gfxSeg()) +
        togRow('battery', T('battery'), T('batterySub')) +
        togRow('calm', T('calm'), T('calmSub')) +
        togRow('bigText', T('bigRow'), T('bigSub')) +
        togRow('pal', T('palRow'), T('palSub')) +
        togRow('symbols', T('symbols'), T('symbolsSub'));
    } else if(sub === 'howto'){
      h = backRow() + '<div class="howto">' + [['cone', 'gameCone', 'htCone'], ['swap', 'gameSwap', 'htSwap'], ['bus', 'gameBus', 'htBus'], ['signs', 'gameSigns', 'htSigns'], ['traffic', 'gameTraffic', 'htTraffic'],
        ['find', 'gameFind', 'htFind'], ['metro', 'gameMetro', 'htMetro'], ['plow', 'gamePlow', 'htPlow'], ['syrup', 'gameSyrup', 'htSyrup'], ['dep', 'gameDep', 'htDep'], ['move', 'gameMove', 'htMove'], ['bagel', 'gameBagel', 'htBagel']].filter(function(r){ return Games[r[0]]; }).map(function(g){
        return '<div class="ht"><b>' + T(g[1]) + '</b><p>' + T(g[2]) + '</p></div>';
      }).join('') + '</div>';
    } else if(sub === 'level'){
      h = backRow() + '<div class="row choice">' + rowText(T('levelSel'), T('levelSelSub')) + '<span class="stepper">' +
        '<button data-step="-10" aria-label="-10">−10</button><button data-step="-1" aria-label="-1">−</button>' +
        '<b id="tn">' + setUI.testN + '</b>' +
        '<button data-step="1" aria-label="+1">+</button><button data-step="10" aria-label="+10">+10</button></span></div>' +
        '<div class="row choice">' + rowText(T('levelGame'), '<span id="tg">' + esc(levelGameName(setUI.testN)) + '</span>') + '<span class="stepper"><button data-step="-100" aria-label="-100">−100</button><button data-step="100" aria-label="+100">+100</button></span></div>' +
        '<button class="btn alt" id="sPlay">' + T('playLevel') + '</button>';
    } else if(sub === 'backup'){
      h = backRow() + '<div class="bk">' +
        (gCan() ? '<div class="bp"><b class="bk-h">' + T('gT') + '</b><p class="small" id="gTxt">' + esc(gWhen()) + '</p>' + (!gInfo().on || gInfo().ask ? '<button class="btn" id="gPickB">' + ic('save') + T('gPick') + '</button>' : '') +
          (gInfo().on ? '<button class="btn alt" id="gStopB">' + T('gStop') + '</button>' : '') + '<p class="small bp-hint">' + T('gHint') + '</p></div>' : '') +
        (BK ? '<div class="bp"><b class="bk-h">' + T('bpT') + '</b><p class="small" id="bpTxt">' + esc(bkWhen()) + '</p>' +
          '<button class="btn" id="bpPick">' + ic('save') + T(bkInfo().on ? 'bpChange' : 'bpPick') + '</button><p class="small bp-hint">' + T('bpHint') + (bkInfo().own ? ' ' + T('bpOwn') : '') + '</p>' + (gCan() && !(bkInfo().drive || {}).was ? '' : '<b class="bk-h">' + T('drT') + '</b><p class="small" id="drTxt">' + esc(drWhen()) + '</p>') +
          (gCan() && !(bkInfo().drive || {}).was ? '' : (bkInfo().drive || {}).on ? '<button class="btn alt" id="drOffB">' + T('drStop') + '</button>' : '<button class="btn" id="drPickB">' + ic('save') + T('drPick') + '</button><button class="btn alt" id="drFindB">' + ic('restart') + T('drFind') + '</button>') + '<p class="small bp-hint">' + T('bpAuto') + '</p></div><b class="bk-h">' + T('bpWay') + '</b>' : '') +
        '<p class="small">' + T('backupTxt') + '</p>' +
        '<textarea class="logbox code" id="bkCode" readonly aria-label="' + T('backup') + '"></textarea>' +
        '<button class="btn alt" id="bkCopy">' + ic('save') + T('copyCode') + '</button>' +
        '<b class="bk-h">' + T('restoreLbl') + '</b>' +
        '<textarea class="logbox code" id="bkIn" placeholder="' + T('restorePh') + '" aria-label="' + T('restoreLbl') + '" autocomplete="off" spellcheck="false"></textarea>' +
        '<p class="small bk-msg" id="bkMsg" role="status"></p>' +
        '<button class="btn" id="bkGo">' + T('restoreBtn') + '</button></div>';
    } else if(sub === 'restore'){
      h = backRow() + '<div class="confirm">' + ic('save') + '<b>' + T('restoreQ') + '</b>' +
        '<div class="pz-row"><button class="btn alt" id="rsNo">' + T('cancel') + '</button><button class="btn" id="rsYes">' + T('restoreBtn') + '</button></div></div>';
    } else if(sub === 'update'){

      var canRe = !!(Native && Native.restart);
      h = backRow() + '<div class="confirm updpage">' + ic('restart') + '<b>' + T('updAvailTitle') + '</b>' +
        '<ol class="updsteps"><li>' + T(canRe ? 'updStep1' : 'updOld1') + '</li><li>' + T(canRe ? 'updStep2' : 'updOld2') + '</li></ol>' +
        '<p>' + T('updKeep') + '</p>' +
        (canRe ? '<button class="btn" id="uNow">' + T('updNow') + '</button>' : '') + '</div>';
    } else if(sub === 'feedback'){
      var kinds = ['fbBug', 'fbIdea', 'fbHard', 'fbLove'];
      h = backRow() + (setUI.fbSent
        ? '<div class="fb-thanks">' + C.conePose('cheer') + '<b>' + T('fbThanks') + '</b><p>' + T('fbThanksSub') + '</p></div>'
        : '<div class="fb-form"><p>' + T('fbAsk') + '</p><div class="fb-kinds">' +
            kinds.map(function(k, i){ return '<button type="button" data-fb="' + k.slice(2).toLowerCase() + '" aria-pressed="' + (i === 1) + '">' + T(k) + '</button>'; }).join('') + '</div>' +
          '<textarea id="fbTxt" maxlength="500" placeholder="' + esc(T('fbHint')) + '"></textarea><span class="fb-n" id="fbN">0/500</span>' +
          '<button class="btn" id="fbSend">' + T('fbSend') + '</button></div>');
    } else if(sub === 'reset'){
      h = backRow() + '<div class="confirm">' + ic('trash') + '<b>' + T('resetQ') + '</b><p>' + T('resetTxt') + '</p>' +
        '<div class="pz-row"><button class="btn alt" id="sNo">' + T('cancel') + '</button><button class="btn danger" id="sYes">' + T('resetYes') + '</button></div></div>';
    } else {
      var waiting = updWaiting();
      h = (waiting ? '<button class="lrow updready" id="sUpd">' + ic('upd') + rowText(T('updAvail'), T(Native && Native.restart ? 'updAvailSub' : 'updAvailSub2')) + '<i class="rdot" aria-hidden="true"></i>' + ic('chev', 'chev') + '</button>' : '') +
        (OPEN_ALL ? linkRow('sLvl', 'restart', T('levelSel'), T('levelSelSub')) : '') +
        linkRow('sProf', 'user', T('profile'), T('profileSub')) +
        linkRow('sBak', 'save', T('backup'), T(BK ? 'bpRow' : 'backupSub')) +
        linkRow('sHow', 'book', T('howTo'), T('howToSub')) +
        (window.School && screen !== 'game' ? linkRow('sClass', 'cap', T('classRow'), T('classSub')) : '') +
        (window.DetourTale && screen !== 'game' ? linkRow('sTale', 'tale', T('taleRow'), T('taleSub')) : '') +
        (window.Fresh && window.Fresh.privacy ? linkRow('sPriv', 'shield', window.Fresh.privRow()[0], window.Fresh.privRow()[1]) : '') +
        (window.DetourFilm && screen !== 'game' ? linkRow('sAlbum', 'dish', T('album'), T('albumSub')) : '') +
        (window.DetourCredits ? linkRow('sCred', 'heart', T('credRow'), T('credSub')) : '') +
        (window.DetourNative && !waiting ? linkRow('sUpd', 'upd', T('updCheck'), T('updSub')) : '') +
        (Native && Native.restart ? '<div class="lrow tog">' + ic('upd') + rowText(T('autoRow'), T('autoSub')) + '<button class="switch" role="switch" data-key="autoUpd" aria-checked="' + (C.save.autoUpd !== false) + '" aria-label="' + T('autoRow') + '"></button></div>' : '') +
        (window.DetourNative && window.DetourNative.canPinWidget && window.DetourNative.canPinWidget() ? linkRow('sWidget', 'widget', T('widgetRow'), T('widgetSub')) : '') +
        (C.young() ? '' : linkRow('sLog', 'chat', T('feedback'), T('feedbackSub'))) +


        linkRow('sReset', 'trash', T('reset'), T('resetSub'), 'danger') +
        '<i class="stline" aria-hidden="true"></i><div class="about"><b>Détour!</b> · ' + T('version') + ' ' + APP_VERSION + '<br>' + T('madeIn') + '<br><span>' + T('saved') + '</span></div>';
    }
    pane.innerHTML = h;
    pane.scrollTop = 0;
    wirePane();
  }
  function wirePane(){
    var pane = $('#sPane');

    pane.querySelectorAll('input[data-vol]').forEach(function(r){
      var ch = r.dataset.vol, row = r.closest('.srow');
      function show(){
        var m = chMuted(ch), v = Math.round((C.save.vol[ch] || 0)*100);
        row.classList.toggle('off', m);
        row.querySelector('.pct').textContent = m ? C.t('off') : v + '%';
        r.style.setProperty('--p', (m ? 0 : v) + '%');
        var mb = row.querySelector('.mbtn'); mb.setAttribute('aria-pressed', String(m));
        mb.setAttribute('aria-label', C.t(m ? 'unmute' : 'mute') + ': ' + C.t(CH_LBL[ch]));
      }
      r.oninput = function(){
        var v = parseInt(r.value, 10)/100;
        C.save.vol[ch] = v; C.save.mute[ch] = v <= 0;
        C.ensureAudio(); C.applyAudio(); show();
      };
      r.onchange = function(){ C.persist(); if(ch === 'sfx') C.sfx.coin(); };
      row.querySelector('.mbtn').onclick = function(){
        setMuted(ch, !chMuted(ch));
        r.value = chMuted(ch) ? 0 : Math.round(C.save.vol[ch]*100);
        show(); if(ch === 'sfx' && !chMuted(ch)) C.sfx.coin();
      };
    });
    pane.querySelectorAll('.switch').forEach(function(b){
      b.onclick = function(){
        var key = b.dataset.key; if(key === 'stats'){ C.ensureAudio(); var yes = !(C.save.statYes === 1 && C.save.stats !== false); statSet(yes); b.setAttribute('aria-checked', String(yes)); C.sfx.tap(); return; }
        if(key === 'rep'){ repSet(C.save.rep !== 1); b.setAttribute('aria-checked', String(C.save.rep === 1)); C.sfx.tap(); return; }
        if(key === 'remind'){ remindOn(C.save.remind !== 1); b.setAttribute('aria-checked', String(C.save.remind === 1)); C.sfx.tap(); return; }
        C.save[key] = key === 'autoUpd' ? C.save.autoUpd === false : !(C.save[key] !== false && !!C.save[key]); C.persist();
        b.setAttribute('aria-checked', String(C.save[key]));
        if(key === 'haptics') C.haptic(20);
        if(key === 'calm') applyCalm();
        if(key === 'bigText') applyBig();
        if(key === 'symbols'){ bgDirty = true; }
        C.sfx.tap();
      };
    });
    pane.querySelectorAll('[data-gfx]').forEach(function(b){
      b.onclick = function(){ C.save.gfx = b.dataset.gfx; C.save.safe = 0; C.save.rs = null; C.persist(); applyGraphics(); layout(); renderPane(); };
    });
    pane.querySelectorAll('[data-night]').forEach(function(b){
      b.onclick = function(){ C.save.night = b.dataset.night === 'auto' ? '' : b.dataset.night; C.persist(); applyNight(); C.sfx.tap(); var y = pane.scrollTop; renderPane(); pane.scrollTop = y; };
    });
    pane.querySelectorAll('[data-season]').forEach(function(b){
      b.onclick = function(){ C.save.season = b.dataset.season; C.persist(); bgDirty = true; renderPane(); if(screen === 'home') showHome(); };
    });
    pane.querySelectorAll('[data-lang]').forEach(function(b){
      b.onclick = function(){
        C.save.lang = b.dataset.lang; C.persist(); bgDirty = true; buildBar(); refresh();
        if(screen === 'home' && !homeEl.hidden) showHome();
        var keep = setUI.tab; showSettings(setUI.from === 'pause' ? 'pause' : 'keep'); setUI.tab = keep;
        if(setUI.from === 'keep') setUI.from = null;
      };
    });
    var on = function(id, f){ var el = document.getElementById(id); if(el) el.onclick = f; };
    on('sBack', function(){ setUI.sub = null; renderPane(); });
    on('sHow', function(){ setUI.sub = 'howto'; renderPane(); });
    on('sLvl', function(){ setUI.sub = 'level'; renderPane(); });
    on('sAlbum', function(){ closeOverlay(); if(window.DetourFilm) DetourFilm.album(C.save.dishes); });
    on('sClass', function(){ closeOverlay(); window.School.report(function(){ if(!homeEl.hidden) showHome(); }); });
    on('sPriv', function(){ window.Fresh.privacy(function(){ if(!homeEl.hidden) showHome(); }); });
    on('sCred', function(){ C.sfx.tap(); window.DetourCredits.open(null, C.t('version') + ' ' + APP_VERSION); });
    on('sTale', function(){ closeOverlay(); DetourTale.play('all'); });
    on('sReset', function(){ setUI.sub = 'reset'; renderPane(); });
    on('sProf', function(){ showProfile(); });
    on('sUpd', function(){ if(updWaiting()){ setUI.sub = 'update'; renderPane(); } else otaCheck(true); });
    on('uNow', function(){ restartForUpdate(); });
    if(document.getElementById('sUpd')) paintUpd();
    on('sBak', function(){ setUI.sub = 'backup'; renderPane(); });
    var code = document.getElementById('bkCode');
    on('bpPick', function(){ BK.backupPick(); });
    on('gPickB', function(){ C.sfx.tap(); gPick(); }); on('gStopB', function(){ C.sfx.tap(); gStop(); });
    on('drPickB', function(){ drPick(false); }); on('drFindB', function(){ drPick(true); });
    on('drOffB', function(){ BK.driveOff(); renderPane(); });
    if(code){
      code.value = C.exportCode();
      on('bkCopy', function(e){
        var b = e.currentTarget;
        function ok(){ b.lastChild.textContent = C.t('copied'); C.sfx.coin(); }
        function byHand(){ code.focus(); code.select(); try{ if(document.execCommand('copy')) ok(); }catch(err){} }
        try{ navigator.clipboard.writeText(code.value).then(ok, byHand); }catch(err){ byHand(); }
      });
      on('bkGo', function(){
        var v = document.getElementById('bkIn').value;
        if(!C.readCode(v)){ var m = document.getElementById('bkMsg'); m.textContent = C.t('restoreBad'); m.classList.add('bad'); C.sfx.bump && C.sfx.bump(); return; }
        setUI.pending = v; setUI.sub = 'restore'; renderPane();
      });
    }
    on('rsNo', function(){ setUI.pending = null; setUI.sub = 'backup'; renderPane(); });
    on('rsYes', function(){
      if(!C.importCode(setUI.pending)){ setUI.sub = 'backup'; renderPane(); return; }
      setUI.pending = null; C.sfx.coin();

      try{ sessionStorage.setItem('detour-restored', '1'); }catch(err){}
      location.reload();
    });
    on('sNo', function(){ setUI.sub = null; renderPane(); });
    on('sForget', function(){
      var b = document.getElementById('sForget'), t = b.querySelector('small'); if(!b.__sure){ b.__sure = 1; t.textContent = C.t('forgetSure'); C.sfx.tap(); return; }
      b.__sure = 0; b.disabled = true; forgetMe(function(ok){ b.disabled = false; t.textContent = C.t(ok ? 'forgetDone' : 'forgetNo'); if(ok) b.classList.add('ok'); });
    });
    on('sTut', function(){
      C.save.seenTut = {}; C.save.seenTwist = {}; C.persist();
      var b = document.getElementById('sTut'); b.querySelector('small').textContent = C.t('tutAgainDone'); b.classList.add('ok');
      C.sfx.coin();
    });
    on('sPlay', function(){ closeOverlay(); if(!homeEl.hidden){ leaveHome(function(){ startStop(setUI.testN); }); } else startStop(setUI.testN); });
    pane.querySelectorAll('[data-step]').forEach(function(b){
      b.onclick = function(){
        setUI.testN = C.clamp(setUI.testN + parseInt(b.dataset.step, 10), 1, DISTRICTS[0].stops);
        $('#tn').textContent = setUI.testN; var tg = $('#tg'); if(tg) tg.textContent = levelGameName(setUI.testN);
      };
    });
    on('sWidget', function(){ C.sfx.tap(); widgetPush(); try { window.DetourNative.pinWidget(); } catch(e){} });
    on('sLog', function(){ setUI.fbSent = false; setUI.sub = 'feedback'; renderPane(); });
    pane.querySelectorAll('[data-fb]').forEach(function(b){
      b.onclick = function(){ pane.querySelectorAll('[data-fb]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); C.sfx.tap(); };
    });
    var fbT = $('#fbTxt');
    if(fbT) fbT.oninput = function(){ $('#fbN').textContent = fbT.value.length + '/500'; };
    on('fbSend', function(){
      var txt = (fbT.value || '').replace(/\s+/g, ' ').trim();
      if(txt.length < 3){ toast(C.t('fbEmpty')); fbT.focus(); return; }
      var k = pane.querySelector('[data-fb][aria-pressed="true"]');
      sendFeedback(k ? k.dataset.fb : 'idea', txt.slice(0, 500));
      setUI.fbSent = true; C.sfx.clear(); C.haptic(20); renderPane();
    });
    on('sYes', function(){ C.freshStart(); $('#sYes').disabled = true; setTimeout(function(){ location.reload(); }, 250); });

  }

  function quickBtn(q){
    var T = C.t, on = q === 'haptics' ? !!C.save.haptics : !chMuted(q);
    var lbl = q === 'haptics' ? T('haptics') : q === 'music' ? T('music') : T('sound');
    return '<button class="qbtn" data-q="' + q + '" aria-pressed="' + on + '" aria-label="' + lbl + '">' +
      ic(q === 'sfx' ? 'sound' : q) + ic('slash', 'sl') + '<span>' + lbl + '</span></button>';
  }
  function showPause(){
    if(screen !== 'game' || !game){ showSettings(); return; }
    var T = C.t, ttl = $('#titleMain').textContent, sub = $('#titleSub').textContent;
    openOverlay('<h2>' + T('paused') + '</h2>' +
      '<p class="pz-sub">' + esc(ttl) + (sub ? ' · ' + esc(sub) : '') + '</p>' +
      '<div class="quick">' + quickBtn('music') + quickBtn('sfx') + quickBtn('haptics') + '</div>' +
      '<div class="stack">' +
      '<button class="btn" id="pResume">' + ic('play') + T('resume') + '</button>' +
      '<div class="pz-row"><button class="btn alt" id="pRestart">' + ic('restart') + T('restart') + '</button>' +
      '<button class="btn alt" id="pSet">' + ic('gear') + T('settings') + '</button></div>' +
      '<button class="btn alt" id="pMap">' + ic('map') + T('toMap') + '</button></div>');
    ov.querySelector('.card').classList.add('pzcard');
    ov.querySelectorAll('[data-q]').forEach(function(b){
      b.onclick = function(){
        var q = b.dataset.q;
        if(q === 'haptics'){ C.save.haptics = !C.save.haptics; C.persist(); if(C.save.haptics) C.haptic(20); }
        else { setMuted(q, !chMuted(q)); if(q === 'sfx' && !chMuted('sfx')) C.sfx.coin(); }
        b.setAttribute('aria-pressed', String(q === 'haptics' ? !!C.save.haptics : !chMuted(q)));
      };
    });
    $('#pResume').onclick = function(){ closeOverlay(); };
    $('#pRestart').onclick = function(){ closeOverlay(); restartCurrent(); };
    $('#pSet').onclick = function(){ showSettings('pause'); };
    $('#pMap').onclick = function(){
      closeOverlay();
      if(game && game.isJigsaw) leaveJigsaw(); else if(game && (game.isDaily || game.isEndless)) goMap(C.save.reached); else goMap(gameStop);
    };
  }

  document.addEventListener('visibilitychange', function(){
    if(document.hidden && screen === 'game' && game && game.status === 'play' && ov.hidden) showPause();
    if(homeArt && homeArt.film){ if(document.hidden) homeArt.pause(); else if(homeEl && !homeEl.hidden) homeArt.resume(); }
  });







  var RM = window.DetourNative && typeof window.DetourNative.remind === 'function' ? window.DetourNative : null;
  function remindPlan(){
    if(!RM) return;
    try {
      if(C.save.remind !== 1){ RM.unremind(); return; }

      var was = C.save.noteAt; if(was && was.at && was.at < Date.now()){ window.Say.sent(was.text, new Date(was.at)); C.save.noteAt = null; }
      var d = new Date(), line = null, mm = window.Say.minute(); d.setDate(d.getDate() + 1); d.setHours(Math.floor(mm/60), mm % 60, 0, 0);

      if(window.Rewards && window.Rewards.weekChip){
        var wk = window.Rewards.weekChip(), left = wk.goal - wk.n, dow = d.getDay();
        var dsn = (C.save.dstreak || {}).n || 0;
        if(wk.ready) line = C.t('remindMedal').replace('{f}', wk.title);
        else if(dsn >= 2 && (C.save.dstreak || {}).day === dayKey()) line = C.t('remindStreak').replace('{n}', dsn);
        else if(!wk.got && left > 0 && left <= 3) line = C.t('remindClose').replace('{n}', left).replace('{f}', wk.title);
        else if(!wk.got && (dow === 0 || dow === 6)) line = C.t('remindEnds').replace('{f}', wk.title);
      }
      var plan = window.Say.notes(line).map(function(q){ return {at:String(q.at), pic:q.pic || '', face:q.face || '', title:C.tn('remindHi', 14), text:q.text.replace(/\u2060/g, '')}; });
      C.save.noteAt = {at:+plan[0].at, text:plan[0].text};
      if(RM.remindMany) RM.remindMany(JSON.stringify(plan), C.t('remindChan')); else RM.remind(plan[0].at, plan[0].title, plan[0].text, C.t('remindChan'));
    } catch(e){}
  }
  function remindOn(on){
    C.save.remind = on ? 1 : -1; C.persist();
    if(on && RM){ try { if(!RM.canNotify()) RM.askNotify(); } catch(e){} }
    remindPlan();
  }
  function remindAllowed(){ try { return !RM || RM.canNotify(); } catch(e){ return true; } }


  function askWidget(){
    var N = window.DetourNative; if(C.save.wAsk || !N || !N.pinWidget || !N.canPinWidget || !ov.hidden || screen !== 'home' || (C.save.reached || 1) < 8) return;
    try { if(!N.canPinWidget() || (N.hasWidget && N.hasWidget())) return; } catch(e){ return; }
    C.save.wAsk = 1; C.persist();
    openOverlay('<h2>' + C.t('wAskT') + '</h2>' + C.conePose('wave1') + '<p>' + C.t('wAsk') + '</p><div class="stack"><button class="btn" id="wgYes">' + C.t('wAskYes') + '</button><button class="linkbtn" id="wgNo">' + C.t('wAskNo') + '</button></div>');
    $('#wgYes').onclick = function(){ closeOverlay(); widgetPush(); try { N.pinWidget(); } catch(e){} }; $('#wgNo').onclick = function(){ closeOverlay(); };
  }
  function askRemind(){
    if(!RM || C.save.remind || !ov.hidden || screen !== 'home') return;
    openOverlay('<h2>' + C.t('remindAskT') + '</h2>' + C.conePose('wave1') + '<p>' + C.t('remindAsk') + '</p>' +
      '<div class="stack"><button class="btn" id="rmYes">' + C.t('remindYes') + '</button>' +
      '<button class="linkbtn" id="rmNo">' + C.t('remindNo') + '</button></div>');
    $('#rmYes').onclick = function(){ closeOverlay(); remindOn(true); toast(C.t('remindOnToast')); };
    $('#rmNo').onclick = function(){ closeOverlay(); remindOn(false); };
  }
  if(window.Say){ window.Say.seen(); C.persist(); }
  setTimeout(remindPlan, 2000);





  var BK = window.DetourNative && typeof window.DetourNative.backupPick === 'function' ? window.DetourNative : null, bkLast = 0, drLast = 0;
  function bkInfo(){ try { return JSON.parse(BK.backupInfo()) || {}; } catch(e){ return {}; } }
  function bkMem(o){ try { if(o) localStorage.setItem('detour-bk', JSON.stringify(o)); return o || JSON.parse(localStorage.getItem('detour-bk') || '{}') || {}; } catch(e){ return o || {}; } }
  function bkStars(o){ var n = 0, st = (o && o.stars) || {}, k; for(k in st) n += Math.max(0, Math.min(3, +st[k] || 0)); return n; }
  function bkScore(o){ return Math.max(0, ((o && o.reached) || 1) - 1)*3 + bkStars(o); }



  function bkSave(force, hide){
    if(!BK) return;
    try {
      var now = Date.now(), i = bkInfo(), d = i.drive || {}, sc = bkScore(C.save), m = bkMem(), code = '';
      if(!force && ((i.on && i.look) || (d.on && d.look))){ BK.backupLook(); return; }
      var due = function(on, last, gap, best){ return on && (force || (now - last >= gap && !(sc < 3 && (best || 0) > 6))); };
      if(due(i.on, bkLast, 20000, m.score)){ bkLast = now; code = C.exportCode(); BK.backupWrite(code, (m.score || 0) > sc); m.score = sc; }
      if(due(d.on, drLast, hide ? 20000 : 300000, m.drive)){ drLast = now; code = code || C.exportCode(); BK.driveWrite(code, (m.drive || 0) > sc); m.drive = sc; }

      if(GC){ var g = gInfo();
        if(due(g.on && (!g.look || gSeen), gLast, hide ? 20000 : 300000, m.cloud)){ gLast = now; code = code || C.exportCode(); GC.cloudWrite(code, gOdd || (m.cloud || 0) > sc, gSeen); m.cloud = sc; gSeen = gOdd = false; } }
      if(code) bkMem(m);
    } catch(e){}
  }
  function bkRestore(text, place){
    if(!C.importCode(text)) return false;
    var sc = bkScore(C.save); bkMem({score:sc, drive:sc, cloud:sc}); try { sessionStorage.setItem('detour-restored', place || '1'); } catch(e){}
    location.reload(); return true;
  }




  var GC = BK && typeof BK.cloudInfo === 'function' ? BK : null, gLast = 0, gSeen = false, gOdd = false, gTap = 0;
  function gInfo(){ try { return GC ? JSON.parse(GC.cloudInfo()) || {} : {}; } catch(e){ return {}; } }
  function gAge(v){ try { if(v) localStorage.setItem('detour-age', v); return v || localStorage.getItem('detour-age') || ''; } catch(e){ return v || ''; } }
  function gCan(){ var g = gInfo(); return !!GC && (g.on || (g.can && gAge() !== 'n')); }
  function gWhen(){ var g = gInfo(); return !g.on ? C.t('gOff') : g.ask ? C.t('gAgain') : g.bad || !g.at ? C.t(g.bad ? 'gWait' : 'gOn').replace('{t}', C.t('bpNow')) : C.t('gOn').replace('{t}', bkClock(g.at)); }
  function gTale(){ if(document.getElementById('tale')) ov.classList.add('over-tale'); }
  function gGo(){ gTap = Date.now(); if(!document.getElementById('tale')) toast(C.t('gDoing')); GC.cloudJoin(); }
  function gPick(){
    if(gInfo().on || gAge() === 'y'){ closeOverlay(); gGo(); return; }
    openOverlay('<h2>' + C.t('ageT') + '</h2>' + C.conePose('think') + '<div class="nm-row age-row"><input id="ageIn" type="text" inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="done" aria-label="' + C.t('ageT') + '"></div>' +
      '<div class="stack"><button class="btn" id="ageOk" disabled>' + C.t('ageOk') + '</button><button class="linkbtn" id="ageX">' + C.t('cancel') + '</button></div>');
    gTale();
    ageField(function(n){
      if(!ageGroup()) ageSet(n);
      if(n >= 16){ gAge('y'); closeOverlay(); gGo(); return; }
      gAge('n');
      openOverlay('<h2>' + C.t('bpAskT') + '</h2>' + C.conePose('wave1') + '<p>' + C.t('ageNo') + '</p><div class="stack"><button class="btn" id="anF">' + C.t('bpFolder') + '</button><button class="linkbtn" id="anX">' + C.t('cancel') + '</button></div>');
      gTale(); $('#anF').onclick = function(){ C.sfx.tap(); closeOverlay(); BK.backupPick(); }; $('#anX').onclick = function(){ closeOverlay(); };
    });
    $('#ageX').onclick = function(){ closeOverlay(); };
  }
  function gStop(){
    openOverlay('<h2>' + C.t('gStopT') + '</h2>' + C.conePose('think') + '<p>' + C.t('gStopP') + '</p><div class="stack"><button class="btn" id="gsKeep">' + C.t('gKeepC') + '</button><button class="btn alt" id="gsDel">' + C.t('gDel') + '</button><button class="linkbtn" id="gsX">' + C.t('cancel') + '</button></div>');
    var off = function(del){ C.sfx.tap(); closeOverlay(); gSeen = gOdd = false; var m = bkMem(); delete m.cloud; bkMem(m); GC.cloudOff(del); };
    $('#gsKeep').onclick = function(){ off(false); }; $('#gsDel').onclick = function(){ off(true); }; $('#gsX').onclick = function(){ closeOverlay(); };
  }

  function gCame(text){
    var tapped = Date.now() - gTap < 600000;
    if(!tapped && (screen === 'game' || switching || !ov.hidden || document.getElementById('tale') || document.getElementById('splash'))){ setTimeout(function(){ gCame(text); }, 2500); return; }
    gTap = 0; var o = C.readCode(text); gSeen = true; gOdd = !!text && !o;
    if(o && bkScore(o) > bkScore(C.save)){ bkFound(o, text, 'g', tapped); return; }
    if(tapped) bkFirst('g', 'gSet'); else { gLast = 0; bkSave(false, true); }
    setTimeout(bkRepaint, 700);
  }
  if(GC) setTimeout(function(){ if(gInfo().on) GC.cloudLook(); }, 7000);
  function bkClock(at){
    var d = new Date(at), same = new Date().toDateString() === d.toDateString();
    return Date.now() - at < 90000 ? C.t('bpNow') : same ? C.t('bpAt').replace('{h}', ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)) : d.toLocaleDateString(C.save.lang === 'fr' ? 'fr-CA' : 'en-CA', {day:'numeric', month:'long'});
  }
  function bkWhen(){
    var i = bkInfo(), t = i.at ? bkClock(i.at) : '';
    return i.bad || (!i.on && i.was) ? C.t('bpBad') : i.on && i.at ? C.t('bpOn').replace('{t}', t).replace('{f}', '\u201c' + (i.folder || '').split('/').slice(-2).join(' › ') + '\u201d') : C.t('bpOff');
  }
  function drWhen(){
    var i = bkInfo().drive || {}; if(!i.on) return C.t(i.was ? 'drGone' : 'drOff');
    return i.bad || !i.at ? C.t(i.bad ? 'drWait' : 'drOn').replace('{t}', C.t('bpNow')) : C.t('drOn').replace('{t}', bkClock(i.at));
  }

  function drPick(find){
    var i = bkInfo().drive || {}, sheet = !!document.getElementById('tale');
    if(!i.app){ openOverlay('<h2>' + C.t('drT') + '</h2>' + C.conePose('think') + '<p>' + C.t('drNoApp') + '</p><div class="stack"><button class="btn" id="drOk">' + C.t('close') + '</button></div>'); if(sheet) ov.classList.add('over-tale'); $('#drOk').onclick = closeOverlay; return; }
    openOverlay('<h2>' + C.t(find ? 'drHowFT' : 'drHowT') + '</h2><ol class="dr-how"><li>' + C.t('drHow1') + '</li><li>' + C.t('drHow2') + '</li><li>' + C.t(find ? 'drHowF3' : 'drHow3') + '</li></ol>' +
      '<div class="stack"><button class="btn" id="drGo">' + C.t('drGo') + '</button><button class="linkbtn" id="drNo">' + C.t('cancel') + '</button></div>');
    if(sheet) ov.classList.add('over-tale');
    $('#drGo').onclick = function(){ C.sfx.tap(); closeOverlay(); BK.drivePick(!!find); };
    $('#drNo').onclick = function(){ closeOverlay(); };
  }
  function bkWhere(){
    openOverlay('<h2>' + C.t('bpWhereT') + '</h2>' + C.conePose('think') + '<div class="stack">' + (gCan() ? '<button class="btn" id="bwG">' + C.t('gT') + '</button>' : '') + '<button class="btn" id="bwF">' + C.t('bpFolder') + '</button><button class="btn' + (gCan() ? ' alt' : '') + '" id="bwD">' + C.t(gCan() ? 'drFile' : 'drT') + '</button><button class="linkbtn" id="bwN">' + C.t('cancel') + '</button></div>');
    ov.classList.add('over-tale');
    $('#bwF').onclick = function(){ C.sfx.tap(); closeOverlay(); BK.backupPick(); };
    if($('#bwG')) $('#bwG').onclick = function(){ C.sfx.tap(); gPick(); };
    $('#bwD').onclick = function(){ C.sfx.tap(); drPick(true); };
    $('#bwN').onclick = function(){ closeOverlay(); };
  }
  function bkRepaint(){ if(!ov.hidden && ov.querySelector('.setcard') && setUI.sub === 'backup') renderPane(); }

  function bkSay(msg){
    if(!document.getElementById('tale')){ toast(msg); return; }
    openOverlay('<h2>' + C.t('bpWhereT') + '</h2>' + C.conePose('think') + '<p>' + msg + '</p><div class="stack"><button class="btn" id="bsOk">' + C.t('close') + '</button></div>');
    ov.classList.add('over-tale'); $('#bsOk').onclick = function(){ closeOverlay(); };
  }

  var bkTell = null;
  function bkFirst(dr, msg){ bkTell = {dr:dr, msg:msg, t0:Date.now() - 50}; bkSave(true); if(!document.getElementById('tale')) toast(C.t('bpDoing')); }

  function bkFound(o, text, dr, tapped, kind){
    if(window.Beats && Beats.isOpen()){ setTimeout(function(){ bkFound(o, text, dr, tapped, kind); }, 700); return; }
    if(dr === 'g' && bkScore(C.save) < 3){ bkRestore(text, 'g'); return; }
    openOverlay('<h2>' + C.t('bpFoundT') + '</h2>' + C.conePose('cheer') + '<p class="bk-found">' + C.t('bpFound').replace('{n}', o.reached).replace('{s}', bkStars(o)) + '</p>' +
      '<div class="stack"><button class="btn" id="bpYes">' + C.t('bpBring') + '</button><button class="btn alt" id="bpNo">' + C.t('bpKeep') + '</button></div>');
    $('#bpYes').onclick = function(){ C.sfx.coin(); bkRestore(text, dr === 'g' ? 'g' : ''); };
    if(document.getElementById('tale')) ov.classList.add('over-tale');
    $('#bpNo').onclick = function(){ var m = bkMem(); m[dr === 'g' ? 'cloud' : dr ? 'drive' : 'score'] = bkScore(o); bkMem(m); closeOverlay(); if(kind !== 'readonly') bkFirst(dr, dr === 'g' ? 'gSet' : dr ? 'drSet' : 'bpSet'); };
  }
  function bkNews(kind, text){
    if(kind === 'cloudpicked'){ gCame(text); return; }
    if(kind === 'cloudno' || kind === 'cloudbad'){ gTap = 0; bkSay(C.t(kind === 'cloudno' ? 'gNo' : 'gBad') + (text ? ' (' + text + ')' : '')); setTimeout(bkRepaint, 60); return; }
    if(kind === 'cloudoff'){ toast(C.t(text ? 'gGone' : 'gLeft')); setTimeout(bkRepaint, 60); return; }
    if(kind === 'cancel') gTap = 0;
    var fresh = bkScore(C.save) < 3, dr = kind === 'drivepicked' || kind === 'readonly', o;
    if(kind === 'picked' || dr){
      o = C.readCode(text);
      if(o && bkScore(o) > bkScore(C.save)){
        if(fresh){ bkRestore(text); return; }
        bkFound(o, text, dr, true, kind); return;
      }
      if(kind === 'readonly'){ bkSay(C.t('drNone')); return; }
      bkFirst(dr, dr ? 'drSet' : fresh && !o ? 'bpNone' : 'bpSet'); setTimeout(bkRepaint, 700);
    } else if(kind === 'none') bkSay(C.t('bpNoPick'));
    else if(kind === 'notdrive') bkSay(C.t('drNot'));
    else if(kind === 'drivebad'){ bkSay(C.t('drBad')); setTimeout(bkRepaint, 60); }
    else {
      if(bkTell){ var inf = bkInfo(), pl = bkTell.dr === 'g' ? gInfo() : bkTell.dr ? inf.drive || {} : inf; if(kind === 'failed' ? pl.bad : pl.at >= bkTell.t0){ bkSay(C.t(kind === 'failed' ? 'bpFail' : bkTell.msg)); bkTell = null; } }
      setTimeout(bkRepaint, 60);
    }
  }


  var askT = 0;
  function askBackup(){
    if(BK && screen === 'home' && !ov.hidden && !(C.save.bkNext < 0) && !(C.save.bkNext > Date.now())){ clearTimeout(askT); askT = setTimeout(askBackup, 4000); return; }
    var n0 = C.save.bkAsk || 0, nx = C.save.bkNext || 0, DAY = 864e5; if(BK && n0 && !nx){ C.save.bkNext = Date.now() + 7*DAY; C.persist(); return; }
    if(!BK || C.save.reached < 10 || nx < 0 || nx > Date.now() || !ov.hidden || screen !== 'home' || switching || bkInfo().on || (bkInfo().drive || {}).on || gInfo().on) return;
    C.save.bkAsk = n0 + 1; C.save.bkNext = Date.now() + [3, 7, 30][Math.min(2, n0)]*DAY; C.persist();
    openOverlay('<h2>' + C.t('bpAskT') + '</h2>' + C.conePose('wave1') + '<p>' + C.t('bpAsk') + '</p>' +
      '<div class="stack">' + (gCan() ? '<button class="btn" id="bpAskG">' + C.t('gT') + '</button>' : '') + '<button class="btn" id="bpAskYes">' + C.t('bpFolder') + '</button>' + (gCan() ? '' : '<button class="btn" id="bpAskDr">' + C.t('drT') + '</button>') + '<button class="btn alt" id="bpAskNo">' + C.t('bpLater') + '</button><button class="linkbtn" id="bpAskNever">' + C.t('bpNever') + '</button></div>');
    $('#bpAskYes').onclick = function(){ closeOverlay(); BK.backupPick(); };
    if($('#bpAskDr')) $('#bpAskDr').onclick = function(){ C.sfx.tap(); drPick(false); };
    if($('#bpAskG')) $('#bpAskG').onclick = function(){ C.sfx.tap(); gPick(); };
    $('#bpAskNo').onclick = function(){ closeOverlay(); };
    $('#bpAskNever').onclick = function(){ C.save.bkNext = -1; C.persist(); closeOverlay(); toast(C.t('bpNeverT')); };
  }
  window.__bkPlayed = BK ? {label:function(){ return C.t('bpPlayed'); }, fresh:function(){ return bkScore(C.save) < 3; }, pick:bkWhere} : null;


  var BYE = {en:{
      nightH:'Good night!', nightP:'Sleep well. I will watch the street. Everything is saved.',
      giftH:'Your gift is still here', giftP:'Today’s gift is not open yet. It takes one tap.', giftB:'Open my gift',
      runH:'{n} wins in a row!', runP:'Your next level starts with a little help. It will still be there tomorrow.',
      byeH:'Leaving already?', byeP:'Level {lv} is next. Everything is saved, come back any time.',
      stay:'Keep playing', go:'Leave', twice:'Press Back once more to leave.'},
    fr:{nightH:'Bonne nuit!', nightP:'Dors bien. Je surveille la rue. Tout est sauvegardé.',
      giftH:'Ton cadeau est encore là', giftP:'Le cadeau du jour n’est pas encore ouvert. Un toucher suffit.', giftB:'Ouvrir mon cadeau',
      runH:'{n} victoires de suite!', runP:'Ton prochain niveau commence avec un coup de pouce. Il sera encore là demain.',
      byeH:'Tu pars déjà?', byeP:'Le niveau {lv} t’attend. Tout est sauvegardé, reviens quand tu veux.',
      stay:'Continuer', go:'Quitter', twice:'Appuie encore une fois sur Retour pour quitter.'}};
  function byeCard(){
    var w = BYE[C.save.lang === 'fr' ? 'fr' : 'en'], h = window.__forceHour != null ? window.__forceHour : new Date().getHours(), N = window.DetourNative, can = !!(N && typeof N.leave === 'function'), run = C.save.streak || 0,
        gift = window.Rewards && Rewards.giftReady && Rewards.giftReady(), k = gift ? 'gift' : h >= 22 || h < 5 ? 'night' : run >= 3 ? 'run' : 'bye', pic = {gift:'jp_ask', night:'jp_sleepy', run:'jp_strong', bye:'jp_heart'}[k];
    var fill = function(t){ return esc(t.replace('{n}', run).replace('{lv}', Math.max(1, C.save.reached || 1))); };
    openOverlay('<h2>' + fill(w[k + 'H']) + '</h2>' + (k === 'bye' && C.wearHTML(150) || '<img class="byepic" alt="" src="assets/ui/' + pic + '.webp">') + '<p>' + fill(w[k + 'P']) + '</p><div class="stack"><button class="btn" id="byStay">' + esc(gift ? w.giftB : w.stay) + '</button>' +
      (can ? '<button class="btn alt" id="byGo">' + esc(w.go) + '</button>' : '') + '</div>' + (can ? '' : '<p class="small">' + esc(w.twice) + '</p>'));
    ov.querySelector('.card').classList.add('byecard');
    $('#byStay').onclick = function(){ C.sfx.tap(); closeOverlay(); if(gift) setTimeout(function(){ Rewards.showDaily(function(){}); }, 220); };
    if(can) $('#byGo').onclick = function(){ C.sfx.tap(); closeOverlay(); setTimeout(function(){ try { N.leave(); } catch(e){} }, 160); };
  }
  window.__bye = byeCard;
  window.__detourApp = {
    backup:bkNews,
    back:function(){
      if(window.DetourCredits && DetourCredits.isOpen()){ DetourCredits.close(); return true; }
      if(!ov.hidden && ov.querySelector('.byecard')){ closeOverlay(); return false; }
      if(!ov.hidden){
        if(ov.querySelector('.pzcard')){ closeOverlay(); return true; }
        if(ov.querySelector('.setcard')){ var d = document.getElementById('sDone'); if(d) d.click(); return true; }
        if(ov.querySelector('.nmcard')){ document.getElementById('nmSkip').click(); return true; }
        if(ov.querySelector('.pfcard')){ document.getElementById('pfDone').click(); return true; }
        var x = ov.querySelector('#sClose, .xbtn, .btn.alt, .btn');
        if(x){ x.click(); return true; }
        closeOverlay(); return true;
      }
      if(screen === 'game' && game && game.status === 'play'){ showPause(); return true; }
      if(homeEl && !homeEl.hidden){ byeCard(); return true; }
      if(!btnBack.hidden){ btnBack.onclick(); return true; }
      showHome(); return true;
    },
    hide:function(){
      crumb(true);
      bkSave(false, true);
      remindPlan();
      C.appHidden(true);
      if(screen === 'game' && game && game.status === 'play' && ov.hidden) showPause();
      if(homeArt && homeArt.film) homeArt.pause();
    },
    show:function(){
      crumb(false);
      if(Object.keys(C.save.mute).some(function(k){ return !C.save.mute[k]; })) C.appHidden(false);
      try { C.ensureAudio(); } catch(e){}
      if(setUI.tab === 'game' && ov.querySelector('.setcard')) renderPane();
      if(homeArt && homeArt.film && homeEl && !homeEl.hidden) homeArt.resume();
    }
  };
  function applyCalm(){
    reduceMotion = mqReduce || !!C.save.calm;
    document.documentElement.classList.toggle('calm', !!C.save.calm);
    if(homeArt && homeArt.film){ if(reduceMotion) homeArt.pause(); else if(homeEl && !homeEl.hidden) homeArt.resume(); }
  }
  applyCalm();


  function applyBig(){ document.documentElement.classList.toggle('bigtext', !!C.save.bigText); }
  applyBig();
  applyNight();

  ['pointerdown', 'touchend', 'click'].forEach(function(ev){ document.addEventListener(ev, function(){ C.ensureAudio(); }, true); });

  if(window.DetourNative) setTimeout(function(){ try { C.ensureAudio(); } catch(e){} }, 350);
  C.setMusic('home');
  try{ if(sessionStorage.getItem('detour-restored')){ if(sessionStorage.getItem('detour-restored') === 'g') gSeen = true; sessionStorage.removeItem('detour-restored'); setTimeout(function(){ toast(C.t('restoreOk')); }, 900); setTimeout(function(){ bkSave(true); }, 5000); } }catch(err){}









  var Nat = window.DetourNative && typeof window.DetourNative.note === 'function' ? window.DetourNative : null;
  var steady = {errs:0, t0:Date.now()};
  window.addEventListener('error', function(){ steady.errs++; });
  var EXIT_WHY = {1:'closed itself', 2:'stopped by a signal', 3:'low memory', 4:'crash (app)', 5:'crash (native, often graphics)', 6:'not responding',
                  7:'failed to start', 8:'permission change', 9:'used too many resources', 10:'closed by the user', 11:'stopped by the user',
                  12:'a part it needs stopped', 13:'other', 14:'frozen', 15:'app updated or removed'};
  function statusLine(clean){
    var K = window.Kit3D, inGame = screen === 'game' && game;
    return JSON.stringify({v:APP_VERSION, t:Date.now(), clean:clean ? 1 : 0, s:screen || '',
      l:inGame ? gameStop : 0, g:inGame ? (game.isJigsaw ? 'jigsaw' : game.isEndless ? 'endless' : game.isDaily ? 'daily' : gameFor(gameStop)) : '',
      tier:K && K.fx ? K.fx() : '', q:K && K.quality ? K.quality() : 0, up:Math.round((Date.now() - steady.t0)/1000), gpu:K && K.gpu ? K.gpu() : '',
      heap:window.performance && performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : 0});
  }
  function crumb(clean){ if(Nat) try{ Nat.note(statusLine(clean)); }catch(e){} }






  function lastExitNew(){
    var raw = ''; try{ raw = Nat.lastExit ? Nat.lastExit() || '' : ''; }catch(e){}
    var seen = C.save.exitSeen || 0, fresh = [], RANK = {5:9, 4:8, 6:7, 3:6, 9:5, 2:4, 13:1};
    raw.split('\n').forEach(function(line){
      var f = line.split('|'); if(f.length < 7) return;
      var e = {t:+f[0], reason:+f[1], status:+f[2], imp:+f[3], pss:+f[4], rss:+f[5], desc:f.slice(6).join('|')};
      if(e.t > seen) fresh.push(e);
    });
    if(!fresh.length) return null;
    var L = C.save.exits || (C.save.exits = []);
    fresh.sort(function(a, b){ return a.t - b.t; }).forEach(function(e){
      L.push({at:new Date(e.t).toISOString().slice(0, 19), reason:e.reason, why:EXIT_WHY[e.reason] || 'reason ' + e.reason, status:e.status, imp:e.imp,
              mb:Math.round((e.pss || 0)/1024), desc:(e.desc || '').slice(0, 140)});
      C.save.exitSeen = Math.max(C.save.exitSeen || 0, e.t);
    });
    if(L.length > 10) L.splice(0, L.length - 10);
    var best = fresh[0];
    fresh.forEach(function(e){ if((RANK[e.reason] || 2) > (RANK[best.reason] || 2)) best = e; });
    return best;
  }
  function safer(prev, how, ex){
    var L = C.save.crashes || (C.save.crashes = []);
    L.push({at:new Date().toISOString().slice(0, 16), v:APP_VERSION, how:how,
            where:prev ? (prev.s === 'game' ? 'level ' + prev.l + ' (' + prev.g + ')' : prev.s) + ', ' + Math.round((prev.up || 0)/60) + ' min in' : '',
            gfx:prev ? prev.tier + ' q' + prev.q + (prev.gpu ? ' on ' + prev.gpu : '') : '', why:ex ? (EXIT_WHY[ex.reason] || 'reason ' + ex.reason) + (ex.desc && ex.desc !== 'null' ? ': ' + ex.desc.slice(0, 120) : '') +
            (ex.pss ? ', memory ' + Math.round(ex.pss/1024) + ' MB' : '') : ''});
    if(L.length > 8) L.splice(0, L.length - 8);
    (function(c){ repNote('crash', c.how + '; ' + c.where + '; graphics ' + c.gfx + (c.why ? '; ' + c.why : '')); })(L[L.length - 1]);

    if(C.save.gfx === 'best') C.save.gfx = 'good';
    else if(C.save.gfx !== 'fast') C.save.safe = Math.min(3, (C.save.safe || 0) + 1);
    C.persist();
    applyGraphics();
    setTimeout(function(){ toast(C.t('safeMode')); }, 1600);
  }
  function steadyStart(){
    if(!Nat) return;
    var prev = null, gone = '', ex = null;
    try{ prev = JSON.parse(Nat.prev() || 'null'); }catch(e){}
    try{ gone = Nat.gone() || ''; }catch(e){}
    ex = lastExitNew();
    var hard = ex && [3, 4, 5, 6, 9].indexOf(ex.reason) >= 0;


    if(ex && [10, 11, 15].indexOf(ex.reason) >= 0 && !gone) prev = null;
    if(prev && prev.v && prev.v !== APP_VERSION) prev = null;


    if(!C.save.safeFix61){ C.save.safeFix61 = 1; if(C.save.safe){ C.save.safe = 0; applyGraphics(); } C.persist(); }
    if(gone) safer(prev, 'the game view was ' + (gone.indexOf('crash') === 0 ? 'crashed' : 'closed for memory') + ' and restarted', ex);
    else if(prev && !prev.clean && (prev.up || 0) > 3) safer(prev, 'the app closed while open', ex);
    else if(hard) safer(prev, 'the app closed', ex);
    else if(ex) C.persist();
    crumb(false);
    setInterval(function(){ if(!document.hidden) crumb(false); }, 3000);
    document.addEventListener('visibilitychange', function(){ crumb(document.hidden); });
    window.addEventListener('pagehide', function(){ crumb(true); });
  }

  window.addEventListener('detour-gl', function(e){
    if(e.detail === 'lost'){
      clearTimeout(steady.lostT); var tries = 0;
      (function again(){ steady.lostT = setTimeout(function(){
        if(!window.Kit3D || !window.Kit3D.lost || !window.Kit3D.lost()) return; if(document.hidden){ again(); return; }
        if(window.Kit3D.revive()){ repNote('crash', 'the 3D view was lost and made again'); return; } if(++tries < 12) again();
      }, tries ? 4000 : 1200); })();
    } else { clearTimeout(steady.lostT); if(lastT > 0) layout(); }
  });

  steadyStart();
  setTimeout(levelsFetch, 5000);










  var OTA_URLS = HOSTS;
  var OTA_URL = OTA_URLS[0];
  var Native = window.DetourNative || null, ota = {state:'idle'};
  function otaGet(){ try{ return JSON.parse(localStorage.getItem('detour-ota') || '{}') || {}; }catch(e){ return {}; } }
  function otaSet(o){ try{ localStorage.setItem('detour-ota', JSON.stringify(o)); }catch(e){} }
  function hexOf(buf){ var a = new Uint8Array(buf), s = '', i; for(i = 0; i < a.length; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16); return s; }
  function sha256(buf){ return crypto.subtle.digest('SHA-256', buf).then(hexOf); }
  function b64of(a){ var s = '', i; for(i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
  function fetchOk(u, as){
    return fetch(u, {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error(r.status + ' ' + u); return as === 'json' ? r.json() : r.arrayBuffer(); });
  }

  function putFile(rel, buf){
    var a = new Uint8Array(buf), step = 393216, at = 0;
    return new Promise(function(done, fail){
      (function next(){
        var piece = a.subarray(at, Math.min(a.length, at + step));
        if(!Native.put(rel, b64of(piece), at > 0)) return fail(new Error('write ' + rel));
        at += step;
        if(at >= a.length) done(); else setTimeout(next, 16);
      })();
    });
  }
  window.__ota = {check:function(f){ return otaCheck(f); }, state:function(){ return ota.state; }};
  function otaCheck(force){
    if(!Native || !window.crypto || !crypto.subtle || ota.state === 'busy') return Promise.resolve(ota.state);
    var seal = '', st = otaGet(), now = Date.now(), remote, base, age = now - (st.at || 0);

    if(!force && st.at && age >= 0 && age < (Date.now() - opened < 60000 ? 300e3 : 3600e3)) return Promise.resolve(ota.state);
    if(Native.pending && Native.pending()){ ota.state = 'ready'; return Promise.resolve('ready'); }
    st.at = now; otaSet(st); ota.state = 'busy'; paintUpd();

    function manifestFrom(k){
      return fetchOk(OTA_URLS[k] + 'ota-signed.json?t=' + now, 'json').then(function(w){ seal = JSON.stringify({manifest:w && w.manifest, sig:w && w.sig}); return signedText(w, 'manifest'); }).then(function(t){ OTA_URL = OTA_URLS[k]; return JSON.parse(t); },
        function(e){ if(k + 1 < OTA_URLS.length) return manifestFrom(k + 1); throw e; });
    }
    return manifestFrom(0).then(function(m){
      remote = m;
      var badNative = 0; try{ badNative = Native.bad ? +Native.bad() || 0 : 0; }catch(e){}
      if(!m || !m.files || !(m.version > APP_VERSION) || m.version === st.bad || m.version === badNative) throw 'none';
      if((m.api || 1) > (Native.api ? Native.api() : 1)) throw 'app';
      return fetchOk('ota-base.json', 'json');
    }).then(function(b){
      base = b || {files:{}}; Native.clear();
      var paths = Object.keys(remote.files), i = 0;
      function next(){
        if(i >= paths.length) return Promise.resolve();
        var rel = paths[i++], want = remote.files[rel].sha;
        if(base.files[rel] === want) return next();

        return fetchOk(rel).then(function(buf){ return sha256(buf).then(function(h){ if(h !== want) throw 0; return buf; }); })
          .catch(function(){
            return fetchOk(OTA_URL + 'app/' + rel + (/\.html?$/.test(rel) ? '.txt' : '') + '?v=' + remote.version).then(function(buf){
              return sha256(buf).then(function(h){ if(h !== want) throw new Error('checksum ' + rel); return buf; });
            });
          })
          .then(function(buf){ return putFile(rel, buf); }).then(next);
      }
      return next();
    }).then(function(){

      return putFile('ver.txt', new TextEncoder().encode(String(remote.version)).buffer);
    }).then(function(){
      return putFile('sign.json', new TextEncoder().encode(seal).buffer);
    }).then(function(){
      if(!Native.commit()) throw new Error('commit');
      st = otaGet(); st.trying = remote.version; otaSet(st);
      ota.state = 'ready'; paintUpd(); if(!Native.restart) toast(C.t('updReady'));
      if(!force) autoWhenFree();
      return 'ready';
    }).catch(function(e){
      ota.state = e === 'none' ? 'none' : e === 'app' ? 'app' : 'fail';
      if(ota.state === 'fail'){ try{ Native.clear(); }catch(x){} console.warn('update', e); }
      paintUpd(); return ota.state;
    });
  }


  function updWaiting(){ try{ return !!Native && (ota.state === 'ready' || !!(Native.pending && Native.pending())); }catch(e){ return false; } }


  var updBar = null;




  var opened = Date.now(), switching = false, playedNow = false;
  function autoWhenFree(){
    if(switching || playedNow || Date.now() - opened > 90000) return;
    if(!autoSwitch()) setTimeout(autoWhenFree, 1000);
  }
  function autoSwitch(back){
    try {
      if(switching || C.save.autoUpd === false || !Native || !Native.restart || !updWaiting()) return false;
      if((screen === 'game' && game) || (!back && playedNow) || !ov.hidden || document.hidden || document.getElementById('splash') || (window.DetourTale && window.DetourTale.playing())) return false;
      var st = otaGet(); if(st.auto && Date.now() - st.auto < 300e3 && Date.now() >= st.auto) return false;
      st.auto = Date.now(); otaSet(st); switching = true;
    } catch(e){ return false; }
    paintUpdBar(); if(updBar){ updBar.classList.add('auto'); updBar.querySelector('b').textContent = C.t('updAuto'); updBar.querySelector('button').disabled = true; }
    setTimeout(function(){ if((screen === 'game' && game) || !ov.hidden){ switching = false; if(updBar){ updBar.classList.remove('auto'); updBar.querySelector('button').disabled = false; } paintUpdBar(); return; } restartForUpdate(); }, 1500);
    return true;
  }
  function restartForUpdate(){
    try { if(C.persist) C.persist(); } catch(e){}
    if(updBar){ updBar.querySelector('b').textContent = C.t(switching ? 'updAuto' : 'updRestarting'); updBar.querySelector('button').disabled = true; }
    setTimeout(function(){ try { Native.restart(); } catch(e){} }, 300);
  }
  function paintUpdBar(){
    var on = updWaiting() && !!(Native && Native.restart) && !(screen === 'game' && game);
    if(on && !updBar){
      updBar = document.createElement('div'); updBar.id = 'updBar'; updBar.setAttribute('role', 'status');
      updBar.innerHTML = '<img class="ub-ic" alt="" src="assets/ui/bo_restart.webp"><b></b><button class="btn" type="button"></button>';
      updBar.querySelector('button').onclick = function(){ C.sfx.tap(); restartForUpdate(); };
      document.body.appendChild(updBar); void updBar.offsetWidth;
    }
    if(!updBar) return;
    if(on && !updBar.querySelector('button').disabled){ updBar.querySelector('b').textContent = C.t('updBarTxt'); updBar.querySelector('button').textContent = C.t('updBarBtn'); }
    updBar.classList.toggle('show', on);
  }
  function paintUpdDot(){
    paintUpdBar();
    var on = updWaiting(), inLvl = screen === 'game' && !!game;
    var g1 = document.getElementById('gear'), g2 = document.getElementById('hmGear'), tb = document.querySelector('[data-tab="more"]');
    if(g1) g1.classList.toggle('updot', on && !inLvl);
    if(g2) g2.classList.toggle('updot', on);
    if(tb) tb.classList.toggle('updot', on);
  }
  function paintUpd(){
    paintUpdDot();
    var b = document.getElementById('sUpd'); if(!b) return;
    if(updWaiting()){
      if(!b.classList.contains('updready') && setUI.tab === 'more' && !setUI.sub) renderPane();
      return;
    }
    b.querySelector('small').textContent = C.t({idle:'updSub', busy:'updBusy', ready:'updReady', none:'updNone', app:'updApp', fail:'updFail'}[ota.state] || 'updSub');
    b.classList.toggle('ok', ota.state === 'ready' || ota.state === 'none');
  }
  if(Native){




    var okDone = false;
    function confirmOk(){ if(okDone) return; okDone = true; try{ Native.ok(); }catch(e){} }
    setTimeout(function(){ if(!steady.errs) confirmOk(); }, 20000);
    setTimeout(confirmOk, 60000);
    document.addEventListener('visibilitychange', function(){ if(document.hidden && !steady.errs && Date.now() - steady.t0 > 5000) confirmOk(); });
    (function(){
      var st = otaGet();
      if(st.trying){
        if(APP_VERSION >= st.trying){ setTimeout(function(){ toast(C.t('updDone').replace('{v}', APP_VERSION)); }, 1200); st.trying = 0; }
        else if(!(Native.pending && Native.pending())){ st.bad = st.trying; st.trying = 0; }
        otaSet(st);
      }
    })();
    setTimeout(paintUpdDot, 1500);
    setTimeout(function(){ if(updWaiting()) autoWhenFree(); else otaCheck(false); }, 3500);
    document.addEventListener('visibilitychange', function(){
      if(document.hidden) return;

      if(ota.state === 'ready' || (Native.pending && Native.pending())){ ota.state = 'ready'; paintUpdDot(); if(Native.restart) setTimeout(function(){ autoSwitch(true); }, 500); else setTimeout(function(){ toast(C.t('updReady')); }, 900); }
      else otaCheck(false);
    });
  }


  var ptr = null;
  cv.addEventListener('pointerdown', function(e){
    e.preventDefault(); C.ensureAudio();
    if(paused || (goldBusy && screen === 'game') || (screen === 'game' && window.Rescue && Rescue.blocks())) return;
    if(screen === 'game' && game){ bagTouched = game; if(bagOpen) bagTray(false); }
    var r = cv.getBoundingClientRect();
    ptr = {x:(e.clientX - r.left)/k, y:(e.clientY - r.top)/k, sx:e.clientX, sy:e.clientY, moved:0, scroll0:map.scroll};
    if(screen === 'map'){ map.drag = true; map.target = null; }

    if(screen === 'game' && game && game.touch && game.status === 'play' && !(window.Lesson && Lesson.busy())){ var tk = game.touch(ptr.x, ptr.y); if(tk != null){ C.pressOn(tk); C.haptic(4); if(C.snd) C.snd('clay_pick', .13, 1.3); } else C.fx.dent(ptr.x, ptr.y); }
    if(screen === 'game' && game && window.Lesson && Lesson.pointer('down', ptr.x, ptr.y)){ ptr.les = true; try{ cv.setPointerCapture(e.pointerId); }catch(err){} return; }
    if(screen === 'game' && game && game.pointer){
      ptr.fwd = true;
      try{ cv.setPointerCapture(e.pointerId); }catch(err){}
      if(window.Limit) Limit.touch();
      game.pointer('down', ptr.x, ptr.y);
    }
  });
  cv.addEventListener('wheel', function(e){
    if(screen !== 'map') return;
    e.preventDefault();
    var base = map.target != null ? map.target : map.scroll;
    map.target = C.clamp(base - e.deltaY/k, 0, map.maxScroll);
  }, {passive:false});
  cv.addEventListener('pointermove', function(e){
    if(!ptr) return;
    var dy = e.clientY - ptr.sy, dx = e.clientX - ptr.sx;
    ptr.moved = Math.max(ptr.moved, Math.hypot(dx, dy)); if(ptr.les) return;
    if(ptr.fwd && game && game.pointer){
      var r2 = cv.getBoundingClientRect();
      game.pointer('move', (e.clientX - r2.left)/k, (e.clientY - r2.top)/k);
      return;
    }
    if(screen === 'map' && map.drag){

      var t = performance.now(), ns = C.clamp(ptr.scroll0 + dy/k, -30, map.maxScroll + 30);
      if(ptr.lt){ var dt2 = Math.max(1, t - ptr.lt); ptr.v = 0.7*(ptr.v || 0) + 0.3*(ns - map.scroll)/dt2; }
      ptr.lt = t; map.scroll = ns;
    }
  });
  function endPointer(e){
    C.pressOff();
    if(!ptr) return;
    var p = ptr; ptr = null; if(screen === 'game' && window.Lesson) Lesson.pointer('up', p.x, p.y); if(p.les) return;
    if(p.fwd){
      if(game && game.pointer){
        var r3 = cv.getBoundingClientRect();
        game.pointer('up', e && e.clientX != null ? (e.clientX - r3.left)/k : p.x, e && e.clientY != null ? (e.clientY - r3.top)/k : p.y);
        refresh();
      }
      return;
    }
    if(screen === 'map'){
      map.drag = false;

      var fling = p.lt && performance.now() - p.lt < 80 ? C.clamp((p.v || 0)*260, -900, 900) : 0;
      map.target = C.clamp(map.scroll + fling, 0, map.maxScroll);
      if(p.moved < 9){

        var kpS = Math.min(C.save.reached, DISTRICTS[0].stops), kpP = stopPos(kpS), kpK = map.keeper;
        var onStop = Math.abs(kpP.x - p.x) < 9 + String(kpS).length*5 && Math.abs(kpP.y - p.y) < 14;
        var onKeeper = kpK && ((Math.abs(p.x - kpK.fx) < kpK.hw && p.y > kpK.fy - kpK.h - 6 && p.y < kpK.fy + 8) || (p.x > kpK.bx - 4 && p.x < kpK.bx + kpK.bw + 4 && p.y > kpK.by - 4 && p.y < kpK.by + 26));
        if(onKeeper && !onStop && window.Restore){ C.sfx.tap(); C.haptic(10); softWipe('rise'); window.Restore.show(); return; }
        for(var ci = 0; ci < map.chests.length; ci++){
          var ch = map.chests[ci];
          if(Math.hypot(ch.x - p.x, ch.y + map.scroll - 8 - p.y) < 34){ tapChest(ch); return; }
        }
        if(map.soon && p.x >= map.soon.x && p.x <= map.soon.x + map.soon.w && p.y >= map.soon.y && p.y <= map.soon.y + map.soon.h){ C.sfx.tap(); C.haptic(8); map.target = C.clamp(map.scroll + G.H*0.45 - stopPos(map.soon.stop).y, 0, map.maxScroll || 0); return; }
        var curS = Math.min(C.save.reached, DISTRICTS[0].stops), cp = stopPos(curS);
        if(Math.hypot(cp.x - p.x, cp.y - stopRadius(curS) - (MK_OK ? 38 : 31) - p.y) < (MK_OK ? 26 : 22)){ C.sfx.tap(); startStop(curS); return; }
        for(var i = 1; i <= DISTRICTS[0].stops; i++){
          var pos = stopPos(i);
          if(Math.hypot(pos.x - p.x, pos.y - p.y) < stopRadius(i) + 8){
            if(i <= C.save.reached || OPEN_ALL){ C.sfx.tap(); startStop(i); }
            else { toast(C.t('locked')); C.sfx.bump(); }
            return;
          }
        }
      }
      return;
    }

    if(game && p.moved < (game.tapSlop || 12)) game.down(p.x, p.y);
  }
  cv.addEventListener('pointerup', endPointer);
  cv.addEventListener('pointercancel', function(){
    C.pressOff();
    if(ptr && ptr.fwd && game && game.pointer) game.pointer('up', ptr.x, ptr.y);
    ptr = null; map.drag = false;
  });
  $('#gear').onclick = function(){ C.ensureAudio(); if(!ov.hidden) return; if(screen === 'game' && game) showPause(); else showSettings(); };
  btnBack.onclick = function(){
    C.ensureAudio(); if(!ov.hidden) return;

    if(screen === 'game' && game && game.status === 'play'){ showPause(); return; }
    if(screen === 'game' && game && game.isJigsaw) leaveJigsaw();
    else if(screen === 'game' && game && (game.isDaily || game.isEndless)) goMap(C.save.reached);
    else if(screen === 'game') goMap(gameStop); else showHome();
  };
  var dailyBtn = document.getElementById('hmDaily');
  if(dailyBtn) dailyBtn.onclick = function(){ if(ov.hidden) Tour.card(); };
  var runBtn = document.getElementById('hmRun');
  if(runBtn) runBtn.onclick = function(){ window.Jigsaw.gallery(); };

  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    if(window.DetourCredits && DetourCredits.isOpen()){ e.preventDefault(); DetourCredits.close(); return; }
    if(window.DetourFilm && DetourFilm.playing()){ e.preventDefault(); DetourFilm.skip(); return; }
    if(window.DetourTale && DetourTale.playing()){ e.preventDefault(); DetourTale.skip(); return; }
    if(!ov.hidden){
      if(ov.querySelector('.pzcard')){ e.preventDefault(); closeOverlay(); }
      else if(ov.querySelector('.setcard')){ e.preventDefault(); $('#sDone').click(); }
    } else if(screen === 'game' && game && game.status === 'play'){ e.preventDefault(); showPause(); }
  });

  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('button');
    if(!b || b.closest('#stage') || b.matches('[data-tab],[data-mute],[data-q],.switch')) return;
    C.sfx.tap(); C.haptic(6);
  }, true);
  document.addEventListener('keydown', function(e){
    if(screen !== 'game' || !game || paused || !game.go) return;
    var d = {ArrowUp:0, ArrowRight:1, ArrowDown:2, ArrowLeft:3}[e.key];
    if(d != null){ e.preventDefault(); game.go(d); }
  });
  document.getElementById('hmGear').onclick = function(){ C.ensureAudio(); showSettings(); };
  setArt(document.getElementById('hmGear'), 'gear');
  (function(){ var im = document.getElementById('hmLogoImg'), h = document.getElementById('hmTitle'); if(!im || !h) return;
    function bad(){ h.classList.remove('logo'); if(im.parentNode) im.parentNode.removeChild(im); }
    if(im.complete && !im.naturalWidth) bad(); else im.addEventListener('error', bad); })();
  LEVEL_GAMES.forEach(paintedIcon);


  document.getElementById('hmPlay').onclick = function(){
    var played = Object.keys(C.save.stars).length > 0 || C.save.reached > 1;
    leaveHome(function(){ if(played) goMap(C.save.reached); else startStop(1); }, !!played);
  };
  document.getElementById('hmMapBtn').onclick = function(){ leaveHome(function(){ goMap(C.save.reached); }, true); };
  document.getElementById('hmStars').onclick = function(){ showProfile(); };

  if(window.ResizeObserver){
    var hmRO = new ResizeObserver(function(){ placeHomeArt(); });
    ['hmLogo', 'hmPanel', 'hmStage'].forEach(function(id){ var el = document.getElementById(id); if(el) hmRO.observe(el); });
  }
  document.getElementById('hmCard').onclick = function(){
    C.ensureAudio();
    cityAsk(); if(C.snd) C.snd('mbox*', .35); if(window.Rewards) window.Rewards.showGoals(totalStars(), {label:C.t('albumBtn'), go:viewPostcard}); else viewPostcard();
  };
  var hmCoinsEl = document.getElementById('hmCoins');
  hmCoinsEl.setAttribute('role', 'button'); hmCoinsEl.tabIndex = 0;
  (function(){ var ev = document.getElementById('hmEvent'); if(ev) ev.onclick = function(){ C.ensureAudio(); C.sfx.tap(); if(window.Rewards) window.Rewards.showWeek(); }; })();
  hmCoinsEl.onclick = function(){ C.ensureAudio(); C.sfx.tap(); cityAsk(); if(C.snd) C.snd('mbox*', .35); if(window.Rewards) window.Rewards.showGoals(totalStars()); };
  (function(){ var rs = document.getElementById('hmRestore'); if(rs) rs.onclick = function(){ C.ensureAudio(); C.sfx.tap(); if(window.Restore){ softWipe('rise'); window.Restore.show(); } }; })();
  if(window.Restore) window.Restore.init({open:openOverlay, close:closeOverlay, toast:toast, refresh:function(){ if(screen === 'home') showHome(); },
    confetti:function(){ if(reduceMotion) return; var d = document.createElement('div'); d.innerHTML = confettiHTML(); while(d.firstChild) ov.appendChild(d.firstChild); }}, totalStars);
  if(window.Jigsaw) window.Jigsaw.init({open:openOverlay, close:closeOverlay, toast:toast, addCoins:addCoins, starRow:starRow, leave:leaveJigsaw,
    start:function(pi, size){ if(!homeEl.hidden) leaveHome(function(){ startJigsaw(pi, size); }); else { startJigsaw(pi, size); levelWipe('move'); } },
    free:function(){ leaveHome(startEndless); }, homeRefresh:function(){ updateRunTile(); }});
  if(window.Crew) Crew.init({game:function(){ return game; }, stop:function(){ return gameStop; }, gameId:function(){ return gameFor(gameStop); }, playing:function(){ return screen === 'game' && !!game; }, busy:function(){ return goldBusy || paused || !ov.hidden; }, moved:function(){ return bagTouched === game; },
    open:openOverlay, close:function(){ closeOverlay(); buildBar(); refresh(); }, toast:toast, refresh:function(){ refresh(); }, coins:function(n){ addCoins(n); }, calm:function(){ return reduceMotion; },
    limit:function(){ return window.Limit && Limit.active() ? Limit.state().kind : null; }, left:function(){ return window.Limit && Limit.active() ? Limit.left() : null; }, give:function(k){ Limit.give(k); }, hold:function(dt){ if(Limit.active()) Limit.state().t = Math.max(0, Limit.state().t - dt); }, time:function(){ return !!bagTime(); },
    play:function(n, id, parts){ return gameFor(gameStop) === 'metro' ? freeGift(['hint']) : (gameFor(gameStop) === 'traffic' && parts ? goldAuto(Math.min(n, 3), 'av_' + id) : goldAuto(n, 'av_' + id, parts)); }, hint:function(){ return freeGift(['hint', 'zoom']); }, next:function(){ var S = game && game.state || {}; return goldBusy || S.anim || (game && game.busy && game.busy()) ? null : goldNext(); },
    strong:function(two){ var id = gameFor(gameStop); return two ? goldPair(id) : GOLDA[id] ? goldAuto(GOLDA[id], 'av_mouse') : freeGift(GOLD[id]); },
    bag:function(){ var q = BAGK[Math.floor(Math.random()*BAGK.length)]; bagAdd(q, 1); return C.t('bag_' + q); },
    later:function(ms, f){ var g = game; setTimeout(function t(){ if(game !== g || g.status !== 'play' || screen !== 'game') return; if(paused || !ov.hidden || goldBusy) return setTimeout(t, 300); f(); }, ms); },
    screenAt:function(x, y){ var q = cv.getBoundingClientRect(); return {x:q.left + x*k, y:q.top + y*k}; }, sparks:function(two){ C.fx.burst(G.W/2, Math.max(96, G.H*.3), two ? 46 : 26, 'mix', {size:two ? 22 : 18, spread:3.8}); }});
  if(window.Fresh) window.Fresh.init({open:openOverlay, close:closeOverlay, addCoins:addCoins, toast:toast, fxLayer:fxLayer, refresh:function(){ refresh(); },
    screen:function(){ return screen; }, busy:function(){ return !ov.hidden; },

    focus:function(){ var p = game && game.focus ? game.focus() : null; if(!p || !G || !G.W) return null; var r = cv.getBoundingClientRect(), k = r.width/G.W; return {x:r.left + p.x*k, y:r.top + p.y*k}; },
    freeHelp:function(){ return freeHelp(['hint', 'zoom', 'spare', 'shuffle', 'slowmo', 'allstop']); },  playing:function(){ return screen === 'game' && !!game && game.status === 'play' && !game.isEndless && !game.isDaily; },
    gameFor:gameFor, levelNum:levelNumFor, isFinale:isFinale, newAt:newAt, colour:function(){ return C.AVATARS[C.save.avatar] || C.AVATARS[0]; }, statsLabel:function(){ return [C.t('tabGame'), C.t('statsRow')]; }, place:function(s){ return Places.forStop(s); }, initial:function(){ return initial(C.save.name); },
    homeRefresh:function(){ if(!homeEl.hidden) showHome(); }, confetti:function(){ if(reduceMotion) return; var d = document.createElement('div'); d.innerHTML = confettiHTML(); while(d.firstChild) ov.appendChild(d.firstChild); }});
  document.getElementById('bkBtn').addEventListener('click', function(){ C.ensureAudio(); C.sfx.tap(); if(ov.hidden && screen === 'map'){ Ride.book(); if(C.snd){ C.snd('case_open', .3); C.snd('flick', .35, 1, .5); } (C.save.seenTwist = C.save.seenTwist || {}).bk_seen = Ride.count(); C.persist(); var bkB2 = this.querySelector('b'); if(bkB2) bkB2.style.display = 'none'; } });
  if(window.Ride) Ride.init({open:function(h){ openOverlay(h, false); }, close:closeOverlay, coins:function(n){ addCoins(n); }, fly:flyCoins,
    chapter:function(pg){ var cp = CH_PICS[pg % CH_PICS.length], lap = Math.min(3, Math.floor(pg/CH_PICS.length)), pic = cp.img.replace('map_ch_', 'chap_') + (lap === 3 ? '_eve' : ''); return {pic:pic, name:C.save.lang === 'fr' ? cp.fr : cp.en}; }});
  if(window.School) window.School.init({open:openOverlay, close:closeOverlay, addCoins:addCoins, toast:toast,
    confetti:function(){ if(reduceMotion) return; var d = document.createElement('div'); d.innerHTML = confettiHTML(); while(d.firstChild) ov.appendChild(d.firstChild); }});
  if(window.Medal) Medal.init({open:openOverlay, close:closeOverlay, coins:function(n){ addCoins(n, true); }, party:function(){ partyBurst(ov); }});
  if(window.Rewards) window.Rewards.init({open:openOverlay, close:closeOverlay, addCoins:addCoins, spend:spend, toast:toast,
    dailyDone:function(){ return dailyDone(); }, refresh:function(){ if(screen === 'home') showHome(); }});





  function fitScreen(){
    var vv = window.visualViewport, h = Math.round(vv ? vv.height : window.innerHeight); if(window.__glassH && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) h = window.__glassH(h);
    var de = document.documentElement;
    if(h > 200 && de.style.height !== h + 'px' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) de.style.height = h + 'px';
    if(window.scrollX || window.scrollY) window.scrollTo(0, 0);
    if(document.body.scrollTop) document.body.scrollTop = 0;
    if(de.scrollTop) de.scrollTop = 0;
  }



  var scaler = null;
  function fitBig(){
    var app = document.getElementById('app'), home = document.getElementById('home');
    if(!app) return;
    if(!scaler){
      scaler = document.createElement('div'); scaler.id = 'scaler';
      app.parentNode.insertBefore(scaler, home && home.parentNode === app.parentNode ? home : app);
      if(home && home.parentNode === app.parentNode) scaler.appendChild(home);
      scaler.appendChild(app);
      scaler.style.cssText = 'position:relative;height:100%;width:100%;';
    }
    var vv = window.visualViewport, vw = window.innerWidth, vh = Math.round(vv ? vv.height : window.innerHeight);
    var W0 = 430, s = Math.min(vw/W0, vh/780);
    var key = vw + 'x' + vh;
    if(scaler.dataset.key === key) return;
    scaler.dataset.key = key;
    if(vw <= 560 || s < 1.06){
      scaler.style.cssText = 'position:relative;height:100%;width:100%;';
    } else {
      var H0 = vh/s;
      scaler.style.cssText = 'position:absolute;top:0;left:' + Math.round((vw - W0*s)/2) + 'px;width:' + W0 + 'px;height:' + H0.toFixed(1) + 'px;' +
        'transform:scale(' + s.toFixed(4) + ');transform-origin:0 0;overflow:hidden;box-shadow:0 0 80px rgba(10,20,40,.35);border-radius:' + (vw > W0*s + 20 ? 18 : 0) + 'px;';
    }
    setTimeout(function(){ layout(1); if(screen === 'home') placeHomeArt(); }, 30);
  }
  ['resize', 'orientationchange'].forEach(function(ev){ window.addEventListener(ev, function(){ setTimeout(fitBig, 50); }); });
  fitBig();
  ['resize', 'orientationchange', 'focusout', 'pageshow'].forEach(function(ev){ window.addEventListener(ev, function(){ setTimeout(fitScreen, 60); setTimeout(fitScreen, 400); }); });
  if(window.visualViewport) window.visualViewport.addEventListener('resize', function(){ setTimeout(fitScreen, 60); });
  document.addEventListener('visibilitychange', function(){ if(!document.hidden){ setTimeout(fitScreen, 120); setTimeout(function(){ fitScreen(); layout(1); }, 600); } });
  setInterval(fitScreen, 1500);
  fitScreen();
  window.addEventListener('resize', function(){ layout(1); if(screen === 'home') placeHomeArt(); });
  if(window.ResizeObserver) new ResizeObserver(function(){ layout(1); }).observe(stage);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ bgDirty = true; });
  if(C.fontsReady) C.fontsReady.then(function(){ bgDirty = true; });
  if(window.Kit3D) window.Kit3D.onQuality(function(){ layout(); });
  if(window.Kenney && window.Kit3D && window.Kit3D.available()){
    window.Kenney.ready(function(ok){
      if(!ok) return;
      if(screen === 'game') layout();
      if(screen === 'home' && homeEl && !homeEl.hidden && !(homeArt && homeArt.film)){ stopHomeArt(); startHomeArt(); }
    });
  }

  if(window.Kit3D && window.Kit3D.whenPainted && window.Kit3D.available()) window.Kit3D.whenPainted('busside', function(){
    if(screen === 'home' && homeEl && !homeEl.hidden && !(homeArt && homeArt.film)){ stopHomeArt(); startHomeArt(); }
  });
  (function(){
    var K = window.Kit3D, g = C.save.gfx || 'auto';
    if(K && K.setFX) K.setFX(g === 'best' ? 'console' : g === 'good' ? 'high' : g === 'fast' ? 'off' : autoTier());
  })();
  layout(); goMap(C.save.reached); showHome();


  (function(){
    var o = null; try{ o = JSON.parse(localStorage.getItem('detour-live') || 'null'); localStorage.removeItem('detour-live'); }catch(e){}
    if(o && o.stop && Date.now() - o.t < (o.hid ? 15 : 3)*60000 && o.v === APP_VERSION && o.stop <= C.save.reached) setTimeout(function(){
      if(!o.hid) try{ repNote('crash', 'the page was restarted by the browser at level ' + o.stop + ' ' + gameFor(o.stop) + ', open ' + o.up + ' s, pictures ' + o.mb + ' MB, sharpness step ' + rsStep()); }catch(e){}
      if(screen === 'game' || !ov.hidden || (window.DetourTale && DetourTale.playing())) return; homeEl.hidden = true; stopHomeArt(); startStop(o.stop); toast(C.save.lang === 'fr' ? 'Te revoilà, au même niveau.' : 'Welcome back, same level.');
    }, 900);
    setInterval(function(){ live(document.hidden); }, 4000); document.addEventListener('visibilitychange', function(){ live(document.hidden); }); window.addEventListener('pagehide', function(){ leaving = true; try{ localStorage.removeItem('detour-live'); }catch(e){} });
    window.addEventListener('pageshow', function(){ leaving = false; live(false); });
  })();
  requestAnimationFrame(frame);

  var splash = document.getElementById('splash');



  function maybeFilm(){
    if(!window.DetourTale || DetourTale.seen('open') || DetourTale.seen('open1') || navigator.webdriver || /[?&]notale/.test(location.search)) return;
    DetourTale.preload('open');
    if(playedYet()) DetourTale.play('open');
    else DetourTale.play('open1', function(){ homeEl.hidden = true; stopHomeArt(); paused = false; startStop(1); });
    if(!playedYet()) setTimeout(function(){
      if(!DetourTale.playing() || screen === 'game') return;
      try { var id = gameFor(1), n = levelNumFor(1), g = Games[id].create(Games[id].generate(n), n, makeApi(true, 0, false)); g.layout(G); if(g.draw){ var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; g.draw(cv.getContext('2d')); } if(g.dispose) g.dispose(); } catch(e){}
    }, 1300);
  }
  function playedYet(){ return Object.keys(C.save.stars).length > 0 || C.save.reached > 1; }


  function dishesEarned(){ return Math.min(6, Math.floor((Math.min(C.save.reached, DISTRICTS[0].stops) - 1)/25)); }
  if(!C.save.dishInit){ C.save.dishes = C.save.reached > 1 ? dishesEarned() : 0; C.save.dishInit = 1; C.persist(); }
  function hideSplash(){
    if(!splash || splash.classList.contains('gone')) return;
    splash.classList.add('gone'); maybeFilm();
    setTimeout(function(){ if(splash && splash.parentNode) splash.parentNode.removeChild(splash); }, 600);
  }
  if(!splash) setTimeout(maybeFilm, 300);
  if(splash){
    setTimeout(hideSplash, reduceMotion ? 350 : 1500);
    splash.addEventListener('pointerdown', hideSplash);
  }


  window.__detour = {
    met:function(){ return [MET.url, MET.from || ''].join(' '); },
    night:function(){ applyNight(); return C.night; }, coachOn:function(){ return !!coach.mv; }, card:function(k, a){ ({lose:showLose, name:askName, remind:askRemind, backup:askBackup, free:showFreeWin, dailywin:showDailyWin})[k](a); },
    calm:function(on){ C.save.calm = !!on; applyCalm(); }, bigText:function(on){ C.save.bigText = !!on; applyBig(); },
    stops:function(){ return totalStops(); },
    dish:function(i){ if(window.DetourFilm) DetourFilm.postcard(i); },
    album:function(){ if(window.DetourFilm) DetourFilm.album(C.save.dishes); },
    film:function(sec){ if(!window.DetourFilm) return; if(!DetourFilm.playing()) DetourFilm.play(); if(sec != null) DetourFilm.seek(sec); },
    render:render,
    G:function(){ return G; },
    homeArt:function(){ return homeArt; },
    home:showHome,
    state:function(){ return game ? game.state : null; },
    inst:function(){ return game; },
    refresh:function(){ refresh(); },
    mapScroll:function(){ return map.target != null ? map.target : map.scroll; },
    laneAt:function(y){ return laneAt(y); }, mapScrollTo:function(v){ map.target = null; map.scroll = C.clamp(v, 0, map.maxScroll || 0); },
    finBox:function(){ return map.finBox || null; },
    mapInfo:function(){
      var out = {zones:(map.zones || []).length, maxScroll:map.maxScroll, scroll:map.scroll, stops:[], chests:[]};
      for(var i = 1; i <= DISTRICTS[0].stops; i++){ var p = stopPos(i); out.stops.push({x:p.x, y:p.y, r:stopRadius(i)}); }
      (map.chests || []).forEach(function(ch){ out.chests.push({stop:ch.stop, x:ch.x, y:ch.y + map.scroll, state:chestState(ch)}); });
      out.keeper = map.keeper || null; out.W = G.W; out.H = G.H; out.spacing = map.spacing; out.curve = (map.curve || []).map(function(q){ return [Math.round(q.x*10)/10, Math.round((q.y + map.scroll)*10)/10]; });
      out.labels = []; for(var li = Math.max(1, Math.min(C.save.reached, DISTRICTS[0].stops) - 1); li <= Math.min(C.save.reached, DISTRICTS[0].stops); li++){ var lb = labelBox(li); out.labels.push(lb ? [lb[0], lb[1] + map.scroll, lb[2], lb[3] + map.scroll] : null); }
      return out;
    },
    screen:function(){ return screen; },
    stop:function(){ return gameStop; },
    update:function(dt){ picHold = 0; update(dt); },
    skillStep:function(w){ skillStep(w); }, skillK:function(s){ return skillK(s); }, dayTick:function(){ dayStreakTick(); },
    settings:function(){ showSettings('map'); }, restore:function(){ if(window.Restore) window.Restore.show(); }, win:function(){ if(game){ game.status = 'won'; showWin(); } },
    round:startRound, start:startStop, map:goMap, close:closeOverlay, daily:startDaily, endless:startEndless, intro:showIntro, refresh:refresh,
    games:Games, districts:DISTRICTS, gameFor:gameFor, levelNumFor:levelNumFor,
    save:C.save
  };
})();
