const scene=exhibit.querySelector('.location'), fitting=scene.querySelector('.fitting');
const caption=exhibit.querySelector('.caption'), statusText=caption.querySelector('.step');
const viewButton=document.querySelector('#viewPart');
let generation=0, timelines=[];
function stopInstall(){
 generation++;
 for(const animation of timelines)animation.cancel();
 timelines=[];
}
function motion(element,frames,duration,delay=0,easing='linear'){
 const animation=element.animate(frames,{duration,delay,easing,fill:'both'});
 timelines.push(animation);
 return animation;
}
function changeStep(time,text){
 const marker=motion(statusText,[{letterSpacing:'0px'},{letterSpacing:'0px'}],time);
 marker.onfinish=()=>{statusText.textContent=text};
}
function productOnly(){
 stopInstall();
 exhibit.classList.remove('installing');
 viewButton.textContent='Installation view';
 if(!reduced.matches)motion(model,[{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}],450);
}
viewButton.onclick=()=>exhibit.classList.contains('installing')?productOnly():playInstall(active);
document.querySelector('#replay').onclick=()=>playInstall(active);
async function playInstall(id){
 stopInstall();
 const token=generation, config=installations[id];
 exhibit.classList.add('installing');
 viewButton.textContent='Product view';
 scene.classList.add('seated');
 scene.style.removeProperty('--photo');
 caption.querySelector('strong').textContent=config.place;
 scene.setAttribute('aria-label',items[id][0]+' · '+config.place);
 statusText.textContent='Preparing installation…';
 const image=new Image();
 image.src='mall'+id+'.webp';
 try{await image.decode()}catch{if(token===generation)productOnly();return}
 if(token!==generation)return;
 scene.style.setProperty('--photo','url("'+image.src+'")');
 const coords=config.mask.map(([x,y])=>x/4+'% '+y/4+'%');
 scene.style.setProperty('--shape','polygon('+coords.join(',')+')');
 scene.style.setProperty('--anchor',config.anchor);
 scene.dataset.kind=id;
 scene.querySelector('.louvers')?.remove();
 if(id===2&&!reduced.matches){
  const blades=document.createElement('div');
  blades.className='louvers';
  scene.append(blades);
  motion(blades,[{opacity:0},{opacity:1}],180,3500);
  for(let i=0;i<4;i++){
   const vane=document.createElement('div');
   blades.append(vane);
   motion(vane,[{transform:'rotateX(0deg)'},{transform:'rotateX(68deg)'}],1180,3730+i*60,'ease-in-out');
  }
 }
 scene.querySelectorAll('.joint').forEach(el=>el.remove());
 if(id===0&&!reduced.matches){
  for(const side of ['left','right']){
   const joint=document.createElement('div');
   joint.className='joint';
   scene.append(joint);
   motion(joint,[{[side]:'6.5%',opacity:1},{[side]:'10%',opacity:1,offset:.8},{[side]:'10%',opacity:0}],940,3480,'ease-in-out');
  }
 }
 const wind=scene.querySelector('.wind');
 wind.innerHTML=config.flow.map(path=>'<path d="'+path+'"/>').join('');
 statusText.textContent=config.end;
 if(reduced.matches)return;
 scene.classList.remove('seated');
 statusText.textContent=config.start;
 const approach='translate3d('+config.offset+') rotateX('+config.pitch+'deg) rotateY('+config.yaw+'deg)';
 const align='translate3d(0,7%,45px) rotateX(0deg) rotateY(0deg)';
 const seat='translate3d(0,0,0) rotateX(0deg) rotateY(0deg)';
 motion(scene,[{opacity:0},{opacity:1}],420);
 const lift=motion(fitting,[
  {transform:approach,opacity:0,filter:'drop-shadow(0 24px 14px #000a)'},
  {transform:approach,opacity:1,offset:.18,easing:'cubic-bezier(.4,0,.25,1)'},
  {transform:align,opacity:1,offset:.68,filter:'drop-shadow(0 10px 10px #0009)',easing:'ease-in-out'},
  {transform:seat,opacity:1,offset:1,filter:'drop-shadow(0 0 0 #0000)'}
 ],3100,420);
 lift.onfinish=()=>{if(token===generation)scene.classList.add('seated')};
 motion(scene.querySelector('.edge'),[{opacity:1},{opacity:0}],680,2820);
 changeStep(id===0?3220:2140,config.fit);
 changeStep(id===0?4500:3600,config.end);
 motion(wind,[{opacity:0},{opacity:.92,offset:.15},{opacity:.75,offset:.8},{opacity:0}],3450,3690);
 for(const path of wind.children)motion(path,[{strokeDashoffset:'0'},{strokeDashoffset:'-468'}],3450,3690);
 motion(exhibit.querySelector('.timer'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],7100);
}
const installations=[];
installations[3]={
 place:'Food court · Cooking line',start:'The canopy lifts above the cooking range.',fit:'The top collar meets the exhaust duct.',end:'The hood draws heat and fumes up through the filters.',
 mask:[[55,159],[106,108],[289,108],[341,159],[341,181],[308,222],[87,222],[55,181]],
 anchor:'50% 40%',offset:'0, 23%, 55px',pitch:-9,yaw:0,
 flow:[96,143,200,256,305].map(x=>'M'+x+' 310 Q'+(x+15)+' 265 '+(x*.8+40)+' 205')
};
installations[5]={
 place:'Boutique · Entrance wall',start:'The grille lines up with the opening above the shopfront.',fit:'The frame seats flush against the wall.',end:'The slats direct supply air into the retail space.',
 mask:[[26,116],[374,115],[374,225],[26,226]],anchor:'50% 43%',offset:'-3%, 20%, 50px',pitch:-13,yaw:-14,
 flow:[72,136,200,264,328].map(x=>'M'+x+' 186 Q'+x+' 221 '+(x*1.3-60)+' 280')
};
installations[0]={
 place:'Retail gallery · Open ceiling',start:'The spiral section lifts between two suspended duct ends.',fit:'The two collars slide over the joints.',end:'The overhead duct carries supply air along the gallery.',
 mask:[[45,145],[356,145],[356,249],[45,249]],anchor:'50% 49%',offset:'0, 20%, 8px',pitch:0,yaw:4,
 flow:[170,188,206,224].map(y=>'M18 '+y+' H382')
};

installations[1]={
 place:'Fashion store · Ceiling',start:'The diffuser rises towards the ceiling opening.',fit:'The faceplate aligns with the ceiling trim.',end:'Supply air spreads across the shop floor.',
 mask:[[32,150],[240,54],[357,179],[174,240]],anchor:'50% 38%',offset:'0, 25%, 95px',pitch:7,yaw:-5,
 flow:['M145 161 Q102 182 26 186','M155 184 Q125 228 59 257','M199 196 Q204 245 195 301','M231 179 Q256 213 334 240','M242 151 Q303 171 375 170']
};
installations[4]={
 place:'Mall concourse · Riser',start:'The elbow moves towards the overhead riser.',fit:'The curved fitting joins the horizontal and vertical ducts.',end:'Air turns through the bend towards the concourse.',
 mask:[[135,165],[167,164],[184,155],[200,139],[211,116],[213,79],[327,78],[326,119],[323,152],[301,214],[263,258],[228,282],[206,292],[168,301],[135,303]],anchor:'56% 48%',offset:'11%, 17%, 45px',pitch:-4,yaw:-10,
 flow:[-25,0,25].map(d=>'M'+(265+d)+' 12 V106 Q'+(265+d)+' '+(231+d)+' 129 '+(231+d)+' H12')
};
installations[2]={
 place:'Service duct · Atrium',start:'The motorised damper lines up with the duct opening.',fit:'The flange seats against the metal duct.',end:'The actuator opens the blades to regulate airflow.',
 mask:[[66,99],[325,99],[325,168],[352,168],[352,178],[369,178],[369,231],[352,231],[352,242],[325,242],[325,296],[66,296]],anchor:'49% 49%',offset:'-6%, 18%, 65px',pitch:-5,yaw:-13,
 flow:[122,168,217,266].map(x=>'M'+x+' 170 Q'+x+' 235 '+(x*1.5-100)+' 314')
};


