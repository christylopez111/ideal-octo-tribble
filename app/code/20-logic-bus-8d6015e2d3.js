
window.DetourLogic = (function(){
  'use strict';
  const TYPES = { car:{L:2,cap:4}, van:{L:3,cap:6}, bus:{L:4,cap:10} };



  const DIRS = { U:{dx:0,dy:-1}, D:{dx:0,dy:1}, L:{dx:-1,dy:0}, R:{dx:1,dy:0} };
  const OPP = { U:'D', D:'U', L:'R', R:'L' };
  const NCOL = 9;

  function mulberry32(a){ return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }


  function params(n){
    if(n < 1) return {n, hard:false, cols:5, rows:n < 0 ? 5 : 6, nColors:2, target:n < 0 ? 3 : 5, cones:0, zones:n < 0 ? 0 : 1, park:1, bays:4, dirW:n < 0 ? {U:1,L:0,R:0,D:0} : {U:.7,L:.15,R:.15,D:0}, typeW:{car:1,van:0,bus:0}};
    const hard = n>=5 && n%5===0;
    const cols = n<=2 ? 6 : n<=6 ? 7 : 8;
    const rows = n<=2 ? 7 : n<=6 ? 9 : n<=14 ? 10 : 11;
    const nColors = Math.min(3 + Math.floor((n-1)/2), 8);
    const target = n===1 ? 7 : n===2 ? 10 : Math.min(6 + n*4, 48);
    const cones = n<2 ? 0 : n<4 ? 1 : Math.min(1 + Math.floor((n-4)/3), 5);
    const zones = n<3 ? 0 : n<8 ? 1 : 2;
    let park = n<=2 ? 1 : n<=9 ? 2 : 3;
    if(hard) park = Math.min(park+1, 4);
    const dirW = n<=2 ? {U:.6,L:.15,R:.15,D:.1} : {U:.31,L:.23,R:.23,D:.23};
    const typeW = n<=2 ? {car:.55,van:.4,bus:.05} : n<=6 ? {car:.35,van:.35,bus:.3} : {car:.3,van:.3,bus:.4};
    return {n, hard, cols, rows, nColors, target, cones, zones, park, bays:4, dirW, typeW};
  }
  function pickW(w, rng){ const r=rng(); let acc=0; const ks=Object.keys(w); for(const k of ks){ acc+=w[k]; if(r<acc) return k; } return ks[ks.length-1]; }
  function shuffle(a, rng){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  function cellsOf(v){ const d=DIRS[v.dir]; const out=[]; for(let k=0;k<v.L;k++) out.push([v.hx-d.dx*k, v.hy-d.dy*k]); return out; }


  const CW = { U:'R', R:'D', D:'L', L:'U' };
  function firstBlock(v, occ, cols, rows, turns){
    let d=DIRS[v.dir], dir=v.dir, x=v.hx+d.dx, y=v.hy+d.dy, free=0, pre=-1, guard=0;
    while(x>=0 && y>=0 && x<cols && y<rows){ const o=occ[y*cols+x];
      if(guard++>400) return {x, y, o:-9, free, pre:pre<0?free:pre};
      if(o!==-1 && !(o===-4 && v.type==='bus')) return {x, y, o, free, pre:pre<0?free:pre};
      free++;
      if(turns && turns[y*cols+x]){ if(pre<0) pre=free; dir=CW[dir]; d=DIRS[dir]; }
      x+=d.dx; y+=d.dy; }
    return null;
  }

  function route(v, cols, rows, turns){
    let dir=v.dir, d=DIRS[dir], x=v.hx+d.dx, y=v.hy+d.dy, guard=0; const out=[];
    while(x>=0 && y>=0 && x<cols && y<rows && guard++<400){ if(turns && turns[y*cols+x]){ dir=CW[dir]; d=DIRS[dir]; out.push({x, y, dir}); } x+=d.dx; y+=d.dy; }
    return {turns:out, dir};
  }
  function turnMap(list, cols){ const m={}; (list||[]).forEach(c=>{ m[c.y*cols+c.x]=1; }); return m; }





  function neighbours(vs, i){ const mine=cellsOf(vs[i]), out=[];
    vs.forEach((w,j)=>{ if(j===i || w.gar) return; if(cellsOf(w).some(([x,y])=>mine.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)===1))) out.push(j); }); return out; }
  function garageCells(g){ const out=[]; for(let y=0;y<2;y++) for(let x=0;x<3;x++) out.push({x:g.x+x, y:g.y+y}); return out; }
  function solve(vs, cones, cols, rows, rng, zones, ex){
    const occ=new Int16Array(cols*rows).fill(-1);
    for(const c of cones) occ[c.y*cols+c.x]=-2;
    ex = ex || {};
    (ex.ice||[]).forEach(c=>{ occ[c.y*cols+c.x]=-4; }); (ex.bars||[]).forEach(c=>{ occ[c.y*cols+c.x]=-5; });
    const asleep=new Set(ex.sleep||[]), nb={}; asleep.forEach(i=>{ nb[i]=neighbours(vs, i); });
    const lock=ex.lock||null;
    const zs=(zones||[]).map(z=>({cells:z.cells, after:z.after, open:false}));


    (ex.gates||[]).forEach(gt=>{ zs.push({cells:[{x:gt.x, y:gt.y}], after:gt.k + (ex.park||1) - 1, open:false, real:1}); });
    if(ex.garage) garageCells(ex.garage).forEach(c=>{ occ[c.y*cols+c.x]=-7; });
    let real=0;
    const turns=turnMap(ex.turns, cols);
    zs.forEach(z=>z.cells.forEach(c=>{ occ[c.y*cols+c.x]=-3; }));
    vs.forEach((v,i)=>{ if(v.gar) return; for(const [x,y] of cellsOf(v)) occ[y*cols+x]=i; });
    const queued=v=>v.gar && vs.some((w,j)=>w.gar && w.gi<v.gi && remaining.has(j));
    const remaining=new Set(vs.map((_,i)=>i)); const order=[];
    while(remaining.size){
      zs.forEach(z=>{ if(!z.open && (z.real?real:order.length)>=z.after){ z.open=true; z.cells.forEach(c=>{ occ[c.y*cols+c.x]=-1; }); } });
      const free=[]; for(const i of remaining) if(!queued(vs[i]) && !firstBlock(vs[i],occ,cols,rows,turns) && !asleep.has(i) && !(lock && lock.car===i && remaining.has(lock.key)) && !(ex.meter||[]).some(m=>m.car===i && order.length<m.k)) free.push(i);
      if(!free.length) return null;
      const take = rng ? [free[Math.floor(rng()*free.length)]] : free;
      for(const i of take){ if(queued(vs[i])) continue; remaining.delete(i); order.push(i); if(vs[i].cap) real++; if(!vs[i].gar) for(const [x,y] of cellsOf(vs[i])) occ[y*cols+x]=-1;
        asleep.forEach(j=>{ if(nb[j].indexOf(i)>=0) asleep.delete(j); }); }
    }
    return order;
  }

  function buildQueue(vs, order, park, rng){
    const parked=[]; let idx=0; const q=[]; let last=null;
    while(idx<order.length || parked.length){
      while(parked.length<park && idx<order.length){ const v=vs[order[idx++]]; if(v.cap) parked.push({v, left:v.cap}); }
      if(!parked.length) break;
      const p = (last && parked.indexOf(last)>=0 && rng()<0.55) ? last : parked[Math.floor(rng()*parked.length)];
      const c = p.v.color;
      const target = parked.find(x=>x.v.color===c);
      target.left--; q.push(c); last=target;
      if(target.left===0){ parked.splice(parked.indexOf(target),1); last=null; }
    }
    return q;
  }
  function tryGen(P, rng){
    const {cols, rows}=P;
    const occ=new Int16Array(cols*rows).fill(-1);
    const cones=[]; let t=0;
    while(cones.length<P.cones && t++<400){
      const x=1+Math.floor(rng()*(cols-2)), y=1+Math.floor(rng()*(rows-2));
      if(occ[y*cols+x]!==-1) continue;
      if(cones.some(c=>Math.abs(c.x-x)+Math.abs(c.y-y)<3)) continue;
      occ[y*cols+x]=-2; cones.push({x,y});
    }
    const vs=[]; let att=0;
    while(vs.length<P.target && att<6000){
      att++;
      const type=pickW(P.typeW,rng); const L=TYPES[type].L;
      const d1=pickW(P.dirW,rng); const vertical = d1==='U' || d1==='D';
      const maxX = vertical ? cols-1 : cols-L, maxY = vertical ? rows-L : rows-1;
      if(maxX<0 || maxY<0) continue;
      const x0=Math.floor(rng()*(maxX+1)), y0=Math.floor(rng()*(maxY+1));
      let ok=true;
      for(let k=0;k<L;k++){ const x=vertical?x0:x0+k, y=vertical?y0+k:y0; if(occ[y*cols+x]!==-1){ ok=false; break; } }
      if(!ok) continue;
      for(const dir of [d1, OPP[d1]]){
        let hx, hy;
        if(dir==='U'){ hx=x0; hy=y0; } else if(dir==='D'){ hx=x0; hy=y0+L-1; } else if(dir==='L'){ hx=x0; hy=y0; } else { hx=x0+L-1; hy=y0; }
        const v={type, L, cap:TYPES[type].cap, dir, hx, hy};
        vs.push(v);
        if(solve(vs,cones,cols,rows,null)){ for(const [x,y] of cellsOf(v)) occ[y*cols+x]=vs.length-1; break; }
        vs.pop();
      }
    }
    if(vs.length<3) return null;
    const pal=shuffle([...Array(NCOL).keys()], rng).slice(0, Math.min(P.nColors, vs.length));
    shuffle(vs.map((_,i)=>i), rng).forEach((vi,j)=>{ vs[vi].color=pal[j%pal.length]; });
    const zones=placeZones(vs, cones, P, rng);
    const order=solve(vs,cones,cols,rows,rng,zones); if(!order) return null;
    const queue=buildQueue(vs,order,P.park,rng);
    return {cones, zones, vehicles:vs, order, queue};
  }



  function placeZones(vs, cones, P, rng){
    const {cols, rows}=P, zones=[];
    for(let z=0; z<P.zones; z++){
      for(let t=0; t<60; t++){
        const occ=new Int16Array(cols*rows).fill(-1);
        cones.forEach(c=>{ occ[c.y*cols+c.x]=-2; });
        zones.forEach(q=>q.cells.forEach(c=>{ occ[c.y*cols+c.x]=-3; }));
        vs.forEach((v,i)=>{ for(const [x,y] of cellsOf(v)) occ[y*cols+x]=i; });
        const v=vs[Math.floor(rng()*vs.length)], d=DIRS[v.dir], free=[];
        let x=v.hx+d.dx, y=v.hy+d.dy;
        while(x>=0 && y>=0 && x<cols && y<rows && occ[y*cols+x]===-1){ free.push({x,y}); x+=d.dx; y+=d.dy; }
        if(!free.length) continue;
        const at=Math.floor(rng()*free.length), cells=[free[at]];
        if(free[at+1] && rng()<0.6) cells.push(free[at+1]);
        const after=Math.min(2 + Math.floor(rng()*3), Math.max(2, Math.floor(vs.length*0.4)));
        const trial=zones.concat([{cells, after}]);
        if(solve(vs, cones, cols, rows, null, trial)){ zones.push({cells, after}); break; }
      }
    }
    return zones;
  }
  function generate(n){
    const P=params(n); let best=null;
    for(let a=0;a<12;a++){
      const g=tryGen(P, mulberry32(n*7919 + 1013 + a*104729 + ((typeof window !== 'undefined' && window.__salt) || 0)));
      if(!g) continue;
      if(!best || g.vehicles.length>best.vehicles.length) best=g;
      if(g.vehicles.length>=Math.ceil(P.target*0.8)) break;
    }
    best.P=P; return addPieces(best, n);
  }


  const BS_NEW={ice:1, sleep:6, lock:11, bars:13, turn:17, gate:20, hurry:22, tow:27, garage:36, snow:59, meter:82, rain:110};
  function addPieces(g, n){
    const P=g.P, {cols, rows}=P, vs=g.vehicles, R=mulberry32(n*2654435 + 77), r=[R(),R(),R(),R()], ex={ice:[], bars:[], sleep:[], lock:null};
    const ok=()=>!!solve(vs, g.cones, cols, rows, null, g.zones, ex);
    function emptyCells(){ const occ=new Int16Array(cols*rows).fill(-1); g.cones.forEach(c=>{ occ[c.y*cols+c.x]=-2; });
      (g.zones||[]).forEach(z=>z.cells.forEach(c=>{ occ[c.y*cols+c.x]=-3; })); ex.ice.concat(ex.bars).forEach(c=>{ occ[c.y*cols+c.x]=-4; });
      vs.forEach((v,i)=>{ for(const [x,y] of cellsOf(v)) occ[y*cols+x]=i; });
      const out=[]; for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) if(occ[y*cols+x]===-1) out.push({x,y}); return shuffle(out, R); }
    if(n===BS_NEW.ice || (n>BS_NEW.ice && (r[0]<0.5 || n<=BS_NEW.ice+4))){
      let want=n<40?2:3; for(const c of emptyCells()){ if(!want) break; ex.ice.push(c); if(ok()) want--; else ex.ice.pop(); } }
    if(n===BS_NEW.sleep || (n>BS_NEW.sleep && (r[1]<0.5 || n<=BS_NEW.sleep+4))){
      let want=n<40?1:2; for(const i of shuffle(vs.map((_,i)=>i), R)){ if(!want) break; if(!neighbours(vs,i).length) continue; ex.sleep.push(i); if(ok()) want--; else ex.sleep.pop(); } }
    if(n===BS_NEW.lock || (n>BS_NEW.lock && (r[2]<0.45 || n<=BS_NEW.lock+4))){
      const ids=shuffle(vs.map((_,i)=>i), R);
      for(let t=0;t<ids.length && !ex.lock;t++) for(let u=0;u<ids.length && !ex.lock;u++){ const a=ids[t], b=ids[u]; if(a===b || ex.sleep.indexOf(a)>=0) continue;
        ex.lock={car:a, key:b}; if(!ok()) ex.lock=null; } }
    if(n===BS_NEW.bars || (n>BS_NEW.bars && (r[3]<0.4 || n<=BS_NEW.bars+4))){
      let want=1; for(const c of emptyCells()){ if(!want) break; ex.bars.push(c); if(ok()) want--; else ex.bars.pop(); } }


    const R2=mulberry32(n*40503 + 5), q=[R2(),R2(),R2()];
    ex.turns=[]; ex.gates=[]; ex.hurry=null; ex.park=P.park;
    function ways(){ const occ=new Int16Array(cols*rows).fill(-1); g.cones.forEach(c=>{ occ[c.y*cols+c.x]=-2; });
      (g.zones||[]).forEach(z=>z.cells.forEach(c=>{ occ[c.y*cols+c.x]=-3; })); ex.ice.concat(ex.bars, ex.turns, ex.gates).forEach(c=>{ occ[c.y*cols+c.x]=-4; });
      vs.forEach((v,i)=>{ if(v.gar) return; for(const [x,y] of cellsOf(v)) occ[y*cols+x]=i; });


      const near=[], far=[], seen={}; vs.forEach(v=>{ const d=DIRS[v.dir]; let x=v.hx+d.dx, y=v.hy+d.dy, clear=true;
        while(x>=0 && y>=0 && x<cols && y<rows){ const o=occ[y*cols+x]; if(o===-2 || o===-4) break;
          if(o===-1){ if(!seen[y*cols+x]){ seen[y*cols+x]=1; (clear?near:far).push({x, y, vert:d.dx!==0}); } } else clear=false;
          x+=d.dx; y+=d.dy; } });
      return shuffle(near, R2).concat(shuffle(far, R2)); }
    const soon=k=>n>=BS_NEW[k] && n<BS_NEW[k]+6;
    if(soon('turn') || (n>BS_NEW.turn && q[0]<0.6)){
      let want=n<60?1:2; for(const c of ways()){ if(!want) break; ex.turns.push({x:c.x, y:c.y}); if(ok()) want--; else ex.turns.pop(); } }
    if(soon('gate') || (n>BS_NEW.gate && q[1]<0.5)){
      let k=n<50?1:2; if(k + P.park - 1 > Math.max(1, Math.floor(vs.length*0.5))) k=1;
      if(k + P.park - 1 <= Math.max(1, Math.floor(vs.length*0.6))) for(const c of ways()){ ex.gates.push({x:c.x, y:c.y, k, vert:c.vert}); if(ok()) break; ex.gates.pop(); } }

    const R3=mulberry32(n*69069 + 71), q3=[R3(),R3()], busy=i=>ex.sleep.indexOf(i)>=0 || (ex.lock && (ex.lock.car===i || ex.lock.key===i));
    if(soon('garage') || (n>BS_NEW.garage && q3[1]<0.45)){
      const taken={}, mark=c=>{ taken[c.y*cols+c.x]=1; }; g.cones.forEach(mark); (g.zones||[]).forEach(z=>z.cells.forEach(mark)); ex.ice.concat(ex.bars, ex.turns, ex.gates).forEach(mark);
      const spots=[]; for(let y=0;y<rows-3;y++) for(let x=0;x<=cols-3;x++) if(!garageCells({x,y}).some(c=>taken[c.y*cols+c.x]) && !taken[(y+2)*cols+x+1]) spots.push({x,y});
      for(const sp of shuffle(spots, R3)){
        const cs=garageCells(sp), ins=[]; vs.forEach((v,i)=>{ if(cellsOf(v).some(([x,y])=>cs.some(c=>c.x===x && c.y===y))) ins.push(i); });
        if(ins.length<2 || ins.length>3 || ins.some(busy)) continue;
        const keep=ins.map(i=>Object.assign({}, vs[i])); shuffle(ins, R3).forEach((i,k)=>{ const v=vs[i]; v.gar=1; v.gi=k; v.dir='D'; v.hx=sp.x+1; v.hy=sp.y+1; });
        ex.garage={x:sp.x, y:sp.y, n:ins.length}; if(ok()) break;
        ex.garage=null; ins.slice().sort((a,b)=>a-b).forEach((i,k)=>{ const v=vs[i]; delete v.gar; delete v.gi; Object.assign(v, keep[k]); });
      }
    }
    if(soon('tow') || (n>BS_NEW.tow && q3[0]<0.5)){
      let want=n<80?1:2; for(const i of shuffle(vs.map((_,i)=>i), R3)){ if(!want) break; const v=vs[i]; if(v.type!=='car' || v.gar || busy(i)) continue; v.type='tow'; v.cap=0; v.color=-1; ex.tow=(ex.tow||0)+1; want--; } }


    const R4=mulberry32(n*83492791 + 13), q4=[R4(),R4(),R4()]; ex.meter=[]; ex.snow=[]; ex.rain=0;
    if(soon('meter') || (n>BS_NEW.meter && q4[1]<0.5)){
      let want=n<BS_NEW.meter+8?1:2; for(const i of shuffle(vs.map((_,i)=>i), R4)){ if(!want) break; if(vs[i].gar || !vs[i].cap || busy(i)) continue;
        ex.meter.push({car:i, k:Math.min(2 + Math.floor(R4()*4), Math.max(2, Math.floor(vs.length*0.45)))}); if(ok()) want--; else ex.meter.pop(); } }
    if(soon('snow') || (n>BS_NEW.snow && q4[0]<0.5)){
      let want=n<BS_NEW.snow+8?2:3; for(const i of shuffle(vs.map((_,i)=>i), R4)){ if(!want) break; const v=vs[i]; if(v.gar || !v.cap || v.type==='bus' || busy(i) || ex.meter.some(m=>m.car===i) || !neighbours(vs,i).length) continue; ex.snow.push(i); want--; } }
    if(soon('rain') || (n>BS_NEW.rain && q4[2]<0.5)) ex.rain=1 + Math.floor(R4()*1e6);
    const wantHurry=soon('hurry') || (n>BS_NEW.hurry && q[2]<0.4);
    const old=ex.ice.length || ex.bars.length || ex.sleep.length || ex.lock;
    if(!old && !ex.turns.length && !ex.gates.length && !ex.garage && !ex.tow && !ex.meter.length && !ex.snow.length && !ex.rain && !wantHurry) return g;
    let order=g.order;
    if(old || ex.turns.length || ex.gates.length || ex.garage || ex.tow || ex.meter.length){
      order=solve(vs, g.cones, cols, rows, R, g.zones, ex); if(!order) return g;
      g.order=order; g.queue=buildQueue(vs, order, P.park, R); }
    if(wantHurry && order.length>=4){ const j=1 + Math.floor(R2()*Math.min(3, order.length - 2)); const hj=order.findIndex((i,k)=>k>=j && vs[i].cap && !vs[i].gar); if(hj>=0 && hj<j+4) ex.hurry={car:order[hj], by:hj + 2}; }
    g.ex=ex;
    return g;
  }
  return {TYPES, DIRS, params, generate, cellsOf, firstBlock, route, garageCells, solve, mulberry32, neighbours, BS_NEW};
})();
