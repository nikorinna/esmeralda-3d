// Nine camera moves. Preset names are Spanish identifiers kept for compatibility: travelling, contrapicado (low angle), grua (crane), orbita (orbit), dron (drone), etc. Each returns (k 0..1) => {pos, look, fov, roll, focus, aperture, whip}
// Convention: the subject moves toward +x; centro C y largo L en metros. Todos entran y salen suaves.
import {Vector3 as V3,CatmullRomCurve3 as Curva,MathUtils as M} from 'three';
const V=(x,y,z)=>new V3(x,y,z),mez=(a,b,k)=>a.clone().lerp(b,k);
export const suave=k=>k*k*k*(k*(k*6-15)+10);
export const medio=k=>M.lerp(k,suave(k),.6); // eases in and out, never fully stops
export const movimientos={
 travelling:({C,L,lado=1})=>k=>({pos:V(C.x+L*(-.22+.34*medio(k)),C.y*.42,lado*L*.72),mira:V(C.x+L*(-.12+.24*medio(k)),C.y*.95,0),fov:50}),
 contrapicado:({C,L,lado=1})=>k=>({pos:V(C.x+L*.74-6*medio(k),3.2,lado*L*.16),mira:V(C.x+L*.22,C.y*(.9+.25*medio(k)),0),fov:60}),
 grua:({C,L,lado=1,alto=95})=>k=>({pos:V(C.x-L*(1.05+.35*suave(k)),M.lerp(5,alto,suave(k)),lado*L*(.55+.2*suave(k))),mira:V(C.x+L*.5*suave(k),M.lerp(C.y,C.y*.3,suave(k)),0),fov:50}),
 orbita:({C,L,desde=2.5,arco=-1.35,r=1.28})=>k=>{const a=desde+arco*medio(k);return{pos:V(C.x+Math.cos(a)*L*r,C.y*.5,Math.sin(a)*L*r),mira:C.clone(),fov:50}},
 dron:({puntos,mirar=.09,fov=74})=>{const c=new Curva(puntos,false,'centripetal');return k=>{const u=medio(k)*(1-mirar-.001),p=c.getPointAt(u),q=c.getPointAt(u+mirar),a=c.getTangentAt(u),b=c.getTangentAt(Math.min(1,u+.05)),g=M.clamp((a.z*b.x-a.x*b.z)*1.6,-.32,.32);return{pos:p,mira:q,fov,giro:g}}},
 // Dolly back while zooming in: the subject keeps its size and the background grows
 dollyZoom:({C,ancho,dir=V(-1,.02,.12),d0=1,d1=3.4})=>k=>{const d=ancho*M.lerp(d0,d1,suave(k)),u=dir.clone().normalize();return{pos:C.clone().addScaledVector(u,d),mira:C.clone(),fov:2*M.radToDeg(Math.atan(ancho*.62/d))}},
 cambioDeFoco:({pos,mira,cerca,lejos,fov=38,apertura=.02})=>k=>{const s=suave(M.clamp((k-.28)/.44,0,1));return{pos,mira,fov,foco:1/M.lerp(1/cerca,1/lejos,s),apertura}},
 camaraLenta:({pos0,pos1,mira,fov=42})=>k=>({pos:mez(pos0,pos1,k),mira,fov}),
 // Whip pan: cut at the point of greatest blur
 barrido:({pos,desde,hasta,fov=46})=>k=>{const s=suave(M.clamp((k-.42)/.36,0,1)),v=k>.42&&k<.78?Math.pow(Math.sin((k-.42)/.36*Math.PI),2):0,A=desde.clone().sub(pos),B=hasta.clone().sub(pos),a=Math.atan2(A.z,A.x);let b=Math.atan2(B.z,B.x);const r=M.lerp(Math.hypot(A.x,A.z),Math.hypot(B.x,B.z),s),g=M.lerp(a,b,s);return{pos,mira:V(pos.x+Math.cos(g)*r,M.lerp(desde.y,hasta.y,s),pos.z+Math.sin(g)*r),fov,barrido:v*.11*Math.sign(b-a)}}};
// Scene time for slow motion: normal speed, slows to `lento`, then returns
export const tiempoLento=(dur,lento=.22)=>{const n=400,T=[0];for(let i=1;i<=n;i++){const k=i/n;T.push(T[i-1]+dur/n*M.lerp(1,lento,suave(M.clamp((k-.12)/.2,0,1))))}return a=>T[Math.min(n,Math.max(0,Math.round(a/dur*n)))]};

// Smooth drone: path and gaze are separate, both smoothed over time, roll follows the curve, with a slight pulse
export const dronFluido=({camino,miradas,dur,fov=[60,60],entrada=.16,salida=.16,pulso=1})=>{const n=600,A=new Curva(camino,false,'centripetal'),B=new Curva(miradas,false,'centripetal');A.arcLengthDivisions=B.arcLengthDivisions=800;
 const vel=k=>.35+.65*Math.min(1,k/entrada,(1-k)/salida),ac=[0];for(let i=1;i<=n;i++)ac.push(ac[i-1]+vel((i-.5)/n));const u=ac.map(x=>x/ac[n]);
 const filtro=(v,s)=>{const r=Math.round(s*n*3),w=[];for(let i=-r;i<=r;i++)w.push(Math.exp(-i*i/(2*(s*n)**2)));return v.map((_,i)=>{const o=V(0,0,0);let t=0;for(let j=-r;j<=r;j++){const q=i+j;let p;if(q<0)p=v[0].clone().multiplyScalar(2).sub(v[Math.min(n,-q)]);else if(q>n)p=v[n].clone().multiplyScalar(2).sub(v[Math.max(0,2*n-q)]);else p=v[q];o.addScaledVector(p,w[j+r]);t+=w[j+r]}return o.multiplyScalar(1/t)})};
 const p=filtro(u.map(x=>A.getPointAt(x)),.05),m=filtro(u.map((x,i)=>B.getPoint(i/n)),.06);let g=p.map((_,i)=>{const a=p[Math.max(0,i-12)],b=p[i],c=p[Math.min(n,i+12)],d1=b.clone().sub(a),d2=c.clone().sub(b);return V(M.clamp((d1.z*d2.x-d1.x*d2.z)/(d1.length()*d2.length()+1e-6)*5,-.14,.14),0,0)});g=filtro(g,.07);
 return k=>{const x=M.clamp(k,0,1)*n,i=Math.min(n-1,x|0),f=x-i,t=k*dur,q=(a,b,c)=>pulso*(Math.sin(t*a+b)+.5*Math.sin(t*a*2.17+c));return{pos:mez(p[i],p[i+1],f).add(V(q(.9,0,1)*.10,q(1.1,2,3)*.08,q(.8,4,5)*.10)),mira:mez(m[i],m[i+1],f).add(V(0,q(.7,1,2)*.12,0)),fov:M.lerp(fov[0],fov[1],suave(k)),giro:M.lerp(g[i].x,g[i+1].x,f)+q(.6,3,1)*.004}}};
