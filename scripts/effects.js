// Reusable render effects. GLSL to attach to a material or a pass, and procedurally generated geometry.
import * as THREE from 'three';
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
// Bump relief without a file: tilts the normal by a height h (in metres). p: position in camera space
export const RELIEF=`vec3 relief(vec3 p,vec3 n,float h){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}`;
// Caustics: a net of light under the water, written for this project. Three families of warped ridges; the light is where a ridge is close to zero. Multiply by the sun colour and by exp(-depth*1.2)
export const CAUSTICS=`float caustic(vec2 p,float t){vec2 q=p+.35*vec2(sin(p.y*1.7+t),cos(p.x*1.3-t*.7));float a=abs(sin(q.x*2.1+q.y*.7+t*.8));float b=abs(sin(q.y*2.3-q.x*.9-t*.6));float c=abs(sin((q.x+q.y)*1.6+t*.5+sin(q.y*1.1)));float r=min(a,min(b,c));return pow(1.-r,22.);}`;
// Light passing through (leaves, sails, glass): add light*colour*transmission(N,L)*thickness
export const TRANSMISSION=`float transmission(vec3 n,vec3 l){return pow(clamp(dot(-n,l)*.5+.5,0.,1.),2.);}`;
// Rim light: add colour*rim(N,V,3.2)
export const EDGE=`float edge(vec3 n,vec3 v,float k){return pow(1.-clamp(dot(n,v),0.,1.),k);}`;
// Wind: displaces according to height; gusts that travel across the scene
export const WIND=`vec3 wind(vec3 p,float t,float k){float g=.6+.4*sin(t*.7+p.x*.35);return vec3(sin(t*1.7+p.x*.9+p.y*.5),.25*sin(t*2.3+p.z),cos(t*1.3+p.z*.8))*k*g;}`;
// Ambient occlusion from depth. iP: inverse projection, P: projection
export const OCCLUSION=`varying vec2 vUv;uniform sampler2D tD;uniform mat4 P,iP;uniform float radius;
vec3 vp(vec2 u){vec4 a=iP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return a.xyz/a.w;}
void main(){vec3 p=vp(vUv);if(p.z<-400.){gl_FragColor=vec4(1);return;}vec3 n=normalize(cross(dFdx(p),dFdy(p)));float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,o=0.;
for(int i=0;i<20;i++){float f=(float(i)+.5)/20.,a=float(i)*2.39996+j,z=1.-f;vec3 d=vec3(cos(a)*sqrt(1.-z*z),sin(a)*sqrt(1.-z*z),z);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0)));d=t*d.x+cross(n,t)*d.y+n*d.z;vec3 s=p+n*.015+d*radius*mix(.1,1.,f*f);vec4 q=P*vec4(s,1.);float z2=vp(q.xy/q.w*.5+.5).z;o+=step(s.z+.012,z2)*smoothstep(1.,0.,abs(p.z-z2)/(radius*2.));}
gl_FragColor=vec4(vec3(1.-o/20.),1.);}`;
// Depth of field: focus in metres, aperture 0 (everything sharp) to 0.03
export const DOF=`varying vec2 vUv;uniform sampler2D tC,tD;uniform float focusDist,aperture,nearZ,farZ,asp;
float dist(vec2 u){float z=texture2D(tD,u).r*2.-1.;return 2.*nearZ*farZ/(farZ+nearZ-z*(farZ-nearZ));}float coc(float d){return min(abs(1.-focusDist/d)*aperture,.022);}
void main(){float d0=dist(vUv),c0=coc(d0);vec3 s=texture2D(tC,vUv).rgb;float w=1.;for(int i=1;i<48;i++){float r=sqrt(float(i)/48.),a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a)*asp)*r;float R=.022;vec2 u=vUv+o*R;float d=dist(u),c=coc(d);if(d>d0+.5)c=min(c,c0);float k=smoothstep(r*R-.0015,r*R+.0015,c);s+=min(texture2D(tC,u).rgb,vec3(12.))*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
// Hydraulic erosion: droplets that lift and deposit soil. h: Float32Array n*n in metres, cell size in metres
export function erode(h,n,{droplets=60000,maxSteps=48,strength=.3,seed=3}={}){let s=seed;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let g=0;g<droplets;g++){let x=1+R()*(n-3),y=1+R()*(n-3),dx=0,dy=0,v=1,w=1,c=0;for(let k=0;k<maxSteps;k++){const i=x|0,j=y|0,u=x-i,q=y-j,o=j*n+i,a=h[o],b=h[o+1],d=h[o+n],e=h[o+n+1],gx=(b-a)*(1-q)+(e-d)*q,gy=(d-a)*(1-u)+(e-b)*u,H=a*(1-u)*(1-q)+b*u*(1-q)+d*(1-u)*q+e*u*q;
  dx=dx*.1-gx*.9;dy=dy*.1-gy*.9;const l=Math.hypot(dx,dy);if(l<1e-6)break;dx/=l;dy/=l;const X=x+dx,Y=y+dy;if(X<1||Y<1||X>n-3||Y>n-3)break;const I=X|0,J=Y|0,U=X-I,V=Y-J,O=J*n+I,N=h[O]*(1-U)*(1-V)+h[O+1]*U*(1-V)+h[O+n]*(1-U)*V+h[O+n+1]*U*V,D=N-H,cap=Math.max(-D,.01)*v*w*4;
  const put=m=>{h[o]+=m*(1-u)*(1-q);h[o+1]+=m*u*(1-q);h[o+n]+=m*(1-u)*q;h[o+n+1]+=m*u*q};
  if(D>0||c>cap){const m=D>0?Math.min(D,c):(c-cap)*.3;c-=m;put(m)}else{const m=Math.min((cap-c)*strength,-D);c+=m;put(-m)}v=Math.sqrt(Math.max(0,v*v-D*4));w*=.98;x=X;y=Y}}return h}
// Fractal branches: returns segments {a,b,r1,r2} and tips where instanced leaves go
export function branch({height=2.6,radius=.13,levels=6,seed=11,spread=.62}={}){let s=seed;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};const segs=[],tips=[];
 const f=(a,d,L,r,n)=>{const m=a.clone().addScaledVector(d,L*.55).add(new THREE.Vector3(R()-.5,0,R()-.5).multiplyScalar(L*.13)),b=m.clone().addScaledVector(d,L*.45);segs.push({a,b:m,r1:r,r2:r*.86},{a:m,b,r1:r*.86,r2:r*.72});if(n<=2)tips.push(m.clone(),b.clone());if(n<=0)return;const q=n>4?3:2+(R()<.45?1:0),g0=R()*6.28;for(let i=0;i<q;i++){const g=g0+i*6.283/q+R()*.6,o=new THREE.Vector3(Math.cos(g),0,Math.sin(g)),e=d.clone().multiplyScalar(1-spread*.5).addScaledVector(o,spread*(.7+R()*.5));e.y+=.12;f(b,e.normalize(),L*(.66+R()*.16),r*.66,n-1)}};
 f(new THREE.Vector3(),new THREE.Vector3(.06,1,.02).normalize(),height*.5,radius,levels);return{segs,tips}}
