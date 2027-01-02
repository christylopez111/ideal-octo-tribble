/* Kenney: the traffic cone and the BMX ride's cars, vans and trucks, from
   Kenney's free (CC0) Car Kit, loaded as glTF models. The bus puzzle keeps the
   player's painted vehicles, and the ride keeps our own city bus (the kit has
   none).

   Nothing here is required: if the model fails to load, ready() reports
   false and the game keeps its own drawn cone. Credit: cone and sounds by
   Kenney (www.kenney.nl). */
(function(){
  'use strict';
  var BASE = 'assets/';
  var models = {}, state = 'idle', waiters = [];

  function ready(cb){
    if(state === 'done') return cb(true);
    if(state === 'failed') return cb(false);
    waiters.push(cb);
    if(state === 'loading') return;
    state = 'loading';
    if(!window.THREE || !THREE.GLTFLoader){ finish(false); return; }
    var loader = new THREE.GLTFLoader();
    function parse(){
      var pack = window.__KENNEY_GLB || {}, names = Object.keys(pack), left = names.length;
      if(!pack.cone) return finish(false);
      names.forEach(function(nm){
        function done(){ if(--left === 0) finish(!!models.cone); }
        try {
          var bin = atob(pack[nm]), bytes = new Uint8Array(bin.length);
          for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          loader.parse(bytes.buffer, BASE + 'cars/', function(g){ models[nm] = prepare(g.scene); done(); }, done);
        } catch(e){ done(); }
      });
    }

    if(window.__KENNEY_GLB) parse();
    else {
      var sc = document.createElement('script');
      sc.src = BASE + 'cars/models.js';
      sc.onload = parse;
      sc.onerror = function(){ finish(false); };
      document.head.appendChild(sc);
    }
  }
  function finish(ok){
    state = ok ? 'done' : 'failed';
    var w = waiters; waiters = [];
    w.forEach(function(cb){ cb(ok); });
  }
  function isReady(){ return state === 'done'; }


  function prepare(root){
    root.traverse(function(o){
      if(!o.isMesh) return;
      var m = o.material;
      if(m.map){ m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 4; }
      o.material = new THREE.MeshLambertMaterial({map:m.map || null, color:m.map ? 0xffffff : m.color});
      o.castShadow = true; o.receiveShadow = false;
    });
    return root;
  }
  function cone(size){


    var pbr = window.Kit3D && window.Kit3D.fx() !== 'off';
    models.cone.traverse(function(o){
      var mp = o.isMesh && o.material.map; if(!mp) return;
      var want = pbr ? THREE.sRGBEncoding : THREE.LinearEncoding;
      if(mp.encoding !== want){ mp.encoding = want; mp.needsUpdate = true; o.material.needsUpdate = true; }
    });
    var c = models.cone.clone(true), g = new THREE.Group();
    c.scale.setScalar(size/0.6); g.add(c);
    return g;
  }








  var PAL = null, VDATA = {}, VMATS = {}, GLOW = {value:0.25}, LIFT = {value:1};
  var PAIRS = [[1, 12], [1, 10], [1, 8], [1, 6], [1, 14], [3, 8], [0, 2], [3, 14], [3, 10], [3, 6]];
  var SAT = {}; PAIRS.concat([[3, 2], [3, 4], [3, 12], [0, 4]]).forEach(function(p){ SAT[p[0] + ',' + p[1]] = 1; });
  var KEEP = {taxi:1, police:1, ambulance:1, firetruck:1, garbage:1, loader:1}, WHITE = {police:1, ambulance:1};
  function palette(src){
    if(PAL) return PAL;
    var img = src && src.image; if(!img) return null;
    var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    var c = cv.getContext('2d'); c.drawImage(img, 0, 0);
    var d = c.getImageData(0, 0, cv.width, cv.height), px = d.data;
    for(var i = 0; i < px.length; i += 4){
      var r = px[i], g = px[i + 1], b = px[i + 2], l = (r + g + b)/3;
      r = l + (r - l)*0.9; g = l + (g - l)*0.9; b = l + (b - l)*0.9;
      px[i] = Math.min(255, r*0.86 + 34); px[i + 1] = Math.min(255, g*0.86 + 30); px[i + 2] = Math.min(255, b*0.86 + 27);
    }
    c.putImageData(d, 0, 0);


    var C16 = cv.width/16, H4 = cv.height/4, gg = c.createLinearGradient(0, 0, 0, H4);
    gg.addColorStop(0, '#a3c0e6'); gg.addColorStop(0.45, '#6f90c2'); gg.addColorStop(1, '#46659a');
    c.fillStyle = gg; c.fillRect(6*C16, 0, 2*C16, H4);
    PAL = new THREE.CanvasTexture(cv); PAL.flipY = false; PAL.anisotropy = 4;
    return PAL;
  }
  function vkey(x, y, z){ return Math.round(x*2000) + ',' + Math.round(y*2000) + ',' + Math.round(z*2000); }
  function prepVehicle(name){
    if(VDATA[name]) return VDATA[name];
    var root = models[name]; if(!root) return null;
    root.updateMatrixWorld(true);
    var P = [], U = [], bodyTri = [], tex = null;
    root.traverse(function(o){
      if(!o.isMesh) return;
      if(!tex && o.material && o.material.map) tex = o.material.map;
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      var pa = g.attributes.position.array, ua = g.attributes.uv ? g.attributes.uv.array : null, isBody = /body/.test(o.name + ' ' + (o.parent ? o.parent.name : ''));
      for(var i = 0; i < pa.length/3; i++){ P.push(pa[3*i], pa[3*i + 1], pa[3*i + 2]); U.push(ua ? ua[2*i] : 0, ua ? ua[2*i + 1] : 0); }
      for(var t = 0; t < pa.length/9; t++) bodyTri.push(isBody);
      g.dispose();
    });
    var n = P.length/3, nt = n/3, FN = new Float32Array(nt*3), FA = new Float32Array(nt), groups = {}, i, t;
    for(t = 0; t < nt; t++){
      var a = 9*t, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2];
      var cx = uy*vz - uz*vy, cy = uz*vx - ux*vz, cz = ux*vy - uy*vx, cl = Math.sqrt(cx*cx + cy*cy + cz*cz) || 1;
      FN[3*t] = cx/cl; FN[3*t + 1] = cy/cl; FN[3*t + 2] = cz/cl; FA[t] = cl/2;
      for(var k = 0; k < 3; k++){ var id = vkey(P[a + 3*k], P[a + 3*k + 1], P[a + 3*k + 2]); (groups[id] || (groups[id] = [])).push(t); }
    }
    var N = new Float32Array(n*3), S = new Float32Array(n*3), COS = Math.cos(48*Math.PI/180);
    for(i = 0; i < n; i++){
      var id2 = vkey(P[3*i], P[3*i + 1], P[3*i + 2]), own = Math.floor(i/3), lst = groups[id2], nx = 0, ny = 0, nz = 0, sx = 0, sy = 0, sz = 0;
      for(var j = 0; j < lst.length; j++){
        var f = lst[j], w = FA[f], fx = FN[3*f], fy = FN[3*f + 1], fz = FN[3*f + 2];
        sx += fx*w; sy += fy*w; sz += fz*w;
        if(fx*FN[3*own] + fy*FN[3*own + 1] + fz*FN[3*own + 2] > COS){ nx += fx*w; ny += fy*w; nz += fz*w; }
      }
      var nl = Math.sqrt(nx*nx + ny*ny + nz*nz) || 1, sl = Math.sqrt(sx*sx + sy*sy + sz*sz) || 1;
      N[3*i] = nx/nl; N[3*i + 1] = ny/nl; N[3*i + 2] = nz/nl; S[3*i] = sx/sl; S[3*i + 1] = sy/sl; S[3*i + 2] = sz/sl;
    }

    var area = {}, best = null, bestA = 0;
    for(t = 0; t < nt; t++){
      if(!bodyTri[t]) continue;
      var uu = (U[6*t] + U[6*t + 2] + U[6*t + 4])/3, vv = (U[6*t + 1] + U[6*t + 3] + U[6*t + 5])/3;
      var key = Math.floor(vv*4) + ',' + (Math.floor(uu*16) & ~1);
      if(SAT[key]){ area[key] = (area[key] || 0) + FA[t]; if(area[key] > bestA){ bestA = area[key]; best = key; } }
    }
    for(i = 0; i < n; i++){
      var bx = N[3*i]*0.72 + S[3*i]*0.28, by = N[3*i + 1]*0.72 + S[3*i + 1]*0.28, bz = N[3*i + 2]*0.72 + S[3*i + 2]*0.28, bl = Math.sqrt(bx*bx + by*by + bz*bz) || 1;
      N[3*i] = bx/bl; N[3*i + 1] = by/bl; N[3*i + 2] = bz/bl;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.computeBoundingBox();
    var bp = best ? best.split(',').map(Number) : null;
    return (VDATA[name] = {geo:geo, bb:geo.boundingBox, tex:tex, body:bp});
  }
  function vmat(name, D, hue){
    var pbr = window.Kit3D && window.Kit3D.fx() !== 'off', pal = palette(D.tex);
    var to = D.body && !KEEP[name] && hue != null ? PAIRS[((hue | 0) % PAIRS.length + PAIRS.length) % PAIRS.length] : null;
    if(to && D.body && to[0] === D.body[0] && to[1] === D.body[1]) to = null;
    var glass = !WHITE[name];
    var key = name + ':' + (to ? to.join('-') : '') + ':' + (glass ? 'g' : '') + ':' + (pbr ? 1 : 0);
    if(VMATS[key]) return VMATS[key];
    if(pal){ var want = pbr ? THREE.sRGBEncoding : THREE.LinearEncoding; if(pal.encoding !== want){ pal.encoding = want; pal.needsUpdate = true; } }
    var m = new THREE.MeshPhongMaterial({map:pal || D.tex, shininess:38, specular:0x2c2a28});
    var from = to ? new THREE.Vector4(D.body[1]/16, D.body[0]/4, (D.body[1] + 2)/16, (D.body[0] + 1)/4) : new THREE.Vector4(2, 2, 2, 2);
    var off = to ? new THREE.Vector2((to[1] - D.body[1])/16, (to[0] - D.body[0])/4) : new THREE.Vector2(0, 0);
    var gfrom = glass ? new THREE.Vector4(0, 3/4, 2/16, 1) : new THREE.Vector4(2, 2, 2, 2), goff = new THREE.Vector2(6/16, -3/4);
    var yr = new THREE.Vector2(D.bb.min.y, Math.max(D.bb.max.y, D.bb.min.y + 0.01));
    m.onBeforeCompile = function(sh){
      sh.uniforms.uFrom = {value:from}; sh.uniforms.uTo = {value:off}; sh.uniforms.uGFrom = {value:gfrom}; sh.uniforms.uGTo = {value:goff};
      sh.uniforms.uYR = {value:yr}; sh.uniforms.uGlow = GLOW; sh.uniforms.uLift = LIFT;
      sh.vertexShader = 'uniform vec2 uYR; varying float vKY;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvKY = clamp((position.y - uYR.x)/(uYR.y - uYR.x), 0.0, 1.0);');
      sh.fragmentShader = 'uniform vec4 uFrom; uniform vec2 uTo; uniform vec4 uGFrom; uniform vec2 uGTo; uniform float uGlow; uniform float uLift; varying float vKY;\n' + sh.fragmentShader
        .replace('#include <map_fragment>',
          'vec2 kuv = vUv; if(kuv.x >= uFrom.x && kuv.x < uFrom.z && kuv.y >= uFrom.y && kuv.y < uFrom.w) kuv += uTo;\n' +
          'else if(kuv.x >= uGFrom.x && kuv.x < uGFrom.z && kuv.y >= uGFrom.y && kuv.y < uGFrom.w) kuv += uGTo;\n' +
          'vec4 texelColor = texture2D( map, kuv ); texelColor = mapTexelToLinear( texelColor ); diffuseColor *= texelColor;\n' +

          'float kLamp = (vUv.y >= 0.75 && ((vUv.x >= 0.1875 && vUv.x < 0.25) || (vUv.x >= 0.3125 && vUv.x < 0.375) || (vUv.x >= 0.4375 && vUv.x < 0.5))) ? 1.0 : 0.0;')
        .replace('#include <specularmap_fragment>',
          '#include <specularmap_fragment>\nspecularStrength = smoothstep(0.1, 0.42, dot(texelColor.rgb, vec3(0.333)));')
        .replace('#include <envmap_fragment>',
          'outgoingLight *= mix(0.74, 1.0, smoothstep(0.0, 0.5, vKY))*uLift;\n' +
          'float kF = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);\n' +
          'outgoingLight += diffuseColor.rgb*pow(kF, 2.6)*0.32;\n' +
          'outgoingLight = mix(outgoingLight, diffuseColor.rgb*1.35 + vec3(0.06), kLamp*uGlow);\n' +
          '#include <envmap_fragment>');
    };
    m.customProgramCacheKey = function(){ return 'kenney-clay'; };
    return (VMATS[key] = m);
  }



  function vehicle(name, len, wid, hue){
    var D = prepVehicle(name); if(!D) return null;
    var bb = D.bb, body = new THREE.Mesh(D.geo, vmat(name, D, hue));
    body.castShadow = true; body.receiveShadow = false;
    var c = new THREE.Group(), turn = new THREE.Group(), g = new THREE.Group();
    c.add(body);
    var L0 = bb.max.z - bb.min.z, W0 = bb.max.x - bb.min.x;
    c.position.set(-(bb.min.x + bb.max.x)/2, -bb.min.y, -(bb.min.z + bb.max.z)/2);
    turn.add(c); turn.rotation.y = Math.PI/2;
    var sw = wid/W0, sl = len/L0;
    turn.scale.set(sw, sw, sl);
    g.add(turn);
    return g;
  }
  function has(name){ return !!models[name]; }

  function setGlow(v, lift){ GLOW.value = v; LIFT.value = lift || 1; }
  window.Kenney = {ready:ready, isReady:isReady, cone:cone, vehicle:vehicle, has:has, setGlow:setGlow};
})();
