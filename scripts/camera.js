// Nine camera moves: travelling, lowAngle, crane, orbit, drone, etc. Each returns (k 0..1) => {pos,look,fov}.
// Convention: the subject moves toward +x; centre C and length L in metres. Every move eases in and out.
import {Vector3 as V3,CatmullRomCurve3 as Curve,MathUtils as M} from 'three';
const V=(x,y,z)=>new V3(x,y,z),blend=(a,b,k)=>a.clone().lerp(b,k);
export const ease=k=>k*k*k*(k*(k*6-15)+10);
export const middle=k=>M.lerp(k,ease(k),.6); // eases in and out, never fully stops
export const cameraMoves={
 travelling:({C,L,side=1})=>k=>({pos:V(C.x+L*(-.22+.34*middle(k)),C.y*.42,side*L*.72),look:V(C.x+L*(-.12+.24*middle(k)),C.y*.95,0),fov:50}),
 lowAngle:({C,L,side=1})=>k=>({pos:V(C.x+L*.74-6*middle(k),3.2,side*L*.16),look:V(C.x+L*.22,C.y*(.9+.25*middle(k)),0),fov:60}),
 crane:({C,L,side=1,height=95})=>k=>({pos:V(C.x-L*(1.05+.35*ease(k)),M.lerp(5,height,ease(k)),side*L*(.55+.2*ease(k))),look:V(C.x+L*.5*ease(k),M.lerp(C.y,C.y*.3,ease(k)),0),fov:50}),
 orbit:({C,L,from0=2.5,arc=-1.35,r=1.28})=>k=>{const a=from0+arc*middle(k);return{pos:V(C.x+Math.cos(a)*L*r,C.y*.5,Math.sin(a)*L*r),look:C.clone(),fov:50}},
 drone:({points,lookAhead=.09,fov=74})=>{const c=new Curve(points,false,'centripetal');return k=>{const u=middle(k)*(1-lookAhead-.001),p=c.getPointAt(u),q=c.getPointAt(u+lookAhead),a=c.getTangentAt(u),b=c.getTangentAt(Math.min(1,u+.05)),g=M.clamp((a.z*b.x-a.x*b.z)*1.6,-.32,.32);return{pos:p,look:q,fov,roll:g}}},
 // Dolly back while zooming in: the subject keeps its size and the background grows
 dollyZoom:({C,width,dir=V(-1,.02,.12),d0=1,d1=3.4})=>k=>{const d=width*M.lerp(d0,d1,ease(k)),u=dir.clone().normalize();return{pos:C.clone().addScaledVector(u,d),look:C.clone(),fov:2*M.radToDeg(Math.atan(width*.62/d))}},
 rackFocus:({pos,look,nearZ,farZ,fov=38,aperture=.02})=>k=>{const s=ease(M.clamp((k-.28)/.44,0,1));return{pos,look,fov,focusDist:1/M.lerp(1/nearZ,1/farZ,s),aperture}},
 slowMotion:({pos0,pos1,look,fov=42})=>k=>({pos:blend(pos0,pos1,k),look,fov}),
 // Whip pan: cut at the point of greatest blur
 sweep:({pos,from0,to0,fov=46})=>k=>{const s=ease(M.clamp((k-.42)/.36,0,1)),v=k>.42&&k<.78?Math.pow(Math.sin((k-.42)/.36*Math.PI),2):0,A=from0.clone().sub(pos),B=to0.clone().sub(pos),a=Math.atan2(A.z,A.x);let b=Math.atan2(B.z,B.x);const r=M.lerp(Math.hypot(A.x,A.z),Math.hypot(B.x,B.z),s),g=M.lerp(a,b,s);return{pos,look:V(pos.x+Math.cos(g)*r,M.lerp(from0.y,to0.y,s),pos.z+Math.sin(g)*r),fov,sweep:v*.11*Math.sign(b-a)}}};
// Scene time for slow motion: normal speed, slows to `slow`, then returns
export const slowTime=(dur,slow=.22)=>{const n=400,T=[0];for(let i=1;i<=n;i++){const k=i/n;T.push(T[i-1]+dur/n*M.lerp(1,slow,ease(M.clamp((k-.12)/.2,0,1))))}return a=>T[Math.min(n,Math.max(0,Math.round(a/dur*n)))]};

// Smooth drone: path and gaze are separate, both smoothed over time, roll follows the curve, with a slight pulse
export const droneSmooth=({track,gazes,dur,fov=[60,60],easeIn=.16,easeOut=.16,pulse=1})=>{const n=600,A=new Curve(track,false,'centripetal'),B=new Curve(gazes,false,'centripetal');A.arcLengthDivisions=B.arcLengthDivisions=800;
 const vel=k=>.35+.65*Math.min(1,k/easeIn,(1-k)/easeOut),ac=[0];for(let i=1;i<=n;i++)ac.push(ac[i-1]+vel((i-.5)/n));const u=ac.map(x=>x/ac[n]);
 const smoothPath=(v,s)=>{const r=Math.round(s*n*3),w=[];for(let i=-r;i<=r;i++)w.push(Math.exp(-i*i/(2*(s*n)**2)));return v.map((_,i)=>{const o=V(0,0,0);let t=0;for(let j=-r;j<=r;j++){const q=i+j;let p;if(q<0)p=v[0].clone().multiplyScalar(2).sub(v[Math.min(n,-q)]);else if(q>n)p=v[n].clone().multiplyScalar(2).sub(v[Math.max(0,2*n-q)]);else p=v[q];o.addScaledVector(p,w[j+r]);t+=w[j+r]}return o.multiplyScalar(1/t)})};
 const p=smoothPath(u.map(x=>A.getPointAt(x)),.05),m=smoothPath(u.map((x,i)=>B.getPoint(i/n)),.06);let g=p.map((_,i)=>{const a=p[Math.max(0,i-12)],b=p[i],c=p[Math.min(n,i+12)],d1=b.clone().sub(a),d2=c.clone().sub(b);return V(M.clamp((d1.z*d2.x-d1.x*d2.z)/(d1.length()*d2.length()+1e-6)*5,-.14,.14),0,0)});g=smoothPath(g,.07);
 return k=>{const x=M.clamp(k,0,1)*n,i=Math.min(n-1,x|0),f=x-i,t=k*dur,q=(a,b,c)=>pulse*(Math.sin(t*a+b)+.5*Math.sin(t*a*2.17+c));return{pos:blend(p[i],p[i+1],f).add(V(q(.9,0,1)*.10,q(1.1,2,3)*.08,q(.8,4,5)*.10)),look:blend(m[i],m[i+1],f).add(V(0,q(.7,1,2)*.12,0)),fov:M.lerp(fov[0],fov[1],ease(k)),roll:M.lerp(g[i].x,g[i+1].x,f)+q(.6,3,1)*.004}}};
