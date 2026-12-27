// One image goes to /api/identify, which holds the key and asks Gemini.
const clean=s=>s.toLowerCase().replace('♀','f').replace('♂','m').normalize('NFD').replace(/[^a-z0-9]/g,'');
export async function identify(canvas,list){
 const r=await fetch('/api/identify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({image:canvas.toDataURL('image/jpeg',.85).split(',')[1]}),signal:AbortSignal.timeout(30000)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(d.error||'server error '+r.status);
 return d.name?list.find(p=>clean(p.name)===clean(d.name)):null;
}
