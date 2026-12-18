const $=q=>document.querySelector(q);
const scenes=[
 ['Industrial','Ductwork',$('#title p').textContent],
 ['Precision','Fabrication','Spiral, round and flat oval ducts in galvanised iron and stainless steel for your project.'],
 ['Airflow','Control','Direct airflow through your building with manual and motorised dampers, grilles and diffusers.']
];
let current=0;
const progress=$('.track div');
const film=$('.film video');
const toggle=$('#pause');
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function playback(on){
 playing=on;
 toggle.textContent=on?'\u2161':'\u25B6';
 toggle.ariaLabel=on?'Pause film':'Play film';
 if(!on){film.pause();return}
 film.play().catch(error=>{if(error.name!=='AbortError')playback(false)});
}
function change(step){
 current=(current+step+3)%3;
 const [a,b,c]=scenes[current];
 $('#count').textContent='0'+(current+1);
 $('#title').innerHTML='<h1>'+a+'<br>'+b+'<span>.</span></h1><p>'+c+'</p>';
 progress.style.transform='scaleX(0)';
 film.removeAttribute('poster');
 film.src='scene'+current+'.mp4';
 playback(true);
}
film.ontimeupdate=()=>{
 if(film.duration)progress.style.transform='scaleX('+film.currentTime/film.duration+')';
};
film.onended=()=>change(1);
$('#next').onclick=()=>change(1);
$('#prev').onclick=()=>change(-1);
toggle.onclick=()=>playback(!playing);
film.muted=true;
playback(playing);
$('#menu').onclick=()=>$('#menu').ariaExpanded=String($('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').ariaExpanded='false'};

const range=[
 ['Industrial ducts','Spiral, flat oval and stainless steel exhaust ducts for moving supply and exhaust air.','industrial-duct'],
 ['Air distribution','Aluminium grilles, slot diffusers and jet nozzles for directing conditioned air.','air-distribution-products'],
 ['Manual & motorised dampers','Adjust airflow in individual branches of a duct network by hand or with a motorised actuator.','manual-and-motorised-dampers'],
 ['Kitchen exhaust','Commercial kitchen chimneys and extraction hoods for removing heat and cooking fumes.','commercial-kitchen-chimney'],
 ['HVAC systems','Spiral air ducts and galvanised iron ducting for heating, cooling and ventilation.','hvac-system'],
 ['Ducting services','Discuss your duct layout, site dimensions and installation needs with our Pune team.','ducting-services']
];



