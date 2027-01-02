




(function(){
  'use strict';
  var C = window.Core, gl = null, cv = null, U = null, tried = false, dead = false, MADE = [], GX = 36, last = null, PRG = null;
  var VS = 'attribute vec2 a;attribute vec3 b;uniform vec4 uD;uniform vec4 uT;uniform vec4 uM;varying vec2 v;varying float s;' +
    'void main(){v=a;float w=uD.x,h=uD.y,X=(a.x-.5)*w,Y=(1.-a.y)*h,q=Y/h,Z=b.x*w-uD.z;' +
    'float arm=uM.x*smoothstep(.20,.34,abs(a.x-.5))*smoothstep(.50,.64,q);X+=arm*uM.y*h*(q-.45);' +
    'float t=uT.x*(.08+.92*smoothstep(.04,.52,q))+uT.y*smoothstep(.60,.80,q),f=uT.z*smoothstep(.60,.84,q);' +
    'Y*=1.+uM.z*smoothstep(.10,.60,q);X*=1.-uM.z*.5*smoothstep(.1,.4,q)*(1.-smoothstep(.5,.7,q));' +
    'float S=sin(t),K=cos(t),x=X*K+Z*S,z=-X*S+Z*K;Y+=z*sin(f);z=z*cos(f);float p=1./(1.-z*.30/h);' +
    'vec3 n=normalize(vec3(-b.y,b.z,1.)),L=vec3(-.46,.52,.72);vec3 m=vec3(n.x*K+n.z*S,n.y+n.z*sin(f)*.6,-n.x*S+n.z*K);s=1.+.55*(dot(m,L)-dot(n,L))+uD.w*(n.x*-.5+n.y*.5);' +
    'gl_Position=vec4(x*p*2./uM.w,(Y*p)*2./uT.w-1.,0.,1.);}';
  var FS = 'precision mediump float;uniform sampler2D T;varying vec2 v;varying float s;void main(){vec4 c=texture2D(T,v);gl_FragColor=vec4(min(c.rgb*s,c.a),c.a);}';
  function start(){
    if(tried) return !!gl && !dead; tried = true;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 64; gl = cv.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:true, depth:true, stencil:false, preserveDrawingBuffer:true}); if(!gl) return false;
      cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); dead = true; });
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(q){ var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ gl = null; return false; } gl.useProgram(p); PRG = p;
      U = {}; ['uD', 'uT', 'uM'].forEach(function(n){ U[n] = gl.getUniformLocation(p, n); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    } catch(e){ gl = null; }
    return !!gl;
  }

  function body(im){
    var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, sw = 72, sh = Math.max(8, Math.round(sw*H/W)), k = document.createElement('canvas'); if(sh > 220){ sh = 220; sw = Math.round(sh*W/H); } k.width = sw; k.height = sh;
    var x = k.getContext('2d'), i, j, n = sw*sh, d = new Float32Array(n), big = Math.min(sw, sh)*0.27, px; x.drawImage(im, 0, 0, sw, sh); px = x.getImageData(0, 0, sw, sh).data;
    function at(a, b){ return a < 0 || b < 0 || a >= sw || b >= sh ? 0 : d[b*sw + a]; }
    for(i = 0; i < n; i++) d[i] = px[i*4 + 3] > 110 ? 1e3 : 0;
    for(j = 0; j < sh; j++) for(i = 0; i < sw; i++){ var o = j*sw + i; if(d[o]) d[o] = Math.min(d[o], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.41, at(i + 1, j - 1) + 1.41); }
    for(j = sh - 1; j >= 0; j--) for(i = sw - 1; i >= 0; i--){ var o2 = j*sw + i; if(d[o2]) d[o2] = Math.min(d[o2], at(i + 1, j) + 1, j === sh - 1 ? 1e3 : at(i, j + 1) + 1, j === sh - 1 ? 1e3 : at(i + 1, j + 1) + 1.41, j === sh - 1 ? 1e3 : at(i - 1, j + 1) + 1.41); }
    for(i = 0; i < n; i++){ var q = Math.min(1, d[i]/big); d[i] = big*Math.sqrt(1 - (1 - q)*(1 - q)); }
    for(var r = 0; r < 3; r++){ var e = new Float32Array(n); for(j = 0; j < sh; j++) for(i = 0; i < sw; i++){ var s = 0, c = 0; for(var b = -1; b < 2; b++) for(var a = -1; a < 2; a++) if(i + a >= 0 && i + a < sw && j + b >= 0 && j + b < sh){ s += d[(j + b)*sw + i + a]; c++; } e[j*sw + i] = s/c; } d = e; }
    var gy = Math.max(8, Math.round(GX*sh/sw)), V = new Float32Array((GX + 1)*(gy + 1)*5), m = 0, I = new Uint16Array(GX*gy*6), g = 0, top = 0;
    function z(u, v){ var a = Math.max(0, Math.min(sw - 1.001, u*sw - .5)), b = Math.max(0, Math.min(sh - 1.001, v*sh - .5)), i0 = a | 0, j0 = b | 0, fa = a - i0, fb = b - j0, i1 = Math.min(sw - 1, i0 + 1), j1 = Math.min(sh - 1, j0 + 1); return (d[j0*sw + i0]*(1 - fa) + d[j0*sw + i1]*fa)*(1 - fb) + (d[j1*sw + i0]*(1 - fa) + d[j1*sw + i1]*fa)*fb; }
    for(j = 0; j <= gy; j++) for(i = 0; i <= GX; i++){ var u = i/GX, v = j/gy, z0 = z(u, v); top = Math.max(top, z0); V[m++] = u; V[m++] = v; V[m++] = z0/sw; V[m++] = (z(u + 1.5/sw, v) - z(u - 1.5/sw, v))/3; V[m++] = (z(u, v + 1.5/sh) - z(u, v - 1.5/sh))/3; }
    for(j = 0; j < gy; j++) for(i = 0; i < GX; i++){ var f = j*(GX + 1) + i; I[g++] = f; I[g++] = f + 1; I[g++] = f + GX + 1; I[g++] = f + 1; I[g++] = f + GX + 2; I[g++] = f + GX + 1; }
    return {V:V, I:I, mid:top/sw*0.5};
  }
  function get(im){
    for(var i = 0; i < MADE.length; i++) if(MADE[i].im === im){ var g = MADE[i]; if(i){ MADE.splice(i, 1); MADE.unshift(g); } return g; }
    var b = body(im), m = {im:im, n:b.I.length, mid:b.mid, v:gl.createBuffer(), i:gl.createBuffer(), t:gl.createTexture()}, T = gl.TEXTURE_2D;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bufferData(gl.ARRAY_BUFFER, b.V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.I, gl.STATIC_DRAW);
    gl.bindTexture(T, m.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    MADE.unshift(m); while(MADE.length > 16){ var o = MADE.pop(); gl.deleteBuffer(o.v); gl.deleteBuffer(o.i); gl.deleteTexture(o.t); }
    return m;
  }

  function pose(t, o){
    if(o.still) return {b:0, h:0, n:0, y:0, w:0, a:0};
    var s = o.seed || 0, k = o.big || 1, tn = o.turn || 0, look = Math.sin(t*.52 + s) + .45*Math.sin(t*.23 + s*2.1), l2 = Math.sin(t*.52 + s + .55) + .45*Math.sin(t*.23 + s*2.1 + .3);
    return {b:.15*look*k + .34*tn, h:.13*l2*k + .16*tn, n:(.035*Math.sin(t*.41 + s*1.7) + (o.wave || 0)*.03)*k, y:.0055*Math.sin(t*1.7 + s), w:o.wave || 0, a:.10*Math.sin(t*7.2)};
  }
  function draw(c, im, x, y, w, h, t, o){
    o = o || {}; if(!im || !(im.naturalWidth || im.width)) return false;
    if(!start()){ var b = o.still ? 0 : .008*Math.sin(t*1.7 + (o.seed || 0)); c.drawImage(im, x - w/2, y - h*(1 + b), w, h*(1 + b)); return true; }
    var tm = c.getTransform ? c.getTransform() : {a:2, b:0}, k = Math.min(4, Math.max(.5, Math.hypot(tm.a, tm.b))), pw = Math.ceil(w*1.34*k), ph = Math.ceil(h*1.08*k), bw = pw/k, bh = ph/k, p, m, key;
    t = Math.floor(t*30)/30; p = pose(t, o); key = [t, pw, ph, w, h, p.w, o.seed || 0, o.still ? 1 : 0].join('|');
    if(cv.width < pw + 3 || cv.height < ph + 3){ cv.width = Math.max(cv.width, pw + 3); cv.height = Math.max(cv.height, ph + 3); last = null; }
    if(last && last.im === im && last.key === key){ c.drawImage(cv, 0, cv.height - ph, pw, ph, x - bw/2, y - bh, bw, bh); return true; }
    last = o.live ? null : {im:im, key:key};
    try { m = get(im); } catch(e){ dead = true; gl = null; return draw(c, im, x, y, w, h, t, o); }
    gl.viewport(0, 0, pw, ph); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, m.t); if(o.live){ gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.live); } gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    gl.uniform4f(U.uD, w, h, m.mid*w, o.flat ? 0 : .10); gl.uniform4f(U.uT, p.b, p.h, p.n, bh); gl.uniform4f(U.uM, p.w, p.a, p.y, bw);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    c.drawImage(cv, 0, cv.height - ph, pw, ph, x - bw/2, y - bh, bw, bh);
    return true;
  }





  C.body = function(c, im, x, y, w, h, t, o){
    o = o || {}; var still = !!(C.save && C.save.calm) || !!o.still, s = o.seed || 0; if(o.solid){ if(still) o.still = 1; if(draw(c, im, x, y, w, h, t, o)) return; }
    if(still){ c.drawImage(im, x - w/2, y - h, w, h); return; }


    var br = Math.sin(t*1.8 + s), q = (t + s*1.9) % 4.4, q2 = (t + s*1.9) % 13.2; c.save(); c.translate(x, y); c.scale(1 - .004*br, 1 + .009*br); c.drawImage(im, -w/2, -h, w, h);
    if(q > 4.25 || (q2 > 8.45 && q2 < 8.57)){ var L = lids(im); if(L) c.drawImage(L, -w/2, -h, w, h); }
    c.restore();
  };
  function lids(im){ if(im.__lid === undefined){ var m = /\/(ch_[a-z]+?)(?:_h|_w)?\.webp/.exec(im.src || ''); im.__lid = m && !/_b$/.test(m[1]) ? m[1] + '_b' : null; } var b = im.__lid && C.uiImg(im.__lid); return b && b.naturalWidth ? b : null; }
  C.lids = lids;


  C.puppetBody = function(c, src, x, y, w, h, t, o){
    var k = src.width + 'x' + src.height + (o.id || ''), q = src.__body; if(!q || q.k !== k || (o.rest && !q.rest)){ var v = document.createElement('canvas'); v.width = src.width; v.height = src.height; v.getContext('2d').drawImage(src, 0, 0); q = src.__body = {k:k, v:v, rest:!!o.rest}; }
    o.live = src; if(C.save && C.save.calm) o.still = 1; return draw(c, q.v, x, y, w, h, t, o);
  };
  var HANG = {};
  C.lean = function(c, id, x, y, k){
    if(C.save && C.save.calm) return 0; var n = performance.now()/1000, q = HANG[id]; if(!q || n - q.n > .25) q = HANG[id] = {n:n - .016, x:x, y:y, a:0, b:0, va:0, vb:0};
    var dt = Math.min(.04, Math.max(.001, n - q.n)), steps = Math.max(1, Math.round(dt/.008)), h = dt/steps, tx = Math.max(-1, Math.min(1, (x - q.x)/dt/620)), ty = Math.max(-1, Math.min(1, (y - q.y)/dt/620)); q.n = n; q.x = x; q.y = y;
    for(var i = 0; i < steps; i++){ q.va += ((tx - q.a)*150 - q.va*13)*h; q.vb += ((ty - q.b)*150 - q.vb*13)*h; q.a += q.va*h; q.b += q.vb*h; }
    var a = q.a*.62*(k || 1), b = q.b*.50*(k || 1); c.translate(x, y); c.transform(Math.cos(a), -.16*Math.sin(a) - .10*q.a*(k || 1), -.14*Math.sin(b)*Math.sign(q.a || 1), Math.cos(b), 0, 0); c.translate(-x, -y); return q.a;
  };

  function ctx(){ return start() ? {gl:gl, cv:cv, fit:function(w, h){ if(cv.width < w || cv.height < h){ cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } last = null; }, done:function(){ gl.useProgram(PRG); last = null; }} : null; }
  window.DetourSolid = {ctx:ctx, draw:draw, ok:function(){ return start(); }};
})();
