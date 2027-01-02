







(function(){
  'use strict';
  var C = window.Core, AL = 10.5*Math.PI/180, CY = 300, D = 2730, H0 = 612, pr = null, U = null, VB = null, IB = null, TX = null, N = 0, bad = false, tex = null;
  var P = [[0,0],[1.5,22],[5,37],[12,47],[20,51.5],[40,58],[60,64],[80,70],[97,75],[99.5,80],[120,86.7],[140,92.7],[160,97.3],[167,99],[171,97],[180,100],[200,107],[220,112.5],[240,118],[260,123],[280,128.5],[300,133.7],[318,138],[323,143],[340,146.5],[360,150.5],[380,154],[398,157],[403,155],[409,158],[414,166],[418,177],[423,181],[432,181.5],[440,179],[446,172],[450,150],[451,60],[451.5,0]];
  var ROWS = [0,2,6,12,20,32,46,60,76,92,97.5,100,112,126,140,154,166,170,174,184,194,204,214,224,234,244,254,264,274,284,294,304,314,319,324,336,350,364,378,392,399,404,408,413,417,421,426,432,438,443,447,450,451,451.5];
  var ARM = [[-104,300,14],[-117,309,22],[-138,330,24.5],[-158,352,24.5],[-175,374,23],[-187,393,20.5],[-194,407,19],[-197.5,417,17.5],[-198.5,424,11],[-198.5,429,2]];

  var HX = -198.5, HY = 432, FING = [[-20, 15, -17, 25, 10], [-6.9, 21, -5.5, 30, 10.6], [6.9, 21, 5.5, 30, 10.6], [20, 15, 17, 24, 10], [18, -9, 60, 31, 11.4]];
  function yf(y){ return (CY - y)/Math.cos(AL); }
  function lin(T, x, k){ for(var i = 1; i < T.length; i++) if(x <= T[i][0]) return T[i - 1][k] + (T[i][k] - T[i - 1][k])*(x - T[i - 1][0])/(T[i][0] - T[i - 1][0]); return T[T.length - 1][k]; }
  function ss(a, b, x){ x = Math.max(0, Math.min(1, (x - a)/(b - a))); return x*x*(3 - 2*x); }
  function build(){
    var V = [], I = [];

    function sheet(rows, cols, part, uv, f, vOf){
      var b = V.length/10, i, j; for(i = 0; i < rows; i++) for(j = 0; j <= cols; j++){ var q = f(i, j/cols); V.push(q[0], q[1], q[2], q[3], q[4], q[5], uv[0] + (uv[2] - uv[0])*j/cols, uv[1] + (uv[3] - uv[1])*(vOf ? vOf(i) : i/(rows - 1)), part, q[6] || 0); }
      for(i = 0; i < rows - 1; i++) for(j = 0; j < cols; j++){ var a = b + i*(cols + 1) + j, d = a + cols + 1; I.push(a, d, a + 1, a + 1, d, d + 1); }
    }
    var S = []; (function(){ for(var y = 0; y <= 452; y += 2){ var s = 0, w = 0; for(var k = -18; k <= 18; k += 2){ var g = 1 + Math.cos(k/19*Math.PI); s += g*lin(P, Math.max(0, Math.min(451, y + k)), 1); w += g; } S.push([y, s/w]); } })();
    sheet(ROWS.length, 80, 0, [.5/1024, 1/1024, 1023.5/1024, 558/1024], function(i, u){
      var y = ROWS[i], a = -Math.PI + 2*Math.PI*u, r = lin(P, y, 1), Y = yf(y), b = 0, sn = Math.sin(a), cs = Math.cos(a);
      if(cs > 0) [-1, 1].forEach(function(s){ [[57.5, 242, 33, 38, 14], [61, 181, 22, 11, 7], [88, 292, 23, 18, 4]].forEach(function(q){ var f = Math.pow((r*sn - s*q[0])/q[2], 2) + Math.pow((Y - yf(q[1]))/q[3], 2); if(f < 1) b = Math.max(b, q[4]*Math.sqrt(1 - f)); }); });
      var dr = (lin(S, Math.min(450, y + 3), 1) - lin(S, Math.max(0, y - 3), 1))/(yf(y + 3) - yf(y - 3)), l = Math.sqrt(1 + dr*dr); return [(r + b)*sn, Y, (r + b)*cs, sn/l, -dr/l, cs/l];
    }, function(i){ return ROWS[i]/451.5; });
    [1, -1].forEach(function(s, w){
      var m = 24; function sp(t){ var k = t*(ARM.length - 1), i = Math.min(ARM.length - 2, k | 0), f = k - i; return [0, 1, 2].map(function(q){ return ARM[i][q] + (ARM[i + 1][q] - ARM[i][q])*f; }); }
      sheet(m, 22, 1 + w, [w*.25 + .004, 560/1024 + .004, w*.25 + .246, 690/1024], function(i, u){
        var t = i/(m - 1), p = sp(t), a = sp(Math.max(0, t - .04)), b = sp(Math.min(1, t + .04)), tx = b[0] - a[0], ty = yf(b[1]) - yf(a[1]), l = Math.hypot(tx, ty) || 1, q = 2*Math.PI*u, c0 = Math.cos(q)*p[2], z = Math.sin(q)*p[2]*1.06; tx /= l; ty /= l;
        var x = p[0] - ty*c0, y = yf(p[1]) + tx*c0, nx = -ty*Math.cos(q), ny = tx*Math.cos(q), nz = Math.sin(q), e = ss(.86, 1, t); nx = nx*(1 - e) + tx*e; ny = ny*(1 - e) + ty*e; nz *= 1 - .7*e; l = Math.hypot(nx, ny, nz) || 1; return [s*x, y, z + 2, s*nx/l, ny/l, nz/l, ss(.30, .62, t)];
      });

      var hy = yf(HY), PU = [w*.25 + .02, .56, w*.25 + .12, .62];
      sheet(11, 18, 1 + w, PU, function(i, u){ var a = Math.PI*i/10, q = 2*Math.PI*u, sa = Math.sin(a), x = sa*Math.cos(q), y = Math.cos(a), z = sa*Math.sin(q), nx = x/27, ny = y/26, nz = z/18, l = Math.hypot(nx, ny, nz) || 1; return [s*(HX + 27*x), hy + 26*y, 18*z, s*nx/l, ny/l, nz/l, 2]; });
      FING.forEach(function(g, fi){
        var an = g[2]*Math.PI/180, dx = Math.sin(an), dy = -Math.cos(an), th = fi === 4 ? 1 : 0;
        sheet(9, 12, 1 + w, PU, function(i, u){ var k = i/8, q = 2*Math.PI*u, L = g[3] + g[4], d = k*L, e = Math.max(0, d - g[3])/g[4], r = g[4]*(1 - .10*Math.min(1, d/g[3]))*Math.sqrt(Math.max(0, 1 - e*e)), co = Math.cos(q), si = Math.sin(q), x = g[0] + dx*d - dy*co*r, y = -g[1] + dy*d + dx*co*r, z = si*r, nx = -dy*co*(1 - e) + dx*e, ny = dx*co*(1 - e) + dy*e, nz = si*(1 - e), l = Math.hypot(nx, ny, nz) || 1; return [s*(HX + x), hy + y, z, s*nx/l, ny/l, nz/l, 3 + th]; });
      });
      sheet(12, 24, 3, [.5 + w*.25 + .004, 816/1024 + .004, .5 + w*.25 + .246, 944/1024 - .004], function(i, u){
        var h = i/11, a = -Math.PI + 2*Math.PI*u, f = ss(.42, .78, h), en = Math.sqrt(1 - .5*Math.pow(Math.max(0, (h - .8)/.2), 2)), sn = Math.sin(a), cs = Math.cos(a), dn = .75*f*(h < .85 ? 1 : -.4), l = Math.sqrt(1 + dn*dn); return [s*(-57 - 3*f) + (33 + 14*f)*en*sn, -150 - 71.4*h, (33 + 26*f)*en*cs + 12*f, sn/l, dn/l, cs/l];
      });
    });
    var Q = [[0,0,1],[.6,0,1],[.9,0,1],[.97,-2.2,.75],[1,-8,.25],[1.006,-20,0],[1,-32,-.25],[.97,-37.8,-.75],[.9,-40,-1],[0,-40,-1]];
    sheet(Q.length, 64, 4, [.504, 560/1024 + .004, .996, 816/1024 - .004], function(i, u){ var a = -Math.PI + 2*Math.PI*u, sn = Math.sin(a), cs = Math.cos(a), w = 13, r = 166/Math.pow(Math.pow(Math.abs(sn), w) + Math.pow(Math.abs(cs), w), 1/w), k = Q[i][0], n = Q[i][2], ax = Math.pow(Math.abs(sn), 6), az = Math.pow(Math.abs(cs), 6), l = Math.hypot(ax, az) || 1, o = Math.sqrt(1 - n*n); return [k*r*sn, -221.4 + Q[i][1], k*r*cs, o*ax/l*Math.sign(sn), n, o*az/l*Math.sign(cs)]; });
    return {V:new Float32Array(V), I:new Uint16Array(I)};
  }
  var VS = 'attribute vec3 p;attribute vec3 n;attribute vec2 u;attribute vec2 k;uniform vec4 A;uniform vec4 B;uniform vec4 M;uniform vec3 G;varying vec2 v;varying vec3 m;varying vec3 r;varying float q;' +
    'vec2 rot(vec2 a,float t){float c=cos(t),s=sin(t);return vec2(a.x*c-a.y*s,a.x*s+a.y*c);}' +
    'void main(){vec3 a=p,o=n;v=u;q=k.x;r=p;' +
    'if(k.x>.5&&k.x<2.5){float s=k.x<1.5?1.:-1.,t=k.x<1.5?B.x:B.y,e=k.x<1.5?B.z:B.w,w=min(k.y,1.);if(k.y>1.5){vec3 h=vec3(-s*198.5,-134.25,0.);float cl=k.x<1.5?G.y:G.z;if(k.y>2.5&&k.y<3.5){a.y=mix(a.y,h.y-8.+(a.y-h.y+8.)*.34,cl);a.z*=1.+.95*cl;a.x=mix(a.x,h.x+(a.x-h.x)*.92,cl);}float f=mix(.95,3.1416,clamp((abs(t)-.25)/1.05,0.,1.)),cf=cos(f),sf=sin(f);vec2 g=vec2((a.x-h.x)*s,a.z),go=vec2(o.x*s,o.z);g=vec2(g.x*cf-g.y*sf,g.x*sf+g.y*cf);go=vec2(go.x*cf-go.y*sf,go.x*sf+go.y*cf);a.x=h.x+g.x*s;a.z=g.y+2.;o.x=go.x*s;o.z=go.y;}vec2 el=vec2(-s*172.,-73.);a.xy=el+rot(a.xy-el,-s*e*w);o.xy=rot(o.xy,-s*e*w);vec2 sh=vec2(-s*112.,-6.);a.xy=sh+rot(a.xy-sh,-s*t);o.xy=rot(o.xy,-s*t);}' +
    'if(k.x<2.5){vec2 c=vec2(0.,-150.);a.xy=c+rot(a.xy-c,M.z);o.xy=rot(o.xy,M.z);a.zy=c+rot(a.zy-c,-M.y);o.zy=rot(o.zy,-M.y);a.y=-221.+(a.y+221.)*(1.+M.w);a.xz*=1.-.45*M.w;}' +
    'if(k.x>2.5&&k.x<3.5){a.y=-221.4+(a.y+221.4)*(1.+M.w);}a.y+=G.x;' +
    'a.xz=vec2(a.x*cos(M.x)+a.z*sin(M.x),-a.x*sin(M.x)+a.z*cos(M.x));o.xz=vec2(o.x*cos(M.x)+o.z*sin(M.x),-o.x*sin(M.x)+o.z*cos(M.x));' +
    'float ca=.98325,sa=.18224;vec3 e=vec3(a.x,a.y*ca-a.z*sa,a.y*sa+a.z*ca);m=vec3(o.x,o.y*ca-o.z*sa,o.y*sa+o.z*ca);float z=2730./(2730.-e.z);' +
    'gl_Position=vec4((e.x*z)*A.x,(e.y*z+A.y)*A.z-1.,-e.z*.0012,1.);}';
  var FS = 'precision mediump float;uniform sampler2D T;uniform vec4 F;uniform vec3 Q;uniform vec4 W;uniform sampler2D E;uniform vec3 J;uniform vec3 D;uniform vec4 R;varying vec2 v;varying vec3 m;varying vec3 r;varying float q;' +
    'float el(vec2 c,vec2 s){vec2 d=(v-c)/s;return dot(d,d);}' +
    'void main(){vec3 c=texture2D(T,v,-.85).rgb;vec3 o=vec3(.86,.38,.14);float cream=0.;' +
    'if(q<.5&&J.z>.01){vec2 t=vec2((v.x-.32778)/.34444,(v.y-.19038)/.20372);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float e=smoothstep(0.,.05,t.x)*smoothstep(1.,.95,t.x)*smoothstep(0.,.03,t.y)*smoothstep(1.,.97,t.y);c=mix(c,texture2D(E,(J.xy+t*vec2(.99,.985)+vec2(.004,.007))*vec2(.33301,.5),-.7).rgb,e*J.z);}}' +
    'if(q<.5){' +
      'float B=max(F.x,v.x<.5?F.z:0.);if(B>.01){float a=min(el(vec2(.4102,.2734),vec2(.0555,.0415)),el(vec2(.5898,.2734),vec2(.0555,.0415)));float h=(v.y-.232)/.083;float lid=mix(-.05,1.02,B);float w=(1.-smoothstep(.96,1.05,a))*(1.-smoothstep(lid-.03,lid+.01,h));c=mix(c,o*(.96+.10*h),w);float dx=(v.x-(v.x<.5?.4102:.5898))/.0555;float ln=(1.-smoothstep(.035,.075,abs(h-(F.y>.5?.42+.34*dx*dx:.72-.30*dx*dx))))*(1.-smoothstep(.78,.92,abs(dx)))*smoothstep(.75,.95,B);c=mix(c,vec3(.27,.11,.08),ln);}' +
      'if(F.y>.01){float w=.038+.012*F.y;vec2 d=vec2((v.x-.5)/w,(v.y-.3185)/(.010+.050*F.y));float in_=step(0.,d.y)*(1.-smoothstep(.90,1.04,d.x*d.x+d.y*d.y))*(1.-smoothstep(.9,1.,abs(d.x)));in_*=smoothstep(0.,.35,F.y);vec3 mo=vec3(.32,.09,.07);float tg=1.-smoothstep(.85,1.05,(d.x*d.x)/.45+(d.y-1.02)*(d.y-1.02)/.30);mo=mix(mo,vec3(.86,.36,.33),tg);mo*=.75+.35*d.y;c=mix(c,mo,in_);}' +
    '}' +
    'vec3 n=normalize(m);float L=.70+.235*n.x+.47*n.y+.33*n.z;' +
    'if(q>2.5&&q<3.5)L*=.72*mix(.42,1.,smoothstep(-158.,-186.,r.y))*mix(1.,.66,smoothstep(-206.,-221.,r.y));' +
    'if(q>3.5){float d=length(r.xz*vec2(.92,1.));L*=.93-.36*(1.-smoothstep(70.,190.,d))*step(-226.,r.y);vec2 ft=vec2(abs(r.x)-60.,r.z-10.);L*=1.-.34*(1.-smoothstep(44.,72.,length(ft*vec2(1.,.85))))*step(-226.,r.y);}' +
    'if(q<.5&&r.y<-125.)L*=mix(1.,.62,smoothstep(-128.,-152.,r.y)*step(r.y,-141.));' +
    'float sp=pow(max(0.,dot(n,normalize(vec3(-.42,.62,.66)))),22.);L=clamp(1.02+(L-1.)*.86,.46,1.34);c=c*L*mix(vec3(1.,.87,.86),vec3(1.),clamp(L,0.,1.))+sp*.10+vec3(.0,.002,.030)*smoothstep(.12,.45,c.r-c.b);c*=mix(D,vec3(1.),smoothstep(.58,1.04,L))*mix(D,vec3(1.),.45+.55*smoothstep(-225.,40.,r.y));c+=R.rgb*R.a*pow(1.-clamp(n.z,0.,1.),2.6);c*=Q;c=mix(c,W.rgb,W.a);gl_FragColor=vec4(c,1.);}';
  function start(gl){
    if(pr || bad) return !!pr; tex = tex || C.uiImg('tc3d'); if(!tex) return false;
    try {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(q){ var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      ['p', 'n', 'u', 'k'].forEach(function(n, i){ gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link ' + gl.getProgramInfoLog(p));
      U = {}; 'A B M F G Q W T E J D R'.split(' ').forEach(function(n){ U[n] = gl.getUniformLocation(p, n); }); var g = build(); N = g.I.length;
      VB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bufferData(gl.ARRAY_BUFFER, g.V, gl.STATIC_DRAW); IB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.I, gl.STATIC_DRAW);
      TX = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TX); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.useProgram(p); gl.uniform1i(U.T, 0); gl.uniform1i(U.E, 1);
      pr = p; return true;
    } catch(e){ bad = true; if(window.console) console.log('TiCone3D ' + e.message); return false; }
  }

  var FT = null;
  function faces(gl){
    if(FT) return true; var im = C.uiImg('tc3f'); if(!im) return false; FT = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, FT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); return true; }

  function idle(t, o){
    var b = (t*1.0 + 1.3) % 4.3, look = Math.max(0, Math.sin(t*.55) - .80)*5, q = {yaw:.09*Math.sin(t*.8) + .34*look*(Math.sin(t*.137) > 0 ? 1 : -1), nod:-.03 + .02*Math.sin(t*.7),
              lean:.02*Math.sin(t*.9), sq:.008*Math.sin(t*2.1), armR:.05 + .02*Math.sin(t*1.9), armL:.05 + .02*Math.sin(t*1.9 + 1), bendR:0, bendL:0, blink:b < .16 ? Math.sin(b/.16*Math.PI) : 0, joy:0, up:0};
    if(o) for(var k in o) if(o[k] != null) q[k] = o[k]; return q;
  }
  function draw(c, x, y, h, t, o){
    if(!window.DetourSolid || !DetourSolid.ctx) return false; var X = DetourSolid.ctx(); if(!X || !X.gl || !start(X.gl)) return false; var gl = X.gl, cv = X.cv, q = o && o.still ? idle(0, {yaw:0, nod:0, lean:0, blink:0}) : idle(t, null), k; if(o) for(k in o) if(o[k] != null) q[k] = o[k];
    var fa = q.face; if(fa != null && !faces(gl)) return false; if(fa != null){ q.joy = 0; q.wink = 0; if(fa === 2 || fa === 5) q.blink = 0; }
    var tm = c.getTransform ? c.getTransform() : {a:2, b:0}, z = Math.min(4, Math.max(.5, Math.hypot(tm.a, tm.b))), bh = h*1.62, bw = h*1.36, pw = Math.ceil(bw*z), ph = Math.ceil(bh*z); X.fit(pw + 3, ph + 3); bw = pw/z; bh = ph/z;
    var s = h/H0, up = (q.up || 0)*H0; gl.viewport(0, 0, pw, ph); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.uniform3f(U.J, fa == null ? 0 : fa % 3, fa == null ? 0 : Math.floor(fa/3), fa == null ? 0 : q.mix == null ? 1 : q.mix); if(fa != null){ gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, FT); gl.activeTexture(gl.TEXTURE0); } gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, TX); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); for(k = 0; k < 4; k++) gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 40, 32);
    gl.uniform4f(U.A, 2*s/bw, 306 + 8, 2*s/bh, 0); gl.uniform4f(U.B, q.armR*2.35, q.armL*2.35, (q.bendR || 0)*1.3, (q.bendL || 0)*1.3); gl.uniform4f(U.M, q.yaw, q.nod, q.lean, q.sq); gl.uniform4f(U.F, q.blink, q.joy, q.wink || 0, 0); gl.uniform3f(U.G, up, q.fistR || 0, q.fistL || 0);
    var tn = q.tint || [1, 1, 1], ar = q.air || [0, 0, 0, 0]; gl.uniform3f(U.Q, tn[0], tn[1], tn[2]); gl.uniform4f(U.W, ar[0], ar[1], ar[2], ar[3]); var sd = q.shade || [1, 1, 1], ri = q.rim || [0, 0, 0, 0]; gl.uniform3f(U.D, sd[0], sd[1], sd[2]); gl.uniform4f(U.R, ri[0], ri[1], ri[2], ri[3]); gl.drawElements(gl.TRIANGLES, N, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3); X.done(); c.drawImage(cv, 0, cv.height - ph, pw, ph, x - bw/2, y + 8*s - bh, bw, bh); return true;
  }

  var WK = [.80, .22, .07, 0];
  var MOOD = {
    tc_rest:function(){ return {}; }, tc_rest_b:function(){ return {blink:1}; }, tc_rest_o:function(){ return {joy:.45}; },
    tc_wave1:function(t){ return {armR:.82 + .10*Math.sin(t*7), bendR:.10 + .28*Math.sin(t*7 + .7), lean:.03*Math.sin(t*3.5), joy:.55}; },
    tc_cheer_m:function(t){ return {armR:.93 + .06*Math.sin(t*9), armL:.93 + .06*Math.sin(t*9 + 1.2), bendR:.18*Math.sin(t*9 + .5), bendL:.18*Math.sin(t*9 + 1.7), joy:1, sq:.03*Math.sin(t*9)}; },
tc_laugh:function(t){ return {face:5, nod:-.07 + .03*Math.sin(t*12), sq:.02*Math.sin(t*12), armR:.22, armL:.22, bendR:-.5, bendL:-.5}; },

    tc_sad:function(t){ return {face:0, nod:.10 + .02*Math.sin(t*1.1), lean:.025*Math.sin(t*.8), armR:.01, armL:.01, sq:-.02 + .008*Math.sin(t*1.6), yaw:.10*Math.sin(t*.5)}; },
    tc_amazed:function(t){ return {face:1, nod:-.05, armR:.34 + .02*Math.sin(t*5), armL:.34 + .02*Math.sin(t*5 + 1), bendR:.55, bendL:.55, sq:.03 + .012*Math.sin(t*4), yaw:.08*Math.sin(t*.9)}; },
    tc_proud:function(t){ return {face:2, nod:-.06 + .02*Math.sin(t*2), armR:.16, armL:.16, bendR:-.35, bendL:-.35, lean:.03*Math.sin(t*1.6), sq:.015*Math.sin(t*2.4), yaw:.12*Math.sin(t*.7)}; },
    tc_clap:function(t){ return {face:2, armR:.72 + .07*Math.sin(t*9), armL:.72 + .07*Math.sin(t*9), bendR:-.30 - .22*Math.sin(t*9), bendL:-.30 - .22*Math.sin(t*9), sq:.02*Math.sin(t*9), nod:-.04}; },
    tc_thumb:function(t){ return {face:2, armR:.80 + .03*Math.sin(t*3.2), bendR:.18, lean:.045, yaw:.10*Math.sin(t*.9)}; },
    tc_shrug:function(t){ return {face:3, armR:.49 + .035*Math.sin(t*2), armL:.49 + .035*Math.sin(t*2 + .3), bendR:.56, bendL:.56, lean:.03*Math.sin(t*1.2), nod:.02}; },
    tc_sleep:function(t){ return {face:4, nod:.07 + .04*Math.sin(t*1.2), lean:.05*Math.sin(t*.6), armR:.02, armL:.02, sq:-.012 + .016*Math.sin(t*1.2), yaw:.06*Math.sin(t*.4)}; },

    tc_wink:function(t){ return {armR:WK[0] + .04*Math.sin(t*3.4), bendR:WK[1] + .05*Math.sin(t*3.4), wink:1, joy:.75, lean:.05, yaw:.10*Math.sin(t*.9)}; },
    tc_think:function(t){ return {armR:WK[2] + .02*Math.sin(t*1.8), bendR:WK[3], yaw:-.34 + .10*Math.sin(t*.8), nod:-.09, lean:-.03, joy:0}; },
    tc_point:function(t){ return {armL:.56 + .035*Math.sin(t*4.2), bendL:.05*Math.sin(t*4.2), yaw:.22, joy:.4 + .2*Math.sin(t*2.1), lean:.03}; },
    tc_talk:function(t){ return {joy:.30 + .30*Math.sin(t*11)*Math.sin(t*3.1), armR:.28 + .10*Math.sin(t*2.6), bendR:.5}; }
  };

  MOOD.tc_look = function(t){ return {nod:-.13 + .02*Math.sin(t*1.1), yaw:.30 + .12*Math.sin(t*.7), joy:.12, armR:.07, armL:.07, lean:-.02}; }; MOOD.tc_gaze = function(t){ return {nod:-.15 + .015*Math.sin(t*.9), yaw:.22 + .08*Math.sin(t*.5), joy:.25, armR:.06, armL:.06}; }; MOOD.tc_lone = MOOD.tc_sad;
  MOOD.tc_wow = MOOD.tc_amazed; ['tc_wave', 'tc_wave1_m', 'tc_wave1_b', 'tc_wave2', 'tc_wave3', 'tc_wave_b'].forEach(function(k){ MOOD[k] = MOOD.tc_wave1; }); MOOD.tc_cheer = MOOD.tc_jump = MOOD.tc_party = MOOD.tc_air = MOOD.tc_cheer_m; MOOD.tc_walk1 = MOOD.tc_walk2 = MOOD.tc_rest;

  C.ticone = function(c, name, x, y, h, t, o){ var f = MOOD[name], q, k; if(!f || !window.TiCone3D || !TiCone3D.ready()) return false; if(C.save && C.save.calm) o = Object.assign({still:1}, o); q = o && o.still ? f(0) : f(t); for(k in o) q[k] = o[k]; return draw(c, x, y, h, t, q); };
  C.ticone.mood = function(n){ return !!MOOD[n]; };


  var LOOP = {tc_wave1:[Math.PI*2/3.5, 18], tc_cheer_m:[Math.PI*2/9, 10], tc_point:[Math.PI*2/2.1, 16], tc_rest:[Math.PI*2/2, 12], tc_rest_b:[Math.PI*2/2, 12], tc_amazed:[Math.PI*2/4, 14]}, KEEP = {}, made = 0, madeAt = 0;
  C.ticoneLoop = function(c, name, x, y, h, t, o){
    var P = LOOP[name], f = MOOD[name], z, key, K, n, i, w, hh, v; if(!P || !f || !window.TiCone3D || !TiCone3D.ready()) return false; if(C.save && C.save.calm) t = 0;
    z = Math.min(3.5, Math.max(1, window.devicePixelRatio || 1)); h = Math.round(h); key = name + (o && o.left ? 'l' : '') + h; K = KEEP[key]; if(!K){ if(Object.keys(KEEP).length > 14) KEEP = {}; K = KEEP[key] = []; }
    n = P[1]; i = Math.floor(((t % P[0]) + P[0]) % P[0]/P[0]*n) % n; w = h*1.44; hh = h*1.56;
    if(!K[i]){
      var now = performance.now(); if(now - madeAt > 10){ made = 0; madeAt = now; } if(made >= 2 && K.some(function(q){ return q; })){ for(var d = 1; d < n; d++) if(K[(i + n - d) % n]){ i = (i + n - d) % n; break; } }
      else { made++; v = document.createElement('canvas'); v.width = Math.ceil(w*z); v.height = Math.ceil(hh*z); var g = v.getContext('2d'), tt = i/n*P[0], q = Object.assign({still:1}, name === 'tc_rest' || name === 'tc_rest_b' ? {lean:.022*Math.sin(tt*2), sq:.012*Math.sin(tt*2 + 1), yaw:.05*Math.sin(tt*2)} : null, f(tt)); if(o && o.left){ var a = q.armL, b = q.bendL; q.armL = q.armR == null ? .05 : q.armR; q.bendL = q.bendR || 0; q.armR = a == null ? .05 : a; q.bendR = b || 0; q.yaw = -(q.yaw || 0); q.lean = -(q.lean || 0); }
        g.scale(v.width/w, v.height/hh); if(!draw(g, w/2, hh - h*.06, h, tt, q)) return false; K[i] = v; }
    }
    c.drawImage(K[i], x - w/2, y + h*.06 - hh, w, hh); return true;
  };
  window.TiCone3D = {draw:draw, idle:idle, ready:function(){ C.uiImg('tc3d'); return !bad && !!C.uiImg('tc3d') && !!window.DetourSolid && DetourSolid.ok(); }};
})();
