const enquiry=$('#enquiry'), request=$('#request'), receipt=$('#receipt');
const specs=[
 {'Material':'Galvanised iron','Diameter':'100–1,200 mm','Section length':'Up to 3,000 mm','Sheet thickness':'0.6–1.2 mm'},
 {'Mounting':'Ceiling','Function':'Supply air distribution','Opening size':'To suit ceiling layout','Selection input':'Required airflow per outlet'},
 {'Shape':'Rectangular','Drive':'Electric actuator','Power supply':'220 V · 50 Hz · single phase','Application':'HVAC ductwork'},
 {'Mounting':'Wall mounted','Capacity':'1,200 m³/h','Material':'Polished stainless steel','Shape':'Rectangular'},
 {'Profiles':'Round, rectangular or spiral','Fabrication':'To project drawing','Routing':'Bends and connections','Site input':'Dimensions and clearances'},
 {'Material':'Aluminium','Finish':'Powder coated','Installation':'Interior','Type':'Supply air grille'}
];
const categories=[[0,4],[1,5],[2],[3],[0,1,2,5],[4]];
range.forEach(([name,text],i)=>{
 const entry=document.createElement('details');
 entry.name='range';
 entry.open=i===0;
 entry.innerHTML='<summary>'+name+'</summary><p>'+text+'</p>';
 categories[i].forEach(id=>{
  const b=document.createElement('button');
  b.textContent=items[id][0]+' +';
  b.onclick=()=>selectItem(id,true);
  entry.append(b);
 });
 $('#list').append(entry);
});


const select=request.elements.product, flight=$('#flight'), title=$('#quoteTitle');
const dismiss=enquiry.querySelector('.dismiss');
let stopFlight, busy=false;
['Select a product',...items.map(x=>x[0]),'HVAC systems','Ducting services','Other enquiry'].forEach((name,i)=>select.add(new Option(name,i?name:'')));
function quote(index){
 receipt.hidden=flight.hidden=true;
 request.hidden=false;
 select.selectedIndex=index+1;
 title.innerHTML='Request a quote<span>.</span>';
 request.querySelector('[role=alert]').textContent='';
 enquiry.showModal();
 enquiry.scrollTop=0;
 if(!reduced.matches)loadEarth();
}
document.querySelectorAll('.quote').forEach(b=>b.onclick=()=>quote(panel.contains(b)?active:-1));
dismiss.onclick=$('#receipt button').onclick=()=>enquiry.close();
enquiry.oncancel=e=>{if(busy)e.preventDefault()};
enquiry.onclose=()=>stopFlight?.();
function confirmQuote(product,ref){
 stopFlight?.();
 flight.hidden=true;
 title.textContent='Quote received';
 receipt.hidden=false;
 $('#receipt p').textContent=product+' · '+ref+'\nThank you. The team will get in touch using your contact details.';
 $('#receipt button').focus();
}
request.onsubmit=async e=>{
 e.preventDefault();
 if(busy)return;
 const submit=request.querySelector('button'),error=request.querySelector('[role=alert]');
 const data=Object.fromEntries([...new FormData(request)].map(([k,v])=>[k,v.trim()]));
 const digits=data.phone.replace(/\D/g,'').length;
 if(digits<7||digits>15||/[^+\d ()-]/.test(data.phone)){error.textContent='Enter a phone number with 7 to 15 digits.';return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){error.textContent='Enter a complete email address.';return}
 if(!/^[1-9][0-9]{0,5}$/.test(data.quantity)){error.textContent='Quantity must be a whole number between 1 and 999999.';return}
 if(['city','details','name'].some(k=>!data[k])){error.textContent='Please complete every required field.';return}
 busy=submit.disabled=dismiss.disabled=true;
 submit.textContent='Submitting…';
 error.textContent='';
 let ref;
 try{
  if(!request.querySelector('input[name="form-name"]'))throw Error('Form detection is disabled');
  ref='SK-'+crypto.randomUUID().slice(0,8).toUpperCase();
  const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({...data,reference:ref,'form-name':'quote'}),signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error();
 }catch{
  error.textContent='Could not confirm your submission. Please retry or call 079 4254 8812.';
  return;
 }finally{
  busy=submit.disabled=dismiss.disabled=false;
  submit.textContent='Submit Quote Request';
 }
 request.reset();request.hidden=true;
 const done=()=>confirmQuote(data.product,ref);
 if(reduced.matches)return done();
 flight.hidden=false;
 title.textContent='Quote journey';
 const skip=$('#flight button');
 skip.onclick=done;
 skip.focus();
 try{
  const points=await loadEarth();
  if(enquiry.open&&!flight.hidden)stopFlight=drawDelivery($('#flight canvas'),points,done);
 }catch{done()}
};
