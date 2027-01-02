





(function(){
  'use strict';
  var C = window.Core;
  var TI = 'Ti\u2011Cône';
  var PAGES = {
    open:[
      {img:'tale_o1', at:'50% 42%', fx:[{t:'dial', pts:[[.5140,.2885,.0183,.0155],[.4643,.2929,.0058,.0144]]}, {t:'glow', x:.735, y:.062, r:.24, c:'255,232,180', a:.30}, {t:'beams', y0:.05, y1:.42, x0:.20, x1:1, len:.36, sw:.025, pts:[[.732,.058,'255,238,200',-.86],[.732,.058,'255,238,200',-.42]]}, {t:'amber', pts:[[0.4515,0.5380],[0.5612,0.5570],[0.6377,0.5882],[0.1001,0.6438]], rs:[.022,.028,.038,.056]}, {t:'sway', im:'fx_flower', x:.25342, y:.75214, w:.07705, h:.07791, px:.47, py:.93}, {t:'dust', n:16}],
       en:'One spring, the orange signs arrived. Street by street, Montréal closed.',
       fr:'Un printemps, les panneaux orange sont arrivés. Rue après rue, Montréal a fermé.'},
      {img:'tale_o2', at:'52% 60%', fx:[{t:'dial', pts:[[.5140,.2885,.0183,.0155],[.4643,.2929,.0058,.0144]]}, {t:'spark', r:.0075, pts:[[0.2025,0.0384],[0.5347,0.0484],[0.7155,0.0371],[0.3810,0.1822],[0.7390,0.1510],[0.5552,0.0832],[0.0778,0.0429],[0.2857,0.1424],[0.4467,0.1487],[0.6245,0.2333],[0.7058,0.1872],[0.7529,0.0502],[0.4539,0.0235]]}, {t:'glow', x:.645, y:.138, r:.13, c:'255,244,212', a:.26}, {t:'glow', x:.904, y:.4165, r:.12, c:'255,205,120', a:.42, flick:1}, {t:'glow', x:.58, y:.80, r:.42, c:'255,196,110', a:.13, flick:1}, {t:'glow', x:.4105, y:.4405, r:.032, c:'255,205,110', a:.34, flick:1}, {t:'sway', im:'fx_flower_n', x:.25342, y:.75214, w:.07705, h:.07791, px:.47, py:.93}, {t:'firefly', n:3, x0:.10, x1:.90, y0:.60, y1:.84}],
       en:'On one corner stood ' + TI + '. From there he could see one street and a bit of moon. He dreamed of seeing all of Montréal. But a cone cannot walk.',
       fr:'Au coin d’une rue, il y avait ' + TI + '. De là, il voyait une seule rue et un bout de lune. Il rêvait de voir tout Montréal. Mais un cône, ça ne marche pas.'},
      {img:'tale_o3', at:'46% 52%', fx:[{t:'smoke', r:.016, a:.40, pts:[[.0480,.1500],[.0662,.1490],[.1676,.2885],[.1796,.2885]]}, {t:'glow', x:.4943, y:.4900, r:.17, c:'255,226,120', a:.46}, {t:'spark', pts:[[.4943,.4490],[.4500,.4740],[.5380,.4740],[.4660,.5190],[.5270,.5180],[.4400,.4500],[.5520,.4520]], r:.020}, {t:'face', l:['fx_emile_l', 0.72212, 0.40778, 0.1953, 0.18987], b:['fx_emile_b', .6962, .41365, .10247, .03165], c:['fx_emile_c', 0.70163, 0.43174, 0.11814, 0.0859]}, {t:'petal', n:4}, {t:'dust', n:8}],
       en:'“You help me, and I carry you,” said Captain Émile. “For every street we open, you see one street more. Here is your first star!”',
       fr:'« Tu m’aides, et moi, je te porte, a dit le capitaine Émile. Pour chaque rue rouverte, tu en verras une de plus. Voici ta première étoile! »'},
      {img:'tale_o4', at:'44% 55%', fx:[{t:'paint', im:'fx_city', y:.25316, h:.55154, at:2.5, step:.105, hold:7.5, T:17, pts:[[0.3858,0.5538,0.105],[0.4159,0.5990,0.105],[0.4702,0.5041,0.105],[0.5365,0.5199,0.105],[0.2954,0.5719,0.105],[0.4400,0.4724,0.105],[0.6028,0.5425,0.135],[0.3044,0.4837,0.135],[0.3978,0.4521,0.105],[0.2230,0.5922,0.135],[0.1929,0.5402,0.135],[0.6751,0.4724,0.135],[0.7354,0.5583,0.135],[0.5606,0.4069,0.135],[0.7233,0.4928,0.135],[0.2652,0.4204,0.135],[0.3376,0.3978,0.135],[0.2019,0.4521,0.135],[0.3918,0.3888,0.135],[0.1356,0.5086,0.135],[0.4822,0.3707,0.135],[0.0904,0.5380,0.135],[0.4219,0.3436,0.135],[0.7414,0.3888,0.135],[0.5907,0.3368,0.135],[0.6540,0.3504,0.135],[0.8439,0.4069,0.135],[0.9042,0.4702,0.135]]}, {t:'sway', im:'fx_plant', x:0.79909, y:0.06164, w:0.11701, h:0.05865, px:0.48, py:0.94}, {t:'glow', x:.442, y:.560, r:.12, c:'255,214,130', a:.13}, {t:'spark', pts:[[.432,.486],[.408,.530],[.474,.532],[.418,.585],[.468,.590],[.500,.575]], r:.015}, {t:'dust', n:16}],
       en:'A whole city to see and to rebuild, one place at a time. And everyone he helps will take him a little farther. Ready, ' + TI + '?',
       fr:'Toute une ville à voir et à rebâtir, un lieu à la fois. Et chaque personne qu’il aide l’emmène un peu plus loin. Prêt, ' + TI + '?'}
    ],
    end:[
      {img:'tale_e1', at:'62% 35%', fx:[{t:'dial', pts:[[.6681,.3768,.0144,.0108]]}, {t:'fire', pts:[[.585,.21,.17,'255,214,130'],[.77,.125,.13,'150,190,255'],[.765,.262,.13,'255,120,110'],[.55,.32,.09,'255,170,120']]}, {t:'spark', pts:[[.07,.38],[.2,.405],[.33,.43],[.45,.46],[.6,.47],[.72,.455],[.85,.44],[.93,.41],[.4,.5],[.66,.5]], r:.014}],
       en:'The last barrier came down. Every street was open, every window was lit, and everyone was outside. They were waiting for somebody.',
       fr:'La dernière barrière est tombée. Toutes les rues étaient ouvertes, toutes les fenêtres allumées, et tout le monde était dehors. On attendait quelqu’un.'},
      {img:'tale_e2', at:'50% 55%', fx:[{t:'dial', pts:[[.3317,.2967,.0108,.0104],[.3714,.2973,.0089,.0106]]}, {t:'fire', pts:[[.19,.17,.15,'255,220,130'],[.465,.205,.12,'255,120,110'],[.62,.105,.11,'255,130,120'],[.85,.14,.11,'140,180,255'],[.895,.29,.07,'255,214,130'],[.36,.08,.07,'255,220,130']]}, {t:'confetti', n:30}],
       en:'He had wanted to see Montréal. Now Montréal wanted to see him. The cone who could not walk had crossed a whole city, carried by his friends.',
       fr:'Il voulait voir Montréal. Maintenant, Montréal voulait le voir. Le cône qui ne marchait pas avait traversé toute une ville, porté par ses amis.'}
    ]
  };


  function told(p, en, fr){ var q = {}; Object.keys(p).forEach(function(k){ q[k] = p[k]; }); q.en = en; q.fr = fr; return q; }
  PAGES.open1 = [told(PAGES.open[0], TI + ' has stood on this corner all his life. He dreams of seeing Montréal. But a cone cannot walk, and every street is closed. Shall we help him?',
    TI + ' est au coin de cette rue depuis toujours. Il rêve de voir Montréal. Mais un cône, ça ne marche pas, et toutes les rues sont fermées. On l’aide?')];
  PAGES.open2 = [PAGES.open[1], told(PAGES.open[2], '“You help me, and I carry you,” said Captain Émile. “For every street we open, you see one street more. You just won your first star!”',
    '« Tu m’aides, et moi, je te porte, a dit le capitaine Émile. Pour chaque rue rouverte, tu en verras une de plus. Tu viens de gagner ta première étoile! »')];
  PAGES.open3 = [PAGES.open[3]];

  var CHAP = {
    oldmtl:{at:'55% 45%', fx:[{t:'glow', x:.897, y:.33, r:.10, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:.94, y:.434, r:.06, c:'255,205,120', a:.32, flick:1}, {t:'glow', x:.80, y:.485, r:.035, c:'255,205,120', a:.3, flick:1}, {t:'petal', n:11}, {t:'dust', n:5}], en:'Cobblestones, stone houses and almost four hundred years of stories. The detours start here.', fr:'Des pavés, des maisons de pierre et près de quatre cents ans d’histoires. Les détours commencent ici.'},
    plateau:{at:'40% 45%', fx:[{t:'dust', n:10}], en:'Spiral staircases, balconies and bikes everywhere. Mind the steps!', fr:'Des escaliers en colimaçon, des balcons et des vélos partout. Attention aux marches!'},
    royal:{at:'50% 30%', fx:[{t:'leaf', n:9}, {t:'glow', x:.901, y:.478, r:.09, c:'255,205,120', a:.34, flick:1}, {t:'dust', n:9}], en:'The mountain in the middle of the city. Climb up: the view is worth every step.', fr:'La montagne au cœur de la ville. Monte : la vue vaut chaque marche.'},
    port:{at:'60% 40%', fx:[{t:'dial', pts:[[.6001,.2355,.0178,.0168],[.6606,.2360,.0118,.0170]]}, {t:'gull', n:4}, {t:'glow', x:.915, y:.605, r:.09, c:'255,205,120', a:.32, flick:1}, {t:'dust', n:5}], en:'Boats, gulls and the Clock Tower by the river. Captain Émile is waiting.', fr:'Des bateaux, des goélands et la tour de l’Horloge au bord du fleuve. Le capitaine Émile t’attend.'},
    market:{at:'50% 42%', fx:[{t:'bulbs', r:.050, pts:[[.146,.193],[.229,.223],[.316,.247],[.407,.262],[.4985,.268],[.589,.263],[.678,.248],[.770,.224],[.857,.194]]}, {t:'bulbs', r:.026, pts:[[.294,.303],[.3405,.318],[.3925,.331],[.4455,.3395],[.500,.3425],[.5545,.3395],[.609,.331],[.6605,.318],[.7075,.3015]]}, {t:'spark', pts:[[.549,.492],[.556,.503],[.545,.513],[.561,.519]], r:.0065}, {t:'leaf', n:3}, {t:'dust', n:9}], en:'Pumpkins, apples and flowers under the big roof. Pia saved you the best tomato.', fr:'Des citrouilles, des pommes et des fleurs sous le grand toit. Pia t’a gardé la plus belle tomate.'},
    islands:{at:'54% 42%', fx:[{t:'bulbs', r:.034, b:0, v:.62, d:.17, c:'255,250,232', pts:[[0.6944,0.2988],[0.6353,0.2907],[0.6745,0.3345],[0.5672,0.2871],[0.7149,0.3779],[0.6052,0.3305],[0.4961,0.2907],[0.6438,0.3779],[0.5298,0.3305],[0.6811,0.4268],[0.4388,0.2961],[0.5684,0.3775],[0.4593,0.3332],[0.6076,0.4268],[0.4913,0.3779],[0.6432,0.4765],[0.5274,0.4277],[0.4219,0.3788],[0.5672,0.4774],[0.4533,0.4254],[0.4913,0.4769]]}, {t:'gull', n:2}, {t:'petal', n:7}, {t:'dust', n:6}], en:'Two islands in the river and a giant sphere you can see right through.', fr:'Deux îles au milieu du fleuve et une sphère géante qui laisse passer la lumière.'},
    fest:{at:'48% 46%', fx:[{t:'beams', y0:.4300, y1:.5670, x0:.3125, x1:.6885, len:.185, pts:[[.3858,.4362,'255,226,150',.10],[.4147,.4362,'255,226,150',.05],[.4611,.4353,'255,176,196',.10],[.5395,.4353,'255,176,196',-.10],[.5847,.4362,'255,226,150',-.05],[.6130,.4367,'255,226,150',-.10]]}, {t:'bulbs', r:.021, v:3.0, d:.60, pts:[[0.3333,0.4213],[0.3490,0.4173],[0.3653,0.4141],[0.3810,0.4109],[0.3972,0.4082],[0.4141,0.4064],[0.4304,0.4046],[0.4479,0.4033],[0.4653,0.4019],[0.4828,0.4014],[0.5003,0.4010],[0.5190,0.4014],[0.5371,0.4019],[0.5546,0.4028],[0.5720,0.4042],[0.5889,0.4064],[0.6058,0.4087],[0.6221,0.4114],[0.6377,0.4141],[0.6540,0.4177],[0.6691,0.4213]]}, {t:'bulbs', r:.034, pts:[[0.0223,0.3662],[0.0597,0.3802],[0.0952,0.3906],[0.1308,0.3996],[0.1640,0.4055],[0.1971,0.4091],[0.2254,0.4105],[0.2544,0.4096]]}, {t:'bulbs', r:.034, pts:[[0.7378,0.4082],[0.7619,0.4091],[0.7914,0.4082],[0.8264,0.4055],[0.8596,0.3992],[0.8987,0.3910],[0.9367,0.3793],[0.9765,0.3657]]}, {t:'bulbs', r:.019, d:.9, pts:[[0.0157,0.4118],[0.0338,0.4177],[0.0549,0.4213],[0.0772,0.4218],[0.0072,0.4471],[0.0247,0.4543],[0.0639,0.4557],[0.0808,0.4498],[0.0952,0.4430],[0.1248,0.4421],[0.1531,0.4417],[0.1790,0.4390],[0.2055,0.4349],[0.2303,0.4286],[0.2544,0.4209],[0.1555,0.4575],[0.1658,0.4629],[0.1778,0.4693],[0.2260,0.4638],[0.2538,0.4679],[0.2447,0.4756],[0.2363,0.4819]]}, {t:'bulbs', r:.019, d:.9, pts:[[0.7444,0.4200],[0.7673,0.4281],[0.7920,0.4344],[0.8162,0.4394],[0.8427,0.4421],[0.8692,0.4430],[0.8312,0.4200],[0.8385,0.4286],[0.8535,0.4295],[0.8674,0.4295],[0.8800,0.4250],[0.8005,0.4602],[0.8095,0.4684],[0.8228,0.4706],[0.8379,0.4693],[0.8517,0.4643],[0.8644,0.4566],[0.8535,0.4815],[0.8710,0.4878],[0.8855,0.4887],[0.8873,0.4625],[0.8969,0.4729],[0.9132,0.4824],[0.9144,0.4005],[0.9228,0.4105],[0.9397,0.4209],[0.9620,0.4241],[0.9843,0.4195],[0.9668,0.4792],[0.9873,0.4715]]}, {t:'bulbs', r:.017, d:.7, pts:[[0.0133,0.5384],[0.0386,0.5339],[0.0838,0.5339],[0.1019,0.5375],[0.1181,0.5357],[0.1308,0.5303],[0.1718,0.5280],[0.1838,0.5307],[0.1971,0.5298],[0.2080,0.5249],[0.2387,0.5240],[0.2483,0.5267],[0.2574,0.5253],[0.2658,0.5212]]}, {t:'glow', x:.944, y:.4555, r:.075, c:'255,222,150', a:.30, flick:1}, {t:'glow', x:.1215, y:.6330, r:.075, c:'255,200,110', a:.34, flick:1}, {t:'flow', pts:[[[0.7354,0.5597],[0.7028,0.5506],[0.6679,0.5895],[0.6582,0.6297]],[[0.7613,0.5615],[0.7378,0.5542],[0.7167,0.5999],[0.7101,0.6438]],[[0.7914,0.5683],[0.8077,0.5542],[0.8222,0.5999],[0.8288,0.6456]],[[0.8240,0.5597],[0.8523,0.5506],[0.8849,0.5927],[0.8951,0.6334]],[[0.7613,0.5597],[0.7474,0.5475],[0.7354,0.5787],[0.7324,0.6175]],[[0.8065,0.5542],[0.8246,0.5475],[0.8409,0.5823],[0.8475,0.6207]]]}, {t:'spark', pts:[[.07,.045],[.36,.032],[.44,.10],[.80,.06],[.94,.045],[.62,.13]], r:.008}, {t:'confetti', n:16, k:1}], en:'Stages, fountains and music until late. The whole city comes here to dance.', fr:'Des scènes, des fontaines et de la musique jusqu’à tard. Toute la ville vient danser ici.'},
    lachine:{at:'52% 44%', fx:[{t:'glow', x:.845, y:.402, r:.085, c:'255,205,120', a:.40, flick:1}, {t:'glow', x:.7355, y:.426, r:.055, c:'255,205,120', a:.38, flick:1}, {t:'glow', x:.695, y:.4465, r:.035, c:'255,205,120', a:.36, flick:1}, {t:'petal', n:9, k:'fx_lilac_'}, {t:'dust', n:10}], en:'A quiet canal, old brick factories and a bike path that never seems to end.', fr:'Un canal tranquille, de vieilles usines de brique et une piste cyclable qui n’en finit plus.'},
    mileend:{at:'40% 52%', fx:[{t:'glow', x:.174, y:.607, r:.095, c:'255,140,50', a:.34, flick:1}, {t:'oven', x:.1725, y:.6225, w:.0385, lx:.1755, ly:.6278, lw:.0400}, {t:'glow', x:.15, y:.668, r:.09, c:'255,170,90', a:.13, flick:1}, {t:'bulbs', r:.030, pts:[[0.4635,0.2717],[0.5027,0.2871],[0.5413,0.2993],[0.5799,0.3101],[0.6184,0.3178],[0.6570,0.3223],[0.6932,0.3250],[0.7275,0.3250],[0.7607,0.3223],[0.7914,0.3187],[0.8228,0.3133],[0.8505,0.3056]]}, {t:'bulbs', r:.024, pts:[[0.4690,0.2961],[0.4979,0.3156],[0.5262,0.3327],[0.5521,0.3463],[0.5787,0.3567],[0.6034,0.3630],[0.6269,0.3671],[0.6486,0.3693],[0.6667,0.3712]]}, {t:'glow', x:.8225, y:.5105, r:.060, c:'255,205,120', a:.34, flick:1}, {t:'steam', r:.030, a:.20, pts:[[.082,.690],[.115,.684],[.160,.652],[.215,.648],[.258,.645]]}, {t:'petal', n:8}, {t:'dust', n:6}], en:'Wood ovens, warm bagels and painted walls. Follow your nose.', fr:'Des fours à bois, des bagels chauds et des murs peints. Suis ton nez.'},
    xmas:{at:'50% 40%', fx:[{t:'glow', x:.4997, y:.1990, r:.13, c:'255,226,140', a:.55}, {t:'spark', pts:[[.4997,.1765],[.5310,.1935],[.4690,.1935],[.5165,.2190]], r:.013}, {t:'bulbs', r:.034, pts:[[0.0362,0.3675],[0.0808,0.3748],[0.1254,0.3793],[0.1766,0.3793],[0.2248,0.3757],[0.2682,0.3693],[0.3080,0.3608],[0.3508,0.3481],[0.3894,0.3336],[0.4268,0.3165]]}, {t:'bulbs', r:.034, pts:[[0.5738,0.3196],[0.6100,0.3373],[0.6486,0.3508],[0.6860,0.3635],[0.7263,0.3730],[0.7643,0.3797],[0.8059,0.3834],[0.8457,0.3847],[0.8837,0.3834],[0.9259,0.3793],[0.9668,0.3725]]}, {t:'bulbs', r:.028, d:1.9, v:1.5, pts:[[0.4714,0.2482],[0.5154,0.2613],[0.4599,0.3309],[0.5148,0.3544],[0.4454,0.3856],[0.5208,0.3788],[0.4322,0.4222],[0.4858,0.4259],[0.5769,0.3725],[0.5696,0.4164],[0.4286,0.4932],[0.5292,0.4986],[0.3948,0.4914],[0.5853,0.4882],[0.4027,0.5420],[0.4418,0.5389],[0.5835,0.5276],[0.6088,0.5271],[0.5045,0.5588],[0.5756,0.5619],[0.4123,0.5963]]}, {t:'bulbs', r:.019, d:.6, pts:[[0.0530,0.4860],[0.0699,0.4738],[0.0856,0.4607],[0.1133,0.4363],[0.1254,0.4489],[0.1386,0.4620],[0.1537,0.4751],[0.1664,0.4855],[0.0428,0.5068],[0.0910,0.5149],[0.1091,0.5149],[0.1266,0.5145],[0.1507,0.5108],[0.2236,0.4901],[0.2664,0.4494],[0.3068,0.4901],[0.2200,0.5108],[0.2333,0.5108],[0.2634,0.5140],[0.2749,0.5127],[0.2911,0.5108],[0.3400,0.4932],[0.3484,0.4846],[0.3562,0.4760],[0.3653,0.4684],[0.3719,0.4602],[0.3906,0.4625],[0.3357,0.5086],[0.3562,0.5118]]}, {t:'bulbs', r:.019, d:.6, pts:[[0.6968,0.4869],[0.7064,0.4797],[0.7179,0.4679],[0.7378,0.4494],[0.7631,0.4729],[0.7860,0.4896],[0.7655,0.5113],[0.8379,0.4855],[0.8517,0.4747],[0.8656,0.4625],[0.8788,0.4494],[0.8903,0.4367],[0.9048,0.4476],[0.9198,0.4607],[0.9361,0.4738],[0.9518,0.4855]]}, {t:'glow', x:0.1983, y:0.4272, r:.070, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.6631, y:0.4317, r:.060, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.0464, y:0.6908, r:.055, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.8698, y:0.6962, r:.055, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.7770, y:0.7685, r:.150, c:'255,150,60', a:.26, flick:1}, {t:'oven', x:0.7770, y:0.7545, w:.0890, fr:['fx_basket', .70645, .70524, .14346, .09042]}, {t:'snow', n:34}], en:'Lights, snow and wooden huts around the big tree. Dress warmly!', fr:'Des lumières, de la neige et des cabanes de bois autour du grand sapin. Habille-toi chaudement!'}
  };
  var TX = {en:{next:'Next', go:'Let’s go!', done:'Continue', skip:'Skip'}, fr:{next:'Suivant', go:'C’est parti!', done:'Continuer', skip:'Passer'}};
  function lang(){ return C.save.lang === 'fr' ? 'fr' : 'en'; }
  function src(n){ return 'assets/ui/' + n + '.webp'; }
  function seen(which){ return !!(C.save.tale && C.save.tale[which]); }
  function mark(which){ if(!C.save.tale || typeof C.save.tale !== 'object') C.save.tale = {}; C.save.tale[which] = 1; C.persist(); }
  function preload(which){ (which === 'all' ? allPages() : PAGES[which] || []).forEach(function(p){ var im = new Image(); im.src = src(p.img); }); }



  var still = function(){ return !!C.save.calm || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var CONF = ['#f08a3c', '#f6d77a', '#62b98a', '#7fb2e8', '#ef6a4a', '#c79be0'];
  function rnd(i, j){ var v = Math.sin(i*127.1 + j*311.7)*43758.5453; return v - Math.floor(v); }
  function star4(c, x, y, r){ c.beginPath(); for(var i = 0; i < 8; i++){ var a = i*Math.PI/4, q = i % 2 ? r*0.28 : r; c.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } c.closePath(); c.fill(); }
  var GULL = null;
  var LEAF = {};
  function fxIm(n){ var o = LEAF[n]; if(!o){ o = LEAF[n] = new Image(); o.src = src(n); } return o.complete && o.naturalWidth ? o : null; }
  var GLOW = {};
  function glowIm(rgb, mid){
    var key = rgb + '|' + mid, o = GLOW[key]; if(o) return o; o = GLOW[key] = document.createElement('canvas'); o.width = o.height = 64; var q = o.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + rgb + ',1)'); if(mid) g.addColorStop(.35, 'rgba(' + rgb + ',' + mid + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return o;
  }
  function leafIm(n){ return fxIm('fx_leaf_' + n); }
  function drawFx(c, W, H, fx, t){
    c.clearRect(0, 0, W, H);
    fx.forEach(function(f, fi){
      var i, u, x, y, a, w;
      if(f.t === 'glow'){
        a = f.a*(0.72 + 0.28*Math.sin(t*2.1 + fi)); if(f.flick) a *= 0.86 + 0.14*Math.sin(t*13.7)*Math.sin(t*5.3 + 1);
        var g = c.createRadialGradient(f.x*W, f.y*H, 0, f.x*W, f.y*H, f.r*W*(1 + 0.05*Math.sin(t*1.6)));
        g.addColorStop(0, 'rgba(' + f.c + ',' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + f.c + ',0)');
        c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'oven'){
        [1, 2, 3].forEach(function(q){ var fi_ = fxIm('fx_flame_' + q); if(!fi_) return; w = f.w*W; u = w*1.2; var sk = .10*Math.sin(t*(2.3 + q*.7) + q*2) + .05*Math.sin(t*(5.1 + q) + q), gy = 1 + .09*Math.sin(t*(3.1 + q*.9) + q*1.3) + .04*Math.sin(t*7.7 + q*3); c.save(); c.translate(f.x*W, f.y*H); c.transform(1, 0, -sk, gy, 0, 0); c.drawImage(fi_, -w/2, -u, w, u); c.restore(); });
        if(f.fr){ var fb = fxIm(f.fr[0]); if(fb) c.drawImage(fb, f.fr[1]*W, f.fr[2]*H, f.fr[3]*W, f.fr[4]*H); }
        var lg = f.lw && fxIm('fx_logs'); if(lg){ w = f.lw*W; u = w*96/224; c.drawImage(lg, f.lx*W - w/2, f.ly*H - u, w, u); }
      } else if(f.t === 'firefly'){
        for(i = 0; i < f.n; i++){ var pe = 4.2 + 3.6*rnd(i, 1), cy2 = t/pe + rnd(i, 2), no = Math.floor(cy2), ph = (cy2 - no)*pe; if(ph > .95) continue; a = Math.sin(Math.PI*ph/.95); a = a*a*.72; x = (f.x0 + (f.x1 - f.x0)*rnd(i + no*7, 3) + .012*ph)*W; y = (f.y0 + (f.y1 - f.y0)*rnd(i + no*5, 4) - .010*ph)*H; w = W*.011;
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glowIm('226,232,120', .30), x - w, y - w, w*2, w*2); c.globalAlpha = Math.min(1, a*1.3); c.fillStyle = '#f6f3b8'; c.beginPath(); c.arc(x, y, W*.0016, 0, 6.3); c.fill(); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'amber'){
        f.pts.forEach(function(p, j){ u = (t*.62 - j*.22) % 1; if(u < 0) u++; a = u < .5 ? Math.sin(Math.PI*u/.5) : 0; a = a*a*.85; if(a < .02) return; w = f.rs[j]*W*1.5; c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glowIm('255,176,60', .42), p[0]*W - w, p[1]*H - w, w*2, w*2); });
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'sway'){
        var sw_ = fxIm(f.im); if(sw_){ var bx = (f.x + f.w*f.px)*W, by = (f.y + f.h*f.py)*H, sk2 = .055*Math.sin(t*1.25) + .025*Math.sin(t*2.9 + 1); c.save(); c.translate(bx, by); c.transform(1, 0, sk2, 1, 0, 0); c.drawImage(sw_, -f.w*f.px*W, -f.h*f.py*H, f.w*W, f.h*H); c.restore(); }
      } else if(f.t === 'snow'){
        for(i = 0; i < f.n; i++){ var nr = rnd(i, 1); u = (t*(.030 + .040*nr) + rnd(i, 2)) % 1; x = (rnd(i, 3)*1.1 - .05 + (.018 + .022*nr)*Math.sin(t*(.5 + .4*rnd(i, 4)) + i*2.4))*W; y = (u*1.08 - .04)*H; w = W*(.0075 + .0115*nr); var sf = fxIm('fx_snow_' + (i % 3 + 1)); if(!sf) continue;
          c.save(); c.translate(x, y); c.rotate(.5*Math.sin(t*.6 + i)); c.globalAlpha = (.62 + .38*nr)*Math.min(1, u*12, (1 - u)*9); c.drawImage(sf, -w/2, -w/2, w, w); c.restore(); }
      } else if(f.t === 'steam'){
        f.pts.forEach(function(p, j){ for(i = 0; i < 3; i++){ u = (t*.16 + i/3 + rnd(j, 4)) % 1; x = (p[0] + .010*Math.sin(t*.8 + j*2 + u*5))*W; y = (p[1] - .055*u)*H; w = f.r*W*(.45 + .9*u); a = f.a*Math.sin(Math.PI*u)*Math.min(1, u*4); if(a < .01) continue; c.globalAlpha = a; c.drawImage(glowIm('255,248,236', 0), x - w, y - w, w*2, w*2); } });
        c.globalAlpha = 1;
      } else if(f.t === 'smoke'){
        f.pts.forEach(function(p, j){ for(i = 0; i < 4; i++){ u = (t*.085 + i/4 + rnd(j, 4)) % 1; x = (p[0] + .034*u*u + .006*Math.sin(t*.5 + j*2 + u*5))*W; y = (p[1] - .075*u)*H; w = f.r*W*(.40 + 1.5*u); a = f.a*Math.sin(Math.PI*Math.pow(u, .6))*Math.min(1, u*7); if(a < .01) continue; c.globalAlpha = a; c.drawImage(glowIm('246,240,232', .5), x - w, y - w, w*2, w*2); } });
        c.globalAlpha = 1;
      } else if(f.t === 'paint'){
        var pm = fxIm(f.im), all = f.pts.length*f.step + .9; u = t % f.T - f.at; if(!pm || u < 0) return; a = u > all + f.hold ? 1 - (u - all - f.hold)/1.6 : 1; if(a <= 0) return;
        if(u < all && t < f.T) f.pts.forEach(function(p, j){ if(j % 9 === 0 && !f['s' + j] && u > j*f.step){ f['s' + j] = 1; if(C.sfx.star) C.sfx.star(j/9 | 0); } });
        if(u >= all){ c.globalAlpha = a; c.drawImage(pm, 0, f.y*H, W, f.h*H); c.globalAlpha = 1; return; }
        var pc = f.cv || (f.cv = document.createElement('canvas')), px = 450, pH = Math.round(px*4/3*f.h), g = pc.getContext('2d'); if(pc.width !== px*2){ pc.width = px*2; pc.height = pH*2; }
        g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, px, pH);
        f.pts.forEach(function(p, j){ var v = (u - j*f.step)/.62; if(v <= 0) return; v = Math.min(1, v); v = 1 - Math.pow(1 - v, 3); w = p[2]*px*v*(1 + .9*Math.max(0, (u - all + .9)/.9)); g.drawImage(glowIm('0,0,0', 1), p[0]*px - w*1.25, (p[1] - f.y)*px*4/3 - w*1.25, w*2.5, w*2.5); g.drawImage(glowIm('0,0,0', 1), p[0]*px - w, (p[1] - f.y)*px*4/3 - w, w*2, w*2); });
        g.globalCompositeOperation = 'source-in'; g.drawImage(pm, 0, 0, px, pH); c.drawImage(pc, 0, f.y*H, W, f.h*H);
        w = C.clamp((u - all + .55)/.5, 0, 1); if(w > 0){ c.globalAlpha = w; c.drawImage(pm, 0, f.y*H, W, f.h*H); c.globalAlpha = 1; }
        c.globalCompositeOperation = 'lighter'; c.fillStyle = '#fff6d0'; f.pts.forEach(function(p, j){ var v = (u - j*f.step)/.75; if(v <= 0 || v >= 1) return; v = Math.sin(Math.PI*v); c.globalAlpha = v*.95; star4(c, p[0]*W, (p[1] - .012)*H, .024*W*(.4 + v)); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'city'){
        var cm = fxIm(f.im || 'fx_city'), mp = fxIm('fx_city_map'), all2 = f.n >= CITY.length; if(!cm || !mp) return;
        if(!f.a){ var X = mp.naturalWidth, Y = mp.naturalHeight, mk = document.createElement('canvas'), mc, src0, two = [0, 1].map(function(k2){
            mk.width = X; mk.height = Y; mc = mk.getContext('2d'); mc.drawImage(mp, 0, 0); var im = mc.getImageData(0, 0, X, Y), dd = im.data, n2, i2; for(i2 = 0; i2 < dd.length; i2 += 4){ n2 = Math.round(dd[i2]/6); dd[i2 + 3] = (k2 ? (all2 ? n2 === 0 : n2 === f.n) : n2 > 0 && n2 < f.n) ? 255 : 0; } mc.putImageData(im, 0, 0);
            src0 = document.createElement('canvas'); src0.width = X; src0.height = Y; var g2 = src0.getContext('2d'); try { g2.filter = 'blur(.8px)'; } catch(e){} g2.drawImage(mk, 0, 0); g2.filter = 'none'; g2.globalCompositeOperation = 'source-in'; g2.drawImage(cm, 0, 0, X, Y); return src0; }); f.a = two[0]; f.b = two[1]; }
        c.drawImage(f.a, 0, .25316*H, W, .55154*H); u = still() ? 9 : t - 1.7; if(u < 0) return;
        if(!f.rung && !still()){ f.rung = 1; if(C.sfx.star) C.sfx.star(2); if(C.haptic) C.haptic([12, 30, 18]); }
        a = Math.min(1, u/.45); w = 1 + (all2 ? 0 : .09*Math.exp(-u*5)*Math.cos(u*13)); x = CITY[f.n - 1][0]*W; y = CITY[f.n - 1][1]*H; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(w, w); c.translate(-x, -y); c.drawImage(f.b, 0, .25316*H, W, .55154*H); c.restore();
        if(u < 1.5){ var e2 = 1 - Math.pow(1 - Math.min(1, u/1.1), 3); a = Math.sin(Math.PI*Math.min(1, u/1.5)); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a*.35; w = W*.17; c.drawImage(glowIm('255,226,150', .4), x - w, y - w, w*2, w*2); c.fillStyle = '#fff6d0'; for(i = 0; i < 9; i++){ var an2 = i/9*6.283 + .3; c.globalAlpha = a*.95; star4(c, x + Math.cos(an2)*W*(.035 + .075*e2), y + Math.sin(an2)*W*(.030 + .065*e2), W*(.010 + .010*rnd(i, 3))*(.4 + a)); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      } else if(f.t === 'face'){
        u = t % 11; a = u < 4.2 ? 0 : u < 4.42 ? (u - 4.2)/.22 : u < 8.1 ? 1 : u < 8.32 ? 1 - (u - 8.1)/.22 : 0;
        var hd = a > 0 && fxIm(f.l[0]); if(hd){ c.globalAlpha = a*a*(3 - 2*a); c.drawImage(hd, (f.l[1] - f.l[3]/2)*W, (f.l[2] - f.l[4]/2)*H, f.l[3]*W, f.l[4]*H); c.globalAlpha = 1; }
        if([1.9, 4.16, 6.3, 6.56, 8.26, 10.1].some(function(b){ return u > b && u < b + .13; })){ var bq = a > .5 ? f.b : f.c, ce = fxIm(bq[0]); if(ce) c.drawImage(ce, (bq[1] - bq[3]/2)*W, (bq[2] - bq[4]/2)*H, bq[3]*W, bq[4]*H); }
      } else if(f.t === 'beams'){
        c.save(); c.beginPath(); c.rect(f.x0*W, f.y0*H, (f.x1 - f.x0)*W, (f.y1 - f.y0)*H); c.clip(); c.globalCompositeOperation = 'lighter';
        f.pts.forEach(function(p, j){ var an = p[3] + (f.sw || .16)*Math.sin(t*(.55 + .07*j) + j*1.7), L2 = f.len*H, k2; a = .050 + .018*Math.sin(t*1.3 + j*2);
          c.save(); c.translate(p[0]*W, p[1]*H); c.rotate(-an); var gr = c.createLinearGradient(0, 0, 0, L2); gr.addColorStop(0, 'rgba(' + p[2] + ',' + a.toFixed(3) + ')'); gr.addColorStop(.55, 'rgba(' + p[2] + ',' + (a*.55).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + p[2] + ',0)'); c.fillStyle = gr;
          for(k2 = 1; k2 <= 6; k2++){ w = W*.012*k2; c.beginPath(); c.moveTo(-W*.0045, 0); c.lineTo(W*.0045, 0); c.lineTo(w, L2); c.lineTo(-w, L2); c.closePath(); c.fill(); } c.restore(); });
        c.restore(); c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'flow'){
        f.pts.forEach(function(q, j){ for(i = 0; i < 7; i++){ u = (t*.42 + i/7 + j*.13) % 1; var v1 = 1 - u, b0 = v1*v1*v1, b1 = 3*v1*v1*u, b2 = 3*v1*u*u, b3 = u*u*u; x = (b0*q[0][0] + b1*q[1][0] + b2*q[2][0] + b3*q[3][0])*W; y = (b0*q[0][1] + b1*q[1][1] + b2*q[2][1] + b3*q[3][1])*H;
          var dx = (3*v1*v1*(q[1][0] - q[0][0]) + 6*v1*u*(q[2][0] - q[1][0]) + 3*u*u*(q[3][0] - q[2][0]))*W, dy = (3*v1*v1*(q[1][1] - q[0][1]) + 6*v1*u*(q[2][1] - q[1][1]) + 3*u*u*(q[3][1] - q[2][1]))*H; a = .55*Math.sin(Math.PI*u); w = W*.0052*(.8 + .5*u);
          c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.scale(2.1, 1); c.globalAlpha = a; c.drawImage(glowIm('232,246,255', 0), -w, -w, w*2, w*2); c.restore(); } });
      } else if(f.t === 'bulbs'){
        c.globalCompositeOperation = 'lighter';
        f.pts.forEach(function(p, j){ x = p[0]*W; y = p[1]*H; w = Math.max(0, Math.sin(t*(f.v || 1.15) - j*(f.d || .42) + fi)); a = (f.b === 0 ? 0 : .24 + .05*Math.sin(t*2.3 + j*1.9)) + (f.b === 0 ? .85 : .42)*w*w*w*w; if(a < .01) return; u = f.r*W*(1 + .35*w*w*w*w); c.globalAlpha = Math.min(1, a); c.drawImage(glowIm(f.c || '255,214,134', .46), x - u, y - u, u*2, u*2); });
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'spark'){
        c.globalCompositeOperation = 'lighter'; c.fillStyle = '#fff6d0';
        f.pts.forEach(function(p, j){ u = (t*0.55 + rnd(j, fi + 3)) % 1; a = Math.sin(Math.PI*u); a = a*a*a; if(a < 0.03) return; c.globalAlpha = a*0.95; star4(c, p[0]*W, p[1]*H, f.r*W*(0.5 + a)); });
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'fire'){
        c.globalCompositeOperation = 'lighter';
        f.pts.forEach(function(p, j){
          u = (t/2.6 + rnd(j, 9)) % 1; if(u > 0.8) return; u /= 0.8;
          var e = 1 - Math.pow(1 - u, 3), R = p[2]*W*(0.25 + 0.85*e); a = (1 - u)*(1 - u);
          c.fillStyle = 'rgba(' + p[3] + ',' + (a*0.9).toFixed(3) + ')';
          for(i = 0; i < 34; i++){ var an = i/34*Math.PI*2 + j + rnd(i, j + 5)*0.3, rr = R*(0.38 + 0.62*rnd(i, j)); c.beginPath(); c.arc(p[0]*W + Math.cos(an)*rr, p[1]*H + Math.sin(an)*rr + e*e*W*0.02, Math.max(0.6, W*0.006*(1 - u*0.6)), 0, 6.3); c.fill(); }
          if(u < 0.25){ var g2 = c.createRadialGradient(p[0]*W, p[1]*H, 0, p[0]*W, p[1]*H, p[2]*W*0.9); g2.addColorStop(0, 'rgba(' + p[3] + ',' + ((0.25 - u)*1.5).toFixed(3) + ')'); g2.addColorStop(1, 'rgba(' + p[3] + ',0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); }
        });
        c.globalCompositeOperation = 'source-over';
      } else if(f.t === 'dust'){
        c.fillStyle = '#ffffff';
        for(i = 0; i < f.n; i++){ u = (t*(0.018 + 0.02*rnd(i, 1)) + rnd(i, 2)) % 1; x = (rnd(i, 3) + 0.04*Math.sin(t*0.5 + i))*W; y = u*H; c.globalAlpha = 0.34*Math.sin(Math.PI*u)*(0.5 + 0.5*rnd(i, 4)); c.beginPath(); c.arc(x, y, W*(0.0025 + 0.004*rnd(i, 5)), 0, 6.3); c.fill(); }
        c.globalAlpha = 1;
      } else if(f.t === 'dial'){
        var now = window.__clockAt ? new Date(window.__clockAt) : new Date(), mn = now.getMinutes() + now.getSeconds()/60, hr = now.getHours() % 12 + mn/60; c.lineCap = 'round'; c.strokeStyle = c.fillStyle = '#3b3036';
        f.pts.forEach(function(p){ [[hr/12, .52, .0052], [mn/60, .80, .0036]].forEach(function(q){ var an = q[0]*Math.PI*2; c.lineWidth = Math.max(1.1, W*q[2], W*p[2]*q[2]*22); c.beginPath(); c.moveTo((p[0] - Math.sin(an)*p[2]*.12)*W, (p[1] + Math.cos(an)*p[3]*.12)*H); c.lineTo((p[0] + Math.sin(an)*p[2]*q[1])*W, (p[1] - Math.cos(an)*p[3]*q[1])*H); c.stroke(); });
          c.beginPath(); c.arc(p[0]*W, p[1]*H, Math.max(W*.0036, W*p[2]*.10), 0, 6.3); c.fill(); });
      } else if(f.t === 'gull'){
        if(!GULL){ GULL = new Image(); GULL.src = src('sky_gull'); }
        if(GULL.complete && GULL.naturalWidth) for(i = 0; i < f.n; i++){
          var per = 15 + 7*rnd(i, 1), dir = i % 2 ? -1 : 1; u = (t/per + rnd(i, 2)) % 1; x = (dir > 0 ? -.12 + 1.24*u : 1.12 - 1.24*u)*W; y = (.10 + .24*rnd(i, 3) + .035*Math.sin(u*9 + i*2))*H; w = W*(.050 + .035*rnd(i, 5));
          var beat = Math.max(0, Math.sin(u*per*.9 + i*1.7)), wing = 1 - .42*beat*(0.5 + 0.5*Math.sin(t*9 + i)); c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(Math.cos(u*9 + i*2)*.12); c.drawImage(GULL, -w/2, -w*.5*wing*GULL.naturalHeight/GULL.naturalWidth, w, w*wing*GULL.naturalHeight/GULL.naturalWidth); c.restore();
        }
      } else if(f.t === 'leaf'){
        for(i = 0; i < f.n; i++){
          u = (t*(0.060 + 0.035*rnd(i, 1)) + rnd(i, 2)) % 1; var side = i % 2, sw = Math.sin(t*1.25 + i*2.1); x = ((side ? .97 - .30*rnd(i, 3) : .02 + .32*rnd(i, 3)) + (side ? -.16 : .16)*u + .045*sw)*W; y = (.16 + .20*rnd(i, 5) + .70*u)*H; w = W*(.017 + .010*rnd(i, 7));
          c.save(); c.translate(x, y); c.rotate(sw*.75 + i + u*2.2); c.scale(1, .55 + .45*Math.abs(Math.cos(t*1.1 + i))); c.globalAlpha = Math.min(1, u*9, (1 - u)*8); var li = leafIm(side ? (i % 3 ? 'orange' : 'gold') : (i % 3 ? 'red' : 'orange')); if(li) c.drawImage(li, -w*1.15, -w*1.28, w*2.3, w*2.56); c.restore();
        }
        c.globalAlpha = 1;
      } else if(f.t === 'petal'){
        for(i = 0; i < f.n; i++){
          u = (t*(0.055 + 0.03*rnd(i, 1)) + rnd(i, 2)) % 1; x = (1.02 - 0.34*rnd(i, 3) - 0.62*u + 0.035*Math.sin(t*1.1 + i*2.3))*W; y = (0.12 + 0.22*rnd(i, 5) + 0.72*u)*H; w = W*(0.008 + 0.006*rnd(i, 7));
          c.save(); c.translate(x, y); c.rotate(t*(0.7 + rnd(i, 6)) + i); c.scale(1, 0.45 + 0.4*Math.abs(Math.sin(t*1.7 + i))); c.globalAlpha = 0.95*Math.min(1, u*8, (1 - u)*7); var pt = fxIm((f.k || 'fx_petal_') + (i % 3 ? 1 : 2)); if(pt) c.drawImage(pt, -w*1.75, -w*1.75, w*3.5, w*3.5); c.restore();
        }
        c.globalAlpha = 1;
      } else if(f.t === 'confetti'){
        for(i = 0; i < f.n; i++){
          u = (t*(f.k ? .05 + .03*rnd(i, 1) : 0.09 + 0.07*rnd(i, 1)) + rnd(i, 2)) % 1; x = (rnd(i, 3) + 0.05*Math.sin(t*1.3 + i*2.1))*W; y = (u*1.1 - 0.05)*H;
          c.save(); c.translate(x, y); c.rotate(t*(1.5 + 2*rnd(i, 6)) + i); c.scale(1, Math.cos(t*(f.k ? 1.6 : 3) + i)); if(f.k){ var cf = fxIm('fx_conf_' + (i % 5 + 1)); w = W*(.016 + .008*rnd(i, 8)); c.globalAlpha = Math.min(1, u*8, (1 - u)*7); if(cf) c.drawImage(cf, -w/2, -w/2, w, w); c.restore(); continue; } c.fillStyle = CONF[i % CONF.length]; c.globalAlpha = 0.9;
          w = W*0.018; c.fillRect(-w/2, -w*0.32, w, w*0.64); c.restore();
        }
      }
    });
  }
  var fxRaf = 0;
  function runFx(pic, fx){
    cancelAnimationFrame(fxRaf); if(!fx) return; var calm = still(); if(calm){ fx = fx.filter(function(f){ return f.t === 'dial' || f.t === 'oven' || f.t === 'sway' || f.t === 'city'; }); if(!fx.length) return; }
    var cv = document.createElement('canvas'); cv.className = 'tl-fx'; pic.appendChild(cv);
    var r = pic.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1), W = Math.max(60, Math.round(pic.offsetWidth || r.width)), H = Math.round(W*4/3);
    cv.width = Math.round(W*d); cv.height = Math.round(H*d); var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    if(calm){ [0, 350, 1200, 3000].forEach(function(ms){ setTimeout(function(){ if(cv.isConnected) drawFx(c, W, H, fx, 1); }, ms); }); return; }
    var t0 = performance.now();
    (function step(now){ if(!root || !cv.isConnected) return; drawFx(c, W, H, fx, ((now || performance.now()) - t0)/1000 + 0.4); fxRaf = requestAnimationFrame(step); })();
  }





  var LIVE = {
    tale_o2:{x:.545, y:.915, h:.29, m:['tc_lone', 'tc_look'], s:[-1, .34, .78, .44], b:'c', t:[1, .96, .90]},
    chap_plateau:{x:.60, y:.925, h:.36, p:'tc_amazed', s:[-1, .17, 1.00, .56], b:'d', f:1},
    chap_oldmtl:{x:.47, y:.925, h:.36, p:'tc_laugh', s:[-1, .22, 1.06, .52], b:'d', f:1},
    chap_port:{x:.53, y:.93, h:.34, p:'tc_thumb', s:[1, .03, 1.04, .54], b:'d'},
    chap_royal:{x:.50, y:.93, h:.34, p:'tc_gaze', s:[-1, .17, 1.18, .56], b:'d', f:1},
    chap_market:{x:.53, y:.925, h:.34, p:'tc_thumb', s:[-1, .15, .95, .46], b:'d', f:1},
    chap_islands:{x:.485, y:.930, h:.34, p:'tc_amazed', s:[-1, .08, 1.02, .48], b:'d', f:1},
    chap_lachine:{x:.535, y:.930, h:.34, p:'tc_point', s:[-1, .10, 1.16, .48], b:'d', f:1},
    chap_mileend:{x:.505, y:.935, h:.34, p:'tc_point', s:[-1, .20, 1.10, .50], b:'d', f:1},
    chap_fest:{x:.470, y:.930, h:.34, p:'tc_laugh', s:[-1, 1.9, .46, .42, 1], b:'d', t:[.92, .87, .88]},
    chap_xmas:{x:.525, y:.932, h:.325, p:'tc_amazed', s:[-1, .13, 1.12, .40], b:'d', f:1, ink:'52,72,124'}
  }, tcRaf = 0;


  var CITY = [
    [0.3137, 0.4831, 'The church with the two towers is back.', 'L’église aux deux tours est de retour.'],
    [0.496, 0.5028, 'A whole row of brick houses is lived in again.', 'Toute une rangée de maisons de brique est de nouveau habitée.'],
    [0.3676, 0.4061, 'The mountain is turning green.', 'La montagne reverdit.'],
    [0.3483, 0.6009, 'Two new trees by the Clock Tower.', 'Deux nouveaux arbres près de la tour de l’Horloge.'],
    [0.6799, 0.459, 'The silver dome of the market is gleaming.', 'Le dôme argenté du marché brille.'],
    [0.9025, 0.4557, 'The big sphere is back.', 'La grande sphère est de retour.'],
    [0.6211, 0.3718, 'The theatre is open again.', 'Le théâtre est rouvert.'],
    [0.2181, 0.5935, 'The house by the canal is lived in again.', 'La maison près du canal est de nouveau habitée.'],
    [0.1472, 0.5031, 'Bricks, balconies and fresh bagels.', 'Des briques, des balcons et des bagels frais.'],
    [0.76, 0.4089, 'The stadium has its roof back.', 'Le stade a retrouvé son toit.'],
    [0.4413, 0.4768, 'The old bank has opened its doors.', 'La vieille banque a rouvert ses portes.'],
    [0.5389, 0.526, 'Green roofs, front stairs, neighbours: this street is alive.', 'Toits verts, escaliers, voisins : cette rue revit.'],
    [0.5603, 0.4175, 'The great green dome is shining.', 'Le grand dôme vert brille de nouveau.'],
    [0.7428, 0.5609, 'The big bridge is open.', 'Le grand pont est ouvert.'],
    [0.621, 0.4848, 'The first market stalls are open.', 'Les premiers étals du marché sont ouverts.'],
    [0.9007, 0.4903, 'The island is green again.', 'L’île est de nouveau verte.'],
    [0.6544, 0.3457, 'The lights are on downtown.', 'Les lumières du centre-ville sont allumées.'],
    [0.1418, 0.5602, 'The old factory has new tenants.', 'La vieille usine a de nouveaux locataires.'],
    [0.1877, 0.5127, 'There is music in this house again.', 'Il y a de nouveau de la musique dans cette maison.'],
    [0.7066, 0.3734, 'The leaning tower stands tall.', 'La tour penchée est toute neuve.'],
    [0.3794, 0.5551, 'The little garden is in bloom.', 'Le petit jardin est en fleurs.'],
    [0.2926, 0.5731, 'Two yellow houses, two happy families.', 'Deux maisons jaunes, deux familles heureuses.'],
    [0.4802, 0.3921, 'The path to the top is open.', 'Le sentier vers le sommet est ouvert.'],
    [0.59, 0.548, 'The riverside walk is shady again.', 'La promenade au bord de l’eau est de nouveau à l’ombre.'],
    [0.7322, 0.4577, 'The whole market is open.', 'Tout le marché est ouvert.'],
    [0.8273, 0.4664, 'The little bridge to the islands is open.', 'La passerelle vers les îles est ouverte.'],
    [0.5894, 0.3337, 'The tallest tower has all its colours.', 'La plus haute tour a toutes ses couleurs.'],
    [0.1996, 0.5472, 'The workshops are busy again.', 'Les ateliers bourdonnent de nouveau.'],
    [0.2453, 0.5293, 'The corner café has put out its awning.', 'Le café du coin a sorti son auvent.'],
    [0.8555, 0.4045, 'Fresh green beside the stadium.', 'De la verdure près du stade.'],
    [0.3985, 0.4572, 'The red warehouse is full again.', 'L’entrepôt rouge est de nouveau plein.'],
    [0.2034, 0.4534, 'Everyone has moved back in here.', 'Tout le monde est revenu habiter ici.'],
    [0.6278, 0.4244, 'The far side of the mountain is green.', 'L’autre versant de la montagne est vert.'],
    [0.7364, 0.4943, 'The quay has its trees back.', 'Le quai a retrouvé ses arbres.'],
    [0.2394, 0.4454, 'Even the smallest house has a light on.', 'Même la plus petite maison a sa lumière allumée.'],
    [0.1009, 0.5201, 'The west shore has its trees back.', 'La rive ouest a retrouvé ses arbres.'],
    [0.5201, 0.462, 'The park at the foot of the mountain is open.', 'Le parc au pied de la montagne est ouvert.'],
    [0.0929, 0.5606, 'The west shore is a park now.', 'La rive ouest est maintenant un parc.'],
    [0.4361, 0.3475, 'The cross on the mountain can be seen from everywhere.', 'La croix de la montagne se voit de partout.'],
    [.44, .56, 'Every street, every roof, every tree. The whole city is back.', 'Chaque rue, chaque toit, chaque arbre. Toute la ville est de retour.']];
  var ROOM = [];
  function cityPage(done){
    var q = CITY[done - 1], pic = PAGES.open[3], nm = window.__chName ? window.__chName(done) : ''; if(!ROOM.length) ROOM = pic.fx.filter(function(f){ return f.t === 'sway' || f.t === 'dust'; });
    return {img:'tale_o4', live:'city', at:pic.at, fx:[{t:'city', n:done}].concat(ROOM), title:[(lang() === 'fr' ? 'Chapitre ' + done + ' terminé' : 'Chapter ' + done + ' done'), nm],
      en:q[2] + ' ' + (done === 1 ? '1 piece of 40 is back.' : done + ' pieces of 40 are back.'), fr:q[3] + ' ' + (done === 1 ? '1 morceau sur 40 est revenu.' : done + ' morceaux sur 40 sont revenus.')};
  }
  LIVE.city = {x:.700, y:.862, h:.300, s:[1, .34, .62, .42], b:'d', f:1, ink:'46,24,12', t:[1, .97, .92], q:[['tc_point', 2.3], ['tc_cheer_m', 1.15, 1], ['tc_thumb', 2.4], ['tc_rest', 2.2], ['tc_laugh', 1.8], ['tc_point', 2.4]], r:3};



  LIVE.tale_o1 = {x:.490, y:.868, h:.315, s:[-1, 1.5, .34, .34, 1], b:'d', t:[.90, .88, .84], air:[.50, .40, .30, .20], q:[['tc_look', 2.6], ['tc_sad', 2.4], ['tc_shrug', 2.2], ['tc_wave1', 2.8]], r:0};
  LIVE.tale_m1 = {x:.318, y:.838, h:.330, s:[1, .10, .25, .30], b:'d', t:[1, .96, .90], m:['tc_laugh', 'tc_wave1']};
  LIVE.tale_m2 = {x:.598, y:.912, h:.245, s:[1, .10, .55, .36], b:'d', t:[1, 1, 1], m:['tc_amazed', 'tc_cheer_m']};
  LIVE.tale_m3 = {x:.262, y:.905, h:.385, s:[-1, 1.9, .30, .34, 1], b:'d', t:[.86, .82, .86], m:['tc_amazed', 'tc_look']};
  LIVE.tale_e2 = {x:.500, y:.826, h:.430, s:[1, .10, .22, .30], b:'d', t:[1, .95, .92], m:['tc_amazed', 'tc_cheer_m']};
  LIVE.tale_o4 = {x:.700, y:.862, h:.300, s:[1, .34, .62, .42], b:'d', f:1, ink:'46,24,12', t:[1, .97, .92], q:[['tc_amazed', 1.5], ['tc_point', 2.5], ['tc_cheer_m', 1.15, 1], ['tc_thumb', 2.4], ['tc_rest', 2.2], ['tc_laugh', 1.8], ['tc_point', 2.4]], r:3};
  LIVE.tale_o3 = {x:.262, y:.835, h:.325, s:[1, .05, .78, .44], b:'d', t:[1, .97, .92], q:[['tc_amazed', 1.9], ['tc_cheer_m', 1.15, 1], ['tc_rest', 2.2], ['tc_point', 2.4], ['tc_rest', 1.8], ['tc_laugh', 1.8]], r:2};

  Object.keys(LIVE).forEach(function(k){ if(k.indexOf('chap_')) return; var L = LIVE[k], q = {}; for(var a in L) q[a] = L[a]; q.t = [.90, .87, .92]; q.s = {chap_mileend:[1, .16, .62, .34], chap_market:[-1, 1.9, .40, .36, 1], chap_fest:[-1, 1.9, .46, .42, 1]}[k] || [-1, .16, .62, .34]; if(k === 'chap_mileend'){ q.f = 0; q.p = 'tc_gaze'; } if(k === 'chap_port'){ q.f = 1; } LIVE[k + '_eve'] = q; });

  function castShadow(box, css, w, h, sd, turned, plate, ink){
    ink = ink || '34,28,33';
    var cv = document.createElement('canvas'), d = Math.min(1.5, window.devicePixelRatio || 1)*.6, SW = css*3.6, SH = css*1.7, c, r = Math.sqrt(1 + sd[1]*sd[1]), ux = sd[0]/r*sd[2], uy = sd[1]/r*sd[2], g;
    cv.className = 'sh'; cv.width = Math.round(SW*d); cv.height = Math.round(SH*d); cv.style.cssText = 'width:' + SW.toFixed(1) + 'px;height:' + SH.toFixed(1) + 'px;left:' + (css/2 - SW/2).toFixed(1) + 'px;bottom:' + (css*.068 - SH/2).toFixed(1) + 'px;filter:blur(' + (css*.009).toFixed(1) + 'px)';
    box.insertBefore(cv, box.firstChild); c = cv.getContext('2d'); g = c.createLinearGradient(SW/2, SH/2, SW/2 + ux*css*.90, SH/2 + uy*css*.90);
    g.addColorStop(0, 'rgba(' + ink + ',' + sd[3] + ')'); g.addColorStop(.55, 'rgba(' + ink + ',' + (sd[3]*.97).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + ink + ',' + (sd[3]*.80).toFixed(3) + ')');
    return function(im){
      c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      c.setTransform((turned ? -1 : 1)*(sd[4] ? .95 : .06)*d, (turned ? -1 : 1)*(sd[4] ? -.08 : .43)*d, -ux*d, -uy*d, SW/2*d, SH/2*d); for(var q = 0; q < 3; q++) c.drawImage(im, -w/2, css*(.088 + q*.045) - h, w, h);
      if(plate.complete && plate.naturalWidth){ c.setTransform((turned ? -d : d), 0, 0, d, (SW/2 + ux*css*.045)*d, (SH/2 + (uy + .35)*css*.045)*d); c.drawImage(plate, -css/2, -css*(410 - 300)/440, css, css*180/440); }
      c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    };
  }

  function gr(n){ return ({tc_sad:'tc_lone', tc_shrug:'tc_look', tc_proud:'tc_cheer_m', tc_sleep:'tc_rest_b'}[n] || n) + '_g'; }



  var TONE = {tale_o1:[.96,.95,.93], tale_o2:[.89,.87,.87], tale_o3:[.95,.905,.84], tale_o4:[.93,.88,.83], city:[.93,.88,.83], tale_m1:[.91,.88,.84], tale_m2:[.91,.88,.84], tale_m3:[.92,.88,.86], tale_e2:[.91,.84,.77],
    chap_plateau:[.95,.92,.90], chap_oldmtl:[.95,.92,.90], chap_port:[.95,.93,.91], chap_royal:[.95,.91,.87], chap_market:[.95,.92,.88], chap_islands:[.96,.93,.90], chap_lachine:[.95,.92,.90], chap_mileend:[.95,.92,.90], chap_fest:[.96,.92,.90], chap_xmas:[.93,.93,.95]};
  var LESS = .23;
  function sheetOf(L, w, h){
    var k = w + 'x' + h; if(L.__sh && L.__shk === k) return L.__sh; var W = 192, H = Math.round(192*h/w), v = document.createElement('canvas'), x, im, d, i, j, m = L.tone || [.90, .85, .80], dir = L.s && L.s[0] < 0 ? -1 : 1, G = [], q;
    for(i = 0; i < 26*26; i++) G.push(((Math.sin(i*127.1 + 3.7)*43758.5453) % 1 + 1) % 1 - .5);
    function gr(a, b){ var ia = Math.floor(a), ib = Math.floor(b), fa = a - ia, fb = b - ib; fa = fa*fa*(3 - 2*fa); fb = fb*fb*(3 - 2*fb); function g(p, r){ return G[(p % 26 + 26) % 26 + ((r % 26 + 26) % 26)*26]; } return (g(ia, ib)*(1 - fa) + g(ia + 1, ib)*fa)*(1 - fb) + (g(ia, ib + 1)*(1 - fa) + g(ia + 1, ib + 1)*fa)*fb; }
    v.width = W; v.height = H; x = v.getContext('2d'); im = x.createImageData(W, H); d = im.data;
    for(j = 0; j < H; j++) for(i = 0; i < W; i++){
      var u = (i/W - .5)*2*dir, y = j/H, a = Math.min(1, Math.max(0, (u + .30)/.85)), b = Math.min(1, Math.max(0, (y - .50)/.48)); a = a*a*(3 - 2*a); b = b*b*(3 - 2*b);
      var l = (1 - .27*a)*(1 - .17*b)*(1 + .10*gr(i/7, j/7) + .07*gr(i/2.6 + 9, j/2.6)); q = (j*W + i)*4;
      d[q] = Math.min(255, 255*m[0]*l); d[q + 1] = Math.min(255, 255*m[1]*l*(1 - .02*a)); d[q + 2] = Math.min(255, 255*m[2]*l*(1 + .06*a)); d[q + 3] = 255; }
    x.putImageData(im, 0, 0); L.__sh = v; L.__shk = k; return v; }
  function solid(cv, name, w, h, css, t, tint, hop, air, L){


    var P6 = 5.6, cy = t % P6, nn = Math.floor(t/P6) % 4, go = cy < 2.4 ? Math.sin(cy/2.4*Math.PI) : 0, u6 = Math.min(1, cy/2.4), PX = [0, 1, 0, -1], u7 = u6*u6*(3 - 2*u6), rock = hop ? 0 : .085*go*Math.sin(cy*7.85) + .012*Math.sin(t*1.3), side = css*.095*(PX[nn] + (PX[(nn + 1) % 4] - PX[nn])*u7), foot = h - css*.045, edge = css*.225*(rock > 0 ? 1 : -1);
    if(!C.ticone || !C.ticone.mood(name) || !window.TiCone3D || !TiCone3D.ready()) return false; var z = Math.min(3, window.devicePixelRatio || 1), Q = cv.__q || (cv.__q = document.createElement('canvas')), g; if(Q.width !== Math.round(w*z) || Q.height !== Math.round(h*z)){ Q.width = Math.round(w*z); Q.height = Math.round(h*z); }
    g = Q.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, w, h); g.translate(w/2 + side + edge, foot); g.rotate(rock); g.translate(-(w/2 + edge), -foot); var b = tint || [1, .97, .93]; if(!C.ticone(g, name, w/2, h - css*.045, css*383/440, t, {tint:[b[0]*.95, b[1]*.94, b[2]*.93], shade:[.74, .68, .64], rim:[1, .86, .62, .07], air:air, yaw:.10*Math.sin(t*.85), nod:-.045 + .012*Math.sin(t*1.1), up:hop ? .085*Math.abs(Math.sin(t*5.2)) : null})) return false;
    if(cv.width !== Q.width || cv.height !== Q.height){ cv.width = Q.width; cv.height = Q.height; } g = cv.getContext('2d'); if(!g) return false; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(Q, 0, 0);
    if(L){ g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'multiply'; g.drawImage(sheetOf(L, w, h), (side)*z, 0, cv.width, cv.height); g.globalCompositeOperation = 'saturation'; g.globalAlpha = LESS; g.fillStyle = '#808080'; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(Q, 0, 0); g.globalCompositeOperation = 'source-over'; } return true; }
  function runFriend(pic, L, eve){
    cancelAnimationFrame(tcRaf); if(!L) return; if(!L.tone) Object.keys(LIVE).forEach(function(k){ LIVE[k].tone = TONE[k.replace('_eve', '')] || null; });
    var W = pic.offsetWidth || 360, H = W*4/3, css = L.h*H, box = document.createElement('div'); box.className = 'tl-tc'; box.style.cssText = 'left:' + L.x*100 + '%;top:' + L.y*100 + '%;width:' + css.toFixed(1) + 'px;height:' + css.toFixed(1) + 'px';
    var bs = src('tc_base_' + (L.b || 'd')), dk = L.s ? L.s[3] : .5, w = Math.round(css*1.3), h = Math.round(css*1.3), eb = L.t ? 'brightness(' + ((L.t[0] + L.t[1] + L.t[2])/3).toFixed(2) + ')' : eve ? 'brightness(.8)' : '';
    box.innerHTML = '<div class="tl-fl"' + (L.f ? ' style="transform:scaleX(-1)"' : '') + '><img class="ps" alt=""><img class="bs" alt=""></div>'; pic.appendChild(box);
    var fl = box.firstChild, ps = fl.firstChild, bi = fl.lastChild, cast = L.s ? castShadow(box, css, w, h, L.s, L.f, bi, L.ink) : null;
    ps.src = bi.src = bs; ps.style.cssText = 'opacity:' + (dk*.62).toFixed(2) + ';filter:brightness(0) blur(' + (css*.007).toFixed(1) + 'px);transform:translate(0,' + (css*.009).toFixed(1) + 'px)'; if(eb) bi.style.filter = eb;
    if(still() || !window.DetourPuppet){ var im = document.createElement('img'); im.alt = ''; im.className = 'bd'; if(eb) im.style.filter = eb; im.onload = bi.onload = function(){ if(!cast || !im.naturalWidth) return; var q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(im, w/2 - css/2, h - css*1.02, css, css); cast(q); };
      im.src = src(gr(L.m ? L.m[1] : L.q ? L.q[0][0] : 'tc_wave1')); fl.appendChild(im); box.classList.add('in'); return; }
    var cv = document.createElement('canvas'), F = window.DetourPuppet.figure(cv, 'ticone', 'ticone_g'), t0 = performance.now()/1000, tint = L.t || (eve ? [.80, .79, .82] : null), up = -1; fl.appendChild(cv); F.size(css, w, h); C.uiImg('tc3d'); C.uiImg('tc3f');
    var c3 = document.createElement('canvas'), on3 = false; c3.className = 'c3'; c3.style.cssText = 'width:' + w + 'px;height:' + h + 'px'; c3.hidden = true; fl.appendChild(c3);

    function s3(name, t, hop){ if(!solid(c3, name, w, h, css, t, tint, hop, L.air || (eve ? [.16, .13, .24, .12] : [.52, .43, .34, .13]), L)) return false; if(!on3){ on3 = true; c3.hidden = false; cv.style.display = 'none'; bi.style.visibility = 'hidden'; box.classList.add('in', 'solid'); } if(cast) cast(c3); return true; }
    (function step(){
      if(!root || !cv.isConnected) return; tcRaf = requestAnimationFrame(step);
      var t = performance.now()/1000, s = t - t0 - 0.5, c = s < 1.15 ? -1 : (s - 1.15) % 8.4, hop = 0, wave = 0, q = 'tc_rest_g';
      if(L.q){
        if(s < 0){ L.q.forEach(function(o){ F.pose(gr(o[0]), t); F.ready(); }); F.pose(gr(L.q[0][0]), t, true); return; }
        var n = 0, u = s; while(u > L.q[n][1]){ u -= L.q[n][1]; n = n + 1 < L.q.length ? n + 1 : L.r || 0; }
        if(s3(L.q[n][0], t, L.q[n][2])) return; F.pose(gr(L.q[n][0]), t); hop = L.q[n][2] || 0;
        if(F.draw(t, {x:w/2, y:h - css*0.03, css:css, wave:0, hop:hop, tint:tint})){ box.classList.add('in'); if(F.lift !== up){ up = F.lift; bi.style.transform = up ? 'translateY(' + (-up*css).toFixed(1) + 'px)' : ''; } if(cast) cast(cv); } return;
      }
      if(L.m){
        if(s >= 0 && s3(s < 2.6 ? L.m[0] : L.m[1], t, 0)) return; F.pose((s < 2.6 ? L.m[0] : L.m[1]) + '_g', t, s < .5); if(s < 0){ F.ready(); F.pose(L.m[1] + '_g', t, true); F.ready(); F.pose(L.m[0] + '_g', t, true); return; }
        if(F.draw(t, {x:w/2, y:h - css*0.03, css:css, wave:0, hop:0, tint:tint})){ box.classList.add('in'); if(cast) cast(cv); } return;
      }
      if(s < 0){ [(L.p || 'tc_wave1') + '_g', 'tc_rest_b_g', 'tc_wave1_g', 'tc_cheer_m_g', 'tc_rest_g'].forEach(function(k){ F.pose(k, t); F.ready(); }); return; }
      if(c < 0){ q = 'tc_cheer_m_g'; hop = 1; } else if(c < 2.6){ q = 'tc_wave1_g'; wave = Math.min(1, c*4, (2.6 - c)*4); } else if(c > 4.4 && c < 6.6) q = (L.p || 'tc_wave1') + '_g';
      if(s3(q.replace(/_g$/, ''), t, hop)) return;
      if(q === 'tc_rest_g' && (t % 3.7) < 0.13) q = 'tc_rest_b_g';
      F.pose(q, t, /^tc_rest/.test(q) && /^tc_rest/.test(F.cur || ''));
      if(F.draw(t, {x:w/2, y:h - css*0.03, css:css, wave:wave, hop:hop, tint:tint})){ box.classList.add('in'); if(F.lift !== up){ up = F.lift; bi.style.transform = up ? 'translateY(' + (-up*css).toFixed(1) + 'px)' : ''; } if(cast) cast(cv); }
    })();
  }

  var root = null, onDone = null, list = null, k = 0, kind = '', busy = false;
  function finish(skipped){
    if(!root) return;
    var r = root, d = onDone; root = null; onDone = null;
    if(kind === 'open' || kind === 'all' || (skipped && kind === 'open2')) mark('open'); if(kind === 'end' || kind === 'open1' || kind === 'open2') mark(kind);
    cancelAnimationFrame(fxRaf); if(window.__fx && window.__fx.veil && !still()) window.__fx.veil('fade');
    r.classList.add('gone'); setTimeout(function(){ if(r.parentNode) r.parentNode.removeChild(r); }, 420);
    if(d) d();
  }
  function page(first){
    var p = list[k], T = TX[lang()], last = k === list.length - 1;
    var pic = document.createElement('div'); pic.className = 'tl-pic' + (C.save.calm ? ' still' : ''); pic.style.backgroundImage = 'url(' + src(p.img) + ')'; pic.style.transformOrigin = p.at;
    var fr = root.querySelector('.tl-frame'), old = fr.querySelectorAll('.tl-pic');
    fr.appendChild(pic); runFx(pic, p.fx); runFriend(pic, LIVE[p.live || p.img], /_eve$/.test(p.img));
    Array.prototype.forEach.call(old, function(o){ setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); }, 700); });
    var cap = root.querySelector('.tl-cap'); cap.classList.remove('in'); void cap.offsetWidth; cap.textContent = p[lang()]; cap.classList.add('in');
    var ttl = root.querySelector('.tl-title'); ttl.hidden = !p.title; if(p.title){ ttl.innerHTML = '<small></small><b></b>'; ttl.firstChild.textContent = p.title[0]; ttl.lastChild.textContent = p.title[1]; }
    root.querySelector('.tl-dots').style.display = list.length < 2 ? 'none' : '';
    root.querySelector('.tl-dots').innerHTML = list.map(function(_, i){ return '<i' + (i === k ? ' class="on"' : '') + '></i>'; }).join('');
    var nb = root.querySelector('.tl-next'); nb.classList.toggle('last', last); nb.classList.remove('pop'); void nb.offsetWidth; nb.classList.add('pop');
    nb.textContent = last ? (kind === 'end' ? T.done : kind === 'all' && list.length > PAGES.open.length ? T.done : T.go) : T.next;
    langPage(nb);
    root.querySelector('.tl-skip').hidden = last; var tb = root.querySelector('.tl-back'); if(tb && k > 0) tb.hidden = true;
    if(!first && C.snd) C.snd('ui_whoosh', .12, 1.2);
    if(kind !== 'open' && p.img === 'tale_e1'){ if(C.sfx.win) C.sfx.win(); if(C.haptic) C.haptic([20, 40, 30]); }
    if(p.img === 'tale_o3' && C.sfx.star) C.sfx.star(2);
    if(p.img === 'tale_m1' || p.img === 'tale_m2'){ if(C.sfx.win) C.sfx.win(); if(C.haptic) C.haptic([20, 40, 30]); }
    if(p.img === 'tale_m3' && C.sfx.star) C.sfx.star(2);
  }


  function langPage(nb){
    var one = kind === 'open1' && k === 0, col = root.querySelector('.tl-col'), b = root.querySelector('.tl-lang'); col.classList.toggle('two', one);
    if(!one){ if(b) b.parentNode.removeChild(b); return; }
    var fr = lang() === 'fr';
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt tl-lang'; nb.parentNode.insertBefore(b, nb.nextSibling);
      b.addEventListener('click', function(e){
        e.stopPropagation(); if(C.sfx.tap) C.sfx.tap(); if(C.haptic) C.haptic(8);
        if(window.__setLang) window.__setLang(lang() === 'fr' ? 'en' : 'fr');
        var cap = root.querySelector('.tl-cap'), pb = root.querySelector('.tl-back'); cap.classList.remove('in'); void cap.offsetWidth; cap.textContent = list[k][lang()]; cap.classList.add('in');
        root.querySelector('.tl-skip').textContent = TX[lang()].skip; if(pb && window.__bkPlayed) pb.textContent = window.__bkPlayed.label(); nb.textContent = TX[lang()].go; langPage(nb);
      }); }
    if(fr) nb.textContent = 'Continuer en français';
    nb.lang = fr ? 'fr' : 'en'; b.textContent = fr ? 'Switch to English' : 'Revenir au français'; b.lang = fr ? 'en' : 'fr';
  }
  function next(){
    if(!root || busy) return;
    busy = true; setTimeout(function(){ busy = false; }, 320);
    if(C.sfx.tap) C.sfx.tap(); if(C.haptic) C.haptic(8);
    if(k >= list.length - 1){ finish(false); return; }
    k++; page(false);
  }




  var CHAP_MORE = {
    oldmtl:{en:['Back in Old Montréal. The shutters are open now and the café chairs are out. Keep going!',
                'Word has spread: the little cone is back. Baptiste rings the bells to say hello.',
                'The last stretch starts where it all began. Only a few barriers are left in the whole city.'],
            fr:['De retour dans le Vieux-Montréal. Les volets sont ouverts et les terrasses sont sorties. On continue!',
                'La nouvelle a fait le tour : le petit cône est de retour. Baptiste sonne les cloches pour te saluer.',
                'La dernière ligne droite commence là où tout a commencé. Il ne reste que quelques barrières dans toute la ville.']},
    plateau:{en:['The Plateau is waking up: laundry on the lines, music at a window, children on the stairs.',
                 'Rosalie painted a staircase orange in your honour. The whole street came to see.',
                 'The balconies are hung with lanterns. Everyone is getting ready for the big night.'],
             fr:['Le Plateau se réveille : du linge sur les cordes, de la musique aux fenêtres, des enfants dans les escaliers.',
                 'Rosalie a peint un escalier en orange en ton honneur. Toute la rue est venue voir.',
                 'Les balcons sont décorés de lanternes. Tout le monde se prépare pour le grand soir.']},
    royal:{en:['The paths on the mountain are open again. The joggers wave as you go by.',
               'Théo counted: almost every trail is open. The mountain is nearly itself again.',
               'From the top, you can count the barriers that are left on your fingers.'],
           fr:['Les sentiers de la montagne sont rouverts. Les joggeurs te saluent au passage.',
               'Théo a compté : presque tous les sentiers sont rouverts. La montagne redevient elle-même.',
               'Du sommet, on compte sur ses doigts les barrières qui restent.']},
    port:{en:['The first boats are back at the quay. Captain Émile tips his cap to you.',
              'The Clock Tower is on time and the gulls are loud. Only a few quays left to clear.',
              'Captain Émile is loading the fireworks barge. “Not a word to anyone,” he says.'],
          fr:['Les premiers bateaux sont revenus au quai. Le capitaine Émile te lève sa casquette.',
              'La tour de l’Horloge est à l’heure et les goélands sont bruyants. Encore quelques quais à dégager.',
              'Le capitaine Émile charge la barge des feux d’artifice. « Pas un mot à personne », dit-il.']},
    market:{en:['The stalls are filling up. Pia has a whole crate of tomatoes with your name on it.',
                'The market is so busy you can hardly get through. That is the good kind of traffic.',
                'Pia is cooking for the whole city. She needs every street open to deliver it.'],
            fr:['Les étals se remplissent. Pia a mis de côté une caisse de tomates à ton nom.',
                'Il y a tellement de monde au marché qu’on avance à peine. Ça, c’est du beau trafic.',
                'Pia cuisine pour toute la ville. Il lui faut toutes les rues ouvertes pour livrer.']},
    islands:{en:['The bridge to the islands is clear. Picnic blankets are spreading on the grass.',
                 'Professor Kim says the sphere shines brighter with people around it.',
                 'The islands will have the best view of all on the big night. Clear the way!'],
             fr:['Le pont vers les îles est dégagé. Les nappes de pique-nique s’étalent sur le gazon.',
                 'La professeure Kim dit que la sphère brille plus fort quand il y a du monde autour.',
                 'Les îles auront la plus belle vue pour le grand soir. Dégage le chemin!']},
    fest:{en:['A stage is going up in the square. Someone is already tuning a guitar.',
              'Rehearsals every evening now. Something big is being planned, and it is a secret.',
              'The stage is ready and so is the band. They are only waiting for you.'],
          fr:['On monte une scène sur la place. Quelqu’un accorde déjà sa guitare.',
              'Des répétitions tous les soirs. Il se prépare quelque chose de gros, et c’est un secret.',
              'La scène est prête, les musiciens aussi. On n’attend plus que toi.']},
    lachine:{en:['Kayaks on the canal, bikes on the path. Gustave opens the lock just for you.',
                 'The old factories have lights in their windows again. The canal has never been so lively.',
                 'The last lock, the last bridge, the last detour sign on the canal.'],
             fr:['Des kayaks sur le canal, des vélos sur la piste. Gustave ouvre l’écluse juste pour toi.',
                 'Les vieilles usines ont de la lumière aux fenêtres. Le canal n’a jamais été aussi animé.',
                 'La dernière écluse, le dernier pont, le dernier panneau de détour du canal.']},
    mileend:{en:['The ovens are lit again. Sami says the first bagel of the day is yours.',
                 'A new painted wall in Mile End: one small orange cone, three storeys high.',
                 'Sami baked a thousand bagels for tonight. Almost there!'],
             fr:['Les fours sont rallumés. Sami dit que le premier bagel de la journée est pour toi.',
                 'Une nouvelle murale dans le Mile End : un petit cône orange, haut de trois étages.',
                 'Sami a cuit mille bagels pour ce soir. On y est presque!']},
    xmas:{en:['First snow, first lights. The big tree is waiting for its star.',
              'The huts are open and the cocoa is hot. One more winter of work, and then...',
              'The last part of town, ' + TI + '. Bring down the final barrier.'],
          fr:['Première neige, premières lumières. Le grand sapin attend son étoile.',
              'Les cabanes sont ouvertes et le chocolat est chaud. Encore un hiver de travail, et puis...',
              'Le dernier coin de la ville, ' + TI + '. Fais tomber la dernière barrière.']}
  };


  var NIGHTFALL = {
    oldmtl:[{t:'spark', r:.0062, pts:[[0.0808,0.0457],[0.2200,0.0366],[0.4810,0.0235],[0.4647,0.0443],[0.6637,0.0384],[0.6691,0.0723],[0.4864,0.1261],[0.2327,0.1212],[0.4286,0.1609]]}, {t:'glow', x:0.5756, y:0.0701, r:0.075, c:'255,244,212', a:.20}, {t:'glow', x:0.1658, y:0.4769, r:.040, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.2785, y:0.4815, r:.040, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.5425, y:0.4950, r:.022, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.5726, y:0.4959, r:.022, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.7987, y:0.4846, r:.022, c:'255,205,120', a:.34, flick:1}, {t:'firefly', n:5, x0:.05, x1:.95, y0:.60, y1:.86}],
    plateau:[{t:'spark', r:.0062, pts:[[0.2068,0.0723],[0.4937,0.0764],[0.5105,0.0949],[0.5105,0.0402],[0.3689,0.1555],[0.3894,0.1496],[0.6673,0.1433],[0.5479,0.1899],[0.5823,0.2401]]}, {t:'glow', x:0.4702, y:0.1560, r:0.070, c:'255,244,212', a:.20}, {t:'glow', x:0.9011, y:0.4851, r:.080, c:'255,205,120', a:.38, flick:1}, {t:'glow', x:0.3219, y:0.2993, r:.036, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.5298, y:0.3571, r:.036, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.3195, y:0.5099, r:.036, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.4750, y:0.5208, r:.036, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.6775, y:0.3996, r:.024, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.6414, y:0.5330, r:.024, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.7589, y:0.5420, r:.024, c:'255,205,120', a:.34, flick:1}, {t:'firefly', n:7, x0:.02, x1:.92, y0:.66, y1:.88}],
    royal:[{t:'spark', r:.0062, pts:[[0.0838,0.0312],[0.1905,0.0443],[0.5558,0.0389],[0.6902,0.0321],[0.6480,0.0642],[0.4943,0.0714],[0.3586,0.1600],[0.5250,0.2030],[0.4750,0.1338],[0.4153,0.2898]]}, {t:'glow', x:0.6046, y:0.2509, r:0.080, c:'255,244,212', a:.20}, {t:'bulbs', r:.011, d:2.3, v:1.3, pts:[[0.3605,0.3752],[0.4358,0.3752],[0.5341,0.3752],[0.4219,0.4069],[0.2743,0.4091],[0.6570,0.4363],[0.1356,0.4159],[0.3858,0.4295],[0.5455,0.4204],[0.2049,0.4521],[0.3376,0.4566],[0.6088,0.4295]]}, {t:'firefly', n:7, x0:.03, x1:.97, y0:.62, y1:.90}],
    port:[{t:'spark', r:.0062, pts:[[0.0820,0.0687],[0.1501,0.0393],[0.5660,0.0316],[0.4551,0.0678],[0.7571,0.0533],[0.8360,0.0610],[0.9060,0.0850],[0.7125,0.1207],[0.5262,0.1451],[0.0675,0.2134],[0.7788,0.2446],[0.9228,0.2414]]}, {t:'glow', x:0.3846, y:0.0882, r:0.075, c:'255,244,212', a:.20}, {t:'bulbs', r:.017, d:.4488, v:1.5, pts:[[0.2664,0.2278],[0.2900,0.2300],[0.3125,0.2362],[0.3326,0.2463],[0.3494,0.2597],[0.3620,0.2757],[0.3699,0.2936],[0.3725,0.3124],[0.3699,0.3312],[0.3620,0.3491],[0.3494,0.3651],[0.3326,0.3785],[0.3125,0.3886],[0.2900,0.3948],[0.2664,0.3969],[0.2428,0.3948],[0.2204,0.3886],[0.2003,0.3785],[0.1835,0.3651],[0.1708,0.3491],[0.1630,0.3312],[0.1603,0.3124],[0.1630,0.2936],[0.1708,0.2757],[0.1835,0.2597],[0.2003,0.2463],[0.2204,0.2362],[0.2428,0.2300]]}, {t:'glow', x:0.5998, y:0.2355, r:.050, c:'255,205,120', a:.26, flick:1}, {t:'glow', x:0.6606, y:0.2360, r:.036, c:'255,205,120', a:.24, flick:1}, {t:'glow', x:0.4014, y:0.4476, r:.024, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.7348, y:0.4498, r:.024, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.9024, y:0.4304, r:.024, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.9114, y:0.4575, r:.024, c:'255,205,120', a:.36, flick:1}, {t:'glow', x:0.9343, y:0.4439, r:.024, c:'255,205,120', a:.36, flick:1}],
    market:[{t:'spark', r:.0062, pts:[[0.4732,0.2410],[0.5304,0.2396],[0.3797,0.2771],[0.4292,0.2780],[0.5069,0.3196],[0.5570,0.2812]]}, {t:'glow', x:0.6154, y:0.2780, r:0.034, c:'255,244,212', a:.20}],
    islands:[{t:'spark', r:.0062, pts:[[0.1356,0.0651],[0.0615,0.1112],[0.0880,0.2229],[0.2725,0.0570],[0.3080,0.0389],[0.5696,0.0439],[0.7661,0.0800],[0.8843,0.0411],[0.9210,0.0646],[0.4792,0.1555],[0.6257,0.1781],[0.4123,0.2007],[0.8933,0.2514]]}, {t:'glow', x:0.4129, y:0.0913, r:0.082, c:'255,244,212', a:.20}, {t:'glow', x:0.9030, y:0.5140, r:.095, c:'255,205,120', a:.40, flick:1}, {t:'bulbs', r:.009, d:.8, pts:[[0.8258,0.3350],[0.8439,0.3350],[0.8632,0.3350],[0.8819,0.3354],[0.9017,0.3354],[0.9222,0.3359],[0.9415,0.3359],[0.9620,0.3363],[0.9825,0.3363]]}, {t:'firefly', n:10, x0:.02, x1:.98, y0:.56, y1:.90}],
    fest:[{t:'spark', r:.0062, pts:[[0.1724,0.0344],[0.0530,0.0443],[0.2086,0.0746],[0.3074,0.0778],[0.3394,0.0552],[0.4069,0.0330],[0.6522,0.0285],[0.7872,0.0493],[0.7818,0.0782],[0.8867,0.0353],[0.5033,0.1207],[0.4268,0.1632],[0.6896,0.1117],[0.2495,0.2043],[0.6564,0.2125]]}, {t:'glow', x:0.5877, y:0.1627, r:0.080, c:'255,244,212', a:.20}],
    lachine:[{t:'spark', r:.0062, pts:[[0.0711,0.1035],[0.1151,0.0750],[0.2688,0.1858],[0.5750,0.0448],[0.7167,0.0384],[0.8354,0.0967],[0.8861,0.0511],[0.5829,0.2572],[0.4895,0.1519],[0.9241,0.1415]]}, {t:'glow', x:0.4744, y:0.2306, r:0.076, c:'255,244,212', a:.20}, {t:'glow', x:0.4997, y:0.4580, r:.020, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.5190, y:0.4611, r:.020, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.6697, y:0.4580, r:.020, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.4358, y:0.4620, r:.020, c:'255,205,120', a:.34, flick:1}, {t:'glow', x:0.1278, y:0.6510, r:.036, c:'255,205,120', a:.22, flick:1}, {t:'firefly', n:9, x0:.03, x1:.97, y0:.58, y1:.90}],
    mileend:[{t:'spark', r:.0062, pts:[[0.0880,0.0448],[0.0549,0.0732],[0.4063,0.0665],[0.4744,0.1180],[0.7155,0.0357],[0.9204,0.0637],[0.9108,0.1872],[0.5998,0.2093],[0.4063,0.0199]]}, {t:'glow', x:0.5919, y:0.0882, r:0.076, c:'255,244,212', a:.20}],
    xmas:[{t:'spark', r:.0062, pts:[[0.0603,0.1759],[0.2110,0.2260],[0.4045,0.0737],[0.6203,0.1026],[0.7661,0.0556],[0.8885,0.0845],[0.9150,0.0665],[0.6166,0.2034],[0.7842,0.2405]]}, {t:'glow', x:0.3496, y:0.2419, r:0.088, c:'255,244,212', a:.20}]
  }, EVE = {};
  Object.keys(NIGHTFALL).forEach(function(k){
    var day = CHAP[k].fx.filter(function(f){ return f.t !== 'gull' && f.t !== 'dust'; }).map(function(f){ if(f.t !== 'glow') return f; var q = {}; for(var a in f) q[a] = f[a]; q.a = Math.min(.6, f.a*1.2); return q; });
    EVE[k] = {fx:NIGHTFALL[k].concat(day)};
  });


  var MID = {
    11:{img:'tale_m1', key:'m1', at:'40% 55%', fx:[{t:'spark', pts:[[.217,.315],[.38,.325],[.78,.306],[.913,.28],[.79,.255],[.677,.25],[.875,.224]], r:.013}, {t:'confetti', n:12}],
        title:{en:['Level 250', 'The street party'], fr:['Niveau 250', 'La fête de rue']},
        en:'Every part of town had its first open street. That evening the neighbours carried their tables outside, and the best chair was for ' + TI + '. For once, nobody had to take him anywhere.',
        fr:'Chaque coin de la ville avait sa première rue rouverte. Ce soir-là, les voisins ont sorti leurs tables dehors, et la meilleure chaise était pour ' + TI + '. Pour une fois, personne n’avait à l’emmener ailleurs.'},
    21:{img:'tale_captain', key:'m2', at:'50% 60%', fx:[{t:'glow', x:.905, y:.415, r:.12, c:'255,205,120', a:.36, flick:1}],
        title:{en:['Level 500', 'The old corner'], fr:['Niveau 500', 'Le vieux coin de rue']},
        en:'The Captain drove through the silent crowd, to the corner where it all began. He lifted ' + TI + ' out of the cart and set him down. “Forgive me, little one.” Then he walked away.',
        fr:'Le Capitaine a traversé la foule silencieuse, jusqu’au coin de rue où tout avait commencé. Il a soulevé ' + TI + ' de la charrette et l’a posé par terre. « Pardonne-moi, mon petit. » Puis il est parti.'},
    31:{img:'tale_m3', key:'m3', at:'60% 50%', fx:[{t:'glow', x:.69, y:.476, r:.2, c:'255,190,120', a:.2}, {t:'spark', pts:[[.144,.462],[.24,.455],[.385,.418],[.5,.437],[.644,.44],[.74,.429],[.885,.443],[.558,.747],[.663,.79],[.88,.83]], r:.012}, {t:'dust', n:10}],
        title:{en:['Level 750', 'Paper lanterns'], fr:['Niveau 750', 'Des lanternes de papier']},
        en:'Lanterns, a band, crates under a tarp: Sami and Rosalie are getting married! And while everybody was busy, somebody small and pale walked past the lanterns, and took the last pot of orange paint.',
        fr:'Des lanternes, un orchestre, des caisses sous une bâche : Sami et Rosalie se marient! Et pendant que tout le monde travaillait, quelqu’un de petit et de pâle est passé devant les lanternes, et a pris le dernier pot de peinture orange.'}
  };
  function midPage(n){ var m = MID[n]; return {img:m.img, at:m.at, fx:m.fx, en:m.en, fr:m.fr, title:m.title[lang()]}; }
  function allPages(){
    var l = PAGES.open.slice(), r = C.save.reached || 1;
    [11, 21, 31].forEach(function(n){ if(r > (n - 1)*25) l.push(midPage(n)); });
    if(r > 25) l.push(cityPage(Math.min(CITY.length, Math.floor((r - 1)/25))));
    if(window.Restore && Restore.allDone && Restore.allDone()) l = l.concat(PAGES.end);
    return l;
  }
  var chapList = null;
  function chapter(key, num, name, done){
    var c = CHAP[key]; if(!c){ if(done) done(); return; }
    var n = parseInt(String(num).replace(/\D/g, ''), 10) || 1, lap = Math.min(3, Math.floor((n - 1)/10)), m = lap > 0 ? CHAP_MORE[key] : null;
    var eve = lap === 3 ? EVE[key] : null, pic = 'chap_' + key + (eve ? '_eve' : ''), mid = MID[n] && !seen(MID[n].key) ? midPage(n) : null;
    chapList = [{img:pic, at:c.at, fx:eve ? eve.fx : c.fx, en:m ? m.en[lap - 1] : c.en, fr:m ? m.fr[lap - 1] : c.fr, title:[num, name]}];
    if(seen('open1') && !seen('open')){ chapList.unshift(PAGES.open3[0]); mark('open'); }
    if(mid){ chapList.unshift(mid); mark(MID[n].key); var im2 = new Image(); im2.src = src(mid.img); }
    if(n > 1 && n <= CITY.length){ chapList.unshift(cityPage(n - 1)); ['tale_o4', 'fx_city', 'fx_city_map'].forEach(function(k2){ var i3 = new Image(); i3.src = src(k2); }); }
    var im = new Image(); im.src = src(pic); play('chapter', done);
  }
  function city(n, done){ chapList = [cityPage(n)]; play('chapter', done); }
  function play(which, done){
    if(root) return;
    kind = which; list = which === 'chapter' ? chapList : which === 'all' ? allPages() : PAGES[which]; if(!list){ if(done) done(); return; }
    k = 0; onDone = done || null; busy = false;
    root = document.createElement('div'); root.id = 'tale'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Détour!');
    root.innerHTML = '<div class="tl-col"><div class="tl-frame"></div><div class="tl-panel"><p class="tl-title" hidden></p><p class="tl-cap" aria-live="polite"></p><div class="tl-dots" aria-hidden="true"></div>' +
      '<button class="btn tl-next" type="button"></button></div></div><button class="tl-skip" type="button">' + TX[lang()].skip + '</button>';
    document.body.appendChild(root);
    if(!still()){
      var cl = document.createElement('div'); cl.className = 'fx-clouds tl-clouds';
      cl.innerHTML = [['l', 'sky_cloud2', -8], ['r', 'sky_cloud4', 12], ['l', 'sky_cloud1', 36], ['r', 'sky_cloud2', 50], ['l', 'sky_cloud4', 70], ['r', 'sky_cloud1', 84]].map(function(q){ return '<img class="' + q[0] + '" alt="" src="' + src(q[1]) + '" style="top:' + q[2] + '%">'; }).join('');
      root.appendChild(cl);
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ cl.classList.add('go'); setTimeout(function(){ if(cl.parentNode) cl.parentNode.removeChild(cl); }, 1000); }); });
    }
    root.querySelector('.tl-next').addEventListener('click', next);
    root.querySelector('.tl-frame').addEventListener('click', next);

    var pb = window.__bkPlayed; if(pb && pb.fresh()){ var bb = document.createElement('button'); bb.type = 'button'; bb.className = 'tl-skip tl-back'; bb.textContent = pb.label(); root.appendChild(bb);
      bb.addEventListener('click', function(e){ e.stopPropagation(); if(C.sfx.tap) C.sfx.tap(); pb.pick(); }); }
    root.querySelector('.tl-skip').addEventListener('click', function(e){ e.stopPropagation(); if(C.sfx.tap) C.sfx.tap(); finish(true); });
    root.addEventListener('pointerdown', function(){ if(C.ensureAudio) C.ensureAudio(); });
    page(true);
  }
  window.DetourTale = {play:play, city:city, pieces:CITY.length, chapter:chapter, chapters:Object.keys(CHAP), playing:function(){ return !!root; }, skip:function(){ finish(true); }, seen:seen, preload:preload, pages:function(w){ return PAGES[w].length; }};
})();
