(()=>{
const root=document.getElementById('af-root');
if(!root)return;
const $=id=>root.querySelector('#af-'+id);
const cv=$('cv'),cx=cv.getContext('2d',{alpha:false});
const WW=30,WH=20,dt=1/45,RB=4,WALL_T=.15,ROOM_T=.3,EPS=1e-3;
const Q={low:{h:.2,it:30,np:1200},mid:{h:.15,it:40,np:2000},high:{h:.1,it:50,np:3000}};
const FROM=['الغرب','الشمال الغربي','الشمال','الشمال الشرقي','الشرق','الجنوب الشرقي','الجنوب','الجنوب الغربي'];
const HINT={
  probe:'مرّر المؤشر فوق المخطط لقراءة سرعة الهواء والضغط عند أي نقطة.',
  room:'اسحب لرسم غرفة. الغرف المتداخلة أو المتلاصقة تندمج في فراغ واحد وتختفي جدرانها الداخلية.',
  wall:'اسحب لرسم جدار داخلي حر.',
  op:'انقر على جدار لإضافة فتحة. انقر على فتحة موجودة لتحديدها.',
  sel:'انقر على فتحة لتحديدها، ثم غيّر عرضها وارتفاعها أو اسحبها على الجدار. Delete للحذف.',
  circ:'اسحب من المركز لرسم عمود دائري يعيق الهواء.',
  er:'انقر على فتحة أو عمود أو جدار لحذفه. حذف جدار غرفة يحذف الغرفة كاملة.'
};
const S={ang:0,spd:5,tool:'probe',mode:'p',run:true,vc:1,opW:1.4,opH:2.1,
  rooms:[],walls:[],circ:[],ops:[],segs:[],
  sel:null,drag:null,probe:null,box:null,area:0,hist:[],fut:[]};
const TOUCH_DEV=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
let q=(TOUCH_DEV||(navigator.hardwareConcurrency||4)<=4)?'low':'mid';
let h,NX,NY,u,v,u2,v2,s,P,cu,cw,om,CX,CY,cgE,cgS,cf,cD,cP,WIN,img,np=0,px,py,pa,iters,sc=30,
    wind={x:5,y:0},cpk=1,IN={},PB=[],dirty=true,pending=false,vis=true;
const off=document.createElement('canvas'),octx=off.getContext('2d'),M={avg:0,max:0};
$('ql').value=q;

/* ---------- ألوان ---------- */
function lut(st){const L=new Uint8Array(768);for(let k=0;k<256;k++){const t=k/255*(st.length-1),a=Math.min(st.length-2,t|0),f=t-a;for(let c=0;c<3;c++)L[k*3+c]=st[a][c]*(1-f)+st[a+1][c]*f}return L}
const LS=lut([[40,92,200],[33,190,215],[240,225,70],[255,148,55],[236,52,77]]),LP=lut([[45,108,223],[16,32,46],[232,72,79]]);

/* ---------- السجل (تراجع / إعادة) ---------- */
const ser=()=>JSON.stringify({rooms:S.rooms,walls:S.walls,circ:S.circ,
  ops:S.ops.map(o=>({x:o.x,y:o.y,tx:o.tx,ty:o.ty,wd:o.wd,oh:o.oh})),
  ang:S.ang,spd:S.spd,tool:S.tool,mode:S.mode,run:S.run,vc:S.vc,opW:S.opW,opH:S.opH,q});
function snap(){const str=ser();S.fut=[];if(S.hist[S.hist.length-1]===str)return false;S.hist.push(str);if(S.hist.length>80)S.hist.shift();return true}
function restore(str){
  const d=JSON.parse(str);
  S.rooms=Array.isArray(d.rooms)?d.rooms:[];S.walls=Array.isArray(d.walls)?d.walls:[];S.circ=Array.isArray(d.circ)?d.circ:[];
  S.ops=(Array.isArray(d.ops)?d.ops:[]).map(o=>({x:o.x,y:o.y,tx:o.tx,ty:o.ty,wd:o.wd,oh:o.oh}));
  if(Number.isFinite(+d.ang))S.ang=+d.ang;if(Number.isFinite(+d.spd))S.spd=+d.spd;
  if(typeof d.tool==='string')S.tool=d.tool;if(typeof d.mode==='string')S.mode=d.mode;
  if(typeof d.run==='boolean')S.run=d.run;if(Number.isFinite(+d.vc))S.vc=+d.vc;
  if(Number.isFinite(+d.opW))S.opW=+d.opW;if(Number.isFinite(+d.opH))S.opH=+d.opH;
  if(d.q&&Q[d.q])q=d.q;
  S.sel=null;S.drag=null;
  $('an').value=S.ang;$('sp').value=S.spd;$('vc').value=S.vc;$('ow').value=S.opW;$('oh').value=S.opH;
  $('md').value=S.mode;$('ql').value=q;$('pl').textContent=S.run?'إيقاف':'تشغيل';
  [...$('tools').children].forEach(k=>k.classList.toggle('on',k.dataset.t===S.tool));
  build();labels();
}
function undo(){if(!S.hist.length)return;S.fut.push(ser());restore(S.hist.pop())}
function redo(){if(!S.fut.length)return;S.hist.push(ser());restore(S.fut.pop())}
function delSel(){if(!S.sel)return;snap();S.ops=S.ops.filter(o=>o!==S.sel);S.sel=null;build();labels()}

/* ---------- الهندسة: دمج الغرف ---------- */
const inRoom=(x,y)=>{for(const r of S.rooms)if(x>r.x1&&x<r.x2&&y>r.y1&&y<r.y2)return true;return false};
// يرجع أجزاء الجدران الفعلية: ضلع الغرفة يبقى فقط إذا كان الجانب الخارجي منه خارج كل الغرف
function computeSegs(){
  const out=[],R=S.rooms;
  R.forEach((r,ri)=>{
    const ed=[{hz:1,c:r.y1,a:r.x1,b:r.x2,ins:1},{hz:1,c:r.y2,a:r.x1,b:r.x2,ins:-1},
              {hz:0,c:r.x1,a:r.y1,b:r.y2,ins:1},{hz:0,c:r.x2,a:r.y1,b:r.y2,ins:-1}];
    for(const e of ed){
      const br=[e.a,e.b];
      for(const o of R){if(o===r)continue;for(const t of (e.hz?[o.x1,o.x2]:[o.y1,o.y2]))if(t>e.a&&t<e.b)br.push(t)}
      br.sort((p1,p2)=>p1-p2);
      for(let k=0;k+1<br.length;k++){
        const p0=br[k],p1=br[k+1];if(p1-p0<1e-6)continue;
        const m=(p0+p1)/2,ox=e.hz?m:e.c-e.ins*EPS,oy=e.hz?e.c-e.ins*EPS:m;
        if(inRoom(ox,oy))continue;
        out.push(e.hz?{x1:p0,y1:e.c,x2:p1,y2:e.c,t:ROOM_T,room:ri,wi:-1}
                     :{x1:e.c,y1:p0,x2:e.c,y2:p1,t:ROOM_T,room:ri,wi:-1});
      }
    }
  });
  S.walls.forEach((w,wi)=>{if(Math.hypot(w.x2-w.x1,w.y2-w.y1)>=.01)out.push({x1:w.x1,y1:w.y1,x2:w.x2,y2:w.y2,t:w.t,room:-1,wi})});
  for(const g of out){const L=Math.hypot(g.x2-g.x1,g.y2-g.y1);g.L=L;g.tx=(g.x2-g.x1)/L;g.ty=(g.y2-g.y1)/L;g.ops=[]}
  // ربط الفتحات بالجدران (إحداثيات مطلقة، فتبقى صحيحة بعد الدمج)
  const keep=[];
  for(const o of S.ops){
    o.g=null;
    for(const g of out){
      if(Math.abs(g.tx*o.ty-g.ty*o.tx)>.02)continue;
      const dx=o.x-g.x1,dy=o.y-g.y1,al=dx*g.tx+dy*g.ty,pe=Math.abs(-dx*g.ty+dy*g.tx);
      if(pe>.3||al<-.01||al>g.L+.01)continue;
      g.ops.push({s:al,wd:o.wd});
      if(!o.g)o.g=g;
    }
    if(o.g)keep.push(o);
  }
  S.ops=keep;
  return out;
}

/* ---------- بناء الشبكة ---------- */
function build(){
  S.segs=computeSegs();
  const C=Q[q];h=C.h;NX=Math.round(WW/h)+2;NY=Math.round(WH/h)+2;const n=NX*NY;
  u=new Float32Array(n);v=new Float32Array(n);u2=new Float32Array(n);v2=new Float32Array(n);P=new Float32Array(n);cu=new Float32Array(n);cw=new Float32Array(n);om=new Float32Array(n);s=new Uint8Array(n).fill(1);
  iters=C.it;off.width=NX;off.height=NY;img=octx.createImageData(NX,NY);
  if(np!==C.np){np=C.np;px=new Float32Array(np);py=new Float32Array(np);pa=new Int16Array(np)}
  let bx1=1e9,by1=1e9,bx2=-1e9,by2=-1e9;
  for(const g of S.segs){
    bx1=Math.min(bx1,g.x1,g.x2);by1=Math.min(by1,g.y1,g.y2);bx2=Math.max(bx2,g.x1,g.x2);by2=Math.max(by2,g.y1,g.y2);
    const r=Math.max(g.t/2,.75*h),L=g.L;
    const i0=Math.max(0,Math.floor((Math.min(g.x1,g.x2)-r)/h)),i1=Math.min(NX-1,Math.ceil((Math.max(g.x1,g.x2)+r)/h)+1);
    const j0=Math.max(0,Math.floor((Math.min(g.y1,g.y2)-r)/h)),j1=Math.min(NY-1,Math.ceil((Math.max(g.y1,g.y2)+r)/h)+1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const X=(i-.5)*h-g.x1,Y=(j-.5)*h-g.y1,a=X*g.tx+Y*g.ty,d=Math.abs(-X*g.ty+Y*g.tx);
      if(a<-r||a>L+r||d>r)continue;
      if(g.ops.some(e=>Math.abs(a-e.s)<e.wd/2))continue;
      s[i+NX*j]=0;
    }
  }
  for(const c of S.circ){
    const rr=Math.max(c.r,.75*h),i0=Math.max(0,Math.floor((c.x-rr)/h)),i1=Math.min(NX-1,Math.ceil((c.x+rr)/h)+1),j0=Math.max(0,Math.floor((c.y-rr)/h)),j1=Math.min(NY-1,Math.ceil((c.y+rr)/h)+1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(Math.hypot((i-.5)*h-c.x,(j-.5)*h-c.y)<=rr)s[i+NX*j]=0;
  }
  S.box=S.segs.length?{x1:bx1+.2,y1:by1+.2,x2:bx2-.2,y2:by2-.2}:null;
  let cnt=0;for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++)if(inRoom((i-.5)*h,(j-.5)*h))cnt++;
  S.area=cnt*h*h;
  const a=S.ang*Math.PI/180,e=.02*S.spd;wind={x:Math.cos(a)*S.spd,y:Math.sin(a)*S.spd};
  IN={w:wind.x>e,e:wind.x<-e,n:wind.y>e,s:wind.y<-e};
  for(let j=0;j<NY;j++){if(IN.w)s[NX*j]=0;if(IN.e)s[NX-1+NX*j]=0}
  for(let i=0;i<NX;i++){if(IN.n)s[i]=0;if(IN.s)s[i+NX*(NY-1)]=0}
  CX=Math.ceil(NX/RB);CY=Math.ceil(NY/RB);cgE=new Float32Array(CX*CY);cgS=new Float32Array(CX*CY);cf=new Uint8Array(CX*CY);cD=new Float32Array(CX*CY);cP=new Float32Array(CX*CY);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const k=i+NX*j;if(!s[k])continue;const A=(i/RB|0)+CX*(j/RB|0);
    if(i==0||j==0||i==NX-1||j==NY-1)cf[A]=1;
    if(i>0&&s[k-1]){const B=((i-1)/RB|0)+CX*(j/RB|0);if(B!==A)cgE[B]++}
    if(j>0&&s[k-NX]){const B=(i/RB|0)+CX*((j-1)/RB|0);if(B!==A)cgS[B]++}
  }
  {const b=S.box;WIN=b?[Math.max(1,Math.floor((b.x1-1)/h+1)),Math.min(NX-2,Math.ceil((b.x2+1)/h+1)),Math.max(1,Math.floor((b.y1-1)/h+1)),Math.min(NY-2,Math.ceil((b.y2+1)/h+1))]:null}
  cpk=2*h/(dt*S.spd*S.spd);
  for(let k=0;k<n;k++)if(s[k]){u[k]=wind.x;v[k]=wind.y}
  bc();project(80);ext();
  for(let k=0;k<np;k++){seed(k,true);pa[k]=(Math.random()*300)|0}
  field();pstep();dirty=true;pending=false;
}

/* ---------- الحلّال ---------- */
function bc(){
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=i+NX*j;if(!s[k]){u[k]=0;v[k]=0;if(i<NX-1)u[k+1]=0;if(j<NY-1)v[k+NX]=0}}
  for(let j=1;j<NY-1;j++){
    if(IN.w&&s[1+NX*j]){u[1+NX*j]=wind.x;v[1+NX*j]=wind.y}
    if(IN.e&&s[NX-2+NX*j]){u[NX-1+NX*j]=wind.x;v[NX-2+NX*j]=wind.y}
  }
  for(let i=1;i<NX-1;i++){
    if(IN.n&&s[i+NX]){v[i+NX]=wind.y;u[i+NX]=wind.x}
    if(IN.s&&s[i+NX*(NY-2)]){v[i+NX*(NY-1)]=wind.y;u[i+NX*(NY-2)]=wind.x}
  }
}
function coarse(){
  cD.fill(0);cP.fill(0);
  for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const k=i+NX*j;if(s[k])cD[(i/RB|0)+CX*(j/RB|0)]+=u[k+1]-u[k]+v[k+NX]-v[k]}
  for(let n=0;n<100;n++)for(let J=0;J<CY;J++)for(let I=0;I<CX;I++){
    const A=I+CX*J;if(cf[A])continue;let sg=0,sp=0,g;
    if(I>0){g=cgE[A-1];sg+=g;sp+=g*cP[A-1]}
    if(I<CX-1){g=cgE[A];sg+=g;sp+=g*cP[A+1]}
    if(J>0){g=cgS[A-CX];sg+=g;sp+=g*cP[A-CX]}
    if(J<CY-1){g=cgS[A];sg+=g;sp+=g*cP[A+CX]}
    if(sg>0)cP[A]+=1.7*((sp-cD[A])/sg-cP[A]);
  }
  for(let j=1;j<NY;j++)for(let i=1;i<NX;i++){
    const k=i+NX*j;if(!s[k])continue;const A=(i/RB|0)+CX*(j/RB|0);
    if(s[k-1]){const B=((i-1)/RB|0)+CX*(j/RB|0);if(B!==A)u[k]+=cP[B]-cP[A]}
    if(s[k-NX]){const B=(i/RB|0)+CX*((j-1)/RB|0);if(B!==A)v[k]+=cP[B]-cP[A]}
  }
}
function sweep(i0,i1,j0,j1){
  const o=1.9;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const c=i+NX*j;if(!s[c])continue;
    const a=s[c-1],b=s[c+1],d=s[c-NX],e=s[c+NX],t=a+b+d+e;if(!t)continue;
    const p=-o*(u[c+1]-u[c]+v[c+NX]-v[c])/t;
    u[c]-=a*p;u[c+1]+=b*p;v[c]-=d*p;v[c+NX]+=e*p;P[c]+=p;
  }
}
function project(it){
  coarse();P.fill(0);
  for(let k=0;k<it;k++)sweep(1,NX-2,1,NY-2);
  if(WIN)for(let k=0;k<it*2;k++)sweep(WIN[0],WIN[1],WIN[2],WIN[3]);
}
function ext(){
  for(let j=0;j<NY;j++){
    if(!IN.w){u[NX*j]=u[1+NX*j];v[NX*j]=v[1+NX*j]}
    if(!IN.e)v[NX-1+NX*j]=v[NX-2+NX*j];
  }
  for(let i=0;i<NX;i++){
    if(!IN.n){v[i]=v[i+NX];u[i]=u[i+NX]}
    if(!IN.s)u[i+NX*(NY-1)]=u[i+NX*(NY-2)];
  }
}
function conf(){
  if(!S.vc)return;const k0=S.vc*1.5*h*dt;
  for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const k=i+NX*j;cu[k]=(u[k]+u[k+1])/2;cw[k]=(v[k]+v[k+NX])/2}
  for(let j=2;j<NY-2;j++)for(let i=2;i<NX-2;i++){const k=i+NX*j;om[k]=(s[k]&&s[k-1]&&s[k+1]&&s[k-NX]&&s[k+NX])?((cw[k+1]-cw[k-1])-(cu[k+NX]-cu[k-NX]))/(2*h):0}
  for(let j=3;j<NY-3;j++)for(let i=3;i<NX-3;i++){
    const k=i+NX*j;if(!s[k]||!om[k])continue;
    const gx=Math.abs(om[k+1])-Math.abs(om[k-1]),gy=Math.abs(om[k+NX])-Math.abs(om[k-NX]),f=k0*om[k]/(Math.hypot(gx,gy)+1e-6);
    if(s[k-1])u[k]+=gy*f;if(s[k-NX])v[k]-=gx*f;
  }
}
function sm(f,x,y,ax,ay){
  let gx=x/h+1-ax,gy=y/h+1-ay;
  gx=gx<0?0:gx>NX-1.001?NX-1.001:gx;gy=gy<0?0:gy>NY-1.001?NY-1.001:gy;
  const i=gx|0,j=gy|0,tx=gx-i,ty=gy-j,k=i+NX*j;
  return (f[k]*(1-tx)+f[k+1]*tx)*(1-ty)+(f[k+NX]*(1-tx)+f[k+NX+1]*tx)*ty;
}
function adv(){
  u2.set(u);v2.set(v);
  for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){
    const c=i+NX*j;if(!s[c])continue;
    if(s[c-1]){const vv=(v[c-1]+v[c]+v[c-1+NX]+v[c+NX])*.25;u2[c]=sm(u,(i-1)*h-dt*u[c],(j-.5)*h-dt*vv,0,.5)}
    if(s[c-NX]){const uu=(u[c-NX]+u[c]+u[c-NX+1]+u[c+1])*.25;v2[c]=sm(v,(i-.5)*h-dt*uu,(j-1)*h-dt*v[c],.5,0)}
  }
  u.set(u2);v.set(v2);
}

/* ---------- التدفق عبر الفتحات ---------- */
function flows(){
  let qin=0;const out=[];
  S.ops.forEach((o,i)=>{
    const g=o.g;if(!g)return;
    let nx=-g.ty,ny=g.tx;
    const A=inRoom(o.x+nx*.2,o.y+ny*.2),B=inRoom(o.x-nx*.2,o.y-ny*.2),pass=A===B;
    if(!pass&&B){nx=-nx;ny=-ny}
    const wd=o.wd,oh=o.oh,xc=o.x,yc=o.y;let f=0,Qv;
    if(Math.abs(g.tx)<.01){
      const ii=Math.round(xc/h+1);
      for(let j=Math.ceil((yc-wd/2)/h+.5);(j-.5)*h<yc+wd/2;j++)f+=u[ii+NX*j]*nx*h;
      Qv=f*oh;
    }else if(Math.abs(g.ty)<.01){
      const jj=Math.round(yc/h+1);
      for(let ii=Math.ceil((xc-wd/2)/h+.5);(ii-.5)*h<xc+wd/2;ii++)f+=v[ii+NX*jj]*ny*h;
      Qv=f*oh;
    }else{
      const m=7;for(let k=0;k<m;k++){const a=((k+.5)/m-.5)*wd,x=xc+g.tx*a,y=yc+g.ty*a;f+=sm(u,x,y,0,.5)*nx+sm(v,x,y,.5,0)*ny}
      Qv=f/m*wd*oh;
    }
    if(!pass&&Qv>0)qin+=Qv;
    out.push((i+1)+': '+Math.abs(Qv).toFixed(2)+' م³/ث '+(pass?'عبور':Qv>=0?'داخل':'خارج'));
  });
  $('fl').innerHTML=out.join('<br>')||'لا توجد فتحات';
  const ok=!!S.box&&S.area>0;
  $('m5').textContent=ok?(qin*3600/(S.area*3)).toFixed(0):'—';
  $('m6').textContent=ok?qin.toFixed(2):'—';
}

/* ---------- الجزيئات ---------- */
function seed(n,rnd){
  pa[n]=200+(Math.random()*220|0);let x,y;const sd=[];
  if(IN.w)sd.push(0);if(IN.e)sd.push(1);if(IN.n)sd.push(2);if(IN.s)sd.push(3);
  if(!rnd&&sd.length&&Math.random()<.65){
    const k=sd[Math.random()*sd.length|0];
    if(k<2){x=k?WW-.02:.02;y=Math.random()*WH}else{y=k==3?WH-.02:.02;x=Math.random()*WW}
  }else for(let t=0;t<10;t++){x=Math.random()*WW;y=Math.random()*WH;if(s[(x/h+1|0)+NX*(y/h+1|0)])break}
  px[n]=x;py[n]=y;
}
function pstep(){
  const B=[new Path2D,new Path2D,new Path2D,new Path2D];
  for(let n=0;n<np;n++){
    const x=px[n],y=py[n],a=sm(u,x,y,0,.5),b=sm(v,x,y,.5,0),nx=x+a*dt,ny=y+b*dt;
    if(--pa[n]<=0||nx<0||ny<0||nx>=WW||ny>=WH||!s[(nx/h+1|0)+NX*(ny/h+1|0)]){seed(n);continue}
    px[n]=nx;py[n]=ny;
    const k=Math.min(3,Math.hypot(a,b)/(S.spd*.7)|0),p=B[k];
    p.moveTo((x-a*dt*1.5)*sc,(y-b*dt*1.5)*sc);p.lineTo(nx*sc,ny*sc);
  }
  PB=B;
}

/* ---------- العرض الحقلي والقياسات ---------- */
function field(){
  const d=img.data;let sum=0,cnt=0,mx=0;const b=S.box;
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const k=i+NX*j,o=k*4;if(!s[k]){d[o+3]=0;continue}
    const ux=i<NX-1?(u[k]+u[k+1])/2:u[k],vy=j<NY-1?(v[k]+v[k+NX])/2:v[k],sp=Math.hypot(ux,vy);
    let t=S.mode==='p'?(P[k]*cpk+1)/2:sp/(1.5*S.spd);t=t<0?0:t>1?1:t;
    const L=S.mode==='p'?LP:LS,m=(t*255|0)*3;
    d[o]=L[m];d[o+1]=L[m+1];d[o+2]=L[m+2];d[o+3]=255;
    if(i>0&&j>0&&i<NX-1&&j<NY-1){
      if(sp>mx)mx=sp;
      if(b){const x=(i-.5)*h,y=(j-.5)*h;if(x>b.x1&&x<b.x2&&y>b.y1&&y<b.y2){sum+=sp;cnt++}}
    }
  }
  octx.putImageData(img,0,0);M.avg=cnt?sum/cnt:0;M.max=mx;
}
function spdAt(x,y){return Math.hypot(sm(u,x,y,0,.5),sm(v,x,y,.5,0))}
function metrics(){
  flows();
  $('m1').textContent=S.box?M.avg.toFixed(2):'—';$('m2').textContent=M.max.toFixed(1);
  $('m7').textContent=S.area.toFixed(1);
  const p=S.probe;
  if(p&&p.x>=0&&p.x<WW&&p.y>=0&&p.y<WH){
    const k=(p.x/h+1|0)+NX*(p.y/h+1|0);
    if(s[k]){$('m3').textContent=spdAt(p.x,p.y).toFixed(2);$('m4').textContent=(P[k]*cpk).toFixed(2);return}
  }
  $('m3').textContent='—';$('m4').textContent='—';
}

/* ---------- الرسم ---------- */
function band(g,p,r){
  if(r<=p)return;
  const e0=p<=1e-6?g.t/2:0,e1=r>=g.L-1e-6?g.t/2:0,nx=-g.ty*g.t/2,ny=g.tx*g.t/2;
  const ax=g.x1+g.tx*(p-e0),ay=g.y1+g.ty*(p-e0),bx=g.x1+g.tx*(r+e1),by=g.y1+g.ty*(r+e1);
  cx.beginPath();cx.moveTo((ax+nx)*sc,(ay+ny)*sc);cx.lineTo((bx+nx)*sc,(by+ny)*sc);
  cx.lineTo((bx-nx)*sc,(by-ny)*sc);cx.lineTo((ax-nx)*sc,(ay-ny)*sc);cx.closePath();cx.fill();
}
function draw(){
  cx.fillStyle='#0b1522';cx.fillRect(0,0,cv.width,cv.height);
  cx.imageSmoothingEnabled=true;cx.drawImage(off,-h*sc,-h*sc,NX*h*sc,NY*h*sc);
  const cols=['rgba(190,215,255,.55)','rgba(150,240,250,.65)','rgba(255,240,150,.75)','rgba(255,170,130,.85)'];
  cx.lineWidth=Math.max(1,sc/26);cx.lineCap='round';
  PB.forEach((p,k)=>{cx.strokeStyle=cols[k];cx.stroke(p)});
  // الجدران مع قطع الفتحات
  cx.fillStyle='#e3b866';
  for(const g of S.segs){
    let a=0;
    for(const e of g.ops.slice().sort((p1,p2)=>p1.s-p2.s)){band(g,a,e.s-e.wd/2);a=Math.max(a,e.s+e.wd/2)}
    band(g,a,g.L);
  }
  // الفتحات
  cx.setLineDash([4,4]);
  for(const o of S.ops){
    const sel=o===S.sel;cx.strokeStyle=sel?'#ffffff':'#5fd4e8';cx.lineWidth=sel?3:2;
    cx.beginPath();cx.moveTo((o.x-o.tx*o.wd/2)*sc,(o.y-o.ty*o.wd/2)*sc);cx.lineTo((o.x+o.tx*o.wd/2)*sc,(o.y+o.ty*o.wd/2)*sc);cx.stroke();
  }
  cx.setLineDash([]);
  cx.font=Math.round(sc*.42)+'px system-ui';cx.textAlign='center';cx.textBaseline='middle';
  S.ops.forEach((o,i)=>{
    const t=(i+1)+': '+spdAt(o.x,o.y).toFixed(1)+' م/ث',tw=cx.measureText(t).width+8;
    cx.fillStyle='rgba(8,16,26,.82)';cx.fillRect(o.x*sc-tw/2,o.y*sc-sc*.28,tw,sc*.56);
    cx.fillStyle='#bff3fb';cx.fillText(t,o.x*sc,o.y*sc);
  });
  cx.fillStyle='#e3b866';for(const c of S.circ){cx.beginPath();cx.arc(c.x*sc,c.y*sc,c.r*sc,0,7);cx.fill()}
  // معاينة الرسم مع الأبعاد
  const D=S.drag;
  if(D&&D.mode!=='mv'){
    cx.strokeStyle='#5fd4e8';cx.lineWidth=2;cx.setLineDash([6,5]);cx.beginPath();
    let lbl='';
    if(D.mode==='room'){const w=D.b.x-D.a.x,hh=D.b.y-D.a.y;cx.rect(D.a.x*sc,D.a.y*sc,w*sc,hh*sc);lbl=Math.abs(w).toFixed(2)+' × '+Math.abs(hh).toFixed(2)+' م'}
    else if(D.mode==='circ'){const r=Math.hypot(D.b.x-D.a.x,D.b.y-D.a.y);cx.arc(D.a.x*sc,D.a.y*sc,r*sc,0,7);lbl='نصف قطر '+r.toFixed(2)+' م'}
    else{cx.moveTo(D.a.x*sc,D.a.y*sc);cx.lineTo(D.b.x*sc,D.b.y*sc);lbl=Math.hypot(D.b.x-D.a.x,D.b.y-D.a.y).toFixed(2)+' م'}
    cx.stroke();cx.setLineDash([]);
    cx.textAlign='left';cx.fillStyle='#bff3fb';cx.fillText(lbl,D.b.x*sc+8,D.b.y*sc-8);
  }
  if(S.probe&&S.tool==='probe'){cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.arc(S.probe.x*sc,S.probe.y*sc,6,0,7);cx.stroke()}
  // سهم الرياح
  const an=S.ang*Math.PI/180,ox=sc*2.2,oy=sc*2.2,ex=ox+Math.cos(an)*sc*1.6,ey=oy+Math.sin(an)*sc*1.6;
  cx.strokeStyle='#fff';cx.fillStyle='#fff';cx.lineWidth=2.5;cx.lineCap='round';
  cx.beginPath();cx.moveTo(ox-Math.cos(an)*sc*1.6,oy-Math.sin(an)*sc*1.6);cx.lineTo(ex,ey);cx.stroke();
  cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(ex-Math.cos(an-.5)*sc*.6,ey-Math.sin(an-.5)*sc*.6);cx.lineTo(ex-Math.cos(an+.5)*sc*.6,ey-Math.sin(an+.5)*sc*.6);cx.fill();
  dirty=false;
}

/* ---------- التحديد والتحرير ---------- */
function nearSeg(p,th){
  let best=null,bd=th;
  for(const g of S.segs){
    const c=Math.max(0,Math.min(g.L,(p.x-g.x1)*g.tx+(p.y-g.y1)*g.ty));
    const d=Math.hypot(p.x-(g.x1+g.tx*c),p.y-(g.y1+g.ty*c));
    if(d<bd){bd=d;best={g,s:c}}
  }
  return best;
}
function nearOp(p){
  for(const o of S.ops){
    const dx=p.x-o.x,dy=p.y-o.y;
    if(Math.abs(dx*o.tx+dy*o.ty)<=o.wd/2+.15&&Math.abs(-dx*o.ty+dy*o.tx)<=.4)return o;
  }
  return null;
}
function addOpAt(p){
  const n=nearSeg(p,.6);if(!n)return false;
  const g=n.g,half=S.opW/2;if(g.L<S.opW)return false;
  let al=Math.round(n.s*4)/4;al=Math.max(half,Math.min(g.L-half,al));
  const op={x:g.x1+g.tx*al,y:g.y1+g.ty*al,tx:g.tx,ty:g.ty,wd:S.opW,oh:S.opH};
  S.ops.push(op);S.sel=op;return true;
}
function moveOp(o,p){
  const g=o.g;if(!g)return;
  let al=Math.round(((p.x-g.x1)*g.tx+(p.y-g.y1)*g.ty)*4)/4;
  const half=o.wd/2;al=Math.max(half,Math.min(g.L-half,al));
  o.x=g.x1+g.tx*al;o.y=g.y1+g.ty*al;
  S.segs=computeSegs();
}

/* ---------- الواجهة ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*WW,y:(e.clientY-r.top)/r.height*WH}};
const sn=p=>({x:Math.round(p.x*4)/4,y:Math.round(p.y*4)/4});
function labels(){
  const sl=S.sel,wv=sl?sl.wd:S.opW,hv=sl?sl.oh:S.opH;
  $('ophead').textContent=sl?'الفتحة المحددة':'الفتحة الجديدة';
  $('ow').value=wv;$('owv').textContent=wv.toFixed(1)+' م';
  $('oh').value=hv;$('ohv').textContent=hv.toFixed(1)+' م';
  $('odel').disabled=!sl;
  $('undo').disabled=!S.hist.length;$('redo').disabled=!S.fut.length;
  $('av').textContent=FROM[Math.round(S.ang/45)%8]+' '+S.ang+'°';
  $('sv').textContent=S.spd.toFixed(1)+' م/ث';$('vcv').textContent=S.vc.toFixed(2);
  $('hint').textContent=HINT[S.tool];
  const p=S.mode==='p';
  $('lg').textContent=p?'ضغط سالب':'بطيء';$('lr').textContent=p?'ضغط موجب':'سريع';
  $('gr').style.background=p?'linear-gradient(90deg,#2d6cdf,#10202e,#e8484f)':'linear-gradient(90deg,#285cc8,#21bed7,#f0e146,#ff9437,#ec344d)';
}
function endDrag(){
  const D=S.drag;if(!D)return;S.drag=null;
  if(D.mode!=='mv'){
    const a=D.a,b=D.b,x1=Math.min(a.x,b.x),x2=Math.max(a.x,b.x),y1=Math.min(a.y,b.y),y2=Math.max(a.y,b.y);
    if(D.mode==='room'){
      if(x2-x1>=1&&y2-y1>=1&&!S.rooms.some(r=>r.x1===x1&&r.y1===y1&&r.x2===x2&&r.y2===y2))S.rooms.push({x1,y1,x2,y2});
    }else if(D.mode==='circ'){
      const r=Math.hypot(b.x-a.x,b.y-a.y);if(r>=.3)S.circ.push({x:a.x,y:a.y,r});
    }else if(Math.hypot(b.x-a.x,b.y-a.y)>=.5)S.walls.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,t:WALL_T});
  }
  build();
  if(D.pushed&&S.hist.length&&ser()===S.hist[S.hist.length-1])S.hist.pop();
  labels();dirty=true;
}
function fit(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(r.width*d);cv.height=Math.round(cv.width*WH/WW);sc=cv.width/WW;pstep();dirty=true}
function scene(n){
  S.rooms=[{x1:9,y1:6,x2:21,y2:14}];S.walls=[];S.circ=[];S.ops=[];S.sel=null;
  const O=(x,y,tx,ty,wd)=>S.ops.push({x,y,tx,ty,wd,oh:2.1});
  if(n==='opp'){O(9,10,0,1,1.8);O(21,10,0,1,1.2)}
  if(n==='off'||n==='part'){O(9,12,0,1,1.8);O(21,8,0,1,1.2)}
  if(n==='part'){S.walls.push({x1:15,y1:6.15,x2:15,y2:13.85,t:WALL_T});O(15,8.35,0,1,1.2)}
  build();
}

cv.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  const p=pt(e),t=S.tool;
  cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});
  if(t==='probe'){S.probe=p;dirty=true;return}
  if(t==='room'||t==='wall'||t==='circ'){
    const pushed=snap();const a=sn(p);S.drag={mode:t,a,b:a,pushed};dirty=true;return;
  }
  if(t==='sel'||t==='op'){
    const o=nearOp(p);
    if(o){const pushed=snap();S.sel=o;S.drag={mode:'mv',o,pushed};labels();dirty=true;return}
    if(t==='op'){const pushed=snap();if(!addOpAt(p)&&pushed)S.hist.pop();build();labels();dirty=true;return}
    S.sel=null;labels();dirty=true;return;
  }
  if(t==='er'){
    const o=nearOp(p);
    const ci=S.circ.findIndex(c=>Math.hypot(p.x-c.x,p.y-c.y)<=c.r+.2);
    const n=o?null:nearSeg(p,.6);
    if(!o&&ci<0&&!n)return;
    snap();
    if(o){S.ops=S.ops.filter(k=>k!==o);if(S.sel===o)S.sel=null}
    else if(ci>=0)S.circ.splice(ci,1);
    else{if(n.g.room>=0)S.rooms.splice(n.g.room,1);else S.walls.splice(n.g.wi,1);S.sel=null}
    build();labels();dirty=true;
  }
});
cv.addEventListener('pointermove',e=>{
  const p=pt(e),D=S.drag;
  if(D&&D.mode==='mv'){moveOp(D.o,p);dirty=true}
  else if(D){D.b=sn(p);dirty=true}
  else if(S.tool==='probe'){S.probe=p;dirty=true}
});
cv.addEventListener('pointerup',endDrag);
cv.addEventListener('pointercancel',endDrag);

$('tools').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  S.tool=b.dataset.t;S.drag=null;
  [...$('tools').children].forEach(k=>k.classList.toggle('on',k===b));
  labels();
});
root.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{snap();scene(b.dataset.sc);labels();dirty=true});
$('an').oninput=e=>{S.ang=+e.target.value;labels();pending=true};
$('sp').oninput=e=>{S.spd=+e.target.value;labels();pending=true};
$('vc').oninput=e=>{S.vc=+e.target.value;labels()};
$('ow').onpointerdown=()=>{if(S.sel)snap()};
$('oh').onpointerdown=()=>{if(S.sel)snap()};
$('ow').oninput=e=>{const v=+e.target.value;if(S.sel){S.sel.wd=v;pending=true}else S.opW=v;labels()};
$('oh').oninput=e=>{const v=+e.target.value;if(S.sel){S.sel.oh=v;pending=true}else S.opH=v;labels()};
$('odel').onclick=delSel;
$('undo').onclick=()=>{undo();labels()};
$('redo').onclick=()=>{redo();labels()};
$('md').onchange=e=>{S.mode=e.target.value;labels();field();dirty=true};
$('ql').onchange=e=>{q=e.target.value;build();labels()};
$('rs').onclick=()=>build();
$('pl').onclick=()=>{S.run=!S.run;$('pl').textContent=S.run?'إيقاف':'تشغيل'};
$('im').onclick=()=>{draw();const a=document.createElement('a');a.download='aeroflow.png';a.href=cv.toDataURL('image/png');a.click()};
$('exp').onclick=()=>{
  const b=new Blob([ser()],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='aeroflow-plan.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const t=await f.text(),d=JSON.parse(t);
    if(!Array.isArray(d.rooms)||!Array.isArray(d.ops))throw 0;
    snap();restore(t);
  }catch(_){$('hint').textContent='الملف غير صالح.'}
};
root.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(mod&&k==='z'&&!e.shiftKey){e.preventDefault();undo();labels()}
  else if(mod&&(k==='y'||(k==='z'&&e.shiftKey))){e.preventDefault();redo();labels()}
  else if((e.key==='Delete'||e.key==='Backspace')&&S.sel){e.preventDefault();delSel()}
});

const AUTO_KEY='hamido_aeroflow_autosave_v1';
function saveAuto(){if(!inited)return;try{localStorage.setItem(AUTO_KEY,ser());}catch(e){/* لا نوقف المحاكاة عند امتلاء التخزين */}}
let autoTimer=0;
function scheduleAuto(){clearTimeout(autoTimer);autoTimer=setTimeout(saveAuto,350);}
['input','change','click','pointerup','keyup'].forEach(type=>root.addEventListener(type,scheduleAuto,true));
window.addEventListener('pagehide',saveAuto);

/* ---------- الحلقة ---------- */
let last=performance.now(),acc=0,ema=6,fr=0,tick=0;
let loopId=0;
function startLoop(){if(!loopId&&vis&&!document.hidden)loopId=requestAnimationFrame(loop);}
function stopLoop(){if(loopId){cancelAnimationFrame(loopId);loopId=0;}}
function loop(t){
  loopId=0;
  const d=Math.min(.1,(t-last)/1000);last=t;
  if(pending){pending=false;build()}
  if(document.hidden||!vis)return;
  acc+=d;let stepped=false;
  if(S.run&&acc>=dt){
    acc=Math.min(acc-dt,dt);const t0=performance.now();
    adv();conf();bc();project(iters);ext();field();pstep();stepped=true;
    ema=ema*.95+(performance.now()-t0)*.05;
    if(fr%45===0){if(ema>12&&iters>20)iters-=2;else if(ema<6&&iters<Q[q].it)iters++}
    fr++;
  }
  tick++;
  if(stepped||dirty)draw();
  if(tick%10===0)metrics();
  startLoop();
}

labels();
// التهيئة مؤجلة: الشبكة تُبنى أول مرة يظهر فيها القسم فقط
let inited=false;
const init=()=>{
  if(inited)return;inited=true;
  let restored=false;
  try{const raw=localStorage.getItem(AUTO_KEY);if(raw){const d=JSON.parse(raw);if(Array.isArray(d.rooms)&&Array.isArray(d.ops)){restore(raw);restored=true;}}}catch(e){}
  if(!restored)scene('off');
};
new ResizeObserver(fit).observe(cv);
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){init();fit();startLoop()}else stopLoop()}).observe(cv);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else startLoop()});
})();
