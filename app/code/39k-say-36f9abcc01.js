





(function(){
  'use strict';
  var C = window.Core;
  var CAL = [

    {id:'newyear', a:101, b:103, day:1, t:[['Happy New Year! Shall we open a new street?', 'Bonne année! On ouvre une nouvelle rue?']], n:[['Happy New Year! Level {lv} is waiting for you.', 'Bonne année! Le niveau {lv} t’attend.']]},
    {id:'friends', a:212, b:214, day:1, t:[['You are my favourite person on this street.', 'Tu es ma personne préférée de la rue.']], n:[['Happy friendship day from your favourite cone.', 'Bonne fête de l’amitié, de la part de ton cône préféré.']]},
    {id:'fools', a:401, b:401, day:1, t:[['Surprise: I am really a carrot. April Fools!', 'Surprise : je suis une carotte. Poisson d’avril!']], n:[['All the lights are green today. April Fools!', 'Tous les feux sont verts aujourd’hui. Poisson d’avril!']]},
    {id:'earth', a:422, b:422, day:1, t:[['Let us plant something green today.', 'On plante quelque chose de vert aujourd’hui?']], n:[['A green day in the city. Come for a stroll!', 'Une journée verte en ville. Viens te promener!']]},
    {id:'longday', a:620, b:621, day:1, t:[['The longest day of the year. More sun to play!', 'Le plus long jour de l’année. Plus de soleil pour jouer!']], n:[['The longest day of the year has room for one more level.', 'Le plus long jour de l’année a de la place pour un niveau de plus.']]},
    {id:'moving', a:630, b:702, day:1, t:[['Moving day! Careful with the sofa on the stairs.', 'Jour de déménagement! Attention au sofa dans l’escalier.']], n:[['Everybody is moving today. Can you help load the truck?', 'Tout le monde déménage aujourd’hui. Tu aides à remplir le camion?']]},
    {id:'spooky', a:1029, b:1031, day:1, t:[['Boo! Did I scare you?', 'Bou! Je t’ai fait peur?'], ['My costume? A traffic cone.', 'Mon costume? Un cône de chantier.']], n:[['Knock knock! Your daily gift is the treat.', 'Toc toc! Ton cadeau du jour, c’est le bonbon.']]},
    {id:'merry', a:1224, b:1226, day:1, t:[['Merry Christmas! I wrapped a street for you.', 'Joyeux Noël! J’ai emballé une rue pour toi.'], ['Happy holidays from the whole street!', 'Joyeuses fêtes de la part de toute la rue!']], n:[['Happy holidays! The street is lit up for you.', 'Joyeuses fêtes! La rue est illuminée pour toi.']]},
    {id:'lastday', a:1230, b:1231, day:1, t:[['One last street before the new year?', 'Une dernière rue avant la nouvelle année?']], n:[['One last street before the new year?', 'Une dernière rue avant la nouvelle année?']]},


    {id:'easter', f:function(d){ var q = gap(d, easter(d.getFullYear())); return q >= -2 && q <= 1; }, day:1, t:[['I hid an egg on the map. Hop along!', 'J’ai caché un œuf sur la carte. Saute avec moi!']], n:[['Happy Easter! I hid something on the map for you.', 'Joyeuses Pâques! J’ai caché quelque chose sur la carte pour toi.']]},
    {id:'lilac', f:function(d){ var m = d.getDate() + (8 - d.getDay()) % 7; return d.getMonth() === 4 && m >= 18 && m <= 24 && m - d.getDate() <= 2; }, day:1, t:[['A long weekend, and the lilacs are out!', 'Un long congé, et les lilas sont en fleurs!']], n:[['Long weekend! The lilacs are out. Come and smell them.', 'Long congé! Les lilas sont en fleurs. Viens les sentir.']]},
    {id:'sparkler', a:623, b:624, day:1, t:[['Happy Saint-Jean! I saved you a sparkler.', 'Bonne Saint-Jean! Je t’ai gardé un feu de Bengale.']], n:[['Happy Saint-Jean! There is a party in the street tonight.', 'Bonne Saint-Jean! C’est la fête dans la rue ce soir.']]},
    {id:'thanks', f:function(d){ var t = new Date(d.getFullYear(), 9, 1), q; t.setDate(1 + (8 - t.getDay()) % 7 + 7); q = gap(d, t); return q >= -2 && q <= 0; }, day:1, t:[['Thank you for playing with me. Really.', 'Merci de jouer avec moi. Pour vrai.']], n:[['Happy Thanksgiving! Apples, pumpkins, and a small level?', 'Bonne Action de grâce! Des pommes, des citrouilles et un petit niveau?']]},
    {id:'carnaval', a:129, b:211, t:[['I made a friend out of snow. He is very quiet.', 'Je me suis fait un ami de neige. Il ne parle pas beaucoup.']], n:[['Winter carnival! My snowman would like to meet you.', 'C’est le carnaval d’hiver! Mon bonhomme de neige veut te rencontrer.']]},
    {id:'jazz', a:625, b:712, t:[['I am learning the saxophone. Sorry, neighbours.', 'J’apprends le saxophone. Désolé, les voisins.']], n:[['I am playing the saxophone tonight. Front row for you!', 'Je joue du saxophone ce soir. Première rangée pour toi!']]},
    {id:'fires', a:626, b:805, t:[['Fireworks over the river tonight. I have the blanket.', 'Des feux sur le fleuve ce soir. J’ai la couverture.']], n:[['Fireworks tonight! I am keeping you a place on the blanket.', 'Des feux d’artifice ce soir! Je te garde une place sur la couverture.']]},
    {id:'cold', a:104, b:211, t:[['It is so cold my stripes are shivering.', 'Il fait si froid que mes rayures frissonnent.'], ['Tuque, mitts, and off we go!', 'Tuque, mitaines, et on y va!'], ['Hot chocolate first, then traffic.', 'Un chocolat chaud d’abord, le trafic ensuite.']], n:[['Too cold outside? The city is warm in here.', 'Trop froid dehors? Ici, la ville est bien au chaud.'], ['The rink is ready. Bring your mitts!', 'La patinoire est prête. Apporte tes mitaines!']]},
    {id:'snow', a:215, b:307, t:[['The snow is higher than me. See my tip?', 'La neige est plus haute que moi. Tu vois ma pointe?'], ['Have you seen the snowplow? I am behind it.', 'As-tu vu la déneigeuse? Je suis juste derrière.']], n:[['A snowplow needs a good driver. Are you free?', 'Une déneigeuse cherche un bon conducteur. Tu es libre?'], ['Fresh snow on the map today.', 'De la neige fraîche sur la carte aujourd’hui.']]},
    {id:'sugar', a:308, b:410, t:[['Sugar shack season! I smell maple.', 'C’est le temps des sucres! Ça sent l’érable.'], ['One more taffy on snow, please.', 'Encore une tire sur la neige, s’il te plaît.']], n:[['The maple sap is running. Come and pour the syrup!', 'L’eau d’érable coule. Viens verser le sirop!'], ['The sugar shack is open. It smells wonderful.', 'La cabane à sucre est ouverte. Ça sent si bon.']]},
    {id:'potholes', a:411, b:430, t:[['Pothole season! Follow me, I know the way.', 'La saison des nids-de-poule! Suis-moi, je connais le chemin.'], ['Spring cleaning: I washed my stripes.', 'Grand ménage du printemps : j’ai lavé mes rayures.']], n:[['Potholes everywhere! I know a better road.', 'Des nids-de-poule partout! Je connais une meilleure route.']]},
    {id:'bloom', a:501, b:531, t:[['The cherry trees are in bloom. Achoo!', 'Les cerisiers sont en fleurs. Atchoum!'], ['The terraces are open. I saved you a chair.', 'Les terrasses sont ouvertes. Je t’ai gardé une chaise.']], n:[['Flowers all over the map. Come and see!', 'Des fleurs partout sur la carte. Viens voir!'], ['A sunny terrace and one small level?', 'Une terrasse au soleil et un petit niveau?']]},
    {id:'june', a:601, b:629, t:[['Bike paths, ice cream, and me. What a month!', 'Des pistes cyclables, de la crème glacée et moi. Quel mois!'], ['The market smells like strawberries.', 'Le marché sent les fraises.']], n:[['Ripe strawberries at the market, a level on the map.', 'Des fraises au marché, un niveau sur la carte.']]},
    {id:'fest', a:703, b:718, t:[['Hear that music? The festivals are here.', 'Tu entends la musique? Les festivals sont là.'], ['I am dancing. You cannot see it, but I am.', 'Je danse. Ça ne se voit pas, mais je danse.']], n:[['There is music in the streets tonight.', 'Il y a de la musique dans les rues ce soir.']]},
    {id:'holiday', a:719, b:802, t:[['Construction holiday! Even cones need a rest.', 'Les vacances de la construction! Même les cônes se reposent.'], ['I am on holiday. In the middle of the road.', 'Je suis en vacances. Au milieu de la rue.']], n:[['The cones are on holiday. The road is all yours!', 'Les cônes sont en vacances. La route est à toi!']]},
    {id:'heat', a:803, b:825, t:[['It is so hot my clay is going soft.', 'Il fait si chaud que ma pâte ramollit.'], ['Find me some shade and a cold lemonade.', 'Trouve-moi de l’ombre et une limonade bien froide.']], n:[['A cool drink and one small level?', 'Une boisson fraîche et un petit niveau?']]},
    {id:'school', a:826, b:914, t:[['Back to school! I already lost my pencil.', 'C’est la rentrée! J’ai déjà perdu mon crayon.'], ['Homework first. Then we play!', 'Les devoirs d’abord. Ensuite, on joue!']], n:[['Back to school. A five minute break with me?', 'C’est la rentrée. Une pause de cinq minutes avec moi?']]},
    {id:'apples', a:915, b:930, t:[['Going apple picking? Save me one.', 'Tu vas aux pommes? Garde-m’en une.'], ['The mornings are crisp. So are the apples.', 'Les matins sont frais. Les pommes aussi.']], n:[['The apples are ripe, and level {lv} is ready.', 'Les pommes sont mûres, et le niveau {lv} est prêt.']]},
    {id:'leaves', a:1001, b:1028, t:[['The mountain is orange. Finally, my colour!', 'La montagne est orange. Enfin, ma couleur!'], ['I hid in a pile of leaves. Nobody noticed.', 'Je me suis caché dans les feuilles. Personne n’a rien vu.']], n:[['The mountain is wearing my colour. Come and look!', 'La montagne porte ma couleur. Viens la voir!'], ['Leaves are falling on the map today.', 'Les feuilles tombent sur la carte aujourd’hui.']]},
    {id:'grey', a:1101, b:1121, t:[['Grey November? I am bright orange.', 'Novembre est gris? Moi, je suis orange vif.'], ['Warm bagels are the answer to rain.', 'Contre la pluie, rien ne vaut un bagel chaud.']], n:[['A grey day? I know where to find some colour.', 'Il fait gris? Je sais où trouver de la couleur.']]},
    {id:'firstsnow', a:1122, b:1209, t:[['I saw a snowflake. Or was it flour?', 'J’ai vu un flocon. Ou était-ce de la farine?'], ['Winter boots on? Then follow me!', 'Tes bottes d’hiver sont mises? Alors, suis-moi!']], n:[['The first snow is falling on the map.', 'La première neige tombe sur la carte.']]},
    {id:'lights', a:1210, b:1223, t:[['The city is glowing tonight. So am I!', 'La ville brille ce soir. Moi aussi!'], ['A star on my tip: do I look like a tree?', 'Une étoile sur ma pointe : j’ai l’air d’un sapin?'], ['The street smells like cinnamon.', 'La rue sent la cannelle.']], n:[['The lights are up all over the city. Come and see!', 'Les lumières brillent dans toute la ville. Viens voir!'], ['Hot chocolate, a blanket, and level {lv}?', 'Un chocolat chaud, une couverture et le niveau {lv}?']]},
    {id:'between', a:1227, b:1229, t:[['Still in your pyjamas? Perfect. Me too.', 'Encore en pyjama? Parfait. Moi aussi.']], n:[['Pyjamas, leftovers, and one small level?', 'Pyjama, restes du souper et un petit niveau?']]}
  ];

  var DAY = {1:['Monday again? One small level first.', 'Encore lundi? Un petit niveau d’abord.'], 5:['It is Friday! Shall we dance in the street?', 'C’est vendredi! On danse dans la rue?'], 6:['Saturday! The whole city is ours.', 'Samedi! Toute la ville est à nous.'], 0:['Sunday smells like warm bagels.', 'Le dimanche sent les bagels chauds.']};
  var LATE = ['It is late. One level, then bed?', 'Il est tard. Un niveau, puis dodo?'], SPRING = ['We lost an hour. I looked under every cone.', 'On a perdu une heure. J’ai cherché sous tous les cônes.'], FALL = ['One extra hour today. Let us play!', 'Une heure de plus aujourd’hui. On joue!'];

  var ANY = [['I kept your place. Level {lv} is open.', 'Je t’ai gardé ta place. Le niveau {lv} est ouvert.'], ['The street is quiet today. Shall we wake it up?', 'La rue est calme aujourd’hui. On la réveille?'], ['Five minutes? I know a good street.', 'Cinq minutes? Je connais une belle rue.'],
    ['I polished my stripes. Come and see!', 'J’ai poli mes rayures. Viens voir!'], ['Your daily gift is ready. Come and open it!', 'Ton cadeau du jour est prêt. Viens l’ouvrir!'], ['A new daily Métro puzzle is waiting for you.', 'Un nouveau casse-tête de métro t’attend.']];
  var GAP = {4:['Are you on your way? I am keeping level {lv} for you.', 'Tu arrives? Je te garde le niveau {lv}.'], 7:['I am not sulking. I am just standing here. Level {lv} is ready.', 'Je ne boude pas. J’attends, c’est tout. Le niveau {lv} est prêt.'], 14:['I still have your place, level {lv}. No rush!', 'J’ai encore ta place, niveau {lv}. Rien ne presse!'],
    30:['I will stop writing for now. The street is open whenever you like!', 'J’arrête de t’écrire pour l’instant. La rue est ouverte quand tu veux!']};



  var PIC = {1:'gift', 2:'wait', 4:'look', 7:'cross', 14:'sleep', 30:'bye'};
  var EPIC = {newyear:'ny', friends:'love', fools:'party', earth:'bloom', longday:'sun', moving:'moving', spooky:'witch', merry:'present', lastday:'yule', easter:'bunny', lilac:'lilac', sparkler:'sparkler', thanks:'harvest', carnaval:'carnaval', jazz:'jazz', fires:'fires',
    cold:'cold', snow:'snow', firstsnow:'cocoa', sugar:'maple', apples:'sugar', potholes:'holes', bloom:'bloom', june:'june', fest:'dance', holiday:'sun', heat:'sun', school:'june', leaves:'leaves', grey:'rain', lights:'cocoa', between:'sleep'};
  function picOf(p, gap){ var k = null; if(p) CAL.forEach(function(e){ if(!k && e.n.indexOf(p) >= 0) k = EPIC[e.id] || (e.day ? 'party' : null); }); return k || PIC[gap] || 'gift'; }
  function L(p){ return p[C.save.lang === 'fr' ? 1 : 0]; }
  function md(d){ return (d.getMonth() + 1)*100 + d.getDate(); }
  function nth(d, m, n){ if(d.getMonth() !== m || d.getDay() !== 0) return false; return Math.ceil(d.getDate()/7) === n; }
  function gap(d, t){ return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate()))/864e5); }
  function easter(y){ var a = y % 19, b = Math.floor(y/100), c = y % 100, d = Math.floor(b/4), e = b % 4, g = Math.floor((8*b + 13)/25), h = (19*a + b - d - g + 15) % 30, i = Math.floor(c/4), k = c % 4, l = (32 + 2*e + 2*i - h - k) % 7, m = Math.floor((a + 11*h + 22*l)/451), o = h + l - 7*m + 114; return new Date(y, Math.floor(o/31) - 1, o % 31 + 1); }
  function on(d){ var k = md(d); return CAL.filter(function(e){ return e.f ? e.f(d) : k >= e.a && k <= e.b; }); }

  function book(){ var b = C.save.said; if(!b || typeof b !== 'object' || Array.isArray(b)) b = C.save.said = {}; return b; }
  function hash(s){ var h = 5381, i; for(i = 0; i < s.length; i++) h = ((h*33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36).slice(-5); }
  function pick(list, used, stamp){
    var b = used || book(), best = null, bt = Infinity;
    list.forEach(function(p){ var t = b[hash(p[0])] || 0; if(t < bt){ bt = t; best = p; } });
    if(best){ b[hash(best[0])] = stamp; var ks = Object.keys(b); if(ks.length > 90) ks.sort(function(x, y){ return b[x] - b[y]; }).slice(0, ks.length - 90).forEach(function(k){ delete b[k]; }); }
    return best;
  }
  var tick = 0;
  function stampNow(d){ return Math.round(d.getTime()/1000) + (tick++ % 50)/100; }

  function home(first, d){
    d = d || new Date(); var ev = on(d), spec = ev.filter(function(e){ return e.day; }), day = Math.floor((d.getTime() - d.getTimezoneOffset()*6e4)/864e5), h = d.getHours(), b = book(), p;
    if(first){
      if(b.day === day) return '';
      if(spec.length) p = pick(spec[0].t, b, stampNow(d));
      else if(nth(d, 2, 2)) p = SPRING; else if(nth(d, 10, 1)) p = FALL;
      else if(day % 2) p = pick([].concat.apply([], ev.map(function(e){ return e.t; })), b, stampNow(d));
      if(!p) return ''; b.day = day; return L(p);
    }
    var pool = [].concat.apply([], ev.map(function(e){ return e.t; })); if(DAY[d.getDay()]) pool.push(DAY[d.getDay()]); if(h >= 21 || h < 4) pool.push(LATE);
    p = pick(pool, b, stampNow(d)); return p ? L(p) : '';
  }

  function seen(d){ d = d || new Date(); var a = Array.isArray(C.save.hours) ? C.save.hours : []; a.push(d.getHours()*60 + d.getMinutes()); C.save.hours = a.slice(-7); }
  function minute(){ var a = (Array.isArray(C.save.hours) ? C.save.hours : []).filter(function(v){ return v >= 0 && v < 1440; }).slice().sort(function(x, y){ return x - y; }); return a.length < 3 ? 1050 : Math.max(600, Math.min(1170, a[a.length >> 1])); }

  function notes(first, d){
    d = d || new Date(); var m = minute(), lv = Math.min(1000, C.save.reached || 1), used = Object.assign({}, book()), out = [];
    [1, 2, 4, 7, 14, 30].forEach(function(gap, i){
      var at = new Date(d); at.setDate(at.getDate() + gap); at.setHours(Math.floor(m/60), m % 60, 0, 0);
      var ev = on(at), spec = ev.filter(function(e){ return e.day; }), pool = [].concat.apply([], (spec.length ? spec : ev).map(function(e){ return e.n; })), p;
      var had = out.map(function(q){ return q.p; }); pool = pool.filter(function(q){ return had.indexOf(q) < 0; }); if(!pool.length) spec = [];
      if(gap === 30) p = GAP[30]; else if(spec.length && !(gap === 1 && first)) p = pick(pool, used, 9e9 + i);
      else if(GAP[gap]) p = GAP[gap]; else if(!(gap === 1 && first)) p = pick(pool.concat(ANY.filter(function(q){ return had.indexOf(q) < 0; })), used, 9e9 + i);
      out.push({p:p, at:at.getTime(), gap:gap, pic:'note_' + picOf(p, gap), face:'nf_' + picOf(p, gap), text:(p ? L(p) : first).replace('{lv}', lv)});
    });
    return out;
  }

  function sent(text, d){ [].concat.apply([], CAL.map(function(e){ return e.n; })).concat(ANY).forEach(function(p){ if(L(p).replace('{lv}', Math.min(1000, C.save.reached || 1)) === text) book()[hash(p[0])] = Math.round((d || new Date()).getTime()/1000); }); }


  var WEAR = {newyear:'ny', friends:'love', merry:'present', between:'present', lights:'present', lastday:'yule', easter:'bunny', lilac:'lilac', sparkler:'sparkler', moving:'moving', thanks:'harvest', spooky:'witch', carnaval:'carnaval', jazz:'jazz', fires:'fires', sugar:'maple', firstsnow:'cocoa'};
  function wear(d){ d = d || new Date(); var ev = on(d).filter(function(e){ return WEAR[e.id]; }), sp = ev.filter(function(e){ return e.day; }); if(sp.length) return WEAR[sp[0].id]; return ev.length ? WEAR[ev[d.getDate() % ev.length].id] : null; }
  window.Say = {wear:wear, home:home, notes:notes, seen:seen, minute:minute, sent:sent, on:on, _all:{CAL:CAL, ANY:ANY, GAP:GAP, DAY:DAY, LATE:LATE, SPRING:SPRING, FALL:FALL}};
})();
