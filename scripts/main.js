import * as THREE from 'three';
import {Ocean,SIZES} from './ocean.js';import {makeShip,hullP,ph} from './ship.js';
import {DESENFOQUE,RELIEVE} from './efectos.js';import {movimientos as MV,tiempoLento,suave,dronFluido} from './camara.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1080),H=+(Q.get('h')||1920);
const {lerp,clamp,smoothstep}=THREE.MathUtils,V=(x,y,z)=>new THREE.Vector3(x,y,z),HF=THREE.HalfFloatType;
const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H);document.body.appendChild(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;r.autoClear=false;
const U={uT:{value:0}};
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsc=new THREE.Scene(),fcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fsc.add(fsq);fsq.frustumCulled=false;
const pass=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;\n'+fs});
const run=(m,t)=>{fsq.material=m;r.setRenderTarget(t);r.render(fsc,fcam)};
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:HF,depthBuffer:false,...o});
// ---------- sky, baked once with the sun at azimuth 0
const EL=.105;
const sky=RT(4096,2048,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});sky.texture.wrapS=THREE.RepeatWrapping;sky.texture.mapping=THREE.EquirectangularReflectionMapping;sky.texture.colorSpace=THREE.LinearSRGBColorSpace;
run(pass(NOISE+`
void main(){float az=(vUv.x-.5)*6.2831853,el=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));
 vec3 L=vec3(cos(${EL}),sin(${EL}),0.);float c=dot(d,L),y=max(d.y,0.),toward=.5+.5*d.x;
 vec3 zen=vec3(.045,.075,.21),mid=mix(vec3(.17,.13,.30),vec3(.52,.22,.27),toward),hor=mix(vec3(.30,.20,.33),vec3(.95,.30,.085),pow(toward,2.2));
 vec3 s=mix(hor,mid,smoothstep(0.,.24,y));s=mix(s,zen,smoothstep(.12,.75,y));
 float g=max(c,0.);s+=vec3(1.,.33,.07)*pow(g,14.)*.30+vec3(1.4,.55,.14)*pow(g,110.)*.65+vec3(2.6,1.35,.45)*pow(g,1400.)*1.3;
 vec2 p=d.xz/(d.y+.09);vec2 sd=vec2(1.,0.);
 // high streaked layer
 vec2 q=p*vec2(.55,.9);q+=.7*vec2(fbm(q*1.3),fbm(q*1.3+9.));float f=fbm(q*1.7+3.),f2=fbm(q*1.7+3.+sd*.16);
 float den=smoothstep(.45,.72,f)*smoothstep(.0,.07,d.y);float lit=clamp(.5+(f-f2)*4.5,0.,1.);
 vec3 cl=mix(vec3(.20,.13,.25),vec3(1.7,.50,.20),lit*(.25+.75*pow(toward,1.5)))*(.5+.75*pow(g,8.));s=mix(s,cl,den*.80);
 // low cumulus bank near the horizon
 vec2 b=vec2(az*5.,d.y*26.);float n=fbm(b*vec2(1.,1.)+2.),bank=smoothstep(.0,.10,n*.17+.03*vn(vec2(az*3.,4.))-abs(d.y-.045)*1.35);
 float rim=fbm(b+vec2(-.12*sign(az),.35)+2.);vec3 bc=mix(vec3(.24,.13,.21),vec3(1.9,.66,.2),clamp(.35+(n-rim)*4.,0.,1.)*(.2+.8*pow(g,4.)));
 s=mix(s,bc,bank*.72*(1.-.75*pow(g,260.)));
 if(d.y<0.)s=mix(hor*.6,vec3(.02,.05,.07),smoothstep(0.,-.25,d.y));
 gl_FragColor=vec4(s,1.);}`,{}),sky);r.setRenderTarget(null);
const scene=new THREE.Scene();{const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromEquirectangular(sky.texture).texture}scene.environmentIntensity=.95;
const SK=`uniform sampler2D tSky;uniform float uAz;uniform vec3 uL;
vec3 skyc(vec3 d,float lod){float a=atan(d.z,d.x)-uAz;return textureLod(tSky,vec2(a/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5),lod).rgb;}
vec3 fogc(vec3 d){return skyc(normalize(vec3(d.x,.035,d.z)),5.)*.92;}`;
const SU={tSky:{value:sky.texture},uAz:{value:0},uL:{value:V(1,.1,0)}};
// ---------- sun
const sun=new THREE.DirectionalLight(new THREE.Color(1,.56,.25),7.5);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-66,right:66,top:46,bottom:-30,near:10,far:500});sun.shadow.bias=-.0035;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
// ---------- ship
const ship=makeShip(U);const rig=new THREE.Group();rig.add(ship);scene.add(rig);
// ---------- lighthouse on a rocky point
const land=new THREE.Group();scene.add(land);{
 const rockFog=m=>m;const g=new THREE.PlaneGeometry(1,1,190,110),a=g.attributes.position;let sd=9;const hsh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,h=y-j;f=f*f*(3-2*f);h=h*h*(3-2*h);return lerp(lerp(hsh(i,j),hsh(i+1,j),f),lerp(hsh(i,j+1),hsh(i+1,j+1),f),h)},fb=(x,y)=>{let s=0,q=.5;for(let i=0;i<6;i++){s+=q*Math.abs(vn(x,y)*2-1);x=x*2.03+3;y=y*2.03+1;q*=.5}return 1-s};
 const HT=(x,z)=>{const e=Math.hypot(x/105,z/58),m=1-smoothstep(e,.25,1.0);return -9+m*(38+20*fb(x*.018+5,z*.022))+ (fb(x*.05,z*.05)-.6)*26*m*(1-m)*2+3*fb(x*.15,z*.15)*m};
 for(let i=0;i<a.count;i++){const x=a.getX(i)*250,z=a.getY(i)*150;a.setXYZ(i,x,HT(x,z),-z)}g.computeVertexNormals();const col=new Float32Array(a.count*3),n=g.attributes.normal;for(let i=0;i<a.count;i++){const k=smoothstep(n.getY(i),.72,.93)*smoothstep(a.getY(i),14,26),w=fb(a.getX(i)*.09,a.getZ(i)*.09),c=[lerp(.10+.1*w,.12,k),lerp(.08+.08*w,.13,k),lerp(.075+.07*w,.06,k)];col.set(c,i*3)}g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const rm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}),rt=ph('cliff_side','diff',1,1);rm.onBeforeCompile=s=>{s.uniforms.tRoca={value:rt};s.vertexShader='varying vec3 vOb,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;vNo=normal;');
  s.fragmentShader='varying vec3 vOb,vNo;uniform sampler2D tRoca;\n'+RELIEVE+'\nvec3 tri(float k){vec3 w=pow(abs(normalize(vNo)),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vOb*k;return texture2D(tRoca,q.zy).rgb*w.x+texture2D(tRoca,q.xz).rgb*w.y+texture2D(tRoca,q.xy).rgb*w.z;}\n'+s.fragmentShader.replace('#include <color_fragment>','vec3 ro=tri(.035)*.65+tri(.011)*.35;diffuseColor.rgb=mix(ro*.95,vColor*3.*(.4+ro),step(.0,vColor.g-vColor.r)*.8);').replace('#include <normal_fragment_maps>','normal=relieve(-vViewPosition,normal,dot(ro,vec3(.33))*3.5);')};
 const m=new THREE.Mesh(g,rm);land.add(m);
 const top=HT(0,0)-1.5;const cy=(a,b,h,y,c,e)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,28),new THREE.MeshStandardMaterial({color:c,roughness:.6,...e}));m.position.y=top+y+h/2;land.add(m)};
 for(let i=0;i<5;i++){const a=lerp(3.6,2.3,i/5),b=lerp(3.6,2.3,(i+1)/5);cy(b,a,5,i*5,i%2?0xb3261e:0xe9e4d8)}cy(3.3,3,.6,25,0x222222);cy(1.7,1.7,2.8,25.6,0xffd9a0,{emissive:0xffb65c,emissiveIntensity:5});cy(.2,2.2,1.9,28.4,0xa3221b);
 const h=new THREE.Mesh(new THREE.BoxGeometry(13,5,8),new THREE.MeshStandardMaterial({color:0xddd6c8}));h.position.set(-11,top+2.5,2);const rf=new THREE.Mesh(new THREE.ConeGeometry(8.6,3.4,4),new THREE.MeshStandardMaterial({color:0x8a2a1e}));rf.rotation.y=Math.PI/4;rf.scale.set(1.2,1,.75);rf.position.set(-11,top+6.6,2);land.add(h,rf);land.userData.lamp=top+27}
// aerial perspective on every standard / line material
const FU={uFogD:{value:.00042}};
const addFog=m=>{const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o&&o(s);Object.assign(s.uniforms,SU,FU);s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wpq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpq=instanceMatrix*wpq;\n#endif\nvWP=(modelMatrix*wpq).xyz;');
 s.fragmentShader='varying vec3 vWP;uniform float uFogD;\n'+SK+'\n'+s.fragmentShader.replace('#include <fog_fragment>','vec3 fd=vWP-cameraPosition;float fl=length(fd);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogc(fd/fl),1.-exp(-fl*uFogD));')};
 m.customProgramCacheKey=()=>m.uuid};
scene.traverse(o=>{if(o.material&&!o.material.userData.f){o.material.userData.f=1;addFog(o.material)}});
// ---------- water
const ocean=new Ocean();
const refl=RT(W>>1,H>>1,{depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),vcam=new THREE.PerspectiveCamera(),texM=new THREE.Matrix4();
const WU={...SU,...U,...FU,uA:{value:ocean.c.map(c=>c.A)},uB:{value:ocean.c.map(c=>c.B)},uCam:{value:V(0,0,0)},uYaw:{value:0},uAb:{value:.62},uScroll:{value:0},tR:{value:refl.texture},texM:{value:texM},uSun:{value:new THREE.Color(1,.50,.20)},uFoam:{value:1},uLamp:{value:V(0,0,0)}};
const OC=`uniform sampler2D uA[3],uB[3];uniform float uScroll,uT;const vec3 SZ=vec3(${SIZES.map(x=>x.toFixed(1)).join(',')});
float beam(float x){float w=clamp((x+42.)/82.,0.,1.);float a=w>.55?1.-pow((w-.55)/.45,1.8):1.;float b=w<.32?1.-pow((.32-w)/.32,1.8):1.;return 6.3*a*b;}`;
const NR=520,NA=560;const pos=[],ix=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++)pos.push(i/NA*2-1,0,j/NR);for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;ix.push(a,a+1,a+NA+2,a,a+NA+2,a+NA+1)}
const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.setIndex(ix);
const water=new THREE.Mesh(wg,new THREE.ShaderMaterial({uniforms:WU,side:THREE.DoubleSide,
 vertexShader:OC+`uniform vec3 uCam;uniform float uYaw,uAb;uniform mat4 texM;varying vec3 vP;varying vec2 vS;varying vec4 vR;varying float vH;
 void main(){float rr=1.2*pow(11000.,position.z)-1.,a=uYaw+position.x*uAb;vec2 p=uCam.xz+rr*vec2(cos(a),sin(a));vS=p;vec2 q=p+vec2(uScroll,0.);
 float cell=max(rr*.0185,rr*.0023);vec3 d=vec3(0);for(int i=0;i<3;i++){float L=i==0?SZ.x:i==1?SZ.y:SZ.z;float lod=max(0.,log2(cell*256./L));vec4 t=i==0?textureLod(uA[0],q/L,lod):i==1?textureLod(uA[1],q/L,lod):textureLod(uA[2],q/L,lod);d+=t.xyz;}
 // ship's own waves: bow crest and stern trough
 float b=beam(p.x),dd=abs(p.y)-b;float bw=exp(-pow((p.x-37.)/7.,2.))*exp(-max(dd,0.)/2.8)*1.35;float s=max(0.,38.-p.x);float arm=abs(p.y)-(1.2+s*.30);bw+=.75*exp(-arm*arm/(5.+s*.12))*exp(-s/95.)*step(.0,38.-p.x)*sin(s*.23+1.)*.9;
 d.y+=bw;vec3 w=vec3(p.x+d.x,d.y,p.y+d.z);w.y-=rr*rr/2.6e7;vP=w;vH=d.y;vR=texM*vec4(w.x,0.,w.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:OC+SK+NOISE+`uniform sampler2D tR;uniform vec3 uSun,uLamp;uniform float uFogD,uFoam;varying vec3 vP;varying vec2 vS;varying vec4 vR;varying float vH;
 void main(){vec3 vv=vP-cameraPosition;float dist=length(vv);vec3 v=vv/dist;vec2 q=vS+vec2(uScroll,0.);
 vec4 b0=texture2D(uB[0],q/SZ.x),b1=texture2D(uB[1],q/SZ.y),b2=texture2D(uB[2],q/SZ.z);vec4 b3=texture2D(uB[2],(q.yx*vec2(1.,-1.)+uT*vec2(.3,.2))/4.7);
 vec2 sl=b0.xy+b1.xy+b2.xy*1.15+b3.xy*.42*smoothstep(260.,20.,dist);
 float J=(1.+b0.z+b1.z+b2.z)*(1.+b0.w+b1.w+b2.w);
 vec4 c0=texture2D(uB[0],q/SZ.x,1.),c1=texture2D(uB[1],q/SZ.y,2.);float Js=(1.+c0.z+c1.z)*(1.+c0.w+c1.w);
 float rough=mix(.055,.24,smoothstep(20.,1500.,dist));
 vec3 n=normalize(vec3(-sl.x,1.,-sl.y));float nv=dot(n,-v);if(nv<.02){n=normalize(n-v*(.03-nv));nv=max(dot(n,-v),.02);}
 vec3 R=reflect(v,n);R.y=abs(R.y)+.012;R=normalize(R);
 float F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.72,smoothstep(100.,3000.,dist));
 vec3 sk=min(skyc(R,1.5+rough*14.),vec3(3.2));
 vec2 ruv=vR.xy/vR.w;vec2 off=sl*vec2(.10,.0)+vec2(0.,(sl.x*v.x+sl.y*v.z))*.11;vec2 rl=normalize(vec2(-v.z,v.x));off.x=dot(sl,rl)*.10;off*=clamp(150./dist,.12,1.6);vec4 rf=textureLod(tR,ruv+off,1.6+dist*.002);
 rf*=.80;sk=sk*(1.-clamp(rf.a,0.,1.))+rf.rgb;
 // sun glitter
 vec3 h=normalize(uL-v);float nh=max(dot(n,h),0.),al=rough*rough+.0012;float dg=al/(3.14159*pow(nh*nh*(al-1.)+1.,2.));
 float Fh=.02+.98*pow(1.-max(dot(h,-v),0.),5.);float blk=1.-clamp(rf.a,0.,1.)*.85;vec3 sp=uSun*min(dg*Fh*.55,26.)*blk;
 // body colour and light through crests
 vec3 deep=vec3(.006,.030,.042);float bk=pow(max(dot(v,uL),0.),3.);vec3 sss=vec3(.05,.30,.24)*(max(0.,vH+.35)*.32)*(bk*1.1+.10)*pow(1.-abs(n.y)*.55,1.5)*1.3;
 vec3 c=mix(deep+sss,sk,F)+sp;
 // foam: whitecaps + ship
 float fn=fbm(q*.9)*.6+fbm(q*3.7+4.)*.4;float cap=smoothstep(.80,.42,J)*.55+smoothstep(.74,.50,Js)*.9;
 float bb=beam(vS.x),dd=abs(vS.y)-bb,ins=step(-43.,vS.x)*step(vS.x,41.);float s=max(0.,40.-vS.x);
 float side=ins*exp(-max(dd,0.)/(1.7+s*.03))*(.85+.5*exp(-s/16.));
 float arm=abs(vS.y)-(1.+s*.235);float bow=step(vS.x,41.)*exp(-arm*arm/(2.6+s*.12))*exp(-s/60.)*1.35;
 float w=max(0.,-40.-vS.x);float wk=step(vS.x,-38.)*smoothstep(6.5+w*.075,2.+w*.03,abs(vS.y))*exp(-w/150.)*.78;
 float sf=max(max(side,bow),wk)*uFoam;float fo=max(cap*.85,sf);fo=smoothstep(.0,.42,fo-(1.-fn)*.86+.16)*clamp(fo*1.6,0.,1.);
 float cel=abs(fbm(q*1.5+vec2(uT*.25,3.))*2.-1.)*2.2;fo*=mix(.45+.55*smoothstep(.05,.45,cel),1.,smoothstep(.75,1.3,sf));
 vec3 fc=vec3(.80,.78,.76)*(uSun*vec3(1.,1.25,1.7)*2.1*(1.15*max(dot(normalize(vec3(-sl.x*2.,1.,-sl.y*2.)),uL),0.)+.32)+skyc(vec3(0.,1.,0.),7.)*.9+vec3(.10,.08,.11));
 c=mix(c,fc,clamp(fo,0.,.93));
 c=mix(c,fogc(v),1.-exp(-pow(dist*uFogD,1.15)));gl_FragColor=vec4(min(c,vec3(30.)),1.);}`}));water.frustumCulled=false;scene.add(water);
// ---------- sky dome with sun disc
const dome=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.ShaderMaterial({uniforms:SU,side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);}',
 fragmentShader:SK+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(fogc(d),skyc(d,0.),smoothstep(-.004,.012,d.y));float a=acos(clamp(dot(d,uL),-1.,1.));c+=vec3(26.,15.,6.)*smoothstep(.0118,.0100,a);gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome);
// ---------- bow spray
const NS=6000,sg=new THREE.BufferGeometry(),sa=new Float32Array(NS*3),sz=new Float32Array(NS);sg.setAttribute('position',new THREE.BufferAttribute(sa,3));sg.setAttribute('sz',new THREE.BufferAttribute(sz,1));
const spray=new THREE.Points(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:H}},vertexShader:'attribute float sz;varying float a;uniform float uH;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;a=min(1.,sz);gl_PointSize=clamp(sz*uH*.55/-m.z,0.,60.);if(sz<=0.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.5,1.12,.88),smoothstep(1.,0.,d)*.42);}'}));spray.frustumCulled=false;scene.add(spray);
const pow4=x=>x*x*x*x;const hs=n=>{const s=Math.sin(n*91.7)*43758.5453;return s-Math.floor(s)};
function upSpray(t,power){for(let i=0;i<NS;i++){const T=1.3+hs(i)*1.1,ph=t/T+hs(i+.3),k=Math.floor(ph),a=(ph-k)*T,q=i+k*17.13,s=i&1?1:-1;const burst=Math.pow(.5+.5*Math.sin((t-a)*1.25+1.1),2)*power;const vy=(2.2+4.6*hs(q+.1))*burst,vz=(1.6+3.6*hs(q+.2))*(.5+burst),vx=-(4.5+3*hs(q+.4));
 sa[i*3]=40.5-hs(q+.5)*5+vx*a;sa[i*3+1]=.5+vy*a-4.2*a*a;sa[i*3+2]=s*(.6+hs(q+.6)*.8+(hs(q+.5)*5)*.25+vz*a);sz[i]=sa[i*3+1]<-.6?0:(.07+.26*pow4(hs(q+.7)))*(.6+a*1.2)*Math.min(1,burst+.15)}
 sg.attributes.position.needsUpdate=sg.attributes.sz.needsUpdate=true}
// ---------- post
const dt=new THREE.DepthTexture(W,H,THREE.FloatType);const main=RT(W,H,{depthBuffer:true,samples:4,depthTexture:dt});
const hw=W>>1,hh=H>>1,vol=RT(hw,hh),vol2=RT(hw,hh);const cam=new THREE.PerspectiveCamera(40,W/H,.8,14000);
const PU={tC:{value:main.texture},tD:{value:dt},sunUV:{value:new THREE.Vector3()},iVP:{value:new THREE.Matrix4()},cp:{value:V(0,0,0)},lamp:{value:V(0,0,0)},bAng:{value:0},bPow:{value:1},rayPow:{value:1},asp:{value:W/H},uT:U.uT,...SU};
const volM=pass(NOISE+SK+`uniform sampler2D tC,tD;uniform vec3 sunUV,cp,lamp;uniform mat4 iVP;uniform float bAng,bPow,rayPow,asp,uT;
void main(){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 acc=vec3(0);
 // god rays: light from open sky, cut by sails, rigging and clouds
 vec2 dl=(sunUV.xy-vUv)*.94/72.;vec2 u=vUv+dl*j;float dec=1.;for(int i=0;i<72;i++){vec3 c=texture2D(tC,u).rgb;float d=texture2D(tD,u).r;vec2 e=(u-sunUV.xy)*vec2(asp,1.);float near=exp(-dot(e,e)*34.);float o=step(.99999,d)*step(0.,u.y)*step(u.y,1.);acc+=o*min(c,vec3(5.))*near*dec;dec*=.982;u+=dl;}
 acc=acc*rayPow/72.*vec3(1.,.66,.36)*1.0;
 // lighthouse beam: march the view ray through a rotating double cone in haze
 vec4 h=iVP*vec4(vUv*2.-1.,1.,1.);vec3 rd=normalize(h.xyz/h.w-cp);float z=texture2D(tD,vUv).r;vec4 w=iVP*vec4(vUv*2.-1.,z*2.-1.,1.);float mx=z>.99999?5000.:length(w.xyz/w.w-cp);
 vec3 ax=normalize(vec3(cos(bAng),-.012,sin(bAng)));vec3 bc=vec3(0);float tc=dot(lamp-cp,rd);float t0=max(0.,tc-900.),t1=min(mx,tc+900.);
 if(t1>t0){float st=(t1-t0)/56.;for(int i=0;i<56;i++){float f=(float(i)+j)/56.;float s=t0+(t1-t0)*f;vec3 p=cp+rd*s-lamp;float r=length(p),a=dot(p,ax);float perp=length(p-ax*a);float wd=1.6+abs(a)*.045;float g=exp(-perp*perp/(wd*wd));bc+=g*(12./(12.+r))*exp(-r/520.)*(.65+.7*vn(p.xz*.02+uT*.2)*vn(p.xy*.05))*st;}}
 vec3 lp=lamp-cp;float ld=length(cross(lp,rd));float vis=step(length(lp)-30.,mx);bc+=vis*(42./(1.+ld*ld*.10))*(.35+.65*pow(abs(dot(ax,normalize(lp))),30.));
 acc+=vec3(1.,.62,.27)*bc*.26*bPow;gl_FragColor=vec4(acc,1.);}`,PU);
const blurM=pass(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)/8.);c+=texture2D(t,vUv+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()}});
const mips=[];for(let i=0,w=hw,h=hh;i<6;i++,w>>=1,h>>=1)mips.push([RT(w,h),RT(w,h)]);
const brM=pass(`uniform sampler2D t;void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.6,4.5,l),1.);}`,{t:{value:main.texture}}),cpM=pass(`uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}`,{t:{value:null}});
const dof=RT(W,H),DU={tC:{value:main.texture},tD:{value:dt},foco:{value:100},apertura:{value:0},cerca:{value:.8},lejos:{value:14000},asp:{value:W/H}},dofM=new THREE.ShaderMaterial({uniforms:DU,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:DESENFOQUE});
const FU2={mb:{value:0},tC:{value:main.texture},tV:{value:vol.texture},b0:{value:0},b1:{value:0},b2:{value:0},b3:{value:0},b4:{value:0},b5:{value:0},uT:U.uT,fade:{value:1},exp0:{value:1}};
const finM=pass(`uniform sampler2D tC,tV,b0,b1,b2,b3,b4,b5;uniform float uT,fade,exp0,mb;
vec3 aces(vec3 x){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
void main(){vec2 q=vUv-.5;vec2 ca=q*dot(q,q)*.0035;vec3 c=vec3(texture2D(tC,vUv+ca).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ca).b);if(mb!=0.){c=vec3(0);for(int i=0;i<24;i++)c+=min(texture2D(tC,vUv+vec2((float(i)/23.-.5)*mb,0.)).rgb,vec3(12.));c/=24.;}c=min(c,vec3(30.));
 c+=texture2D(tV,vUv).rgb;c+=(texture2D(b0,vUv).rgb*.07+texture2D(b1,vUv).rgb*.055+texture2D(b2,vUv).rgb*.045+texture2D(b3,vUv).rgb*.035+texture2D(b4,vUv).rgb*.025+texture2D(b5,vUv).rgb*.018);
 c*=exp0;c=aces(c*1.25);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
 float l=dot(c,vec3(.3,.59,.11));c+=vec3(-.012,.010,.026)*(1.-smoothstep(0.,.45,l))+vec3(.022,.006,-.022)*smoothstep(.45,1.,l);c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.22);
 c*=1.-.34*smoothstep(.25,.85,length(q*vec2(.95,1.)));c+=(h(vUv*vec2(1080.,1920.)+fract(uT*7.31)*91.)-.5)*.026;gl_FragColor=vec4(c*fade,1.);}`,FU2);
// ---------- shots: ship heads +x, world scrolls under it
const es=x=>x*x*(3-2*x),SP=5.6;
const SHOTS=[
 {d:5.5,az:-.445,fov:[43,40],p:[V(-160,4.8,84),V(-143,5.8,76)],l:[V(-3,25,0),V(-1,24.5,0)],lh:[900,-.335,1.15],ray:1.0,ba:[2.2,.62],bp:1,ex:1.0},
 {d:4.5,az:-.95,fov:[50,48],p:[V(94,4.2,-36),V(80,5.4,-42)],l:[V(27,19,0),V(24,20,0)],lh:[900,2.55,1],ray:.7,ba:[1,.6],bp:.8,ex:.86},
 {d:7,az:-1.60,fov:[43,46],p:[V(-22,8,330),V(4,10,340)],l:[V(2,34,0),V(8,36,0)],lh:[760,-1.335,1.05],ray:.62,ba:[2.55,.40],bp:1.0,ex:.88}];
const buoy=new THREE.Group();{const m=(c,e)=>{const q=new THREE.MeshStandardMaterial({color:c,roughness:.5,...e});addFog(q);return q};const a=(g,c,y,e)=>{const o=new THREE.Mesh(g,m(c,e));o.position.y=y;buoy.add(o)};a(new THREE.CylinderGeometry(.62,.8,.75,28),0xb02a1c,.2);a(new THREE.CylinderGeometry(.16,.55,1.25,4,1,true),0xb02a1c,1.2,{side:THREE.DoubleSide,wireframe:false});a(new THREE.CylinderGeometry(.17,.17,.3,16),0xffd9a0,1.95,{emissive:0xffa23c,emissiveIntensity:3});a(new THREE.ConeGeometry(.22,.16,16),0x222222,2.17);scene.add(buoy);buoy.visible=false}
if(Q.get('nueve')){const C=V(4,24,0),L=112,o={C,L},c0={fov:[45,45],p:[C,C],l:[C,C],lh:[0,0,1],az:-.445,ray:.8,bp:1,ex:.95,ba:[2.2,.62],land:[1000,-330,1.15]},D=+Q.get('nueve')||2.2;SHOTS.length=0;
 const add=(cam,x={})=>SHOTS.push({...c0,d:D,cam,...x});
 add(MV.travelling(o),{az:-1.1});add(MV.contrapicado({...o,lado:-1}),{az:-.95,ex:.86});add(MV.grua(o),{az:-.4});add(MV.orbita(o),{az:-.6});
 add(MV.dron({puntos:[V(-112,52,58),V(-66,40,34),V(-25.8,32.2,6.5),V(-24.5,30.5,-7),V(-2,25,-27),V(45,17,-42),V(95,12,-50),V(125,11,-54)]}),{d:D*1.5,az:-.5});
 add(MV.dollyZoom({C:V(8,22,0),ancho:62,dir:V(-1,-.17,.36),d0:1.05,d1:4.2}),{land:[1150,-440,1.3]});
 {const p=V(-60,2.6,96),m=V(5,16,0),u=m.clone().sub(p).setY(0).normalize(),b=p.clone().addScaledVector(u,7).add(V(-1.0,-2.6,-.9));add(MV.cambioDeFoco({pos:p,mira:m,cerca:7,lejos:115,fov:44}),{buoy:b,az:-.75})}
 add(MV.camaraLenta({pos0:V(62,3.4,-15),pos1:V(57,3.0,-17),mira:V(41,4.5,0),fov:52}),{az:-.95,ex:.86,d:D*1.2,tiempo:tiempoLento(D*1.2)});
 add(MV.barrido({pos:V(-70,7,120),desde:V(5,24,0),hasta:V(1000,62,-120)}),{land:[1000,-120,1.5],az:-.9})}
if(!Q.get('simple')&&!Q.get('nueve')){const C=V(4,24,0),L=112,c0={fov:[45,45],p:[C,C],l:[C,C],lh:[0,0,1],az:-.445,ray:.8,bp:1,ex:.95,ba:[2.6,.55],land:[560,-95,1.25]};SHOTS.length=0;
 const add=(d,cam,x={})=>SHOTS.push({...c0,d,cam,...x}),L3=(a,b,k)=>a.clone().lerp(b,k),me=k=>k+.6*(suave(k)-k),va=(p0,p1,m0,m1,f0,f1,x={})=>k=>{const e=me(k);return{pos:L3(p0,p1,e),mira:L3(m0,m1,e),fov:f0+(f1-f0)*e,...x}};
 add(4.6,va(V(-215,128,-86),V(-168,66,-74),V(120,6,34),V(70,14,18),46,44),{az:.30,ray:.6,land:[560,95,1.25]});
 add(3.8,va(V(-47.2,13.6,-24.5),V(-48.6,14.4,-22.5),V(-52.0,14.0,-1.0),V(-52.2,14.4,-1.0),44,42,{foco:23.5,apertura:.04}),{az:1.30,ray:.5,ex:.98,land:[-60,1500,1]});
 add(5.4,va(V(-55.5,5.6,-19.5),V(-50.5,7.8,-24),V(-41,6.7,-5),V(-36.5,10.2,-4.6),43,50),{az:-1.05,ex:.84,land:[900,900,1]});
 add(2.6,MV.contrapicado({C,L,lado:-1}),{az:-.95,ex:.86,land:[900,900,1]});
 add(2.6,va(V(50,27.5,-21),V(47.5,30.5,-23.5),V(30.6,26.6,-1.2),V(30.6,29,-.6),37,39,{foco:20,apertura:.03}),{az:-1.0,ex:.86,land:[900,900,1]});
 add(5.6,dronFluido({dur:5.6,camino:[V(-122,40,-78),V(-78,33,-56),V(-32,26,-39),V(16,20,-31),V(58,15.5,-25),V(98,12.5,-13),V(130,12,-3)],miradas:[V(-18,22,0),V(-4,22,0),V(14,23,0),V(38,24,6),V(165,24,20),V(330,29,40),V(560,42,64)],fov:[52,58]}),{az:.36,land:[590,66,1.2]});
 add(5.5,va(V(-22,7,-330),V(4,24,-345),V(6,34,0),V(12,33,0),43,47),{az:1.60,ray:.62,ex:.88,ba:[2.4,.42],land:[185,420,1.05]})}
const solo=Q.get('solo');if(solo!=null)SHOTS.splice(0,99,SHOTS[+solo]);
window.DUR=SHOTS.reduce((a,s)=>a+s.d,0);
let cur=-1;
window.frame=(t0)=>{let t=t0,i=0,a=t;while(i<SHOTS.length-1&&a>=SHOTS[i].d){a-=SHOTS[i].d;i++}const S=SHOTS[i],k=clamp(a/S.d,0,1),e=lerp(k,es(k),.6);t=S.tiempo?t-a+S.tiempo(a):t;U.uT.value=t;
 ocean.update(t+i*13);const sc=(t+i*30)*SP;WU.uScroll.value=sc;
 // float the hull on the waves
 let hv=0,ps=0,rl=0,n=0;for(let x=-40;x<=40;x+=8){for(const z of[-5,0,5]){const h=ocean.height(x+sc,z);hv+=h;ps+=h*x;rl+=h*z;n++}}hv/=n;const pitch=ps/(n*640),roll=rl/(n*16.7);
 rig.position.y=hv*.8-.15;rig.rotation.set(.055+roll*.22,0,pitch*.9);ship.userData.update(t);upSpray(t,1+clamp(-pitch*18,-.4,.9));
 // sun and sky
 const L=V(Math.cos(EL)*Math.cos(S.az),Math.sin(EL),Math.cos(EL)*Math.sin(S.az));SU.uL.value.copy(L);SU.uAz.value=S.az;scene.environmentRotation.set(0,-S.az,0);sun.position.copy(L).multiplyScalar(250).add(V(0,18,0));sun.target.position.set(0,18,0);
 // camera, riding the swell a little
 cam.fov=lerp(S.fov[0],S.fov[1],e);cam.position.lerpVectors(S.p[0],S.p[1],e);const tg=V(0,0,0).lerpVectors(S.l[0],S.l[1],e);const ch=ocean.height(cam.position.x+sc,cam.position.z);cam.position.y+=ch*.5+.15*Math.sin(t*.9);tg.y+=ch*.35;
 cam.up.set(.012*Math.sin(t*.7),1,.010*Math.sin(t*.53+1));cam.lookAt(tg);const mv=S.cam&&S.cam(k);WU.uAb.value=S.cam?1.25:.62;if(mv){cam.position.copy(mv.pos);tg.copy(mv.mira);cam.fov=mv.fov;cam.up.set(0,1,0);const ch=ocean.height(cam.position.x+sc,cam.position.z);if(cam.position.y<12){cam.position.y=Math.max(cam.position.y+ch*.5,ch+1.6);tg.y+=ch*.3}cam.lookAt(tg);if(mv.giro){const f=tg.clone().sub(cam.position).normalize();cam.up.applyAxisAngle(f,mv.giro);cam.lookAt(tg)}}
 buoy.visible=!!S.buoy;if(S.buoy){buoy.position.copy(S.buoy);buoy.position.y=ocean.height(S.buoy.x+sc,S.buoy.z)*.8;buoy.position.y=Math.max(buoy.position.y,cam.position.y-2.1);buoy.rotation.set(.1*Math.sin(t*1.3),0,.12*Math.sin(t*1.7))}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(S.land){land.position.set(S.land[0],0,S.land[1]);land.scale.setScalar(S.land[2]);land.rotation.y=.9;S.lh=[0,0,S.land[2]]}else{land.position.set(cam.position.x+S.lh[0]*Math.cos(S.lh[1]),0,cam.position.z+S.lh[0]*Math.sin(S.lh[1]));land.scale.setScalar(S.lh[2]);land.rotation.y=-S.lh[1]+Math.PI/2+.3;}
 const lamp=V(land.position.x,land.userData.lamp*S.lh[2],land.position.z);
 const vd=tg.clone().sub(cam.position);WU.uCam.value.copy(cam.position).addScaledVector(V(vd.x,0,vd.z).normalize(),-6);WU.uYaw.value=Math.atan2(vd.z,vd.x);
 // mirror camera under the water
 vcam.copy(cam);vcam.position.y*=-1;vcam.up.set(cam.up.x,-cam.up.y,cam.up.z);vcam.lookAt(tg.x,-tg.y,tg.z);vcam.updateMatrixWorld();vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
 texM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
 water.visible=dome.visible=spray.visible=false;r.shadowMap.autoUpdate=true;r.clippingPlanes=[new THREE.Plane(V(0,1,0),.3)];r.setRenderTarget(refl);r.setClearColor(0,0);r.clear();r.render(scene,vcam);r.clippingPlanes=[];r.shadowMap.autoUpdate=false;
 water.visible=dome.visible=spray.visible=true;r.setRenderTarget(main);r.clear();r.render(scene,cam);
 const sp=cam.position.clone().addScaledVector(L,5000).project(cam);const front=L.dot(vd)>0?1:0;PU.sunUV.value.set(sp.x*.5+.5,sp.y*.5+.5,front);PU.rayPow.value=front*S.ray;PU.iVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);PU.cp.value.copy(cam.position);PU.lamp.value.copy(lamp);PU.bAng.value=S.ba[0]+S.ba[1]*a;PU.bPow.value=S.bp;run(volM,vol);
 const bl=(src,dst,x,y)=>{blurM.uniforms.t.value=src.texture;blurM.uniforms.d.value.set(x,y);run(blurM,dst)};bl(vol,vol2,1/hw,0);bl(vol2,vol,0,1/hh);bl(vol,vol2,2.3/hw,0);bl(vol2,vol,0,2.3/hh);
 run(brM,mips[0][0]);for(let m=0;m<6;m++){const[A,B]=mips[m];if(m){cpM.uniforms.t.value=mips[m-1][0].texture;run(cpM,A)}bl(A,B,1/A.width,0);bl(B,A,0,1/A.height);FU2['b'+m].value=A.texture}
 const ap=mv&&mv.apertura||0;DU.foco.value=mv&&mv.foco||100;DU.apertura.value=ap;if(ap)run(dofM,dof);FU2.tC.value=ap?dof.texture:main.texture;FU2.mb.value=mv&&mv.barrido||0;FU2.exp0.value=S.ex;FU2.fade.value=solo!=null?1:smoothstep(t0,0,.7)*(1-smoothstep(t0,DUR-1.1,DUR-.05));run(finM,null);
 return r.domElement.toDataURL('image/jpeg',.94)};
THREE.DefaultLoadingManager.itemStart('x');THREE.DefaultLoadingManager.onLoad=()=>{window.ready=true};THREE.DefaultLoadingManager.itemEnd('x');
