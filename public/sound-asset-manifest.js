import {SOUND_CATALOG} from './sound-studio-core.js';

export const SOUND_ASSET_LIMITS=Object.freeze({sampleRate:22050,channels:1,bitDepth:16,maxSizeBytes:128*1024,maxDurationMs:500});
const CUE_IDS=new Set(SOUND_CATALOG.map(cue=>cue.id));
const SAFE_PATH=/^sounds\/[a-z0-9][a-z0-9/_-]*\.wav$/;
const text=value=>typeof value==='string'&&value.trim().length>0;

export function validateSoundAssetManifest(manifest){
 const errors=[];
 if(!manifest||typeof manifest!=='object'||Array.isArray(manifest)){return {valid:false,errors:['Manifest must be an object.'],assets:[]};}
 if(manifest.version!==1)errors.push('Manifest version must be 1.');
 if(!Array.isArray(manifest.assets))errors.push('Manifest assets must be an array.');
 const assets=Array.isArray(manifest.assets)?manifest.assets:[];
 const seen=new Set();
 for(const [index,asset] of assets.entries()){
  const at='assets['+index+']';
  if(!asset||typeof asset!=='object'||Array.isArray(asset)){errors.push(at+' must be an object.');continue;}
  if(!text(asset.cueId)||!CUE_IDS.has(asset.cueId))errors.push(at+' has an unknown cueId.');
  else if(seen.has(asset.cueId))errors.push(at+' duplicates cueId '+asset.cueId+'.');
  else seen.add(asset.cueId);
  if(!text(asset.path)||!SAFE_PATH.test(asset.path)||asset.path.includes('..')||asset.path.startsWith('/'))errors.push(at+' has an unsafe local path.');
  if(asset.format!=='wav'||asset.mimeType!=='audio/wav')errors.push(at+' must declare WAV audio/wav.');
  if(asset.sampleRate!==SOUND_ASSET_LIMITS.sampleRate)errors.push(at+' must use 22050 Hz.');
  if(asset.channels!==SOUND_ASSET_LIMITS.channels)errors.push(at+' must be mono.');
  if(asset.bitDepth!==SOUND_ASSET_LIMITS.bitDepth)errors.push(at+' must use 16-bit PCM.');
  if(!Number.isInteger(asset.sizeBytes)||asset.sizeBytes<1||asset.sizeBytes>SOUND_ASSET_LIMITS.maxSizeBytes)errors.push(at+' exceeds or omits the 128 KiB size limit.');
  if(typeof asset.durationMs!=='number'||!Number.isFinite(asset.durationMs)||asset.durationMs<=0||asset.durationMs>SOUND_ASSET_LIMITS.maxDurationMs)errors.push(at+' exceeds or omits the 500 ms duration limit.');
  const p=asset.provenance;
  if(!p||typeof p!=='object'||Array.isArray(p)||!text(p.creator)||!text(p.source)||!text(p.license)||!text(p.attribution)||p.reviewStatus!=='approved')errors.push(at+' requires complete approved provenance and licensing metadata.');
 }
 return {valid:errors.length===0,errors,assets};
}

export function resolveSoundSource(cueId,assets){
 if(!CUE_IDS.has(cueId))return {type:'none'};
 const asset=Array.isArray(assets)?assets.find(entry=>entry&&entry.cueId===cueId):null;
 return asset?{type:'asset',asset}:{type:'synth'};
}
