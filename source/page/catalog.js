// Opening the extracted files directly also works without the helper or the game.
async function loadCatalog(){
  if(location.protocol!=='file:'){
    const response=await fetch('data.json');
    if(!response.ok)throw Error('Missing catalog');
    return response.json();
  }
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.onload=resolve;
    script.onerror=reject;
    script.src='offline.js';
    document.head.append(script);
  });
  return window.offlineCatalog;
}
