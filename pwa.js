(() => {
'use strict';
const $=s=>document.querySelector(s),button=$('#install-app'),help=$('#install-help');
const standalone=window.matchMedia('(display-mode: standalone)');
let installPrompt=null,registration=null,preparing=false;
const installed=()=>standalone.matches||navigator.standalone===true;
function installState(){
  if(installed()){
    button.hidden=true;
    $('#install-status').textContent='Estás usando la guía como aplicación.';
  }
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();installPrompt=event;
  if(!installed())button.hidden=false;
});
window.addEventListener('appinstalled',()=>{
  installPrompt=null;button.hidden=true;help.open=false;
  $('#install-status').textContent='Guía instalada. Ábrela desde su icono con conexión y espera a que indique «Guía lista sin conexión».';
});
button.addEventListener('click',async()=>{
  if(!installPrompt){help.open=true;$('#install-status').textContent='Sigue los pasos para tu dispositivo que aparecen debajo.';return;}
  const prompt=installPrompt;installPrompt=null;button.disabled=true;
  try{
    await prompt.prompt();const choice=await prompt.userChoice;
    $('#install-status').textContent=choice.outcome==='accepted'?'Instalación aceptada. Abre la guía desde su nuevo icono.':'Puedes instalarla más adelante desde el menú del navegador.';
  }catch{help.open=true;$('#install-status').textContent='Puedes instalarla desde el menú del navegador. Consulta los pasos de tu dispositivo.';}
  finally{button.disabled=false;}
});
standalone.addEventListener?.('change',installState);installState();
function connectionState(){
  const offline=navigator.onLine===false,el=$('#connection-status');
  el.textContent=offline?'Sin conexión':'En línea';el.classList.toggle('is-offline',offline);
}
connectionState();
function downloadStatus(message){$('#app-offline-status').textContent=message;$('#offline-status').textContent=message;}
function activated(worker){
  if(worker.state==='activated')return Promise.resolve(worker);
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{worker.removeEventListener('statechange',changed);reject(Error('Activation timeout'));},15000);
    function changed(){
      if(worker.state==='activated'||worker.state==='redundant'){
        clearTimeout(timeout);worker.removeEventListener('statechange',changed);
        if(worker.state==='activated')resolve(worker);else reject(Error('Installation failed'));
      }
    }
    worker.addEventListener('statechange',changed);changed();
  });
}
function checkDownload(worker){
  return new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{channel.port1.close();reject(Error('Download timeout'));},15000);
    channel.port1.onmessage=event=>{clearTimeout(timeout);channel.port1.close();resolve(event.data);};
    worker.postMessage({type:'PREPARE_OFFLINE'},[channel.port2]);
  });
}
async function prepareOffline(){
  if(preparing)return;preparing=true;$('#check-offline').disabled=true;
  downloadStatus('Comprobando la descarga de la guía…');
  try{
    if(!('serviceWorker'in navigator)||location.protocol==='file:')throw Error('Unsupported');
    registration=navigator.onLine===false?await navigator.serviceWorker.getRegistration('./'):await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
    if(!registration)throw Error('Not downloaded');
    const worker=registration.installing||registration.waiting||registration.active;
    if(!worker)throw Error('No worker');
    await activated(worker);
    const status=await checkDownload(worker);
    if(!status.ready)throw Error('Missing files');
    downloadStatus('Guía lista sin conexión. Destinos, pernoctas, listas y previsión descargados.');
  }catch{
    downloadStatus(navigator.onLine===false?'Sin conexión. No se ha podido confirmar la descarga completa. Vuelve a abrir la guía con internet antes de viajar.':'No se ha completado la descarga. Comprueba la conexión y pulsa «Comprobar descarga».');
  }finally{preparing=false;$('#check-offline').disabled=false;}
}
$('#check-offline').addEventListener('click',prepareOffline);
window.addEventListener('offline',connectionState);
window.addEventListener('online',()=>{connectionState();prepareOffline();});
if('serviceWorker'in navigator&&location.protocol!=='file:')prepareOffline();
else{
  $('#check-offline').hidden=true;
  downloadStatus('Para guardar la guía sin conexión, ábrela desde su dirección web en un navegador compatible.');
}
})();
