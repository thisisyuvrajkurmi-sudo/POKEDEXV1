// On-device recognition: mintucode/pokemon-image-recognition (MIT). No API key.
const BASE='https://huggingface.co/mintucode/pokemon-image-recognition/resolve/main/';
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
const say=text=>postMessage({text});
let ort,session,labels;
async function download(file){
 const cache=await caches.open('dex-model').catch(()=>null),hit=await cache?.match(BASE+file);
 if(hit)return hit.arrayBuffer();
 const r=await fetch(BASE+file);if(!r.ok)throw Error(`download failed (${r.status})`);
 const reader=r.body.getReader(),parts=[];let got=0,shown=0;
 for(;;){const{done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;
  if(got-shown>1e6){shown=got;say(`Downloading ${file}: ${Math.round(got/1e6)} MB`)}}
 const blob=new Blob(parts);
 await cache?.put(BASE+file,new Response(blob)).catch(()=>{});
 return blob.arrayBuffer();
}
onmessage=async({data:{pixels}})=>{try{
 say('Loading recognition engine…');
 if(!ort){ort=await import(ORT+'ort.wasm.min.mjs');ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1}
 labels||=JSON.parse(new TextDecoder().decode(await download('labels.json')));
 if(!session){const model=await download('pokemon_detector.onnx');say('Starting model…');session=await ort.InferenceSession.create(model)}
 say('Analysing…');
 const x=new Float32Array(3*224*224);
 for(let i=0;i<224*224;i++)for(let c=0;c<3;c++)x[c*224*224+i]=pixels[i*4+c]/127.5-1;
 const out=await session.run({pixel_values:new ort.Tensor('float32',x,[1,3,224,224])});
 const p=out.probs.data;let best=0;for(let i=1;i<p.length;i++)if(p[i]>p[best])best=i;
 const sure=out.is_pokemon_prob.data[0]>=.5&&p[best]>=.45;
 postMessage({match:sure?{id:labels[best].form_id}:null});
}catch(e){postMessage({error:String(e.message||e)})}};
