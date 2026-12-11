(() => {
'use strict';
const T=window.TRIP, $=s=>document.querySelector(s), KEY='navidad-2026-v1';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(url,label,cls='')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const maps=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const dateLabel=d=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'Europe/Madrid'}).format(new Date(d+'T12:00:00Z'));
const countries={FR:'Francia',DE:'Alemania',LU:'Luxemburgo'};
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let state={visits:{},checks:{},budget:{}}, storageOK=true, weatherCache=null;
try { const saved=JSON.parse(localStorage.getItem(KEY)||'null'); if(saved&&typeof saved==='object') state={visits:saved.visits||{},checks:saved.checks||{},budget:saved.budget||{}}; weatherCache=JSON.parse(localStorage.getItem(KEY+'-weather')||'null'); } catch { storageOK=false; }
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageOK=false;} $('#storage-status').textContent=storageOK?'Guardado en este navegador.':'El navegador no permite guardar los cambios. Puedes exportar una copia.';}
function driving(day){const p=new URLSearchParams({api:'1',origin:day.from,destination:day.to,travelmode:'driving'});if(day.via.length)p.set('waypoints',day.via.join('|'));return'https://www.google.com/maps/dir/?'+p;}
$('#days').innerHTML=T.days.map(d=>`<article class="day"><div class="day-date">${esc(d.day.slice(0,3))}<strong>${d.n}</strong>dic</div><div><h3>${d.cities.length?`<a href="#city-${d.cities[0]}">${esc(d.title)}</a>`:esc(d.title)}</h3><span class="tag">${esc(d.distance)}</span><span class="tag">${esc(d.time)} de conducción</span><p>${esc(d.plan)}</p><p><strong>Noche:</strong> ${esc(d.sleep)}</p>${external(driving(d),'Navegar esta etapa')}</div></article>`).join('');
// Diagram of the sequence, deliberately not a road map or a navigation aid.
const stops=[['Donostia',70,540,null],['Clermont-Ferrand',220,420,'clermont'],['Montbéliard',370,370,'montbeliard'],['Mulhouse',435,310,'mulhouse'],['Colmar',395,260,'colmar'],['Friburgo',455,220,'freiburg'],['Europa-Park',405,175,'europapark'],['Estrasburgo',405,120,'strasbourg'],['Nancy',285,165,'nancy'],['Metz',280,105,'metz'],['Luxemburgo',290,40,'luxembourg'],['Reims',145,150,'reims'],['Chartres',85,280,'chartres']];
$('#map-drawing').innerHTML=`<svg viewBox="0 0 520 580" role="img" aria-label="Esquema de las paradas del viaje desde Donostia y regreso"><path d="M65 495 60 290 150 250 128 165 195 80 255 40 310 25 350 70 385 65 455 125 460 340 370 460 215 525Z" fill="#d5e2d7" stroke="#c5d5c8" stroke-width="2"/><text x="185" y="310" class="country">FRANCIA</text><text x="360" y="80" class="country">ALEMANIA</text><path d="${stops.map((s,i)=>(i?'L':'M')+s[1]+' '+s[2]).join(' ')} L70 540" fill="none" stroke="#a57635" stroke-width="3" stroke-dasharray="6 5"/>${stops.map((s,i)=>`${s[3]?`<a href="#city-${s[3]}" aria-label="${esc(s[0])}">`:'<g>'}<circle cx="${s[1]}" cy="${s[2]}" r="13" fill="#164b3d" stroke="#fff" stroke-width="3"/><text x="${s[1]}" y="${s[2]+5}" text-anchor="middle" style="font-size:13px;fill:white">${i+1}</text>${s[3]?'</a>':'</g>'}`).join('')}<text x="42" y="575">DONOSTIA</text><text x="210" y="570" style="font-size:14px">El camino también es el viaje.</text></svg><div class="map-legend">${stops.map((s,i)=>s[3]?`<a href="#city-${s[3]}">${i+1}. ${esc(s[0])}</a>`:'').join('')}</div>`;
const drawing=$('#map-drawing');
drawing.insertAdjacentHTML('beforebegin','<div class="map-controls"><button class="button secondary" id="map-toggle">Abrir mapa geográfico</button><label class="map-heritage-label"><input type="checkbox" id="show-map-heritage" checked> UNESCO cercanos</label></div><div id="geo-map" class="geo-map" hidden aria-label="Mapa geográfico de los destinos"></div><p id="map-status" class="small" role="status"></p>');
let geoMap=null, mapLoading=false, heritageLayer=null;
$('#show-map-heritage').addEventListener('change',e=>{if(!geoMap||!heritageLayer)return;if(e.target.checked)heritageLayer.addTo(geoMap);else geoMap.removeLayer(heritageLayer);});
$('#map-toggle').addEventListener('click',async()=>{
const btn=$('#map-toggle'),box=$('#geo-map');
if(geoMap){const show=box.hidden;box.hidden=!show;drawing.hidden=show;btn.textContent=show?'Ver esquema de etapas':'Abrir mapa geográfico';if(show)geoMap.invalidateSize();return;}
if(mapLoading)return;mapLoading=true;btn.disabled=true;$('#map-status').textContent='Cargando mapa…';
try{
if(!window.L){const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css);await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.onload=resolve;script.onerror=reject;document.head.append(script);});}
box.hidden=false;drawing.hidden=true;
geoMap=L.map(box,{scrollWheelZoom:false});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(geoMap);
const coords=[[43.3183,-1.9812],...T.cities.map(c=>[c.lat,c.lon]),[49.545,6.367]];
L.circleMarker(coords[0],{radius:7,color:'#164b3d',fillOpacity:1}).addTo(geoMap).bindPopup('Donostia · salida y regreso');
T.cities.forEach(c=>L.circleMarker([c.lat,c.lon],{radius:7,color:T.heritage.some(h=>h.kind==='planned'&&h.city===c.id)?'#a57635':'#164b3d',fillOpacity:.9}).addTo(geoMap).bindPopup('<a href="#city-'+c.id+'">'+esc(c.name)+'</a><br>'+dateLabel(c.date)));
L.circleMarker(coords[coords.length-1],{radius:7,color:'#a57635',fillOpacity:1}).addTo(geoMap).bindPopup('Remich · pernocta del 18');
heritageLayer=L.layerGroup(T.heritage.filter(h=>h.kind!=='planned').map(h=>L.circleMarker([h.lat,h.lon],{radius:6,color:'#a57635',fillColor:'#f6d88c',fillOpacity:1,weight:2}).bindPopup('<a href="#'+h.id+'">'+esc(h.name)+'</a><br>UNESCO · parada opcional')));
if($('#show-map-heritage').checked)heritageLayer.addTo(geoMap);
geoMap.fitBounds(L.latLngBounds(coords),{padding:[25,25]});btn.textContent='Ver esquema de etapas';$('#map-status').textContent='Mapa: verde = destino; dorado = UNESCO en destino; dorado claro = oportunidad UNESCO opcional. Las rutas por carretera se abren en los enlaces de navegación. Requiere conexión.';
}catch{box.hidden=true;drawing.hidden=false;$('#map-status').textContent='No se ha podido cargar el mapa. El esquema y los enlaces de navegación siguen disponibles.';}finally{mapLoading=false;btn.disabled=false;}
});

// The diagram is intentionally schematic, so no implied map accuracy.
$('.route-map .small').textContent='Esquema de las etapas, sin escala. Las líneas no representan carreteras. Toca una parada para abrir su guía.';
const heritageForCity=c=>T.heritage.filter(h=>h.kind==='planned'&&h.city===c.id);
function heritageBadge(c){const direct=heritageForCity(c);if(direct.length)return '<a class="heritage-badge" href="#unesco">Patrimonio Mundial UNESCO</a>';const near=T.heritage.some(h=>h.near?.includes(c.id));return near?'<a class="heritage-badge nearby" href="#unesco">UNESCO en los alrededores</a>':'';}
let filter='all';
function renderCities(){
const term=normalize($('#city-search').value), pending=$('#pending-only').checked;
const cities=T.cities.filter(c=>(filter==='all'||c.country===filter)&&(!pending||!state.visits[c.id])&&(!$('#unesco-only').checked||heritageForCity(c).length>0)&&normalize(JSON.stringify(c)).includes(term));
$('#city-grid').innerHTML=cities.map(c=>`<article class="city ${state.visits[c.id]?'done':''}" id="city-${c.id}"><div class="city-top"><p class="city-country">${countries[c.country]} · ${dateLabel(c.date)}</p><h3>${esc(c.name)}</h3>${heritageBadge(c)}${c.optional?'<span class="tag warn">Visita opcional</span>':''}<p class="city-intro">${esc(c.subtitle)}</p></div><div class="city-body"><p>${esc(c.intro)}</p><h4>Qué ver</h4><ul>${c.see.map(v=>`<li>${external(maps(v[0]+' '+c.name),v[0])}<br>${esc(v[1])}</li>`).join('')}</ul><h4>Qué probar</h4><p>${esc(c.food)}</p><details><summary>Con la cámara</summary><p>${esc(c.photo[1])}</p>${external(maps(c.photo[0]),'Localizar el rincón fotográfico')}</details><details><summary>Una historia para el camino</summary><p>${esc(c.story)}</p></details><details><summary>Si llueve</summary><p>${esc(c.rain)}</p></details><p style="margin:18px 0 0">${external(c.official,'Consultar información oficial')}</p></div><div class="city-footer"><label><input type="checkbox" data-visit="${c.id}" ${state.visits[c.id]?'checked':''}> Visitado</label><a href="#sleep-${c.id}" class="sleep-jump">Pernoctas</a>${external(maps(c.name),'Ver en Maps')}</div></article>`).join('');
$('#no-results').hidden=cities.length>0;
$('#visit-progress').textContent=`${T.cities.filter(c=>state.visits[c.id]).length} de ${T.cities.length} destinos visitados · ${cities.length} fichas visibles`;
}
$('#city-search').addEventListener('input',renderCities);$('#pending-only').addEventListener('change',renderCities);$('#unesco-only').addEventListener('change',renderCities);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});renderCities();}));
$('#city-grid').addEventListener('change',e=>{if(!e.target.dataset.visit)return;state.visits[e.target.dataset.visit]=e.target.checked;save();if($('#pending-only').checked)renderCities();else{e.target.closest('.city').classList.toggle('done',e.target.checked);$('#visit-progress').textContent=`${T.cities.filter(c=>state.visits[c.id]).length} de ${T.cities.length} destinos visitados`;}});
// Clear filters when a route link points to a hidden destination.
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#city-"]');if(!a)return;filter='all';$('#city-search').value='';$('#pending-only').checked=false;$('#unesco-only').checked=false;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter==='all');b.setAttribute('aria-pressed',String(b.dataset.filter==='all'));});renderCities();});
renderCities();
const sleepGroups=T.sleepGroups, lodgings=T.lodgings;
$('#sleep-destination').innerHTML='<option value="">Seleccionar destino</option>'+sleepGroups.map(g=>'<option value="'+g.id+'">'+esc(g.name)+'</option>').join('');
$('#sleep-grid').innerHTML=sleepGroups.map((g,i)=>`<details class="sleep-group" id="sleep-${g.id}" ${i===0?'open':''}><summary><span>${esc(g.name)}<small>${esc(g.plan)}</small></span><span class="tag">${g.options.length} opciones</span></summary><p class="group-note">${esc(g.note)}</p><div class="sleep-options">${g.options.map(id=>{const s=lodgings[id];const route='https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:g.name,destination:s.query,travelmode:'driving'});return `<article class="sleep-option"><span class="tag">${esc(s.kind)}</span><h3>${esc(s.name)}</h3><p class="sleep-place">${esc(s.place)}</p><dl><dt>Control y gestión</dt><dd>${esc(s.control)}</dd><dt>En diciembre</dt><dd>${esc(s.winter)}</dd><dt>Llegada</dt><dd>${esc(s.arrival)}</dd><dt>Servicios</dt><dd>${esc(s.services)}</dd><dt>En familia</dt><dd>${esc(s.family)}</dd></dl><p class="sleep-caution">${esc(s.caution)}</p><div class="links">${external(s.url,'Fuente y condiciones')}${s.extra?external(s.extra,'Contrastar ficha'):''}${external(route,'Trayecto y distancia desde '+g.name)}</div></article>`;}).join('')}</div>${g.excluded?`<p class="sleep-excluded"><strong>Descartados o condicionados:</strong> ${esc(g.excluded)}</p>`:''}</details>`).join('');
$('#sleep-destination').addEventListener('change',e=>{const group=document.getElementById('sleep-'+e.target.value);if(!group)return;group.open=true;group.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
document.addEventListener('click',e=>{const a=e.target.closest('a.sleep-jump');if(!a)return;const group=document.querySelector(a.getAttribute('href'));if(group)group.open=true;});
const heritageTypes={planned:'En el destino previsto',near:'Cerca de una etapa',return:'Corredor del regreso',detour:'Desvío que requiere tiempo'};
$('#heritage-grid').innerHTML=T.heritage.map(h=>`<article class="heritage-card" id="${h.id}" data-heritage-kind="${h.kind}"><span class="heritage-badge">Patrimonio Mundial · ${h.year}</span><p class="heritage-stage">${esc(h.stage)}</p><h3>${esc(h.name)}</h3><span class="tag ${h.kind==='detour'?'warn':''}">${heritageTypes[h.kind]}</span><p>${esc(h.where)}</p><h4>Para una pausa familiar</h4><p>${esc(h.family)}</p><p class="heritage-pause">${esc(h.pause)}</p><div class="links">${external(h.url,'Ficha oficial UNESCO')}${external(maps(h.query),'Localizar visita')}${h.kind!=='planned'?external(maps('station service carburant '+h.query),'Buscar combustible cerca'):''}</div></article>`).join('');
document.querySelectorAll('[data-heritage-filter]').forEach(btn=>btn.addEventListener('click',()=>{const f=btn.dataset.heritageFilter;document.querySelectorAll('[data-heritage-filter]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});document.querySelectorAll('.heritage-card').forEach(card=>{card.hidden=f!=='all'&&(f==='planned'?card.dataset.heritageKind!=='planned':card.dataset.heritageKind==='planned');});}));

const checkIds=[];
function checkItem(id,title,description='',url=''){checkIds.push(id);return`<label class="check-item"><input type="checkbox" data-check="${id}" ${state.checks[id]?'checked':''}><span><span class="check-title">${esc(title)}</span>${description?`<span class="small">${esc(description)}</span>`:''}${url?external(url,'Abrir web oficial o ficha'):''}</span></label>`;}
$('#reservations').innerHTML=T.reservations.map((r,i)=>checkItem('r'+i,...r)).join('');
$('#packing').innerHTML=Object.entries(T.packing).map(([group,items],g)=>`<details class="packing-group" ${g===0?'open':''}><summary>${esc(group)}</summary>${items.map((v,i)=>checkItem('p'+g+'-'+i,v)).join('')}</details>`).join('');
function checksProgress(){$('#check-progress').textContent=`${checkIds.filter(id=>state.checks[id]).length} de ${checkIds.length} preparativos completados`;}checksProgress();
$('#preparativos').addEventListener('change',e=>{if(!e.target.dataset.check)return;state.checks[e.target.dataset.check]=e.target.checked;save();checksProgress();});
const currency=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
function updateBudget(){let total=0;document.querySelectorAll('#budget-form input').forEach(el=>{const n=Number(el.value);if(Number.isFinite(n)&&n>=0)total+=n;});$('#budget-total').textContent=currency(total);$('#budget-daily').textContent=currency(total/9);}
document.querySelectorAll('#budget-form input').forEach(el=>{const v=state.budget[el.name];if(typeof v==='number'&&v>=0&&Number.isFinite(v))el.value=v;el.addEventListener('input',()=>{const n=Number(el.value);if(el.value===''||!Number.isFinite(n)||n<0)delete state.budget[el.name];else state.budget[el.name]=n;updateBudget();save();});});updateBudget();
$('#budget-form').addEventListener('submit',e=>e.preventDefault());
$('#export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mis-listas-navidad-2026.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);});
$('#import').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>100000)throw Error();const v=JSON.parse(await file.text());if(v.version!==1||!v.visits||!v.checks||!v.budget||Array.isArray(v.visits)||Array.isArray(v.checks)||Array.isArray(v.budget))throw Error();const restored={visits:{},checks:{},budget:{}};T.cities.forEach(c=>{if(typeof v.visits[c.id]==='boolean')restored.visits[c.id]=v.visits[c.id];});checkIds.forEach(k=>{if(typeof v.checks[k]==='boolean')restored.checks[k]=v.checks[k];});document.querySelectorAll('#budget-form input').forEach(el=>{const n=v.budget[el.name];if(typeof n==='number'&&Number.isFinite(n)&&n>=0)restored.budget[el.name]=n;el.value=restored.budget[el.name]??'';});state=restored;save();renderCities();document.querySelectorAll('[data-check]').forEach(el=>el.checked=!!state.checks[el.dataset.check]);checksProgress();updateBudget();$('#storage-status').textContent='Copia restaurada en este navegador.';}catch{$('#storage-status').textContent='No se ha podido restaurar: selecciona una copia válida de esta guía.';}e.target.value='';});
$('#source-links').innerHTML=T.sources.map(s=>external(s[1],s[0])).join('');
$('#print').addEventListener('click',()=>window.print());
let openBeforePrint=[];window.addEventListener('beforeprint',()=>{openBeforePrint=Array.from(document.querySelectorAll('details')).map(d=>[d,d.open]);openBeforePrint.forEach(([d])=>d.open=true);});window.addEventListener('afterprint',()=>openBeforePrint.forEach(([d,open])=>d.open=open));
// WMO codes and original SVG icons: available offline without an icon library.
function weatherInfo(code){
if(code===0)return{kind:'sun',label:'Despejado'};
if(code===1)return{kind:'partly',label:'Mayormente despejado'};
if(code===2)return{kind:'partly',label:'Nubes y claros'};
if(code===3)return{kind:'cloud',label:'Cubierto'};
if([45,48].includes(code))return{kind:'fog',label:'Niebla'};
if([56,57,66,67].includes(code))return{kind:'ice',label:'Lluvia engelante'};
if([51,53,55].includes(code))return{kind:'drizzle',label:'Llovizna'};
if([61,63,65,80,81,82].includes(code))return{kind:'rain',label:'Lluvia'};
if([71,73,75,77,85,86].includes(code))return{kind:'snow',label:'Nieve'};
if([95,96,97,99].includes(code))return{kind:'storm',label:'Tormentas'};
return{kind:'unknown',label:'Sin previsión'};
}
function weatherIcon(kind){
const sun='<g stroke="#bf811c" fill="none"><circle cx="25" cy="24" r="10" fill="#f8d678"/><path d="M25 6v5m0 26v5M7 24h5m26 0h5M12 11l4 4m18 18 4 4M12 37l4-4m18-18 4-4"/></g>';
const cloud='<path d="M18 43a10 10 0 0 1-1-20 14 14 0 0 1 27-1 11 11 0 1 1 3 21Z" fill="#e2eced" stroke="#547779"/>';
let shape=cloud;
if(kind==='sun')shape='<g transform="translate(7 7)">'+sun+'</g>';
if(kind==='partly')shape=sun+cloud;
if(kind==='rain'||kind==='ice')shape+='<path d="m23 49-3 7m13-7-3 7m13-7-3 7" stroke="#3182b4"/>';
if(kind==='drizzle')shape+='<g fill="#3182b4" stroke="none"><circle cx="22" cy="52" r="2"/><circle cx="32" cy="56" r="2"/><circle cx="42" cy="52" r="2"/></g>';
if(kind==='snow'||kind==='ice')shape+='<path d="M32 46v14m-6-10 12 6m-12 0 12-6" stroke="#3182b4"/>';
if(kind==='fog')shape='<path d="M14 25a10 10 0 0 1 18-7 10 10 0 0 1 18 7" fill="none" stroke="#547779"/><path d="M10 33h44M16 42h32M10 51h44" stroke="#78918d"/>';
if(kind==='storm')shape+='<path d="m33 41-9 12h8l-3 9 14-15h-9l5-6" fill="#efc260" stroke="#ad761b"/>';
if(kind==='unknown')shape='<circle cx="32" cy="32" r="23" fill="#f1f5f2" stroke="#91a39a"/><path d="M26 25a6 6 0 1 1 9 5c-3 2-3 3-3 7m0 6h.01" fill="none" stroke="#647d71"/>';
return'<svg class="weather-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>';
}
const weatherNumber=n=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(n);
const probability=n=>Number.isFinite(n)&&n>=0&&n<=100?n:null;
const millimetres=n=>Number.isFinite(n)&&n>=0?n:null;
function hourlyForDate(hourly,date){
// Open-Meteo stamps accumulated precipitation at the END of each hour.
// Shift the sample so 12–13 h uses 13:00, including next midnight for 23–24 h.
const nextDay=new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
return Array.from({length:24},(_,hour)=>{
const end=hour===23?nextDay+'T00:00':date+'T'+String(hour+1).padStart(2,'0')+':00';
const i=hourly?.time?.indexOf(end)??-1;
return{hour,rain:i<0?null:probability(hourly.precipitation_probability?.[i]),mm:i<0?null:millimetres(hourly.precipitation?.[i])};
});
}
function hourText(h){return String(h).padStart(2,'0')+'–'+String(h+1).padStart(2,'0')+' h';}
function hourDetail(h){return hourText(h.hour)+' · '+(h.rain==null?'probabilidad sin dato':Math.round(h.rain)+' %')+' · '+(h.mm==null?'cantidad sin dato':weatherNumber(h.mm)+' mm');}
function rainChart(c,f){
const hours=Array.isArray(f.hours)?Array.from({length:24},(_,hour)=>{
const h=f.hours.find(v=>v.hour===hour);
return{hour,rain:probability(h?.rain),mm:millimetres(h?.mm)};
}):[];
if(!hours.some(h=>h.rain!==null||h.mm!==null))return'<p class="weather-unavailable">Sin detalle por horas para esta fecha. Pulsa «Consultar previsión» para actualizar.</p>';
const selected=hours[12],plotX=8,plotWidth=260,step=plotWidth/24;
const x=hour=>plotX+(hour+.5)*step,y=rain=>120-rain;
// Break the curve across missing samples; an unknown hour is never drawn as dry.
const segments=[];let segment=[];
hours.forEach(h=>{if(h.rain===null){if(segment.length)segments.push(segment);segment=[];}else segment.push(h);});
if(segment.length)segments.push(segment);
const areas=segments.map(part=>{
const path=part.map((h,i)=>(i?'L':'M')+x(h.hour)+','+y(h.rain)).join(' ');
return`<path class="rain-area" d="${path} L${x(part[part.length-1].hour)},120 L${x(part[0].hour)},120Z"/><path class="rain-line" d="${path}"/>`;
}).join('');
const points=hours.map(h=>h.rain===null?`<rect class="rain-gap" x="${plotX+h.hour*step}" y="20" width="${step}" height="100"><title>${esc(hourDetail(h))}</title></rect>`:`<circle class="rain-point${h.hour===12?' selected':''}" data-hour="${h.hour}" cx="${x(h.hour)}" cy="${y(h.rain)}" r="0"><title>${esc(hourDetail(h))}</title></circle>`).join('');
return`<div class="rain-hourly"><div class="rain-heading"><h4>Lluvia por horas</h4><span>Probabilidad · %</span></div><svg class="rain-chart" viewBox="0 0 320 152" role="img" aria-label="Probabilidad de precipitación por horas en ${esc(c.name)}, ${dateLabel(c.date)}. Usa el selector inferior para consultar cada hora.">${[0,20,40,60,80,100].map(v=>`<line class="rain-gridline" x1="8" x2="268" y1="${120-v}" y2="${120-v}"/><text x="282" y="${124-v}">${v} %</text>`).join('')}${areas}${points}${[0,6,12,18,23].map(h=>`<text x="${x(h)}" y="143" text-anchor="middle">${String(h).padStart(2,'0')}</text>`).join('')}</svg><label class="rain-selector" for="hour-${esc(c.id)}">Desliza para elegir hora<input id="hour-${esc(c.id)}" type="range" min="0" max="23" step="1" value="12" data-weather-hour="${esc(c.id)}" aria-label="Hora de la previsión de ${esc(c.name)}" aria-valuetext="${esc(hourDetail(selected))}" aria-controls="hour-detail-${esc(c.id)}"></label><output class="rain-readout" id="hour-detail-${esc(c.id)}" for="hour-${esc(c.id)}">${esc(hourDetail(selected))}</output>${hours.some(h=>h.rain===null)?'<p class="rain-missing">Huecos grises: probabilidad sin dato.</p>':''}</div>`;
}
function renderWeather(items=[],stamp=null){
$('#weather-grid').innerHTML=T.cities.filter(c=>!c.optional).map(c=>{
const f=items.find(v=>v.id===c.id),info=weatherInfo(f?.code);
return`<article class="weather-card" data-weather-city="${esc(c.id)}"><div class="weather-card-heading"><div><h3>${esc(c.name)}</h3><p>${dateLabel(c.date)}</p></div>${weatherIcon(info.kind)}</div>${f?`<div class="weather-summary"><div><strong class="weather-temperature">${Math.round(f.max)}° <span>/ ${Math.round(f.min)}°</span></strong><p class="weather-condition">${esc(info.label)}</p><p class="weather-temp-key">Máxima / mínima</p></div></div><div class="weather-metrics"><span><span aria-hidden="true">☂</span> Prob. máx. <b>${probability(f.rain)===null?'sin dato':Math.round(f.rain)+' %'}</b></span><span><span aria-hidden="true">↝</span> Viento <b>${Number.isFinite(f.wind)?Math.round(f.wind)+' km/h':'sin dato'}</b></span></div>${rainChart(c,f)}`:'<p class="weather-unavailable"><b>Sin previsión</b> para esta fecha. Consulta el tiempo para comprobar su disponibilidad.</p>'}</article>`;
}).join('');
if(stamp)$('#weather-status').textContent='Última consulta: '+new Date(stamp).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})+' (hora de Madrid). Previsión sujeta a cambios.';
}
$('#weather-grid').addEventListener('input',e=>{
const input=e.target.closest('[data-weather-hour]');if(!input)return;
const hour=Number(input.value),f=weatherCache?.items?.find(v=>v.id===input.dataset.weatherHour);
const raw=f?.hours?.find(v=>v.hour===hour);
const h={hour,rain:probability(raw?.rain),mm:millimetres(raw?.mm)},text=hourDetail(h);
input.setAttribute('aria-valuetext',text);
document.getElementById('hour-detail-'+input.dataset.weatherHour).textContent=text;
input.closest('.weather-card').querySelectorAll('.rain-point').forEach(bar=>bar.classList.toggle('selected',Number(bar.dataset.hour)===hour));
});
renderWeather(weatherCache?.items||[],weatherCache?.stamp);
async function loadWeather(){
const btn=$('#refresh-weather');if(btn.disabled)return;btn.disabled=true;$('#weather-status').textContent='Consultando el tiempo y la lluvia por horas en las fechas de la ruta…';
try{
const cs=T.cities;
const params=new URLSearchParams({latitude:cs.map(c=>c.lat).join(','),longitude:cs.map(c=>c.lon).join(','),daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,wind_speed_10m_max',hourly:'precipitation_probability,precipitation',timezone:'Europe/Madrid',forecast_days:'16',precipitation_unit:'mm',wind_speed_unit:'kmh'});
const res=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:AbortSignal.timeout(15000)});
if(!res.ok)throw Error();
const raw=await res.json(),data=Array.isArray(raw)?raw:[raw];if(data.length!==cs.length)throw Error();
const items=[];
cs.forEach((c,i)=>{
const d=data[i]?.daily,index=d?.time?.indexOf(c.date)??-1;if(index<0)return;
const min=d.temperature_2m_min?.[index],max=d.temperature_2m_max?.[index],code=d.weather_code?.[index];
if(!Number.isFinite(min)||!Number.isFinite(max)||!Number.isFinite(code))return;
items.push({id:c.id,min,max,code,rain:probability(d.precipitation_probability_max?.[index]),wind:d.wind_speed_10m_max?.[index],hours:hourlyForDate(data[i]?.hourly,c.date)});
});
weatherCache={stamp:new Date().toISOString(),items};
try{localStorage.setItem(KEY+'-weather',JSON.stringify(weatherCache));}catch{}
renderWeather(items,weatherCache.stamp);
if(!items.length)$('#weather-status').textContent+=' El servicio no ofrece datos para las fechas del viaje.';
}catch{
renderWeather(weatherCache?.items||[],weatherCache?.stamp);
$('#weather-status').textContent=(weatherCache?'Se muestra la última consulta guardada ('+new Date(weatherCache.stamp).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})+'). ':'')+'No se ha podido actualizar. Comprueba la conexión o vuelve a intentarlo.';
}finally{btn.disabled=false;}
}
$('#refresh-weather').addEventListener('click',loadWeather);
// Load when the section comes into view, retaining a recent hourly cache offline.
const needsWeather=()=>!weatherCache?.stamp||Date.now()-Date.parse(weatherCache.stamp)>30*60*1000||!weatherCache.items?.some(f=>f.hours?.some(h=>h.rain!==null||h.mm!==null));
if('IntersectionObserver'in window){
const weatherObserver=new IntersectionObserver(entries=>{
if(!entries.some(entry=>entry.isIntersecting))return;
weatherObserver.disconnect();if(needsWeather())loadWeather();
},{rootMargin:'200px'});
weatherObserver.observe($('#tiempo'));
}else if(needsWeather())loadWeather();
save();
if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('#offline-status').textContent='Guía y listas guardadas para abrir sin conexión en este navegador. Las fotografías, la previsión nueva y los enlaces externos necesitan internet.';}).catch(()=>{$('#offline-status').textContent='No se pudo activar la lectura sin conexión. Puedes imprimir la guía.';});}
else $('#offline-status').textContent='Para activar la lectura sin conexión, abre la guía desde su servidor web.';
})();

