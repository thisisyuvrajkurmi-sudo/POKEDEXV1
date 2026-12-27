const M='Xenova/clip-vit-base-patch32',V='https://dex.local/vectors-v1';
const say=text=>postMessage({text});
const unit=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
const progress_callback=p=>{if(p.status==='progress')say(`Downloading ${p.file.split('/').pop()}: ${Math.round(p.progress)}%`)};
const opt={dtype:'q8',progress_callback};
let T,vectors,eyes;
async function textVectors(list){
 const cache=await caches.open('dex-vec').catch(()=>null),hit=await cache?.match(V);
 if(hit){const v=await hit.json();if(v.length===list.length)return v}
 say('Downloading Pokémon name model…');
 const tok=await T.AutoTokenizer.from_pretrained(M,{progress_callback});
 const text=await T.CLIPTextModelWithProjection.from_pretrained(M,opt);
 const v=[];
 for(let i=0;i<list.length;i+=16){say(`Preparing Pokédex (first time only): ${Math.round(i/list.length*100)}%`);
  const{text_embeds:e}=await text(tok(list.slice(i,i+16).map(p=>`a picture of the pokemon ${p.name.replace(/-/g,' ')}`),{padding:true,truncation:true}));
  for(const row of e.tolist())v.push(unit(row))}
 await text.dispose(); // free memory before loading the image model
 await cache?.put(V,new Response(JSON.stringify(v))).catch(()=>{});
 return v;
}
onmessage=async({data:{pixels,list}})=>{try{
 say('Loading recognition engine…');
 T||=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1');
 vectors||=await textVectors(list);
 if(!eyes){say('Downloading image model…');
  eyes=[await T.AutoProcessor.from_pretrained(M),await T.CLIPVisionModelWithProjection.from_pretrained(M,opt)]}
 say('Analysing…');
 const[proc,vision]=eyes;
 const{image_embeds}=await vision(await proc(new T.RawImage(pixels,336,336,4).rgb()));
 const img=unit(image_embeds.tolist()[0]);
 postMessage({top:vectors.map((v,i)=>({...list[i],score:v.reduce((s,x,j)=>s+x*img[j],0)})).sort((a,b)=>b.score-a.score).slice(0,6)});
}catch(e){postMessage({error:String(e.message||e)})}};
