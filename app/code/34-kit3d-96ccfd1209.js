















(function(){
  'use strict';
  var C = window.Core;
  var shared = null;
  var CFG = {gl1:false, aa:true};
  var HOUSE = ['#d9574e','#e2a33b','#3fa3a3','#8f5fa8','#4a7fc1','#c96f3f'];
  var AWNING = ['#e04a4a','#2f8f6f','#3769c4','#e09a22'];


  function available(){
    if(!window.THREE) return false;
    if(shared === false) return false;
    if(shared) return !shared.lost && q.level < QUALITY.length;
    try {
      var cv = document.createElement('canvas'), ro = {canvas:cv, antialias:CFG.aa, alpha:true};

      if(CFG.gl1){ var c1 = cv.getContext('webgl', {antialias:CFG.aa, alpha:true}) || cv.getContext('experimental-webgl', {antialias:CFG.aa, alpha:true}); if(c1) ro.context = c1; }
      var r = new THREE.WebGLRenderer(ro);
      r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
      var me = shared = {renderer:r, canvas:cv, w:0, h:0, lost:false};

      cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); me.lost = true; if(shared === me) window.dispatchEvent(new CustomEvent('detour-gl', {detail:'lost'})); });
      cv.addEventListener('webglcontextrestored', function(){ me.lost = false; if(shared !== me) return; envs = {}; window.dispatchEvent(new CustomEvent('detour-gl', {detail:'back'})); });
      return true;
    } catch(e){ shared = false; return false; }
  }


  function revive(){
    if(!shared || !shared.lost) return true;
    var old = shared; shared = null; envs = {};
    if(!available() || !shared || shared.renderer.getContext().isContextLost()){ shared = old; return false; }
    try { old.renderer.dispose(); } catch(e){}
    q.skip = 14; window.dispatchEvent(new CustomEvent('detour-gl', {detail:'back'})); return true;
  }




  var TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var QUALITY = TOUCH ? [{px:1.1e6, map:1024}, {px:0.75e6, map:1024}, {px:0.45e6, map:0}]
                      : [{px:1.5e6, map:2048}, {px:0.9e6, map:1024}, {px:0.5e6, map:0}];
  var q = {level:0, locked:false, last:0, sum:0, n:0, skip:14, onChange:null, cap:0};
  function quality(){ return QUALITY[Math.min(q.level, QUALITY.length - 1)]; }
  function watchFrames(){
    var now = performance.now(), gap = now - q.last; q.last = now;
    if(q.locked || gap > 250 || gap <= 0) return;
    if(q.skip > 0){ q.skip--; return; }
    q.sum += gap; q.n++;
    if(q.n < 40) return;
    var avg = q.sum/q.n; q.sum = 0; q.n = 0;

    if(avg > Math.max(36, q.cap + 14) && q.level < QUALITY.length){
      q.level++; q.skip = 14;
      if(q.onChange) setTimeout(q.onChange, 0);
    }
  }


  function render(scene, cam, w, h, timed, o){
    var s = shared, r = s.renderer, raw = o && o.raw;
    if(s.w !== w || s.h !== h){ r.setSize(w, h, false); s.w = w; s.h = h; }
    r.outputEncoding = FX.pbr && !raw ? THREE.sRGBEncoding : THREE.LinearEncoding;
    r.toneMapping = FX.pbr && !raw ? THREE.CustomToneMapping : THREE.NoToneMapping;
    r.toneMappingExposure = FX.exposure;
    if(o && o.post && FX.pbr && !raw && o.post.ok()) o.post.render(scene, cam, w, h);
    else r.render(scene, cam);
    if(timed) watchFrames();
    return s.canvas;
  }








  var GRADE = {
    uniforms:{tDiffuse:{value:null}, res:{value:null}, exposure:{value:1}, focusY:{value:0.5}, band:{value:0.3},
              blur:{value:0}, vignette:{value:0}, sat:{value:0.92}, contrast:{value:1.0}},
    vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
    fragmentShader:[
      'uniform sampler2D tDiffuse; uniform vec2 res; uniform float exposure, focusY, band, blur, vignette, sat, contrast; varying vec2 vUv;',
      'vec3 neutral(vec3 color){ color *= exposure; float x = min(color.r, min(color.g, color.b)); float off = x < 0.08 ? x - 6.25*x*x : 0.04; color -= off;',
      '  float peak = max(color.r, max(color.g, color.b)); if(peak < 0.76) return color; float d = 0.24; float np = 1.0 - d*d/(peak + d - 0.76);',
      '  color *= np/peak; float g = 1.0 - 1.0/(0.15*(peak - np) + 1.0); return mix(color, vec3(np), g); }',
      'vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }',
      'void main(){',
      '  vec4 base = texture2D(tDiffuse, vUv);',
      '  float t = clamp((abs(vUv.y - focusY) - band)/0.35, 0.0, 1.0);',
      '  float r = t*t*blur;',
      '  vec4 acc = base;',
      '  if(r > 0.35){',
      '    vec2 px = r/res; acc = base*0.2;',
      '    for(int i = 0; i < 12; i++){ float a = float(i)*2.39996; float k = sqrt((float(i) + 0.5)/12.0);',
      '      acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a))*px*k)*(0.8/12.0); }',
      '  }',
      '  vec3 c = neutral(acc.rgb);',
      '  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, sat), 0.0);',
      '  c = toSRGB(c); vec3 g2 = clamp((c - 0.5)*contrast + 0.5, 0.0, 1.0); c = mix(c, g2, clamp(acc.a, 0.0, 1.0));',
      '  c = c*0.93 + vec3(0.07, 0.06, 0.08);',
      '  vec2 q = vUv - 0.5; c *= 1.0 - vignette*smoothstep(0.35, 0.85, length(q*vec2(1.0, 1.25)));',
      '  gl_FragColor = vec4(c, acc.a);',
      '}'].join('\n')
  };
  var FXDBG = {};
  function postFX(o){
    var p = {comp:null, w:0, h:0, cam:null};
    if(FXDBG.nosao) o.sao = null; if(FXDBG.nobloom) o.bloom = null; if(FXDBG.notilt) o.tilt = null;
    p.ok = function(){ return FX.pbr && (!o.live || (FX.post && q.level === 0)) && !!THREE.EffectComposer; };
    function build(w, h, cam){
      p.dispose();
      var r = shared.renderer, gl2 = r.capabilities.isWebGL2;
      var hdr = gl2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));

      var opts = {type:hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, format:THREE.RGBAFormat, depthBuffer:true, stencilBuffer:true};





      var samples = o.noMsaa ? 0 : TOUCH ? 2 : 4, rt;
      if(gl2 && THREE.WebGLMultisampleRenderTarget && samples){ rt = new THREE.WebGLMultisampleRenderTarget(w, h, opts); rt.samples = samples; }
      else rt = new THREE.WebGLRenderTarget(w, h, opts);
      var spare = new THREE.WebGLRenderTarget(w, h, {type:opts.type, format:THREE.RGBAFormat, depthBuffer:false, stencilBuffer:false});
      p.comp = new THREE.EffectComposer(r, spare);
      p.comp.renderTarget2.dispose(); p.comp.renderTarget2 = rt;
      p.comp.writeBuffer = spare; p.comp.readBuffer = rt;
      p.comp.setPixelRatio(1); p.comp.setSize(w, h);
      p.rp = new THREE.RenderPass(null, null); p.comp.addPass(p.rp);
      if(o.sao && !TOUCH){
        p.sao = new THREE.SAOPass(new THREE.Scene(), cam, false, true, new THREE.Vector2(w, h));
        var sp = p.sao.params;
        sp.saoBias = 0.5; sp.saoIntensity = o.sao.intensity; sp.saoScale = o.sao.scale; sp.saoKernelRadius = o.sao.radius || 24;
        sp.saoMinResolution = 0; sp.saoBlur = true; sp.saoBlurRadius = 4; sp.saoBlurStdDev = 2.5; sp.saoBlurDepthCutoff = 0.01;
        p.comp.addPass(p.sao);
      }
      if(o.bloom){
        p.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), o.bloom.strength, o.bloom.radius, o.bloom.threshold);
        var bm = p.bloom.materialCopy;
        bm.blending = THREE.CustomBlending; bm.blendEquation = THREE.AddEquation;
        bm.blendSrc = THREE.OneFactor; bm.blendDst = THREE.OneFactor; bm.blendSrcAlpha = THREE.ZeroFactor; bm.blendDstAlpha = THREE.OneFactor;
        p.comp.addPass(p.bloom);
      }
      p.grade = new THREE.ShaderPass(GRADE); p.grade.needsSwap = false; p.comp.addPass(p.grade);
      p.w = w; p.h = h; p.cam = cam;
    }
    p.render = function(scene, cam, w, h){
      if(!p.comp || p.w !== w || p.h !== h || p.cam !== cam) build(w, h, cam);
      var r = shared.renderer;
      r.toneMapping = THREE.NoToneMapping; r.outputEncoding = THREE.LinearEncoding;
      p.rp.scene = scene; p.rp.camera = cam;
      if(p.sao){
        p.sao.scene = scene; p.sao.camera = cam;
        p.sao.saoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(cam.projectionMatrixInverse);
        p.sao.saoMaterial.uniforms.cameraProjectionMatrix.value = cam.projectionMatrix;
      }
      var u = p.grade.uniforms, m = window.Places ? window.Places.mood() : null;
      if(!u.res.value) u.res.value = new THREE.Vector2(); u.res.value.set(w, h); u.exposure.value = FX.exposure;
      u.focusY.value = o.tilt ? o.tilt.y : 0.5; u.band.value = o.tilt ? o.tilt.band : 1; u.blur.value = o.tilt ? o.tilt.amount*h/800 : 0;
      u.vignette.value = o.vignette || 0;
      u.sat.value = m && m.id === 'night' ? 1.0 : 0.92;
      p.comp.render();
    };
    p.dispose = function(){
      if(!p.comp) return;
      p.comp.renderTarget1.dispose(); p.comp.renderTarget2.dispose();
      p.comp.passes.forEach(function(ps){
        if(ps.dispose) ps.dispose();

        Object.keys(ps).forEach(function(k){
          var v = ps[k];
          if(v && (v.isWebGLRenderTarget || v.isMaterial) && v.dispose) v.dispose();
          if(v && v.isWebGLRenderTarget && v.depthTexture) v.depthTexture.dispose();
        });
        if(ps.fsQuad && ps.fsQuad.dispose) ps.fsQuad.dispose();
      });
      p.comp = null; p.sao = null; p.bloom = null; p.grade = null; p.rp = null;
    };
    return p;
  }

  function viewPixels(G){
    var cv = document.getElementById('cv');
    var w = cv && cv.width ? cv.width : Math.round(G.W*2), h = cv && cv.height ? cv.height : Math.round(G.H*2);
    var f = Math.min(1, Math.sqrt(quality().px/(w*h)));
    q.skip = 14;
    return {w:Math.max(2, Math.round(w*f)), h:Math.max(2, Math.round(h*f))};
  }











  var FX = {tier:'off', pbr:false, post:false, bevel:false, exposure:1.0, version:0};
  var mats = {}, geos = {}, envs = {};
  function setFX(tier){
    tier = tier === 'console' || tier === 'high' ? tier : 'off';
    if(tier === FX.tier) return false;
    FX.tier = tier; FX.pbr = tier !== 'off'; FX.post = tier === 'console'; FX.bevel = tier !== 'off';
    FX.version++;

    var k;
    for(k in mats) mats[k].dispose();
    for(k in geos) geos[k].dispose();
    for(k in envs) envs[k].dispose();
    mats = {}; geos = {}; envs = {}; sprites = {}; lmSprites = {};
    return true;
  }
  if(window.THREE && THREE.ShaderChunk && THREE.ShaderChunk.tonemapping_pars_fragment){

    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
      'vec3 CustomToneMapping( vec3 color ) { return color; }',
      ['vec3 CustomToneMapping( vec3 color ) {',
       '  color *= toneMappingExposure;',
       '  float x = min( color.r, min( color.g, color.b ) );',
       '  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;',
       '  color -= offset;',
       '  float peak = max( color.r, max( color.g, color.b ) );',
       '  if ( peak >= 0.76 ) {',
       '    float d = 0.24;',
       '    float newPeak = 1.0 - d * d / ( peak + d - 0.76 );',
       '    color *= newPeak / peak;',
       '    float g = 1.0 - 1.0 / ( 0.15 * ( peak - newPeak ) + 1.0 );',
       '    color = mix( color, vec3( newPeak ), g );',
       '  }',

       '  float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );',
       '  color = max( mix( vec3( l ), color, 0.9 ), 0.0 )*vec3( 1.03, 1.0, 0.95 );',
       '  return color*0.95 + vec3( 0.016, 0.013, 0.02 );',
       '}'].join('\n'));
  }
  /* ---------- painted surfaces ----------
     Small greyscale textures (sixteen now, more with each update), generated here at start-up (nothing to
     download, nothing to license): brick, greystone, wooden siding, roof
     shingles, concrete slabs, grass, leaves, wood, glass curtain wall, roof
     gravel, asphalt and snow. They multiply the colour a surface already has,
     so a red triplex becomes red brick and a grey sidewalk becomes slabs.
     The shader picks a projection from the surface's facing, so no model
     needs texture coordinates. Needs WebGL 2 (texture arrays); without it
     surfaces stay plain. */
  var TEX = {brick:1, stone:2, siding:3, shingle:4, concrete:5, grass:6, leaf:7, wood:8, panel:9, gravel:10, asphalt:11, snow:12, glass:13, clay:14, copper:15, cobble:16};
  var HAS_GL2 = (function(){ try { return !!document.createElement('canvas').getContext('webgl2'); } catch(e){ return false; } })();
  var texArr = null;
  function detailTextures(){
    if(texArr !== null) return texArr || null;
    texArr = false;
    if(!HAS_GL2 || !THREE.DataTexture2DArray) return null;
    var S = 256, L = 16, data = new Uint8Array(S*S*L), x, y, l;

    function hash(i, j, s2){
      var h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s2 | 0, 1442695041)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
      return (h >>> 0)/4294967296;
    }
    var lattices = {};
    function lattice(per, s2){
      var key = per*1000 + s2, L2 = lattices[key];
      if(!L2){ L2 = lattices[key] = new Float32Array(per*per); for(var q = 0; q < per*per; q++) L2[q] = hash(q % per, Math.floor(q/per), s2); }
      return L2;
    }
    function vnoise(px, py, per, s2){
      var fx = px/S*per, fy = py/S*per, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      tx = tx*tx*(3 - 2*tx); ty = ty*ty*(3 - 2*ty);
      var LT = lattice(per, s2), x0 = ix % per, x1 = (ix + 1) % per, y0 = (iy % per)*per, y1 = ((iy + 1) % per)*per;
      var a = LT[y0 + x0], b = LT[y0 + x1], c = LT[y1 + x0], d = LT[y1 + x1];
      return a + (b - a)*tx + (c - a)*ty + (a - b - c + d)*tx*ty;
    }
    function fbm(px, py, s2){ return vnoise(px, py, 4, s2)*0.5 + vnoise(px, py, 8, s2 + 1)*0.3 + vnoise(px, py, 32, s2 + 2)*0.2; }
    function grain(px, py, s2){ return hash(px, py, s2) - 0.5; }
    var CUTS = [[0, 96, 176], [0, 64, 160], [0, 112, 192], [0, 80, 144]];
    var PRINTS = [];
    for(var pk = 0; pk < 9; pk++){ var pa = hash(pk, 4, 65)*Math.PI; PRINTS.push({x:hash(pk, 1, 65)*S, y:hash(pk, 2, 65)*S, r:34 + hash(pk, 3, 65)*34, c:Math.cos(pa), s:Math.sin(pa)}); }
    function cell(l2, px, py){
      var v = 1, t, r, k, q, u;
      switch(l2){
        case 1:
          r = Math.floor(py/32); u = (px + (r % 2)*32) % 256; k = Math.floor(u/64); q = py % 32; t = u % 64;
          if(q < 4 || t < 4){ v = 1.12 + grain(px, py, 3)*0.05; break; }
          v = 0.86 + hash(k, r, 5)*0.2 + (fbm(px, py, 7) - 0.5)*0.08 + grain(px, py, 9)*0.04;
          if(q < 7) v += 0.06; if(q > 27) v -= 0.08; if(t > 59) v -= 0.06;
          break;
        case 2:
          r = Math.floor(py/64); q = py % 64;
          var cuts = CUTS[r], bx2 = 0, nx = 256;
          for(k = 0; k < cuts.length; k++){ if(px >= cuts[k]){ bx2 = cuts[k]; nx = k + 1 < cuts.length ? cuts[k + 1] : 256; } }
          t = px - bx2;
          if(q < 3 || t < 3){ v = 0.78; break; }
          v = 0.92 + hash(bx2, r, 11)*0.12 + (fbm(px, py, 13) - 0.5)*0.14 + grain(px, py, 15)*0.07;
          if(q < 7 || t < 7) v += 0.06; if(q > 59 || nx - px < 5) v -= 0.07;
          break;
        case 3:
          q = py % 32;
          v = 1.04 - q/32*0.12 + (vnoise(px, py*0.25, 16, 17) - 0.5)*0.06 + grain(px, py, 19)*0.03;
          if(q > 28) v = 0.72;
          break;
        case 4:
          r = Math.floor(py/32); u = (px + (r % 2)*16) % 256; k = Math.floor(u/32); q = py % 32;
          v = 0.86 + hash(k, r, 21)*0.2 + grain(px, py, 23)*0.06 - q/32*0.08;
          if(u % 32 < 2 || q > 29) v = 0.66;
          break;
        case 5:
          q = py % 128; t = px % 128;
          v = 0.97 + (fbm(px, py, 25) - 0.5)*0.12 + grain(px, py, 27)*0.05;
          if(q < 2 || t < 2) v = 0.8;
          break;
        case 6:
          v = 0.88 + fbm(px, py, 29)*0.22 + grain(px, py, 31)*0.1;
          break;
        case 7:
          var lf = vnoise(px, py, 16, 33)*0.6 + vnoise(px, py, 32, 34)*0.4;
          v = 0.78 + lf*0.38 + grain(px, py, 35)*0.06;
          break;
        case 8:
          t = px % 64;
          v = 0.92 + hash(Math.floor(px/64), 0, 37)*0.1 + (vnoise(px*0.2, py*2, 32, 39) - 0.5)*0.12;
          if(t < 2) v = 0.7;
          break;
        case 9:
          t = px % 64; q = py % 64;
          v = 1.04 + ((px + py) % 256 < 60 ? 0.08 : 0) + (fbm(px, py, 41) - 0.5)*0.04;
          if(t < 4 || q < 4) v = 0.66;
          break;
        case 10:
          v = 0.9 + grain(px, py, 43)*0.18 + (fbm(px, py, 45) - 0.5)*0.08;
          break;
        case 11:
          v = 0.96 + grain(px, py, 47)*0.1 + (fbm(px, py, 49) - 0.5)*0.1;
          if(vnoise(px, py, 4, 51) > 0.78) v -= 0.06;
          break;
        case 12:
          v = 0.97 + (fbm(px, py, 53) - 0.5)*0.08 + (hash(px, py, 55) > 0.985 ? 0.12 : 0);
          break;
        case 14:
          v = 1.0 + (fbm(px, py, 61) - 0.5)*0.16 + grain(px, py, 63)*0.03;
          var wob = -1;
          for(k = 0; k < PRINTS.length; k++){
            var P4 = PRINTS[k], ddx = px - P4.x, ddy = py - P4.y;
            if(ddx > 128) ddx -= S; else if(ddx < -128) ddx += S;
            if(ddy > 128) ddy -= S; else if(ddy < -128) ddy += S;
            if(ddx > P4.r || ddx < -P4.r || ddy > P4.r*1.4 || ddy < -P4.r*1.4) continue;
            var fu = ddx*P4.c + ddy*P4.s, fv = (ddy*P4.c - ddx*P4.s)*1.39, frr = Math.sqrt(fu*fu + fv*fv);
            if(frr < P4.r){
              if(wob < 0) wob = vnoise(px, py, 16, 67)*3;
              var fw = 1 - frr/P4.r; v += Math.sin(frr*1.4 + wob)*0.085*fw*fw - 0.05*fw;
            }
          }
          break;
        case 15:
          v = 0.92 + (fbm(px, py, 71) - 0.5)*0.18 + (hash(Math.floor(px/5), 1, 73) - 0.5)*0.12*(0.5 + vnoise(px, py, 4, 75));
          if(vnoise(px, py, 8, 77) > 0.66) v += 0.08;
          v += grain(px, py, 79)*0.03;
          break;
        case 16:
          r = Math.floor(py/32); u = (px + (r % 2)*16) % 256; k = Math.floor(u/32); q = py % 32; t = u % 32;
          var cx2 = (t - 15.5)/14, cy2 = (q - 15.5)/13, dd2 = cx2*cx2*cx2*cx2 + cy2*cy2*cy2*cy2;
          if(dd2 > 1){ v = 0.74 + grain(px, py, 81)*0.04; break; }
          v = 0.9 + hash(k, r, 83)*0.16 + (1 - dd2)*0.08 - cy2*0.05 + grain(px, py, 85)*0.04;
          break;
        case 13:
          var dg = (px + py*0.8) % 256;
          v = 0.82 + py/256*0.22 + (dg > 40 && dg < 70 ? 0.22 : 0) + (dg > 84 && dg < 94 ? 0.16 : 0);
          break;
      }
      return v;
    }


    data.fill(196);
    var t = new THREE.DataTexture2DArray(data, S, S, L);
    t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    texArr = t;
    STYLE.texK.value = 0;

    var ORDER = [14, 1, 13, 5, 11, 6, 7, 2, 3, 4, 8, 9, 10, 12, 15, 16], row = 0, faded = false;
    var now = window.performance ? function(){ return performance.now(); } : Date.now;


    function later(){
      if(window.requestIdleCallback) requestIdleCallback(slice, {timeout:120});
      else requestAnimationFrame(function(){ setTimeout(slice, 0); });
    }
    function slice(dl){

      var t0 = now(), budget = !dl || !dl.timeRemaining ? 4 : dl.didTimeout ? 5 : Math.max(2, Math.min(8, dl.timeRemaining() - 1));
      while(row < S*L && now() - t0 < budget){
        l = ORDER[Math.floor(row/S)] - 1; y = row % S;
        for(x = 0; x < S; x++){ var v = cell(l + 1, x, y)/1.3*255; data[l*S*S + y*S + x] = v < 0 ? 0 : v > 255 ? 255 : v + 0.5 | 0; }
        row++;
        if(row % (S*3) === 0 || row === S*2) break;
      }
      if(row % (S*3) === 0 || row === S*2 || row >= S*L){
        t.needsUpdate = true;
        if(!faded){ faded = true; var f0 = Date.now();
          (function fade(){ STYLE.texK.value = Math.min(1, (Date.now() - f0)/500); if(STYLE.texK.value < 1) requestAnimationFrame(fade); })(); }
      }
      TEXSTAT.work += now() - t0;
      if(row < S*L) later(); else TEXSTAT.done = now();
    }
    setTimeout(later, 30);
    return t;
  }







  var TEXSTAT = {work:0, done:0};
  var STYLE = {rimCol:{value:window.THREE ? new THREE.Color(1, 0.94, 0.82) : null}, rimK:{value:0.3}, aoK:{value:0.36}, texK:{value:1.0},
               wobK:{value:0.045}, on:!!window.THREE};


  var CLAY_LIGHT = window.THREE ? THREE.ShaderChunk.lights_physical_pars_fragment.replace(
    '\treflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',
    '\tfloat stNL = dot( geometry.normal, directLight.direction );\n' +
    '\tvec3 stIrr = saturate( ( stNL + 0.42 ) / 1.42 ) * directLight.color * mix( vec3( 1.0, 0.74, 0.62 ), vec3( 1.0 ), smoothstep( -0.25, 0.35, stNL ) );\n' +
    '\t#ifndef PHYSICALLY_CORRECT_LIGHTS\n\t\tstIrr *= PI;\n\t#endif\n' +
    '\treflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * stIrr * BRDF_Diffuse_Lambert( material.diffuseColor );') : '';
  function stylize(m, attr){
    if(!STYLE.on || m.userData.styled) return m;
    m.userData.styled = 1;
    var tex = detailTextures();
    if(tex){ m.defines = m.defines || {}; m.defines.ST_TEX = 1; if(attr) m.defines.ST_ATTR = 1; }

    m.customProgramCacheKey = function(){ return 'clay' + (m.userData.solid ? '-solid' : m.userData.rigid ? '-rigid' : ''); };
    m.onBeforeCompile = function(sh){
      sh.uniforms.stRimCol = STYLE.rimCol; sh.uniforms.stRimK = STYLE.rimK; sh.uniforms.stAOK = STYLE.aoK;
      sh.uniforms.stTexK = STYLE.texK; sh.uniforms.stTexArr = {value:detailTextures()}; sh.uniforms.stTexId = {value:m.userData.tex || 0};
      sh.uniforms.stWobK = STYLE.wobK;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vStW; varying vec3 vStN; uniform float stWobK;\n' +
          '#ifdef ST_TEX\nvarying vec3 vStO; varying vec3 vStON; varying float vStT;\n' +
          '#ifdef ST_ATTR\nattribute float aTex;\n#else\nuniform float stTexId;\n#endif\n#endif')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (m.userData.solid ? '' :


          '  vec3 stQ = transformed*0.85 + vec3(0.37, 1.13, 2.71);\n' +
          '  float stK = stWobK' + (m.userData.rigid ? '*0.6' : '') + ';\n' +

          (m.userData.rigid ? '' :
          '  vec4 stWp = vec4(transformed, 1.0);\n' +
          '  #ifdef USE_INSTANCING\n  stWp = instanceMatrix*stWp;\n  #endif\n' +
          '  stK *= smoothstep(0.03, 0.3, (modelMatrix*stWp).y);\n') +
          '  transformed += stK*vec3(sin(stQ.y*1.7 + stQ.z*1.3) + 0.5*sin(stQ.z*3.9 + stQ.x*2.3),\n' +
          '                          sin(stQ.z*1.9 + stQ.x*1.1) + 0.5*sin(stQ.x*3.3 + stQ.y*2.9),\n' +
          '                          sin(stQ.x*1.5 + stQ.y*1.2) + 0.5*sin(stQ.y*3.7 + stQ.z*2.1));'))
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n' +
          '  vec4 stW = vec4(transformed, 1.0);\n' +
          '  #ifdef USE_INSTANCING\n  stW = instanceMatrix*stW;\n  #endif\n' +
          '  vStW = (modelMatrix*stW).xyz; vStN = normalize(mat3(modelMatrix)*objectNormal);\n' +
          '#ifdef ST_TEX\n  vStO = transformed; vStON = objectNormal;\n' +
          '#ifdef ST_ATTR\n  vStT = aTex;\n#else\n  vStT = stTexId;\n#endif\n#endif');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vStW; varying vec3 vStN; uniform vec3 stRimCol; uniform float stRimK; uniform float stAOK;\n' +
          '#ifdef ST_TEX\nuniform highp sampler2DArray stTexArr; uniform float stTexK; varying vec3 vStO; varying vec3 vStON; varying float vStT;\n' +
          'const float stSc[17] = float[17](1.0, 1.5, 2.2, 1.6, 1.6, 3.0, 2.5, 1.2, 1.2, 6.0, 1.5, 2.5, 3.0, 1.6, 2.2, 2.0, 1.6);\n#endif')
        .replace('#include <lights_physical_pars_fragment>', CLAY_LIGHT)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' +
          '#ifdef ST_TEX\n' +
          '  int stId = int(vStT + 0.5);\n' +
          '  vec3 stAn = abs(vStON);\n' +
          '  vec2 stUV = stAn.y > max(stAn.x, stAn.z) ? vStO.xz : (stAn.x > stAn.z ? vStO.zy : vStO.xy);\n' +
          '  float stV = texture(stTexArr, vec3(stUV/stSc[clamp(stId, 0, 16)], float(max(stId - 1, 0))), 0.7).r*1.3;\n' +
          '  if(stId > 0) diffuseColor.rgb *= mix(1.0, stV, stTexK*0.85);\n' +
          '  float stC = texture(stTexArr, vec3(stUV/2.2, 13.0)).r*1.3;\n' +
          '  diffuseColor.rgb *= mix(1.0, stC, stTexK);\n' +
          '#endif')
        .replace('#include <output_fragment>',
          '  float stUp = clamp(0.55 + 0.45*vStN.y, 0.0, 1.0);\n' +
          '  float stRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0)*stUp;\n' +
          '  float stSide = 1.0 - abs(vStN.y);\n' +
          '  float stAO = 1.0 - stAOK*stSide*(1.0 - smoothstep(0.0, 1.0, vStW.y));\n' +
          '  outgoingLight = outgoingLight*stAO + stRimCol*stRim*stRimK;\n' +
          '#include <output_fragment>');
    };
    return m;
  }


  var PASTEL3D = 1;
  function col(hex){
    var c = new THREE.Color(hex);
    if(PASTEL3D && C.pastelRGB && !C.isSoft(hex)){ var o = C.pastelRGB(c.r, c.g, c.b, PASTEL3D); c.setRGB(o[0], o[1], o[2]); }
    if(FX.pbr) c.convertSRGBToLinear();
    return c;
  }




  var GLOSSY = {'#27364a':1, '#26384f':1, '#1e2d42':1, '#2c3a4e':1, '#3b4a5c':1, '#0e2850':1, '#46637f':1};



  function clayFig(hex, glow){
    if(!FX.pbr) return lam(hex, glow);
    var key = 'fig' + hex + (glow || '');
    if(!mats[key]){ var m = lam(hex, glow).clone(); m.userData = {rigid:1}; m.onBeforeCompile = function(){}; mats[key] = stylize(m); }
    return mats[key];
  }

  function lamT(hex, tex, glow){
    if(!FX.pbr || !TEX[tex]) return lam(hex, glow);
    var key = 'l' + hex + (glow || '') + '#' + tex;
    if(!mats[key]){
      var m = lam(hex, glow).clone();
      m.userData = {tex:TEX[tex]}; m.onBeforeCompile = function(){}; 
      mats[key] = stylize(m);
    }
    return mats[key];
  }
  function lam(hex, glow){
    var key = 'l' + hex + (glow || '');
    if(!mats[key]){
      if(FX.pbr){
        var gl = GLOSSY[String(hex).toLowerCase()];
        var m = new THREE.MeshStandardMaterial({color:col(hex), emissive:col(glow || '#000000'), roughness:gl ? 0.18 : 0.62,
                                                metalness:gl ? 0.25 : 0, envMapIntensity:gl ? 1.2 : 0.42});
        if(glow && glow !== '#000000') m.userData.glow = 1;
        mats[key] = stylize(m);
      } else mats[key] = new THREE.MeshLambertMaterial({color:hex, emissive:glow || '#000000'});
    }
    return mats[key];
  }
  function paint(hex, shiny){
    if(!shiny) return lam(hex);
    var key = 'p' + hex;
    if(!mats[key]) mats[key] = FX.pbr
      ? stylize(new THREE.MeshStandardMaterial({color:col(hex), roughness:0.4, metalness:0, envMapIntensity:0.7}))
      : new THREE.MeshPhongMaterial({color:hex, specular:'#5a5a5a', shininess:48});
    return mats[key];
  }
  function flatMatT(hex, tex){
    if(!FX.pbr || !TEX[tex]) return flatMat(hex);
    var key = 'f' + hex + '#' + tex;
    if(!mats[key]){ var m = new THREE.MeshStandardMaterial({color:col(hex), roughness:0.7, metalness:0, envMapIntensity:0.45}); m.userData.tex = TEX[tex]; mats[key] = stylize(m); }
    return mats[key];
  }
  function flatMat(hex){
    var key = 'f' + hex;
    if(!mats[key]) mats[key] = FX.pbr ? stylize(new THREE.MeshStandardMaterial({color:col(hex), roughness:0.7, metalness:0, envMapIntensity:0.45}))
                                      : new THREE.MeshLambertMaterial({color:hex, flatShading:true});
    return mats[key];
  }

  function glass(hex, opacity){
    var key = 'g' + hex + opacity;
    if(!mats[key]) mats[key] = FX.pbr
      ? new THREE.MeshStandardMaterial({color:col(hex), roughness:0.08, metalness:0.1, transparent:true, opacity:opacity})
      : new THREE.MeshLambertMaterial({color:hex, transparent:true, opacity:opacity});
    return mats[key];
  }

  function basic(hex, o){
    o = o || {};
    var m = new THREE.MeshBasicMaterial({color:col(hex), transparent:!!o.transparent, opacity:o.opacity == null ? 1 : o.opacity,
                                         side:o.side || THREE.FrontSide, fog:o.fog !== false});
    return m;
  }

  function glowForMood(){
    if(!FX.pbr) return;
    var m = window.Places ? window.Places.mood() : null, id = m ? m.id : 'day';
    var f = id === 'night' ? 3.4 : id === 'dusk' ? 2.4 : id === 'golden' ? 1.6 : 1.25;
    for(var k in mats) if(mats[k].userData.glow) mats[k].emissiveIntensity = f;
  }



  function skyEnv(day, custom){
    if(!FX.pbr || !available()) return null;
    var P = window.Places, m = custom || (!day && P ? P.mood() : null), sn = C.season();
    var key = (m ? m.id : 'day') + sn.id;
    if(envs[key]) return envs[key];
    var sky = m && m.sky ? m.sky : sn.sky, es = new THREE.Scene();
    var geo = new THREE.SphereGeometry(10, 32, 16), pos = geo.attributes.position, cols = [];
    var top = col(sky[0]), mid = col(sky[1]), hor = col(sky[2]), gnd = col(sn.ground).multiplyScalar(0.55), c = new THREE.Color();
    for(var i = 0; i < pos.count; i++){
      var yy = pos.getY(i)/10;
      if(yy >= 0){ c.copy(hor).lerp(mid, Math.min(1, yy*3)); if(yy > 0.33) c.lerp(top, (yy - 0.33)/0.67); }
      else c.copy(hor).lerp(gnd, Math.min(1, -yy*4));
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    var dome = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide}));
    es.add(dome);
    var night = m && m.id === 'night';
    var sun = new THREE.Mesh(new THREE.SphereGeometry(night ? 0.5 : 0.9, 12, 8),
      new THREE.MeshBasicMaterial({color:col(m && m.sunHex ? m.sunHex : '#fff6e0').multiplyScalar(night ? 1.5 : 8)}));
    sun.position.set(-5.5, 6.5, 4); es.add(sun);
    var pm = new THREE.PMREMGenerator(shared.renderer), rt = pm.fromScene(es, 0.035);
    pm.dispose(); geo.dispose(); dome.material.dispose(); sun.geometry.dispose(); sun.material.dispose();
    envs[key] = rt.texture;
    return rt.texture;
  }

  function premium(scene, day, custom){
    if(!FX.pbr) return;
    scene.environment = skyEnv(day, custom);
    glowForMood();
  }
  function tint(hex, to, f){
    var c = new THREE.Color(hex); c.lerp(new THREE.Color(to), f);
    return '#' + c.getHexString();
  }
  function r3(v){ return Math.round(v*1000); }
  function boxG(w, h, d){

    var bev = FX.bevel && Math.min(w, h, d) >= 0.3 && Math.max(w, h, d) >= 1.2;
    var k = (bev ? 'B' : 'b') + r3(w) + '_' + r3(h) + '_' + r3(d);
    if(geos[k]) return geos[k];
    if(!bev) return (geos[k] = new THREE.BoxGeometry(w, h, d));
    var m = Math.min(w, d), r = Math.min(0.4, m*0.12), b = Math.min(0.16, h*0.09, m*0.08);
    var g = slabG(w, d, h, r, b).clone(); g.translate(0, -h/2, 0);
    return (geos[k] = g);
  }


  function slabG(w, d, h, r, b){
    var k = 's' + r3(w) + '_' + r3(d) + '_' + r3(h) + '_' + r3(r) + '_' + r3(b);
    if(geos[k]) return geos[k];
    var sw = w - 2*b, sd = d - 2*b, x = -sw/2, y = -sd/2;
    r = Math.max(0.0001, Math.min(r, sw/2 - 0.0001, sd/2 - 0.0001));
    var s = new THREE.Shape();
    s.moveTo(x + r, y); s.lineTo(x + sw - r, y); s.quadraticCurveTo(x + sw, y, x + sw, y + r);
    s.lineTo(x + sw, y + sd - r); s.quadraticCurveTo(x + sw, y + sd, x + sw - r, y + sd);
    s.lineTo(x + r, y + sd); s.quadraticCurveTo(x, y + sd, x, y + sd - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    var g = new THREE.ExtrudeGeometry(s, {depth:Math.max(0.0001, h - 2*b), bevelEnabled:b > 0,
      bevelThickness:b, bevelSize:b, bevelSegments:2, curveSegments:4, steps:1});
    g.rotateX(-Math.PI/2); g.translate(0, b, 0);
    return (geos[k] = g);
  }
  function M(geo, mat, x, y, z){
    var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function box(w, h, d, mat, x, y, z){ return M(boxG(w, h, d), mat, x, y, z); }
  function slab(w, d, h, r, mat, x, y0, z, b){ return M(slabG(w, d, h, r, b || 0), mat, x, y0, z); }
  function cyl(rt, rb, h, seg, mat, x, y, z){
    var k = 'c' + r3(rt) + '_' + r3(rb) + '_' + r3(h) + '_' + seg;
    return M(geos[k] || (geos[k] = new THREE.CylinderGeometry(rt, rb, h, seg)), mat, x, y, z);
  }
  function ball(r, detail, mat, x, y, z){
    var k = 'i' + r3(r) + '_' + detail;
    return M(geos[k] || (geos[k] = new THREE.IcosahedronGeometry(r, detail)), mat, x, y, z);
  }

  function prism(w, h, d, mat, x, y, z){
    var k = 'g' + r3(w) + '_' + r3(h) + '_' + r3(d);
    if(!geos[k]){
      var s = new THREE.Shape(); s.moveTo(-w/2, 0); s.lineTo(w/2, 0); s.lineTo(0, h); s.closePath();
      geos[k] = new THREE.ExtrudeGeometry(s, {depth:d, bevelEnabled:false}); geos[k].translate(0, 0, -d/2);
    }
    return M(geos[k], mat, x, y, z);
  }

  var unit = {};
  function unitG(kind){
    if(unit[kind]) return unit[kind];
    var g;
    if(kind === 'cyl') g = new THREE.CylinderGeometry(1, 1, 1, 8);
    else if(kind === 'pyr'){ g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI/4); g.translate(0, 0.5, 0); }
    else if(kind === 'spire'){ g = new THREE.ConeGeometry(1, 1, 8); g.translate(0, 0.5, 0); }
    else if(kind === 'dome') g = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI*2, 0, Math.PI/2);
    else if(kind === 'mans'){ g = new THREE.CylinderGeometry(0.62*Math.SQRT1_2, Math.SQRT1_2, 1, 4); g.rotateY(Math.PI/4); g.translate(0, 0.5, 0); }
    return (unit[kind] = g);
  }
  function stretch(kind, sx, sy, sz, mat, x, y, z){ var m = M(unitG(kind), mat, x, y, z); m.scale.set(sx, sy, sz); return m; }
  function pyramid(w, h, mat, x, y, z, d){ return stretch('pyr', w, h, d || w, mat, x, y, z); }
  function spire(r, h, mat, x, y, z){ return stretch('spire', r, h, r, mat, x, y, z); }
  function dome(r, mat, x, y, z, sy){ return stretch('dome', r, r*(sy || 1), r, mat, x, y, z); }
  function mansard(w, h, d, mat, x, y, z){ return stretch('mans', w, h, d, mat, x, y, z); }

  var UP = null;
  function beam(a, b, r, mat){
    if(!UP) UP = new THREE.Vector3(0, 1, 0);
    var d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
    var m = stretch('cyl', r, L, r, mat, (a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  function clock(g, r, x, y, z, ry){
    var c = new THREE.Group();
    var f = cyl(r, r, 0.2, 18, lam('#f6f1e4', '#4a463c'), 0, 0, 0); f.rotation.x = Math.PI/2; c.add(f);
    var ring = cyl(r*1.12, r*1.12, 0.14, 18, lam('#3a3f48'), 0, 0, -0.06); ring.rotation.x = Math.PI/2; c.add(ring);
    var h1 = box(r*0.12, r*0.55, 0.06, lam('#1b2331'), -r*0.16, r*0.18, 0.14); h1.rotation.z = 0.9; c.add(h1);
    var h2 = box(r*0.1, r*0.8, 0.06, lam('#1b2331'), r*0.2, r*0.3, 0.15); h2.rotation.z = -0.6; c.add(h2);
    c.position.set(x, y, z); c.rotation.y = ry || 0; g.add(c);
  }

  function windows(g, w, h, x0, y0, z, cols, rows, ww, wh, mat, litMat, seed){
    for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){
      var lit = litMat && ((r*7 + c*3 + (seed || 0)) % 5 === 0);
      g.add(box(ww, wh, 0.12, lit ? litMat : mat, x0 + (cols > 1 ? c*w/(cols - 1) : 0), y0 + (rows > 1 ? r*h/(rows - 1) : 0), z));
    }
  }





  function solidOf(m){
    if(!FX.pbr || !m || !m.userData || !m.userData.styled || m.userData.solid) return m;
    var key = 's' + m.uuid;
    if(!mats[key]){
      var c = m.clone();
      c.userData = {solid:1, tex:m.userData.tex, glow:m.userData.glow};
      c.onBeforeCompile = function(){};
      mats[key] = stylize(c);
    }
    return mats[key];
  }
  function fuse(group){
    group.updateMatrixWorld(true);
    var buckets = {}, order = [], out = new THREE.Group();
    group.traverse(function(o){
      if(!o.isMesh) return;
      var id = o.material.uuid;
      if(!buckets[id]){ buckets[id] = {mat:o.material, pos:[], nor:[]}; order.push(id); }
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      buckets[id].pos.push(g.attributes.position.array);
      buckets[id].nor.push(g.attributes.normal.array);
      g.dispose();
    });
    order.forEach(function(id){
      var b = buckets[id], n = 0, off = 0;
      b.pos.forEach(function(a){ n += a.length; });
      var P = new Float32Array(n), N = new Float32Array(n);
      b.pos.forEach(function(a, i){ P.set(a, off); N.set(b.nor[i], off); off += a.length; });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.userData.fused = true;
      var m = new THREE.Mesh(g, b.mat);
      m.castShadow = !b.mat.transparent; m.receiveShadow = false;
      out.add(m);
    });
    return out;
  }
  function disposeScene(scene){
    scene.traverse(function(o){
      if(o.isMesh && o.geometry && o.geometry.userData && o.geometry.userData.fused) o.geometry.dispose();
      if(o.isLight && o.shadow && o.shadow.map){ o.shadow.map.dispose(); o.shadow.map = null; }
    });
  }






  var ROOF = {car:0.78, taxi:0.78, taxiB:0.78, pickup:0.78, works:0.78, suv:0.85, police:0.85, utility:0.85, taxiE:0.88, mini:0.89,
              van:0.98, post:0.98, food:0.98, amb:0.98, bus:0.98, tour:1.5, truck:1.06, fire:0.86, recycle:1.0, tow:0.78, plow:0.86,
              bikes:0.8, sweeper:0.95, blower:1.04};

  var CAR_STYLES = ['car', 'suv', 'taxiB', 'taxi', 'pickup', 'mini', 'taxiE', 'car'];


  var FLEET = {car:['car', 'taxiB', 'suv', 'police', 'mini', 'taxiE', 'taxi', 'pickup'],
               van:['van', 'post', 'utility', 'food', 'amb'],
               truck:['truck', 'recycle', 'tow', 'works', 'fire', 'bikes', 'sweeper'],
               bus:['bus', 'tour'], plow:['plow', 'blower']};
  function fleetStyle(kind, seed){ var f = FLEET[kind]; return f ? f[((seed | 0) % f.length + f.length) % f.length] : kind; }
  function carStyle(seed){ return CAR_STYLES[((seed | 0) % CAR_STYLES.length + CAR_STYLES.length) % CAR_STYLES.length]; }


  var KIT_OF = {car:'sedan', suv:'suv', taxiB:'taxi', taxi:'taxi', pickup:'hatchback', mini:'sports', taxiE:'luxury', van:'van', food:'delivery', amb:'ambulance'};
  function kitCar(style, hue, len, wid){
    var KN = window.Kenney, nm = KIT_OF[style];
    if(!nm || !KN || !KN.isReady || !KN.isReady() || !KN.has(nm)) return null;
    return KN.vehicle(nm, len, wid, hue);
  }


  var ROOFBOX = {car:{cx:-0.07, l:0.46, w:0.8}, van:{cx:-0.05, l:0.86, w:0.95},
                 bus:{cx:0, l:0.97, w:0.96}, truck:{cx:-0.185, l:0.6, w:1.0}};
  function vehicle(kind, col, len, wid, shiny){
    var g = new THREE.Group(), h = wid, r = wid*0.2, b = wid*0.035;
    var body = paint(col.c, shiny), dark = lam(col.d), glass = lam('#1e2d42'), tyre = lam('#1f252e'), hub = lam('#c5cdd8');
    var lampM = lam('#fff3bd', '#a8903a'), tailM = lam('#c0392f', '#4a0d08');
    var wx = len*0.31, i, BL = len;

    if({taxiB:1, taxiE:1, mini:1, police:1, fire:1, plow:1, blower:1, recycle:1, tow:1, works:1, utility:1, post:1, food:1, tour:1, bikes:1, sweeper:1, amb:1}[kind]) dark = lam('#2f343d');
    function P(hex){ return paint(hex, shiny); }
    function band(x0, x1, y, hh, m){ g.add(box(x1 - x0, hh, wid*1.014, m, (x0 + x1)/2, y, 0)); }
    function carShape(bm, rm){
      g.add(slab(len, wid, h*0.37, r, bm, 0, h*0.13, 0, b));
      g.add(slab(len*0.52, wid*0.86, h*0.27, r*0.8, glass, -len*0.06, h*0.48, 0));
      g.add(slab(len*0.46, wid*0.8, h*0.07, r*0.8, rm || bm, -len*0.07, h*0.72, 0, b));
    }
    function suvShape(bm, rm){
      g.add(slab(len, wid, h*0.42, r, bm, 0, h*0.13, 0, b));
      g.add(slab(len*0.66, wid*0.88, h*0.27, r*0.7, glass, -len*0.08, h*0.53, 0));
      g.add(slab(len*0.64, wid*0.84, h*0.07, r*0.7, rm || bm, -len*0.08, h*0.78, 0, b));
    }
    function vanShape(bm){
      g.add(slab(len, wid, h*0.52, r, bm, 0, h*0.13, 0, b));
      g.add(slab(len*0.86, wid*0.94, h*0.28, r, glass, -len*0.05, h*0.63, 0));
      g.add(slab(len*0.88, wid*0.97, h*0.09, r, bm, -len*0.05, h*0.89, 0, b));
      g.add(box(len*0.36, h*0.28, wid*0.975, bm, -len*0.29, h*0.77, 0));
      g.add(box(wid*0.07, h*0.28, wid*0.975, bm, len*0.12, h*0.77, 0));
    }
    function pickupShape(bm){
      g.add(slab(len, wid, h*0.37, r, bm, 0, h*0.13, 0, b));
      g.add(slab(len*0.3, wid*0.86, h*0.27, r*0.7, glass, len*0.1, h*0.48, 0));
      g.add(slab(len*0.28, wid*0.8, h*0.07, r*0.7, bm, len*0.1, h*0.72, 0, b));
      g.add(box(len*0.4, h*0.02, wid*0.84, dark, -len*0.25, h*0.505, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.42, h*0.13, wid*0.07, bm, -len*0.25, h*0.56, sd*wid*0.44)); });
      g.add(box(len*0.04, h*0.13, wid*0.92, bm, -len*0.465, h*0.56, 0));
    }
    function cabShape(bm, cx, cl, tall){
      g.add(slab(cl, wid, h*(tall || 0.4), r*0.6, bm, cx, h*0.13, 0, b));
      g.add(slab(cl*0.86, wid*0.95, h*0.24, r*0.5, glass, cx + cl*0.04, h*(0.12 + (tall || 0.4)), 0));
      g.add(slab(cl, wid, h*0.08, r*0.6, bm, cx, h*(0.35 + (tall || 0.4)), 0, b));
    }
    function roofSign(m, x, y){
      g.add(box(len*0.17, h*0.03, wid*0.38, dark, x, y - h*0.015, 0));
      g.add(slab(len*0.15, wid*0.34, h*0.1, h*0.03, m, x, y, 0));
    }
    var RED = lam('#ff4a3d', '#7a1a14'), BLUE = lam('#4a8dff', '#14307a'), AMBER = lam('#ffb43a', '#8a5a10');
    function lightbar(x, y, cols){
      g.add(box(len*0.12, h*0.035, wid*0.64, dark, x, y, 0));
      cols.forEach(function(m, k){ g.add(box(len*0.1, h*0.06, wid*0.6/cols.length, m, x, y + h*0.045, (k - (cols.length - 1)/2)*wid*0.6/cols.length)); });
    }
    if(kind === 'taxiB'){
      var tw = P('#f2f4f6'), tk = P('#25292f');
      carShape(tw);
      g.add(slab(len*0.24, wid*1.012, h*0.375, r, tk, len*0.38, h*0.13, 0, b));
      g.add(slab(len*0.18, wid*1.012, h*0.375, r, tk, -len*0.41, h*0.13, 0, b));
      roofSign(lam('#ffc94a', '#c88a10'), -len*0.07, h*0.82);
    } else if(kind === 'taxiE'){
      var ew = P('#f2f5f4'), eg = P('#2f9a5c');
      g.add(slab(len, wid, h*0.42, r, ew, 0, h*0.13, 0, b));
      g.add(slab(len*0.62, wid*0.9, h*0.3, r*0.7, glass, -len*0.06, h*0.53, 0));
      g.add(slab(len*0.6, wid*0.86, h*0.07, r*0.7, eg, -len*0.06, h*0.81, 0, b));
      g.add(slab(len*0.28, wid*1.012, h*0.425, r, eg, -len*0.36, h*0.13, 0, b));
      roofSign(lam('#8cf0a8', '#2a9a4a'), -len*0.06, h*0.9);
    } else if(kind === 'mini'){
      var mw = P('#eef2f0');
      BL = len*0.72; wx = BL*0.32;
      g.add(slab(BL, wid*0.94, h*0.42, r, mw, 0, h*0.13, 0, b));
      g.add(slab(BL*0.68, wid*0.84, h*0.3, r*0.8, glass, -BL*0.06, h*0.53, 0));
      g.add(slab(BL*0.64, wid*0.8, h*0.07, r*0.8, mw, -BL*0.06, h*0.82, 0, b));
      g.add(box(BL*0.7, h*0.05, wid*0.955, lam('#45b46a'), 0, h*0.36, 0));
    } else if(kind === 'police'){
      suvShape(P('#1f2d50'), P('#f2f4f6'));
      band(-len*0.24, len*0.2, h*0.34, h*0.2, P('#f2f4f6'));
      lightbar(-len*0.06, h*0.86, [RED, BLUE]);
    } else if(kind === 'fire'){
      var fr = P('#d8322c'), steel2 = lam('#c9d1db');
      cabShape(fr, len*0.36, len*0.26, 0.4);
      g.add(slab(len*0.72, wid, h*0.66, r*0.3, fr, -len*0.13, h*0.13, 0, b));
      band(-len/2, len/2, h*0.42, h*0.06, lam('#f4f6f8'));
      for(i = 0; i < 4; i++) g.add(box(len*0.008, h*0.34, wid*1.01, dark, -len*0.45 + i*len*0.16, h*0.56, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.66, h*0.05, wid*0.06, steel2, -len*0.13, h*0.84, sd*wid*0.28)); });
      for(i = 0; i < 9; i++) g.add(box(h*0.05, h*0.04, wid*0.56, steel2, -len*0.44 + i*len*0.078, h*0.84, 0));
      lightbar(len*0.36, h*0.83, [RED, lam('#ffffff', '#8a8a8a'), RED]);
      wx = len*0.3;
    } else if(kind === 'plow'){
      var po = P('#f28a1e');
      cabShape(po, len*0.3, len*0.3, 0.42);
      g.add(box(len*0.58, h*0.08, wid, po, -len*0.2, h*0.3, 0));
      g.add(slab(len*0.56, wid*0.96, h*0.46, r*0.2, lam('#8a929c'), -len*0.2, h*0.34, 0, b));
      g.add(box(len*0.5, h*0.06, wid*0.86, lam('#f2f2ee'), -len*0.2, h*0.81, 0));
      var blade = box(h*0.12, h*0.55, wid*1.45, po, len/2 + h*0.32, h*0.3, 0); blade.rotation.y = 0.32; g.add(blade);
      var edge = box(h*0.14, h*0.08, wid*1.45, lam('#c9d1db'), len/2 + h*0.34, h*0.06, 0); edge.rotation.y = 0.32; g.add(edge);
      g.add(cyl(h*0.05, h*0.05, h*0.5, 8, dark, len*0.18, h*0.98, wid*0.36));
      g.add(box(len*0.06, h*0.07, wid*0.2, AMBER, len*0.3, h*0.86, 0));
    } else if(kind === 'blower'){
      var bo = P('#f28a1e');
      BL = len*0.62; wx = BL*0.3;
      g.add(slab(BL*0.6, wid*0.8, h*0.5, r, bo, -BL*0.1, h*0.2, 0, b));
      g.add(slab(BL*0.36, wid*0.7, h*0.32, r*0.6, glass, -BL*0.12, h*0.68, 0));
      g.add(slab(BL*0.4, wid*0.74, h*0.06, r*0.6, bo, -BL*0.12, h*0.98, 0, b));
      g.add(box(BL*0.22, h*0.42, wid*1.1, bo, BL*0.4, h*0.3, 0));
      var aug = cyl(h*0.15, h*0.15, wid*1.0, 10, dark, BL*0.48, h*0.27, 0); aug.rotation.x = Math.PI/2; g.add(aug);
      var chute = cyl(h*0.07, h*0.08, h*0.6, 8, bo, BL*0.32, h*0.78, -wid*0.22); chute.rotation.z = -0.5; g.add(chute);
      g.add(box(BL*0.08, h*0.07, wid*0.16, AMBER, -BL*0.12, h*1.06, 0));
    } else if(kind === 'recycle'){
      var rw = P('#f2f4f6'), rg = P('#3a9a4a'), rgd = lam('#2c7a3a');
      cabShape(rw, len*0.36, len*0.26, 0.46);
      band(len*0.23, len*0.49, h*0.22, h*0.12, rg);
      g.add(slab(len*0.7, wid*1.02, h*0.86, r*0.35, rg, -len*0.14, h*0.13, 0, b));
      for(i = 0; i < 7; i++) g.add(box(len*0.02, h*0.8, wid*1.04, rgd, -len*0.45 + i*len*0.1, h*0.56, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.03, h*0.04, wid*0.08, AMBER, len*0.36, h*0.9, sd*wid*0.3)); });
      wx = len*0.3;
    } else if(kind === 'tow'){
      var tb = P('#2a2e36'), to = P('#f28a1e');
      g.add(slab(len, wid, h*0.38, r, tb, 0, h*0.13, 0, b));
      band(-len/2, len/2, h*0.24, h*0.12, to);
      g.add(slab(len*0.26, wid*0.88, h*0.27, r*0.7, glass, len*0.14, h*0.5, 0));
      g.add(slab(len*0.26, wid*0.84, h*0.07, r*0.7, tb, len*0.14, h*0.75, 0, b));
      lightbar(len*0.14, h*0.83, [AMBER, AMBER]);
      g.add(box(len*0.42, h*0.05, wid*0.9, dark, -len*0.24, h*0.52, 0));
      var boom = box(len*0.42, h*0.1, h*0.14, to, -len*0.2, h*0.84, 0); boom.rotation.z = -0.42; g.add(boom);
      g.add(box(h*0.025, h*0.34, h*0.025, dark, -len*0.39, h*0.86, 0));
      g.add(box(h*0.1, h*0.07, h*0.05, lam('#c9d1db'), -len*0.39, h*0.67, 0));
    } else if(kind === 'works'){
      pickupShape(P('#f28a1e'));
      band(-len*0.04, len*0.26, h*0.33, h*0.2, P('#f2f4f6'));
      g.add(box(len*0.14, h*0.05, wid*0.6, AMBER, len*0.1, h*0.82, 0));
      [-1, 1].forEach(function(sd){
        g.add(cyl(h*0.02, h*0.09, h*0.24, 8, lam('#ff7a2a'), -len*0.24, h*0.63, sd*wid*0.2));
        g.add(cyl(h*0.05, h*0.065, h*0.04, 8, lam('#ffffff'), -len*0.24, h*0.66, sd*wid*0.2));
      });
    } else if(kind === 'utility'){
      var uw = P('#f2f4f6'), wood2 = lam('#b98a52');
      suvShape(uw);
      band(-len/2, len/2, h*0.32, h*0.06, lam('#f28a1e'));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.6, h*0.035, wid*0.06, wood2, -len*0.08, h*0.9, sd*wid*0.16)); });
      for(i = 0; i < 7; i++) g.add(box(h*0.03, h*0.03, wid*0.32, wood2, -len*0.36 + i*len*0.09, h*0.9, 0));
      var pipe = cyl(h*0.05, h*0.05, len*0.5, 8, lam('#c9d1db'), -len*0.08, h*0.9, wid*0.33); pipe.rotation.z = Math.PI/2; g.add(pipe);
      g.add(box(len*0.05, h*0.06, wid*0.14, AMBER, len*0.2, h*0.89, -wid*0.25));
    } else if(kind === 'post'){
      vanShape(P('#d93a2f'));
      band(-len/2, len/2, h*0.22, h*0.12, lam('#2a4a9a'));
      band(-len/2, len/2, h*0.3, h*0.04, lam('#f2f4f6'));
    } else if(kind === 'food'){
      vanShape(P('#5cc6c0'));
      [['#ffd34d', -0.36, 0.36, 0.2], ['#ff7a6a', -0.1, 0.3, 0.18], ['#b98cf0', 0.2, 0.38, 0.16]].forEach(function(q){
        g.add(box(len*q[3], h*0.16, wid*1.014, lam(q[0]), len*q[1], h*q[2], 0));
      });
      g.add(box(len*0.36, h*0.2, wid*0.06, lam('#2a2f3a'), -len*0.18, h*0.66, wid*0.49));
      for(i = 0; i < 6; i++){
        var aw = box(len*0.062, h*0.03, wid*0.24, lam(i % 2 ? '#ffffff' : '#ff6a5a'), -len*0.33 + i*len*0.06, h*0.83, wid*0.6);
        aw.rotation.x = 0.3; g.add(aw);
      }
    } else if(kind === 'tour'){
      var trd = P('#d8322c'), cream = lam('#f6efe2'), seat = lam('#3a4150');
      g.add(slab(len, wid, h*0.5, r, trd, 0, h*0.13, 0, b));
      g.add(slab(len*0.97, wid*0.96, h*0.26, r, glass, 0, h*0.6, 0));
      g.add(slab(len, wid, h*0.12, r, trd, 0, h*0.84, 0, b));
      band(-len/2, len/2, h*0.56, h*0.035, cream);
      g.add(slab(len*0.97, wid*0.96, h*0.26, r, glass, 0, h*0.96, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len, h*0.08, wid*0.06, trd, 0, h*1.26, sd*wid*0.47)); });
      g.add(box(wid*0.06, h*0.08, wid, trd, len/2 - wid*0.03, h*1.26, 0)); g.add(box(wid*0.06, h*0.08, wid, trd, -len/2 + wid*0.03, h*1.26, 0));
      g.add(box(len*0.96, h*0.03, wid*0.9, lam('#7a3a2e'), 0, h*1.22, 0));
      for(i = 0; i < 6; i++) [-1, 1].forEach(function(sd){ g.add(box(len*0.05, h*0.12, wid*0.32, seat, -len*0.38 + i*len*0.14, h*1.3, sd*wid*0.2)); });
      [-1, 1].forEach(function(sd){ g.add(box(len, h*0.025, wid*0.03, cream, 0, h*1.33, sd*wid*0.47)); });
      for(i = 1; i < 6; i++) g.add(box(wid*0.06, h*0.26, wid*0.99, trd, -len/2 + i*len/6, h*0.73, 0));
      wx = len*0.34;
    } else if(kind === 'bikes'){
      var bn = P('#2a3346'), bb = lam('#3a7fd0');
      cabShape(bn, len*0.32, len*0.36, 0.4);
      g.add(box(len*0.62, h*0.06, wid*0.98, lam('#9aa3ad'), -len*0.185, h*0.42, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.62, h*0.05, wid*0.04, lam('#9aa3ad'), -len*0.185, h*0.62, sd*wid*0.47)); });
      for(i = 0; i < 4; i++){
        var bx2 = -len*0.43 + i*len*0.13;
        [-1, 1].forEach(function(sd){ var wh2 = cyl(h*0.13, h*0.13, h*0.03, 10, tyre, bx2, h*0.58, sd*h*0.16); wh2.rotation.z = Math.PI/2; g.add(wh2); });
        g.add(box(h*0.035, h*0.035, h*0.34, bb, bx2, h*0.66, 0));
        g.add(box(h*0.035, h*0.12, h*0.035, bb, bx2, h*0.72, -h*0.1));
        g.add(box(h*0.06, h*0.03, h*0.1, dark, bx2, h*0.78, -h*0.1));
        g.add(box(h*0.16, h*0.025, h*0.03, dark, bx2, h*0.78, h*0.14));
      }
    } else if(kind === 'sweeper'){
      var sw2 = P('#f2f4f6');
      BL = len*0.7; wx = BL*0.3;
      g.add(slab(BL*0.36, wid*0.95, h*0.5, r*0.6, sw2, BL*0.28, h*0.15, 0, b));
      g.add(slab(BL*0.3, wid*0.88, h*0.3, r*0.5, glass, BL*0.3, h*0.62, 0));
      g.add(slab(BL*0.36, wid*0.95, h*0.06, r*0.5, sw2, BL*0.28, h*0.92, 0, b));
      g.add(slab(BL*0.6, wid, h*0.78, r*0.4, sw2, -BL*0.18, h*0.15, 0, b));
      g.add(box(BL, h*0.14, wid*1.014, lam('#f28a1e'), 0, h*0.25, 0));
      [-1, 1].forEach(function(sd){ g.add(cyl(h*0.2, h*0.2, h*0.05, 10, lam('#b8743a'), BL*0.42, h*0.04, sd*wid*0.45)); });
      g.add(box(BL*0.06, h*0.07, wid*0.18, AMBER, BL*0.28, h*1.0, 0));
    } else if(kind === 'bus'){
      g.add(slab(len, wid, h*0.46, r, body, 0, h*0.13, 0, b));
      g.add(slab(len*0.985, wid*0.955, h*0.30, r, glass, 0, h*0.57, 0));
      g.add(slab(len, wid, h*0.13, r, body, 0, h*0.85, 0, b));
      var n = Math.max(3, Math.round(len/(wid*0.66)));
      for(i = 1; i < n; i++) g.add(box(wid*0.075, h*0.30, wid*0.99, body, -len/2 + i*len/n, h*0.72, 0));
      g.add(box(len*0.94, h*0.055, wid*1.012, lam('#1b4a96'), 0, h*0.31, 0));
      g.add(slab(wid*0.3, wid*0.86, h*0.03, r*0.3, lam('#f6f9fd'), len/2 - wid*0.4, h*0.975, 0));
      g.add(slab(len*0.2, wid*0.5, h*0.07, r*0.4, lam(tint(col.c, '#ffffff', .45)), -len*0.22, h*0.975, 0, b*0.6));
      wx = len*0.34;
    } else if(kind === 'amb'){
      var white = paint('#f6f8fb', shiny), red = lam('#d8322c');
      g.add(slab(len, wid, h*0.5, r, white, 0, h*0.13, 0, b));
      g.add(slab(len*0.5, wid*0.92, h*0.26, r*0.8, glass, len*0.18, h*0.6, 0));
      g.add(slab(len*0.62, wid*0.97, h*0.32, r*0.6, white, -len*0.18, h*0.6, 0, b));
      g.add(box(len*0.98, h*0.07, wid*1.01, lam('#f5c518'), 0, h*0.4, 0));
      g.add(box(len*0.98, h*0.035, wid*1.012, lam('#2a5ab8'), 0, h*0.34, 0));
      g.add(box(len*0.1, h*0.05, wid*0.5, lam('#ff4a3d', '#7a1a14'), len*0.08, h*0.95, -wid*0.14));
      g.add(box(len*0.1, h*0.05, wid*0.5, lam('#4a8dff', '#14307a'), len*0.08, h*0.95, wid*0.14));
    } else if(kind === 'van'){
      g.add(slab(len, wid, h*0.52, r, body, 0, h*0.13, 0, b));
      g.add(slab(len*0.86, wid*0.94, h*0.28, r, glass, -len*0.05, h*0.63, 0));
      g.add(slab(len*0.88, wid*0.97, h*0.09, r, body, -len*0.05, h*0.89, 0, b));
      g.add(box(len*0.36, h*0.28, wid*0.975, body, -len*0.29, h*0.77, 0));
      g.add(box(wid*0.07, h*0.28, wid*0.975, body, len*0.12, h*0.77, 0));
    } else if(kind === 'truck'){
      g.add(slab(len*0.36, wid, h*0.40, r*0.7, body, len*0.32, h*0.13, 0, b));
      g.add(slab(len*0.32, wid*0.94, h*0.24, r*0.6, glass, len*0.32, h*0.51, 0));
      g.add(slab(len*0.34, wid*0.98, h*0.08, r*0.6, body, len*0.32, h*0.73, 0, b));
      g.add(slab(len*0.62, wid*1.02, h*0.84, r*0.25, lam('#f4f6fa'), -len*0.185, h*0.22, 0, b));
      g.add(box(len*0.62, h*0.07, wid*0.9, dark, -len*0.185, h*0.185, 0));
    } else if(kind === 'suv'){
      g.add(slab(len, wid, h*0.42, r, body, 0, h*0.13, 0, b));
      g.add(slab(len*0.66, wid*0.88, h*0.27, r*0.7, glass, -len*0.08, h*0.53, 0));
      g.add(slab(len*0.64, wid*0.84, h*0.07, r*0.7, body, -len*0.08, h*0.78, 0, b));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.5, h*0.035, wid*0.05, dark, -len*0.08, h*0.87, sd*wid*0.35)); });
    } else if(kind === 'pickup'){
      g.add(slab(len, wid, h*0.37, r, body, 0, h*0.13, 0, b));
      g.add(slab(len*0.3, wid*0.86, h*0.27, r*0.7, glass, len*0.1, h*0.48, 0));
      g.add(slab(len*0.28, wid*0.8, h*0.07, r*0.7, body, len*0.1, h*0.72, 0, b));
      g.add(box(len*0.4, h*0.02, wid*0.84, dark, -len*0.25, h*0.505, 0));
      [-1, 1].forEach(function(sd){ g.add(box(len*0.42, h*0.13, wid*0.07, body, -len*0.25, h*0.56, sd*wid*0.44)); });
      g.add(box(len*0.04, h*0.13, wid*0.92, body, -len*0.465, h*0.56, 0));
    } else {
      g.add(slab(len, wid, h*0.37, r, body, 0, h*0.13, 0, b));
      g.add(slab(len*0.52, wid*0.86, h*0.27, r*0.8, glass, -len*0.06, h*0.48, 0));
      g.add(slab(len*0.46, wid*0.8, h*0.07, r*0.8, body, -len*0.07, h*0.72, 0, b));
      if(kind === 'taxi'){
        g.add(box(len*0.17, h*0.03, wid*0.38, dark, -len*0.07, h*0.805, 0));
        g.add(slab(len*0.15, wid*0.34, h*0.1, h*0.03, lam('#fff2c2', '#b8963a'), -len*0.07, h*0.82, 0));
      }
    }

    var CARLIKE = {car:1, taxi:1, taxiB:1, taxiE:1, suv:1, police:1, pickup:1, works:1, utility:1, mini:1};
    var MIRX = {car:0.2, taxi:0.2, taxiB:0.2, taxiE:0.22, mini:0.24, suv:0.25, police:0.25, utility:0.25, pickup:0.25, works:0.25, tow:0.27,
                van:0.38, post:0.38, food:0.38, amb:0.43, truck:0.47, fire:0.47, recycle:0.47, bikes:0.47, plow:0.43}[kind];
    var mirM = {amb:'#f6f8fb', taxiB:'#25292f', taxiE:'#f2f5f4', mini:'#eef2f0', police:'#1f2d50', utility:'#f2f4f6', works:'#f28a1e', tow:'#2a2e36',
                post:'#d93a2f', food:'#5cc6c0', fire:'#d8322c', recycle:'#f2f4f6', bikes:'#2a3346', plow:'#f28a1e'}[kind];
    if(MIRX != null){
      [-1, 1].forEach(function(sd){ g.add(box(len*0.04, h*0.07, wid*0.09, mirM ? lam(mirM) : body, BL/len*len*MIRX, h*0.53, sd*(wid/2 + wid*0.035))); });
    }
    if(CARLIKE[kind]){
      var seamM = lam(tint(col.c, '#000000', .35)), bump = lam('#c9d1db');
      g.add(box(len*0.008, h*0.24, wid*1.008, seamM, kind === 'pickup' ? len*0.0 : -len*0.04, h*0.3, 0));
      [kind === 'pickup' ? len*0.14 : len*0.09, kind === 'pickup' ? null : -len*0.16].forEach(function(hx){
        if(hx != null) g.add(box(len*0.05, h*0.025, wid*1.014, bump, hx, h*0.43, 0));
      });
      [-1, 1].forEach(function(sd){ g.add(box(len*0.03, h*0.09, wid*0.94, bump, sd*(BL/2 + len*0.004), h*0.2, 0)); });
      g.add(box(len*0.012, h*0.08, wid*0.36, dark, BL/2 + len*0.004, h*0.33, 0));
    }
    g.add(box(BL*0.96, h*0.06, wid*0.9, dark, 0, h*0.13, 0));
    var wr = h*0.165;
    [[wx, 1], [wx, -1], [-wx, 1], [-wx, -1]].forEach(function(p){
      var w = cyl(wr, wr, h*0.15, 14, tyre, p[0], wr, p[1]*(wid/2 - h*0.045));
      w.rotation.x = Math.PI/2; g.add(w);
      var hb = cyl(wr*0.5, wr*0.5, h*0.02, 10, hub, p[0], wr, p[1]*(wid/2 + h*0.035));
      hb.rotation.x = Math.PI/2; g.add(hb);
    });
    var ly = h*0.33, lz = wid*0.3;
    g.add(box(h*0.04, h*0.1, h*0.2, lampM, BL/2, ly, lz));  g.add(box(h*0.04, h*0.1, h*0.2, lampM, BL/2, ly, -lz));
    g.add(box(h*0.04, h*0.09, h*0.18, tailM, -BL/2, ly, lz)); g.add(box(h*0.04, h*0.09, h*0.18, tailM, -BL/2, ly, -lz));
    g.traverse(function(o){ if(o.isMesh) o.material = solidOf(o.material); });
    var out = fuse(g);
    out.userData.roof = ROOF[kind] ? ROOF[kind]*h : h*0.78;
    return out;
  }



  function cone(mascot){

    var M2 = mascot ? clayFig : lam, seg = mascot ? 24 : 16;
    var g = new THREE.Group(), or = M2('#ff6b1a'), wh = M2('#fbfaf5');
    g.add(slab(0.86, 0.86, 0.14, 0.2, M2('#d9540f'), 0, 0, 0, 0.05));
    g.add(cyl(0.095, 0.34, 1.0, seg, or, 0, 0.6, 0));
    g.add(ball(0.1, 2, or, 0, 1.1, 0));
    g.add(cyl(0.232, 0.272, 0.16, seg, wh, 0, 0.5, 0));
    g.add(cyl(0.16, 0.196, 0.14, seg, wh, 0, 0.79, 0));
    if(mascot){
      var ink = clayFig('#1b2331');
      function rr(y){ return 0.34 - (y - 0.1)*0.245; }

      [-1, 1].forEach(function(sd){
        var ew = ball(0.085, 3, wh, sd*0.079, 0.68, 0.205); ew.scale.set(1, 1.15, 0.85); g.add(ew);
        g.add(ball(0.036, 2, ink, sd*0.066, 0.662, 0.262));
        var lid = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8, 0, Math.PI*2, 0, Math.PI*0.4), or);
        lid.scale.set(1.0, 1.15, 0.86); lid.position.set(sd*0.079, 0.68, 0.205); lid.rotation.x = 0.55; g.add(lid);
      });

      var pts = [];
      for(var i = 0; i <= 8; i++){
        var a = (i/8 - 0.5)*0.95, yy = 0.565 - 0.055*Math.cos((i/8 - 0.5)*Math.PI), r0 = rr(yy) + 0.006;
        pts.push(new THREE.Vector3(Math.sin(a)*r0, yy, Math.cos(a)*r0));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.02, 8, false), ink));
      [-1, 1].forEach(function(sd){ var a = sd*0.475, y = 0.565, r0 = rr(y) + 0.006; g.add(ball(0.02, 1, ink, Math.sin(a)*r0, y, Math.cos(a)*r0)); });
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, Math.PI*2, 0, Math.PI/2), clayFig('#2f6fe0'));
      cap.position.y = 1.07; g.add(cap);
      g.add(cyl(0.168, 0.168, 0.09, 18, clayFig('#1c469c'), 0, 1.07, 0));
      g.add(ball(0.08, 2, wh, 0, 1.26, 0));
    }
    return fuse(g);
  }
  function tree(sn, variant){
    var g = new THREE.Group(), trunk = lamT('#6f4f33', 'wood');
    g.add(cyl(0.16, 0.24, 2.2, 8, trunk, 0, 1.1, 0));
    if(sn.leaves){
      var a = flatMatT(sn.leaves, 'leaf'), b2 = flatMatT(tint(sn.leaves, '#ffffff', .16), 'leaf'), c2 = flatMatT(tint(sn.leaves, '#000000', .12), 'leaf');
      g.add(ball(1.5, 1, a, 0, 3.1, 0)); g.add(ball(1.05, 1, b2, 0.9, 2.7, 0.35));
      g.add(ball(1.0, 1, c2, -0.85, 2.6, -0.2)); g.add(ball(0.85, 1, b2, 0.1, 4.0, 0.1));
      if(sn.blossom){
        var bl = flatMat(sn.blossom);
        [[0.9,3.6,0.9],[-0.8,3.3,0.9],[0.2,4.4,0.6],[1.5,2.9,0.2],[-1.3,2.9,0.4]].forEach(function(p){
          g.add(ball(0.3, 0, bl, p[0], p[1], p[2]));
        });
      }
    } else {
      var snow = flatMat('#f8fcff');
      [[0.9, 0.6],[-0.8, -0.5],[0.25, 0.9],[-0.3, -0.85]].forEach(function(p, i){
        var br = cyl(0.06, 0.1, 1.5, 6, trunk, p[0]*0.45, 2.7 + i*0.12, p[1]*0.3);
        br.rotation.z = -p[0]*0.7; br.rotation.x = p[1]*0.6; g.add(br);
        g.add(ball(0.26, 0, snow, p[0]*0.95, 3.35 + i*0.1, p[1]*0.75));
      });
    }
    if(variant) g.rotation.y = variant*1.9;
    return fuse(g);
  }
  function pine(sn){
    var g = new THREE.Group();
    g.add(cyl(0.14, 0.2, 1.0, 8, lam('#6a4a30'), 0, 0.5, 0));
    [[1.35, 1.9, 1.7], [1.05, 1.7, 2.8], [0.72, 1.5, 3.8]].forEach(function(p, i){
      var c = new THREE.Mesh(new THREE.ConeGeometry(p[0], p[1], 9), flatMatT(sn.pine[i], 'leaf')); c.position.y = p[2]; g.add(c);
      if(sn.pineSnow){
        var s = new THREE.Mesh(new THREE.ConeGeometry(p[0]*0.62, p[1]*0.5, 9), flatMat('#f8fcff'));
        s.position.y = p[2] + p[1]*0.27; g.add(s);
      }
    });
    return fuse(g);
  }
  function lamp(){
    var g = new THREE.Group(), iron = lam('#3c4654');
    g.add(cyl(0.12, 0.16, 5.0, 10, iron, 0, 2.5, 0));
    g.add(box(1.15, 0.14, 0.14, iron, 0.5, 4.95, 0));
    g.add(ball(0.3, 2, lam('#ffe9a8', '#c9a23a'), 1.0, 4.75, 0));
    g.add(cyl(0.24, 0.3, 0.3, 10, iron, 0, 0.15, 0));
    g.add(ball(0.17, 1, iron, 0, 5.05, 0));
    return fuse(g);
  }

  function streetSign(hue){
    var g = new THREE.Group(), col = HOUSE[hue % HOUSE.length];
    g.add(cyl(0.05, 0.05, 2.2, 8, lam('#8d99a8'), 0, 1.1, 0));
    var plate = cyl(0.42, 0.42, 0.07, 8, lam(col), 0, 2.3, 0.04); plate.rotation.x = Math.PI/2; plate.rotation.y = Math.PI/8; g.add(plate);
    var rim = cyl(0.46, 0.46, 0.05, 8, lam('#ffffff'), 0, 2.3, 0.0); rim.rotation.x = Math.PI/2; rim.rotation.y = Math.PI/8; g.add(rim);
    g.add(box(0.5, 0.1, 0.02, lam('#ffffff', '#666666'), 0, 2.3, 0.09));
    return fuse(g);
  }
  function bench(hue){
    var g = new THREE.Group(), wood = lam(HOUSE[hue % HOUSE.length]), iron = lam('#3c4654');
    g.add(box(1.8, 0.08, 0.5, wood, 0, 0.48, 0));
    g.add(box(1.8, 0.4, 0.07, wood, 0, 0.78, -0.24));
    [-0.75, 0.75].forEach(function(x){ g.add(box(0.07, 0.48, 0.45, iron, x, 0.24, 0)); g.add(box(0.07, 0.5, 0.06, iron, x, 0.7, -0.24)); });
    return fuse(g);
  }
  function hydrant(hue){
    var g = new THREE.Group(), m = lam(HOUSE[hue % HOUSE.length]), cap = lam(tint(HOUSE[hue % HOUSE.length], '#000000', .25));
    g.add(cyl(0.2, 0.24, 0.08, 12, cap, 0, 0.04, 0));
    g.add(cyl(0.16, 0.18, 0.62, 12, m, 0, 0.39, 0));
    g.add(ball(0.17, 1, cap, 0, 0.72, 0));
    var arm = cyl(0.07, 0.07, 0.5, 8, m, 0, 0.5, 0); arm.rotation.z = Math.PI/2; g.add(arm);
    g.add(cyl(0.06, 0.06, 0.12, 8, cap, 0, 0.84, 0));
    return fuse(g);
  }








  var STYLE3 = {
    triplex:{walls:HOUSE, stairs:true, tex:'brick'},



    brick:{walls:['#a4442c','#d8b25a','#6e4636','#cf7a48','#8f8a84','#e3cfa6'], trim:'#efe6d6', stairs:true, tex:'brick'},
    greystone:{walls:['#b9b3a7','#d9c49a','#7f8c94','#c48f6a','#8a7a66','#e6e1d6'], trim:'#f1ece2', cornice:true, lintels:true, tex:'stone'},
    victorian:{walls:['#e5809f','#5fb8a3','#f0c64a','#6f8fdc','#ee8f55','#a57bd6'], trim:'#ffffff', gable:true, tex:'siding'},
    chinatown:{walls:['#b8312a','#c9472e','#a32a2a','#d0603a','#b04030','#c23a2e'], trim:'#f2c14e', eaves:true, tex:'brick'},
    glass:{walls:['#5d86a8','#6f97b5','#4f7896','#7da3bf','#5a7f9e','#86aac4'], trim:'#dfe8f0', cornice:true, tex:'panel'}
  };
  function styleOf(o){ return STYLE3[o && o.style] || STYLE3.triplex; }
  var DETAIL = true;
  function house(hue, sn, o){
    o = o || {};
    var pat = o.pat == null ? hue : o.pat, ST = styleOf(o);
    var g = new THREE.Group(), w = 6, d = 5.5, h = 8.4, col = ST.walls[hue % ST.walls.length];
    var wall = lamT(col, ST.tex), trim = lam(ST.trim || tint(col, '#ffffff', .62)), iron = lam('#3a4658');
    var warm = lam('#ffe9b0', '#7a6626'), pale = lamT('#a9c8e6', 'glass', '#1d2a3a'), frameS = solidOf(trim);
    var roofCol = sn.snowRoof ? '#f8fcff' : '#3a4350';
    g.add(box(w, h, d, wall, 0, h/2, 0));
    g.add(box(w + 0.02, 0.5, d + 0.02, lamT(tint(col, '#000000', .28), 'stone'), 0, 0.25, 0));
    if(ST.gable){
      g.add(box(w + 0.2, 0.3, d + 0.2, trim, 0, h - 0.05, 0));
      g.add(prism(w + 0.5, 3.0, d + 0.4, lamT(sn.snowRoof ? '#f8fcff' : '#5a4a5e', sn.snowRoof ? 'snow' : 'shingle'), 0, h + 0.1, 0));
      g.add(prism(w - 1.4, 2.0, 0.2, trim, 0, h + 0.25, d/2 + 0.12));
      g.add(box(1.0, 1.0, 0.14, pale, 0, h + 0.95, d/2 + 0.25));
    } else {
      g.add(box(w + 0.36, ST.cornice ? 0.7 : 0.34, d + 0.36, trim, 0, h - (ST.cornice ? 0.0 : 0.1), 0));
      if(ST.cornice) g.add(box(w + 0.6, 0.18, d + 0.6, trim, 0, h + 0.4, 0));
      g.add(box(w + 0.16, sn.snowRoof ? 0.42 : 0.2, d + 0.16, lamT(roofCol, sn.snowRoof ? 'snow' : 'gravel'), 0, h + (sn.snowRoof ? 0.27 : 0.16) + (ST.cornice ? 0.3 : 0), 0));
    }
    if(ST.eaves){
      var tile = lam('#2f7a5a');
      g.add(box(w + 1.2, 0.3, 1.4, tile, 0, h - 1.0, d/2 + 0.5));
      [-1, 1].forEach(function(s){ var tip = box(0.8, 0.25, 0.5, tile, s*(w/2 + 0.6), h - 0.78, d/2 + 1.1); tip.rotation.z = s*0.45; g.add(tip); });
      [-1.5, 1.5].forEach(function(x){ g.add(ball(0.32, 1, lam('#e8392e', '#7a140e'), x, h - 1.75, d/2 + 1.0)); });
    }
    var fz = d/2 + 0.05, f, c, i, y, x;
    for(f = 0; f < 3; f++){
      y = 1.6 + f*2.8;
      for(c = 0; c < 2; c++){
        x = -1.5 + c*3;
        if(f === 0 && c === 0){ if(!o.noDoor) g.add(box(1.15, 2.1, 0.12, lamT('#6b4630', 'wood'), x, 1.05, fz)); continue; }

        g.add(box(1.3, 1.5, 0.12, solidOf((f + c + pat) % 2 ? warm : pale), x, y + 0.1, fz));
        g.add(box(1.5, 0.14, 0.2, trim, x, y - 0.72, fz));
        g.add(box(0.13, 1.5, 0.24, frameS, x, y + 0.1, fz + 0.03));
        g.add(box(1.3, 0.13, 0.24, frameS, x, y + 0.12, fz + 0.03));
        if(DETAIL){
          g.add(box(1.5, 1.7, 0.06, frameS, x, y + 0.1, fz - 0.05));
          g.add(box(1.5, 0.12, 0.22, frameS, x, y + 0.88, fz + 0.02));
          [-0.71, 0.71].forEach(function(o){ g.add(box(0.12, 1.66, 0.22, frameS, x + o, y + 0.1, fz + 0.02)); });
        }
        if(ST.lintels) g.add(box(1.6, 0.3, 0.2, trim, x, y + 0.98, fz));
      }

      [1, -1].forEach(function(sd, k){
        var sxw = sd*(w/2 + 0.05);
        g.add(box(0.12, 1.4, 1.2, solidOf((f + pat + k) % 2 ? pale : warm), sxw, y + 0.1, -0.6));
        g.add(box(0.2, 1.4, 0.12, frameS, sxw + sd*0.03, y + 0.1, -0.6));
        g.add(box(0.2, 0.12, 1.2, frameS, sxw + sd*0.03, y + 0.12, -0.6));
      });
    }
    if(DETAIL && !sn.banks){
      var FLW = ['#ff5f7e', '#ffd23f', '#ff8c42', '#c77dff', '#ff4d4d'];
      [-1.7, 1.2].forEach(function(px, k){
        g.add(box(0.95, 0.24, 0.26, lamT('#8a5a36', 'wood'), px, 2.8 + 0.19, d/2 + 1.02));
        for(var fl = 0; fl < 3; fl++) g.add(ball(0.15, 0, flatMat(FLW[(hue + k*2 + fl) % FLW.length]), px - 0.3 + fl*0.3, 2.8 + 0.4, d/2 + 1.02));
        g.add(box(0.9, 0.1, 0.22, flatMat(sn.leaves ? tint(sn.leaves, '#2f8a3a', .6) : '#3f9a4a'), px, 2.8 + 0.33, d/2 + 1.02));
      });
    }
    for(f = 1; f < 3; f++){
      y = f*2.8;
      g.add(box(w*0.94, 0.14, 1.25, trim, 0, y, d/2 + 0.62));
      g.add(box(w*0.96, 0.15, 0.15, iron, 0, y + 0.95, d/2 + 1.2));
      for(i = 0; i < 7; i++) g.add(box(0.12, 0.9, 0.12, iron, -w*0.47 + i*w*0.94/6, y + 0.5, d/2 + 1.2));
    }
    if(ST.stairs){

      var steps = 8, rise = 2.8/steps, run = 0.44, sx = 1.75, z0 = d/2 + 1.25;
      for(i = 0; i < steps; i++) g.add(box(1.05, 0.12, run, trim, sx, rise*(i + 1) - 0.06, z0 + (steps - 1 - i)*run + run/2));
      var Ls = Math.hypot(steps*run, 2.8), ang = Math.atan2(2.8, steps*run);
      [-0.56, 0.56].forEach(function(o){
        var s1 = box(0.12, 0.2, Ls, iron, sx + o, 1.34, z0 + steps*run/2); s1.rotation.x = ang; g.add(s1);
        var s2 = box(0.12, 0.12, Ls, iron, sx + o, 2.28, z0 + steps*run/2); s2.rotation.x = ang; g.add(s2);
        g.add(box(0.12, 1.0, 0.12, iron, sx + o, 0.5, z0 + steps*run - 0.05));
      });
    } else {
      g.add(box(1.7, 0.36, 1.0, trim, -1.5, 0.18, d/2 + 0.5));
    }
    return fuse(g);
  }
  function shop(hue, sn, awning, style){
    var ST = styleOf({style:style}), w = 7, d = 5, h = 4.4;
    var g = new THREE.Group(), col = tint(ST.walls[(hue + 2) % ST.walls.length], '#ffffff', ST === STYLE3.triplex ? .3 : .12);
    var aw = AWNING[(awning == null ? hue : awning) % AWNING.length], i;
    g.add(box(w, h, d, lamT(col, ST.tex === 'siding' ? 'siding' : ST.tex === 'panel' ? 'panel' : 'brick'), 0, h/2, 0));
    g.add(box(w + 0.2, sn.snowRoof ? 0.4 : 0.22, d + 0.2, lamT(sn.snowRoof ? '#f8fcff' : '#3a4350', sn.snowRoof ? 'snow' : 'gravel'), 0, h + 0.14, 0));
    g.add(box(w*0.9, 0.7, 0.14, lam(aw), 0, h - 0.62, d/2 + 0.06));
    g.add(box(3.2, 1.9, 0.12, lam('#27364a', '#141c26'), -1.3, 1.45, d/2 + 0.05));
    g.add(box(1.2, 2.2, 0.12, lamT('#7a4a2c', 'wood'), 2.2, 1.1, d/2 + 0.05));
    for(i = 0; i < 7; i++){
      var st = box(w/7, 0.09, 1.5, lam(i % 2 ? aw : '#f7f3ea'), -w/2 + (i + 0.5)*w/7, 2.95, d/2 + 0.68);
      st.rotation.x = 0.36; g.add(st);
    }
    if(ST.eaves){
      [-2.4, 0, 2.4].forEach(function(x){ g.add(ball(0.3, 1, lam('#e8392e', '#7a140e'), x, 3.55, d/2 + 1.25)); });
      g.add(box(w + 1, 0.26, 1.2, lam('#2f7a5a'), 0, h + 0.35, d/2 + 0.3));
    }
    return fuse(g);
  }
  function metro(sn){
    var g = new THREE.Group(), w = 5.4, d = 3.6, h = 3.6;
    g.add(box(w, h, d, lam('#1d4fa6'), 0, h/2, 0));
    g.add(box(w + 0.3, sn.snowRoof ? 0.4 : 0.24, d + 0.3, lam(sn.snowRoof ? '#f8fcff' : '#12356f'), 0, h + 0.14, 0));
    g.add(box(w*0.72, 2.3, 0.12, lam('#0e2850'), 0, 1.15, d/2 + 0.05));
    g.add(box(w*0.86, 0.62, 0.14, lam('#ffffff', '#555555'), 0, h - 0.55, d/2 + 0.06));
    g.add(ball(0.42, 1, lam('#ffffff', '#666666'), 0, h + 0.85, 0));
    g.add(cyl(0.06, 0.06, 0.6, 6, lam('#12356f'), 0, h + 0.5, 0));
    return fuse(g);
  }
  function mural(hue, sn){
    var g = new THREE.Group(), w = 6.4, d = 1.2, h = 4.6, i;
    var pal = ['#ff6b1a','#ffd34d','#36b44a','#2f6fe0','#ee5fae'];
    g.add(box(w, h, d, lam('#606b78'), 0, h/2, 0));
    g.add(box(w + 0.2, sn.snowRoof ? 0.34 : 0.16, d + 0.2, lam(sn.snowRoof ? '#f8fcff' : '#3a4350'), 0, h + 0.1, 0));
    for(i = 0; i < 6; i++){
      var disc = cyl(0.95 - (i % 3)*0.18, 0.95 - (i % 3)*0.18, 0.06, 18, lam(pal[(i + hue) % pal.length]),
                     -w/2 + 0.95 + i*0.92, 2.0 + (i % 2)*1.25, d/2 + 0.03);
      disc.rotation.x = Math.PI/2; g.add(disc);
    }
    g.add(box(w*0.86, 0.14, 0.06, lam('#f4f6fa'), 0, 0.7, d/2 + 0.04));
    return fuse(g);
  }
  function tower(){
    var g = new THREE.Group(), h = 44, wall = lam('#93a5b8'), band = lam('#ffdd88', '#a8862e'), i;
    g.add(box(9, h, 19, wall, 0, h/2, 0)); g.add(box(19, h, 9, wall, 0, h/2, 0));
    for(i = 0; i < 12; i++){
      g.add(box(19.06, 0.7, 9.06, band, 0, 3 + i*3.3, 0)); g.add(box(9.06, 0.7, 19.06, band, 0, 3 + i*3.3, 0));
    }
    g.add(box(20, 1.2, 10, lam('#d3dee9'), 0, h + 0.6, 0)); g.add(box(10, 1.2, 20, lam('#d3dee9'), 0, h + 0.6, 0));
    g.add(cyl(0.5, 0.7, 3, 8, lam('#c6d2de'), 0, h + 2.6, 0));
    g.add(ball(1.3, 1, lam('#fff6cf', '#d9c06a'), 0, h + 4.6, 0));
    return fuse(g);
  }



  function block(w, h, d, hex, lit){
    var g = new THREE.Group(), i, j, win = lam('#ffd98a', '#9b7d2c');
    var bluish = (function(){ var cc = new THREE.Color(hex); return cc.b > cc.r + 0.08; })();
    var wallM = lamT(hex, bluish ? 'panel' : 'brick'), cap = lam(tint(hex, '#ffffff', .3));
    var dark = lam(tint(hex, '#0d1626', .45)), kind = ((lit % 4) + 4) % 4;
    var setback = h > 16 && (kind === 1 || kind === 3), h1 = setback ? h*0.66 : h;
    g.add(box(w, h1, d, wallM, 0, h1/2, 0));
    g.add(box(w + 0.4, 0.6, d + 0.4, cap, 0, h1 + 0.3, 0));
    function windows(ww, y0, y1, zf, xoff){
      var cols = Math.max(1, Math.floor((ww - 1)/2.4)), sx = (ww - (cols - 1)*2.4)/2;
      for(i = 0; i < Math.floor((y1 - y0 - 1.4)/3.2); i++){
        for(j = 0; j < cols; j++){
          var on = ((i*7 + j*3 + lit*5) % 7) < 2;
          g.add(box(1.3, 1.6, 0.1, on ? win : dark, xoff - ww/2 + sx + j*2.4, y0 + 1.8 + i*3.2, zf));
        }
      }
    }
    windows(w, 0.6, h1, d/2 + 0.05, 0);
    if(DETAIL) g.add(box(w + 0.1, 0.35, d + 0.1, cap, 0, 1.2, 0));
    var topY = h1 + 0.6, tw = w, td = d;
    if(setback){
      tw = w*0.7; td = d*0.7;
      g.add(box(tw, h - h1, td, wallM, 0, topY + (h - h1)/2, 0));
      g.add(box(tw + 0.3, 0.5, td + 0.3, cap, 0, topY + (h - h1) + 0.25, 0));
      windows(tw, topY, topY + (h - h1), td/2 + 0.05, 0);
      topY += (h - h1) + 0.5;
    }
    if(kind === 3){
      var py = cyl(0, Math.max(tw, td)*0.62, Math.max(3, h*0.2), 4, lamT('#6aa893', 'copper'), 0, topY + Math.max(3, h*0.2)/2, 0);
      py.rotation.y = Math.PI/4; g.add(py);
      g.add(cyl(0.08, 0.1, 2.2, 5, lam('#c9d3de'), 0, topY + Math.max(3, h*0.2) + 1.0, 0));
    } else if(kind === 0){
      var tx = -tw*0.2;
      [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(function(q){ g.add(box(0.14, 1.2, 0.14, lam('#4a4f5a'), tx + q[0], topY + 0.6, q[1])); });
      g.add(cyl(0.95, 0.95, 1.7, 9, lamT('#9a6a42', 'wood'), tx, topY + 2.05, 0));
      g.add(cyl(0.05, 1.05, 0.8, 9, lam('#5a4636'), tx, topY + 3.3, 0));
    } else if(kind === 1){
      g.add(box(tw*0.35, 1.2, td*0.35, lam('#c9d3de'), 0, topY + 0.6, 0));
      g.add(cyl(0.07, 0.12, Math.max(3, h*0.22), 5, lam('#d7dee6'), 0, topY + 1.2 + Math.max(3, h*0.22)/2, 0));
      g.add(ball(0.22, 0, lam('#ff5a4a', '#a3271f'), 0, topY + 1.3 + Math.max(3, h*0.22), 0));
    } else {
      g.add(box(tw*0.5, 1.5, td*0.45, lam('#c9d3de'), -tw*0.12, topY + 0.75, 0));
      g.add(box(tw*0.2, 0.6, td*0.2, lam('#aab5c2'), tw*0.25, topY + 0.3, td*0.15));
    }
    return fuse(g);
  }








  function landmark(id, sn){
    var g = new THREE.Group(), i, x, y, z, a;
    var dark = lam('#3e4450'), win = lam('#2c3a4e'), lit = lam('#ffe2a0', '#9c7a2a');
    var stoneCol = '#bdb3a0', stone = lam(stoneCol), pale = lam('#ddd6c8'), copper = lamT('#5f9c8a', 'copper');
    var tin = paint('#cfd8e0', true), snowy = sn && sn.snowRoof;
    function roofM(hex){ return lam(snowy ? '#eef4fa' : hex); }
    switch(id){
      case 'basilica': {
        var bst = lam('#b8aa90');
        g.add(box(24, 20, 34, bst, 0, 10, -19)); g.add(prism(24, 10, 34, roofM('#4e6670'), 0, 20, -19));
        g.add(box(15, 25, 4, bst, 0, 12.5, 0)); g.add(prism(15, 6, 4, bst, 0, 25, 0));
        [-10.5, 10.5].forEach(function(tx){
          g.add(box(7.5, 44, 7.5, bst, tx, 22, 0));
          g.add(box(8.2, 1.2, 8.2, pale, tx, 44.4, 0));
          [[-3.3, -3.3], [3.3, -3.3], [-3.3, 3.3], [3.3, 3.3]].forEach(function(p){ g.add(spire(0.55, 4.5, bst, tx + p[0], 45, p[1])); });
          g.add(box(2.2, 9, 0.3, dark, tx, 32, 3.8)); g.add(box(1.8, 5.5, 0.3, dark, tx, 17, 3.8));
        });
        [-4.6, 0, 4.6].forEach(function(px){
          g.add(box(3, 5.6, 0.4, dark, px, 2.8, 2.1));
          var ar = cyl(1.5, 1.5, 0.4, 12, dark, px, 5.6, 2.1); ar.rotation.x = Math.PI/2; g.add(ar);
        });
        g.add(box(10, 1.2, 0.6, pale, 0, 9, 2.3));
        [-3.2, 0, 3.2].forEach(function(px){ g.add(box(1.6, 6, 0.3, dark, px, 15, 2.1)); });
        break;
      }
      case 'olympic': {
        var conc = lam('#e6e4de'), rib = lam('#cfccc4');
        var bowl = dome(1, conc, 14, 0, 0); bowl.scale.set(52, 16, 40); g.add(bowl);
        for(i = 0; i < 18; i++){
          a = i/18*Math.PI*2;
          var rb = box(2.6, 9, 12, rib, 14 + Math.cos(a)*50, 4.5, Math.sin(a)*39); rb.rotation.y = -a; g.add(rb);
        }
        var hole = cyl(15, 15, 0.6, 24, lam('#9aa4ad'), 14, 15.8, 0); hole.scale.z = 0.8; g.add(hole);
        var tw = new THREE.Group();
        tw.add(box(19, 34, 18, conc, 0, 17, 0)); tw.add(box(15, 40, 15, conc, 0, 52, 0)); tw.add(box(12, 36, 13, conc, 0, 88, 0));
        tw.add(box(15, 12, 14, lam('#46637f', '#0e1a26'), 2.5, 104, 0)); tw.add(box(16, 1.6, 15, conc, 2.5, 110.8, 0));
        for(i = 0; i < 6; i++) tw.add(box(0.5, 70, 12.7, rib, -6.3 + i*0.02, 52 + i*0.2, 0));
        tw.rotation.z = -0.72; tw.position.set(-44, 0, 0); g.add(tw);
        [-12, 0, 12].forEach(function(cz){ g.add(beam([-44 + 74*Math.sin(0.72), 74*Math.cos(0.72), 0], [10, 15.6, cz], 0.22, rib)); });
        break;
      }
      case 'biosphere': {
        var R = 20, cy = 13, strut = lam('#8f9caa');
        var glassM = glass('#cfe3ee', 0.42);
        var sph = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 16, 0, Math.PI*2, 0, Math.acos(-cy/R)), glassM);
        sph.position.y = cy; g.add(sph);
        var ico = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R, 2)), P = ico.attributes.position.array;
        for(i = 0; i < P.length; i += 6){
          if(P[i + 1] + cy < 0.2 || P[i + 4] + cy < 0.2) continue;
          g.add(beam([P[i], P[i + 1] + cy, P[i + 2]], [P[i + 3], P[i + 4] + cy, P[i + 5]], 0.2, strut));
        }
        ico.dispose();
        g.add(cyl(R*0.96, R*0.98, 1.2, 32, pale, 0, 0.6, 0));
        break;
      }
      case 'clocktower': {
        var ct = lam('#e4dfd3'), ctd = lam('#c9c2b2');
        g.add(box(10, 4, 10, ctd, 0, 2, 0)); g.add(box(6.6, 30, 6.6, ct, 0, 19, 0));
        [-2.4, 2.4].forEach(function(gx){ g.add(box(0.6, 26, 0.3, ctd, gx, 18, 3.4)); });
        g.add(box(8, 6.5, 8, ct, 0, 36.2, 0));
        for(i = 0; i < 4; i++){ a = i*Math.PI/2; clock(g, 2.3, Math.sin(a)*4.15, 36.4, Math.cos(a)*4.15, a); }
        g.add(box(8.8, 1, 8.8, ctd, 0, 39.9, 0)); g.add(box(5, 4.5, 5, ct, 0, 42.6, 0));
        g.add(pyramid(5.4, 4.5, roofM('#6f7f86'), 0, 44.8, 0)); g.add(cyl(0.12, 0.12, 5, 6, dark, 0, 51.5, 0));
        break;
      }
      case 'oratory': {
        var ost = lam('#cbc2af');
        g.add(box(44, 8, 56, lam('#b9b09c'), 0, 4, -8));
        for(i = 0; i < 7; i++) g.add(box(26, 1.15, 3, pale, 0, 8 - (i + 1)*1.15 + 0.57, 21.5 + i*3));
        g.add(box(34, 22, 40, ost, 0, 19, -10));
        for(i = 0; i < 6; i++) g.add(cyl(0.95, 0.95, 15, 10, pale, -12.5 + i*5, 15.5, 12.5));
        g.add(box(31, 3, 5, ost, 0, 24.5, 12.5)); g.add(prism(31, 6, 5, ost, 0, 26, 12.5));
        windows(g, 26, 6, -13, 14, 10.1, 6, 2, 2, 3, dark);
        g.add(cyl(13, 13, 11, 28, ost, 0, 35.5, -10));
        for(i = 0; i < 16; i++){ a = i/16*Math.PI*2; g.add(box(1.2, 9, 1.2, pale, Math.cos(a)*13.1, 35.5, -10 + Math.sin(a)*13.1)); }
        g.add(dome(14.4, copper, 0, 41, -10));
        g.add(cyl(2.4, 2.4, 5, 12, ost, 0, 57.8, -10)); g.add(dome(2.8, copper, 0, 60.3, -10));
        g.add(box(0.4, 4.5, 0.4, pale, 0, 64.5, -10)); g.add(box(2.2, 0.4, 0.4, pale, 0, 65.4, -10));
        break;
      }
      case 'pvm': return tower();
      case 'atwater': {
        var aw = lam('#e3d8c2'), ab = lam('#9e4a34');
        g.add(box(46, 2, 14, ab, 0, 1, 0)); g.add(box(46, 8, 14, aw, 0, 6, 0)); g.add(box(47, 0.8, 15, roofM('#566270'), 0, 10.4, 0));
        windows(g, 36, 0, -18, 6, 7.05, 10, 1, 2.2, 4, win);
        g.add(box(9, 31, 9, aw, 0, 15.5, 1)); g.add(box(7, 6, 7, aw, 0, 34, 1)); g.add(box(5, 5, 5, aw, 0, 39.5, 1));
        g.add(pyramid(3.4, 6, roofM('#566270'), 0, 42, 1)); g.add(cyl(0.12, 0.12, 4, 6, dark, 0, 50, 1));
        [-3, -1, 1, 3].forEach(function(fx){ g.add(box(0.7, 19, 0.5, pale, fx, 13, 5.6)); });
        clock(g, 2.6, 0, 27, 5.6, 0);
        break;
      }
      case 'bridge': {
        var steel = lam('#62877d'), piers = lam('#a7a196');
        var glow = ['#ff5aa8', '#4fd3ff', '#ffd34d', '#8a6bff'].map(function(h){ return lam(h, h); });
        g.add(box(124, 1.4, 8, lam('#59626d'), 0, 14, 0));
        [-56, -30, 30, 56].forEach(function(px){ g.add(box(4.5, 14, 6.5, piers, px, 7, 0)); });
        function topY(px){ var u = Math.abs(px); return u <= 30 ? 15 + 4 + 19*(1 - (u/30)*(u/30)) : 15 + 4 + 5*Math.max(0, 1 - Math.abs(u - 43)/13); }
        [-3.6, 3.6].forEach(function(pz){
          var prev = null;
          for(var px = -60; px <= 60; px += 4){
            var ty = topY(px), cur = [px, ty, pz];
            g.add(beam([px, 14.7, pz], cur, 0.24, steel));
            if(prev){ g.add(beam(prev, cur, 0.34, steel)); g.add(beam([prev[0], 14.7, pz], cur, 0.16, steel)); }
            if(px % 8 === 0) g.add(ball(0.55, 0, glow[((px + 60)/8) % 4], px, ty + 0.6, pz));
            prev = cur;
          }
        });
        for(i = -56; i <= 56; i += 8) g.add(beam([i, topY(i), -3.6], [i, topY(i), 3.6], 0.16, steel));
        break;
      }
      case 'champlain': {
        var wh = lam('#eef1f4'), cab = lam('#c9d0d8');
        g.add(box(150, 1.6, 9, lam('#9aa3ad'), 0, 12, 0));
        for(i = -60; i <= 60; i += 30) if(i) g.add(box(3, 12, 5, lam('#b9bfc6'), i, 6, 0));
        [-1, 1].forEach(function(s){ g.add(beam([0, 0, s*6.5], [0, 64, s*1.4], 1.3, wh)); });
        g.add(box(2.4, 3, 4, wh, 0, 63, 0));
        for(i = 1; i <= 7; i++){
          [-1, 1].forEach(function(s){ g.add(beam([0, 30 + i*4.2, 0], [s*(8 + i*8.5), 12.8, 0], 0.12, cab)); });
        }
        break;
      }
      case 'cross': {
        var sid = sn ? sn.id : 'summer';
        var FOREST = {fall:['#7d7a3e', '#d9772c', '#b8452a', '#e8b33b', '#9a8a3a'], summer:['#4f8f4a', '#3f7f3f', '#2f6f3a', '#5f9f4f', '#467f42'],
                      spring:['#79ad63', '#8fc070', '#6a9a55', '#9fcf80', '#f4c2d4'], winter:['#e6edf3', '#a9b8ae', '#c4d0ca', '#8f9f94', '#dfe8ee']};
        var fc = FOREST[sid] || FOREST.summer;
        var mt = dome(1, flatMat(fc[0]), 0, 0, 0); mt.scale.set(70, 40, 34); g.add(mt);
        var mt2 = dome(1, flatMat(tint(fc[0], '#203020', .12)), -46, 0, 6); mt2.scale.set(40, 18, 24); g.add(mt2);
        for(i = 0; i < 60; i++){
          a = i*2.39996; var rr = 4 + (i*29 % 62), hx = Math.cos(a)*rr, hz = Math.sin(a)*rr*0.45;
          var hy = 40*Math.sqrt(Math.max(0, 1 - (hx*hx)/(70*70) - (hz*hz)/(34*34)));
          if(hy < 2) continue;
          g.add(ball(3.2 + (i % 3)*0.9, 0, flatMat(fc[1 + (i % 4)]), hx, hy - 0.6, hz + 4));
        }
        var cm = lam('#ffffff', '#d8d2b8');
        g.add(box(3.6, 42, 3.6, cm, 4, 38 + 21, 6)); g.add(box(19, 3.6, 3.6, cm, 4, 38 + 30, 6));
        break;
      }
      case 'cityhall': {
        var cs = lam('#cfc1a6'), cu = roofM('#6a9a87');
        g.add(box(56, 16, 18, cs, 0, 8, 0)); g.add(mansard(57, 5, 19, cu, 0, 16, 0));
        [-25, 25].forEach(function(px){ g.add(box(10, 19, 20, cs, px, 9.5, 0.5)); g.add(mansard(11, 7, 21, cu, px, 19, 0.5)); });
        g.add(box(12, 30, 12, cs, 0, 15, 1)); g.add(mansard(13, 9, 13, cu, 0, 30, 1));
        g.add(box(4, 5, 4, cs, 0, 41.5, 1)); g.add(dome(2.4, cu, 0, 44, 1)); g.add(cyl(0.12, 0.12, 6, 6, dark, 0, 49, 1));
        windows(g, 40, 7, -20, 4, 9.1, 11, 2, 1.8, 3.2, win, lit, 2);
        clock(g, 2.2, 0, 24, 7.2, 0);
        break;
      }
      case 'gate': {
        var red = lam('#c4302b'), gold = lam('#e8b93c'), tile = roofM('#2f7a5a');
        [-9, -3.2, 3.2, 9].forEach(function(px, k){
          var ph = k === 1 || k === 2 ? 10 : 8;
          g.add(box(1.8, 1.2, 1.8, lam('#9aa0a6'), px, 0.6, 0)); g.add(cyl(0.7, 0.7, ph, 12, red, px, ph/2, 0));
        });
        g.add(box(20, 1.1, 1.3, red, 0, 7.6, 0)); g.add(box(7, 1.1, 1.3, red, 0, 9.6, 0));
        g.add(box(5, 1.8, 0.5, gold, 0, 8.6, 0.6));
        function roof(w, y0){
          g.add(box(w, 0.5, 3.4, tile, 0, y0, 0)); g.add(prism(w - 1, 1.6, 2.6, tile, 0, y0 + 0.25, 0));
          [-1, 1].forEach(function(s){ var tip = box(1.6, 0.4, 3.4, tile, s*(w/2 + 0.5), y0 + 0.35, 0); tip.rotation.z = s*0.5; g.add(tip); });
        }
        roof(9.5, 10.6); roof(7.5, 8.4 - 0.2 + 0.4);
        [-6.1, 6.1].forEach(function(px){ g.add(box(5.5, 0.45, 3, tile, px, 8.5, 0)); });
        break;
      }
      case 'artnouveau': {
        var iron = lam('#2f6a55'), glowM = lam('#ff8a3d', '#c4501c'), step = lam('#d9d3c7');
        [-2.9, 2.9].forEach(function(px){
          var s = px < 0 ? -1 : 1;
          var curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(px, 0, 0), new THREE.Vector3(px, 5.6, 0), new THREE.Vector3(px - s*1.2, 5.2, 0));
          g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.16, 6, false), iron));
          var bulb = ball(0.46, 1, glowM, px - s*1.3, 4.8, 0); bulb.scale.y = 1.4; g.add(bulb);
        });
        g.add(box(5.4, 0.9, 0.24, lam('#f3e9c8', '#3a3420'), 0, 3.9, 0));
        g.add(box(5.8, 0.18, 0.3, iron, 0, 4.42, 0)); g.add(box(5.8, 0.18, 0.3, iron, 0, 3.38, 0));
        [-1.3, 0, 1.3].forEach(function(px){ g.add(box(0.9, 0.14, 0.27, iron, px, 3.9, 0.04)); });
        [-2.9, 2.9].forEach(function(px){ g.add(box(0.08, 0.08, 4.6, iron, px, 1.0, -2.3)); g.add(box(0.08, 1.0, 0.08, iron, px, 0.5, -4.6)); });
        g.add(box(5.8, 0.08, 0.08, iron, 0, 1.0, -4.6));
        for(i = 0; i < 6; i++) g.add(box(5.4, 0.12, 0.7, step, 0, 0.06, -0.5 - i*0.72));
        break;
      }
      case 'campus': {
        var ms = lam('#d6cbb5');
        g.add(box(40, 12, 14, ms, 0, 6, -12)); g.add(box(41, 1, 15, pale, 0, 12.5, -12));
        windows(g, 32, 4, -16, 4, -4.9, 9, 2, 1.6, 2.6, win);
        for(i = 0; i < 4; i++) g.add(cyl(0.6, 0.6, 9, 10, pale, -4.5 + i*3, 4.5, -4.2));
        g.add(prism(12, 3, 3, ms, 0, 9, -4.2));
        g.add(cyl(3, 3, 4, 14, ms, 0, 15, -12)); g.add(dome(3.4, copper, 0, 17, -12)); g.add(cyl(0.6, 0.6, 2, 8, pale, 0, 21.2, -12));
        [-9, -6, 6, 9].forEach(function(px){ g.add(box(1.8, 6.5, 1.8, ms, px, 3.25, 4)); g.add(box(2.2, 0.6, 2.2, pale, px, 6.8, 4)); });
        [-7.5, 7.5].forEach(function(px){ clock(g, 0.9, px, 7.8, 4.2, 0); g.add(box(1.2, 1.6, 1.2, ms, px, 7.9, 4)); });
        [-1, 1].forEach(function(s){ g.add(beam([s*5.1, 5.5, 4], [s*1.2, 6.5, 4], 0.12, dark)); g.add(beam([s*5.1, 0.3, 4], [s*5.1, 5.5, 4], 0.08, dark)); });
        break;
      }
      case 'church': {
        g.add(box(15, 15, 30, stone, 0, 7.5, -13)); g.add(prism(15, 8, 30, tin, 0, 15, -13));
        g.add(box(17, 19, 3, stone, 0, 9.5, 2)); g.add(prism(17, 5, 3, stone, 0, 19, 2));
        g.add(box(7, 34, 7, stone, 0, 17, 2)); g.add(box(7.6, 1, 7.6, pale, 0, 34.5, 2));
        g.add(box(2, 5, 0.3, dark, 0, 29, 5.6));
        g.add(spire(4.6, 22, tin, 0, 35, 2)); g.add(box(0.3, 3, 0.3, pale, 0, 58.5, 2)); g.add(box(1.6, 0.3, 0.3, pale, 0, 59.2, 2));
        g.add(box(3, 5, 0.3, dark, 0, 2.5, 3.6)); var ac = cyl(1.5, 1.5, 0.3, 12, dark, 0, 5, 3.6); ac.rotation.x = Math.PI/2; g.add(ac);
        [-5.5, 5.5].forEach(function(px){ g.add(box(1.6, 5, 0.3, dark, px, 11, 3.6)); g.add(spire(0.6, 4, tin, px, 21, 2)); });
        break;
      }
      case 'campanile': {
        var br = lam('#b5603f');
        g.add(box(18, 13, 26, br, -4, 6.5, -10)); g.add(prism(18, 6, 26, roofM('#7b3b2a'), -4, 13, -10));
        g.add(box(19, 15, 2, br, -4, 7.5, 3)); g.add(prism(19, 5, 2, br, -4, 15, 3));
        var ro = cyl(2.4, 2.4, 0.3, 16, dark, -4, 10, 4.1); ro.rotation.x = Math.PI/2; g.add(ro);
        g.add(box(6, 32, 6, br, 9, 16, 0)); g.add(box(6.8, 0.8, 6.8, pale, 9, 25, 0));
        [-1.4, 1.4].forEach(function(px){ g.add(box(1.2, 3.2, 0.3, dark, 9 + px, 28.5, 3.1)); });
        g.add(box(6.8, 0.8, 6.8, pale, 9, 32.2, 0)); g.add(pyramid(6.4, 5, roofM('#7b3b2a'), 9, 32.6, 0));
        g.add(box(0.3, 2.4, 0.3, pale, 9, 38.6, 0)); g.add(box(1.4, 0.3, 0.3, pale, 9, 39.2, 0));
        break;
      }
      case 'belltower': {
        var bq = lam('#a54a33');
        g.add(box(34, 13, 16, bq, 6, 6.5, -6)); windows(g, 28, 5, -6, 4, 2.1, 9, 2, 1.8, 2.6, win);
        g.add(box(8, 32, 8, stone, -12, 16, 0)); g.add(box(8.6, 1, 8.6, pale, -12, 32.5, 0));
        g.add(box(2.2, 7, 0.3, dark, -12, 26, 4.1)); g.add(box(2.2, 7, 0.3, dark, -12, 14, 4.1));
        g.add(spire(4.4, 30, lam('#7d8c8f'), -12, 33, 0));
        [-1, 1].forEach(function(s){ g.add(spire(0.7, 4, lam('#7d8c8f'), -12 + s*3.6, 33, 3.6)); });
        break;
      }
      case 'dome': {
        var db = lam('#c9b79a');
        g.add(box(22, 14, 22, db, 0, 7, -2)); g.add(box(23, 1, 23, pale, 0, 14.5, -2));
        g.add(cyl(8, 8, 4, 20, db, 0, 17, -2)); g.add(dome(9, lam('#4c8f9b'), 0, 19, -2));
        g.add(cyl(1, 1, 2.4, 10, db, 0, 28.2, -2)); g.add(box(0.3, 3, 0.3, pale, 0, 30.6, -2)); g.add(box(1.4, 0.3, 0.3, pale, 0, 31, -2));
        for(i = 0; i < 3; i++){ var arc = cyl(1.6, 1.6, 0.3, 12, dark, -5.5 + i*5.5, 9, 9.1); arc.rotation.x = Math.PI/2; g.add(arc); g.add(box(3.2, 3, 0.3, dark, -5.5 + i*5.5, 7.4, 9.1)); }
        g.add(box(4, 32, 4, db, 15, 16, -2)); g.add(cyl(1.8, 1.8, 3, 12, db, 15, 33.5, -2)); g.add(dome(2.1, lam('#4c8f9b'), 15, 35, -2));
        break;
      }
      case 'festival': {
        var hall = lam('#28324a');
        g.add(box(40, 15, 18, hall, 0, 7.5, -10));
        g.add(box(18, 8, 0.5, lam('#ff4f9a', '#d0206a'), -6, 9, -0.7));
        g.add(box(10, 3, 0.5, lam('#43d1ff', '#1a8fbf'), 11, 12, -0.7));
        windows(g, 30, 4, -15, 2.5, -0.8, 8, 2, 2.6, 1.6, lam('#ffd98a', '#b38a2a'));
        var hues = ['#ff4f9a', '#43d1ff', '#ffd34d', '#7cff6b', '#b07cff'];
        for(i = 0; i < 9; i++){
          x = -20 + i*5;
          g.add(cyl(0.22, 0.28, 11, 8, lam('#3a4150'), x, 5.5, 6));
          g.add(box(1.4, 2.4, 1.4, lam(hues[i % 5], hues[i % 5]), x, 12, 6));
        }
        for(i = 0; i < 8; i++){ g.add(beam([-20 + i*5, 11.5, 6], [-15 + i*5, 11.5, 6], 0.06, lam('#ffe9a8', '#ffe9a8'))); }
        break;
      }
      case 'garland': {
        var pole = lam('#3c4654'), cols = ['#ff7eb6', '#ffb3d1', '#ff4f9a', '#ffd1e3', '#f7f3ea'];
        [-14, 14].forEach(function(px){ g.add(cyl(0.2, 0.25, 11, 8, pole, px, 5.5, 0)); });
        for(var row = 0; row < 3; row++){
          for(i = 0; i <= 18; i++){
            var u = i/18, gx = -14 + 28*u, gy = 10 - row*1.4 - 3.2*Math.sin(u*Math.PI);
            g.add(ball(0.55 - row*0.06, 1, lam(cols[(i + row*2) % 5], tint(cols[(i + row*2) % 5], '#000000', .55)), gx, gy, (row - 1)*1.6));
          }
        }
        break;
      }
      case 'rink': {
        var ice = lam('#d6eef9'), bank = lam('#f8fcff');
        var rim = cyl(19, 19, 0.6, 36, bank, 0, 0.3, 0); rim.scale.z = 0.55; g.add(rim);
        var sheet = cyl(17.5, 17.5, 0.2, 36, ice, 0, 0.62, 0); sheet.scale.z = 0.55; g.add(sheet);
        g.add(box(12, 5, 7, lam('#8a5a3a'), 14, 2.5, -14)); g.add(prism(13, 3.6, 7.8, roofM('#3a4a5a'), 14, 5, -14));
        windows(g, 8, 0, 10, 2.6, -10.4, 4, 1, 1.4, 1.6, lit);
        for(i = 0; i < 6; i++){ var sk = person(i, i, i); sk.scale.setScalar(1.6); sk.position.set(-10 + i*4, 0.7, (i % 2 ? 3 : -2)); sk.rotation.y = i; g.add(sk); }
        [-18, -6, 6, 18].forEach(function(px){ var l = lamp(); l.position.set(px, 0, 10); g.add(l); });
        [-22, -15, 22].forEach(function(px, k){ var p = pine(sn || C.season()); p.scale.setScalar(1.4); p.position.set(px, 0, -10 + k*3); g.add(p); });
        break;
      }
      case 'fountain': {
        var fs = lam('#c9c1b0'), water = lam('#78bfe2', '#1e4a63'), spray = lam('#d8f0fb', '#5a8aa0');
        g.add(cyl(7, 7.4, 1.1, 30, fs, 0, 0.55, 0)); g.add(cyl(6.5, 6.5, 0.2, 30, water, 0, 1.05, 0));
        g.add(cyl(1.1, 1.5, 3.4, 12, fs, 0, 2.7, 0)); g.add(cyl(3.2, 2.4, 0.6, 18, fs, 0, 4.6, 0)); g.add(cyl(2.9, 2.9, 0.12, 18, water, 0, 4.92, 0));
        g.add(cyl(0.55, 0.75, 1.8, 10, fs, 0, 5.8, 0)); g.add(cyl(1.5, 1.1, 0.4, 14, fs, 0, 6.8, 0));
        g.add(spire(0.6, 2.6, spray, 0, 7, 0));
        for(i = 0; i < 8; i++){ a = i/8*Math.PI*2; var jet = spire(0.25, 1.6, spray, Math.cos(a)*2.6, 4.9, Math.sin(a)*2.6); jet.rotation.z = -Math.cos(a)*0.6; jet.rotation.x = Math.sin(a)*0.6; g.add(jet); }
        [-11, 11].forEach(function(px){ var t2 = tree(sn || C.season(), px > 0 ? 2 : 1); t2.scale.setScalar(1.5); t2.position.set(px, 0, -4); g.add(t2); });
        break;
      }
      case 'market': {
        var stripes = ['#e04a4a', '#2f8f6f', '#e09a22', '#3769c4'], fruit = ['#e8413c', '#f4a12a', '#f6d64a', '#5fb34a', '#8a3fa8'];
        g.add(box(46, 7, 10, lam('#8e9aa6'), 0, 3.5, -12)); g.add(box(47, 0.8, 11, roofM('#2f7a5a'), 0, 7.4, -12));
        for(var sIdx = 0; sIdx < 4; sIdx++){
          x = -16.5 + sIdx*11;
          [-4.5, 4.5].forEach(function(dx){ [-2.2, 2.2].forEach(function(dz){ g.add(cyl(0.1, 0.1, 3.4, 6, dark, x + dx, 1.7, dz)); }); });
          for(i = 0; i < 6; i++){ var st2 = box(1.6, 0.12, 5.4, lam(i % 2 ? stripes[sIdx] : '#f7f3ea'), x - 4 + i*1.6, 3.7, 0); st2.rotation.z = 0; st2.rotation.x = 0.18; g.add(st2); }
          g.add(box(9, 1, 3.6, lam('#8a5a3a'), x, 1.1, 0.4));
          for(i = 0; i < 14; i++) g.add(ball(0.36, 0, lam(fruit[(i + sIdx) % 5]), x - 3.8 + (i % 7)*1.25, 1.9 + (i > 6 ? 0.35 : 0), 0.4 + (i > 6 ? -0.6 : 0.6)));
        }
        break;
      }
      case 'botanic': {
        var gl = glass('#cde6ef', 0.6), fr = lam('#e9eef2');
        g.add(box(40, 1, 14, fr, 0, 0.5, 0));
        var vault = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 40, 18, 1, false, -Math.PI/2, Math.PI), gl);
        vault.rotation.z = Math.PI/2; vault.position.y = 1; g.add(vault);
        for(i = -20; i <= 20; i += 4){ var hoop = new THREE.Mesh(new THREE.TorusGeometry(7.02, 0.12, 4, 18, Math.PI), fr); hoop.rotation.y = Math.PI/2; hoop.position.set(i, 1, 0); g.add(hoop); }
        g.add(cyl(8, 8, 9, 20, gl, 0, 5.5, 0)); g.add(dome(8, gl, 0, 10, 0));
        for(i = 0; i < 12; i++){ a = i/12*Math.PI*2; g.add(box(0.22, 9, 0.22, fr, Math.cos(a)*8, 5.5, Math.sin(a)*8)); }
        g.add(ball(2.8, 1, flatMat('#3f8f4a'), 0, 5, 0)); g.add(ball(2.2, 1, flatMat('#4fa35a'), -12, 3.5, 0)); g.add(ball(2.2, 1, flatMat('#4fa35a'), 12, 3.5, 0));
        break;
      }
      case 'habitat': {
        var con = lam('#d8d2c6'), glz = lam('#3b4a5c'), green = flatMat('#5f9a4e');
        var mods = [];
        [[-30, -18, -6, 6, 18, 30], [-24, -12, 0, 12, 24], [-18, -6, 6, 18], [-12, 0, 12], [-6, 6], [0]].forEach(function(row, lv){
          row.forEach(function(mx, k){ mods.push([mx + (lv % 2 ? 1.5 : -1.5), lv, ((k + lv) % 3 - 1)*2.6, (k + lv) % 2]); });
        });
        mods.forEach(function(m, k){
          var o = new THREE.Group(), mw = 11.7, mh = 3.1, md = 5.3;
          o.add(box(mw, mh, md, con, 0, mh/2, 0)); o.add(box(mw*0.8, mh*0.55, 0.12, glz, 0, mh*0.5, md/2 + 0.04));
          if(k % 3 === 0) o.add(box(mw*0.5, 0.5, md*0.7, green, mw*0.2, mh + 0.25, 0));
          o.position.set(m[0], m[1]*3.1, m[2]); o.rotation.y = m[3]*Math.PI/2; g.add(o);
        });
        break;
      }
      default: return null;
    }
    return fuse(g);
  }


  var DOORS = ['#7a4630','#2f6f4f','#2f5fa6','#c0392f','#e0b83a','#6a3f96'];
  var FLOWERS = ['#e8413c','#f4c430','#ee5fae','#9a4fd8'];
  var COATS = ['#2f3d5c','#8a2f3a','#2f6b55','#5b4a7a','#a0632b','#3a4552'];
  var CATS = ['#e8923a','#2a2a2e','#9aa3ad','#f2ece2'];
  var BINS = ['#2f7a4a','#2f5fa6','#6b7380'], MAILS = ['#d23a32','#2f5fa6'];
  function door(hue){
    var g = new THREE.Group();
    g.add(box(1.15, 2.1, 0.12, lam(DOORS[hue % DOORS.length]), 0, 1.05, 0));
    g.add(box(0.74, 0.42, 0.04, lam('#cfe0ef', '#27313d'), 0, 1.66, 0.07));
    g.add(ball(0.06, 0, lam('#f0cc6a', '#5a4a12'), 0.4, 1.0, 0.1));
    g.add(box(1.36, 0.14, 0.18, lam('#f2efe8'), 0, 2.17, 0));
    return fuse(g);
  }
  function litWindow(){ return fuse(new THREE.Group().add(box(1.3, 1.5, 0.06, lam('#ffe9b0', '#8a7430'), 0, 0, 0))); }
  function flowers(hue){
    var g = new THREE.Group(), i, fl = flatMat(FLOWERS[hue % FLOWERS.length]), leaf = flatMat('#3f8f4a');
    g.add(box(1.7, 0.32, 0.42, lam('#8a5a3a'), 0, 0.16, 0));
    for(i = 0; i < 7; i++) g.add(ball(i % 2 ? 0.15 : 0.2, 0, i % 2 ? leaf : fl, -0.72 + i*0.24, 0.42 + (i % 2)*0.05, (i % 3 - 1)*0.08));
    return fuse(g);
  }
  var dishMat = null;
  function dish(){
    var g = new THREE.Group(), grey = lam('#8d99a8');
    if(!dishMat || dishMat.userData.v !== FX.version){
      dishMat = FX.pbr ? new THREE.MeshStandardMaterial({color:col('#eef2f6'), roughness:0.5, side:THREE.DoubleSide}) : new THREE.MeshLambertMaterial({color:'#eef2f6', side:THREE.DoubleSide});
      dishMat.userData.v = FX.version;
    }
    g.add(cyl(0.06, 0.06, 0.8, 6, grey, 0, 0.4, 0));
    var d = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 6, 0, Math.PI*2, 0, Math.PI*0.34), dishMat);
    d.rotation.x = 1.05; d.position.set(0, 0.95, 0.12); g.add(d);
    var arm = cyl(0.025, 0.025, 0.62, 4, grey, 0, 1.0, 0.42); arm.rotation.x = 1.05; g.add(arm);
    g.add(ball(0.06, 0, grey, 0, 1.18, 0.66));
    return fuse(g);
  }
  function person(hue, coat, skin){
    var g = new THREE.Group(), col = C.COLORS[hue % C.COLORS.length];
    var coatM = clayFig(COATS[(coat || 0) % COATS.length]), skinM = clayFig(C.SKINS[(skin || 0) % C.SKINS.length]);
    var pants = clayFig('#2b3342'), boot = clayFig('#1f2430'), ink = clayFig('#1b2331');
    [-0.11, 0.11].forEach(function(x){
      g.add(cyl(0.085, 0.09, 0.78, 8, pants, x, 0.45, 0));
      g.add(box(0.19, 0.12, 0.3, boot, x, 0.06, 0.04));
    });
    g.add(cyl(0.21, 0.28, 0.8, 12, coatM, 0, 1.2, 0));
    g.add(ball(0.215, 1, coatM, 0, 1.56, 0));
    [-1, 1].forEach(function(sx){
      var a = cyl(0.07, 0.08, 0.66, 8, coatM, sx*0.29, 1.22, 0); a.rotation.z = sx*0.14; g.add(a);
      g.add(ball(0.075, 0, skinM, sx*0.34, 0.86, 0));
    });
    g.add(cyl(0.17, 0.2, 0.12, 12, clayFig(col.l), 0, 1.66, 0));

    g.add(ball(0.235, 2, skinM, 0, 1.9, 0));
    [-1, 1].forEach(function(sx){
      var ew = ball(0.07, 1, clayFig('#fbfaf5'), sx*0.066, 1.918, 0.19); ew.scale.set(1, 1.2, 0.8); g.add(ew);
      g.add(ball(0.03, 1, ink, sx*0.056, 1.905, 0.248));
    });
    g.add(ball(0.048, 1, skinM, 0, 1.86, 0.235));
    var gr = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 5, 10, Math.PI), clayFig('#5a2420'));
    gr.rotation.z = Math.PI; gr.scale.y = 0.7; gr.position.set(0, 1.81, 0.2); g.add(gr);
    var tq = new THREE.Mesh(new THREE.SphereGeometry(0.248, 14, 8, 0, Math.PI*2, 0, Math.PI/2), clayFig(col.c));
    tq.position.y = 1.97; g.add(tq);
    g.add(cyl(0.252, 0.252, 0.1, 14, clayFig(col.d), 0, 1.99, 0));
    g.add(ball(0.095, 1, lam('#ffffff'), 0, 2.24, 0));
    return fuse(g);
  }
  function cat(hue){
    var g = new THREE.Group(), m = lam(CATS[hue % CATS.length]), body = ball(0.24, 1, m, 0, 0.27, 0);
    body.scale.set(1, 1.15, 0.92); g.add(body);
    g.add(ball(0.17, 1, m, 0, 0.62, 0.06));
    [-1, 1].forEach(function(sx){
      var e = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), m); e.position.set(sx*0.09, 0.78, 0.05); g.add(e);
      g.add(ball(0.03, 0, lam('#3b5a1a'), sx*0.06, 0.65, 0.21));
    });
    g.add(ball(0.025, 0, lam('#e88a96'), 0, 0.6, 0.23));
    var t = cyl(0.04, 0.05, 0.5, 6, m, 0.24, 0.16, -0.12); t.rotation.z = -1.2; g.add(t);
    return fuse(g);
  }
  function bin(hue){
    var g = new THREE.Group(), m = lam(BINS[hue % BINS.length]);
    g.add(cyl(0.3, 0.26, 0.9, 12, m, 0, 0.45, 0));
    g.add(cyl(0.33, 0.33, 0.08, 12, lam(tint(BINS[hue % BINS.length], '#000000', .3)), 0, 0.94, 0));
    return fuse(g);
  }
  function mailbox(hue){
    var g = new THREE.Group(), m = lam(MAILS[hue % MAILS.length]);
    g.add(cyl(0.05, 0.05, 0.6, 6, lam('#3c4654'), 0, 0.3, 0));
    g.add(box(0.56, 0.72, 0.46, m, 0, 0.96, 0));
    var top = cyl(0.28, 0.28, 0.46, 12, m, 0, 1.32, 0); top.rotation.x = Math.PI/2; g.add(top);
    g.add(box(0.3, 0.04, 0.02, lam('#1b2331'), 0, 1.14, 0.24));
    return fuse(g);
  }


  function lights(scene, o){
    var hemi = o.hemi == null ? 0.72 : o.hemi, sunI = o.sun == null ? 0.55 : o.sun;


    if(FX.pbr){ hemi *= 0.32; sunI *= 1.55; }

    var skyHex = o.sky || (FX.pbr ? 0xc4dcff : 0xffffff), sunHex = o.sunHex || (FX.pbr ? 0xfff0d8 : 0xffffff);

    scene.add(new THREE.HemisphereLight(skyHex, o.ground || 0xb39c95, hemi));
    var sun = new THREE.DirectionalLight(sunHex, sunI);
    sun.position.copy(o.from); sun.target.position.copy(o.to || new THREE.Vector3());
    scene.add(sun); scene.add(sun.target);
    if(o.shadow && (o.fixed || quality().map)){
      sun.castShadow = true;
      if(!o.fixed) o.map = Math.min(o.map || 1024, quality().map);
      var sc = sun.shadow.camera, e = o.shadow;
      sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = o.near || 0.5; sc.far = o.far || e*6;
      sun.shadow.mapSize.set(o.map || 1024, o.map || 1024);
      sun.shadow.bias = o.bias == null ? -0.0015 : o.bias;
      sun.shadow.normalBias = o.nbias || 0;
      sun.shadow.radius = o.map >= 2048 ? 5 : 3.8;
    }
    return sun;
  }
  function shadowFloor(w, d, opacity){
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShadowMaterial({opacity:opacity || 0.26}));
    m.rotation.x = -Math.PI/2; m.receiveShadow = true;
    return m;
  }
  function ground(w, d, hex, x, y, z, tex){
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), tex ? lamT(hex, tex) : lam(hex));
    m.rotation.x = -Math.PI/2; m.position.set(x || 0, y || 0, z || 0); m.receiveShadow = true;
    return m;
  }






  var KX = 0.16, KY = 0.56;
  function lotView(G){
    var W = G.W, H = G.H, R = 9000, px = viewPixels(G);
    var cam = new THREE.Camera();
    cam.projectionMatrix.set(
      2/W, 2*KX/W, 0,    -1,
      0,   2*KY/H, -2/H,  1,
      0,  -1/R,   -KY/R,  0,
      0,   0,      0,     1);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    var scene = new THREE.Scene(), span = Math.max(W, H)*0.62;
    lights(scene, moodLight({hemi:0.66, sun:0.44, from:new THREE.Vector3(W/2 - 380, 900, H/2 - 250),
                   to:new THREE.Vector3(W/2, 0, H/2), shadow:span, near:100, far:2600, map:2048, bias:-0.002}));
    premium(scene);
    var floor = shadowFloor(W*2.4, H*2.4, 0.3); floor.position.set(W/2, 0, H/2); scene.add(floor);
    var items = {};
    function noCull(o){ o.traverse(function(m){ m.frustumCulled = false; }); return o; }
    var keep = null, kept = false, sig = NaN, age = 0;
    function stamp(){
      var t = 0, n = 0, k, o;
      for(k in items){
        o = items[k]; n++;
        if(!o.visible){ t += n*0.731; continue; }
        t += (o.position.x*1.37 + o.position.y*2.11 + o.position.z*3.73 + o.rotation.x*5.1 + o.rotation.y*7.7 + o.rotation.z*11.3 + o.scale.x*13.9)*(1 + n*0.013);
      }
      return t + n*1000003;
    }
    return {
      kx:KX, ky:KY,
      add:function(id, obj){ items[id] = noCull(obj); scene.add(obj); return obj; },
      get:function(id){ return items[id]; },
      vehicle:function(id, kind, col, len, wid){ return this.add(id, vehicle(kind, col, len, wid, false)); },

      painted:function(id, kind, col, len, wid, n){ var p = paintedVehicle(kind, col, len, wid, n); return this.add(id, p || vehicle(kind, col, len, wid, false)); },
      cone:function(id, size){ var c = cone(false); c.scale.setScalar(size); return this.add(id, c); },

      paintedCone:function(id, size){ var p = paintedCone(size); return p ? this.add(id, p) : null; },




      drawTo:function(c){
        var st = stamp();
        if(st !== sig){ sig = st; kept = false; c.drawImage(render(scene, cam, px.w, px.h, true), 0, 0, W, H); return; }
        if(!kept || ++age >= 45){
          var gl = render(scene, cam, px.w, px.h, true);
          if(!keep) keep = document.createElement('canvas');
          if(keep.width !== px.w || keep.height !== px.h){ keep.width = px.w; keep.height = px.h; }
          var kc = keep.getContext('2d'); kc.clearRect(0, 0, px.w, px.h); kc.drawImage(gl, 0, 0);
          kept = true; age = 0;
        }
        c.drawImage(keep, 0, 0, W, H);
      },
      __rest:function(){ return kept; },
      dispose:function(){ keep = null; kept = false; disposeScene(scene); }
    };
  }


  var BOX = 0.95, M2L = 0.235;
  function trafficView(G, cars, lenOf, headingOf, reach){
    var sn = C.season(), px = viewPixels(G);
    var PL = window.Places, where = PL ? PL.current() : null, style = where && where.style;
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(moodSky(sn.sky[1]));


    var fov = 40, el = 54*Math.PI/180, asp = G.W/G.H, t = Math.tan(fov*Math.PI/360);

    var dist = Math.max(3.8/(t*asp), (reach + 0.4)/(Math.cos(el) - Math.sin(el)/Math.tan(el + fov*Math.PI/360)));
    var cam = new THREE.PerspectiveCamera(fov, asp, 0.5, 160);
    cam.position.set(0, dist*Math.sin(el), dist*Math.cos(el) + 0.25); cam.lookAt(0, 0, 0.25);
    cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    lights(scene, moodLight({hemi:0.6, sun:0.5, from:new THREE.Vector3(-7, 13, 5), shadow:11, near:1, far:40, map:2048, bias:-0.0012}));
    premium(scene);
    var post = postFX({live:true, bloom:{strength:0.4, radius:0.4, threshold:1.15},
                       tilt:{y:0.56, band:0.36, amount:3}, vignette:0.2});


    scene.add(ground(120, 120, sn.ground, 0, 0, 0, sn.banks ? 'snow' : 'grass'));
    var kerb = lam(sn.verge), blockM = lam(sn.ground), d, i, q;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q2){
      var bl = box(50, 0.07, 50, blockM, q2[0]*(BOX + 25.16), 0.035, q2[1]*(BOX + 25.16)); bl.receiveShadow = true; scene.add(bl);
      var k1 = box(50.16, 0.08, 0.16, kerb, q2[0]*(BOX + 25.08), 0.04, q2[1]*(BOX + 0.08)); k1.receiveShadow = true; scene.add(k1);
      var k2 = box(0.16, 0.08, 50.16, kerb, q2[0]*(BOX + 0.08), 0.04, q2[1]*(BOX + 25.08)); k2.receiveShadow = true; scene.add(k2);
    });
    var road = where && where.ground === 'cobble' ? '#6f6a66' : '#59657a';
    var roadTx = where && where.ground === 'cobble' ? 'cobble' : 'asphalt';
    scene.add(ground(BOX*2, 120, road, 0, 0.004, 0, roadTx));
    scene.add(ground(120, BOX*2, road, 0, 0.005, 0, roadTx));
    var paintG = new THREE.Group(), yel = lam('#f6c945', '#5a4a12'), wht = lam('#ffffff', '#555555');
    function mark(w, dz, m, x, z){ var p = M(new THREE.PlaneGeometry(w, dz), m, x, 0.012, z); p.rotation.x = -Math.PI/2; paintG.add(p); }
    for(d = BOX + 0.8; d < 30; d += 0.85){
      mark(0.07, 0.44, yel, 0, d); mark(0.07, 0.44, yel, 0, -d); mark(0.44, 0.07, yel, d, 0); mark(0.44, 0.07, yel, -d, 0);
    }
    for(i = 0; i < 5; i++){
      var o = -BOX + 0.2 + i*0.39;
      mark(0.2, 0.34, wht, o, BOX + 0.27); mark(0.2, 0.34, wht, o, -BOX - 0.27);
      mark(0.34, 0.2, wht, BOX + 0.27, o); mark(0.34, 0.2, wht, -BOX - 0.27, o);
    }
    var pm = fuse(paintG); pm.traverse(function(m){ m.castShadow = false; m.receiveShadow = true; }); scene.add(pm);


    function place(obj, x, z, rot, s){
      obj.scale.setScalar((s || 1)*M2L); obj.position.set(x, 0.07, z); obj.rotation.y = rot || 0; scene.add(obj);
    }


    var LMPOS = {basilica:{x:2.7, h:4.4, w:3.1, rot:-0.3}, pvm:{x:-2.7, h:6.4, w:2.9, rot:0.2}, oratory:{x:2.75, h:4.6, w:3.3, rot:-0.35},
                 bridge:{x:0, h:3.4}};
    var lmAt = where && where.lm ? (LMPOS[where.lm] || {x:2.7, h:4.4, w:3.1}) : null;
    if(lmAt){
      var lmObj = addLandmark(scene, where.lm, sn, {x:lmAt.x, z:-(BOX + 7), h:lmAt.h, rot:lmAt.rot});
      if(lmObj){
        var lb = new THREE.Box3().setFromObject(lmObj), lw = lb.max.x - lb.min.x;
        if(lmAt.w && lw > lmAt.w) lmObj.scale.multiplyScalar(lmAt.w/lw);
        var tv = new THREE.Vector3();
        for(var lz = -(BOX + 7); lz < -(BOX + 1); lz += 0.2){
          lmObj.position.z = lz; lmObj.updateMatrixWorld(true); lb.setFromObject(lmObj);
          if(lb.max.z > -(BOX + 0.45)){ lmObj.position.z -= 0.2; break; }
          tv.set(lmObj.position.x, lb.max.y, lb.min.z + (lb.max.z - lb.min.z)*0.3).project(cam);
          if((1 - tv.y)/2 > 0.07) break;
        }
      }
    }
    var GLASS = ['#5d86a8', '#4f7896', '#6f97b5', '#7da3bf'];
    var hue = 0;
    [-1, 1].forEach(function(sx){
      for(i = 0; i < 3; i++){
        var bx = sx*(BOX + 1.2 + i*1.62);
        var lmSide = lmAt && lmAt.x && (lmAt.x > 0) === (sx > 0);
        if(lmSide){ hue++; continue; }
        var front = style === 'glass' ? (i === 1 ? shop(hue, sn, null, 'glass') : block(6.2, 12 + (hue % 3)*5, 5.4, GLASS[hue % 4], hue))
                  : i === 1 ? shop(hue, sn, null, style) : house(hue, sn, {style:style});
        place(front, bx, -(BOX + 2.35), 0); hue++;
        if(lmSide) continue;
        var farCol = style === 'glass' ? GLASS[(hue + 1) % 4] : tint(HOUSE[(hue + 3) % 6], '#ffffff', .3);
        place(block(9, (style === 'glass' ? 22 : 15) + ((hue*5) % 3)*5, 8, farCol, hue), bx + sx*0.3, -(BOX + 4.9), 0);
      }


      var lawn = slab(3.3, 4.6, 0.05, 0.5, lam(sn.grass), sx*(BOX + 2.15), 0.07, BOX + 2.9); lawn.receiveShadow = true; scene.add(lawn);
      place(pine(sn), sx*(BOX + 1.1), BOX + 1.2, 0, 0.9);
      place(tree(sn, 1), sx*(BOX + 2.5), BOX + 2.1, 0, 0.95);
      place(pine(sn), sx*(BOX + 3.3), BOX + 1.3, 0, 0.75);
      place(tree(sn, 2), sx*(BOX + 1.5), BOX + 3.9, 0, 1.05);
      place(lamp(), sx*(BOX + 0.3), -(BOX + 0.3), sx > 0 ? Math.PI : 0);
      place(lamp(), sx*(BOX + 0.3), BOX + 0.3, sx > 0 ? Math.PI : 0);
    });
    place(cone(false), -(BOX + 0.32), BOX + 0.32, 0, 2.4); place(cone(false), BOX + 0.32, BOX + 0.36, 0, 2.4);

    var meshes = cars.map(function(car){
      var g = new THREE.Group(), L = lenOf(car);
      g.add(vehicle(car.amb ? 'amb' : car.kind, C.COLORS[car.col % C.COLORS.length], L, 0.58, true));

      var ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.72, 40),
        basic('#ff3b30', {transparent:true, opacity:0.95, side:THREE.DoubleSide}));
      ring.rotation.x = -Math.PI/2; ring.position.y = 0.02; ring.visible = false; g.add(ring);
      g.userData = {ring:ring, rx:(L/2 + 0.16)/0.66, ry:(0.29 + 0.16)/0.66};
      g.visible = false; scene.add(g);
      return g;
    });
    var v = new THREE.Vector3();
    return {
      project:function(x, z, y){
        v.set(x, y == null ? 0.3 : y, z).project(cam);
        return {x:(v.x*0.5 + 0.5)*G.W, y:(-v.y*0.5 + 0.5)*G.H};
      },
      sync:function(list, worldOf, time){
        for(var i2 = 0; i2 < list.length; i2++){
          var car = list[i2], m = meshes[i2], u = m.userData;
          var on = car.state === 'run' || car.state === 'wreck';
          m.visible = on;
          if(!on) continue;
          var w = worldOf(car), grow = Math.min(1, (car.age || 0)/0.3);
          m.position.set(w.x, car.bumpT > 0 ? Math.abs(Math.sin(car.bumpT*20))*0.07 : 0, w.z);

          var pt = Math.max(-0.07, Math.min(0.045, (car.acc || 0)*0.008));
          u.pitch = (u.pitch || 0) + (pt - (u.pitch || 0))*0.25;
          m.rotation.order = 'YXZ'; m.rotation.set(0, headingOf(car.dir), u.pitch);
          m.scale.setScalar(0.4 + 0.6*grow);
          if(car.state === 'wreck'){
            var f = Math.max(0, car.wreckT/0.7);
            m.rotation.y += (1 - f)*9; m.rotation.z = (1 - f)*1.2; m.position.y = Math.sin((1 - f)*Math.PI)*1.1;
            m.scale.setScalar(0.3 + 0.7*f);
          }
          var held = car.held && car.state === 'run';
          u.ring.visible = held;
          if(held){
            var pul = 1 + Math.sin(time*7)*0.05;
            u.ring.scale.set(u.rx*pul, u.ry*pul, 1);
          }
        }
      },
      drawTo:function(c){ c.drawImage(render(scene, cam, px.w, px.h, true, {post:post}), 0, 0, G.W, G.H); },
      dispose:function(){ post.dispose(); disposeScene(scene); }
    };
  }








  var PAINTED = {
    houses:{file:'assets/ui/houses34.webp', w:10.4, info:[
      {r:[10, 28, 492, 455], ar:0.9239}, {r:[522, 27, 492, 457], ar:0.928},
      {r:[10, 541, 492, 453], ar:0.9211}, {r:[522, 540, 492, 456], ar:0.9265}]},


    shops:{file:'assets/ui/shops34.webp', w:8.95, info:[
      {r:[10, 51, 492, 409], ar:0.8314}, {r:[522, 49, 492, 413], ar:0.8393},
      {r:[10, 558, 492, 420], ar:0.8536}, {r:[522, 555, 492, 425], ar:0.8641}]},




    fronts:{file:'assets/ui/fronts.webp', W:2048, H:1024, info:[
      {r:[10, 120, 492, 382], ar:0.7761, b:[0.189, 0.854, 0.078], wall:'#bcd0da'},
      {r:[522, 131, 492, 371], ar:0.7534, b:[0.185, 0.853, 0.094], wall:'#f8deba'},
      {r:[1034, 116, 492, 386], ar:0.7852, b:[0.188, 0.848, 0.102], wall:'#f4baad'},
      {r:[1546, 140, 492, 362], ar:0.7364, b:[0.191, 0.842, 0.074], wall:'#b55038'},
      {r:[10, 572, 492, 442], ar:0.8991, b:[0.04, 0.97, 0.021], wall:'#ac5355', shop:1},
      {r:[522, 567, 492, 447], ar:0.9092, b:[0.042, 0.969, 0.019], wall:'#826e95', shop:1},
      {r:[1034, 572, 492, 442], ar:0.8988, b:[0.04, 0.968, 0.02], wall:'#6a8d80', shop:1},
      {r:[1546, 572, 492, 442], ar:0.8993, b:[0.039, 0.969, 0.023], wall:'#b99667', shop:1}]},





    veh:{file:'assets/ui/veh.webp', W:1024, H:1024, dx:512, info:{



      car:{r:[4, 4, 158, 283], bw:0.7975, roof:[95, 158]},
      car2:{r:[4, 297, 158, 289], bw:0.8195, roof:[120, 102]},
      car3:{r:[4, 596, 158, 317], bw:0.8088, roof:[119, 107]},
      van:{r:[174, 4, 158, 416], bw:0.7836, roof:[112, 278]},
      bus:{r:[344, 4, 158, 560], bw:0.7868, roof:[106, 420]}}},





    rows:{file:'assets/ui/rows.webp', W:2048, H:2048, info:[
      {key:'houses', tex:'rows', mass:'brick', r:[8, 8, 2000, 671], ar:0.3355, cb:0.0886, H:671, endL:'#9b594d', endR:'#cdbba4', slots:4, soff:[], balc:[], fx:[]},
      {key:'grey', tex:'rows', mass:'stone', r:[8, 1350, 2000, 671], ar:0.3355, cb:0.0796, H:671, endL:'#897d73', endR:'#94afbf', slots:4, soff:[], balc:[], fx:[]},
      {key:'down', tex:'rows2', mass:'brick', r:[8, 8, 1990, 2032], ar:1.0211, cb:0.1473, H:2032, endL:'#b66657', endR:'#c9c5bc', slots:4, soff:[], balc:[], fx:[]},
      {key:'shops', tex:'rows', mass:'clay', r:[8, 687, 2000, 655], ar:0.3275, cb:0.1085, H:655, endL:'#c49e89', endR:'#ae7061', slots:4, soff:[], balc:[], fx:[]}]},
    rowfx:{file:'assets/ui/rowfx.webp', W:2048, H:1024},

    rows2:{file:'assets/ui/rows2.webp', W:2048, H:2048}, rowfx2:{file:'assets/ui/rowfx2.webp', W:2048, H:1024},



    props:{file:'assets/ui/props.webp', W:1024, H:2048, clay:1, info:{
      lamp:[8, 8, 79, 380, 4.0, 0.5], light:[95, 8, 212, 380, 4.6, 0.139], bench:[315, 8, 330, 210, 1.1, 0.498], hydrant:[653, 8, 202, 330, 0.9, 0.493], bin:[8, 396, 200, 330, 1.05, 0.495], mailbox:[216, 396, 196, 330, 1.35, 0.497], bikes:[420, 396, 330, 234, 1.15, 0.844], sign:[758, 396, 120, 380, 2.6, 0.496],

      tree:[8, 784, 247, 340, 4.4, 0.5], tree_spring:[263, 784, 260, 340, 4.4, 0.5], tree_fall:[531, 784, 247, 340, 4.4, 0.5], tree_winter:[8, 1132, 249, 340, 4.3, 0.5], pine:[265, 1132, 231, 340, 4.6, 0.5], pine_snow:[504, 1132, 238, 340, 4.6, 0.5],

      lamp2:[8, 8, 79, 380, 4.4, 0.5], fruit:[315, 8, 330, 210, 1.1, 0.498], hotdog:[420, 396, 330, 234, 1.15, 0.844], busstop:[758, 396, 120, 380, 2.6, 0.496], meter:[758, 396, 120, 380, 1.6, 0.496], news:[8, 396, 200, 330, 1.05, 0.495], ebox:[216, 396, 196, 330, 1.35, 0.497]}},



    folk:{file:'assets/ui/folk.webp', W:1024, H:768, front:['f_coffee', 'f_wave', 'f_kid', 'f_phone', 'f_clap'],
      back:['b_bread', 'b_gran', 'b_pack', 'b_dog', 'b_girl'], info:{
      f_coffee:[8, 8, 163, 349, 1.79, 0.512], f_wave:[179, 8, 174, 340, 1.746, 0.571], f_kid:[361, 8, 198, 264, 1.356, 0.51],
      f_phone:[567, 8, 148, 337, 1.732, 0.51], f_clap:[723, 8, 157, 353, 1.815, 0.503], b_bread:[8, 369, 167, 335, 1.722, 0.452],
      b_gran:[183, 369, 245, 328, 1.683, 0.57], b_pack:[436, 369, 154, 342, 1.756, 0.491], b_dog:[598, 369, 253, 355, 1.824, 0.502],
      b_girl:[859, 369, 146, 320, 1.644, 0.49]}},




    cars:{file:'assets/ui/cars.webp', W:2048, H:1024, pxm:48, info:{"car":{"L":4.3,"W":1.92,"Hm":1.619,"P":11.3576,"r":0.36,"wheels":[0.86,3.44],"pts":[0.0168,0.3567,0.0209,0.3314,0.0313,0.3081,0.0472,0.2881,0.0677,0.2728,0.0914,0.2633,0.1167,0.26,0.4418,0.26,0.4309,0.3884,0.4587,0.5143,0.5224,0.6264,0.6166,0.7144,0.7325,0.7707,0.86,0.79,0.9875,0.7707,1.1034,0.7144,1.1976,0.6264,1.2613,0.5143,1.2891,0.3884,1.2782,0.26,3.0218,0.26,3.0109,0.3884,3.0387,0.5143,3.1024,0.6264,3.1966,0.7144,3.3125,0.7707,3.44,0.79,3.5675,0.7707,3.6834,0.7144,3.7776,0.6264,3.8413,0.5143,3.8691,0.3884,3.8582,0.26,4.168,0.26,4.1925,0.2631,4.2156,0.272,4.2357,0.2864,4.2517,0.3053,4.2626,0.3275,4.2676,0.3517,4.2841,0.5498,4.2823,0.602,4.2681,0.6524,4.2425,0.6979,4.2068,0.7362,4.1632,0.7649,4.1139,0.7825,3.2902,0.9708,3.2771,0.9743,3.2644,0.9788,3.252,0.9842,3.2401,0.9905,3.2287,0.9977,3.2178,1.0057,2.5589,1.5329,2.5392,1.5469,2.5181,1.5587,2.4958,1.5682,2.4725,1.5751,2.4487,1.5794,2.4245,1.581,1.1326,1.5989,1.1058,1.598,1.0793,1.5945,1.0532,1.5885,1.0278,1.5801,1.0034,1.5693,0.98,1.5562,0.2392,1.092,0.2329,1.0879,0.2268,1.0836,0.2208,1.079,0.215,1.0742,0.2094,1.0692,0.204,1.064,0.0491,0.9091,0.0347,0.8926,0.0228,0.8744,0.0134,0.8547,0.0068,0.8339,0.0031,0.8124,0.0023,0.7906],"s":[0.0,0.0256,0.0511,0.0767,0.1022,0.1278,0.1533,0.4784,0.6073,0.7362,0.8651,0.994,1.1229,1.2518,1.3807,1.5096,1.6386,1.7675,1.8964,2.0253,3.7689,3.8978,4.0267,4.1556,4.2845,4.4134,4.5423,4.6712,4.8001,4.929,5.0579,5.1868,5.3157,5.6255,5.6502,5.675,5.6997,5.7244,5.7492,5.7739,5.9727,6.025,6.0772,6.1295,6.1818,6.2341,6.2864,7.1314,7.1449,7.1584,7.1719,7.1854,7.1989,7.2124,8.0562,8.0804,8.1046,8.1288,8.153,8.1773,8.2015,9.4936,9.5204,9.5471,9.5739,9.6006,9.6274,9.6541,10.5283,10.5358,10.5434,10.5509,10.5584,10.5659,10.5735,10.7925,10.8143,10.8361,10.8579,10.8798,10.9016,10.9234],"side":[558,406,215,86],"wall":[4,406,548,95]},"van":{"L":5.6,"W":2.0,"Hm":2.257,"P":15.3732,"r":0.38,"wheels":[1.02,4.58],"pts":[0.021,0.401,0.0242,0.3749,0.0341,0.3506,0.05,0.3297,0.0707,0.3136,0.095,0.3035,0.121,0.3,0.5772,0.3,0.5729,0.4307,0.6063,0.5571,0.6747,0.6685,0.7722,0.7556,0.8906,0.811,1.02,0.83,1.1494,0.811,1.2678,0.7556,1.3653,0.6685,1.4337,0.5571,1.4671,0.4307,1.4628,0.3,4.1372,0.3,4.1329,0.4307,4.1663,0.5571,4.2347,0.6685,4.3322,0.7556,4.4506,0.811,4.58,0.83,4.7094,0.811,4.8278,0.7556,4.9253,0.6685,4.9937,0.5571,5.0271,0.4307,5.0228,0.3,5.4662,0.3,5.4911,0.3031,5.5144,0.3123,5.5346,0.327,5.5506,0.3463,5.5613,0.369,5.566,0.3936,5.592,0.7961,5.591,0.8331,5.5831,0.8692,5.5688,0.9033,5.5484,0.9342,5.5227,0.9607,5.4925,0.9821,5.1793,1.1631,5.1698,1.169,5.1609,1.1755,5.1524,1.1826,5.1444,1.1903,5.1369,1.1986,5.1301,1.2073,4.4966,2.0751,4.4705,2.1056,4.44,2.1317,4.4059,2.1528,4.369,2.1684,4.3301,2.1781,4.2901,2.1818,0.2808,2.2367,0.2184,2.2293,0.1601,2.2061,0.1098,2.1685,0.071,2.1191,0.0464,2.0614,0.0375,1.9992],"s":[0.0,0.0263,0.0526,0.0788,0.1051,0.1314,0.1577,0.6138,0.7445,0.8753,1.006,1.1368,1.2675,1.3983,1.529,1.6598,1.7905,1.9213,2.052,2.1828,4.8571,4.9879,5.1186,5.2494,5.3801,5.5109,5.6416,5.7724,5.9031,6.0339,6.1646,6.2954,6.4261,6.8695,6.8946,6.9196,6.9447,6.9697,6.9947,7.0198,7.4231,7.4601,7.4971,7.5341,7.5711,7.6081,7.6451,8.0068,8.0179,8.029,8.0401,8.0512,8.0623,8.0734,9.1478,9.1879,9.2281,9.2682,9.3083,9.3484,9.3885,13.3982,13.461,13.5238,13.5866,13.6494,13.7121,13.7749],"side":[1421,166,277,117],"wall":[1004,290,740,98]},"truck":{"L":7.2,"W":2.24,"Hm":3.08,"P":20.651,"r":0.46,"wheels":[1.25,2.3,6.05],"pts":[0.0,0.54,0.002,0.5245,0.008,0.51,0.0176,0.4976,0.03,0.488,0.0445,0.482,0.06,0.48,0.7204,0.48,0.7426,0.6132,0.7978,0.7365,0.8824,0.8418,0.9908,0.9223,1.116,0.9728,1.25,0.99,1.384,0.9728,1.5092,0.9223,1.6176,0.8418,1.7022,0.7365,1.7574,0.6132,1.7796,0.48,1.7704,0.48,1.7926,0.6132,1.8478,0.7365,1.9324,0.8418,2.0408,0.9223,2.166,0.9728,2.3,0.99,2.434,0.9728,2.5592,0.9223,2.6676,0.8418,2.7522,0.7365,2.8074,0.6132,2.8296,0.48,5.5204,0.48,5.5426,0.6132,5.5978,0.7365,5.6824,0.8418,5.7908,0.9223,5.916,0.9728,6.05,0.99,6.184,0.9728,6.3092,0.9223,6.4176,0.8418,6.5022,0.7365,6.5574,0.6132,6.5796,0.48,7.0646,0.48,7.0898,0.4832,7.1133,0.4926,7.1337,0.5076,7.1496,0.5273,7.1601,0.5503,7.1645,0.5752,7.1988,1.2942,7.1989,1.3027,7.1987,1.3112,7.1979,1.3198,7.1967,1.3282,7.1951,1.3366,7.193,1.3449,6.9546,2.1964,6.941,2.2309,6.9206,2.2619,6.8942,2.288,6.8631,2.3082,6.8285,2.3216,6.7918,2.3275,5.2223,2.4199,5.2216,2.4199,5.2208,2.4199,5.22,2.42,5.2192,2.42,5.2184,2.42,5.2176,2.42,5.1176,2.42,5.1076,2.4213,5.0983,2.425,5.0902,2.4308,5.0838,2.4386,5.0795,2.4477,5.0777,2.4575,5.0459,2.9662,5.0412,2.9909,5.0305,3.0136,5.0145,3.0329,4.9942,3.0476,4.9709,3.0569,4.9461,3.06,0.1,3.06,0.0741,3.0566,0.05,3.0466,0.0293,3.0307,0.0134,3.01,0.0034,2.9859,0.0,2.96],"s":[0.0,0.0157,0.0313,0.047,0.0627,0.0783,0.094,0.7544,0.8894,1.0245,1.1595,1.2946,1.4296,1.5647,1.6997,1.8348,1.9698,2.1049,2.2399,2.375,2.3842,2.5193,2.6543,2.7894,2.9244,3.0595,3.1945,3.3296,3.4646,3.5997,3.7347,3.8698,4.0048,6.6956,6.8306,6.9657,7.1007,7.2358,7.3708,7.5059,7.641,7.776,7.9111,8.0461,8.1812,8.3162,8.8012,8.8266,8.8519,8.8772,8.9025,8.9278,8.9531,9.6729,9.6814,9.69,9.6985,9.7071,9.7156,9.7242,10.6084,10.6455,10.6826,10.7197,10.7568,10.7939,10.831,12.4032,12.404,12.4048,12.4056,12.4064,12.4071,12.4079,12.508,12.518,12.5281,12.5381,12.5481,12.5582,12.5682,13.0779,13.103,13.1281,13.1531,13.1782,13.2033,13.2283,18.0744,18.1005,18.1266,18.1527,18.1788,18.2049,18.231],"side":[4,4,354,156],"wall":[4,290,994,110]},"bus":{"L":11.5,"W":2.4,"Hm":3.078,"P":29.339,"r":0.5,"wheels":[2.35,9.2],"pts":[0.0239,0.4837,0.0265,0.4571,0.036,0.4322,0.0518,0.4106,0.0727,0.394,0.0973,0.3836,0.1238,0.38,1.7928,0.38,1.7821,0.5484,1.8211,0.7126,1.9065,0.8581,2.0308,0.9723,2.1831,1.045,2.35,1.07,2.5169,1.045,2.6692,0.9723,2.7935,0.8581,2.8789,0.7126,2.9179,0.5484,2.9072,0.38,8.6428,0.38,8.6321,0.5484,8.6711,0.7126,8.7565,0.8581,8.8808,0.9723,9.0331,1.045,9.2,1.07,9.3669,1.045,9.5192,0.9723,9.6435,0.8581,9.7289,0.7126,9.7679,0.5484,9.7572,0.38,11.3183,0.38,11.3548,0.3848,11.3888,0.399,11.4179,0.4216,11.4401,0.451,11.4539,0.4851,11.4583,0.5217,11.4403,1.9932,11.44,2.0021,11.4393,2.0109,11.4382,2.0197,11.4368,2.0285,11.4349,2.0372,11.4326,2.0457,11.2218,2.7836,11.1977,2.8432,11.1614,2.8962,11.1147,2.9402,11.0596,2.9734,10.9988,2.994,10.935,3.0012,0.43,3.0583,0.3487,3.0483,0.2727,3.018,0.2068,2.9694,0.1555,2.9057,0.1219,2.831,0.1084,2.7503],"s":[0.0,0.0267,0.0534,0.0802,0.1069,0.1336,0.1603,1.8293,1.9981,2.1668,2.3356,2.5043,2.6731,2.8418,3.0106,3.1793,3.3481,3.5168,3.6856,3.8543,9.5899,9.7587,9.9274,10.0962,10.2649,10.4337,10.6024,10.7712,10.9399,11.1087,11.2774,11.4462,11.6149,13.176,13.2128,13.2497,13.2865,13.3233,13.3602,13.397,14.8686,14.8775,14.8864,14.8952,14.9041,14.913,14.9218,15.6893,15.7535,15.8177,15.882,15.9462,16.0104,16.0746,26.5798,26.6617,26.7435,26.8254,26.9072,26.9891,27.0709],"side":[364,4,560,156],"wall":[4,166,1411,118]}}},





    rider:{file:'assets/ui/rider.webp', W:2048, H:1536, row:384, pxm:157.0, info:{p0:{r:[8, 19, 152, 361], ax:0.487}, p1:{r:[170, 19, 152, 361], ax:0.506}, lean_l:{r:[332, 25, 210, 355], ax:0.874}, lean_r:{r:[552, 25, 210, 355], ax:0.121}, jump:{r:[772, 32, 229, 348], ax:0.473}, duck:{r:[1011, 61, 215, 319], ax:0.504, sc:0.674}, fall:{r:[1236, 17, 225, 363], ax:0.451}}},




    signs:{file:'assets/ui/signs.webp', W:2048, H:1024, info:{
      sign:{r:[8, 8, 466, 580], boards:[[46, 38, 220, 211], [243, 38, 417, 210]], board:[52, 41, 411, 207], w:2.2}, banner:{r:[486, 8, 829, 392], board:[44, 80, 772, 194], w:7.4},
      arch:{r:[1327, 8, 520, 339]}, finish:{r:[8, 648, 520, 360]}}},



    backrow:{file:'assets/ui/backrow.webp', W:2048, H:2048, clay:1, info:[{r:[4, 4, 281, 1000], w:8.43, h:30.0}, {r:[291, 4, 245, 1000], w:8.33, h:34.0}, {r:[542, 4, 275, 1000], w:8.25, h:30.0}, {r:[823, 4, 263, 1000], w:7.89, h:30.0}, {r:[1092, 4, 246, 1000], w:8.36, h:34.0}, {r:[1344, 4, 273, 1000], w:8.19, h:30.0}, {r:[1623, 4, 292, 1000], w:8.76, h:30.0}, {r:[4, 1010, 266, 1000], w:9.04, h:34.0}]},



    tc_wave:{file:'assets/ui/tc_wave.webp', W:381, H:480}, tc_cheer:{file:'assets/ui/tc_cheer.webp', W:388, H:523},
    busside:{file:'assets/ui/busside.webp', W:1024, H:543},
    tc_wave1:{file:'assets/ui/tc_wave1.webp', W:381, H:480}, tc_wave2:{file:'assets/ui/tc_wave2.webp', W:381, H:480},
    tc_wave3:{file:'assets/ui/tc_wave3.webp', W:381, H:480},
    tc_wink:{file:'assets/ui/tc_wink.webp', W:366, H:479},
    backrow2:{file:'assets/ui/backrow2.webp', W:2048, H:2048, info:[{r:[4, 4, 797, 470], w:26.11, h:15.4, old:1}, {r:[807, 4, 563, 470], w:22.52, h:18.8, old:0}, {r:[1376, 4, 563, 470], w:22.52, h:18.8, old:0}, {r:[4, 480, 454, 470], w:18.84, h:19.5, old:1}, {r:[464, 480, 399, 470], w:15.37, h:18.1, old:1}, {r:[869, 480, 391, 470], w:15.56, h:18.7, old:1}, {r:[1266, 480, 378, 470], w:12.39, h:15.4, old:1}, {r:[1650, 480, 341, 470], w:11.9, h:16.4, old:1}, {r:[4, 956, 255, 470], w:10.15, h:18.7, old:1}, {r:[265, 956, 244, 470], w:7.22, h:13.9, old:0}, {r:[515, 956, 244, 470], w:7.22, h:13.9, old:0}, {r:[765, 956, 236, 470], w:6.38, h:12.7, old:0}, {r:[1007, 956, 236, 470], w:6.38, h:12.7, old:0}, {r:[1249, 956, 227, 470], w:8.11, h:16.8, old:0}, {r:[1482, 956, 227, 470], w:8.11, h:16.8, old:0}, {r:[1715, 956, 227, 470], w:8.11, h:16.8, old:0}, {r:[4, 1432, 227, 470], w:8.11, h:16.8, old:0}, {r:[237, 1432, 134, 470], w:7.33, h:25.7, old:0}, {r:[377, 1432, 134, 470], w:7.33, h:25.7, old:0}]},



    busback:{file:'assets/ui/busback.webp', W:1100, H:672, dx:550, r:[8, 8, 530, 652], body:[0.0868, 0.9132]},

    bcone:{file:'assets/ui/bc_cone.webp', W:200, H:200},
    obst:{file:'assets/ui/obst.webp', W:1024, H:1024, info:[
      {r:[10, 10, 492, 336], ar:0.6829}, {r:[522, 10, 492, 309], ar:0.628},
      {r:[10, 520, 492, 193], ar:0.3923}, {r:[522, 520, 492, 179], ar:0.3638}]}};


  function preloadPainted(){
    ['veh', 'bcone', 'obst', 'rows', 'backrow', 'backrow2', 'rowfx', 'rows2', 'rowfx2', 'props', 'folk', 'cars', 'rider', 'busback', 'signs',
     'houses', 'shops', 'tc_wave1', 'tc_cheer'].forEach(function(n){ if(PAINTED[n]) withPainted(n, function(){}, function(){}); });
    roadMap();
  }
  function withPainted(name, ok, fail){
    var S = PAINTED[name];
    if(S.tex){ ok(S.tex); return; }
    if(S.bad){ if(fail) fail(); return; }
    (S.wait = S.wait || []).push([ok, fail]);
    if(S.started) return;
    S.started = true;
    function failAll(){ S.bad = true; S.wait.splice(0).forEach(function(f){ try { if(f[1]) f[1](); } catch(e){} }); }
    try {
      var im = new Image();
      im.onload = function(){
        try {
          var t = new THREE.Texture(im);
          if(FX.pbr) t.encoding = THREE.sRGBEncoding;
          t.anisotropy = 4; t.needsUpdate = true; S.tex = t;
        } catch(e){ failAll(); return; }
        S.wait.splice(0).forEach(function(f){ try { f[0](S.tex); } catch(e){} });
      };
      im.onerror = failAll;
      im.src = S.file;
    } catch(e){ failAll(); }
  }
  function cutMat(S){
    if(S.mat && S.mat.map === S.tex) return S.mat;

    S.mat = new THREE.MeshBasicMaterial({map:S.tex, transparent:true, alphaTest:0.04, depthWrite:true,
                                         color:new THREE.Color(0.9, 0.88, 0.95)});
    return S.mat;
  }
  var CUT_BLOB = null, CUT_BLOB_G = null;
  function cutBlob(){
    if(CUT_BLOB) return CUT_BLOB;
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    CUT_BLOB = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv), color:new THREE.Color(0.08, 0.06, 0.12), transparent:true, opacity:0.42, depthWrite:false});
    CUT_BLOB_G = new THREE.PlaneGeometry(1, 1);
    return CUT_BLOB;
  }


  function ticoneCard(h, pose){
    var S = PAINTED[pose || 'tc_wave1']; if(!S || !S.tex) S = PAINTED.tc_wave; if(!S || !S.tex) return null;
    var w = h*S.W/S.H, geo = new THREE.PlaneGeometry(w, h), g = new THREE.Group(); geo.translate(0, h/2, 0);
    var card = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:S.tex, transparent:true, alphaTest:0.3, depthWrite:true, color:new THREE.Color(0.96, 0.94, 0.98)}));
    card.castShadow = card.receiveShadow = false; card.userData.face = 1; g.add(card);
    var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
    sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.04, 0.05); sh.scale.set(w*0.85, w*0.45, 1); sh.renderOrder = 1; g.add(sh);
    return g;
  }


  function folkCard(k, sc){
    var FK = PAINTED.folk; if(!FK || !FK.tex) return null;
    var nm = FK.front[((k | 0) % FK.front.length + FK.front.length) % FK.front.length], r = FK.info[nm];
    var h = r[4]*(sc || 1), w = h*r[2]/r[3], geo = new THREE.PlaneGeometry(w, h), g = new THREE.Group();
    geo.translate((0.5 - r[5])*w, h/2, 0);
    var uv = geo.attributes.uv, U0 = r[0]/FK.W, U1 = (r[0] + r[2])/FK.W, Vt = 1 - r[1]/FK.H, Vb = 1 - (r[1] + r[3])/FK.H;
    uv.setXY(0, U0, Vt); uv.setXY(1, U1, Vt); uv.setXY(2, U0, Vb); uv.setXY(3, U1, Vb); uv.needsUpdate = true;
    FK.cardMat = FK.cardMat || new THREE.MeshBasicMaterial({map:FK.tex, transparent:true, alphaTest:0.3, depthWrite:true, color:new THREE.Color(0.94, 0.92, 0.97)});
    var card = new THREE.Mesh(geo, FK.cardMat); card.castShadow = card.receiveShadow = false; card.userData.face = 1; g.add(card);
    var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
    sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.04, 0.05); sh.scale.set(w*0.8, 0.5*(sc || 1), 1); sh.renderOrder = 1; g.add(sh);
    return g;
  }


  function paintedCut(name, k){
    var S = PAINTED[name], key = k % S.info.length, F = S.info[key], g = new THREE.Group();
    var PW = S.w, PH = PW*F.ar;
    S.geo = S.geo || {};
    var geo = S.geo[key];
    if(!geo){
      geo = S.geo[key] = new THREE.PlaneGeometry(PW, PH);
      geo.translate(0, PH/2, 0);
      var uv = geo.attributes.uv, r = F.r, U0 = r[0]/1024, U1 = (r[0] + r[2])/1024, Vt = 1 - r[1]/1024, Vb = 1 - (r[1] + r[3])/1024;
      uv.setXY(0, U0, Vt); uv.setXY(1, U1, Vt); uv.setXY(2, U0, Vb); uv.setXY(3, U1, Vb); uv.needsUpdate = true;
    }
    var card = new THREE.Mesh(geo, cutMat(S));
    card.userData.cut = 1; card.castShadow = false; card.receiveShadow = false;
    g.add(card);
    var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
    sh.rotation.x = -Math.PI/2; sh.position.set(PW*0.08, 0.05, -1.9); sh.scale.set(PW*0.78, 4.6, 1); sh.renderOrder = 1;
    g.add(sh);
    return g;
  }



  var VEH_MATS = {}, VEH_LOOKS = {car:['car', 'car2']};
  function paintedVehicle(kind, colr, len, wid, n){
    var S = PAINTED.veh, looks = VEH_LOOKS[kind], F = S.info[looks ? looks[(n | 0) % looks.length] : kind];
    if(!S.tex || !F) return null;
    var hex = colr && colr.c ? colr.c : colr, W = wid/F.bw, L = len, r = F.r, hh = Math.max(4, wid*0.22), g = new THREE.Group();
    function layer(dx, mat, y, order){
      var geo = new THREE.PlaneGeometry(L, W); geo.rotateX(-Math.PI/2);
      var pos = geo.attributes.position, uv = geo.attributes.uv;
      var U0 = (r[0] + dx)/S.W, U1 = (r[0] + dx + r[2])/S.W, Vt = 1 - r[1]/S.H, Vb = 1 - (r[1] + r[3])/S.H;
      for(var i = 0; i < pos.count; i++){
        var px = pos.getX(i), pz = pos.getZ(i);
        uv.setXY(i, U0 + (pz + W/2)/W*(U1 - U0), Vb + (px + L/2)/L*(Vt - Vb));
      }
      uv.needsUpdate = true; geo.userData.fused = true;
      var m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = order; m.frustumCulled = false;
      return m;
    }
    if(!VEH_MATS.det || VEH_MATS.tex !== S.tex){
      VEH_MATS = {tex:S.tex, body:{},
        det:new THREE.MeshBasicMaterial({map:S.tex, transparent:true, alphaTest:0.02, side:THREE.DoubleSide}),
        depth:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:S.tex, alphaTest:0.5})};
    }
    var bm = VEH_MATS.body[hex] || (VEH_MATS.body[hex] = new THREE.MeshBasicMaterial({map:S.tex, color:col(hex), transparent:true, alphaTest:0.02, side:THREE.DoubleSide}));
    var body = layer(0, bm, hh, 3); body.castShadow = true; body.customDepthMaterial = VEH_MATS.depth;
    g.add(body); g.add(layer(S.dx, VEH_MATS.det, hh + 0.3, 4));
    var f = (F.roof[0] + F.roof[1]/2)/r[3];
    g.userData.roof = {h:0, cx:L*(0.5 - f), l:L*F.roof[1]/r[3]*(kind === 'bus' ? 0.55 : 0.9), w:wid*0.8};
    g.userData.flat = hh;
    return g;
  }
  var CONE_MATS = {};
  function paintedCone(size){
    var S = PAINTED.bcone;
    if(!S || !S.tex) return null;
    if(CONE_MATS.tex !== S.tex){
      CONE_MATS = {tex:S.tex, m:new THREE.MeshBasicMaterial({map:S.tex, transparent:true, alphaTest:0.05, side:THREE.DoubleSide}),
                   depth:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:S.tex, alphaTest:0.5})};
    }
    var geo = new THREE.PlaneGeometry(size, size); geo.rotateX(-Math.PI/2);
    var m = new THREE.Mesh(geo, CONE_MATS.m), g = new THREE.Group();
    m.position.y = Math.max(4, size*0.25); m.renderOrder = 3; m.castShadow = true; m.customDepthMaterial = CONE_MATS.depth; m.frustumCulled = false;
    g.add(m);
    return g;
  }
  var HOME_SKY = {ready:false};
  var CUT_GAP = 10.2;









  var DUSK = {sky:['#0f1d44','#203a76','#4d4f93','#9a6f9e','#e89a8c','#f6c08c'], fog:'#8a6f9e', sun:0xffbf8f};
  function homeView(canvas){
    var sn = C.season(), scene = new THREE.Scene(), t0 = 0;
    var cam = new THREE.PerspectiveCamera(30, 1, 1, 1600);
    scene.fog = new THREE.Fog(DUSK.fog, 70, 520);
    var sun = lights(scene, {hemi:0.52, sky:0xa9b4e2, ground:0x6a5a70, sun:0.66, sunHex:DUSK.sun,
                             from:new THREE.Vector3(-70, 34, 34), to:new THREE.Vector3(0, 0, 0),
                             shadow:46, near:5, far:240, map:2048, bias:-0.0008});
    premium(scene, false, {id:'homedusk', sky:[DUSK.sky[0], DUSK.sky[3], DUSK.sky[5]], sunHex:'#ffbf8f'});
    var post = postFX({live:true, bloom:{strength:0.6, radius:0.5, threshold:1.1},
                       tilt:{y:0.6, band:0.16, amount:5}, vignette:0.18});
    scene.add(ground(2400, 2400, sn.ground, 0, 0, -600, sn.banks ? 'snow' : 'grass'));
    scene.add(ground(2400, 8.4, '#56617a', 0, 0.02, 6, 'asphalt'));
    var walk = tint(sn.verge, '#b8c2cf', .35);
    scene.add(ground(2400, 2.8, walk, 0, 0.03, 0.4, 'concrete'));
    scene.add(ground(2400, 3.2, walk, 0, 0.03, 11.8, 'concrete'));
    scene.add(ground(2400, 30, sn.grass, 0, 0.01, 28, sn.banks ? 'snow' : 'grass'));
    var paintG = new THREE.Group(), yel = lam('#f6c945', '#5a4a12'), x, i;
    for(x = -400; x < 400; x += 4.4){ var p = M(new THREE.PlaneGeometry(2.3, 0.26), yel, x, 0.05, 6); p.rotation.x = -Math.PI/2; paintG.add(p); }
    var pm = fuse(paintG); pm.traverse(function(m){ m.castShadow = false; m.receiveShadow = true; }); scene.add(pm);
    function put(obj, px2, pz, rot, sc){ obj.position.set(px2, 0.03, pz); obj.rotation.y = rot || 0; if(sc) obj.scale.setScalar(sc); scene.add(obj); return obj; }


    var poolTex = (function(){
      var cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128;
      var c2 = cv2.getContext('2d'), gr = c2.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv2);
    })();
    var poolM = new THREE.MeshBasicMaterial({map:poolTex, color:col('#ffc56a'), transparent:true, opacity:0.5, blending:THREE.AdditiveBlending, depthWrite:false});
    var poolG = new THREE.PlaneGeometry(7, 5.5);


    function buildRow(P){
      var row = new THREE.Group(), gap = P ? CUT_GAP : 7.2, n = P ? 12 : 16, j;
      function add(obj, px2, pz, rot, sc){ obj.position.set(px2, 0.03, pz); obj.rotation.y = rot || 0; if(sc) obj.scale.setScalar(sc); row.add(obj); return obj; }
      for(j = -n; j <= n; j++){
        var hue = (j + 32) % 6, bx = j*gap;
        if((j + 32) % 5 === 2){ if(P && P.shops) add(paintedCut('shops', (j + 32) % 4), bx, -4.6, 0); else add(shop(hue, sn), bx, -5.4, 0); }
        else if(P && P.houses) add(paintedCut('houses', (j + 32) % 4), bx, -4.6, 0);
        else add(house(hue, sn, {pat:(j + 33) % 2}), bx, -5.4, 0);
        if((j + 32) % 2 === 0) add(tree(sn, j), bx + gap/2, -0.2, 0, 0.85);
        else {
          add(lamp(), bx + gap/2, 1.2, Math.PI/2);
          var pool = new THREE.Mesh(poolG, poolM); pool.rotation.x = -Math.PI/2; pool.position.set(bx + gap/2, 0.06, 0.6); pool.renderOrder = 2; row.add(pool);
        }
      }
      return row;
    }
    var street = buildRow(null), gone = false, got = {}, waiting = 2, camYaw = 0;
    scene.add(street);
    function faceCuts(){ street.traverse(function(o){ if(o.userData.cut) o.rotation.y = camYaw; }); }
    function settle(){
      if(--waiting > 0 || gone || (!got.houses && !got.shops)) return;
      var painted = buildRow(got);
      scene.remove(street);
      street.traverse(function(o){ if(o.isMesh && o.geometry && o.geometry.userData && o.geometry.userData.fused) o.geometry.dispose(); });
      street = painted; scene.add(street); faceCuts();
    }

    withPainted('veh', function(){}, function(){});
    withPainted('obst', function(){}, function(){});
    roadMap();
    if(PAINTED.rows) withPainted('rows', function(){}, function(){});
    if(PAINTED.backrow) withPainted('backrow', function(){}, function(){});
    if(PAINTED.backrow2 && !(PAINTED.backrow && PAINTED.backrow.clay)) withPainted('backrow2', function(){}, function(){});
    var fxUsed = {}; ((PAINTED.rows && PAINTED.rows.info) || []).forEach(function(F){ (F.fx || []).forEach(function(L){ fxUsed[L.tex] = 1; }); });
    ['rowfx', 'rowfx2'].forEach(function(n){ if(PAINTED[n] && fxUsed[n]) withPainted(n, function(){}, function(){}); });
    if(PAINTED.rows2) withPainted('rows2', function(){}, function(){});
    if(PAINTED.props) withPainted('props', function(){}, function(){});
    if(PAINTED.folk) withPainted('folk', function(){}, function(){});
    if(PAINTED.cars) withPainted('cars', function(){}, function(){});
    if(PAINTED.rider) withPainted('rider', function(){}, function(){});
    if(PAINTED.busback) withPainted('busback', function(){}, function(){});
    if(PAINTED.signs) withPainted('signs', function(){}, function(){});
    ['houses', 'shops'].forEach(function(nm){
      withPainted(nm, function(t){ got[nm] = t; settle(); }, function(){ got[nm] = null; settle(); });
    });



    var FOLK = [{r:[106, 8, 128, 240], v:1.25, z:0.35}, {r:[450, 16, 123, 232], v:0.75, z:0.9}, {r:[788, 9, 129, 239], v:1.4, z:0.35},
                {r:[105, 276, 130, 228], v:3.1, z:0.9, run:1, face:-1}, {r:[419, 265, 185, 239], v:1.0, z:0.35}, {r:[749, 268, 206, 236], v:1.15, z:0.9}];
    var walkers = [], FOLK_R = 24;
    (function(){
      try {
        var im = new Image();
        im.onload = function(){
          if(gone) return;
          try {
            var tex = new THREE.Texture(im); if(FX.pbr) tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; tex.needsUpdate = true;
            var mat = new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:0.04, depthWrite:true, color:new THREE.Color(0.9, 0.88, 0.95)});
            FOLK.forEach(function(f, k){
              var r = f.r, h = 2.05*r[3]/240, w = h*r[2]/r[3], geo = new THREE.PlaneGeometry(w, h);
              geo.translate(0, h/2, 0);
              var uv = geo.attributes.uv, U0 = r[0]/1024, U1 = (r[0] + r[2])/1024, Vt = 1 - r[1]/512, Vb = 1 - (r[1] + r[3])/512;
              uv.setXY(0, U0, Vt); uv.setXY(1, U1, Vt); uv.setXY(2, U0, Vb); uv.setXY(3, U1, Vb); uv.needsUpdate = true;
              var g = new THREE.Group(), card = new THREE.Mesh(geo, mat);
              card.castShadow = card.receiveShadow = false; g.add(card);
              var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
              sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.05, -0.1); sh.scale.set(w*0.8, 0.9, 1); sh.renderOrder = 1; g.add(sh);
              var dir = k % 2 ? -1 : 1;
              g.position.set(masc.position.x - FOLK_R + 8 + k*FOLK_R*2/FOLK.length, 0.03, f.z);
              scene.add(g);
              walkers.push({g:g, card:card, dir:dir, face:f.face || 1, v:f.v, run:!!f.run, ph:k*1.3});
            });
            HOME_SKY.folk = true;
            loadWalks();
          } catch(e){}
        };
        im.src = 'assets/ui/people.webp';
      } catch(e){}
    })();




    var WALKS = [{k:0, file:'walk_shopper', n:4, cw:137, ch:256, anchor:0.5099, step:0.42, v:1.5},
                 {k:1, file:'walk_oldman', n:4, cw:189, ch:256, anchor:0.427, step:0.3, v:0.8},
                 {k:2, file:'walk_student', n:4, cw:123, ch:256, anchor:0.5028, step:0.4, v:1.45},
                 {k:3, file:'walk_jogger', n:4, cw:184, ch:256, anchor:0.4745, step:0.72, v:3.2},
                 {k:4, file:'walk_dad', n:4, cw:180, ch:256, anchor:0.3626, step:0.4, v:1.1},
                 {k:5, file:'walk_dogwalker', n:4, cw:207, ch:256, anchor:0.2879, step:0.4, v:1.2}];
    function loadWalks(){
      WALKS.forEach(function(W0){
        var wk = walkers[W0.k]; if(!wk) return;
        try {
          var im2 = new Image();
          im2.onload = function(){
            if(gone) return;
            try {
              var tx = new THREE.Texture(im2); if(FX.pbr) tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; tx.needsUpdate = true;
              var m2 = new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:0.04, depthWrite:true, color:new THREE.Color(0.9, 0.88, 0.95)});
              var h = 2.05*(FOLK[W0.k].r[3]/240)*W0.ch/(W0.ch - 8), w = h*W0.cw/W0.ch, geos = [], f;
              for(f = 0; f < W0.n; f++){
                var gq = new THREE.PlaneGeometry(w, h);
                gq.translate(-(W0.anchor - 0.5)*w, h/2 - h*4/W0.ch, 0);
                var uv2 = gq.attributes.uv, U0 = f/W0.n, U1 = (f + 1)/W0.n;
                uv2.setXY(0, U0, 1); uv2.setXY(1, U1, 1); uv2.setXY(2, U0, 0); uv2.setXY(3, U1, 0); uv2.needsUpdate = true;
                geos.push(gq);
              }
              wk.card.material = m2; wk.card.geometry = geos[0];
              wk.frames = geos; wk.stepLen = W0.step; wk.dist = W0.k*0.37; wk.v = W0.v; wk.face = 1;
              HOME_SKY.walks = (HOME_SKY.walks || 0) + 1;
            } catch(e){}
          };
          im2.src = 'assets/ui/' + W0.file + '.webp';
        } catch(e){}
      });
    }
    function moveWalkers(dt){
      for(var i = 0; i < walkers.length; i++){
        var wk = walkers[i], g = wk.g, cx = masc.position.x;
        g.position.x += wk.dir*wk.v*dt;
        if(g.position.x > cx + FOLK_R) g.position.x -= FOLK_R*2;
        if(g.position.x < cx - FOLK_R) g.position.x += FOLK_R*2;
        wk.card.rotation.y = camYaw; wk.card.scale.x = wk.dir*wk.face;
        if(wk.frames){
          wk.dist += wk.v*dt;
          var fr = wk.frames[Math.floor(wk.dist/wk.stepLen) % wk.frames.length];
          if(wk.card.geometry !== fr) wk.card.geometry = fr;
          wk.card.position.y = 0; wk.card.rotation.z = 0;
          continue;
        }
        var step = wk.run ? 9 : 6.5;
        wk.card.position.y = Math.abs(Math.sin(t0*step + wk.ph))*(wk.run ? 0.16 : 0.07);
        wk.card.rotation.z = Math.sin(t0*step + wk.ph)*0.025*wk.dir;
      }
    }




    var mountain = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI*2, 0, Math.PI/2),
                                  basic('#46508a', {fog:false}));
    mountain.scale.set(260, 30, 110); scene.add(mountain);
    var crossMat = basic('#ffd9a0', {fog:false}); if(FX.pbr) crossMat.color.multiplyScalar(1.15);
    var cross = new THREE.Group();
    cross.add(M(new THREE.BoxGeometry(1.1, 8, 0.7), crossMat, 0, 4, 0));
    cross.add(M(new THREE.BoxGeometry(4.4, 1.1, 0.7), crossMat, 0, 5.7, 0));
    scene.add(cross);
    var TONES = ['#4a5f93', '#5b5791', '#43708a', '#6a5f86', '#516497'], skyline = [];
    for(i = 0; i < 9; i++){
      var sd = (i*7 + 3) % 11;
      skyline.push(put(block(12 + (sd % 3)*4, 12 + sd*1.6, 12, TONES[i % TONES.length], sd), 0, -300, 0));
    }
    var twr = put(tower(), 0, -300, 0.35, 0.8);




    var SKY_D = 280, SKY_H = 38, skyMat = null, skyAR = 4.17, skyGeo = null, skyGeoM = null, skyCards = [], skyAt = null;
    (function(){
      try {
        var im = new Image();
        im.onload = function(){
          if(gone) return;
          try {
            var cv2 = document.createElement('canvas'); cv2.width = 2048; cv2.height = 512;
            var c2 = cv2.getContext('2d'); c2.imageSmoothingQuality = 'high'; c2.drawImage(im, 0, 0, 2048, 512);
            var tex = new THREE.CanvasTexture(cv2);
            if(FX.pbr) tex.encoding = THREE.sRGBEncoding;
            tex.anisotropy = 4;
            skyAR = im.width/im.height;
            skyMat = new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:0.03, depthWrite:false, fog:true});
            skyGeo = new THREE.PlaneGeometry(SKY_H*skyAR, SKY_H); skyGeo.translate(0, SKY_H/2, 0);
            skyGeoM = skyGeo.clone(); var uv = skyGeoM.attributes.uv;
            for(var q = 0; q < uv.count; q++) uv.setX(q, 1 - uv.getX(q));
          } catch(e){ skyMat = null; return; }
          mountain.visible = false; cross.visible = false; twr.visible = false; HOME_SKY.ready = true;
          skyline.forEach(function(b){ b.visible = false; });
          placeSky();
        };
        im.src = 'assets/ui/skyline.webp';
      } catch(e){}
    })();
    function placeSky(){
      if(!skyMat || !skyAt) return;
      skyCards.forEach(function(m){ scene.remove(m); }); skyCards = [];


      var w = SKY_H*skyAR, shift = Math.max(0, 0.38*w - 0.62*skyAt.half);
      var n = Math.max(1, Math.ceil((skyAt.half*2 + shift*2)*1.08/w)), k;
      if(n % 2 === 0) n++;
      for(k = -(n - 1)/2; k <= (n - 1)/2; k++){


        var m = new THREE.Mesh(k % 2 ? skyGeo : skyGeoM, skyMat), off = k*w - shift;
        m.position.set(skyAt.x + skyAt.rx*off, 0.03, skyAt.z + skyAt.rz*off); m.rotation.y = skyAt.yaw;
        m.renderOrder = -1; m.castShadow = m.receiveShadow = false;
        scene.add(m); skyCards.push(m);
      }
    }





    var masc = new THREE.Group(), mbody = new THREE.Group(), MB = 1, mPose = {}, mNow = '';
    masc.add(mbody); put(masc, 1.2, 12.2, 0);
    (function(){
      var want = ['tc_wave1', 'tc_wave2', 'tc_wave3', 'tc_cheer', 'tc_wink'], got = 0, bad = false;
      function built(){
        if(gone) return;
        if(bad){ var cf = cone(true); MB = 3; cf.scale.setScalar(3); mbody.add(cf); return; }
        want.forEach(function(nm){

          var PB = {tc_wave1:[1, 0.535], tc_wave2:[1, 0.535], tc_wave3:[1, 0.535], tc_cheer:[1.09, 0.495], tc_wink:[0.998, 0.52]}[nm] || [1, 0.5];
          var S = PAINTED[nm], hh = 3.9*PB[0], ww = hh*S.W/S.H, geo = new THREE.PlaneGeometry(ww, hh); geo.translate((0.5 - PB[1])*ww, hh/2, 0);
          var mat = new THREE.MeshBasicMaterial({map:S.tex, transparent:true, alphaTest:0.05, depthWrite:true, color:new THREE.Color(0.96, 0.94, 0.98)});
          var mesh = new THREE.Mesh(geo, mat); mesh.visible = false; mesh.castShadow = mesh.receiveShadow = false; mbody.add(mesh); mPose[nm] = mesh;
        });
        var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
        sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.04, 0.05); sh.scale.set(2.6, 1.2, 1); sh.renderOrder = 1; masc.add(sh);
        mNow = ''; showPose('tc_wave1');
      }
      want.forEach(function(nm){ withPainted(nm, function(){ if(++got === want.length) built(); }, function(){ if(!bad){ bad = true; built(); } }); });
    })();
    function showPose(nm){
      if(nm === mNow || !mPose[nm]) return;
      Object.keys(mPose).forEach(function(k){ mPose[k].visible = k === nm; }); mNow = nm;
    }
    var cousinA = put(cone(false), -2.6, 13.0, 0.3, 1.45), cousinB = put(cone(false), 4.4, 12.9, -0.2, 1.3);

    var KN = window.Kenney, kOn = !!(KN && KN.isReady && KN.isReady());
    if(kOn && KN.setGlow) KN.setGlow(0.45, 2.2);
    function homeCar(kind, col, len, wid, kname, hue){
      var kv = kOn && KN.has(kname) ? KN.vehicle(kname, len, wid, hue) : null;
      return kv || vehicle(kind, col, len, wid, true);
    }
    var parked = put(homeCar('suv', C.COLORS[6], 4.3, 1.9, 'suv', 5), -10, 9.7, 0);



    var BSD = PAINTED.busside, bus;
    if(BSD && BSD.tex){
      var bh0 = 3.1, bw0 = bh0*BSD.W/BSD.H, bgeo = new THREE.PlaneGeometry(bw0, bh0); bgeo.translate(0, bh0/2 + 0.02, 0);
      bus = new THREE.Group();
      bus.add(new THREE.Mesh(bgeo, new THREE.MeshBasicMaterial({map:BSD.tex, transparent:true, alphaTest:0.3, side:THREE.DoubleSide, color:new THREE.Color(0.92, 0.9, 0.96)})));
      var bsh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob()); bsh.rotation.x = -Math.PI/2; bsh.position.y = 0.04; bsh.scale.set(bw0*0.9, 1.6, 1); bsh.renderOrder = 1; bus.add(bsh);
      bus = put(bus, 0, 4.1, Math.PI);
    } else bus = put(vehicle('bus', C.COLORS[1], 11.5, 2.6, true), 0, 4.1, Math.PI);
    var car = put(homeCar('car', C.COLORS[0], 4.3, 1.9, 'sedan', 0), 0, 7.9, 0);
    var van = put(homeCar('food', C.COLORS[2], 6.2, 2.1, 'delivery', 2), 0, 4.1, Math.PI);
    var car2 = put(homeCar('taxiB', C.COLORS[5], 4.3, 1.9, 'taxi', 0), 0, 7.9, 0);
    var movers = [bus, car, van, car2];

    var W = 0, H = 0, ctx = canvas.getContext('2d'), look = new THREE.Vector3(), v = new THREE.Vector3();
    var band = {top:0.28, bottom:0.66, left:0, right:1}, bandKey = '', face = 0, hop = -1, hops = 0;
    var stars = [];
    for(i = 0; i < 46; i++) stars.push({x:((i*97) % 100)/100, y:((i*61) % 100)/100*0.42, r:0.6 + (i % 3)*0.45, ph:i*1.7});
    function ndcY(px2, py, pz){ v.set(px2, py, pz).project(cam); return v.y; }
    function place(dist, yaw, pitch){
      cam.position.set(look.x + Math.sin(yaw)*Math.cos(pitch)*dist, look.y + Math.sin(pitch)*dist,
                       look.z + Math.cos(yaw)*Math.cos(pitch)*dist);
      cam.lookAt(look); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }
    function resize(){
      var r = canvas.getBoundingClientRect(), dp = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(2, Math.round(r.width*dp)), h = Math.max(2, Math.round(r.height*dp));
      var f = Math.min(1, Math.sqrt(quality().px/(w*h)));
      w = Math.round(w*f); h = Math.round(h*f);
      var key = w + 'x' + h + ':' + band.top.toFixed(3) + ':' + band.bottom.toFixed(3) + ':' + band.left.toFixed(3) + ':' + band.right.toFixed(3);
      if(key === bandKey) return;
      bandKey = key; W = w; H = h; canvas.width = w; canvas.height = h;
      var a = w/h, tall = C.clamp((1.25 - a)/0.8, 0, 1);

      var yaw = 0.16 + tall*0.36, pitch = 0.11;
      camYaw = yaw; faceCuts();
      cam.aspect = a; cam.fov = 30;
      look.set(masc.position.x, 3.2, 4.5);

      var topP = [masc.position.x, 9.6, -2.6], botP = [masc.position.x, -0.4, masc.position.z + 1.2];
      place(70, yaw, pitch);
      var span0 = ndcY(topP[0], topP[1], topP[2]) - ndcY(botP[0], botP[1], botP[2]);
      var want = (band.bottom - band.top)*2*0.9;
      var dist = C.clamp(70*span0/Math.max(0.05, want), 34, 190);
      place(dist, yaw, pitch);
      var mid = (ndcY(topP[0], topP[1], topP[2]) + ndcY(botP[0], botP[1], botP[2]))/2;
      var midFrac = (1 - mid)/2, wantFrac = (band.top + band.bottom)/2;

      v.set(masc.position.x, 1.8, masc.position.z).project(cam);
      var mxFrac = (v.x + 1)/2, wantX = (band.left + band.right)/2;
      cam.setViewOffset(w, h, (mxFrac - wantX)*w, (midFrac - wantFrac)*h, w, h);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      sun.target.position.copy(look); sun.position.set(look.x - 70, 34, look.z + 34);
      face = Math.atan2(cam.position.x - masc.position.x, cam.position.z - masc.position.z);

      var hz = v.set(look.x - Math.sin(yaw)*3000, cam.position.y, look.z - Math.cos(yaw)*3000).project(cam);
      horizon = C.clamp((1 - hz.y)/2, 0.15, 0.9);
      [cousinA, cousinB].forEach(function(cz, k){ cz.rotation.y = face + (k ? -0.4 : 0.5); });

      var fit = null;
      for(var px = -4.5; px > -14; px -= 0.5){
        v.set(px - 2.4, 0.5, 9.7).project(cam);
        if(v.x < -0.96) break;
        fit = px;
      }
      parked.visible = fit !== null; if(fit !== null) parked.position.x = Math.min(fit, -6);

      var fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      function at(dist2, across){
        var half = Math.tan(cam.fov*Math.PI/360)*a*(dist + dist2);
        return {x:look.x - fx*dist2 + rx*across*half, z:look.z - fz*dist2 + rz*across*half};
      }

      var mpos = at(360, 0.55 + tall*0.25);
      mountain.position.set(mpos.x, -4, mpos.z);
      cross.position.set(mpos.x, 25.5, mpos.z); cross.rotation.y = yaw;
      skyline.forEach(function(b, k){
        var q = at(250 + (k % 3)*30, -1.3 + k*0.33 + ((k*5) % 3)*0.04);
        b.position.set(q.x, 0, q.z); b.rotation.y = yaw;
      });
      var tp = at(290, -0.62 - tall*0.24);
      twr.position.set(tp.x, 0.03, tp.z);
      FOLK_R = Math.max(16, Math.tan(cam.fov*Math.PI/360)*a*(dist + 4)*1.2 + 3);
      var sc0 = at(SKY_D, 0);
      skyAt = {x:sc0.x, z:sc0.z, rx:rx, rz:rz, yaw:yaw, half:Math.tan(cam.fov*Math.PI/360)*a*(dist + SKY_D)};
      placeSky();
    }
    var horizon = 0.5;
    function paintSky(){
      var g = ctx.createLinearGradient(0, 0, 0, Math.max(H*0.2, H*horizon));
      DUSK.sky.forEach(function(col, k){ g.addColorStop(k/(DUSK.sky.length - 1), col); });
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      stars.forEach(function(st){
        var tw = 0.45 + 0.55*Math.abs(Math.sin(t0*0.8 + st.ph));
        ctx.globalAlpha = tw*0.8; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(st.x*W, st.y*H, st.r*(W/400), 0, Math.PI*2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    return {
      setBand:function(top, bottom, left, right){
        band.top = C.clamp(top, 0, 0.9); band.bottom = C.clamp(bottom, band.top + 0.05, 1);
        band.left = C.clamp(left == null ? 0 : left, 0, 0.9); band.right = C.clamp(right == null ? 1 : right, band.left + 0.1, 1);
      },
      seek:function(t){ t0 = t; },
      draw:function(dt){
        if(!available()) return false;
        resize(); t0 += dt;
        bus.position.x = 120 - ((t0*7 + 60) % 240);
        van.position.x = 120 - ((t0*9 + 150) % 240);
        car.position.x = ((t0*11 + 40) % 240) - 120;
        car2.position.x = ((t0*11 + 160) % 240) - 120;
        moveWalkers(dt);

        var breathe = 1 + Math.sin(t0*2.4)*0.035, y = 0, sq = 1, spin = 0;
        if(hop >= 0){
          hop += dt;
          var u = hop/0.62;
          if(u >= 1) hop = -1;
          else {
            y = Math.sin(u*Math.PI)*2.4;
            sq = u < 0.12 ? 1 - (0.12 - u)*1.6 : u > 0.88 ? 1 - (u - 0.88)*1.6 : 1.06;
            if(hops % 3 === 0) spin = u*Math.PI*2;
          }
        }
        var sy = sq*breathe, sxz = 1/Math.sqrt(sy);
        if(MB === 3){ mbody.scale.set(3*sxz, 3*sy, 3*sxz); masc.position.y = 0.03 + y; masc.rotation.y = face + spin + Math.sin(t0*0.9)*0.12; }
        else {



          var cyc = t0 % 7, wf = Math.floor(cyc/0.2) % 4;
          showPose(hop >= 0 ? 'tc_cheer' : cyc < 1.6 ? ['tc_wave1', 'tc_wave2', 'tc_wave3', 'tc_wave2'][wf] : 'tc_wave1');
          mbody.scale.set(sxz*(spin ? Math.cos(spin) : 1), sy, 1);
          masc.position.y = 0.03 + y*0.35; masc.rotation.y = face + Math.sin(t0*0.9)*0.05;
        }
        paintSky();
        ctx.drawImage(render(scene, cam, W, H, true, {post:post}), 0, 0);
        return true;
      },

      mascot:function(){
        var top = v.set(masc.position.x, masc.position.y + 4.0, masc.position.z).project(cam).clone();
        var bot = v.set(masc.position.x, masc.position.y, masc.position.z).project(cam).clone();
        return {x:(top.x + 1)/2, top:(1 - top.y)/2, bottom:(1 - bot.y)/2};
      },
      poke:function(){ if(hop < 0 || hop > 0.45){ hop = 0; hops++; } },
      movers:function(){ return movers.map(function(m){ return m.position.x; }); },
      dispose:function(){ gone = true; post.dispose(); disposeScene(scene); }
    };
  }






  function findView(items, editIds){
    var FL = window.FindLogic, CAM = FL.CAM, sn = C.season(), scene = new THREE.Scene();
    var PL = window.Places, where = PL ? PL.current() : null, mood = PL ? PL.mood() : null;
    var style = where && STYLE3[where.style] && where.style !== 'glass' ? where.style : 'triplex';
    var cam = new THREE.PerspectiveCamera(CAM.fov, 1, 1, 500), v = new THREE.Vector3();
    lights(scene, moodLight({hemi:0.66, sun:0.58, sunHex:0xfff1dc, from:new THREE.Vector3(-20, 34, 28), to:new THREE.Vector3(0, 0, 0),
                   shadow:19, near:5, far:110, map:TOUCH ? 1024 : 2048, bias:-0.0008, fixed:true}));
    var hazeCol = mood && mood.haze ? mood.haze : sn.sky[1];
    premium(scene);

    var post = postFX({vignette:0.06, noMsaa:true}), postBye = 0;
    var walk = tint(sn.verge, '#b8c2cf', .35);
    scene.add(ground(400, 400, sn.ground, 0, 0, -150, sn.banks ? 'snow' : 'grass'));
    scene.add(ground(80, 5.2, walk, 0, 0.02, 0.0, 'concrete'));
    scene.add(ground(80, 7.6, '#59657a', 0, 0.025, 6.4, 'asphalt'));
    scene.add(ground(80, 3.6, walk, 0, 0.03, 12.0, 'concrete'));
    scene.add(ground(80, 40, sn.grass, 0, 0.015, 33.8, sn.banks ? 'snow' : 'grass'));
    var kerb = lam(tint(walk, '#ffffff', .3));
    scene.add(box(80, 0.12, 0.2, kerb, 0, 0.06, 2.6)); scene.add(box(80, 0.12, 0.2, kerb, 0, 0.06, 10.2));
    var paintG = new THREE.Group(), yel = lam('#f6c945', '#5a4a12'), x, i;
    for(x = -40; x < 40; x += 4.4){ var pl = M(new THREE.PlaneGeometry(2.3, 0.22), yel, x, 0.04, 6.4); pl.rotation.x = -Math.PI/2; paintG.add(pl); }
    var pm = fuse(paintG); pm.traverse(function(m){ m.castShadow = false; m.receiveShadow = true; }); scene.add(pm);

    scene.fog = new THREE.Fog(hazeCol, 30, 95);
    for(i = -6; i <= 6; i++){
      var seed = (i*7 + 400) % 11, hx = i*11 + (seed - 5)*0.8, hz = -42 - (seed % 3)*9;
      var far = block(8 + (seed % 3)*2, 14 + seed*1.6, 8, tint(['#8aa0bd','#9c93b5','#86a9b5','#a89aa2'][seed % 4], hazeCol, .35), seed);
      far.position.set(hx, 0, hz); scene.add(far);
    }

    var protos = {};
    function build(it, which){
      var kind = which === 'B' && it.kindB ? it.kindB : it.kind;
      var hue = which === 'B' && it.hueB != null ? it.hueB : it.hue;
      var aw = which === 'B' && it.awB != null ? it.awB : it.aw;
      var cs = kind === 'car' ? carStyle(Math.round(Math.abs(it.x || 0)*7)) : kind === 'van' ? fleetStyle('van', Math.round(Math.abs(it.x || 0)*5)) : '';
      var key = [kind, hue, it.pat, aw, it.v, it.coat, it.skin, cs].join('|'), sc = 1;
      if(!protos[key]){
        var o;
        switch(kind){
          case 'house': o = house(hue, sn, {noDoor:true, pat:it.pat, style:style}); break;
          case 'shop': o = shop(hue, sn, aw, style); break;
          case 'door': o = door(hue); break;
          case 'light': o = litWindow(); break;
          case 'flowers': o = flowers(hue); break;
          case 'dish': o = dish(); break;
          case 'tree': o = tree(sn, it.v == null ? 1 : it.v); break;
          case 'pine': o = pine(sn); break;
          case 'lamp': o = lamp(); break;
          case 'sign': o = streetSign(hue); break;
          case 'person': o = folkCard(hue + (it.coat || 0), 1.25) || person(hue, it.coat, it.skin); break;
          case 'cat': o = cat(hue); break;
          case 'bin': o = bin(hue); break;
          case 'mailbox': o = mailbox(hue); break;
          case 'hydrant': o = hydrant(hue); break;
          case 'bench': o = bench(hue); break;
          case 'cone': o = cone(false); break;
          case 'ticone': o = ticoneCard(1.25) || cone(true); break;
          case 'van': o = kitCar(cs || 'van', hue, 6.2, 2.1) || vehicle(cs || 'van', C.COLORS[hue % C.COLORS.length], 6.2, 2.1, true); break;
          default: o = kitCar(cs || 'car', hue, 4.3, 1.9) || vehicle(cs || 'car', C.COLORS[hue % C.COLORS.length], 4.3, 1.9, true);
        }
        protos[key] = o;
      }
      sc = {tree:0.88, pine:0.82, cone:0.72, ticone:1.45, cat:0.95, person:0.95}[kind] || 1;
      var obj = protos[key].clone();
      obj.scale.setScalar(sc);
      obj.position.set(it.x, (it.y || 0) + 0.03, it.z);
      obj.rotation.y = kind === 'lamp' ? -Math.PI/2 : (it.rot || 0);
      if(obj.children[0] && obj.children[0].userData.face) obj.rotation.y = Math.atan2(CAM.tx - it.x, CAM.tz + 40 - it.z);
      scene.add(obj);
      return obj;
    }
    var objs = {};
    items.forEach(function(it){
      var A = it.only === 'B' ? null : build(it, 'A');
      var changed = it.kindB || it.hueB != null || it.awB != null;
      var B = it.only === 'A' ? null : changed ? build(it, 'B') : A || build(it, 'B');
      objs[it.id] = {A:A, B:B, kind:it.kind, z:it.z};
    });



    var pickScene = new THREE.Scene(), black = new THREE.MeshBasicMaterial({color:0x000000});
    var editIndex = {};
    (editIds || []).forEach(function(id, i){ editIndex[id] = i + 1; });
    items.forEach(function(it){
      var o = objs[it.id], k = editIndex[it.id];
      var mat = k ? new THREE.MeshBasicMaterial({color:new THREE.Color(k*20/255, 0, 0)}) : black;
      [o.A, o.B].forEach(function(src, j){
        if(!src || (j === 1 && src === o.A)) return;
        if(!k && it.only) return;
        var cp = src.clone(); cp.visible = true;
        cp.traverse(function(m){
          if(!m.isMesh) return;
          if(m.material && m.material.map && m.material.alphaTest){ m.material = new THREE.MeshBasicMaterial({color:mat.color, map:m.material.map, alphaTest:m.material.alphaTest}); return; }
          if(m.material && m.material.depthWrite === false){ m.visible = false; return; }
          m.material = mat;
        });
        pickScene.add(cp);
      });
    });
    function show(p){
      for(var id in objs){
        var o = objs[id];
        if(o.A) o.A.visible = false;
        if(o.B) o.B.visible = false;
        var w = p === 0 ? o.A : o.B;
        if(w) w.visible = true;
      }
    }
    function aim(asp){
      var t = Math.tan(CAM.fov*Math.PI/360), dist = Math.max(CAM.halfW/(t*asp), CAM.halfH/t);
      cam.aspect = asp;
      cam.position.set(CAM.tx, CAM.ty + dist*Math.sin(CAM.el), CAM.tz + dist*Math.cos(CAM.el));
      cam.lookAt(CAM.tx, CAM.ty, CAM.tz);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }
    var bb = new THREE.Box3();
    return {
      render:function(p, w, h){
        aim(w/h); show(p);
        var out = document.createElement('canvas'); out.width = w; out.height = h;

        var ss = FX.pbr && q.level === 0 ? Math.min(TOUCH ? 1.4 : 2, Math.max(1, Math.floor(2600/Math.max(w, h)*10)/10)) : 1;
        if(TOUCH) ss = Math.max(1, Math.min(ss, Math.sqrt(1.6e6/(w*h))));
        var oc = out.getContext('2d'); oc.imageSmoothingQuality = 'high';
        oc.drawImage(render(scene, cam, Math.round(w*ss), Math.round(h*ss), false, {post:post}), 0, 0, w, h);

        clearTimeout(postBye); postBye = setTimeout(function(){ post.dispose(); }, 400);
        return out;
      },


      pick:function(w, h){
        aim(w/h);
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var c = cv.getContext('2d');
        c.drawImage(render(pickScene, cam, w, h, false, {raw:true}), 0, 0);
        var d = c.getImageData(0, 0, w, h).data, out = new Uint8Array(w*h);
        for(var i = 0; i < w*h; i++){
          var r = d[i*4], k = Math.round(r/20);

          out[i] = d[i*4 + 3] > 200 && k > 0 && Math.abs(r - k*20) <= 3 && d[i*4 + 1] < 4 ? k : 0;
        }
        return {w:w, h:h, id:out};
      },

      box:function(p, id, asp){
        var o = objs[id];
        if(!o) return null;
        var obj = (p === 0 ? o.A : o.B) || o.A || o.B;
        aim(asp);
        bb.setFromObject(obj);
        var all = rect();


        if(o.kind === 'house' || o.kind === 'shop'){
          bb.min.z = bb.max.z = o.z + (o.kind === 'house' ? 2.75 : 2.5);
          all.f = rect();
        }
        return all;
        function rect(){
          var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for(var k = 0; k < 8; k++){
            v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).project(cam);
            var sx = (v.x + 1)/2, sy = (1 - v.y)/2;
            x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
          }
          return {x0:x0, y0:y0, x1:x1, y1:y1};
        }
      },
      dispose:function(){
        post.dispose();
        disposeScene(scene);
        pickScene.traverse(function(m){ if(m.isMesh && m.material !== black) m.material.dispose(); });
      }
    };
  }




  function bake(obj, o){
    o = o || {};
    var ppu = o.ppu || 18, az = o.az == null ? 0.55 : o.az, el = o.el == null ? 0.62 : o.el;
    var scene = new THREE.Scene(); scene.add(obj); obj.updateMatrixWorld(true);
    premium(scene, true);
    var bb = new THREE.Box3().setFromObject(obj), ctr = bb.getCenter(new THREE.Vector3());
    var rad = bb.getSize(new THREE.Vector3()).length()/2 + 0.5;
    var cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, rad*8);
    cam.position.set(ctr.x + rad*3*Math.cos(el)*Math.sin(az), ctr.y + rad*3*Math.sin(el), ctr.z + rad*3*Math.cos(el)*Math.cos(az));
    cam.lookAt(ctr); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    var mn = new THREE.Vector2(1e9, 1e9), mx = new THREE.Vector2(-1e9, -1e9), p = new THREE.Vector3(), i;
    for(i = 0; i < 8; i++){
      p.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(cam.matrixWorldInverse);
      mn.x = Math.min(mn.x, p.x); mn.y = Math.min(mn.y, p.y); mx.x = Math.max(mx.x, p.x); mx.y = Math.max(mx.y, p.y);
    }
    var sh = bb.max.y*0.5;
    mn.x -= 0.3; mx.x += sh + 0.3; mn.y -= 0.3; mx.y += 0.3;
    cam.left = mn.x; cam.right = mx.x; cam.bottom = mn.y; cam.top = mx.y; cam.updateProjectionMatrix();

    var rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az);
    lights(scene, {hemi:0.64, sun:0.5, to:ctr, shadow:rad*1.8, near:0.1, far:rad*9, map:1024, bias:-0.002, fixed:true,
                   from:new THREE.Vector3(ctr.x + rad*(-1.3*rx + 0.7*fx), ctr.y + rad*2.3, ctr.z + rad*(-1.3*rz + 0.7*fz))});
    var fl = shadowFloor(rad*8, rad*8, 0.24); fl.position.set(ctr.x, 0, ctr.z); scene.add(fl);
    var w = Math.max(2, Math.ceil((mx.x - mn.x)*ppu)), h = Math.max(2, Math.ceil((mx.y - mn.y)*ppu));
    var img = document.createElement('canvas'); img.width = w; img.height = h;
    img.getContext('2d').drawImage(render(scene, cam, w, h), 0, 0);
    p.set(0, 0, 0).applyMatrix4(cam.matrixWorldInverse);
    disposeScene(scene);
    return {img:img, w:w/ppu, h:h/ppu, ax:(p.x - mn.x), ay:(mx.y - p.y)};
  }


  var sprites = {}, budget = Infinity;


  function setBudget(n){ budget = n; }
  function sprite(kind, hue, side){
    if(!available()) return null;
    var sn = C.season(), key = sn.id + kind + (hue || 0) + (side < 0 ? 'L' : 'R');
    if(sprites[key] !== undefined) return sprites[key];
    if(budget <= 0) return null;
    budget--;
    var obj = null, az = side < 0 ? -0.6 : 0.6, el = 0.66, ppu = 18;
    try {
      if(kind === 'house') obj = house(hue, sn);
      else if(kind === 'shop') obj = shop(hue, sn);
      else if(kind === 'metro') obj = metro(sn);
      else if(kind === 'mural') obj = mural(hue, sn);
      else if(kind === 'tree') obj = tree(sn, hue);
      else if(kind === 'pine') obj = pine(sn);
      else if(kind === 'lamp'){ obj = lamp(); az = side < 0 ? -1.0 : 1.0; }
      else if(kind === 'cone'){ obj = cone(false); ppu = 60; }
      else if(kind === 'ticone'){ obj = cone(true); ppu = 90; az = 0.25; el = 0.3; }
      else if(kind === 'car'){
        obj = vehicle(carStyle(hue), C.COLORS[hue % C.COLORS.length], 4.3, 1.9, false); az = side < 0 ? -0.95 : 0.95; el = 0.5; ppu = 24;
      }
      else if(kind === 'sign'){ obj = streetSign(hue); az = side < 0 ? -0.35 : 0.35; el = 0.35; ppu = 40; }
      else if(kind === 'bench'){ obj = bench(hue); el = 0.45; ppu = 48; }
      else if(kind === 'hydrant'){ obj = hydrant(hue); el = 0.45; ppu = 80; }
      sprites[key] = obj ? bake(obj, {az:az, el:el, ppu:ppu}) : null;
    } catch(e){ sprites[key] = null; }
    return sprites[key];
  }

  function drawSprite(c, sp, x, y, s){
    c.drawImage(sp.img, x - sp.ax*s, y - sp.ay*s, sp.w*s, sp.h*s);
  }



  var lmSprites = {};
  function landmarkSprite(id, withBudget){
    if(!available()) return null;
    var sn = C.season(), key = id + '|' + sn.id;
    if(lmSprites[key] !== undefined) return lmSprites[key];
    if(withBudget){ if(budget <= 0) return null; budget--; }
    try {
      var obj = landmark(id, sn);
      if(!obj){ lmSprites[key] = null; return null; }
      var size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
      var ppu = Math.min(300/Math.max(1, size.y), 700/Math.max(1, size.x, size.z));
      lmSprites[key] = bake(obj, {az:0.42, el:0.2, ppu:ppu});
    } catch(e){ lmSprites[key] = null; }
    return lmSprites[key];
  }

  function addLandmark(scene, id, sn, o){
    var obj = landmark(id, sn);
    if(!obj) return null;
    var bb = new THREE.Box3().setFromObject(obj), s = o.h/Math.max(0.1, bb.max.y);
    obj.scale.setScalar(s); obj.position.set(o.x || 0, o.y || 0, o.z || 0); obj.rotation.y = o.rot || 0;
    obj.traverse(function(m){ if(m.isMesh){ m.castShadow = !!o.shadow && !m.material.transparent; m.receiveShadow = false; } });
    scene.add(obj);
    return obj;
  }

  function moodLight(base){
    var P = window.Places, m = P ? P.mood() : null, o = {};
    for(var k in base) o[k] = base[k];
    if(m && m.id !== 'day'){
      o.sky = new THREE.Color(m.hemiSky).getHex(); o.hemi = m.hemi; o.sunHex = new THREE.Color(m.sunHex).getHex(); o.sun = m.sun;
    }
    return o;
  }
  function moodSky(fallback){
    var P = window.Places, m = P ? P.mood() : null;
    return m && m.bg ? m.bg : fallback;
  }







  var UNIT_CYL = null, UNIT_BOX = null;
  function bmxRider(o){
    o = o || {};
    if(!UNIT_CYL){ UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 10); UNIT_BOX = new THREE.BoxGeometry(1, 1, 1); }
    var frameM = clayFig(o.frame || '#e8413c'), tyreM = clayFig('#1f252e'), rimM = clayFig('#c9d2dc'), steelM = clayFig('#9aa5b1'), darkM = clayFig('#2a2f37');
    var shirtM = clayFig(o.shirt || '#1fb5a8'), jeansM = clayFig(o.pants || '#36598f'), skinM = clayFig(o.skin || '#c98e66'), hairM = clayFig('#3b2a20'),
        shoeM = clayFig('#f2f4f6'), helmetM = clayFig(o.helmet || '#ff6b1a'), goldM = clayFig('#ffd21f', '#4a3800'), packM = clayFig(o.pack || '#ffd21f');
    var rig = new THREE.Group(), pivot = new THREE.Group(), inner = new THREE.Group();
    pivot.position.y = 0.8; inner.position.y = -0.8; rig.add(pivot); pivot.add(inner);
    var whip = new THREE.Group(), bike = new THREE.Group();
    whip.position.z = -0.4; bike.position.z = 0.4; whip.add(bike); inner.add(whip);
    var UP = new THREE.Vector3(0, 1, 0), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
    function V(x, y, z){ return new THREE.Vector3(x, y, z); }
    function part(geo, sx, sz, mat, parent){
      var m = new THREE.Mesh(geo, mat); m.userData.sx = sx; m.userData.sz = sz; m.castShadow = true; (parent || inner).add(m); return m;
    }
    function aim(m, a, b){
      t1.subVectors(b, a); var L = t1.length();
      m.position.addVectors(a, b).multiplyScalar(0.5);
      m.scale.set(m.userData.sx, Math.max(0.001, L), m.userData.sz);
      if(L > 1e-6) m.quaternion.setFromUnitVectors(UP, t1.multiplyScalar(1/L));
      return m;
    }
    function tube(a, b, r, mat){ r *= 1.35; return aim(part(UNIT_CYL, r, r, mat, bike), a, b); }


    var R = V(0, 0.26, 0.5), F = V(0, 0.26, -0.48), BB = V(0, 0.29, 0.06), SC = V(0, 0.6, 0.2), H1 = V(0, 0.66, -0.36), H2 = V(0, 0.52, -0.4);
    tube(SC, H1, 0.022, frameM); tube(BB, H2, 0.026, frameM); tube(BB, SC, 0.022, frameM); tube(H2, H1, 0.032, frameM);
    [-1, 1].forEach(function(s){
      tube(V(s*0.05, BB.y, BB.z), V(s*0.05, R.y, R.z), 0.014, frameM);
      tube(V(s*0.045, SC.y - 0.03, SC.z), V(s*0.05, R.y, R.z), 0.012, frameM);
      tube(V(s*0.045, H2.y, H2.z), V(s*0.05, F.y, F.z), 0.016, steelM);
      tube(V(s*0.06, 0.73, -0.35), V(s*0.29, 0.95, -0.4), 0.012, steelM);
      var grip = tube(V(s*0.27, 0.95, -0.4), V(s*0.36, 0.95, -0.4), 0.022, darkM);
    });
    tube(H1, V(0, 0.73, -0.35), 0.025, steelM);
    tube(V(-0.29, 0.95, -0.4), V(0.29, 0.95, -0.4), 0.012, steelM);
    tube(V(-0.06, 0.73, -0.35), V(0.06, 0.73, -0.35), 0.014, steelM);
    var seat = part(UNIT_BOX, 0.1, 0.25, darkM, bike); seat.scale.set(0.1, 0.05, 0.25); seat.position.set(0, 0.65, 0.23); seat.rotation.x = 0.12;
    var sprocket = part(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 18), 1, 1, steelM, bike); sprocket.scale.set(1, 1, 1);
    sprocket.rotation.z = Math.PI/2; sprocket.position.set(0.06, BB.y, BB.z);
    function wheel(at){
      var w = new THREE.Group(); w.position.copy(at); bike.add(w);
      var ty = new THREE.Mesh(new THREE.TorusGeometry(0.226, 0.052, 10, 28), tyreM); ty.rotation.y = Math.PI/2; ty.castShadow = true; w.add(ty);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 24), rimM); rim.rotation.y = Math.PI/2; w.add(rim);
      var hub = new THREE.Mesh(UNIT_CYL, steelM); hub.scale.set(0.03, 0.1, 0.03); hub.rotation.z = Math.PI/2; w.add(hub);
      for(var k = 0; k < 4; k++){ var sp = new THREE.Mesh(UNIT_BOX, rimM); sp.scale.set(0.008, 0.4, 0.008); sp.rotation.x = k*Math.PI/4; w.add(sp); }
      return w;
    }
    var wheelR = wheel(R), wheelF = wheel(F);
    var cranks = new THREE.Group(); cranks.position.copy(BB); bike.add(cranks);
    [-1, 1].forEach(function(s){
      var arm = new THREE.Mesh(UNIT_BOX, darkM); arm.scale.set(0.022, 0.17, 0.03); arm.position.set(s*0.075, s*0.085, 0); cranks.add(arm);
      var ped = new THREE.Mesh(UNIT_BOX, darkM); ped.scale.set(0.1, 0.022, 0.075); ped.position.set(s*0.12, s*0.17, 0); cranks.add(ped);
    });




    var BALL = new THREE.SphereGeometry(0.5, 16, 12), HR = 0.165;
    var torso = part(BALL, 0.38, 0.27, shirtM), pack = part(BALL, 0.3, 0.16, packM);
    var neck = part(UNIT_CYL, 0.05, 0.05, skinM), head = part(new THREE.SphereGeometry(1, 20, 14), HR, HR, skinM);
    head.scale.setScalar(HR);
    var helmet = new THREE.Mesh(new THREE.SphereGeometry(HR*1.18, 20, 12, 0, Math.PI*2, 0, Math.PI*0.5), helmetM); helmet.castShadow = true; inner.add(helmet);
    var visor = new THREE.Mesh(BALL, helmetM); visor.scale.set(0.3, 0.035, 0.14); helmet.add(visor); visor.position.set(0, 0.012, -HR*1.08);
    var stripe = new THREE.Mesh(new THREE.SphereGeometry(HR*1.195, 20, 6, Math.PI*1.5 - 0.18, 0.36, 0, Math.PI*0.5), clayFig('#ffffff')); helmet.add(stripe);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(HR*1.03, 14, 8, Math.PI*0.08, Math.PI*0.84, Math.PI*0.3, Math.PI*0.32), hairM); inner.add(hair);


    var face = new THREE.Group(); inner.add(face);
    var eyeW = clayFig('#fbfaf5'), eyeB = clayFig('#1b2331'), mouthM = clayFig('#5a2420');
    [-1, 1].forEach(function(sd){
      var ew = new THREE.Mesh(BALL, eyeW); ew.scale.set(0.1, 0.11, 0.08); ew.position.set(sd*0.048, -0.004, -HR*0.9); face.add(ew);
      var pu = new THREE.Mesh(BALL, eyeB); pu.scale.set(0.04, 0.046, 0.03); pu.position.set(sd*0.04, -0.014, -HR*1.12); face.add(pu);
      var lid = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI*2, 0, Math.PI*0.42), skinM);
      lid.scale.set(0.106, 0.116, 0.086); lid.position.set(sd*0.048, -0.004, -HR*0.9); lid.rotation.x = -0.5; face.add(lid);
    });
    var grin = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 8, 16, Math.PI), mouthM); grin.rotation.z = Math.PI; grin.scale.y = 0.72; grin.position.set(0, -0.074, -HR*0.86); face.add(grin);
    var nose = new THREE.Mesh(BALL, skinM); nose.scale.set(0.062, 0.056, 0.06); nose.position.set(0, -0.046, -HR*1.04); face.add(nose);
    face.traverse(function(m){ if(m.isMesh) m.castShadow = false; });
    var L = {}, Rt = {};
    [[L, -1], [Rt, 1]].forEach(function(e){
      var s = e[0];
      s.thigh = part(UNIT_CYL, 0.074, 0.074, jeansM); s.shin = part(UNIT_CYL, 0.06, 0.06, jeansM);
      s.knee = part(new THREE.SphereGeometry(1, 10, 8), 1, 1, jeansM); s.knee.scale.setScalar(0.07);
      s.shoe = part(BALL, 0.14, 0.27, shoeM); s.sole = part(BALL, 0.14, 0.27, clayFig('#e8413c'));
      s.upper = part(UNIT_CYL, 0.056, 0.056, shirtM); s.fore = part(UNIT_CYL, 0.047, 0.047, skinM);
      s.elbow = part(new THREE.SphereGeometry(1, 10, 8), 1, 1, skinM); s.elbow.scale.setScalar(0.05);
      s.hand = part(new THREE.SphereGeometry(1, 12, 10), 1, 1, clayFig('#f6f7f9')); s.hand.scale.setScalar(0.07);
      s.sh = part(new THREE.SphereGeometry(1, 10, 8), 1, 1, shirtM); s.sh.scale.setScalar(0.085);
    });
    var hipS = part(BALL, 0.34, 0.24, jeansM);


    var d1 = new THREE.Vector3(), pp = new THREE.Vector3();
    function joint(root, target, l1, l2, hint, out, end){
      d1.subVectors(target, root); var dist = d1.length(), d = Math.min(dist, l1 + l2 - 1e-4); d1.normalize();
      end.copy(root).addScaledVector(d1, d);
      var a = (l1*l1 - l2*l2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, l1*l1 - a*a));
      pp.copy(hint).addScaledVector(d1, -hint.dot(d1)).normalize();
      return out.copy(root).addScaledVector(d1, a).addScaledVector(pp, h);
    }
    var J = {hip:V(0,0,0), chest:V(0,0,0), knee:V(0,0,0), foot:V(0,0,0), elbow:V(0,0,0), hand:V(0,0,0), tmp:V(0,0,0), tgt:V(0,0,0), sh:V(0,0,0), hipSide:V(0,0,0)};
    var FWD = V(0, 0.25, -1).normalize(), OUTL = V(-1, -0.4, 0.5).normalize(), OUTR = V(1, -0.4, 0.5).normalize(), bk = V(0, 0, 0), spine = V(0, 0, 0);
    function ease(u, a, b){ var k = Math.max(0, Math.min(1, (u - a)/(b - a))); return k*k*(3 - 2*k); }
    function bell(u){ return Math.sin(Math.max(0, Math.min(1, u))*Math.PI); }

    var bikeOff = false;
    function pose(p){
      wheelR.rotation.x = wheelF.rotation.x = -p.wheel;
      cranks.rotation.x = -p.crank;
      var cr = p.crash || null, cu = cr ? cr.u : 0, inAir = cr && cu < 0.75;
      var tr = cr ? null : p.trick, u = p.u || 0, w = tr ? bell(Math.min(1, u*1.15)) : 0, spin = tr ? ease(u, 0.08, 0.82) : 0;

      var bob = p.still ? 0 : Math.sin(p.crank*2)*0.018;
      J.hip.set(0, 0.97 + bob, 0.13); J.chest.set(0, 1.35 + bob, -0.07);
      if(p.slide){ var sk = p.slide; J.hip.set(0, 0.97 - 0.3*sk, 0.13 + 0.1*sk); J.chest.set(0, 1.35 - 0.62*sk, -0.07 - 0.3*sk); }
      var sq = p.squash || 0, wb = p.wobble || 0;
      if(sq){ J.hip.y -= 0.2*sq; J.hip.z += 0.05*sq; J.chest.y -= 0.27*sq; J.chest.z -= 0.07*sq; }
      if(wb){ J.chest.x += wb*0.13; J.chest.z += Math.abs(wb)*0.1; J.chest.y += Math.abs(wb)*0.04; }
      if(cr){ J.hip.set(0, 0.97, 0.13); J.chest.set(0, 1.41, inAir ? 0.02 : 0.13); }
      if(tr === 'superman'){ J.hip.lerp(t2.set(0, 1.12, 0.3), w); J.chest.lerp(t2.set(0, 1.24, -0.22), w); }
      if(tr === 'nohands'){ J.chest.lerp(t2.set(0, 1.4, 0.0), w); }
      aim(torso, J.hip, J.chest);
      spine.subVectors(J.chest, J.hip).normalize();
      bk.set(0, -spine.z, spine.y); if(bk.z < 0) bk.negate();
      torso.scale.y *= 1.25;
      pack.position.copy(J.hip).lerp(J.chest, 0.55).addScaledVector(bk, 0.17); pack.quaternion.copy(torso.quaternion); pack.scale.set(0.3, 0.34, 0.16);
      hipS.position.copy(J.hip); hipS.quaternion.copy(torso.quaternion); hipS.scale.set(0.34, 0.2, 0.24);
      var nk = t2.copy(J.chest).addScaledVector(spine, 0.06);
      aim(neck, J.chest, nk);
      head.position.copy(nk).addScaledVector(spine, HR*0.95); head.position.z -= 0.03;
      var hx = -0.25 + (p.slide ? -0.3 : 0) + (cr && !inAir ? 0.25 : 0);
      helmet.position.copy(head.position); helmet.position.y += 0.062; helmet.rotation.x = hx*0.35;
      hair.position.copy(head.position);
      face.position.copy(head.position); face.rotation.set(hx + 0.25, 0, 0);
      helmet.material = p.shield ? goldM : helmetM; visor.material = helmet.material;

      var a = p.crank;
      [[L, -1], [Rt, 1]].forEach(function(e){
        var s = e[0], side = e[1], ang = a + (side > 0 ? Math.PI : 0);
        J.tgt.set(side*0.12, BB.y + Math.cos(ang)*0.17*-1 + 0.05, BB.z + Math.sin(ang)*0.17);
        if(p.still) J.tgt.set(side*0.12, BB.y + (side > 0 ? 0.17 : -0.17) + 0.05, BB.z);
        if(tr === 'superman') J.tgt.lerp(t2.set(side*0.1, 1.08, 0.98), w);
        if(tr === 'tailwhip') J.tgt.lerp(t2.set(side*0.3, 0.72, 0.2), w);
        if(p.slide && side < 0) J.tgt.lerp(t2.set(-0.42, 0.25, -0.05), p.slide);
        if(cr){
          if(inAir) J.tgt.set(side*0.22 + 0.12*Math.sin(cu*19 + side), 0.36 + 0.16*Math.sin(cu*23 + side*2), 0.24 + 0.22*Math.cos(cu*17 + side));
          else J.tgt.set(side*0.44, 0.17, 0.3);
        }
        J.hipSide.copy(J.hip); J.hipSide.x = side*0.09;
        joint(J.hipSide, J.tgt, 0.44, 0.44, FWD, J.knee, J.foot);
        aim(s.thigh, J.hipSide, J.knee); aim(s.shin, J.knee, J.foot); s.knee.position.copy(J.knee);
        s.shoe.position.set(J.foot.x, J.foot.y - 0.005, J.foot.z - 0.05); s.shoe.scale.set(0.14, 0.11, 0.27);
        s.sole.position.set(J.foot.x, J.foot.y - 0.04, J.foot.z - 0.05); s.sole.scale.set(0.145, 0.05, 0.28);

        J.sh.copy(J.chest).addScaledVector(spine, -0.03); J.sh.x = side*0.17;
        J.tgt.set(side*0.31, 0.95, -0.4);
        if(tr === 'nohands') J.tgt.lerp(t2.set(side*0.26, 1.86, -0.02), w);
        if(cr){
          if(inAir) J.tgt.set(side*0.52, 1.56 + 0.26*Math.sin(cu*21 + side*1.7), -0.05 + 0.2*Math.cos(cu*18 + side));
          else J.tgt.set(side*0.66, 1.62, 0.2);
        }
        joint(J.sh, J.tgt, 0.29, 0.29, side < 0 ? OUTL : OUTR, J.elbow, J.hand);
        aim(s.upper, J.sh, J.elbow); aim(s.fore, J.elbow, J.hand); s.hand.position.copy(J.hand); s.sh.position.copy(J.sh); s.elbow.position.copy(J.elbow);
      });

      if(!bikeOff){ whip.rotation.set(0, tr === 'tailwhip' ? spin*Math.PI*2 : 0, wb*0.22); whip.position.y = 0.16*(p.tuck || 0); }

      if(cr){ var kf = Math.min(1, cu/0.75); pivot.rotation.set(-(1 - (1 - kf)*(1 - kf))*Math.PI*1.5, 0, 0); return; }
      pivot.rotation.set((tr === 'backflip' ? spin*Math.PI*2 : 0) + (p.pitch || 0),
                         tr === '360' ? spin*Math.PI*2 : tr === 'tabletop' ? -0.5*w : 0,
                         tr === 'tabletop' ? -1.15*w : 0);
    }
    pose({wheel:0, crank:0.6, still:true});
    return {group:rig, pose:pose,

      dropBike:function(parent){ if(!bikeOff){ rig.updateMatrixWorld(true); bikeOff = true; parent.attach(whip); } return whip; },
      takeBike:function(){ if(!bikeOff) return; bikeOff = false; inner.add(whip); whip.position.set(0, 0, -0.4); whip.rotation.set(0, 0, 0); whip.scale.set(1, 1, 1); },
      headPos:function(out){ return head.getWorldPosition(out); }};
  }

  function riderPreview(o, w, h){

    var RD = PAINTED.rider;
    if(RD && RD.tex && RD.tex.image) try {
      var cv2 = document.createElement('canvas'); cv2.width = w*2; cv2.height = h*2;
      var c = cv2.getContext('2d'), F = RD.info.p0, r = F.r, img = RD.tex.image;
      var sc = Math.min(cv2.width*0.8/r[2], cv2.height*0.84/r[3]), dw = Math.round(r[2]*sc), dh = Math.round(r[3]*sc);
      var dx = Math.round((cv2.width - dw)/2), dy = Math.round(cv2.height*0.95 - dh);
      c.fillStyle = '#ffcf86'; c.fillRect(0, 0, cv2.width, cv2.height);
      c.fillStyle = 'rgba(120,70,20,.22)'; c.beginPath(); c.ellipse(dx + F.ax*dw, dy + dh - 4, dw*0.32, dh*0.035, 0, 0, Math.PI*2); c.fill();
      c.drawImage(img, r[0], r[1], r[2], r[3], dx, dy, dw, dh);
      [o && o.helmet || '#ff6b1a', o && o.shirt || '#1fb5a8', o && o.frame || '#e8413c'].forEach(function(hex, li){
        var t = document.createElement('canvas'); t.width = dw; t.height = dh; var tc = t.getContext('2d'), sy = r[1] + (li + 1)*RD.row;
        tc.drawImage(img, r[0], sy, r[2], r[3], 0, 0, dw, dh);
        tc.globalCompositeOperation = 'multiply'; tc.fillStyle = hex; tc.fillRect(0, 0, dw, dh);
        tc.globalCompositeOperation = 'destination-in'; tc.drawImage(img, r[0], sy, r[2], r[3], 0, 0, dw, dh);
        c.drawImage(t, dx, dy);
      });
      return cv2.toDataURL('image/png');
    } catch(e){}
    if(!available()) return null;
    var scene = new THREE.Scene(); scene.background = col('#ffcf86');
    lights(scene, {hemi:0.95, sun:0.8, from:new THREE.Vector3(4, 7, 6), sky:0xffffff, ground:0xd98a3a}); premium(scene);
    var r = bmxRider(o); r.pose({wheel:0.4, crank:0.9, still:true}); scene.add(r.group);
    var cam = new THREE.PerspectiveCamera(30, w/h, 0.1, 50);
    cam.position.set(-2.5, 1.55, -2.7); cam.lookAt(0, 0.78, 0); cam.updateMatrixWorld();
    var cv = render(scene, cam, w*2, h*2, false, {}), url = null;
    try { url = cv.toDataURL('image/png'); } catch(e){ url = null; }
    disposeScene(scene);
    return url;
  }








  var RUN = {lane:2.0, road:3.2, walk:5.6};

  var ROAD_MAP = null;
  function roadMap(ok){
    if(ROAD_MAP && ROAD_MAP.ok){ if(ok) ok(); return; }
    if(!ROAD_MAP){
      ROAD_MAP = {ok:false, wait:[]};
      try {
        var im = new Image();
        im.onload = function(){ ROAD_MAP.ok = true; ROAD_MAP.im = im; ROAD_MAP.wait.splice(0).forEach(function(f){ try { f(); } catch(e){} }); };
        im.onerror = function(){ ROAD_MAP.wait = []; };
        im.src = 'assets/ui/g_road.webp';
      } catch(e){}
    }
    if(ok) ROAD_MAP.wait.push(ok);
  }
  function canvasTex(w, h, draw){
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(cv);
    if(FX.pbr) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  function texMat(tex, o){
    o = o || {};
    var m = FX.pbr ? new THREE.MeshStandardMaterial({map:tex, roughness:o.rough == null ? 0.7 : o.rough, metalness:0, envMapIntensity:0.5,
                                                     emissive:o.glow ? col(o.glow) : col('#000000'), emissiveMap:o.glow ? tex : null})
                   : new THREE.MeshLambertMaterial({map:tex, emissive:o.glow || '#000000', emissiveMap:o.glow ? tex : null});
    if(o.side) m.side = o.side;
    return m;
  }

  function boardTex(word, wide){
    return canvasTex(wide ? 1024 : 512, 160, function(c, w, h){
      c.fillStyle = '#ff7a1a'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#1b1b1b'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20);
      c.fillStyle = '#1b1b1b'; c.font = '900 92px "Fredoka", "Poppins Text", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var reps = wide ? 2 : 1;
      for(var i = 0; i < reps; i++){
        var cx = w*(i + 0.5)/reps;
        c.fillText(word, cx - 34, h/2 + 4);
        var ax = cx + c.measureText(word).width/2 - 6;
        c.beginPath(); c.moveTo(ax, h/2 - 34); c.lineTo(ax + 44, h/2 + 4); c.lineTo(ax, h/2 + 42); c.lineTo(ax + 16, h/2 + 4); c.closePath(); c.fill();
      }
    });
  }




  function colorMerge(group, sharedMat){
    group.updateMatrixWorld(true);
    var out = new THREE.Group(), P = [], N = [], Cl = [], Tx = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), fn = new THREE.Vector3();
    var nm = new THREE.Matrix3();
    group.traverse(function(o){
      if(!o.isMesh) return;
      var m = o.material, e = m.emissive;
      var plain = m.color && !m.map && !m.transparent && !m.isMeshPhysicalMaterial && !m.isMeshPhongMaterial && !m.vertexColors &&
                  !(m.userData && m.userData.glow) && !(m.roughness != null && m.roughness < 0.3) && !(e && e.r + e.g + e.b > 0.002);
      if(!plain){
        var k = new THREE.Mesh(o.geometry, m); k.matrixAutoUpdate = false; k.matrix.copy(o.matrixWorld);
        k.castShadow = o.castShadow; k.receiveShadow = o.receiveShadow; out.add(k); return;
      }
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      var pos = g.attributes.position, nor = g.attributes.normal, cnt = pos.count, i;
      nm.getNormalMatrix(o.matrixWorld);
      for(i = 0; i < cnt; i++){
        a.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); P.push(a.x, a.y, a.z);
        if(m.flatShading && i % 3 === 0){
          b.fromBufferAttribute(pos, i + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pos, i + 2).applyMatrix4(o.matrixWorld);
          fn.subVectors(c, b).cross(a.clone().sub(b)).normalize();
        }
        if(m.flatShading) N.push(fn.x, fn.y, fn.z);
        else { b.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); N.push(b.x, b.y, b.z); }
        Cl.push(m.color.r, m.color.g, m.color.b); Tx.push((m.userData && m.userData.tex) || 0);
      }
      if(g !== o.geometry) g.dispose();
    });
    if(P.length){
      var mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      mg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      mg.setAttribute('color', new THREE.Float32BufferAttribute(Cl, 3));
      mg.setAttribute('aTex', new THREE.Float32BufferAttribute(Tx, 1));
      mg.userData.fused = true;
      var mm = new THREE.Mesh(mg, sharedMat); out.add(mm);
    }
    return out;
  }
  function vcolMat(){
    return FX.pbr ? stylize(new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.64, metalness:0, envMapIntensity:0.42}), true)
                  : new THREE.MeshLambertMaterial({vertexColors:true});
  }
  function runView(G, opts){
    opts = opts || {};
    var sn = C.season(), px = viewPixels(G), texs = [], extraMats = [];
    var PL = window.Places, where = PL ? PL.current() : null, style = where && where.style;
    var mood = PL ? PL.mood() : null, skyC = mood && mood.sky ? mood.sky : sn.sky;
    var scene = new THREE.Scene();
    var fogHex = mood && mood.haze ? mood.haze : skyC[2];
    scene.fog = new THREE.Fog(col(fogHex), 110, 430);
    scene.background = FX.pbr ? null : new THREE.Color(skyC[1]);


    var domeG = new THREE.SphereGeometry(500, 24, 12), dp = domeG.attributes.position, dc = [];
    var cTop = col(skyC[0]), cMid = col(skyC[1]), cHor = col(skyC[2]), cc = new THREE.Color();
    for(var vi = 0; vi < dp.count; vi++){
      var yy = dp.getY(vi)/500;
      if(yy < 0.02) cc.copy(cHor); else { cc.copy(cHor).lerp(cMid, Math.min(1, yy*4)); if(yy > 0.25) cc.lerp(cTop, Math.min(1, (yy - 0.25)/0.6)); }
      dc.push(cc.r, cc.g, cc.b);
    }
    domeG.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
    var domeM = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide, fog:false, depthWrite:false});
    var dome = new THREE.Mesh(domeG, domeM); dome.renderOrder = -1; scene.add(dome);

    var night = mood && mood.id === 'night', cloudG = null, clouds = null;
    (function(){
      var P2 = [], C2 = [], puff = new THREE.SphereGeometry(1, 10, 7).toNonIndexed(), pp2 = puff.attributes.position;
      var cTopC = night ? col('#4a5677') : col('#ffffff'), cLow = night ? col('#26304f') : cMid.clone().lerp(col('#ffffff'), 0.45), cv = new THREE.Color();
      var spots = [[-110, 48, -380, 1.0], [70, 62, -420, 1.25], [200, 40, -340, 0.9], [-250, 70, -320, 1.1], [300, 78, -280, 1.0],
                   [-30, 92, -430, 1.3], [150, 100, -400, 1.05], [-330, 52, -200, 0.9], [350, 56, -150, 0.85]];
      spots.forEach(function(sp, ci){
        var n = 5 + (ci % 2);
        for(var bI = 0; bI < n; bI++){
          var r = (bI === 0 ? 16 : 9 + ((ci*7 + bI*5) % 6))*sp[3];
          var ox = (bI - (n - 1)/2)*13*sp[3], oy = (bI === 0 ? 4 : ((bI*3) % 4))*sp[3];
          for(var vv = 0; vv < pp2.count; vv++){
            var px2 = pp2.getX(vv), py2 = pp2.getY(vv), pz2 = pp2.getZ(vv);
            var y2 = Math.max(py2, -0.35);
            P2.push(sp[0] + ox + px2*r*1.25, sp[1] + oy + y2*r, sp[2] + pz2*r*0.8);
            cv.copy(cLow).lerp(cTopC, Math.min(1, Math.max(0, (py2 + 0.4)/1.1))); C2.push(cv.r, cv.g, cv.b);
          }
        }
      });
      cloudG = new THREE.BufferGeometry();
      cloudG.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3));
      cloudG.setAttribute('color', new THREE.Float32BufferAttribute(C2, 3));
      puff.dispose();
      clouds = new THREE.Mesh(cloudG, new THREE.MeshBasicMaterial({vertexColors:true, fog:false, depthWrite:false, transparent:true, opacity:night ? 0.32 : 0.96}));
      clouds.renderOrder = -1; clouds.frustumCulled = false; scene.add(clouds); extraMats.push(clouds.material);
    })();

    var sun = lights(scene, moodLight({hemi:0.66, sun:0.62, from:new THREE.Vector3(-9, 20, 8), shadow:11, near:1, far:70, map:1024, bias:-0.0009}));
    premium(scene);
    var post = postFX({live:true, bloom:{strength:0.45, radius:0.45, threshold:1.12}, vignette:0.24});



    var skyRun = null, skyRunG = [], runGone = false, SKYRUN_D = 330, SKYRUN_H = 44;
    (function(){
      var late = mood && (mood.id === 'dusk' || mood.id === 'night');
      try {
        var im = new Image();
        im.onload = function(){
          if(runGone) return;
          try {
            var cv2 = document.createElement('canvas'); cv2.width = 2048; cv2.height = 512;
            var c2 = cv2.getContext('2d'); c2.imageSmoothingQuality = 'high'; c2.drawImage(im, 0, 0, 2048, 512);
            c2.globalCompositeOperation = 'source-atop'; c2.globalAlpha = night ? 0.55 : 0.36;
            c2.fillStyle = fogHex; c2.fillRect(0, 0, 2048, 512);
            var t = new THREE.CanvasTexture(cv2); if(FX.pbr) t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; texs.push(t);
            var m = new THREE.MeshBasicMaterial({map:t, transparent:true, alphaTest:0.03, depthWrite:false, fog:false}); extraMats.push(m);
            var w = SKYRUN_H*im.width/im.height, g0 = new THREE.PlaneGeometry(w, SKYRUN_H); g0.translate(0, SKYRUN_H/2, 0);
            var g1 = g0.clone(), uv = g1.attributes.uv;
            for(var q = 0; q < uv.count; q++) uv.setX(q, 1 - uv.getX(q));
            skyRunG = [g0, g1]; skyRun = new THREE.Group();
            [-1, 0, 1].forEach(function(k){ var mm = new THREE.Mesh(k ? g1 : g0, m); mm.position.x = k*w; mm.renderOrder = -1; mm.frustumCulled = false; skyRun.add(mm); });
            skyRun.position.set(0, 0, -SKYRUN_D); scene.add(skyRun);
          } catch(e){}
        };
        im.src = late ? 'assets/ui/skyline.webp' : 'assets/ui/skyday.webp';
      } catch(e){}
    })();


    var street = new THREE.Group(), SL = 360, PER = 16;
    var cobble = where && where.ground === 'cobble', asphalt = cobble ? '#77706a' : (sn.id === 'winter' ? '#6b7280' : '#5a6476');




    function paintRoad(c, w, h){
      var rng = window.DetourLogic.mulberry32(7), i, mx = function(x){ return (x + 3.2)/6.4*w; };
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = asphalt; c.fillRect(0, 0, w, h);
      if(cobble){
        for(var yy2 = 0; yy2 < h; yy2 += 32) for(var xx = (yy2/32 % 2)*24; xx < w; xx += 48){
          c.fillStyle = 'rgba(' + (rng() < 0.5 ? '0,0,0,' : '255,255,255,') + (0.05 + rng()*0.08) + ')';
          C.rrect(c, xx + 2, yy2 + 2, 44, 28, 8); c.fill();
        }
      } else if(!(ROAD_MAP && ROAD_MAP.ok)){
        for(i = 0; i < 3600; i++){ c.fillStyle = 'rgba(' + (rng() < 0.5 ? '0,0,0,' : '255,255,255,') + (0.03 + rng()*0.05) + ')'; c.fillRect(rng()*w, rng()*h, 3, 3); }
      }
      if(sn.id === 'winter'){
        [-2.75, -1.25, -0.75, 0.75, 1.25, 2.75].forEach(function(x){
          var g2 = c.createLinearGradient(mx(x - 0.3), 0, mx(x + 0.3), 0);
          g2.addColorStop(0, 'rgba(244,248,252,0)'); g2.addColorStop(0.5, 'rgba(244,248,252,.3)'); g2.addColorStop(1, 'rgba(244,248,252,0)');
          c.fillStyle = g2; c.fillRect(mx(x - 0.3), 0, mx(x + 0.3) - mx(x - 0.3), h);
        });
        [-1, 1].forEach(function(sd){
          var x0 = sd < 0 ? 0 : mx(2.75), g3 = c.createLinearGradient(sd < 0 ? 0 : w, 0, sd < 0 ? mx(-2.75) : mx(2.75), 0);
          g3.addColorStop(0, 'rgba(246,250,253,.85)'); g3.addColorStop(1, 'rgba(246,250,253,0)');
          c.fillStyle = g3; c.fillRect(x0, 0, mx(-2.75), h);
        });
      }

      c.fillStyle = 'rgba(250,252,255,.92)';
      [-1, 1].forEach(function(x){ [0, 0.5].forEach(function(y0){ C.rrect(c, mx(x) - 6, y0*h + 6, 12, h*0.21, 6); c.fill(); }); });
      c.fillStyle = 'rgba(255,212,84,.95)';
      [-3.02, 3.02].forEach(function(x){ c.fillRect(mx(x) - 5, 0, 10, h); });
      if(ROAD_MAP && ROAD_MAP.ok && !cobble){
        c.globalCompositeOperation = 'soft-light'; c.drawImage(ROAD_MAP.im, 0, 0, w, h);
        c.globalCompositeOperation = 'source-over';
      }
    }
    var roadTex = canvasTex(512, 1024, paintRoad);
    if(!cobble && !(ROAD_MAP && ROAD_MAP.ok)) roadMap(function(){
      if(runGone) return;
      paintRoad(roadTex.image.getContext('2d'), roadTex.image.width, roadTex.image.height); roadTex.needsUpdate = true;
    });
    roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(1, SL/PER); texs.push(roadTex);
    var roadM = texMat(roadTex, {rough:0.9}); extraMats.push(roadM);
    var road = new THREE.Mesh(new THREE.PlaneGeometry(RUN.road*2, SL), roadM);
    road.rotation.x = -Math.PI/2; road.position.set(0, 0, -SL/2 + 40); road.receiveShadow = true; street.add(road);
    var walkHex = tint(sn.verge, '#b8c2cf', .35), walkM = lamT(walkHex, 'concrete'), kerbM = lamT(tint(walkHex, '#000000', .12), 'stone');
    var lawn = ground(400, SL + 200, sn.ground, 0, -0.02, -SL/2 + 40, sn.banks ? 'snow' : 'grass'); street.add(lawn);
    scene.add(street);


    var GLASS = ['#5d86a8', '#4f7896', '#6f97b5', '#7da3bf'], vmat = vcolMat(); extraMats.push(vmat);



    var BLOCK = 30, XST = 10, PERIOD = BLOCK + XST;





    var FR = PAINTED.fronts, frOn = !!FR.tex && style !== 'glass' && style !== 'greystone' && style !== 'chinatown', frMat = null;
    if(!FR.tex && !FR.bad && PAINTED.rows && PAINTED.rows.bad) withPainted('fronts', function(){}, function(){});
    var MT = {morning:[0.97, 0.94, 0.91], golden:[1.0, 0.87, 0.76], dusk:[0.74, 0.67, 0.8], night:[0.42, 0.46, 0.66]}[mood && mood.id] || [0.95, 0.94, 0.97];
    if(window.Kenney && Kenney.setGlow) Kenney.setGlow({golden:0.3, dusk:0.65, night:0.9}[mood && mood.id] || 0.12);
    var SG = PAINTED.signs, sgM = {};




    var RW = PAINTED.rows, ROWK = {};
    RW.info.forEach(function(F, i){ ROWK[F.key] = i; });
    var rowSet = style === 'glass' ? ['down'] : style === 'greystone' ? ['grey', 'grey', 'shops'] : style === 'chinatown' ? ['shops'] : ['houses', 'shops'];
    var rwOn = !!RW, rwMats = {}, rfMats = {};
    rowSet.forEach(function(key){
      var F = RW.info[ROWK[key]], need = [F.tex].concat(F.fx.map(function(L){ return L.tex; }));
      need.forEach(function(tn){ var T = PAINTED[tn]; if(!T || !T.tex){ rwOn = false; if(T && !T.bad) withPainted(tn, function(){}, function(){}); } });
    });
    var BRW = PAINTED.backrow, brMat = null;
    if(BRW && !BRW.tex && !BRW.bad) withPainted('backrow', function(){}, function(){});
    if(rwOn && BRW && BRW.tex){
      brMat = new THREE.MeshBasicMaterial({map:BRW.tex, vertexColors:true, alphaTest:0.3, side:THREE.DoubleSide, color:new THREE.Color(MT[0]*0.97, MT[1]*0.97, MT[2]*0.99)});
      extraMats.push(brMat); rwMats.backrow = brMat;
    }


    var BRW2 = PAINTED.backrow2, br2Mat = null, BPOOL = [];
    if(BRW && BRW.clay) BRW2 = null;
    if(BRW2 && !BRW2.tex && !BRW2.bad) withPainted('backrow2', function(){}, function(){});
    if(rwOn && BRW2 && BRW2.tex){
      br2Mat = new THREE.MeshBasicMaterial({map:BRW2.tex, vertexColors:true, alphaTest:0.3, side:THREE.DoubleSide, color:new THREE.Color(MT[0]*0.97, MT[1]*0.97, MT[2]*0.99)});
      extraMats.push(br2Mat); rwMats.backrow2 = br2Mat;
    }
    if(brMat) BRW.info.forEach(function(e){ BPOOL.push({T:BRW, tn:'backrow', e:e, sc:style === 'glass' ? 1.0 : 0.82, min:16}); });
    if(br2Mat) BRW2.info.forEach(function(e){
      if(style === 'glass' && (e.old || e.h < 16)) return;
      var n = style === 'greystone' && e.old ? 2 : 1;
      for(var q = 0; q < n; q++) BPOOL.push({T:BRW2, tn:'backrow2', e:e, sc:1, min:13});
    });
    if(rwOn){
      frOn = false;
      rowSet.forEach(function(key){
        var F = RW.info[ROWK[key]];
        if(!rwMats[F.tex]){ rwMats[F.tex] = new THREE.MeshBasicMaterial({map:PAINTED[F.tex].tex, vertexColors:true, transparent:true, alphaTest:0.12, depthWrite:true,
                                                   side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])}); extraMats.push(rwMats[F.tex]); }
        F.fx.forEach(function(L){
          if(!rfMats[L.tex]){ rfMats[L.tex] = new THREE.MeshBasicMaterial({map:PAINTED[L.tex].tex, vertexColors:true, alphaTest:0.3, side:THREE.DoubleSide,
                                                   color:new THREE.Color(MT[0], MT[1], MT[2])}); extraMats.push(rfMats[L.tex]); }
        });
      });
    }



    var PR = PAINTED.props, prOn = !!(PR && PR.tex), prMat = null;
    if(PR && !PR.tex && !PR.bad) withPainted('props', function(){}, function(){});
    if(prOn){
      prMat = new THREE.MeshBasicMaterial({map:PR.tex, vertexColors:true, alphaTest:0.42, side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
      extraMats.push(prMat);
    }


    var FK = PAINTED.folk, fkOn = !!(FK && FK.tex), fkMat = null;
    if(FK && !FK.tex && !FK.bad) withPainted('folk', function(){}, function(){});
    if(fkOn){
      fkMat = new THREE.MeshBasicMaterial({map:FK.tex, vertexColors:true, alphaTest:0.42, side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
      extraMats.push(fkMat);
    }

    function folkAt(fc, name, x, z){
      var r = FK.info[name], h = r[4], w = h*r[2]/r[3], x0 = x - r[5]*w, x1 = x0 + w;
      var U0 = r[0]/FK.W, U1 = (r[0] + r[2])/FK.W, Vt = 1 - r[1]/FK.H, Vb = 1 - (r[1] + r[3])/FK.H, sh = x < 0 ? 0.9 : 1;
      [[x0, h, U0, Vt], [x0, 0, U0, Vb], [x1, 0, U1, Vb], [x0, h, U0, Vt], [x1, 0, U1, Vb], [x1, h, U1, Vt]].forEach(function(v){
        fc.P.push(v[0], 0.12 + v[1], z); fc.U.push(v[2], v[3]); fc.C.push(sh, sh, sh);
      });
      var bw = w*0.8, bd = 0.6, bx = (x0 + x1)/2;
      [[bx - bw/2, z - bd/2, 0, 1], [bx - bw/2, z + bd/2, 0, 0], [bx + bw/2, z + bd/2, 1, 0], [bx - bw/2, z - bd/2, 0, 1], [bx + bw/2, z + bd/2, 1, 0], [bx + bw/2, z - bd/2, 1, 1]].forEach(function(v){
        fc.S.push(v[0], 0.135, v[1]); fc.SU.push(v[2], v[3]);
      });
    }
    var TREE_TINT = PR && PR.clay ? [1, 1, 1] : sn.id === 'fall' ? [1.42, 0.86, 0.56] : sn.id === 'spring' ? [1.06, 1.06, 1.0] : [1, 1, 1];

    function treeName(base, k){
      if(!(PR && PR.clay)) return base;
      if(base === 'pine') return sn.id === 'winter' ? (k % 3 === 2 ? 'tree_winter' : 'pine_snow') : 'pine';
      return sn.id === 'spring' ? 'tree_spring' : sn.id === 'fall' ? 'tree_fall' : sn.id === 'winter' ? 'tree_winter' : 'tree';
    }
    function propCards(){ return {P:[], U:[], C:[], S:[], SU:[]}; }

    function propAt(pc, name, x, z, flip, tc, scale){
      if(/^(tree|pine)$/.test(name)) name = treeName(name, Math.round(Math.abs(z)*7 + Math.abs(x)*3));
      var r = PR.info[name], h = r[4]*(scale || 1), w = h*r[2]/r[3], ax = flip ? 1 - r[5] : r[5];
      var x0 = x - ax*w, x1 = x0 + w, U0 = r[0]/PR.W, U1 = (r[0] + r[2])/PR.W, Vt = 1 - r[1]/PR.H, Vb = 1 - (r[1] + r[3])/PR.H;
      if(flip){ var t = U0; U0 = U1; U1 = t; }
      var c = tc || [1, 1, 1], sh = x < 0 ? 0.9 : 1;
      [[x0, h, U0, Vt], [x0, 0, U0, Vb], [x1, 0, U1, Vb], [x0, h, U0, Vt], [x1, 0, U1, Vb], [x1, h, U1, Vt]].forEach(function(v){
        pc.P.push(v[0], 0.12 + v[1], z); pc.U.push(v[2], v[3]); pc.C.push(c[0]*sh, c[1]*sh, c[2]*sh);
      });

      var pole = /^(light|lamp|lamp2|busstop|meter)$/.test(name);
      var bw = /^(tree|pine)/.test(name) ? w*0.55 : pole ? (name === 'meter' ? 0.45 : 0.7) : w*0.85, bd = Math.min(bw, 1.6)*0.7;
      var bx = pole ? x : (x0 + x1)/2;
      [[bx - bw/2, z - bd/2, 0, 1], [bx - bw/2, z + bd/2, 0, 0], [bx + bw/2, z + bd/2, 1, 0], [bx - bw/2, z - bd/2, 0, 1], [bx + bw/2, z + bd/2, 1, 0], [bx + bw/2, z - bd/2, 1, 1]].forEach(function(v){
        pc.S.push(v[0], 0.135, v[1]); pc.SU.push(v[2], v[3]);
      });
    }
    function propMeshes(pc, into, mat){
      if(!pc || !pc.P.length) return;
      var gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.Float32BufferAttribute(pc.P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(pc.U, 2));
      gg.setAttribute('color', new THREE.Float32BufferAttribute(pc.C, 3)); gg.computeBoundingSphere(); gg.userData.fused = true;
      var pm = new THREE.Mesh(gg, mat || prMat); pm.castShadow = false; pm.receiveShadow = false; into.add(pm);
      var sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(pc.S, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(pc.SU, 2));
      sg.computeBoundingSphere(); sg.userData.fused = true;
      var smesh = new THREE.Mesh(sg, cutBlob()); smesh.renderOrder = 1; into.add(smesh);
    }
    if(frOn){
      frMat = new THREE.MeshBasicMaterial({map:FR.tex, vertexColors:true, transparent:true, alphaTest:0.12, depthWrite:true,
                                           side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
      extraMats.push(frMat);
    }
    var asphM = lamT(asphalt, cobble ? 'cobble' : 'asphalt'), stripeM = lam('#eef2f6'), poleM = lam('#3c4654'), headM = lam('#262c35');
    var redOff = lam('#5a2322'), ambOff = lam('#5a4a1e'), greenOn = lam('#5dffa0'), walkOn = lam('#f4f7fb');
    function trafficLight(side){
      var g = new THREE.Group();
      g.add(cyl(0.09, 0.12, 5.4, 8, poleM, 0, 2.7, 0));
      g.add(box(2.7, 0.1, 0.1, poleM, -side*1.35, 5.25, 0));
      g.add(box(0.44, 1.2, 0.32, headM, -side*2.45, 4.72, 0));
      [[redOff, 5.1], [ambOff, 4.72], [greenOn, 4.34]].forEach(function(l){
        var lens = cyl(0.13, 0.13, 0.06, 12, l[0], -side*2.45, l[1], 0.17); lens.rotation.x = Math.PI/2; g.add(lens);
        g.add(box(0.34, 0.04, 0.16, headM, -side*2.45, l[1] + 0.17, 0.24));
      });
      g.add(box(0.32, 0.36, 0.22, headM, side*0.02, 2.75, 0.14));
      g.add(box(0.2, 0.22, 0.02, walkOn, side*0.02, 2.75, 0.26));
      return g;
    }




    function stretch2(side, k, lite){
      var bev = FX.bevel; if(lite){ FX.bevel = false; DETAIL = false; }
      var g = new THREE.Group(), z = 0, hue = k*4 + (side > 0 ? 2 : 0), face = -side*Math.PI/2;
      var cards = frOn ? {P:[], U:[], C:[]} : null, rcards = rwOn ? {} : null, pcs = prOn ? propCards() : null;
      var fcards = rwOn ? {} : null, fks = fkOn && !lite ? propCards() : null;
      function listFor(store, tn){ return store[tn] || (store[tn] = {P:[], U:[], C:[]}); }
      var RF = rwOn ? RW.info[ROWK[rowSet[(k + (side > 0 ? 1 : 0)) % rowSet.length]]] : null, nSlot = RF ? (RF.slots || 4) : 0;
      var rowKind = RF ? RF.key : style === 'glass' ? 'down' : style === 'chinatown' ? 'shops' : 'houses', downLamp = style === 'glass';


      function card(list, TX, r, out, yb, yt, zz, wd){
        var x = side*(RUN.walk + 0.7 - out);
        var zA = side < 0 ? -zz : -(zz + wd), zB = side < 0 ? -(zz + wd) : -zz;
        var U0 = r[0]/TX.W, U1 = (r[0] + r[2])/TX.W, Vt = 1 - r[1]/TX.H, Vb = 1 - (r[1] + r[3])/TX.H;
        var shade = side < 0 ? 0.86 : 1;
        [[zA, yt, U0, Vt], [zA, yb, U0, Vb], [zB, yb, U1, Vb], [zA, yt, U0, Vt], [zB, yb, U1, Vb], [zB, yt, U1, Vt]].forEach(function(v){
          list.P.push(x, 0.12 + v[1], v[0]); list.U.push(v[2], v[3]); list.C.push(shade, shade, shade);
        });
      }
      function row(F, zz, wd){
        var PH = wd*F.ar, wx = RUN.walk + 0.7;
        card(listFor(rcards, F.tex), PAINTED[F.tex], F.r, 0, 0, PH, zz, wd);
        var along = function(u){ return side < 0 ? zz + u*wd : zz + (1 - u)*wd; };
        if(fcards) F.fx.forEach(function(L){
          var top = PH*(1 - L.y0), bot = top - PH*L.r[3]/F.H;
          card(listFor(fcards, L.tex), PAINTED[L.tex], L.r, L.out, bot, top, zz, wd);
        });
        var co = F.fx.length ? F.fx[0].out : 0, cy = PH*(1 - F.cb);

        for(var q = 0; F.fx.length && q < 4; q++){
          var q0 = along(q/4), q1 = along((q + 1)/4), qz = -(q0 + q1)/2, qw = Math.abs(q1 - q0) - 0.02, ch = PH - cy - 0.12;
          g.add(box(co + 0.26, ch, qw, lam(tint(F.soff[q], '#ffffff', 0.18)), side*(wx - co/2 + 0.17), 0.12 + cy + ch/2 - 0.06, qz));
        }

        if(fcards && F.floor && F.fx.length > 1) F.balc.forEach(function(b){
          var b0 = along(b[0]), b1 = along(b[1]), io = F.fx[1].out, fy0 = PH*(1 - F.floor[1]), fy1 = PH*(1 - F.floor[0]);
          g.add(box(io - 0.04, fy1 - fy0, Math.abs(b1 - b0), F.slab ? lamT(F.slab, 'stone') : lam('#2f2a2e'), side*(wx - io/2), 0.12 + (fy0 + fy1)/2, -(b0 + b1)/2));
        });
        var bh = cy, D = 10, bx = side*(RUN.walk + 0.76 + D/2), bz = -(zz + wd/2);
        var endC = side < 0 ? F.endL : F.endR;
        g.add(box(D, bh - 0.2, wd - 0.2, lamT(tint(endC, '#2e2640', 0.18), F.mass || 'clay'), bx, 0.12 + (bh - 0.2)/2, bz));
        g.add(box(D, 0.2, wd - 0.1, lamT(sn.snowRoof ? '#f8fcff' : '#3a4350', sn.snowRoof ? 'snow' : 'gravel'), bx, 0.12 + bh - 0.1, bz));

        var glassM = lam('#3b5070'), frameM = lam('#f2ece2');
        [zz + 0.07, zz + wd - 0.07].forEach(function(ez2){
          for(var fy = 2.2; fy < bh - 1.4; fy += 2.7) for(var fxx = 1.3; fxx < D - 1.0; fxx += 2.3){
            g.add(box(1.0, 1.3, 0.05, frameM, side*(RUN.walk + 0.76 + fxx), 0.12 + fy, -ez2));
            g.add(box(0.8, 1.1, 0.07, glassM, side*(RUN.walk + 0.76 + fxx), 0.12 + fy, -ez2));
          }
        });
      }
      if(RF) row(RF, 0.3, BLOCK - 0.6);

      function front(key, zz, wd){
        var F = FR.info[key], PH = wd*F.ar, fx = side*(RUN.walk + 0.7), r = F.r;

        var zA = side < 0 ? -zz : -(zz + wd), zB = side < 0 ? -(zz + wd) : -zz;
        var U0 = r[0]/FR.W, U1 = (r[0] + r[2])/FR.W, Vt = 1 - r[1]/FR.H, Vb = 1 - (r[1] + r[3])/FR.H;
        var shade = side < 0 ? 0.86 : 1;
        [[zA, PH, U0, Vt], [zA, 0, U0, Vb], [zB, 0, U1, Vb], [zA, PH, U0, Vt], [zB, 0, U1, Vb], [zB, PH, U1, Vt]].forEach(function(v){
          cards.P.push(fx, 0.12 + v[1], v[0]); cards.U.push(v[2], v[3]); cards.C.push(shade, shade, shade);
        });
        var b0 = side < 0 ? F.b[0] : 1 - F.b[1], b1 = side < 0 ? F.b[1] : 1 - F.b[0];
        var bw = (b1 - b0)*wd - 0.1, bz = -(zz + (b0 + b1)/2*wd), bh = PH*(1 - F.b[2]), D = F.shop ? 6 : 8, bx = side*(RUN.walk + 0.76 + D/2);
        g.add(box(D, bh - 0.2, bw, lam(F.shop ? F.wall : tint(F.wall, '#2e2640', 0.2)), bx, 0.12 + (bh - 0.2)/2, bz));
        g.add(box(D, 0.2, bw + 0.06, lamT(sn.snowRoof ? '#f8fcff' : '#3a4350', sn.snowRoof ? 'snow' : 'gravel'), bx, 0.12 + bh - 0.1, bz));
      }
      for(var i = 0; ; i++){
        var isShop = (k + i) % 3 === 1, w = isShop ? 7 : 6, dep = isShop ? 5 : 5.5, b, fk = -1;
        if(frOn){ fk = isShop ? 4 + (hue + k) % 4 : hue % 4; w = isShop ? 7.6 : 9.6; }
        if(RF){ fk = 99; w = (BLOCK - 0.6)/nSlot - 0.35; }
        if(z + w > BLOCK - 0.6 + 0.01) break;
        if(RF){  }
        else if(fk >= 0) front(fk, z, w);
        else {
          if(style === 'glass') b = isShop ? shop(hue, sn, null, 'glass') : block(6.2, 14 + (hue % 3)*6, 5.4, GLASS[hue % 4], hue);
          else b = isShop ? shop(hue, sn, null, style) : house(hue, sn, {style:style, pat:hue});
          b.rotation.y = side < 0 ? Math.PI/2 : -Math.PI/2;


          var stairs = !isShop && (style === 'triplex' || style === 'brick' || !style);
          var front0 = RUN.walk + (isShop || style === 'glass' ? 0.1 : stairs ? 4.95 : 1.4);
          b.position.set(side*(front0 + dep/2), 0.12, -(z + w/2)); g.add(b);
        }
        if(i % 2 === 0){

          var tz = RF ? -(z + w + 0.47) : fk >= 0 ? -(z + (side < 0 ? w - 0.9 : 0.9)) : -(z + w*0.5 + 0.4);
          if(pcs) propAt(pcs, sn.leaves || !sn.banks ? 'tree' : 'pine', side*4.75, tz, (k + i) % 2 === 1, TREE_TINT, 0.9 + ((k*3 + i) % 3)*0.08);
          else if(lite && (sn.leaves || !sn.banks)){ g.add(cyl(0.12, 0.15, 2.2, 5, lam('#6b4a32'), side*4.75, 1.2, tz));
            var tb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), lamT(sn.leaves ? sn.leaves[0] : '#4f9a4a', 'leaf')); tb.position.set(side*4.75, 3.2, tz); g.add(tb); }
          else { var t = sn.leaves || !sn.banks ? tree(sn, hue) : pine(sn); t.scale.setScalar(0.75); t.position.set(side*4.75, 0.12, tz); g.add(t); }
        }
        else if(pcs && !lite){
          if(downLamp) propAt(pcs, 'lamp2', side*(RUN.road + 0.35), -(z + 0.6), side < 0);
          else propAt(pcs, 'lamp', side*(RUN.road + 0.45), -(z + 0.6), false);
        }
        else if(!lite){ var lp = lamp(); lp.scale.setScalar(0.85); lp.position.set(side*(RUN.road + 0.45), 0.12, -(z + 0.6)); lp.rotation.y = side < 0 ? 0 : Math.PI; g.add(lp); }
        if((i === 1 || i === 3) && RF && BPOOL.length){
          var bp2 = BPOOL[(k*5 + i*3 + (side > 0 ? 7 : 0) + (style === 'glass' ? 0 : 1)) % BPOOL.length], bpick = bp2.e;
          var bsc = bp2.sc, bw2 = bpick.w*bsc, bh2 = bpick.h*bsc;
          if(bh2 < bp2.min) { bsc *= bp2.min/bh2; bw2 = bpick.w*bsc; bh2 = bp2.min; }
          card(listFor(rcards, bp2.tn), bp2.T, bpick.r, -(10.6 + (i === 3 ? 1.5 : 0)), 0, bh2, z + w/2 - bw2/2 - 1.5, bw2);
        }
        else if(i === 1 || i === 3){
          var fh = (style === 'glass' ? 24 : 13) + ((hue*5) % 3)*4, fc = style === 'glass' ? GLASS[(hue + 1) % 4] : tint(HOUSE[(hue + 3) % 6], '#ffffff', .3);
          if(fk >= 0){ fh = 10 + ((hue*5) % 3)*1.6; fc = tint(fc, fogHex, 0.3); }
          if(lite) g.add(box(7, fh, 8, lam(fc), side*(RUN.walk + 14.5), 0.12 + fh/2, -(z + w/2 - 2)));
          else {
            var fb = block(8, fh, 7, fc, hue);
            fb.rotation.y = side < 0 ? Math.PI/2 : -Math.PI/2; fb.position.set(side*(RUN.walk + 14.5), 0.12, -(z + w/2 - 2)); g.add(fb);
          }
        }
        if(lite){ z += w + 0.35; hue++; continue; }

        var fz = -(z + w*0.5), pick = (k*3 + i + (side > 0 ? 2 : 0)) % 5, pr = null;
        if(pcs && pick !== 3){


          var vv = (k*5 + i*3 + (side > 0 ? 1 : 0)) % 6;
          if(pick === 0){
            var k0 = vv < 3 ? 'hydrant' : vv < 5 ? 'meter' : 'busstop';
            if(k0 === 'hydrant') propAt(pcs, 'hydrant', side*(RUN.road + 0.55), fz - 1.6, false);
            else propAt(pcs, k0, side*(RUN.road + 0.4), fz - 1.6, false);
          }
          else if(pick === 1){
            var k1 = (rowKind === 'shops' ? ['fruit', 'news', 'hotdog', 'bench', 'fruit', 'bikes'] : rowKind === 'down' ? ['news', 'bench', 'bikes', 'hotdog', 'news', 'bench']
                      : ['bench', 'bikes', 'news', 'bench', 'bikes', 'bench'])[vv];
            if(k1 === 'bench') propAt(pcs, 'bench', side*(RUN.walk - 0.7), fz + 0.3, side > 0);
            else if(k1 === 'fruit') propAt(pcs, 'fruit', side*(RUN.walk - 1.0), fz + 0.3, side > 0);
            else if(k1 === 'hotdog') propAt(pcs, 'hotdog', side*(RUN.road + 1.15), fz + 0.3, side > 0);
            else propAt(pcs, k1, side*(RUN.walk - 0.85), fz + 0.3, side > 0);
          }
          else if(pick === 2) propAt(pcs, 'bin', side*(RUN.road + 0.62), fz + 1.7, false);
          else if(vv % 2) propAt(pcs, 'ebox', side*(RUN.walk - 0.55), fz + 1.2, side > 0);
          else propAt(pcs, 'mailbox', side*(RUN.walk - 0.4), fz + 1.2, side > 0);
        } else {
          if(pick === 0){ pr = hydrant(1); pr.position.set(side*(RUN.road + 0.55), 0.12, fz - 1.6); }
          else if(pick === 1){ pr = bench(hue); pr.position.set(side*(RUN.walk - 0.42), 0.12, fz + 0.3); pr.rotation.y = face; }
          else if(pick === 2){ pr = bin(hue); pr.position.set(side*(RUN.road + 0.62), 0.12, fz + 1.7); }
          else if(pick === 3 && !sn.banks){ pr = flowers(hue); pr.position.set(side*(RUN.walk - 0.3), 0.12, fz - 0.6); pr.rotation.y = face; }
          else { pr = mailbox(hue); pr.position.set(side*(RUN.walk - 0.4), 0.12, fz + 1.2); pr.rotation.y = face; }
          g.add(pr);
        }


        if(fks){
          var who = (k*7 + i*3 + (side > 0 ? 5 : 0)) % 5, fp = (k + i*2 + (side > 0 ? 1 : 0)) % 3;
          if(fp === 0) folkAt(fks, FK.front[who], side*(RUN.road + (pick === 1 ? 0.8 : 1.15)), fz + [0.7, 1.2, -0.7, 0.2, -0.5][pick]);
          else if(fp === 1) folkAt(fks, FK.back[(who + i) % 5], side*(RUN.walk - 0.85), fz + [-0.3, 1.5, 0, -0.5, -0.6][pick]);
        }
        else if((k + i*2 + (side > 0 ? 1 : 0)) % 3 === 0){
          var pp = person(hue + i, k + i, k*2 + i); pp.scale.setScalar(0.86);
          pp.position.set(side*(RUN.road + 1.25 + (i % 2)*0.7), 0.12, fz + 0.9); pp.rotation.y = face + side*0.6; g.add(pp);
        }
        z += w + 0.35; hue++;
      }
      if(BLOCK - z > 2.2 && !lite){
        if(pcs) propAt(pcs, sn.leaves || !sn.banks ? 'tree' : 'pine', side*(RUN.walk + 2.2), -(z + (BLOCK - z)/2), side > 0, TREE_TINT);
        else { var ct = sn.leaves || !sn.banks ? tree(sn, hue + 1) : pine(sn); ct.scale.setScalar(0.8);
          ct.position.set(side*(RUN.walk + 2.2), 0.12, -(z + (BLOCK - z)/2)); g.add(ct); }
        if(!sn.banks){ var cf = flowers(hue + 2); cf.position.set(side*(RUN.walk - 0.3), 0.12, -(z + (BLOCK - z)/2)); cf.rotation.y = face; g.add(cf); }
      }

      g.add(box(RUN.walk - RUN.road, 0.12, BLOCK, walkM, side*(RUN.road + RUN.walk)/2, 0.06, -BLOCK/2));
      g.add(box(0.2, 0.125, BLOCK, kerbM, side*(RUN.road + 0.1), 0.0625, -BLOCK/2));
      if(sn.banks){
        var bank = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, BLOCK - 1, 8, 1, false, 0, Math.PI), flatMat('#f5f9fd'));
        bank.rotation.x = Math.PI/2; bank.rotation.y = side < 0 ? -Math.PI/2 : Math.PI/2; bank.scale.set(1, 1, 0.55);
        bank.position.set(side*(RUN.road + 0.55), 0.1, -BLOCK/2); g.add(bank);
      }

      var cz = -(BLOCK + XST/2), far = 60;
      g.add(box(far, 0.02, XST - 2.4, asphM, side*(RUN.road + far/2), 0.008, cz));
      [-(BLOCK + 0.6), -(PERIOD - 0.6)].forEach(function(sz){ g.add(box(far, 0.12, 1.2, walkM, side*(RUN.road + 0.2 + far/2), 0.06, sz)); });
      for(var zs = -(BLOCK + 1.75); zs > -(PERIOD - 1.3); zs -= 0.9) g.add(box(2.0, 0.025, 0.45, stripeM, side*(RUN.road + 1.4), 0.03, zs));

      if(side < 0) [-(BLOCK + 1.5), -(PERIOD - 1.5)].forEach(function(wz){
        for(var xs = -2.75; xs <= 2.76; xs += 0.92) g.add(box(0.46, 0.02, 2.4, stripeM, xs, 0.012, wz));
      });
      if(!lite){


        if(pcs) propAt(pcs, 'light', side*(RUN.walk - 0.25), -(BLOCK - 0.5), side > 0);
        else { var tl = trafficLight(side); tl.position.set(side*(RUN.road + 0.5), 0.12, -(BLOCK - 0.5)); g.add(tl); }

        var pc = kitCar(carStyle(hue + k), hue*3 + k, 4.3, 1.85) || vehicle(carStyle(hue + k), C.COLORS[(hue*3 + k) % C.COLORS.length], 4.3, 1.85, true);
        pc.position.set(side*(RUN.walk + 6.5), 0, cz + 2.2); pc.rotation.y = 0; g.add(pc);
      }

      var ebH = 11 + (hue % 3)*3, ebC = style === 'glass' ? GLASS[hue % 4] : tint(HOUSE[(hue + 1) % 6], '#ffffff', .2);
      if(BPOOL.length){
        var EBP = BPOOL[(k*7 + (side > 0 ? 3 : 0)) % BPOOL.length], EB = EBP.e;
        var ew = EBP.tn === 'backrow' ? (BRW.clay ? EB.w*1.1 : 12) : Math.min(16, Math.max(10, EB.w)), eh = EBP.tn === 'backrow' ? Math.max(12, EB.h*ew/EB.w) : EB.h*ew/EB.w;
        card(listFor(rcards, EBP.tn), EBP.T, EB.r, RUN.walk + 0.7 - (far - 21.5), 0, eh, -cz - ew/2, ew);
      } else {
        g.add(box(7, ebH, 12, lam(ebC), side*(far - 18), ebH/2, cz));
        for(var fl = 2.2; fl < ebH - 1; fl += 2.6) g.add(box(0.05, 1.1, 10.5, lam(tint(ebC, '#1e2d42', .55)), side*(far - 21.53), fl, cz));
      }
      var f = colorMerge(fuse(g), vmat); f.traverse(function(m){ if(m.isMesh){ m.castShadow = false; m.receiveShadow = !lite; } });
      propMeshes(pcs, f);
      propMeshes(fks, f, fkMat);

      [[rcards, rwMats], [fcards, rfMats]].forEach(function(pair){
        if(!pair[0]) return;
        Object.keys(pair[0]).forEach(function(tn){
          var lst = pair[0][tn]; if(!lst.P.length) return;
          var rg = new THREE.BufferGeometry();
          rg.setAttribute('position', new THREE.Float32BufferAttribute(lst.P, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(lst.U, 2));
          rg.setAttribute('color', new THREE.Float32BufferAttribute(lst.C, 3)); rg.computeBoundingSphere(); rg.userData.fused = true;
          var rm = new THREE.Mesh(rg, pair[1][tn]); rm.castShadow = false; rm.receiveShadow = false; f.add(rm);
        });
      });
      if(cards && cards.P.length){
        var cg = new THREE.BufferGeometry();
        cg.setAttribute('position', new THREE.Float32BufferAttribute(cards.P, 3));
        cg.setAttribute('uv', new THREE.Float32BufferAttribute(cards.U, 2));
        cg.setAttribute('color', new THREE.Float32BufferAttribute(cards.C, 3));
        cg.computeBoundingSphere(); cg.userData.fused = true;
        var cm = new THREE.Mesh(cg, frMat); cm.castShadow = false; cm.receiveShadow = false; f.add(cm);
      }
      f.userData.len = PERIOD;
      FX.bevel = bev; DETAIL = true;
      return f;
    }

    var UNIQ = 4, PER_SIDE = 10, NEAR_D = 95, sides = {};
    [-1, 1].forEach(function(side){
      var made = [], list = [], zz = 24;
      for(var u = 0; u < UNIQ; u++) made.push([stretch2(side, u + (side > 0 ? 2 : 0)), stretch2(side, u + (side > 0 ? 2 : 0), true)]);
      for(var i = 0; i < PER_SIDE; i++){
        var src = made[i % UNIQ], pair = new THREE.Group();
        var nearM = i < UNIQ ? src[0] : src[0].clone(), farM = i < UNIQ ? src[1] : src[1].clone();
        pair.add(nearM); pair.add(farM); pair.userData = {len:PERIOD, near:nearM, far:farM};
        pair.position.z = zz; zz -= PERIOD;
        scene.add(pair); list.push(pair);
      }
      sides[side] = list;
    });




    var lmObj = null, lmDist = opts.finish ? opts.finish + 130 : Infinity, LM_AHEAD = 175, PLAZA = 70;
    if(where && where.lm){
      lmObj = addLandmark(scene, where.lm, sn, {x:0, z:-LM_AHEAD, h:30});
      if(lmObj){
        var lb = new THREE.Box3().setFromObject(lmObj), lw = Math.max(lb.max.x - lb.min.x, lb.max.z - lb.min.z);
        if(lw > 56) lmObj.scale.multiplyScalar(56/lw);
      }
    }


    var finish = null;
    if(opts.finish){
      finish = new THREE.Group();
      var post1 = lam('#e9eef4'), archOn = SG && SG.tex;
      if(archOn){

        var AF = SG.info.arch, ar = AF.r, aw = 15, ah = AF.r[3]/AF.r[2] > 0.8 ? 10.5 : aw*ar[3]/ar[2], ag = new THREE.PlaneGeometry(aw, ah), au = ag.attributes.uv;
        var U0 = ar[0]/SG.W, U1 = (ar[0] + ar[2])/SG.W, Vt = 1 - ar[1]/SG.H, Vb = 1 - (ar[1] + ar[3])/SG.H;
        au.setXY(0, U0, Vt); au.setXY(1, U1, Vt); au.setXY(2, U0, Vb); au.setXY(3, U1, Vb); au.needsUpdate = true;
        ag.translate(0, ah/2, 0); ag.userData.fused = true;
        var am = new THREE.MeshBasicMaterial({map:SG.tex, transparent:true, alphaTest:0.3, side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
        extraMats.push(am);
        var arch = new THREE.Mesh(ag, am); arch.position.z = -0.3; finish.add(arch);
      }
      else [-1, 1].forEach(function(s){ finish.add(cyl(0.16, 0.2, 4.6, 10, post1, s*(RUN.road + 0.5), 2.3, 0)); });
      var ftex = canvasTex(1024, 160, function(c, w, h){
        for(var i = 0; i < 32; i++) for(var j = 0; j < 2; j++){ c.fillStyle = (i + j) % 2 ? '#1b2331' : '#ffffff'; c.fillRect(i*w/32, h - 40 + j*20, w/32, 20); }
        c.fillStyle = '#ff6b1a'; c.fillRect(0, 0, w, h - 40);
        c.fillStyle = '#ffffff'; c.font = '400 96px "Fredoka", "Poppins Text", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(opts.finishWord || 'FINISH', w/2, (h - 40)/2 + 6);
      });
      texs.push(ftex);
      var fm = texMat(ftex, {rough:0.6}); extraMats.push(fm);
      var fb2 = new THREE.Mesh(new THREE.PlaneGeometry(RUN.road*2 + 1.4, 1.3), fm); fb2.position.set(0, archOn ? 4.4 : 3.9, 0); finish.add(fb2);
      var stripe = canvasTex(128, 32, function(c, w, h){ for(var i = 0; i < 16; i++) for(var j = 0; j < 4; j++){ c.fillStyle = (i + j) % 2 ? '#1b2331' : '#ffffff'; c.fillRect(i*8, j*8, 8, 8); } });
      stripe.wrapS = THREE.RepeatWrapping; stripe.repeat.set(3, 1); texs.push(stripe);
      var sm = texMat(stripe, {rough:0.8}); extraMats.push(sm);
      var line = new THREE.Mesh(new THREE.PlaneGeometry(RUN.road*2, 0.7), sm); line.rotation.x = -Math.PI/2; line.position.y = 0.015; finish.add(line);
      finish.position.z = -opts.finish; scene.add(finish);

      var FLAGC = ['#f6a6b2', '#a8d8f0', '#fbe29a', '#b8e2c8', '#cdb8f2', '#ffc7a1'];
      var flagMats = FLAGC.map(function(h){ var m = lam(h); return m; });
      [36, 22, 9].forEach(function(dz){
        var bg = new THREE.Group(), span = RUN.road*2 + 1.0, n = 15;
        [-1, 1].forEach(function(sd){ bg.add(cyl(0.07, 0.09, 4.6, 8, post1, sd*span/2, 2.3, 0)); });
        for(var k = 0; k < n; k++){
          var u = (k + 0.5)/n, x = -span/2 + u*span, y = 4.35 - Math.sin(u*Math.PI)*0.55;
          var tri = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 3), flagMats[k % FLAGC.length]);
          tri.rotation.x = Math.PI; tri.position.set(x, y - 0.2, 0); bg.add(tri);
        }
        var cord = new THREE.Mesh(new THREE.TorusGeometry(span*0.82, 0.018, 4, 24, Math.PI), lam('#f4efe6'));
        cord.scale.set(span/2/(span*0.82), 0.55/(span*0.82), 1); cord.rotation.z = Math.PI; cord.position.y = 4.35; bg.add(cord);
        var bm = fuse(bg); bm.position.z = finish.position.z + dz; scene.add(bm);
      });

      var sq = new THREE.Group(), spc = prOn ? propCards() : null;
      for(var zq = opts.finish + PLAZA - 14; zq < lmDist - 24; zq += 9){
        [-1, 1].forEach(function(sd){
          var odd = Math.round(zq/9) % 2;
          if(spc){ propAt(spc, odd ? (sn.leaves || !sn.banks ? 'tree' : 'pine') : 'lamp', sd*(RUN.road + RUN.walk*0.55 + (odd ? 1.6 : 0)), -zq, sd > 0, odd ? TREE_TINT : null); return; }
          var o = odd ? tree(sn, zq) : lamp();
          o.position.set(sd*(RUN.road + RUN.walk*0.55 + (odd ? 1.6 : 0)), 0, -zq);
          if(!odd) o.rotation.y = sd > 0 ? Math.PI : 0;
          sq.add(o);
        });
      }
      propMeshes(spc, sq);
      scene.add(sq);
    }


    var rider = bmxRider(opts.outfit), runner = rider.group;
    runner.scale.setScalar(1.25);
    var auraM = basic('#ff4fa3', {transparent:true, opacity:0.55, side:THREE.DoubleSide}); extraMats.push(auraM);
    var aura = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 6, 40), auraM); aura.rotation.x = Math.PI/2; aura.position.y = 0.9; aura.visible = false; runner.add(aura);
    var blobM = basic('#000000', {transparent:true, opacity:0.28}); blobM.depthWrite = false; extraMats.push(blobM);
    var blob = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), blobM); blob.rotation.x = -Math.PI/2; scene.add(blob);
    scene.add(runner);
    var ride = {wheel:0, crank:0, lastT:null, pitch:0, tuck:0};





    var RD = PAINTED.rider, spr = null, sprG = null;
    if(RD && !RD.tex && !RD.bad) withPainted('rider', function(){}, function(){});
    if(RD && RD.tex){
      var ofit = opts.outfit || {}, rdMat = new THREE.MeshBasicMaterial({map:RD.tex, vertexColors:true, transparent:true, alphaTest:0.03,
          depthWrite:true, side:THREE.DoubleSide, color:new THREE.Color(Math.min(1, MT[0] + 0.05), Math.min(1, MT[1] + 0.05), Math.min(1, MT[2] + 0.05))});
      extraMats.push(rdMat);
      var c3 = function(h){ var c = col(h); return [c.r, c.g, c.b]; };
      var poseGeo = function(name, capHex){
        var F = RD.info[name], r = F.r, sc = F.sc || (name === 'duck' ? 0.76 : 1), hm = r[3]/RD.pxm*sc, wm = r[2]/RD.pxm*sc, x0 = -F.ax*wm;
        var P = [], U = [], Cc = [], tints = [[1, 1, 1], c3(capHex), c3(ofit.shirt || '#1fb5a8'), c3(ofit.frame || '#e8413c')];
        tints.forEach(function(t, li){
          var y0p = r[1] + li*RD.row, U0 = r[0]/RD.W, U1 = (r[0] + r[2])/RD.W, Vt = 1 - y0p/RD.H, Vb = 1 - (y0p + r[3])/RD.H;
          [[x0, 0, U0, Vb], [x0 + wm, 0, U1, Vb], [x0 + wm, hm, U1, Vt], [x0, 0, U0, Vb], [x0 + wm, hm, U1, Vt], [x0, hm, U0, Vt]].forEach(function(v){
            P.push(v[0], v[1], 0); U.push(v[2], v[3]); Cc.push(t[0], t[1], t[2]);
          });
        });
        var gg = new THREE.BufferGeometry();
        gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
        gg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); gg.computeBoundingSphere(); gg.computeBoundingBox(); gg.userData.fused = true;
        return gg;
      };
      sprG = {n:{}, s:{}};
      Object.keys(RD.info).forEach(function(nm){ sprG.n[nm] = poseGeo(nm, ofit.helmet || '#ff6b1a'); sprG.s[nm] = poseGeo(nm, '#ffd21f'); });
      runner.children.forEach(function(ch){ if(ch !== aura) ch.visible = false; });
      runner.scale.setScalar(1); aura.scale.setScalar(1.25); aura.position.y = 1.12;
      spr = new THREE.Mesh(sprG.n.p0, rdMat); spr.renderOrder = 2; spr.castShadow = false; runner.add(spr);
    }
    var sprTilt = new THREE.Quaternion(), sprAx = {x:new THREE.Vector3(1, 0, 0), y:new THREE.Vector3(0, 1, 0), z:new THREE.Vector3(0, 0, 1)};

    function sprFace(rz, ry, rx){
      spr.quaternion.copy(cam.quaternion);
      if(rz) spr.quaternion.multiply(sprTilt.setFromAxisAngle(sprAx.z, rz));
      if(ry) spr.quaternion.multiply(sprTilt.setFromAxisAngle(sprAx.y, ry));
      if(rx) spr.quaternion.multiply(sprTilt.setFromAxisAngle(sprAx.x, rx));
    }

    var crashSt = null, dizzy = [], starShape = new THREE.Shape();
    for(var si = 0; si < 10; si++){
      var ra = si % 2 ? 0.055 : 0.13, an = si*Math.PI/5 - Math.PI/2;
      if(si) starShape.lineTo(Math.cos(an)*ra, Math.sin(an)*ra); else starShape.moveTo(Math.cos(an)*ra, Math.sin(an)*ra);
    }
    var starG = new THREE.ExtrudeGeometry(starShape, {depth:0.035, bevelEnabled:false}), starM = basic('#ffd21f'); extraMats.push(starM);
    for(si = 0; si < 3; si++){ var stm = new THREE.Mesh(starG, starM); stm.visible = false; scene.add(stm); dizzy.push(stm); }
    var LIE = -0.6, BREST = 0.34, headV = new THREE.Vector3();
    function smooth(k){ k = Math.max(0, Math.min(1, k)); return k*k*(3 - 2*k); }


    var signTex = boardTex(opts.signWord || 'DÉTOUR', false), bannerTex = boardTex(opts.signWord || 'DÉTOUR', true);
    texs.push(signTex, bannerTex);
    var signM = texMat(signTex, {rough:0.55}), bannerM = texMat(bannerTex, {rough:0.55}); extraMats.push(signM, bannerM);
    var steel = lam('#8b97a6'), dark = lam('#2f3a47'), orange = lam('#ff6b1a'), white = lam('#f4f6f8');
    function barrier(){
      var g = new THREE.Group(), w = 1.75, i;
      for(i = 0; i < 6; i++) g.add(box(w/6, 0.3, 0.08, i % 2 ? white : orange, -w/2 + (i + 0.5)*w/6, 0.78, 0));
      [-0.68, 0.68].forEach(function(x){
        var a = box(0.08, 0.95, 0.08, dark, x, 0.46, 0.14); a.rotation.x = 0.3; g.add(a);
        var b = box(0.08, 0.95, 0.08, dark, x, 0.46, -0.14); b.rotation.x = -0.3; g.add(b);
      });
      g.add(ball(0.08, 1, lam('#ffb020', '#ff9000'), 0.7, 1.0, 0));
      return fuse(g);
    }



    var OB = PAINTED.obst, obMat = null, obDepth = null, obGeo = {};
    if(!OB.tex && !OB.bad) withPainted('obst', function(){}, function(){});
    if(OB.tex){
      obMat = new THREE.MeshBasicMaterial({map:OB.tex, transparent:true, alphaTest:0.1, side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
      obDepth = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:OB.tex, alphaTest:0.5});
      extraMats.push(obMat, obDepth);
    }
    var OBK = {barrier:[0, 1.08, 1], cones:[1, 0.86, 1], snowbank:[2, 0.92, 1], wall:[3, 0, 3]};
    function paintedOb(kind){

      var K = OBK[kind], F = OB.info[K[0]], n = K[2], w = n > 1 ? RUN.road*2/n*1.03 : Math.min(K[1]/F.ar, RUN.lane*1.02), h = w*F.ar, g = new THREE.Group(), i;
      var geo = obGeo[kind];
      if(!geo){
        geo = obGeo[kind] = new THREE.PlaneGeometry(w, h); geo.translate(0, h/2, 0); geo.userData.fused = true;
        var uv = geo.attributes.uv, r = F.r, U0 = r[0]/OB.W, U1 = (r[0] + r[2])/OB.W, Vt = 1 - r[1]/OB.H, Vb = 1 - (r[1] + r[3])/OB.H;
        uv.setXY(0, U0, Vt); uv.setXY(1, U1, Vt); uv.setXY(2, U0, Vb); uv.setXY(3, U1, Vb); uv.needsUpdate = true;
      }
      for(i = 0; i < n; i++){
        var card = new THREE.Mesh(geo, obMat); card.position.set((i - (n - 1)/2)*w*0.955, 0, i % 2 ? -0.02 : 0);
        card.castShadow = true; card.receiveShadow = false; card.customDepthMaterial = obDepth; g.add(card);
      }
      var sh = new THREE.Mesh(CUT_BLOB_G || (cutBlob(), CUT_BLOB_G), cutBlob());
      sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.03, 0.1); sh.scale.set(w*n*0.95, 0.9, 1); sh.renderOrder = 1; g.add(sh);
      return g;
    }






    var CR = PAINTED.cars, crGeo = {}, crMats = {};
    if(CR && !CR.tex && !CR.bad) withPainted('cars', function(){}, function(){});
    var crOn = !!(CR && CR.tex);
    var tyreG = null, hubG = null, tyreM = null, hubM = null; var CR_OUT = null, CR_BUS = null, CR_BUS2 = null;
    function carGeo(kind){
      if(crGeo[kind]) return crGeo[kind];
      var D = CR.info[kind], pts = D.pts, n = pts.length/2, L = D.L, W = D.W, k = CR.pxm, i;
      var shape = new THREE.Shape(), sAt = {};
      for(i = 0; i < n; i++){ if(i) shape.lineTo(pts[2*i], pts[2*i + 1]); else shape.moveTo(pts[0], pts[1]); sAt[pts[2*i].toFixed(3) + ',' + pts[2*i + 1].toFixed(3)] = D.s[i]; }
      var sd = D.side, wl = D.wall, hS = sd[3], hW = wl[3];
      function sideUV(x, y){ return new THREE.Vector2((sd[0] + x*k)/CR.W, 1 - (sd[1] + (hS - 4) - y*k)/CR.H); }
      function sOf(x, y){
        var q = sAt[x.toFixed(3) + ',' + y.toFixed(3)];
        if(q != null) return q;
        var best = 0, bd = 1e9;
        for(var j = 0; j < n; j++){ var dd = (pts[2*j] - x)*(pts[2*j] - x) + (pts[2*j + 1] - y)*(pts[2*j + 1] - y); if(dd < bd){ bd = dd; best = D.s[j]; } }
        return best;
      }
      var gen = {
        generateTopUV:function(g, v, a, b, c){ return [sideUV(v[a*3], v[a*3 + 1]), sideUV(v[b*3], v[b*3 + 1]), sideUV(v[c*3], v[c*3 + 1])]; },
        generateSideWallUV:function(g, v, a, b, c, d){
          var sa = sOf(v[a*3], v[a*3 + 1]), sb = sOf(v[b*3], v[b*3 + 1]);
          if(sa < sb - D.P/2) sa += D.P; else if(sb < sa - D.P/2) sb += D.P;
          function uv(sv, z){ return new THREE.Vector2((wl[0] + sv*k)/CR.W, 1 - (wl[1] + Math.max(0, Math.min(1, (z + bv)/W))*hW)/CR.H); }
          return [uv(sa, v[a*3 + 2]), uv(sb, v[b*3 + 2]), uv(sb, v[c*3 + 2]), uv(sa, v[d*3 + 2])];
        }
      };
      var bv = kind === 'car' ? 0.07 : 0.09;
      var geo = new THREE.ExtrudeGeometry(shape, {depth:W - 2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv*0.8, bevelOffset:-bv*0.8, bevelSegments:3, steps:1, UVGenerator:gen});
      geo.translate(-L/2, 0, -W/2 + bv); geo.computeVertexNormals(); geo.userData.keep = true;
      crGeo[kind] = geo; texs.push({dispose:function(){ geo.dispose(); }});
      return geo;
    }
    function carMat(hex){
      if(crMats[hex]) return crMats[hex];
      var tc = col(hex), m = new THREE.MeshLambertMaterial({map:CR.tex, color:0xffffff});
      m.onBeforeCompile = function(sh){
        sh.uniforms.uTint = {value:tc};
        sh.fragmentShader = 'uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>',
          'vec4 texelColor = texture2D( map, vUv ); float paintMask = texture2D( map, vUv - vec2( 0.0, 0.5 ) ).r;\n' +
          'texelColor = mapTexelToLinear( texelColor ); diffuseColor.rgb *= texelColor.rgb * mix( vec3( 1.0 ), uTint, paintMask );');
      };
      extraMats.push(m); crMats[hex] = m;
      return m;
    }
    var CARK = {car:1, van:1, truck:1, bus:1};
    function drawnVeh(kind, colr){
      var D = CR.info[kind], g = new THREE.Group(), r = D.r;
      if(!tyreG){
        tyreG = new THREE.CylinderGeometry(1, 1, 1, 18); tyreG.rotateX(Math.PI/2); tyreG.userData.keep = true;
        hubG = new THREE.CylinderGeometry(1, 1, 1, 14); hubG.rotateX(Math.PI/2); hubG.userData.keep = true;
        texs.push({dispose:function(){ tyreG.dispose(); hubG.dispose(); }});
        tyreM = lam('#2c3038'); hubM = lam('#cfd6de');
      }
      var body = new THREE.Mesh(carGeo(kind), carMat(colr.c)); body.castShadow = true; body.receiveShadow = false; g.add(body);
      if(RL_LEN[kind]) g.scale.x = RL_LEN[kind]/D.L;

      if(!CR_OUT){ CR_OUT = new THREE.MeshBasicMaterial({color:0x3a2418, side:THREE.BackSide}); extraMats.push(CR_OUT); }

      var BB = PAINTED.busback;
      if(kind === 'bus' && BB && BB.tex){
        if(!CR_BUS){
          CR_BUS = new THREE.MeshBasicMaterial({map:BB.tex, vertexColors:true, alphaTest:0.4, side:THREE.FrontSide, color:new THREE.Color(MT[0], MT[1], MT[2])});

          CR_BUS2 = CR_BUS.clone(); CR_BUS2.polygonOffset = true; CR_BUS2.polygonOffsetFactor = -2; CR_BUS2.polygonOffsetUnits = -4;
          extraMats.push(CR_BUS, CR_BUS2);
        }
        var bwid = D.W/(BB.body[1] - BB.body[0]), bhgt = D.Hm*1.05, r0 = BB.r, tc = col(colr.c), bP = [], bU = [], bC = [];
        [0, BB.dx].forEach(function(dx, layer){
          var U0 = (r0[0] + dx)/BB.W, U1 = (r0[0] + dx + r0[2])/BB.W, Vt = 1 - r0[1]/BB.H, Vb = 1 - (r0[1] + r0[3])/BB.H;
          var x = -D.L/2 - (0.07 + layer*0.01)*D.L/(RL_LEN[kind] || D.L), c = layer ? [1, 1, 1] : [tc.r, tc.g, tc.b];

          var q = [[x, 0, -bwid/2, U0, Vb], [x, 0, bwid/2, U1, Vb], [x, bhgt, bwid/2, U1, Vt], [x, bhgt, -bwid/2, U0, Vt]];
          [q[0], q[1], q[2], q[0], q[2], q[3]].forEach(function(v){ bP.push(v[0], v[1], v[2]); bU.push(v[3], v[4]); bC.push(c[0], c[1], c[2]); });
        });
        var bg2 = new THREE.BufferGeometry();
        bg2.setAttribute('position', new THREE.Float32BufferAttribute(bP, 3)); bg2.setAttribute('uv', new THREE.Float32BufferAttribute(bU, 2));
        bg2.setAttribute('color', new THREE.Float32BufferAttribute(bC, 3)); bg2.computeBoundingSphere(); bg2.userData.fused = true;
        bg2.addGroup(0, 6, 0); bg2.addGroup(6, 6, 1);
        var bm2 = new THREE.Mesh(bg2, [CR_BUS, CR_BUS2]); bm2.castShadow = false;
        g.add(bm2);
      }
      var wg = new THREE.Group();
      D.wheels.forEach(function(wx){
        [-1, 1].forEach(function(sd){
          var t = new THREE.Mesh(tyreG, tyreM); t.scale.set(r, r, 0.34); t.position.set(wx - D.L/2, r, sd*(D.W/2 - 0.2)); wg.add(t);
          var hb = new THREE.Mesh(hubG, hubM); hb.scale.set(r*0.5, r*0.5, 0.36); hb.position.copy(t.position); hb.position.z += sd*0.01; wg.add(hb);
        });
      });
      var wm = colorMerge(wg, vmat); wm.traverse(function(o){ if(o.isMesh){ o.castShadow = true; o.receiveShadow = false; } }); g.add(wm);
      return g;
    }



    if(SG && !SG.tex && !SG.bad) withPainted('signs', function(){}, function(){});
    function letteredSign(name, reps){
      var F = SG.info[name], r = F.r, bd = F.board, word = opts.signWord || 'DÉTOUR';
      var tx = canvasTex(r[2], r[3], function(c, w, h){
        c.drawImage(SG.tex.image, r[0], r[1], r[2], r[3], 0, 0, w, h);
        if(F.boards){
          c.fillStyle = '#3a2418';
          F.boards.forEach(function(b){
            var cx = (b[0] + b[2])/2, cy = (b[1] + b[3])/2, s = Math.min(b[2] - b[0], b[3] - b[1])*0.3;
            [-0.42, 0.38].forEach(function(dy){
              var y = cy + dy*s*1.25;
              c.beginPath(); c.moveTo(cx - s, y - s*0.5); c.lineTo(cx, y + s*0.38); c.lineTo(cx + s, y - s*0.5);
              c.lineTo(cx + s, y - s*0.08); c.lineTo(cx, y + s*0.8); c.lineTo(cx - s, y - s*0.08); c.closePath(); c.fill();
            });
          });
          return;
        }
        var bw = bd[2] - bd[0], bh = bd[3] - bd[1], fs = bh*0.5;
        c.fillStyle = '#3a2418'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for(var i = 0; i < reps; i++){
          var cx = bd[0] + bw*(i + 0.5)/reps, cy = bd[1] + bh/2, room = bw/reps*0.84;
          c.font = '700 ' + fs + 'px "Fredoka", "Poppins Text", Arial, sans-serif';
          var tw = c.measureText(word).width, aw = fs*0.5, k = Math.min(1, room/(tw + aw*1.4));
          c.save(); c.translate(cx, cy + fs*0.04); c.scale(k, k);
          c.fillText(word, -aw*0.7, 0);
          var ax = tw/2 - aw*0.7 + aw*0.35;
          c.beginPath(); c.moveTo(ax, -fs*0.36); c.lineTo(ax + aw, 0); c.lineTo(ax, fs*0.36); c.lineTo(ax + aw*0.36, 0); c.closePath(); c.fill();
          c.restore();
        }
      });
      texs.push(tx);
      var m = new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:0.3, side:THREE.DoubleSide, color:new THREE.Color(MT[0], MT[1], MT[2])});
      var dm = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:tx, alphaTest:0.5});
      extraMats.push(m, dm);
      return {m:m, d:dm, ar:r[3]/r[2]};
    }
    if(SG && SG.tex){ try { sgM.sign = letteredSign('sign', 1); sgM.banner = letteredSign('banner', 2); } catch(e){ sgM = {}; } }
    function paintedSign(kind){
      var S2 = sgM[kind], w = SG.info[kind].w || (kind === 'sign' ? 2.2 : 847/759*RUN.road*2), h = w*S2.ar, g = new THREE.Group();
      var geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h/2, 0); geo.userData.fused = true;
      var card = new THREE.Mesh(geo, S2.m); card.castShadow = true; card.customDepthMaterial = S2.d; g.add(card);
      return g;
    }


    var KNV = {car:['sedan', 'taxi', 'suv', 'hatchback', 'sports', 'police', 'luxury', 'sedan', 'suv', 'hatchback'],
               van:['van', 'van', 'ambulance', 'delivery'], truck:['garbage', 'delivery', 'firetruck', 'garbage'],
               plow:['loader']};
    var KNW = {car:2.0, van:2.05, truck:2.2, plow:2.3};
    function kenneyVeh(kind, hue){
      var KN = window.Kenney; if(!KN || !KN.isReady() || !KNV[kind]) return null;
      var list = KNV[kind], nm = list[hue % list.length];
      if(!KN.has(nm)) nm = list.filter(function(q){ return KN.has(q); })[0];
      if(!nm) return null;
      var v = KN.vehicle(nm, RL_LEN[kind] || 4.3, KNW[kind], hue); if(!v) return null;
      return v;
    }
    function build(kind, hue){
      var kv = kenneyVeh(kind, hue);
      if(kv){ kv.userData.kind = kind; kv.visible = false; scene.add(kv); return kv; }
      if(sgM[kind]){ var sgg = paintedSign(kind); sgg.userData.kind = kind; sgg.visible = false; scene.add(sgg); return sgg; }
      if(crOn && CARK[kind]){
        if(kind === 'bus' && (hue % C.COLORS.length === 1 || hue % C.COLORS.length === 8)) hue++;
        var vg = drawnVeh(kind, C.COLORS[hue % C.COLORS.length]); vg.userData.kind = kind; vg.visible = false; scene.add(vg); return vg;
      }
      if(obMat && OBK[kind]){
        var pg = paintedOb(kind); pg.userData.kind = kind; pg.visible = false; scene.add(pg); return pg;
      }
      if(kind === 'bus' && (hue % C.COLORS.length === 1 || hue % C.COLORS.length === 8)) hue++;
      var g, i, colr = C.COLORS[hue % C.COLORS.length];
      if(kind === 'barrier') g = barrier();
      else if(kind === 'wall'){ g = new THREE.Group(); [-2, 0, 2].forEach(function(x){ var b = barrier(); b.position.x = x; g.add(b); }); }
      else if(kind === 'cones'){
        g = new THREE.Group();
        [[-0.6, 0.2], [0, -0.2], [0.6, 0.2]].forEach(function(p){ var k = cone(false); k.scale.setScalar(0.62); k.position.set(p[0], 0, p[1]); g.add(k); });
      } else if(kind === 'snowbank'){
        g = new THREE.Group(); var sw = flatMat('#f4f8fc');
        var b1 = ball(1, 1, sw, 0, 0, 0); b1.scale.set(1.0, 0.9, 0.8); g.add(b1);
        var b2 = ball(0.6, 1, flatMat('#e6eef7'), 0.5, 0, 0.3); b2.scale.set(1, 1.1, 1); g.add(b2);
      } else if(kind === 'sign' || kind === 'banner'){
        g = new THREE.Group();
        var half = kind === 'sign' ? 1.0 : RUN.road + 0.15, wide = half*2;

        [-1, 1].forEach(function(s){ g.add(cyl(0.06, 0.06, 2.7, 8, steel, s*half, 1.35, 0)); });
        g.add(box(wide + 0.12, 0.1, 0.1, steel, 0, 2.65, 0));
        var bd = new THREE.Mesh(new THREE.PlaneGeometry(wide - 0.3, 0.82), kind === 'sign' ? signM : bannerM);
        bd.position.set(0, 1.87, 0.06); g.add(bd);
        g.add(box(wide - 0.3, 0.84, 0.06, orange, 0, 1.87, 0));

        [-1, 1].forEach(function(s){ g.add(box(0.05, 0.42, 0.05, steel, s*(half - 0.35), 2.45, 0)); });
      } else {
        var L = RL_LEN[kind] || 4.3, W = kind === 'bus' ? 2.0 : 1.85, vk = fleetStyle(kind, hue);
        var vc = kind === 'plow' ? {c:'#f28a1e', d:'#a95a0c'} : colr;
        g = new THREE.Group(); var v = vehicle(vk, vc, L, W, true); g.add(v);
      }
      g = colorMerge(g, vmat);
      g.userData.kind = kind;
      g.traverse(function(m){ if(m.isMesh){ m.castShadow = true; m.receiveShadow = false; } });
      g.visible = false; scene.add(g);
      return g;
    }
    var RL_LEN = (window.RunLogic && window.RunLogic.LEN) || {};
    var pools = {}, live = {};
    function take(ob){
      var p = pools[ob.kind] || (pools[ob.kind] = []);
      var m = p.length ? p.pop() : build(ob.kind, ob.hue);
      m.visible = true; m.userData.ob = ob; live[ob.id] = m; return m;
    }
    function give(id){ var m = live[id]; delete live[id]; m.visible = false; (pools[m.userData.kind] = pools[m.userData.kind] || []).push(m); }

    var warm = {car:6, van:3, barrier:5, cones:3, sign:3, banner:2, wall:2, bus:2, truck:2};
    if(sn.id === 'winter'){ warm.snowbank = 4; warm.plow = 2; }
    Object.keys(warm).forEach(function(k){ for(var i = 0; i < warm[k]; i++){ var m = build(k, i*3 + 1); (pools[k] = pools[k] || []).push(m); } });


    var coinG = (function(){
      var parts = [new THREE.CylinderGeometry(0.34, 0.34, 0.09, 24)], tor = new THREE.TorusGeometry(0.27, 0.035, 6, 24);
      var t1g = tor.clone(); t1g.rotateX(Math.PI/2); t1g.translate(0, 0.045, 0); parts.push(t1g);
      var t2g = tor.clone(); t2g.rotateX(Math.PI/2); t2g.translate(0, -0.045, 0); parts.push(t2g);
      var P3 = [], N3 = [];
      parts.forEach(function(gg){ var ng = gg.index ? gg.toNonIndexed() : gg, pa = ng.attributes.position, na = ng.attributes.normal;
        for(var q = 0; q < pa.count; q++){ P3.push(pa.getX(q), pa.getY(q), pa.getZ(q)); N3.push(na.getX(q), na.getY(q), na.getZ(q)); } gg.dispose(); });
      tor.dispose();
      var cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3));
      cg.rotateX(Math.PI/2); return cg;
    })();
    var coinM0 = FX.pbr ? new THREE.MeshStandardMaterial({color:col('#ffd23a'), emissive:col('#a86a00'), metalness:0.55, roughness:0.2, envMapIntensity:1.7}) : null;
    if(coinM0) coinM0.userData = {rigid:1};
    var coinM = FX.pbr ? stylize(coinM0)
                       : new THREE.MeshLambertMaterial({color:'#ffc83a', emissive:'#6a4a00'});
    extraMats.push(coinM);
    var MAXC = 110, coins = new THREE.InstancedMesh(coinG, coinM, MAXC); coins.castShadow = true; coins.count = 0;
    coins.frustumCulled = false; scene.add(coins);
    var dummy = new THREE.Object3D();


    var hatM = lam('#ffd21f', '#3a2c00');
    function powerMesh(kind){
      var g = new THREE.Group();
      if(kind === 'hat'){
        var h1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 8, 0, Math.PI*2, 0, Math.PI/2), hatM); g.add(h1);
        g.add(cyl(0.5, 0.5, 0.05, 18, hatM, 0, 0.02, 0.05));
      } else {
        var redM = lam('#e8413c', '#5a0f0b');
        var u = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 18, Math.PI), redM); u.rotation.z = Math.PI; g.add(u);
        g.add(box(0.22, 0.2, 0.22, lam('#dfe6ee'), -0.32, 0.12, 0)); g.add(box(0.22, 0.2, 0.22, lam('#dfe6ee'), 0.32, 0.12, 0));
      }
      var halo = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 28), basic(kind === 'hat' ? '#ffe066' : '#ff7ab8', {transparent:true, opacity:0.75, side:THREE.DoubleSide}));
      halo.rotation.x = -Math.PI/2; halo.position.y = -0.95; g.add(halo); extraMats.push(halo.material);
      g.visible = false; scene.add(g); return g;
    }
    var pPool = {hat:[powerMesh('hat'), powerMesh('hat')], magnet:[powerMesh('magnet'), powerMesh('magnet')]}, pLive = {};


    var fov = 60, asp = G.W/G.H, tanH = Math.tan(fov*Math.PI/360)*asp;
    var BACK = Math.max(5.6, 3.7/tanH), HGT = 1.5 + BACK*0.42, LOOK = 12;
    var cam = new THREE.PerspectiveCamera(fov, asp, 0.4, 700);
    var v3 = new THREE.Vector3(), fovLast = null;
    function cdtF(time){ var dd = fovLast == null ? 0 : Math.max(0, Math.min(0.1, time - fovLast)); fovLast = time; return dd; }

    function sync(S, time, fx){
      fx = fx || {};
      var RLg = window.RunLogic, d = S.d, pz = -d, i;

      var sx = (fx.shake || 0)*(Math.sin(time*61)*0.18), sy = (fx.shake || 0)*(Math.cos(time*53)*0.14);

      var cdt = ride.camT == null ? 0 : Math.max(0, Math.min(0.1, time - ride.camT)); ride.camT = time;
      ride.cx = ride.cx == null ? S.x : ride.cx + (S.x - ride.cx)*Math.min(1, cdt*9);

      var fovT = fov + Math.max(0, Math.min(1, (S.v - 9)/7))*7 + (fx.boost || 0)*4;
      if(Math.abs(cam.fov - fovT) > 0.02){ cam.fov += (fovT - cam.fov)*Math.min(1, cdtF(time)*3); cam.updateProjectionMatrix(); }
      cam.position.set(ride.cx*0.55 + sx, HGT + Math.min(S.y, 2.4)*0.25 + sy - (fx.squash || 0)*0.07, pz + BACK);
      if(clouds){ clouds.position.set(cam.position.x*0.9, 0, pz + Math.sin(time*0.02)*20); }
      v3.set(ride.cx*0.3, 0.7 + Math.min(S.y, 2.4)*0.15, pz - LOOK);
      if(fx.crash && crashSt){
        var ck = smooth(fx.crash.u/1.4), lx = crashSt.x0 + crashSt.side*1.9;
        cam.position.lerp(headV.set(crashSt.x0*0.45 + crashSt.side*0.4 + sx, 3.7 + sy, pz + 5.8), ck);
        v3.lerp(headV.set(lx, 0.35, pz - 2.2), ck);
      }
      cam.lookAt(v3);
      cam.updateMatrixWorld();
      dome.position.set(cam.position.x, 0, cam.position.z);
      if(skyRun) skyRun.position.set(cam.position.x*0.9, 0, cam.position.z - SKYRUN_D);
      street.position.z = Math.floor(pz/PER)*PER;
      sun.position.set(S.x - 9, 20, pz + 8); sun.target.position.set(S.x, 0, pz - 5); sun.target.updateMatrixWorld();

      var camZ = cam.position.z;
      [-1, 1].forEach(function(side){
        var list = sides[side];
        while(list[0].position.z - list[0].userData.len > camZ + 4){
          var first = list.shift(), last = list[list.length - 1];
          first.position.z = last.position.z - last.userData.len;
          list.push(first);
        }
        for(i = 0; i < list.length; i++){
          var st = list[i];
          st.visible = -st.position.z < lmDist - PLAZA;
          var close = camZ - st.position.z < NEAR_D;
          st.userData.near.visible = close; st.userData.far.visible = !close;
        }
      });
      if(lmObj) lmObj.position.z = -Math.min(d + LM_AHEAD, lmDist);

      var dtv = ride.lastT == null ? 0 : Math.max(0, Math.min(0.1, time - ride.lastT)); ride.lastT = time;
      var dtw = dtv*(fx.timeK == null ? 1 : fx.timeK);
      var moving = !S.over && (S.d > 0.01);
      if(!S.over) ride.wheel += S.v*dtw/0.26;
      if(moving && S.y === 0 && !(S.slideT > 0) && S.finishT < 0) ride.crank += S.v*dtw/0.26/2.2;

      var pt = S.y > 0 ? (S.vy > 0 ? 0.3*Math.min(1, S.vy/9.5) : -0.1*Math.min(1, -S.vy/9.5)) : 0;
      ride.pitch += (pt - ride.pitch)*(1 - Math.exp(-dtw*16));
      ride.tuck += ((S.y > 0 ? Math.min(1, S.y/0.7) : 0) - ride.tuck)*(1 - Math.exp(-dtw*14));

      var vx = dtv > 0 && ride.px != null ? (S.x - ride.px)/dtv : 0; ride.px = S.x;
      ride.lean = (ride.lean || 0) + (Math.max(-0.5, Math.min(0.5, vx*0.045)) - (ride.lean || 0))*Math.min(1, dtw*12);
      var steer = ride.lean;
      var sk = 0;
      if(S.slideT > 0){ var gone = 0.8 - S.slideT; sk = Math.max(0, Math.min(1, gone/0.12, S.slideT/0.16)); }
      var tr = fx.trick || null, sq = fx.squash || 0, wb = fx.wobble || 0, cr = fx.crash;
      if(cr){
        if(!crashSt){
          crashSt = {x0:S.x, y0:S.y, z0:pz, side:cr.side};
          runner.position.set(S.x, S.y, pz);
          if(!spr){ var bk = rider.dropBike(scene); crashSt.bike = bk; crashSt.bp = bk.position.clone(); crashSt.br = bk.rotation.clone(); }
        }
        var cu = cr.u, side = crashSt.side, k = Math.min(1, cu/0.75), ke = 1 - (1 - k)*(1 - k), gone = Math.max(0, cu - 0.75);
        var slide = 1 - Math.exp(-gone*4), bounce = gone > 0 && gone < 0.32 ? Math.sin(gone/0.32*Math.PI)*0.2 : 0;
        if(!spr) rider.pose({wheel:ride.wheel, crank:ride.crank, still:true, crash:{u:cu, side:side}});
        runner.position.set(crashSt.x0 + side*(1.45*ke + 0.4*slide),
                            crashSt.y0*(1 - k) + LIE*k + 1.45*Math.sin(Math.PI*k)*(1 - 0.25*k) + bounce,
                            crashSt.z0 - 1.2*ke - 0.3*slide);
        if(spr){

          runner.rotation.set(0, 0, 0);
          if(runner.position.y < 0) runner.position.y = 0;
          var lie = side*(-1.35*ke);
          spr.geometry = sprG.n.fall; sprFace(lie, 0, 0);
          headV.set(runner.position.x - Math.sin(lie)*1.5, runner.position.y + Math.max(0.35, Math.cos(lie)*1.5), runner.position.z);
        } else {
        runner.rotation.set(0, side*Math.PI/2*ke, 0);

        var b = crashSt.bike, kb = Math.min(1, cu/0.6), be = 1 - (1 - kb)*(1 - kb), bl = Math.max(0, cu - 0.6), bs = 1 - Math.exp(-bl*5);
        var bb = bl > 0 && bl < 0.25 ? Math.sin(bl/0.25*Math.PI)*0.14 : 0;

        b.position.set(crashSt.bp.x + side*(0.45*be + 0.2*bs), crashSt.bp.y*(1 - kb) + BREST*kb + 0.75*Math.sin(Math.PI*kb) + bb, crashSt.bp.z + 1.1*be + 0.3*bs);
        b.rotation.set(crashSt.br.x + Math.sin(Math.PI*Math.min(1, kb*1.3))*1.1, crashSt.br.y - side*0.7*be, crashSt.br.z - side*1.22*be);
        ride.wheel += dtv*24*Math.exp(-cu*0.9);
        rider.headPos(headV);
        }

        var dz = cu > 0.85;
        dizzy.forEach(function(st, j){
          st.visible = dz;
          if(!dz) return;
          var a = time*4.2 + j*Math.PI*2/3, pop = Math.min(1, (cu - 0.85)*5);
          st.position.set(headV.x + Math.cos(a)*0.38, headV.y + 0.42 + Math.sin(a*2)*0.05, headV.z + Math.sin(a)*0.38);
          st.scale.setScalar(pop); st.lookAt(cam.position); st.rotateZ(time*5 + j);
        });
      } else {
        if(spr){

          var still = !moving || S.finishT >= 0, tk = tr && S.y > 0 ? tr.kind : null, tu = tr ? tr.u : 0, nm = 'p0', rz = -steer*0.3 + wb*0.12, ry = 0, rx = 0;
          if(sk > 0.3) nm = 'duck';
          else if(S.y > 0.05){
            nm = 'jump';
            if(tk === '360') ry = Math.PI*2*tu;
            else if(tk === 'backflip') rx = -Math.PI*2*tu;
            else if(tk === 'tailwhip') rz += Math.sin(Math.PI*2*tu)*0.4;
            else if(tk === 'tabletop') rz += Math.sin(Math.PI*tu)*0.65;
            else if(tk === 'superman' && tu > 0.2 && tu < 0.8) nm = 'fall';
            else if(tk === 'nohands') rz += Math.sin(Math.PI*4*tu)*0.12;
          }
          else if(steer > 0.12) nm = 'lean_r';
          else if(steer < -0.12) nm = 'lean_l';
          else if(!still) nm = Math.floor(ride.crank/Math.PI) % 2 ? 'p1' : 'p0';
          spr.geometry = (S.shield ? sprG.s : sprG.n)[nm];
          runner.position.set(S.x, S.y - sq*0.05, pz); runner.rotation.set(0, 0, 0);
          spr.scale.set(1 + sq*0.08, 1 - sq*0.1, 1);
          sprFace(rz, ry, rx);
        } else {
        rider.pose({wheel:ride.wheel, crank:ride.crank, still:!moving || S.finishT >= 0, slide:sk, shield:!!S.shield,
                    trick:tr && S.y > 0 ? tr.kind : null, u:tr ? tr.u : 0, pitch:ride.pitch, tuck:ride.tuck, squash:sq, wobble:wb});
        runner.position.set(S.x, S.y - sq*0.05, pz);
        runner.rotation.set(0, -steer*0.25 + sk*0.35, -steer*0.55 - sk*0.42 + wb*0.1);
        }
      }
      runner.visible = !(S.inv > 0 && Math.floor(time*14) % 2 === 0 && !S.over);
      aura.visible = S.magnetT > 0; if(aura.visible){ aura.rotation.z = time*3; aura.scale.setScalar(1 + Math.sin(time*9)*0.06); }
      var sxz = 1;
      if(crashSt){ blob.position.set(runner.position.x, 0.14, runner.position.z); blob.scale.set(0.9, 1.1, 1); }
      else { blob.position.set(S.x, 0.14, pz); var bsc = Math.max(0.45, 1 - S.y*0.18); blob.scale.set(bsc*0.6, bsc*1.35, 1); }

      var seen = {};
      for(i = 0; i < S.T.obs.length; i++){
        var ob = S.T.obs[i], oz = RLg.obZ(ob, d, S.v);
        if(oz > d + 190 || oz + ob.len < d - 14) continue;
        seen[ob.id] = 1;
        var m = live[ob.id] || take(ob), x = ob.span ? 0 : (ob.lane - 1)*RUN.lane;
        var isCar = ob.need === 'block';
        m.position.set(x, 0, -(oz + (isCar ? ob.len/2 : ob.len/2)));
        m.rotation.set(0, isCar ? (ob.on ? -Math.PI/2 : Math.PI/2) : 0, 0);
        m.scale.setScalar(1);
        if(ob.hit && ob.hitAt != null){
          var k2 = Math.min(1, (time - ob.hitAt)/0.7), away = (x <= 0 ? -1 : 1);
          if(isCar){ m.position.x = x + away*k2*2.2; m.rotation.y += away*k2*0.7; }
          else { m.position.x = x + away*k2*3.5; m.position.y = Math.sin(k2*Math.PI)*2.2; m.rotation.z = away*k2*4; m.rotation.x = k2*2; if(k2 >= 1) m.visible = false; }
        } else m.visible = true;
      }
      for(var id in live) if(!seen[id]) give(id);

      var n = 0;
      for(i = 0; i < S.T.coins.length && n < MAXC; i++){
        var co = S.T.coins[i];
        if(co.got || co.z > d + 150 || co.z < d - 6) continue;
        dummy.position.set(co.x, co.y + 0.12 + Math.sin(time*4 + co.z)*0.06, -co.z);
        dummy.rotation.set(0, time*3.4 + co.z*0.4, 0); dummy.scale.setScalar(1);
        dummy.updateMatrix(); coins.setMatrixAt(n++, dummy.matrix);
      }
      coins.count = n; coins.instanceMatrix.needsUpdate = true;

      var pseen = {};
      S.T.powers.forEach(function(p){
        if(p.got || p.z > d + 150 || p.z < d - 6) return;
        pseen[p.id] = 1;
        var pm = pLive[p.id];
        if(!pm){ pm = (pPool[p.kind].pop()) || powerMesh(p.kind); pLive[p.id] = pm; pm.userData.kind = p.kind; }
        pm.visible = true; pm.position.set(p.x, 1.05 + Math.sin(time*3)*0.12, -p.z); pm.rotation.y = time*2;
      });
      for(var pid in pLive) if(!pseen[pid]){ var q2 = pLive[pid]; q2.visible = false; pPool[q2.userData.kind].push(q2); delete pLive[pid]; }
    }
    return {
      sync:sync, __scene:scene,

      __riderBox:function(){
        runner.updateMatrixWorld(true);
        var b = new THREE.Box3(), one = new THREE.Box3(), top = null;
        runner.traverse(function(o){
          if(!o.isMesh) return;
          for(var p = o; p; p = p.parent){ if(!p.visible) return; if(p === runner) break; }
          if(!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.union(one);
          if(one.max.y >= b.max.y) top = o.name || o.material && o.material.color && o.material.color.getHexString();
        });
        return {top:b.max.y, minX:b.min.x, maxX:b.max.x, what:top};
      },
      revive:function(){ rider.takeBike(); crashSt = null; dizzy.forEach(function(st){ st.visible = false; }); },
      project:function(x, y, z){
        v3.set(x, y, z).project(cam);
        return {x:(v3.x*0.5 + 0.5)*G.W, y:(-v3.y*0.5 + 0.5)*G.H, behind:v3.z > 1};
      },
      drawTo:function(c){ c.drawImage(render(scene, cam, px.w, px.h, true, {post:post}), 0, 0, G.W, G.H); },
      dispose:function(){
        post.dispose(); disposeScene(scene);
        texs.forEach(function(t){ t.dispose(); }); extraMats.forEach(function(m){ m.dispose(); });
        runGone = true; skyRunG.forEach(function(g){ g.dispose(); });
        coinG.dispose(); domeG.dispose(); domeM.dispose(); road.geometry.dispose(); starG.dispose(); if(cloudG) cloudG.dispose();
      }
    };
  }

  window.Kit3D = {
    setQuality:function(level, lock){ q.level = level; q.locked = !!lock; },
    locked:function(){ return q.locked; },
    frameCap:function(ms){ if(q.cap !== (ms || 0)){ q.cap = ms || 0; q.sum = 0; q.n = 0; q.skip = 6; } },
    configure:function(o){ if(shared) return false; if(o.gl1 != null) CFG.gl1 = !!o.gl1; if(o.aa != null) CFG.aa = !!o.aa; return true; },
    config:function(){ return {gl1:CFG.gl1, aa:CFG.aa}; },
    lost:function(){ return !!(shared && shared.lost); }, revive:revive,

    gpu:function(){
      try{
        if(!shared || !shared.renderer) return '';
        var gl = shared.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
        var name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        return String(name).slice(0, 60) + ', WebGL ' + (shared.renderer.capabilities.isWebGL2 ? 2 : 1);
      }catch(e){ return ''; }
    },
    quality:function(){ return q.level; },
    onQuality:function(fn){ q.onChange = fn; },
    renderInfo:function(){ var r = shared && shared.renderer; return r ? {calls:r.info.render.calls, tris:r.info.render.triangles, geos:r.info.memory.geometries, texs:r.info.memory.textures} : null; },
    available:available, preload:preloadPainted, whenPainted:function(name, ok){ if(PAINTED[name]) withPainted(name, ok, function(){}); }, vehicle:vehicle, cone:cone, house:house, tower:tower, STYLE:STYLE, lotView:lotView, trafficView:trafficView, homeView:homeView, fronts:function(){ var f = PAINTED.houses, sh = PAINTED.shops; return {ready:!!f.tex, bad:!!f.bad, shops:{ready:!!sh.tex, bad:!!sh.bad}, run:{ready:!!PAINTED.fronts.tex, bad:!!PAINTED.fronts.bad}, veh:{ready:!!PAINTED.veh.tex, bad:!!PAINTED.veh.bad}, bcone:{ready:!!PAINTED.bcone.tex, bad:!!PAINTED.bcone.bad}, obst:{ready:!!PAINTED.obst.tex, bad:!!PAINTED.obst.bad}, ride:['rows', 'props', 'cars', 'rider', 'signs'].filter(function(k){ return PAINTED[k] && PAINTED[k].tex; }), skyline:HOME_SKY.ready, folk:!!HOME_SKY.folk, walks:HOME_SKY.walks || 0}; }, findView:findView, runView:runView, bmxRider:bmxRider, riderPreview:riderPreview,
    bake:bake, sprite:sprite, drawSprite:drawSprite, setBudget:setBudget, KX:KX, KY:KY, ROOF:ROOF, ROOFBOX:ROOFBOX,
    landmark:landmark, landmarkSprite:landmarkSprite, addLandmark:addLandmark,
    setFX:setFX, fx:function(){ return FX.tier; }, fxVersion:function(){ return FX.version; }, fxDebug:FXDBG,
    texStat:function(){ return TEXSTAT; },
    programs:function(){ var r = shared.renderer; return r && r.info.programs ? r.info.programs.map(function(p){ return p.cacheKey; }) : []; },

    models:{vehicle:vehicle, cone:cone, house:house, shop:shop, tree:tree, pine:pine, lamp:lamp, bench:bench, hydrant:hydrant,
            streetSign:streetSign, person:person, cat:cat, bin:bin, mailbox:mailbox, door:door, flowers:flowers, dish:dish,
            metro:metro, mural:mural, block:block, tower:tower, landmark:landmark, STYLES:Object.keys(STYLE3)}
  };
})();
