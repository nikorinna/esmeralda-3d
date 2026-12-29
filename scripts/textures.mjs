// Downloads CC0 textures from Poly Haven into tex/. Needs network access to api.polyhaven.com and dl.polyhaven.org
// node textures.mjs wood_floor_deck cliff_side      Names: https://polyhaven.com/textures
import {execFileSync as ex} from 'child_process';import fs from 'fs';
const n=process.argv.slice(2);fs.mkdirSync('tex',{recursive:true});
const names=n.length?n:['wood_floor_deck','cliff_side','fine_grained_wood','blue_metal_plate','rough_linen','brick_wall_10','wood_shutter'];
for(const k of names){if(!/^[a-z0-9_]+$/i.test(k)){console.log('Invalid name:',k);continue}
 const f=JSON.parse(ex('curl',['-sf','-m','30','https://api.polyhaven.com/files/'+k],{maxBuffer:1e8}));
 for(const[m,o]of[['Diffuse','diff'],['nor_gl','nor'],['Rough','rough']]){const u=f[m]?.['1k']?.jpg?.url;if(!u){console.log('Missing',k,m);continue}ex('curl',['-sf','-m','60','-o',`tex/${k}_${o}.jpg`,u])}console.log(k)}
