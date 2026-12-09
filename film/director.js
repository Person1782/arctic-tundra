// One continuous shot. Positions are in landscape units; all curves are sampled by
// absolute film time so playback, reverse scrubbing, and poster renders agree.
import { drawCaribou } from './caribou.js';
import { drawEnvironment, drawForeground, prepareEnvironment, surfaceY } from './environment.js';

export const DURATION = 40;
const WIDTH = 1280;
const HEIGHT = 720;
const TAU = Math.PI * 2;
const motherScale = 1.06;
const calfScale = .72;
const bound = value => Math.max(0, Math.min(1, value));
const ease = (start, end, time) => {
  const u = bound((time - start) / (end - start));
  return u * u * (3 - 2 * u);
};

// Cubic Hermite interpolation, with zero tangent at holds and direction changes.
// The harmonic mean of neighboring slopes avoids overshooting a position cue.
function path(keys) {
  const slope = (left, right) => (right[1] - left[1]) / (right[0] - left[0]);
  const tangents = keys.map((key, i) => {
    if (i === 0 || i === keys.length - 1) return 0;
    const a = slope(keys[i-1], key), b = slope(key, keys[i+1]);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return time => {
    if (time <= keys[0][0]) return keys[0][1];
    let i = 1;
    while (i < keys.length && keys[i][0] < time) i++;
    if (i === keys.length) return keys[i - 1][1];
    const [t0, p0] = keys[i - 1], [t1, p1] = keys[i];
    const span = t1 - t0, u = (time - t0) / span;
    const u2 = u * u, u3 = u2 * u;
    return (2*u3 - 3*u2 + 1)*p0 + (u3 - 2*u2 + u)*span*tangents[i-1]
      + (-2*u3 + 3*u2)*p1 + (u3 - u2)*span*tangents[i];
  };
}

const motherX = path([[0,822],[1.1,822],[3.3,902],[6.2,1065],[9,1254],[12,1456],
  [16,1787],[19.5,2078],[22.5,2307],[25.1,2467],[26.0,2476],[40,2476]]);
const calfX = path([[0,602],[1.5,602],[3.3,670],[6.2,825],[9,974],[12,1114],[13.7,1190],
  [16,1318],[18.7,1410],[20,1433],[21.5,1433],[23,1441],[25.2,1441],[26,1456],
  [27.8,1515],[30.2,1691],[33,1960],[35.7,2178],[37.8,2233],[38.4,2238],[40,2238]]);

const wideCam = {
  x: path([[0,618],[2,632],[6.2,829],[9,1015],[12.8,1206],[15.7,1325],[18.5,1503],
    [20.8,1480],[23.1,1467],[25.4,1467],[28,1735],[30.5,1986],[33.1,2092],
    [36.1,2192],[40,2238]]),
  zoom: path([[0,1.33],[3.3,1.37],[8,1.26],[13.2,1.42],[16.5,1.28],[18.4,1.12],
    [22.2,1.68],[24.7,1.68],[27.2,1.46],[30.6,1.10],[34.4,1.32],[38.4,1.7],[40,1.7]]),
  floor: path([[0,553],[9,550],[13,573],[17,548],[20.5,534],[23.4,550],[26,548],[31,549],[38,561],[40,561]])
};
const tallCam = {
  x: path([[0,787],[1.5,789],[4,896],[7,1045],[10,1173],[12.5,1196],[14,1160],
    [16.3,1353],[18.5,1588],[20,1712],[22.2,1496],[25.5,1472],[27.5,1525],[30,1752],
    [32.4,2070],[35,2225],[37.8,2367],[40,2370]]),
  zoom: path([[0,1.11],[3,1.07],[8,.93],[12,1.15],[14,1.20],[16,.98],[19,.73],
    [20,.73],[23,1.46],[25.8,1.46],[28,1.28],[31,.94],[33,.79],[35.5,.98],[38.3,1.26],[40,1.26]]),
  floor: path([[0,516],[10,507],[14,537],[20,507],[23.4,525],[27,513],[33,499],[38,510],[40,510]])
};
const calfHead = path([[0,.08],[1,.02],[2.1,.08],[11.6,.11],[12.5,.0],[14.2,.01],[18,.07],[19.8,.04],
  [21,.20],[23.4,.94],[24.9,.97],[26.8,.22],[28.4,.12],[31,.03],[34,.06],[36.5,.02],[38.2,0],[40,0]]);
const motherHead = path([[0,.23],[1.5,.1],[4,.04],[12,.08],[17,.14],[21,.05],[26,.06],[33.5,.04],
  [36,.15],[37.8,.38],[39,.34],[40,.35]]);
const testHoof = path([[0,0],[22,0],[23.4,.83],[24.05,.68],[24.55,.96],[25.35,.83],[26.55,0],[40,0]]);
const waterDepth = x => ease(1440,1560,x) * (1 - ease(2070,2218,x));

function animalAt(t, calf) {
  const track = calf ? calfX : motherX;
  const scale = calf ? calfScale : motherScale;
  const x = track(t);
  // The mother turns while the camera is studying the calf at the near bank.
  const face = !calf && t >= 26.1 ? -1 : 1;
  const speed = (track(t + .025) - track(t - .025)) / .05;
  return {x, y: surfaceY(x), scale, calf, face, wet: waterDepth(x), stride: ease(0,17,Math.abs(speed)),
    phase: (x - track(0)) / (92 * scale) * TAU + (calf ? 1.1 : .35),
    lowerHead: (calf ? calfHead : motherHead)(t),
    breathe: t * (calf ? 2.15 : 1.63) + (calf ? 2.4 : 0), reach: calf ? testHoof(t) : 0};
}
function ellipse(ctx,x,y,rx,ry,fill) {
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();
}
function drawActor(ctx, a) {
  const wet = a.wet;
  ctx.save();
  ctx.globalAlpha = (1 - .75*wet) * .23;
  ellipse(ctx,a.x+6*a.scale,a.y-.5,89*a.scale,4.4*a.scale,'#474735');
  ctx.restore();
  const level = a.y - wet * (a.calf ? 10 : 13);
  if (wet > .01) {
    ctx.save();
    ctx.beginPath();ctx.rect(a.x-150*a.scale,level,320*a.scale,32*wet);ctx.clip();
    ctx.translate(0,level*2);ctx.scale(1,-1);
    ctx.globalAlpha=.115*wet;
    drawCaribou(ctx,a);ctx.restore();
  }
  ctx.save();
  if(wet>.01) {
    ctx.beginPath();ctx.rect(a.x-195*a.scale,a.y-300*a.scale,390*a.scale,300*a.scale+level-a.y);ctx.clip();
  }
  drawCaribou(ctx,a);
  ctx.restore();
}

// Build ripple events once from planted-hoof contacts. Their positions stay in
// the stream as the camera follows the calf downstream.
const impacts = [];
function contactEvents(calf) {
  const first = calf ? 25 : 11, end = calf ? 37 : 24;
  let last = Math.floor(animalAt(first,calf).phase / Math.PI);
  for(let t=first+.025;t<=end;t+=.025) {
    const a=animalAt(t,calf), half=Math.floor(a.phase/Math.PI);
    if(half===last) continue;
    last=half;
    const x=a.x+(half%2 ? 59 : -32)*a.scale;
    const depth=waterDepth(x);
    if(depth<.02) continue;
    impacts.push({t,x,y:surfaceY(x)-depth*(calf?10:13),size:(calf?.78:1)*(.7+.3*depth),seed:half});
  }
}
contactEvents(false);contactEvents(true);
impacts.push({t:24.36,x:calfX(24.36)+50,y:surfaceY(calfX(24.36))-.7,size:.65,seed:3});
function drawRipples(ctx,t) {
  ctx.save();
  for(const c of impacts) {
    const age=t-c.t;
    if(age<0 || age>1.45) continue;
    const u=age/1.45, fade=(1-u)**1.55;
    const radius=(2+27*Math.sqrt(u))*c.size;
    ctx.globalAlpha=.8*fade;ctx.strokeStyle='#eee1b8';ctx.lineWidth=.9;
    ctx.beginPath();ctx.ellipse(c.x+age*1.5,c.y,radius,radius*.15+.4,0,.14,Math.PI*1.07);ctx.stroke();
    ctx.globalAlpha=.56*fade;ctx.strokeStyle='#46645e';
    ctx.beginPath();ctx.ellipse(c.x+age*1.5,c.y+.8,radius*.94,radius*.14+.2,0,Math.PI*.94,Math.PI*1.95);ctx.stroke();
    if(age<.31) {
      const v=age/.31;ctx.globalAlpha=(1-v)*.74;
      for(let k=0;k<3;k++) {
        const direction=(k-1)*.8+Math.sin(c.seed*2+k)*.22;
        ellipse(ctx,c.x+direction*v*10,c.y-Math.sin(Math.PI*v)*(3.3+k*1.8)*c.size,1.2*(1-v)+.3,.7*(1-v)+.3,'#e4e3c5');
      }
    }
  }
  ctx.restore();
}

// A willow ptarmigan crouches, springs clear of the shrubs and beats away upstream.
function drawPtarmigan(ctx,t) {
  if(t>18.4) return;
  const flight=Math.max(0,t-12.65);
  const x=1199-142*(flight-(1-Math.exp(-2.6*flight))/2.6);
  const ground=surfaceY(1199);
  const y=ground-16-129*(1-Math.exp(-.95*flight))-16*flight;
  const beat=Math.sin(flight*TAU*4.0+.2);
  const crouch=ease(12.08,12.5,t)*(1-ease(12.53,12.88,t));
  const open=ease(12.63,12.81,t);
  ctx.save();ctx.translate(x,y+2.5*crouch);
  ctx.rotate(-.12*open+beat*.028*open);
  if(open>0) {
    ctx.save();ctx.rotate(-.2+beat*.98);
    ctx.fillStyle='#776754';ctx.beginPath();ctx.moveTo(-1,0);
    ctx.quadraticCurveTo(5,-16,25,-29);ctx.quadraticCurveTo(23,-15,8,2);ctx.fill();
    ctx.restore();
  }
  ellipse(ctx,0,0,14,7.9,'#85573e');ellipse(ctx,-2,3.2,11.4,4.1,'#ddc5a1');
  ctx.fillStyle='#534940';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(22,-1.5-open*3);ctx.lineTo(13,4);ctx.lineTo(7,4.2);ctx.fill();
  ellipse(ctx,-11.6,-5.7,6.6,6.1,'#a96942');
  ctx.fillStyle='#3c3c34';ctx.beginPath();ctx.moveTo(-17,-6);ctx.lineTo(-22,-5);ctx.lineTo(-17,-3.7);ctx.fill();
  ellipse(ctx,-14,-7,1.35,1.25,'#282c29');ellipse(ctx,-14.35,-7.4,.37,.37,'#eddab2');
  if(open>.01) {
    ctx.save();ctx.rotate(.12+beat*1.20);
    ctx.fillStyle='#eee4c9';ctx.beginPath();ctx.moveTo(-4,-2);ctx.quadraticCurveTo(6,-21,27,-37);
    ctx.quadraticCurveTo(22,-25,16,-17);ctx.lineTo(22,-24);ctx.quadraticCurveTo(16,-4,4,2);ctx.fill();
    ctx.strokeStyle='#a69677';ctx.lineWidth=.75;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(3+i,-3-i);ctx.lineTo(17+i*2,-15-i*4);ctx.stroke();}
    ctx.restore();
  } else {
    ellipse(ctx,2,-1.1,10.4,4.8,'#80664c');ctx.strokeStyle='#c7a276';ctx.lineWidth=.8;
    for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-5+i*2.3,-1.7);ctx.lineTo(-3+i*2.3,.5);ctx.stroke();}
    ctx.strokeStyle='#695440';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-4,5);ctx.lineTo(-3,13);ctx.lineTo(-7,14);ctx.moveTo(6,5);ctx.lineTo(7,12);ctx.lineTo(4,13);ctx.stroke();
  }
  ctx.restore();
}

/** Return a seekable film renderer. The portrait version uses its own camera path. */
export async function createFilm(canvas,{portrait=false}={}) {
  const assets=await prepareEnvironment();
  const base=document.createElement('canvas');base.width=WIDTH;base.height=HEIGHT;
  const ctx=base.getContext('2d',{alpha:false});
  const output=canvas.getContext('2d',{alpha:false});
  const camera=portrait?tallCam:wideCam;
  const cropWidth=portrait?HEIGHT*canvas.width/canvas.height:WIDTH;
  // The portrait camera was blocked at 4:5. Keep the same horizontal field of
  // view at every beat and distribute extra height above and below the actors.
  const framing=portrait?cropWidth/(HEIGHT*4/5):1;
  return seconds=>{
    const t=Math.max(0,Math.min(DURATION,seconds));
    const zoom=camera.zoom(t)*framing, center=camera.x(t), calf=animalAt(t,true),mother=animalAt(t,false);
    const baseline=HEIGHT/2+(camera.floor(t)-HEIGHT/2)*framing;
    const rawCameraY=surfaceY(calf.x)-baseline/zoom;
    // At the widest phone shot, ease toward the top edge of the painted sky.
    const cameraY=portrait && rawCameraY < -200 ? -220+20*Math.exp((rawCameraY+200)/20) : rawCameraY;
    const state={t,zoom,cameraX:center-WIDTH/(2*zoom),cameraY,
      thaw:ease(2.6,11.8,t),evening:ease(27.5,39.5,t)};
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    drawEnvironment(ctx,assets,state);
    ctx.save();ctx.setTransform(zoom,0,0,zoom,-state.cameraX*zoom,-state.cameraY*zoom);
    drawActor(ctx,mother);drawActor(ctx,calf);
    drawRipples(ctx,t);drawPtarmigan(ctx,t);
    ctx.restore();
    drawForeground(ctx,assets,state);
    output.drawImage(base,(WIDTH-cropWidth)/2,0,cropWidth,HEIGHT,0,0,canvas.width,canvas.height);
  };
}
