import * as THREE from 'three';
// Tessendorf FFT ocean, 3 tiled cascades, a pure function of time
export const N=256, SIZES=[420,97,19.3];
const G=9.81;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rev=new Uint16Array(N),cs=new Float64Array(N/2),sn=new Float64Array(N/2);
{const b=Math.log2(N);for(let i=0;i<N;i++){let r=0;for(let j=0;j<b;j++)if(i>>j&1)r|=1<<(b-1-j);rev[i]=r}
for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=Math.sin(2*Math.PI*i/N)}}
const tr=new Float64Array(N),ti=new Float64Array(N);
function fft1(re,im,o,st){for(let i=0;i<N;i++){tr[rev[i]]=re[o+i*st];ti[rev[i]]=im[o+i*st]}
 for(let s=2;s<=N;s<<=1){const h=s>>1,q=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const c=cs[j*q],d=sn[j*q],a=i+j,b=a+h,x=tr[b]*c-ti[b]*d,y=tr[b]*d+ti[b]*c;tr[b]=tr[a]-x;ti[b]=ti[a]-y;tr[a]+=x;ti[a]+=y}}
 for(let i=0;i<N;i++){re[o+i*st]=tr[i];im[o+i*st]=ti[i]}}
function fft2(re,im){for(let y=0;y<N;y++)fft1(re,im,y*N,1);for(let x=0;x<N;x++)fft1(re,im,x,N)}
export class Ocean{
 constructor({wind=9.4,dir=[-0.55,0.83],chop=1.15}={}){this.chop=chop;this.c=[];
  const dl=Math.hypot(...dir),dx=dir[0]/dl,dz=dir[1]/dl,cut=[0,2*Math.PI/SIZES[1]*4,2*Math.PI/SIZES[2]*4,1e9];
  SIZES.forEach((L,ci)=>{const r=rng(77+ci*13),h0r=new Float64Array(N*N),h0i=new Float64Array(N*N),kx=new Float64Array(N*N),kz=new Float64Array(N*N),w=new Float64Array(N*N),kk=new Float64Array(N*N);
   const dk=2*Math.PI/L,wp=.86*G/wind*1.25;
   for(let m=0;m<N;m++)for(let n=0;n<N;n++){const i=m*N+n,a=(n<N/2?n:n-N)*dk,b=(m<N/2?m:m-N)*dk,k=Math.hypot(a,b);kx[i]=a;kz[i]=b;kk[i]=k||1;w[i]=Math.sqrt(G*k);
    const g1=Math.sqrt(-2*Math.log(r()+1e-12)),g2=2*Math.PI*r();
    if(k<cut[ci]||k>=cut[ci+1]||k<1e-6||Math.abs(n-N/2)<2||Math.abs(m-N/2)<2)continue;
    const W=w[i],al=.0081*1.05,S=al*G*G/Math.pow(W,5)*Math.exp(-1.25*Math.pow(wp/W,4))*Math.pow(2.6,Math.exp(-((W-wp)**2)/(2*(.08*wp)**2)));
    const c=(a*dx+b*dz)/k,sp=ci==0?5:ci==1?2.5:1.2;let D=Math.pow(Math.max(0,(1+c)/2),sp)*(sp+1.2)/(2*Math.PI)*1.1+.01;
    const P=S*D*(.5*G/W)/k*dk*dk*Math.exp(-((k*.018)**2));const A=Math.sqrt(P/2)*g1;h0r[i]=A*Math.cos(g2);h0i[i]=A*Math.sin(g2)}
   const mk=()=>{const t=new THREE.DataTexture(new Float32Array(N*N*4),N,N,THREE.RGBAFormat,THREE.FloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;return t};
   this.c.push({L,h0r,h0i,kx,kz,w,kk,A:mk(),B:mk(),b:[0,1,2,3].map(()=>[new Float64Array(N*N),new Float64Array(N*N)])})});}
 update(t){t+=40;for(const c of this.c){const{h0r,h0i,kx,kz,w,kk,b}=c;
   for(let m=0;m<N;m++)for(let n=0;n<N;n++){const i=m*N+n,j=((N-m)%N)*N+(N-n)%N,C=Math.cos(w[i]*t),S=Math.sin(w[i]*t);
    // h = h0(k)e^{-iwt} + conj(h0(-k))e^{iwt}
    const hr=h0r[i]*C+h0i[i]*S+h0r[j]*C+h0i[j]*S, hi=-h0r[i]*S+h0i[i]*C+h0r[j]*S-h0i[j]*C;
    const x=kx[i],z=kz[i],k=kk[i];
    const dxr=-hi*x/k*-1,dxi=hr*x/k*-1*1; // +i k/k h *(-1)... sign fixed below by chop
    const dzr=hi*z/k,dzi=-hr*z/k;
    const sxr=-hi*x,sxi=hr*x,szr=-hi*z,szi=hr*z;
    const xxr=-x*dxi,xxi=x*dxr,zzr=-z*dzi,zzi=z*dzr,xzr=-z*dxi,xzi=z*dxr;
    // pack two real fields: a + i b
    b[0][0][i]=hr-dxi;b[0][1][i]=hi+dxr;
    b[1][0][i]=dzr-xzi;b[1][1][i]=dzi+xzr;
    b[2][0][i]=sxr-szi;b[2][1][i]=sxi+szr;
    b[3][0][i]=xxr-zzi;b[3][1][i]=xxi+zzr}
   b.forEach(q=>fft2(q[0],q[1]));const A=c.A.image.data,B=c.B.image.data,h=-this.chop;
   for(let i=0;i<N*N;i++){const o=i*4;A[o]=-h*-1*b[0][1][i]*1;A[o+1]=b[0][0][i];A[o+2]=-h*-1*b[1][0][i];A[o+3]=-h*-1*b[1][1][i];
    B[o]=b[2][0][i];B[o+1]=b[2][1][i];B[o+2]=-h*-1*b[3][0][i];B[o+3]=-h*-1*b[3][1][i]}
   c.A.needsUpdate=c.B.needsUpdate=true}}
 height(x,z){let s=0;for(let q=0;q<2;q++){const c=this.c[q],d=c.A.image.data,u=((x/c.L)%1+1)%1*N,v=((z/c.L)%1+1)%1*N,a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,H=(i,j)=>d[((j%N)*N+i%N)*4+1];
  s+=(H(a,b)*(1-f)+H(a+1,b)*f)*(1-g)+(H(a,b+1)*(1-f)+H(a+1,b+1)*f)*g}return s}
}
