



(function(){
  'use strict';
  var C = window.Core, MARKS = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000], GIFT = 12, busy = 0, ui = null;
  function monday(back){
    var p = {}, now = new Date(window.__cityNow || Date.now());
    try { new Intl.DateTimeFormat('en-CA', {timeZone:'America/Toronto', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(now).forEach(function(q){ p[q.type] = +q.value; }); } catch(e){ p = {year:now.getFullYear(), month:now.getMonth() + 1, day:now.getDate()}; }
    var d = new Date(Date.UTC(p.year, p.month - 1, p.day, 12)); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7 - 7*(back || 0)); return d.toISOString().slice(0, 10);
  }
  function st(){
    var s = C.save.city, w = monday(); if(s) ['n', 'at', 'mine', 'got', 'ln', 'lmine', 'lgot'].forEach(function(k){ if(!(s[k] >= 0 && s[k] <= 1e13)) s[k] = 0; }); if(s && s.w === w) return s;
    s = C.save.city = {w:w, n:0, at:0, mine:0, got:0, lw:monday(1), ln:0, lmine:s && s.w === monday(1) ? s.mine : 0, lgot:s && s.w === monday(1) ? s.got : 0}; return s;
  }
  function reached(n){ var k = 0; while(k < MARKS.length && n >= MARKS[k]) k++; return k; }
  function on(){ return C.save.stats !== false && C.save.statYes === 1 && !(C.young && C.young()); }
  function gifts(){ var s = st(); return (s.mine > 0 ? Math.max(0, reached(s.n) - s.got) : 0) + (s.lmine > 0 ? Math.max(0, reached(s.ln) - s.lgot) : 0); }
  function take(o){
    if(!o || o.game !== 'detour' || !/^\d{4}-\d\d-\d\d$/.test(o.week)) return false; var s = st(), n = Math.floor(Number(o.stars)) || 0, l = Math.floor(Number(o.lastStars)) || 0;
    if(o.week !== s.w) return false; s.n = Math.max(0, Math.min(1e9, n)); s.ln = Math.max(0, Math.min(1e9, l)); s.at = Date.now(); C.persist(); if(ui && ui.refresh) ui.refresh(); return true;
  }
  function ask(url, always){
    if(!url || !window.fetch || Date.now() - busy < 8000 || (!always && Date.now() - st().at < 6e5) || (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && !window.__cityTest)) return Promise.resolve(false);
    busy = Date.now(); return fetch(url, {method:'GET', cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(take).catch(function(){ return false; });
  }
  function won(stars){ if(!on() || !(stars > 0)) return; var s = st(); s.mine += Math.min(3, stars); C.persist(); }
  function num(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, C.save.lang === 'fr' ? '\u00a0' : ','); }
  function shown(){ return st().at > 0 && Date.now() - st().at < 3*864e5; }
  function html(){
    if((C.young && C.young()) || !shown() && !gifts()) return ''; var s = st(), k = reached(s.n), t = MARKS[Math.min(k, MARKS.length - 1)], from = k ? MARKS[k - 1] : 0, pct = Math.max(3, Math.min(100, Math.round((s.n - from)/Math.max(1, t - from)*100))), g = gifts();
    return '<div class="city' + (g ? ' won' : '') + '"><div class="cp" aria-hidden="true"><img alt="" src="assets/ui/city_together.webp"><i class="cg"></i><i class="k1"></i><i class="k2"></i><i class="k3"></i></div><div class="cx"><b class="ch">' + C.t('cityT') + '</b><span class="cs"><img alt="" src="assets/ui/icon_star.webp"><em>' + num(s.n) + '</em> / ' + num(t) + '</span>' +
      '<span class="mb cb"><i style="width:' + pct + '%"></i></span><small>' + (g ? C.t('cityGift') : !on() ? C.t('cityOff') : s.mine ? C.t('cityMine').replace('{m}', num(s.mine)) : C.t('cityNone')) + '</small></div>' +
      (g ? '<button class="btn mini" id="gCity">' + C.t('collect') + '</button>' : '') + '</div>';
  }
  function collect(){ var s = st(), g = gifts(); if(!g) return 0; if(s.mine > 0) s.got = Math.max(s.got, reached(s.n)); if(s.lmine > 0) s.lgot = Math.max(s.lgot, reached(s.ln)); C.persist(); return g*GIFT; }
  window.CityGoal = {monday:monday, state:st, take:take, ask:ask, won:won, html:html, gifts:gifts, collect:collect, shown:shown, MARKS:MARKS, wire:function(u){ ui = u; }};
})();
