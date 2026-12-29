// Renders frames or video from a scene that defines window.frame(t) and window.ready.
// node render.mjs still 1,7,14 540 960      node render.mjs video 0,165
// Variables: CHROME (browser path), JS (bundle, b.js), Q (page parameters), FPS, LAYERS=1 (the number is the lab layer)
import p from 'puppeteer-core';import{spawn}from'child_process';import fs from'fs';import http from'http';
const [,,mode,arg,w='1080',h='1920']=process.argv;
const srv=http.createServer((q,s)=>{if(q.url.startsWith('/tex/')){let d;try{d=fs.readFileSync('.'+q.url.replace(/\.\./g,''))}catch(e){console.error('Missing texture',q.url,'- run node scripts/textures.mjs first');s.statusCode=404;return s.end()}s.setHeader('content-type','image/jpeg');return s.end(d)}if(q.url=='/favicon.ico')return s.end();const f=q.url.startsWith('/b.js')?'b.js':null;s.setHeader('content-type',f?'text/javascript':'text/html');s.end(f?fs.readFileSync(process.env.JS||f):'<body style="margin:0"><script src="/b.js"></script>')}).listen(0);
const exe=process.env.CHROME;if(!exe){console.error('Set CHROME to the path of a Chrome or Chromium binary, for example CHROME=/usr/bin/google-chrome');process.exit(1)}
const b=await p.launch({executablePath:exe,protocolTimeout:600000,args:['--no-sandbox','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const g=await b.newPage();g.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver/.test(t))(globalThis.n=(globalThis.n||0)+1)<4&&console.log('LOG',t.slice(0,900))});g.on('pageerror',e=>console.log('ERR',e.message));
await g.goto(`http://127.0.0.1:${srv.address().port}/?w=${w}&h=${h}&${process.env.Q||''}`);await g.waitForFunction('window.ready',{timeout:120000});
const fr=async t=>Buffer.from((await g.evaluate((t,c)=>c?frame(3.2,t):frame(t),t,!!process.env.LAYERS)).split(',')[1],'base64');
if(mode=='still'){for(const t of arg.split(',')){const a=Date.now();fs.writeFileSync(`s_${t}.jpg`,await fr(+t));console.log(t,Date.now()-a,'ms')}}
else{const [a,z]=arg.split(',').map(Number);const o=`part_${a}.mp4`,tmp='tmp_'+o;
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',process.env.FPS||'30','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-colorspace','bt709',tmp],{stdio:['pipe','inherit','inherit']});
 let started=true,closed=false;ff.on('error',e=>{started=false;console.error('Could not start ffmpeg:',e.message)});ff.stdin.on('error',()=>{});
 const done=new Promise(r=>{ff.on('close',c=>{closed=true;r(c)});ff.on('error',()=>r(-1))});
 // Write one frame; stop if ffmpeg has exited (avoids waiting forever on 'drain')
 const write=d=>new Promise(res=>{if(closed||!started)return res(false);if(ff.stdin.write(d))return res(true);ff.stdin.once('drain',()=>res(true));done.then(()=>res(false))});
 let ok=true;
 for(let f=a;f<z&&ok;f++){const d=await fr(f/(+process.env.FPS||30));ok=await write(d);if(ok&&f%30==0)console.log(f)}
 if(ok&&!closed)ff.stdin.end();
 const code=await done;
 if(!ok||code!==0||!started){console.error(`FAILED: ffmpeg exit code ${code}. ${o} was NOT written; the temporary file ${tmp} was removed.`);fs.rmSync(tmp,{force:true});await b.close();srv.close();process.exit(1)}
 fs.renameSync(tmp,o);console.log('Written:',o)}
await b.close();srv.close();
