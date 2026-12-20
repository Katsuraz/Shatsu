export const SOUND_CATEGORIES=Object.freeze([{id:'interface',name:'Interface'},{id:'playback',name:'Playback'},{id:'room',name:'Room activity'},{id:'chat',name:'Chat'},{id:'notifications',name:'Notifications'}]);
export const SOUND_CATALOG=Object.freeze([
{id:'click',name:'Soft click',category:'interface',source:Object.freeze({type:'synth'}),wave:'sine',start:620,end:460,duration:.045},
{id:'confirm',name:'Warm confirm',category:'interface',source:Object.freeze({type:'synth'}),wave:'sine',start:520,end:780,duration:.12},
{id:'track',name:'Track change',category:'playback',source:Object.freeze({type:'synth'}),wave:'triangle',start:440,end:660,duration:.18},
{id:'play',name:'Playback started',category:'playback',source:Object.freeze({type:'synth'}),wave:'sine',start:480,end:760,duration:.13},
{id:'pause',name:'Playback paused',category:'playback',source:Object.freeze({type:'synth'}),wave:'triangle',start:620,end:420,duration:.11},
{id:'join',name:'Friend joined',category:'room',source:Object.freeze({type:'synth'}),wave:'sine',start:520,end:880,duration:.2},
{id:'leave',name:'Friend left',category:'room',source:Object.freeze({type:'synth'}),wave:'triangle',start:660,end:440,duration:.16},
{id:'message',name:'New message',category:'chat',source:Object.freeze({type:'synth'}),wave:'triangle',start:680,end:540,duration:.09},
{id:'notice',name:'Notice',category:'notifications',source:Object.freeze({type:'synth'}),wave:'sine',start:740,end:520,duration:.14}
]);
const CATEGORY_IDS=new Set(SOUND_CATEGORIES.map(x=>x.id)),EVENT_IDS=new Set(SOUND_CATALOG.map(x=>x.id));
const clamp=(v,min,max,fallback)=>{const n=typeof v==='number'?v:typeof v==='string'&&v.trim()!==''?Number(v):NaN;return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;};
const fresh=v=>JSON.parse(JSON.stringify(v));
export const SOUND_DEFAULTS=Object.freeze({version:2,master:.75,preset:'Balanced',categories:{interface:1,playback:.85,room:.8,chat:.8,notifications:.9},events:{}});
export const SOUND_PRESETS=Object.freeze({
'Balanced':{master:.75,interface:1,playback:.85,room:.8,chat:.8,notifications:.9,description:'A comfortable everyday balance'},
'Soft ASMR':{master:.55,interface:.55,playback:.65,room:.65,chat:.55,notifications:.6,description:'Gentle and quiet feedback'},
'Crisp & Tactile':{master:.9,interface:1.15,playback:1,room:.9,chat:.9,notifications:1,description:'Clear, brighter interface sounds'},
'Immersive':{master:.85,interface:.7,playback:1.1,room:1.15,chat:.8,notifications:.9,description:'More present room and playback cues'},
'Combat Focus':{master:.8,interface:.55,playback:1.15,room:.7,chat:.45,notifications:1.1,description:'Prioritize important playback and notices'},
'Minimal':{master:.45,interface:.45,playback:.65,room:.45,chat:.45,notifications:.5,description:'Only subtle, reduced feedback'}
});
export function normalizeSoundSettings(input){
 const out=fresh(SOUND_DEFAULTS);
 if(!input||typeof input!=='object'||Array.isArray(input)||(input.version!==1&&input.version!==2))return out;
 out.master=clamp(input.master,0,1.5,out.master);
 out.preset=input.preset==='Custom'?'Custom':Object.hasOwn(SOUND_PRESETS,input.preset)?input.preset:'Balanced';
 if(input.categories&&typeof input.categories==='object'&&!Array.isArray(input.categories))
  for(const id of CATEGORY_IDS)out.categories[id]=clamp(input.categories[id],0,1.5,out.categories[id]);
 if(input.events&&typeof input.events==='object'&&!Array.isArray(input.events))for(const id of EVENT_IDS){
  const v=input.events[id];if(!v||typeof v!=='object'||Array.isArray(v))continue;
  const e={};if(typeof v.enabled==='boolean')e.enabled=v.enabled;
  if(v.volume!==undefined)e.volume=clamp(v.volume,0,1.5,1);
  if(v.pitch!==undefined)e.pitch=clamp(v.pitch,.5,2,1);
  if(Object.keys(e).length)out.events[id]=e;
 }
 return out;
}
export function getSoundEventSettings(settings,id){return EVENT_IDS.has(id)?{enabled:true,volume:1,pitch:1,...(settings.events?.[id]||{})}:null;}
export function applySoundPreset(settings,name){
 const p=SOUND_PRESETS[name];if(!p)return normalizeSoundSettings(settings);
 const out=normalizeSoundSettings(settings);out.preset=name;out.master=p.master;
 for(const c of SOUND_CATEGORIES)out.categories[c.id]=p[c.id];out.events={};return out;
}
export function updateSoundEvent(settings,id,patch){
 if(!EVENT_IDS.has(id)||!patch||typeof patch!=='object')return normalizeSoundSettings(settings);
 const out=normalizeSoundSettings(settings),current=getSoundEventSettings(out,id);out.preset='Custom';
 out.events[id]={...current,...(typeof patch.enabled==='boolean'?{enabled:patch.enabled}:{}),
 ...(patch.volume!==undefined?{volume:clamp(patch.volume,0,1.5,current.volume)}:{}),
 ...(patch.pitch!==undefined?{pitch:clamp(patch.pitch,.5,2,current.pitch)}:{})};return out;
}
export function resetSoundEvent(settings,id){const out=normalizeSoundSettings(settings);if(EVENT_IDS.has(id))delete out.events[id];return out;}
