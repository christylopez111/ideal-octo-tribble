

window.Core = (function(){
  'use strict';


  var COLORS = [
    {c:'#e23a48', d:'#a3271f', l:'#ff9d95', shape:'circle'},
    {c:'#2f6fe0', d:'#1c469c', l:'#8db2f5', shape:'square'},
    {c:'#f4c430', d:'#b08a0b', l:'#ffe58c', shape:'tri',    arrowEdge:'rgba(120,84,0,.75)'},
    {c:'#36b44a', d:'#1f7a2f', l:'#8be096', shape:'diamond'},
    {c:'#a548d0', d:'#66299a', l:'#c9a0f2', shape:'star'},
    {c:'#ff7a1a', d:'#b65a06', l:'#ffc07f', shape:'plus'},
    {c:'#26bfd6', d:'#10849a', l:'#8ae6f2', shape:'hex'},
    {c:'#ee5fae', d:'#a92d70', l:'#f8a8d3', shape:'ring'},
    {c:'#eef1f5', d:'#98a2b0', l:'#ffffff', shape:'x', arrow:'#4a556b', arrowEdge:'rgba(255,255,255,.9)'}
  ];





  function pastelRGB(r, g, b, amt){
    function lin(u){ return u <= 0.04045 ? u/12.92 : Math.pow((u + 0.055)/1.055, 2.4); }
    function enc(u){ u = Math.max(0, Math.min(1, u)); return u <= 0.0031308 ? u*12.92 : 1.055*Math.pow(u, 1/2.4) - 0.055; }
    var R = lin(r), G = lin(g), B = lin(b);
    var l = Math.cbrt(0.4122214708*R + 0.5363325363*G + 0.0514459929*B),
        m = Math.cbrt(0.2119034982*R + 0.6806995451*G + 0.1073969566*B),
        s = Math.cbrt(0.0883024619*R + 0.2817188376*G + 0.6299787005*B);
    var L = 0.2104542553*l + 0.7936177850*m - 0.0040720468*s,
        A = 1.9779984951*l - 2.4285922050*m + 0.4505937099*s,
        Bb = 0.0259040371*l + 0.7827717662*m - 0.8086757660*s;
    var C = Math.sqrt(A*A + Bb*Bb), k = Math.max(0, Math.min(1, (C - 0.03)/0.08));
    k = k*k*(3 - 2*k)*amt;
    var dark = Math.min(1, L/0.35);
    L = L + (0.93 - L)*0.34*k*dark;
    var sc = 1 - 0.3*k; A *= sc; Bb *= sc;
    l = L + 0.3963377774*A + 0.2158037573*Bb; m = L - 0.1055613458*A - 0.0638541728*Bb; s = L - 0.0894841775*A - 1.2914855480*Bb;
    l = l*l*l; m = m*m*m; s = s*s*s;
    return [enc(4.0767416621*l - 3.3077115913*m + 0.2309699292*s),
            enc(-1.2684380046*l + 2.6097574011*m - 0.3413193965*s),
            enc(-0.0041960863*l - 0.7034186147*m + 1.7076147010*s)];
  }
  function softHex(hex, amt){
    if(typeof hex !== 'string' || hex.charAt(0) !== '#' || hex.length !== 7) return hex;
    var n = parseInt(hex.slice(1), 16), o = pastelRGB((n >> 16 & 255)/255, (n >> 8 & 255)/255, (n & 255)/255, amt == null ? 1 : amt);
    return '#' + o.map(function(u){ var v = Math.round(u*255).toString(16); return v.length < 2 ? '0' + v : v; }).join('');
  }

  var SOFT = {};


  COLORS.forEach(function(k){ k.c = softHex(k.c, 1.3); k.l = softHex(k.l, 1.0); k.d = softHex(k.d, 0.6); SOFT[k.c] = SOFT[k.l] = SOFT[k.d] = 1; });
  function isSoft(hex){ return typeof hex === 'string' && SOFT[hex.toLowerCase()] === 1; }




  (function(){
    if(typeof CanvasRenderingContext2D === 'undefined' || typeof CanvasGradient === 'undefined') return;
    var P = CanvasRenderingContext2D.prototype, cache = {}, n = 0, AMT = 0.8;
    var RGB = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/;
    function soft(v){
      if(typeof v !== 'string') return v;
      var r = cache[v]; if(r !== undefined) return r;
      r = v;
      var c0 = v.charAt(0), m;
      if(c0 === '#'){
        var h = v.length === 4 ? '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : v.length === 7 ? v : null;
        if(h && !isSoft(h)) r = softHex(h.toLowerCase(), AMT);
      } else if(c0 === 'r' && (m = RGB.exec(v))){
        var o = pastelRGB(m[1]/255, m[2]/255, m[3]/255, AMT);
        r = 'rgba(' + Math.round(o[0]*255) + ',' + Math.round(o[1]*255) + ',' + Math.round(o[2]*255) + ',' + (m[4] == null ? 1 : m[4]) + ')';
      }
      if(++n > 3000){ cache = {}; n = 0; }
      cache[v] = r;
      return r;
    }
    ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(function(name){
      var d = Object.getOwnPropertyDescriptor(P, name);
      if(!d || !d.set || !d.configurable) return;
      Object.defineProperty(P, name, {configurable:true, enumerable:d.enumerable, get:d.get,
        set:function(v){ d.set.call(this, soft(v)); }});
    });
    var G = CanvasGradient.prototype, add = G.addColorStop;
    G.addColorStop = function(o, c){ return add.call(this, o, soft(c)); };
  })();
  var SKINS = ['#f6d5b8','#e6b088','#c98c5e','#9a6342','#6b4429'];
  var COST  = {stop:100, tow:150, hint:120, undo:60, allstop:90, zoom:80, hat:80, magnet:60, revive:100};


  var STR = {
    en:{
      profile:'Profile', yourProfile:'Your profile', nameQ:'What should we call you?', nameHiN:'Nice to meet you, {name}!', hiAm:'Good morning!', hiAmN:'Good morning, {name}!', hiPm:'Good afternoon!', hiPmN:'Good afternoon, {name}!', hiEve:'Good evening!', hiEveN:'Good evening, {name}!', hiBack:'Welcome back!', hiBackN:'Welcome back, {name}!', remindHi:'Détour!', remindHiN:'Hi {name}!',
      nameTxt:'Your name shows on your profile. Change it any time.', namePh:'Your name', roll:'Another idea', colourLbl:'Colour',
      saveName:'Let’s go!', saveBtn:'Save', skipNow:'Skip for now', editName:'Edit name', since:'Playing since {d}',
      stLevels:'Levels', stStars:'Stars', stCoins:'Coins', stBmx:'Best BMX', stTime:'Play time', stStreak:'Day streak',
      backup:'Back up progress', backupSub:'A code that brings your game back', backupTxt:'Copy this code and keep it somewhere safe, like a note or an email to yourself. Paste it here later to bring your progress back, on this phone or a new one.',
      copyCode:'Copy code', copied:'Copied!', restoreLbl:'Restore from a code', restorePh:'Paste your code here', restoreBtn:'Restore',
      restoreBad:'That code does not look right. Check that you copied all of it.', restoreQ:'Replace your progress with the one in this code?',
      restoreOk:'Progress restored', profileSub:'Your name, colour and stats',
      updCheck:'Check for updates', updSub:'New versions download by themselves', updBusy:'Downloading the new version…',
      updReady:'Update ready! Close the game completely (swipe it away from your recent apps), then open it again.', updNone:'You have the newest version',
      updApp:'This update needs the new app. Install it from the download page.', updFail:'Could not check right now. Try again later.',
      updAvail:'Update available', updAvailSub:'A new version is ready. Tap to restart into it.', updAvailTitle:'A new version of Détour! is ready',
      updAvailSub2:'A new version is ready. Tap to see how to switch to it.', updOld1:'Open your recent apps and swipe Détour! away, so it closes completely.', updOld2:'Open Détour! again. It starts on the new version.', updStep1:'Tap Restart now below.', updStep2:'The game reopens on the new version in a second or two.',
      updKeep:'Your stars, coins and levels stay just as they are.', updNow:'Restart now', updBarTxt:'New version ready', updBarBtn:'Restart', updRestarting:'Restarting…',
      updDone:'Updated to version {v}',
      safeMode:'The game closed unexpectedly last time, so it now uses lighter graphics to stay steady. You can change this in Settings, Display.',
      appName:'Détour!', tagline:'A Montréal puzzle game', love:'With love from Montréal',
      play:'Start', continueBtn:'Continue', home:'Home', postcards:'postcards', stopsDone:'stops', next:'Next level', retry:'Try again', done:'Done',
      level:'Level', hard:'Hard level', hardS:'Hard', left:'left', moves:'moves', best:'Best',
      gameBus:'Bus rush', gameSigns:'Sign poles', gameTraffic:'Downtown rush', gameFind:'Spot the change',
      allStop:'Officer', credits:'Cone model and sounds: Kenney (kenney.nl), CC0. Calm street music: MintoDog (opengameart.org), CC0. Fonts: Fredoka (Milena Brandão) and Poppins (Indian Type Foundry), SIL Open Font License', zoomBtn:'Loupe', seasonLbl:'Season', seasonAuto:'Auto', gfxLbl:'Graphics', gfxAuto:'Auto', gfxBest:'Best', gfxGood:'Good', gfxFast:'Fast', through:'through', crashTitle:'Crash!', crashSub:'Three crashes end the run. Wave the next car on when the street is free.',
      tooLate:'Too late, it is already in the box', jxHonk:'Beep! It goes', stuckTraffic:'Traffic is waiting. Tap the car with the stop sign to let it go.', tutTraffic:'The lights are out! When a car flashes red, tap it to STOP it before it crashes. When it turns green, tap it again to let it GO.',
      pts:'pts', needPts:'Not enough points', needPtsSub:'You scored {s}. You need {n}: wave the cars on as soon as the street is free.',
      tutFind:'The two photos are not quite the same. Tap each change, on either photo, before the clock runs out.', found:'found', missTitle:'Out of taps',
      missSub:'Look closer: compare the two scenes piece by piece.', nothingThere:'Nothing there',
      stopBtn:'+1 stop', tow:'Tow truck', hint:'Hint', undo:'Undo',
      restart:'Restart level', settings:'Settings', sound:'Sound', haptics:'Vibration',
      symbols:'Colour symbols', lang:'Langue / Language', testLevel:'Test a level', playLevel:'Play this level',
      reset:'Reset progress', resetArm:'Tap again to reset everything', saved:'Progress saves on this device.',
      cleared:'Street cleared!', wonBus:'Street cleared!', wonSigns:'Poles sorted!', wonTraffic:'All through!', wonFind:'All spotted!',
      earned:'coins earned', stars:'stars',
      stuck:'All stops are full', stuckSub:'No vehicle at the stops matches the next commuter’s tuque.',
      sgShuffle:'No moves left! The signs shuffle themselves. It costs one star.', stuckSigns:'No moves left', stuckSignsSub:'Every pole is full and nothing matches. Undo a move or restart.',
      full:'All stops are full', notEnough:'Not enough coins', noMoves:'No move from there',
      towHint:'Tap any vehicle to tow it to a free stop',
      extraStop:'Open a 5th stop', adStop:'A free 5th stop',
      adTitle:'A gift from Ti-Cône!',
      stopOpened:'5th stop open', frozen:'Frozen! Tap again',
      tutBus1:'Tap a vehicle. It drives the way its arrow points.',
      tutBus2:'Commuters board the vehicle that matches their tuque.',
      tutSign1:'Tap a pole to lift its top sign.', easierNext:'Next try: a little easier.',
      coSign:'Drag a sign onto the same sign', coSignEmpty:'Drag a sign to an empty pole', carsThrough:'cars through', coSignDrop:'Drop it on the same sign', coCarStop:'Tap this car to stop it',
      coCarGo:'Tap the car to wave it through', coWarnStop:'Tap to stop', coWarnGo:'Go!', coMetro:'Join the two stations of this colour', coMetroFill:'Lines must fill every square',
      coPlow:'Swipe to push the plow', coPlowIdle:'Clear every street', coBus:'Tap it. It drives where its arrow points.',
      coBusIdle:'This one can leave now', coFind:'Tap what changed', twChain:'Watch the line',
      twChainTxt:'From here on, cars behind a stopped car do not stop by themselves. Stop them too!', skipLvl:'Skip for now', skippedTxt:'Skipped. Come back any time.',
      tutSign2:'Drop it on a matching sign, or on an empty pole.',
      mapTitle:'Montréal', districtDone:'District restored!',
      postcard:'Postcard unlocked', locked:'Finish the stop before',
      backToMap:'Map', total:'Total', district:'District',
      d1:'City tour', d1sub:'All around the city, block by block',
      pc1:'Place Ville Marie',
      pc1txt:'The beacon on top sweeps the sky every night, and every Montrealer has used it to find their way home.',
      gameMetro:'Métro lines', gamePlow:'Snowplow', wonMetro:'All lines running!', wonPlow:'Streets cleared!',
      linesLbl:'lines', metroMap:'map', metroFill:'Every square of the map needs a line', metroStops:'Each line must serve its stations', metroTransfer:'At a transfer, two different lines must meet', metroCount:'Line {n} must cover exactly {k} squares', metroNightOpen:'The night line is awake!', metroNightShut:'Night line: finish all the other lines first', metroWorkOpen:'The work site is finished: the square is open!', metroWorkShut:'Work site: finish a line first', metroWorkShut2:'Work site: finish {n} lines first',
      tutMetro:'Drag from a station to the other station of the same colour. Lines cannot cross, and they must fill the map.',
      tutPlow:'Swipe to drive the plow. It slides until something stops it. Clear every street!',
      plowCleared:'cleared', plowBest:'Best possible: {n} moves',
      introBus:'Tap a car: it drives out where its arrow points. People get into the car of their colour!', introSigns:'Put the signs that are the same together on one pole!', introTraffic:'The lights are out! Wave the cars through without a crash.', introFind:'Two photos, almost the same. Find what changed!',
    introMetro:'Join the stations of the same colour. Fill the whole map!',
      twSnake:'Zigzag to fill', twSnakeTxt:'Every square needs a line. Zigzag to fill the gaps!',
      metroFillLine:'Squares left! Line {n} could wind through them', free:'Free',
      introPlow:'Swipe to drive. Clear the snow from every street!',
      twWork:'Construction season', twWorkTxt:'Road work! The number shows how many cars must leave before it packs up.',
      twMystery:'Snowed-in signs', twMysteryTxt:'Snow hides some signs. You see them once they reach the top of the pole.',
      twCop:'Police car!', twCopTxt:'A police car! Its siren works like the ambulance’s: let it through before it has to stop.',
      twAmb:'Ambulance!', twAmbTxt:'An ambulance! Let it through before it has to stop, and win a siren bonus.',
      twStations:'Stations', twStationsTxt:'Small stations! The line of the same colour must pass through them.',
      finale:'Finale', finaleTxt:'The last stop of the district. A tougher level, double the reward, and the postcard at the end.',
      newTag:'New!', letsGo:'Let’s go!', roadOpen:'Road open!', workLeft:'Road work: {n} more to go', sirenBonus:'Siren bonus!',
      daily:'Daily puzzle', dailySub:'A new Métro map every day', dailyDoneShort:'Done today, come back tomorrow', dailyDone:'Daily done!',
      streakDays:'days in a row', streakDay:'day in a row', dailyAgain:'Already done today. Come back tomorrow to keep your streak.',
      newShort:'New', dailyShort:'Tour', dailyReady:'Ready!', dailyIn:'New in {t}', mapBtn:'Map', postcardBtn:'Postcard', postcardTitle:'Postcard',
      pcAt:'At stop {n}', pcGot:'Collected!', pcLocked:'Finish the {d} (stop {n}) to collect this postcard.',
      m_win:'Win {n} levels', m_stars3:'Get 3 stars on {n} levels', m_hard:'Win {n} hard levels', mHard1:'Win a hard level',
      m_streak:'Win {n} levels in a row', m_tricks:'Land {n} BMX tricks', m_runcoins:'Grab {n} coins on the BMX',
      m_ride:'Ride {n} m in one endless ride', m_daily:'Finish the daily tour', m_coins:'Earn {n} coins',
      askBy:'{who} asks', mission:'Mission', missionDone:'Mission done!', goals:'Goals', cityT:'The whole city together', cityRib:'Together!', cityMine:'Your part this week: {m}', cityNone:'Every star anyone wins counts. Win your first!', cityGift:'Goal reached! A gift for everyone who helped.', cityOff:'Your stars don’t count yet: turn on Share play stats in Settings.', cityMore:'Thank you! The next goal is already waiting.', goalsSub:'{d}/3 done', newsLbl:'New!',
      rankLbl:'Rank {r} · +{p}% coins on every level', rank1Lbl:'Rank 1 · every rank up adds 5% more coins', openSetChest:'All 3 done! Open your chest', rankUp:'Rank {r}!',
      setHint:'Finish all 3 missions to open a chest and rank up.', starChest:'Star chest', open:'Open',
      repT:'Oops! The game closed by itself', repQ:'May I send a short report so it can be repaired? It tells the level, the game version and the phone model. Never your name.', repYes:'Yes, send it', repNo:'No thanks', repThanks:'Thank you! That helps a lot.', repRow:'Send error reports', repSub:'If something breaks: the level, the game version and the phone model. Never your name', credRow:'Credits', credSub:'The music, the sounds and a big thank you', wAskT:'Ti⁠-⁠Cône on your home screen?', wAsk:'A small widget shows your days in a row, your stars, and when your gift is ready. Your phone asks once more before it is added.', wAskYes:'Yes, show me', wAskNo:'No thanks', 
      gT:'Google account', gOff:'Keeps your progress in your own Google account. On a new phone, one tap brings it back.', gOn:'On. Last saved {t}, in your Google account.', gWait:'On. Google did not answer last time. The game tries again by itself.', gAgain:'Google wants your OK once more. Tap the button.', gPick:'Save with Google', gStop:'Turn off Google save', gStopT:'Turn off Google save?', gStopP:'Your progress on this phone stays. What about the copy in your Google account?', gKeepC:'Keep the copy', gDel:'Delete the copy', gGone:'Turned off. The copy is deleted.', gLeft:'Turned off. The copy stays in your account.', gSet:'Saved in your Google account!', gNo:'Google needs your OK to keep the save. Tick the box in Google’s window and try again.', gBad:'Google did not answer. Check the internet and try again.', gHint:'The game uses only its own save there. It does not ask for your name, your e-mail or your files.', gDoing:'Asking Google…', drFile:'File in Google Drive', grandLong:'What a big job!', grandBig:'You did it!', grandTime:'Done in {t}', ageT:'How old are you?', ageWhy:'Asked once. The number itself is not kept or sent.', ageOk:'OK', ageNo:'You can keep your progress in a folder on this phone.',
      drT:'Google Drive', drOff:'Keeps a copy in your own Google Drive too, so it is safe even if the phone is lost.', drOn:'On. Last saved {t}, in your Google Drive.', drWait:'On. Google Drive did not answer last time. The game tries again by itself.', drGone:'Google Drive was disconnected. Turn it on again.', drPick:'Save to Google Drive', drFind:'Bring back from Drive', drStop:'Turn off Google Drive', drHowT:'Save to Google Drive', drHow1:'Tap ☰ at the top left.', drHow2:'Tap Drive, then My Drive.', drHow3:'Tap Save.', drHowFT:'Bring back from Google Drive', drHowF3:'Tap the file “Detour backup”.', drGo:'Open the window', drSet:'Saved in your Google Drive! The file is called “Detour backup”.', bpDoing:'Saving…', bpFail:'That did not work. Try once more.', bpOwn:'The game makes its own “Detour” folder there.', bpAuto:'Android also keeps a copy in your Google account by itself when backup is on in the phone’s settings. After a new installation it usually comes back without a tap.', drNot:'That was not Google Drive. Tap ☰, then Drive.', drBad:'Google Drive did not answer. Try again in a moment.', drNoApp:'The Google Drive app is not on this phone.', drNone:'That file has no progress in it.', bpWhereT:'Where is your backup?', bpFolder:'Folder on this phone', rescueSigns:'No move left! Here is one more pole.', rescueDep:'Counter full! Three things go back and the shelf is shuffled.', rescueRink:'No room left! Ti-Cône takes a few bolts back.', trWait:'Wait, a car is coming!', trStar1:'Crash! That costs a star.', trStar2:'Second crash! One more ends the level.', trLook:'Look both ways, then tap the next car', fgTitle:'Look at you go!', fgNote:'A little gift for your first {n} levels', bpAskT:'Keep your progress safe?', bpAsk:'The game can save your progress by itself, and find it again if you ever reinstall. Where should it go?', bpLater:'Remind me later', bpNever:'Don’t ask again', bpNeverT:'All right. You can turn it on any time in Settings.', bpT:'Automatic backup', bpOff:'Saves your progress by itself in a folder on this phone. It stays there even if the game is removed.', bpOn:'On. Last saved {t}, in the folder {f}.', bpPick:'Choose a folder', bpChange:'Change folder', bpHint:'In the next window: Use this folder, then Allow. Reinstalled the game? Choose the same folder and your progress comes back.', bpFoundT:'We found your progress!', bpFound:'Level {n}, {s} stars', bpBring:'Bring it back', bpKeep:'Keep this game', bpSet:'Backup is on. Your progress is safe!', bpNone:'No progress in that folder. Backup is on from now on.', bpBad:'The last backup did not work. Choose the folder again.', bpPlayed:'Played before?', bpNoPick:'This phone cannot open its folders from here.', bpNow:'just now', bpAt:'today at {h}', bpRow:'Phone folder, Google Drive or a code', bpWay:'Or with a code', autoRow:'Automatic updates', autoSub:'The game updates itself when you open it', updAuto:'Updating the game…', remindRow:'Daily reminder', remindSub:'A note when your daily gift is ready, only on days you have not played',
      remindBlocked:'Turned off for Détour! in your phone’s settings', remindAskT:'A reminder tomorrow?',
      remindAsk:'Want a little note when tomorrow’s gift is ready? Only on days you have not played. You can turn it off in Settings.',
      remindYes:'Yes, remind me', remindNo:'No thanks', remindOnToast:'Reminder on. See you tomorrow!', remindChan:'Daily reminders',
      remind1:'Your daily gift is ready. Come and open it!', remind2:'A new daily Métro puzzle is waiting for you.', remind3:'Ti⁠-⁠Cône kept a gift for you. Tap to collect it!',
      dailyGift:'Daily gift', dailyGiftSub:'Come back every day: each day in a row pays more, and day 7 is a chest.',
      dayN:'Day {n}', collect:'Collect', dailyBack:'Come back tomorrow for {x}.', aChest:'a chest', coinsWord:'coins', tomorrow:'Tomorrow',
      garage:'Garage', slot_helmet:'Helmet', slot_shirt:'Shirt', slot_frame:'Bike', wearing:'Selected', wear:'Use',
      chestOnly:'From chests', weekTitle:'Festival week', hatsT:'Ti\u2011Cône’s hats', hatNew:'A new hat!', hatNote:'Ti\u2011Cône wears it on your home street. Tap a hat on the festival card to change it.', festBody:'Every win fills the bar, and three stars fill it twice as fast. Silver and gold also bring a hat for Ti\u2011Cône!', festReady:'A medal is waiting! Collect it.', festDone:'All three medals! A new festival starts on Monday.', festTick:'{a}/{b} to the {m} medal', medal_bronze:'Bronze medal!', medal_silver:'Silver medal!', medal_gold:'Gold medal!', medalW_bronze:'bronze', medalW_silver:'silver', medalW_gold:'gold', signStart:'Start', signEnd:'Finish', weekBody:'Win {n} levels with 3 stars this week to get your reward!', weekReady:'You did it! Collect your reward.', weekGot:'Reward collected. A new week starts on Monday.', weekTick:'{a}/{b} three-star wins this week', tDH:'{d}d {h}h left', tHM:'{h}h {m}m left', continueBtn:'Continue', zoneGift:'Zone gift', zoneGiftNote:'You finished {z}!', z1:'City streets', z2:'By the river', z3:'Green lanes', z4:'Islands and bridges', z5:'Festival nights', zoneN:'Zone {n}', zStops:'Stops {a} to {b}', chestGot:'Gift opened: +{x} coins!', chestLocked:'Finish stop {n} to open this gift.', chestDone:'You already opened this gift.', seasonTour:'By place', newLook:'New look:', albumBtn:'Postcards and pictures',
      look_helmet_orange:'Détour orange', look_helmet_red:'Cherry red', look_helmet_blue:'Sky blue', look_helmet_mint:'Mint',
      look_helmet_night:'Midnight', look_helmet_chrome:'Chrome',
      look_shirt_teal:'Teal', look_shirt_maple:'Maple red', look_shirt_lemon:'Lemon', look_shirt_grape:'Grape', look_shirt_snow:'Snow white', look_shirt_navy:'Navy',
      look_frame_red:'Fire red', look_frame_chrome:'Chrome', look_frame_lime:'Neon lime', look_frame_grape:'Grape', look_frame_black:'Matte black', look_frame_gold:'Gold',
      replayNoCoins:'No new coins this time. Beat your best ({n} ★) to earn more.', replayAll3:'You already have 3 stars here. Replays are just for fun.',
      comboLbl:'Combo', newBest:'New best!', perfect:'Perfect!', hardShort:'Hard', runM:'{n} wins in a row: +{k} moves!', runT:'{n} wins in a row: +{k} seconds!', runKeep:'Finish this level now and your run of {n} wins goes on.', coverT:'Snow day! The day you missed is forgiven.', streakLbl:'{n} wins in a row: bonus +50%', copyLog:'Copy my play log', logCopied:'Play log copied. Paste it into a message.', photoAlbum:'Pictures from the route', photoLocked:'Clear stop {n} to see it',
      gameDep:'Corner dép', wonDep:'Shelves cleared!',
      dpOrderTip:'Bags are packed in order! Each neighbour takes only the lit thing. The rest waits on the counter, and it has few places.', dpFull1:'Counter full! That costs a star. Look who takes what next.', dpFull2:'Full again! One more time and the level is over.', stuckDepOrd:'Full three times. Tap the lit thing on each list first.',
      dpBagsTip:'New at Lucie’s: every thing belongs to somebody. Look at the lists and fill the bags!', dpThanks1:'Thank you!', dpThanks2:'Just right!', dpThanks3:'Merci!', dpThanks4:'You’re the best!', dpAllHave:'Everybody has groceries!', introDep:'Fill each bag in order! A neighbour takes only the lit thing. The rest waits on the counter, and that fills up fast.',
      htDep:'Tap an uncovered item: it flies to the neighbour who has it on the list. What nobody wants yet waits on the counter, and a full counter ends the level. When a bag is full, that neighbour goes home and the next one steps up.',
      coDep:'Tap it: it goes in the right bag', stuckDep:'The counter is full', stuckDepSub:'Nobody here asked for these things. Undo a tap or restart.',
      depWants:'Wants', depLeft:'bags to fill', depAllServed:'Everyone is served. Clear the shelves!',
      gameMove:'Moving Day', wonMove:'Truck packed!',
      introMove:'Drag everything into the truck. Tap a piece to turn it.',
      htMove:'Drag furniture from the curb into the truck. Tap a piece to turn it. The fridge and the stove go in the back row, by the doors. Tap a piece in the truck to take it back out.',
      coMove:'Drag it into the truck', coMoveTurn:'Tap to turn it',
      bsShufMore:'Stuck! The line makes room for you.', bsShufLast:'Stuck! The line helps you once. Look at the colours first.',
      mvLeft:'to load', mvShelfN:'shelf', mvTruckN:'truck', mvShelfDone:'Shelf full!', newMvShelf:'This truck has two shelves! Fill the first one, and the second slides in over it.', newMvTruck2:'Two trucks today! When the first one drives off, the next one pulls in.', mvHeavy:'Heavy things go by the doors', mvNoRoom:'It doesn’t fit there', mvHintTake:'Something is in the way. Take it back out.', mvHeavyTag:'heavy', mvFind:'bonus',
      gameSwap:'Mixed-Up Picture', wonSwap:'What a beautiful picture!', introSwap:'The picture is all mixed up! Move the squares until it is whole again.', swMoves:'moves', swMove1:'move', coSwap:'Drag it here', coSwapTurn:'Tap to turn it',
      htSwap:'Drag a square onto another one and they change places. Squares that belong together stick and move as one. Hold your finger on the small picture to see it large.',
      newSwTape:'New: clay tape! Two wrong squares travel together. Bring one of them home and the tape comes off.', newSwPin:'New: a square with a screw! It is already in the right place and stays there.', newSwTurn:'New: some squares are turned! Tap a square to turn it.', swTurnLeft:'Almost! One square is still turned: tap it.', newSwFrost:'New: frosty squares! The frost melts when you put another square down beside them.', newSwTwo:'New: two pictures at once! Day on top, evening below.', newSwOld:'New: an old photo! It has no colours, so follow the lines.', newSwBlind:'New: the small picture is hidden! It shows itself bit by bit as you go.', newSwLock:'New: a stuck square! It comes loose when enough squares are joined. Look at its number.', newSwMirror:'New: the small picture is in a mirror! Left is right, and right is left.',
      gameCone:'Détour', wonCone:'Everybody is through!', introCone:'Tap a piece of street: it turns. Build the road home!',
      htCone:'Every piece of street turns when you tap it. Build the road from each car to the house of its own colour. The road fills with colour as far as it reaches. Bolted pieces and bridges stay as they are.',
      coCone:'Bring Ti-Cône here!', cnShut:'The street is closed!', cnWish:'I want to go home!', cnHere:'Here!', cnThanks:'Thank you, Ti-Cône!', coConeTurn:'Tap him: he points the other way', coConeIdle:'Ti-Cône is needed here', cnLeft:'Ti-Cônes left', cnLeft1:'Ti-Cône left', cnNone:'No Ti-Cône left. Move one!',
      newCnTwo:'Two cars now. Each one drives to the house of its own colour.', newCnLift:'A friend is waiting! The car of the same colour has to pass by.', newCnWay:'One-way street: cars only go where the arrow points.',
      newCnFixed:'This Ti-Cône is stuck in fresh cement! He stays there, and cars turn his way.', newCnRound:'A roundabout: every car turns right here. Ti-Cône can’t stand in it.', newCnOver:'A bridge: cars go straight on, over it or under it. Ti-Cône can’t stand here.', newCnLane:'The red street with diamonds is for the bus only. Cars can’t drive there.', newCnNoLeft:'See the sign? Nobody may turn left at this crossing.', newCnNoRight:'A new sign! Nobody may turn right at this crossing.', newCnLow:'The tall truck does not fit under a low bridge. Small cars do.', newCnPost:'A signpost: each car follows the arrow of its own colour. Ti-Cône can’t stand here.', newCnTwin:'Two cars, one colour: they live in the same house!', newCnOnce:'Old planks! They hold only one car. The other one needs another way.', newCnGate:'This gate opens when the car of the same colour drives over the button.', newCnParcel:'This car has an errand: pick up the box, leave it on the mat, then go home.', newCnLink:'Two crossings on one rope: where Ti-Cône points here, his twin points there.', cnPost:'Each colour has its own way!', newCnTun:'A tunnel! Drive in at one end, come out at the other, still going the same way.', cnTun:'Through the tunnel!', cnFixed:'Stuck in the cement!', cnRound:'Always to the right!', cnOver:'Always straight on!',
      gameRink:'Park rink', wonRink:'Rink packed away!',
      introRink:'Olivier builds a rink! Free his boards: each bolt goes into the crate of its shape.',
      htRink:'Tap a bolt that no board covers. It goes into the crate with the same shape. With no crate for it, it waits in the tray (five spaces). A board falls when its last bolt is out.',
      sgNew:'A new sign on the poles today:', sgTagTip:'New: a small plate over a pole shows which sign must finish there.', sgChainTip:'New: a bolted sign never leaves its pole. Stack its own kind on it.', sgChainSaid:'This sign is bolted to its pole. It cannot be moved.', sgNestTip:'New: a pigeon asleep on a pole! Nothing goes on or off that pole until you finish the number of poles on its nest.', sgNestSaid:'Shh! The pigeon wakes when you finish a pole.', sgNestSaid2:'Shh! The pigeon wakes when you finish {n} more poles.', sgNestOff:'The pigeon is off! Its pole is free.', sgTagWrong:'A full set, but on the wrong pole. Look at the small plates.', coRink:'Tap this bolt', dpCatTip:'The shop cat is napping on an item. Tap the cat and it moves.', dpCoolTip:'The cooler gives one item at a time, the bottom one first. Tap the cooler.', dpStarTip:'The special of the day wears a star. Put one in a bag for a tip!', rkRustTip:'A rusty bolt: the first tap breaks the rust, the second takes the bolt.', rkChainTip:'New: chained bolts! Take out the bolt at the other end of the chain first.', rkChainTap:'Chained! Take out the bolt at the other end of the chain first.', rkIceTip:'An iced bolt: the spring sun melts it in a few seconds once nothing covers it.', stuckRink:'The tray is full', stuckRinkSub:'No crate wants this bolt and the tray has no room. Undo a tap or restart.',
      rkBolts:'bolts left', rkBuildTip:'New: Olivier builds with your boards! Free them all and the kids can play.', rkDone:'It’s open! Come and play!', rkSRink:'Rink', rkSStand:'Cocoa', rkSGarden:'Garden', rkSPath:'Lanterns', rkSSquare:'Square', rkFound:'Found!',
      gameBagel:'Bagel bakery', wonBagel:'Everyone is fed!',
      introBagel:'Make the bagel each customer wants, and don’t let it burn!',
      htBagel:'Tap the dough to roll a bagel, tap the bagel to boil it, then drag it onto a seed tray to put it in the oven. Tap it when it is golden to serve the customer who wants it. Burnt bagels and customers who leave cost stars.',
      coBagelDough:'Press and hold the dough to roll a bagel', bkHold:'Hold the dough to roll a ring', coBagelBoil:'Drag it into the honey water', coBagelSeed:'Drag it onto the seeds', coBagelServe:'Golden! Tap to serve',
      coBagelSpread:'They want a spread: drag it onto the tub', bkSpreadFirst:'This one wants a spread: drag the bagel onto the tub', bkNoSpread:'Nobody is waiting for that one yet', bkNothingGolden:'No golden bagel yet',
      bkCream:'Cream', bkSalmon:'Salmon', bkNew:'New at the bakery today:', bkS1:'Roll', bkS2:'Boil', bkS3:'Seeds', bkS3b:'Topping', bkS4:'Bake', bkS5:'Spread', bkS6:'Serve',
      bkDidRoll:'Rolled!', bkDidBoil:'Into the pot!', bkDidSeed:'Seeded! Into the oven', bkDidServe:'Served!', bkDidSpread:'Spread!',
      bkHot:'Still hot! Wait until it has cooled.', bkRackFull:'The rack is full. Serve one first.', bkBirds:'For the birds!', bkPickWho:'Now tap the customer who gets it.', bkNotTheirs:'That is not what they ordered.', bkNobodyYet:'Nobody wants that one yet. It stays warm in the basket.', bkBoardFull:'The board is full. Boil a bagel first.', bkPotFull:'The pot is full', bkOvenFull:'The oven is full. Serve a bagel first.', bkBasketFull:'The basket is full', bkNotThis:'This customer wants another kind',
      bkBurnt:'Burnt!', bkLeft:'Too slow!', bkWaiting:'{n} more in line', bkLeftHud:'customers',
      gameSyrup:'Sugar shack', wonSyrup:'Orders filled!',
      introSyrup:'Tap a bottle, then tap where to pour it. Fill the customer’s jug!',
      htSyrup:'Tap a bottle, then tap another bottle, a customer’s jug or the evaporator. Syrup pours onto the same grade or into an empty bottle. Each jug takes the grades in the order shown beside it, bottom first. Sap goes in the evaporator: four sap make one syrup.',
      coSyrup:'Pour it here', coSyrupJug:'Pour into the jug', coSyrupPan:'Sap goes in the evaporator', coSyrupBoil:'Pour four drops of sap in the evaporator. It boils them into syrup.', coSyrupServe:'The syrup is ready. Drag it to the jug.',
      stuckSyrup:'No pours left', stuckSyrupSub:'Nothing can go anywhere. Undo a pour or restart.',
      syNotNext:'This jug needs the grade shown next to it',
      syFunTip:'New: a funnel bottle! It takes any syrup, whatever is on top.', sySmallTip:'New: a small bottle! It only holds three layers.',
      syTallTip:'New: a tall bottle! It holds five layers.',
      syBarrelTip:'New: a barrel! It takes any syrup, and its tap pours out what went in first.', syTagTip:'New: a label! Only the syrup shown on it goes into that bottle.', syTagNo:'Look at the label: only that syrup goes in', syCupTip:'New: a little mug! It holds one single layer of any syrup, just to get it out of the way.', syBowTip:'New: a gift bow! That bottle must be finished with the syrup shown on its bow.', syBowWrong:'Finished, but this syrup belongs in the bottle with the bow.', syWaxTipS:'New: a sealed bottle! The wax breaks when you finish your first bottle.', syWaxTipO:'New: a sealed bottle! The wax breaks when you fill your first jug.',
      sySealedS:'Sealed with wax. Finish one bottle to open it.', sySealedO:'Sealed with wax. Fill one jug to open it.', syDoneB:'Sealed. This bottle is finished.', syOpen:'Open!',
      twEvap:'The evaporator', twEvapTxt:'Sap goes into the evaporator: four layers boil down to one layer of syrup. Then drag the syrup to a jug.',
      twSort:'Sort the shelf', twSortTxt:'No customers this time: sort the shelf! One kind of syrup in each bottle. A finished bottle is sealed.', sySorted:'Sorted!',
      twFrost:'Frosty bottles', twFrostTxt:'Frosty layers! You see which syrup it is once it reaches the top.',
      twVat:'The big shelf', twVatTxt:'The big shelf! The vat takes any syrup, twelve layers deep. Empty it before the end.',
      freeSub:'Free play', freeAgain:'Another one', m_serve:'Serve {n} sugar shack customers', m_taffy:'Finish {n} sugar shack levels', mTaffy1:'Finish a sugar shack level', stBestStreak:'Best streak',
      gameRun:'BMX dash', wonRun:'Made it!', runFinish:'Finish', runToGo:'to go',
      introRun:'Ride your BMX down the street! Swipe left or right to change lanes, up to jump the barriers with a trick, and down to skid under the signs. Grab the coins and reach the finish line. Every bump costs a heart.',
      tutRun:'Swipe to dodge: left and right to change lanes, up to jump, down to skid.',
      runSwipe:'Swipe to change lanes', runJump:'Swipe up to jump', runSlide:'Swipe down to skid under',
      runReady:'Ready…', runGo:'Go!', runMadeIt:'Finish!', runOuchShort:'Ouch!', runLastHeart:'Last heart!', runSaved:'Saved by the helmet!',
      runHat:'Gold helmet!', runMagnet:'Magnet!', hatBtn:'Helmet', magnetBtn:'Magnet',
      trick360:'360!', trickTable:'Tabletop!', trickNoHands:'No hands!', trickSuperman:'Superman!', trickFlip:'Backflip!', trickWhip:'Tailwhip!',
      runOuch:'Ouch!', runOuchSub:'Out of hearts! Jump the low barriers, skid under the signs and change lanes for cars.',
      revive:'Keep riding', adRevive:'Keep riding, on the house',
      endless:'Sugar shack', endlessShort:'Maple', runBestLbl:'Best {d} m', runNoBest:'Ride!',
      runOver:'Ride over', runOverSub:'You rode {d} m and grabbed {c} coins. Best: {b} m.', runNewBest:'New best: {d} m! You grabbed {c} coins.',
      runNice:'Nice!', lessonN:'Lesson {n} of 3', rsRidden:'ridden', rsCoins:'coins', rsTricks:'tricks',
      rsClose:'So close! Only {m} m to the finish.', rsToGo:'{m} m to the finish.', rsBest:'Best: {b} m', rsNewBest:'New best!',
      tipLow:'Tip: swipe up to jump the low barriers.', tipHigh:'Tip: swipe down to skid under the signs.',
      tipBlock:'Tip: change lanes early for cars and buses.',

      paused:'Paused', pauseBtn:'Pause', resume:'Resume', restart:'Restart', toMap:'Map', close:'Close', back:'Back', cancel:'Cancel',
      tabSound:'Sound', tabGame:'Game', tabDisplay:'Display', tabMore:'More',
      music:'Music', effects:'Sound effects', ambience:'City sounds', mute:'Mute', unmute:'Turn on', off:'Off',
      hapticsSub:'A little buzz on taps and bumps',
      langSub:'The whole game changes right away', hints:'Helping hand', hintsSub:'Shows where to tap when you get stuck',
      seasonSub:'Auto follows the real calendar, in every level too. By place puts each stop at its own time of year.',
      tutAgain:'Show tutorials again', tutAgainSub:'Each game explains itself again next time', tutAgainDone:'Done! The tutorials will show again.',
      gfxSub:'Auto picks the best look for this device',
      nightLbl:'Night mode', nightSub:'Soft dark clay, easy on the eyes. Auto starts in the evening, from about 5:30 pm', nightAuto:'Auto', nightOn:'On', nightOff:'Off',
      battery:'Battery saver', batterySub:'30 frames a second: cooler phone, longer battery',
      relaxRow:'Relaxed play', relaxSub:'No clocks and no move limits, in every game', bigRow:'Larger text', bigSub:'Bigger words on cards, stories, goals and menus',
      calm:'Reduce motion', calmSub:'No confetti, bouncing or moving home screen',
      palRow:'Friend in the corner', palSub:'Your friend watches some levels and cheers you on',
      symbolsSub:'Adds a shape to every colour, for colour blindness',
      howTo:'How to play', howToSub:'Every game, in a few words',
      film:'Watch the opening film', filmSub:'Montréal’s best food, in clay',
      kpReady:'We can build!', kpNeed:'{n} ★ to go', classRow:'School', classSub:'Your grades, classes and stars', taleRow:'The story', taleSub:'How Ti‑Cône came to reopen Montréal', album:'Taste of Montréal', albumSub:'The dishes you have earned, one per chapter',
      dishNew:'A new dish for your album!', dishChapter:'Finish chapter {n} to taste it', dishGo:'Yum, continue', albumDone:'Done',
      feedback:'Send feedback', feedbackSub:'Tell us what to fix or add', hardSplashSub:'Take your time. You can do it!', hardSplashSubN:'Take your time, {name}. You can do it!', wall:'Wall level', wallShort:'Wall', exam:'Exam', examShort:'Exam', easyShort:'Easy', medShort:'Medium', gradeN:'Grade {n}', gradeDone:'{g} done!', gradeNote:'Welcome to {g}!', gradeNoteN:'Bravo, {name}! Welcome to {g}!', gradAll:'You graduated!', gradAllNote:'All eight grades done. Montréal is proud of you!', gradAllNoteN:'All eight grades done. Montréal is proud of you, {name}!', scTitle:'Surprise card', scRub:'Rub the silver to find your prize', scEvery:'Every card wins 30 to 200 coins.', scReveal:'Show me', scCollect:'Collect', scWon:'You won {n} coins!', scEarned:'You earned a surprise card!', shareBtn:'Share my 3 stars', shareDare:'Can you beat me?', shareText:'I got 3 stars on level {n} of Détour!, a Montréal puzzle game. Can you beat me?', shareNo:'Sharing is not available here', wDone:'Nice playing today!', wDoneN:'Nice playing today, {name}!', wGiftN:'{name}, your daily gift is ready!', wSleepN:'Ti-Cône fell asleep. Wake him up, {name}!', wGift:'Your daily gift is ready!', wLate:'Save your {n}-day streak. Play one level!', wLateS:'Play one level before the day ends!', wSleep:'Ti-Cône fell asleep. Wake him up!', widgetRow:'Home screen widget', widgetSub:'Ti-Cône, your streak and your stars on your home screen', remindStreak:'Your {n}-day streak is waiting. Play one level to keep it!', fbAsk:'What is it about?', fbBug:'Something is broken', fbIdea:'I have an idea', fbHard:'A level is too hard', fbLove:'I love this!', fbHint:'Write a few words here…', fbSend:'Send', fbEmpty:'Write a few words first', fbThanks:'Thank you!', fbThanksSub:'Your message is on its way. We read every one.', remindMedal:'A medal is waiting for you at the {f}!', remindClose:'Only {n} more wins to your next {f} medal!', remindEnds:'The {f} ends on Sunday. Come and grab a medal!',
      levelSel:'Level select', levelGame:'This level is', levelSelSub:'Jump to any level to try it',
      progress:'Progress', resetSub:'Start again from the first level',
      resetQ:'Reset all progress?', resetTxt:'Everything starts again: levels, stars, coins, album, friend and streak. Only your settings stay. It cannot be undone, so copy your progress code first if you may want it back.',
      resetYes:'Yes, reset', about:'About', version:'Version', madeIn:'Made with love in Montréal',
      htBus:'Tap a vehicle and it drives the way its arrow points, out to the stop. Commuters climb aboard the one that matches their tuque. Do not let the stop fill up!',
      htSigns:'Tap a pole to lift its top sign, then tap where it goes. You can also drag it. A sign goes on a matching sign or on an empty pole. Finish a pole by stacking one kind of sign.',
      htTraffic:'You are the traffic officer. Every car stops at the corner by itself. When the street is free, tap a car to wave it through. Wave it on before it has to stop and it keeps its whole speed bonus. Tapped too early? Tap it again before the crossing and it stops. On the first levels a green sign shows which car may go.',
      htFind:'The two photos are not quite the same. Tap each change, on either photo, before the clock runs out.',
      htMetro:'Drag from a station to the other station of the same colour. Lines cannot cross, and together they must fill the whole map.',
      htPlow:'Swipe to drive the snowplow. It slides until something stops it, clearing the snow it passes. Clear every street in as few moves as you can.',
      htRun:'Swipe left or right to change lanes, up to jump the barriers and down to skid under the signs. Grab coins and reach the finish line.'
    },
    fr:{
      profile:'Profil', yourProfile:'Ton profil', nameQ:'Comment on t’appelle?', nameHiN:'Enchanté, {name}!', hiAm:'Bon matin!', hiAmN:'Bon matin, {name}!', hiPm:'Bon après-midi!', hiPmN:'Bon après-midi, {name}!', hiEve:'Bonsoir!', hiEveN:'Bonsoir, {name}!', hiBack:'Bon retour!', hiBackN:'Bon retour, {name}!', remindHi:'Détour!', remindHiN:'Salut {name}!',
      nameTxt:'Ton nom s’affiche sur ton profil. Change-le quand tu veux.', namePh:'Ton nom', roll:'Autre idée', colourLbl:'Couleur',
      saveName:'C’est parti!', saveBtn:'Enregistrer', skipNow:'Plus tard', editName:'Changer le nom', since:'Joue depuis le {d}',
      stLevels:'Niveaux', stStars:'Étoiles', stCoins:'Pièces', stBmx:'Record BMX', stTime:'Temps de jeu', stStreak:'Série de jours',
      backup:'Sauvegarder la partie', backupSub:'Un code pour retrouver ta partie', backupTxt:'Copie ce code et garde-le en lieu sûr, dans une note ou un courriel à toi-même. Colle-le ici plus tard pour retrouver ta partie, sur ce téléphone ou un nouveau.',
      copyCode:'Copier le code', copied:'Copié!', restoreLbl:'Restaurer avec un code', restorePh:'Colle ton code ici', restoreBtn:'Restaurer',
      restoreBad:'Ce code ne semble pas valide. Vérifie que tu l’as copié en entier.', restoreQ:'Remplacer ta partie par celle de ce code?',
      restoreOk:'Partie restaurée', profileSub:'Ton nom, ta couleur et tes stats',
      updCheck:'Chercher une mise à jour', updSub:'Les nouvelles versions arrivent toutes seules', updBusy:'Téléchargement de la nouvelle version…',
      updReady:'Mise à jour prête! Ferme complètement le jeu (glisse-le hors des applis récentes), puis rouvre-le.', updNone:'Tu as la version la plus récente',
      updApp:'Cette mise à jour demande la nouvelle appli. Installe-la depuis la page de téléchargement.', updFail:'Impossible de vérifier pour l’instant. Réessaie plus tard.',
      updAvail:'Mise à jour disponible', updAvailSub:'Une nouvelle version est prête. Touche pour redémarrer dessus.', updAvailTitle:'Une nouvelle version de Détour! est prête',
      updAvailSub2:'Une nouvelle version est prête. Touche pour voir comment y passer.', updOld1:'Ouvre tes applis récentes et glisse Détour! hors de l’écran pour le fermer complètement.', updOld2:'Rouvre Détour! Il démarre sur la nouvelle version.', updStep1:'Touche Redémarrer maintenant ci-dessous.', updStep2:'Le jeu se rouvre sur la nouvelle version en une seconde ou deux.',
      updKeep:'Tes étoiles, tes pièces et tes niveaux restent comme ils sont.', updNow:'Redémarrer maintenant', updBarTxt:'Nouvelle version prête', updBarBtn:'Redémarrer', updRestarting:'Redémarrage…',
      updDone:'Mis à jour : version {v}',
      safeMode:'Le jeu s’est fermé d’un coup la dernière fois : il utilise maintenant des graphismes plus légers pour rester stable. Tu peux changer ça dans Réglages, Affichage.',
      appName:'Détour!', tagline:'Un casse-tête montréalais', love:'Avec amour, de Montréal',
      play:'Jouer', continueBtn:'Continuer', home:'Accueil', postcards:'cartes', stopsDone:'arrêts', next:'Niveau suivant', retry:'Réessayer', done:'Terminé',
      level:'Niveau', hard:'Niveau difficile', hardS:'Difficile', left:'restants', moves:'coups', best:'Record',
      gameBus:'Rush des bus', gameSigns:'Poteaux de panneaux', gameTraffic:'Rush du centre-ville', gameFind:'Trouve le changement',
      allStop:'Agent', credits:'Modèle de cône et sons : Kenney (kenney.nl), CC0. Musique des rues calmes : MintoDog (opengameart.org), CC0. Polices : Fredoka (Milena Brandão) et Poppins (Indian Type Foundry), licence SIL Open Font License', zoomBtn:'Loupe', seasonLbl:'Saison', seasonAuto:'Auto', gfxLbl:'Graphismes', gfxAuto:'Auto', gfxBest:'Max', gfxGood:'Bon', gfxFast:'Rapide', through:'passés', crashTitle:'Collision!', crashSub:'Trois collisions et c’est fini. Fais signe à la prochaine auto quand la voie est libre.',
      tooLate:'Trop tard, il est déjà engagé', jxHonk:'Tut! Elle repart', stuckTraffic:'La circulation attend. Touche l’auto avec le panneau d’arrêt pour la laisser passer.', tutTraffic:'Les feux sont en panne! Quand une auto clignote en rouge, touche-la pour l’ARRÊTER avant l’accident. Quand elle devient verte, touche-la encore pour la laisser PARTIR.',
      pts:'pts', needPts:'Pas assez de points', needPtsSub:'Tu as {s} points. Il en faut {n} : fais passer les autos dès que la voie est libre.',
      tutFind:'Les deux photos ne sont pas tout à fait pareilles. Touche chaque changement, sur l’une ou l’autre, avant la fin du temps.', found:'trouvées', missTitle:'Plus d’essais',
      missSub:'Regarde mieux : compare les deux scènes morceau par morceau.', nothingThere:'Rien ici',
      stopBtn:'+1 arrêt', tow:'Remorque', hint:'Indice', undo:'Annuler',
      restart:'Recommencer le niveau', settings:'Réglages', sound:'Son', haptics:'Vibration',
      symbols:'Symboles de couleur', lang:'Langue / Language', testLevel:'Tester un niveau', playLevel:'Jouer ce niveau',
      reset:'Effacer la progression', resetArm:'Touche encore pour tout effacer', saved:'La progression est sauvegardée sur cet appareil.',
      cleared:'Rue dégagée!', wonBus:'Rue dégagée!', wonSigns:'Poteaux triés!', wonTraffic:'Tout le monde est passé!', wonFind:'Tout trouvé!',
      earned:'pièces gagnées', stars:'étoiles',
      stuck:'Tous les arrêts sont pleins', stuckSub:'Aucun véhicule aux arrêts n’a la couleur de la tuque du prochain passager.',
      sgShuffle:'Plus aucun coup! Les panneaux se mélangent tout seuls. Ça coûte une étoile.', stuckSigns:'Plus aucun coup', stuckSignsSub:'Tous les poteaux sont pleins et rien ne correspond. Annule un coup ou recommence.',
      full:'Tous les arrêts sont pleins', notEnough:'Pas assez de pièces', noMoves:'Aucun coup possible',
      towHint:'Touche un véhicule pour le remorquer à un arrêt libre',
      extraStop:'Ouvrir un 5e arrêt', adStop:'Un 5e arrêt gratuit',
      adTitle:'Un cadeau de Ti-Cône!',
      stopOpened:'5e arrêt ouvert', frozen:'Gelé! Touche encore',
      tutBus1:'Touche un véhicule. Il avance dans le sens de sa flèche.',
      tutBus2:'Les passagers montent dans le véhicule de la couleur de leur tuque.',
      easierNext:'Prochain essai : un peu plus facile.',
      coSign:'Glisse un panneau sur un panneau pareil', coSignEmpty:'Glisse un panneau sur un poteau vide', carsThrough:'autos passées', coSignDrop:'Dépose-le sur un panneau pareil', coCarStop:'Touche cette auto pour l’arrêter',
      coCarGo:'Touche l’auto pour la laisser passer', coWarnStop:'Touche pour arrêter', coWarnGo:'Vas-y!', coMetro:'Relie les deux stations de cette couleur', coMetroFill:'Les lignes doivent remplir chaque case',
      coPlow:'Glisse le doigt pour pousser la déneigeuse', coPlowIdle:'Déneige toutes les rues', coBus:'Touche-la. Elle part où pointe sa flèche.',
      coBusIdle:'Celui-ci peut sortir maintenant', coFind:'Touche ce qui a changé', twChain:'Attention à la file',
      twChainTxt:'À partir d’ici, les autos derrière une auto arrêtée ne s’arrêtent plus toutes seules. Arrête-les aussi!', skipLvl:'Passer pour l’instant', skippedTxt:'Niveau passé. Reviens quand tu veux.', tutSign1:'Touche un poteau pour soulever son panneau du haut.',
      tutSign2:'Dépose-le sur un panneau pareil, ou sur un poteau vide.',
      mapTitle:'Montréal', districtDone:'Quartier restauré!',
      postcard:'Carte postale débloquée', locked:'Termine l’arrêt précédent',
      backToMap:'Carte', total:'Total', district:'Quartier',
      d1:'Tour de ville', d1sub:'Toute la ville, quartier par quartier',
      pc1:'Place Ville Marie',
      pc1txt:'Son phare balaie le ciel chaque soir, et tous les Montréalais s’en sont déjà servis pour retrouver leur chemin.',
      gameMetro:'Lignes de métro', gamePlow:'Déneigement', wonMetro:'Toutes les lignes roulent!', wonPlow:'Rues déneigées!',
      linesLbl:'lignes', metroMap:'carte', metroFill:'Chaque case de la carte doit avoir une ligne', metroStops:'Chaque ligne doit desservir ses stations', metroTransfer:'À une correspondance, deux lignes différentes doivent se rencontrer', metroCount:'La ligne {n} doit couvrir exactement {k} cases', metroNightOpen:'La ligne de nuit est réveillée!', metroNightShut:'Ligne de nuit : termine d’abord toutes les autres lignes', metroWorkOpen:'Le chantier est terminé : la case est ouverte!', metroWorkShut:'Chantier : termine d’abord une ligne', metroWorkShut2:'Chantier : termine d’abord {n} lignes',
      tutMetro:'Glisse d’une station à l’autre station de la même couleur. Les lignes ne se croisent pas et doivent remplir la carte.',
      tutPlow:'Glisse pour conduire la déneigeuse. Elle avance jusqu’à ce qu’un obstacle l’arrête. Déneige toutes les rues!',
      plowCleared:'déneigé', plowBest:'Meilleur possible : {n} coups',
      introBus:'Touche une auto : elle part où pointe sa flèche. Les gens montent dans l’auto de leur couleur!', introSigns:'Rassemble les panneaux pareils sur le même poteau!', introTraffic:'Les feux sont en panne! Fais passer les autos sans accident.', introFind:'Deux photos presque pareilles. Trouve ce qui a changé!',
    introMetro:'Relie les stations de la même couleur. Remplis toute la carte!',
      twSnake:'Zigzague pour remplir', twSnakeTxt:'Chaque case a besoin d’une ligne. Zigzague pour remplir les trous!',
      metroFillLine:'Cases vides! La ligne {n} pourrait les traverser', free:'Gratuit',
      introPlow:'Glisse pour conduire. Déneige toutes les rues!',
      twWork:'Saison des cônes', twWorkTxt:'Des travaux! Le chiffre indique combien d’autos doivent partir avant la fin du chantier.',
      twMystery:'Panneaux enneigés', twMysteryTxt:'La neige cache des panneaux. Tu les vois quand ils arrivent en haut du poteau.',
      twCop:'Voiture de police!', twCopTxt:'Une voiture de police! Sa sirène compte comme celle de l’ambulance : fais-la passer avant qu’elle doive s’arrêter.',
      twAmb:'Ambulance!', twAmbTxt:'Une ambulance! Fais-la passer avant qu’elle doive s’arrêter et gagne un bonus.',
      twStations:'Stations', twStationsTxt:'De petites stations! La ligne de la même couleur doit y passer.',
      finale:'Finale', finaleTxt:'Le dernier arrêt du quartier. Un niveau plus corsé, une récompense doublée et la carte postale au bout.',
      newTag:'Nouveau!', letsGo:'C’est parti!', roadOpen:'Rue rouverte!', workLeft:'Travaux : encore {n}', sirenBonus:'Bonus sirène!',
      daily:'Défi du jour', dailySub:'Une nouvelle carte de métro chaque jour', dailyDoneShort:'Fait aujourd’hui, reviens demain', dailyDone:'Défi réussi!',
      streakDays:'jours de suite', streakDay:'jour de suite', dailyAgain:'Déjà fait aujourd’hui. Reviens demain pour garder ta série.',
      newShort:'Nouv.', dailyShort:'Tournée', dailyReady:'Prêt!', dailyIn:'Nouveau dans {t}', mapBtn:'Carte', postcardBtn:'Carte', postcardTitle:'Carte postale',
      pcAt:'À l’arrêt {n}', pcGot:'Obtenue!', pcLocked:'Termine le {d} (arrêt {n}) pour obtenir cette carte postale.',
      m_win:'Gagne {n} niveaux', m_stars3:'Obtiens 3 étoiles à {n} niveaux', m_hard:'Gagne {n} niveaux difficiles', mHard1:'Gagne un niveau difficile',
      m_streak:'Gagne {n} niveaux de suite', m_tricks:'Réussis {n} figures en BMX', m_runcoins:'Ramasse {n} pièces en BMX',
      m_ride:'Roule {n} m en une balade sans fin', m_daily:'Termine la tournée du jour', m_coins:'Gagne {n} pièces',
      askBy:'{who} demande', mission:'Mission', missionDone:'Mission réussie!', goals:'Objectifs', cityT:'Toute la ville ensemble', cityRib:'Ensemble!', cityMine:'Ta part cette semaine : {m}', cityNone:'Chaque étoile gagnée compte. Gagne la première!', cityGift:'But atteint! Un cadeau pour tous ceux qui ont aidé.', cityOff:'Tes étoiles ne comptent pas : active « Partager les statistiques » dans Réglages.', cityMore:'Merci! Le prochain but attend déjà.', goalsSub:'{d}/3 faites', newsLbl:'Nouveau!',
      rankLbl:'Rang {r} · +{p} % de pièces à chaque niveau', rank1Lbl:'Rang 1 · chaque rang ajoute 5 % de pièces', openSetChest:'Les 3 réussies! Ouvre ton coffre', rankUp:'Rang {r}!',
      setHint:'Réussis les 3 missions pour ouvrir un coffre et monter de rang.', starChest:'Coffre étoilé', open:'Ouvrir',
      repT:'Oups! Le jeu s’est fermé tout seul', repQ:'Je peux envoyer un petit rapport pour qu’on le répare? Il dit le niveau, la version du jeu et le modèle du téléphone. Jamais ton nom.', repYes:'Oui, envoie-le', repNo:'Non merci', repThanks:'Merci! Ça aide beaucoup.', repRow:'Envoyer les rapports d’erreur', repSub:'Si quelque chose brise : le niveau, la version du jeu et le modèle du téléphone. Jamais ton nom', credRow:'Générique', credSub:'La musique, les sons et un grand merci', wAskT:'Ti⁠-⁠Cône sur ton écran d’accueil?', wAsk:'Un petit widget montre tes jours de suite, tes étoiles et quand ton cadeau est prêt. Ton téléphone te le demande encore une fois avant de l’ajouter.', wAskYes:'Oui, montre-moi', wAskNo:'Non merci', 
      gT:'Compte Google', gOff:'Garde ta partie dans ton propre compte Google. Sur un nouveau téléphone, tu la retrouves en touchant un bouton.', gOn:'Activé. Dernière sauvegarde : {t}, dans ton compte Google.', gWait:'Activé. Google n’a pas répondu la dernière fois. Le jeu réessaie tout seul.', gAgain:'Google veut ton accord encore une fois. Touche le bouton.', gPick:'Sauvegarder avec Google', gStop:'Désactiver Google', gStopT:'Désactiver Google?', gStopP:'Ta partie reste sur ce téléphone. Et la copie dans ton compte Google?', gKeepC:'Garder la copie', gDel:'Effacer la copie', gGone:'Désactivé. La copie est effacée.', gLeft:'Désactivé. La copie reste dans ton compte.', gSet:'C’est dans ton compte Google!', gNo:'Google a besoin de ton accord pour garder la partie. Coche la case dans la fenêtre de Google et réessaie.', gBad:'Google n’a pas répondu. Vérifie Internet et réessaie.', gHint:'Le jeu utilise seulement sa propre sauvegarde. Il ne demande ni ton nom, ni ton courriel, ni tes fichiers.', gDoing:'On demande à Google…', drFile:'Fichier dans Google Drive', grandLong:'Quel gros travail!', grandBig:'Tu as réussi!', grandTime:'Terminé en {t}', ageT:'Quel âge as-tu?', ageWhy:'Demandé une seule fois. Le nombre lui-même n’est ni gardé ni envoyé.', ageOk:'OK', ageNo:'Tu peux garder ta partie dans un dossier de ce téléphone.',
      drT:'Google Drive', drOff:'Garde aussi une copie dans ton Google Drive, en sécurité même si tu perds ton téléphone.', drOn:'Activé. Dernière sauvegarde : {t}, dans ton Google Drive.', drWait:'Activé. Google Drive n’a pas répondu la dernière fois. Le jeu réessaie tout seul.', drGone:'Google Drive a été déconnecté. Active-le de nouveau.', drPick:'Copier dans Drive', drFind:'Reprendre de Drive', drStop:'Désactiver Drive', drHowT:'Sauvegarder dans Google Drive', drHow1:'Touche ☰ en haut à gauche.', drHow2:'Touche Drive, puis Mon disque.', drHow3:'Touche Enregistrer.', drHowFT:'Reprendre de Google Drive', drHowF3:'Touche le fichier « Detour backup ».', drGo:'Ouvrir la fenêtre', drSet:'C’est dans ton Google Drive! Le fichier s’appelle « Detour backup ».', bpDoing:'Sauvegarde en cours…', bpFail:'Ça n’a pas marché. Essaie encore.', bpOwn:'Le jeu y crée son propre dossier « Detour ».', bpAuto:'Android garde aussi une copie dans ton compte Google, tout seul, si la sauvegarde est activée dans les réglages du téléphone. Après une réinstallation, elle revient en général sans rien toucher.', drNot:'Ce n’était pas Google Drive. Touche ☰, puis Drive.', drBad:'Google Drive n’a pas répondu. Réessaie dans un instant.', drNoApp:'L’application Google Drive n’est pas sur ce téléphone.', drNone:'Aucune partie dans ce fichier.', bpWhereT:'Où est ta sauvegarde?', bpFolder:'Dossier du téléphone', rescueSigns:'Plus aucun coup! Voici un poteau de plus.', rescueDep:'Comptoir plein! Trois articles retournent en place et l’étagère est mélangée.', rescueRink:'Plus de place! Ti-Cône remet quelques boulons.', trWait:'Attends, une auto arrive!', trStar1:'Collision! Tu perds une étoile.', trStar2:'Deuxième collision! À la prochaine, c’est fini.', trLook:'Regarde des deux côtés, puis touche la prochaine auto', fgTitle:'Ça avance bien!', fgNote:'Un petit cadeau pour tes {n} premiers niveaux', bpAskT:'On protège ta partie?', bpAsk:'Le jeu peut sauvegarder ta partie tout seul et la retrouver si tu le réinstalles. On la met où?', bpLater:'Me le rappeler plus tard', bpNever:'Ne plus demander', bpNeverT:'D’accord. Tu peux l’activer quand tu veux dans les réglages.', bpT:'Sauvegarde automatique', bpOff:'Garde ta partie toute seule dans un dossier de ce téléphone. Elle y reste même si le jeu est retiré.', bpOn:'Activée. Dernière sauvegarde : {t}, dans le dossier {f}.', bpPick:'Choisir un dossier', bpChange:'Changer de dossier', bpHint:'Dans la prochaine fenêtre : Utiliser ce dossier, puis Autoriser. Tu as réinstallé le jeu? Choisis le même dossier et ta partie revient.', bpFoundT:'On a retrouvé ta partie!', bpFound:'Niveau {n}, {s} étoiles', bpBring:'La reprendre', bpKeep:'Garder celle-ci', bpSet:'Sauvegarde activée. Ta partie est en sécurité!', bpNone:'Aucune partie dans ce dossier. La sauvegarde est activée.', bpBad:'La dernière sauvegarde a échoué. Choisis le dossier de nouveau.', bpPlayed:'Tu as déjà joué?', bpNoPick:'Ce téléphone ne peut pas ouvrir ses dossiers d’ici.', bpNow:'à l’instant', bpAt:'aujourd’hui à {h}', bpRow:'Dossier du téléphone, Google Drive ou code', bpWay:'Ou avec un code', autoRow:'Mises à jour automatiques', autoSub:'Le jeu se met à jour tout seul quand tu l’ouvres', updAuto:'Mise à jour du jeu…', remindRow:'Rappel du jour', remindSub:'Un petit mot quand ton cadeau du jour est prêt, seulement les jours où tu n’as pas joué',
      remindBlocked:'Désactivé pour Détour! dans les réglages du téléphone', remindAskT:'Un rappel demain?',
      remindAsk:'Tu veux un petit mot quand le cadeau de demain sera prêt? Seulement les jours où tu n’as pas joué. Tu peux l’arrêter dans Réglages.',
      remindYes:'Oui, rappelle-moi', remindNo:'Non merci', remindOnToast:'Rappel activé. À demain!', remindChan:'Rappels du jour',
      remind1:'Ton cadeau du jour est prêt. Viens l’ouvrir!', remind2:'Un nouveau casse-tête de métro t’attend aujourd’hui.', remind3:'Ti⁠-⁠Cône t’a gardé un cadeau. Touche pour le récupérer!',
      dailyGift:'Cadeau du jour', dailyGiftSub:'Reviens chaque jour : chaque jour de suite rapporte plus, et le jour 7 est un coffre.',
      dayN:'Jour {n}', collect:'Récupérer', dailyBack:'Reviens demain pour {x}.', aChest:'un coffre', coinsWord:'pièces', tomorrow:'Demain',
      garage:'Garage', slot_helmet:'Casque', slot_shirt:'Chandail', slot_frame:'Vélo', wearing:'Choisi', wear:'Choisir',
      chestOnly:'Dans les coffres', weekTitle:'Semaine du festival', hatsT:'Les chapeaux de Ti\u2011Cône', hatNew:'Un nouveau chapeau!', hatNote:'Ti\u2011Cône le porte dans ta rue. Touche un chapeau sur la carte du festival pour en changer.', festBody:'Chaque victoire remplit la barre, et trois étoiles la remplissent deux fois plus vite. L’argent et l’or donnent aussi un chapeau à Ti\u2011Cône!', festReady:'Une médaille t’attend! Récupère-la.', festDone:'Les trois médailles! Un nouveau festival commence lundi.', festTick:'{a}/{b} vers la médaille {m}', medal_bronze:'Médaille de bronze!', medal_silver:'Médaille d’argent!', medal_gold:'Médaille d’or!', medalW_bronze:'de bronze', medalW_silver:'d’argent', medalW_gold:'d’or', signStart:'Départ', signEnd:'Arrivée', weekBody:'Gagne {n} niveaux avec 3 étoiles cette semaine pour ta récompense!', weekReady:'Bravo! Récupère ta récompense.', weekGot:'Récompense reçue. Une nouvelle semaine commence lundi.', weekTick:'{a}/{b} victoires à 3 étoiles cette semaine', tDH:'encore {d} j {h} h', tHM:'encore {h} h {m} min', continueBtn:'Continuer', zoneGift:'Cadeau de zone', zoneGiftNote:'Tu as fini : {z}!', z1:'Rues de la ville', z2:'Au bord du fleuve', z3:'Ruelles vertes', z4:'Îles et ponts', z5:'Soirs de festival', zoneN:'Zone {n}', zStops:'Arrêts {a} à {b}', chestGot:'Cadeau ouvert : +{x} pièces!', chestLocked:'Termine l’arrêt {n} pour ouvrir ce cadeau.', chestDone:'Tu as déjà ouvert ce cadeau.', seasonTour:'Par lieu', newLook:'Nouveau style :', albumBtn:'Cartes postales et images',
      look_helmet_orange:'Orange Détour', look_helmet_red:'Rouge cerise', look_helmet_blue:'Bleu ciel', look_helmet_mint:'Menthe',
      look_helmet_night:'Minuit', look_helmet_chrome:'Chrome',
      look_shirt_teal:'Sarcelle', look_shirt_maple:'Rouge érable', look_shirt_lemon:'Citron', look_shirt_grape:'Raisin', look_shirt_snow:'Blanc neige', look_shirt_navy:'Marine',
      look_frame_red:'Rouge feu', look_frame_chrome:'Chrome', look_frame_lime:'Lime fluo', look_frame_grape:'Raisin', look_frame_black:'Noir mat', look_frame_gold:'Or',
      replayNoCoins:'Pas de nouvelles pièces cette fois. Bats ton record ({n} ★) pour en gagner.', replayAll3:'Tu as déjà 3 étoiles ici. Rejouer, c’est juste pour le plaisir.',
      comboLbl:'Combo', newBest:'Nouveau record!', perfect:'Parfait!', hardShort:'Dur', runM:'{n} victoires de suite : +{k} coups!', runT:'{n} victoires de suite : +{k} secondes!', runKeep:'Termine ce niveau maintenant et ta série de {n} victoires continue.', coverT:'Jour de neige! Le jour manqué est pardonné.', streakLbl:'{n} victoires de suite : bonus +50 %', copyLog:'Copier mon journal de jeu', logCopied:'Journal copié. Colle-le dans un message.', photoAlbum:'Images du parcours', photoLocked:'Réussis l’arrêt {n} pour la voir',
      gameDep:'Le dép du coin', wonDep:'Tablettes vidées!',
      dpOrderTip:'Les sacs se remplissent dans l’ordre! Chacun prend seulement l’article éclairé. Le reste attend sur le comptoir, et il y a peu de places.', dpFull1:'Comptoir plein! Ça coûte une étoile. Regarde qui prend quoi ensuite.', dpFull2:'Encore plein! Une fois de plus et c’est fini.', stuckDepOrd:'Plein trois fois. Touche d’abord l’article éclairé de chaque liste.',
      dpBagsTip:'Du nouveau chez Lucie : chaque article est pour quelqu’un. Regarde les listes et remplis les sacs!', dpThanks1:'Merci!', dpThanks2:'C’est parfait!', dpThanks3:'Merci bien!', dpThanks4:'T’es super!', dpAllHave:'Tout le monde a son épicerie!', introDep:'Remplis les sacs dans l’ordre! Chacun prend seulement l’article éclairé. Le reste attend sur le comptoir, vite plein.',
      htDep:'Touche un article découvert : il va au voisin qui l’a sur sa liste. Ce que personne ne veut encore attend sur le comptoir; un comptoir plein termine le niveau. Quand son sac est plein, le voisin rentre chez lui et le suivant s’avance.',
      coDep:'Touche-le : il va dans le bon sac', stuckDep:'Le comptoir est plein', stuckDepSub:'Personne ici n’a demandé ces articles. Annule un coup ou recommence.',
      depWants:'Veut', depLeft:'sacs à remplir', depAllServed:'Tout le monde est servi. Vide les tablettes!',
      gameMove:'Le 1er juillet', wonMove:'Camion rempli!',
      introMove:'Glisse tout dans le camion. Touche un meuble pour le tourner.',
      htMove:'Glisse les meubles du trottoir dans le camion. Touche un meuble pour le tourner. Le frigo et la cuisinière vont dans la rangée du fond, près des portes. Touche un meuble dans le camion pour le ressortir.',
      coMove:'Glisse-le dans le camion', coMoveTurn:'Touche pour le tourner',
      bsShufMore:'Bloqué! La file se range pour toi.', bsShufLast:'Bloqué! La file t’aide une fois. Regarde d’abord les couleurs.',
      mvLeft:'à charger', mvShelfN:'tablette', mvTruckN:'camion', mvShelfDone:'Tablette pleine!', newMvShelf:'Ce camion a deux tablettes! Remplis la première, et la deuxième glisse par-dessus.', newMvTruck2:'Deux camions aujourd’hui! Quand le premier part, le deuxième arrive.', mvHeavy:'Les objets lourds vont près des portes', mvNoRoom:'Ça ne rentre pas là', mvHintTake:'Quelque chose bloque. Ressors-le.', mvHeavyTag:'lourd', mvFind:'bonus',
      gameSwap:'L’image mêlée', wonSwap:'Quelle belle image!', introSwap:'L’image est toute mêlée! Déplace les carrés pour la remettre en ordre.', swMoves:'coups', swMove1:'coup', coSwap:'Glisse-le ici', coSwapTurn:'Touche pour le tourner',
      htSwap:'Glisse un carré sur un autre : ils changent de place. Les carrés qui vont ensemble se collent et bougent ensemble. Garde le doigt sur la petite image pour la voir en grand.',
      newSwTape:'Nouveau : du ruban! Deux carrés voyagent ensemble. Mets l’un des deux à sa place et le ruban s’enlève.', newSwPin:'Nouveau : un carré vissé! Il est déjà à sa place et il y reste.', newSwTurn:'Nouveau : des carrés sont tournés! Touche un carré pour le tourner.', swTurnLeft:'Presque! Un carré est encore tourné : touche-le.', newSwFrost:'Nouveau : des carrés givrés! Le givre fond quand tu déposes un autre carré à côté.', newSwTwo:'Nouveau : deux images à la fois! Le jour en haut, le soir en bas.', newSwOld:'Nouveau : une vieille photo! Elle n’a pas de couleurs, alors suis les lignes.', newSwBlind:'Nouveau : la petite image est cachée! Elle se dévoile peu à peu.', newSwLock:'Nouveau : un carré coincé! Il se libère quand assez de carrés sont collés. Regarde son chiffre.', newSwMirror:'Nouveau : la petite image est dans un miroir! La gauche est à droite, et la droite est à gauche.',
      gameCone:'Détour', wonCone:'Tout le monde est passé!', introCone:'Touche un morceau de rue : il tourne. Fais la route jusqu’à la maison!',
      htCone:'Chaque morceau de rue tourne quand tu le touches. Fais la route de chaque auto jusqu’à la maison de sa couleur. La route se colore jusqu’où elle va. Les morceaux vissés et les ponts restent en place.',
      coCone:'Amène Ti-Cône ici!', cnShut:'La rue est fermée!', cnWish:'Je veux rentrer à la maison!', cnHere:'Ici!', cnThanks:'Merci, Ti-Cône!', coConeTurn:'Touche-le : il pointe de l’autre côté', coConeIdle:'On a besoin de Ti-Cône ici', cnLeft:'Ti-Cônes restants', cnLeft1:'Ti-Cône restant', cnNone:'Plus de Ti-Cône. Déplaces-en un!',
      newCnTwo:'Deux autos maintenant. Chacune va à la maison de sa couleur.', newCnLift:'Un ami attend! L’auto de la même couleur doit passer le prendre.', newCnWay:'Sens unique : les autos vont seulement où pointe la flèche.',
      newCnFixed:'Ce Ti-Cône est pris dans le ciment frais! Il reste là, et les autos tournent de son côté.', newCnRound:'Un carrefour giratoire : chaque auto y tourne à droite. Ti-Cône ne peut pas s’y placer.', newCnOver:'Un pont : les autos vont tout droit, dessus ou dessous. Ti-Cône ne peut pas s’y placer.', newCnLane:'La rue rouge à losanges est réservée au bus. Les autos ne peuvent pas y passer.', newCnNoLeft:'Tu vois le panneau? Personne ne peut tourner à gauche à ce carrefour.', newCnNoRight:'Un nouveau panneau! Personne ne tourne à droite à ce carrefour.', newCnLow:'Le grand camion ne passe pas sous un pont bas. Les petites autos, oui.', newCnPost:'Un poteau à flèches : chaque auto suit la flèche de sa couleur. Ti-Cône ne peut pas s’y placer.', newCnTwin:'Deux autos, une seule couleur : elles habitent la même maison!', newCnOnce:'De vieilles planches! Elles ne portent qu’une seule auto. L’autre doit passer ailleurs.', newCnGate:'Cette barrière s’ouvre quand l’auto de la même couleur roule sur le bouton.', newCnParcel:'Cette auto a une course à faire : prendre la boîte, la laisser sur le tapis, puis rentrer.', newCnLink:'Deux carrefours sur une corde : quand Ti-Cône pointe ici, son jumeau pointe pareil là-bas.', cnPost:'À chaque couleur son chemin!', newCnTun:'Un tunnel! On entre d’un côté, on ressort de l’autre, toujours dans la même direction.', cnTun:'Par le tunnel!', cnFixed:'Pris dans le ciment!', cnRound:'Toujours à droite!', cnOver:'Toujours tout droit!',
      gameRink:'La patinoire', wonRink:'Patinoire rangée!',
      introRink:'Olivier construit une patinoire! Libère ses planches : chaque boulon va dans la caisse de sa forme.',
      htRink:'Touche un boulon qu’aucune planche ne couvre. Il va dans la caisse de la même forme. Sans caisse pour lui, il attend dans le plateau (cinq places). Une planche tombe quand son dernier boulon est enlevé.',
      sgNew:'Un nouveau panneau sur les poteaux aujourd’hui :', sgTagTip:'Nouveau : une petite plaque au-dessus d’un poteau montre quel panneau doit y finir.', sgChainTip:'Nouveau : un panneau boulonné ne quitte jamais son poteau. Empile les mêmes par-dessus.', sgChainSaid:'Ce panneau est boulonné à son poteau. Il ne peut pas bouger.', sgNestTip:'Nouveau : un pigeon dort sur un poteau! Rien n’y monte et rien n’en descend avant que tu termines le nombre de poteaux inscrit sur son nid.', sgNestSaid:'Chut! Le pigeon se réveille quand tu termines un poteau.', sgNestSaid2:'Chut! Le pigeon se réveille quand tu termines encore {n} poteaux.', sgNestOff:'Le pigeon s’envole! Son poteau est libre.', sgTagWrong:'Une série complète, mais sur le mauvais poteau. Regarde les petites plaques.', coRink:'Touche ce boulon', dpCatTip:'Le chat du dép dort sur un article. Touche le chat et il change de place.', dpCoolTip:'Le frigo donne un article à la fois, celui du bas en premier. Touche le frigo.', dpStarTip:'Le spécial du jour porte une étoile. Mets-en un dans un sac pour un pourboire!', rkRustTip:'Un boulon rouillé : un premier coup casse la rouille, le deuxième enlève le boulon.', rkChainTip:'Nouveau : des boulons enchaînés! Retire d’abord le boulon à l’autre bout de la chaîne.', rkChainTap:'Enchaîné! Retire d’abord le boulon à l’autre bout de la chaîne.', rkIceTip:'Un boulon gelé : le soleil du printemps le fait fondre en quelques secondes dès que rien ne le couvre.', stuckRink:'Le plateau est plein', stuckRinkSub:'Aucune caisse ne veut ce boulon et le plateau est plein. Annule un coup ou recommence.',
      rkBolts:'boulons', rkBuildTip:'Nouveau : Olivier construit avec tes planches! Libère-les toutes et les enfants pourront jouer.', rkDone:'C’est ouvert! Venez jouer!', rkSRink:'Patinoire', rkSStand:'Kiosque', rkSGarden:'Jardin', rkSPath:'Lanternes', rkSSquare:'Place', rkFound:'Trouvé!',
      gameBagel:'La bagelerie', wonBagel:'Tout le monde a mangé!',
      introBagel:'Prépare le bagel que veut chaque client. Ne le laisse pas brûler!',
      htBagel:'Touche la pâte pour rouler un bagel, touche le bagel pour le faire bouillir, puis glisse-le sur un plateau de graines pour l’enfourner. Touche-le quand il est doré pour servir le client qui le veut. Les bagels brûlés et les clients qui partent coûtent des étoiles.',
      coBagelDough:'Garde le doigt sur la pâte pour rouler un bagel', bkHold:'Garde le doigt sur la pâte pour rouler un anneau', coBagelBoil:'Glisse-le dans l’eau au miel', coBagelSeed:'Glisse-le sur les graines', coBagelServe:'Doré! Touche pour servir',
      coBagelSpread:'Il veut une garniture : glisse-le sur le pot', bkSpreadFirst:'Celui-ci veut une garniture : glisse le bagel sur le pot', bkNoSpread:'Personne n’attend celui-là pour l’instant', bkNothingGolden:'Aucun bagel doré pour l’instant',
      bkCream:'Fromage', bkSalmon:'Saumon', bkNew:'Nouveau à la boulangerie aujourd’hui :', bkS1:'Rouler', bkS2:'Bouillir', bkS3:'Graines', bkS3b:'Enrober', bkS4:'Cuire', bkS5:'Garnir', bkS6:'Servir',
      bkDidRoll:'Roulé!', bkDidBoil:'Dans le chaudron!', bkDidSeed:'Graines! Au four', bkDidServe:'Servi!', bkDidSpread:'Garni!',
      bkHot:'Encore chaud! Attends qu’il refroidisse.', bkRackFull:'La grille est pleine. Sers-en un d’abord.', bkBirds:'Pour les oiseaux!', bkPickWho:'Touche maintenant le client qui le reçoit.', bkNotTheirs:'Ce n’est pas ce qu’il a commandé.', bkNobodyYet:'Personne n’en veut encore. Il reste au chaud dans le panier.', bkBoardFull:'La planche est pleine. Fais bouillir un bagel.', bkPotFull:'Le chaudron est plein', bkOvenFull:'Le four est plein. Sers un bagel d’abord.', bkBasketFull:'Le panier est plein', bkNotThis:'Ce client veut une autre sorte',
      bkBurnt:'Brûlé!', bkLeft:'Trop lent!', bkWaiting:'{n} en file', bkLeftHud:'clients',
      gameSyrup:'Cabane à sucre', wonSyrup:'Commandes remplies!',
      introSyrup:'Touche une bouteille, puis touche où la verser. Remplis la cruche du client!',
      htSyrup:'Touche une bouteille, puis une autre bouteille, la cruche d’un client ou l’évaporateur. Le sirop se verse sur la même catégorie ou dans une bouteille vide. Chaque cruche prend les catégories dans l’ordre indiqué à côté, en commençant par le bas. L’eau d’érable va dans l’évaporateur : quatre couches donnent un sirop.',
      coSyrup:'Verse ici', coSyrupJug:'Verse dans la cruche', coSyrupPan:'L’eau d’érable va dans l’évaporateur', coSyrupBoil:'Verse quatre gouttes d’eau d’érable dans l’évaporateur. Il en fait du sirop.', coSyrupServe:'Le sirop est prêt. Glisse-le vers la cruche.',
      stuckSyrup:'Plus rien à verser', stuckSyrupSub:'Plus rien ne peut bouger. Annule un coup ou recommence.',
      syNotNext:'Cette cruche veut la catégorie indiquée à côté',
      syFunTip:'Nouveau : une bouteille à entonnoir! Elle accepte n’importe quel sirop, peu importe ce qu’il y a dessus.', sySmallTip:'Nouveau : une petite bouteille! Elle ne contient que trois couches.',
      syTallTip:'Nouveau : une grande bouteille! Elle contient cinq couches.',
      syBarrelTip:'Nouveau : un tonneau! Il prend tous les sirops, et son robinet verse d’abord ce qui est entré en premier.', syTagTip:'Nouveau : une étiquette! Seul le sirop qu’elle montre va dans cette bouteille.', syTagNo:'Regarde l’étiquette : seulement ce sirop-là', syCupTip:'Nouveau : une petite tasse! Elle garde une seule couche de n’importe quel sirop, le temps de libérer la place.', syBowTip:'Nouveau : un ruban cadeau! Cette bouteille doit finir avec le sirop indiqué sur son ruban.', syBowWrong:'Terminée, mais ce sirop va dans la bouteille au ruban.', syWaxTipS:'Nouveau : une bouteille scellée! La cire casse quand tu termines ta première bouteille.', syWaxTipO:'Nouveau : une bouteille scellée! La cire casse quand tu remplis ta première cruche.',
      sySealedS:'Scellée à la cire. Termine une bouteille pour l’ouvrir.', sySealedO:'Scellée à la cire. Remplis une cruche pour l’ouvrir.', syDoneB:'Scellée. Cette bouteille est terminée.', syOpen:'Ouverte!',
      twEvap:'L’évaporateur', twEvapTxt:'L’eau d’érable va dans l’évaporateur : quatre couches donnent une couche de sirop. Glisse ensuite le sirop vers une cruche.',
      twSort:'Range l’étagère', twSortTxt:'Pas de clients cette fois : range l’étagère! Une seule sorte de sirop par bouteille. Une bouteille terminée est scellée.', sySorted:'Rangé!',
      twFrost:'Bouteilles givrées', twFrostTxt:'Des couches givrées! Tu vois quel sirop c’est quand il arrive en haut.',
      twVat:'La grande tablette', twVatTxt:'La grande tablette! La cuve prend tous les sirops, jusqu’à douze couches. Vide-la avant la fin.',
      freeSub:'Partie libre', freeAgain:'Une autre', m_serve:'Sers {n} clients à la cabane à sucre', m_taffy:'Termine {n} niveaux de la cabane à sucre', mTaffy1:'Termine un niveau de la cabane à sucre', stBestStreak:'Meilleure série',
      gameRun:'Course en BMX', wonRun:'Arrivé!', runFinish:'Arrivée', runToGo:'à parcourir',
      introRun:'Fonce en BMX dans la rue! Glisse à gauche ou à droite pour changer de voie, vers le haut pour sauter les barrières avec une figure et vers le bas pour déraper sous les panneaux. Ramasse les pièces et rends-toi à l’arrivée. Chaque choc coûte un cœur.',
      tutRun:'Glisse pour esquiver : à gauche ou à droite pour changer de voie, vers le haut pour sauter, vers le bas pour déraper.',
      runSwipe:'Glisse pour changer de voie', runJump:'Glisse vers le haut pour sauter', runSlide:'Glisse vers le bas pour déraper dessous',
      runReady:'Prêt…', runGo:'Go!', runMadeIt:'Arrivé!', runOuchShort:'Aïe!', runLastHeart:'Dernier cœur!', runSaved:'Sauvé par le casque!',
      runHat:'Casque doré!', runMagnet:'Aimant!', hatBtn:'Casque', magnetBtn:'Aimant',
      trick360:'360!', trickTable:'Tabletop!', trickNoHands:'Sans les mains!', trickSuperman:'Superman!', trickFlip:'Salto arrière!', trickWhip:'Tailwhip!',
      runOuch:'Aïe!', runOuchSub:'Plus de cœurs! Saute les barrières basses, dérape sous les panneaux et change de voie devant les voitures.',
      revive:'Continuer', adRevive:'Continuer, c’est offert',
      endless:'Cabane à sucre', endlessShort:'Cabane', runBestLbl:'Record {d} m', runNoBest:'Roule!',
      runOver:'Balade terminée', runOverSub:'Tu as roulé {d} m et ramassé {c} pièces. Record : {b} m.', runNewBest:'Nouveau record : {d} m! Tu as ramassé {c} pièces.',
      runNice:'Bravo!', lessonN:'Leçon {n} sur 3', rsRidden:'parcourus', rsCoins:'pièces', rsTricks:'figures',
      rsClose:'Presque! Plus que {m} m avant l’arrivée.', rsToGo:'Encore {m} m avant l’arrivée.', rsBest:'Record : {b} m', rsNewBest:'Nouveau record!',
      tipLow:'Astuce : glisse vers le haut pour sauter les barrières basses.', tipHigh:'Astuce : glisse vers le bas pour déraper sous les panneaux.',
      tipBlock:'Astuce : change de voie tôt devant les voitures et les bus.',

      paused:'Pause', pauseBtn:'Pause', resume:'Reprendre', restart:'Rejouer', toMap:'Carte', close:'Fermer', back:'Retour', cancel:'Annuler',
      tabSound:'Son', tabGame:'Jeu', tabDisplay:'Affichage', tabMore:'Plus',
      music:'Musique', effects:'Effets sonores', ambience:'Bruits de la ville', mute:'Couper', unmute:'Activer', off:'Coupé',
      hapticsSub:'Une petite vibration aux touches et aux chocs',
      langSub:'Tout le jeu change tout de suite', hints:'Coup de main', hintsSub:'Montre où toucher quand tu bloques',
      seasonSub:'Auto suit le vrai calendrier, dans chaque niveau aussi. Par lieu place chaque arrêt à sa propre saison.',
      tutAgain:'Revoir les tutoriels', tutAgainSub:'Chaque jeu se réexplique la prochaine fois', tutAgainDone:'C’est fait! Les tutoriels vont réapparaître.',
      gfxSub:'Auto choisit le meilleur rendu pour cet appareil',
      nightLbl:'Mode nuit', nightSub:'Une argile douce et sombre, reposante pour les yeux. Auto commence le soir, dès 17 h 30 environ', nightAuto:'Auto', nightOn:'Oui', nightOff:'Non',
      battery:'Économie de batterie', batterySub:'30 images par seconde : téléphone plus frais, batterie plus longue',
      relaxRow:'Jeu détendu', relaxSub:'Ni chrono ni limite de coups, dans tous les jeux', bigRow:'Texte plus grand', bigSub:'Des mots plus gros sur les cartes, les histoires, les objectifs et les menus',
      calm:'Moins de mouvement', calmSub:'Sans confettis, rebonds ni écran d’accueil animé',
      palRow:'Ami dans le coin', palSub:'Ton ami regarde certains niveaux et t’encourage',
      symbolsSub:'Ajoute une forme à chaque couleur, pour les daltoniens',
      howTo:'Comment jouer', howToSub:'Tous les jeux, en quelques mots',
      film:'Revoir le film d’ouverture', filmSub:'Le meilleur de la bouffe de Montréal, en pâte à modeler',
      kpReady:'On peut bâtir!', kpNeed:'Encore {n} ★', classRow:'École', classSub:'Tes années, tes classes et tes étoiles', taleRow:'L’histoire', taleSub:'Comment Ti‑Cône a rouvert Montréal', album:'Saveurs de Montréal', albumSub:'Les plats que tu as gagnés, un par chapitre',
      dishNew:'Un nouveau plat pour ton album!', dishChapter:'Termine le chapitre {n} pour y goûter', dishGo:'Miam, on continue', albumDone:'Terminé',
      feedback:'Envoyer un commentaire', feedbackSub:'Dis-nous quoi corriger ou ajouter', hardSplashSub:'Prends ton temps. Tu es capable!', hardSplashSubN:'Prends ton temps, {name}. Tu es capable!', wall:'Niveau mur', wallShort:'Mur', exam:'Examen', examShort:'Examen', easyShort:'Facile', medShort:'Moyen', gradeN:'{n}e année', gradeDone:'{g} réussie!', gradeNote:'Bienvenue en {g}!', gradeNoteN:'Bravo, {name}! Bienvenue en {g}!', gradAll:'Diplôme obtenu!', gradAllNote:'Les huit années sont réussies. Montréal est fière de toi!', gradAllNoteN:'Les huit années sont réussies. Montréal est fière de toi, {name}!', scTitle:'Carte-surprise', scRub:'Gratte la bande argentée pour trouver ton prix', scEvery:'Chaque carte fait gagner de 30 à 200 pièces.', scReveal:'Montre-moi', scCollect:'Récupérer', scWon:'Tu as gagné {n} pièces!', scEarned:'Tu as gagné une carte-surprise!', shareBtn:'Partager mes 3 étoiles', shareDare:'Peux-tu me battre?', shareText:'J’ai eu 3 étoiles au niveau {n} de Détour!, un casse-tête montréalais. Peux-tu me battre?', shareNo:'Le partage n’est pas disponible ici', wDone:'Belle partie aujourd’hui!', wDoneN:'Belle partie aujourd’hui, {name}!', wGiftN:'{name}, ton cadeau du jour est prêt!', wSleepN:'Ti-Cône s’est endormi. Réveille-le, {name}!', wGift:'Ton cadeau du jour est prêt!', wLate:'Sauve ta série de {n} jours. Joue un niveau!', wLateS:'Joue un niveau avant la fin de la journée!', wSleep:'Ti-Cône s’est endormi. Réveille-le!', widgetRow:'Widget d’écran d’accueil', widgetSub:'Ti-Cône, ta série et tes étoiles sur ton écran d’accueil', remindStreak:'Ta série de {n} jours t’attend. Joue un niveau pour la garder!', fbAsk:'C’est à propos de quoi?', fbBug:'Quelque chose est brisé', fbIdea:'J’ai une idée', fbHard:'Un niveau est trop dur', fbLove:'J’adore!', fbHint:'Écris quelques mots ici…', fbSend:'Envoyer', fbEmpty:'Écris d’abord quelques mots', fbThanks:'Merci!', fbThanksSub:'Ton message est en route. On les lit tous.', remindMedal:'Une médaille t’attend : {f}!', remindClose:'Encore {n} victoires pour ta prochaine médaille ({f})!', remindEnds:'{f} : ça finit dimanche. Viens chercher une médaille!',
      levelSel:'Choisir un niveau', levelGame:'Ce niveau, c’est', levelSelSub:'Saute à n’importe quel niveau pour l’essayer',
      progress:'Progression', resetSub:'Recommencer au premier niveau',
      resetQ:'Tout recommencer?', resetTxt:'Tout recommence : niveaux, étoiles, pièces, album, ami et série. Seuls tes réglages restent. Impossible d’annuler, alors copie d’abord ton code de progression si tu veux pouvoir revenir.',
      resetYes:'Oui, effacer', about:'À propos', version:'Version', madeIn:'Fait avec amour à Montréal',
      htBus:'Touche un véhicule : il roule dans le sens de sa flèche jusqu’à l’arrêt. Les passagers montent dans celui de la couleur de leur tuque. Ne laisse pas l’arrêt se remplir!',
      htSigns:'Touche un poteau pour soulever son panneau du haut, puis touche où le poser. Tu peux aussi le glisser. Un panneau va sur un panneau pareil ou sur un poteau vide. Un poteau est fini quand il n’a qu’une sorte de panneau.',
      htTraffic:'C’est toi l’agent de circulation. Chaque auto s’arrête toute seule au coin. Quand la voie est libre, touche une auto pour la faire passer. Si tu lui fais signe avant l’arrêt, elle garde tout son bonus de vitesse. Trop vite? Touche-la encore avant le croisement et elle s’arrête. Aux premiers niveaux, un signe vert montre qui peut passer.',
      htFind:'Les deux photos ne sont pas tout à fait pareilles. Touche chaque changement, sur l’une ou l’autre, avant la fin du temps.',
      htMetro:'Glisse d’une station à l’autre station de la même couleur. Les lignes ne se croisent pas et, ensemble, elles doivent remplir toute la carte.',
      htPlow:'Glisse pour conduire la déneigeuse. Elle avance jusqu’à ce qu’un obstacle l’arrête et déblaie la neige sur son passage. Déneige toutes les rues avec le moins de coups possible.',
      htRun:'Glisse à gauche ou à droite pour changer de voie, vers le haut pour sauter les barrières et vers le bas pour déraper sous les panneaux. Ramasse les pièces et rends-toi à l’arrivée.'
    }
  };


  var SAVE_KEY = 'detour-mtl-v2';
  var save = {
    coins:120, stars:{}, reached:1, eco:0,
    sound:true, haptics:true, symbols:false,


    lang:navigator.webdriver && (navigator.language || 'en').toLowerCase().indexOf('fr') !== 0 ? 'en' : 'fr',
    seenTut:{}, postcards:[], seenTwist:{}, daily:{}, season:'auto', gfx:'auto', runBest:0, streak:0, plog:[], rw:null, v:2,

    vol:{music:0.6, sfx:0.8, amb:0.6}, mute:{music:false, sfx:false, amb:false},
    hints:true, battery:false, calm:false, av:0, remind:0, pal:true,

    name:'', named:0, avatar:-1, since:'', playS:0,

    ts:0, safe:0, safeFix61:0, crashes:[], exitSeen:0, exits:[],

    chests:{},


    fails:{}, mapSeen:0, filmSeen:0,

    dishes:0, dishInit:0, fps:0, restore:{done:0, spent:0}, jar:null, rs:null,

    scratch:0, dipl:0, tale:{}
  };


  var FRESH = JSON.stringify(save), STAY = 'sound haptics symbols season gfx vol mute hints battery calm v safe safeFix61 crashes exitSeen exits fps night bigText relax remind autoUpd stats rep statYes pid metq fbq erq born ttw mseq'.split(' ');
  function freshStart(){
    var f = JSON.parse(FRESH); saveKeys().concat(Object.keys(save)).forEach(function(k){ if(STAY.indexOf(k) >= 0) return; if(k in f) save[k] = f[k]; else delete save[k]; });
    save.name = funName(); persist();
  }




  var LATER = {crew:'object', tour:'object', panOut:'number', city:'object', avSeen:'number', bigText:'boolean', bonus:'object', chSeen:'number', dstreak:'object', face:'string', fbq:'array', frAsk:'number', frMet:'number', frOn:'number', frSeen:'number',
               autoUpd:'boolean', hats:'array', hat:'string', bag:'object', giftDay:'string', statYes:'number', rep:'number', erq:'array', born:'number', ttw:'number', mseq:'number', wAsk:'number', night:'string', bkNext:'number', bkAsk:'number', said:'object', hours:'array', noteAt:'object', frame:'string', jig:'object', klass:'number', mapTour:'number', metq:'array', pid:'string', relax:'boolean', playAt:'number', lp:'number', medal:'object', skill:'number', cover:'object', school:'object', seenAt:'number', stN:'number', stats:'boolean'};
  function saveKeys(){ return Object.keys(save).concat(Object.keys(LATER)).filter(function(k, i, a){ return a.indexOf(k) === i; }); }



  var BAK_KEY = SAVE_KEY + '-bak', fromBackup = false;
  function parseSave(raw){ try{ var o = raw && JSON.parse(raw); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; }catch(e){ return null; } }




  var CHOICES = {lang:['en','fr'], gfx:['auto','best','good','fast'], season:null};
  function kindOf(v){ return Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v; }



  var RANGE = {coins:[0, 999999], reached:[1, 1000], eco:[0, 9], runBest:[0, 1e6], streak:[0, 9999], playS:[0, 1e9], named:[0, 2], avatar:[-1, 99], safe:[0, 9], mapSeen:[0, 1000], filmSeen:[0, 9],
               dishes:[0, 99], dishInit:[0, 9], fps:[0, 240], scratch:[0, 20], dipl:[0, 99], av:[0, 9], avSeen:[0, 99], chSeen:[0, 99], frSeen:[0, 99], frMet:[0, 99], klass:[0, 99], bkNext:[0, 2000], stN:[0, 1e6]};
  function wash(v, d){
    if(typeof v === 'string') return v.replace(/[<>"\u0000-\u001f\u007f]/g, '').slice(0, 4000);
    if(typeof v === 'number') return isFinite(v) && Math.abs(v) < 1e13 ? v : 0;
    if(v === null || typeof v === 'boolean') return v;
    if(typeof v !== 'object' || d > 7) return null;
    if(Array.isArray(v)) return v.slice(0, 3000).map(function(x){ return wash(x, d + 1); });
    var o = {}, n = 0; for(var k in v){ if(!Object.prototype.hasOwnProperty.call(v, k) || /[<>"\u0000-\u001f]/.test(k) || k.length > 60 || k === '__proto__' || k === 'constructor' || k === 'prototype' || ++n > 5000) continue; o[k] = wash(v[k], d + 1); }
    return o;
  }
  function stopMap(m, top){ var o = {}; for(var k in m){ var i = +k; if(i === (i | 0) && i >= 1 && i <= 1000 && typeof m[k] === 'number' && m[k] >= 0) o[k] = Math.min(top, Math.floor(m[k])); } return o; }
  function adopt(o){
    o = wash(o, 0);
    for(var rk in RANGE) if(typeof o[rk] === 'number') o[rk] = Math.max(RANGE[rk][0], Math.min(RANGE[rk][1], rk === 'playS' || rk === 'fps' ? o[rk] : Math.round(o[rk])));
    if(o.stars && kindOf(o.stars) === 'object') o.stars = stopMap(o.stars, 3);
    if(o.fails && kindOf(o.fails) === 'object') o.fails = stopMap(o.fails, 99);

    if(!o.v && typeof o.level === 'number'){ o.reached = o.level; o.stars = {}; }
    for(var k in save){
      var v = o[k];
      if(v === undefined || v === null) continue;
      if(save[k] !== null && save[k] !== undefined && kindOf(v) !== kindOf(save[k])) continue;
      if(typeof v === 'number' && !isFinite(v)) continue;
      if(CHOICES[k] && CHOICES[k].indexOf(v) < 0) continue;
      save[k] = v;
    }
    for(var q in LATER){
      var w = o[q]; if(w === undefined || w === null || kindOf(w) !== LATER[q] || (typeof w === 'number' && !isFinite(w))) continue;
      if(typeof w === 'string' && !/^[a-z0-9_-]{0,24}$/i.test(w)) continue;
      save[q] = w;
    }
    save.name = typeof save.name === 'string' ? save.name : '';

    if(save.reached > 4 && save.chSeen === undefined){ var ch = Math.floor((save.reached - 1)/25) + 1; save.chSeen = ch; if(save.avSeen === undefined) save.avSeen = 2 + ch; if(save.frSeen === undefined) save.frSeen = Math.max(0, ch - 34); }
  }



  var NATIVE = window.DetourNative && typeof window.DetourNative.kept === 'function' ? window.DetourNative : null;
  try{
    var raw = localStorage.getItem(SAVE_KEY), o = parseSave(raw);
    if(o){ adopt(o); try{ localStorage.setItem(BAK_KEY, raw); }catch(e){} }
    else { o = parseSave(localStorage.getItem(BAK_KEY)); if(o){ adopt(o); fromBackup = true; } }
  }catch(e){}
  try{
    var nk = NATIVE && parseSave(NATIVE.kept());
    if(nk && (nk.ts || 0) > (save.ts || 0)) adopt(nk);
  }catch(e){}
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){}); }catch(e){}
  var FUN_NAMES = {
    en:['Poutine Pilot','Bagel Boss','Metro Mole','Cone Captain','Plow Pro','Bixi Bandit','Maple Racer','Plateau Pal','Snowball Sam','Detour Duck','Pothole Pete','Smoked Meat Kid'],
    fr:['Pilote Poutine','Chef Bagel','Taupe du métro','Capitaine Cône','As du déneigement','Bandit en Bixi','Bolide d’érable','Pote du Plateau','Boule de neige','Canard Détour','Roi des nids-de-poule','Pro du smoked meat']
  };
  var AVATARS = ['#f6a294','#98e0c4','#b4a4ea','#fde6a4','#a9d2f2','#ffc9a8','#f3b6d4','#c9e6a0'];
  function funName(){ var l = FUN_NAMES[save.lang] || FUN_NAMES.en; return l[Math.floor(Math.random()*l.length)]; }
  function cleanName(n){
    n = String(n == null ? '' : n).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim();
    return Array.from(n).slice(0, 18).join('');
  }
  if(!save.name) save.name = funName();
  if(!(save.avatar >= 0 && save.avatar < AVATARS.length)) save.avatar = Math.floor(Math.random()*AVATARS.length);
  if(!save.since){ var d0 = new Date(); save.since = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2); }

  if(!save.av){
    if(save.sound === false) save.mute = {music:true, sfx:true, amb:true};
    save.sound = true; save.av = 1;
  }
  if(!save.vol || typeof save.vol !== 'object') save.vol = {music:0.6, sfx:0.8, amb:0.6};
  if(!save.mute || typeof save.mute !== 'object') save.mute = {music:false, sfx:false, amb:false};
  var keepT = 0;
  function persist(){
    save.ts = Date.now();
    var json = JSON.stringify(save);
    try{ localStorage.setItem(SAVE_KEY, json); }catch(e){}
    if(NATIVE && !keepT){

      keepT = setTimeout(function(){ keepT = 0; try{ NATIVE.keep(JSON.stringify(save)); }catch(e){} }, 500);
    }
  }



  function hash32(t){ var h = 2166136261; for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function exportCode(){
    var o = JSON.parse(JSON.stringify(save)); delete o.plog; delete o.metq; delete o.fbq;
    var json = JSON.stringify(o);
    return 'DETOUR1-' + btoa(unescape(encodeURIComponent(json))) + '-' + hash32(json);
  }
  function readCode(code){
    var m = /^DETOUR1-([A-Za-z0-9+\/=]+)-([a-z0-9]+)$/.exec(String(code || '').replace(/\s+/g, ''));
    if(!m) return null;
    try{
      var json = decodeURIComponent(escape(atob(m[1])));
      if(hash32(json) !== m[2]) return null;
      var o = JSON.parse(json);
      return o && typeof o === 'object' && typeof o.reached === 'number' && typeof o.coins === 'number' ? o : null;
    }catch(e){ return null; }
  }
  function importCode(code){
    var o = readCode(code); if(!o) return false;
    var log = save.plog; adopt(o); save.plog = log; save.name = cleanName(save.name) || funName();
    persist(); return true;
  }
  function t(key){ return (STR[save.lang] && STR[save.lang][key]) || STR.en[key] || key; }



  function who(){ var n = String(save.name || '').replace(/\s+/g, ' ').trim(); return save.named === 2 && n ? n : ''; }
  function tn(key, max){ var n = who(), L = STR[save.lang] || STR.en, withN = L[key + 'N'] || STR.en[key + 'N']; return n && withN && (!max || n.length <= max) ? withN.replace('{name}', n) : t(key); }






  var SHP = {}, SHN = 0;
  function shadeRGB(q){ var u = q/4; return Math.round(44 - 26*u) + ',' + Math.round(30 - 6*u) + ',' + Math.round(30 + 32*u); }
  function shadePool(q){
    var k = 'p' + q, v = SHP[k]; if(v) return v; v = document.createElement('canvas'); v.width = v.height = 96; var x = v.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48), i, u, col = shadeRGB(q);
    for(i = 0; i <= 10; i++){ u = i/10; g.addColorStop(u, 'rgba(' + col + ',' + (Math.pow(1 - u*u, 1.7)).toFixed(3) + ')'); }
    x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (SHP[k] = v);
  }
  function softShade(c, x, y, rx, ry, a, indoor, rot){
    if(!(rx > 0 && ry > 0 && a > 0)) return; if(!rot){ x += Math.min(5, rx*.10); y += Math.min(4, ry*.12); } var n = indoor ? 0 : nMix, K = 1.42*(1 + 0.25*n), X = Math.max(rx*K, rx + 2), Y = Math.max(ry*K, ry + 2), g = c.globalAlpha;
    c.globalAlpha = g*Math.min(.78, a*2.0*(1 - 0.4*n));
    if(rot){ c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(shadePool(Math.round(n*4)), -X, -Y, X*2, Y*2); c.restore(); }
    else c.drawImage(shadePool(Math.round(n*4)), x - X, y - Y, X*2, Y*2);
    c.globalAlpha = g;
  }
  function softRect(c, x, y, w, h, r, a, indoor){
    if(!(w > 0 && h > 0 && a > 0)) return; x += Math.min(3, w*.03); y += Math.min(3, h*.03); var n = indoor ? 0 : nMix, q = Math.round(n*4), b = Math.max(3, Math.min(10, Math.min(w, h)*0.18))*(1 + 0.25*n), W = Math.max(4, Math.round(w/2)*2), H = Math.max(4, Math.round(h/2)*2);
    b = Math.round(b); r = Math.round(Math.min(r + b*0.6, Math.min(W, H)/2)); var k = q + '_' + W + '_' + H + '_' + r + '_' + b, v = SHP[k], m = b*2;
    if(!v){
      if(++SHN > 220){ SHP = {}; SHN = 0; }
      v = document.createElement('canvas'); v.width = W + 2*m; v.height = H + 2*m; var X = v.getContext('2d'); X.shadowColor = 'rgb(' + shadeRGB(q) + ')'; X.shadowBlur = b*1.5; X.shadowOffsetX = 9000; X.fillStyle = '#000'; rrect(X, m - 9000, m, W, H, r); X.fill(); SHP[k] = v;
    }
    var g = c.globalAlpha; c.globalAlpha = g*Math.min(.78, a*1.6*(1 - 0.4*n)); c.drawImage(v, x - m*w/W, y - m*h/H, v.width*w/W, v.height*h/H); c.globalAlpha = g;
  }




  var AC = null, bus = null;
  var VOL0 = {music:0.6, sfx:0.8, amb:0.6};
  function gainOf(ch){
    var v = save.vol[ch];
    if(save.mute[ch] || !(v > 0)) return 0;


    if(ch === 'music') return v <= VOL0.music ? 0.8*(v*v)/(VOL0.music*VOL0.music) : 0.8 + 0.2*(v - VOL0.music)/(1 - VOL0.music);
    return (v*v)/(VOL0[ch]*VOL0[ch]);
  }
  function chanOn(ch){ return gainOf(ch) > 0; }



  var nMix = 0, NIGHT_AMB = {ambience:'amb_city_n', amb_street:'amb_city_n', amb_park:'amb_park_n', amb_water:'amb_water_n', amb_snow:'amb_snow_n'}, ambBase = 'ambience';
  function levelOf(ch){ var k = music && music.want === 'credits' ? 0 : nMix;
    return gainOf(ch)*(ch === 'music' ? 1 - 0.55*k : ch === 'amb' ? 1 + 0.9*k : 1); }


  function Env(v){ this.v = this.to = v; this.tc = .05; this.at = 0; this.nx = null; }
  Env.prototype.go = function(to, tc, wait){ if(wait){ this.nx = {to:to, tc:tc, at:Date.now() + wait*1000}; } else { this.to = to; this.tc = tc; this.nx = null; } mixGo(); };
  Env.prototype.step = function(dt){ if(this.nx && Date.now() >= this.nx.at){ this.to = this.nx.to; this.tc = this.nx.tc; this.nx = null; } this.v += (this.to - this.v)*(1 - Math.exp(-dt/this.tc)); if(Math.abs(this.v - this.to) < .0015) this.v = this.to; return this.v !== this.to || !!this.nx; };
  var musE = new Env(1), PLAY = [], mixT = 0, mixAt = 0;
  function mixGo(){ if(!mixT){ mixAt = Date.now(); mixT = setInterval(mixStep, 25); } }
  function mixStep(){ var n = Date.now(), dt = Math.min(.2, (n - mixAt)/1000), on = musE.step(dt); mixAt = n; for(var i = PLAY.length - 1; i >= 0; i--){ var p = PLAY[i]; if(p.g.step(dt)) on = true; try { p.el.volume = Math.max(0, Math.min(1, p.g.v*musE.v)); } catch(e){} if(p.gone && p.g.v <= .002) PLAY.splice(i, 1); } if(!on){ clearInterval(mixT); mixT = 0; } }
  function glideMix(){ musE.go(levelOf('music'), 1.2); if(AC && bus) ['music', 'amb'].forEach(function(ch){ try{ var t = AC.currentTime; bus[ch].gain.cancelScheduledValues(t); bus[ch].gain.setTargetAtTime(levelOf(ch), t, 1.2); }catch(e){} }); }
  function nightMix(k){
    k = k > 0 ? Math.min(1, k) : 0; if(Math.abs(k - nMix) < 0.01 && !(k !== nMix && (k === 0 || k === 1))) return; nMix = k;
    glideMix(); setAmbience(ambBase);
  }
  function mkBus(){
    if(bus || !AC) return bus;
    try{

      var m = AC.createGain(), top = null; try { top = AC.createDynamicsCompressor(); top.threshold.value = -4; top.knee.value = 4; top.ratio.value = 16; top.attack.value = .003; top.release.value = .16; m.connect(top); top.connect(AC.destination); } catch(e2){ m.connect(AC.destination); } bus = {master:m};
      ['music', 'sfx', 'amb'].forEach(function(ch){ var g = AC.createGain(); g.gain.value = levelOf(ch); g.connect(m); bus[ch] = g; });
    }catch(e){ bus = null; }
    return bus;
  }

  function ensureAudio(){
    var fresh = false;
    if(!AC){ try{ var A = window.AudioContext || window.webkitAudioContext; if(A){ try { AC = new A({latencyHint:.045}); } catch(e3){ AC = new A(); } fresh = true; } }catch(e){ AC = null; } }
    if(!AC) return;
    if(AC.state === 'suspended' && !document.hidden){ try{ AC.resume(); }catch(e){} }
    if(!bus){ mkBus(); fresh = true; }
    loadSamples();
    if(fresh) preloadSnd(['ui_pop', 'coin*', 'star*', 'win', 'lose', 'clay_pick', 'clay_drop', 'happy']);
    if(fresh) applyAudio();
    else if(chanOn('music') && !music.cur) startMusic();
  }


  function applyAudio(){
    if(!AC || !mkBus()) return;
    var t = AC.currentTime; musE.go(levelOf('music'), .05);
    ['music', 'sfx', 'amb'].forEach(function(ch){
      try{ bus[ch].gain.cancelScheduledValues(t); bus[ch].gain.setTargetAtTime(levelOf(ch), t, 0.05); }catch(e){ bus[ch].gain.value = levelOf(ch); }
    });
    if(chanOn('amb')) startAmbience(); else stopAmbience();
    if(chanOn('music')) startMusic(); else stopMusic();
  }

  function duck(sec){
    if(!AC || !bus || !chanOn('music')) return;
    var t = AC.currentTime, g = levelOf('music');
    musE.go(g*0.25, 0.06); musE.nx = {to:g, tc:0.4, at:Date.now() + (sec || 1.6)*1000};
    try{ bus.music.gain.cancelScheduledValues(t); bus.music.gain.setTargetAtTime(g*0.25, t, 0.06); bus.music.gain.setTargetAtTime(g, t + (sec || 1.6), 0.4); }catch(e){}
  }

  document.addEventListener('visibilitychange', function(){
    if(!AC) return;
    try{ if(document.hidden) AC.suspend(); else AC.resume(); }catch(e){}
  });
  /* Recorded sounds (Kenney, CC0). Until they arrive, or if they cannot,
     the little synthesized tones below stand in. */
  var buf = {}, loadingSamples = false, amb = null;
  function loadSamples(){
    if(loadingSamples || !window.fetch) return;
    loadingSamples = true;
    ['placement-a','placement-b','placement-c','placement-d','toggle','rotate','removal-a','ambience'].forEach(function(n){
      fetch('assets/sfx/' + n + '.mp3')
        .then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function(a){ return new Promise(function(res, rej){ AC.decodeAudioData(a, res, rej); }); })
        .then(function(b){ buf[n] = b; if(n === 'ambience' && chanOn('amb')) startAmbience(); })
        .catch(function(){});
    });
  }
  function play(n, vol, rate){
    if(!AC || !buf[n] || !bus || !chanOn('sfx')) return false;
    try{
      var src = AC.createBufferSource(), g = AC.createGain();
      src.buffer = buf[n]; src.playbackRate.value = rate || 1; g.gain.value = vol == null ? 0.6 : vol;
      src.connect(g); g.connect(bus.sfx); src.start();
      return true;
    }catch(e){ return false; }
  }



  var SFX2 = {}, TAKES = {coin:3, star:3, pick:3, clink:3, tin:3, horn:3, gift:2, page:4, latch:4, squeak:2, skid:4, roll:2, fw:3, fwhistle:2, mbox:3}, prePending = [];
  /* (v180) Recordings licensed for use inside a game travel in packed files (assets/sfx2/pack_<name>.bin: a length, a list of
     names with their places, then the sounds), never as separate sound files. A pack is fetched once, when one of its sounds is first wanted. */
  var PACK = {fx:'gift0 gift1 page0 page1 page2 page3 flick case_open case_close latch0 latch1 latch2 latch3 bookthud scratch ice_snap squeak0 squeak1 skid0 skid1 skid2 skid3 roll0 roll1 fw0 fw1 fw2 fw_run fwhistle0 fwhistle1 magic mbox0 mbox1 mbox2 kalimba xylo birdflute sled', amb:'amb_rain'}, PACK_OF = {}, packP = {};
  Object.keys(PACK).forEach(function(p){ PACK[p].split(' ').forEach(function(n){ PACK_OF[n] = p; }); });
  function packPart(p, n){
    packP[p] = packP[p] || fetch('assets/sfx2/pack_' + p + '.bin').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a){
      var h = new DataView(a).getUint32(0, true), u = new Uint8Array(a, 4, h), s = '', i; for(i = 0; i < h; i++) s += String.fromCharCode(u[i]);
      return {a:a, ix:JSON.parse(s), at:4 + h}; }).catch(function(e){ packP[p] = null; throw e; });
    return packP[p].then(function(k){ var e = k.ix[n]; if(!e) throw 0; return k.a.slice(k.at + e[0], k.at + e[0] + e[1]); });
  }
  function sndReady(n){ return takes(n).every(function(x){ return !!SFX2[x]; }); }
  function load2(n){
    if(SFX2[n] !== undefined || !AC || !window.fetch) return;
    SFX2[n] = null;
    (PACK_OF[n] ? packPart(PACK_OF[n], n) : fetch('assets/sfx2/' + n + '.mp3').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }))
      .then(function(a){ return new Promise(function(res, rej){ AC.decodeAudioData(a, res, rej); }); })
      .then(function(b){ SFX2[n] = b; if(ambWant === n && chanOn('amb')) startAmbience(); })
      .catch(function(){ SFX2[n] = false; });
  }
  function takes(n){ if(n.slice(-1) !== '*') return [n]; var b = n.slice(0, -1), k = TAKES[b] || 1, o = []; for(var i = 0; i < k; i++) o.push(b + i); return o; }
  function preloadSnd(list){
    if(!AC){ prePending = prePending.concat(list); return; }
    list.concat(prePending.splice(0)).forEach(function(n){ takes(n).forEach(load2); });
  }

  function snd(n, vol, rate, delay){
    if(!AC || !bus || !chanOn('sfx')) return true;
    var all = takes(n), pick = all[Math.floor(Math.random()*all.length)], b = SFX2[pick];
    if(!b){ all.forEach(load2); return false; }
    try{
      var src = AC.createBufferSource(), g = AC.createGain();
      src.buffer = b; src.playbackRate.value = (rate || 1)*(0.97 + Math.random()*0.06); g.gain.value = vol == null ? 0.7 : vol;
      src.connect(g); g.connect(bus.sfx); src.start(AC.currentTime + (delay || 0));
      return true;
    }catch(e){ return false; }
  }


  var ambWant = 'ambience', AMB_LEN = {amb_rain:22, amb_fire:16, amb_shack:18, amb_rink:18, amb_street:20, amb_shop:16, amb_bakery:16, amb_water:17, amb_park:17, amb_fest:17, amb_park_n:20, amb_water_n:17, amb_city_n:26, amb_snow:24, amb_snow_n:24};
  function startAmbience(){
    if(!AC || !bus) return;
    if(amb && amb.name === ambWant) return;
    var b = ambWant === 'ambience' ? buf.ambience : SFX2[ambWant];
    if(!b){ if(ambWant !== 'ambience') load2(ambWant); return; }
    stopAmbience(0.9);
    try{
      var src = AC.createBufferSource(), g = AC.createGain(), t0 = AC.currentTime, off = 0;
      src.buffer = b; src.loop = true;
      if(AMB_LEN[ambWant]){
        var d = b.getChannelData(0), i = 0; while(i < d.length && Math.abs(d[i]) < 1e-3) i++;
        off = i/b.sampleRate; src.loopStart = off; src.loopEnd = Math.min(b.duration, off + AMB_LEN[ambWant]);
      }
      var lvl = ambWant === 'ambience' ? 0.16 : 0.3;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(lvl, t0 + 0.9);
      src.connect(g); g.connect(bus.amb); src.start(t0, off);
      amb = {src:src, gain:g, name:ambWant};
    }catch(e){}
  }
  function stopAmbience(sec){
    if(!amb) return; var a = amb; amb = null;
    try{ if(sec){ a.gain.gain.setTargetAtTime(0.0001, AC.currentTime, sec/3); a.src.stop(AC.currentTime + sec); } else a.src.stop(); }catch(e){}
  }
  function setAmbience(n){ ambBase = n || 'ambience'; ambWant = nMix > 0.5 && NIGHT_AMB[ambBase] || ambBase; if(AC && bus && chanOn('amb')) startAmbience(); }








  var TRACKS = {
    calm:{bpm:94, swing:0.04, drums:'soft', bassStyle:'half', pizz:[1, 3], level:0.55},
    run:{bpm:132, swing:0, drums:'drive', bassStyle:'eighth', pizz:[0.5, 1.5, 2.5, 3.5], level:0.6},
    map:{bpm:80, swing:0.03, drums:'brush', bassStyle:'half', pizz:[2], level:0.5, lead:'bell', second:'whistle',
         prog:['F','C','Dm','Am','F','C','G','G','F','Am','Dm','G','F','G','C','C'],
         tune:[[[0,77,1],[1,76,1],[2,72,2]], [[0,72,1],[1,74,1],[2,76,2]], [[0,77,1.5],[1.5,76,.5],[2,74,2]], [[0,72,1],[1,69,1],[2,76,2]],
               [[0,77,1],[1,79,1],[2,81,2]], [[0,79,1],[1,76,1],[2,72,2]], [[0,74,1],[1,76,1],[2,79,1],[3,74,1]], [[0,74,3],[3,71,1]],
               [[0,81,1.5],[1.5,79,.5],[2,77,2]], [[0,76,1],[1,72,1],[2,76,2]], [[0,77,1],[1,74,1],[2,81,2]], [[0,79,2],[2,74,2]],
               [[0,77,1],[1,81,1],[2,84,2]], [[0,83,1],[1,81,1],[2,79,2]], [[0,76,1],[1,79,1],[2,72,2]], [[0,72,3],[3,79,1]]]},
    snow:{bpm:100, swing:0.05, drums:'sleigh', bassStyle:'half', pizz:[1, 3], level:0.55, lead:'bell', second:'bell',
          prog:['C','Em','F','C','Am','Dm','G','G','F','C','Dm','Am','F','G','C','C'],
          tune:[[[0,79,.5],[.5,79,.5],[1,76,1],[2,79,.5],[2.5,81,.5],[3,79,1]], [[0,76,1],[1,71,1],[2,76,1.5],[3.5,79,.5]],
                [[0,81,.5],[.5,81,.5],[1,77,1],[2,81,.5],[2.5,84,.5],[3,81,1]], [[0,79,2],[2,76,1],[3,72,1]],
                [[0,72,.5],[.5,76,.5],[1,81,1],[2,84,1],[3,81,1]], [[0,77,1],[1,81,1],[2,86,1.5],[3.5,84,.5]],
                [[0,83,1],[1,79,1],[2,74,1],[3,79,1]], [[0,79,3],[3,79,.5],[3.5,81,.5]],
                [[0,84,1],[1,81,1],[2,77,1],[3,81,1]], [[0,79,1.5],[1.5,76,.5],[2,72,2]],
                [[0,74,.5],[.5,77,.5],[1,81,1],[2,77,1],[3,74,1]], [[0,76,2],[2,72,1],[3,76,1]],
                [[0,77,.5],[.5,81,.5],[1,84,1],[2,81,.5],[2.5,77,.5],[3,81,1]], [[0,79,1],[1,83,1],[2,86,1],[3,83,1]],
                [[0,84,1.5],[1.5,79,.5],[2,76,1],[3,79,1]], [[0,72,2.5],[3,79,.5],[3.5,79,.5]]]}
  };
  var CHORDS = {
    C:[48, 60, 64, 67], Am:[45, 57, 60, 64], F:[41, 57, 60, 65], G:[43, 55, 59, 62], Dm:[38, 57, 62, 65], Em:[40, 55, 59, 64]
  };
  var PROG = ['C','Am','F','G','C','Am','Dm','G', 'F','G','Em','Am','F','G','C','C'];

  var TUNE = [
    [[0,76,.5],[1,79,.5],[2,84,1],[3,79,.5],[3.5,76,.5]],
    [[0,81,.5],[1,79,.5],[2,76,1.5]],
    [[0,77,.5],[.5,81,.5],[1,84,.5],[1.5,81,.5],[2,79,.5],[3,77,.5]],
    [[0,74,.5],[1,79,.5],[2,83,1.5]],
    [[0,76,.5],[1,79,.5],[2,84,1],[3,86,.5],[3.5,84,.5]],
    [[0,88,1],[1.5,84,.5],[2,81,1.5]],
    [[0,77,.5],[.5,81,.5],[1,86,1],[2,84,.5],[3,81,.5]],
    [[0,83,.5],[1,86,.5],[2,79,2]],
    [[0,81,1.5],[1.5,84,.5],[2,89,1],[3,88,1]],
    [[0,86,1.5],[1.5,83,.5],[2,79,2]],
    [[0,79,1],[1,83,1],[2,88,1],[3,86,1]],
    [[0,84,2],[2,81,2]],
    [[0,81,1],[1,84,1],[2,89,1.5],[3.5,88,.5]],
    [[0,86,1],[1,88,1],[2,89,1],[3,86,1]],
    [[0,88,2],[2,84,1],[3,79,1]],
    [[0,84,2.5],[3,79,.5],[3.5,76,.5]]
  ];
  var music = {want:null, cur:null, bufs:{}, busy:{}, pos:{}}, MRESUME = {map:1, home:1, calm:1};
  /* (v115) Every tune here is original: composed by rule and synthesised from scratch by work/music/compose.py (no samples,
     no outside recordings, no AI music service), so there is nothing to license. They replaced the v87 tracks.
     (assets/music, Opus, each a seamless loop at the same loudness): home, the map, calm
     puzzles, two winter tunes and a summer swing. They stream from an <audio> element into the music channel, so only the
     part playing is in memory, and fade across when the place changes. The drawn tunes above stay as a fallback. */
  var MFAIL = {}, MSYNTH = {home:'calm', swing:'calm', oldmtl:'calm', port:'calm', plateau:'calm', mileend:'calm', canal:'calm', fest:'calm', xmas:'snow'};

  var MFILES = {home:['m_softest'], map:['m_softest'],
     calm:['m_calm'], snow:['m_snow1', 'm_snow2'], swing:['m_swing'], run:['m_swing']};

  MFILES.oldmtl = ['m_oldmtl']; MFILES.port = ['m_port']; MFILES.plateau = ['m_plateau']; MFILES.mileend = ['m_mileend']; MFILES.canal = ['m_canal', 'm_map']; MFILES.fest = ['m_fest']; MFILES.xmas = ['m_xmas']; MFILES.jigsaw = ['m_jigsaw']; TRACKS.jigsaw = TRACKS.calm;


  MFILES.plateau.push('m_raggity'); MFILES.fest.push('m_bastringue'); MFILES.oldmtl.push('m_fontaine'); MFILES.sugar = ['m_bastringue']; MSYNTH.sugar = 'calm';
  MFILES.port.push('m_canband'); MFILES.credits = ['m_canadienne']; MSYNTH.credits = 'calm';
  var MTURN = {};
  function nextFile(name){ var l = MFILES[name]; if(l.length < 2) return l[0]; MTURN[name] = MTURN[name] === undefined ? (Math.random()*l.length) | 0 : (MTURN[name] + 1) % l.length; return l[MTURN[name]]; }
  function fadeOutMusic(c, fast){
    if(!c || !AC) return;
    var t = AC.currentTime;
    if(c.el && MRESUME[c.name]) try { music.pos[c.file || c.name] = c.el.currentTime; } catch(e){}
    if(c.g.go){ c.g.go(0, fast ? 0.12 : 0.45); c.gone = true; } else
    try{ c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, fast ? 0.12 : 0.45); }catch(e){}
    if(c.el) setTimeout(function(){ try{ c.el.pause(); c.el.removeAttribute('src'); c.el.load(); }catch(e){} }, fast ? 900 : 2600);
    else if(c.src){ try{ c.src.stop(t + (fast ? 0.8 : 2)); }catch(e){} }
  }
  function setMusic(name){ var cr = music.want === 'credits'; music.want = name || null; if(nMix > 0 && cr !== (name === 'credits')) glideMix(); if(AC && bus) startMusic(); }
  function startMusic(){
    if(!AC || !bus) return;
    var name = music.want;
    if(!name || !chanOn('music')){ stopMusic(); return; }
    if(music.cur && music.cur.name === name){ if(music.cur.el && music.cur.el.paused && !document.hidden){ var pp = music.cur.el.play(); if(pp && pp.catch) pp.catch(function(){}); } return; }

    if(music.cur && music.cur.el && MFILES[name] && MFILES[name].length === 1 && MFILES[name][0] === music.cur.file && !MFAIL[name]){ music.cur.name = name; if(music.cur.el.paused && !document.hidden){ var p2 = music.cur.el.play(); if(p2 && p2.catch) p2.catch(function(){}); } return; }
    if(MFILES[name] && !MFAIL[name] && typeof Audio !== 'undefined'){
      try{
        var f = nextFile(name), a = new Audio('assets/music/' + f + '.ogg');
        a.loop = true; a.preload = 'auto';
        a.addEventListener('error', function(){
          MFAIL[name] = 1; if(music.cur && music.cur.el === a){ music.cur = null; startMusic(); } });
        var g0 = new Env(0), prev = music.cur, me = {name:name, el:a, g:g0, file:f}; a.volume = 0; PLAY.push(me);


        var went = false, cross = function(){ if(went) return; went = true; g0.go(1, prev ? 0.55 : 0.35);
          if(prev) fadeOutMusic(prev); prev = null; };
        a.addEventListener('playing', cross);
        setTimeout(function(){ if(!went && prev){ fadeOutMusic(prev); prev = null; } }, 1400);
        if(MRESUME[name] && music.pos[f] > 0){ var at = music.pos[f]; a.addEventListener('loadedmetadata', function(){ try { a.currentTime = at % (a.duration || 1e9); } catch(e){} }); }
        var pl = a.play(); if(pl && pl.catch) pl.catch(function(){});
        music.cur = me;
        return;
      }catch(e){}
    }
    if(MSYNTH[name] && !TRACKS[name]){ name = MSYNTH[name]; if(music.cur && music.cur.name === name) return; }
    var b = music.bufs[name];
    if(!b){ renderTrack(name); return; }
    var t = AC.currentTime, old = music.cur;
    if(old){ try{ old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, 0.3); old.src.stop(t + 2); }catch(e){} }
    try{
      var src = AC.createBufferSource(), g = AC.createGain();
      src.buffer = b; src.loop = true;
      g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(1, t + 0.05, old ? 0.45 : 0.25);
      src.connect(g); g.connect(bus.music); src.start(t);
      music.cur = {name:name, src:src, g:g};
    }catch(e){ music.cur = null; }
  }
  function stopMusic(){
    if(music.cur) fadeOutMusic(music.cur, true);
    music.cur = null;
  }
  function renderTrack(name){
    if(music.busy[name] || !TRACKS[name]) return;
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if(!OAC) return;
    music.busy[name] = 1;
    var T = TRACKS[name], P = T.prog || PROG, TU = T.tune || TUNE, spb = 60/T.bpm, bars = P.length, L = bars*4*spb, tail = 2.5, sr = 22050, ctx;
    try{ ctx = new OAC(1, Math.ceil((L + tail)*sr), sr); }
    catch(e){ try{ sr = AC.sampleRate; ctx = new OAC(1, Math.ceil((L + tail)*sr), sr); }catch(e2){ return; } }
    function mtof(m){ return 440*Math.pow(2, (m - 69)/12); }

    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ctx.destination);
    var dry = ctx.createGain(); dry.gain.value = 1; dry.connect(comp);
    var dl = ctx.createDelay(1.5); dl.delayTime.value = spb*0.75;
    var fb = ctx.createGain(); fb.gain.value = 0.28; var dlf = ctx.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 2600;
    var wet = ctx.createGain(); wet.gain.value = 0.2;
    dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(wet); wet.connect(comp);
    var noise = ctx.createBuffer(1, Math.floor(sr*0.5), sr), nd = noise.getChannelData(0), sd = 12345;
    for(var i = 0; i < nd.length; i++){ sd = (sd*16807) % 2147483647; nd[i] = sd/1073741823.5 - 1; }
    function amp(t, a, peak, d){ var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; }
    function osc(type, f, t, stop, to){ var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(stop); return o; }
    var I = {
      marimba:function(t, m, v){
        var f = mtof(m), g = amp(t, 0.004, 0.38*v, 0.7); g.connect(dry); g.connect(dl);
        osc('sine', f, t, t + 0.6, g);
        var g2 = amp(t, 0.002, 0.09*v, 0.07); g2.connect(dry); osc('sine', f*3.93, t, t + 0.1, g2);
      },
      whistle:function(t, m, d, v){
        var f = mtof(m), g = ctx.createGain(), pk = 0.085*v, e = t + Math.max(0.12, d);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + 0.05);
        g.gain.setValueAtTime(pk, e - 0.06); g.gain.linearRampToValueAtTime(0.0001, e + 0.1);
        g.connect(dry); g.connect(dl);
        var o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(f*0.96, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
        var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.6; lg.gain.value = f*0.007;
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(e + 0.12);
        o.connect(g); o.start(t); o.stop(e + 0.12);
      },
      pizz:function(t, m, v){
        var f = mtof(m), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
        lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.2);
        var g = amp(t, 0.003, 0.075*v, 0.22); lp.connect(g); g.connect(dry);
        osc('sawtooth', f, t, t + 0.26, lp);
      },
      bass:function(t, m, d, v){
        var f = mtof(m), g = amp(t, 0.008, 0.4*v, Math.min(d, 0.55) + 0.08); g.connect(dry);
        osc('triangle', f, t, t + d + 0.2, g);
        var g2 = amp(t, 0.008, 0.12*v, Math.min(d, 0.5)); g2.connect(dry); osc('sine', f*2, t, t + d + 0.2, g2);
      },

      pad:function(t, m, d, v){
        var f = mtof(m), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
        var g = ctx.createGain(), pk = 0.022*v;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + 0.25);
        g.gain.setValueAtTime(pk, t + d - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.15);
        lp.connect(g); g.connect(dry);
        osc('triangle', f*0.997, t, t + d + 0.2, lp); osc('triangle', f*1.003, t, t + d + 0.2, lp);
      },
      kick:function(t, v){ var g = amp(t, 0.002, 0.5*v, 0.16); g.connect(dry); var o = osc('sine', 130, t, t + 0.2, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.12); },
      shaker:function(t, v){
        var s = ctx.createBufferSource(); s.buffer = noise;
        var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6500;
        var g = amp(t, 0.003, 0.07*v, 0.045); s.connect(hp); hp.connect(g); g.connect(dry); s.start(t); s.stop(t + 0.08);
      },
      block:function(t, v){ var g = amp(t, 0.001, 0.11*v, 0.04); g.connect(dry); osc('sine', 1250, t, t + 0.06, g); osc('sine', 1870, t, t + 0.05, g); },

      bell:function(t, m, v){
        var f = mtof(m), g = amp(t, 0.003, 0.26*v, 1.1); g.connect(dry); g.connect(dl);
        osc('sine', f, t, t + 1.2, g);
        var g2 = amp(t, 0.002, 0.07*v, 0.35); g2.connect(dry); osc('sine', f*2.76, t, t + 0.4, g2);
        var g3 = amp(t, 0.002, 0.03*v, 0.18); g3.connect(dry); osc('sine', f*5.4, t, t + 0.2, g3);
      },

      jingle:function(t, v){
        for(var j = 0; j < 3; j++){
          var s = ctx.createBufferSource(); s.buffer = noise;
          var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 7800 + j*900; bp.Q.value = 6;
          var g = amp(t + j*0.012, 0.002, 0.11*v, 0.09); s.connect(bp); bp.connect(g); g.connect(dry); s.start(t + j*0.012); s.stop(t + j*0.012 + 0.12);
        }
      }
    };
    function at(bar, beat){ var sw = (beat % 1) === 0.5 ? T.swing*spb : 0; return (bar*4 + beat)*spb + sw; }
    P.forEach(function(ch, bar){
      var c = CHORDS[ch], root = c[0];

      if(T.bassStyle === 'half'){ I.bass(at(bar, 0), root, spb*1.6, 1); I.bass(at(bar, 2), root + 7, spb*1.6, 0.85); }
      else for(var q = 0; q < 8; q++) I.bass(at(bar, q/2), q % 2 ? root + 12 : root, spb*0.42, q % 2 ? 0.7 : 1);
      for(var pk2 = 1; pk2 < 4; pk2++) I.pad(at(bar, 0), c[pk2], spb*4, 1);

      T.pizz.forEach(function(b){ for(var k = 1; k < 4; k++) I.pizz(at(bar, b) + k*0.006, c[k], 1); });

      if(T.drums === 'soft'){
        I.kick(at(bar, 0), 0.55);
        [0.5, 1.5, 2.5, 3.5].forEach(function(b){ I.shaker(at(bar, b), 0.7); });
        if(bar % 2 === 1) I.block(at(bar, 3), 0.6);
      } else if(T.drums === 'brush'){
        [1, 3].forEach(function(b){ I.shaker(at(bar, b), 0.45); });
        if(bar % 4 === 0) I.kick(at(bar, 0), 0.35);
      } else if(T.drums === 'sleigh'){
        I.kick(at(bar, 0), 0.5); if(bar % 2) I.kick(at(bar, 2), 0.35);
        for(var sb = 0; sb < 8; sb++) I.jingle(at(bar, sb/2), sb % 2 ? 0.55 : 0.9);
      } else {
        I.kick(at(bar, 0), 0.9); I.kick(at(bar, 2), 0.8); if(bar % 2) I.kick(at(bar, 2.5), 0.55);
        I.block(at(bar, 1), 0.8); I.block(at(bar, 3), 0.8);
        for(var h = 0; h < 8; h++) I.shaker(at(bar, h/2), h % 2 ? 0.55 : 1);
      }

      TU[bar].forEach(function(n){
        var first = bar < 8 || (bar === 15 && n[0] >= 3), how = first ? (T.lead || 'marimba') : (T.second || 'whistle');
        if(how === 'bell') I.bell(at(bar, n[0]), n[1], first ? 1 : 0.85);
        else if(how === 'marimba') I.marimba(at(bar, n[0]), n[1], 1);
        else I.whistle(at(bar, n[0]), n[1] - 12, n[2]*spb, 1);
      });
    });
    function done(rb){
      try{
        var src = rb.getChannelData(0), n = Math.floor(L*sr), tl = Math.min(src.length - n, Math.floor(tail*sr));
        var out = AC.createBuffer(1, n, sr), o = out.getChannelData(0), peak = 0, j;
        for(j = 0; j < n; j++) o[j] = src[j];
        for(j = 0; j < tl; j++) o[j] += src[n + j];
        for(j = 0; j < n; j++) peak = Math.max(peak, Math.abs(o[j]));
        var k = peak > 0 ? T.level/peak : 1;
        for(j = 0; j < n; j++) o[j] *= k;
        music.bufs[name] = out;
        if(music.want === name) startMusic();
        var NEXT = {calm:'map', map:'snow'};
        if(NEXT[name]) setTimeout(function(){ renderTrack(NEXT[name]); }, 4000);
      }catch(e){}
    }
    try{
      var pr = ctx.startRendering();
      if(pr && pr.then) pr.then(done, function(){}); else ctx.oncomplete = function(ev){ done(ev.renderedBuffer); };
    }catch(e){}
  }
  function wobble(){ return 0.94 + Math.random()*0.12; }
  function tone(f, dur, type, vol, slide, delay){
    if(!AC || !bus || !chanOn('sfx')) return;
    try{
      var t0 = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
      if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(bus.sfx); o.start(t0); o.stop(t0 + dur + 0.03);
    }catch(e){}
  }

  var voiceFree = 0, voiceN = 0;
  function voiceBase(who){
    if(who === 'ticone') return 610;
    var h = 0, i; who = String(who || '');
    for(i = 0; i < who.length; i++) h = (h*31 + who.charCodeAt(i)) % 9973;
    return [233, 262, 294, 330, 370, 415, 466][h % 7];
  }
  function voice(who, text){
    text = String(text || ''); if(!text) return 0;
    voiceN++;
    if(!AC || !bus || !chanOn('sfx')) return 0;
    var now = AC.currentTime, t0 = Math.max(0, voiceFree - now);
    if(t0 > 1.2) return 0;
    var words = text.split(/\s+/).length, n = Math.max(2, Math.min(7, Math.round(words*0.8))), base = voiceBase(who);
    var ask = /\?\s*$/.test(text), loud = /!\s*$/.test(text), cone = who === 'ticone', step = cone ? 0.066 : 0.078, seed = text.length*7 + text.charCodeAt(0), i;
    for(i = 0; i < n; i++){
      seed = (seed*73 + 41) % 997;
      var last = i === n - 1, f = base*Math.pow(2, [0, 2, 4, 5, 7, 4, 2][seed % 7]/24);
      if(last) f = base*(ask ? 1.42 : loud ? 1.26 : 0.94);
      tone(f, last ? 0.085 : 0.055, cone ? 'triangle' : 'sine', last && loud ? 0.05 : 0.036, last ? (ask ? 60 : -30) : (seed % 2 ? 18 : -14), t0 + i*step);
    }
    voiceFree = now + t0 + n*step + 0.14;
    return n*step;
  }
  voice.count = function(){ return voiceN; };
  var sfx = {
    go:function(){ if(!play('placement-a', .7, wobble())) tone(380,.10,'triangle',.05,260); },
    bump:function(){ if(!play('removal-a', .55, .9*wobble())) tone(150,.14,'square',.04,-60); },
    park:function(){ if(!play('toggle', .6, wobble())) tone(660,.07,'sine',.05); },
    board:function(i){ if(!play('placement-b', .42, 1 + Math.min(i,14)*0.045)) tone(520 + Math.min(i,14)*28,.045,'triangle',.032); },
    bell:function(){ [0, .09, .32, .41].forEach(function(t, i){ tone(i % 2 ? 2093 : 1760, .12, 'sine', .035, 0, t); }); },
    whistle:function(){ tone(2200, .11, 'sine', .022, 60); tone(2250, .26, 'sine', .026, -40, .16); },
    goose:function(){ tone(310, .11, 'sawtooth', .018, 70); tone(290, .14, 'sawtooth', .02, 80, .17); },
    honk:function(){ tone(392,.10,'square',.03); tone(330,.15,'square',.03,0,.11); },
    lift:function(){ if(!play('placement-c', .6, 1.12*wobble())) tone(700,.06,'sine',.04,120); },
    drop:function(){ if(!play('placement-d', .65, wobble())) tone(430,.07,'triangle',.045,-60); },
    clear:function(){ if(!snd('pop', .6)) [660,880,1100].forEach(function(f,i){ tone(f,.13,'triangle',.05,0,i*.07); }); },
    coin:function(){ if(!snd('coin*', .45)){ tone(990,.06,'sine',.04); tone(1320,.09,'sine',.035,0,.05); } },
    win:function(){ duck(2.4); if(!snd('win', .8)) [523,659,784,1047].forEach(function(f,i){ tone(f,.17,'triangle',.06,0,i*.11); }); },
    crash:function(){ if(!snd('thud_heavy', .75)) tone(110,.22,'square',.05,-50); snd('crunch', .45); },
    lose:function(){ duck(2.0); if(!snd('lose', .7)) [392,330,262].forEach(function(f,i){ tone(f,.22,'sine',.05,0,i*.15); }); },
    star:function(i){ snd('star' + Math.min(2, i || 0), .5); },
    chime:function(n){ var st = [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, Math.max(0, (n || 2) - 2))]; if(!snd('star0', .32, Math.pow(2, st/12))) tone(660*Math.pow(2, st/12), .09, 'triangle', .035); },
    press:function(){ snd('ui_pop', .22, 1.12); },
    tap:function(){ if(!play('rotate', .5, wobble())) tone(300,.04,'sine',.025); },

    liftTone:function(){ tone(700,.06,'sine',.04,120); },
    siren:function(){ for(var i = 0; i < 4; i++){ tone(960,.16,'triangle',.035,0,i*.34); tone(720,.16,'triangle',.035,0,i*.34 + .17); } },
    dropTone:function(){ tone(430,.07,'triangle',.045,-60); },
    bumpTone:function(){ tone(150,.14,'square',.04,-60); }
  };



  var GVOICE = null, STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function gameVoice(v){ GVOICE = v || null; if(v) preloadSnd(Object.keys(v).map(function(k){ return v[k][0]; })); }
  Object.keys(sfx).forEach(function(k){ var old = sfx[k]; sfx[k] = function(i){
    var v = GVOICE && GVOICE[k], n = Math.max(0, i || 0), r = !v || !v[2] ? 1 : v[2] === 'up' ? 0.62*Math.pow(2, STEPS[Math.min(10, Math.round(n))]/12) : 0.92 + 0.012*Math.min(14, n);
    if(v && snd(v[0], v[1], r)) return; return old.apply(this, arguments); }; });
  function haptic(p){ if(!save.haptics || !navigator.vibrate) return; try{ navigator.vibrate(p); }catch(e){} }


  function clamp(v,a,b){ return v < a ? a : v > b ? b : v; }
  function easeInOut(u){ return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; }
  function easeOutBack(u){ var c1 = 1.70158, c3 = c1 + 1; return 1 + c3*Math.pow(u-1,3) + c1*Math.pow(u-1,2); }
  function easeOutCubic(u){ return 1 - Math.pow(1-u, 3); }



  function trapez(t, T, a, b){
    if(T <= 0) return 1;
    a = Math.min(a, T*0.45); b = Math.min(b, T*0.5);
    var v = 1/(T - a/2 - b/2);
    if(t <= 0) return 0; if(t >= T) return 1;
    if(t < a) return 0.5*v*t*t/a;
    if(t < T - b) return v*(a/2 + t - a);
    var r = T - t; return 1 - 0.5*v*r*r/b;
  }
  function lerpAngle(a,b,f){ var d = b - a; while(d > Math.PI) d -= 2*Math.PI; while(d < -Math.PI) d += 2*Math.PI; return a + d*f; }


  function rrect(c,x,y,w,h,r){
    r = Math.max(0, Math.min(r, w/2, h/2));
    c.beginPath(); c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
  }
  function poly(c,pts){ c.beginPath(); pts.forEach(function(p,i){ i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]); }); c.closePath(); }




  var grainCv = null;
  function grainCanvas(){
    if(grainCv !== null) return grainCv;
    grainCv = false;
    try{
      var N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N;
      var g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, seed = 7;
      function rnd(){ seed = (seed*16807) % 2147483647; return seed/2147483647; }

      var L = 10, lat = [], i, x, y;
      for(i = 0; i < L*L; i++) lat.push(rnd());
      function lump(px, py){
        var fx = px/N*L, fy = py/N*L, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
        tx = tx*tx*(3 - 2*tx); ty = ty*ty*(3 - 2*ty);
        function at(a, b){ return lat[((b % L + L) % L)*L + ((a % L + L) % L)]; }
        return (at(x0, y0)*(1 - tx) + at(x0 + 1, y0)*tx)*(1 - ty) + (at(x0, y0 + 1)*(1 - tx) + at(x0 + 1, y0 + 1)*tx)*ty;
      }
      var prints = [];
      for(i = 0; i < 4; i++) prints.push({x:rnd()*N, y:rnd()*N, r:14 + rnd()*12, a:rnd()*3});
      for(y = 0; y < N; y++) for(x = 0; x < N; x++){
        var v = (lump(x, y) - 0.5)*0.55 + (rnd() - 0.5)*0.42;
        prints.forEach(function(pr){
          for(var ox = -N; ox <= N; ox += N) for(var oy = -N; oy <= N; oy += N){
            var dx = x - pr.x - ox, dy = (y - pr.y - oy)*1.25, rr = Math.sqrt(dx*dx + dy*dy);
            if(rr < pr.r){ var f = 1 - rr/pr.r; v += Math.sin(rr*1.25 + pr.a)*0.32*f*f; }
          }
        });
        var o = (y*N + x)*4, dark = v < 0;
        d[o] = d[o + 1] = d[o + 2] = dark ? 40 : 255; d[o + 3] = Math.min(255, Math.abs(v)*48);
      }
      g.putImageData(im, 0, 0);
      grainCv = cv;
    }catch(e){ grainCv = false; }
    return grainCv;
  }






  var LIT = {}, litCount = 0, litPx = 0;
  function litStats(){ return {n:litCount, mpx:+(litPx/1e6).toFixed(1)}; }
  function litClear(){ LIT = {}; litCount = 0; litPx = 0; }
  function litSprite(im, w, h, o){
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    var shade = o && o.shade != null ? o.shade : 1, warm = o && o.warm || 0, soft = o && o.soft || 1;
    var key = (im.src || im.__id || '') + '|' + w + 'x' + h + '|' + shade + '|' + warm + '|' + soft;
    if(LIT[key]) return LIT[key];

    if(litCount > 160 || litPx > 9e6){ LIT = {}; litCount = 0; litPx = 0; }
    try{
      var blur = Math.max(3, Math.min(w, h)*0.07)*soft, p = Math.ceil(blur*2.2) + 2;
      var sh = document.createElement('canvas'); sh.width = w + 2*p; sh.height = h + 2*p;
      var g = sh.getContext('2d');
      g.shadowColor = 'rgba(38,24,12,1)'; g.shadowBlur = blur; g.shadowOffsetX = 10000;
      g.drawImage(im, p - 10000, p, w, h);
      g.shadowBlur = Math.max(1.5, blur*0.3); g.drawImage(im, p - 10000, p, w, h);


      var z = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1)); var bd = document.createElement('canvas'); bd.width = Math.round(w*z); bd.height = Math.round(h*z);
      var b = bd.getContext('2d'); b.scale(bd.width/w, bd.height/h); b.imageSmoothingQuality = 'high'; b.drawImage(im, 0, 0, w, h);
      if(shade){
        b.globalCompositeOperation = 'source-atop';
        var gr = b.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(255,247,232,' + (0.16*shade).toFixed(3) + ')'); gr.addColorStop(0.45, 'rgba(255,247,232,0)');
        gr.addColorStop(0.75, 'rgba(40,24,12,' + (0.06*shade).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(40,24,12,' + (0.24*shade).toFixed(3) + ')');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
        var side = b.createLinearGradient(0, 0, w, 0);
        side.addColorStop(0.6, 'rgba(40,24,12,0)'); side.addColorStop(1, 'rgba(40,24,12,' + (0.12*shade).toFixed(3) + ')');
        b.fillStyle = side; b.fillRect(0, 0, w, h);
        if(warm){ var wg = b.createLinearGradient(0, 0, 0, h); wg.addColorStop(0, 'rgba(255,150,70,' + (0.2*warm).toFixed(3) + ')'); wg.addColorStop(0.6, 'rgba(255,150,70,0)');
          b.fillStyle = wg; b.fillRect(0, 0, w, h); }
        var gp = grainPattern(b); if(gp){ b.globalAlpha = 0.35; b.fillStyle = gp; b.fillRect(0, 0, w, h); b.globalAlpha = 1; }
      }
      litCount++; litPx += sh.width*sh.height + bd.width*bd.height;
      return (LIT[key] = {sh:sh, body:bd, p:p, w:w, h:h});
    }catch(e){ return null; }
  }

  function drawLit(c, im, cx, cy, w, h, o){
    if(!im) return;
    o = o || {};
    var qw = Math.max(4, Math.round(w/3)*3), qh = Math.max(4, Math.round(qw*h/w));
    var L = litSprite(im, qw, qh, o), lift = o.lift == null ? 6 : o.lift, rot = o.rot || 0, sa = Math.min(.66, (o.shadow == null ? 0.38 : o.shadow)*1.4);
    if(!L){ c.save(); c.translate(cx, cy); if(rot) c.rotate(rot); c.drawImage(im, -w/2, -h/2, w, h); c.restore(); return; }
    var sx = w/L.w, sy = h/L.h;
    c.save();
    if(sa > 0 && lift > 0){
      c.save(); c.globalAlpha *= sa; c.translate(cx + lift*0.45, cy + lift); if(rot) c.rotate(rot); c.scale(sx, sy);
      c.drawImage(L.sh, -L.w/2 - L.p, -L.h/2 - L.p); c.restore();
    }
    c.translate(cx, cy); if(rot) c.rotate(rot); c.scale(sx, sy);
    c.drawImage(L.body, -L.w/2, -L.h/2, L.w, L.h);
    c.restore();
  }
  function grainPattern(c){
    if(c.__clayPat !== undefined) return c.__clayPat;
    var cv = grainCanvas();
    try{ c.__clayPat = cv ? c.createPattern(cv, 'repeat') : null; }catch(e){ c.__clayPat = null; }
    return c.__clayPat;
  }


  function clayShade(c, x, y, w, h, k){
    k = k == null ? 1 : k;
    c.save();
    var g = c.createLinearGradient(x, y, x + w*0.3, y + h);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.36*k) + ')');
    g.addColorStop(0.4, 'rgba(255,255,255,0)');
    g.addColorStop(0.68, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(50,24,0,' + (0.24*k) + ')');
    c.fillStyle = g; c.fill();
    var pat = grainPattern(c);
    if(pat){ c.globalAlpha = Math.min(1, 0.6*k); c.fillStyle = pat; c.fill(); }
    c.restore();
  }


  function clayFlat(c, x, y, w, h, col, k){
    k = k == null ? 1 : k;
    c.save();
    if(col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
    var g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(255,255,255,' + 0.12*k + ')'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,30,20,' + 0.1*k + ')');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    var pat = grainPattern(c);
    if(pat){ c.globalAlpha = 0.6*k; c.fillStyle = pat; c.fillRect(x, y, w, h); }
    c.restore();
  }






  var PILLS = [['pill_cream', [233, 220, 196]], ['pill_orange', [244, 180, 132]], ['pill_mint', [181, 216, 188]], ['pill_coral', [241, 144, 127]], ['pill_yellow', [237, 213, 147]]], PTINT = {};
  setTimeout(function(){ PILLS.forEach(function(p){ uiImg(p[0]); }); uiImg('pill_white'); }, 0);
  function pillFor(col){
    if(PTINT[col]) return PTINT[col];
    var hx = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(col || ''); if(!hx) return null;
    var h6 = hx[1].length === 3 ? hx[1].replace(/./g, '$&$&') : hx[1], n = parseInt(h6, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, best = null, bd = 1e9;
    PILLS.forEach(function(p){ var d = (p[1][0] - r)*(p[1][0] - r) + (p[1][1] - g)*(p[1][1] - g) + (p[1][2] - b)*(p[1][2] - b); if(d < bd){ bd = d; best = p[0]; } });
    if(bd < 700){ var ni = uiImg(best); if(ni) PTINT[col] = ni; return ni; }
    var wi = uiImg('pill_white'); if(!wi) return null;
    var cv = document.createElement('canvas'); cv.width = wi.naturalWidth; cv.height = wi.naturalHeight; var x = cv.getContext('2d');
    x.drawImage(wi, 0, 0);
    try {
      var d = x.getImageData(0, 0, cv.width, cv.height), a = d.data, i, L;
      for(i = 0; i < a.length; i += 4){ if(!a[i + 3]) continue; L = (a[i] + a[i + 1] + a[i + 2])/630; a[i] = Math.min(255, r*L); a[i + 1] = Math.min(255, g*L); a[i + 2] = Math.min(255, b*L); }
      x.putImageData(d, 0, 0);
    } catch(err){ x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(wi, 0, 0); }
    return (PTINT[col] = cv);
  }

  setTimeout(function(){ uiImg('ui_card'); }, 0);
  function clayPlate(c, x, y, w, h, tip){

    var nt = !!(window.Core && window.Core.night), base = nt ? '#5b548f' : '#eadcc4';
    var pill = h <= 54, im = pill ? pillFor(base) : (nt ? (tintArt('ui_card', '#6a629f') || uiImg('ui_card')) : uiImg('ui_card')); if(!im || !(im.naturalWidth || im.width)) return false;
    softRect(c, x + 2, y + 5, w - 4, h, pill ? h/2 : 18, .42);
    if(tip){
      var src = pillFor(base), r = tip.r || 14, d = tip.up ? 1 : -1, y0 = tip.up ? y + h - 4 : y + 4; if(src){
        c.save(); c.beginPath(); c.moveTo(tip.x - r, y0); c.quadraticCurveTo(tip.x - r*.42, y0 + d*r*.40, tip.x - 3, y0 + d*r*1.02); c.quadraticCurveTo(tip.x, y0 + d*r*1.36, tip.x + 3, y0 + d*r*1.02); c.quadraticCurveTo(tip.x + r*.42, y0 + d*r*.40, tip.x + r, y0); c.closePath();
        c.save(); c.clip(); c.drawImage(src, 200, 50, 120, 90, tip.x - r, Math.min(y0, y0 + d*r*1.4), r*2, r*1.4); var g = c.createLinearGradient(tip.x - r*.6, 0, tip.x + r*.6, 0); g.addColorStop(0, 'rgba(255,250,236,.35)'); g.addColorStop(1, 'rgba(120,84,48,.26)'); c.fillStyle = g; c.fillRect(tip.x - r, Math.min(y0, y0 + d*r*1.4), r*2, r*1.4); c.restore(); c.restore(); } }
    if(pill) return clayPill(c, x, y, w, h, base, {lift:0});
    nineSlice(c, im, 0, 0, im.naturalWidth || im.width, im.naturalHeight || im.height, x, y, w, h, 62, 17); return true;
  }
  function clayPill(c, x, y, w, h, col, o){
    var im = pillFor(col); if(!im) return false;
    o = o || {};
    var IW = im.naturalWidth || im.width, IH = im.naturalHeight || im.height, k = h/158, cap = 92, dc = Math.min(cap*k, w/2), lift = o.lift == null ? 3 : o.lift;
    var dy = y - 13*k, dh = IH*k, x0 = x - 13*k;
    c.save();
    if(lift > 0){
      var tm = c.getTransform ? c.getTransform() : {a:1, d:1};
      c.shadowColor = o.shadow || 'rgba(40,24,30,.3)'; c.shadowBlur = lift*3*tm.d; c.shadowOffsetY = lift*tm.d; c.shadowOffsetX = 10000*tm.a;
      c.fillStyle = '#000'; rrect(c, x - 10000 + 1, y + 1, w - 2, h - 2, h/2); c.fill();
      c.shadowColor = 'transparent';
    }
    var mw = Math.max(0, w + 26*k - dc*2);
    c.drawImage(im, 0, 0, cap, IH, x0, dy, dc + 0.5, dh);
    if(mw > 0) c.drawImage(im, cap, 0, IW - cap*2, IH, x0 + dc, dy, mw + 0.5, dh);
    c.drawImage(im, IW - cap, 0, cap, IH, x0 + dc + mw, dy, dc, dh);
    c.restore();
    return true;
  }


  var TINTC = {};
  ['cl_disc', 'cl_pill', 'cl_pin'].forEach(function(n){ setTimeout(function(){ uiImg(n); }, 0); });
  function tintArt(name, hex){
    var key = name + hex; if(TINTC[key]) return TINTC[key];
    var im = uiImg(name), m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if(!im || !m) return null;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    try {
      var d = x.getImageData(0, 0, cv.width, cv.height), a = d.data, i, L;
      for(i = 0; i < a.length; i += 4){ if(!a[i + 3]) continue; L = (a[i]*0.3 + a[i + 1]*0.59 + a[i + 2]*0.11)/232; a[i] = Math.min(255, r*L); a[i + 1] = Math.min(255, g*L); a[i + 2] = Math.min(255, b*L); }
      x.putImageData(d, 0, 0);
    } catch(e){ x.globalCompositeOperation = 'multiply'; x.fillStyle = hex; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); }
    return (TINTC[key] = cv);
  }

  function clayDisc(c, cx, cy, r, hex, o){
    var im = tintArt('cl_disc', hex); if(!im) return false;
    var w = r*2, h = w*im.height/im.width;
    if(!(o && o.noShadow)){ c.save(); softShade(c, cx + r*0.08, cy + h*0.42, r*0.98, r*0.3, .22); c.restore(); }
    c.drawImage(im, cx - w/2, cy - h/2, w, h);
    return true;
  }


  var NUMSET = {'#fff6e2':'c', '#fff6ea':'c', '#d8483c':'r', '#e07a2a':'o'};
  function clayCount(c, x, y, r, txt, hex, ink){
    var s0 = String(txt), set0 = NUMSET[String(hex || '').toLowerCase()], nim = set0 && /^[0-9]$/.test(s0) ? uiImg('num_' + set0 + s0) : null;
    if(nim && nim.naturalWidth){ var R0 = r*1.2; softShade(c, x + r*.06, y + r*.22, r*1.02, r*.92, .30); c.drawImage(nim, x - R0, y - R0, R0*2, R0*2); return; }
    if(set0 === 'r' || set0 === 'o') hex = softHex(hex, 1);
    if(!clayDisc(c, x, y, r*1.12, hex)) clayBall(c, x, y, r, hex);
    c.save(); c.fillStyle = ink || '#fffaf0'; c.font = '400 ' + Math.round(r*1.22) + 'px "Fredoka", "Poppins Text", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(txt), x, y + r*0.05); c.restore();
  }

  function hex6(h){ var m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(h || ''); return m ? '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3] : h; }
  function clayArrow(c, x, y, len, wide, ang, hex, head){
    var name = head ? 'cl_ahead' : 'cl_arrow', im = tintArt(name, hex6(hex)), sh = tintArt(name, '#1e2633'); if(!im) return false;
    c.save(); c.translate(x, y); c.rotate((ang || 0) + Math.PI/2);
    if(sh){ c.save(); c.globalAlpha *= 0.3; c.drawImage(sh, -wide*0.57, -len*0.555, wide*1.14, len*1.11); c.restore();
      c.save(); c.rotate(-((ang || 0) + Math.PI/2)); c.translate(0, Math.max(1, wide*0.07)); c.rotate((ang || 0) + Math.PI/2); c.globalAlpha *= 0.3; c.drawImage(sh, -wide/2, -len/2, wide, len); c.restore(); }
    c.drawImage(im, -wide/2, -len/2, wide, len); c.restore(); return true;
  }

  function clayPill3(c, x, y, w, h, hex, o){
    var im = tintArt('cl_pill', hex); if(!im) return false;
    var IW = im.width, IH = im.height, cap = IH/2, k = h/IH, dc = Math.min(cap*k, w/2), mw = Math.max(0, w - dc*2);
    if(!(o && o.noShadow)){ c.save(); c.fillStyle = 'rgba(40,26,20,.2)'; C_rr(c, x + 2, y + h*0.2, w, h*0.95, h/2); c.fill(); c.restore(); }
    c.drawImage(im, 0, 0, cap, IH, x, y, dc + 0.5, h);
    if(mw > 0) c.drawImage(im, cap, 0, IW - cap*2, IH, x + dc, y, mw + 0.5, h);
    c.drawImage(im, IW - cap, 0, cap, IH, x + dc + mw, y, dc, h);
    return true;
  }

  function clayBar(c, x, y, w, h, f, col){
    if(!clayPill(c, x - 3, y - 3, w + 6, h + 6, '#dccdb6', {lift:2})) claySlab(c, x - 3, y - 3, w + 6, h + 6, h/2 + 3, '#dccdb6', {lift:2});
    clayWell(c, x, y, w, h, h/2, '#b7a58c', {blur:4, depth:2});
    if(f > 0){ var fw = Math.max(h, w*Math.min(1, f));

      var ro0 = uiImg('mt_roll'), ro = ro0 && ro0.naturalWidth && /^#[0-9a-f]{6}$/i.test(col) ? tintArt('mt_roll', col) : null;
      if(ro && ro.width){ var hh = h*1.62, sc = hh/ro.height, cap = Math.min(66*sc, fw/2 + 1), cs = cap/sc, yy = y + h/2 - hh/2 - h*0.05, x0 = x - 1.5, x1 = x + fw + 1.5;
        c.drawImage(ro, 0, 0, cs, ro.height, x0, yy, cap, hh); if(x1 - x0 - 2*cap > 0.5) c.drawImage(ro, 66, 0, ro.width - 132, ro.height, x0 + cap - 0.3, yy, x1 - x0 - 2*cap + 0.6, hh); c.drawImage(ro, ro.width - cs, 0, cs, ro.height, x1 - cap, yy, cap, hh); }
      else if(!clayPill(c, x + 0.5, y + 0.5, fw - 1, h - 1, col, {lift:1})) claySlab(c, x, y, fw, h, h/2, col, {lift:1}); }
  }


  function clayFrame(c, x, y, w, h, r, col, o){
    o = o || {}; var k = o.w || 5.5; c.save(); c.lineJoin = 'round'; if(o.alpha != null) c.globalAlpha *= o.alpha;
    c.strokeStyle = 'rgba(30,18,24,.32)'; c.lineWidth = k*1.22; rrect(c, x, y + k*0.3, w, h, r); c.stroke();
    c.strokeStyle = col; c.lineWidth = k; rrect(c, x, y, w, h, r); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(0.8, k*0.32); rrect(c, x - k*0.14, y - k*0.22, w, h, r); c.stroke(); c.restore();
  }



  setTimeout(function(){ uiImg('mt_roll'); }, 0);
  function rollAlong(c, P, col, w, caps){
    var base = uiImg('mt_roll'); if(!base || !base.naturalWidth || !/^#[0-9a-f]{6}$/i.test(col || '')) return false;
    var im = tintArt('mt_roll', col); if(!im || !im.width) return false;
    var RH = im.height, sc = w/(RH*0.865), hh = RH*sc, u0 = 66, U = im.width - u0*2, uu = 0, i, j, first = null, last = null;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(30,18,24,.24)'; c.lineWidth = w*0.86; c.beginPath();
    P.forEach(function(p, n){ if(n) c.lineTo(p[0], p[1] + w*0.34); else c.moveTo(p[0], p[1] + w*0.34); }); c.stroke();
    for(i = 1; i < P.length; i++){
      var ax = P[i - 1][0], ay = P[i - 1][1], bx = P[i][0], by = P[i][1], L = Math.sqrt((bx - ax)*(bx - ax) + (by - ay)*(by - ay)); if(L < 0.05) continue;
      var ang = Math.atan2(by - ay, bx - ax), parts = Math.max(1, Math.ceil(L/(w*2.4))), len = L/parts, k = len/sc, up = Math.cos(ang) < 0;
      for(j = 0; j < parts; j++){
        var t = (j + 0.5)/parts; if(uu + k > U) uu = 0;
        c.save(); c.translate(ax + (bx - ax)*t, ay + (by - ay)*t); c.rotate(ang); if(up) c.scale(1, -1); c.drawImage(im, u0 + uu, 0, Math.max(1, k), RH, -len/2 - 0.6, -hh/2, len + 1.2, hh); c.restore(); uu += k;
      }
      if(!first) first = {x:ax, y:ay, a:ang}; last = {x:bx, y:by, a:ang};
    }
    if(caps !== false && first){ var el = u0*sc; [[first, -1, 0], [last, 1, im.width - u0]].forEach(function(e){ var p = e[0]; c.save(); c.translate(p.x, p.y); c.rotate(p.a); if(Math.cos(p.a) < 0) c.scale(1, -1); c.drawImage(im, e[2], 0, u0, RH, e[1] < 0 ? -el + 0.5 : -0.5, -hh/2, el, hh); c.restore(); }); }
    c.restore(); return true;
  }
  function plateInk(){ return window.Core && window.Core.night ? '#f0eafc' : '#4a3428'; }




  var ROPES = {}, ROPEN = 0;
  function ropeNoise(x, y){ function h(i, j){ var v = Math.sin(i*127.1 + j*311.7)*43758.5453; return v - Math.floor(v); } var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u*u*(3 - 2*u); v = v*v*(3 - 2*v); return (h(i, j)*(1 - u) + h(i + 1, j)*u)*(1 - v) + (h(i, j + 1)*(1 - u) + h(i + 1, j + 1)*u)*v - 0.5; }
  function ropeArt(w, h, r, col, lw, ball, turn){

    var z = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), key = [Math.round(w), Math.round(h), Math.round(r), col, lw.toFixed(1), ball ? 1 : 0, (turn || 0).toFixed(2)].join(), TC = Math.cos(turn || 0), TS = Math.sin(turn || 0), LX = -0.42*TC - 0.62*TS, LY = 0.42*TS - 0.62*TC, SX = lw*(0.10*TC + 0.34*TS), SY = lw*(-0.10*TS + 0.34*TC); if(ROPES[key]) return ROPES[key];
    if(ROPEN > 90){ ROPES = {}; ROPEN = 0; }
    var pad = lw*1.25, W = Math.ceil((w + pad*2)*z), H = Math.ceil((h + pad*2)*z), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var o = cv.getContext('2d'), I = o.createImageData(W, H), d = I.data, n = parseInt(col.slice(1), 16), cr = n >> 16, cg = n >> 8 & 255, cb = n & 255, R0 = lw/2, hx = w/2, hy = h/2, rr = Math.min(r, hx, hy), X, Y;
    function dist(px, py, out){ if(ball){ var q = Math.sqrt(px*px + py*py) || 1e-6; out[0] = q; out[1] = px/q; out[2] = py/q; return; }
      var ax = Math.abs(px) - hx + rr, ay = Math.abs(py) - hy + rr, mx = Math.max(ax, 0), my = Math.max(ay, 0), L = Math.sqrt(mx*mx + my*my), sx = px < 0 ? -1 : 1, sy = py < 0 ? -1 : 1;
      out[0] = L + Math.min(Math.max(ax, ay), 0) - rr; if(L > 1e-6){ out[1] = sx*mx/L; out[2] = sy*my/L; } else if(ax > ay){ out[1] = sx; out[2] = 0; } else { out[1] = 0; out[2] = sy; } }
    var q = [0, 0, 0], s2 = [0, 0, 0];
    for(Y = 0; Y < H; Y++) for(X = 0; X < W; X++){
      var px = (X + 0.5)/z - pad - hx, py = (Y + 0.5)/z - pad - hy, k = (Y*W + X)*4; dist(px, py, q); if(q[0] > lw*1.3 || q[0] < -lw*1.3) continue;
      var e = ropeNoise(px*0.16 + 9, py*0.16 + 5), t = q[0]/(R0*(1 + e*0.10)), a = Math.max(0, Math.min(1, (1 - Math.abs(t))*R0*z + 0.5)), sh = 0;
      dist(px - SX, py - SY, s2); var u = Math.abs(s2[0])/(lw*0.72); if(u < 1) sh = 0.30*(1 - u)*(1 - u)*(1 + 2*u);
      if(a > 0){
        var tc = Math.max(-0.985, Math.min(0.985, t)), nz = Math.sqrt(1 - tc*tc), g1 = ropeNoise(px*0.22 + 40, py*0.22), g2 = ropeNoise(px*0.7, py*0.7 + 70), nx = q[1]*tc + g1*0.34 + g2*0.12, ny = q[2]*tc + g2*0.10 + g1*0.20;
        var l = (LX*nx + LY*ny + 0.66*nz)/Math.sqrt(nx*nx + ny*ny + nz*nz), v = 0.80 + 0.31*Math.max(0, l) + 0.05*g2; v = Math.max(0.64, Math.min(1.10, v));
        var w1 = v > 1 ? (v - 1)*2.2 : 0, m = Math.min(1, v), A = a + sh*(1 - a);
        d[k] = ((cr*m + (255 - cr*m)*w1)*a + 44*sh*(1 - a))/A; d[k + 1] = ((cg*m + (255 - cg*m)*w1)*a + 26*sh*(1 - a))/A; d[k + 2] = ((cb*m + (255 - cb*m)*w1)*a + 28*sh*(1 - a))/A; d[k + 3] = A*255;
      } else if(sh > 0){ d[k] = 44; d[k + 1] = 26; d[k + 2] = 28; d[k + 3] = sh*255; }
    }
    o.putImageData(I, 0, 0); ROPEN++; return (ROPES[key] = {cv:cv, pad:pad, w:w + pad*2, h:h + pad*2});
  }

  function clayRope(c, x, y, w, h, r, col, lw, k){
    var A = ropeArt(Math.round(w), Math.round(h), Math.round(r), col, lw); k = k || 1; c.save(); c.translate(x + w/2, y + h/2); c.scale(k*w/Math.round(w), k*h/Math.round(h)); c.drawImage(A.cv, -A.w/2, -A.h/2, A.w, A.h); c.restore();
  }
  function clayArc(c, x, y, r, a0, a1, col, w){
    if(w >= 3 && r > w*0.8 && /^#[0-9a-f]{6}$/i.test(col || '')){
      var R1 = Math.max(4, Math.round(r/3)*3), A = ropeArt(R1*2, R1*2, R1, col, w), kk = r/R1, sp = a1 - a0; c.save(); c.translate(x, y);
      if(Math.abs(sp) > 6.2){ c.scale(kk, kk); c.drawImage(A.cv, -A.w/2, -A.h/2, A.w, A.h); c.restore(); return; }
      var B = ropeArt(0, 0, 0, col, w, true); [a0, a1].forEach(function(an){ c.drawImage(B.cv, Math.cos(an)*r - B.w/2, Math.sin(an)*r - B.h/2, B.w, B.h); });
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r + w*2, a0, a1, sp < 0); c.closePath(); c.clip(); c.scale(kk, kk); c.drawImage(A.cv, -A.w/2, -A.h/2, A.w, A.h); c.restore(); return;
    }
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + w*0.3, r, a0, a1); c.strokeStyle = 'rgba(30,18,24,.3)'; c.lineWidth = w*1.2; c.stroke();
    c.beginPath(); c.arc(x, y, r, a0, a1); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.beginPath(); c.arc(x - w*0.12, y - w*0.2, r, a0, a1); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(0.8, w*0.3); c.stroke(); c.restore();
  }

  function clayPip(c, x, y, w, h, on, col){
    if(on){ if(!clayPill(c, x, y, w, h, col, {lift:2})) claySlab(c, x, y, w, h, h/2, col, {lift:2}); clayLine(c, [[x + w*0.32, y + h*0.5], [x + w*0.46, y + h*0.72], [x + w*0.7, y + h*0.28]], '#ffffff', 2.6); }
    else { if(!clayPill(c, x, y, w, h, '#dccdb6', {lift:1})) claySlab(c, x, y, w, h, h/2, '#dccdb6', {lift:1}); clayWell(c, x + 2, y + 2, w - 4, h - 4, h/2 - 2, '#b7a58c', {blur:3, depth:1.5}); }
  }

  function clayCard(c, x, y, w, h, o){
    o = o || {}; var im = uiImg(o.rim ? 'card_white' : 'tile_on');
    if(!im){ claySlab(c, x, y, w, h, 16, '#f6efe4', {lift:3}); return; }
    var lift = o.lift == null ? 4 : o.lift; if(lift){ softRect(c, x + 1, y + lift*1.3, w - 2, h, 15, .24); }
    nineSlice(c, im, 0, 0, im.width, im.height, x - 2, y - 2, w + 4, h + 4, o.rim ? 34 : 27, o.d || (o.rim ? 17 : 14));
  }

  var TRAYS1 = {};
  function clayTray(c, id, x, y, w, h, holes){
    var k = Math.min(3, window.devicePixelRatio || 1), key = [w|0, h|0, holes.length, k, uiImg('card_white') ? 1 : 0].join(), t = TRAYS1[id];
    if(!t || t.key !== key){
      var cv = document.createElement('canvas'); cv.width = Math.ceil((w + 20)*k); cv.height = Math.ceil((h + 24)*k); var g = cv.getContext('2d'); g.scale(k, k); g.translate(10 - x, 8 - y);
      clayCard(g, x, y, w, h, {rim:1}); holes.forEach(function(q){ clayWell(g, q[0], q[1], q[2], q[3], 11, '#e9dfd0', {blur:5, depth:2}); });
      t = TRAYS1[id] = {key:key, cv:cv};
    }
    c.drawImage(t.cv, x - 10, y - 8, w + 20, h + 24);
  }
  function clayStar(c, x, y, r, on){
    var im = on ? uiImg('icon_star') : tintArt('icon_star', '#cfc6bd'); if(!im) return false; var w = r*2.3, h = w*im.height/im.width; c.drawImage(im, x - w/2, y - h/2, w, h); return true;
  }
  function C_rr(c, x, y, w, h, r){ rrect(c, x, y, w, h, r); }
  function claySlab(c, x, y, w, h, r, col, o){
    o = o || {};
    if(o.pill && clayPill(c, x, y, w, h, col, o)) return;
    var lift = o.lift == null ? 4 : o.lift;
    c.save();
    if(lift > 0){ c.shadowColor = o.shadow || 'rgba(40,24,30,.3)'; c.shadowBlur = lift*3; c.shadowOffsetY = lift; }
    c.fillStyle = col; rrect(c, x, y, w, h, r); c.fill();
    c.restore();
    rrect(c, x, y, w, h, r); clayShade(c, x, y, w, h, o.k == null ? 0.6 : o.k);
    c.save(); rrect(c, x, y, w, h, r); c.clip();
    var lw = Math.max(2, Math.min(r, 10)*0.45);
    c.lineWidth = lw*2; c.strokeStyle = 'rgba(255,255,255,' + (o.rim == null ? 0.22 : o.rim) + ')';
    rrect(c, x, y + lw*0.9, w, h + lw*4, r); c.stroke();
    c.strokeStyle = 'rgba(50,26,20,' + (o.rim == null ? 0.16 : o.rim*0.5) + ')';
    rrect(c, x, y - lw*4, w, h + lw*3.1, r); c.stroke();
    c.restore();
  }

  function clayWell(c, x, y, w, h, r, col, o){
    o = o || {};
    c.save();
    rrect(c, x, y, w, h, r); if(col){ c.fillStyle = col; c.fill(); }
    c.clip();
    var pat = grainPattern(c);
    if(pat){ c.globalAlpha = 0.5; c.fillStyle = pat; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
    c.shadowColor = o.shadow || 'rgba(30,18,24,.5)'; c.shadowBlur = o.blur || 12; c.shadowOffsetY = o.depth == null ? 5 : o.depth;
    c.lineWidth = 24; c.strokeStyle = '#000';
    rrect(c, x - 12, y - 12, w + 24, h + 24, r + 12); c.stroke();
    c.restore();
  }



  function ropeLine(c, pts, col, w){
    if(!/^#[0-9a-f]{6}$/i.test(col || '') || pts.length < 2) return false;
    var a = pts[0], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx*dx + dy*dy), i; if(L < 1) return false;
    for(i = 1; i < pts.length - 1; i++) if(Math.abs((pts[i][0] - a[0])*dy - (pts[i][1] - a[1])*dx)/L > 0.8) return false;
    var an = Math.round(Math.atan2(dy, dx)/0.1309)*0.1309, F = 360, A = ropeArt(F, 0, 0, col, w, false, an), zz = A.cv.width/A.w, cap = A.pad + w, x = 0;
    c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx));
    function cut(u0, u1, at){ var o1 = u1 < A.w - 1 ? 0.6 : 0; c.drawImage(A.cv, u0*zz, 0, (u1 - u0 + o1)*zz, A.cv.height, at, -A.h/2, u1 - u0 + o1, A.h); }
    if(L <= F){ cut(0, A.pad + L/2, -A.pad); cut(A.w - A.pad - L/2, A.w, L/2); }
    else { cut(0, cap, -A.pad); x = w; while(x < L - w){ var st = Math.min(F - w*2, L - w - x); cut(cap, cap + st, x); x += st; } cut(A.w - cap, A.w, L - w); }
    c.restore(); return true;
  }
  function clayLine(c, pts, col, w, dash){
    if(!dash && w >= 5 && ropeLine(c, pts, col, w)) return;
    if(!dash && w >= 6 && rollAlong(c, pts, col, w)) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if(dash) c.setLineDash([Math.max(0.1, dash[0] - w), dash[1] + w]);
    function path(dy){ c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1] + dy); else c.moveTo(p[0], p[1] + dy); }); }
    path(w*0.42); c.strokeStyle = 'rgba(30,18,24,.3)'; c.lineWidth = w; c.stroke();
    path(0); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    path(-w*0.2); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(0.8, w*0.32); c.stroke();
    c.restore();
  }

  function clayRim(c, x, y, w, h, r, col, lw){
    c.save(); c.lineJoin = 'round';
    rrect(c, x, y + lw*0.45, w, h, r); c.strokeStyle = 'rgba(30,18,24,.28)'; c.lineWidth = lw; c.stroke();
    rrect(c, x, y, w, h, r); c.strokeStyle = col; c.lineWidth = lw; c.stroke();
    rrect(c, x, y - lw*0.2, w, h, r); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(0.8, lw*0.3); c.stroke();
    c.restore();
  }



  var PUFF = {};
  function puffArt(grey){
    var k = grey ? 'g' : 'w'; if(PUFF[k]) return PUFF[k];
    var cv = document.createElement('canvas'); cv.width = cv.height = 128; var c = cv.getContext('2d'), i, seed = 7;
    function rnd(){ seed = (seed*16807) % 2147483647; return seed/2147483647; }
    var col = grey ? '128,124,120' : '255,255,255';
    for(i = 0; i < 18; i++){
      var a = rnd()*6.283, d = Math.pow(rnd(), 0.8)*28, x = 64 + Math.cos(a)*d, y = 64 + Math.sin(a)*d*0.85, r = 14 + rnd()*20;
      var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + (0.26 + rnd()*0.18).toFixed(2) + ')');
      g.addColorStop(0.55, 'rgba(' + col + ',' + (0.12 + rnd()*0.08).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    }
    return (PUFF[k] = cv);
  }
  function smoke(c, x, y, r, alpha, rot, grey){
    if(!(alpha > 0.005) || r <= 0.5) return;
    var im = puffArt(grey);
    c.save(); c.globalAlpha *= Math.min(1, alpha); c.translate(x, y); if(rot) c.rotate(rot);
    c.drawImage(im, -r, -r, r*2, r*2); c.restore();
  }



  var FXK = {confetti:['fx_cf1', 'fx_cf2', 'fx_cf3', 'fx_cf4', 'fx_cf5', 'fx_cf6', 'fx_dot1', 'fx_dot2', 'fx_dot3', 'fx_dot4', 'fx_st1'],
             stars:['fx_st1', 'fx_st2', 'fx_sp1', 'fx_sp2', 'fx_st3', 'fx_sp1'], hearts:['fx_ht1', 'fx_ht2', 'fx_sp1', 'fx_st2'],
             mix:['fx_st1', 'fx_sp1', 'fx_sp2', 'fx_dot1', 'fx_dot3', 'fx_cf2', 'fx_cf4', 'fx_st2']}, FXP = [], FXW = [], FXD = [];
  setTimeout(function(){ ['fx_bravo', 'fx_super', 'fx_wow', 'fx_yum', 'fx_ht1', 'fx_ht2', 'fx_st2', 'fx_st3', 'fx_dot2', 'fx_dot4'].concat(FXK.confetti).forEach(function(n){ uiImg(n); }); }, 400);



  var PRS = {k:null, on:false, t:0};
  function pressOn(k){ PRS.k = k; PRS.on = true; PRS.t = performance.now(); }
  function pressOff(){ if(PRS.on){ PRS.on = false; PRS.t = Math.max(performance.now(), PRS.t + 50); } }
  function pressK(k){
    if(PRS.k == null || PRS.k !== k) return 1; var u = performance.now() - PRS.t; if(u < 0) return .93; if(PRS.on) return 1 - .07*Math.min(1, .35 + u/50);
    u /= 1000; if(u > .34){ PRS.k = null; return 1; } return 1 - .07*Math.cos(u*26)*Math.exp(-u*11);
  }
  function fxCalm(){ return !!(save && save.calm); }
  var FX = {
    burst:function(x, y, n, kind, o){
      if(fxCalm()) return; o = o || {};
      var list = FXK[kind || 'mix'] || FXK.mix, sz = o.size || 18, sp = o.speed || 1;
      for(var i = 0; i < (n || 8); i++){
        var a = -Math.PI/2 + (Math.random() - 0.5)*(o.spread || 2.6), v = (170 + Math.random()*230)*sp;
        FXP.push({im:list[(Math.random()*list.length) | 0], x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, r:Math.random()*6.28, vr:(Math.random() - 0.5)*9,
                  s:sz*(0.7 + Math.random()*0.6), t:0, T:0.75 + Math.random()*0.5, g:o.gravity == null ? 720 : o.gravity});
      }
      if(FXP.length > 220) FXP.splice(0, FXP.length - 220);
    },
    rain:function(W, n){
      if(fxCalm()) return;
      for(var i = 0; i < (n || 40); i++) FXP.push({im:FXK.confetti[(Math.random()*FXK.confetti.length) | 0], x:Math.random()*W, y:-20 - Math.random()*260, vx:(Math.random() - 0.5)*60,
        vy:90 + Math.random()*120, r:Math.random()*6.28, vr:(Math.random() - 0.5)*6, s:15 + Math.random()*9, t:0, T:2.6 + Math.random()*1.2, g:60, sway:Math.random()*6.28});
    },
    praise:function(word, x, y, o){
      if(fxCalm()) return; o = o || {};
      FXW = [{im:'fx_' + word, x:x, y:y, t:0, T:o.T || 1.0, w:o.w || 200}];
    },

    dent:function(x, y){ if(!fxCalm()) FXD = [{x:x, y:y, t:0}]; },
    clear:function(){ FXP.length = 0; FXW.length = 0; FXD.length = 0; },
    busy:function(){ return FXP.length + FXW.length + FXD.length > 0; },
    update:function(dt){
      if(FXD.length && (FXD[0].t += dt) > .32) FXD.length = 0;
      for(var i = FXP.length - 1; i >= 0; i--){
        var p = FXP[i]; p.t += dt; if(p.t >= p.T){ FXP.splice(i, 1); continue; }
        p.vy += p.g*dt; p.vx *= Math.pow(0.35, dt); if(p.sway != null){ p.sway += dt*3; p.x += Math.sin(p.sway)*30*dt; }
        p.x += p.vx*dt; p.y += p.vy*dt; p.r += p.vr*dt;
      }
      for(var j = FXW.length - 1; j >= 0; j--){ FXW[j].t += dt; if(FXW[j].t >= FXW[j].T) FXW.splice(j, 1); }
    },
    draw:function(c){
      if(!FXP.length && !FXW.length && !FXD.length) return;
      FXD.forEach(function(d){ var u = d.t/.32, r = 13 + 15*u*(2 - u); c.save(); c.globalAlpha = .55*(1 - u); c.lineWidth = 4*(1 - u) + 1.5; c.strokeStyle = '#fff7e6'; c.beginPath(); c.arc(d.x, d.y, r, 0, 6.283); c.stroke(); c.restore(); });
      FXP.forEach(function(p){
        var im = uiImg(p.im); if(!im) return;
        var u = p.t/p.T, a = u < 0.7 ? 1 : 1 - (u - 0.7)/0.3, k = p.s/Math.max(im.width, im.height), pop = u < 0.12 ? 0.5 + u/0.12*0.5 : 1;
        c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.r); c.scale(pop, pop);
        c.drawImage(im, -im.width*k/2, -im.height*k/2, im.width*k, im.height*k); c.restore();
      });
      FXW.forEach(function(w){
        var im = uiImg(w.im); if(!im) return;
        var u = w.t/w.T, sc = u < 0.14 ? (u/0.14)*1.18 : u < 0.26 ? 1.18 - (u - 0.14)/0.12*0.18 : 1, a = u < 0.72 ? 1 : 1 - (u - 0.72)/0.28, rise = u < 0.72 ? 0 : (u - 0.72)/0.28*36;
        var ww = w.w, hh = ww*im.height/im.width, wob = Math.sin(w.t*9)*0.04*(1 - Math.min(1, u*2));
        c.save(); c.globalAlpha = a; c.translate(w.x, w.y - rise); c.rotate(wob); c.scale(sc, sc*(u < 0.14 ? 0.9 + u/0.14*0.1 : 1));
        c.shadowColor = 'rgba(60,40,60,.28)'; c.shadowBlur = 10; c.shadowOffsetY = 5;
        c.drawImage(im, -ww/2, -hh/2, ww, hh); c.restore();
      });
    }
  };
  function clayBall(c, x, y, r, fill, deep){
    softShade(c, x + r*0.12, y + r*0.2, r*1.02, r*0.96, .22);
    if(deep){ c.fillStyle = deep; c.beginPath(); c.arc(x, y + r*0.08, r, 0, Math.PI*2); c.fill(); }
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill();
    c.save();
    var g = c.createRadialGradient(x - r*0.38, y - r*0.42, r*0.05, x - r*0.1, y - r*0.1, r*1.15);
    g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(0.45, 'rgba(255,255,255,.08)');
    g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.28)');
    c.fillStyle = g; c.fill();
    var pat = grainPattern(c); if(pat){ c.globalAlpha = 0.6; c.fillStyle = pat; c.fill(); }
    c.restore();
  }

  (function clayInit(){
    try{
      var cv = grainCanvas(); if(!cv) return;
      document.documentElement.style.setProperty('--grain', 'url(' + cv.toDataURL('image/png') + ')');
    }catch(e){}
  })();

  function claySnake(c, col, w){
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.translate(w*0.08, w*0.16); c.strokeStyle = 'rgba(20,14,10,.2)'; c.lineWidth = w*1.02; c.stroke();
    c.restore();
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.translate(-w*0.12, -w*0.16); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = w*0.3; c.stroke();
    c.restore();
  }
  function fitText(c,text,x,y,maxW,stroke){
    var w = c.measureText(text).width;
    if(w <= maxW && !stroke){ c.fillText(text,x,y); return; }
    c.save(); c.translate(x,y); if(w > maxW) c.scale(maxW/w,1);
    if(stroke) c.strokeText(text,0,0);
    c.fillText(text,0,0); c.restore();
  }
  function shapePath(c,kind,x,y,r){
    if(kind === 'circle'){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); return; }
    if(kind === 'square'){ c.beginPath(); c.rect(x-r*.82,y-r*.82,r*1.64,r*1.64); return; }
    if(kind === 'tri'){ poly(c,[[x,y-r],[x+r*.98,y+r*.78],[x-r*.98,y+r*.78]]); return; }
    if(kind === 'diamond'){ poly(c,[[x,y-r*1.1],[x+r,y],[x,y+r*1.1],[x-r,y]]); return; }
    if(kind === 'star'){ var p=[],i,a,rr; for(i=0;i<10;i++){ a=-Math.PI/2+i*Math.PI/5; rr=i%2?r*.46:r*1.1; p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]); } poly(c,p); return; }
    if(kind === 'hex'){ var q=[],j; for(j=0;j<6;j++){ var b=j*Math.PI/3; q.push([x+Math.cos(b)*r,y+Math.sin(b)*r]); } poly(c,q); return; }
    if(kind === 'ring'){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.moveTo(x+r*.48,y); c.arc(x,y,r*.48,0,Math.PI*2,true); return; }
    if(kind === 'octagon'){ var o=[],m; for(m=0;m<8;m++){ var e=Math.PI/8+m*Math.PI/4; o.push([x+Math.cos(e)*r,y+Math.sin(e)*r]); } poly(c,o); return; }
    var w = r*.36, base = [[-w,-r],[w,-r],[w,-w],[r,-w],[r,w],[w,w],[w,r],[-w,r],[-w,w],[-r,w],[-r,-w],[-w,-w]];
    var ang = kind === 'x' ? Math.PI/4 : 0, ca = Math.cos(ang), sa = Math.sin(ang);
    poly(c, base.map(function(pt){ return [x + pt[0]*ca - pt[1]*sa, y + pt[0]*sa + pt[1]*ca]; }));
  }
  function symbolMark(c,kind,x,y,r){
    shapePath(c,kind,x,y,r);
    c.fillStyle = '#fff'; c.fill('evenodd');
    c.lineWidth = Math.max(1, r*.28); c.strokeStyle = 'rgba(18,26,40,.85)'; c.stroke();
  }


  function drawCone(c,x,y,size,shake){
    var ox = shake > 0 ? Math.sin(performance.now()/12)*2.2*(shake/0.3) : 0;
    x += ox; var b = size*.62;
    softShade(c, x+2, y+b*.42, b*.6, b*.2, .28);
    c.fillStyle = '#cf4f0c'; rrect(c, x-b*.5, y+b*.2, b, b*.24, 3); c.fill();
    var top = y-b*.58, bot = y+b*.26, hwTop = b*.08, hwBot = b*.37;
    var hw = function(yy){ return hwTop + (hwBot-hwTop)*(yy-top)/(bot-top); };
    c.fillStyle = '#ff6b1a'; poly(c,[[x-hwBot,bot],[x-hwTop,top],[x+hwTop,top],[x+hwBot,bot]]); c.fill();
    var s1 = y-b*.24, s2 = y-b*.06;
    c.fillStyle = '#fff'; poly(c,[[x-hw(s1),s1],[x+hw(s1),s1],[x+hw(s2),s2],[x-hw(s2),s2]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; poly(c,[[x-hwTop*.4,top+1],[x-hwBot*.55,bot],[x-hwBot*.25,bot],[x+hwTop*.2,top+1]]); c.fill();
    poly(c,[[x-hwBot,bot],[x-hwTop,top],[x+hwTop,top],[x+hwBot,bot]]); clayShade(c, x-hwBot, top, hwBot*2, bot-top, .8);
  }


  var UI_IMG = {}, UI_LISTEN = [];
  function onUiImg(f){ UI_LISTEN.push(f); }
  function uiImg(name){
    var e = UI_IMG[name];
    if(!e){
      e = UI_IMG[name] = {img:null, bad:false};
      try { var im = new Image(), tries = 0; im.onload = function(){ e.img = im; e.bad = false; UI_LISTEN.forEach(function(f){ try { f(name); } catch(err){} }); };
        im.onerror = function(){ e.bad = true; if(++tries < 4) setTimeout(function(){ im.src = 'assets/ui/' + name + '.webp?r=' + tries; }, 700*tries); };
        im.src = 'assets/ui/' + name + '.webp'; }
      catch(err){ e.bad = true; }
    }
    e.g = uiGen; if(!e.img && !e.bad && name.slice(0, 3) !== 'fx_') uiImg.miss++; 
    return e.img;
  }
  uiImg.miss = 0;


  var uiGen = 0; uiImg.round = function(){ uiGen++; for(var n in UI_IMG){ var e = UI_IMG[n]; if(e.img && (e.g || 0) < uiGen - 2 && e.img.naturalWidth*e.img.naturalHeight > 300000) delete UI_IMG[n]; } };
  uiImg.held = function(){ var s = 0; for(var n in UI_IMG){ var i = UI_IMG[n].img; if(i) s += i.naturalWidth*i.naturalHeight*4; } return Math.round(s/1e6); };





  ['folk_clay', 'bc_plaque', 'bc_sign', 'bc_lock', 'bc_cone', 'bc_snow'].forEach(function(n){ uiImg(n); });
  var FOLK_BOX = [[4, 4, 65, 120], [73, 4, 63, 120], [140, 4, 66, 120], [210, 4, 62, 120], [276, 4, 65, 120],
                  [345, 4, 68, 120], [417, 4, 65, 120], [486, 4, 70, 120]], FOLK_DY = 124, FOLK_TINT = {};
  function folkSprite(pi, ci){
    var key = pi + ':' + ci;
    if(FOLK_TINT[key]) return FOLK_TINT[key];
    var im = uiImg('folk_clay'); if(!im) return null;
    var b = FOLK_BOX[pi], cv = document.createElement('canvas'); cv.width = b[2]; cv.height = b[3];
    var x = cv.getContext('2d');
    x.drawImage(im, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = COLORS[ci].c; x.fillRect(0, 0, b[2], b[3]);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]);
    x.globalCompositeOperation = 'source-over'; x.drawImage(im, b[0], b[1] + FOLK_DY, b[2], b[3], 0, 0, b[2], b[3]);
    return (FOLK_TINT[key] = cv);
  }


  var GREYF = {};
  function drawCommuter(c,x,y,ci,skin,s,pid){
    var col = COLORS[ci] || COLORS[0], hid = ci < 0; if(hid) ci = 0;
    var pi = pid != null ? ((pid % 8) + 8) % 8 : (Math.max(0, SKINS.indexOf(skin))*3 + ci) % 8;
    var sp = folkSprite(pi, ci);
    if(hid && sp){ if(!GREYF[pi]){ var gv = document.createElement('canvas'); gv.width = sp.width; gv.height = sp.height; var gx = gv.getContext('2d'); gx.drawImage(sp, 0, 0); gx.globalCompositeOperation = 'saturation'; gx.fillStyle = '#808080'; gx.fillRect(0, 0, gv.width, gv.height); gx.globalCompositeOperation = 'destination-in'; gx.drawImage(sp, 0, 0); GREYF[pi] = gv; } sp = GREYF[pi]; }
    if(sp){
      var hh = 31, ww = hh*sp.width/sp.height;
      c.save(); c.translate(x,y); c.scale(s,s);
      softShade(c, 0.6, 0, ww*0.36, 2.2, .2);
      c.drawImage(sp, -ww/2, -hh + 0.8, ww, hh);
      if(save.symbols && !hid) symbolMark(c, col.shape, 0, -10.5, 3.1);
      c.restore();
      return;
    }
    c.save(); c.translate(x,y); c.scale(s,s);
    softShade(c, 0, 0, 6.2, 2.2, .22);
    c.fillStyle = '#2b3342'; c.fillRect(-3.8,-6.5,3,6.3); c.fillRect(.8,-6.5,3,6.3);
    rrect(c,-5.8,-17,11.6,11.5,3.6); c.fillStyle = col.c; c.fill(); c.lineWidth = 1; c.strokeStyle = col.d; c.stroke();
    c.beginPath(); c.arc(0,-21,4.7,0,Math.PI*2); c.fillStyle = skin; c.fill();
    c.beginPath(); c.arc(0,-22,5,Math.PI,0); c.closePath(); c.fillStyle = col.c; c.fill(); c.strokeStyle = col.d; c.stroke();
    c.fillStyle = col.d; c.fillRect(-5.3,-22.8,10.6,2.4);
    c.beginPath(); c.arc(0,-27.6,2.1,0,Math.PI*2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .8; c.strokeStyle = col.d; c.stroke();
    if(save.symbols) symbolMark(c, col.shape, 0, -11.3, 3.1);
    c.restore();
  }





  var BFR = {winter:{i:[11, 14, 11, 13], r:41.2}, spring:{i:[7, 6, 6, 7], r:41.5}, summer:{i:[1, 2, 2, 2], r:42.5}, fall:{i:[1, 2, 2, 2], r:42.8}}, BFC = {};
  function boardFrame(c, x, y, w, h, t, o){
    var sid = BFR[seasonId()] ? seasonId() : 'summer', F = BFR[sid], im = uiImg('bf_' + sid); if(!im || !im.naturalWidth) return false;
    var k = (t || 16)/F.r, cs = 243, d = cs*k; if(d*2 > Math.min(w, h) - 4){ d = (Math.min(w, h) - 4)/2; k = d/cs; }
    var x0 = x - F.i[0]*k, y0 = y - F.i[1]*k, W = w + (F.i[0] + F.i[2])*k, H = h + (F.i[1] + F.i[3])*k, z = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), key = sid + Math.round(W) + 'x' + Math.round(H) + 'x' + Math.round(d) + 'x' + z, cv = BFC[key];
    if(!cv){ if(Object.keys(BFC).length > 6) BFC = {}; cv = BFC[key] = document.createElement('canvas'); cv.width = Math.ceil(W*z); cv.height = Math.ceil(H*z); var g = cv.getContext('2d'); g.scale(z, z); nineSlice(g, im, 0, 0, 900, 900, 0, 0, W, H, cs, d); }
    c.save(); if(!(o && o.flat)){ c.shadowColor = 'rgba(46,26,12,.42)'; c.shadowBlur = 6; c.shadowOffsetX = 1; c.shadowOffsetY = 3; } c.drawImage(cv, x0, y0, W, H); c.restore(); return true; }
  function nineSlice(c, im, sx, sy, sw, sh, x, y, w, h, k, d){
    var xs = [sx, sx + k, sx + sw - k, sx + sw], ys = [sy, sy + k, sy + sh - k, sy + sh];
    var xd = [x, x + d, x + w - d, x + w], yd = [y, y + d, y + h - d, y + h];
    for(var j = 0; j < 3; j++) for(var i = 0; i < 3; i++){
      if(xd[i + 1] - xd[i] <= 0 || yd[j + 1] - yd[j] <= 0) continue;
      c.drawImage(im, xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j], xd[i] - 0.25, yd[j] - 0.25, xd[i + 1] - xd[i] + 0.5, yd[j + 1] - yd[j] + 0.5);
    }
  }
  function drawArrow(c,cx,cy,L,h,fill,edge){
    var hw = h/2, sh = h*.22; L = Math.max(L, h*1.05);
    if(clayArrow(c, cx, cy, L*0.8, h*0.88, 0, fill || '#ffffff')) return;
    var tip = cx+L/2, neck = tip-hw, tail = cx-L/2;
    poly(c,[[tip,cy],[neck,cy-hw],[neck,cy-sh],[tail,cy-sh],[tail,cy+sh],[neck,cy+sh],[neck,cy+hw]]);
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = edge || 'rgba(18,28,44,.42)'; c.stroke();
    c.fillStyle = fill || '#fff'; c.fill();
  }


  var SIGNS = [
    {id:'arret',  name:{en:'Stop',        fr:'Arrêt'}},
    {id:'detour', name:{en:'Detour',      fr:'Détour'}},
    {id:'park',   name:{en:'Parking',     fr:'Stationnement'}},
    {id:'nopark', name:{en:'No parking',  fr:'Interdit'}},
    {id:'speed',  name:{en:'Speed 30',    fr:'Vitesse 30'}},
    {id:'oneway', name:{en:'One way',     fr:'Sens unique'}},
    {id:'cross',  name:{en:'Crossing',    fr:'Passage piéton'}},
    {id:'tow',    name:{en:'Tow zone',    fr:'Remorquage'}},

    {id:'moose',   name:{en:'Moose crossing', fr:'Traverse d’orignaux'}},
    {id:'snow',    name:{en:'Snow route',     fr:'Route de déneigement'}},
    {id:'bike',    name:{en:'Bike path',      fr:'Piste cyclable'}},
    {id:'walk',    name:{en:'Walkway',        fr:'Voie piétonne'}},
    {id:'towaway', name:{en:'Tow-away zone',  fr:'Zone de remorquage'}},
    {id:'school',  name:{en:'School zone',    fr:'Zone scolaire'}},
    {id:'digger',  name:{en:'Road work',      fr:'Travaux'}},
    {id:'round',   name:{en:'Roundabout',     fr:'Carrefour giratoire'}},
    {id:'bump',    name:{en:'Speed bump',     fr:'Dos d’âne'}}
  ];


  var SIGN_SHAPE = ['octagon','diamond','square','circle','circle','square','diamond','hex'];



  var fontsReady = (function(){
    try {
      if(!document.fonts || !document.fonts.load) return Promise.resolve();
      var specs = ['700 20px "Fredoka"', '500 20px "Poppins Text"', '700 20px "Poppins Text"', '800 20px "Poppins Text"', '900 20px "Poppins Text"'];
      var all = Promise.all(specs.map(function(sp){ return document.fonts.load(sp, 'ARRÊT Détour 0123456789'); }));
      return Promise.race([all, new Promise(function(res){ setTimeout(res, 2500); })]).catch(function(){});
    } catch(e){ return Promise.resolve(); }
  })();





  function popText(c, text, x, y, size, o){
    o = o || {};
    var fam = o.font || '"Fredoka", sans-serif', wt = o.weight || 800;
    text = String(text);
    c.save();
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = wt + ' ' + size + 'px ' + fam;
    var m = c.measureText(text);
    var ink = function(mm){ return (mm.actualBoundingBoxRight != null ? mm.actualBoundingBoxRight + mm.actualBoundingBoxLeft : mm.width); };
    if(o.maxW && ink(m) > o.maxW){ size = size*o.maxW/ink(m); c.font = wt + ' ' + size + 'px ' + fam; m = c.measureText(text); }
    var L = m.actualBoundingBoxLeft != null ? m.actualBoundingBoxLeft : m.width/2;
    var R = m.actualBoundingBoxRight != null ? m.actualBoundingBoxRight : m.width/2;
    var A = m.actualBoundingBoxAscent != null ? m.actualBoundingBoxAscent : size*0.72;
    var D = m.actualBoundingBoxDescent != null ? m.actualBoundingBoxDescent : 0;
    var x0 = x - (R - L)/2, y0 = y + (A - D)/2;
    var ow = o.outline == null ? size*0.2 : o.outline, sh = Math.max(1, size*0.07);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.miterLimit = 2;
    if(o.shadow !== false){
      c.fillStyle = c.strokeStyle = o.shadowCol || 'rgba(42,24,14,.38)';
      if(ow > 0){ c.lineWidth = ow; c.strokeText(text, x0, y0 + sh); }
      c.fillText(text, x0, y0 + sh);
    }
    if(ow > 0){ c.strokeStyle = o.stroke || '#3a2216'; c.lineWidth = ow; c.strokeText(text, x0, y0); }
    c.fillStyle = o.fill || '#ffffff'; c.fillText(text, x0, y0);
    c.restore();
  }




  var SIGN_ART = [];
  (function(){
    SIGNS.forEach(function(sg, k){
      try { var im = new Image(); im.onload = function(){ SIGN_ART[k] = im; }; im.src = 'assets/ui/sign_' + sg.id + '.webp'; } catch(e){}
    });
  })();
  function paintedSign(c, type, x, y, w, h){
    var art = SIGN_ART[type];
    if(!art) return false;
    var r = Math.min(w,h)/2, iw = art.width, ih = art.height, k = r*2.08/Math.max(iw, ih);
    c.save(); c.translate(x, y);
    c.drawImage(art, -iw*k/2, -ih*k/2, iw*k, ih*k);

    if(iw < 380){
    if(type === 0) popText(c, 'ARRÊT', 0, -r*.02, r*.46, {stroke:'#6e1610', maxW:r*1.3, outline:r*.09});
    else if(type === 2) popText(c, 'P', 0, -r*.04, r*1.05, {stroke:'#0e2e66', maxW:r*1.1, outline:r*.14});
    else if(type === 4) popText(c, '30', 0, -r*.03, r*.78, {fill:'#24324c', outline:0, maxW:r*1.05, shadowCol:'rgba(36,50,76,.22)'});
    else if(type === 3){
      popText(c, 'P', 0, -r*.03, r*.9, {fill:'#24324c', outline:0, maxW:r*.95, shadowCol:'rgba(36,50,76,.22)'});

      var L = r*1.62, T = r*.17;
      c.save(); c.rotate(Math.PI/4); c.beginPath(); c.rect(-L/2, -T, L, T*2); c.rotate(-Math.PI/4); c.clip();
      c.drawImage(art, -iw*k/2, -ih*k/2, iw*k, ih*k); c.restore();
    }
    }
    c.restore();
    return true;
  }


  var SIGN_SIL = [];
  function signSil(type){
    if(SIGN_SIL[type]) return SIGN_SIL[type]; var art = SIGN_ART[type]; if(!art) return null;
    var cv = document.createElement('canvas'), n = 96, p = 14, k = n/Math.max(art.width, art.height), w = art.width*k, h = art.height*k, x; cv.width = cv.height = n + p*2; x = cv.getContext('2d');
    x.shadowColor = '#16202c'; x.shadowBlur = 9; x.shadowOffsetX = 1000; x.drawImage(art, (cv.width - w)/2 - 1000, (cv.height - h)/2, w, h); cv.over = cv.width/n;
    return (SIGN_SIL[type] = cv);
  }
  function drawSignEdge(c, type, x, y, w, h, fill){
    if(SIGN_ART[type]){ var al = /,\s*([\d.]+)\)\s*$/.exec(fill || ''); if(al && +al[1] >= 0.6) return; }
    if(SIGN_ART[type]){
      var sl = signSil(type); if(!sl) return;
      var r0 = Math.min(w,h)/2, k0 = r0*2.08*sl.over/Math.max(sl.width, sl.height), a0 = /,\s*([\d.]+)\)\s*$/.exec(fill || '');
      c.save(); c.globalAlpha *= a0 ? +a0[1] : 0.4; c.drawImage(sl, x - sl.width*k0/2, y - sl.height*k0/2, sl.width*k0, sl.height*k0); c.restore(); return;
    }
    var r = Math.min(w,h)/2;
    shapePath(c, SIGN_SHAPE[type] || 'square', x, y, r);
    c.fillStyle = fill; c.fill();
  }
  function drawSign(c, type, x, y, w, h){
    if(paintedSign(c, type, x, y, w, h)) return;
    var r = Math.min(w,h)/2;
    c.save(); c.translate(x,y);
    c.lineJoin = 'round'; c.lineWidth = Math.max(1.5, r*.1);
    function plate(fill, stroke, kind){
      shapePath(c, kind, 0, 0, r);
      c.fillStyle = fill; c.fill();
      c.strokeStyle = stroke; c.stroke();
    }
    function label(text, col, size){
      c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '700 ' + Math.round(size) + 'px "Fredoka", "Poppins Text", sans-serif';
      fitText(c, text, 0, 1, r*1.6);
    }
    if(type === 0){
      plate('#d8322c', '#8e1b16', 'octagon'); label('ARRÊT', '#fff', r*.52);
    } else if(type === 1){
      plate('#f08020', '#a84f08', 'diamond');
      c.save(); c.scale(.62,.62); drawArrow(c, 0, 0, r*1.5, r*.95, '#fff', 'rgba(90,40,0,.6)'); c.restore();
    } else if(type === 2){
      plate('#2566c8', '#154083', 'square'); label('P', '#fff', r*1.25);
    } else if(type === 3){
      plate('#f7f9fc', '#b9c3d0', 'circle');
      c.beginPath(); c.arc(0,0,r*.84,0,Math.PI*2); c.lineWidth = Math.max(2, r*.2); c.strokeStyle = '#d8322c'; c.stroke();
      label('P', '#223047', r*1.0);
      c.beginPath(); c.moveTo(-r*.6,-r*.6); c.lineTo(r*.6,r*.6); c.lineWidth = Math.max(2, r*.18); c.strokeStyle = '#d8322c'; c.stroke();
    } else if(type === 4){
      plate('#f7f9fc', '#b9c3d0', 'circle');
      c.beginPath(); c.arc(0,0,r*.84,0,Math.PI*2); c.lineWidth = Math.max(2, r*.2); c.strokeStyle = '#d8322c'; c.stroke();
      label('30', '#223047', r*.86);
    } else if(type === 5){
      plate('#2b3342', '#161c27', 'square');
      c.save(); c.scale(.8,.55); drawArrow(c, 0, 0, r*1.7, r*1.1, '#fff', 'rgba(0,0,0,.5)'); c.restore();
    } else if(type === 6){
      plate('#c9e04a', '#7d9112', 'diamond');
      c.fillStyle = '#1d2634';
      c.beginPath(); c.arc(0, -r*.42, r*.17, 0, Math.PI*2); c.fill();
      c.lineCap = 'round'; c.strokeStyle = '#1d2634'; c.lineWidth = Math.max(2, r*.15);
      c.beginPath(); c.moveTo(0,-r*.24); c.lineTo(0, r*.12); c.stroke();
      c.beginPath(); c.moveTo(0,r*.12); c.lineTo(-r*.3, r*.5); c.moveTo(0,r*.12); c.lineTo(r*.3, r*.5); c.stroke();
      c.beginPath(); c.moveTo(-r*.34,-r*.12); c.lineTo(r*.34,-r*.02); c.stroke();
    } else {
      plate('#f3a81e', '#9c6505', 'hex');
      c.strokeStyle = '#2b2008'; c.lineWidth = Math.max(2, r*.13); c.lineCap = 'round';
      c.beginPath(); c.moveTo(-r*.52, r*.16); c.lineTo(r*.52, r*.16); c.stroke();
      c.fillStyle = '#2b2008';
      rrect(c, -r*.5, -r*.2, r*.56, r*.36, r*.1); c.fill();
      c.beginPath(); c.moveTo(r*.06,-r*.02); c.lineTo(r*.46,-r*.46); c.stroke();
      c.beginPath(); c.arc(r*.46,-r*.3, r*.16, 0, Math.PI*2); c.stroke();
      c.fillStyle = '#2b2008';
      c.beginPath(); c.arc(-r*.3, r*.38, r*.14, 0, Math.PI*2); c.fill();
      c.beginPath(); c.arc(r*.28, r*.38, r*.14, 0, Math.PI*2); c.fill();
    }
    shapePath(c, SIGN_SHAPE[type] || 'square', 0, 0, r); clayShade(c, -r, -r, r*2, r*2, .9);
    c.restore();
  }




  var coneN = 0;
  function coneSVG(mood, fixedId){
    var id = fixedId || ('tc' + (++coneN)), sad = mood === 'sad';
    var mouth = sad
      ? '<path d="M50 85 Q60 77 70 85" fill="none" stroke="#3a1a08" stroke-width="3.6" stroke-linecap="round"/>'
      : '<path d="M46 80 Q60 94 74 80" fill="none" stroke="#3a1a08" stroke-width="3.8" stroke-linecap="round"/>';
    var lidL = sad ? 'M43 66.5 A8.7 9.6 0 0 1 60.4 63.5 Z' : 'M43.3 66 A8.7 9.6 0 0 1 60.7 66 Z';
    var lidR = sad ? 'M59.6 63.5 A8.7 9.6 0 0 1 77 66.5 Z' : 'M59.3 66 A8.7 9.6 0 0 1 76.7 66 Z';
    return '<svg class="ticone" viewBox="0 0 120 140" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'b" x1="0" x2="1"><stop offset="0" stop-color="#ff9a52"/><stop offset=".45" stop-color="#ff6b1a"/><stop offset="1" stop-color="#cf4d0a"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f7efe6"/><stop offset="1" stop-color="#dcccbd"/></linearGradient>' +
      '<linearGradient id="' + id + 'h" x1="0" x2="1"><stop offset="0" stop-color="#5b92f0"/><stop offset=".5" stop-color="#2f6fe0"/><stop offset="1" stop-color="#1f50b0"/></linearGradient>' +
      '<radialGradient id="' + id + 'e" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f4f1ea"/><stop offset="1" stop-color="#cfc8bc"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="60" cy="131" rx="46" ry="7" fill="rgba(40,20,0,.2)"/>' +
      '<rect x="15" y="111" width="90" height="18" rx="9" fill="#c84b0c"/>' +
      '<rect x="15" y="109" width="90" height="16" rx="8" fill="#e8661a"/>' +
      '<path d="M49 19 Q60 9 71 19 L96 112 Q60 119 24 112 Z" fill="url(#' + id + 'b)"/>' +
      '<path d="M40.2 47 L79.8 47 L84 64 L36 64 Z" fill="url(#' + id + 'w)"/>' +
      '<path d="M30.9 87 L89.1 87 L92.8 101 L27.2 101 Z" fill="url(#' + id + 'w)"/>' +
      '<ellipse cx="41" cy="72" rx="4" ry="22" transform="rotate(14 41 72)" fill="rgba(255,255,255,.22)"/>' +
      '<ellipse cx="52" cy="67" rx="8.7" ry="9.6" fill="url(#' + id + 'e)"/><ellipse cx="68" cy="67" rx="8.7" ry="9.6" fill="url(#' + id + 'e)"/>' +
      '<circle cx="54.5" cy="70" r="3.6" fill="#1b2331"/><circle cx="65.5" cy="70" r="3.6" fill="#1b2331"/>' +
      '<circle cx="53.4" cy="68.8" r="1.1" fill="#fff"/><circle cx="64.4" cy="68.8" r="1.1" fill="#fff"/>' +
      '<path d="' + lidL + '" fill="#f2671b"/><path d="' + lidR + '" fill="#f2671b"/>' +
      mouth +
      '<path d="M41 25 Q60 -9 79 25 Z" fill="url(#' + id + 'h)"/><rect x="39" y="19" width="42" height="10" rx="5" fill="#1c469c"/>' +
      '<circle cx="60" cy="8.5" r="7" fill="#f4f1ea"/><circle cx="57.8" cy="6.4" r="2.4" fill="#fff"/></svg>';
  }



  function conePose(pose, cls){
    return '<img class="ticone pose' + (cls ? ' ' + cls : '') + '" src="assets/ui/tc_' + pose + '.webp" alt="" draggable="false"' +
           ' onerror="this.style.visibility=\'hidden\'">';
  }

  function landmarkSVG(id){
    if(id !== 'downtown') return '';
    return '<svg class="pcsvg" viewBox="0 0 240 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="pcsky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#26395c"/><stop offset=".6" stop-color="#6b86ad"/>' +
      '<stop offset="1" stop-color="#cfdeec"/></linearGradient>' +
      '<linearGradient id="pctw" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#48556a"/><stop offset=".5" stop-color="#aebfd1"/>' +
      '<stop offset="1" stop-color="#3d4859"/></linearGradient></defs>' +
      '<rect width="240" height="100" fill="url(#pcsky)"/>' +
      '<circle cx="28" cy="18" r="7" fill="#fdf6d8" opacity=".92"/>' +
      '<g opacity=".30" fill="#fff6cf"><path d="M120 14 L238 0 L238 14 Z"/><path d="M120 14 L2 0 L2 14 Z"/></g>' +
      '<g fill="#32405a">' +
      '<rect x="2" y="62" width="28" height="38"/><rect x="34" y="52" width="22" height="48"/>' +
      '<rect x="60" y="68" width="18" height="32"/><rect x="156" y="70" width="18" height="30"/>' +
      '<rect x="178" y="56" width="24" height="44"/><rect x="206" y="66" width="32" height="34"/></g>' +
      '<g fill="#ffdd88" opacity=".85">' +
      '<rect x="8" y="68" width="4" height="5"/><rect x="18" y="80" width="4" height="5"/>' +
      '<rect x="40" y="58" width="4" height="5"/><rect x="47" y="72" width="4" height="5"/>' +
      '<rect x="64" y="76" width="4" height="5"/><rect x="183" y="62" width="4" height="5"/>' +
      '<rect x="192" y="78" width="4" height="5"/><rect x="214" y="74" width="4" height="5"/></g>' +
      '<rect x="100" y="24" width="40" height="76" fill="url(#pctw)"/>' +
      '<rect x="117" y="24" width="6" height="76" fill="#2f3a49" opacity=".5"/>' +
      '<g fill="#ffdd88" opacity=".75">' +
      '<rect x="104" y="32" width="32" height="2.5"/><rect x="104" y="41" width="32" height="2.5"/>' +
      '<rect x="104" y="50" width="32" height="2.5"/><rect x="104" y="59" width="32" height="2.5"/>' +
      '<rect x="104" y="68" width="32" height="2.5"/><rect x="104" y="77" width="32" height="2.5"/>' +
      '<rect x="104" y="86" width="32" height="2.5"/></g>' +
      '<rect x="96" y="18" width="48" height="7" rx="2" fill="#d3dee9"/>' +
      '<circle cx="120" cy="13" r="4.5" fill="#fff6cf"/>' +
      '<path d="M0 92 Q40 84 80 90 Q120 96 160 88 Q200 82 240 90 L240 100 L0 100 Z" fill="#f4f9fe"/>' +
      '</svg>';
  }



  function homeSVG(){
    var W = 1200, CX = 600, win = '', i, x, y;
    for(i = 0; i < 120; i++){
      x = 8 + (i*37) % (W - 24); y = 42 + ((i*53) % 70);
      win += '<rect x="' + x + '" y="' + y + '" width="5" height="6" fill="#ffd98a" opacity="' +
             (0.35 + ((i*7) % 5)/8) + '"/>';
    }
    var sky = '', towers = [];
    for(i = 0, x = -10; x < W + 10; i++){
      var tw = 34 + (i*13) % 26, th = 70 + (i*29) % 56;
      towers.push('<rect x="' + x + '" y="' + (154 - th) + '" width="' + tw + '" height="' + th + '"/>');
      x += tw + 8 + (i*7) % 18;
    }
    sky = '<g fill="#1b3160">' + towers.join('') + '</g>';
    var houses = '', cols = ['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f'];
    for(i = 0, x = -14; x < W + 20; i++, x += 68){
      var h = 74 + (i % 3)*16, top = 196 - h, col = cols[i % cols.length];
      houses += '<g>' +
        '<rect x="' + x + '" y="' + top + '" width="60" height="' + h + '" rx="3" fill="' + col + '"/>' +
        '<rect x="' + x + '" y="' + top + '" width="8" height="' + h + '" fill="rgba(0,0,0,.14)"/>' +
        '<rect x="' + (x+13) + '" y="' + (top+16) + '" width="13" height="16" rx="3" fill="#ffe6a8"/>' +
        '<rect x="' + (x+34) + '" y="' + (top+16) + '" width="13" height="16" rx="3" fill="#cfe3f4"/>' +
        '<rect x="' + (x+13) + '" y="' + (top+42) + '" width="13" height="16" rx="3" fill="#cfe3f4"/>' +
        '<rect x="' + (x+34) + '" y="' + (top+42) + '" width="13" height="16" rx="3" fill="#ffe6a8"/>' +
        '<path d="M' + (x-5) + ' ' + top + ' Q' + (x+30) + ' ' + (top-13) + ' ' + (x+65) + ' ' + top + ' Z" fill="#f8fcff"/>' +
        '<path d="M' + (x+58) + ' 196 L' + (x+74) + ' 172 L' + (x+60) + ' 164 L' + (x+70) + ' 146" ' +
          'fill="none" stroke="#2f3a47" stroke-width="2.6" stroke-linejoin="round"/>' +
      '</g>';
    }
    var snow = 'M0 196 ';
    for(x = 0; x < W; x += 100){
      snow += 'Q' + (x+25) + ' 188 ' + (x+50) + ' 194 Q' + (x+75) + ' 200 ' + (x+100) + ' 192 ';
    }
    snow += 'L' + W + ' 240 L0 240 Z';
    return '<svg viewBox="0 0 ' + W + ' 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs><linearGradient id="hmT" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#46536a"/><stop offset=".5" stop-color="#aebfd1"/>' +
      '<stop offset="1" stop-color="#3b4657"/></linearGradient></defs>' +
      sky + win +
      '<g opacity=".3" fill="#fff6cf"><path d="M' + CX + ' 24 L' + W + ' -4 L' + W + ' 20 Z"/>' +
      '<path d="M' + CX + ' 24 L0 -4 L0 20 Z"/></g>' +
      '<rect x="' + (CX-24) + '" y="34" width="48" height="124" fill="url(#hmT)"/>' +
      '<rect x="' + (CX-3) + '" y="34" width="6" height="124" fill="#2f3a49" opacity=".5"/>' +
      '<g fill="#ffdd88" opacity=".8">' +
      [44,56,68,80,92,104,116,128].map(function(yy){
        return '<rect x="' + (CX-19) + '" y="' + yy + '" width="38" height="3"/>';
      }).join('') + '</g>' +
      '<rect x="' + (CX-28) + '" y="26" width="56" height="9" rx="3" fill="#d3dee9"/>' +
      '<circle cx="' + CX + '" cy="20" r="5.5" fill="#fff6cf"/>' +
      houses +
      '<path d="' + snow + '" fill="#f2f8fe"/>' +
      '<rect x="0" y="212" width="' + W + '" height="28" fill="#5c687a"/>' +
      '<path d="M0 226 L' + W + ' 226" stroke="#f6c945" stroke-width="3" stroke-dasharray="16 13"/>' +
      '<g transform="translate(' + (CX - 250) + ',0)">' +
      '<ellipse cx="96" cy="222" rx="54" ry="7" fill="rgba(0,0,0,.22)"/>' +
      '<rect x="44" y="190" width="104" height="30" rx="7" fill="#1b4a96"/>' +
      '<rect x="44" y="186" width="104" height="30" rx="7" fill="#f2f6fb"/>' +
      '<rect x="44" y="186" width="104" height="5" rx="2" fill="#1b4a96"/>' +
      '<rect x="44" y="211" width="104" height="5" rx="2" fill="#1b4a96"/>' +
      '<rect x="52" y="193" width="18" height="12" rx="2" fill="#26384f"/>' +
      '<rect x="76" y="193" width="18" height="12" rx="2" fill="#26384f"/>' +
      '<rect x="100" y="193" width="18" height="12" rx="2" fill="#26384f"/>' +
      '<rect x="126" y="191" width="18" height="16" rx="2" fill="#26384f"/>' +
      '<rect x="122" y="186" width="26" height="6" rx="2" fill="#ffd34d"/>' +
      '<circle cx="64" cy="218" r="6" fill="#2b3342"/><circle cx="132" cy="218" r="6" fill="#2b3342"/>' +
      '</g>' +
      '<g transform="translate(' + (CX + 160) + ',198) scale(.62)">' +
      '<rect x="-15" y="12" width="30" height="7" rx="2" fill="#d9540f"/>' +
      '<path d="M-5 -26 L5 -26 L15 12 L-15 12 Z" fill="#ff6b1a"/>' +
      '<path d="M-9 -9 L9 -9 L11 -2 L-11 -2 Z" fill="#fff"/></g>' +
      '<g transform="translate(' + (CX + 196) + ',202) scale(.5)">' +
      '<rect x="-15" y="12" width="30" height="7" rx="2" fill="#d9540f"/>' +
      '<path d="M-5 -26 L5 -26 L15 12 L-15 12 Z" fill="#ff6b1a"/>' +
      '<path d="M-9 -9 L9 -9 L11 -2 L-11 -2 Z" fill="#fff"/></g>' +
      '</svg>';
  }
  function starSVG(filled){
    return '<img class="star cs' + (filled ? ' on' : '') + '" alt="" src="assets/ui/icon_star.webp">';
  }





  var SEASONS = {
    winter:{
      id:'winter', nameEn:'Winter', nameFr:'Hiver',
      sky:['#5fa8e6','#a9d4f4','#e8f4fd'], ground:'#e9f1fa', verge:'#fbfdff',
      vergeShade:'#d4e2f0', snowRoof:true, banks:true,
      pine:['#2e7d4e','#36925d','#3fa66b'], pineSnow:true,
      leaves:null, blossom:null, grass:'#dfeaf5', particle:'snow',
      bits:['#ffffff']
    },
    spring:{
      id:'spring', nameEn:'Spring', nameFr:'Printemps',
      sky:['#58aee8','#a2d3f4','#e6f4fd'], ground:'#dfecd8', verge:'#eef6ea',
      vergeShade:'#b9d3ac', snowRoof:false, banks:false,
      pine:['#2f8a52','#3aa163','#46b673'], pineSnow:false,
      leaves:'#8ed36a', blossom:'#ffc8dd', grass:'#cfe4c4', particle:'petal',
      bits:['#ffd3e2','#ffe8f1','#fff4b8']
    },
    summer:{
      id:'summer', nameEn:'Summer', nameFr:'Été',
      sky:['#3d9be6','#86c6f1','#dff1fc'], ground:'#d4e9c2', verge:'#eaf5e0',
      vergeShade:'#a5cc8a', snowRoof:false, banks:false,
      pine:['#246b3f','#2d8450','#379a60'], pineSnow:false,
      leaves:'#4fae46', blossom:null, grass:'#bfdfa6', particle:'fluff',
      bits:['#fff6c0']
    },
    fall:{
      id:'fall', nameEn:'Fall', nameFr:'Automne',
      sky:['#6aa6dc','#b2d3ee','#f6ecdc'], ground:'#ece0c6', verge:'#f1ead6',
      vergeShade:'#cdbf9c', snowRoof:false, banks:false,
      pine:['#2b6f48','#357f54','#3d8f5e'], pineSnow:false,
      leaves:'#e08a2c', blossom:null, grass:'#c9cf96', particle:'leaf',
      bits:['#d9542e','#e8a33b','#c4692a','#b8452a']
    }
  };




  var placeSeason = null;
  function setPlaceSeason(id){ placeSeason = id && SEASONS[id] ? id : null; }




  function placeBg(base, list){ var n = placeBgName(base, list); return uiImg(n) || uiImg(base); }
  function placeBgName(base, list){
    var f = window.__bgForce && window.__bgForce[base];
    if(f) return f;
    var sid = seasonId(), pool = [base], i;
    for(i = 0; i < list.length; i++) if(list[i][1] === 'any' || (' ' + list[i][1] + ' ').indexOf(' ' + sid + ' ') >= 0) pool.push(list[i][0]);
    var p = window.Places && Places.current && Places.current(), nm = String(p && (p.name || p.id) || ''), h = 7;
    for(i = 0; i < nm.length; i++) h = (h*31 + nm.charCodeAt(i)) | 0;
    var pick = pool[Math.abs(h) % pool.length];
    for(i = 0; i < pool.length; i++) uiImg(pool[i]);
    return pick;
  }
  function seasonId(){
    var pick = save.season || 'auto';
    if(pick === 'tour' && placeSeason) return placeSeason;
    if(SEASONS[pick]) return pick;
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    if(m === 12 || m <= 2) return 'winter';
    if(m === 3) return day < 21 ? 'winter' : 'spring';
    if(m <= 5) return 'spring';
    if(m <= 8) return 'summer';
    if(m === 9) return day < 8 ? 'summer' : 'fall';
    return 'fall';
  }
  function season(){ return SEASONS[seasonId()]; }

  function makeSnow(n){
    var f = [], i;
    if(seasonId() === 'fall') n = Math.round(n*0.6);
    if(seasonId() === 'summer') n = Math.round(n*0.45);
    for(i = 0; i < n; i++) f.push({x:Math.random()*420, y:Math.random()*900,
      r:.8 + Math.random()*1.8, vy:14 + Math.random()*26, ph:Math.random()*6.28,
      sp:Math.random(), rot:Math.random()*6.28, vr:(Math.random() - .5)*2.4});
    return f;
  }
  function stepSnow(flakes, dt, W, H, sid){
    var sn = sid && SEASONS[sid] || season();
    if(sn.particle === 'none') return;
    var fast = sn.particle === 'leaf' ? 1.5 : sn.particle === 'petal' ? 0.9 : sn.particle === 'fluff' ? 0.4 : 0.8;


    stepSnow.t = (stepSnow.t || 0) + dt;
    var T = stepSnow.t, wind = 10 + 14*Math.sin(T*0.21) + 7*Math.sin(T*0.67 + 1.3);
    for(var i = 0; i < flakes.length; i++){
      var f = flakes[i];
      f.ph += dt;
      if(sn.particle === 'fluff' && (i % 6 === 2 || i % 6 === 5)){
        f.x += (Math.cos(f.ph*0.55 + i)*26 + wind*0.3)*dt; f.y += (Math.sin(f.ph*0.8 + i*2)*18 - 3)*dt;
        if(f.x < -20) f.x = W + 10; if(f.x > W + 20) f.x = -10; if(f.y < 40) f.y = 40; if(f.y > H - 40) f.y = H - 40;
        continue;
      }
      var flat = sn.particle === 'snow' ? 1 : 0.6 + 0.4*Math.abs(Math.sin(f.ph*1.3 + i));
      f.y += f.vy*dt*fast*flat; f.x += wind*dt*(sn.particle === 'snow' ? 0.35 : sn.particle === 'fluff' ? 0.9 : 0.6)*(0.6 + f.sp*0.8);
      f.rot += f.vr*dt*0.6;
      if(f.y > H + 8 || f.x > W + 20){ f.y = -8 - Math.random()*40; f.x = Math.random()*W*1.1 - W*0.15; }
    }
  }



  var FALL_PIC = {};
  function mixHex(a, b, t){
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255)*(1 - t) + ((pb >> 16) & 255)*t), g = Math.round(((pa >> 8) & 255)*(1 - t) + ((pb >> 8) & 255)*t), bl = Math.round((pa & 255)*(1 - t) + (pb & 255)*t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function fallPic(kind, col){
    var key = kind + col; if(FALL_PIC[key]) return FALL_PIC[key];
    var S = 40, cv = document.createElement('canvas'); cv.width = cv.height = S;
    var x = cv.getContext('2d'); if(!x) return null;
    function shape(dy){
      x.beginPath();
      if(kind === 'leaf'){
        var pts = [[0,-15],[4,-8],[11,-11],[9,-3],[16,-1],[9,4],[11,10],[3,7],[1,15],[-1,15],[-3,7],[-11,10],[-9,4],[-16,-1],[-9,-3],[-11,-11],[-4,-8]];
        pts.forEach(function(p, i){ var px = S/2 + p[0]*1.05, py = S/2 + p[1]*1.05 + dy; if(i) x.lineTo(px, py); else x.moveTo(px, py); });
        x.closePath();
      } else if(kind === 'petal'){
        x.moveTo(S/2, S/2 + 12 + dy);
        x.bezierCurveTo(S/2 - 15, S/2 + 4 + dy, S/2 - 12, S/2 - 12 + dy, S/2 - 3, S/2 - 11 + dy);
        x.lineTo(S/2, S/2 - 7 + dy); x.lineTo(S/2 + 3, S/2 - 11 + dy);
        x.bezierCurveTo(S/2 + 12, S/2 - 12 + dy, S/2 + 15, S/2 + 4 + dy, S/2, S/2 + 12 + dy);
      } else { x.arc(S/2, S/2 + dy, 11, 0, Math.PI*2); }
    }
    shape(2.2); x.fillStyle = mixHex(col, '#3a2010', 0.35); x.fill();
    shape(0); x.fillStyle = col; x.fill();
    x.save(); shape(0); x.clip();
    var g = x.createLinearGradient(S*0.2, S*0.15, S*0.75, S*0.9);
    g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,20,0,.3)');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    var pat = grainPattern(x); if(pat){ x.globalAlpha = 0.55; x.fillStyle = pat; x.fillRect(0, 0, S, S); x.globalAlpha = 1; }
    x.restore();
    if(kind === 'leaf'){ x.strokeStyle = mixHex(col, '#3a2010', 0.45); x.lineWidth = 1.4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(S/2, S/2 + 15); x.lineTo(S/2, S/2 - 9); x.moveTo(S/2, S/2 + 1); x.lineTo(S/2 + 8, S/2 - 6); x.moveTo(S/2, S/2 + 1); x.lineTo(S/2 - 8, S/2 - 6); x.stroke(); }
    return (FALL_PIC[key] = cv);
  }


  var FALL_ART = {leaf:['fx_leaf_red', 'fx_leaf_orange', 'fx_leaf_gold', 'fx_leaf_brown'], petal:['fx_petal_pink', 'fx_petal_pink2', 'fx_petal_white', 'fx_blossom'],
                  snow:['fx_flake1', 'fx_flake2', 'fx_flake3', 'fx_flake1'], fluff:['fx_fluff1', 'fx_fluff2', 'fx_fly_yellow', 'fx_fluff1', 'fx_fluff2', 'fx_fly_blue']};


  function fireflyAt(s){ return s < 0 ? 0 : s < 0.22 ? s/0.22 : s < 1.15 ? Math.pow(1 - (s - 0.22)/0.93, 1.8) : 0; }
  function firefly(c, x, y, a, u){
    if(a < 0.02) return; var r = 6.5*u, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(214,216,70,' + (0.55*a).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(190,204,60,' + (0.17*a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(180,196,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    c.fillStyle = 'rgba(236,226,84,' + (0.85*a).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, 1.15*u, 0, 6.2832); c.fill();
  }
  function drawFireflies(c, flakes, many, night){
    var T = stepSnow.t || 0, i, f;
    c.save(); c.globalCompositeOperation = 'lighter';
    for(i = 0; i < many; i++){
      f = flakes[i]; var per = 4.4 + (i*1.37 % 3.6), q = T/per + i*0.381, ph = (q - Math.floor(q))*per;
      firefly(c, f.x + Math.sin(T*0.7 + i*1.9)*16, f.y*0.85 + Math.sin(T*0.5 + i)*10 - ph*4, fireflyAt(ph)*Math.min(1, (night - 0.4)*2.5), 1);
    }
    c.restore();
  }
  function drawSnow(c, flakes, sid, night){
    var sn = sid && SEASONS[sid] || season();
    if(sn.particle === 'none') return;
    var i, f, x, kind = sn.particle === 'snow' ? 'snow' : sn.particle === 'leaf' ? 'leaf' : sn.particle === 'fluff' ? 'fluff' : 'petal';
    var many = kind === 'fluff' ? Math.min(flakes.length, 10) : flakes.length;
    if(kind === 'fluff' && night > 0.4){ drawFireflies(c, flakes, many, night); return; }
    for(i = 0; i < many; i++){
      f = flakes[i];
      var art = FALL_ART[kind], an = art[i % art.length], aim = uiImg(an);
      if(aim){
        var fly = an.indexOf('fx_fly') === 0;
        x = f.x + (fly ? 0 : Math.sin(f.ph*(kind === 'snow' ? 1.1 : 0.9) + i)*(kind === 'snow' ? 5 : kind === 'fluff' ? 14 : 10));

        var az = kind === 'snow' ? (i % 3 ? 5.5 : 8.5) + f.r*1.6 : kind === 'leaf' ? 10 + f.r*2.6 : kind === 'fluff' ? (fly ? 13 : 9) + f.r*1.8 : 7 + f.r*2.2;
        c.save(); c.translate(x, f.y);
        if(fly){ c.rotate(Math.sin(f.ph*1.3 + i)*0.25); c.scale(0.3 + 0.7*Math.abs(Math.sin(f.ph*6.5 + i)), 1); }
        else if(kind !== 'snow' && kind !== 'fluff'){ c.rotate(f.rot + Math.sin(f.ph*1.6 + i)*0.8); c.scale(1, 0.3 + 0.7*Math.abs(Math.cos(f.ph*1.3 + i))); }
        else c.rotate(f.rot*0.3);
        c.globalAlpha = kind === 'snow' ? 0.9 : 0.92; c.drawImage(aim, -az/2, -az/2*aim.height/aim.width, az, az*aim.height/aim.width);
        c.restore(); continue;
      }
      if(kind === 'fluff') continue;
      var col = kind === 'snow' ? '#fbfdff' : sn.bits[i % sn.bits.length], pic = fallPic(kind, col);
      x = f.x + Math.sin(f.ph*(kind === 'snow' ? 1.3 : 1.1))*(kind === 'snow' ? 6 : 14);
      var sz = kind === 'snow' ? 2.6 + f.r*1.6 : kind === 'leaf' ? 12 + f.r*4 : 8 + f.r*2.8;
      if(!pic){ c.fillStyle = col; c.beginPath(); c.arc(x, f.y, sz/3, 0, Math.PI*2); c.fill(); continue; }
      c.save(); c.translate(x, f.y); if(kind !== 'snow'){ c.rotate(f.rot); c.scale(1, 0.55 + 0.45*Math.abs(Math.cos(f.ph*1.7))); }
      c.globalAlpha = kind === 'snow' ? 0.9 : 0.95;
      c.drawImage(pic, -sz/2, -sz/2, sz, sz);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  return {
    COLORS:COLORS, SKINS:SKINS, COST:COST, STR:STR, SIGNS:SIGNS,
    save:save, persist:persist, t:t, tn:tn, who:who,
    ensureAudio:ensureAudio, applyAudio:applyAudio, setMusic:setMusic, musicNow:function(){ return music.want; }, __music:function(n){ if(n && !music.bufs[n]) renderTrack(n); return n ? music.bufs[n] : music; },
    appHidden:function(h){ if(!AC) return; try{ if(h) AC.suspend(); else AC.resume(); }catch(e){}
      var el = music.cur && music.cur.el; if(el){ try{ if(h) el.pause(); else { var p = el.play(); if(p && p.catch) p.catch(function(){}); } }catch(e){} } }, musicBuf:function(n){ return music.bufs[n] || null; }, renderMusic:function(n){ if(AC) renderTrack(n); }, musicState:function(){ return {want:music.want, playing:music.cur ? music.cur.name : null, ready:Object.keys(music.bufs), ctx:AC ? AC.state : null}; },
    clayCard:clayCard, clayTray:clayTray, sfx:sfx, voice:voice, haptic:haptic, snd:snd, sndReady:sndReady, preloadSnd:preloadSnd, gameVoice:gameVoice, setAmbience:setAmbience,
    clamp:clamp, easeInOut:easeInOut, easeOutBack:easeOutBack, easeOutCubic:easeOutCubic, trapez:trapez, lerpAngle:lerpAngle,
    rrect:rrect, poly:poly, fitText:fitText, popText:popText, fontsReady:fontsReady, pastelRGB:pastelRGB, softHex:softHex, isSoft:isSoft,
    funName:funName, cleanName:cleanName, AVATARS:AVATARS, exportCode:exportCode, saveKeys:saveKeys, readCode:readCode, firefly:firefly, fireflyAt:fireflyAt, clayFrame:clayFrame, clayArc:clayArc, clayRope:clayRope, plateInk:plateInk, rollAlong:rollAlong, clayCount:clayCount, boardFrame:boardFrame, clayArrow:clayArrow, softShade:softShade, softRect:softRect, shadeStep:function(){ return Math.round(nMix*4); }, shadeRGB:shadeRGB, nightMix:nightMix, mixNow:function(){ return {night:nMix, music:levelOf('music'), amb:levelOf('amb'), sfx:levelOf('sfx'), want:ambWant, playing:amb && amb.name}; }, importCode:importCode, freshStart:freshStart, fromBackup:function(){ return fromBackup; }, clayShade:clayShade, grainPattern:grainPattern, drawLit:drawLit, litSprite:litSprite, litStats:litStats, litClear:litClear, clayFlat:clayFlat, claySlab:claySlab, clayWell:clayWell, clayLine:clayLine, clayRim:clayRim, clayBall:clayBall, claySnake:claySnake, tintArt:tintArt, clayDisc:clayDisc, clayBar:clayBar, clayPip:clayPip, clayStar:clayStar, clayPill3:clayPill3, smoke:smoke, clayPill:clayPill, clayPlate:clayPlate, fx:FX, grainCanvas:grainCanvas, shapePath:shapePath, symbolMark:symbolMark,
    pressOn:pressOn, pressOff:pressOff, pressK:pressK, pressed:function(){ return PRS.k; }, drawCone:drawCone, drawCommuter:drawCommuter, uiImg:uiImg, placeBg:placeBg, placeBgName:placeBgName, onUiImg:onUiImg, nineSlice:nineSlice, drawArrow:drawArrow, drawSign:drawSign, drawSignEdge:drawSignEdge,
    coneSVG:coneSVG, conePose:conePose, starSVG:starSVG, landmarkSVG:landmarkSVG, homeSVG:homeSVG,
    makeSnow:makeSnow, stepSnow:stepSnow, drawSnow:drawSnow,
    season:season, seasonId:seasonId, SEASONS:SEASONS, setPlaceSeason:setPlaceSeason
  };
})();



Object.defineProperty(window.Core, 'cutTop', {get:function(){
  var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cut-top'));
  return (isFinite(v) ? v : 0) + (window.Rescue ? window.Rescue.room : 0) + (window.Limit ? window.Limit.room : 0);
}});
