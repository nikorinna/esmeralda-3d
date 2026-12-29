// Simulated cloth (Verlet): a flag attached to its pole, with turbulent wind. Computed once, then read by time.
import * as THREE from 'three';
export function bandera({ancho=7.5,alto=5,nx=54,ny=36,segundos=9,fps=30,viento=[-11.2,2.2,-4.6],previo=3.2,semilla=3}={}){
 const N=(nx+1)*(ny+1),P=new Float32Array(N*3),O=new Float32Array(N*3),F=new Float32Array(N*3),dx=ancho/nx,dy=alto/ny,id=(i,j)=>j*(nx+1)+i;
 const vl=Math.hypot(...viento),d=viento.map(v=>v/vl);
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=id(i,j)*3,s=i*dx;P[k]=d[0]*s*.96;P[k+1]=-j*dy-s*.10;P[k+2]=d[2]*s*.96+.25*Math.sin(i*.35+j*.05)*Math.min(1,i/8);O[k]=P[k];O[k+1]=P[k+1];O[k+2]=P[k+2]}
 const C=[];const c=(a,b,w)=>{const L=(a[0]===b[0]?Math.abs(a[1]-b[1])*dy:a[1]===b[1]?Math.abs(a[0]-b[0])*dx:Math.hypot((a[0]-b[0])*dx,(a[1]-b[1])*dy));C.push(id(...a),id(...b),L,w)};
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i<nx)c([i,j],[i+1,j],1);if(j<ny)c([i,j],[i,j+1],1);if(i<nx&&j<ny){c([i,j],[i+1,j+1],.35);c([i+1,j],[i,j+1],.35)}if(i<nx-1)c([i,j],[i+2,j],.06);if(j<ny-1)c([i,j],[i,j+2],.06)}
 const n3=(x,y,z,t)=>Math.sin(x*1.1+t*2.1+semilla)*Math.cos(y*.9-t*1.3)+.6*Math.sin(x*2.3-t*4.7+z*1.7)*Math.sin(y*1.9+t*2.9)+.35*Math.sin(z*3.1+t*7.3+y);
 const sub=5,h=1/fps/sub,tot=Math.round((previo+segundos)*fps),ini=Math.round(previo*fps),cuadros=[];const g=-9.8*h*h;
 for(let f=0;f<tot;f++){for(let q=0;q<sub;q++){const t=(f+q/sub)/fps,rf=1+.22*Math.sin(t*1.15+1)+.12*Math.sin(t*2.7);F.fill(0);
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=id(i,j)*3,b=id(i+1,j)*3,e=id(i,j+1)*3,m=id(i+1,j+1)*3;const ux=P[m]-P[a],uy=P[m+1]-P[a+1],uz=P[m+2]-P[a+2],vx=P[e]-P[b],vy=P[e+1]-P[b+1],vz=P[e+2]-P[b+2];let X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;const l=Math.hypot(X,Y,Z)||1;X/=l;Y/=l;Z/=l;
    const u=n3(P[a],P[a+1],P[a+2],t),w=n3(P[a+2]+4,P[a],P[a+1],t*1.13);const wx=viento[0]*rf+w*1.6-(P[a]-O[a])/h*.9,wy=viento[1]+u*1.7-(P[a+1]-O[a+1])/h*.9,wz=viento[2]*rf+u*3.4-(P[a+2]-O[a+2])/h*.9;const o=X*wx+Y*wy+Z*wz,p=o*Math.min(Math.abs(o),8)*2.4*h*h*.25,r=1.5*h*h*.25;
    for(const k of[a,b,e,m]){F[k]+=X*p+wx*r;F[k+1]+=Y*p+wy*r;F[k+2]+=Z*p+wz*r}}
   for(let i=0;i<N*3;i++){const v=(P[i]-O[i])*.992;O[i]=P[i];P[i]+=Math.max(-.12,Math.min(.12,v))+F[i]+(i%3===1?g:0)}
   for(let it=0;it<14;it++){for(let k=0;k<C.length;k+=4){const a=C[k]*3,b=C[k+1]*3;let x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];const l=Math.sqrt(x*x+y*y+z*z)||1e-6,s=(l-C[k+2])/l*.5*C[k+3];x*=s;y*=s;z*=s;P[a]+=x;P[a+1]+=y;P[a+2]+=z;P[b]-=x;P[b+1]-=y;P[b+2]-=z}
    for(let j=0;j<=ny;j++){const k=id(0,j)*3;P[k]=0;P[k+1]=-j*dy;P[k+2]=0}}}
  if(f>=ini)cuadros.push(P.slice())}
 const geo=new THREE.PlaneGeometry(ancho,alto,nx,ny);return{geo,pon(t){const x=Math.max(0,Math.min(cuadros.length-1.001,t*fps)),i=x|0,k=x-i,A=geo.attributes.position.array,a=cuadros[i],b=cuadros[i+1];for(let q=0;q<A.length;q++)A[q]=a[q]*(1-k)+b[q]*k;geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}}}
