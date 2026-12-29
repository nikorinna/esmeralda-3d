import * as THREE from 'three';
import {simulateFlag} from './cloth.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{lerp,clamp}=THREE.MathUtils;
let sd=5;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- hull form: x bow +, z starboard +, y=0 waterline
const railY=u=>7.4+3.4*Math.pow(Math.max(0,(u-.45)/.55),2)+1.3*Math.pow(Math.max(0,(.45-u)/.45),2);
export function hullP(u,v,side){const y=lerp(-4,railY(u),v),q=clamp((y+4)/12,0,1.2);
 const xb=lerp(33,47.5,Math.pow(q,1.15)),xs=lerp(-33,-47,Math.pow(q,.9)),x=lerp(xs,xb,u);
 let L=1;if(u>.55){const t=(u-.55)/.45;L=1-Math.pow(t,lerp(1.55,2.5,clamp(q,0,1)))}
 if(u<.32){const t=(.32-u)/.32;L=lerp(1-Math.pow(t,1.5),Math.pow(Math.max(0,1-Math.pow(t,3.2)),.55),clamp((q-.25)/.55,0,1))}
 const vs=Math.pow(clamp((y+4.6)/6,0,1),.45);return V(x,y,side*(6.55*Math.max(0,L)*vs))}
function hullTex(side){const W=4096,H=512;const Y=y=>H*(1-(y+4)/15); // texture is in y metres
 const col=cv(W,H,(g)=>{g.fillStyle='#e9e6dd';g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${120+R()*60|0},${110+R()*50|0},${90+R()*40|0},${R()*.05})`;const w=20+R()*160;g.fillRect(R()*W,R()*H,w,6+R()*30)}
  g.strokeStyle='rgba(70,70,70,.22)';g.lineWidth=1.3;for(let y=-1;y<11;y+=1.7){g.beginPath();g.moveTo(0,Y(y));g.lineTo(W,Y(y));g.stroke()}
  for(let r=0;r<8;r++)for(let x=(r%2)*90;x<W;x+=180){g.beginPath();g.moveTo(x,Y(-1+r*1.7));g.lineTo(x,Y(.7+r*1.7));g.stroke()}
  g.fillStyle='#2f5a45';g.fillRect(0,Y(.75),W,H);g.fillStyle='rgba(20,40,30,.5)';g.fillRect(0,Y(.1),W,H);
  const ports=[];for(let x=330;x<3700;x+=62)ports.push([x,4.7]);for(let x=420;x<3500;x+=124)ports.push([x+20,2.7]);
  ports.forEach(([x,y])=>{const G=g.createLinearGradient(0,Y(y),0,Y(y)+90);G.addColorStop(0,'rgba(140,80,40,.28)');G.addColorStop(1,'rgba(140,80,40,0)');if(R()<.35){g.fillStyle=G;g.fillRect(x-2,Y(y),4+R()*3,40+R()*50)}
   g.fillStyle='#b9b4a6';g.beginPath();g.ellipse(x,Y(y),9,12,0,0,7);g.fill();g.fillStyle='#15181c';g.beginPath();g.ellipse(x,Y(y),6.2,8.6,0,0,7);g.fill()});
  g.save();const tx=300;g.translate(tx,Y(6.2));if(side<0)g.scale(-1,1);g.font='700 60px serif';g.textAlign='center';g.fillStyle='#22262b';g.fillText('ESMERALDA',0,20);g.restore();
  g.strokeStyle='#c49a3c';g.lineWidth=5;g.beginPath();g.moveTo(60,Y(7.9));g.lineTo(560,Y(7.6));g.stroke();
  g.beginPath();for(let i=0;i<60;i++){const a=i/6;g.lineTo(3830+i*3.2,Y(8.3)+Math.sin(a)*14*(1-i/60))}g.stroke()});
 return tex(col)}
function grid(nu,nv,f,uvf){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=f(i/nu,j/nv);p.push(a.x,a.y,a.z);const b=uvf?uvf(i/nu,j/nv,a):[i/nu,j/nv];uv.push(b[0],b[1])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function spar(a,b,r1,r2,n=10){const d=b.clone().sub(a),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
const box=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
const TL=new THREE.TextureLoader();
export const ph=(n,o,rx,ry)=>{const t=TL.load(`/tex/${n}_${o}.jpg`);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(o=='diff')t.colorSpace=THREE.SRGBColorSpace;return t};
const pbr=(n,rx,ry,k=1)=>({map:ph(n,'diff',rx,ry),normalMap:ph(n,'nor',rx,ry),normalScale:new THREE.Vector2(k,k),roughnessMap:ph(n,'rough',rx,ry),roughness:1});
export function makeShip(U){const S=new THREE.Group();
 const M=(o)=>new THREE.MeshStandardMaterial({roughness:.6,metalness:0,envMapIntensity:1,...o});
 const mesh=(g,m,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o};
 for(const s of[1,-1]){const t=hullTex(s);const m=M({map:t,normalMap:ph('blue_metal_plate','nor',30,5),normalScale:new THREE.Vector2(.28,.28),roughnessMap:ph('blue_metal_plate','rough',30,5),roughness:.75,side:THREE.DoubleSide});mesh(grid(150,30,(u,v)=>hullP(u,v,s),(u,v,p)=>[u,(p.y+4)/15]),m)}
 const wood=tex(cv(1024,1024,(g,W,H)=>{g.fillStyle='#a9825a';g.fillRect(0,0,W,H);for(let y=0;y<H;y+=32){g.fillStyle=`rgba(${60+R()*90|0},${40+R()*50|0},20,${.1+R()*.25})`;g.fillRect(0,y,W,30);g.fillStyle='rgba(20,12,6,.75)';g.fillRect(0,y+30,W,2)}}));wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(9,2);
 const deckY=u=>railY(u)-1.15,uOf=x=>clamp((x+47)/94.5,0,1);const dy=x=>deckY(uOf(x));
 mesh(grid(90,8,(u,v)=>{const p=hullP(u,.93,1);return V(p.x,deckY(u),p.z*(v*2-1)*.99)}),M({...pbr('wood_floor_deck',40,6,.8),color:0xd9b58c,side:THREE.DoubleSide}));
 const white=M({color:0xe8e4da,roughness:.5}),teak=M({color:0x7a4a26,roughness:.45}),buff=M({...pbr('fine_grained_wood',1,8,.5),color:new THREE.Color(2.1,1.35,.62),roughness:.7}),dark=M({color:0x1d1a18,roughness:.6}),gold=M({color:0xc99b3a,roughness:.3,metalness:.8});
 // cap rail
 for(const s of[1,-1]){const pts=[];for(let i=0;i<=80;i++){const p=hullP(i/80,1,s);p.y+=.06;pts.push(p)}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.16,6),teak)}
 // deck houses, windows, boats
 const W=[],G=[],T=[];[[-20,9,5.6],[0,9,5.2],[18.5,8,5]].forEach(([x,l,w])=>{W.push(box(l,2.6,w,x,dy(x)+1.3,0));T.push(box(l+.5,.16,w+.6,x,dy(x)+2.66,0));for(let k=-l/2+1;k<l/2-.4;k+=1.5)for(const s of[1,-1])G.push(box(.75,.7,.06,x+k,dy(x)+1.6,s*(w/2+.02)))});
 W.push(box(4,2.2,5,-21,dy(-21)+3.8,0),box(3,1.5,3.4,-38,dy(-38)+.8,0),box(3,1.6,3.4,37,dy(37)+.8,0));T.push(box(5,.14,6.4,-21,dy(-21)+4.95,0));for(let k=-2;k<=2;k++)G.push(box(.06,.8,.75,-23.03,dy(-21)+4.1,k*.95),box(.06,.8,.75,-18.97,dy(-21)+4.1,k*.95));
 mesh(mergeGeometries(W),white);mesh(mergeGeometries(T),teak);mesh(mergeGeometries(G),new THREE.MeshStandardMaterial({color:0x201408,emissive:0xffa24a,emissiveIntensity:2.6}));
 const boats=[];for(const x of[-13.5,-5,8,14])for(const s of[1,-1]){const g=new THREE.SphereGeometry(1,20,10,0,7,Math.PI/2,Math.PI/2);g.scale(3,1.25,1);g.translate(x,dy(x)+3.1,s*4.9);boats.push(g);const c=new THREE.SphereGeometry(1,20,6,0,7,0,Math.PI/2);c.scale(2.95,.35,.96);c.translate(x,dy(x)+3.1,s*4.9);boats.push(c)}mesh(mergeGeometries(boats),white);
 // --- masts & yards
 const MX=[28,9.5,-10,-29],MH=[48.5,48.5,48,45.5],sp=[],bl=[];
 MX.forEach((x,i)=>{const b=dy(x)-.3;sp.push(spar(V(x,b,0),V(x-.5,27,0),.44,.36,12),spar(V(x-.2,25,0),V(x-.9,MH[i],0),.27,.11,10));W.length=0;bl.push(box(1.7,.18,3.4,x-.4,25.6,0));const g=new THREE.SphereGeometry(.22,8,6);g.translate(x-.9,MH[i]+.1,0);bl.push(g)});
 const bow=V(46,10.4,0),tip=V(62.5,15.2,0);sp.push(spar(bow.clone().add(V(-5,-1,0)),tip,.42,.16,12));
 const br=.62,yx=V(-Math.sin(br),0,Math.cos(br)),yn=V(Math.cos(br),0,Math.sin(br));
 const YD=[[17.5,13],[25,12],[31.6,10.2],[37.8,8.2],[43,6.2]],yc=y=>V(28.55-(y-10)*.022,y,0);
 YD.forEach(([y,h])=>{const c=yc(y);sp.push(spar(c.clone().addScaledVector(yx,-h),c,.09,.21),spar(c,c.clone().addScaledVector(yx,h),.21,.09))});
 // --- sails
 const sailT=tex(cv(1024,1024,(g,W,H)=>{g.fillStyle='#efe8d8';g.fillRect(0,0,W,H);for(let i=0;i<1400;i++){g.fillStyle=`rgba(${130+R()*50|0},${110+R()*40|0},80,${R()*.035})`;g.fillRect(R()*W,R()*H,10+R()*120,10+R()*120)}
  for(let x=0;x<W;x+=64){g.fillStyle='rgba(110,90,60,.33)';g.fillRect(x,0,3,H);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+3,0,2,H)}
  g.fillStyle='rgba(120,100,70,.28)';[180,330].forEach(y=>g.fillRect(0,y,W,16));g.strokeStyle='rgba(120,100,70,.7)';g.lineWidth=16;g.strokeRect(4,4,W-8,H-8)}));
 const sg=[];const sail=(A,B,C,D,b,foot=0)=>{ // A,B head; D,C foot
  sg.push(grid(22,22,(u,v)=>{v=1-v;const p=A.clone().lerp(B,u).lerp(D.clone().lerp(C,u),v);const k=Math.pow(Math.sin(Math.PI*u),.75)*Math.pow(Math.sin(Math.PI*(.06+.9*v)),.8);p.addScaledVector(b,k);p.y+=foot*Math.sin(Math.PI*u)*v*v;return p}))};
 const sq=(c,h,dz=0)=>[c.clone().addScaledVector(yx,-h),c.clone().addScaledVector(yx,h)];
 for(let i=0;i<YD.length;i++){const[y,h]=YD[i],[A,B]=sq(yc(y-.25),h*.95);let D,C;if(i){[D,C]=sq(yc(YD[i-1][0]+.7),YD[i-1][1]*.93)}else[D,C]=sq(yc(10.6).add(V(1,0,0)),11.5);sail(A,B,C,D,yn.clone().multiplyScalar(1.0+h*.075),i?.8:1.3)}
 const lee=V(.1,0,1);[1,2,3].forEach(i=>{const x=MX[i]-.6,g=.17,by=i==3?11:11.6,L=i==3?15.5:14.5,P=(dx,y)=>V(x-dx*Math.cos(g),y,dx*Math.sin(g)+(y-by)*.05*dx/12);
  const th=P(.5,29),pk=P(11.5,36.5),ta=P(.5,by+.4),cl=P(L,by+1);sail(th,pk,cl,ta,lee.clone().multiplyScalar(2),-.3);sail(V(x-.35,46.3,0),V(x-.7,46.1,.02),P(11,36.9),P(.6,30),lee.clone().multiplyScalar(1),0);
  sp.push(spar(V(x,by,0),P(L+.6,by+.6),.2,.13),spar(V(x,28.8,0),P(12,37),.17,.09))});
 const jib=(hx,hy,tx,ty,cx,cy)=>{const H=V(hx,hy,0),T=V(tx,ty,0),C=V(cx,cy,2.6);sail(H,H.clone().add(V(-.3,-.3,.05)),C,T,V(0,0,1.9),.5)};
 jib(29.6,43.5,61.5,15.4,45,16.6);jib(29.4,37.5,56.7,14.2,41,14.6);jib(29.2,31,52.2,13,37.5,13.2);jib(29,25,47.6,12,34.5,12.2);
 // staysails between masts
 [[9.5,28],[-10,9.5],[-29,-10]].forEach(([a,b])=>{const H=V(a+.6,25,0),T=V(b-3,13,0);sail(H,H.clone().add(V(.1,-.4,.03)),V(a+4,12.6,1.8),T,V(0,0,1.1),.3)});
 const sm=new THREE.MeshStandardMaterial({map:sailT,normalMap:ph('rough_linen','nor',22,22),normalScale:new THREE.Vector2(.35,.35),roughness:.88,side:THREE.DoubleSide});
 const cloth=(sm,moving)=>{sm.onBeforeCompile=s=>{s.uniforms.uT=U.uT;if(moving)s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fl=sin(uv.x*3.1416)*(1.-uv.y*.6);transformed+=normal*fl*(.09*sin(uT*2.3+position.x*.35+position.y*.3)+.035*sin(uT*7.+position.y*1.1+position.z));');
  let c=THREE.ShaderChunk.lights_fragment_begin;c=c.replace(/RE_Direct\( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight \);/g,m=>m+'\nreflectedLight.directDiffuse+=directLight.color*saturate(-dot(geometryNormal,directLight.direction))*.62*diffuseColor.rgb*vec3(1.,.82,.6)*RECIPROCAL_PI;');
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',c)}};cloth(sm,true);
 mesh(mergeGeometries(sg),sm);mesh(mergeGeometries(sp),buff);mesh(mergeGeometries(bl),dark);
 // --- rigging
 const L=[],ln=(a,b)=>L.push(a.x,a.y,a.z,b.x,b.y,b.z);
 MX.forEach((x,i)=>{for(const s of[1,-1]){const base=[];for(let k=0;k<6;k++){const bx=x-3.6+k*1.05,p=hullP(uOf(bx),1,s);base.push(p);ln(p,V(x-.4,25.4,s*.5));ln(V(x-.4,25.6,s*1.6),V(x-.75,39,0))}
   for(let r=1;r<30;r++){const f=r/31;for(let k=0;k<5;k++){const q=V(x-.4,25.4,s*.5);ln(base[k].clone().lerp(q,f),base[k+1].clone().lerp(q,f))}}
   ln(hullP(uOf(x-7),1,s),V(x-.8,43,0))}
  if(i<3){ln(V(MX[i]-.8,46,0),V(MX[i+1]-.8,46,0));ln(V(MX[i]-.2,12,0),V(MX[i+1]-.2,26,0));ln(V(MX[i]-.4,26,0),V(MX[i+1]-.7,40,0))}});
 [[62,15,46],[61.5,15.4,43.6],[56.7,14.2,37.6],[52.2,13,31],[47.6,12,25]].forEach(([x,y,h])=>ln(V(x,y,0),V(28.8,h,0)));ln(V(62,15,0),V(43.5,1.5,0));ln(V(55,13,0),V(43.5,2,0));ln(V(-29.9,45,0),V(-47,9,0));
 YD.forEach(([y,h],i)=>{const[a,b]=sq(yc(y),h);{const f=yn.clone().multiplyScalar(.36);let q=null;for(let j=0;j<=16;j++){const u=j/8-1,p=yc(y-.8+.45*Math.pow(Math.abs(u),6)).addScaledVector(yx,u*h*.97).add(f);if(q)ln(q,p);q=p}}ln(a,yc(Math.min(y+6,47)));ln(b,yc(Math.min(y+6,47)));ln(a,V(9.3,y-2,0));ln(b,V(9.3,y-2,0))});
 for(const s of[1,-1])for(let i=1;i<64;i++){const p=hullP(i/64,1,s),q=hullP((i+1)/64,1,s);ln(p,p.clone().add(V(0,.75,0)));ln(p.clone().add(V(0,.75,0)),q.clone().add(V(0,.75,0)))}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(L,3));S.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x2a1c14,transparent:true,opacity:.62})));
 // --- cadets (no faces), standing on the yards and along the rail
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
 const man=arm=>mergeGeometries([paint(spar(V(.02,0,-.11),V(0,.85,-.09),.075,.1,6),'#e9e7e0'),paint(spar(V(.02,0,.11),V(0,.85,.09),.075,.1,6),'#e9e7e0'),paint(spar(V(0,.8,0),V(0,1.42,0),.17,.21,8),'#e9e7e0'),paint(spar(V(.02,-.02,-.11),V(.2,0,-.11),.07,.05,5),'#111'),paint(spar(V(.02,-.02,.11),V(.2,0,.11),.07,.05,5),'#111'),
  ...[1,-1].map(s=>paint(arm?spar(V(0,1.38,s*.2),V(.05,1.28,s*.78),.065,.05,6):spar(V(0,1.38,s*.23),V(.03,.82,s*.27),.065,.05,6),'#e9e7e0')),paint((()=>{const g=new THREE.SphereGeometry(.12,8,8);g.translate(0,1.62,0);return g})(),'#b98260'),paint((()=>{const g=new THREE.CylinderGeometry(.17,.13,.09,10);g.translate(0,1.75,0);return g})(),'#fff'),paint(spar(V(0,1.42,0),V(0,1.52,0),.07,.07,6),'#1b2a4a')]);
 const cm=M({vertexColors:true,roughness:.8});const pl=(arm,list)=>{const im=new THREE.InstancedMesh(man(arm),cm,list.length),o=new THREE.Object3D();list.forEach(([p,r],i)=>{o.position.copy(p);o.rotation.set(0,r,0);const s=.96+R()*.08;o.scale.set(s,s,s);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;S.add(im)};
 const Y=[];YD.slice(0,4).forEach(([y,h],i)=>{const n=[5,5,4,3][i];for(const s of[1,-1])for(let k=0;k<n;k++)Y.push([yc(y-.78).addScaledVector(yn,.34).addScaledVector(yx,s*(1.7+(h-2.8)*k/(n-1)*.96)),-br+Math.PI*(k%2?0:0)])});pl(true,Y);
 const D=[];for(const s of[1,-1])for(let i=0;i<30;i++){if(R()<.25)continue;const x=-41+i*2.75,p=hullP(uOf(x),1,s);D.push([V(x+R(),dy(x),p.z-s*.75),-s*Math.PI/2+R()*.5-.25])}for(const z of[-1.2,0,1.2])D.push([V(-22.5+R(),dy(-21)+5,z),0]);pl(false,D);
 // --- flags
 const fc=tex(cv(900,600,(g)=>{g.fillStyle='#f4f2ee';g.fillRect(0,0,900,300);g.fillStyle='#d52b1e';g.fillRect(0,300,900,300);g.fillStyle='#0039a6';g.fillRect(0,0,300,300);g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const r=i%2?29:75,a=-Math.PI/2+i*Math.PI/5;g.lineTo(150+r*Math.cos(a),150+r*Math.sin(a))}g.fill()}));
 const fm=new THREE.MeshStandardMaterial({map:fc,normalMap:ph('rough_linen','nor',9,6),normalScale:new THREE.Vector2(.55,.55),roughness:.9,color:0xc9c4c0,side:THREE.DoubleSide});cloth(fm,false);const flags=[];
 const flag=(p,w,ph)=>{const g=new THREE.PlaneGeometry(w,w/1.5,w>5?90:36,w>5?50:16),m=new THREE.Mesh(g,fm);g.translate(w/2,-w/3,0);const base=g.attributes.position.array.slice();m.position.copy(p);m.castShadow=true;S.add(m);flags.push({m,base,w,ph})};
 sp.length=0;const st=[spar(V(-46.4,8,0),V(-49.75,17.95,0),.13,.08,16),(()=>{const g=new THREE.SphereGeometry(.17,16,12);g.translate(-49.8,18.1,0);return g})()];const eb=V(-49.6,17.25,0),es=V(-46.4,8,0).sub(V(-49.6,17.6,0)).normalize();const tb=simulateFlag(),tc=tex(cv(1800,1200,(g)=>{const c=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};c('#eceae4',0,0,1800,600);c('#a81d18',0,600,1800,600);c('#0b2f7d',0,0,600,600);g.fillStyle='#f1efe9';g.beginPath();for(let i=0;i<10;i++){const r=i%2?58:152,a=-Math.PI/2+i*Math.PI/5;g.lineTo(300+r*Math.cos(a),300+r*Math.sin(a))}g.fill();
   for(let i=0;i<2600;i++){g.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},${R()<.5?0:255},${R()*.018})`;g.fillRect(R()*1800,R()*1200,30+R()*260,2+R()*7)}
   const cos=(x,y,w,h)=>{g.fillStyle='rgba(20,15,20,.20)';g.fillRect(x,y,w,h)};cos(0,596,1800,3);cos(0,606,1800,2);cos(597,0,3,600);cos(606,0,2,600);cos(0,300,600,2);for(const y of[200,400,800,1000])cos(y<600?608:0,y,1800,2);
   g.fillStyle='#e6e2d6';g.fillRect(0,0,26,1200);cos(27,0,2,1200);g.strokeStyle='rgba(20,15,20,.22)';g.lineWidth=2;g.strokeRect(14,14,1772,1172);g.strokeRect(20,20,1760,1160)})),tm=new THREE.MeshStandardMaterial({map:tc,normalMap:ph('rough_linen','nor',14,9),normalScale:new THREE.Vector2(.35,.35),roughness:.93,side:THREE.DoubleSide,envMapIntensity:.9});cloth(tm,false);
 const ens=new THREE.Mesh(tb.geo,tm);ens.castShadow=ens.receiveShadow=true;ens.frustumCulled=false;const eg=new THREE.Group();eg.position.copy(eb);eg.rotation.z=.33;eg.add(ens);S.add(eg);S.userData.flag=tb;MX.forEach((x,i)=>{st.push(spar(V(x-.9,MH[i],0),V(x-.95,MH[i]+3,0),.06,.04));flag(V(x-.95,MH[i]+2.9,0),3.6,1.7*i+1)});mesh(mergeGeometries(st),buff);
 S.userData.update=t=>{S.userData.flag.place(t%8.9);for(const f of flags){const a=f.m.geometry.attributes.position,A=a.array;for(let i=0;i<a.count;i++){const x=f.base[i*3],y=f.base[i*3+1],u=x/f.w,q=7.2*u-t*7.5+f.ph;const o=f.w*(.088*Math.sin(q+y/f.w*1.9)+.045*Math.sin(q*1.9+1+y/f.w*4.2)+.016*Math.sin(q*3.7+y/f.w*9.))*Math.pow(u,.7);
   // streams aft and slightly to leeward
   const dx=-.93*x*.97,dz=.36*x;A[i*3]=dx+o*.36;A[i*3+1]=y-f.w*.09*u*u+f.w*.02*Math.sin(q*.7)*u;A[i*3+2]=dz+o*.93}a.needsUpdate=true;f.m.geometry.computeVertexNormals()}};
 return S}
