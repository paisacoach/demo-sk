// Sample the public-domain land mask once. Each frame projects the visible hemisphere.
let geography;
function loadEarth(){
 return geography??=fetch('land.json').then(res=>res.json()).then(map=>{
  const mask=document.createElement('canvas');
  mask.width=720;mask.height=360;
  const ctx=mask.getContext('2d');
  for(const {geometry:g} of map.features){
   for(const polygon of g.type==='Polygon'?[g.coordinates]:g.coordinates){
    ctx.beginPath();
    for(const ring of polygon){
     ring.forEach(([lon,lat],i)=>ctx[i?'lineTo':'moveTo'](360+lon*2,180-lat*2));
     ctx.closePath();
    }
    ctx.fill('evenodd');
   }
  }
  const pixels=ctx.getImageData(0,0,720,360).data,points=[];
  const rad=Math.PI/180;
  for(let lat=-80;lat<85;lat+=1.35){
   const c=Math.cos(lat*rad);
   for(let lon=-180;lon<180;lon+=1.35/c){
    if(pixels[(Math.floor(180-lat*2)*720+Math.floor(360+lon*2))*4+3]>90)
     points.push([c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad)]);
   }
  }
  return points;
 }).catch(()=>[]);
}
function drawDelivery(canvas,points,finish){
 const ctx=canvas.getContext('2d'),pi=Math.PI,rad=pi/180;
 const size=Math.min(2,devicePixelRatio)*canvas.clientWidth;
 canvas.width=Math.round(size);canvas.height=Math.round(size*.82);
 ctx.scale(size/520,size/520);
 const stars=Array.from({length:98},()=>[Math.random()*520,Math.random()*420]);
 let start=performance.now(),last=-100,frame;
 function render(now){
  if(now-last<30){frame=requestAnimationFrame(render);return}
  last=now;
  const t=Math.min(1,(now-start)/4100);
  const ease=(1-Math.cos(pi*t))/2;
  const u=Math.min(1,Math.max(0,(t-.1)/.76));
  const angle=(24+22*ease)*rad,cos=Math.cos(angle),sin=Math.sin(angle);
  const cx=270-20*ease,cy=214,r=157+22*ease;
  const tilt=.44,ct=Math.cos(tilt),st=Math.sin(tilt);
  ctx.clearRect(0,0,520,427);
  function dot(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill();
  }
  for(const [x,y] of stars)dot(x+5*ease,y,.8,'#ffffff68');
  const halo=ctx.createRadialGradient(cx,cy,r*.85,cx,cy,r*1.2);
  halo.addColorStop(0,'#60bfff00');halo.addColorStop(.43,'#69b9ff66');halo.addColorStop(1,'#3378b000');
  dot(cx,cy,r*1.2,halo);
  const sphere=ctx.createRadialGradient(cx-r*.46,cy-r*.57,2,cx,cy,r);
  sphere.addColorStop(0,'#225075');sphere.addColorStop(.7,'#081a2e');sphere.addColorStop(.97,'#050e1d');sphere.addColorStop(1,'#72b8dc');
  dot(cx,cy,r,sphere);
  function point(lon,lat){
   const a=lon*rad-angle,b=lat*rad,depth=Math.cos(a)*Math.cos(b);
   return [cx+r*Math.sin(a)*Math.cos(b),cy-r*(Math.sin(b)*ct-depth*st),depth*ct+Math.sin(b)*st];
  }
  ctx.strokeStyle='#95d7ff23';ctx.lineWidth=.7;
  ctx.beginPath();
  for(let i=-180;i<=180;i+=15){
   for(let axis=0;axis<2;axis++){
    if(axis&&Math.abs(i)>85)continue;
    let pen=false;
    for(let j=-180;j<=180;j+=3){
     if(!axis&&Math.abs(j)>90)continue;
     const [x,y,z]=axis?point(j,i):point(i,j);
     if(z>0)ctx[pen?'lineTo':'moveTo'](x,y);
     pen=z>0;
    }
   }
  }
  ctx.stroke();
  ctx.fillStyle='#9ddafa';
  for(const [a,b,c] of points){
   const d=a*sin+c*cos,z=d*ct+b*st;
   if(z<.02)continue;
   ctx.globalAlpha=.22+.62*z;
   ctx.fillRect(cx+r*(a*cos-c*sin),cy-r*(b*ct-d*st),1.3+z,1.3+z);
  }
  ctx.globalAlpha=1;
  const A=point(-6,43),B=point(73.86,18.52);
  const route=f=>[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-92*Math.sin(pi*f)];
  ctx.shadowColor='#ff7032';ctx.shadowBlur=12;
  for(const [limit,color,width] of [[1,'#ffb28466',1.5],[u,'#ff853c',3]]){
   ctx.beginPath();ctx.moveTo(...A.slice(0,2));
   for(let i=1;i<=80;i++)ctx.lineTo(...route(i*limit/80));
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  for(let j=1;j<16;j++){
   const [x,y]=route(Math.max(0,u-j*.008));
   dot(x,y+Math.sin(j*14+t*30)*j*.55,1.5,'#ffd496');
  }
  for(const [p,label] of [[A,'YOU'],[B,'PUNE']]){
   const [x,y]=p;
   dot(x,y,8+4*Math.sin(t*22),'#ff762e55');dot(x,y,4,'#fff6de');
   ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText(label,x,y+33);
  }
  const [x,y]=route(u);
  ctx.shadowBlur=18;ctx.fillStyle='#fff6e9';ctx.fillRect(x-13,y-9,26,18);
  ctx.beginPath();ctx.moveTo(x-13,y-9);ctx.lineTo(x,y+1);ctx.lineTo(x+13,y-9);ctx.lineWidth=2;ctx.strokeStyle='#e76321';ctx.stroke();ctx.shadowBlur=0;
  if(t<1)frame=requestAnimationFrame(render);else finish();
 }
 frame=requestAnimationFrame(render);
 return ()=>cancelAnimationFrame(frame);
}
