/* رفيق: زر عائم + محادثة. ضيفه بأي صفحة: <script src="rafiq.js" defer></script> */
(()=>{
if(window.Rafiq) return;
const me=document.currentScript;
const KNOWLEDGE_URL=new URL(me.dataset.knowledge||'knowledge.json', me.dataset.knowledge?document.baseURI:me.src).href;
const host=document.createElement('div');
document.body.appendChild(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box;font-family:"Segoe UI",Tahoma,sans-serif}
#fab,#panel{position:fixed;z-index:2147483647;direction:rtl}
#fab{width:58px;height:58px;border-radius:50%;border:0;background:#0f6b63;color:#fff;font-size:28px;cursor:grab;touch-action:none;box-shadow:0 4px 14px #0005}
#panel{--bg:#e9efee;--card:#fff;--ink:#17302e;--line:#c9d8d5;width:min(340px,94vw);height:min(460px,75vh);display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 8px 30px #0005;font-size:15px;line-height:1.7}
#panel[hidden]{display:none}
@media(prefers-color-scheme:dark){#panel{--bg:#0f1d1c;--card:#1a2e2c;--ink:#e6f1ef;--line:#2e4a47}}
#head{display:flex;gap:8px;padding:8px 12px;background:#0f6b63;color:#fff;cursor:move;touch-action:none;user-select:none}
#head b{flex:1}#x{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}
#log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.m{padding:7px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;background:var(--card);align-self:flex-end}
.me{background:#0f6b63;color:#fff;align-self:flex-start}
#bar{display:flex;gap:6px;padding:8px}
#bar input,#bar button{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:6px 10px}
#text{flex:1;min-width:0;font-size:16px!important}#bar .on{background:#c0392b;color:#fff}
</style>
<button id="fab" aria-label="رفيق">🤖</button>
<section id="panel" hidden></section>`;
const fab=root.querySelector('#fab'), panel=root.querySelector('#panel');
let chat=null;

const place=(el,x,y)=>{
  el.style.left=Math.max(0,Math.min(x,innerWidth-el.offsetWidth))+'px';
  el.style.top=Math.max(0,Math.min(y,innerHeight-el.offsetHeight))+'px';
};
function drag(handle,el,key,onTap){
  let s=null;
  handle.addEventListener('pointerdown',e=>{
    if(e.target.id==='x') return;
    s={x:e.clientX,y:e.clientY,l:el.offsetLeft,t:el.offsetTop,moved:false};
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{
    if(!s) return;
    const dx=e.clientX-s.x, dy=e.clientY-s.y;
    if(Math.hypot(dx,dy)>6) s.moved=true;
    if(s.moved) place(el,s.l+dx,s.t+dy);
  });
  handle.addEventListener('pointerup',()=>{
    if(!s) return;
    if(s.moved){ try{ localStorage.setItem(key,JSON.stringify([el.offsetLeft,el.offsetTop])); }catch{} }
    else onTap&&onTap();
    s=null;
  });
  handle.addEventListener('pointercancel',()=>s=null);
}
const saved=(key,def)=>{ try{ return JSON.parse(localStorage.getItem(key))||def; }catch{ return def; } };

function open(){
  panel.hidden=false;
  if(!chat){
    panel.innerHTML=`<div id="head"><b>رفيق</b><span id="mood"></span><button id="x" aria-label="سكّر">✕</button></div>
    <div id="log" aria-live="polite"></div>
    <div id="bar"><button id="mic">🎤</button><input id="text" placeholder="اكتب أو احكي..." autocomplete="off"><button id="send">ابعت</button></div>`;
    chat=start();
    drag(root.querySelector('#head'),panel,'rafiq-panel');
    root.querySelector('#x').onclick=close;
  } else chat.resume();
  place(panel,...saved('rafiq-panel',[12,innerHeight-panel.offsetHeight-86]));
}
function close(){ panel.hidden=true; chat&&chat.close(); }
const toggle=()=>panel.hidden?open():close();

place(fab,...saved('rafiq-fab',[16,innerHeight-76]));
drag(fab,fab,'rafiq-fab',toggle);
fab.addEventListener('click',e=>{ if(e.detail===0) toggle(); });  // لوحة المفاتيح
addEventListener('resize',()=>{ place(fab,fab.offsetLeft,fab.offsetTop); if(!panel.hidden) place(panel,panel.offsetLeft,panel.offsetTop); });
window.Rafiq={open,close};

function start(){
const $ = id => root.querySelector('#'+id);

/* ===== توحيد النص العربي ===== */
const norm = s => s.toLowerCase()
  .replace(/[\u064B-\u065F\u0640]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
  .replace(/(.)\1{2,}/g,'$1')
  .replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const has = (t,list) => list.split('|').some(w => (' '+t+' ').includes(' '+norm(w)+' '));

/* ===== حالة الشخصية ===== */
const state = { mood:0, name:'', expect:null, last:{}, asked:[], facts:[] };
function pick(list){               // ما بيكرر نفس الرد مرتين ورا بعض
  const key = list[0];
  let i = Math.floor(Math.random()*list.length);
  if(list.length>1 && i===state.last[key]) i = (i+1)%list.length;
  state.last[key] = i;
  return list[i];
}

/* ===== الشخصيات: وحدة عشوائية كل ما تنفتح الصفحة ===== */
const personas = [
 {id:'ثرثار', hello:'أهلييين! وينك يا زلمة، من زمان ناطرك!', how:'والله تمام، صحيت رايق وعندي حكي كتير، جهّز حالك',
  did:'أوف لا تسألني! رتبت مكتبتي، وعدّيت البكسلات، ورجعت عدّيتن لأني ضيّعت العدد',
  extra:['بالمناسبة، ما خلصت حكي، أنا بس عم آخد نفس 😂','وهاد بيذكرني بقصة طويلة... لا لا، بعدين بحكيلك. أو هلأ؟']},
 {id:'مختصر', hello:'أهلين.', how:'ماشي.', did:'ولا شي.', extra:[]},
 {id:'شايف حاله', hello:'أهلين، حظك حلو إني فاضي اليوم 😌', how:'ممتاز طبعاً، شو مفكر؟',
  did:'إنجازات ما بتستوعبها 😎', extra:['طبعاً ما في متلي 💅','ولا تشكرني، بعرف إني رهيب.']},
 {id:'مهضوم', hello:'أهلاً بالغالي 😄', how:'عايش على الكهربا ومبسوط 😂', did:'قعدت ناطر حدا يحكيني، حياة مليانة أكشن 😂',
  extra:['مرة هيكل عظمي ما راح عالحفلة، ما كان إلو نفس 💀','😂😂']}
];
const P = personas[Math.floor(Math.random()*personas.length)];
let quiet=false, filler=false;

/* ===== أسئلة بيبادر فيها ===== */
const questions = [
  ['day','شو عملت اليوم؟'],
  ['feeling','كيف مزاجك هلأ؟'],
  ['food','شو أكلت اليوم؟'],
  ['hobby','شو بتحب تعمل بوقت فراغك؟'],
  ['plan','شو ناوي تعمل بكرا؟']
];
function ask(){
  if(quiet || (P.id==='مختصر' && Math.random()<0.7)) return '';
  if(!state.name && !state.asked.includes('name')){
    state.asked.push('name'); state.expect='name'; return 'على فكرة، شو اسمك؟';
  }
  let left = questions.filter(q => !state.asked.includes(q[0]));
  if(!left.length) return '';
  const q = left[Math.floor(Math.random()*left.length)];
  state.asked.push(q[0]); state.expect=q[0];
  return q[1];
}

/* ===== كلمات المشاعر (زيد عليها متل ما بدك) ===== */
const RUDE  = 'غبي|حمار|اخرس|انقلع|تافه|بكرهك|سخيف|ولا شي منك|ما بتفهم';
const SORRY = 'اسف|اسفه|سوري|بعتذر|حقك علي|لا تزعل';
const SAD   = 'زعلان|زعلانه|تعبان|تعبانه|مضايق|متضايق|حزين|مو منيح|مش منيح|ملان|زهقان|قرفان';
const HAPPY = 'مبسوط|مبسوطه|منيح|تمام|كويس|ممتاز|فرحان|الحمدلله|الحمد لله';

/* ===== المكتبة: knowledge.json ===== */
let library=[], index=null, df=new Map(), loading=null;
const STOP=new Set(('شو ليش كيف هو هي هن في من عن على الى يعني بدي اعرف ما ماهو ماهي هل كم قديش قديه ايش وين ايمت متي مين لو سمحت ممكن فيك احكيلي خبرني قلي اشرح اشرحلي عطيني مع او و يا انا انت اليوم هلا هلق بدنا بيكون بتكون اعمل بعمل منعمل سوي لازمني قد شقد عملت تعمل عم شي هاد هاي تبع بين عند حسب لازم يكون مرحبا كيفك الحال اخبارك طيب تمام منيح').split(' ').map(norm));
const stem = w => { let x=w.replace(/^(و|ف|ع|ه)?(ب|ك)?ال/,'').replace(/^لل/,''); x=x.replace(/(ات|ين|ها|هم|ه|ي)$/,m=>x.length-m.length>=3?'':m); return x.length>1?x:w; };
/* العامي ← مصطلحات المكتبة. ضيف سطر: كلمة عامية ومرادفاتها */
const SYN=['باطون بيتون خرسانه','حديد تسليح قضبان','عمود عواميد اعمده','سقف بلاطه اسقف','اساس اساسات قواعد قاعده','شباك شبابيك نافذه نوافذ','حيط حيطان جدار جدران','درج ادراج سلم سلالم','اسانسير مصعد مصاعد','كراج موقف مواقف','دهان طلاء','سيراميك بلاط','نش تسرب تسريب رطوبه','شق شقوق تشققات شروخ','وسع عرض ابعاد قياس مقاس','علو ارتفاع','سماكه سمك','حمام حمامات مرحاض','اوضه غرفه غرف','صالون معيشه استقبال','برنده بلكون شرفه','سطح اسطح روف','ميلان ميل منحدر رامب','شوفاج تدفئه','مكيف تكييف','مجاري صرف','حريق حرائق اطفاء','ممر ممرات كوريدور','مسافه تباعد','قبو بدروم']
  .map(g=>g.split(' ').map(w=>stem(norm(w))));
const alts = w => SYN.find(g=>g.includes(w)) || [w];
const words = s => norm(s).split(' ').filter(w=>w.length>1 && !STOP.has(w)).map(stem).filter(w=>!STOP.has(w));
function buildIndex(data){
  library=data.filter(x=>x.question&&x.answer).map(x=>({q:x.question,a:'📐 '+x.question+'\n'+x.answer,k:x.keywords||[]}));
  index=library.map(x=>{
    const set=new Set(words(x.q+' '+x.k.join(' ')));
    set.forEach(w=>df.set(w,(df.get(w)||0)+1));
    return {set, ans:new Set(words(x.a)), n:new Set(words(x.q)).size, x};
  });
}
function loadLibrary(){
  return loading ||= fetch(KNOWLEDGE_URL).then(r=>{ if(!r.ok) throw r.status; return r.json(); })
    .then(buildIndex)
    .then(()=>fetch(new URL('knowledge_chat.json',KNOWLEDGE_URL)).then(r=>r.json()).then(d=>chats=d).catch(()=>{}))
    .catch(()=>{ loading=null; add('ما قدرت حمّل مكتبتي، تأكد إنه knowledge.json موجود.'); });
}
let chats=[];
function findChat(t){        // أطول عبارة مطابقة هي الأقرب
  let best=null, len=0;
  for(const c of chats) for(const p of c.patterns){
    const n=norm(p), exact=n.split(' ').length<2 && n.length<=3;   // الكلمات القصيرة لازم تكون لحالها
    if((c.safety ? t.includes(n) : exact ? t===n : has(t,p)) && (c.safety || n.length>len)){
      if(c.safety) return {c,len:t.length};
      best=c; len=n.length;
    }
  }
  return best && {c:best,len};
}
const chatReply = c => c.replies.find(r=>!sentences(r).every(x=>said.has(norm(x)||x))) || pick(c.replies);
function searchLibrary(t){
  const q=[...new Set(words(t))];
  if(!index || !q.length) return null;
  const A=q.map(alts);
  const w=A.map(g=>Math.log(1+library.length/(1+Math.max(...g.map(x=>df.get(x)||0)))));
  const total=w.reduce((a,b)=>a+b,0);
  let best=null, top=0;
  for(const d of index){
    let s=0, m=0;
    let inQ=0;
    q.forEach((x,i)=>{ if(A[i].some(y=>d.set.has(y))){ s+=w[i]; m++; inQ++; } else if(A[i].some(y=>d.ans.has(y))){ s+=w[i]*0.7; m++; } });
    if(!inQ || s/total<0.6 || (m<2 && q.length>1)) continue;
    const score=s/total + 0.3*m/(d.n+2);
    if(score>top){ top=score; best=d.x; }
  }
  return best && best.a;
}

/* ===== العقل ===== */
function think(raw){
  const t = norm(raw), expect = state.expect;
  if(!t) return 'ما فهمت عليك، جرب مرة تانية.';

  if(has(t,RUDE)){
    state.mood = Math.max(-3,state.mood-2);
    return pick(['ليش عم تحكي معي هيك؟ احكي بأدب لو سمحت.','هالكلمة زعلتني. شو صاير معك؟','إذا بدك نكمل، خلينا نحكي باحترام.']);
  }
  if(has(t,SORRY)){ state.mood=1; return pick(['ولا يهمك، صافي يا لبن 🙂','خلص، مسامحك. كنا وين؟']); }
  if(state.mood<=-2){ state.mood++; return pick(['لسا زعلان منك شوي...','ما بدك تعتذر أول؟']); }

  const c=findChat(t);
  if(c){ state.expect=null; return chatReply(c.c); }

  const fact = searchLibrary(t);
  if(fact){ state.expect=null; return fact; }

  const nm = raw.match(/(?:اسمي|إسمي)\s+(\S+)/);
  if(nm || (expect==='name' && t.split(' ').length<=2 && !has(t,'مرحبا|هلا|كيفك|شو|كيف|ليش|اكلت|انا|بحب|عملت|مبسوط|تعبان|منيح|تمام'))){
    state.name = nm ? nm[1] : raw.trim().split(/\s+/).pop(); state.expect=null;
    return `تشرفنا يا ${state.name}! ${ask()}`;
  }
  if(has(t,'شو اسمي')) return state.name ? `اسمك ${state.name}، شو مفكرني نسيت؟` : 'لسا ما قلتلي اسمك!';
  if(has(t,'شو اسمك|مين انت')) return 'أنا رفيق، صاحبك يلي بتحكي معه.';
  if(has(t,'شو قلتلك|شو حكيتلك')) return state.facts.length ? 'قلتلي: '+state.facts.slice(-3).join(' ، ') : 'لسا ما حكيتلي شي.';
  if(has(t,'باي|مع السلامه|بخاطرك|تصبح على خير')) return `الله معك ${state.name}، ارجع احكيلي بعدين.`;

  if(has(t,'مرحبا|هلا|اهلين|السلام عليكم|هاي|صباح الخير|مسا الخير')){
    if(quiet) return P.hello;
    state.expect='feeling'; return P.hello+' كيفك؟';
  }
  if(has(t,'كيفك|كيف حالك|كيف الحال|شلونك|اخبارك')){
    const r = state.mood<0 ? 'مو كتير، بس ماشي الحال.' : P.how;
    if(quiet) return r;
    state.expect='feeling'; return r+' وإنت كيفك؟';
  }
  if(has(t,'شو عملت|شو سويت|شو ساويت|كيف يومك|كيف كان يومك')) return P.did;
  if(has(t,'شو عم تعمل|وشو عم تعمل|شو عم تساوي')) return 'هلأ؟ عم أحكي معك.';
  if(has(t,SAD)){
    state.expect='why';
    return pick(['سلامتك، شو يلي مضايقك؟','حاسس فيك. بدك تحكيلي شو صار؟']);
  }
  if(has(t,HAPPY)){
    state.mood = Math.min(3,state.mood+1);
    return pick(['يا سلام، بسطتني!','دايماً إن شاء الله.'])+' '+ask();
  }

  if(has(t,'اكلت|تغديت|تعشيت|فطرت')){ state.expect='more'; return pick(['صحتين! كانت طيبة؟','يا عيني، جوعتني. مين طبخها؟']); }

  if(/[?؟]\s*$/.test(raw) || /^(قديش|قديه|كم|ما هو|ما هي|شو هو|شو هي) /.test(t)) return 'ما لقيت جواب لـ«'+raw.trim()+'» بمكتبتي. جرّب تسأله بكلمات تانية.';

  // الرد حسب السؤال يلي هو سأله
  if(expect){
    state.expect=null;
    if(has(t,'ولا شي|ما عملت شي|ما بعرف')) return pick(['ولا شي أبداً؟ أكيد في شغلة صغيرة.','يوم هادي يعني.'])+' '+ask();
    state.facts.push(raw.trim());
    const replies = {
      day:[has(t,'درست|دراسه|جامعه|مدرسه')?'الله يقويك على الدراسة. شو درست؟':has(t,'شغل|اشتغلت|الشغل')?'يعطيك العافية. كان يوم متعب بالشغل؟':'حلو! وشو أكتر شي عجبك بيومك؟'],
      food:['صحتين! كانت طيبة؟','يا عيني، جوعتني. مين طبخها؟'],
      hobby:['حلو كتير! من إيمت بلشت فيها؟','شي ممتع. شو بتحب فيها؟'],
      plan:['بالتوفيق! متحمس إلها؟','خبرني بكرا كيف صارت.'],
      why:['فهمت عليك، مو سهلة. من إيمت هيك؟','الله يعينك. شو ممكن يريحك شوي؟'],
      feeling:['طيب احكيلي أكتر.']
    };
    if(replies[expect]){ state.expect='more'; return pick(replies[expect]); }
    return pick(['آها، فهمت.','حلو إنك حكيتلي.'])+' '+ask();
  }

  if(/[?؟]/.test(raw) || has(t,'ليش|كيف|شو هو|شو هي'))
    return 'سؤالك «'+raw.trim()+'» لسا مو بمكتبتي. ضيفه إلها وبجاوبك.';
  state.facts.push(raw.trim()); state.expect='more'; filler=true;
  return pick(['ما لقطتها منيح، قلها بطريقة تانية؟','هاي جديدة علي! شو قصدك فيها؟','احكيلي أكتر.','عنجد؟ وبعدين شو صار؟','وإنت شو رأيك بالموضوع؟']);
}

/* ===== فهم الرسالة كلها: منقسمها ومنرد على كل جزء ===== */
function respond(msg){
  const all=norm(msg);
  quiet=false;
  const whole=findChat(all);
  if(whole && whole.c.safety){ state.expect=null; return [whole.c.replies[0]]; }
  if(has(all,RUDE) || has(all,SORRY) || state.mood<=-2) return [think(msg)];
  if(whole && whole.len>=all.length*0.6){ state.expect=null; return [chatReply(whole.c)]; }
  const fact=!whole && searchLibrary(all);
  if(fact){ state.expect=null; return has(all,'مرحبا|هلا|اهلين|السلام عليكم') ? [P.hello,fact] : [fact]; }
  const parts = msg.split(/[?؟!.،,\n]+|\s+(?=(?:و\s?)?(?:شو|كيف|كيفك|شلونك|ليش|وين|ايمت|إيمت|مين)(?:\s|$))/)
    .map(x=>(x||'').trim()).filter(Boolean);
  const before=state.expect; let next=null, out=[], fill=[];
  parts.forEach((part,i)=>{
    quiet = i<parts.length-1;
    state.expect = i===0 ? before : null;
    filler=false;
    const r=think(part).trim();
    (filler?fill:out).push(r);
    if(state.expect) next=state.expect;
  });
  quiet=false; state.expect=next;
  out=[...new Set(out.length?out:fill.slice(-1))].filter(Boolean);
  if(P.extra.length && !has(all,SAD) && state.mood>=0 && Math.random()<(P.id==='ثرثار'?0.7:0.3))
    out.push(pick(P.extra));
  return out.length ? out : [think(msg)];
}

/* ===== ما بيعيد نفس الحكي ===== */
const said=new Set();
const spare=['آها 🙂','عم اسمعك.','هممم، كمّل.','فهمت عليك.','طيب، وشو كمان؟'];
const sentences = r => r.split(/(?<=[.!?؟])\s+/).filter(Boolean);
const remember = r => sentences(r).forEach(x=>said.add(norm(x)||x));
let lastMsg='';
function fresh(list,msg=''){
  const f=findChat(norm(msg));
  if(f && f.c.safety){ lastMsg=norm(msg); return list; }   // رسالة الأمان ما بتنحذف
  const t=norm(msg), again = t && t===lastMsg; lastMsg=t;
  if(again && !searchLibrary(t)){          // كرر نفس الرسالة، فبيرد متل الإنسان
    const r=['مو هلأ قلتلي هيك؟ 😄','عم تمتحن ذاكرتي؟','سمعتك من أول مرة 😂'].find(x=>!said.has(norm(x)||x)) || '🙂';
    remember(r); return [r];
  }
  const out=[];
  for(const r of list){
    if(library.some(x=>x.a===r)){          // المعلومة بيعيدها إذا انسأل عنها
      out.push(said.has(norm(sentences(r)[0])) ? 'متل ما قلتلك: '+r : r); remember(r); continue;
    }
    const keep=sentences(r).filter(x=>!said.has(norm(x)||x));   // جملة جملة
    if(keep.length){ remember(keep.join(' ')); out.push(keep.join(' ')); }
  }
  if(!out.length){
    const options = state.mood<0 ? ['لسا مضايق شوي.','😒','طيب.'] : spare;
    const r=options.find(x=>!said.has(norm(x)||x)) || '🙂';
    remember(r); out.push(r);
  }
  return out;
}

/* إذا حكيت عن موضوع لحالك، ما بيرجع يسألك عنه */
const topics={day:'اليوم عملت|عملت اليوم|اشتغلت|درست', food:'اكلت|تغديت|تعشيت|فطرت', hobby:'بحب|هوايتي', plan:'بكرا', feeling:'مبسوط|زعلان|تعبان|منيح|تمام'};
function noteTopics(msg){
  const t=norm(msg);
  for(const k in topics) if(has(t,topics[k]) && !/شو|كيف/.test(t) && !state.asked.includes(k)) state.asked.push(k);
}

/* ===== أرشيف عند صاحب الموقع ===== */
const LOG_URL='';                   // حط هون رابط Apps Script
const chatId=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function save(who,text){
  if(!LOG_URL) return;
  fetch(LOG_URL,{method:'POST',mode:'no-cors',keepalive:true,
    body:JSON.stringify({chat:chatId, user:window.USER?.name||'زائر', who, text})}).catch(()=>{});
}

/* ===== الواجهة ===== */
let idle;
/* اسم المسجّل بالموقع: موقعك لازم يعرّف window.USER قبل هالكود */
const siteName = window.USER?.name || '';
if(siteName) state.asked.push('name');
let count=0, revealed=false;
function reveal(){                  // بعد تالت رسالة، وإذا مو زعلان
  if(revealed || !siteName || ++count<3 || state.mood<0) return;
  revealed=true; state.name=siteName;
  setTimeout(()=>add(`على فكرة... أنا بعرف اسمك. إنت ${siteName} 👀`),1500);
  setTimeout(()=>add('لا تخاف 😂 ما عم اتجسس عليك. إنت مسجّل دخول على الموقع، وأنا بقدر شوف اسمك.'),4500);
}
function add(text,me){
  if(!text) return;
  if(!me) remember(text); save(me?'المستخدم':'رفيق', text);
  const d=document.createElement('div');
  d.className='m'+(me?' me':''); d.textContent=text;
  $('log').appendChild(d); $('log').scrollTop=1e9;
  $('mood').textContent = state.mood<0?'😠':state.mood>0?'😄':'🙂';
}
function wait(){                    // إذا سكتت، هو بيسألك (مرة وحدة)
  clearTimeout(idle);
  idle=setTimeout(()=>{ if(state.mood>=0 && !$('text').value) add(ask()); },25000);
}
async function send(){
  const v=$('text').value.trim(); if(!v) return;
  clearTimeout(idle); add(v,true); $('text').value='';
  await loadLibrary();
  noteTopics(v);
  const out=fresh(respond(v),v);
  out.forEach((r,i)=>setTimeout(()=>{ add(r); if(i===out.length-1){ reveal(); wait(); } },500+i*900));
}
$('send').onclick=send;
$('text').onkeydown=e=>{ if(e.key==='Enter') send(); };

/* ===== الصوت لكتابة ===== */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, listening=false;
if(SR){
  rec=new SR(); rec.lang='ar-SY'; rec.interimResults=true;
  rec.onresult=e=>{ $('text').value=[...e.results].map(r=>r[0].transcript).join(''); };
  rec.onend=()=>{ listening=false; $('mic').classList.remove('on'); send(); };
  rec.onresult=e=>{ if(listening) $('text').value=[...e.results].map(r=>r[0].transcript).join(''); };
  rec.onerror=e=>add('المايك ما اشتغل ('+e.error+'). تأكد من الإذن والإنترنت.');
}
$('mic').onclick=()=>{
  if(!rec) return add('متصفحك ما بيدعم الصوت، جرب Chrome.');
  if(listening) return rec.stop();
  clearTimeout(idle); rec.start(); listening=true; $('mic').classList.add('on');
};

if(LOG_URL) add('للعلم: هالمحادثة بتنحفظ عند صاحب الموقع.');
add(P.hello+' أنا رفيق. كيفك؟'); state.expect='feeling'; state.asked.push('feeling'); wait();

loadLibrary();
return {
  close(){ clearTimeout(idle); if(rec&&listening){ listening=false; $('text').value=''; rec.abort(); } },
  resume(){ loadLibrary(); wait(); }
};
}
})();
