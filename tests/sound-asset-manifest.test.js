import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSoundAssetManifest,SOUND_ASSET_LIMITS,resolveSoundSource} from '../public/sound-asset-manifest.js';

const approved={cueId:'click',path:'sounds/click.wav',format:'wav',mimeType:'audio/wav',sampleRate:22050,channels:1,bitDepth:16,sizeBytes:22050,durationMs:500,provenance:{creator:'Shatsu',source:'Original recording',license:'CC0-1.0',attribution:'No attribution required',reviewStatus:'approved'}};
const validate=assets=>validateSoundAssetManifest({version:1,assets});
test('empty manifest is valid and keeps synthesis as the initial source',()=>{assert.deepEqual(validate([]).errors,[]);assert.equal(validate([]).valid,true);});
test('accepts a fully reviewed local WAV asset',()=>{assert.equal(validate([approved]).valid,true);});
test('rejects unknown and duplicate cue IDs',()=>{assert.match(validate([{...approved,cueId:'unknown'}]).errors.join(' '),/unknown cueId/);assert.match(validate([approved,approved]).errors.join(' '),/duplicates cueId/);});
test('rejects traversal, absolute, and remote paths',()=>{for(const path of ['sounds/../secret.wav','/sounds/click.wav','https://example.com/click.wav','sounds\\\\click.wav'])assert.match(validate([{...approved,path}]).errors.join(' '),/unsafe local path/);});
test('rejects missing or unapproved provenance',()=>{assert.match(validate([{...approved,provenance:{creator:'x',source:'y',license:'z',attribution:'a',reviewStatus:'pending'}}]).errors.join(' '),/approved provenance/);});
test('enforces WAV PCM metadata and budget',()=>{for(const patch of [{format:'mp3'},{mimeType:'audio/mpeg'},{sampleRate:44100},{channels:2},{bitDepth:24},{sizeBytes:SOUND_ASSET_LIMITS.maxSizeBytes+1},{durationMs:501}])assert.equal(validate([{...approved,...patch}]).valid,false);});
test('rejects malformed manifest containers',()=>{assert.equal(validateSoundAssetManifest(null).valid,false);assert.equal(validateSoundAssetManifest({version:1,assets:{}}).valid,false);});

test('source resolution selects only matching assets and preserves synth fallback',()=>{const asset={cueId:'click',path:'sounds/click.wav'};assert.deepEqual(resolveSoundSource('click',[asset]),{type:'asset',asset});assert.deepEqual(resolveSoundSource('join',[asset]),{type:'synth'});assert.deepEqual(resolveSoundSource('unknown',[asset]),{type:'none'});assert.deepEqual(resolveSoundSource('click',null),{type:'synth'});});
