let worker;
export function identify(canvas,say){
 const c=document.createElement('canvas');c.width=c.height=224;
 const g=c.getContext('2d'),n=Math.min(canvas.width,canvas.height);
 g.fillStyle='#f5f5f5';g.fillRect(0,0,224,224);g.imageSmoothingQuality='high';
 g.drawImage(canvas,(canvas.width-n)/2,(canvas.height-n)/2,n,n,0,0,224,224);
 worker||=new Worker('worker.js',{type:'module'});
 return new Promise((done,fail)=>{
  let timer;
  const drop=m=>{clearTimeout(timer);worker.terminate();worker=null;fail(Error(m))};
  const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>drop('no progress for 3 minutes'),180000)};
  worker.onmessage=({data})=>{watch();if(data.text)say(data.text);else if(data.error)drop(data.error);else{clearTimeout(timer);done(data.match)}};
  worker.onerror=e=>drop(e.message||'the recognition engine crashed');
  watch();worker.postMessage({pixels:g.getImageData(0,0,224,224).data});
 });
}
