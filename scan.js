// Zero-shot recognition with CLIP, running on the device. No API key.
let ready,vectors;
const M='Xenova/clip-vit-base-patch32';
const unit=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
export async function identify(canvas,list,say){
 say('Loading recognition model…');
 const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1');
 ready||=Promise.all([T.AutoTokenizer.from_pretrained(M),T.AutoProcessor.from_pretrained(M),T.CLIPTextModelWithProjection.from_pretrained(M,{dtype:'q8'}),T.CLIPVisionModelWithProjection.from_pretrained(M,{dtype:'q8'})]).catch(e=>{ready=null;throw e});
 const[tok,proc,text,vision]=await ready;
 if(!vectors){const v=[];for(let i=0;i<list.length;i+=32){say(`Preparing Pokédex ${Math.round(i/list.length*100)}%`);
   const{text_embeds:e}=await text(tok(list.slice(i,i+32).map(p=>`a picture of the pokemon ${p.name.replace(/-/g,' ')}`),{padding:true,truncation:true}));
   for(const row of e.tolist())v.push(unit(row))}vectors=v}
 say('Analysing…');
 const{image_embeds}=await vision(await proc(T.RawImage.fromCanvas(canvas)));
 const img=unit(image_embeds.tolist()[0]);
 return vectors.map((v,i)=>({...list[i],score:v.reduce((s,x,j)=>s+x*img[j],0)})).sort((a,b)=>b.score-a.score).slice(0,6);
}
