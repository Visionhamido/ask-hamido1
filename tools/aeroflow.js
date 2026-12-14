<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>معاينة محاكاة الهواء والصوت</title>
<meta name="claude:search" content="معاينة أداة محاكاة معمارية ثنائية الأبعاد لحركة الهواء وانتشار الصوت. يرسم المستخدم الغرف والفتحات ويضع مصادر صوت وأشجار. Airflow and acoustics simulation preview.">
<style>:root{box-sizing:border-box;color-scheme:dark;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;padding:12px;background:#06101c;color:#e8f4ff;font:13px system-ui}
#af-root{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:12px;max-width:1150px;margin:auto}
@media(max-width:760px){#af-root{grid-template-columns:minmax(0,1fr)}}
#af-tools,.row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
button,select{background:#10202e;color:#e8f4ff;border:1px solid #2b4a66;border-radius:8px;padding:7px 11px;font:inherit;cursor:pointer}
button.on{background:#e3b866;color:#0b1522}button:disabled{opacity:.4}
canvas{width:100%;aspect-ratio:3/2;border-radius:12px;touch-action:none;display:block}
label{display:block;margin-bottom:8px}input[type=range]{width:100%;accent-color:#5fd4e8}
#af-gr{height:8px;border-radius:4px}</style></head><body>
<div><div id="af-root"><div><div id="af-tools"><button data-t="probe" class=on>قراءة</button><button data-t="room">غرفة</button><button data-t="wall">جدار</button><button data-t="op">فتحة</button><button data-t="sel">تحديد</button><button data-t="circ">عمود</button><button data-t="er">ممحاة</button></div><canvas id="af-cv" tabindex="0"></canvas><p id="af-hint"></p></div>
<div><label>اتجاه الرياح <b id="af-av"></b><input type="range" id="af-an" min="0" max="315" step="45" value="0"></label><label>سرعة الرياح <b id="af-sv"></b><input type="range" id="af-sp" min="1" max="12" step="0.5" value="5"></label><label>حركة الجزيئات <b id="af-vcv"></b><input type="range" id="af-vc" min="0.3" max="2" step="0.05" value="1"></label>
<div><select id="af-md"><option value="p">الضغط</option><option value="s">السرعة</option></select> <select id="af-ql"><option value="low">منخفضة</option><option value="mid">متوسطة</option><option value="high">عالية</option></select></div>
<div><span id="af-lg"></span><div id="af-gr"></div><span id="af-lr"></span></div><div id="af-fl"></div><div>متوسط السرعة: <b id="af-m1"></b></div><div>أقصى سرعة: <b id="af-m2"></b></div><div>سرعة النقطة: <b id="af-m3"></b></div><div>ضغط النقطة: <b id="af-m4"></b></div><div>تبديل الهواء: <b id="af-m5"></b></div><div>التدفق: <b id="af-m6"></b></div><div>المساحة: <b id="af-m7"></b></div>
<p id="af-ophead"></p><label>عرض الفتحة <b id="af-owv"></b><input type="range" id="af-ow" min="0.6" max="4" step="0.1" value="1.4"></label><label>ارتفاع الفتحة <b id="af-ohv"></b><input type="range" id="af-oh" min="0.6" max="3" step="0.1" value="2.1"></label>
<div class="row"><button id="af-odel">حذف الفتحة</button><button id="af-undo">تراجع</button><button id="af-redo">إعادة</button><button id="af-pl">إيقاف</button><button id="af-rs">تصفير</button></div>
<div class="row"><button data-sc="opp">متقابلتان</button><button data-sc="off">متعاكستان</button><button data-sc="part">مع قاطع</button></div>
<div hidden><button id="af-im">صورة</button><button id="af-exp">تصدير</button><button id="af-imp">استيراد</button><input type="file" id="af-file"></div></div></div></div>
<script>
/* ===== أدوات مشتركة: الفيلت، وصل الجدران، مواد الجدران ===== */
const hmId=w=>w.id||(w.id=1+Math.floor(Math.random()*1e9));
function hmArc(cx,cy,r,a0,da){const p=[];for(let i=0;i<=10;i++){const a=a0+da*i/10;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return p}
const hmRad=r=>Math.max(0,Math.min(r.rr||0,(r.x2-r.x1)/2,(r.y2-r.y1)/2));
function hmCorners(r,ri,out,rooms){
  const q=hmRad(r);if(q<=0)return;
  [[r.x1+q,r.y1+q,Math.PI],[r.x2-q,r.y1+q,-Math.PI/2],[r.x2-q,r.y2-q,0],[r.x1+q,r.y2-q,Math.PI/2]].forEach(([x,y,a],c)=>{
    const p=hmArc(x,y,q,a,Math.PI/2);
    for(let i=0;i<10;i++){
      const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;
      if(rooms.some(o=>o!==r&&mx>o.x1&&mx<o.x2&&my>o.y1&&my<o.y2))continue;
      out.push({x1:p[i][0],y1:p[i][1],x2:p[i+1][0],y2:p[i+1][1],t:.3,room:ri,wi:-1,key:'c'+c,mat:(r.mat||{})['c'+c]});
    }
  });
}
function hmWalls(S,out){
  const E=S.walls.map(w=>[[w.x1,w.y1],[w.x2,w.y2]]),arcs=[];
  S.walls.forEach((w,i)=>{
    if(!w.f||!(w.f.r>0))return;
    const j=S.walls.findIndex(o=>o.id===w.f.to);if(j<0)return;
    let m=null;
    for(const a of [0,1])for(const b of [0,1])if(Math.hypot(E[i][a][0]-E[j][b][0],E[i][a][1]-E[j][b][1])<.05)m=[a,b];
    if(!m)return;
    const J=E[i][m[0]],A=E[i][1-m[0]],B=E[j][1-m[1]],la=Math.hypot(A[0]-J[0],A[1]-J[1]),lb=Math.hypot(B[0]-J[0],B[1]-J[1]);
    const u=[(A[0]-J[0])/la,(A[1]-J[1])/la],v=[(B[0]-J[0])/lb,(B[1]-J[1])/lb],th=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])));
    if(th<.1||th>3.04)return;
    const d=Math.min(w.f.r/Math.tan(th/2),la*.95,lb*.95),r=d*Math.tan(th/2),bl=Math.hypot(u[0]+v[0],u[1]+v[1]),k=r/Math.sin(th/2)/bl;
    const C=[J[0]+(u[0]+v[0])*k,J[1]+(u[1]+v[1])*k],T=[J[0]+u[0]*d,J[1]+u[1]*d],U=[J[0]+v[0]*d,J[1]+v[1]*d];
    const a0=Math.atan2(T[1]-C[1],T[0]-C[0]);let da=Math.atan2(U[1]-C[1],U[0]-C[0])-a0;
    da=Math.atan2(Math.sin(da),Math.cos(da));
    E[i][m[0]]=T;E[j][m[1]]=U;arcs.push([hmArc(C[0],C[1],r,a0,da),i,w]);
  });
  const add=(a,b,i,w)=>{if(Math.hypot(b[0]-a[0],b[1]-a[1])>=.01)out.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],t:w.t,room:-1,wi:i,mat:w.mat})};
  S.walls.forEach((w,i)=>add(E[i][0],E[i][1],i,w));
  for(const [p,i,w] of arcs)for(let k=0;k<10;k++)add(p[k],p[k+1],i,w);
}
function hmSnap(S,p,sn){
  let best=null,bd=.45;
  const tryPt=(x,y,bias)=>{const d=Math.hypot(p.x-x,p.y-y)-bias;if(d<bd){bd=d;best={x,y}}};
  for(const w of S.walls){tryPt(w.x1,w.y1,.2);tryPt(w.x2,w.y2,.2)}
  for(const r of S.rooms)if(!hmRad(r))for(const x of [r.x1,r.x2])for(const y of [r.y1,r.y2])tryPt(x,y,.2);
  for(const g of S.segs){const c=Math.max(0,Math.min(g.L,(p.x-g.x1)*g.tx+(p.y-g.y1)*g.ty));tryPt(g.x1+g.tx*c,g.y1+g.ty*c,0)}
  return best||sn(p);
}
// وصلات نظيفة: زاوية مشذبة عند التقاء جدارين
function hmJoints(cx,sc,segs){
  const M=new Map();
  for(const g of segs){
    if(g.ext)continue;
    for(const [x,y,s] of [[g.x1,g.y1,1],[g.x2,g.y2,-1]]){
      const k=x.toFixed(2)+','+y.toFixed(2),l=Math.min(g.L,.2)*s;
      if(!M.has(k))M.set(k,[]);M.get(k).push({x,y,ax:x+g.tx*l,ay:y+g.ty*l,t:g.t});
    }
  }
  cx.strokeStyle=cx.fillStyle;cx.lineJoin='miter';cx.lineCap='butt';cx.miterLimit=4;
  for(const e of M.values()){
    if(e.length<2)continue;
    const [a,b]=e;cx.lineWidth=Math.min(a.t,b.t)*sc;cx.beginPath();cx.moveTo(a.ax*sc,a.ay*sc);cx.lineTo(a.x*sc,a.y*sc);cx.lineTo(b.ax*sc,b.ay*sc);cx.stroke();
    if(e.length>2){cx.beginPath();cx.arc(a.x*sc,a.y*sc,a.t*sc/2,0,7);cx.fill()}
  }
}
function hmPickDraw(cx,sc,S){
  cx.strokeStyle='#fff';cx.lineWidth=2;
  for(const g of S.segs){
    const on=S.pick.some(k=>k.id?g.wi>=0&&S.walls[g.wi].id===k.id:g.room===k.ri&&g.key===k.key);
    if(on){cx.beginPath();cx.moveTo(g.x1*sc,g.y1*sc);cx.lineTo(g.x2*sc,g.y2*sc);cx.stroke()}
  }
}
function hmKit(S,anchor,root,snap,rebuild,materials){
  S.pick=[];S.rr=0;
  const box=document.createElement('div');
  box.style.cssText='background:#0b1522;color:#e8f4ff;border:1px solid rgba(95,212,232,.35);border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13px;line-height:1.8';
  box.innerHTML=`<label style="display:block"><span></span>: <b></b><input type="range" min="0" max="4" step="0.1" value="0" style="width:100%"></label>
<label style="display:block">فيلت بين جدارين: <b></b><input type="range" min="0" max="4" step="0.1" value="0" style="width:100%"></label>
<label style="display:${materials?'block':'none'}">مادة الجدار المحدد<select style="width:100%"><option value="">حسب الإعداد العام</option><option value="0.05">قاسية</option><option value="0.15">عادية</option><option value="0.5">معالجة صوتياً</option></select></label>
<small>لتحديد جدار: اختر أداة التحديد وانقر عليه.</small>`;
  if(anchor)anchor.before(box);else root.append(box);
  const [room,wall]=box.querySelectorAll('input'),[rv,wv]=box.querySelectorAll('b'),name=box.querySelector('span'),mat=box.querySelector('select');
  const byId=id=>S.walls.find(w=>w.id===id);
  const selRoom=()=>S.pick.length&&!S.pick[0].id?S.rooms[S.pick[0].ri]:null;
  const pair=()=>{const p=S.pick.filter(k=>k.id).map(k=>byId(k.id)).filter(Boolean);return p.length===2?p:null};
  function sync(){
    const r=selRoom(),p=pair();
    name.textContent=r?'فيلت الغرفة المحددة':'فيلت الغرفة الجديدة';
    room.value=r?r.rr||0:S.rr;rv.textContent=(+room.value).toFixed(1)+' م';
    wall.disabled=!p;const f=p&&(p[0].f||p[1].f);wall.value=f?f.r:0;wv.textContent=p?(+wall.value).toFixed(1)+' م':'حدد جدارين';
    const k=S.pick[S.pick.length-1];mat.disabled=!k;
    mat.value=!k?'':k.id?(byId(k.id)||{}).mat||'':((S.rooms[k.ri]||{}).mat||{})[k.key]||'';
  }
  room.onpointerdown=()=>{if(selRoom())snap()};
  room.oninput=()=>{const r=selRoom();if(r)r.rr=+room.value;else S.rr=+room.value;rebuild();sync()};
  wall.onpointerdown=()=>{
    const p=pair();if(!p)return;snap();
    const [a,b]=p,dx=a.x2-a.x1,dy=a.y2-a.y1,ex=b.x2-b.x1,ey=b.y2-b.y1,den=dx*ey-dy*ex;
    if(Math.abs(den)<1e-6)return;
    const t=((b.x1-a.x1)*ey-(b.y1-a.y1)*ex)/den,X=a.x1+dx*t,Y=a.y1+dy*t;
    for(const w of p){const n=Math.hypot(w.x1-X,w.y1-Y)<Math.hypot(w.x2-X,w.y2-Y)?1:2;w['x'+n]=X;w['y'+n]=Y}
  };
  wall.oninput=()=>{const p=pair();if(!p)return;p[1].f=null;p[0].f={to:p[1].id,r:+wall.value};rebuild();wv.textContent=(+wall.value).toFixed(1)+' م'};
  mat.onchange=()=>{snap();for(const k of S.pick){if(k.id){const w=byId(k.id);if(w)w.mat=+mat.value||0}else{const r=S.rooms[k.ri];if(r)(r.mat||(r.mat={}))[k.key]=+mat.value||0}}rebuild()};
  return{sync,pick(n){
    if(!n)S.pick=[];
    else if(n.g.wi>=0){const id=hmId(S.walls[n.g.wi]),had=S.pick.some(k=>k.id===id);S.pick=S.pick.filter(k=>k.id&&k.id!==id);if(!had)S.pick.push({id});S.pick=S.pick.slice(-2)}
    else S.pick=[{ri:n.g.room,key:n.g.key}];
    sync();
  }};
}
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
  ops:S.ops.map(o=>({x:o.x,y:o.y,tx:o.tx,ty:o.ty,wd:o.wd,oh:o.oh}))});
function snap(){const str=ser();S.fut=[];if(S.hist[S.hist.length-1]===str)return false;S.hist.push(str);if(S.hist.length>80)S.hist.shift();return true}
function restore(str){
  const d=JSON.parse(str);
  S.rooms=d.rooms||[];S.walls=d.walls||[];S.circ=d.circ||[];
  S.ops=(d.ops||[]).map(o=>({x:o.x,y:o.y,tx:o.tx,ty:o.ty,wd:o.wd,oh:o.oh}));
  S.sel=null;build();labels();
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
    const q=hmRad(r);
    for(const [k0,e] of ed.entries()){
      e.a+=q;e.b-=q;const br=[e.a,e.b];
      for(const o of R){if(o===r)continue;for(const t of (e.hz?[o.x1,o.x2]:[o.y1,o.y2]))if(t>e.a&&t<e.b)br.push(t)}
      br.sort((p1,p2)=>p1-p2);
      for(let k=0;k+1<br.length;k++){
        const p0=br[k],p1=br[k+1];if(p1-p0<1e-6)continue;
        const m=(p0+p1)/2,ox=e.hz?m:e.c-e.ins*EPS,oy=e.hz?e.c-e.ins*EPS:m;
        if(inRoom(ox,oy))continue;
        out.push(e.hz?{x1:p0,y1:e.c,x2:p1,y2:e.c,t:ROOM_T,room:ri,wi:-1,ext:!q,key:'e'+k0,mat:(r.mat||{})['e'+k0]}
                     :{x1:e.c,y1:p0,x2:e.c,y2:p1,t:ROOM_T,room:ri,wi:-1,ext:!q,key:'e'+k0,mat:(r.mat||{})['e'+k0]});
      }
    }
  });
  R.forEach((r,ri)=>hmCorners(r,ri,out,R));
  hmWalls(S,out);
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
  const e0=g.ext&&p<=1e-6?g.t/2:0,e1=g.ext&&r>=g.L-1e-6?g.t/2:0,nx=-g.ty*g.t/2,ny=g.tx*g.t/2;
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
  hmJoints(cx,sc,S.segs);hmPickDraw(cx,sc,S);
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
      if(x2-x1>=1&&y2-y1>=1&&!S.rooms.some(r=>r.x1===x1&&r.y1===y1&&r.x2===x2&&r.y2===y2))S.rooms.push({x1,y1,x2,y2,rr:S.rr});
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
    const pushed=snap();const a=t==='wall'?hmSnap(S,p,sn):sn(p);S.drag={mode:t,a,b:a,pushed};dirty=true;return;
  }
  if(t==='sel'||t==='op'){
    const o=nearOp(p);
    if(o){const pushed=snap();S.sel=o;S.drag={mode:'mv',o,pushed};labels();dirty=true;return}
    if(t==='op'){const pushed=snap();if(!addOpAt(p)&&pushed)S.hist.pop();build();labels();dirty=true;return}
    S.sel=null;if(t==='sel')K.pick(nearSeg(p,.6));labels();dirty=true;return;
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
  else if(D){D.b=D.mode==='wall'?hmSnap(S,p,sn):sn(p);dirty=true}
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

const K=hmKit(S,$('ophead'),root,snap,()=>{pending=true;dirty=true},false);

/* ---------- الحلقة ---------- */
let last=performance.now(),acc=0,ema=6,fr=0,tick=0;
function loop(t){
  requestAnimationFrame(loop);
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
}

labels();
// التهيئة مؤجلة: الشبكة تُبنى أول مرة يظهر فيها القسم فقط
let inited=false;
const init=()=>{if(inited)return;inited=true;scene('off')};
new ResizeObserver(fit).observe(cv);
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)init()}).observe(cv);
requestAnimationFrame(loop);
})();

/* ================= دراسة الصوت (Acoustics) ================= */
(()=>{
const air=document.getElementById('af-root');
if(!air||document.getElementById('ac-tabs'))return;
const root=air.cloneNode(true);
const $=id=>root.querySelector('#af-'+id);
const tabs=document.createElement('div');
tabs.id='ac-tabs';tabs.style.cssText='display:flex;gap:8px;justify-content:center;margin:0 0 12px;direction:ltr';
tabs.innerHTML=['Air Flow','Acoustics'].map(n=>`<button type="button" style="padding:9px 22px;border-radius:10px;border:1px solid #5fd4e8;font:700 14px system-ui;cursor:pointer">${n}</button>`).join('');
air.before(tabs);air.after(root);
[...tabs.children].forEach((b,i)=>b.onclick=()=>tab(i));
let active=false;
const home=air.style.display;
function tab(i){
  active=i===1;air.style.display=active?'none':home;root.style.display=active?home:'none';
  [...tabs.children].forEach((b,k)=>{b.style.background=k===i?'#5fd4e8':'#0b1522';b.style.color=k===i?'#0b1522':'#bff3fb'});
  if(active){init();requestAnimationFrame(fit)}
}

/* ---- إخفاء ما يخص الرياح فقط ---- */
const KEEP=['cv','tools','ow','oh','odel','undo','redo','pl','rs','im','exp','imp','file','hint','ophead','md'].map(i=>'#af-'+i).concat('[data-sc]').join(',');
for(const id of ['an','sp','vc','ql','av','sv','vcv','fl','gr','lg','lr','m1','m2','m3','m4','m5','m6','m7']){
  let el=$(id);if(!el)continue;
  while(el.parentElement&&el.parentElement!==root&&!el.parentElement.querySelector(KEEP))el=el.parentElement;
  el.style.display='none';
}

const cv=$('cv'),cx=cv.getContext('2d',{alpha:false});
const WW=30,WH=20,h=.1,NX=300,NY=200,N=NX*NY,WALL_T=.15,ROOM_T=.3,EPS=1e-3,H=3.5,NEED=60;
const S={tool:'probe',run:true,opW:1.4,opH:2.1,alpha:.15,mode:'w',rooms:[],walls:[],circ:[],ops:[],src:[],trees:[],segs:[],
  sel:null,ss:null,color:'#5fd4e8',drag:null,probe:null,hist:[],fut:[]};
let sc=30,p=new Float32Array(N),pp=new Float32Array(N),solid=new Uint8Array(N),damp=new Float32Array(N),refl=new Float32Array(N),en=new Float32Array(N),step=0,dirty=true,heat=null;
const off=document.createElement('canvas');off.width=NX;off.height=NY;
const octx=off.getContext('2d'),img=octx.createImageData(NX,NY);
const inRoom=(x,y)=>S.rooms.some(r=>x>r.x1&&x<r.x2&&y>r.y1&&y<r.y2);
// يرجع أجزاء الجدران الفعلية: ضلع الغرفة يبقى فقط إذا كان الجانب الخارجي منه خارج كل الغرف
function computeSegs(){
  const out=[],R=S.rooms;
  R.forEach((r,ri)=>{
    const ed=[{hz:1,c:r.y1,a:r.x1,b:r.x2,ins:1},{hz:1,c:r.y2,a:r.x1,b:r.x2,ins:-1},
              {hz:0,c:r.x1,a:r.y1,b:r.y2,ins:1},{hz:0,c:r.x2,a:r.y1,b:r.y2,ins:-1}];
    const q=hmRad(r);
    for(const [k0,e] of ed.entries()){
      e.a+=q;e.b-=q;const br=[e.a,e.b];
      for(const o of R){if(o===r)continue;for(const t of (e.hz?[o.x1,o.x2]:[o.y1,o.y2]))if(t>e.a&&t<e.b)br.push(t)}
      br.sort((p1,p2)=>p1-p2);
      for(let k=0;k+1<br.length;k++){
        const p0=br[k],p1=br[k+1];if(p1-p0<1e-6)continue;
        const m=(p0+p1)/2,ox=e.hz?m:e.c-e.ins*EPS,oy=e.hz?e.c-e.ins*EPS:m;
        if(inRoom(ox,oy))continue;
        out.push(e.hz?{x1:p0,y1:e.c,x2:p1,y2:e.c,t:ROOM_T,room:ri,wi:-1,ext:!q,key:'e'+k0,mat:(r.mat||{})['e'+k0]}
                     :{x1:e.c,y1:p0,x2:e.c,y2:p1,t:ROOM_T,room:ri,wi:-1,ext:!q,key:'e'+k0,mat:(r.mat||{})['e'+k0]});
      }
    }
  });
  R.forEach((r,ri)=>hmCorners(r,ri,out,R));
  hmWalls(S,out);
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



/* ---- شبكة الموجة ---- */
function build(){
  S.segs=computeSegs();solid.fill(0);refl.fill(.97);en.fill(0);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const k=i+NX*j,x=(i+.5)*h,y=(j+.5)*h,e=Math.min(i,j,NX-1-i,NY-1-j);
    let d=e<16?1-.12*((16-e)/16)**2:1-.0015-S.alpha*.006*(inRoom(x,y)?1:0);
    for(const t of S.trees)if(Math.hypot(x-t.x,y-t.y)<t.r)d=.955;
    damp[k]=d;
    if(S.circ.some(c=>Math.hypot(x-c.x,y-c.y)<=c.r))solid[k]=1;
  }
  for(const g of S.segs){
    for(let a=0;a<=g.L;a+=h/2){
      if(g.ops.some(o=>Math.abs(a-o.s)<o.wd/2))continue;
      const x=g.x1+g.tx*a,y=g.y1+g.ty*a,r=Math.max(g.t/2,h*.8);
      for(let j=Math.max(0,(y-r)/h|0);j<=Math.min(NY-1,(y+r)/h|0);j++)
        for(let i=Math.max(0,(x-r)/h|0);i<=Math.min(NX-1,(x+r)/h|0);i++)
          if(Math.hypot((i+.5)*h-x,(j+.5)*h-y)<=r){solid[i+NX*j]=1;const al=g.mat||S.alpha;refl[i+NX*j]=al<.1?.99:al<.3?.85:.35}
    }
  }
  analyse();dirty=true;
}
function wave(){
  const T=110,ph=step%T;
  if(ph<24){
    const a=(ph-11)/5,w=(1-2*a*a)*Math.exp(-a*a);
    for(const s of S.src){const k=(s.x/h|0)+NX*(s.y/h|0);if(!solid[k])p[k]+=w*.35*Math.pow(10,(s.lw-90)/45)}
  }
  for(let j=1;j<NY-1;j++)for(let i=1,k=NX*j+1;i<NX-1;i++,k++){
    if(solid[k]){pp[k]=0;continue}
    const c=p[k],n=(solid[k-1]?c*refl[k-1]:p[k-1])+(solid[k+1]?c*refl[k+1]:p[k+1])+(solid[k-NX]?c*refl[k-NX]:p[k-NX])+(solid[k+NX]?c*refl[k+NX]:p[k+NX]);
    pp[k]=(c+(c-pp[k])*damp[k]+.45*(n-4*c))*(damp[k]<.99?damp[k]:1);
  }
  const t=p;p=pp;pp=t;step++;
  if(S.mode==='h')for(let k=0;k<N;k++)en[k]+=(p[k]*p[k]-en[k])*.012;
}

/* ---- تقدير مستوى الصوت (ديسيبل) ---- */
const side=(ax,ay,bx,by,x,y)=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);
const cross=(a,b,c,d,e,f,g,i)=>side(a,b,c,d,e,f)*side(a,b,c,d,g,i)<0&&side(e,f,g,i,a,b)*side(e,f,g,i,c,d)<0;
function near(c,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((c.x-ax)*dx+(c.y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(c.x-ax-dx*t,c.y-ay-dy*t)<c.r}
function loss(ax,ay,bx,by){
  let walls=0;
  for(const g of S.segs){
    if(!cross(ax,ay,bx,by,g.x1,g.y1,g.x2,g.y2))continue;
    const d1=side(ax,ay,bx,by,g.x1,g.y1),d2=side(ax,ay,bx,by,g.x2,g.y2),a=d1/(d1-d2)*g.L;
    if(!g.ops.some(o=>Math.abs(a-o.s)<o.wd/2))walls++;
  }
  let col=0,tr=0;
  for(const c of S.circ)if(near(c,ax,ay,bx,by))col+=6;
  for(const t of S.trees)if(near(t,ax,ay,bx,by))tr+=1.5;
  return{walls,db:Math.min(col,15)+Math.min(tr,10)};
}
const sum=a=>a.length?10*Math.log10(a.reduce((t,v)=>t+Math.pow(10,v/10),0)):0;
let ROOM={area:0,surf:0,abs:0,rt:0};
function level(x,y){
  const out=[],here=inRoom(x,y);
  for(const s of S.src){
    const d=Math.max(.5,Math.hypot(x-s.x,y-s.y)),l=loss(s.x,s.y,x,y);
    let best=s.lw-11-20*Math.log10(d)-l.db-30*l.walls;
    if(l.walls)for(const o of S.ops){
      if(loss(s.x,s.y,o.x-(o.x-s.x)*.02,o.y-(o.y-s.y)*.02).walls||loss(o.x+(x-o.x)*.02,o.y+(y-o.y)*.02,x,y).walls)continue;
      const D=Math.max(.5,Math.hypot(o.x-s.x,o.y-s.y)+Math.hypot(x-o.x,y-o.y));
      best=Math.max(best,s.lw-11-20*Math.log10(D)-8+Math.min(0,5*Math.log10(o.wd*o.oh/3))-loss(s.x,s.y,o.x,o.y).db);
    }
    out.push(best);
    if(here&&inRoom(s.x,s.y)&&ROOM.abs)out.push(s.lw+10*Math.log10(4*(1-ROOM.abs/ROOM.surf)/ROOM.abs));
  }
  return sum(out);
}
function analyse(){
  const pts=[];let area=0;
  for(let y=.25;y<WH;y+=.5)for(let x=.25;x<WW;x+=.5)if(inRoom(x,y)){area+=.25;if(!S.circ.some(c=>Math.hypot(x-c.x,y-c.y)<c.r))pts.push([x,y])}
  const walls=S.segs.filter(g=>g.room>=0),per=walls.reduce((a,g)=>a+g.L,0),open=S.ops.reduce((a,o)=>a+o.wd*o.oh,0);
  const surf=2*area+per*H,abs=Math.min(surf*.9,2*area*S.alpha+walls.reduce((a,g)=>a+g.L*H*(g.mat||S.alpha),0)+open*(1-S.alpha));
  ROOM={area,surf,abs,rt:abs?.161*area*H/abs:0};
  const mean=list=>{const all=S.src;S.src=list;const v=pts.length&&list.length?pts.reduce((a,q)=>a+level(q[0],q[1]),0)/pts.length:0;S.src=all;return v};
  const inside=S.src.filter(s=>inRoom(s.x,s.y)),outs=S.src.filter(s=>!inRoom(s.x,s.y));
  for(const s of S.src)s.eff=inRoom(s.x,s.y)?null:mean([s]);
  const lv=S.src.length?pts.map(q=>level(q[0],q[1])).sort((a,b)=>a-b):[],n=pts.length;
  const s=S.ss||S.src[0],need=s&&lv.length&&S.src.length===1&&inside.length?Math.ceil(s.lw+NEED-lv[lv.length*.1|0]):null;
  const noise=S.ss&&outs.includes(S.ss)?S.ss.eff:mean(outs);
  report(n,mean(inside),noise,outs.length,need,inside.length);
}
/* ---- لوحة الصوت ---- */
const panel=document.createElement('div');
panel.style.cssText='background:#0b1522;color:#e8f4ff;border:1px solid rgba(95,212,232,.35);border-radius:12px;padding:12px;margin-bottom:10px;line-height:1.8;font-size:13px';
panel.innerHTML=`<label style="display:block"><span id="ac-lwh">قوة المصدر</span>: <b id="ac-lwv"></b><input id="ac-lw" type="range" min="60" max="110" value="85" style="width:100%"></label>
<label style="display:block">مواد السطوح<select id="ac-al" style="width:100%"><option value="0.05">قاسية (بلاط، زجاج، إسمنت)</option><option value="0.15" selected>عادية</option><option value="0.35">معالجة صوتياً</option></select></label>
<div style="display:flex;gap:6px;margin:8px 0"><button type="button" id="ac-del">حذف المصدر</button><button type="button" id="ac-auto">اقترح تشجير</button></div>
<div style="height:10px;border-radius:5px;background:#1c2b3d;overflow:hidden"><i id="ac-bar" style="display:block;height:100%;width:0"></i></div>
<div id="ac-out" aria-live="polite"></div>
<div id="ac-nz" hidden><div style="margin-top:8px">تأثير الضجة الخارجية على القاعة: <b id="ac-nzv"></b></div><div style="height:10px;border-radius:5px;background:#1c2b3d;overflow:hidden"><i id="ac-nzb" style="display:block;height:100%"></i></div></div>
<label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">لون الموجات<input type="color" id="ac-col" value="#5fd4e8"></label>`;
const anchor=$('ophead');
if(anchor)anchor.before(panel);else root.append(panel);
const P$=id=>panel.querySelector('#ac-'+id);
function report(n,avg,noise,outs,need,ins){
  const msg=[];
  if(!S.src.length)msg.push('أضف مصدر صوت.');
  else if(!n)msg.push('ارسم غرفة لتحليل القاعة.');
  else if(ins){
    msg.push(`متوسط الصوت بالقاعة: <b>${avg.toFixed(0)} dB</b> ${avg>80?'<b style="color:#ff7b86">الصوت عالي!</b>':avg>=NEED?'✅ تمام':'❌ لأ، ضعيف'}`,`زمن الصدى: <b>${ROOM.rt.toFixed(2)} ث</b>`);
    if(need!=null)msg.push(need<=110?`أقل قوة لمصدر واحد بمكانه: <b>${Math.max(60,need)} dB</b>`:'مصدر واحد ما بيكفي من هالمكان.');
    if(ROOM.rt>1.2)msg.push('🔁 ارتدادات كتيرة، الكلام رح يتداخل.');
    if(ins>1&&ROOM.area<50)msg.push('🔊 مصادر كتيرة على قاعة صغيرة، رح تصير مزعجة.');
  }else msg.push('ما في مصدر صوت داخل القاعة.');
  P$('out').innerHTML=msg.join('<br>');
  const b=P$('bar');b.style.width=Math.max(0,Math.min(100,(avg-30)*1.6))+'%';b.style.background=avg>80?'#ec344d':avg>=NEED?'#5fd4e8':'#e3b866';
  P$('nz').hidden=!(outs&&n);
  const col=noise>55?'#ec344d':noise>40?'#e3b866':'#7fe0ae';
  P$('nzv').textContent=noise.toFixed(0)+' dB، '+(noise>55?'عم يأثر كتير':noise>40?'تأثير متوسط':'تأثير ضعيف');
  P$('nzb').style.width=Math.max(3,Math.min(100,(noise-20)*2))+'%';P$('nzb').style.background=col;
}

/* ---- الرسم ---- */
function band(g,p,r){
  if(r<=p)return;
  const e0=g.ext&&p<=1e-6?g.t/2:0,e1=g.ext&&r>=g.L-1e-6?g.t/2:0,nx=-g.ty*g.t/2,ny=g.tx*g.t/2;
  const ax=g.x1+g.tx*(p-e0),ay=g.y1+g.ty*(p-e0),bx=g.x1+g.tx*(r+e1),by=g.y1+g.ty*(r+e1);
  cx.beginPath();cx.moveTo((ax+nx)*sc,(ay+ny)*sc);cx.lineTo((bx+nx)*sc,(by+ny)*sc);
  cx.lineTo((bx-nx)*sc,(by-ny)*sc);cx.lineTo((ax-nx)*sc,(ay-ny)*sc);cx.closePath();cx.fill();
}

function draw(){
  const d=img.data,n=parseInt(S.color.slice(1),16),C=[n>>16,n>>8&255,n&255],BG=[11,21,34];
  if(S.mode==='w')for(let k=0;k<N;k++){
    const a=Math.max(-1,Math.min(1,p[k]*14)),m=Math.abs(a)**.7,f=a>0?1:.55;
    for(let c=0;c<3;c++)d[4*k+c]=BG[c]+(C[c]*f-BG[c])*m;d[4*k+3]=255;
  }else{
    // طاقة الموجة المتراكمة، بمجالات كل 4 dB
    let max=1e-12;for(let k=0;k<N;k++)if(en[k]>max)max=en[k];
    const G=[[22,34,70],[36,70,150],[30,130,200],[35,185,190],[90,205,110],[225,220,70],[250,150,50],[235,60,70]];
    for(let k=0;k<N;k++){
      const v=en[k]>0?Math.max(0,Math.min(.999,1+10*Math.log10(en[k]/max)/32)):0,g=G[v*8|0],w=1+Math.max(-.25,Math.min(.35,p[k]*5));
      for(let c=0;c<3;c++)d[4*k+c]=g[c]*w;d[4*k+3]=255;
    }
  }
  octx.putImageData(img,0,0);cx.drawImage(off,0,0,cv.width,cv.height);
  const dot=(x,y,r,f)=>{cx.fillStyle=f;cx.beginPath();cx.arc(x*sc,y*sc,r*sc,0,7);cx.fill()};
  for(const t of S.trees){
    dot(t.x,t.y,t.r,'rgba(72,170,120,.35)');cx.strokeStyle='#7fe0ae';cx.lineWidth=1.5;cx.stroke();
    for(let k=0;k<5;k++)dot(t.x+Math.cos(k*1.26)*t.r*.45,t.y+Math.sin(k*1.26)*t.r*.45,t.r*.28,'rgba(127,224,174,.45)');
    dot(t.x,t.y,.08,'#d9ffe9');
  }
  cx.fillStyle='#e3b866';
  for(const g of S.segs){let a=0;for(const e of g.ops.slice().sort((m,n)=>m.s-n.s)){band(g,a,e.s-e.wd/2);a=Math.max(a,e.s+e.wd/2)}band(g,a,g.L)}
  hmJoints(cx,sc,S.segs);hmPickDraw(cx,sc,S);
  for(const c of S.circ)dot(c.x,c.y,c.r,'#e3b866');
  cx.setLineDash([4,4]);
  for(const o of S.ops){cx.strokeStyle=o===S.sel?'#fff':'#5fd4e8';cx.lineWidth=o===S.sel?3:2;cx.beginPath();cx.moveTo((o.x-o.tx*o.wd/2)*sc,(o.y-o.ty*o.wd/2)*sc);cx.lineTo((o.x+o.tx*o.wd/2)*sc,(o.y+o.ty*o.wd/2)*sc);cx.stroke()}
  cx.setLineDash([]);
  cx.font=Math.round(sc*.42)+'px system-ui';cx.textAlign='center';cx.textBaseline='middle';
  for(const s of S.src){
    dot(s.x,s.y,.32,s===S.ss?'#fff':'#5fd4e8');dot(s.x,s.y,.14,'#0b1522');
    cx.fillStyle='#fff';cx.fillText(s.lw+' dB',s.x*sc,(s.y-.65)*sc);
    if(s.eff!=null){cx.fillStyle=s.eff>55?'#ff7b86':s.eff>40?'#e3b866':'#7fe0ae';cx.fillText('أثره جوّا '+s.eff.toFixed(0)+' dB',s.x*sc,(s.y+.75)*sc)}
  }
  const D=S.drag;
  if(D&&D.a){
    cx.strokeStyle='#5fd4e8';cx.lineWidth=2;cx.beginPath();
    if(D.mode==='room')cx.rect(D.a.x*sc,D.a.y*sc,(D.b.x-D.a.x)*sc,(D.b.y-D.a.y)*sc);
    else if(D.mode==='circ')cx.arc(D.a.x*sc,D.a.y*sc,Math.hypot(D.b.x-D.a.x,D.b.y-D.a.y)*sc,0,7);
    else{cx.moveTo(D.a.x*sc,D.a.y*sc);cx.lineTo(D.b.x*sc,D.b.y*sc)}
    cx.stroke();cx.fillStyle='#bff3fb';
    cx.fillText(D.mode==='room'?Math.abs(D.b.x-D.a.x).toFixed(2)+' × '+Math.abs(D.b.y-D.a.y).toFixed(2)+' م':Math.hypot(D.b.x-D.a.x,D.b.y-D.a.y).toFixed(2)+' م',D.b.x*sc,D.b.y*sc-14);
  }
  if(S.probe&&S.tool==='probe'&&S.src.length){
    const t=level(S.probe.x,S.probe.y).toFixed(0)+' dB';dot(S.probe.x,S.probe.y,.1,'#fff');
    cx.fillStyle='#fff';cx.fillText(t,S.probe.x*sc,S.probe.y*sc-14);
  }
  dirty=false;
}

/* ---- السجل والواجهة ---- */
const ser=()=>JSON.stringify({rooms:S.rooms,walls:S.walls,circ:S.circ,src:S.src,trees:S.trees,ops:S.ops.map(({x,y,tx,ty,wd,oh})=>({x,y,tx,ty,wd,oh}))});
function snap(){const t=ser();S.fut=[];if(S.hist[S.hist.length-1]===t)return false;S.hist.push(t);if(S.hist.length>80)S.hist.shift();return true}
function restore(t){const d=JSON.parse(t);for(const k of ['rooms','walls','circ','ops','src','trees'])S[k]=d[k]||[];S.sel=S.ss=null;S.pick=[];build();labels()}
function undo(){if(!S.hist.length)return;S.fut.push(ser());restore(S.hist.pop())}
function redo(){if(!S.fut.length)return;S.hist.push(ser());restore(S.fut.pop())}
const HINT={probe:'مرّر المؤشر لقراءة مستوى الصوت. اسحب أي مصدر أو شجرة لتحريكها.',room:'اسحب لرسم غرفة.',wall:'اسحب لرسم جدار داخلي.',op:'انقر على جدار لإضافة فتحة.',sel:'انقر على فتحة أو مصدر لتحديده واسحبه. Delete للحذف.',circ:'اسحب من المركز لرسم عمود.',er:'انقر على أي عنصر لحذفه.',src:'انقر داخل أو خارج الكتلة لإضافة مصدر صوت.',tree:'انقر لزرع شجرة.'};
function labels(){
  const o=S.sel;
  $('ophead').textContent=o?'الفتحة المحددة':'الفتحة الجديدة';
  $('ow').value=o?o.wd:S.opW;$('owv').textContent=(o?o.wd:S.opW).toFixed(1)+' م';
  $('oh').value=o?o.oh:S.opH;$('ohv').textContent=(o?o.oh:S.opH).toFixed(1)+' م';
  $('odel').disabled=!o;$('undo').disabled=!S.hist.length;$('redo').disabled=!S.fut.length;$('hint').textContent=HINT[S.tool];
  const s=S.ss;P$('lwh').textContent=s?'قوة المصدر المحدد':'قوة المصدر الجديد';
  if(s)P$('lw').value=s.lw;P$('lwv').textContent=P$('lw').value+' dB';P$('del').disabled=!s;
}
const addSrc=(x,y)=>(S.src.push(S.ss={x,y,lw:+P$('lw').value}),S.ss);
function delSel(){if(!S.sel&&!S.ss)return;snap();S.ops=S.ops.filter(o=>o!==S.sel);S.src=S.src.filter(s=>s!==S.ss);S.sel=S.ss=null;build();labels()}
function scene(n){
  S.rooms=[{x1:9,y1:6,x2:21,y2:14}];S.walls=[];S.circ=[];S.ops=[];S.trees=[];S.src=[];S.sel=S.ss=null;
  const O=(x,y,wd)=>S.ops.push({x,y,tx:0,ty:1,wd,oh:2.1});
  if(n==='opp'){O(9,10,1.8);O(21,10,1.2)}
  if(n==='off'||n==='part'){O(9,12,1.8);O(21,8,1.2)}
  if(n==='part'){S.walls.push({x1:15,y1:6.15,x2:15,y2:13.85,t:WALL_T});O(15,8.35,1.2)}
  addSrc(11,10);p.fill(0);pp.fill(0);step=0;build();
}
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

const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*WW,y:(e.clientY-r.top)/r.height*WH}};
const sn=p=>({x:Math.round(p.x*4)/4,y:Math.round(p.y*4)/4});
function endDrag(){
  const D=S.drag;if(!D)return;S.drag=null;
  if(D.mode!=='mv'&&D.mode!=='item'){
    const a=D.a,b=D.b,x1=Math.min(a.x,b.x),x2=Math.max(a.x,b.x),y1=Math.min(a.y,b.y),y2=Math.max(a.y,b.y);
    if(D.mode==='room'){
      if(x2-x1>=1&&y2-y1>=1&&!S.rooms.some(r=>r.x1===x1&&r.y1===y1&&r.x2===x2&&r.y2===y2))S.rooms.push({x1,y1,x2,y2,rr:S.rr});
    }else if(D.mode==='circ'){
      const r=Math.hypot(b.x-a.x,b.y-a.y);if(r>=.3)S.circ.push({x:a.x,y:a.y,r});
    }else if(Math.hypot(b.x-a.x,b.y-a.y)>=.5)S.walls.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,t:WALL_T});
  }
  build();
  if(D.pushed&&S.hist.length&&ser()===S.hist[S.hist.length-1])S.hist.pop();
  labels();dirty=true;
}

const tools=$('tools'),proto=tools.querySelector('[data-t="circ"]')||tools.querySelector('button');
for(const [t,name] of [['src','🔊 صوت'],['tree','🌳 شجرة']]){const b=proto.cloneNode(true);b.dataset.t=t;b.textContent=name;b.title=name;b.classList.remove('on');tools.append(b)}
$('md').innerHTML='<option value="w">موجات الصوت</option><option value="h">توزيع الصوت (dB)</option>';

cv.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  const q=pt(e),t=S.tool;cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});
  const s=S.src.find(s=>Math.hypot(q.x-s.x,q.y-s.y)<.6),tr=S.trees.find(c=>Math.hypot(q.x-c.x,q.y-c.y)<c.r);
  if(t==='room'||t==='wall'||t==='circ'){const pushed=snap(),a=t==='wall'?hmSnap(S,q,sn):sn(q);S.drag={mode:t,a,b:a,pushed};return}
  const o=nearOp(q);
  if(t==='er'){
    const ci=S.circ.findIndex(c=>Math.hypot(q.x-c.x,q.y-c.y)<=c.r+.2),n=o||s||tr?null:nearSeg(q,.6);
    if(!o&&!s&&!tr&&ci<0&&!n)return;
    snap();
    if(s)S.src=S.src.filter(k=>k!==s);else if(o)S.ops=S.ops.filter(k=>k!==o);else if(tr)S.trees=S.trees.filter(k=>k!==tr);
    else if(ci>=0)S.circ.splice(ci,1);else if(n.g.room>=0)S.rooms.splice(n.g.room,1);else S.walls.splice(n.g.wi,1);
    S.sel=S.ss=null;build();labels();return;
  }
  const pushed=snap();
  if(s){S.ss=s;S.sel=null;S.drag={mode:'item',o:s,pushed}}
  else if(t==='src'){S.sel=null;S.drag={mode:'item',o:addSrc(q.x,q.y),pushed};build()}
  else if(tr&&t!=='op'){S.drag={mode:'item',o:tr,pushed}}
  else if(t==='tree'){const n={x:q.x,y:q.y,r:.7};S.trees.push(n);S.drag={mode:'item',o:n,pushed};build()}
  else if(o&&(t==='sel'||t==='op')){S.sel=o;S.ss=null;S.drag={mode:'mv',o,pushed}}
  else{if(t==='op'){if(addOpAt(q)){S.ss=null;build()}else if(pushed)S.hist.pop()}else{if(pushed)S.hist.pop();if(t==='sel'){S.sel=S.ss=null;K.pick(nearSeg(q,.6))}if(t==='probe')S.probe=q}}
  labels();dirty=true;
});
cv.addEventListener('pointermove',e=>{
  const q=pt(e),D=S.drag;
  if(D&&D.mode==='mv')moveOp(D.o,q);
  else if(D&&D.mode==='item'){D.o.x=Math.max(.2,Math.min(WW-.2,q.x));D.o.y=Math.max(.2,Math.min(WH-.2,q.y))}
  else if(D)D.b=D.mode==='wall'?hmSnap(S,q,sn):sn(q);
  else if(S.tool==='probe')S.probe=q;
  dirty=true;
});
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
tools.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.tool=b.dataset.t;S.drag=null;[...tools.children].forEach(k=>k.classList.toggle('on',k===b));labels()});
root.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{snap();scene(b.dataset.sc);labels()});
P$('lw').onpointerdown=()=>{if(S.ss)snap()};
P$('lw').oninput=e=>{if(S.ss)S.ss.lw=+e.target.value;labels();dirty=true};
P$('lw').onchange=()=>analyse();
P$('al').onchange=e=>{S.alpha=+e.target.value;build()};
P$('col').oninput=e=>{S.color=e.target.value;dirty=true};
const K=hmKit(S,anchor,root,snap,()=>{build()},true);
P$('del').onclick=()=>{S.sel=null;delSel()};
P$('auto').onclick=()=>{
  const r=S.rooms[0];if(!r)return;
  const mx=(r.x1+r.x2)/2,my=(r.y1+r.y2)/2,outs=S.src.filter(s=>!inRoom(s.x,s.y));
  if(!outs.length){P$('out').innerHTML='حط مصدر صوت برّا الكتلة، وبعدين اكبس «اقترح تشجير».';return}
  snap();let added=0;
  const outside=()=>{const all=S.src;S.src=outs;const v=level(mx,my);S.src=all;return v};
  const before=outside();
  for(const s of outs){
    const dx=mx-s.x,dy=my-s.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
    for(const [f,shift] of [[.3,0],[.42,.6]])for(let k=-2;k<=2;k++){
      const x=s.x+dx*f-uy*(k*1.3+shift),y=s.y+dy*f+ux*(k*1.3+shift);
      if(!inRoom(x,y)&&x>0&&y>0&&x<WW&&y<WH){S.trees.push({x,y,r:.7});added++}
    }
  }
  build();labels();
  P$('out').insertAdjacentHTML('beforeend',`<br>🌳 انزرعت ${added} شجرة، والصوت بنص المبنى نزل ${Math.max(0,before-outside()).toFixed(1)} dB (من المصادر الخارجية).`);
};
$('ow').onpointerdown=$('oh').onpointerdown=()=>{if(S.sel)snap()};
$('ow').oninput=e=>{const v=+e.target.value;if(S.sel){S.sel.wd=v;build()}else S.opW=v;labels()};
$('oh').oninput=e=>{const v=+e.target.value;if(S.sel){S.sel.oh=v;build()}else S.opH=v;labels()};
$('odel').onclick=()=>{S.ss=null;delSel()};
$('undo').onclick=undo;$('redo').onclick=redo;
$('md').onchange=e=>{S.mode=e.target.value;en.fill(0);dirty=true};
$('rs').onclick=()=>{en.fill(0);p.fill(0);pp.fill(0);step=0;dirty=true};
$('pl').onclick=()=>{S.run=!S.run;$('pl').textContent=S.run?'إيقاف':'تشغيل'};
$('im').onclick=()=>{draw();const a=document.createElement('a');a.download='acoustics.png';a.href=cv.toDataURL('image/png');a.click()};
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ser()],{type:'application/json'}));a.download='acoustics-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const t=await f.text(),d=JSON.parse(t);if(!Array.isArray(d.rooms)||!Array.isArray(d.ops))throw 0;snap();restore(t)}catch(_){$('hint').textContent='الملف غير صالح.'}};
root.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(mod&&k==='z'&&!e.shiftKey){e.preventDefault();undo()}
  else if(mod&&(k==='y'||(k==='z'&&e.shiftKey))){e.preventDefault();redo()}
  else if((e.key==='Delete'||e.key==='Backspace')&&(S.sel||S.ss)){e.preventDefault();delSel()}
});
function fit(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);if(!r.width)return;cv.width=Math.round(r.width*d);cv.height=Math.round(cv.width*WH/WW);sc=cv.width/WW;dirty=true}
let inited=false,vis=true;
function init(){if(inited)return;inited=true;scene('off');labels()}
new ResizeObserver(fit).observe(cv);
new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(cv);
function loop(){
  requestAnimationFrame(loop);
  if(!active||!vis||document.hidden)return;
  if(S.run){wave();wave();dirty=true}
  if(dirty)draw();
}
requestAnimationFrame(loop);
tab(0);
})();

</script></body></html>
