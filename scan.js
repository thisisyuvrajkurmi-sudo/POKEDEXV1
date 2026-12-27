// Recognition runs in a background worker, so the screen never freezes.
let worker;
export function identify(canvas,list,say){
 worker||=new Worker('worker.js',{type:'module'});
 return new Promise((done,fail)=>{
  let timer;
  const drop=m=>{clearTimeout(timer);worker.terminate();worker=null;fail(Error(m))};
  const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>drop('no progress for 3 minutes; the phone may be low on memory or the network is blocking the download'),180000)};
  worker.onmessage=({data})=>{watch();if(data.text)say(data.text);else if(data.error)drop(data.error);else{clearTimeout(timer);done(data.top)}};
  worker.onerror=e=>drop(e.message||'the recognition engine crashed');
  watch();
  worker.postMessage({pixels:canvas.getContext('2d').getImageData(0,0,336,336).data,list});
 });
}
