/* ATLAS: زر عائم صغير + طبقة صوتية فقط (كرة جسيمات وموجات ضوئية شفافة). ضيفه بأي صفحة: <script src="rafiq.js" defer></script> */
(()=>{
if(window.ATLAS||window.Rafiq) return;
const me=document.currentScript;
/* ATLAS: مكتبة مقسمة + شخصية + صوت، وAPI احتياطي مقيد فقط للأسئلة الغائبة تماماً عن المكتبة (10/مستخدم/يوم).
   جواب API الناجح يُحفظ تلقائياً كمعرفة متعلمة قابلة للبحث فوراً، بلا مراجعة إدارة، مع فلاتر خصوصية/سلامة أساسية.
   تحميل كسول حسب الموضوع: التحية والمحادثة بلا تحميل، والسؤال يحمّل قسمه فقط.
   إعدادات اختيارية على وسم السكربت:
   افتراضياً يقرأ الأقسام من Worker (GitHub Release): /library/<section>.json
   للمعاينة المحلية مرّر مسارات محلية:
   data-manifest="library/manifest.json"  data-knowledge="knowledge.json"
   data-general-knowledge="knowledge-general.json"  data-library-base="library/" */
const rel = (val, def) => new URL(val||def, val?document.baseURI:me.src).href;
const KNOWLEDGE_URL = rel(me.dataset.knowledge, '../knowledge.json');
const GENERAL_KNOWLEDGE_URL = rel(me.dataset.generalKnowledge, 'https://syria-tiles.visionhamido.workers.dev/library/knowledge-general.json');
const MANIFEST_URL = rel(me.dataset.manifest, 'https://syria-tiles.visionhamido.workers.dev/library/manifest.json');
const LIBRARY_BASE = rel(me.dataset.libraryBase, 'https://syria-tiles.visionhamido.workers.dev/library/');

/*__PURE_START__*/
/* منطق نقي قابل للاختبار الآلي: بصمات، تنويع الإجابة، ومتحكم المايك. */
const rafiqNorm = s => String(s||'').toLowerCase()
  .replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
  .replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const rafiqFp = s => { const t=rafiqNorm(s); let h=5381;
  for(let i=0;i<t.length;i++) h=((h<<5)+h+t.charCodeAt(i))>>>0;
  return h.toString(36)+':'+t.length; };
function rafiqEntryBody(entry){
  const a=String((entry&&entry.a)||''), lines=a.split('\n');
  return (lines.length>1?lines.slice(1).join('\n'):a).trim();
}
function rafiqSentences(text){
  return String(text||'').split(/(?<=[.!?؟])\s+|\n+/)
    .map(x=>x.replace(/^[📐•\-\d.)\s]+/,'').trim()).filter(x=>x.length>2);
}
/* زوايا مختلفة من نفس المدخل، مولّدة من بنية الجواب نفسه بلا حقائق جديدة */
function rafiqVariants(entry){
  const q=String((entry&&entry.q)||'').trim(), body=rafiqEntryBody(entry), s=rafiqSentences(body);
  if(!s.length) return [];
  const first=s[0], example=s.find(x=>/مثال|مثلاً|مثلا|على سبيل/.test(x))||first;
  const out=[
    `متل ما قلتلك قبل، وبزاوية تانية — مثال/تطبيق: ${example}${q?`\n(عن: ${q})`:''}`,
    `متل ما قلتلك قبل، بس مرتبة نقطة نقطة:\n${s.slice(0,6).map((x,i)=>`${i+1}. ${x}`).join('\n')}`,
    `بزاوية تانية، هيدا تلخيصها: ${s.slice(0,2).join(' ')}`,
    `وإذا بدك تميّز النقاط الأساسية عن بعضها:\n${s.slice(0,5).map(x=>'• '+x).join('\n')}`,
    `آخر زاوية من نفس المعلومة: ${s[s.length-1]}${s.length>1?`\nوالأساس يلي بلشنا منه: ${first}`:''}`
  ];
  return [...new Set(out.filter(x=>x && rafiqNorm(x)!==rafiqNorm(entry.a)))];
}
/* اختيار جواب بلا تكرار: مدخل قريب جديد أولاً، وإلا زاوية جديدة من نفس المدخل */
function rafiqPickAnswer(results, seenEntries, seenAnswers){
  if(!results || !results.length) return null;
  const freshEntry = results.find(r=>!seenEntries.has(rafiqFp(r.q||r.a)));
  if(freshEntry) return { entry:freshEntry, variant:false,
    text:(results[0]!==freshEntry ? 'وزاوية تانية قريبة من مكتبتي:\n' : '') + freshEntry.a };
  const entry=results[0], variants=rafiqVariants(entry);
  const v = variants.find(x=>!seenAnswers.has(rafiqFp(x)))
         || (variants.length ? variants[seenAnswers.size % variants.length] : entry.a);
  return { entry, text:v, variant:true };
}
const RAFIQ_MIC_ERRORS = {
  'not-allowed':'المايك ممنوع. اسمح بالمايك من إعدادات المتصفح (أيقونة القفل جنب الرابط ← إعدادات الموقع ← الميكروفون ← سماح)، وجرّب Chrome أو Edge على رابط HTTPS.',
  'service-not-allowed':'خدمة الصوت ممنوعة هون. جرّب Chrome أو Edge على رابط HTTPS، واسمح بالمايك من إعدادات المتصفح.',
  'no-speech':'ما سمعت كلام. قرّب من المايك واحكي بصوت واضح، وبعدين جرّب مرة تانية.',
  'audio-capture':'ما لقيت مايك شغال. تأكد إنو الميكروفون موصول ومختار بإعدادات الجهاز.',
  'network':'خدمة التعرف على الصوت ما ردّت (مشكلة شبكة). تأكد من الإنترنت وجرّب مرة تانية بـ Chrome أو Edge.',
  'language-not-supported':'العربي مو مدعوم بصوت هالمتصفح. جرّب Chrome أو Edge.',
  'aborted':'وقف الاستماع. جرّب مرة تانية إذا بدك تحكي.',
  'unsupported':'متصفحك ما بيدعم الإدخال الصوتي. جرّب Chrome أو Edge على رابط HTTPS، واسمح بالمايك من إعدادات المتصفح.',
  'start-failed':'ما قدر يبلّش المايك. جرّب مرة تانية، وإذا ضل هيك افتح الموقع بـ Chrome أو Edge على HTTPS واسمح بالمايك.',
  'unknown':'المايك ما اشتغل. جرّب Chrome أو Edge على HTTPS وتأكد من إذن الميكروفون.'
};
/* متحكم مايك: بدء/إيقاف، نتائج مؤقتة ونهائية، إعادة ar-SA مرة وحدة، مهلة سكوت.
   الإرسال فقط بنص غير فارغ وبلا خطأ؛ الإيقاف اليدوي الفارغ ما بيبعت شي. */
function createMicController(opts){
  opts=opts||{};
  const Recognition=opts.Recognition||null;
  const onText=opts.onText||(()=>{}), onState=opts.onState||(()=>{});
  const onSubmit=opts.onSubmit||(()=>{}), onError=opts.onError||(()=>{});
  const stopSpeech=opts.stopSpeech||(()=>{});
  const setT=opts.setTimeout||setTimeout, clearT=opts.clearTimeout||clearTimeout;
  const timeoutMs=opts.timeoutMs||12000;
  let rec=null, listening=false, stopping=false, manualStop=false;
  let hadError=false, timedOut=false, lang='ar-SY', retried=false;
  let finalText='', interimText='', timer=null, gen=0;
  const combined=()=>(finalText+' '+interimText).replace(/\s+/g,' ').trim();
  function armTimer(){
    clearT(timer);
    timer=setT(()=>{ if(!listening||stopping) return; timedOut=true;
      try{ rec&&rec.stop(); }catch(e){} }, timeoutMs);
  }
  function fail(code){ hadError=true; onError(RAFIQ_MIC_ERRORS[code]||RAFIQ_MIC_ERRORS.unknown, code); }
  function launch(){
    const myGen=++gen;
    rec=new Recognition();
    rec.lang=lang; rec.interimResults=true; rec.continuous=true; rec.maxAlternatives=1;
    rec.onresult=e=>{
      if(myGen!==gen) return;
      let interim='';
      for(let i=(e.resultIndex||0); i<e.results.length; i++){
        const r=e.results[i], txt=(r[0]&&r[0].transcript)||'';
        if(r.isFinal) finalText=(finalText+' '+txt).trim(); else interim+=txt;
      }
      interimText=interim.trim();
      onText(combined(), {final:finalText, interim:interimText});
      armTimer();                       // كل كلام بيجدّد مهلة السكوت
    };
    rec.onerror=e=>{
      if(myGen!==gen) return;
      const code=(e&&e.error)||'unknown';
      if((code==='language-not-supported'||code==='network') && lang==='ar-SY' && !retried){
        retried=true; lang='ar-SA'; gen++;            // تجاهل أحداث المحاولة القديمة
        try{ rec.abort&&rec.abort(); }catch(err){}
        launch(); return;
      }
      if(code==='aborted' && (manualStop||stopping)) return;
      fail(code);
    };
    rec.onend=()=>{
      if(myGen!==gen) return;
      clearT(timer);
      const text=combined(), wasError=hadError, wasManual=manualStop, wasTimeout=timedOut;
      listening=false; stopping=false; manualStop=false; timedOut=false; hadError=false; interimText='';
      onState('idle','');
      if(!wasError && text) onSubmit(text);
      else if(!wasError && wasTimeout) onError('ما سمعت كلام خلال شوي، فسكّرت المايك. اضغط المايك واحكي دغري.','no-speech-timeout');
      else if(!wasError && wasManual && !text) onState('idle','ما في كلام، فما بعتت شي. اضغط المايك إذا بدك تحكي.');
    };
    try{ rec.start(); }
    catch(err){ listening=false; stopping=false; fail('start-failed'); onState('idle',''); return false; }
    listening=true; stopping=false;
    onState('listening','عم اسمعك… احكي');
    armTimer();
    return true;
  }
  function start(){
    if(listening||stopping) return false;              // منع البدء المزدوج
    if(!Recognition){ onError(RAFIQ_MIC_ERRORS.unsupported,'unsupported'); return false; }
    stopSpeech();                                       // سكّت نطق رفيق قبل الاستماع
    lang='ar-SY'; retried=false; finalText=''; interimText='';
    manualStop=false; hadError=false; timedOut=false;
    return launch();
  }
  function stop(){
    if(!listening||stopping) return false;
    manualStop=true; stopping=true;
    onState('stopping','عم وقّف المايك…');
    try{ rec.stop(); }catch(e){}
    return true;
  }
  function abort(){
    gen++; clearT(timer);
    listening=false; stopping=false; manualStop=false; hadError=false; timedOut=false;
    finalText=''; interimText='';
    try{ rec&&rec.abort&&rec.abort(); }catch(e){}
    onState('idle','');
  }
  return { start, stop, abort, isListening:()=>listening,
           supported:!!Recognition, getLang:()=>lang };
}
/* API احتياطي: قرار صارم وحد يومي وكاش، بلا أي مفتاح بالمتصفح. */
const ATLAS_API_DAILY_LIMIT=10;
function atlasApiDayKey(d){
  const x=d||new Date(), pad=n=>String(n).padStart(2,'0');
  return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate());
}
function atlasApiShouldUse(o){
  return !!(o&&o.question&&!o.conversational&&!o.blocked&&!o.safety&&!o.hasLibraryAnswer&&o.apiEnabled);
}
function atlasApiUsageState(raw,today){
  let count=0;
  try{ const v=typeof raw==='string'?JSON.parse(raw):raw;
    if(v&&v.date===today&&Number.isFinite(Number(v.count))) count=Math.max(0,Math.min(ATLAS_API_DAILY_LIMIT,Math.floor(Number(v.count))));
  }catch(e){}
  return {date:today,count,remaining:ATLAS_API_DAILY_LIMIT-count};
}
const atlasApiCacheKey=q=>rafiqNorm(q);

/* معرفة ATLAS المتعلمة تلقائياً من API: بصمة ثابتة وفلاتر حماية بلا هوية مستخدم. */
function atlasLearnedFingerprint(question){
  const t=rafiqNorm(question); let h1=5381,h2=2166136261;
  for(let i=0;i<t.length;i++){ const c=t.charCodeAt(i); h1=((h1<<5)+h1+c)>>>0; h2^=c; h2=Math.imul(h2,16777619)>>>0; }
  return 'q_'+h1.toString(36)+'_'+h2.toString(36)+'_'+t.length;
}
function atlasLearnedShouldSave(question,answer){
  const q=String(question||'').replace(/\s+/g,' ').trim(), a=String(answer||'').replace(/\s+/g,' ').trim();
  if(q.length<3||q.length>500||a.length<10||a.length>700) return false;
  const both=(q+' '+a).toLowerCase(), norm=rafiqNorm(both);
  if(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(both)) return false;
  if(/(?:\+?\d[\s().-]*){7,}\d/.test(both)) return false;
  if(/https?:\/\/|www\./i.test(both)) return false;
  const sensitive=['كلمه السر','كلمة السر','رقم هاتفي','رقمي','عنواني','عنوان بيتي','اسمي الكامل','حسابي البنكي','رقم حسابي','بطاقتي','رقم البطاقه','رقم البطاقة','هويتي','جواز سفري','موقع بيتي','كود التحقق','رمز التحقق','password','iban','credit card'];
  if(sensitive.some(x=>norm.includes(rafiqNorm(x))||both.includes(x))) return false;
  const unsafe=['صنع قنبله','صنع قنبلة','صناعة متفجرات','صنع متفجرات','طريقة الانتحار','كيف انتحر','كيف أنتحر','اختراق حساب','سرقه حساب','سرقة حساب','تصنيع مخدرات','صنع مخدرات','قتل شخص','اغتيال'];
  if(unsafe.some(x=>norm.includes(rafiqNorm(x)))) return false;
  return true;
}
function atlasLearnedKeywords(question){
  const stop=new Set(['شو','كيف','ليش','ما','ماذا','هل','من','في','على','الى','إلى','عن','هو','هي','هذا','هذه','مع','او','أو','ثم','بعد','قبل','عند','لدى','بين','غير','كل','اي','أي']);
  return [...new Set(rafiqNorm(question).split(' ').filter(w=>w.length>=3&&!stop.has(w)))].slice(0,8);
}
function atlasLearnedExportEntry(data){
  const d=data||{}, fp=String(d.fingerprint||atlasLearnedFingerprint(d.question||''));
  let h=0; for(let i=0;i<fp.length;i++) h=(Math.imul(h,31)+fp.charCodeAt(i))>>>0;
  return {id:2000000000+(h%900000000),category:String(d.category||'معرفة متعلمة من ATLAS'),
    question:String(d.question||''),answer:String(d.answer||''),
    keywords:Array.isArray(d.keywords)?d.keywords.map(String).slice(0,8):atlasLearnedKeywords(d.question||'')};
}
/*__PURE_END__*/

let userInteracted=false;
function setOrbState(state,msg,isErr){
  try{
    panel.dataset.state=state;
    const st=root.querySelector('#status');
    if(st && msg!==undefined){ st.textContent=msg; st.classList.toggle('err',!!isErr); }
  }catch(e){}
}
const host=document.createElement('div');
document.body.appendChild(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box;font-family:"Segoe UI",Tahoma,Arial,sans-serif}
#fabWrap,#restoreFab,#panel{position:fixed;z-index:2147483647;direction:rtl}
#fabWrap{width:62px;height:62px}
#fabWrap[hidden],#restoreFab[hidden]{display:none!important}
#fab{position:relative;width:62px;height:62px;padding:0;border-radius:50%;border:1px solid rgba(186,230,253,.75);
 background:radial-gradient(circle at 34% 28%,rgba(240,249,255,.95),rgba(125,211,252,.9) 24%,rgba(14,165,233,.88) 52%,rgba(7,89,133,.94) 78%,rgba(8,47,94,.97));
 color:#fff;cursor:grab;touch-action:none;overflow:visible;
 box-shadow:0 10px 30px rgba(2,132,199,.55),0 0 26px rgba(56,189,248,.55),inset 0 0 22px rgba(224,242,254,.65),inset -10px -12px 24px rgba(2,20,50,.55);transition:transform .15s,box-shadow .15s}
#fab:before{content:"";position:absolute;inset:5px;border-radius:50%;opacity:.85;background:
 radial-gradient(circle at 24% 30%,#fff 0 1.6px,transparent 2.4px),radial-gradient(circle at 68% 22%,#fff 0 1.3px,transparent 2px),
 radial-gradient(circle at 78% 58%,#bae6fd 0 1.7px,transparent 2.5px),radial-gradient(circle at 38% 72%,#fff 0 1.2px,transparent 2px),
 radial-gradient(circle at 55% 45%,#f5c542 0 1.4px,transparent 2.2px),radial-gradient(circle at 18% 62%,#e0f2fe 0 1.1px,transparent 1.8px),
 conic-gradient(from 20deg,transparent,rgba(186,230,253,.35),transparent 30%,rgba(245,197,66,.28) 48%,transparent 62%,rgba(56,189,248,.35),transparent);
 animation:atlasSpin 16s linear infinite}
#fab:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(245,197,66,.55);border-top-color:rgba(255,255,255,.9);border-bottom-color:rgba(56,189,248,.25);animation:atlasSpinR 11s linear infinite;pointer-events:none}
#fab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 34px rgba(2,132,199,.65),0 0 36px rgba(56,189,248,.7),inset 0 0 24px rgba(224,242,254,.75)}
#fab:active{cursor:grabbing}
#hideFab{position:absolute;top:-7px;left:-7px;z-index:2;width:24px;height:24px;padding:0;border-radius:50%;border:1px solid rgba(254,202,202,.85);background:rgba(127,29,29,.94);color:#fff;font-size:14px;font-weight:900;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45)}
#hideFab:hover{background:#dc2626}
#restoreFab{left:0;bottom:96px;width:30px;height:54px;padding:0;border:1px solid rgba(186,230,253,.7);border-left:none;border-radius:0 16px 16px 0;background:linear-gradient(135deg,rgba(15,41,100,.96),rgba(2,132,199,.94));color:#e0f2fe;font-size:17px;cursor:pointer;box-shadow:0 8px 24px rgba(2,132,199,.5)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#fab:focus-visible,#hideFab:focus-visible,#restoreFab:focus-visible,#panel button:focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}
.mini-orb{position:relative;width:30px;height:30px;flex:none;border-radius:58% 42% 55% 45%/48% 56% 44% 52%;
 background:radial-gradient(circle at 34% 30%,#e0f2fe,#38bdf8 38%,#0369a1 72%,#082f5e);
 box-shadow:0 0 14px rgba(56,189,248,.9),inset 0 0 10px rgba(224,242,254,.8);animation:atlasBreathe 2.6s ease-in-out infinite}
.mini-orb:before{content:"";position:absolute;left:22%;top:16%;width:42%;height:34%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.85),transparent 70%)}
.mini-orb:after{content:"";position:absolute;inset:-7px;border-radius:46% 54% 58% 42%/54% 46% 52% 48%;border:1px solid rgba(245,197,66,.55);animation:atlasBreathe 4.2s ease-in-out infinite}
.fab-dot{width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 9px #4ade80;flex:none}
#panel{width:min(430px,96vw);height:min(560px,86vh);display:flex;flex-direction:column;color:#eaf4ff;overflow:hidden;border-radius:28px;
 background:radial-gradient(120% 90% at 50% 0%,#123a7d 0%,#081a3d 46%,#040d22 100%);
 border:1px solid rgba(125,211,252,.5);box-shadow:0 22px 60px rgba(0,0,0,.65),0 0 38px rgba(2,132,199,.4)}
#panel[hidden]{display:none}
#head{display:flex;align-items:center;gap:6px;padding:12px 16px;cursor:move;touch-action:none;user-select:none}
#head b{flex:1;font-size:17px;letter-spacing:.34em;color:#e0f2fe;text-shadow:0 0 14px rgba(56,189,248,.8)}
.hbtn{background:rgba(255,255,255,.08);border:1px solid rgba(125,211,252,.4);color:#fff;border-radius:11px;padding:4px 10px;font-size:15px;cursor:pointer;line-height:1.4}
.hbtn:hover{background:rgba(255,255,255,.2)}
#stage{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:8px 18px 22px;background:
 linear-gradient(rgba(125,211,252,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(125,211,252,.05) 1px,transparent 1px);background-size:34px 34px}
#orb{position:relative;width:min(300px,76vw);aspect-ratio:1;border:none;background:none;cursor:pointer;border-radius:50%;--lvl:0;padding:0}
#blob{width:100%;height:100%;display:block;filter:drop-shadow(0 18px 44px rgba(2,132,199,.45))}
#orb .core{position:absolute;inset:27%;border-radius:50%;
 background:radial-gradient(circle at 34% 28%,#f0f9ff 0%,#7dd3fc 26%,#0ea5e9 52%,#075985 78%,#082f5e 100%);
 box-shadow:0 0 46px rgba(56,189,248,.85),0 0 110px rgba(2,132,199,.5),inset 0 0 34px rgba(224,242,254,.75),inset -18px -22px 44px rgba(2,20,50,.75);
 animation:atlasBreathe 3.2s ease-in-out infinite;transform:scale(calc(1 + var(--lvl)*.13))}
#orb .core:before{content:"";position:absolute;inset:12%;border-radius:50%;opacity:.55;
 background:conic-gradient(from 20deg,transparent,#bae6fd55,transparent 32%,#f5c54244 48%,transparent 62%,#38bdf866,transparent);animation:atlasSpin 14s linear infinite}
#orb .wave{position:absolute;left:30%;right:30%;top:50%;height:3px;border-radius:99px;transform:translateY(-50%);
 background:linear-gradient(90deg,transparent,#fff,#f5c542,#fff,transparent);box-shadow:0 0 12px #7dd3fc;opacity:.9}
.ring{position:absolute;border-radius:50%;pointer-events:none}
.r1{inset:19%;border:1px solid rgba(186,230,253,.65);border-top-color:#f5c542;border-bottom-color:rgba(56,189,248,.25);animation:atlasSpin 9s linear infinite}
.r2{inset:11%;border:1.5px dashed rgba(125,211,252,.55);animation:atlasSpinR 16s linear infinite}
.r3{inset:4%;border:2px solid transparent;border-top-color:rgba(56,189,248,.9);border-right-color:rgba(245,197,66,.65);border-bottom-color:rgba(125,211,252,.25);animation:atlasSpin 22s linear infinite}
.r4{inset:0;border:1px solid rgba(125,211,252,.28);background:repeating-conic-gradient(from 0deg,rgba(186,230,253,.5) 0deg 1deg,transparent 1deg 9deg);
 -webkit-mask:radial-gradient(circle,transparent 63%,#000 64%,#000 66%,transparent 67%);mask:radial-gradient(circle,transparent 63%,#000 64%,#000 66%,transparent 67%);animation:atlasSpinR 34s linear infinite}
.r5{inset:15%;border:1px solid transparent;border-left-color:rgba(245,197,66,.8);border-right-color:rgba(224,242,254,.55);animation:atlasSpinR 6.5s linear infinite}
#orb .dot{position:absolute;width:7px;height:7px;border-radius:50%;background:#f5c542;box-shadow:0 0 12px #f5c542,0 0 26px rgba(245,197,66,.6)}
#panel[data-state="listening"] #orb .core{box-shadow:0 0 58px rgba(248,113,113,.8),0 0 120px rgba(239,68,68,.45),inset 0 0 34px rgba(254,226,226,.8)}
#panel[data-state="thinking"] .r1,#panel[data-state="thinking"] .r3{animation-duration:2.4s}
#panel[data-state="speaking"] #orb .core{animation:atlasTalk .55s ease-in-out infinite}
#panel[data-state="speaking"] #orb .wave{animation:atlasWave .55s ease-in-out infinite}
#status{min-height:30px;text-align:center;font-size:17px;color:#bae6fd;text-shadow:0 0 12px rgba(56,189,248,.6)}
#status.err{color:#fecaca;font-size:14.5px;line-height:1.7}
@keyframes atlasSpin{to{transform:rotate(360deg)}}
@keyframes atlasSpinR{to{transform:rotate(-360deg)}}
@keyframes atlasBreathe{0%,100%{filter:brightness(1);border-radius:58% 42% 55% 45%/48% 56% 44% 52%}33%{border-radius:44% 56% 48% 52%/56% 44% 58% 42%}66%{filter:brightness(1.16);border-radius:52% 48% 60% 40%/42% 58% 46% 54%}}
@keyframes atlasTalk{0%,100%{filter:brightness(1.05)}50%{filter:brightness(1.3)}}
@keyframes atlasWave{0%,100%{transform:translateY(-50%) scaleY(1)}50%{transform:translateY(-50%) scaleY(3.2)}}
@media(max-width:600px){#fabWrap,#fab{width:56px;height:56px}}
@media(prefers-reduced-motion:reduce){#orb *,#fab *{animation-duration:0.01s!important;animation-iteration-count:1!important}}
</style>
<div id="fabWrap"><button id="fab" aria-label="افتح ATLAS" title="ATLAS"><span class="sr-only">ATLAS</span></button><button id="hideFab" aria-label="إخفاء زر ATLAS" title="إخفاء ATLAS">×</button></div>
<button id="restoreFab" aria-label="إظهار زر ATLAS" title="إظهار ATLAS" hidden>›</button>
<section id="panel" hidden data-state="idle"></section>`;
const fabWrap=root.querySelector('#fabWrap'), fab=root.querySelector('#fab'), hideFab=root.querySelector('#hideFab'), restoreFab=root.querySelector('#restoreFab'), panel=root.querySelector('#panel');
let chat=null;

const place=(el,x,y)=>{
  el.style.left=Math.max(0,Math.min(x,innerWidth-el.offsetWidth))+'px';
  el.style.top=Math.max(0,Math.min(y,innerHeight-el.offsetHeight))+'px';
};
function drag(handle,el,key,onTap){
  let s=null;
  handle.addEventListener('pointerdown',e=>{
    const _btn=e.target.closest&&e.target.closest('button'); if(_btn && _btn!==handle) return;
    s={x:e.clientX,y:e.clientY,l:el.offsetLeft,t:el.offsetTop,moved:false};
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{
    if(!s) return;
    const dx=e.clientX-s.x, dy=e.clientY-s.y;
    if(Math.hypot(dx,dy)>8) s.moved=true;   // عتبة سحب واضحة: الضغطة ما بتتحول سحب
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

const fabDefault=()=> innerWidth<=600
  ? [12, innerHeight-72-(fabWrap.offsetHeight||62)]
  : [16, innerHeight-74-(fabWrap.offsetHeight||62)];   // أسفل اليسار متل هوية الموقع
const panelDefault=()=>[
  Math.max(8,Math.min(fabWrap.offsetLeft,innerWidth-panel.offsetWidth-8)),
  Math.max(8,fabWrap.offsetTop-panel.offsetHeight-12)];
function open(){
  userInteracted=true;
  panel.hidden=false;
  if(!chat){
    panel.innerHTML=`<div id="head"><b>ATLAS</b><button id="resetPos" class="hbtn" aria-label="إعادة موضع الزر" title="إعادة موضع الزر لمكانه">⌂</button><button id="voice" class="hbtn" aria-label="تشغيل أو كتم الصوت" title="الصوت">🔊</button><button id="x" class="hbtn" aria-label="سكّر">✕</button></div>
    <div id="stage"><button id="orb" aria-label="اضغط وتكلّم مع ATLAS"><canvas id="blob" width="560" height="560" aria-hidden="true"></canvas></button>
    <div id="status" role="status" aria-live="polite">اضغط الشكل وتكلّم</div></div>`;
    chat=start();
    drag(root.querySelector('#head'),panel,'rafiq-panel');
    root.querySelector('#x').onclick=close;
  } else chat.resume();
  place(panel,...saved('rafiq-panel',panelDefault()));
}
function close(){ panel.hidden=true; chat&&chat.close(); }
const toggle=()=>panel.hidden?open():close();

/* إظهار/إخفاء: تفضيل المستخدم محلي، وإعداد الإدارة العام من Firestore site_settings/atlas.
   الافتراضي ظاهر؛ غياب الإعداد أو فشل القراءة لا يكسر الزر. إخفاء الإدارة يلغي زر الاسترجاع أيضاً. */
let atlasAdminEnabled=true, atlasApiEnabled=true, atlasUserHidden=false;
try{ atlasAdminEnabled=localStorage.getItem('hx_atlas_admin_enabled')!=='false'; }catch(e){}
try{ atlasApiEnabled=localStorage.getItem('hx_atlas_api_enabled')!=='false'; }catch(e){}
try{ atlasUserHidden=localStorage.getItem('hx_atlas_user_hidden')==='true'; }catch(e){}
function applyAtlasVisibility(){
  const visible=atlasAdminEnabled&&!atlasUserHidden;
  fabWrap.hidden=!visible;
  restoreFab.hidden=!(atlasAdminEnabled&&atlasUserHidden);
  if(!visible&&!panel.hidden) close();
}
function setAtlasAdminEnabled(enabled){
  atlasAdminEnabled=!!enabled;
  try{ localStorage.setItem('hx_atlas_admin_enabled',String(atlasAdminEnabled)); }catch(e){}
  applyAtlasVisibility();
  return atlasAdminEnabled;
}
function setAtlasApiEnabled(enabled){
  atlasApiEnabled=!!enabled;
  try{ localStorage.setItem('hx_atlas_api_enabled',String(atlasApiEnabled)); }catch(e){}
  return atlasApiEnabled;
}
const ATLAS_AI_CHAT_URL=me.dataset.aiChatUrl||'https://syria-tiles.visionhamido.workers.dev/ai-chat';
const ATLAS_API_USAGE_KEY='hx_atlas_api_usage_v1';
const ATLAS_API_CACHE_KEY='hx_atlas_api_cache_v1';
function atlasApiUsage(){
  let raw=null; try{ raw=localStorage.getItem(ATLAS_API_USAGE_KEY); }catch(e){}
  return atlasApiUsageState(raw,atlasApiDayKey());
}
function atlasApiConsumeQuota(){
  const u=atlasApiUsage();
  if(u.remaining<=0) return false;
  try{ localStorage.setItem(ATLAS_API_USAGE_KEY,JSON.stringify({date:u.date,count:u.count+1})); }catch(e){}
  return true;
}
function atlasApiCacheGet(question){
  try{
    const all=JSON.parse(localStorage.getItem(ATLAS_API_CACHE_KEY))||{};
    const hit=all[atlasApiCacheKey(question)];
    if(hit&&hit.text&&Date.now()-Number(hit.at||0)<30*864e5) return String(hit.text);
  }catch(e){}
  return '';
}
function atlasApiCachePut(question,text){
  try{
    const all=JSON.parse(localStorage.getItem(ATLAS_API_CACHE_KEY))||{};
    all[atlasApiCacheKey(question)]={text:String(text),at:Date.now()};
    const keys=Object.keys(all).sort((a,b)=>Number(all[a].at||0)-Number(all[b].at||0));
    while(keys.length>100) delete all[keys.shift()];
    localStorage.setItem(ATLAS_API_CACHE_KEY,JSON.stringify(all));
  }catch(e){}
}

const ATLAS_LEARNED_COLLECTION='atlas_learned_knowledge';
const atlasLearnedMemory=new Map();
function atlasLearnedSavedLocally(fp){
  try{ const all=JSON.parse(localStorage.getItem('hx_atlas_learned_saved_v1'))||[]; return all.includes(fp); }catch(e){ return false; }
}
function atlasLearnedMarkSaved(fp){
  try{ const all=JSON.parse(localStorage.getItem('hx_atlas_learned_saved_v1'))||[];
    if(!all.includes(fp)) all.push(fp);
    localStorage.setItem('hx_atlas_learned_saved_v1',JSON.stringify(all.slice(-300)));
  }catch(e){}
}
async function atlasLearnedLookup(question){
  const fp=atlasLearnedFingerprint(question), qn=rafiqNorm(question);
  if(atlasLearnedMemory.has(fp)) return atlasLearnedMemory.get(fp);
  if(!window.db||!window.fb||!window.fb.doc||!window.fb.getDoc) return '';
  try{
    const snap=await window.fb.getDoc(window.fb.doc(window.db,ATLAS_LEARNED_COLLECTION,fp));
    if(!snap.exists()) return '';
    const d=snap.data()||{};
    if(d.status!=='approved'||d.questionNorm!==qn||!String(d.answer||'').trim()) return '';
    const text=String(d.answer).replace(/\s+/g,' ').trim().slice(0,700);
    atlasLearnedMemory.set(fp,text); atlasLearnedMarkSaved(fp);
    return text;
  }catch(e){ return ''; }
}
async function atlasLearnedSave(question,answer){
  const q=String(question||'').replace(/\s+/g,' ').trim(), a=String(answer||'').replace(/\s+/g,' ').trim();
  if(!atlasLearnedShouldSave(q,a)) return {ok:false,reason:'filtered'};
  const fp=atlasLearnedFingerprint(q), qn=rafiqNorm(q);
  if(atlasLearnedSavedLocally(fp)) return {ok:true,reason:'already-local',fingerprint:fp};
  if(!window.db||!window.fb||!window.fb.doc||!window.fb.serverTimestamp) return {ok:false,reason:'firebase-unavailable'};
  const ref=window.fb.doc(window.db,ATLAS_LEARNED_COLLECTION,fp);
  const data={question:q,answer:a,questionNorm:qn,fingerprint:fp,status:'approved',source:'atlas-api',
    category:'معرفة متعلمة من ATLAS',keywords:atlasLearnedKeywords(q),
    createdAt:window.fb.serverTimestamp(),updatedAt:window.fb.serverTimestamp()};
  try{
    if(window.fb.runTransaction){
      const result=await window.fb.runTransaction(window.db,async tx=>{
        const snap=await tx.get(ref);
        if(snap.exists()){
          const old=snap.data()||{};
          return old.questionNorm===qn?'exists':'collision';
        }
        tx.set(ref,data); return 'created';
      });
      if(result==='collision') return {ok:false,reason:'collision',fingerprint:fp};
    }else if(window.fb.getDoc&&window.fb.setDoc){
      const snap=await window.fb.getDoc(ref);
      if(snap.exists()){
        const old=snap.data()||{};
        if(old.questionNorm!==qn) return {ok:false,reason:'collision',fingerprint:fp};
      }else await window.fb.setDoc(ref,data);
    }else return {ok:false,reason:'firebase-unavailable'};
    atlasLearnedMemory.set(fp,a); atlasLearnedMarkSaved(fp);
    return {ok:true,reason:'saved',fingerprint:fp};
  }catch(e){ return {ok:false,reason:'error',error:e&&e.message,fingerprint:fp}; }
}
async function atlasApiAnswer(question){
  if(!atlasApiEnabled) return {ok:false,reason:'disabled'};
  const cached=atlasApiCacheGet(question);
  if(cached){ atlasLearnedSave(question,cached).catch(()=>{}); return {ok:true,text:cached,cached:true}; }
  if(!atlasApiConsumeQuota()) return {ok:false,reason:'limit'};
  try{
    const ctl=new AbortController(); const timer=setTimeout(()=>ctl.abort(),20000);
    let resp;
    try{
      resp=await fetch(ATLAS_AI_CHAT_URL,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({source:'atlas',prompt:String(question).trim().slice(0,500),history:[],
          systemInstruction:'أنت ATLAS، مساعد صوتي عربي. أجب بجملتين أو ثلاث كحد أقصى، بلغة بسيطة مناسبة للنطق، بلا عناوين أو نقاط أو Markdown. إذا لم تكن متأكداً قل ذلك بوضوح، ولا تخترع أرقاماً أو أكواداً ملزمة.'}),
        signal:ctl.signal});
    } finally { clearTimeout(timer); }
    const data=await resp.json().catch(()=>({}));
    if(!resp.ok||!String(data.reply||'').trim()) throw new Error(data.error||('HTTP '+resp.status));
    const text=String(data.reply).replace(/\s+/g,' ').trim().slice(0,700);
    atlasApiCachePut(question,text);
    atlasLearnedSave(question,text).catch(()=>{}); // تعلّم تلقائي فوري؛ فشل الحفظ لا يكسر الجواب
    return {ok:true,text,cached:false};
  }catch(e){ return {ok:false,reason:'error',error:e&&e.message}; }
}
function setAtlasUserHidden(hidden){
  atlasUserHidden=!!hidden;
  try{ localStorage.setItem('hx_atlas_user_hidden',String(atlasUserHidden)); }catch(e){}
  applyAtlasVisibility();
}
async function syncAtlasAdminSetting(){
  if(!window.db||!window.fb||!window.fb.doc||!window.fb.getDoc) return false;
  try{
    const snap=await window.fb.getDoc(window.fb.doc(window.db,'site_settings','atlas'));
    if(snap.exists()){ const d=snap.data()||{}; if(typeof d.enabled==='boolean') setAtlasAdminEnabled(d.enabled); if(typeof d.apiEnabled==='boolean') setAtlasApiEnabled(d.apiEnabled); }
    return true;
  }catch(e){ return false; }
}
place(fabWrap,...saved('rafiq-fab',fabDefault()));
drag(fab,fabWrap,'rafiq-fab',toggle);
fab.addEventListener('click',e=>{ if(e.detail===0) toggle(); });  // لوحة المفاتيح
hideFab.addEventListener('pointerdown',e=>e.stopPropagation());
hideFab.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); setAtlasUserHidden(true); });
restoreFab.addEventListener('click',()=>setAtlasUserHidden(false));
applyAtlasVisibility();
syncAtlasAdminSetting();
addEventListener('hamedo-firebase-ready',syncAtlasAdminSetting,{once:true});
let _atlasSyncTries=0;
const _atlasSyncTimer=setInterval(()=>{ _atlasSyncTries++; syncAtlasAdminSetting().then(ok=>{ if(ok||_atlasSyncTries>=16) clearInterval(_atlasSyncTimer); }); },500);
addEventListener('resize',()=>{ place(fabWrap,fabWrap.offsetLeft,fabWrap.offsetTop); if(!panel.hidden) place(panel,panel.offsetLeft,panel.offsetTop); });
window.ATLAS=window.Rafiq={open,close,hide:()=>setAtlasUserHidden(true),show:()=>setAtlasUserHidden(false),
  setAdminEnabled:setAtlasAdminEnabled,isAdminEnabled:()=>atlasAdminEnabled,setApiEnabled:setAtlasApiEnabled,isApiEnabled:()=>atlasApiEnabled,apiRemaining:()=>atlasApiUsage().remaining,isUserHidden:()=>atlasUserHidden,
  loadedSections:()=>[],route:()=>[],_test:{createMicController,rafiqPickAnswer,rafiqVariants,rafiqFp,atlasApiShouldUse,atlasApiUsageState,atlasApiDayKey,atlasApiCacheKey,atlasApiAnswer,atlasApiUsage,atlasLearnedFingerprint,atlasLearnedShouldSave,atlasLearnedKeywords,atlasLearnedExportEntry,atlasLearnedLookup,atlasLearnedSave}}; // تُستبدل بعد بدء المحادثة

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
/* ذاكرة عدم التكرار: بصمات المداخل/الإجابات/أسئلة المتابعة، بالجلسة وبـ localStorage (حد 200) */
const HIST_KEY='rafiq-history-v1', HIST_CAP=200;
const hist=(()=>{ try{ const h=JSON.parse(localStorage.getItem(HIST_KEY))||{};
  return {entries:new Set(h.entries||[]),answers:new Set(h.answers||[]),followups:new Set(h.followups||[])};
 }catch(e){ return {entries:new Set(),answers:new Set(),followups:new Set()}; } })();
function histSave(){ try{ localStorage.setItem(HIST_KEY,JSON.stringify({
  entries:[...hist.entries].slice(-HIST_CAP),answers:[...hist.answers].slice(-HIST_CAP),
  followups:[...hist.followups].slice(-HIST_CAP)})); }catch(e){} }
function histAdd(kind,text){ if(!text) return; const set=hist[kind], f=rafiqFp(text);
  set.delete(f); set.add(f);
  while(set.size>HIST_CAP) set.delete(set.values().next().value);
  histSave(); }
const histHas=(kind,text)=>hist[kind].has(rafiqFp(text));
const protectedAnswers=new Set();   // إجابات مكتبة/زوايا ما بتنقصّ بفلتر التكرار
function pick(list){               // بيختار رد ما قاله قبل إن أمكن، ولا بيكرر ورا بعض
  const key = list[0];
  let pool = list.filter(x=>!histHas('answers',x));
  if(!pool.length) pool = list;
  let i = Math.floor(Math.random()*pool.length);
  if(pool.length>1 && pool[i]===state.last[key]) i = (i+1)%pool.length;
  state.last[key] = pool[i];
  histAdd('answers',pool[i]);
  return pool[i];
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
  if(!state.name && !state.asked.includes('name') && !histHas('followups','على فكرة، شو اسمك؟')){
    state.asked.push('name'); state.expect='name';
    histAdd('followups','على فكرة، شو اسمك؟'); return 'على فكرة، شو اسمك؟';
  }
  let left = questions.filter(q => !state.asked.includes(q[0]) && !histHas('followups',q[1]));
  if(!left.length) return '';                 // ما بيعيد نفس سؤال المتابعة
  const q = left[Math.floor(Math.random()*left.length)];
  state.asked.push(q[0]); state.expect=q[0];
  histAdd('followups',q[1]);
  return q[1];
}

/* ===== كلمات المشاعر (زيد عليها متل ما بدك) ===== */
const RUDE  = 'غبي|حمار|اخرس|انقلع|تافه|بكرهك|سخيف|ولا شي منك|ما بتفهم';
const SORRY = 'اسف|اسفه|سوري|بعتذر|حقك علي|لا تزعل';
const SAD   = 'زعلان|زعلانه|تعبان|تعبانه|مضايق|متضايق|حزين|مو منيح|مش منيح|ملان|زهقان|قرفان';
const HAPPY = 'مبسوط|مبسوطه|منيح|تمام|كويس|ممتاز|فرحان|الحمدلله|الحمد لله';

/* ===== المكتبة المقسمة: تحميل كسول حسب الموضوع ===== */
/* خريطة توجيه صغيرة مضمّنة: كلمات عربية وعامية لكل قسم.
   manifest.json يوثّق الأقسام وأحجامها، لكن التوجيه يعمل حتى لو تأخر تحميله. */
const ROUTES = [
 ['structural-systems','نظام إنشائي هيكل إنشائي حمولات أحمال قص عزم التواء انبعاج جدران قص إطار مقاوم بلاطة مسطحة بلاطة هوردي أساس لبشة خوازيق تربة تأسيس ترخيم تشقق إنشائي مسار حمولة مقاومة زلازل رياح'],
 ['building-services-mep','خدمات مباني MEP كهرباء مبنى لوحة كهرباء قاطع تأريض سباكة صحية صرف صحي تغذية مياه خزان مضخة تكييف مركزي تهوية ميكانيكية دكت إطفاء حريق رشاشات كاشف دخان مصعد سلالم كهربائية مولد'],
 ['site-surveying','مساحة رفع موقع توتال ستيشن ميزان قامة منسوب روبير توقيع محاور حدود أرض كروكي مساحي إحداثيات GPS مساحي كنترول شبكة مساحية انحراف قياس زوايا مسافات ميلان أرض'],
 ['syria-cities-places','مدن سوريا بلدات سوريا معالم سوريا دمشق القديمة حلب القديمة حمص حماة اللاذقية طرطوس إدلب درعا السويداء دير الزور الرقة الحسكة تدمر بصرى الشام معلولا صيدنايا كسب مصياف سلمية منبج عفرين'],
 ['syria-nature-geography','طبيعة سوريا جغرافيا سوريا نهر الفرات نهر العاصي بردى الخابور جبل قاسيون جبال الساحل جبل الشيخ حرمون سهل الغاب سهل حوران البادية السورية الساحل السوري مناخ سوريا غابات سوريا'],
 ['syrian-home-life','حياة سورية بيت عربي أرض ديار ليوان مشربية مونة سورية مكدوس لبنة شنكليش كشك صابون غار سوق سوري ضيافة شامية أكلات بيتية سورية حلويات شامية قهوة عربية متة'],
 ['sustainable-building','مستدام استدامة تبريد سلبي تظليل تقليل حرارة راحة حرارية غلاف مبنى عمارة مستدامة بناء مستدام كفاءة طاقة عزل حراري توجيه شمسي تهوية طبيعية إضاءة طبيعية مياه رمادية حصاد مطر مواد معاد تدويرها بصمة كربون دورة حياة مبنى أخضر طاقة شمسية مبنى'],
 ['urban-planning','تخطيط عمراني تخطيط مدن استعمالات أراضي كثافة سكانية نقل عام مشاة دراجات فراغ عام ساحة عامة حديقة مدينة تجديد عمراني عشوائيات بنية تحتية مدينة ذكية إسكان اجتماعي'],
 ['architecture-history-styles','تاريخ عمارة طرز معمارية عمارة إسلامية عمارة عثمانية عمارة أموية قوطي رومانسكي نهضة باروك روكوكو كلاسيكية جديدة حداثة بروتاليزم ما بعد حداثة عمارة معاصرة حفاظ تراث'],
 ['student-university-life','حياة جامعية طالب جامعة مذاكرة امتحان محاضرة تنظيم وقت طالب سكن جامعي مشروع تخرج دافعية دراسة تسويف نوم طالب مصروف طالب علاقات جامعة اختيار اختصاص'],
 ['portfolio-career-architecture','بورتفوليو معماري ملف أعمال معماري سيرة ذاتية معماري مقابلة عمل معماري عمل حر عمارة فريلانس عمارة تسعير تصميم عقد تصميم عميل معماري عرض مشروع معماري حضور مهني'],
 ['home-repairs-safety','صيانة منزلية تصليح بيت عطل كهرباء تسريب مياه حنفية تنقط سيفون باب يعلق شباك عالق دهان حائط رطوبة عفن مكيف ما يبرد سخان مياه قاطع كهرباء يفصل فني صيانة'],
 ['architecture','أبعاد قياسات عمارة معماري هندسة هندسي مبنى مباني بناء تصميم درج سلم سلالم عمود أعمدة جسر بلاطة سقف أساس أساسات خرسانة باطون حديد تسليح واجهة واجهات مخطط مخططات غرفة غرف مطبخ حمام صالون نوم ممر باب أبواب شباك نافذة نوافذ عزل تهوية إضاءة صوتيات تراث إسلامي مشربية قبة مئذنة نويفرت كود إنشائي إنشائية زلازل ريفيت BIM أوتوكاد سكتش أب لاندسكيب حديقة موقع عمران مدينة تخطيط سكن شقة فيلا برج مسجد كنيسة قصر متحف مدرسة مستشفى مكتب فندق'],
 ['animals','حيوان حيوانات أسد نمر فيل زرافة حصان خيل كلب قط قطة بسة أرنب ذئب ثعلب دب قرد غزال جمل بقرة خروف ماعز دجاجة بطة حمامة نسر صقر بومة سمك سمكة قرش حوت دولفين أخطبوط نحلة نحل فراشة نملة عنكبوت ثعبان أفعى سلحفاة ضفدع بطريق كنغر باندا كوالا وحيد القرن فرس النهر تمساح خفاش فأر سنجاب قندس طائر طيور زواحف ثدييات برمائيات حشرات'],
 ['plants-nature','نبات نباتات شجرة أشجار وردة ورد زهرة أزهار عشب غابة غابات صحراء جبل جبال نهر أنهار بحر بحيرة شلال وادي سهل هضبة بركان زلزال تربة بذرة بذور ورق أوراق جذر جذور ساق ثمرة فاكهة خضار قمح زيتون نخلة صنوبر بلوط ياسمين نعناع ريحان صبار طبيعة محمية'],
 ['geography','جغرافيا دولة دول بلد بلدان عاصمة عواصم مدينة مدن قارة قارات سوريا دمشق حلب لبنان بيروت الأردن عمان فلسطين القدس مصر القاهرة العراق بغداد السعودية الرياض تركيا إسطنبول فرنسا باريس ألمانيا برلين إيطاليا روما إسبانيا مدريد بريطانيا لندن أمريكا واشنطن الصين بكين اليابان طوكيو روسيا موسكو الهند البرازيل أستراليا أفريقيا أوروبا آسيا محيط خليج جزيرة جزر مضيق قناة حدود خريطة خرائط سكان مساحة'],
 ['history','تاريخ تاريخي حضارة حضارات قديم قديمة فرعون فراعنة مصر القديمة روما روماني يونان إغريق بيزنطة عثماني عثمانية أموي عباسي أندلس صليبي مملوكي فينيقي آشوري بابلي سومري حرب معركة ثورة إمبراطورية مملكة ملك سلطان خليفة استقلال احتلال استعمار قرن عصور وسطى نهضة'],
 ['science','علم علوم فيزياء كيمياء أحياء بيولوجيا ذرة ذرات جزيء جزيئات عنصر عناصر جدول دوري طاقة حرارة ضوء صوت كهرباء مغناطيس جاذبية سرعة قوة ضغط كثافة كتلة وزن احتكاك موجة موجات تردد إشعاع حمض قاعدة تفاعل أكسجين هيدروجين كربون خلية خلايا جين جينات وراثة DNA بروتين بكتيريا فيروس تطور تجربة مختبر معادلة قانون نيوتن أينشتاين'],
 ['space','فضاء كوكب كواكب نجم نجوم قمر شمس مجرة مجرات كون ثقب أسود مريخ زهرة عطارد مشتري زحل أورانوس نبتون بلوتو أرض مدار مدارات تلسكوب صاروخ قمر صناعي رائد فضاء محطة فضائية مذنب كويكب شهاب نيزك خسوف كسوف درب التبانة ناسا'],
 ['technology','تقنية تكنولوجيا كمبيوتر حاسوب برمجة برنامج برامج تطبيق تطبيقات إنترنت شبكة موقع مواقع هاتف موبايل جوال ذكاء اصطناعي روبوت بيانات قاعدة بيانات سحابة أمن سيبراني اختراق كلمة سر فيروسات برمجيات نظام تشغيل ويندوز أندرويد آيفون معالج ذاكرة شاشة بطارية كاميرا طابعة واي فاي بلوتوث خوارزمية كود جافا بايثون'],
 ['health','صحة صحي جسم أجسام قلب دماغ معدة كبد كلى رئة عظم عظام عضلة عضلات جلد عين عيون أذن أسنان نوم تعب إرهاق صداع ألم مرض أمراض فيتامين فيتامينات غذاء صحي رياضة مشي ماء شرب وزن سمنة نحافة ضغط سكر كولسترول مناعة لقاح طبيب دكتور دواء علاج وقاية نظافة'],
 ['sports','رياضة رياضي كرة قدم سلة تنس سباحة جري ركض ماراثون ملاكمة مصارعة جودو كاراتيه أولمبياد بطولة كأس دوري فريق لاعب لاعبين مدرب ملعب هدف أهداف تمرين تمارين عضلات لياقة يوغا دراجة تسلق تزلج غوص'],
 ['culture-arts','ثقافة فن فنون رسم رسام لوحة لوحات موسيقى أغنية أغاني عود بيانو كمان أدب شعر شاعر قصيدة رواية قصة كتاب كتب كاتب مسرح سينما فيلم أفلام ممثل نحت خط عربي زخرفة تراث فلكلور رقص باليه أوبرا متحف معرض'],
 ['language','لغة عربية نحو صرف إعراب فعل فاعل مفعول مبتدأ خبر جملة جمل كلمة كلمات حرف حروف همزة تاء مربوطة ألف مقصورة ضمير ضمائر صفة حال تمييز استثناء منادى بلاغة تشبيه استعارة كناية مجاز مرادف ضد جمع مفرد مثنى مذكر مؤنث معجم قاموس لهجة عامية فصحى'],
 ['math','رياضيات حساب جمع طرح ضرب قسمة كسر كسور عدد أعداد نسبة تناسب معادلة معادلات جبر هندسة مثلث مربع مستطيل دائرة زاوية زوايا محيط مساحة حجم جذر أس لوغاريتم احتمال إحصاء متوسط وسيط منوال دالة تفاضل تكامل متجه مصفوفة برهان نظرية فيثاغورس'],
 ['business','أعمال مال أموال تجارة شركة شركات مشروع مشاريع تسويق مبيعات زبون زبائن عميل عملاء إدارة مدير موظف موظفين راتب رواتب استثمار أسهم بورصة بنك بنوك قرض قروض فائدة ربح أرباح خسارة ميزانية محاسبة ضرائب اقتصاد سوق أسواق سعر أسعار عرض طلب منافسة علامة تجارية ريادة'],
 ['cooking','طبخ أكل طعام وصفة وصفات مطبخ فرن مقلاة قدر طنجرة ملح سكر زيت زبدة دجاج لحم لحمة سمك رز أرز برغل خبز عجين عجينة كيك حلويات شوربة سلطة صوص بهارات قلي شوي سلق خبز تحمير تخمير'],
 ['transport','سيارة سيارات مركبة محرك عجلة عجلات فرامل بنزين ديزل كهربائية قطار قطارات سكة مترو باص حافلة طائرة طيران مطار سفينة قارب ميناء دراجة نارية موتوسيكل شاحنة طريق طرق جسر نفق إشارة مرور قيادة سواقة رخصة'],
 ['environment','بيئة بيئي مناخ طقس حرارة احتباس كربون انبعاثات تلوث هواء ماء تربة نفايات قمامة إعادة تدوير طاقة شمسية رياح متجددة غابات تصحر جفاف فيضان مطر ثلج عاصفة أوزون بلاستيك استدامة'],
 ['study-life','دراسة مذاكرة امتحان اختبار مدرسة جامعة طالب طلاب تعلم ذاكرة تركيز وقت تنظيم إنتاجية عادة عادات هدف أهداف تخطيط قراءة كتابة ملخص مراجعة حفظ فهم مهارة مهارات تواصل ثقة خوف قلق توتر نوم صباح روتين'],
 ['how-things-work','آلية مبدأ ثلاجة غسالة مكيف مروحة مصعد رافعة مضخة مولد محرك بخاري توربين ليزر رادار سونار GPS بوصلة ميزان ساعة بندول مرآة عدسة مجهر تلسكوب بطارية شاحن لمبة مصباح'],
 ['professions','مهنة مهن وظيفة وظائف شغل تخصص مهارات مهام أدوات راتب مستقبل مهني طبيب مهندس معلم محامي ممرض كهربائي سباك نجار طباخ سائق طيار صحفي مبرمج مصمم مزارع حرفة صنعة كارير توظيف'],
 ['inventions','اختراع اختراعات اكتشاف اكتشافات اخترع يعمل مبدأ تاريخ فائدة قبل الاختراع تطور جهاز آلة عجلة هاتف إنترنت كهرباء سيارة طائرة ثلاجة كاميرا بطارية لقاح بنسلين تلسكوب مجهر روبوت ليزر واي فاي'],
 ['names-meanings','اسم أسماء معنى دلع أصل صفات مولود طفل ولد بنت تسمية عربية أولاد بنات معاني الأسماء جديد اختيار حامل رضيع ذكر أنثى مناداة كنية لقب عائلة معجم لغة جذر اشتقاق'],
 ['proverbs-wisdom','مثل أمثال حكمة حكم عربي معنى متى يقال شعبية أقوال مأثورة عبرة درس حياة شامي مصري عربية شرح تطبيق تراث شعبي بلاغة إيجاز نصيحة موعظة تجربة أجيال فصاحة كناية مجاز'],
 ['riddles','لغز ألغاز سؤال ذكاء احزر حزورة فوازير مع الحل أطفال أنا الشيء تلميح جواب تفسير أسئلة تحدي ذهن لعبة حزر فزر صعب سهل تفكير منطق ملاحظة تركيز مسابقة'],
 ['cinema-music','سينما فيلم أفلام موسيقى أغنية أغاني لحن إيقاع مقام عود بيانو كمان طبلة إخراج تمثيل مونتاج سيناريو ممثل مخرج نوع كوميديا دراما رعب جاز روك طرب أوبرا أوركسترا غناء عزف آلة موسيقية'],
 ['books-authors','كتاب كتب رواية روايات شعر شاعر أديب أدباء قراءة قصة قصص مؤلف كاتب مكتبة أدب عربي عالمي نقد أدبي ترجمة نشر قصيدة مسرحية سيرة ذاتية مشهور ماذا أقرأ ناشر طبعة غلاف فهرس مقدمة مؤلفون شعراء'],
 ['human-body','جسم الإنسان صحة عضو أعضاء قلب دماغ رئة كبد كلية معدة عظام عضلات دم أعصاب جلد عين أذن هرمونات مناعة فيتامينات نوم ألم حمى صداع طبيب وقاية غذاء رياضة أعراض علاج'],
 ['food-nutrition','أكل غذاء تغذية فايدة فوائد مكونات وجبة متوازنة بروتين ألياف فيتامينات معادن كربوهيدرات دهون سكر ملح عدس حمص فول برغل شوفان خبز بطاطا خضار فواكه لحم دجاج سمك بيض لبن جبن زيت زيتون مكسرات تمر عسل ماء ترطيب فطور سناك ملصق غذائي حصة صحي دايت سعرات شبع هضم'],
 ['weather-seasons','طقس جو نشرة توقعات مطر شتا ثلج برد ضباب صقيع رياح هوا عاصفة برق رعد غيوم سحاب شمس حر موجة حر موجة برد رطوبة ضغط منخفض مرتفع جبهة غبار خماسين ربيع صيف خريف شتاء فصول مناخ قوس قزح فيضان سيول جفاف إعصار رادار حرارة محسوسة أشعة لباس مظلة'],
 ['seas-oceans','بحر محيط نهر بحيرة جبل قمة صحراء وادي هضبة سهل جزيرة خليج مضيق قناة دلتا مصب شلال بركان شعاب مرجانية مد جزر تيارات أمواج تسونامي جليديات واحة كثبان ساحل شاطئ ميناء غابات مطيرة سافانا تندرا مياه جوفية ينبوع متوسط أحمر نيل فرات دجلة أمازون ألب هيمالايا'],
 ['money-economy','مال فلوس مصاري عملة اقتصاد ادخار توفير ميزانية مصروف دخل راتب بنك حساب قرض دين فائدة بطاقة ائتمان تحويل سعر صرف دولار تضخم غلاء أسعار خصم عروض تقسيط مشروع أرباح تكاليف رأس مال سيولة تأمين تقاعد ذهب عملات رقمية احتيال نصب استثمار أسهم ضرائب فاتورة'],
 ['law-rights','قانون حقوق دستور عقد توقيع محكمة قاضي محامي نيابة دعوى أدلة حكم استئناف تنفيذ ملكية عقار إيجار عقد عامل إجازة فصل مستهلك استرجاع خصوصية زواج طلاق حضانة ميراث وصية وكالة توثيق رخصة قيادة مخالفة تأمين تعويض جريمة براءة متهم تحقيق محضر شكوى وساطة تحكيم'],
 ['parenting','تربية أطفال طفل رضيع بيبي رضاعة فطام نوم بكاء مغص تطعيم لقاح حبو مشي كلام لعب قصص روتين حدود مدح تأديب نوبة غضب عناد غيرة إخوة شاشات أمان منزل مقعد سيارة أسنان حمام روضة مدرسة واجبات تنمر صداقة خجل ثقة استقلالية مصروف مراهق حمى حساسية'],
 ['social-skills','علاقات صداقة إصغاء لغة جسد تعاطف ذكاء عاطفي اعتذار مسامحة حدود قول لا نقد خلاف نزاع تفاوض وساطة ثقة وعد أسرار نميمة مجاملة شكر تعارف محادثة اختلاف رأي غضب صبر كبار سن ضيافة زيارة مريض تعزية تهنئة جيران زملاء مدير فريق قيادة إقناع مساعدة تطوع وحدة خجل رسائل عائلة مشاعر'],
 ['travel-tourism','سفر سياحة رحلة تخطيط ميزانية جواز سفر فيزا تأشيرة طيران تذكرة فندق نزل شقة تأمين سفر حقيبة أمتعة مطار قطار مترو تاكسي خرائط عملة أمان وثائق أدوية آداب زيارة متاحف آثار أسواق طعام محلي شاطئ جبال مدينة قديمة مرشد تذاكر موسم هدايا مساومة إكرامية عائلة'],
['countries-cities','دولة بلد بلدان عاصمة عواصم مدينة مدن وين بتقع وين صايرة شو عاصمة خريطة عالم قارة سفر سياحة أوروبا آسيا أفريقيا أمريكا جزيرة حدود لغة البلد عملة مشهورة بإيش معالم حضارة شعب مناخ البلد بحر جبل نهر مطار حي قديم سوق متحف برج قلعة شاطئ ميناء جامعة مهرجان أكل البلد ثقافة تاريخ مدينة أحياء مواصلات قطار مترو'],
['famous-figures','شخصية مشهورة مشهور مين هو من هو عالم علماء مخترع فنان رسام كاتب شاعر قائد ملك ملكة فيلسوف طبيب مهندس موسيقي رياضي بطل سيرة حياته إنجازاته شو عمل ليش مشهور نوبل عبقري رائد مكتشف رحالة مفكر أديب مخرج ممثل مغني ناشط حقوق سلام فضاء رائد فضاء حضارة تاريخي عربي مسلم يوناني روماني نهضة'],
['home-daily','بيت منزل تنظيف نظافة ترتيب غسيل كي مطبخ حمام غبرة مكنسة مسح جلي صحون ثلاجة فرن غسالة نشافة مكيف مدفأة صوبة كهربا مي تسريب حنفية مجلى بلوعة رائحة رطوبة عفن حشرات نمل صرصور ذباب بعوض تخزين خزانة أدراج ملابس أحذية سرير فرشة مخدة بطانية سجاد ستائر نوافذ أبواب'],
['farming-garden','زراعة حديقة نبات شجرة أشجار خضار فواكه بندورة طماطم خيار فلفل باذنجان بطاطا بصل ثوم نعناع بقدونس خس ليمون زيتون عنب تين رمان ورد ياسمين تربة سماد ري سقي مي بذور شتلات تقليم تطعيم آفات حشرات دودة فطريات أصيص قوار بلكون سطح مشتل موسم ربيع خريف صقيع شمس'],
['english-learning','إنجليزي انكليزي لغة إنجليزية تعلم كلمات مفردات قواعد غرامر محادثة نطق ترجمة شو يعني كيف بقول جملة فعل زمن ماضي مضارع مستقبل حروف جر صفات أسئلة تعريف بالنفس سفر مطار فندق مطعم شغل مقابلة عمل دراسة امتحان قراءة كتابة استماع أفلام أغاني تطبيق ممارسة حفظ كلمات عبارات اصطلاحات عامية إنجليزية بريطاني أمريكي أحرف تهجئة قاموس'],
['architecture-student','طالب عمارة مشروع إظهار نقد تحكيم مخطط مسقط واجهة مقطع ماكيت رندر أوتوكاد ريفيت سكتش أب فكرة تصميمية كونسبت موقع برنامج وظيفي حركة كتلة فراغ إضاءة طبيعية تهوية مواد تفاصيل لوحة تقديم تسليم سهر مرسم أستاذ لجنة دراسة حالة مرجع نويفرت مقياس رسم خطوط تظليل منظور أكسونومتري دياجرام الفكرة التصميمية الكونسبت تحليل الموقع البرنامج الوظيفي مخطط الحركة الكتلة والفراغ التوجيه الشمسي التهوية الطبيعية'],
['drawing-design','رسم تصميم لوحة ألوان قلم رصاص فحم ألوان مائية أكريليك زيتي سكتش بورتريه منظر طبيعي طبيعة صامتة ظل ونور منظور تشريح وجوه أيدي خط شكل تكوين توازن تباين هارموني ألوان عجلة ألوان شعار هوية بصرية بوستر خط عربي زخرفة ديجيتال آرت تابلت رسم فوتوشوب إلستريتور كانفا طباعة ورق كانفس فرشاة تقنيات مبتدئ رسم أتعلم الرسم رسم الخطوط الواثقة رسم الأشكال الأساسية الظل والنور رسم الطبيعة الصامتة رسم المنظور بنقطة واحدة رسم المنظور بنقطتين'],
['cars-maintenance','سيارة عربية محرك موتور زيت فرامل بريك إطارات دواليب بطارية رادياتير حرارة السيارة بنزين ديزل قير غيارات كلتش مساعدات تعليق كهرباء سيارة لمبة تحذير صوت غريب اهتزاز دخان تسريب مكيف سيارة فحص صيانة دورية ميكانيكي ورشة قطع غيار سواقة قيادة رخصة حادث سلامة طريق حزام أمان بنشر كفر جنط مساحات أنوار مرايا قفل مفتاح فحص زيت المحرك تغيير زيت المحرك فحص ماء الرادياتير'],
['phones-internet','هاتف موبايل جوال آيفون أندرويد إنترنت واي فاي راوتر شبكة تغطية بطارية هاتف شاحن شاشة كاميرا هاتف صور تطبيقات واتساب فيسبوك يوتيوب حساب كلمة سر اختراق نصب احتيال رابط مشبوه تحديث ذاكرة مساحة تخزين نسخ احتياطي نقل بيانات شريحة خط باقة إنترنت سرعة نت بطء تعليق الهاتف حرارة الهاتف خصوصية إشعارات وضع الطيران بلوتوث خرائط ترجمة ذكاء اصطناعي دفع إلكتروني تسوق أونلاين بطارية الهاتف تفرغ بسرعة شحن الهاتف الصحيح'],
['science-experiments','تجربة علمية تجارب مختبر فيزياء كيمياء أحياء بركان صودا بالون مغناطيس كهرباء ساكنة ضوء صوت ماء هواء ضغط كثافة طفو غوص نبات ينمو بذرة قوس قزح ظل حرارة تجمد تبخر خلط ألوان حامض وقاعدة ملح سكر يذوب رمل تربة عدسة مرآة بوصلة بندول رافعة بكرة عجلة احتكاك جاذبية أطفال علم مشروع مدرسة لماذا يحدث بركان صودا الخبز والخل بالون ينتفخ بالغاز بيضة في الخل البيضة الطافية بالملح طبقات السوائل الملونة'],
['world-dishes','أكلة طبق أكلات مطبخ عالمي شو هي الأكلة من وين مكونات وصفة بلد أكل سوري أكل لبناني أكل مصري أكل إيطالي أكل ياباني بهارات رز لحم دجاج سمك خضار عجين شوربة سلطة مشوي مقلي طبخ بلدي الكبة الحلبية المحاشي الشامية المنسف الأردني المقلوبة المسخن الفلسطيني الفتة الشامية الشاكرية الملوخية الشامية الكشري المصري الفول المدمس الطعمية والفلافل المسقعة الشاورما الكباب الحلبي اللحم بعجين الصفيحة الشامية التبولة الفتوش الحمص بالطحينة المتبل بابا غنوج المجدرة الحراق إصبعه الشيش برك'],
['desserts-drinks','حلو حلويات كنافة بقلاوة مهلبية قهوة شاي عصير مشروب سكر عسل شوكولاتة كيك بوظة آيس كريم تمر مكسرات قطر شيرة ضيافة حلو عربي حلو غربي الكنافة النابلسية الكنافة الخشنة والناعمة البقلاوة المعمول الغريبة البرازق المهلبية الأرز بالحليب أم علي القطايف العوامة لقمة القاضي المشبك الزنود الست حلاوة الجبن المفروكة الهيطلية البوظة العربية التمرية والمدلوكة الشعيبيات الكلاج النمورة والبسبوسة الهريسة الحلوة الكنافة المبرومة الآسية والبلورية الراحة الحلقوم النوغا'],
['birds-world','طير طيور عصفور حمامة نسر صقر بومة بطريق ببغاء طاووس هدهد سنونو لقلق بط وز دجاج ريش منقار جناح عش بيض هجرة طيور تغريد طائر جارح الحمامة العصفور الدوري السنونو الهدهد الغراب البومة الصقر النسر العقاب الحدأة اللقلق مالك الحزين البط البري الإوز البجعة النورس البطريق النعامة الطاووس الببغاء الكناري الحسون البلبل الكروان'],
['sea-life','سمك سمكة بحر محيط قرش حوت دولفين أخطبوط سلطعون روبيان قنديل بحر نجم بحر شعاب مرجانية صيد شبكة سنارة غوص ماء مالح سردين تونة سلمون هامور قاروص بلطي سلحفاة بحرية السردين التونة السلمون الهامور القاروص الدنيس البلطي الشبوط الكارب السلور القرموط الأنقليس ثعبان السمك القد الحدوق والهلبوت الماكريل الأنشوجة الرنجة السمك المفلطح موسى فرس البحر سمك المهرج سمك الجراح الأزرق سمك الملاك سمك الببغاء سمك الأسد سمك الحجر'],
['chemical-elements','عنصر كيميائي جدول دوري رمز العنصر ذرة جزيء معدن غاز أكسجين هيدروجين كربون حديد ذهب فضة نحاس ألمنيوم كالسيوم صوديوم كلور كبريت فوسفور يورانيوم زئبق رصاص قصدير زنك الهيدروجين الأكسجين الكربون النيتروجين الكالسيوم الفوسفور الكبريت الكلور الصوديوم البوتاسيوم المغنيسيوم الحديد الزنك النحاس الألمنيوم السيليكون الذهب الفضة البلاتين التيتانيوم النيكل الكروم المنغنيز'],
['physics-concepts','فيزياء قوة طاقة سرعة تسارع جاذبية كتلة وزن ضغط حرارة ضوء صوت موجة كهرباء مغناطيس احتكاك زخم شغل قدرة كثافة طفو رافعة بندول ذرة إلكترون بروتون نيوترون نواة إشعاع نسبية كم ليزر عدسة مرآة انكسار انعكاس تيار جهد مقاومة السرعة التسارع القوة الكتلة والوزن الجاذبية الاحتكاك الزخم القصور الذاتي قوانين نيوتن للحركة'],
['world-landmarks','معلم برج قصر قلعة جسر معبد كنيسة جامع متحف تمثال سور هرم مدرج ناطحة سحاب أثر يونسكو سياحة عجائب الدنيا مبنى مشهور أيقونة مدينة أهرامات الجيزة أبو الهول معبد الكرنك وادي الملوك البتراء تدمر قلعة حلب الجامع الأموي بدمشق قصر العظم بدمشق سوق الحميدية قلعة صلاح الدين باللاذقية مدرج بصرى أوغاريت رأس شمرا إبلا تل مرديخ أفاميا معلولا وكنائسها الجامع الأقصى وقبة الصخرة كنيسة القيامة سور القدس وباب العامود الكعبة المشرفة والمسجد الحرام المسجد النبوي بالمدينة آيا صوفيا بإسطنبول قصر توبكابي الجامع الأزرق بإسطنبول برج غلطة تاج محل بالهند سور الصين العظيم المدينة المحرمة ببكين'],
['natural-wonders','جبل نهر بحيرة شلال صحراء وادي قمة بركان جزيرة خليج مضيق كهف غابة محيط بحر قارة طبيعة منظر رحلة تسلق واحة كثبان جليد قطب قمة إفرست جبال الهيمالايا جبال الألب جبال الأطلس جبال الأنديز جبال روكي جبال الأبلاش جبل كليمنجارو جبل فوجي جبل طارق جبل قاسيون بدمشق جبال لبنان الشرقية والغربية جبل الشيخ حرمون جبال طوروس بتركيا جبال زاغروس جبال القوقاز جبال الأورال جبال الألب اليابانية جبال دراكنزبرغ بجنوب أفريقيا هضبة التبت نهر النيل نهر الفرات نهر دجلة نهر الأمازون'],
['syrian-dialect','لهجة شامية سوري شامي شو يعني كلمات شامية عامية حكي مصطلحات أمثال شامية تحيات ضيافة سوق حارة بيت عربي أكل شامي عبارات دلع محبة مزح عتاب شو ليش وين إيمتى كيفك منيح كتير شوي هلق بعدين هيك هيك شي يعني إنو بدي بدك ما بدي عندي وعندك فيه وما فيه لسا خلص طيب تمام ماشي أهلين يا هلا نورت تفضل'],
['turkish-learning','تركي لغة تركية تعلم تركي كلمات تركية محادثة تركية إسطنبول سفر تركيا شو يعني بالتركي كيف بقول بالتركي تحيات تركية أرقام تركية طعام تركي تسوق تركيا Merhaba مرحبا Günaydın صباح الخير İyi akşamlar مساء الخير İyi geceler تصبح على خير Nasılsın كيف حالك İyiyim أنا بخير Teşekkür ederim شكرًا Rica ederim عفوًا Lütfen من فضلك Özür dilerim أعتذر Pardon عفوًا للفت انتباه Hoş geldiniz أهلًا وسهلًا Buyurun تفضل Görüşürüz إلى اللقاء Hoşça kal وداعًا Evet نعم و Hayır لا Tamam حسنًا اتفقنا Anladım فهمت و Anlamadım لم أفهم Yavaş yavaş ببطء Yardım eder misiniz هل تساعدني Benim adım اسمي Nerelisiniz من أين أنت Suriyeliyim أنا سوري Nerede أين و Ne zaman متى Ne kadar كم السعر Çok pahalı غالٍ جدًا İndirim خصم وتخفيض Hesap lütfen الحساب من فضلك Tuvalet nerede أين الحمام Su ماء و Çay شاي و Kahve قهوة Yemek طعام و Ekmek خبز Acıktım أنا جائع و Susadım عطشان Otel فندق و Oda غرفة Havaalanı مطار و Uçak طائرة Tren قطار و Otobüs حافلة و Metro مترو'],
['solar-home-energy','طاقة شمسية لوح شمسي بطارية انفرتر منظم شحن كهربا انقطاع كهربا مولدة ليثيوم جل أسيد شحن أمبير واط فولت سطح قاعدة حديد كابلات فيوز قاطع ثلاجة على طاقة مكيف شمسي سخان شمسي إضاءة ليد توفير كهربا فاتورة اللوح الشمسي الانفرتر العاكس منظم الشحن بطارية الجل بطارية الأسيد السائلة بطارية الليثيوم المنزلية حساب أحمال البيت قدرة اللوح بالواط أمبير ساعة البطارية جهد المنظومة توجيه الألواح وزاويتها قاعدة تثبيت الألواح كابلات المنظومة فيوزات وقواطع حماية تأريض المنظومة حماية من الصواعق شحن البطارية من الشبكة مولدة احتياطية مع منظومة ثلاجة على طاقة شمسية مكيف على طاقة شمسية غسالة على طاقة شمسية مضخة ماء شمسية'],
['first-aid-safety','إسعافات أولية جرح نزيف حرق كسر اختناق إغماء ضربة شمس لدغة لسعة تسمم حادث طوارئ إسعاف ضماد تعقيم حرارة طفل تشنج غرق صعقة كهربا زلزال حريق سلامة بيت طلب الإسعاف والطوارئ تقييم مكان الحادث فحص وعي وتنفس مصاب إنعاش قلبي رئوي CPR وضعية الإفاقة نزيف خارجي شديد جرح بسيط وتنظيفه جرح عميق أو مفتوح حرق حراري بسيط حرق كبير أو كيميائي كسر مشتبه به التواء مفصل إصابة رأس وارتجاج إصابة عمود فقري اختناق بجسم غريب بالغ اختناق طفل رضيع غرق وإنقاذ ماء صعقة كهربائية إنهاك حراري انخفاض حرارة جسم عضة حيوان لدغة ثعبان لسعة عقرب لسعة نحلة وحساسية حساسية مفرطة أنافيلاكسس'],
['coding-concepts','برمجة كود بايثون جافا سكريبت متغير دالة حلقة شرط مصفوفة قاعدة بيانات خوارزمية موقع تطبيق حاسوب معالج ذاكرة ملف مجلد نظام تشغيل إنترنت برمجة أتعلم برمجة مبتدئ كود المتغير في البرمجة أنواع البيانات الشرط if و else الحلقة التكرارية الدالة البرمجية المصفوفة والقائمة القاموس والكائن الخوارزمية البحث الخطي والثنائي فرز البيانات الخطأ البرمجي Bug تصحيح الأخطاء Debugging التعليقات بالكود إعادة هيكلة الكود الاختبارات البرمجية التحكم بالإصدارات Git GitHub ومشاركة كود واجهة برمجة API قاعدة البيانات SQL لغة استعلام HTML هيكل صفحات ويب CSS تنسيق ويب JavaScript تفاعل ويب Python بايثون Java جافا C و C++'],
['ai-digital-tools','ذكاء اصطناعي شات جي بي تي روبوت محادثة توليد صور ترجمة آلية تعلم آلي بيانات خوارزمية ذكاء مساعد صوتي تعرف وجه تعرف صوت سيارة ذاتية توصيات أدوات رقمية إنتاجية أتمتة تحليل بيانات خصوصية ذكاء شبكات عصبية عميقة نماذج لغة كبيرة توليد صور بالذكاء توليد فيديو وصوت ترجمة آلية عصبية تعرف على كلام رؤية حاسوبية تعرف على وجه توصيات ذكية سيارة ذاتية قيادة روبوتات صناعية روبوتات طبية تشخيص طبي بالذكاء اكتشاف أدوية بالذكاء تنبؤ طقس بالذكاء ذكاء توليدي بالتعليم ذكاء اصطناعي بالكتابة ذكاء اصطناعي بالبرمجة تحليل بيانات ضخمة بيانات تدريب وتحيز هلوسة نماذج لغة هندسة أوامر Prompt ذكاء على جهاز هاتف أتمتة مهام رقمية وكلاء ذكاء اصطناعي أخلاقيات ذكاء اصطناعي وظائف وذكاء اصطناعي إدارة مهام رقمية تقويم رقمي مشترك ملاحظات رقمية مترابطة'],
['pets-care','قطة بسة كلب عصفور سمك زينة أرنب هامستر سلحفاة ببغاء حيوان أليف تربية قطط أكل قطط رمل قطط طبيب بيطري لقاح حيوان تنظيف حيوان تدريب كلب قفص حوض سمك تربية قطة بالبيت طعام القطط المتوازن صندوق رمل القطة خدش أظافر القطة لعب القطة وتحفيزها لقاحات القطط وبيطري تعقيم القطط شعر القطة وتساقطه لغة جسد القطة قطة جديدة بالبيت تربية كلب بالبيت تدريب كلب بأوامر أساسية مشي الكلب وتمرينه طعام الكلاب ووزنها استحمام الكلب وتنظيفه لقاحات الكلاب وبيطري نباح الكلب المفرط عض الكلب وخوفه كلب وطفل بأمان سفر مع كلب عصافير زينة بالقفص كناري وتغريده ببغاء منزلي وذكاؤه حمام زينة وتربيته حوض سمك زينة إطعام سمك زينة تغيير ماء حوض سمك أرنب منزلي هامستر وقفصه'],
['beekeeping-livestock','نحل عسل خلية دواجن دجاج بلدي بيض بط أرانب غنم ماعز بقر حليب علف مزرعة صغيرة رعي تلقيح ملكة نحل شمع حظيرة خلية نحل وتركيبها ملكة النحل عاملات النحل ذكور النحل رحيق وحبوب لقاح إنتاج العسل ونضجه فرز العسل وتعبئته شمع العسل واستعمالاته لسعة نحل وعلاجها مدخنة النحال فحص خلية دوري آفة فاروا النحل تغذية نحل شتاءً تطريد النحل تلقيح محاصيل بالنحل عسل مغشوش وتمييزه دجاج بلدي بياض علف دجاج وكالسيوم بيض دجاج وجمعه صيصان وتربيتها بط منزلي إوز مزرعة وحراسته ديك رومي تربية سمان بيض ولحم حمام مزرعة ولحم أرانب لحم وتربية أمراض دواجن ووقاية غنم وتربيته ماعز وحليبه'],
['fitness-home','رياضة تمرين لياقة عضلات بطن ظهر مشي جري يوغا تمدد أثقال حبل مقاومة ضغط قرفصاء تنفس إحماء حرق دهون قوة توازن مرونة تمرين بيت إحماء قبل تمرين تهدئة وتمدد بعد تمرين مشي سريع يومي صعود درج تمرينًا قرفصاء بوزن جسم ضغط صدر على أرض بلانك ثبات جذع جسر مؤخرة اندفاع أمامي لانج رفع كعب سمانة تمرين ظهر سوبرمان تمرين بطن كرانش دراجة هوائية للبطن حبل مقاومة منزلي دمبلز منزلية تمرين كرسي لكبار سن توازن على ساق واحدة مرونة ورك وظهر يوغا صباحية خفيفة تنفس عميق واسترخاء جري مبتدئ تدريجي نط حبل لياقة رقص منزلي رياضي سباحة لياقة كاملة دراجة هوائية تمرينًا خطة تمرين أسبوعية استشفاء عضلات ونوم'],
['mental-wellbeing','صحة نفسية قلق توتر اكتئاب مزاج نوم استرخاء تنفس تأمل ضغط نفسي احتراق ثقة عادات روتين شاشات وحدة دعم نفسي معالج حزن غضب خوف نوم منتظم ومزاج ضوء صباح وحركة تنفس مهدئ عند توتر تأمل يقظة ذهنية كتابة يوميات مشاعر امتنان يومي بسيط حدود صحية مع ناس تقليل شاشات وأخبار روتين صباح هادئ تقسيم مهام كبيرة كلام داخلي رحيم تواصل اجتماعي دافئ طبيعة وخضرة ومزاج هواية ممتعة بلا إنتاجية ضحك ومزح خفيف قلق طبيعي ومرضي توتر عمل واحتراق وظيفي حزن واكتئاب فرق غضب وإدارته خوف ورهاب محدد نوبة هلع وسواس قهري صدمة نفسية وذكريات حزن فقدان عزيز وحدة رغم ناس ثقة نفس وبناءها خجل اجتماعي'],
['festivals-world','عيد مهرجان احتفال مناسبة رمضان فطر أضحى ميلاد رأس سنة كرنفال ألوان حصاد ربيع نوروز ديوالي هانوكا شكر هالوين يوم وطني رمضان وصيامه عيد الفطر عيد الأضحى المولد النبوي ليلة القدر عاشوراء عيد الميلاد المجيد عيد الفصح المسيحي عيد الغطاس عيد الصليب ديوالي الهندوسي هولي مهرجان ألوان هانوكا اليهودي عيد الفصح اليهودي روش هشانا يوم كفارة يوم كيبور فيساك البوذي سونغكران التايلاندي رأس سنة صينية تشوسوك الكوري أوبون الياباني نوروز الربيعي مهرجان منتصف خريف صيني عيد شكر أمريكي عيد حب فالنتاين يوم أم عالمي وعربي يوم أب عالمي يوم معلم يوم طفل عالمي'],
['musical-instruments','آلة موسيقية عود قانون بيانو كمان غيتار طبلة ناي مزمار دف رق ربابة تشيلو هارب أكورديون ساكسفون بوق فلوت إيقاع موسيقى عربية أوركسترا العود القانون الناي المزمار البلدي الربابة الكمانجة والجوزة الطبلة الدربكة الدف والرق المزهر والبندير السنطور البزق الطنبور والساز السيتار الهندي الطبلة الهندية الهارمونيوم الهندي الإرهو الصيني البيبا الصينية الكوتو الياباني الشاميسن الياباني الغاميلان الإندونيسي الديدجيريدو الأسترالي البيانو الكمان الفيولا التشيلو الكونترباص الهارب'],
['sports-games-rules','رياضة كرة قدم كرة سلة تنس سباحة جري ملاكمة جودو كاراتيه أولمبياد قوانين لعبة فريق بطولة كأس عالم هدف حكم ملعب كرة القدم كرة السلة الكرة الطائرة كرة اليد كرة الماء الهوكي على جليد هوكي الحقل الرجبي كرة قدم أمريكية البيسبول الكريكيت تنس الطاولة بينغ بونغ الريشة الطائرة بادمنتون الاسكواش كرة الشاطئ الطائرة الفوتسال كرة صالات كرة قدم شاطئية اللاكروس البيسبول الناعم سوفتبول كرة القاعدة البريطانية راوندرز التنس الأرضي الغولف البولينغ الرماية بالقوس الرماية بالبندقية والمسدس المبارزة بالسيف الملاكمة المصارعة الحرة والرومانية الجودو الكاراتيه التايكوندو الكوري'],
['chess-board-games','شطرنج طاولة زهر نرد ورق لعب شدة بلوت طرنيب تريكس دومينو مونوبولي سكرابل ألغاز سودوكو كلمات متقاطعة لعبة لوحية استراتيجية ذكاء لعبة قطع الشطرنج وحركتها افتتاحيات شطرنج أساسية وسط لعبة شطرنج نهاية لعبة شطرنج كش مات بأنماط شهيرة شوكة حصان وتكتيكات تقييم موقف شطرنج ساعة شطرنج وضغط وقت شطرنج خاطف أونلاين تعليم شطرنج أطفال بطولات شطرنج عالمية شطرنج أعمى وذاكرة طاولة الزهر نرد محبوسة طاولة زهر طاولة فرنجية باكغامون دومينو أرقام ونقاط ورق شدة وخلط وتوزيع طرنيب ورق شامي تريكس ورق بلوت سعودي وخليجي هاند ورق عائلي كنكان ورامي بوكر ورق واحتمالات بلاك جاك واحد وعشرون سوليتير ورق فردي أونو ألوان وأرقام بطاقات بوكيمون ويوغي مونوبولي احتكار عقارات سكرابل كلمات متقاطعة لوح شطرنج صيني شيانغتشي غو اليابانية الصينية'],
['construction-materials','مواد بناء خرسانة باطون حديد تسليح طوب بلوك حجر رخام سيراميك دهان عزل جبس خشب ألمنيوم زجاج أسمنت رمل بحص بلاط باركيه تشطيب ترميم الخرسانة المسلحة الأسمنت البورتلاندي حديد التسليح البلوك الخرساني الطوب الأحمر الفخاري الحجر الطبيعي بناء الخرسانة الجاهزة الخرسانة الخفيفة والفوم الفولاذ الإنشائي الخشب الإنشائي الطين واللبن التقليدي الجبس والجص السيراميك والبورسلان الرخام الطبيعي الغرانيت الباركيه الخشبي اللامينيت أرضيات الفينيل والأرضيات المرنة الموكيت والسجاد الثابت الدهان المائي والزيتي ورق جدران الحجر الصناعي والديكوري الزجاج المعماري الألمنيوم نوافذ وواجهات PVC نوافذ وأبواب الخشب أبواب وديكور'],
['interior-design','تصميم داخلي ديكور غرفة نوم صالون مطبخ حمام ألوان دهان أثاث إضاءة بيت ستائر سجاد توزيع أثاث مساحة صغيرة شقة صغيرة تنظيم بيت نباتات داخلية مرايا لوحات توزيع أثاث غرفة معيشة مقياس أثاث ومساحة ألوان دهان غرف لوحة ألوان متناسقة إضاءة طبقات بيت ستائر ونوافذ سجاد وحجم مناسب مرايا توسيع فراغ لوحات جدارية وتنسيقها نباتات داخلية حية غرفة نوم هادئة خزانة ملابس منظمة غرفة أطفال آمنة مرحة مكتب بيت منتج مطبخ عملي مثلث حركة خزائن مطبخ وتخزين حمام صغير ذكي مدخل بيت منظم شرفة بيت مريحة غرفة ضيوف مرنة أسلوب اسكندنافي أسلوب بوهيمي أسلوب صناعي لوفت أسلوب كلاسيكي فاخر أسلوب متوسطي أسلوب شامي عربي أسلوب ياباني وابي سابي أسلوب مينيمال بسيط أسلوب ريفي مزرعة أسلوب آرت ديكو'],
['kids-why-questions','لماذا سؤال طفل فضول سماء زرقاء قمر شمس مطر بحر حيوان جسم إنسان ألوان صوت ضوء نوم أحلام نبات أرض نجوم لماذا السماء زرقاء لماذا الشمس صفراء لماذا القمر يتغير شكله لماذا النجوم تلمع وتومض لماذا المطر ينزل قطرات لماذا قوس قزح ملون لماذا الرعد بعد البرق لماذا الثلج أبيض لماذا البحر مالح لماذا أمواج بحر تتحرك لماذا الصحراء حارة نهارًا باردة ليلًا لماذا الفصول تتغير لماذا الليل مظلم لماذا الظل يتحرك نهارًا لماذا الغيوم تطفو لماذا الرياح تهب لماذا البراكين تثور لماذا الزلازل تحدث لماذا الجبال عالية لماذا الأنهار تتعرج لماذا ننام كل ليلة لماذا نحلم أثناء نوم لماذا نتثاءب عند تعب لماذا نعطس لماذا نسعل لماذا قلبنا ينبض لماذا دمنا أحمر لماذا عظامنا قوية خفيفة لماذا أسناننا تسقط صغارًا لماذا شعرنا ينمو وأظافرنا'],
['marketing-career','تسويق مبيعات عمل حر فريلانس سيرة ذاتية مقابلة عمل وظيفة مهنة زبائن إعلان سوشيال ميديا تسويق علامة شخصية مشروع صغير متجر إلكتروني خدمة زبائن تسويق بفهم زبون عرض قيمة واضح جمهور مستهدف وتقسيمه هوية علامة تجارية محتوى تسويقي مفيد تسويق سوشيال ميديا إعلانات ممولة ذكية تحسين محركات بحث SEO بريد تسويقي بإذن صفحة هبوط بيعية قصص زبائن وشهادات تسعير منتج وخدمة عروض وخصومات ذكية بيع استشاري بأسئلة اعتراضات زبون ومعالجتها خدمة زبائن ممتازة إدارة سمعة وتقييمات تحليل تسويق وأرقام بدء عمل حر بمهارة ملف أعمال فريلانسر تسعير خدمة حرة عقد عمل حر بسيط تواصل عميل احترافي إدارة وقت فريلانسر ضرائب ودخل حر منصات عمل حر عالمية عملاء مباشرون وشبكة علاقات تفاوض سعر وخدمة رفض عميل غير مناسب بناء علامة شخصية مهنية سيرة ذاتية قوية خطاب تقديم مقنع ملف لينكدإن مهني'],
 ['syria-heritage','سوريا سوري شام دمشق حلب حمص حماة لاذقية طرطوس إدلب درعا سويداء دير الزور رقة حسكة تدمر بصرى قلعة جامع أموي سوق حميدية بزورية خان قصر عظم بيت عربي أرض ديار بحرة مشربية أبلق صدف نحاس صابون غار بروكار كنافة كبة مكدوس نواعير أوغاريت إبلا أفاميا بردى قاسيون معلولا حرف تراث'],
];
const SECTION_FILES = {
 'architecture': null, // ملفان: knowledge.json الأساسي ثم architecture-extra.json
 'general': null,      // knowledge-general.json
};
function sectionUrl(id){
  if(id==='general') return GENERAL_KNOWLEDGE_URL;
  return new URL(id+'.json', LIBRARY_BASE).href;
}
let chats=[], chatsLoaded=false;
const loaded = new Map();   // id -> {library,index,df}
const loadingSecs = new Map();
const STOP=new Set(('شو ليش كيف هو هي هن في من عن على الى يعني بدي اعرف ما ماهو ماهي هل كم قديش قديه ايش وين ايمت متي مين لو سمحت ممكن فيك احكيلي خبرني قلي اشرح اشرحلي عطيني مع او و يا انا انت اليوم هلا هلق بدنا بيكون بتكون اعمل بعمل منعمل سوي لازمني قد شقد عملت تعمل عم شي هاد هاي تبع بين عند حسب لازم يكون مرحبا كيفك الحال اخبارك طيب تمام منيح').split(' ').map(norm));
const stem = w => { let x=w.replace(/^(و|ف|ع|ه)?(ب|ك)?ال/,'').replace(/^لل/,''); x=x.replace(/(ات|ين|ها|هم|ه|ي)$/,m=>x.length-m.length>=3?'':m); return x.length>1?x:w; };
const SYN=['باطون بيتون خرسانه','حديد تسليح قضبان','عمود عواميد اعمده','سقف بلاطه اسقف','اساس اساسات قواعد قاعده','شباك شبابيك نافذه نوافذ','حيط حيطان جدار جدران','درج ادراج سلم سلالم','اسانسير مصعد مصاعد','كراج موقف مواقف','دهان طلاء','سيراميك بلاط','نش تسرب تسريب رطوبه','شق شقوق تشققات شروخ','وسع عرض ابعاد قياس مقاس','علو ارتفاع','سماكه سمك','حمام حمامات مرحاض','اوضه غرفه غرف','صالون معيشه استقبال','برنده بلكون شرفه','سطح اسطح روف','ميلان ميل منحدر رامب','شوفاج تدفئه','مكيف تكييف','مجاري صرف','حريق حرائق اطفاء','ممر ممرات كوريدور','مسافه تباعد','قبو بدروم']
  .map(g=>g.split(' ').map(w=>stem(norm(w))));
const alts = w => SYN.find(g=>g.includes(w)) || [w];
const words = s => norm(s).split(' ').filter(w=>w.length>1 && !STOP.has(w)).map(stem).filter(w=>!STOP.has(w));

const ROUTE_GENERIC=new Set('شو كيف ليش وين ايمت مين معنى يعني بدي اعرف احكيلي خبرني اشرح عطيني مرحبا هلا كيفك تمام منيح اليوم هلا هيك شي عمل اعمل بعمل طريقة طرق افضل احسن ممكن فيك لو سمحت'.split(' ').map(norm));
function routeSections(raw){
  const toks = norm(raw).split(' ').filter(Boolean).filter(w=>!ROUTE_GENERIC.has(w))
    .map(w=>w.replace(/^(وال|بال|كال|فال|لل|ال)/,''));
  const scored = [];
  for(const [id,keys] of ROUTES){
    let score=0;
    for(const k of keys.split(' ')){
      const nk = norm(k).replace(/^(وال|بال|كال|فال|لل|ال)/,'');
      if(!nk || ROUTE_GENERIC.has(nk)) continue;
      if(nk.includes(' ')){ if((' '+toks.join(' ')+' ').includes(' '+nk+' ')) score+=3; continue; }
      for(const tok of toks){
        if(tok===nk || tok==='ب'+nk || tok==='ل'+nk || tok==='و'+nk || tok==='بال'+nk || tok==='لل'+nk){ score+=2; break; }
        if(nk.length>=3 && (tok.includes(nk) || nk.startsWith(tok)) && Math.abs(tok.length-nk.length)<=2){ score+=1; break; }
      }
    }
    if(score>0) scored.push([score,id]);
  }
  scored.sort((a,b)=>b[0]-a[0]);
  if(!scored.length) return [];
  const top = scored[0][0];
  return scored.filter(([s])=>s>=Math.max(2,top*0.6)).slice(0,2).map(([,id])=>id);
}
function buildSection(data){
  const arr = Array.isArray(data) ? data : (data.entries||data.data||[]);
  const library = arr.filter(x=>x&&x.question&&x.answer)
    .map(x=>({q:x.question,a:'📐 '+x.question+'\n'+x.answer,k:x.keywords||[]}));
  const df = new Map();
  const index = library.map(x=>{
    const set=new Set(words(x.q+' '+x.k.join(' ')));
    set.forEach(w=>df.set(w,(df.get(w)||0)+1));
    return {set, ans:new Set(words(x.a)), n:new Set(words(x.q)).size, x};
  });
  return {library,index,df};
}
async function fetchJson(url){
  // Cache Storage اختياري: القسم المحمّل مرة يبقى للزيارات التالية
  try{
    if('caches' in window){
      const cache = await caches.open('atlas-library-v2');
      const hit = await cache.match(url);
      const cachedAt = hit ? Number(hit.headers.get('x-atlas-cached-at')||0) : 0;
      if(hit && cachedAt && Date.now()-cachedAt < 7*864e5) return hit.json();
      const r = await fetch(url);
      if(!r.ok) throw new Error('HTTP '+r.status);
      const headers = new Headers(r.headers); headers.set('x-atlas-cached-at', String(Date.now()));
      cache.put(url, new Response(r.clone().body,{status:r.status,headers})).catch(()=>{});
      return r.json();
    }
  }catch(e){ if(e && /^HTTP/.test(e.message)) throw e; }
  const r = await fetch(url);
  if(!r.ok) throw new Error('HTTP '+r.status);
  return r.json();
}
async function loadSection(id){
  if(loaded.has(id)) return loaded.get(id);
  if(loadingSecs.has(id)) return loadingSecs.get(id);
  const p = (async()=>{
    let sec;
    if(id==='architecture'){
      // مكتبة حميدو الأساسية أولاً؛ الإضافية تُحمّل عند الحاجة في send()
      sec = buildSection(await fetchJson(KNOWLEDGE_URL));
    } else {
      sec = buildSection(await fetchJson(sectionUrl(id)));
    }
    loaded.set(id,sec);
    return sec;
  })();
  loadingSecs.set(id,p);
  try{ return await p; } finally { loadingSecs.delete(id); }
}
async function loadChats(){
  if(chatsLoaded) return;
  try{
    const d = await fetchJson(new URL('chat-patterns.json', LIBRARY_BASE).href);
    chats = Array.isArray(d) ? d : [];
    chatsLoaded = true;
  }catch(e){ chats = []; }   // بلا chatsLoaded: إعادة محاولة بالسؤال الجاي
}
function findChat(t){
  let best=null, len=0;
  for(const c of chats) for(const p of c.patterns||[]){
    const n=norm(p), exact=n.split(' ').length<2 && n.length<=3;
    if((c.safety ? t.includes(n) : exact ? t===n : has(t,p)) && (c.safety || n.length>len)){
      if(c.safety) return {c,len:t.length};
      best=c; len=n.length;
    }
  }
  return best && {c:best,len};
}
const chatReply = c => c.replies.find(r=>!histHas('answers',r) && !sentences(r).every(x=>said.has(norm(x)||x))) || pick(c.replies);
/* بحث مرتّب: بيرجع كل النتائج المطابقة مرتبة، لاختيار بديل عند التكرار */
function searchInSectionList(sec,t){
  const q=[...new Set(words(t))];
  if(!sec || !q.length) return [];
  const A=q.map(alts);
  const w=A.map(g=>Math.log(1+sec.library.length/(1+Math.max(...g.map(x=>sec.df.get(x)||0)))));
  const total=w.reduce((a,b)=>a+b,0);
  const results=[];
  for(const d of sec.index){
    let s=0, m=0, inQ=0;
    q.forEach((x,i)=>{ if(A[i].some(y=>d.set.has(y))){ s+=w[i]; m++; inQ++; } else if(A[i].some(y=>d.ans.has(y))){ s+=w[i]*0.7; m++; } });
    if(!inQ || s/total<0.6 || (m<2 && q.length>1)) continue;
    results.push({x:d.x, score:s/total + 0.3*m/(d.n+2)});
  }
  return results.sort((a,b)=>b.score-a.score);
}
function searchInSection(sec,t){
  const r=searchInSectionList(sec,t);
  return r.length ? r[0].x.a : null;
}
function searchLibraryList(t){
  const all=[];
  for(const sec of loaded.values()) all.push(...searchInSectionList(sec,t));
  const seen=new Set();
  return all.sort((a,b)=>b.score-a.score)
    .filter(r=>{ const f=rafiqFp(r.x.q||r.x.a); if(seen.has(f)) return false; seen.add(f); return true; })
    .map(r=>r.x);
}
function searchLibrary(t){
  const r=searchLibraryList(t);
  return r.length ? r[0].a : null;
}
/* جواب مكتبة بلا تكرار حرفي: مدخل قريب تالي، أو زاوية مختلفة من نفس المدخل */
function chooseLibraryAnswer(t){
  const picked=rafiqPickAnswer(searchLibraryList(t), hist.entries, hist.answers);
  if(!picked) return null;
  histAdd('entries', picked.entry.q||picked.entry.a);
  histAdd('answers', picked.text);
  protectedAnswers.add(picked.text);
  return picked.text;
}
const allLoadedEntries = () => [...loaded.values()].flatMap(s=>s.library);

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

  const fact = chooseLibraryAnswer(t);
  if(fact){ state.expect=null; return fact; }

  const nm = raw.match(/(?:اسمي|إسمي)\s+(\S+)/);
  if(nm || (expect==='name' && t.split(' ').length<=2 && !has(t,'مرحبا|هلا|كيفك|شو|كيف|ليش|اكلت|انا|بحب|عملت|مبسوط|تعبان|منيح|تمام'))){
    state.name = nm ? nm[1] : raw.trim().split(/\s+/).pop(); state.expect=null;
    return `تشرفنا يا ${state.name}! ${ask()}`;
  }
  if(has(t,'شو اسمي')) return state.name ? `اسمك ${state.name}، شو مفكرني نسيت؟` : 'لسا ما قلتلي اسمك!';
  if(has(t,'شو اسمك|مين انت')) return 'أنا ATLAS، مساعدك الصوتي بالموقع.';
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
  const fact=!whole && chooseLibraryAnswer(all);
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
    if(protectedAnswers.has(r)){ remember(r); out.push(r); continue; }  // زاوية/مدخل بديل، ما بينقصّ
    if(allLoadedEntries().some(x=>x.a===r)){          // المعلومة بيعيدها إذا انسأل عنها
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


/* ===== الصوت الخارج: أفضل صوت عربي متاح بالمتصفح، بلا API =====
   ترتيب الأفضلية: أصوات عصبية/طبيعية (Microsoft Natural في Edge، Google في Chrome)
   ثم لهجة قريبة (سوريا/الأردن/لبنان)، وتجنّب الأصوات الروبوتية القديمة.
   لا تعميق مصطنع: pitch طبيعي وسرعة هادئة قليلاً، وجمل قصيرة بفواصل. */
let voiceOn = (()=>{ try{ return localStorage.getItem('atlas-voice')!=='off' && localStorage.getItem('rafiq-voice')!=='off'; }catch{ return true; } })();
let cachedVoice=null;
function atlasVoiceScore(v){
  const n=(v.name||'').toLowerCase(), lang=(v.lang||'').toLowerCase();
  let sc=0;
  if(/natural|neural|online|premium|enhanced/.test(n)) sc+=60;
  if(/microsoft/.test(n)) sc+=35;
  if(/google/.test(n)) sc+=32;
  if(v.localService===false) sc+=18;
  if(/^ar[-_](sy|jo|lb)/.test(lang)) sc+=22;
  else if(/^ar[-_](sa|eg|ae|kw|qa)/.test(lang)) sc+=12;
  else if(/^ar/.test(lang)) sc+=6;
  if(/espeak|compact|eloquence|robot/.test(n)) sc-=70;
  if(v.default) sc+=4;
  return sc;
}
function refreshVoice(){
  if(!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter(v=>/^ar([-_]|$)/i.test(v.lang));
  cachedVoice = vs.sort((a,b)=>atlasVoiceScore(b)-atlasVoiceScore(a))[0] || null;
}
if('speechSynthesis' in window){
  refreshVoice();
  if(speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged',refreshVoice);
  else speechSynthesis.onvoiceschanged=refreshVoice;
}
function stopSpeaking(){ speakGen++; stopPiper(); if('speechSynthesis' in window) speechSynthesis.cancel(); setOrbState('idle','اضغط الشكل وتكلّم'); }
const ATLAS_OPENERS=['طيب، اسمعني. ','تمام. ','شوف، ','ببساطة: ','خلّيني قلّك. ',''];
let openerIx=0;
function spokenText(text){
  let t=String(text||'')
    .replace(/📐[^\n]*\n/,'')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'').replace(/[*_`#>|]/g,' ')
    .replace(/\bm2\b|م²/g,' متر مربع ').replace(/\bcm\b/g,' سنتيمتر ')
    .replace(/\bmm\b/g,' مليمتر ').replace(/%/g,' بالمئة ')
    .replace(/\s+/g,' ').trim();
  const parts=t.split(/(?<=[.!?؟])\s+/).filter(x=>x.length>2);
  let body=parts.slice(0,2).join(' ');
  const lastQ=parts.length>2 && /[؟?]$/.test(parts[parts.length-1]) ? parts[parts.length-1] : '';
  if(lastQ && !body.includes(lastQ)) body=(body+' '+lastQ).trim();
  if(body.length>340) body=body.slice(0,340).replace(/\s+\S*$/,'')+'…';
  const opener = body.length>60 ? ATLAS_OPENERS[openerIx++ % ATLAS_OPENERS.length] : '';
  return (opener+body).trim();
}
function speakChunks(t){
  const out=[];
  for(const sent of t.split(/(?<=[.!?؟…])\s+/).filter(Boolean)){
    if(sent.length<=150){ out.push(sent); continue; }
    let cur='';
    for(const piece of sent.split(/(?<=[،,؛:])\s+/)){
      if((cur+' '+piece).length>150 && cur){ out.push(cur.trim()); cur=piece; }
      else cur=(cur+' '+piece).trim();
    }
    if(cur) out.push(cur);
  }
  return out.slice(0,8);
}
/* محرك Piper العربي المحلي (Kareem) عبر nutuq: نموذج ~37MB يُنزّل مرة ويُكاش،
   بلا API وبلا مفتاح. عند أي فشل/بطء نرجع لصوت المتصفح. تعطيله: data-voice-engine="browser" */
const VOICE_ENGINE=(me.dataset.voiceEngine||'edge').toLowerCase();
const TTS_URL=me.dataset.ttsUrl||new URL('/tts',LIBRARY_BASE).href;
const PIPER_URL=me.dataset.piperUrl||'https://cdn.jsdelivr.net/npm/nutuq@0.1.1/+esm';
let piperVoice=null, piperLoading=null, piperFailed=false, audioCtx=null, audioSrc=null, speakGen=0;
function ensureAudioCtx(){   // يُستدعى من ضغطة المستخدم حتى لا يبقى WebAudio صامتاً بسياسة التشغيل التلقائي
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume().catch(()=>{});
  }catch(e){}
  return audioCtx;
}
function stopPiper(){ try{ audioSrc&&audioSrc.stop(); }catch(e){} audioSrc=null; }
function loadPiper(){
  if(piperVoice) return Promise.resolve(piperVoice);
  if(piperFailed) return Promise.reject(new Error('piper-unavailable'));
  if(!piperLoading){
    piperLoading=(async()=>{
      const mod=await import(/* @vite-ignore */PIPER_URL);
      const voice=await mod.createVoice('kareem',{precision:'fp16',
        onProgress:pr=>{ if(pr&&pr.stage==='download'&&pr.totalBytes)
          setOrbState('thinking','عم جهّز صوت ATLAS… '+Math.round(100*(pr.loaded||0)/pr.totalBytes)+'٪'); }});
      piperVoice=voice; return voice;
    })().catch(e=>{ piperFailed=true; piperLoading=null; throw e; });
  }
  return piperLoading;
}
async function speakPiper(clean,gen){
  const voice=await Promise.race([loadPiper(),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error('piper-timeout')),90000))]);
  if(gen!==speakGen) return;
  const {audio,sampleRate}=await voice.synthesize(clean,{speed:1});
  if(gen!==speakGen) return;
  ensureAudioCtx();
  if(audioCtx.state==='suspended') await audioCtx.resume();
  if(audioCtx.state!=='running') throw new Error('audio-context-suspended');
  const buffer=audioCtx.createBuffer(1,audio.length,sampleRate);
  buffer.copyToChannel(audio,0);
  stopPiper();
  audioSrc=audioCtx.createBufferSource(); audioSrc.buffer=buffer;
  audioSrc.connect(audioCtx.destination);
  setOrbState('speaking','عم احكي…');
  audioSrc.onended=()=>{ if(gen===speakGen) setOrbState('idle','اضغط الشكل وتكلّم'); };
  audioSrc.start();
}

async function speakEdge(clean,gen){
  const ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),15000);
  let resp;
  try{
    resp=await fetch(TTS_URL,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({text:clean}),signal:ctl.signal});
  } finally { clearTimeout(timer); }
  if(!resp.ok) throw new Error('TTS HTTP '+resp.status);
  const blob=await resp.blob();
  if(gen!==speakGen) return;
  if(!blob.size) throw new Error('TTS empty audio');
  ensureAudioCtx();
  if(audioCtx.state==='suspended') await audioCtx.resume();
  if(audioCtx.state!=='running') throw new Error('audio-context-suspended');
  const buffer=await audioCtx.decodeAudioData(await blob.arrayBuffer());
  if(gen!==speakGen) return;
  stopPiper();
  audioSrc=audioCtx.createBufferSource(); audioSrc.buffer=buffer;
  audioSrc.connect(audioCtx.destination);
  setOrbState('speaking','عم احكي…');
  audioSrc.onended=()=>{ if(gen===speakGen) setOrbState('idle','اضغط الشكل وتكلّم'); };
  audioSrc.start();
}
function speakBrowser(clean,gen){
  if(!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  if(!cachedVoice) refreshVoice();
  const chunks=speakChunks(clean);           // جملة جملة: ضد تقطيع Chrome بعد ~15 ثانية
  setOrbState('speaking','عم احكي…');
  let i=0;
  const keepAlive=setInterval(()=>{           // إبقاء أصوات الشبكة حية على سطح المكتب
    if(gen!==speakGen || !speechSynthesis.speaking){ clearInterval(keepAlive); return; }
    if(!/Android/i.test(navigator.userAgent)){ speechSynthesis.pause(); speechSynthesis.resume(); }
  },10000);
  const next=()=>{
    if(gen!==speakGen){ clearInterval(keepAlive); return; }
    if(i>=chunks.length){ clearInterval(keepAlive); setOrbState('idle','اضغط الشكل وتكلّم'); return; }
    const u=new SpeechSynthesisUtterance(chunks[i++]);
    u.lang=(cachedVoice&&cachedVoice.lang)||'ar-SY'; if(cachedVoice) u.voice=cachedVoice;
    u.rate=0.97; u.pitch=1.0;
    u.onend=next; u.onerror=next;
    speechSynthesis.speak(u);
  };
  setTimeout(next,60);                        // مهلة صغيرة بعد cancel تمنع ضياع أول جملة
}
function speak(text){
  if(!voiceOn || !userInteracted) return;
  const clean=spokenText(text);
  if(!clean) return;
  const gen=++speakGen;
  stopPiper();
  if('speechSynthesis' in window) speechSynthesis.cancel();
  if(VOICE_ENGINE==='edge'){
    setOrbState('thinking','عم جهّز الرد…');
    speakEdge(clean,gen).catch(()=>{ if(gen===speakGen) speakBrowser(clean,gen); });
  } else if(VOICE_ENGINE==='piper' && !piperFailed){
    setOrbState('thinking', piperVoice?'عم جهّز الرد…':'عم جهّز صوت ATLAS أول مرة…');
    speakPiper(clean,gen).catch(()=>{ if(gen===speakGen) speakBrowser(clean,gen); });
  } else speakBrowser(clean,gen);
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
  if(!text || me) return;
  remember(text); histAdd('answers',text);
  sentences(text).filter(x=>/[؟?]$/.test(x.trim())).forEach(x=>histAdd('followups',x));
  save('ATLAS', text);
  speak(text);
}
function wait(){ clearTimeout(idle); }
const CONVERSATIONAL = 'مرحبا|هلا|اهلين|السلام عليكم|هاي|صباح الخير|مسا الخير|كيفك|كيف حالك|كيف الحال|شلونك|اخبارك|شو اسمك|مين انت|شو اسمي|باي|مع السلامه|بخاطرك|تصبح على خير|شكرا|يسلمو|ممنون';
async function send(override){
  userInteracted=true;
  const v=String(override||'').trim(); if(!v) return;
  clearTimeout(idle); setOrbState('thinking','عم فكّر…');
  noteTopics(v);
  const t = norm(v);
  const routes = routeSections(v);
  // سؤال معرفي بيحمّل قسمه دائماً، حتى لو بلّش بتحية أو رفيق ناطر جواب عن سؤاله (expect)
  const blocked = has(t,RUDE) || has(t,SORRY) || state.mood<=-2;
  const question = /[?؟]/.test(v) || has(t,'شو|كيف|ليش|قديش|قديه|كم|وين|ايمت|مين|احكيلي|خبرني|اشرح|اشرحلي|عطيني|بدي اعرف|ما هو|ما هي|شو يعني|معنى|الفرق|قارن|هل|متى|أين|من هو|من هي');
  if(routes.length && !blocked){
    const names = {'structural-systems':'أنظمة إنشائية للمباني','building-services-mep':'خدمات مباني MEP','site-surveying':'مساحة ورفع موقع وتنفيذ','syria-cities-places':'مدن وبلدات ومعالم سوريا','syria-nature-geography':'جغرافيا وطبيعة سوريا','syrian-home-life':'حياة يومية سورية','sustainable-building':'عمارة مستدامة','urban-planning':'تخطيط عمراني ومدن','architecture-history-styles':'تاريخ وطرز عمارة','student-university-life':'حياة جامعية وطالب','portfolio-career-architecture':'بورتفوليو ومهنة معماري','home-repairs-safety':'صيانة منزلية آمنة','architecture':'العمارة','animals':'الحيوانات','plants-nature':'النباتات والطبيعة','geography':'الجغرافيا','history':'التاريخ','science':'العلوم','space':'الفضاء','technology':'التقنية','health':'الصحة','sports':'الرياضة','culture-arts':'الثقافة والفنون','language':'اللغة العربية','math':'الرياضيات','business':'الأعمال','cooking':'الطبخ','transport':'النقل','environment':'البيئة','study-life':'الدراسة والحياة','how-things-work':'كيف تعمل الأشياء','general':'العام','countries-cities':'دول ومدن العالم', 'famous-figures':'شخصيات مشهورة', 'home-daily':'البيت والحياة اليومية', 'farming-garden':'زراعة وحدائق', 'english-learning':'تعلم الإنجليزية', 'architecture-student':'طالب العمارة', 'drawing-design':'رسم وتصميم بصري', 'cars-maintenance':'سيارات وصيانة', 'phones-internet':'هواتف وإنترنت عملي', 'science-experiments':'تجارب علمية آمنة', 'world-dishes':'أطباق عالمية وعربية', 'desserts-drinks':'حلويات ومشروبات', 'birds-world':'طيور العالم', 'sea-life':'أسماك وكائنات بحرية', 'chemical-elements':'عناصر كيميائية', 'physics-concepts':'مفاهيم فيزياء', 'world-landmarks':'معالم عالمية ومبانٍ مشهورة', 'natural-wonders':'عجائب طبيعية وأنهار وجبال', 'syrian-dialect':'لهجة شامية وكلمات يومية', 'turkish-learning':'تعلم التركية للمبتدئين', 'solar-home-energy':'طاقة شمسية وبطاريات للبيت', 'first-aid-safety':'إسعافات أولية وسلامة', 'coding-concepts':'برمجة ومفاهيم حاسوب', 'ai-digital-tools':'ذكاء اصطناعي وأدوات رقمية', 'pets-care':'حيوانات أليفة ورعايتها', 'beekeeping-livestock':'نحل ودواجن ومواشي', 'fitness-home':'لياقة وتمارين منزلية', 'mental-wellbeing':'صحة نفسية وعادات هادئة', 'festivals-world':'أعياد ومهرجانات العالم', 'musical-instruments':'آلات موسيقية', 'sports-games-rules':'رياضات وقوانين ألعاب', 'chess-board-games':'شطرنج وألعاب لوحية وورق', 'construction-materials':'مواد بناء وتشطيبات', 'interior-design':'تصميم داخلي وديكور', 'kids-why-questions':'أسئلة أطفال لماذا؟', 'marketing-career':'تسويق وعمل حر ومهنة','professions':'مهن ووظائف','inventions':'اختراعات واكتشافات','names-meanings':'أسماء ومعانيها','proverbs-wisdom':'أمثال وحكم','riddles':'ألغاز','cinema-music':'سينما وموسيقى','books-authors':'كتب وأدباء','human-body':'جسم الإنسان','food-nutrition':'أغذية وتغذية','weather-seasons':'طقس وفصول','seas-oceans':'بحار ومحيطات','money-economy':'مال واقتصاد','law-rights':'قانون وحقوق','parenting':'تربية وأطفال','social-skills':'علاقات اجتماعية','travel-tourism':'سفر وسياحة','syria-heritage':'تراث سوري','architecture-extra':'عمارة إضافية'};
    setOrbState('thinking','لحظة، عم جيب قسم '+(names[routes[0]]||routes[0])+' من مكتبتي…');
    try{
      await loadChats();
      for(const id of routes) await loadSection(id);
      // العمارة: إذا ما لقى بالمكتبة الأساسية، يجرّب القسم الإضافي
      if(routes.includes('architecture') && !searchLibrary(t) && !loaded.has('architecture-extra')){
        await loadSection('architecture-extra').catch(()=>{});
      }
    }catch(e){
      add('ما قدرت حمّل قسم المكتبة هالمرة ('+(e.message||e)+'). تأكد من الاتصال أو من وجود ملفات library، وجرّب مرة تانية.');
      wait(); return;
    }
  } else if(!blocked && question && !has(t,'شو اسمك|مين انت|شو اسمي|كيفك|كيف حالك|كيف الحال|شلونك|اخبارك')){
    // موضوع غير معروف: قسم عام صغير فقط، بلا تحميل كل الأقسام
    try{ await loadChats(); await loadSection('general'); }catch(e){}
  }
  // API احتياطي أخير: بعد بحث المكتبة وقسم عام عند الحاجة، وللسؤال المعرفي الغائب فقط.
  const identityOrGreetingOnly=has(t,'شو اسمك|مين انت|شو اسمي|كيفك|كيف حالك|كيف الحال|شلونك|اخبارك|باي|مع السلامه|بخاطرك|تصبح على خير')
    || (has(t,'مرحبا|هلا|اهلين|السلام عليكم|هاي|صباح الخير|مسا الخير')&&!routes.length&&t.split(' ').length<=4);
  if(question&&!blocked&&!identityOrGreetingOnly&&!loaded.has('general')&&!searchLibrary(t)){
    try{ await loadChats(); await loadSection('general'); }catch(e){}
  }
  const chatHit=findChat(t);
  const conversational=!question||identityOrGreetingOnly||!!(chatHit&&chatHit.len>=t.length*0.6);
  const libraryAnswer=searchLibrary(t);
  if(question&&!conversational&&!blocked&&!(chatHit&&chatHit.c.safety)&&!libraryAnswer){
    const learned=await atlasLearnedLookup(v);
    if(learned){
      const prefix=has(t,'مرحبا|هلا|اهلين|السلام عليكم')?P.hello+' ':'';
      add(prefix+learned); reveal(); wait(); return;
    }
  }
  if(atlasApiShouldUse({question,conversational,blocked,safety:!!(chatHit&&chatHit.c.safety),
      hasLibraryAnswer:!!libraryAnswer,apiEnabled:true})){
    // apiEnabled يُفحص داخل atlasApiAnswer حتى تصل رسالة الإيقاف الواضحة، وبلا أي استدعاء شبكة.
    setOrbState('thinking','هالسؤال مو بمكتبتي، عم جرّب الاحتياطي…');
    const api=await atlasApiAnswer(v);
    const prefix=has(t,'مرحبا|هلا|اهلين|السلام عليكم')?P.hello+' ':'';
    if(api.ok) add(prefix+api.text);
    else if(api.reason==='limit') add('هالسؤال مو موجود بمكتبتي، وخلص حد الأسئلة الاحتياطية لليوم. جرّب تسألني عن شي من مكتبتي، أو ارجع بكرا.');
    else if(api.reason==='disabled') add('هالسؤال مو موجود بمكتبتي، والجواب الاحتياطي مطفي من الإدارة حالياً. جرّب تسأله بكلمات تانية.');
    else add('هالسؤال مو موجود بمكتبتي، وحاولت بالاحتياطي بس ما رد هالمرة. جرّب بعد شوي أو بكلمات تانية.');
    reveal(); wait(); return;
  }
  const local=fresh(respond(v),v);
  // رد واحد مجمّع: ردود متتالية كانت تقاطع طلب صوت ليث قبل بدء النطق
  setTimeout(()=>{ add(local.join('\n')); reveal(); wait(); },500);
}
const voiceBtn=$('voice');
const paintVoice=()=>{ if(!voiceBtn) return;
  voiceBtn.textContent=voiceOn?'🔊':'🔇';
  voiceBtn.setAttribute('aria-pressed', String(voiceOn));
  voiceBtn.title=voiceOn?'الصوت شغال — اضغط للكتم':'الصوت مكتوم — اضغط للتشغيل'; };
paintVoice();
if(voiceBtn) voiceBtn.onclick=()=>{ userInteracted=true; voiceOn=!voiceOn;
  try{localStorage.setItem('atlas-voice',voiceOn?'on':'off');}catch(e){}
  if(!voiceOn) stopSpeaking(); paintVoice();
  if(voiceOn) speak('تمام، أنا ATLAS وصوتي شغال.'); };
const resetBtn=$('resetPos');
if(resetBtn) resetBtn.onclick=()=>{
  try{ localStorage.removeItem('rafiq-fab'); localStorage.removeItem('rafiq-panel'); }catch(e){}
  place(fabWrap,...fabDefault()); place(panel,...panelDefault()); };

/* ===== المايك: اضغط الشكل وتكلّم ===== */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const orb=$('orb');
let micStream=null, micCtx=null, micRaf=0, micLevelGen=0;
function stopMicLevel(){
  micLevelGen++;
  cancelAnimationFrame(micRaf);
  if(micStream){ micStream.getTracks().forEach(t=>t.stop()); micStream=null; }
  if(micCtx){ micCtx.close().catch(()=>{}); micCtx=null; }
  if(orb) orb.style.setProperty('--lvl','0');
}
async function startMicLevel(){
  const gen=++micLevelGen;
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) return;
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(gen!==micLevelGen){ stream.getTracks().forEach(t=>t.stop()); return; }
    micStream=stream;
    micCtx=new (window.AudioContext||window.webkitAudioContext)();
    const src=micCtx.createMediaStreamSource(micStream);
    const an=micCtx.createAnalyser(); an.fftSize=256; src.connect(an);
    const data=new Uint8Array(an.frequencyBinCount);
    const tick=()=>{ an.getByteTimeDomainData(data);
      let sum=0; for(const x of data){ const d=(x-128)/128; sum+=d*d; }
      const lvl=Math.min(1,Math.sqrt(sum/data.length)*3.2);
      if(orb) orb.style.setProperty('--lvl',lvl.toFixed(3));
      micRaf=requestAnimationFrame(tick); };
    tick();
  }catch(e){}
}

/* كرة جسيمات وموجات ضوئية بهوية ATLAS: زرقاء/سماوية بلمسات ذهبية على كحلي الموقع.
   تتنفس وتتجدد وتتشكل مع صوت المستخدم وإيقاع كلام ATLAS. بلا عيون/فم/كرتون. */
(function animateParticles(){
  const cv=$('blob'); if(!cv||!cv.getContext) return;
  const ctx=cv.getContext('2d'); let t=0;
  // نقاط موزعة على كرة (Fibonacci) + جسيمات موجة مدارية
  const N=7600, pts=[];
  for(let i=0;i<N;i++){
    const y=1-(i/(N-1))*2, r=Math.sqrt(Math.max(0,1-y*y)), th=i*2.399963;
    pts.push({x:Math.cos(th)*r,y,z:Math.sin(th)*r,gold:i%43===0,ph:(i%31)/31*Math.PI*2});
  }
  const waves=[];
  for(let i=0;i<1500;i++) waves.push({a:i/240*Math.PI*2,band:i%3,ph:(i%23)/23*Math.PI*2,gold:i%47===0});
  function frame(){
    if(panel.hidden || document.hidden){ requestAnimationFrame(frame); return; }
    t+=0.016;
    const W=cv.width,H=cv.height,cx=W/2,cy=H/2;
    const state=panel.dataset.state||'idle';
    const lvl=parseFloat((orb&&orb.style.getPropertyValue('--lvl'))||'0')||0;
    const speakPulse=state==='speaking'?Math.abs(Math.sin(t*8.5)):0;
    const energy=state==='listening'?lvl:state==='speaking'?speakPulse*0.85:state==='thinking'?0.28:0.14;
    const breathe=1+Math.sin(t*1.5)*0.025+energy*0.10;
    const R=Math.min(W,H)*0.335*breathe;
    const rot=t*(state==='thinking'?0.32:0.20)+energy*0.6;
    const tilt=0.42+Math.sin(t*0.6)*0.08;
    ctx.clearRect(0,0,W,H);
    // هالة كحلية/سماوية/ذهبية
    const halo=ctx.createRadialGradient(cx,cy,R*0.2,cx,cy,R*1.9);
    halo.addColorStop(0,'rgba(125,211,252,.22)');
    halo.addColorStop(0.45,'rgba(2,132,199,.20)');
    halo.addColorStop(0.72,'rgba(245,197,66,.10)');
    halo.addColorStop(1,'rgba(56,189,248,0)');
    ctx.fillStyle=halo;ctx.beginPath();ctx.arc(cx,cy,R*1.9,0,7);ctx.fill();
    ctx.save();ctx.globalCompositeOperation='lighter';
    // قلب ضوئي ناعم
    const core=ctx.createRadialGradient(cx,cy,1,cx,cy,R*0.95);
    core.addColorStop(0,'rgba(255,255,255,'+(0.20+energy*0.18)+')');
    core.addColorStop(0.30,'rgba(186,230,253,.16)');
    core.addColorStop(0.65,'rgba(14,165,233,.07)');
    core.addColorStop(1,'rgba(14,165,233,0)');
    ctx.fillStyle=core;ctx.beginPath();ctx.arc(cx,cy,R*0.95,0,7);ctx.fill();
    // كرة الجسيمات
    const cosR=Math.cos(rot),sinR=Math.sin(rot),cosT=Math.cos(tilt),sinT=Math.sin(tilt);
    const drawn=[];
    for(const p of pts){
      const wave=1+Math.sin(p.y*5+t*2.6+p.ph)*(0.035+energy*0.16)
                  +Math.sin(p.x*4-t*2.1)*(0.025+energy*0.10);
      let x=p.x*wave, y=p.y*wave, z=p.z*wave;
      const x1=x*cosR+z*sinR, z1=-x*sinR+z*cosR;
      const y2=y*cosT-z1*sinT, z2=y*sinT+z1*cosT;
      const scale=1/(1.55-z2*0.42);
      drawn.push({sx:cx+x1*R*scale*1.28,sy:cy+y2*R*scale*1.28,z:z2,gold:p.gold,ph:p.ph});
    }
    for(const pass of [0,1]) for(const d of drawn){ if((d.z<0)===(pass===1)) continue;
      const depth=(d.z+1)/2;
      const tw=0.55+0.45*Math.sin(t*3+d.ph);
      const size=(0.38+depth*1.05)*(1+energy*0.45);
      ctx.beginPath();ctx.arc(d.sx,d.sy,size,0,7);
      ctx.fillStyle=d.gold
        ? 'rgba(245,197,66,'+(0.35+depth*0.6*tw)+')'
        : 'rgba('+(190+depth*65|0)+','+(230+depth*25|0)+',255,'+(0.42+depth*0.55*tw)+')';
      // توهج للواجهة فقط: shadowBlur لكل جسيم يثقل الأجهزة الضعيفة
      ctx.shadowColor=d.gold?'#f5c542':'#38bdf8';
      ctx.shadowBlur=depth>0.82?12:0;
      ctx.fill();
    }

    // شبكة ضوئية متموجة تصل جسيمات الواجهة
    ctx.lineWidth=0.7;
    for(let i=0;i<drawn.length;i+=7){
      const a=drawn[i]; if(a.z<0.25) continue;
      for(let j=i+7;j<Math.min(drawn.length,i+70);j+=7){
        const b=drawn[j]; if(b.z<0.25) continue;
        const dx=a.sx-b.sx, dy=a.sy-b.sy, d2=dx*dx+dy*dy;
        if(d2<R*R*0.055){
          ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);
          ctx.strokeStyle='rgba(186,230,253,'+(0.16*(1-d2/(R*R*0.055)))+')';
          ctx.shadowBlur=0;ctx.stroke();
        }
      }
    }
    // موجات جسيمات مدارية تتنفس حول الكرة
    for(const w of waves){
      const bandR=R*(1.10+w.band*0.085+Math.sin(w.a*6+t*2.8+w.ph)*(0.025+energy*0.10));
      const x=cx+Math.cos(w.a+t*0.22*(w.band%2? -1:1))*bandR;
      const y=cy+Math.sin(w.a+t*0.22*(w.band%2? -1:1))*bandR*0.42
              +Math.sin(w.a*8+t*4+w.ph)*(3+energy*15);
      const tw=0.4+0.6*Math.abs(Math.sin(t*2.6+w.ph));
      ctx.beginPath();ctx.arc(x,y,w.gold?2.3:1.55,0,7);
      ctx.fillStyle=w.gold?'rgba(245,197,66,'+(0.85*tw)+')':'rgba(125,211,252,'+(0.75*tw)+')';
      ctx.shadowColor=w.gold?'#f5c542':'#38bdf8';ctx.shadowBlur=11;ctx.fill();
    }


    // حلقات نبض جسيمية متوسعة بطبقات واضحة
    for(let ring=0;ring<4;ring++){
      const phase=((t*0.32+ring/4)%1);
      const pulseR=R*(1.05+phase*(0.55+energy*0.35));
      const count=210-ring*20;
      for(let i=0;i<count;i++){
        const ang=i/count*Math.PI*2+t*(0.25+ring*0.12)*(ring%2?-1:1);
        const wob=Math.sin(ang*7+t*3+ring*2)*(0.012+energy*0.035)*R;
        const x=cx+Math.cos(ang)*(pulseR+wob);
        const y=cy+Math.sin(ang)*(pulseR+wob)*0.92;
        const fade=(1-phase)*(0.35+energy*0.65);
        ctx.beginPath();ctx.arc(x,y,1.15-ring*0.18,0,7);
        ctx.fillStyle=i%23?'rgba(224,242,254,'+(0.72*fade)+')':'rgba(245,197,66,'+(0.9*fade)+')';
        ctx.shadowColor=i%23?'#bae6fd':'#f5c542';ctx.shadowBlur=9;ctx.fill();
      }
    }
    // طبقة جسيمات داخلية بطيئة العمق
    for(let i=0;i<900;i++){
      const ang=i*2.399+t*0.11, rad=R*(0.18+((i*53)%72)/100);
      const x=cx+Math.cos(ang)*rad, y=cy+Math.sin(ang)*rad*0.94+Math.sin(t*1.7+i)*2;
      ctx.beginPath();ctx.arc(x,y,0.75+(i%3)*0.35,0,7);
      ctx.fillStyle='rgba(255,255,255,'+(0.28+0.4*Math.abs(Math.sin(t*2+i)))+')';
      ctx.shadowColor='#e0f2fe';ctx.shadowBlur=7;ctx.fill();
    }
    // بلازما زرقاء حول الحافة: خيوط كهربائية متعرجة متجددة
    for(let k=0;k<10;k++){
      const base=k/26*Math.PI*2+t*0.35;
      ctx.beginPath();
      for(let i=0;i<=14;i++){
        const u=i/14, ang=base+Math.sin(u*9+t*7+k*2.7)*(0.05+energy*0.10);
        const rad=R*(0.98+u*(0.10+energy*0.16)+Math.sin(u*13+t*9+k)*(0.018+energy*0.05));
        const x=cx+Math.cos(ang)*rad, y=cy+Math.sin(ang)*rad*0.96;
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      ctx.strokeStyle=k%6?'rgba(56,189,248,'+(0.10+energy*0.18)+')':'rgba(245,197,66,.28)';
      ctx.lineWidth=k%6?1.5:2.1;ctx.lineCap='round';
      ctx.shadowColor=k%6?'#0ea5e9':'#f5c542';ctx.shadowBlur=15;ctx.stroke();
    }
    // شرائط موجات Siri متداخلة داخل الكرة
    ctx.save();
    ctx.beginPath();ctx.arc(cx,cy,R*0.99,0,7);ctx.clip();
    const ribbons=[
      ['rgba(14,165,233,.22)',2.6,1.0],['rgba(125,211,252,.28)',1.0,1.35],
      ['rgba(245,197,66,.22)',4.1,0.8],['rgba(224,242,254,.24)',5.4,1.7],
      ['rgba(2,132,199,.24)',0.2,0.65]
    ];
    ribbons.forEach(([color,ph,fr],ri)=>{
      ctx.beginPath();
      for(let i=0;i<=90;i++){
        const u=i/90, x=cx+(u-0.5)*R*2.05;
        const env=Math.sin(u*Math.PI);
        const y=cy+Math.sin(u*9*fr+t*(2.2+ri*0.45)+ph)*R*(0.10+energy*0.24)*env
                  +Math.sin(u*17-t*3.1+ph)*R*0.035*env
                  +(ri-2)*R*0.055;
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      ctx.strokeStyle=color;ctx.lineWidth=3.2-ri*0.35;ctx.lineCap='round';
      ctx.shadowColor=color;ctx.shadowBlur=18;ctx.stroke();
    });
    ctx.restore();
    // توقيع ATLAS: قوس ذهبي رفيع مميز يمر بالكرة
    ctx.beginPath();
    for(let i=0;i<=60;i++){
      const u=i/60, ang=Math.PI*(0.08+u*0.84)+Math.sin(t*0.8)*0.05;
      const rad=R*(1.02+Math.sin(u*Math.PI)*(0.10+energy*0.12));
      const x=cx+Math.cos(ang)*rad, y=cy-Math.sin(ang)*rad*0.88;
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.strokeStyle='rgba(245,197,66,.72)';ctx.lineWidth=2.2;ctx.lineCap='round';
    ctx.shadowColor='#f5c542';ctx.shadowBlur=16;ctx.stroke();
    ctx.restore();
    requestAnimationFrame(frame);
  }
  frame();
})();
const micCtl=createMicController({
  Recognition: SR||null,
  stopSpeech: ()=>stopSpeaking(),   // يوقف صوت ليث/المتصفح ويبطل أي طلب صوت جارٍ
  onText: text=>{ if(text) setOrbState('listening','عم اسمعك…'); },
  onState: (st,msg)=>{
    if(st==='listening'){ setOrbState('listening',msg||'عم اسمعك… احكي'); startMicLevel(); }
    else if(st==='stopping') setOrbState('thinking',msg||'لحظة…');
    else { stopMicLevel(); if(panel.dataset.state!=='speaking' && panel.dataset.state!=='thinking') setOrbState('idle',msg||'اضغط الشكل وتكلّم'); }
  },
  onSubmit: text=>{ stopMicLevel(); send(text); },
  onError: (msg,code)=>{ stopMicLevel(); setOrbState('idle',msg,true); }
});
if(orb) orb.onclick=()=>{
  userInteracted=true; ensureAudioCtx();
  if(micCtl.isListening()){ micCtl.stop(); return; }
  if(panel.dataset.state==='speaking'){ stopSpeaking(); return; }
  if(!window.isSecureContext){
    setOrbState('idle','المايك بيشتغل بس على رابط آمن HTTPS. افتح الموقع بـ Chrome أو Edge على HTTPS واسمح بالمايك.',true);
    return;
  }
  setOrbState('thinking','عم جهّز المايك…');
  micCtl.start();
};

if(LOG_URL) add('للعلم: هالمحادثة بتنحفظ عند صاحب الموقع.');
setOrbState('idle','اضغط الشكل وتكلّم'); state.asked.push('feeling');

window.Rafiq.loadedSections=()=>[...loaded.keys()];
window.Rafiq.route=(txt)=>routeSections(txt);
return {
  close(){ clearTimeout(idle); stopSpeaking(); micCtl.abort(); stopMicLevel(); },
  resume(){ setOrbState('idle','اضغط الشكل وتكلّم'); }
};
}
})();
