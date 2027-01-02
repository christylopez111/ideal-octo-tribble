


(function(){
  'use strict';
  var C = window.Core;

  var PRICE = {spare:140, pin:90, mitt:110, coffee:100, bubble:80, tape:120, salt:90, blade:100, plowtow:130, officer:120, shuffle:70, busmagnet:110, slowmo:100};
  Object.keys(PRICE).forEach(function(k){ C.COST[k] = PRICE[k]; });

  function pwFree(id){ return !(C.save.seenTwist && C.save.seenTwist['pw_' + id]); }
  C.pw = {
    state:function(id, disabled, on){ var free = pwFree(id); return {disabled:!!disabled, on:!!on, free:free, cost:free ? 0 : C.COST[id]}; },
    pay:function(api, id){
      if(C.pw.gift) return true;
      if(pwFree(id)){ C.save.seenTwist = C.save.seenTwist || {}; C.save.seenTwist['pw_' + id] = 1; C.persist(); return true; }
      return api.spend(C.COST[id]);
    },

    open:function(n, table){ return Object.keys(table).filter(function(id){ return n >= table[id]; }); }
  };



  C.NB_SAD = {gran:1, teen:1, dad:1, rain:1, cap:1, kid:1, nurse:1, student:1, rink:1, baker:1, host:1, cyclist:1, grandpa:1, lady:1, boy:1, musician:1, berries:1, chef:1, scarf:1, painter:1, mail:1, dog:1, plaid:1, owner:1};
  C.nbFace = function(name, sad){ return sad && C.NB_SAD[String(name).replace(/^nb_/, '')] && C.uiImg(name + '_sad') ? name + '_sad' : name; };
  C.nbSad = function(list){ return list.filter(function(n){ return C.NB_SAD[String(n).replace(/^nb_/, '')]; }).map(function(n){ return n + '_sad'; }); };
  C.crossFace = function(c, x, y, r){
    C.clayBall(c, x, y, r, '#e8413c'); C.clayBall(c, x - r*.34, y - r*.22, r*.15, '#fff7ee'); C.clayBall(c, x + r*.34, y - r*.22, r*.15, '#fff7ee');
    var pts = [], i; for(i = 0; i <= 6; i++){ var a = Math.PI*(1.2 + .6*i/6); pts.push([x + Math.cos(a)*r*.42, y + r*.62 + Math.sin(a)*r*.42]); } C.clayLine(c, pts, '#fff7ee', Math.max(1.8, r*.2));
  };
  C.newTip = function(inst, api, id, key){
    C.save.seenTwist = C.save.seenTwist || {};
    if(C.save.seenTwist['new_' + id]) return false;
    C.save.seenTwist['new_' + id] = 1; C.persist();
    inst.news = {id:id, text:C.t(key), pw:id.slice(0, 3) === 'pw_' ? id.slice(3) : null};
    return true;
  };




  C.aliveAt = function(t, mode, h, seed){
    if(mode === 'still') return {dy:0, sx:1, sy:1, rot:0};
    var br = Math.sin(t*2.1 + (seed || 0)), o = {dy:0, sx:1 - 0.012*br, sy:1 + 0.022*br, rot:0};
    var period = mode === 'excited' ? 0.95 : 5.6, air = mode === 'excited' ? 0.5 : 0.42, ph = (t + (seed || 0)*1.7) % period, top = h*(mode === 'excited' ? 0.09 : 0.06);
    if(ph < air){ var u = ph/air; o.dy = Math.sin(u*Math.PI)*top; o.sy *= 1 + 0.05*Math.sin(u*Math.PI); o.sx *= 1 - 0.03*Math.sin(u*Math.PI); }
    else if(ph < air + 0.14){ var v = (ph - air)/0.14; o.sy *= 1 - 0.07*Math.sin(v*Math.PI); o.sx *= 1 + 0.05*Math.sin(v*Math.PI); }
    return o;
  };
  C.alive = function(c, im, x, y, w, h, o){
    c.save(); c.translate(x, y - o.dy); c.rotate(o.rot); c.scale(o.sx, o.sy); c.drawImage(im, -w/2, -h, w, h); c.restore();
  };

  C.pieceRng = function(a){
    return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
  };
  var EN = {
    gameJigsaw:'Jigsaw', jgTitle:'Jigsaw puzzles', jgSub:'{n} of {m} stars', jgFree:'Sugar shack free play', jgLocked:'Opens at level {n}', jgN:'{n} pieces', jgPieces:'pieces',
    jgTip:'Drag each piece to its place. Slide the tray to see more.', jgTurn:'Turned pieces', jgTurnSub:'Tap a piece to turn it. Coins ×1.5', jgTurnTip:'Tap a piece in the tray to turn it the right way up.', jgEdges:'The frame is done! +5', jgDone:'Puzzle complete!', jgNext:'Try {n} pieces', jgShareText:'I finished the jigsaw "{d}" in Détour!',
    dishShare:'Share', dishShareText:'{d}: a taste of Montréal from Détour!', bagBtn:'Your bag', bagTitle:'Your bag: works in every game', bagFirst:'A gift: three powers that work in every game!', bagHard:'A hard level. Take something?', bag_time:'More time', bag_hand:'Ti‑Cône’s hand', bag_start:'Head start', bagDo_time:'5 moves or 20 seconds', bagDo_hand:'He plays 3 right moves', bagDo_start:'He plays the first 6 moves', bagNoLimit:'No limit here', bagFull:'Your time is still full', bagLate:'Only before your first move', bagDone_time:'More time for you!', goldBtn:'Golden piece', goldTip:'Five good moves in a row: a golden piece! Tap it when you need it. It is free. Or keep it: two of them join and do even more.', goldPair:'Two golden pieces together!', goldPairTip:'Your two golden pieces joined! Together they help more than one after the other.', goldNot:'Not now. Keep it for a better moment.', stuckHelp:'Stuck? Here is a hint', spareBtn:'Spare bottle', newPwSpare:'New helper: a spare bottle! It adds an empty bottle to the shelf when you are short of room. The first one is free.', sySpareFree:'No move left: here is a spare bottle!', sySpareAdded:'A spare bottle joins the shelf', sySpareMax:'The shelf has no room for another bottle', bsAutoShuf:'No move left: the line shuffles itself!',
    pinBtn:'Rolling pin', mittBtn:'Oven mitt', coffeeBtn:'Coffee', bubbleBtn:'Bubble wrap', tapeBtn:'Tape', saltBtn:'Salt', bladeBtn:'Wide blade',
    plowtowBtn:'Tow truck', officerBtn:'Officer', shuffleBtn:'Shuffle', busmagnetBtn:'Magnet', slowmoBtn:'Slow motion', newPwSlowmo:'New helper: slow motion! Ten seconds where every car moves at half speed. The first one is free.',

    bkFrozen:'The dough is frozen! Tap it to thaw it', bkThawed:'Thawed!', bkRefrozen:'The dough froze again!',
    bkFloured:'Flour on that tray! Tap it to blow it off', bkNoSeeds:'Out of seeds! Tap the tray to refill it', bkRefilled:'Refilled!', bkRefill:'Refill',
    bkCrateWay:'A crate is in the way! Tap it to put it away', bkCleared:'Cleared!', bkPinDone:'Rolled!', bkMittOn:'Nothing burns for a while!', bkCoffeeOn:'Coffee for everyone!',
    coBagelThaw:'Tap the frozen dough', coBagelFlour:'Tap the flour', coBagelRefill:'Tap to refill', coBagelCrate:'Tap the crate', coBagelLogs:'Tap the logs', coBagelPhone:'Pick up the phone',
    newBkFrozen:'New: frozen dough! Tap it a few times to thaw it before you roll.',
    newBkFlour:'New: flour spills! Tap a floury tray to blow it clean.',
    newBkSeeds:'New: trays run out of seeds! Tap an empty one to refill it.',
    newSyWait:'New: every customer has a bar. Fill the jug before it runs out, or a star goes!', syLate:'Too slow!', syShuffle:'No pours left! The syrup is poured out again. It costs one star.', newDpWait:'New: every neighbour has a bar. Fill the bag before it runs out, or a star goes!',
    newBkSoft:'New: a boiled bagel does not wait for ever! Too long in the water, or in your hand, and it falls apart.', bkSoft:'Too soft!',
    newBkFire:'New: the wood fire burns down, and bagels bake slowly when it is low. Tap the logs to feed it.', newBkRack:'New: the cooling rack! Golden bagels rest on it before they go out, and it holds four. Bake ahead.', newBkPhone:'New: the telephone! Tap it while it rings for an extra order that pays more. Missing a call costs nothing.', bkFireLow:'The fire is low!', bkPhoneYes:'One order to go!', bkPhoneNo:'Missed it',
    newBkBox:'New: a box of six! One customer wants a whole box, and pays more for it.', bkBox6:'Box',
    newBkCrate:'New: delivery crates! Tap a crate twice to clear its oven spot.',
    newPwPin:'New power-up: the rolling pin rolls three rings at once. The first one is free!',
    newPwMitt:'New power-up: the oven mitt stops bagels burning for a while. The first one is free!',
    newPwCoffee:'New power-up: coffee makes every customer patient again. The first one is free!'
  };
  var FR = {
    gameJigsaw:'Casse-tête', jgTitle:'Casse-têtes', jgSub:'{n} étoiles sur {m}', jgFree:'Cabane : partie libre', jgLocked:'S’ouvre au niveau {n}', jgN:'{n} morceaux', jgPieces:'morceaux',
    jgTip:'Glisse chaque morceau à sa place. Fais défiler le plateau pour en voir plus.', jgTurn:'Morceaux tournés', jgTurnSub:'Touche un morceau pour le tourner. Pièces ×1,5', jgTurnTip:'Touche un morceau du plateau pour le remettre à l’endroit.', jgEdges:'Le contour est fait! +5', jgDone:'Casse-tête terminé!', jgNext:'Essayer {n} morceaux', jgShareText:'J’ai terminé le casse-tête « {d} » dans Détour!',
    dishShare:'Partager', dishShareText:'{d} : une saveur de Montréal dans Détour!', bagBtn:'Ton sac', bagTitle:'Ton sac : bon pour tous les jeux', bagFirst:'Un cadeau : trois pouvoirs pour tous les jeux!', bagHard:'Niveau difficile. Tu prends quelque chose?', bag_time:'Plus de temps', bag_hand:'Main de Ti‑Cône', bag_start:'Coup d’avance', bagDo_time:'5 coups ou 20 secondes', bagDo_hand:'Il joue 3 bons coups', bagDo_start:'Il joue les 6 premiers', bagNoLimit:'Pas de limite ici', bagFull:'Ton temps est encore plein', bagLate:'Avant ton premier coup', bagDone_time:'Du temps en plus!', goldBtn:'Pièce dorée', goldTip:'Cinq bons coups de suite : une pièce dorée ! Touche-la quand tu en as besoin. Elle est gratuite. Ou garde-la : deux pièces s’unissent et font encore plus.', goldPair:'Deux pièces dorées ensemble!', goldPairTip:'Tes deux pièces dorées se sont unies! Ensemble, elles aident plus que l’une après l’autre.', goldNot:'Pas maintenant. Garde-la pour un meilleur moment.', stuckHelp:'Coincé? Voici un indice', spareBtn:'Bouteille vide', newPwSpare:'Nouveau coup de pouce : une bouteille vide! Elle s’ajoute à la tablette quand tu manques de place. La première est gratuite.', sySpareFree:'Plus de coup : voici une bouteille vide!', sySpareAdded:'Une bouteille vide s’ajoute à la tablette', sySpareMax:'Il n’y a plus de place sur la tablette', bsAutoShuf:'Plus de coup : la file se mélange toute seule!',
    pinBtn:'Rouleau', mittBtn:'Mitaine', coffeeBtn:'Café', bubbleBtn:'Papier bulle', tapeBtn:'Ruban', saltBtn:'Sel', bladeBtn:'Grande lame',
    plowtowBtn:'Remorqueuse', officerBtn:'Agent', shuffleBtn:'Mélanger', busmagnetBtn:'Aimant', slowmoBtn:'Ralenti', newPwSlowmo:'Nouvelle aide : le ralenti! Dix secondes où toutes les voitures roulent deux fois moins vite. Le premier est gratuit.',
    bkFrozen:'La pâte est gelée! Touche-la pour la dégeler', bkThawed:'Dégelée!', bkRefrozen:'La pâte a encore gelé!',
    bkFloured:'De la farine sur ce plateau! Touche-le pour souffler', bkNoSeeds:'Plus de graines! Touche le plateau pour le remplir', bkRefilled:'Rempli!', bkRefill:'Remplir',
    bkCrateWay:'Une caisse bloque le four! Touche-la pour la ranger', bkCleared:'Rangée!', bkPinDone:'Roulés!', bkMittOn:'Rien ne brûle pendant un moment!', bkCoffeeOn:'Café pour tout le monde!',
    coBagelThaw:'Touche la pâte gelée', coBagelFlour:'Touche la farine', coBagelRefill:'Touche pour remplir', coBagelCrate:'Touche la caisse', coBagelLogs:'Touche les bûches', coBagelPhone:'Décroche le téléphone',
    newBkFrozen:'Nouveau : la pâte gelée! Touche-la quelques fois pour la dégeler avant de rouler.',
    newBkFlour:'Nouveau : la farine renversée! Touche un plateau enfariné pour le nettoyer.',
    newBkSeeds:'Nouveau : les plateaux manquent de graines! Touche un plateau vide pour le remplir.',
    newSyWait:'Nouveau : chaque client a une barre. Remplis sa cruche avant qu’elle se vide, sinon une étoile part!', syLate:'Trop lent!', syShuffle:'Plus rien à verser! Le sirop est reversé dans les bouteilles. Ça coûte une étoile.', newDpWait:'Nouveau\u00a0: chaque voisin a une barre. Remplis son sac avant qu’elle se vide, sinon une étoile part!',
    newBkSoft:'Nouveau : un bagel bouilli n’attend pas toujours! Trop longtemps dans l’eau ou dans ta main, il se défait.', bkSoft:'Trop mou!',
    newBkFire:'Nouveau : le feu de bois baisse, et les bagels cuisent lentement quand il est bas. Touche les bûches pour le nourrir.', newBkRack:'Nouveau : la grille! Les bagels dorés y refroidissent avant de partir, et elle en tient quatre. Prends de l’avance.', newBkPhone:'Nouveau : le téléphone! Touche-le pendant qu’il sonne pour une commande de plus, mieux payée. Un appel manqué ne coûte rien.', bkFireLow:'Le feu baisse!', bkPhoneYes:'Une commande à emporter!', bkPhoneNo:'Appel manqué',
    newBkBox:'Nouveau : une boîte de six! Un client veut une boîte complète, et il paie plus cher.', bkBox6:'Boîte',
    newBkCrate:'Nouveau : les caisses de livraison! Touche une caisse deux fois pour libérer le four.',
    newPwPin:'Nouveau bonus : le rouleau roule trois anneaux d’un coup. Le premier est gratuit!',
    newPwMitt:'Nouveau bonus : la mitaine empêche les bagels de brûler un moment. La première est gratuite!',
    newPwCoffee:'Nouveau bonus : le café redonne de la patience à tous les clients. Le premier est gratuit!'
  };
  C.addStrings = function(en, fr){ Object.keys(en).forEach(function(k){ C.STR.en[k] = en[k]; }); Object.keys(fr).forEach(function(k){ C.STR.fr[k] = fr[k]; }); };
  C.addStrings(EN, FR);

  C.addStrings({gameDog:'Dog run', dgRun:'to the ribbon', dgLostT:'Ouch, too many bumps!', dgLostS:'{m} of {g} m. Jump over things, duck under pigeons.',
    statsRow:'Share play stats', stAskT:'Help us make it better?', stAskQ:'May the game send us which levels you win or lose, with a random number and never your name? You can change this in Settings.', stAskY:'Yes', stAskN:'No', statsSub:'Without your name: which levels are hard, so we can make them better', forgetRow:'Delete my play data', forgetSub:'Removes everything sent under your code: {c}', forgetSure:'Tap again to delete it', forgetDone:'Deleted. Thank you for playing!', forgetNo:'No connection. Try again later.', dgHome:'Home!', dgTapStart:'Tap to run', dgOuch:'Ouch!', dgTapJump:'Tap to jump', dgSwipeDuck:'Swipe down to duck', dgRunOver:'What a run!', dgDist:'{m} m', dgBest:'Your best: {b} m', dgRecord:'New record!',
    htDog:'Tap to jump over hydrants, bins and bikes; hold for a higher jump. Swipe down to duck under pigeons. Grab the bones!'},
   {gameDog:'Course du chien', dgRun:'jusqu’au ruban', dgLostT:'Aïe, trop de bosses!', dgLostS:'{m} m sur {g}. Saute par-dessus les obstacles, baisse-toi sous les pigeons.',
    statsRow:'Partager les stats de jeu', stAskT:'Tu nous aides à l’améliorer?', stAskQ:'Le jeu peut-il nous envoyer les niveaux que tu gagnes ou perds, avec un numéro au hasard et jamais ton nom? Tu peux changer d’avis dans les réglages.', stAskY:'Oui', stAskN:'Non', statsSub:'Sans ton nom : quels niveaux sont difficiles, pour les améliorer', forgetRow:'Effacer mes données de jeu', forgetSub:'Supprime tout ce qui a été envoyé sous ton code : {c}', forgetSure:'Touche encore pour effacer', forgetDone:'Effacé. Merci de jouer!', forgetNo:'Pas de connexion. Réessaie plus tard.', dgHome:'Arrivé!', dgTapStart:'Touche pour courir', dgOuch:'Aïe!', dgTapJump:'Touche pour sauter', dgSwipeDuck:'Glisse vers le bas pour te baisser', dgRunOver:'Belle course!', dgDist:'{m} m', dgBest:'Ton record : {b} m', dgRecord:'Nouveau record!',
    htDog:'Touche pour sauter par-dessus les bornes-fontaines, les poubelles et les vélos; garde le doigt pour sauter plus haut. Glisse vers le bas pour passer sous les pigeons. Attrape les os!'});
})();
(function(){
  var C = window.Core;
  C.addStrings({
    mvDoorsTag:'By doors', mvFragileTag:'Fragile', mvLockedTag:'Locked',
    jarNew:'30 stars bring Ti-Cône’s hand for your bag. They rebuild the city too!', jarNext:'to Ti-Cône’s hand', jarFull:'Ti-Cône’s hand is in your bag!', jarUsed:'Your stars paid! Free helpers left: {n}',
    limNewM:'New: only so many moves! The number at the top shows how many are left.', limNewT:'New: a clock! Finish before it runs out. It starts with your first touch.',
    newMvTet:'New: crates in odd shapes! Tap one to turn it, and think before you load. Everything fits.', newLd_pets:'New: a pet shop truck! Toys, bowls and a very talkative parrot.', newLd_beach:'New: a beach truck! Summer in a few boxes.', newLd_candy:'New: a candy truck! Hands off until it is loaded.', ld_winter:'Winter gear', newLd_winter:'New: a winter truck! Mittens, skates and a box of fresh snowballs.', ld_pets:'Pet shop', ld_beach:'Beach', ld_candy:'Candy',
    newLd_dairy:'New: a dairy truck! Milk, butter and cheese, fresh this morning.', newLd_flower:'New: a flower truck! Handle it gently.', newLd_tool:'New: a tool truck! Everything for the workshop.', newLd_camp:'New: a camping truck! The lake is waiting.', newLd_fish:'New: a fish truck! Quick, it has to stay cold.', ld_dairy:'Dairy', ld_flower:'Flowers', ld_tool:'Tools', ld_camp:'Camping', ld_fish:'Fish',
    newLd_fruit:'New: a fruit truck! Load every crate for the market.', newLd_veg:'New: a vegetable truck! Straight from the farm.', newLd_parcel:'New: a parcel truck! Everybody is waiting for something.', newLd_bakery:'New: a bakery truck! It still smells of warm bread.', newLd_garden:'New: a garden truck! Flowers for a whole street.', newLd_sport:'New: a sports truck! The team is waiting.', newLd_toy:'New: a toy truck! Pack it well, somebody is counting the days.', newLd_fest:'New: a festival truck! The show starts tonight.', newLd_road:'New: a road works truck! Of course. This is Montréal.', newLd_sugar:'New: a sugar shack truck! Do not spill the syrup.',
    ld_fruit:'Fruit', ld_veg:'Vegetables', ld_parcel:'Parcels', ld_bakery:'Bakery', ld_garden:'Garden', ld_sport:'Sports', ld_toy:'Toys', ld_fest:'Festival', ld_road:'Road works', ld_sugar:'Sugar shack', mvFragile2:'Fragile! Not next to the heavy things',
    mvPlant:'Plants ride by the doors, for the air', mvFragile:'Fragile! Not next to the fridge or the stove',
    mvCat:'A cat is napping there! Tap it to shoo it', mvCatGone:'Shoo!', mvCatHop:'It jumped somewhere else!',
    mvLocked:'Locked! Its key is under something at the curb', mvKeyFound:'Unlocked!', mvWrapped:'Wrapped! Fragile boxes can go anywhere', mvTaped:'Taped in place!',
    coMoveCat:'Tap the cat', coMoveKey:'Tap the key',
    newMvPlant:'New: plants! They ride by the doors, like the fridge.',
    newMvFragile:'New: fragile boxes! Keep them away from the fridge and the stove.',
    newMvCat:'New: a sleepy cat! Tap it a couple of times to shoo it out of the truck.',
    newMvTrunk:'New: a locked trunk! Its key is hidden under another piece at the curb.',
    newPwBubble:'New power-up: bubble wrap lets fragile boxes go anywhere. The first one is free!',
    newPwTape:'New power-up: tape packs one piece in its right spot. The first one is free!'
  }, {
    mvDoorsTag:'Aux portes', mvFragileTag:'Fragile', mvLockedTag:'Verrouillé',
    mvPlant:'Les plantes voyagent près des portes, pour l’air', mvFragile:'Fragile! Pas à côté du frigo ni de la cuisinière',
    mvCat:'Un chat fait la sieste là! Touche-le pour le chasser', mvCatGone:'Ouste!', mvCatHop:'Il a sauté ailleurs!',
    mvLocked:'Verrouillé! Sa clé est sous un objet sur le trottoir', mvKeyFound:'Déverrouillé!', mvWrapped:'Emballé! Les boîtes fragiles vont partout', mvTaped:'Fixé au ruban!',
    coMoveCat:'Touche le chat', coMoveKey:'Touche la clé',
    jarNew:'30 étoiles mettent une main de Ti-Cône dans ton sac. Elles rebâtissent aussi la ville!', jarNext:'avant une main de Ti-Cône', jarFull:'Une main de Ti-Cône est dans ton sac!', jarUsed:'Tes étoiles ont payé! Aides gratuites restantes : {n}',
    limNewM:'Nouveau : un nombre de coups! Le chiffre en haut montre ce qu’il te reste.', limNewT:'Nouveau : un chrono! Termine avant la fin. Il part à ta première touche.',
    newMvTet:'Nouveau : des caisses aux formes bizarres! Touche-les pour les tourner et réfléchis avant de charger. Tout entre.', newLd_pets:'Nouveau : un camion d’animalerie! Des jouets, des bols et un perroquet bavard.', newLd_beach:'Nouveau : un camion de plage! L’été en quelques boîtes.', newLd_candy:'Nouveau : un camion de bonbons! Pas touche avant la fin.', ld_winter:'Affaires d’hiver', newLd_winter:'Nouveau : un camion d’hiver! Des mitaines, des patins et une boîte de balles de neige.', ld_pets:'Animalerie', ld_beach:'Plage', ld_candy:'Bonbons',
    newLd_dairy:'Nouveau : un camion de laiterie! Du lait, du beurre et du fromage de ce matin.', newLd_flower:'Nouveau : un camion de fleurs! Tout doucement.', newLd_tool:'Nouveau : un camion d’outils! Tout pour l’atelier.', newLd_camp:'Nouveau : un camion de camping! Le lac nous attend.', newLd_fish:'Nouveau : un camion de poisson! Vite, il doit rester au froid.', ld_dairy:'Laiterie', ld_flower:'Fleurs', ld_tool:'Outils', ld_camp:'Camping', ld_fish:'Poisson',
    newLd_fruit:'Nouveau : un camion de fruits! Charge toutes les caisses pour le marché.', newLd_veg:'Nouveau : un camion de légumes! Tout droit de la ferme.', newLd_parcel:'Nouveau : un camion de colis! Tout le monde attend quelque chose.', newLd_bakery:'Nouveau : un camion de boulangerie! Ça sent encore le pain chaud.', newLd_garden:'Nouveau : un camion de jardin! Des fleurs pour toute une rue.', newLd_sport:'Nouveau : un camion de sport! L’équipe attend.', newLd_toy:'Nouveau : un camion de jouets! Range bien, quelqu’un compte les jours.', newLd_fest:'Nouveau : un camion de festival! Le spectacle commence ce soir.', newLd_road:'Nouveau : un camion de chantier! Évidemment. On est à Montréal.', newLd_sugar:'Nouveau : un camion d’érablière! Ne renverse pas le sirop.',
    ld_fruit:'Fruits', ld_veg:'Légumes', ld_parcel:'Colis', ld_bakery:'Boulangerie', ld_garden:'Jardin', ld_sport:'Sports', ld_toy:'Jouets', ld_fest:'Festival', ld_road:'Chantier', ld_sugar:'Érablière', mvFragile2:'Fragile! Pas à côté des objets lourds',
    newMvPlant:'Nouveau : les plantes! Elles voyagent près des portes, comme le frigo.',
    newMvFragile:'Nouveau : les boîtes fragiles! Garde-les loin du frigo et de la cuisinière.',
    newMvCat:'Nouveau : un chat endormi! Touche-le deux fois pour le sortir du camion.',
    newMvTrunk:'Nouveau : un coffre verrouillé! Sa clé est cachée sous un autre objet sur le trottoir.',
    newPwBubble:'Nouveau bonus : le papier bulle laisse les boîtes fragiles aller partout. Le premier est gratuit!',
    newPwTape:'Nouveau bonus : le ruban place un objet au bon endroit. Le premier est gratuit!'
  });
})();
(function(){
  window.Core.addStrings({
    plDeep:'Deep snow!', plIceGone:'Ice gone!', plSalted:'Salted! The ice melts', plWide:'Wide blade ready: swipe!', plTowed:'Towed away!',
    newPlHydrant:'New: fire hydrants! The plow stops when it reaches one.',
    newPlIce:'New: icy patches! They need two passes of the plow.',
    newPlSnowman:'New: a snowman! The plow stops in front of it, so plan around it.',
    newPlDrift:'New: deep drifts! The plow gets stuck in one until it is cleared.',
    newPlTunnel:'New: a tunnel! Drive in at one end and come out at the other, still going the same way.', newPlRail:'New: a level crossing! It is open for one move and shut for the next. Watch the red lights.', plTrain:'Wait for the train!',
    plOneWay:'One way!', plRunUp:'Take a run-up!', plHome:'All clear! Back to the depot.',
    newPlOneway:'New: one-way streets! The plow can only go the way the arrow points.',
    newPlRound:'New: a roundabout! The plow turns right there and keeps going.',
    newPlPacked:'New: packed snow! The plow needs a run-up of two squares to break through.',
    newPlSalt:'New: a salt box! Drive over it and all the ice, deep drifts and packed snow turn to plain snow.',
    newPlFuel:'New: a fuel tank! Every move uses one. Drive over the red can to fill up before it runs dry.',
    plFuelUp:'Fuel +{n}', plSaltBox:'Salted!', plDry:'Out of fuel', plDrySub:'The tank is empty. Undo a move, or start again and reach the red can sooner.',
    newPlDepot:'New: the depot! Clear every street, then park the plow there.',
    newPlBuried:'New: snowed-in cars! They block the street. The tow truck can pull one out.',
    newPwSalt:'New power-up: salt melts every icy patch and deep drift. The first one is free!',
    newPwBlade:'New power-up: the wide blade clears the squares on both sides of your next run. The first one is free!'
  }, {
    plDeep:'Neige profonde!', plIceGone:'Plus de glace!', plSalted:'Salé! La glace fond', plWide:'Grande lame prête : glisse!', plTowed:'Remorqué!',
    newPlHydrant:'Nouveau : les bornes-fontaines! La déneigeuse s’arrête devant.',
    newPlIce:'Nouveau : les plaques de glace! Il faut y passer deux fois.',
    newPlSnowman:'Nouveau : un bonhomme de neige! La déneigeuse s’arrête devant lui.',
    newPlDrift:'Nouveau : la neige profonde! La déneigeuse s’y enfonce et s’arrête.',
    newPlTunnel:'Nouveau : un tunnel! On entre d’un côté et on ressort de l’autre, dans la même direction.', newPlRail:'Nouveau : un passage à niveau! Ouvert pour un coup, fermé pour le suivant. Surveille les feux rouges.', plTrain:'Le train passe!',
    plOneWay:'Sens unique!', plRunUp:'Prends de l’élan!', plHome:'Tout est déneigé! Retour au garage.',
    newPlOneway:'Nouveau : les sens uniques! La déneigeuse ne passe que dans le sens de la flèche.',
    newPlRound:'Nouveau : un rond-point! La déneigeuse y tourne à droite et continue.',
    newPlPacked:'Nouveau : la neige durcie! Il faut deux cases d’élan pour passer au travers.',
    newPlSalt:'Nouveau : un bac à sel! Passe dessus et toute la glace, la neige profonde et la neige tapée deviennent de la neige ordinaire.',
    newPlFuel:'Nouveau : un réservoir d’essence! Chaque coup en utilise un. Passe sur le bidon rouge avant la panne sèche.',
    plFuelUp:'Essence +{n}', plSaltBox:'Du sel!', plDry:'Panne sèche', plDrySub:'Le réservoir est vide. Annule un coup, ou recommence et atteins le bidon rouge plus tôt.',
    newPlDepot:'Nouveau : le garage! Déneige toutes les rues, puis stationne la déneigeuse au garage.',
    newPlBuried:'Nouveau : des autos enneigées! Elles bloquent la rue. La remorqueuse peut en sortir une.',
    newPwSalt:'Nouveau bonus : le sel fait fondre la glace et la neige profonde. Le premier est gratuit!',
    newPwBlade:'Nouveau bonus : la grande lame déneige les cases des deux côtés au prochain coup. La première est gratuite!'
  });
})();
(function(){
  window.Core.addStrings({
    bsAwake:'Awake!', bsUnlocked:'Unlocked!', bsAsleep:'The driver is asleep! A vehicle leaving beside it wakes them up',
    bsLocked:'Locked! The vehicle with the key has to leave first', bsIceTap:'Ice! Only a bus, on its chains, can drive over it',
    bsBarTap:'A barrier. The officer can clear it', bsOfficer:'The officer clears the way!', bsShuffled:'The line is sorted!', bsMagnet:'Everyone for that vehicle, come forward!',
    newMtRiver:'New: the river! No line can cross it, so go around. Fill every other square.',
    newBsCones:'New: a cone in the lot! Nothing drives over it. Find another way out.',
    newSgFrozen:'New: a frozen sign! Tap it once to crack the ice, and once more to lift it.',
    newMtBlock:'New: city blocks! No line can pass under a park, the old town or the water. Fill every other square.',
    newMtTunnel:'New: a tunnel! The line goes in at one mouth and comes out at the other.', newMtBridge:'New: bridges! A line crosses a bridge straight, never turning on it.',
    newMtWork:'New: a work site! It is closed until the number of lines on its badge are finished. Then it must be filled too.',
    newMtTransfer:'New: transfers! The two squares joined by the rings must belong to two different lines.',
    newMtCount:'New: a counted line! It must cover exactly as many squares as its badge says, stations included.',
    newMtWall:'New: walls! No line can pass through a wall. Go around it.',
    newMtBend:'New: bends! A line must turn on this square, never go straight.',
    newMtNight:'New: a night line! Its stations sleep until every other line is finished. Leave room for it.',
    sgShortTip:'New: a short pole! It holds only two signs, and no set can be finished there.', sgShortSaid:'This short pole holds only two signs',
    sgOutTip:'New: a pole on a trailer! It is leaving. Take its signs off; none can go on.', sgOutSaid:'This pole is leaving: signs only come off',
    sgGateTip:'New: a barrier! That pole stays closed until the four signs shown on it are together.', sgGateSaid:'Closed! First put together the four signs shown here', sgGateOpen:'The barrier is up!',
    rkSnowTip:'New: snow in the tray! One place is full of snow until enough crates are carried off.',
    rkNumTip:'New: numbered bolts! Take them out in order: 1, 2, 3.', rkNumTap:'Number {n} comes out first',
    rkKeyTip:'New: padlocks! The key is lost under the boards. Find it to open them.', rkKeyTap:'Locked! The key is under the boards', rkKeyGot:'The key! The padlocks are open.',
    newBsTow:'New: a tow truck! It carries nobody and needs no stop, so send it off whenever its way is clear.',
    newBsSnow:'New: snow on the roof! You see the colour once a vehicle beside it leaves.', newBsMeter:'New: a parking meter! That vehicle can leave when its number is down to zero. Every vehicle that leaves counts.', newBsRain:'New: rain! You see the colour of the people under umbrellas only when they reach the front.', bsMeterWait:'Its parking time is not up yet. Send out others first', bsMeterOk:'Time’s up!',
      newBsGarage:'New: a garage! Tap it to send out the next vehicle. Its roof shows the colour, and how many are inside.',
    bsTowOff:'Off it goes!', bsTowOwn:'The tow truck drives by itself: turn off Tow, then tap it', bsGarEmpty:'The garage is empty', bsGarBlocked:'Something is in front of the garage door',
    newBsTurn:'New: turntables! A vehicle that drives onto one turns right, the way its arrows go.',
    newBsGate:'New: a gate! It stays down until the number of vehicles on its sign have driven away full.',
    newBsHurry:'New: a driver in a hurry! Send that vehicle out while its hourglass still shows a number, and earn bonus coins.',
    bsTurnTap:'A turntable: a vehicle turns right on it', bsGateTap:'The gate lifts when 1 more vehicle has driven away full', bsGateTap2:'The gate lifts when {n} more vehicles have driven away full',
    bsGateOpen:'Gate open!', bsHurryOk:'On time!', bsHurryLate:'Too late',
    newBsIce:'New: icy patches! Only a bus, on its chains, can drive over the ice.',
    newBsSleep:'New: sleepy drivers! One wakes up when a vehicle beside it leaves.',
    newBsLock:'New: a locked vehicle! The one with the key on its roof has to leave first.',
    newBsBars:'New: barriers! They stay put, unless the officer clears them.',
    newPwShuffle:'New power-up: shuffle sorts the line so the people who fit your vehicles step up. The first one is free!',
    newPwOfficer:'New power-up: the officer clears every barrier and wakes every driver. The first one is free!',
    newPwMagnet:'New power-up: the magnet brings everyone for one vehicle to the front at once. The first one is free!'
  }, {
    bsAwake:'Réveillé!', bsUnlocked:'Déverrouillé!', bsAsleep:'Le chauffeur dort! Il se réveille quand un véhicule à côté part',
    bsLocked:'Verrouillé! Le véhicule qui a la clé doit partir d’abord', bsIceTap:'De la glace! Seul un autobus, avec ses chaînes, y passe',
    bsBarTap:'Une barrière. L’agent peut la retirer', bsOfficer:'L’agent dégage la voie!', bsShuffled:'La file est triée!', bsMagnet:'Tout le monde pour ce véhicule, avancez!',
    newMtRiver:'Nouveau : la rivière! Aucune ligne ne la traverse, alors fais le tour. Remplis toutes les autres cases.',
    newBsCones:'Nouveau : un cône dans le stationnement! Personne ne passe dessus. Trouve une autre sortie.',
    newSgFrozen:'Nouveau : un panneau gelé! Touche-le une fois pour casser la glace, et encore une fois pour le soulever.',
    newMtBlock:'Nouveau : les îlots! Aucune ligne ne passe sous un parc, le Vieux-Montréal ou l’eau. Remplis toutes les autres cases.',
    newMtTunnel:'Nouveau : un tunnel! La ligne entre par une bouche et ressort par l’autre.', newMtBridge:'Nouveau : les ponts! Une ligne traverse un pont tout droit, sans jamais y tourner.',
    newMtWork:'Nouveau : un chantier! Il reste fermé tant que le nombre de lignes sur sa pastille n’est pas terminé. Ensuite, il faut le remplir aussi.',
    newMtTransfer:'Nouveau : les correspondances! Les deux cases reliées par les anneaux doivent appartenir à deux lignes différentes.',
    newMtCount:'Nouveau : une ligne comptée! Elle doit couvrir exactement le nombre de cases sur sa pastille, stations comprises.',
    newMtWall:'Nouveau : les murs! Aucune ligne ne traverse un mur. Fais le tour.',
    newMtBend:'Nouveau : les virages! La ligne doit tourner sur cette case, jamais aller tout droit.',
    newMtNight:'Nouveau : une ligne de nuit! Ses stations dorment tant que toutes les autres lignes ne sont pas terminées. Garde-lui de la place.',
    sgShortTip:'Nouveau : un poteau court! Il ne porte que deux panneaux, et aucune série ne peut y être terminée.', sgShortSaid:'Ce poteau court ne porte que deux panneaux',
    sgOutTip:'Nouveau : un poteau sur une remorque! Il s’en va. Enlève ses panneaux; on ne peut pas en ajouter.', sgOutSaid:'Ce poteau s’en va : on peut seulement enlever des panneaux',
    sgGateTip:'Nouveau : une barrière! Ce poteau reste fermé tant que les quatre panneaux montrés ne sont pas réunis.', sgGateSaid:'Fermé! Réunis d’abord les quatre panneaux montrés ici', sgGateOpen:'La barrière est levée!',
    rkSnowTip:'Nouveau : de la neige dans le plateau! Une place reste enneigée tant qu’assez de caisses ne sont pas parties.',
    rkNumTip:'Nouveau : des boulons numérotés! Enlève-les dans l’ordre : 1, 2, 3.', rkNumTap:'Le numéro {n} sort en premier',
    rkKeyTip:'Nouveau : des cadenas! La clé est perdue sous les planches. Trouve-la pour les ouvrir.', rkKeyTap:'Verrouillé! La clé est sous les planches', rkKeyGot:'La clé! Les cadenas sont ouverts.',
    newBsTow:'Nouveau : une dépanneuse! Elle ne prend personne et n’a pas besoin d’arrêt : fais-la partir dès que sa voie est libre.',
    newBsSnow:'Nouveau : de la neige sur le toit! La couleur apparaît quand un véhicule à côté part.', newBsMeter:'Nouveau : un parcomètre! Ce véhicule peut partir quand son chiffre tombe à zéro. Chaque départ compte.', newBsRain:'Nouveau : la pluie! On voit la couleur des gens sous un parapluie seulement quand ils arrivent devant.', bsMeterWait:'Son temps de stationnement n’est pas fini. Fais d’abord partir les autres', bsMeterOk:'C’est l’heure!',
      newBsGarage:'Nouveau : un garage! Touche-le pour faire sortir le prochain véhicule. Son toit montre la couleur et combien il en reste.',
    bsTowOff:'Et la voilà partie!', bsTowOwn:'La dépanneuse roule toute seule : désactive Remorquer, puis touche-la', bsGarEmpty:'Le garage est vide', bsGarBlocked:'Quelque chose bloque la porte du garage',
    newBsTurn:'Nouveau : les plaques tournantes! Un véhicule qui roule dessus tourne à droite, dans le sens des flèches.',
    newBsGate:'Nouveau : une barrière levante! Elle reste baissée tant que le nombre de véhicules sur son panneau n’est pas parti plein.',
    newBsHurry:'Nouveau : un conducteur pressé! Fais sortir ce véhicule pendant que son sablier affiche encore un chiffre, et gagne des pièces en prime.',
    bsTurnTap:'Une plaque tournante : un véhicule y tourne à droite', bsGateTap:'La barrière se lève quand 1 autre véhicule sera parti plein', bsGateTap2:'La barrière se lève quand {n} autres véhicules seront partis pleins',
    bsGateOpen:'Barrière levée!', bsHurryOk:'À temps!', bsHurryLate:'Trop tard',
    newBsIce:'Nouveau : les plaques de glace! Seul un autobus, avec ses chaînes, peut y passer.',
    newBsSleep:'Nouveau : les chauffeurs endormis! Un chauffeur se réveille quand un véhicule à côté part.',
    newBsLock:'Nouveau : un véhicule verrouillé! Celui qui porte la clé doit partir d’abord.',
    newBsBars:'Nouveau : les barrières! Elles restent en place, sauf si l’agent les retire.',
    newPwShuffle:'Nouveau bonus : mélanger trie la file pour que les bons passagers avancent. Le premier est gratuit!',
    newPwOfficer:'Nouveau bonus : l’agent retire les barrières et réveille les chauffeurs. Le premier est gratuit!',
    newPwMagnet:'Nouveau bonus : l’aimant fait avancer tous les passagers d’un véhicule d’un coup. Le premier est gratuit!'
  });
})();
(function(){

  window.Core.addStrings({ newDp_bagelbag:'New on the shelf: a bag of bagels!', newDp_carrots:'New on the shelf: a bunch of carrots!', newDp_chips:'New on the shelf: a bag of chips!', newDp_firewood:'New on the shelf: firewood!', newDp_maplecandy:'New on the shelf: maple candy!',
      newDp_meatpie:'New on the shelf: a tourtière!', newDp_shovel:'New on the shelf: a snow shovel!', newDp_sprucebeer:'New on the shelf: spruce beer!', newDp_sugarpie:'New on the shelf: a sugar pie!' },
    { newDp_bagelbag:'Nouveau sur les tablettes : un sac de bagels!', newDp_carrots:'Nouveau sur les tablettes : une botte de carottes!', newDp_chips:'Nouveau sur les tablettes : un sac de croustilles!', newDp_firewood:'Nouveau sur les tablettes : du bois de chauffage!', newDp_maplecandy:'Nouveau sur les tablettes : des bonbons à l’érable!',
      newDp_meatpie:'Nouveau sur les tablettes : une tourtière!', newDp_shovel:'Nouveau sur les tablettes : une pelle à neige!', newDp_sprucebeer:'Nouveau sur les tablettes : de la bière d’épinette!', newDp_sugarpie:'Nouveau sur les tablettes : une tarte au sucre!' });
})();
(function(){
  window.Core.addStrings({ newDp_poutine:'New on the shelf: a poutine!', newDp_curds:'New on the shelf: cheese curds!', newDp_syruptin:'New on the shelf: a tin of maple syrup!', newDp_hockeytape:'New on the shelf: hockey tape!', newDp_milkbag:'New on the shelf: a bag of milk!', newDp_cards:'New on the shelf: a deck of cards!', newDp_pickles:'New on the shelf: a jar of pickles!', newDp_toycar:'New on the shelf: a toy car!', newDp_honey:'New on the shelf: a pot of honey!', newDp_sponge:'New on the shelf: a sponge!', newDp_cake:'New on the shelf: a slice of birthday cake!', newDp_dogbone:'New on the shelf: a dog treat!', newDp_cocoa:'New on the shelf: hot chocolate!', newDp_toothpaste:'New on the shelf: toothpaste!', newDp_lemonade:'New on the shelf: lemonade!', newDp_candle:'New on the shelf: a candle!', newDp_icebag:'New on the shelf: a bag of ice!', newDp_sunglasses:'New on the shelf: sunglasses!' },
  { newDp_poutine:'Nouveau sur les tablettes : une poutine!', newDp_curds:'Nouveau sur les tablettes : du fromage en grains!', newDp_syruptin:'Nouveau sur les tablettes : une canne de sirop d’érable!', newDp_hockeytape:'Nouveau sur les tablettes : du ruban de hockey!', newDp_milkbag:'Nouveau sur les tablettes : un sac de lait!', newDp_cards:'Nouveau sur les tablettes : un jeu de cartes!', newDp_pickles:'Nouveau sur les tablettes : un pot de cornichons!', newDp_toycar:'Nouveau sur les tablettes : une petite auto!', newDp_honey:'Nouveau sur les tablettes : un pot de miel!', newDp_sponge:'Nouveau sur les tablettes : une éponge!', newDp_cake:'Nouveau sur les tablettes : une part de gâteau de fête!', newDp_dogbone:'Nouveau sur les tablettes : une gâterie pour chien!', newDp_cocoa:'Nouveau sur les tablettes : du chocolat chaud!', newDp_toothpaste:'Nouveau sur les tablettes : du dentifrice!', newDp_lemonade:'Nouveau sur les tablettes : de la limonade!', newDp_candle:'Nouveau sur les tablettes : une chandelle!', newDp_icebag:'Nouveau sur les tablettes : un sac de glace!', newDp_sunglasses:'Nouveau sur les tablettes : des lunettes de soleil!' });
})();
(function(){
  window.Core.addStrings({
    newMvF_piano:'New at the curb: a piano! It takes two spaces.', newMvF_hockey:'New: a hockey bag, stick included! Two spaces.',
    newMvF_crib:'New: a baby crib! Two spaces.', newMvF_aquarium:'New: a fish tank! The fish are moving too. Two spaces.',
    newMvF_guitar:'New: a guitar case! Turn it to make it fit. Two spaces.', newMvF_xmasbox:'New: the Christmas tree box! Two spaces.',
    newMvF_bbq:'New: a barbecue! One space.', newMvF_laundry:'New: a laundry basket! One space.', newMvF_officechair:'New: an office chair on wheels! One space.',
    newMvF_mirror:'New: a big mirror! Two spaces.', newMvF_tvstand:'New: a TV stand! Two spaces.', newMvF_microwave:'New: a microwave! One space.',
    newMvF_bench:'New: a dining bench! Two spaces.', newMvF_toolbox:'New: a toolbox! One space.', newMvF_cattree:'New: a cat tree, cat included! One space.',
    newMvF_nightstand:'New: a nightstand with its lamp! One space.', newMvF_stroller:'New: a baby stroller! Two spaces.',
    newMvF_coatrack:'New: a coat rack! One space.', newMvF_boxstack:'New: a stack of boxes! One space.', newMvF_foldmattress:'New: a folded mattress! Two spaces.',
    newMvWell:'New: wheel wells! Nothing can sit on those humps in the truck floor, so pack around them.', newMvF_canoe:'New: a canoe! Three spaces in a row.', newMvF_tyres:'New: the winter tires! One space.', newMvF_foosball:'New: a foosball table! Four spaces, two by two.', newMvF_toboggan:'New: a wooden toboggan! Three spaces in a row.', newMvF_drums:'New: a drum kit! Four spaces, two by two.',
    newMvF_ladder:'New: a stepladder! Three spaces in a row.', newMvF_snowblower:'New: a snowblower! Two spaces.', newMvF_clock:'New: a grandfather clock! Three spaces in a row.', newMvF_aircon:'New: an air conditioner! One space.', newMvF_ironing:'New: an ironing board! Long and thin: three spaces in a row.'
  }, {
    newMvF_piano:'Nouveau sur le trottoir : un piano! Il prend deux cases.', newMvF_hockey:'Nouveau : un sac de hockey, bâton compris! Deux cases.',
    newMvF_crib:'Nouveau : un lit de bébé! Deux cases.', newMvF_aquarium:'Nouveau : un aquarium! Les poissons déménagent aussi. Deux cases.',
    newMvF_guitar:'Nouveau : un étui de guitare! Tourne-le pour qu’il entre. Deux cases.', newMvF_xmasbox:'Nouveau : la boîte du sapin de Noël! Deux cases.',
    newMvF_bbq:'Nouveau : un barbecue! Une case.', newMvF_laundry:'Nouveau : un panier à linge! Une case.', newMvF_officechair:'Nouveau : une chaise de bureau à roulettes! Une case.',
    newMvF_mirror:'Nouveau : un grand miroir! Deux cases.', newMvF_tvstand:'Nouveau : un meuble télé! Deux cases.', newMvF_microwave:'Nouveau : un micro-ondes! Une case.',
    newMvF_bench:'Nouveau : un banc de cuisine! Deux cases.', newMvF_toolbox:'Nouveau : un coffre à outils! Une case.', newMvF_cattree:'Nouveau : un arbre à chat, chat compris! Une case.',
    newMvF_nightstand:'Nouveau : une table de chevet et sa lampe! Une case.', newMvF_stroller:'Nouveau : une poussette! Deux cases.',
    newMvF_coatrack:'Nouveau : un portemanteau! Une case.', newMvF_boxstack:'Nouveau : une pile de boîtes! Une case.', newMvF_foldmattress:'Nouveau : un matelas plié! Deux cases.',
    newMvWell:'Nouveau : les passages de roue! Rien ne tient sur ces bosses du plancher, alors range autour.', newMvF_canoe:'Nouveau : un canot! Trois cases en ligne.', newMvF_tyres:'Nouveau : les pneus d’hiver! Une case.', newMvF_foosball:'Nouveau : une table de baby-foot! Quatre cases, deux par deux.', newMvF_toboggan:'Nouveau : une traîne sauvage en bois! Trois cases en ligne.', newMvF_drums:'Nouveau : une batterie! Quatre cases, deux par deux.',
    newMvF_ladder:'Nouveau : un escabeau! Trois cases en ligne.', newMvF_snowblower:'Nouveau : une souffleuse! Deux cases.', newMvF_clock:'Nouveau : une horloge grand-père! Trois cases en ligne.', newMvF_aircon:'Nouveau : un climatiseur! Une case.', newMvF_ironing:'Nouveau : une planche à repasser! Longue et mince : trois cases en ligne.'
  });
})();
(function(){
  window.Core.addStrings({
    unlockAt:'Level {n}', lockedToast:'This opens at level {n}. Keep going!',
    unl_goals:'New: Goals! Finish them for coins and gifts.', unl_restore:'New: Restore Montréal! Spend your stars to rebuild the city.',
    unl_daily:'New: the Daily tour! Three short levels every day.', unl_event:'New: the 3-Star Week! Win stars for a big prize.',
    unl_run:'New: the Syrup run! Play as long as you like.'
  }, {
    unlockAt:'Niveau {n}', lockedToast:'Ceci s’ouvre au niveau {n}. Continue!',
    unl_goals:'Nouveau : les Objectifs! Termine-les pour des pièces et des cadeaux.', unl_restore:'Nouveau : Rénover Montréal! Dépense tes étoiles pour reconstruire la ville.',
    unl_daily:'Nouveau : la Tournée du jour! Trois petits niveaux chaque jour.', unl_event:'Nouveau : la Semaine 3 étoiles! Gagne des étoiles pour un gros prix.',
    unl_run:'Nouveau : la Course au sirop! Joue aussi longtemps que tu veux.'
  });
})();

(function(){
  window.Core.addStrings({
    trNoStop_bike:'Bikes never stop. Wait until it is across!', trNoStop_fire:'The fire truck never stops. Let it pass first!', trRedTap:'It will go by itself when the lights stop.', trThanks:'Thanks! +{n}',
    newTr_bike:'New: a cyclist! Bikes never stop, so wait until they are across.',
    newTr_guard:'New: a school crossing! When the line on a street lights up, wait until everyone is across.',
    newTr_school:'New: the school bus! While its red lights flash, nobody goes.',
    newTr_fire:'New: the fire truck! It is fast and it never stops. Keep its way clear for a siren bonus.',
    newTr_geese:'New: a goose family! They walk slowly: wait until the last little one is across.',
    newTr_long:'New: a long truck! It takes its time to get going, so give it a longer gap.',
    newTr_dogs:'New: a dog walk! They cross fast, with little warning.',
    newTr_hockey:'New: street hockey! They carry the net across, then come back for the ball.',
    newTr_wet:'New: a slippery road! Wheels spin, so everybody starts slowly. Leave a longer gap.',
    newTr_group:'New: a bike group! Three cyclists ride one behind the other.',
    newTr_honk:'New: a driver in a hurry! When he honks, let him go soon: he leaves by himself when his ring runs out.', trOff:'Off he goes!',
    newTr_two:'New: two crossings! Watch both streets.'
  }, {
    trNoStop_bike:'Les vélos ne s’arrêtent pas. Attends qu’il soit passé!', trNoStop_fire:'Les pompiers ne s’arrêtent jamais. Laisse-les passer d’abord!', trRedTap:'Il repart tout seul quand ses feux s’éteignent.', trThanks:'Merci! +{n}',
    newTr_bike:'Nouveau : un cycliste! Les vélos ne s’arrêtent jamais, alors attends qu’ils soient passés.',
    newTr_guard:'Nouveau : une traverse d’écoliers! Quand la ligne d’une rue s’allume, attends que tout le monde ait traversé.',
    newTr_school:'Nouveau : l’autobus scolaire! Tant que ses feux rouges clignotent, personne ne passe.',
    newTr_fire:'Nouveau : le camion de pompiers! Il roule vite et ne s’arrête jamais. Garde sa voie libre pour un bonus sirène.',
    newTr_geese:'Nouveau : une famille de bernaches! Elles marchent lentement : attends le dernier petit.',
    newTr_long:'Nouveau : un long camion! Il démarre lentement, alors laisse-lui plus de place.',
    newTr_dogs:'Nouveau : une promenade de chiens! Ils traversent vite, presque sans prévenir.',
    newTr_hockey:'Nouveau : le hockey de rue! Les enfants traversent avec le but, puis reviennent chercher la balle.',
    newTr_wet:'Nouveau : la chaussée glisse! Les roues patinent et tout le monde démarre lentement. Laisse plus de place.',
    newTr_group:'Nouveau : un groupe de vélos! Trois cyclistes roulent l’un derrière l’autre.',
    newTr_honk:'Nouveau : un conducteur pressé! Quand il klaxonne, laisse-le passer vite : il part tout seul quand son anneau est vide.', trOff:'Il est parti!',
    newTr_two:'Nouveau : deux traverses! Surveille les deux rues.'
  });
})();

(function(){
  window.Core.addStrings({
    newFd_raccoon:'New on the street: a raccoon! Is it in both photos?',
    newFd_squirrel:'New on the street: a squirrel with its acorn! Watch where it goes.',
    newFd_skateboard:'New on the street: a skateboard! Small things change too.',
    newFd_hockeynet:'New on the street: a hockey net! Somebody is playing.',
    newFd_stroller:'New on the street: a stroller! It can change colour.',
    newFd_flowercart:'New on the street: a flower cart!',
    newFd_icecream:'New on the street: an ice cream cart! Look at its parasol.',
    newFd_boxes:'New on the street: boxes on the sidewalk! Somebody is moving.',
    newFd_guitar:'New on the street: a street musician’s guitar!',
    newFd_wagon:'New on the street: a red wagon full of apples!',
    newFd_mirror:'New: a mirror photo! The second photo is the other way round.',
    newFd_old:'New: an old photo! It has no colours, so look for what is missing or added.',
    newFd_fog:'New: a foggy window! Rub the second photo with your finger to see through.',
    newFd_torch:'New: a night photo! Slide your finger over the second photo to move the light, then tap what changed.',
    newFd_duo:'New: an old mirror photo! No colours, and the other way round.',
    newFd_mist:'New: this window fogs up again! Wipe it as often as you need.'
  }, {
    newFd_raccoon:'Nouveau dans la rue : un raton laveur! Est-il sur les deux photos?',
    newFd_squirrel:'Nouveau dans la rue : un écureuil et son gland! Surveille-le bien.',
    newFd_skateboard:'Nouveau dans la rue : une planche à roulettes! Les petites choses changent aussi.',
    newFd_hockeynet:'Nouveau dans la rue : un but de hockey! Quelqu’un joue par ici.',
    newFd_stroller:'Nouveau dans la rue : une poussette! Elle peut changer de couleur.',
    newFd_flowercart:'Nouveau dans la rue : une charrette de fleurs!',
    newFd_icecream:'Nouveau dans la rue : un chariot de crème glacée! Regarde son parasol.',
    newFd_boxes:'Nouveau dans la rue : des boîtes sur le trottoir! Quelqu’un déménage.',
    newFd_guitar:'Nouveau dans la rue : la guitare d’un musicien de rue!',
    newFd_wagon:'Nouveau dans la rue : un chariot rouge plein de pommes!',
    newFd_mirror:'Nouveau : une photo miroir! La deuxième photo est à l’envers, comme dans un miroir.',
    newFd_old:'Nouveau : une vieille photo! Elle n’a pas de couleurs : cherche ce qui manque ou ce qui s’ajoute.',
    newFd_fog:'Nouveau : une fenêtre embuée! Frotte la deuxième photo avec ton doigt pour voir au travers.',
    newFd_torch:'Nouveau : une photo de nuit! Glisse ton doigt sur la deuxième photo pour déplacer la lumière, puis touche ce qui a changé.',
    newFd_duo:'Nouveau : une vieille photo miroir! Sans couleurs, et à l’envers.',
    newFd_mist:'Nouveau : cette fenêtre s’embue encore! Essuie-la aussi souvent qu’il le faut.'
  });
})();
