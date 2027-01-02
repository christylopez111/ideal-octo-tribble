









(function(){
  'use strict';
  var C = window.Core;



  var MOODS = {
    morning:{id:'morning', sky:['#6cb2ea','#bfdff4','#fde6cc'], haze:'#d8e3ec', tint:null, glow:0.15,
             bg:'#cfe6f5', hemiSky:'#fff4e6', hemi:0.7, sunHex:'#ffe2b8', sun:0.55, sunAt:[0.16, 0.62], sunCol:'#fff2c4'},
    day:{id:'day', sky:null, haze:null, tint:null, glow:0,
         bg:null, hemiSky:'#ffffff', hemi:0.72, sunHex:'#ffffff', sun:0.55},
    golden:{id:'golden', sky:['#7db0dc','#f2c48e','#f7a46a'], haze:'#efc8a0', tint:'rgba(255,150,60,.16)', glow:0.35,
            bg:'#f2c48e', hemiSky:'#ffe7c7', hemi:0.64, sunHex:'#ffc98a', sun:0.62, sunAt:[0.84, 0.7], sunCol:'#ffe0a0'},
    dusk:{id:'dusk', sky:['#24356e','#7c5d9c','#f0a07c'], haze:'#8f739f', tint:'rgba(70,50,130,.28)', glow:0.8,
          bg:'#6f5a96', hemiSky:'#cbb9ea', hemi:0.6, sunHex:'#ffb48a', sun:0.42, sunAt:[0.8, 0.86], sunCol:'#ffc08a'},
    night:{id:'night', sky:['#0a1330','#17285a','#2d3f78'], haze:'#2c3a66', tint:'rgba(14,22,62,.5)', glow:1,
           bg:'#17285a', hemiSky:'#a9b8e6', hemi:0.6, sunHex:'#c8d4ff', sun:0.34, moon:[0.82, 0.22]}
  };




  var P = [
    null,
    {id:'berri', name:'Berri-UQAM', station:'Berri-UQAM', area:{en:'Latin Quarter', fr:'Quartier latin'},
     season:'fall', mood:'morning', style:'brick', lm:'belltower', lmAt:0.76, photo:{fy:0.5},
     fact:{en:'Three métro lines meet at Berri-UQAM: green, orange and yellow.',
           fr:'Trois lignes de métro se croisent à Berri-UQAM : la verte, l’orange et la jaune.'}},
    {id:'montroyal', name:'Mont-Royal', station:'Mont-Royal', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'},
     season:'fall', mood:'dusk', style:'triplex', lm:'cross', lmAt:0.5, lmH:0.9, photo:{fy:0.5},
     fact:{en:'The cross on Mount Royal lights up every night and can be seen across the city.',
           fr:'La croix du mont Royal s’illumine chaque soir et se voit de partout en ville.'}},
    {id:'stdenis', name:'Rue Saint-Denis', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'},
     season:'fall', mood:'day', style:'triplex', lm:'church', lmAt:0.8, photo:{fy:0.5},
     fact:{en:'Plateau triplexes put their staircases outside, so no room is lost indoors.',
           fr:'Les triplex du Plateau ont leurs escaliers dehors, pour garder toute la place à l’intérieur.'}},
    {id:'placedarmes', name:'Place d’Armes', area:{en:'Old Montréal', fr:'Vieux-Montréal'},
     season:'spring', mood:'day', style:'greystone', lm:'basilica', ground:'cobble', photo:{fy:0.5},
     fact:{en:'Notre-Dame Basilica has looked over Place d’Armes since 1829.',
           fr:'La basilique Notre-Dame veille sur la place d’Armes depuis 1829.'}},
    {id:'lionelgroulx', name:'Lionel-Groulx', station:'Lionel-Groulx', area:{en:'Saint-Henri', fr:'Saint-Henri'},
     season:'summer', mood:'golden', style:'brick', lm:'atwater', lmAt:0.72, water:true, photo:{fy:0.5},
     fact:{en:'Atwater Market opened in 1933, right beside the Lachine Canal.',
           fr:'Le marché Atwater a ouvert en 1933, tout près du canal de Lachine.'}},
    {id:'rosemont', name:'Rosemont', area:{en:'Back lanes', fr:'Les ruelles'},
     season:'winter', mood:'morning', style:'brick', lm:'botanic', lmAt:0.7, photo:{fy:0.5},
     fact:{en:'Rosemont has dozens of green back lanes, planted and cared for by the neighbours.',
           fr:'Rosemont compte des dizaines de ruelles vertes, plantées et entretenues par les voisins.'}},
    {id:'vieuxport', name:'Vieux-Port', area:{en:'Old Port', fr:'Vieux-Port'},
     season:'summer', mood:'golden', style:'greystone', lm:'clocktower', lmAt:0.78, water:true, photo:{fy:0.5},
     fact:{en:'The Clock Tower at the Old Port is a memorial to sailors.',
           fr:'La tour de l’Horloge du Vieux-Port rend hommage aux marins.'}},
    {id:'jeantalon', name:'Jean-Talon', station:'Jean-Talon', area:{en:'Petite-Patrie', fr:'Petite-Patrie'},
     season:'fall', mood:'morning', style:'brick', lm:'market', lmAt:0.5, lmH:0.5, photo:{fy:0.5},
     fact:{en:'Jean-Talon Market is one of the biggest open-air markets in North America.',
           fr:'Le marché Jean-Talon est l’un des plus grands marchés publics à ciel ouvert d’Amérique du Nord.'}},
    {id:'placedesarts', name:'Place-des-Arts', station:'Place-des-Arts', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'},
     season:'summer', mood:'night', style:'glass', lm:'festival', lmAt:0.5, lmH:0.62, photo:{fy:0.5},
     fact:{en:'The Quartier des spectacles hosts dozens of festivals every year.',
           fr:'Le Quartier des spectacles accueille des dizaines de festivals chaque année.'}},
    {id:'mileend', name:'Rue Saint-Viateur', area:{en:'Mile End', fr:'Mile End'},
     season:'spring', mood:'day', style:'brick', lm:'dome', lmAt:0.78, photo:{fy:0.5},
     fact:{en:'Mile End bagels are rolled by hand and baked in wood-fired ovens.',
           fr:'Les bagels du Mile End sont roulés à la main et cuits au four à bois.'}},
    {id:'stecatherine', name:'Rue Sainte-Catherine', area:{en:'Downtown', fr:'Centre-ville'},
     season:'winter', mood:'dusk', style:'glass', lm:'pvm', lmAt:0.7, photo:{fy:0.5},
     fact:{en:'The beacon on top of Place Ville Marie sweeps the sky at night.',
           fr:'Le phare au sommet de la Place Ville Marie balaie le ciel la nuit.'}},
    {id:'verdun', name:'Rue Wellington', area:{en:'Verdun', fr:'Verdun'},
     season:'winter', mood:'dusk', style:'brick', lm:'champlain', lmAt:0.5, lmH:0.8, water:true, photo:{fy:0.5},
     fact:{en:'Verdun has its own beach on the St. Lawrence River.',
           fr:'Verdun a sa propre plage sur le fleuve Saint-Laurent.'}},
    {id:'squarevictoria', name:'Square-Victoria–OACI', station:'Square-Victoria–OACI', area:{en:'Quartier international', fr:'Quartier international'},
     season:'spring', mood:'morning', style:'greystone', lm:'artnouveau', lmAt:0.5, lmH:0.62, photo:{fy:0.5},
     fact:{en:'Square-Victoria station has a real Paris métro entrance, a gift from Paris.',
           fr:'La station Square-Victoria a une vraie entrée du métro de Paris, offerte par la Ville de Paris.'}},
    {id:'mcgill', name:'McGill', station:'McGill', area:{en:'McGill campus', fr:'Campus McGill'},
     season:'fall', mood:'day', style:'greystone', lm:'campus', lmAt:0.5, lmH:0.7, photo:{fy:0.5},
     fact:{en:'McGill’s Roddick Gates have stood on Sherbrooke Street since 1925.',
           fr:'Le portail Roddick de McGill se dresse rue Sherbrooke depuis 1925.'}},
    {id:'petiteitalie', name:'Petite-Italie', area:{en:'Little Italy', fr:'Petite-Italie'},
     season:'summer', mood:'golden', style:'brick', lm:'campanile', lmAt:0.72, photo:{fy:0.5},
     fact:{en:'Little Italy’s cafés and grocers line boulevard Saint-Laurent.',
           fr:'Cafés et épiceries fines bordent le boulevard Saint-Laurent dans la Petite-Italie.'}},
    {id:'chinatown', name:'Quartier chinois', area:{en:'Chinatown', fr:'Quartier chinois'},
     season:'winter', mood:'dusk', style:'chinatown', lm:'gate', lmAt:0.5, lmH:0.66, photo:{fy:0.5},
     fact:{en:'Paifang gates welcome visitors at the entrances to Chinatown.',
           fr:'Des portes paifang accueillent les visiteurs aux entrées du Quartier chinois.'}},
    {id:'oratory', name:'Côte-des-Neiges', area:{en:'Saint Joseph’s Oratory', fr:'Oratoire Saint-Joseph'},
     season:'fall', mood:'golden', style:'greystone', lm:'oratory', lmAt:0.5, photo:{fy:0.5},
     fact:{en:'Saint Joseph’s Oratory has one of the biggest church domes in the world.',
           fr:'L’oratoire Saint-Joseph a l’un des plus grands dômes d’église au monde.'}},
    {id:'champdemars', name:'Champ-de-Mars', station:'Champ-de-Mars', area:{en:'Old Montréal', fr:'Vieux-Montréal'},
     season:'winter', mood:'night', style:'greystone', lm:'cityhall', lmAt:0.5, lmH:0.72, photo:{fy:0.5},
     fact:{en:'Champ-de-Mars station is known for its big stained glass windows.',
           fr:'La station Champ-de-Mars est connue pour ses grands vitraux colorés.'}},
    {id:'jeandrapeau', name:'Jean-Drapeau', station:'Jean-Drapeau', area:{en:'Île Sainte-Hélène', fr:'Île Sainte-Hélène'},
     season:'summer', mood:'day', style:'park', lm:'biosphere', lmAt:0.66, lmH:0.84, water:true, photo:{fy:0.5},
     fact:{en:'The Biosphère dome was the American pavilion at Expo 67.',
           fr:'Le dôme de la Biosphère était le pavillon des États-Unis à l’Expo 67.'}},
    {id:'habitat', name:'Cité du Havre', area:{en:'Habitat 67', fr:'Habitat 67'},
     season:'winter', mood:'golden', style:'greystone', lm:'habitat', lmAt:0.5, lmH:0.6, water:true, photo:{fy:0.5},
     fact:{en:'Habitat 67 is built from 354 concrete boxes stacked like building blocks.',
           fr:'Habitat 67 est fait de 354 boîtes de béton empilées comme des blocs.'}},
    {id:'village', name:'Le Village', area:{en:'Sainte-Catherine East', fr:'Sainte-Catherine Est'},
     season:'summer', mood:'dusk', style:'triplex', lm:'garland', lmAt:0.5, lmH:0.5, photo:{fy:0.5},
     fact:{en:'Every summer, rue Sainte-Catherine in the Village closes to cars.',
           fr:'Chaque été, la rue Sainte-Catherine devient piétonne dans le Village.'}},
    {id:'jacquescartier', name:'Pont Jacques-Cartier', area:{en:'Centre-Sud', fr:'Centre-Sud'},
     season:'fall', mood:'night', style:'brick', lm:'bridge', lmAt:0.5, lmH:0.7, water:true, photo:{fy:0.5},
     fact:{en:'The Jacques Cartier Bridge opened in 1930 and crosses the river by way of Île Sainte-Hélène.',
           fr:'Ouvert en 1930, le pont Jacques-Cartier traverse le fleuve en passant par l’île Sainte-Hélène.'}},
    {id:'lafontaine', name:'Sherbrooke', station:'Sherbrooke', area:{en:'Parc La Fontaine', fr:'Parc La Fontaine'},
     season:'winter', mood:'dusk', style:'victorian', lm:'rink', lmAt:0.5, lmH:0.5, photo:{fy:0.5},
     fact:{en:'In winter, the pond in Parc La Fontaine becomes a skating rink.',
           fr:'L’hiver, l’étang du parc La Fontaine devient une patinoire.'}},
    {id:'carrestlouis', name:'Carré Saint-Louis', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'},
     season:'fall', mood:'morning', style:'victorian', lm:'fountain', lmAt:0.5, lmH:0.5, photo:{fy:0.5},
     fact:{en:'Colourful Victorian houses ring the fountain of Carré Saint-Louis.',
           fr:'De jolies maisons victoriennes entourent la fontaine du carré Saint-Louis.'}},
    {id:'olympic', name:'Pie-IX', station:'Pie-IX', area:{en:'The Big O', fr:'Le Stade'},
     season:'summer', mood:'dusk', style:'glass', lm:'olympic', lmAt:0.5, lmH:0.9, photo:{fy:0.5},
     fact:{en:'The Big O’s tower is the tallest leaning tower in the world.',
           fr:'La tour du Stade est la plus haute tour inclinée du monde.'}},


    {id:'callieres', name:'Pointe-à-Callière', area:{en:'Old Montréal', fr:'Vieux-Montréal'}, season:'summer', mood:'dusk', style:'greystone', lm:'basilica', ground:'cobble', photo:{fy:0.5},
     fact:{en:'The Pointe-à-Callière museum stands where Montréal was founded in 1642.',
           fr:'Le musée Pointe-à-Callière se trouve là où Montréal a été fondée en 1642.'}},
    {id:'ramezay', name:'Château Ramezay', area:{en:'Old Montréal', fr:'Vieux-Montréal'}, season:'winter', mood:'dusk', style:'greystone', lm:'cityhall', ground:'cobble', photo:{fy:0.5},
     fact:{en:'Château Ramezay was built in 1705 as the home of Montréal’s governor.',
           fr:'Le château Ramezay a été bâti en 1705 pour le gouverneur de Montréal.'}},
    {id:'jacquescartierpl', name:'Place Jacques-Cartier', area:{en:'Old Montréal', fr:'Vieux-Montréal'}, season:'summer', mood:'day', style:'greystone', lm:'cityhall', ground:'cobble', photo:{fy:0.5},
     fact:{en:'Nelson’s Column has stood at the top of Place Jacques-Cartier since 1809.',
           fr:'La colonne Nelson se dresse en haut de la place Jacques-Cartier depuis 1809.'}},
    {id:'bonsecours', name:'Marché Bonsecours', area:{en:'Old Montréal', fr:'Vieux-Montréal'}, season:'spring', mood:'golden', style:'greystone', lm:'dome', water:true, ground:'cobble', photo:{fy:0.5},
     fact:{en:'The silver dome of Bonsecours Market has looked over the port since 1847.',
           fr:'Le dôme argenté du marché Bonsecours veille sur le port depuis 1847.'}},
    {id:'stpaul', name:'Rue Saint-Paul', area:{en:'Old Montréal', fr:'Vieux-Montréal'}, season:'fall', mood:'morning', style:'greystone', lm:'church', ground:'cobble', photo:{fy:0.5},
     fact:{en:'Rue Saint-Paul is the oldest street in Montréal.',
           fr:'La rue Saint-Paul est la plus vieille rue de Montréal.'}},
    {id:'quaijc', name:'Quai Jacques-Cartier', area:{en:'Old Port', fr:'Vieux-Port'}, season:'summer', mood:'dusk', style:'greystone', lm:'clocktower', water:true, photo:{fy:0.5},
     fact:{en:'The big observation wheel on the Old Port opened in 2017.',
           fr:'La grande roue du Vieux-Port a ouvert en 2017.'}},
    {id:'horloge', name:'Quai de l’Horloge', area:{en:'Old Port', fr:'Vieux-Port'}, season:'summer', mood:'golden', style:'greystone', lm:'clocktower', water:true, photo:{fy:0.5},
     fact:{en:'The Clock Tower Beach has sand and umbrellas right in the Old Port.',
           fr:'La plage de l’Horloge offre du sable et des parasols en plein Vieux-Port.'}},
    {id:'kingedward', name:'Quai King-Edward', area:{en:'Old Port', fr:'Vieux-Port'}, season:'spring', mood:'day', style:'glass', lm:'church', water:true, photo:{fy:0.5},
     fact:{en:'The Montréal Science Centre sits on King Edward Pier.',
           fr:'Le Centre des sciences de Montréal se trouve sur le quai King-Edward.'}},
    {id:'peelbasin', name:'Bassin Peel', area:{en:'Lachine Canal', fr:'Canal de Lachine'}, season:'winter', mood:'morning', style:'brick', lm:'atwater', water:true, photo:{fy:0.5},
     fact:{en:'The Lachine Canal opened in 1825 so ships could get around the Lachine Rapids.',
           fr:'Le canal de Lachine a ouvert en 1825 pour contourner les rapides de Lachine.'}},
    {id:'silo5', name:'Silo n° 5', area:{en:'Old Port', fr:'Vieux-Port'}, season:'fall', mood:'morning', style:'brick', lm:'dome', water:true, photo:{fy:0.5},
     fact:{en:'Silo No. 5 is a huge old grain elevator at the edge of the port.',
           fr:'Le silo n° 5 est un immense ancien élévateur à grain au bord du port.'}},
    {id:'dorchester', name:'Square Dorchester', area:{en:'Downtown', fr:'Centre-ville'}, season:'winter', mood:'dusk', style:'greystone', lm:'pvm', photo:{fy:0.5},
     fact:{en:'Square Dorchester is a green square in the middle of the downtown towers.',
           fr:'Le square Dorchester est un îlot de verdure au milieu des tours du centre-ville.'}},
    {id:'souterrain', name:'Montréal souterrain', area:{en:'Underground city', fr:'Ville souterraine'}, season:'winter', mood:'night', style:'glass', lm:'pvm',
     fact:{en:'More than 30 km of tunnels link the downtown towers underground.',
           fr:'Plus de 30 km de tunnels relient les tours du centre-ville sous terre.'}},
    {id:'peel', name:'Peel', station:'Peel', area:{en:'Downtown', fr:'Centre-ville'}, season:'fall', mood:'day', style:'glass', lm:'church',
     fact:{en:'Peel station is decorated with colourful circles set into its walls.',
           fr:'La station Peel est décorée de cercles colorés incrustés dans ses murs.'}},
    {id:'beauxarts', name:'Musée des beaux-arts', area:{en:'Rue Sherbrooke', fr:'Rue Sherbrooke'}, season:'spring', mood:'morning', style:'greystone', lm:'dome',
     fact:{en:'The Montréal Museum of Fine Arts, founded in 1860, is the oldest art museum in Canada.',
           fr:'Le Musée des beaux-arts de Montréal, fondé en 1860, est le plus ancien musée d’art du Canada.'}},
    {id:'windsor', name:'Gare Windsor', area:{en:'Downtown', fr:'Centre-ville'}, season:'summer', mood:'golden', style:'greystone', lm:'belltower',
     fact:{en:'Windsor Station, a stone railway station, opened in 1889.',
           fr:'La gare Windsor, une gare de pierre, a ouvert en 1889.'}},
    {id:'chalet', name:'Chalet du Mont-Royal', area:{en:'Mount Royal Park', fr:'Parc du Mont-Royal'}, season:'spring', mood:'morning', style:'park', lm:'cross',
     fact:{en:'The Mount Royal Chalet, at the top of the park, was built in 1932.',
           fr:'Le chalet du Mont-Royal, en haut du parc, a été construit en 1932.'}},
    {id:'tamtams', name:'Monument George-Étienne-Cartier', area:{en:'Parc Jeanne-Mance', fr:'Parc Jeanne-Mance'}, season:'summer', mood:'golden', style:'park', lm:'cross',
     fact:{en:'Every summer Sunday, drummers gather at the foot of this monument for the Tam-tams.',
           fr:'Chaque dimanche d’été, des percussionnistes se réunissent au pied de ce monument pour les tam-tams.'}},
    {id:'kondiaronk', name:'Belvédère Kondiaronk', area:{en:'Mount Royal Park', fr:'Parc du Mont-Royal'}, season:'fall', mood:'golden', style:'park', lm:'pvm',
     fact:{en:'The Kondiaronk lookout looks over all of downtown and the river.',
           fr:'Le belvédère Kondiaronk donne sur tout le centre-ville et le fleuve.'}},
    {id:'camillienhoude', name:'Voie Camillien-Houde', area:{en:'Mount Royal', fr:'Mont Royal'}, season:'winter', mood:'day', style:'park', lm:'olympic',
     fact:{en:'This road climbs Mount Royal to a lookout facing the east of the city.',
           fr:'Cette route grimpe le mont Royal jusqu’à un belvédère tourné vers l’est de la ville.'}},
    {id:'castors', name:'Lac aux Castors', area:{en:'Mount Royal Park', fr:'Parc du Mont-Royal'}, season:'summer', mood:'day', style:'park', lm:'oratory', water:true,
     fact:{en:'Beaver Lake, on Mount Royal, turns into a skating rink in winter.',
           fr:'Le lac aux Castors, sur le mont Royal, devient une patinoire en hiver.'}},
    {id:'laurier', name:'Laurier', station:'Laurier', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'}, season:'spring', mood:'morning', style:'triplex', lm:'church',
     fact:{en:'Laurier station is on the orange line, in the heart of the Plateau.',
           fr:'La station Laurier est sur la ligne orange, au cœur du Plateau.'}},
    {id:'stlaurent', name:'Boulevard Saint-Laurent', area:{en:'The Main', fr:'La Main'}, season:'fall', mood:'golden', style:'brick', lm:'dome',
     fact:{en:'Boulevard Saint-Laurent splits Montréal’s addresses into east and west.',
           fr:'Le boulevard Saint-Laurent sépare les adresses de Montréal entre l’est et l’ouest.'}},
    {id:'duluth', name:'Rue Duluth', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'}, season:'summer', mood:'night', style:'triplex', lm:'church',
     fact:{en:'Rue Duluth is a narrow street of small restaurants and painted houses.',
           fr:'La rue Duluth est une rue étroite de petits restos et de maisons colorées.'}},
    {id:'avemontroyal', name:'Avenue du Mont-Royal', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'}, season:'fall', mood:'day', style:'triplex', lm:'cross',
     fact:{en:'In summer, Avenue du Mont-Royal closes to cars and becomes a street for walking.',
           fr:'L’été, l’avenue du Mont-Royal se ferme aux autos et devient piétonne.'}},
    {id:'princearthur', name:'Rue Prince-Arthur', area:{en:'Plateau-Mont-Royal', fr:'Plateau-Mont-Royal'}, season:'summer', mood:'dusk', style:'victorian', lm:'fountain',
     fact:{en:'Rue Prince-Arthur is a pedestrian street lined with terraces.',
           fr:'La rue Prince-Arthur est une rue piétonne bordée de terrasses.'}},
    {id:'sqcartier', name:'Square Sir-George-Étienne-Cartier', area:{en:'Saint-Henri', fr:'Saint-Henri'}, season:'winter', mood:'morning', style:'brick', lm:'church',
     fact:{en:'This square of old trees and benches is the green heart of Saint-Henri.',
           fr:'Ce square aux grands arbres et aux bancs est le cœur vert de Saint-Henri.'}},
    {id:'stambroise', name:'Rue Saint-Ambroise', area:{en:'Saint-Henri', fr:'Saint-Henri'}, season:'fall', mood:'dusk', style:'brick', lm:'atwater', water:true,
     fact:{en:'Saint-Henri was once a village of tanners, by the Lachine Canal.',
           fr:'Saint-Henri était autrefois un village de tanneurs, au bord du canal de Lachine.'}},
    {id:'notredameouest', name:'Rue Notre-Dame Ouest', area:{en:'Saint-Henri', fr:'Saint-Henri'}, season:'spring', mood:'day', style:'brick', lm:'atwater',
     fact:{en:'Rue Notre-Dame Ouest is lined with old shops turned into cafés and restaurants.',
           fr:'La rue Notre-Dame Ouest est bordée d’anciennes boutiques devenues cafés et restaurants.'}},
    {id:'oscarpeterson', name:'Parc Oscar-Peterson', area:{en:'Little Burgundy', fr:'Petite-Bourgogne'}, season:'summer', mood:'golden', style:'brick', lm:'dome',
     fact:{en:'Jazz pianist Oscar Peterson grew up in Little Burgundy, and this park bears his name.',
           fr:'Le pianiste de jazz Oscar Peterson a grandi dans la Petite-Bourgogne, et ce parc porte son nom.'}},
    {id:'sthenri', name:'Place-Saint-Henri', station:'Place-Saint-Henri', area:{en:'Saint-Henri', fr:'Saint-Henri'}, season:'fall', mood:'morning', style:'brick', lm:'belltower',
     fact:{en:'Place-Saint-Henri station is on the orange line, near the old village square.',
           fr:'La station Place-Saint-Henri est sur la ligne orange, près de l’ancienne place du village.'}},
    {id:'charlevoix', name:'Charlevoix', station:'Charlevoix', area:{en:'Pointe-Saint-Charles', fr:'Pointe-Saint-Charles'}, season:'winter', mood:'dusk', style:'brick', lm:'church',
     fact:{en:'Charlevoix is a green line station under Pointe-Saint-Charles.',
           fr:'Charlevoix est une station de la ligne verte sous Pointe-Saint-Charles.'}},
    {id:'griffintown', name:'Griffintown', area:{en:'Griffintown', fr:'Griffintown'}, season:'spring', mood:'morning', style:'brick', lm:'atwater', water:true,
     fact:{en:'Griffintown grew up around the canal in the 1800s, home to many Irish families.',
           fr:'Griffintown a grandi autour du canal au XIXe siècle, avec de nombreuses familles irlandaises.'}},
    {id:'darling', name:'Fonderie Darling', area:{en:'Griffintown', fr:'Griffintown'}, season:'fall', mood:'day', style:'brick', lm:'atwater',
     fact:{en:'An old iron foundry here has become an arts centre.',
           fr:'Une ancienne fonderie de fer est devenue ici un centre d’art.'}},
    {id:'stgabriel', name:'Écluse Saint-Gabriel', area:{en:'Lachine Canal', fr:'Canal de Lachine'}, season:'summer', mood:'day', style:'brick', lm:'dome', water:true,
     fact:{en:'Bikes ride all along the Lachine Canal, from the Old Port to Lachine.',
           fr:'Les vélos longent tout le canal de Lachine, du Vieux-Port jusqu’à Lachine.'}},
    {id:'victoria', name:'Pont Victoria', area:{en:'Pointe-Saint-Charles', fr:'Pointe-Saint-Charles'}, season:'fall', mood:'golden', style:'brick', lm:'church', water:true,
     fact:{en:'Victoria Bridge, opened in 1859, was the first bridge across the St. Lawrence.',
           fr:'Le pont Victoria, ouvert en 1859, a été le premier pont sur le Saint-Laurent.'}},
    {id:'plageverdun', name:'Plage de Verdun', area:{en:'Verdun', fr:'Verdun'}, season:'summer', mood:'golden', style:'brick', lm:'champlain', water:true,
     fact:{en:'Verdun opened a city beach on the St. Lawrence in 2019.',
           fr:'Verdun a ouvert une plage urbaine sur le Saint-Laurent en 2019.'}},
    {id:'bdlasalle', name:'Boulevard LaSalle', area:{en:'Verdun', fr:'Verdun'}, season:'summer', mood:'day', style:'brick', lm:'champlain', water:true,
     fact:{en:'Boulevard LaSalle follows the river, with a bike path along the water.',
           fr:'Le boulevard LaSalle longe le fleuve, avec une piste cyclable au bord de l’eau.'}},
    {id:'deleglise', name:'De l’Église', station:'De l’Église', area:{en:'Verdun', fr:'Verdun'}, season:'fall', mood:'morning', style:'brick', lm:'church',
     fact:{en:'De l’Église is a green line station in the middle of Verdun.',
           fr:'De l’Église est une station de la ligne verte en plein Verdun.'}},
    {id:'iledessoeurs', name:'Île-des-Sœurs', area:{en:'Nuns’ Island', fr:'Île-des-Sœurs'}, season:'spring', mood:'day', style:'glass', lm:'dome', water:true,
     fact:{en:'Nuns’ Island is named after the sisters who farmed it for more than two centuries.',
           fr:'L’île des Sœurs doit son nom aux religieuses qui l’ont cultivée pendant plus de deux siècles.'}},
    {id:'rueleglise', name:'Rue de l’Église', area:{en:'Verdun', fr:'Verdun'}, season:'winter', mood:'night', style:'brick', lm:'church',
     fact:{en:'Rue de l’Église is one of Verdun’s main shopping streets.',
           fr:'La rue de l’Église est l’une des principales rues commerçantes de Verdun.'}},
    {id:'rapides', name:'Rapides de Lachine', area:{en:'LaSalle', fr:'LaSalle'}, season:'summer', mood:'day', style:'park', lm:'church', water:true,
     fact:{en:'The Lachine Rapids are so strong that ships needed a canal to get around them.',
           fr:'Les rapides de Lachine sont si forts que les navires ont eu besoin d’un canal pour les contourner.'}},
    {id:'angrignon', name:'Angrignon', station:'Angrignon', area:{en:'LaSalle', fr:'LaSalle'}, season:'spring', mood:'morning', style:'brick', lm:'church',
     fact:{en:'Angrignon is the end of the green line, right beside Parc Angrignon.',
           fr:'Angrignon est le terminus de la ligne verte, juste à côté du parc Angrignon.'}},
    {id:'vieuxlachine', name:'Vieux-Lachine', area:{en:'Lachine', fr:'Lachine'}, season:'summer', mood:'golden', style:'greystone', lm:'dome', water:true,
     fact:{en:'Fur traders once left Lachine by canoe to paddle deep into the continent.',
           fr:'Les marchands de fourrures partaient jadis de Lachine en canot vers l’intérieur du continent.'}},
    {id:'marchelachine', name:'Marché de Lachine', area:{en:'Lachine', fr:'Lachine'}, season:'fall', mood:'day', style:'brick', lm:'market',
     fact:{en:'Lachine has its own public market, open all year round.',
           fr:'Lachine a son propre marché public, ouvert toute l’année.'}},
    {id:'renelevesque', name:'Parc René-Lévesque', area:{en:'Lachine', fr:'Lachine'}, season:'fall', mood:'golden', style:'park', lm:'belltower', water:true,
     fact:{en:'This long point of land on Lac Saint-Louis is full of outdoor sculptures.',
           fr:'Cette longue pointe sur le lac Saint-Louis est remplie de sculptures en plein air.'}},
    {id:'circuit', name:'Circuit Gilles-Villeneuve', area:{en:'Île Notre-Dame', fr:'Île Notre-Dame'}, season:'summer', mood:'golden', style:'park', lm:'biosphere', water:true,
     fact:{en:'Race cars speed around Île Notre-Dame during the Grand Prix.',
           fr:'Des bolides font le tour de l’île Notre-Dame pendant le Grand Prix.'}},
    {id:'concorde', name:'Pont de la Concorde', area:{en:'Cité du Havre', fr:'Cité du Havre'}, season:'fall', mood:'dusk', style:'park', lm:'habitat', water:true,
     fact:{en:'Pont de la Concorde links Cité du Havre to the islands of Parc Jean-Drapeau.',
           fr:'Le pont de la Concorde relie la Cité du Havre aux îles du parc Jean-Drapeau.'}},
    {id:'plagejd', name:'Plage Jean-Doré', area:{en:'Île Notre-Dame', fr:'Île Notre-Dame'}, season:'summer', mood:'day', style:'park', lm:'biosphere', water:true,
     fact:{en:'Île Notre-Dame has a sandy beach whose water is filtered by plants.',
           fr:'L’île Notre-Dame a une plage de sable dont l’eau est filtrée par des plantes.'}},
    {id:'bassinolympique', name:'Bassin olympique', area:{en:'Île Notre-Dame', fr:'Île Notre-Dame'}, season:'spring', mood:'morning', style:'park', lm:'clocktower', water:true,
     fact:{en:'The rowing basin on Île Notre-Dame was built for the 1976 Olympics.',
           fr:'Le bassin d’aviron de l’île Notre-Dame a été construit pour les Jeux olympiques de 1976.'}},
    {id:'floralies', name:'Jardins des Floralies', area:{en:'Île Notre-Dame', fr:'Île Notre-Dame'}, season:'summer', mood:'day', style:'park', lm:'fountain', water:true,
     fact:{en:'These gardens were planted for a big international flower show in 1980.',
           fr:'Ces jardins ont été plantés pour une grande exposition florale internationale en 1980.'}},
    {id:'udem', name:'Université-de-Montréal', station:'Université-de-Montréal', area:{en:'Côte-des-Neiges', fr:'Côte-des-Neiges'}, season:'fall', mood:'morning', style:'greystone', lm:'oratory',
     fact:{en:'Université-de-Montréal station is on the blue line, at the foot of the campus.',
           fr:'La station Université-de-Montréal est sur la ligne bleue, au pied du campus.'}},
    {id:'snowdon', name:'Snowdon', station:'Snowdon', area:{en:'Côte-des-Neiges', fr:'Côte-des-Neiges'}, season:'summer', mood:'day', style:'brick', lm:'church',
     fact:{en:'At Snowdon, the orange and blue métro lines meet.',
           fr:'À Snowdon, les lignes orange et bleue du métro se croisent.'}},
    {id:'cdnchemin', name:'Chemin de la Côte-des-Neiges', area:{en:'Côte-des-Neiges', fr:'Côte-des-Neiges'}, season:'winter', mood:'dusk', style:'brick', lm:'dome',
     fact:{en:'Chemin de la Côte-des-Neiges climbs over the shoulder of Mount Royal.',
           fr:'Le chemin de la Côte-des-Neiges passe par-dessus l’épaule du mont Royal.'}},
    {id:'roger', name:'Pavillon Roger-Gaudry', area:{en:'Université de Montréal', fr:'Université de Montréal'}, season:'spring', mood:'golden', style:'greystone', lm:'oratory',
     fact:{en:'The university’s tall tower, finished in 1943, can be seen from far around.',
           fr:'La haute tour de l’université, achevée en 1943, se voit de très loin.'}},
    {id:'queenmary', name:'Chemin Queen-Mary', area:{en:'Côte-des-Neiges', fr:'Côte-des-Neiges'}, season:'winter', mood:'morning', style:'brick', lm:'belltower',
     fact:{en:'Chemin Queen-Mary leads straight up to Saint Joseph’s Oratory.',
           fr:'Le chemin Queen-Mary mène tout droit à l’oratoire Saint-Joseph.'}},
    {id:'bernard', name:'Avenue Bernard', area:{en:'Outremont', fr:'Outremont'}, season:'fall', mood:'golden', style:'greystone', lm:'cross',
     fact:{en:'Théâtre Outremont, on Avenue Bernard, opened in 1929.',
           fr:'Le Théâtre Outremont, avenue Bernard, a ouvert en 1929.'}},
    {id:'outremont', name:'Outremont', station:'Outremont', area:{en:'Outremont', fr:'Outremont'}, season:'spring', mood:'morning', style:'greystone', lm:'cross',
     fact:{en:'Outremont station is on the blue line.',
           fr:'La station Outremont est sur la ligne bleue.'}},
    {id:'avparc', name:'Avenue du Parc', area:{en:'Mile End', fr:'Mile End'}, season:'fall', mood:'day', style:'brick', lm:'church',
     fact:{en:'Avenue du Parc runs along the east side of Mount Royal.',
           fr:'L’avenue du Parc longe le flanc est du mont Royal.'}},
    {id:'parcoutremont', name:'Parc Outremont', area:{en:'Outremont', fr:'Outremont'}, season:'summer', mood:'day', style:'park', lm:'belltower', water:true,
     fact:{en:'Parc Outremont has a quiet pond in the middle of big old trees.',
           fr:'Le parc Outremont a un bassin tranquille au milieu de grands arbres.'}},
    {id:'fairmount', name:'Rue Fairmount', area:{en:'Mile End', fr:'Mile End'}, season:'winter', mood:'dusk', style:'brick', lm:'dome',
     fact:{en:'Rue Fairmount is famous for bagels baked in wood-fired ovens.',
           fr:'La rue Fairmount est célèbre pour ses bagels cuits au four à bois.'}},
    {id:'jarry', name:'Parc Jarry', area:{en:'Villeray', fr:'Villeray'}, season:'summer', mood:'golden', style:'park', lm:'campanile', water:true,
     fact:{en:'Parc Jarry hosts a big international tennis tournament every summer.',
           fr:'Le parc Jarry accueille chaque été un grand tournoi international de tennis.'}},
    {id:'plazasthubert', name:'Plaza Saint-Hubert', area:{en:'Rosemont–La Petite-Patrie', fr:'Rosemont–La Petite-Patrie'}, season:'winter', mood:'dusk', style:'brick', lm:'market',
     fact:{en:'The sidewalks of Plaza Saint-Hubert are covered by a long glass canopy.',
           fr:'Les trottoirs de la Plaza Saint-Hubert sont couverts d’une longue marquise de verre.'}},
    {id:'beaubien', name:'Beaubien', station:'Beaubien', area:{en:'Rosemont–La Petite-Patrie', fr:'Rosemont–La Petite-Patrie'}, season:'fall', mood:'morning', style:'brick', lm:'market',
     fact:{en:'Beaubien station is on the orange line, one stop from Jean-Talon.',
           fr:'La station Beaubien est sur la ligne orange, à un arrêt de Jean-Talon.'}},
    {id:'villeray', name:'Villeray', area:{en:'Villeray', fr:'Villeray'}, season:'summer', mood:'night', style:'triplex', lm:'campanile',
     fact:{en:'Villeray is full of duplexes and triplexes with outdoor staircases.',
           fr:'Villeray est rempli de duplex et de triplex aux escaliers extérieurs.'}},
    {id:'castelnau', name:'Rue De Castelnau', area:{en:'Villeray', fr:'Villeray'}, season:'spring', mood:'day', style:'brick', lm:'fountain',
     fact:{en:'Rue De Castelnau is a little street of cafés and grocers near the market.',
           fr:'La rue De Castelnau est une petite rue de cafés et d’épiceries près du marché.'}},
    {id:'beaubienrue', name:'Rue Beaubien Est', area:{en:'Rosemont', fr:'Rosemont'}, season:'winter', mood:'morning', style:'brick', lm:'botanic',
     fact:{en:'Rue Beaubien crosses Rosemont from west to east.',
           fr:'La rue Beaubien traverse Rosemont d’ouest en est.'}},
    {id:'maisonneuvepark', name:'Parc Maisonneuve', area:{en:'Rosemont', fr:'Rosemont'}, season:'summer', mood:'golden', style:'park', lm:'olympic', water:true,
     fact:{en:'Parc Maisonneuve is a huge park right beside the Botanical Garden.',
           fr:'Le parc Maisonneuve est un immense parc juste à côté du Jardin botanique.'}},
    {id:'masson', name:'Promenade Masson', area:{en:'Old Rosemont', fr:'Vieux-Rosemont'}, season:'spring', mood:'morning', style:'brick', lm:'botanic',
     fact:{en:'Rue Masson is the main street of Old Rosemont.',
           fr:'La rue Masson est la rue principale du Vieux-Rosemont.'}},
    {id:'rosemontst', name:'Rosemont', station:'Rosemont', area:{en:'Rosemont', fr:'Rosemont'}, season:'winter', mood:'dusk', style:'brick', lm:'fountain',
     fact:{en:'Rosemont station is on the orange line, between Laurier and Beaubien.',
           fr:'La station Rosemont est sur la ligne orange, entre Laurier et Beaubien.'}},
    {id:'angus', name:'Technopôle Angus', area:{en:'Rosemont', fr:'Rosemont'}, season:'fall', mood:'day', style:'brick', lm:'church',
     fact:{en:'The Angus Shops once built railway cars here; today it is a neighbourhood.',
           fr:'Les usines Angus construisaient ici des wagons; c’est aujourd’hui un quartier.'}},
    {id:'viau', name:'Viau', station:'Viau', area:{en:'Hochelaga-Maisonneuve', fr:'Hochelaga-Maisonneuve'}, season:'spring', mood:'golden', style:'brick', lm:'olympic',
     fact:{en:'Viau is a green line station beside the Olympic Park.',
           fr:'Viau est une station de la ligne verte à côté du Parc olympique.'}},
    {id:'pieix', name:'Boulevard Pie-IX', area:{en:'Hochelaga-Maisonneuve', fr:'Hochelaga-Maisonneuve'}, season:'fall', mood:'morning', style:'brick', lm:'church',
     fact:{en:'Boulevard Pie-IX runs right past the Olympic Stadium.',
           fr:'Le boulevard Pie-IX passe juste devant le Stade olympique.'}},
    {id:'biodome', name:'Biodôme', area:{en:'Olympic Park', fr:'Parc olympique'}, season:'winter', mood:'day', style:'glass', lm:'olympic',
     fact:{en:'The Biodôme fills the old Olympic velodrome with a rainforest and a seashore.',
           fr:'Le Biodôme remplit l’ancien vélodrome olympique d’une forêt tropicale et d’un bord de mer.'}},
    {id:'ontario', name:'Promenade Ontario', area:{en:'Hochelaga-Maisonneuve', fr:'Hochelaga-Maisonneuve'}, season:'winter', mood:'dusk', style:'brick', lm:'dome',
     fact:{en:'Rue Ontario is the lively main street of Hochelaga-Maisonneuve.',
           fr:'La rue Ontario est l’artère animée d’Hochelaga-Maisonneuve.'}},
    {id:'marchemaisonneuve', name:'Marché Maisonneuve', area:{en:'Hochelaga-Maisonneuve', fr:'Hochelaga-Maisonneuve'}, season:'summer', mood:'day', style:'greystone', lm:'market',
     fact:{en:'The grand building of Maisonneuve Market opened in 1914.',
           fr:'Le grand édifice du marché Maisonneuve a ouvert en 1914.'}},
    {id:'visitation', name:'Île de la Visitation', area:{en:'Ahuntsic', fr:'Ahuntsic'}, season:'summer', mood:'golden', style:'park', lm:'church', water:true,
     fact:{en:'Île de la Visitation keeps the ruins of old mills on the Rivière des Prairies.',
           fr:'L’île de la Visitation garde les ruines de vieux moulins sur la rivière des Prairies.'}},
    {id:'gouin', name:'Boulevard Gouin', area:{en:'Ahuntsic', fr:'Ahuntsic'}, season:'fall', mood:'golden', style:'brick', lm:'church', water:true,
     fact:{en:'Boulevard Gouin is the longest street on the island of Montréal.',
           fr:'Le boulevard Gouin est la plus longue rue de l’île de Montréal.'}},
    {id:'henribourassa', name:'Henri-Bourassa', station:'Henri-Bourassa', area:{en:'Ahuntsic', fr:'Ahuntsic'}, season:'winter', mood:'dusk', style:'brick', lm:'fountain',
     fact:{en:'Henri-Bourassa was the end of the orange line until it reached Laval in 2007.',
           fr:'Henri-Bourassa a été le terminus de la ligne orange jusqu’à son arrivée à Laval en 2007.'}},
    {id:'fleury', name:'Rue Fleury', area:{en:'Ahuntsic', fr:'Ahuntsic'}, season:'spring', mood:'day', style:'brick', lm:'belltower',
     fact:{en:'Rue Fleury is the main shopping street of Ahuntsic.',
           fr:'La rue Fleury est la principale rue commerçante d’Ahuntsic.'}},
    {id:'eglisevisitation', name:'Église de la Visitation', area:{en:'Sault-au-Récollet', fr:'Sault-au-Récollet'}, season:'fall', mood:'morning', style:'greystone', lm:'church', water:true,
     fact:{en:'Built in the 1750s, it is the oldest church still standing on the island of Montréal.',
           fr:'Bâtie dans les années 1750, c’est la plus vieille église encore debout sur l’île de Montréal.'}},
    {id:'fredericback', name:'Parc Frédéric-Back', area:{en:'Saint-Michel', fr:'Saint-Michel'}, season:'summer', mood:'day', style:'park', lm:'festival',
     fact:{en:'Parc Frédéric-Back was a quarry, then a dump, and is now a big park.',
           fr:'Le parc Frédéric-Back a été une carrière, puis un dépotoir, avant de devenir un grand parc.'}},
    {id:'bdstmichel', name:'Boulevard Saint-Michel', area:{en:'Saint-Michel', fr:'Saint-Michel'}, season:'winter', mood:'day', style:'brick', lm:'church',
     fact:{en:'Boulevard Saint-Michel crosses the whole neighbourhood from south to north.',
           fr:'Le boulevard Saint-Michel traverse tout le quartier du sud au nord.'}},
    {id:'tohu', name:'La TOHU', area:{en:'Saint-Michel', fr:'Saint-Michel'}, season:'summer', mood:'night', style:'glass', lm:'festival',
     fact:{en:'La TOHU is a round hall built for circus shows.',
           fr:'La TOHU est une salle ronde construite pour les spectacles de cirque.'}},
    {id:'cirque', name:'École nationale de cirque', area:{en:'Saint-Michel', fr:'Saint-Michel'}, season:'spring', mood:'golden', style:'glass', lm:'fountain',
     fact:{en:'Acrobats from around the world train at Montréal’s National Circus School.',
           fr:'Des acrobates du monde entier s’entraînent à l’École nationale de cirque de Montréal.'}},
    {id:'stmichel', name:'Saint-Michel', station:'Saint-Michel', area:{en:'Saint-Michel', fr:'Saint-Michel'}, season:'fall', mood:'morning', style:'brick', lm:'church',
     fact:{en:'Saint-Michel is the end of the blue line.',
           fr:'Saint-Michel est le terminus de la ligne bleue.'}},
    {id:'sherbrookeouest', name:'Rue Sherbrooke Ouest', area:{en:'Notre-Dame-de-Grâce', fr:'Notre-Dame-de-Grâce'}, season:'winter', mood:'dusk', style:'greystone', lm:'oratory',
     fact:{en:'Rue Sherbrooke crosses most of the island, about 30 km from end to end.',
           fr:'La rue Sherbrooke traverse presque toute l’île, environ 30 km d’un bout à l’autre.'}},
    {id:'westmountpark', name:'Parc Westmount', area:{en:'Westmount', fr:'Westmount'}, season:'spring', mood:'morning', style:'victorian', lm:'oratory', water:true,
     fact:{en:'The library in Westmount Park opened in 1899.',
           fr:'La bibliothèque du parc Westmount a ouvert en 1899.'}},
    {id:'monkland', name:'Avenue Monkland', area:{en:'Notre-Dame-de-Grâce', fr:'Notre-Dame-de-Grâce'}, season:'summer', mood:'golden', style:'brick', lm:'church',
     fact:{en:'Avenue Monkland is the café street of Notre-Dame-de-Grâce.',
           fr:'L’avenue Monkland est la rue des cafés de Notre-Dame-de-Grâce.'}},
    {id:'westmountsq', name:'Westmount Square', area:{en:'Westmount', fr:'Westmount'}, season:'fall', mood:'dusk', style:'glass', lm:'pvm',
     fact:{en:'The black towers of Westmount Square were designed by Ludwig Mies van der Rohe.',
           fr:'Les tours noires de Westmount Square ont été conçues par Ludwig Mies van der Rohe.'}},
    {id:'vendome', name:'Vendôme', station:'Vendôme', area:{en:'Notre-Dame-de-Grâce', fr:'Notre-Dame-de-Grâce'}, season:'winter', mood:'morning', style:'brick', lm:'dome',
     fact:{en:'At Vendôme, the métro meets commuter trains.',
           fr:'À Vendôme, le métro rejoint les trains de banlieue.'}},
    {id:'beaudry', name:'Beaudry', station:'Beaudry', area:{en:'Le Village', fr:'Le Village'}, season:'summer', mood:'dusk', style:'triplex', lm:'garland',
     fact:{en:'Beaudry station has a long moving walkway that carries riders up to the street.',
           fr:'La station Beaudry a un long trottoir roulant qui monte les usagers jusqu’à la rue.'}},
    {id:'theatrestdenis', name:'Théâtre Saint-Denis', area:{en:'Latin Quarter', fr:'Quartier latin'}, season:'fall', mood:'night', style:'greystone', lm:'belltower',
     fact:{en:'Théâtre Saint-Denis has put on shows since 1916.',
           fr:'Le Théâtre Saint-Denis présente des spectacles depuis 1916.'}},
    {id:'stdenissud', name:'Rue Saint-Denis Sud', area:{en:'Latin Quarter', fr:'Quartier latin'}, season:'spring', mood:'golden', style:'victorian', lm:'belltower',
     fact:{en:'Students from UQAM fill the terraces of the Latin Quarter.',
           fr:'Les étudiants de l’UQAM remplissent les terrasses du Quartier latin.'}},
    {id:'grandebiblio', name:'Grande Bibliothèque', area:{en:'Latin Quarter', fr:'Quartier latin'}, season:'fall', mood:'day', style:'glass', lm:'fountain',
     fact:{en:'The Grande Bibliothèque, opened in 2005, lends books to all of Québec.',
           fr:'La Grande Bibliothèque, ouverte en 2005, prête des livres à tout le Québec.'}},
    {id:'emiliegamelin', name:'Parc Émilie-Gamelin', area:{en:'Latin Quarter', fr:'Quartier latin'}, season:'winter', mood:'night', style:'brick', lm:'festival',
     fact:{en:'Parc Émilie-Gamelin sits right beside Berri-UQAM station.',
           fr:'Le parc Émilie-Gamelin est juste à côté de la station Berri-UQAM.'}},
    {id:'tranquille', name:'Esplanade Tranquille', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'}, season:'summer', mood:'golden', style:'glass', lm:'festival',
     fact:{en:'Esplanade Tranquille is a public square with a skating rink in winter.',
           fr:'L’esplanade Tranquille est une place publique avec une patinoire en hiver.'}},
    {id:'jazz', name:'Rue Jeanne-Mance', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'}, season:'summer', mood:'night', style:'glass', lm:'festival',
     fact:{en:'Every summer the district hosts one of the biggest jazz festivals in the world.',
           fr:'Chaque été, le quartier accueille l’un des plus grands festivals de jazz au monde.'}},
    {id:'placefestivals', name:'Place des Festivals', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'}, season:'summer', mood:'night', style:'glass', lm:'fountain',
     fact:{en:'In summer, hundreds of fountain jets dance in Place des Festivals.',
           fr:'L’été, des centaines de jets d’eau dansent sur la place des Festivals.'}},
    {id:'mac', name:'Musée d’art contemporain', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'}, season:'spring', mood:'day', style:'glass', lm:'church',
     fact:{en:'Canada’s first museum of contemporary art opened in Montréal in 1964.',
           fr:'Le premier musée d’art contemporain du Canada a ouvert à Montréal en 1964.'}},
    {id:'stlaurentst', name:'Saint-Laurent', station:'Saint-Laurent', area:{en:'Quartier des spectacles', fr:'Quartier des spectacles'}, season:'fall', mood:'dusk', style:'glass', lm:'belltower',
     fact:{en:'Saint-Laurent station is on the green line, under the festival district.',
           fr:'La station Saint-Laurent est sur la ligne verte, sous le quartier des festivals.'}}
  ];
  var COUNT = P.length - 1;







  var photos = {}, onPhoto = null;
  function photo(p, kind){
    if(!p || !p.photo || typeof Image === 'undefined') return null;
    var src = 'photos/' + p.id + (kind === 'card' ? '' : '-band') + '.jpg', e = photos[src];
    if(!e){
      e = photos[src] = {img:new Image(), ok:false};
      e.img.decoding = 'async';
      e.img.onload = function(){ e.ok = true; if(onPhoto) onPhoto(p, kind); };
      e.img.onerror = function(){ e.bad = true; };
      e.img.src = src;
    }
    e.t = ++photoN; if(Object.keys(photos).length > 8){ var old = Object.keys(photos).sort(function(a, b){ return photos[a].t - photos[b].t; }); while(old.length > 6) delete photos[old.shift()]; }
    return e.ok ? e.img : null;
  }
  var photoN = 0;
  function photoSrc(p){ return p && p.photo ? 'photos/' + p.id + '.jpg' : null; }
  function photoBy(p){ return p && p.photo ? p.photo.by ? lang(p.photo.by) : '' : ''; }
  function drawPhoto(c, img, x, y, w, h, fx, fy){
    var s = Math.max(w/img.width, h/img.height), sw = w/s, sh = h/s;
    var sx = Math.max(0, Math.min(img.width - sw, img.width*fx - sw/2));
    var sy = Math.max(0, Math.min(img.height - sh, img.height*fy - sh/2));
    c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  var current = null;


  var LAP_SEASON = {spring:'summer', summer:'fall', fall:'winter', winter:'winter'};
  var LAP_MOOD = {morning:'golden', day:'dusk', golden:'night', dusk:'morning', night:'day'};
  var lapCache = {};



  var WALK = [
    'squarevictoria callieres placedarmes stpaul jacquescartierpl ramezay champdemars bonsecours',
    'stlaurent princearthur carrestlouis duluth stdenis montroyal avemontroyal laurier lafontaine',
    'oratory queenmary cdnchemin udem roger castors camillienhoude chalet kondiaronk tamtams mcgill',
    'peelbasin silo5 kingedward vieuxport quaijc horloge jacquescartier',
    'jarry castelnau petiteitalie jeantalon villeray plazasthubert beaubien rosemont beaubienrue rosemontst masson angus',
    'iledessoeurs habitat concorde bassinolympique floralies circuit plagejd jeandrapeau',
    'placedesarts mac jazz placefestivals tranquille chinatown stlaurentst stdenissud theatrestdenis grandebiblio berri emiliegamelin beaudry village',
    'vieuxlachine marchelachine renelevesque rapides angrignon bdlasalle plageverdun deleglise rueleglise verdun sthenri sqcartier stambroise notredameouest lionelgroulx oscarpeterson charlevoix stgabriel griffintown darling victoria',
    'outremont bernard parcoutremont avparc mileend fairmount',
    'sherbrookeouest monkland vendome snowdon westmountpark westmountsq beauxarts windsor peel dorchester souterrain stecatherine ontario marchemaisonneuve pieix biodome olympic viau maisonneuvepark gouin henribourassa fleury visitation eglisevisitation bdstmichel stmichel fredericback tohu cirque'
  ].map(function(t){ return t.split(' '); }), BYID = {};
  P.forEach(function(q){ if(q && q.id) BYID[q.id] = q; });
  function walkAt(stop){
    var i = Math.max(1, stop) - 1, ch = Math.floor(i/25), L = WALK[ch % WALK.length], turn = Math.floor(ch/WALK.length), k = i % 25, m = L.length, span, pos, n, j;
    if(m >= 25){ pos = (turn*25 + k) % m; n = Math.floor((turn*25 + k)/m); return {id:L[pos], n:n}; }
    span = 2*m - 2; j = k % span; pos = j < m ? j : span - j; for(n = 0, j = 0; j < k; j++){ var q = j % span; if((q < m ? q : span - q) === pos) n++; }
    return {id:L[pos], n:n + turn*2}; }
  function forStop(stop){
    var w = walkAt(stop), base = BYID[w.id] || P[1], lap = w.n;
    if(!lap) return base;
    var key = base.id + '#' + lap;
    if(!lapCache[key]){
      var v = {}, k;
      for(k in base) v[k] = base[k]; v.again = lap;
      for(k = 0; k < lap; k++){ v.season = LAP_SEASON[v.season] || v.season; v.mood = LAP_MOOD[v.mood] || v.mood; }
      lapCache[key] = v;
    }
    return lapCache[key];
  }

  function forDay(dayIndex){ return P[(((dayIndex*7) % COUNT) + COUNT) % COUNT + 1]; }
  function enter(place){
    current = place || null;
    C.setPlaceSeason(current ? current.season : null);
    if(current && current.photo){ photo(current, 'band'); photo(current, 'card'); }
  }
  function leave(){ enter(null); }
  function moodId(p){ return C.night ? 'night' : p && MOODS[p.mood] ? p.mood : 'day'; }
  function mood(){ return current ? MOODS[moodId(current)] : MOODS.day; }
  function lang(o){ return o ? (o[C.save.lang] || o.en) : ''; }
  function skyOf(m){ return m.sky || C.season().sky; }


  function mix(a, b, f){
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255)*(1 - f) + ((pb >> 16) & 255)*f);
    var g = Math.round(((pa >> 8) & 255)*(1 - f) + ((pb >> 8) & 255)*f);
    var bl = Math.round((pa & 255)*(1 - f) + (pb & 255)*f);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }
  function hash(i){ var x = Math.sin(i*127.1 + 311.7)*43758.5453; return x - Math.floor(x); }



  var tinted = {};
  function landmarkImage(id, m){
    var K = window.Kit3D;
    if(!id || !K || !K.available() || !K.landmarkSprite) return null;
    var sp = K.landmarkSprite(id);
    if(!sp) return null;
    var key = id + C.seasonId() + m.id + (K.fxVersion ? K.fxVersion() : 0);
    if(tinted[key]) return tinted[key];
    var out = {w:sp.w, h:sp.h, ax:sp.ax, ay:sp.ay, img:sp.img};
    if(m.tint){
      var cv = document.createElement('canvas'); cv.width = sp.img.width; cv.height = sp.img.height;
      var c = cv.getContext('2d');
      c.drawImage(sp.img, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = m.id === 'night' ? 'rgba(20,30,80,.42)' : m.tint; c.fillRect(0, 0, cv.width, cv.height);
      out.img = cv;
    }
    return (tinted[key] = out);
  }



  function silhouette(c, id, x, y, H, col, det){
    var u = H/40;
    c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = col;
    function R(x0, y0, w, h){ c.fillRect(x0, -y0 - h, w, h); }
    function T(pts){ c.beginPath(); pts.forEach(function(p, i){ i ? c.lineTo(p[0], -p[1]) : c.moveTo(p[0], -p[1]); }); c.closePath(); c.fill(); }
    function D(cx, cy, r){ c.beginPath(); c.arc(cx, -cy, r, Math.PI, 0); c.fill(); }
    function O(cx, cy, r){ c.beginPath(); c.arc(cx, -cy, r, 0, Math.PI*2); c.fill(); }
    switch(id){
      case 'basilica': R(-16, 0, 32, 22); T([[-8, 22], [8, 22], [0, 27]]); R(-14, 0, 7, 38); R(7, 0, 7, 38); break;
      case 'olympic': c.beginPath(); c.ellipse(6, 0, 30, 10, 0, Math.PI, 0); c.fill(); T([[-26, 0], [-18, 0], [12, 36], [4, 40]]); break;
      case 'biosphere': O(0, 14, 17); break;
      case 'clocktower': R(-3, 0, 6, 32); R(-4, 28, 8, 6); T([[-3, 34], [3, 34], [0, 39]]); c.fillStyle = det; O(0, 31, 2); break;
      case 'oratory': R(-18, 0, 36, 18); R(-8, 18, 16, 6); D(0, 24, 10); R(-1, 34, 2, 5); break;
      case 'pvm': R(-4, 0, 8, 36); R(-10, 0, 20, 36*0.0 + 34); c.fillStyle = det; O(0, 38, 2); break;
      case 'atwater': R(-20, 0, 40, 9); R(-4, 0, 8, 26); R(-2.5, 26, 5, 5); T([[-2, 31], [2, 31], [0, 36]]); break;
      case 'bridge': R(-40, 10, 80, 1.5); c.lineWidth = 2; c.strokeStyle = col; c.beginPath(); c.moveTo(-26, -11); c.quadraticCurveTo(0, -42, 26, -11); c.stroke(); R(-22, 0, 3, 10); R(19, 0, 3, 10); break;
      case 'champlain': R(-40, 8, 80, 1.5); T([[-2, 0], [2, 0], [0.8, 38], [-0.8, 38]]); c.lineWidth = 0.6; c.strokeStyle = col; for(var i = 1; i < 7; i++){ c.beginPath(); c.moveTo(0, -20 - i*2.6); c.lineTo(-6 - i*5, -9); c.moveTo(0, -20 - i*2.6); c.lineTo(6 + i*5, -9); c.stroke(); } break;
      case 'cross': c.beginPath(); c.ellipse(0, 0, 40, 16, 0, Math.PI, 0); c.fill(); c.fillStyle = det; R(1, 14, 1.6, 20); R(-3, 28, 10, 1.6); break;
      case 'cityhall': R(-24, 0, 48, 14); R(-5, 0, 10, 30); T([[-6, 30], [6, 30], [4, 35], [-4, 35]]); R(-24, 0, 8, 17); R(16, 0, 8, 17); break;
      case 'gate': R(-12, 0, 2, 11); R(-5, 0, 2, 13); R(3, 0, 2, 13); R(10, 0, 2, 11); T([[-15, 13], [15, 13], [11, 15], [-11, 15]]); T([[-9, 16], [9, 16], [6, 18.5], [-6, 18.5]]); break;
      case 'artnouveau': c.lineWidth = 1.2; c.strokeStyle = col; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-8, -18, -4, -17); c.moveTo(8, 0); c.quadraticCurveTo(8, -18, 4, -17); c.stroke(); R(-8, 12, 16, 2.5); c.fillStyle = det; O(-4, 15.5, 1.6); O(4, 15.5, 1.6); break;
      case 'campus': R(-20, 0, 40, 12); D(0, 14, 4); R(-1, 18, 2, 3); R(-10, 0, 2, 8); R(8, 0, 2, 8); break;
      case 'church': R(-8, 0, 16, 18); R(-3, 0, 6, 30); T([[-3, 30], [3, 30], [0, 44]]); break;
      case 'campanile': R(-14, 0, 18, 14); T([[-14, 14], [4, 14], [-5, 19]]); R(8, 0, 5, 32); T([[7.5, 32], [13.5, 32], [10.5, 36]]); break;
      case 'belltower': R(-4, 0, 28, 12); R(-14, 0, 8, 28); T([[-14, 28], [-6, 28], [-10, 48]]); break;
      case 'dome': R(-11, 0, 22, 14); D(0, 14, 9); R(13, 0, 4, 30); D(15, 30, 2.2); break;
      case 'festival': R(-20, 0, 40, 14); c.fillStyle = det; for(var k = 0; k < 9; k++) R(-20 + k*5, 0, 1, 14 + (k % 2)*2); break;
      case 'garland': c.fillStyle = det; for(var j = 0; j <= 16; j++) O(-24 + j*3, 24 - 6*Math.sin(j/16*Math.PI), 1.3); break;
      case 'rink': c.beginPath(); c.ellipse(0, 0, 26, 4, 0, 0, Math.PI*2); c.fill(); R(14, 0, 8, 5); T([[13, 5], [23, 5], [18, 9]]); break;
      case 'fountain': R(-8, 0, 16, 2); R(-1, 2, 2, 5); R(-4, 7, 8, 1); c.fillStyle = det; T([[-0.6, 8], [0.6, 8], [0, 12]]); break;
      case 'market': for(var s = 0; s < 4; s++){ R(-22 + s*11, 0, 9, 3); T([[-23 + s*11, 5], [-12 + s*11, 5], [-13 + s*11, 7], [-22 + s*11, 7]]); } break;
      case 'botanic': c.beginPath(); c.ellipse(0, 0, 20, 7, 0, Math.PI, 0); c.fill(); D(0, 0, 9); break;
      case 'habitat': [[-14, 0], [-2, 0], [10, 0], [-8, 3], [4, 3], [-2, 6], [-6, 9]].forEach(function(b){ R(b[0], b[1]*1.1, 11, 3.2); }); break;
    }
    c.restore();
  }


  var STYLE2 = {
    triplex:{walls:['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f'], trim:'#f7f1e6', stairs:true},
    brick:{walls:['#a4442c','#d8b25a','#6e4636','#cf7a48','#8f8a84','#b04a35'], trim:'#efe6d6', stairs:true, bricks:true},
    greystone:{walls:['#b9b3a7','#a9a397','#c4beb2','#9f9a90'], trim:'#e7e1d5', cornice:true},
    victorian:{walls:['#e5809f','#5fb8a3','#f0c64a','#6f8fdc','#ee8f55','#a57bd6'], trim:'#ffffff', gable:true},
    glass:{walls:['#4f7896','#5d86a8','#3f6585','#6f97b5'], trim:'#cfdbe6', tower:true},
    chinatown:{walls:['#b8312a','#c9472e','#a32a2a','#d0603a'], trim:'#f2c14e', eaves:true},
    park:{trees:true}
  };
  function drawRow(c, x0, base, w, h, style, m, seed){
    var S = STYLE2[style] || STYLE2.triplex, sn = C.season(), night = m.glow >= 0.8;
    var winOn = night ? '#ffd98a' : m.glow > 0.3 ? '#ffe2a8' : 'rgba(255,255,255,.78)';
    var winOff = night ? '#2a3554' : m.glow > 0.3 ? '#5b5470' : 'rgba(255,255,255,.55)';
    var dark = m.tint || null, i, x, bw;
    if(S.trees){
      for(i = 0, x = x0 - 10; x < x0 + w + 20; i++, x += 34){
        var th = h*(0.55 + hash(i + seed)*0.35);
        c.fillStyle = '#6a4a30'; c.fillRect(x + 14, base - th*0.35, 4, th*0.35);
        c.fillStyle = sn.leaves || '#2f6f48'; c.beginPath(); c.arc(x + 16, base - th*0.62, th*0.36, 0, Math.PI*2); c.fill();
        if(!sn.leaves){ c.fillStyle = '#f8fcff'; c.beginPath(); c.arc(x + 14, base - th*0.72, th*0.16, 0, Math.PI*2); c.fill(); }
      }
      return;
    }
    for(i = 0, x = x0 - 8; x < x0 + w + 8; i++, x += bw + 4){
      bw = S.tower ? 40 + hash(i + seed)*18 : 56;
      var bh = S.tower ? h*(0.75 + hash(i*3 + seed)*0.25) : h*(0.62 + (i % 3)*0.14);
      var col = S.walls[(i + seed) % S.walls.length], top = base - bh;
      c.fillStyle = col; c.fillRect(x, top, bw, bh);
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, top, 6, bh);
      if(S.bricks){
        c.strokeStyle = 'rgba(60,20,10,.18)'; c.lineWidth = 1;
        for(var by = top + 5; by < base; by += 6){ c.beginPath(); c.moveTo(x, by + .5); c.lineTo(x + bw, by + .5); c.stroke(); }
      }
      if(S.tower){
        for(var gy = top + 6; gy < base - 4; gy += 9) for(var gx = x + 5; gx < x + bw - 6; gx += 8){
          c.fillStyle = hash(gx*0.13 + gy*0.71) < (night ? 0.5 : 0.15) ? winOn : 'rgba(210,232,248,' + (night ? .12 : .4) + ')';
          c.fillRect(gx, gy, 5, 6);
        }
        c.fillStyle = S.trim; c.fillRect(x - 1, top - 3, bw + 2, 3);
        continue;
      }

      for(var f = 0; f < 3; f++){
        var wy = top + 8 + f*(bh - 14)/3;
        if(wy + 12 > base - 4) break;
        for(var k = 0; k < 2; k++){
          var wx = x + 10 + k*24;
          c.fillStyle = hash(i*5 + f*2 + k + seed) < (night ? 0.7 : 0.35) ? winOn : winOff;
          C.rrect(c, wx, wy, 12, Math.min(15, (bh - 14)/3 - 5), 2.5); c.fill();
          if(S.cornice){ c.fillStyle = S.trim; c.fillRect(wx - 2, wy - 3, 16, 2.5); }
        }
      }
      if(S.stairs){
        c.strokeStyle = '#2f3a47'; c.lineWidth = 2; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x + bw - 6, base); c.lineTo(x + bw - 16, base - 14); c.lineTo(x + bw - 6, base - 22); c.stroke();
      }
      if(S.cornice){ c.fillStyle = S.trim; c.fillRect(x - 2, top - 4, bw + 4, 5); }
      if(S.gable){
        c.fillStyle = mix(col, '#3a2a3a', .35); C.poly(c, [[x - 2, top], [x + bw + 2, top], [x + bw/2, top - 18]]); c.fill();
        c.fillStyle = S.trim; C.poly(c, [[x + 8, top], [x + bw - 8, top], [x + bw/2, top - 12]]); c.fill();
        c.fillStyle = col; C.poly(c, [[x + 11, top], [x + bw - 11, top], [x + bw/2, top - 9]]); c.fill();
      }
      if(S.eaves){
        c.fillStyle = '#2f7a5a'; C.poly(c, [[x - 6, top + 14], [x + bw + 6, top + 14], [x + bw, top + 9], [x, top + 9]]); c.fill();
        c.fillStyle = '#ff4a3a'; [x + 12, x + bw - 12].forEach(function(lx){ c.beginPath(); c.ellipse(lx, top + 22, 4, 5, 0, 0, Math.PI*2); c.fill(); });
      }
      if(sn.snowRoof && !S.gable){ c.fillStyle = '#f8fcff'; c.fillRect(x - 2, top - 3, bw + 4, 5); }
      else if(sn.snowRoof){ c.fillStyle = '#f8fcff'; C.poly(c, [[x + bw/2 - 6, top - 14], [x + bw/2 + 6, top - 14], [x + bw/2, top - 18]]); c.fill(); }
    }
    if(dark && !night){ c.fillStyle = m.id === 'golden' ? 'rgba(255,150,60,.08)' : 'rgba(60,40,110,.12)'; c.fillRect(x0, base - h - 20, w, h + 20); }
  }





  function borrow(p){
    if(!p || p.photo) return p;
    var all = P.filter(function(q){ return q && q.photo; }), ar = lang(p.area), same = all.filter(function(q){ return lang(q.area) === ar; });
    var pool = same.length ? same : all, h = 7, i;
    for(i = 0; i < String(p.id).length; i++) h = (h*31 + String(p.id).charCodeAt(i)) | 0;
    return pool.length ? pool[Math.abs(h) % pool.length] : p;
  }
  function drawBand(c, x, y, w, h, o){
    o = o || {};
    var p0 = o.place || current, p = o.photo === false ? p0 : borrow(p0), m = p ? MOODS[moodId(p)] : MOODS.day, sn = C.season();
    var sky = skyOf(m), i;
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    var pic = o.photo === false ? null : photo(p, 'band');
    drawBand.last = pic ? p : null;
    if(pic){
      drawPhoto(c, pic, x, y, w, h, p.photo.fx != null ? p.photo.fx : 0.5, p.photo.fy != null ? p.photo.fy : 0.5);
      if(m.tint){ c.globalAlpha = 0.6; c.fillStyle = m.tint; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
      var fade = c.createLinearGradient(0, y + h*0.72, 0, y + h);
      fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,.18)');
      c.fillStyle = fade; c.fillRect(x, y + h*0.72, w, h*0.28);
      c.restore();
      return true;
    }
    var g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, sky[0]); g.addColorStop(0.55, sky[1]); g.addColorStop(1, sky[2]);
    if(o.sky !== false){ c.fillStyle = g; c.fillRect(x, y, w, h); }

    if(o.sky === false){}
    else if(m.moon){
      for(i = 0; i < 40; i++){ c.fillStyle = 'rgba(255,255,255,' + (0.35 + hash(i)*0.5) + ')'; c.fillRect(x + hash(i*3)*w, y + hash(i*7)*h*0.6, 1.4, 1.4); }
      c.fillStyle = '#f4f1dc'; c.beginPath(); c.arc(x + w*m.moon[0], y + h*m.moon[1], Math.min(14, h*0.09), 0, Math.PI*2); c.fill();
      c.fillStyle = sky[0]; c.beginPath(); c.arc(x + w*m.moon[0] + 5, y + h*m.moon[1] - 3, Math.min(12, h*0.08), 0, Math.PI*2); c.fill();
    } else if(m.sunAt){
      var sx = x + w*m.sunAt[0], sy = y + h*m.sunAt[1], sr = Math.min(22, h*0.12);
      var sg = c.createRadialGradient(sx, sy, sr*0.4, sx, sy, sr*3);
      sg.addColorStop(0, m.sunCol); sg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, sr*3, 0, Math.PI*2); c.fill();
      c.fillStyle = m.sunCol; c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI*2); c.fill();
    } else {
      c.fillStyle = 'rgba(255,255,255,.7)';
      [[0.2, 0.22], [0.66, 0.14]].forEach(function(q){
        var cx = x + w*q[0], cy = y + h*q[1];
        c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI*2); c.arc(cx + 12, cy + 2, 8, 0, Math.PI*2); c.arc(cx - 11, cy + 3, 7, 0, Math.PI*2); c.fill();
      });
    }
    var base = y + h, nearH = o.near === false ? 0 : Math.min(h*0.42, 70);
    var horizon = base - nearH - (p && p.water && o.water !== false ? h*0.06 : 0);

    var haze = m.haze || sky[1], farCol = mix(haze, '#5a6a86', m.glow >= 0.8 ? .55 : .32);
    var tall = p && p.style === 'glass', xx;
    for(i = 0, xx = x - 10; o.far !== false && xx < x + w; i++){
      var bw = 18 + hash(i + 9)*26, bh = h*(tall ? 0.2 + hash(i*2)*0.32 : 0.1 + hash(i*2)*0.16);
      c.fillStyle = farCol; C.rrect(c, xx, horizon - bh, bw, bh + 6, Math.min(5, bw*0.2)); c.fill();
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(xx + 1, horizon - bh + 2, bw*0.35, bh);
      if(m.glow >= 0.8){ c.fillStyle = 'rgba(255,217,138,.55)'; for(var wy2 = horizon - bh + 4; wy2 < horizon - 3; wy2 += 6) for(var wx2 = xx + 3; wx2 < xx + bw - 3; wx2 += 6) if(hash(wx2*0.3 + wy2) < 0.25) c.fillRect(wx2, wy2, 2, 3); }
      xx += bw + 2;
    }

    if(p && p.water && o.water !== false){
      var wg = c.createLinearGradient(0, horizon, 0, base - nearH);
      wg.addColorStop(0, m.glow >= 0.8 ? '#1d2f5a' : mix(sky[1], '#2f6f9f', .55)); wg.addColorStop(1, m.glow >= 0.8 ? '#132244' : mix(sky[2], '#1f5f8f', .6));
      c.fillStyle = sn.id === 'winter' ? mix('#dfeaf4', haze, .2) : wg;
      c.fillRect(x, horizon, w, base - nearH - horizon + 2);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
      for(i = 0; i < 6; i++){ var ly = horizon + 3 + i*3, lx = x + hash(i)*w*0.8; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 20 + hash(i + 3)*30, ly); c.stroke(); }
    }

    if(p && p.lm && o.landmark !== false){
      var lmH = h*(p.lmH || 0.78)*(o.lmScale || 1), lx2 = x + w*(o.lmAt != null ? o.lmAt : p.lmAt != null ? p.lmAt : 0.5);
      var standY = (p.water && p.lm !== 'bridge' && p.lm !== 'champlain') ? horizon + 2 : p.lm === 'bridge' || p.lm === 'champlain' ? base - nearH + 2 : horizon + 3;
      var img = landmarkImage(p.lm, m);
      if(img){
        var s = lmH/img.h, dw = img.w*s;
        if(dw > w*1.1){ s *= w*1.1/dw; }
        c.drawImage(img.img, lx2 - img.ax*s, standY - img.ay*s, img.w*s, img.h*s);
      } else {
        var sc = m.glow >= 0.8 ? '#3a4a78' : mix(haze, '#4c5a74', .5);
        silhouette(c, p.lm, lx2, standY, lmH*0.92, sc, m.glow >= 0.8 ? '#ffe9a8' : '#ffffff');
      }
    }

    if(nearH > 0){
      drawRow(c, x, base, w, nearH, (p && p.style) || 'triplex', m, (p && p.id ? p.id.length : 0) + (o.seed || 0));
      c.fillStyle = o.ground || sn.ground; c.fillRect(x, base - 2, w, 2);
    }


    if(C.clayFlat) C.clayFlat(c, x, y, w, h, null, 0.85);
    c.restore();
  }


  function drawPlaque(c, cx, cy, maxW, ph, name, word){
    c.save();
    c.font = Math.round(ph*0.42) + 'px "Fredoka", "Poppins Text", sans-serif';
    var pw = Math.min(maxW, Math.max(120, c.measureText(name).width + 44)), px = cx - pw/2, py = cy - ph/2;
    var im = C.uiImg && C.uiImg('bc_plaque');
    if(im){
      C.softRect(c, px + 2, py + 3, pw, ph, 10, .24);
      C.nineSlice(c, im, 0, 0, im.width, im.height, px, py, pw, ph, 50, Math.min(ph*0.2, pw*0.12));
    } else {
      C.softRect(c, px + 2, py + 3, pw, ph, 10, .28);
      c.fillStyle = '#1b2331'; C.rrect(c, px, py, pw, ph, 10); c.fill();
      c.strokeStyle = '#e9eef5'; c.lineWidth = 2; C.rrect(c, px + 3, py + 3, pw - 6, ph - 6, 8); c.stroke();
    }
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 ' + Math.max(7, Math.round(ph*0.22)) + 'px "Poppins Text", sans-serif';
    c.fillText(word || 'Métro', cx, py + ph*0.3);
    c.font = Math.round(ph*0.4) + 'px "Fredoka", "Poppins Text", sans-serif';
    C.fitText(c, name, cx, py + ph*0.66, pw - 22);
    c.restore();
  }



  function shade(c, x, y, w, h){
    var m = mood();
    var col = m.id === 'night' ? 'rgba(16,24,64,.26)' : m.id === 'dusk' ? 'rgba(70,46,120,.14)' : m.id === 'golden' ? 'rgba(255,150,60,.08)' : null;
    if(!col) return;
    c.fillStyle = col; c.fillRect(x, y, w, h);
  }

  window.Places = {
    MOODS:MOODS, list:P, count:COUNT,
    forStop:forStop, WALK:WALK, forDay:forDay, enter:enter, leave:leave,
    current:function(){ return current; }, mood:mood, sky:function(){ return skyOf(mood()); },
    name:function(p){ return (p || current || {}).name || ''; },
    area:function(p){ return lang((p || current || {}).area); },
    fact:function(p){ return lang((p || current || {}).fact); },
    drawBand:drawBand, drawRow:drawRow, drawPlaque:drawPlaque, silhouette:silhouette, mix:mix, shade:shade,
    photo:photo, photoSrc:photoSrc, photoBy:photoBy, drawPhoto:drawPhoto,
    onPhoto:function(fn){ onPhoto = fn; }
  };
})();
