const showroom = document.querySelector('#products');
const rail = showroom.querySelector('.rail');
const panel = showroom.querySelector('.spec');
const back = showroom.querySelector('.back');
const items = [
 ['Spiral duct','Round ductwork','Galvanised iron spiral duct carries air between your HVAC unit and distribution points. Specify diameter and run length.',4],
 ['Ceiling diffuser','Air distribution','Spreads supply air across a room from a ceiling outlet. Share the ceiling opening and required airflow.',1],
 ['Motorised damper','Airflow control','An electric actuator adjusts the blades to regulate air in a duct branch. Specify opening size and control requirements.',2],
 ['Exhaust hood','Commercial kitchens','Captures heat and cooking fumes above a commercial cooking line. Share the appliance layout and extraction rate.',3],
 ['Custom ducting','Fabrication & fitting','For changes in direction, send a route drawing with bend angles, clearances and connection sizes for a fabrication review.',5],
 ['Air grille','Air distribution','An aluminium grille covers the supply or return opening. Specify the wall opening and preferred blade direction.',1]
];
const numberOf = i => String(i+1).padStart(2,'0');
const buttons=items.map(([name],i)=>{
 const button=document.createElement('button');
 button.className='part';
 button.innerHTML='<img draggable="false" src="part'+i+'.webp" alt=""><small>'+numberOf(i)+'</small>'+name;
 button.onclick=()=>selectItem(i);
 button.onpointerenter=e=>{if(e.pointerType==='mouse' && !expanded) light(i)};
 button.onfocus=()=>{if(!expanded)light(i)};
 rail.append(button);
 return button;
});
let expanded=false, active=0;
function light(index){
 showroom.classList.toggle('lit',index>=0);
 buttons.forEach((b,i)=>{
  b.classList.toggle('hot',i===index);
  b.style.setProperty('--offset',index<0?0:Math.sign(i-index));
 });
 if(index>=0){
  const b=buttons[index];
  showroom.style.setProperty('--beam',(b.offsetLeft+b.offsetWidth/2+rail.offsetLeft)+'px');
 }
}
rail.onpointerleave=()=>{if(!expanded)light(-1)};
rail.onfocusout=()=>{if(!expanded)light(-1)};

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stage=showroom.querySelector('.stage'), exhibit=stage.querySelector('.exhibit');
const model=stage.querySelector('img');
function selectItem(index,fromCatalogue=false){
 const opening=!expanded;

 active=(index+items.length)%items.length;

 const base=showroom.getBoundingClientRect();
 if(opening||fromCatalogue||Math.abs(base.top)>100)showroom.scrollIntoView({block:'start'});
 expanded=true;
 light(-1);
 const [name,type,description]=items[active];
 showroom.classList.add('chosen');
 stage.hidden=back.hidden=false;
 rail.inert=true;
 showroom.querySelector('.directions').hidden=true;
 stage.querySelector('output').textContent=numberOf(active)+' / 06';
 model.src='part'+active+'.webp';
 model.alt=name;
 const copy=panel.querySelector('.copydata');
 copy.innerHTML='<div class="tag">'+type+'</div><h3>'+name+'</h3><p>'+description+'</p><dl>'+Object.entries(specs[active]).map(([k,v],i)=>'<div style="--i:'+i+'"><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
 playInstall(active);
 if(!stage.contains(document.activeElement))back.focus({preventScroll:true});
}
function resetRoom(){
 stopInstall();
 expanded=false;
 showroom.classList.remove('chosen');
 rail.inert=false;
 stage.hidden=back.hidden=true;
 showroom.querySelector('.directions').hidden=false;
 buttons[active].focus({preventScroll:true});
 light(-1);
}
back.onclick=resetRoom;
stage.querySelector('.left').onclick=()=>selectItem(active-1);
stage.querySelector('.right').onclick=()=>selectItem(active+1);
showroom.onkeydown=e=>{
 if(e.key==='Escape'&&expanded)resetRoom();
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();
  const step=e.key==='ArrowRight'?1:-1;
  if(expanded)selectItem(active+step);
  else buttons[(buttons.indexOf(document.activeElement)+step+6)%6].focus();
 }
};
let touch;
exhibit.ontouchstart=e=>touch=e.touches[0];
exhibit.ontouchend=e=>{
 const dx=touch.clientX-e.changedTouches[0].clientX;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY))selectItem(active+Math.sign(dx));
};
exhibit.onpointermove=e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 const box=exhibit.getBoundingClientRect();
 const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
 exhibit.style.setProperty('--rx',-y*13+'deg');
 exhibit.style.setProperty('--ry',x*19+'deg');
 exhibit.style.setProperty('--spot',50+x*40+'%');
};
exhibit.onpointerleave=()=>exhibit.removeAttribute('style');
new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)film.pause();
 else if(playing)film.play().catch(()=>playback(false));
}).observe(document.querySelector('#home'));

