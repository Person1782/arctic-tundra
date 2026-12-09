// Side-view cut-paper puppets. All joints and painted surfaces use local ground coordinates.
const TAU = Math.PI * 2;
const cache = new Map();
const adult = { hip: -56, shoulder: 48, pivotX: 35, pivotY: -107, headX: 53, headY: -48 };
const young = { hip: -43, shoulder: 38, pivotX: 30, pivotY: -101, headX: 42, headY: -44 };

function fill(ctx, geometry, color) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(geometry));
}

function pen(ctx, geometry, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(geometry));
}

function brushField(ctx, box, count, palette, seed, direction) {
  // The same engraved and dry-brush marks stay attached to each piece between frames.
  let state = seed;
  function sample() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  for (let i = 0; i < count; i++) {
    const x = box[0] + sample() * box[2];
    const y = box[1] + sample() * box[3];
    const angle = direction(x, y) + (sample() - .5) * .6;
    const length = 1.5 + sample() * 7;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    const thick = .22 + sample() * .9;
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * .55 - Math.sin(angle) * thick, y + dy * .55 + Math.cos(angle) * thick, x + dx, y + dy);
    ctx.quadraticCurveTo(x + dx * .34, y + dy * .34, x, y);
    ctx.fill();
  }
}

function paintBody(ctx, calf) {
  const outline = calf
    ? 'M-65-104Q-69-124-56-132Q-45-139-26-137L-6-136Q11-137 27-134Q48-134 52-119Q58-102 45-86Q40-77 33-72Q16-69 7-71Q-16-64-34-70Q-53-74-60-87Z'
    : 'M-83-101Q-86-120-74-131Q-66-140-52-142Q-39-143-21-139Q2-136 18-140Q35-146 48-140Q64-132 66-116Q69-98 56-83L47-74Q36-71 24-75Q2-67-17-69Q-46-66-62-78Q-76-84-83-101Z';
  const path = new Path2D(outline);
  ctx.save();
  ctx.clip(path);
  const fur = ctx.createLinearGradient(-20,-142,5,-66);
  fur.addColorStop(0, calf ? '#a56436' : '#684c3c');
  fur.addColorStop(.25,calf ? '#b97945' : '#896249');
  fur.addColorStop(.62,calf ? '#b47745' : '#986f4e');
  fur.addColorStop(1,calf ? '#794c36' : '#5f4a3c');
  ctx.fillStyle = fur;
  ctx.fillRect(-90,-147,165,89);
  fill(ctx,'M-90-140H60V-130Q35-136 8-129Q-7-128-26-131Q-55-138-78-121Z',calf?'#9a5d39':'#654b40');
  fill(ctx,'M-87-112Q-80-125-70-128Q-62-131-55-129Q-62-121-62-115L-67-117Q-68-108-74-102L-74-109L-79-98Z',calf?'#dba36f':'#cba477');
  fill(ctx,'M-78-98Q-56-80-44-79Q-21-70 1-74L17-78Q40-77 63-97L62-69L-14-62L-80-72Z',calf?'#e1ae7b':'#d5ba91');
  fill(ctx,'M-64-91Q-47-87-40-96Q-33-101-31-112Q-30-97-40-87Q-47-80-60-81Z',calf?'#a86b41':'#826049');
  fill(ctx,'M17-123Q30-126 40-118Q48-112 45-103Q40-97 28-91Q39-100 40-109Q38-119 17-123Z',calf?'#c88b56':'#a77e5b');
  brushField(ctx,[-84,-144,155,82],540,
    calf?['#f3ce9470','#7e4c363e','#e1a96eaa','#9a623e88']:['#dbb68566','#4d40383b','#be956a99','#e0c39565'],
    831,(x,y)=>x < -33 ? 2.18 + (y+119)*.009 : x>16 ? 1.02 : 2.7);
  ctx.restore();
}

function paintNeck(ctx, calf) {
  const outline = calf ? 'M-13-15Q8-18 27-37L39-50L56-43Q42-28 41-10Q36 3 36 9L31 7L30 16L25 11L21 22L18 18L11 28Q-4 26-10 16Q2 8-13-15Z' :
    'M-18-17Q-5-26 12-29Q32-43 47-59L62-50Q65-43 57-32Q48-16 43 0L44 12L38 9L35 19L32 15L26 29L24 23L16 35L14 29L7 32Q-5 28-9 19Q-4 12-18-17Z';
  const contour=new Path2D(outline);
  ctx.save();
  ctx.clip(contour);
  const mane=ctx.createLinearGradient(5,-28,35,20);
  mane.addColorStop(0,calf?'#ac7043':'#927458');
  mane.addColorStop(.48,calf?'#cea072':'#cab595');
  mane.addColorStop(.8,calf?'#dbac7a':'#dfcbab');
  mane.addColorStop(1,calf?'#ba8655':'#b69c7b');
  ctx.fillStyle=mane;
  ctx.fillRect(-25,-65,95,108);
  fill(ctx,'M6-28Q21-36 48-59L49-48Q40-38 37-26L31-25L28-12L23-17L20-7L15-4Q21-22 6-28Z',calf?'#b77b50':'#9a8169');
  brushField(ctx,[-18,-58,80,94],310,
    calf?['#edbd8688','#8458366b','#f0c99b73']:['#fff0c978','#8e765968','#efdbb4b8'],113,
    (x,y)=>1.92 + (x-20)*.006 + y*.003);
  ctx.restore();
}

function paintEar(ctx, near, calf) {
  const size = calf ? 1.12 : 1;
  ctx.save();
  ctx.scale(size,size);
  fill(ctx,near?'M1 1Q-7 2-15-5Q-24-12-25-20Q-14-23-4-13Q1-8 1 1Z':'M-1-1Q-5-8-3-17Q-1-24 4-28Q10-19 7-11Q5-5-1-1Z',near?'#795a43':'#765e47');
  if(near){
    fill(ctx,'M-2-2Q-15-6-22-18Q-12-16-6-10Q-3-5-2-2Z','#c39571');
    pen(ctx,'M-23-19Q-14-19-6-12','#e2bf8d',1.5);
  }
  ctx.restore();
}

function paintHead(ctx, calf) {
  const sx = calf ? .78 : 1;
  ctx.save();
  ctx.scale(sx,calf?.94:1);
  const shape=new Path2D('M-8-12Q0-21 12-20Q22-19 27-11L37-2Q43 3 52 6Q57 9 55 15Q52 22 43 21L25 17Q14 18 5 13Q-1 8-9 7Q-15-2-8-12Z');
  ctx.save();
  ctx.clip(shape);
  const hue=ctx.createLinearGradient(9,-16,35,23);
  hue.addColorStop(0,calf?'#b9804b':'#916f53');
  hue.addColorStop(.67,calf?'#be8958':'#a38261');
  hue.addColorStop(1,calf?'#dfb487':'#c3ad8a');
  ctx.fillStyle=hue;ctx.fillRect(-15,-24,77,51);
  fill(ctx,'M-5-17Q7-24 18-17L34 0Q26-2 17-10Q11-14 0-12Z',calf?'#ce9b69':'#b29676');
  fill(ctx,'M13 0Q19-5 27-1Q35 2 42 7Q30 6 24 3Q19 1 13 0Z',calf?'#ab7047':'#80614c');
  fill(ctx,'M28 8Q40 11 54 7L59 21L45 25L30 17Q33 15 28 8Z',calf?'#ebcaa0':'#cdb998');
  brushField(ctx,[-9,-21,68,45],112,['#e3c39a88','#704c3b68','#f0d2a768'],723,(x)=>x>23?.65:1.52);
  ctx.restore();
  fill(ctx,'M47 5Q52 5 55 8Q58 11 55 15L51 16L46 13Q48 10 47 5Z','#3c3b35');
  fill(ctx,'M49.3 6.8Q53.7 7 55 10Q51.4 8.7 49.6 10Z','#656056');
  pen(ctx,'M55 15Q50 19 44 18Q40 17.8 36 16.7','#5d5043',1.15);
  pen(ctx,'M12-8Q18-12 24-7','#dec29a',1.45);
  ctx.restore();
}

function antler(ctx, far) {
  ctx.save();
  if(far){ctx.translate(6,-1);ctx.rotate(.12);ctx.scale(.81,.88)}
  const bark=far?'#766550':'#635641', light=far?'#aa9574':'#c7ac80';
  const branches=[
    ['M3-16Q-1-22-7-28Q-15-36-16-44Q-17-51-13-61',3.25],
    ['M-14-40Q-24-45-24-52Q-26-57-24-61',2.1],
    ['M-15-49Q-10-52-8-61',1.55],
    ['M-22-48Q-28-50-30-54',1.3],
    ['M-5-26Q4-28 7-34Q11-39 10-46',2.25],
    ['M6-32Q12-32 14-37',1.45]
  ];
  for(const [path,width] of branches)pen(ctx,path,bark,width);
  pen(ctx,'M1-18Q-4-25-9-29Q-17-38-16-45',light,.8);
  ctx.restore();
}

function paintedPiece(name, calf, box, painter) {
  const key=name+(calf?'Calf':'Cow');
  if(!cache.has(key)){
    const ratio=2.5;
    const surface=typeof OffscreenCanvas==='function' ? new OffscreenCanvas(Math.ceil(box[2]*ratio),Math.ceil(box[3]*ratio)) : document.createElement('canvas');
    surface.width=Math.ceil(box[2]*ratio);
    surface.height=Math.ceil(box[3]*ratio);
    const ctx=surface.getContext('2d');
    ctx.scale(ratio,ratio);ctx.translate(-box[0],-box[1]);
    painter(ctx,calf);
    cache.set(key,surface);
  }
  return cache.get(key);
}

function piece(ctx,name,calf,box,painter){
  ctx.drawImage(paintedPiece(name,calf,box,painter),...box);
}

function ikJoint(x0,y0,x1,y1,upper,lower,side) {
  const dx=x1-x0,dy=y1-y0;
  const d=Math.max(.001,Math.hypot(dx,dy));
  const reach=Math.min(upper+lower-.01,Math.max(Math.abs(upper-lower)+.01,d));
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
  const bend=Math.sqrt(Math.max(0,upper*upper-along*along))*side;
  return [x0+dx/d*along+dy/d*bend,y0+dy/d*along-dx/d*bend];
}

function ribbon(ctx,points,widths,color) {
  const left=[],right=[];
  points.forEach(([x,y],i)=>{
    const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
    const dx=next[0]-prev[0],dy=next[1]-prev[1],n=Math.hypot(dx,dy)||1;
    const ex=dy/n*widths[i],ey=-dx/n*widths[i];
    left.push([x+ex,y+ey]);right.unshift([x-ex,y-ey]);
  });
  const outline=left.concat(right);
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo((outline[0][0]+outline.at(-1)[0])/2,(outline[0][1]+outline.at(-1)[1])/2);
  outline.forEach(([x,y],i)=>{
    const n=outline[(i+1)%outline.length];
    ctx.quadraticCurveTo(x,y,(x+n[0])/2,(y+n[1])/2);
  });
  ctx.closePath();ctx.fill();
}

function drawLeg(ctx, r, front, near, phase, stride, bob, reach, wet, calf) {
  const offset=front?(near?0:.5):(near?.83:.33);
  const t=((phase/TAU+offset)%1+1)%1;
  const duty=.61,span=92*duty;
  const swing=t<duty?0:(t-duty)/(1-duty);
  const shift=t<duty?span*(.5-t/duty):span*(-.5+swing-Math.sin(TAU*swing)/(TAU*duty));
  const lift=(calf?20:17)*Math.sin(Math.PI*swing)**1.45*stride;
  const bx=front?r.shoulder:r.hip;
  const hipY=(front?-108:-100)+bob+(calf?3:0);
  const anchor=front?3:-8;
  const offsetAtRest=near?-4:8;
  const probe=near&&front?reach:0;
  const toeX=bx+anchor+offsetAtRest*(1-.6*stride)+shift*stride+probe*15;
  const toeY=(near?0:-2)-lift-probe*4;
  const ankleX=toeX-4.2,ankleY=toeY-9;
  const shade=near?(calf?'#99643f':'#77604b'):(calf?'#73533b':'#574a3d');
  const shadow=near?(calf?'#73513b':'#605344'):'#49443a';
  let joints,widths;
  if(front){
    const elbow=[bx-8,-78+bob];
    const knee=ikJoint(...elbow,ankleX,ankleY,37,39,1);
    joints=[[bx,hipY],elbow,knee,[ankleX,ankleY],[toeX-.5,toeY-3]];
    widths=[calf?10:12,6.5,4.0,2.8,3.0];
  }else{
    // The stifle points forwards and the hock backwards at all points in the gait.
    const hock=[ankleX-7-7*Math.sin(Math.PI*swing)*stride,ankleY-23+3*Math.sin(Math.PI*swing)*stride];
    const knee=ikJoint(bx,hipY,...hock,39,43,1);
    joints=[[bx,hipY],knee,hock,[ankleX,ankleY],[toeX-.5,toeY-3]];
    widths=[calf?13:17,9,4.2,2.6,3.1];
  }
  ribbon(ctx,joints,widths,shade);
  const lower=joints.slice(2);
  ribbon(ctx,lower,[4.05,2.6,3.1],shadow);
  if(near){
    const gleam=joints.slice(1).map(([x,y])=>[x+1.7,y]);
    ribbon(ctx,gleam,[1.45,1.05,.66,.54],calf?'#c39a6a':'#b09572');
    ribbon(ctx,joints.slice(-2),[2.6,3.2],calf?'#ddbc8c':'#cfb997');
  }
  ctx.save();ctx.translate(toeX,toeY);
  ctx.rotate(-.48*Math.sin(TAU*swing)*stride);
  const hoof='M-4-7Q-1-6 1-5Q3-3.2 6.8-1.5Q7 .3 4 .4L-5.5.2Q-6-1.6-4-7Z';
  fill(ctx,hoof,'#494237');
  if(wet>0)fill(ctx,hoof,'rgba(32,53,53,'+Math.min(wet,1)*.65+')');
  pen(ctx,'M.8-4.2Q2-2.6 2.4-.8','#8a7960',.72);
  ctx.restore();
}

/**
 * Draw a continuously articulated caribou facing right (+1), or left (-1).
 * Positions are measured from ground below the middle of the body. Phase and
 * breathe are radians. A planted hoof travels 92 local units per complete gait cycle.
 */
export function drawCaribou(ctx, {
  x=0,y=0,scale=1,face=1,calf=false,phase=0,stride=0,lowerHead=0,breathe=0,wet=0,reach=0
}={}) {
  const r=calf?young:adult;
  const bob=-1.55*Math.cos(2*phase-.4)*stride-.32*Math.sin(breathe);
  const neckAngle=lowerHead*1.39 + .022*Math.sin(phase+.3)*stride + .011*Math.sin(breathe*.8);
  ctx.save();ctx.translate(x,y);ctx.scale(scale*(face<0?-1:1),scale);

  drawLeg(ctx,r,false,false,phase,stride,bob,reach,wet,calf);
  drawLeg(ctx,r,true,false,phase,stride,bob,reach,wet,calf);
  drawLeg(ctx,r,false,true,phase,stride,bob,reach,wet,calf);
  drawLeg(ctx,r,true,true,phase,stride,bob,reach,wet,calf);

  ctx.save();ctx.translate(0,bob);
  ctx.save();ctx.translate(calf?-62:-80,calf?-117:-118);ctx.rotate(.095*Math.sin(breathe*1.55)+.11*stride*Math.sin(phase));
  fill(ctx,'M4-2Q-7-3-10 5Q-12 9-15 12Q-8 12-3 9Q2 7 5 0Z',calf?'#b78558':'#cbb588');
  pen(ctx,'M0-.4Q-8 2-11 8',calf?'#dfb98a':'#ead3a7',1.2);
  ctx.restore();
  piece(ctx,'body',calf,[-90,-149,165,92],paintBody);

  // Shoulder tufts remain anchored to the torso while neck and face pivot.
  ctx.translate(r.pivotX,r.pivotY);ctx.rotate(neckAngle);
  piece(ctx,'neck',calf,[-23,-65,93,107],paintNeck);
  ctx.translate(r.headX,r.headY);
  ctx.rotate(-lowerHead*.13 + .012*Math.sin(breathe*1.3));
  if(!calf)antler(ctx,true);
  ctx.save();ctx.translate(0,-12);ctx.rotate(.065*Math.sin(breathe*1.5));paintEar(ctx,false,calf);ctx.restore();
  piece(ctx,'head',calf,[-16,-23,76,51],paintHead);
  if(!calf)antler(ctx,false);
  ctx.save();ctx.translate(-5,-10);ctx.rotate(.07*Math.sin(breathe*1.1)-.12*lowerHead);paintEar(ctx,true,calf);ctx.restore();

  ctx.scale(calf?.78:1,calf?.94:1);
  const blinkPhase=((breathe+(calf?1.7:0))%13+13)%13;
  const openness=blinkPhase>12.61 ? Math.max(.09,Math.abs(blinkPhase-12.805)/.195) : 1;
  ctx.save();ctx.translate(18,-5.5);ctx.scale(1,openness);
  fill(ctx,'M-4.8-.1Q-.4-3.7 4.3-.4Q.8 2.3-2 1.6Z','#493c2f');
  ctx.fillStyle='#232a25';ctx.beginPath();ctx.ellipse(.3,-.5,1.6,1.35,0,0,TAU);ctx.fill();
  ctx.fillStyle='#f6e8c9';ctx.beginPath();ctx.arc(.8,-1.1,.55,0,TAU);ctx.fill();
  ctx.restore();
  ctx.restore();ctx.restore();
}
