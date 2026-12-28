import {identify} from './scan.js';
const API='https://pokeapi.co/api/v2/',view=document.getElementById('view');
const art=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const idOf=u=>+u.split('/').filter(Boolean).pop(),nice=s=>s.replace(/-/g,' ');
const get=async p=>{const r=await fetch(p.startsWith('http')?p:API+p);if(!r.ok)throw Error('not found');return r.json()};
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]||'{}');localStorage[k]=JSON.stringify(v)}catch{return{}}};
let sound,announce=false,muted=!!store('pref').muted,stream,all;
const beep=(f=660,d=.12)=>{if(muted)return;const a=beep.a||=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d)};
const species=async()=>all||=(await get('pokemon-species?limit=2000')).results.map(s=>({id:idOf(s.url),name:s.name}));
const card=p=>`<a class="card" href="#/p/${p.id}"><img loading="lazy" src="${art(p.id)}" alt="">#${p.id}<br>${nice(p.name)}</a>`;
const $=s=>view.querySelector(s);

async function home(){
 const mine=Object.values(store('dex')).sort((a,b)=>b.date-a.date);
 view.innerHTML=`<h2>Ready to scan</h2><p>${mine.length} discovered</p><a class="btn big" href="#/scan">Scan Pokémon</a><form><input placeholder="Name or number" aria-label="Search"></form><div class="row"><button id="rand">Random Pokémon</button><a class="btn" href="#/all">Encyclopedia</a></div><h3>Recent</h3><div class="grid">${mine.slice(0,6).map(card).join('')||'Nothing yet. Scan or open a Pokémon and save it.'}</div>`;
 $('form').onsubmit=e=>{e.preventDefault();const q=$('input').value.trim().toLowerCase().replace(/ /g,'-');if(q)location.hash='#/p/'+q};
 $('#rand').onclick=async()=>{const l=await species();location.hash='#/p/'+l[Math.random()*l.length|0].id};
}

async function list(){
 const l=await species(),types=(await get('type')).results.filter(t=>idOf(t.url)<19);
 let shown=40,rows=l;
 view.innerHTML=`<input placeholder="Search name or number" aria-label="Search"><div class="row"><select id="t"><option value="">All types</option>${types.map(t=>`<option>${t.name}</option>`).join('')}</select><select id="g"><option value="">All generations</option>${[1,2,3,4,5,6,7,8,9].map(n=>`<option value="${n}">Gen ${n}</option>`).join('')}</select><select id="s"><option value="id">By number</option><option value="name">By name</option></select></div><div class="grid"></div><button class="big">Show more</button>`;
 const draw=()=>{$('.grid').innerHTML=rows.slice(0,shown).map(card).join('')||'No matches.';$('.big').hidden=shown>=rows.length};
 const filter=async()=>{const q=$('input').value.toLowerCase(),t=$('#t').value,g=$('#g').value,s=$('#s').value;
  const T=t&&new Set((await get('type/'+t)).pokemon.map(x=>idOf(x.pokemon.url))),G=g&&new Set((await get('generation/'+g)).pokemon_species.map(x=>idOf(x.url)));
  rows=l.filter(p=>(!q||p.name.includes(q)||p.id==q)&&(!T||T.has(p.id))&&(!G||G.has(p.id))).sort((a,b)=>s=='id'?a.id-b.id:a.name.localeCompare(b.name));shown=40;draw()};
 view.oninput=filter;$('.big').onclick=()=>{shown+=40;draw()};draw();
}

async function detail(key){
 let p,s;
 if(isNaN(key)){try{s=await get('pokemon-species/'+key);p=await get('pokemon/'+s.varieties.find(v=>v.is_default).pokemon.name)}catch{p=await get('pokemon/'+key)}}else p=await get('pokemon/'+key);
 s||=await get(p.species.url);
 const types=p.types.map(t=>t.type.name),mult={};
 for(const t of types){const r=(await get('type/'+t)).damage_relations;for(const[k,m]of[['double_damage_from',2],['half_damage_from',.5],['no_damage_from',0]])for(const x of r[k])mult[x.name]=(mult[x.name]??1)*m}
 const chain=[];(function walk(n){chain.push({id:idOf(n.species.url),name:n.species.name});n.evolves_to.forEach(walk)})((await get(s.evolution_chain.url)).chain);
 const texts=[...new Set(s.flavor_text_entries.filter(f=>f.language.name=='en').map(f=>f.flavor_text.replace(/\s+/g,' ')))];
 const genus=s.genera.find(g=>g.language.name=='en')?.genus||'';
 const chips=a=>a.map(([n,m])=>`<span class="type">${n} ×${m}</span>`).join('')||'None';
 const saved=store('dex')[p.id];
 view.innerHTML=`<img class="hero" src="${art(p.id)}" alt="${p.name}"><h2>#${s.id} ${nice(p.name)}</h2><p>${genus}${s.is_legendary?', Legendary':''}${s.is_mythical?', Mythical':''}</p>${types.map(t=>`<span class="type">${t}</span>`).join('')}
 <div class="row"><button id="say">Listen to Pokédex</button>${p.cries?.latest?'<button id="cry">Play cry</button>':'<span>No cry available</span>'}${p.cries?.legacy?'<button id="old">Classic cry</button>':''}<button id="save">${saved?'Saved':'Save to collection'}</button><button id="fav">${saved?.fav?'★ Favourite':'☆ Favourite'}</button></div>
 <p>${texts.at(-1)||'No description available.'}</p>
 <p>Height ${p.height/10} m<br>Weight ${p.weight/10} kg<br>Habitat: ${s.habitat?.name||'not recorded'}<br>Gender: ${s.gender_rate<0?'genderless':`${100-s.gender_rate*12.5}% male, ${s.gender_rate*12.5}% female`}<br>Abilities: ${p.abilities.map(a=>nice(a.ability.name)+(a.is_hidden?' (hidden)':'')).join(', ')}</p>
 ${p.stats.map(x=>`<div>${nice(x.stat.name)} ${x.base_stat}<meter max="255" value="${x.base_stat}"></meter></div>`).join('')}
 <h3>Weak to</h3>${chips(Object.entries(mult).filter(x=>x[1]>1))}<h3>Resists</h3>${chips(Object.entries(mult).filter(x=>x[1]<1))}
 <h3>Evolution family</h3><div class="grid">${chain.map(card).join('')}</div>
 <h3>Forms</h3><div class="row">${s.varieties.map(v=>`<a class="btn" href="#/p/${idOf(v.pokemon.url)}">${nice(v.pokemon.name)}</a>`).join('')}</div>
 <details><summary>All Pokédex entries</summary>${texts.map(t=>`<p>${t}</p>`).join('')}</details>`;
 const save=fav=>{const d=store('dex');d[p.id]={id:p.id,name:p.name,date:d[p.id]?.date||Date.now(),fav:fav?!d[p.id]?.fav:d[p.id]?.fav};store('dex',d);beep(990);detail(p.id)};
 $('#save').onclick=()=>save();$('#fav').onclick=()=>save(true);
 $('#say').onclick=()=>{if(muted)return alert('Turn sound on first.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(`${nice(p.name)}. The ${genus}. ${types.join(' and ')} type. ${texts.at(-1)||''}`);u.rate=.95;u.pitch=.6;u.lang='en-US';speechSynthesis.speak(u)};
 const cry=(url,then)=>{if(muted)return alert('Turn sound on first.');speechSynthesis.cancel();sound?.pause();sound=new Audio(url);sound.volume=.6;sound.onended=then||null;sound.play().catch(()=>then?then():alert('This phone could not play the cry.'))};
 if($('#cry'))$('#cry').onclick=()=>cry(p.cries.latest);
 if($('#old'))$('#old').onclick=()=>cry(p.cries.legacy);
 if(announce){announce=false;if(!muted){const talk=()=>{if(location.hash===here)$('#say')?.click()},here=location.hash;p.cries?.latest?cry(p.cries.latest,talk):talk()}}
}

function mine(){
 const d=Object.values(store('dex'));
 view.innerHTML=`<h2>My Pokémon (${d.length})</h2><div class="row"><input placeholder="Filter" aria-label="Filter"><label><input type="checkbox" style="width:auto"> Favourites</label></div><div class="grid"></div>`;
 const draw=()=>{const q=$('input').value.toLowerCase(),f=$('[type=checkbox]').checked;$('.grid').innerHTML=d.filter(p=>p.name.includes(q)&&(!f||p.fav)).map(p=>`<div>${card(p)}<small>${new Date(p.date).toLocaleDateString()}</small></div>`).join('')||'No Pokémon here yet.'};
 view.oninput=draw;draw();
}

async function scan(){
 view.innerHTML=`<div class="cam"><video autoplay playsinline muted></video></div><button class="big" id="shot">Identify</button><div class="row"><button id="flip">Switch camera</button><button id="torch" hidden>Flashlight</button><label class="btn">Upload image<input type="file" accept="image/*" hidden></label></div><p id="msg" role="status">Centre one Pokémon and tap Identify. The first scan downloads about 100 MB.</p>`;
 const video=$('video'),msg=$('#msg');let facing='environment',on=false;
 const open=async()=>{stop();try{const m=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing}});if(!video.isConnected)return m.getTracks().forEach(t=>t.stop());video.srcObject=stream=m;$('#torch').hidden=!m.getVideoTracks()[0].getCapabilities?.().torch}catch(e){msg.textContent=e.name=='NotAllowedError'?'Camera blocked. Allow it in your browser’s site settings, or upload an image.':'No camera available. Upload an image instead.'}};
 const run=async(src,w,h)=>{const c=document.createElement('canvas'),k=Math.min(1,768/Math.max(w,h));c.width=w*k;c.height=h*k;c.getContext('2d').drawImage(src,0,0,c.width,c.height);$('#shot').disabled=true;beep(440,.4);msg.textContent='Analysing…';
  try{const p=await identify(c,t=>msg.textContent=t);if(!video.isConnected)return;if(p){beep(880);announce=true;location.hash='#/p/'+p.id}else msg.textContent='No Pokémon identified. Move closer, improve the light and scan again.'}catch(e){msg.textContent='Scan failed: '+e.message+'.'}$('#shot').disabled=false};
 $('#shot').onclick=()=>video.videoWidth?run(video,video.videoWidth,video.videoHeight):msg.textContent='Camera is not ready.';
 $('#flip').onclick=()=>{facing=facing=='environment'?'user':'environment';open()};
 $('#torch').onclick=()=>stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:on=!on}]});
 $('[type=file]').onchange=async e=>{try{const b=await createImageBitmap(e.target.files[0]);run(b,b.width,b.height)}catch{msg.textContent='That image could not be read.'}};
 open();
}
const stop=()=>stream?.getTracks().forEach(t=>t.stop());
async function route(){
 stop();speechSynthesis?.cancel();sound?.pause();view.oninput=null;scrollTo(0,0);
 const[,page,key]=location.hash.split('/');view.innerHTML='Loading…';
 try{await({scan,all:list,mine,p:()=>detail(key)}[page]||home)()}catch{view.innerHTML='Could not load this. Check the spelling or your internet connection, then try again.'}
}
const mute=document.getElementById('mute'),label=()=>mute.textContent=muted?'Sound off':'Sound on';
mute.onclick=()=>{muted=!muted;store('pref',{muted});label();beep()};label();
onhashchange=()=>{beep(520,.06);route()};route();
navigator.serviceWorker?.register('sw.js');
