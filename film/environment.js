// The projected ground plane and river use the same world coordinates as the animals.
const WIDTH = 1280;
const HEIGHT = 720;
const WEST = -900;
const LAND_WIDTH = 5600;
const LAND_TOP = 355;
const LAND_BOTTOM = 1140;
const TAU = Math.PI * 2;

function ease(lo, hi, x) {
  const u = Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
  return u * u * (3 - 2 * u);
}

export function surfaceY(x) {
  const ford = ease(1370, 1580, x) * (1 - ease(2090, 2250, x));
  return 490 + 44 * ford + 2.7 * Math.sin(x / 175) + 1.3 * Math.sin(x / 93);
}

// Left and right waterlines traced from the distant bend into the foreground.
const banks = [
  [349, 1620, 1622], [358, 1694, 1708], [370, 1614, 1652],
  [385, 1655, 1748], [407, 1841, 1998], [424, 1785, 2030],
  [451, 1630, 1965], [477, 1504, 2044], [502, 1435, 2158],
  [530, 1430, 2208], [560, 1346, 2243], [604, 1262, 2195],
  [674, 1140, 2060], [780, 1008, 1920], [920, 825, 1802], [1150, 550, 1603]
];

function waterline(y, side) {
  let i = 0;
  while (i < banks.length - 2 && y > banks[i + 1][0]) i++;
  const a = banks[i], b = banks[i + 1];
  const prev = banks[Math.max(0, i - 1)], next = banks[Math.min(banks.length - 1, i + 2)];
  const span = b[0] - a[0];
  const u = Math.max(0, Math.min(1, (y - a[0]) / span));
  const s = side + 1;
  const riseA = span * (b[s] - prev[s]) / (b[0] - prev[0]);
  const riseB = span * (next[s] - a[s]) / (next[0] - a[0]);
  const curve = (2*u*u*u-3*u*u+1)*a[s] + (u*u*u-2*u*u+u)*riseA
    + (-2*u*u*u+3*u*u)*b[s] + (u*u*u-u*u)*riseB;
  const irregularity = ease(358, 530, y) * (Math.sin(y*.091 + s) * 3.5 + Math.sin(y*.69+s) * .9);
  return curve + irregularity;
}

function isWater(x, y) {
  return y > 349 && x > waterline(y, 0) && x < waterline(y, 1);
}

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function canvasLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function loadArt(name) {
  const image = new Image();
  image.src = new URL('./art/' + name + '.webp', import.meta.url).href;
  await image.decode();
  return image;
}

function makeTerrain(valley) {
  const layer = canvasLayer(LAND_WIDTH, LAND_BOTTOM - LAND_TOP);
  const c = layer.getContext('2d');
  // Mirrored ground-only texture gives the camera enough travel without a tile seam.
  const tile = 2450;
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate((i + (i % 2)) * tile, 0);
    if (i % 2) c.scale(-1, 1);
    c.drawImage(valley, 0, 361, valley.width, valley.height - 361, 0, 0, tile, layer.height);
    c.restore();
  }
  c.globalCompositeOperation = 'destination-in';
  const feather = c.createLinearGradient(0, 0, 0, 95);
  feather.addColorStop(0, 'rgba(255,255,255,0)');
  feather.addColorStop(1, '#fff');
  c.fillStyle = feather;
  c.fillRect(0, 0, layer.width, layer.height);
  return layer;
}

function riverShape() {
  const shape = new Path2D();
  for (let y = 349; y <= LAND_BOTTOM; y += 3) {
    const x = waterline(y, 0);
    if (y === 349) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let y = LAND_BOTTOM; y >= 349; y -= 3) shape.lineTo(waterline(y, 1), y);
  shape.closePath();
  return shape;
}

function pebble(c, x, y, width, height, color, random) {
  const tilt = (random() - .5) * height * .32;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x-width*.51, y+height*.14);
  c.quadraticCurveTo(x-width*.19, y-height*.7, x+width*.16, y-height*.38+tilt);
  c.quadraticCurveTo(x+width*.48, y-height*.27, x+width*.51, y+height*.07);
  c.quadraticCurveTo(x, y+height*.48, x-width*.51, y+height*.14);
  c.fill();
  if (width < 4) return;
  c.fillStyle = '#f4dbaf6e';
  c.beginPath();
  c.moveTo(x-width*.37,y);
  c.lineTo(x-width*.13,y-height*.38);
  c.lineTo(x+width*.14,y-height*.28);
  c.closePath();
  c.fill();
}

function makeShore() {
  const layer = canvasLayer(1900, LAND_BOTTOM-349);
  const c = layer.getContext('2d');
  const startX = 490;
  c.translate(-startX, -349);
  const random = seeded(214);
  const gravel = ['#756e60','#979181','#6d685b','#b0a991','#a2805c','#786e5d','#838486','#ae9576'];
  for (let k=0; k<19500; k++) {
    const y = 349 + (LAND_BOTTOM - 349) * random();
    const side = random() < .5 ? 0 : 1;
    const depth = .19 + (y-349)/240;
    const distance = (random() ** 2 * 28 - 3) * depth;
    const x = waterline(y, side) + (side ? distance : -distance);
    const size = (.85 + random()**3.2 * 7) * depth;
    pebble(c, x, y, size, size * (.31 + .21 * random()), gravel[Math.floor(random()*gravel.length)], random);
  }
  return { layer, startX };
}

function snowPatches() {
  const layer = canvasLayer(LAND_WIDTH, 370);
  const c = layer.getContext('2d');
  c.translate(-WEST, -378);
  const random = seeded(7310);
  for (let i=0; i<110; i++) {
    const x=WEST + random()*LAND_WIDTH, y=386+random()**1.8*220;
    if (isWater(x,y)) continue;
    const size = 14 + (y-365)*random()*.3;
    c.fillStyle = i%2 ? '#e7dfc9' : '#dcd9c5';
    c.beginPath();
    c.moveTo(x-size,y);
    c.bezierCurveTo(x-size*.4,y-2.4,x-size*.3,y-size*.11,x,y-size*.08);
    c.bezierCurveTo(x+size*.28,y-size*.1,x+size*.5,y-size*.04,x+size*.88,y-.6);
    c.bezierCurveTo(x+size*.4,y+.6,x+size*.08,y+size*.042,x-size,y);
    c.fill();
    c.fillStyle='#778f92a8';
    c.fillRect(x-size*.26,y+size*.009,size*.49,Math.max(.5,size*.022));
  }
  return layer;
}

function makeReeds() {
  const random = seeded(1907);
  const groups = [];
  for (let i=0; i<190; i++) {
    const x = -270 + random()*4200, y = 595 + random()*208;
    if (isWater(x, y)) continue;
    const blades=[];
    for(let j=0;j<7;j++){
      blades.push({dx:(random()-.5)*29, h:10+random()*29, lean:(random()-.46)*17});
    }
    groups.push({x,y,blades,phase:random()*TAU, hue:random()>.5?'#787245':'#977343'});
  }
  return groups;
}

export async function prepareEnvironment() {
  const [valley,water] = await Promise.all([loadArt('valley'),loadArt('water')]);
  const random=seeded(2414);
  const glints=[];
  for(let i=0;i<270;i++){
    const y=374+random()**.88*430;
    const a=waterline(y,0)+8,b=waterline(y,1)-8;
    glints.push({x:a+random()*Math.max(1,b-a-10),y,length:(2+random()*10)*(y-340)/150,phase:random()*TAU, speed:.55+random()*.9});
  }
  return {
    valley, water, terrain:makeTerrain(valley), path:riverShape(),
    shore:makeShore(), snow:snowPatches(), reeds:makeReeds(), glints
  };
}

function worldTransform(c, state) {
  c.scale(state.zoom, state.zoom);
  c.translate(-state.cameraX, -state.cameraY);
}

function paintMovingWater(c, a, s) {
  c.save();
  c.clip(a.path);
  c.fillStyle='#84988a';
  c.fillRect(450,348,1900,LAND_BOTTOM-348);
  const left = 470, width = 1975;
  // Small horizontal offsets along successive scan bands move the surface grain.
  const waterTop = 349, waterHeight = LAND_BOTTOM-waterTop;
  const strip = 9;
  const firstRow = Math.max(0,Math.floor((s.cameraY-waterTop)/strip));
  const finalRow = Math.min(Math.ceil(waterHeight/strip),Math.ceil((s.cameraY+HEIGHT/s.zoom-waterTop)/strip));
  for (let row=firstRow; row<finalRow; row++) {
    const py=row*strip;
    const sy=py/waterHeight*a.water.height;
    const phase=py*.033;
    const displacement=(1.1 + py*.006) * (Math.sin(phase+s.t*.86) + .38*Math.sin(phase*.64-s.t*1.24));
    c.drawImage(a.water,0,sy,a.water.width,Math.min(a.water.height-sy,(strip+1)/waterHeight*a.water.height),
      left+displacement,waterTop+py,width,strip+1);
  }
  // Veil the distant bend so its tone recedes into the painted mountains.
  const haze=c.createLinearGradient(0,348,0,480);
  haze.addColorStop(0,'rgba(179,185,161,.88)');
  haze.addColorStop(1,'rgba(179,185,161,0)');
  c.fillStyle=haze;
  c.fillRect(450,348,1900,137);
  c.lineCap='round';
  const right=s.cameraX+WIDTH/s.zoom;
  for (const g of a.glints) {
    if (g.x<s.cameraX-28 || g.x>right+28) continue;
    const current=g.phase+s.t*g.speed;
    const opacity=.16+.24*(.5+.5*Math.sin(current))**2;
    const x=g.x+5*Math.sin(current*.66);
    c.strokeStyle='rgba(236,225,187,'+opacity+')';
    c.lineWidth=.55+g.length*.038;
    c.beginPath();c.moveTo(x,g.y);
    c.quadraticCurveTo(x+g.length*.5,g.y-1.2*Math.cos(current),x+g.length,g.y-.3);
    c.stroke();
  }
  c.restore();
}

export function drawEnvironment(c, a, state) {
  const s = {cameraX:0,cameraY:0,zoom:1,t:0,thaw:1,evening:0,...state};
  c.save();
  c.fillStyle='#efcda7';
  c.fillRect(0,0,WIDTH,HEIGHT);
  // The ridge shifts a fraction of the distance travelled at the animals' feet.
  const farZoom=.86+.14*s.zoom;
  c.save();
  c.scale(farZoom,farZoom);
  c.translate(-s.cameraX*.22,-s.cameraY*.32);
  c.drawImage(a.valley,-420,-74,3010,912);
  c.restore();
  c.save();
  worldTransform(c,s);
  c.drawImage(a.terrain,WEST,LAND_TOP);
  if (s.thaw<1) {
    c.save();c.globalAlpha=Math.max(0,1-s.thaw)*.62;c.drawImage(a.snow,WEST,378);c.restore();
  }
  if (s.cameraX+WIDTH/s.zoom>470 && s.cameraX<2400) {
    // The vanishing point sits at the foot of the painted ridge as the camera
    // changes height. At the animals' depth the ford stays fixed to their hooves.
    const join = 486;
    const horizonScreen = (397 - s.cameraY * .32) * farZoom;
    const distantTip = Math.min(join - 25, Math.max(345, s.cameraY + horizonScreen / s.zoom));
    const perspective = (join - distantTip) / (join - 349);
    c.save();
    c.beginPath(); c.rect(440, distantTip - 1, 2000, join - distantTip + 1); c.clip();
    c.translate(0,join); c.scale(1,perspective); c.translate(0,-join);
    paintMovingWater(c,a,s);
    c.drawImage(a.shore.layer,a.shore.startX,349);
    c.restore();
    c.save();
    c.beginPath(); c.rect(440,join,2000,LAND_BOTTOM-join); c.clip();
    paintMovingWater(c,a,s);
    c.drawImage(a.shore.layer,a.shore.startX,349);
    c.restore();
  }
  c.restore();
  c.restore();
}

export function drawForeground(c, a, state) {
  const s = {cameraX:0,cameraY:0,zoom:1,t:0,thaw:1,evening:0,...state};
  c.save();
  worldTransform(c,s);
  const right=s.cameraX+WIDTH/s.zoom;
  c.lineCap='round';
  for(const g of a.reeds){
    if(g.x<s.cameraX-30 || g.x>right+30 || g.y-45>s.cameraY+HEIGHT/s.zoom)continue;
    const wind=2.4*Math.sin(s.t*.77+g.x*.002+g.phase);
    c.strokeStyle=g.hue;
    c.lineWidth=1.3;c.beginPath();
    for(const b of g.blades){
      c.moveTo(g.x+b.dx,g.y);
      c.quadraticCurveTo(g.x+b.dx*.7+b.lean*.3,g.y-b.h*.65,g.x+b.dx+b.lean+wind,g.y-b.h);
    }
    c.stroke();
    const blade=g.blades[2];
    c.strokeStyle='#b29b65';c.lineWidth=2.1;c.beginPath();
    c.moveTo(g.x+blade.dx+blade.lean+wind,g.y-blade.h);
    c.lineTo(g.x+blade.dx+blade.lean+wind+2,g.y-blade.h-4);c.stroke();
  }
  c.restore();
  if (s.evening>0) {
    c.save();
    const shade=c.createLinearGradient(0,0,0,HEIGHT);
    shade.addColorStop(0,'rgba(213,126,100,'+s.evening*.24+')');
    shade.addColorStop(.5,'rgba(240,169,103,'+s.evening*.15+')');
    shade.addColorStop(1,'rgba(89,77,103,'+s.evening*.16+')');
    c.fillStyle=shade;c.fillRect(0,0,WIDTH,HEIGHT);c.restore();
  }
}
