



(function(){
  'use strict';
  var ua = navigator.userAgent || '', IOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || !!window.__asIos;
  if(IOS) document.documentElement.classList.add('ios');

  window.__glassH = function(h){ var on = IOS && (navigator.standalone || window.__asIos) && window.innerWidth < window.innerHeight, H = window.screen && screen.height || 0, gap = H - h; return on && gap >= 20 && gap <= 80 ? H : h; };
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if(!P || 'filter' in P) return;
  var draw = P.drawImage, back = P.restore, KEEP = window.WeakMap ? new WeakMap() : null;
  Object.defineProperty(P, 'filter', {configurable:true, get:function(){ return 'none'; }, set:function(v){ this.__f = v && v !== 'none' ? String(v) : ''; }});
  P.restore = function(){ if(this.__f) this.__f = ''; return back.apply(this, arguments); };
  function num(f, n, d){ var m = f.match(new RegExp(n + '\\(([\\d.]+)')); return m ? +m[1] : d; }
  function canvas(w, h){ var v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); return v; }
  function made(im, sx, sy, sw, sh, w, h, f){
    var v = canvas(w, h), x = v.getContext('2d'), W = v.width, H = v.height, col = num(f, 'saturate', 1)*(1 - num(f, 'grayscale', 0)), br = num(f, 'brightness', 1), bl = num(f, 'blur', 0);
    x.imageSmoothingQuality = 'high'; draw.call(x, im, sx, sy, sw, sh, 0, 0, W, H);
    if(col < 1){ x.globalCompositeOperation = 'saturation'; x.globalAlpha = 1 - col; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; draw.call(x, im, sx, sy, sw, sh, 0, 0, W, H); }
    if(br !== 1){ x.globalCompositeOperation = 'source-atop'; x.fillStyle = br < 1 ? 'rgba(0,0,0,' + (1 - br) + ')' : 'rgba(255,255,255,' + Math.min(1, (br - 1)*.6) + ')'; x.fillRect(0, 0, W, H); }
    x.globalCompositeOperation = 'source-over';
    if(bl > .6){ var q = Math.max(1, bl*.75), a = v, i, t; for(i = 1; i < q; i *= 2){ t = canvas(a.width/2, a.height/2); x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; draw.call(x, a, 0, 0, t.width, t.height); a = t; if(a.width < 6 || a.height < 6) break; } return a; }
    return v;
  }
  P.drawImage = function(im){
    var f = this.__f; if(!f) return draw.apply(this, arguments);
    var A = arguments, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, n = A.length, s = n === 9 ? [A[1], A[2], A[3], A[4]] : [0, 0, iw, ih], d = n === 9 ? [A[5], A[6], A[7], A[8]] : n === 5 ? [A[1], A[2], A[3], A[4]] : [A[1], A[2], iw, ih];
    try {
      var m = this.getTransform ? this.getTransform() : {a:1, b:0, c:0, d:1}, w = Math.min(s[2], Math.abs(d[2])*Math.hypot(m.a, m.b)), h = Math.min(s[3], Math.abs(d[3])*Math.hypot(m.c, m.d)), still = KEEP && im.tagName === 'IMG', key = f + s.join() + Math.round(w) + 'x' + Math.round(h), K = still && KEEP.get(im), v = K && K.key === key ? K.v : null;
      if(!v){ v = made(im, s[0], s[1], s[2], s[3], w, h, f); if(still) KEEP.set(im, {key:key, v:v}); }
      return draw.call(this, v, 0, 0, v.width, v.height, d[0], d[1], d[2], d[3]);
    } catch(e){ return draw.apply(this, arguments); }
  };
})();
