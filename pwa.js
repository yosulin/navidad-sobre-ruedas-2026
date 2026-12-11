(() => {
'use strict';
const $=s=>document.querySelector(s),buttons=Array.from(document.querySelectorAll('[data-install]')),help=$('#install-help'),reminder=$('#install-reminder'),dialog=$('#install-dialog');
const standalone=window.matchMedia('(display-mode: standalone)'),REMINDER_KEY='navidad-2026-install-reminder';
let installPrompt=null,registration=null,preparing=false,installing=false,installedInSession=false,postponedUntil=0;
const installed=()=>installedInSession||standalone.matches||navigator.standalone===true;
function reminderDismissed(){if(postponedUntil>Date.now())return true;try{const until=Number(localStorage.getItem(REMINDER_KEY));return Number.isFinite(until)&&until>Date.now();}catch{return false;}}
function updateInstallUI(){
const isInstalled=installed();buttons.forEach(b=>b.hidden=isInstalled);
reminder.hidden=isInstalled||reminderDismissed()||!$('#app .hero-panel');
if(isInstalled){help.open=false;help.hidden=true;$('#install-status').textContent='Estás usando la guía como aplicación.';}else help.hidden=false;
}
function postponeReminder(){postponedUntil=Date.now()+24*60*60*1000;try{localStorage.setItem(REMINDER_KEY,String(postponedUntil));}catch{}reminder.hidden=true;}
$('#install-later').addEventListener('click',postponeReminder);
function openInstallHelp(){
const ua=navigator.userAgent||'',ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),platform=ios?'ios':/Android/.test(ua)?'android':'desktop';
document.querySelectorAll('[data-install-platform]').forEach(block=>block.hidden=block.dataset.installPlatform!==platform);
if(dialog&&typeof dialog.showModal==='function'){
if(!dialog.open)dialog.showModal();
}else{help.open=true;help.scrollIntoView?.({behavior:'smooth',block:'center'});}
}
$('#install-dialog-close').addEventListener('click',()=>dialog.close());
$('#install-dialog-done').addEventListener('click',()=>dialog.close());
window.addEventListener('beforeinstallprompt',event=>{
event.preventDefault();installPrompt=event;updateInstallUI();
});
window.addEventListener('appinstalled',()=>{
installPrompt=null;installedInSession=true;updateInstallUI();if(dialog.open)dialog.close();
$('#install-status').textContent='Guía instalada. Ábrela desde su icono con conexión y espera a que indique «Guía lista sin conexión».';
});
async function requestInstall(){
if(installing||installed())return;
if(!installPrompt){openInstallHelp();return;}
const prompt=installPrompt;installPrompt=null;installing=true;buttons.forEach(b=>b.disabled=true);
try{
await prompt.prompt();const choice=await prompt.userChoice;
$('#install-status').textContent=choice.outcome==='accepted'?'Instalación aceptada. Abre la guía desde su nuevo icono.':'Puedes instalarla más adelante desde el botón «Instalar» o el menú del navegador.';
if(choice.outcome==='accepted')postponeReminder();
}catch{openInstallHelp();$('#install-status').textContent='Puedes instalarla desde el menú del navegador. Consulta los pasos de tu dispositivo.';}
finally{installing=false;buttons.forEach(b=>b.disabled=false);updateInstallUI();}
}
buttons.forEach(button=>button.addEventListener('click',requestInstall));
standalone.addEventListener?.('change',updateInstallUI);
// The dashboard is re-rendered when switching sections; install controls stay outside it.
new MutationObserver(updateInstallUI).observe($('#app'),{childList:true});
updateInstallUI();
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
