(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const svgNS = 'http://www.w3.org/2000/svg';
  const SCALE_DEFAULT = 12;
  const ZONES = {
    public:{label:'عام',color:'#2563eb'}, private:{label:'خاص',color:'#7c3aed'}, service:{label:'خدمي',color:'#d97706'}, staff:{label:'موظفون',color:'#0d9488'}, circulation:{label:'حركة وانتقال',color:'#64748b'}, learning:{label:'تعلم / نشاط',color:'#4f46e5'}, support:{label:'دعم وتخزين',color:'#b45309'}, outdoor:{label:'خارجي',color:'#16a34a'}, display:{label:'عرض',color:'#0891b2'}
  };
  const PROGRAMS = {
    residential:{title:'سكني',spaces:[['مدخل',10,'circulation',1],['معيشة',34,'public',1],['طعام',16,'public',1],['مطبخ',14,'service',1],['غرفة نوم رئيسية',24,'private',1],['حمام رئيسي',8,'private',1],['غرفة نوم 2',16,'private',1],['غرفة نوم 3',14,'private',0],['حمام مشترك',6,'service',1],['غرفة غسيل',6,'service',0],['شرفة',12,'outdoor',0],['موقف سيارة',28,'service',0]]},
    commercial:{title:'تجاري ومحلات',spaces:[['مدخل / واجهة',18,'public',1],['منطقة بيع',90,'public',1],['كاشير',10,'public',1],['عرض منتجات',35,'display',1],['مخزن',22,'support',1],['إدارة',14,'staff',0],['استراحة موظفين',12,'staff',0],['دورات مياه',12,'service',1],['تحميل وتنزيل',20,'service',0],['ممرات',24,'circulation',1]]},
    cultural:{title:'ثقافي',spaces:[['مدخل وساحة استقبال',30,'public',1],['بهو مركزي',70,'public',1],['قاعة متعددة الاستخدام',110,'display',1],['ورش فنية',55,'learning',1],['مكتبة / قراءة',45,'learning',1],['قاعة محاضرات',80,'display',0],['إدارة',24,'staff',0],['مستودع',18,'support',0],['مقهى',35,'public',0],['دورات مياه',20,'service',1],['فناء خارجي',80,'outdoor',0]]},
    community:{title:'اجتماعي ومجتمعي',spaces:[['مدخل واستقبال',24,'public',1],['قاعة تجمع',90,'public',1],['قاعة أنشطة',65,'learning',1],['غرفة اجتماعات',24,'learning',0],['استشارات',18,'private',0],['إدارة',24,'staff',1],['مطبخ تحضيري',18,'service',0],['مخزن',14,'support',0],['دورات مياه',18,'service',1],['حديقة / ساحة',100,'outdoor',0]]},
    mixed:{title:'مختلط الاستخدامات',spaces:[['مدخل عام',28,'public',1],['محلات تجارية',100,'public',1],['مكاتب',90,'staff',1],['شقق سكنية',160,'private',1],['ردهة مشتركة',55,'circulation',1],['مطعم / مقهى',65,'public',0],['خدمات مشتركة',38,'service',1],['مواقف',180,'support',0],['فناء',70,'outdoor',0]]},
    admin:{title:'إداري ومكاتب',spaces:[['استقبال',24,'public',1],['انتظار',20,'public',1],['مكاتب مفتوحة',100,'staff',1],['مكاتب إدارية',48,'staff',1],['اجتماعات',32,'learning',1],['أرشيف',18,'support',0],['استراحة موظفين',22,'staff',0],['خدمات وطباعة',14,'support',0],['دورات مياه',16,'service',1],['غرفة تقنية',12,'service',0]]},
    museum:{title:'متحف',spaces:[['مدخل وتذاكر',28,'public',1],['بهو',75,'public',1],['معرض دائم',180,'display',1],['معرض مؤقت',110,'display',1],['تعليم وتفاعل',60,'learning',0],['مخزن مقتنيات',50,'support',1],['ترميم وتحضير',34,'service',0],['تحميل مقتنيات',22,'service',0],['إدارة',28,'staff',0],['متجر',25,'public',0],['مقهى',40,'public',0],['دورات مياه',20,'service',1]]},
    exhibition:{title:'معارض',spaces:[['مدخل وتسجيل',24,'circulation',1],['بهو تمهيدي',55,'public',1],['قاعة عرض رئيسية',180,'display',1],['قاعة عرض مرنة',130,'display',0],['قاعة مؤتمرات',90,'display',0],['مخزن تجهيزات',35,'support',1],['تحميل وتنزيل',28,'service',1],['خدمات تقنية',20,'service',0],['إدارة',24,'staff',0],['مقهى',40,'public',0],['دورات مياه',24,'service',1]]},
    education:{title:'تعليمي',spaces:[['مدخل',20,'circulation',1],['استقبال وإدارة',30,'public',1],['صفوف تعليمية',150,'learning',1],['مختبرات',70,'learning',1],['تحضير ومخازن مختبر',22,'support',0],['مكتبة',55,'learning',1],['غرف مدرسين',35,'staff',0],['قاعة متعددة',90,'display',0],['كافتيريا',50,'public',0],['دورات مياه',30,'service',1],['ساحة / ملعب',120,'outdoor',0]]},
    hospitality:{title:'فندقي وضيافة',spaces:[['مدخل',18,'circulation',1],['ردهة واستقبال',75,'public',1],['غرف نزلاء',180,'private',1],['ممرات ونواة حركة',65,'circulation',1],['مطعم',85,'public',1],['مطبخ',45,'service',1],['خدمات طوابق',25,'support',0],['مغسلة',24,'service',0],['إدارة',25,'staff',0],['تحميل وخدمة',20,'service',0],['نادي / مرافق',65,'public',0]]}
  };
  const AREA_MAX=10000, HISTORY_LIMIT=40;
  const state={projectType:'residential',title:'مشروع معماري جديد',floors:2,coverage:45,site:{width:55,depth:36,road:'south',north:'north',sun:'south',wind:'west',noise:'south',view:'north'},rooms:[],objects:[],selectedId:null,selectedIds:[],tool:'select',layout:'balanced',layerVis:{site:false,zoning:true,analysis:true,annotation:true,graphics:true,environment:true},zoom:1,history:[],future:[],drawing:null,drag:null,pathDraft:null,pathGesture:null,treeBrushGesture:null,marquee:null,pxPerM:9,siteBox:{x:170,y:100,w:860,h:560},hasGenerated:false};
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const uid = prefix => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function normalizeSelection(){
    const valid=new Set(state.objects.map(o=>o.id));
    let ids=Array.isArray(state.selectedIds)?state.selectedIds.filter((id,i,a)=>valid.has(id)&&a.indexOf(id)===i):[];
    if(state.selectedId&&!valid.has(state.selectedId))state.selectedId=null;
    if(state.selectedId&&!ids.includes(state.selectedId)&&ids.length===0)ids=[state.selectedId];
    if(!state.selectedId&&ids.length)state.selectedId=ids[ids.length-1];
    if(state.selectedId&&!ids.includes(state.selectedId))ids.push(state.selectedId);
    state.selectedIds=ids;
    if(!ids.length)state.selectedId=null;
  }
  function selectedObjectIds(){normalizeSelection();return state.selectedIds.slice();}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normSide=side=>({north:'شمال',south:'جنوب',east:'شرق',west:'غرب',none:'غير محدد'}[side]||side);
  function zoneGroup(zone){if(zone==='support')return 'service';if(zone==='display'||zone==='learning')return 'public';return zone||'public';}
  function pushHistory(){const snap=JSON.stringify({projectType:state.projectType,title:state.title,floors:state.floors,coverage:state.coverage,site:state.site,rooms:state.rooms,objects:state.objects,selectedId:state.selectedId,selectedIds:state.selectedIds,layout:state.layout,pxPerM:state.pxPerM,siteBox:state.siteBox,hasGenerated:state.hasGenerated});state.history.push(snap);if(state.history.length>HISTORY_LIMIT)state.history.shift();state.future=[];updateHistoryButtons();}
  function restoreSnapshot(snap){const d=JSON.parse(snap);Object.assign(state,d);renderAll();}
  function undo(){if(!state.history.length)return;state.future.push(JSON.stringify({projectType:state.projectType,title:state.title,floors:state.floors,coverage:state.coverage,site:state.site,rooms:state.rooms,objects:state.objects,selectedId:state.selectedId,selectedIds:state.selectedIds,layout:state.layout,pxPerM:state.pxPerM,siteBox:state.siteBox,hasGenerated:state.hasGenerated}));restoreSnapshot(state.history.pop());updateHistoryButtons();}
  function redo(){if(!state.future.length)return;state.history.push(JSON.stringify({projectType:state.projectType,title:state.title,floors:state.floors,coverage:state.coverage,site:state.site,rooms:state.rooms,objects:state.objects,selectedId:state.selectedId,selectedIds:state.selectedIds,layout:state.layout,pxPerM:state.pxPerM,siteBox:state.siteBox,hasGenerated:state.hasGenerated}));restoreSnapshot(state.future.pop());updateHistoryButtons();}
  function updateHistoryButtons(){ $('dl-undo').disabled=!state.history.length;$('dl-redo').disabled=!state.future.length; }
  function status(msg){$('dl-status-text').textContent=msg;}
  function svgEl(tag,attrs={},content=''){const e=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>{if(v!==undefined&&v!==null)e.setAttribute(k,String(v));});if(content!==undefined&&content!==null)e.textContent=content;return e;}
  function makeObject(type,props={}){return Object.assign({id:uid('obj'),type,x:480,y:320,w:140,h:90,rotation:0,fill:'#dbeafe',stroke:'#2563eb',strokeWidth:2,arrowSize:12,opacity:.82,dash:'solid',label:'',fontSize:18,layer:'graphics',role:'graphic',locked:false,showArea:false},props);}

  function loadProgram(type){state.projectType=type;const p=PROGRAMS[type]||PROGRAMS.residential;state.rooms=p.spaces.map(([name,area,zone,on])=>({id:uid('room'),name,area,zone,selected:!!on}));$('dl-board-title').textContent=`${p.title} — مخطط الموقع والتنظيم الوظيفي`;$('dl-project-type').value=type;renderRoomList();updateStats();}
  function renderRoomList(){const host=$('dl-space-list');host.innerHTML=state.rooms.map(r=>`<label class="dl-room"><input type="checkbox" data-room-check="${esc(r.id)}" ${r.selected?'checked':''}><span><strong>${esc(r.name)}</strong><small>${(ZONES[r.zone]||ZONES.public).label}</small></span><input type="number" min="1" max="${AREA_MAX}" step="0.5" data-room-area="${esc(r.id)}" value="${Number(r.area)||1}" ${r.selected?'':'disabled'}></label>`).join('');updateStats();}
  function selectedRooms(){return state.rooms.filter(r=>r.selected&&Number(r.area)>0);}
  function totalArea(){return selectedRooms().reduce((s,r)=>s+(Number(r.area)||0),0);}
  function polygonArea(points){if(!Array.isArray(points)||points.length<3)return 0;let sum=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];sum+=a.x*b.y-b.x*a.y;}return Math.abs(sum)/2;}
  function objectAreaM2(o){if(!o||!['rect','circle','ellipse','triangle','free'].includes(o.type)||o.type==='free'&&o.closed===false)return 0;let area=0;if(o.type==='rect')area=o.w*o.h;else if(o.type==='circle')area=Math.PI*Math.pow(Math.min(o.w,o.h)/2,2);else if(o.type==='ellipse')area=Math.PI*(o.w/2)*(o.h/2);else if(o.type==='triangle')area=.5*o.w*o.h;else if(o.type==='free')area=polygonArea((o.points||[]).map(p=>({x:p.x*o.w,y:p.y*o.h})));return Math.max(0,area/(state.pxPerM*state.pxPerM));}
  function updateStats(){
    // Count each occupied area once: generated rooms replace their enclosing zone blobs.
    const items=state.objects.filter(o=>objectAreaM2(o)>.01&&state.layerVis[o.layer]!==false&&!['zone-region','courtyard'].includes(o.role));
    const total=items.reduce((sum,o)=>sum+objectAreaM2(o),0);
    $('dl-stat-rooms').textContent=items.length;
    $('dl-stat-area').textContent=`${total.toFixed(1)} m²`;
    if(items.length){
      let start=0;const stops=[];items.forEach(o=>{const pct=total?objectAreaM2(o)/total*100:0;const color=/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:'#94a3b8';stops.push(`${color} ${start.toFixed(2)}% ${(start+pct).toFixed(2)}%`);start+=pct;});
      const keys=items.map(o=>{const a=objectAreaM2(o),pct=total?a/total*100:0,c=/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:'#94a3b8';const name=(o.label||'').trim()||'مساحة دون تسمية';return `<div class="dl-donut-key"><span class="dl-donut-swatch" style="background:${c}"></span><b title="${esc(name)}">${esc(name)}</b><small>${pct.toFixed(1)}% · ${a.toFixed(1)} m²</small></div>`;}).join('');
      $('dl-area-chart').innerHTML=`<div class="dl-donut-wrap"><div class="dl-donut" style="--dl-donut-stops:${stops.join(',')}"><div class="dl-donut-center"><strong>${items.length}</strong><small>مساحة</small></div></div></div>`;
      $('dl-area-legend').innerHTML=`<div class="dl-donut-legend">${keys}</div><div class="dl-insight" style="margin-top:8px">النسب مرتبطة مباشرة بمساحات الأشكال وألوانها وأسمائها؛ غيّر اللون أو الاسم من خصائص الشكل لتتحدث الدائرة تلقائياً.</div>`;
    }else{$('dl-area-chart').innerHTML='<div class="dl-inspector-empty">ارسم مساحة أو أضف فراغاً لتظهر دائرة النسب هنا.</div>';$('dl-area-legend').innerHTML='';}
    const insights=[];if(items.length){const largest=items.slice().sort((a,b)=>objectAreaM2(b)-objectAreaM2(a))[0];insights.push(`أكبر مساحة مرسومة حالياً: ${(largest.label||'مساحة دون تسمية')} (${objectAreaM2(largest).toFixed(1)} م²).`);if(items.length>1)insights.push(`تتضمن الدائرة ${items.length} مساحات. أسماء الأجزاء وألوانها مأخوذة من خصائص الأشكال نفسها.`);}else insights.push('أضف شكلاً مساحياً، ثم اختر لونه واكتب اسمه لتظهر نسبته في الدائرة.');
    $('dl-design-insights').innerHTML=insights.map(t=>`<div class="dl-insight">${esc(t)}</div>`).join('');
    const siteStat=$('dl-stat-site');if(siteStat)siteStat.textContent='—';const ratio=$('dl-stat-ratio');if(ratio)ratio.textContent='—';
  }
  function readSiteInputs(includeDimensions=true){state.title=$('dl-project-title').value.trim()||'مشروع معماري جديد';state.floors=clamp(Number($('dl-floors').value)||1,1,80);state.coverage=clamp(Number($('dl-coverage').value)||45,1,100);if(includeDimensions){state.site.width=clamp(Number($('dl-site-width').value)||55,8,300);state.site.depth=clamp(Number($('dl-site-depth').value)||36,8,300);if($('dl-site-shape').value==='square'){const side=Math.min(state.site.width,state.site.depth);state.site.width=side;state.site.depth=side;$('dl-site-width').value=side;$('dl-site-depth').value=side;}}state.site.road=$('dl-road-side').value;state.site.north=$('dl-north-side').value;state.site.sun=$('dl-sun-side').value;state.site.wind=$('dl-wind-side').value;state.site.noise=$('dl-noise-side').value;state.site.view=$('dl-view-side').value;}
  function setPanel(name){document.querySelectorAll('[data-dl-panel]').forEach(b=>b.classList.toggle('active',b.dataset.dlPanel===name));['program','site','layers'].forEach(n=>$(`dl-panel-${n}`).classList.toggle('dl-hidden',n!==name));$('dl-step-label').textContent=({program:'01 / 03',site:'02 / 03',layers:'03 / 03'})[name];}
  document.querySelectorAll('[data-dl-panel]').forEach(b=>b.addEventListener('click',()=>setPanel(b.dataset.dlPanel)));

  function calcSiteBox(){state.siteBox={x:170,y:100,w:860,h:560};return state.siteBox;}
  function roomRegions(groups,box,mode){const keys=groups.map(g=>g.key),n=keys.length,regions={};if(!n)return regions;const pad=18,gap=10,x=box.x+pad,y=box.y+pad,w=box.w-pad*2,h=box.h-pad*2;
    if(mode==='linear'){const rowH=(h-gap*(n-1))/n;keys.forEach((k,i)=>regions[k]={x,y:y+i*(rowH+gap),w,h:rowH});}
    else if(mode==='courtyard'){const cx=x+w*.34,cy=y+h*.32,cw=w*.32,ch=h*.36;regions.courtyard={x:cx,y:cy,w:cw,h:ch};const slots=[{x,y,w:w*.32,h:h*.32},{x:x+w*.68,y,w:w*.32,h:h*.32},{x,y:y+h*.68,w:w*.32,h:h*.32},{x:x+w*.68,y:y+h*.68,w:w*.32,h:h*.32},{x:x+w*.34,y,w:w*.32,h:h*.27},{x:x+w*.34,y:y+h*.73,w:w*.32,h:h*.27}];keys.forEach((k,i)=>regions[k]=slots[i%slots.length]);}
    else {const cols=n<=2?n:3,rows=Math.ceil(n/cols),cw=(w-gap*(cols-1))/cols,ch=(h-gap*(rows-1))/rows;keys.forEach((k,i)=>{const col=i%cols,row=Math.floor(i/cols);regions[k]={x:x+col*(cw+gap),y:y+row*(ch+gap),w:cw,h:ch};});}
    return regions;
  }
  function pushObj(o){state.objects.push(o);return o;}
  function addText(label,x,y,props={}){return pushObj(makeObject('text',Object.assign({x,y,w:160,h:30,label,fill:'#1e3a8a',stroke:'none',strokeWidth:0,opacity:1,fontSize:15,layer:'annotation',role:'label',locked:true},props)));}
  function addArrow(label,x1,y1,x2,y2,props={}){return pushObj(makeObject('line',Object.assign({x:x1,y:y1,w:x2-x1,h:y2-y1,label,fill:'none',stroke:'#2563eb',strokeWidth:4,opacity:.95,dash:'solid',arrow:true,layer:'analysis',role:'site-analysis',locked:true},props)));}
  function sidePoint(side,box,offset=0){if(side==='north')return{x:box.x+box.w/2,y:box.y-offset};if(side==='south')return{x:box.x+box.w/2,y:box.y+box.h+offset};if(side==='east')return{x:box.x+box.w+offset,y:box.y+box.h/2};return{x:box.x-offset,y:box.y+box.h/2};}
  function addRoad(box,side){const p=sidePoint(side,box,32);let o;if(side==='north'||side==='south')o=makeObject('rect',{x:box.x-15,y:p.y-18,w:box.w+30,h:36,fill:'#64748b',stroke:'#475569',strokeWidth:1,opacity:.8,label:'شارع رئيسي',layer:'analysis',role:'site-road',locked:true});else o=makeObject('rect',{x:p.x-18,y:box.y-15,w:36,h:box.h+30,fill:'#64748b',stroke:'#475569',strokeWidth:1,opacity:.8,label:'شارع رئيسي',layer:'analysis',role:'site-road',locked:true});pushObj(o);addText('شارع رئيسي',p.x-45,p.y+4,{fill:'#fff',fontSize:12,role:'site-road-label',layer:'analysis'});}
  function addNorthMarker(){const nx=1090,ny=115;const northVec={north:[0,-42],south:[0,42],east:[42,0],west:[-42,0]}[state.site.north]||[0,-42];pushObj(makeObject('line',{x:nx-northVec[0]*.15,y:ny+50-northVec[1]*.15,w:northVec[0],h:northVec[1],label:'N',fill:'none',stroke:'#0f172a',strokeWidth:4,arrow:true,layer:'site',role:'north-arrow',locked:true}));addText('N',nx+northVec[0]-6,ny+8+northVec[1],{fontSize:19,fill:'#0f172a',role:'north-label',layer:'site'});}
  function generateSiteBase(){const b=calcSiteBox();state.siteBox=b;return b;}
  function generateSiteLayers(){const notes=['أضف الشمس أو الرياح أو الضوضاء من شريط الأدوات عند الحاجة.','يمكن تحريك عناصر البيئة وتكبيرها وإخفاؤها من طبقة البيئة.'];$('dl-site-insights').innerHTML=notes.map(n=>`<div class=\"dl-insight\">${esc(n)}</div>`).join('');}
  function createZoning(mode='balanced',keepAnnotations=true){
    readSiteInputs();const rooms=selectedRooms();if(!rooms.length){status('اختر مساحة واحدة على الأقل من قائمة البرنامج قبل توليد المخطط.');return;}pushHistory();state.layout=mode;document.querySelectorAll('[data-layout]').forEach(b=>b.classList.toggle('active',b.dataset.layout===mode));state.objects=[];const b=generateSiteBase();
    const grouped={};rooms.forEach(r=>{const key=zoneGroup(r.zone);(grouped[key]||(grouped[key]=[])).push(r);});const groups=Object.entries(grouped).map(([key,list])=>({key,list,area:list.reduce((sum,r)=>sum+r.area,0)}));const regions=roomRegions(groups,b,mode);
    if(mode==='courtyard'&&regions.courtyard){const c=regions.courtyard;pushObj(makeObject('rect',{x:c.x,y:c.y,w:c.w,h:c.h,fill:'#e8f1e9',stroke:'#a3b8a7',strokeWidth:1.2,opacity:.62,label:'',layer:'zoning',role:'courtyard',locked:false,showArea:false}));}
    const neutralPalette=['#dce8df','#dce5ef','#eee6d7','#e8e0ef','#d8e9e8','#f0e2df','#e5e8d5','#e3e4ef'];
    groups.forEach((g,gi)=>{const r=regions[g.key]||regions[Object.keys(regions)[0]];if(!r)return;const color=neutralPalette[gi%neutralPalette.length];
      pushObj(makeObject('rect',{x:r.x,y:r.y,w:r.w,h:r.h,fill:color,stroke:'#94a3b8',strokeWidth:1.1,opacity:.26,label:'',layer:'zoning',role:'zone-region',locked:false,showArea:false}));
      const roomCount=g.list.length,cols=Math.max(1,Math.ceil(Math.sqrt(roomCount*r.w/Math.max(1,r.h)))),rows=Math.ceil(roomCount/cols),gap=8,cellW=(r.w-16-gap*(cols-1))/cols,cellH=(r.h-16-gap*(rows-1))/rows;
      g.list.forEach((room,i)=>{const col=i%cols,row=Math.floor(i/cols),weight=clamp(Math.sqrt(room.area/Math.max(...g.list.map(x=>x.area))),.55,1);const rw=Math.max(38,cellW*(.72+.22*weight)),rh=Math.max(30,cellH*(.68+.26*weight));const x=r.x+8+col*(cellW+gap)+(cellW-rw)/2,y=r.y+8+row*(cellH+gap)+(cellH-rh)/2;const obj=makeObject('rect',{x,y,w:rw,h:rh,fill:color,stroke:'#8295a7',strokeWidth:1.2,opacity:.30,label:'',layer:'zoning',role:'program-room',roomId:room.id,roomName:'',areaM2:Number(room.area),zone:room.zone,locked:false,corner:4,showArea:false});pushObj(obj);});
    });
    if(keepAnnotations)generateSiteLayers();state.hasGenerated=true;$('dl-canvas-empty').classList.add('dl-hidden');$('dl-board-title').textContent=`${state.title} — ${mode==='balanced'?'تنظيم متوازن':mode==='linear'?'تنظيم خطي':'تنظيم حول فناء'}`;$('dl-board-subtitle').textContent=`${rooms.length} مساحة قابلة للتحرير • ${Math.round(totalArea())} م² • ${state.site.width} × ${state.site.depth} م`;state.selectedId=null;state.selectedIds=[];renderAll();updateStats();status('تم توليد المخطط بمساحات فارغة قابلة للتحرير والتسمية والتلوين.');
  }
  function createAlternatives(){readSiteInputs();createZoning('balanced');const first=clone(state.objects);createZoning('linear');const second=clone(state.objects);createZoning('courtyard');const third=clone(state.objects);const choices=[{name:'بديل A · متوازن',mode:'balanced',objects:first},{name:'بديل B · خطي',mode:'linear',objects:second},{name:'بديل C · فناء مركزي',mode:'courtyard',objects:third}];$('dl-design-insights').innerHTML=choices.map(c=>`<div class="dl-insight"><b>${c.name}</b><br>يتضمن ${c.objects.filter(o=>o.role==='program-room').length} فراغاً موزعاً وفق نمط ${c.mode==='balanced'?'متوازن':c.mode==='linear'?'خطي':'فناء مركزي'}.</div>`).join('')+'<button type="button" class="dl-mini-btn" id="dl-restore-a">تحميل البديل A</button> <button type="button" class="dl-mini-btn" id="dl-restore-b">تحميل البديل B</button> <button type="button" class="dl-mini-btn" id="dl-restore-c">تحميل البديل C</button>';$('dl-restore-a').onclick=()=>restoreAlternative(first,'balanced');$('dl-restore-b').onclick=()=>restoreAlternative(second,'linear');$('dl-restore-c').onclick=()=>restoreAlternative(third,'courtyard');status('أنشأنا ثلاثة بدائل. اختر البديل الذي تريد متابعة تطويره.');}
  function restoreAlternative(objects,mode){pushHistory();state.objects=clone(objects);state.layout=mode;state.hasGenerated=true;state.selectedId=null;state.selectedIds=[];renderAll();}
  function addManualObject(type,x=560,y=360,extra={}){pushHistory();let o;
    if(type==='tree')o=makeObject('tree',{x:x-28,y:y-28,w:56,h:56,fill:'#9dbd75',stroke:'#6e8e55',strokeWidth:1.4,label:'',layer:'graphics',treeStyle:extra.treeStyle||'canopy',showArea:false});
    else if(type==='symbol')o=makeObject('symbol',{x:x-22,y:y-22,w:44,h:44,fill:'#64748b',stroke:'#475569',strokeWidth:1.5,label:'',symbol:extra.symbol||'person',layer:'graphics',showArea:false});
    else if(type==='view')o=makeObject('view',{x:x-85,y:y-100,w:170,h:200,fill:'#334155',stroke:'#334155',strokeWidth:1.2,label:'',layer:'environment',role:'environment-view',intensity:.9,showArea:false});
    else if(type==='text')o=makeObject('text',{x,y,w:180,h:35,label:'اكتب ملاحظة',fontSize:20,fill:'#0f172a',stroke:'none',strokeWidth:0,opacity:1,layer:'annotation',showArea:false});
    else if(type==='rect')o=makeObject('rect',{x,y,w:140,h:90,label:'',fill:'#dce8ef',stroke:'#64748b',layer:'graphics',role:'space-area',showArea:true});
    else if(type==='circle')o=makeObject('circle',{x,y,w:90,h:90,label:'',fill:'#dce8ef',stroke:'#64748b',layer:'graphics',role:'space-area',showArea:true});
    else if(type==='ellipse')o=makeObject('ellipse',{x,y,w:150,h:90,label:'',fill:'#dce8ef',stroke:'#64748b',layer:'graphics',role:'space-area',showArea:true});
    else if(type==='triangle')o=makeObject('triangle',{x,y,w:120,h:100,label:'',fill:'#dce8ef',stroke:'#64748b',layer:'graphics',role:'space-area',showArea:true});
    else if(type==='road')o=makeObject('road',{x,y,w:220,h:0,label:'',fill:'#64748b',stroke:'#475569',strokeWidth:2,roadWidth:42,roadDirection:'two',layer:'analysis',role:'site-road',showArea:false});
    else o=makeObject('line',{x,y,w:150,h:0,label:'',fill:'none',stroke:'#2563eb',strokeWidth:3,arrow:true,arrowSize:14,dash:'solid',layer:'annotation',showArea:false});
    pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];state.tool='select';renderAll();setTool('select');status('أضيف العنصر. عدّل أبعاده ولونه وخصائصه من لوحة الخصائص.');
  }

  function areaLabelMarkup(o){
    if(o.showArea===false||!['rect','circle','ellipse','triangle','free'].includes(o.type)||o.role==='program-room')return '';
    const area=objectAreaM2(o),label=String(o.label||'').trim(),fs=clamp(Math.min(o.w/8,o.h/3.5),8,16),cx=o.w/2,cy=o.h/2;
    const first=label?`<tspan x="${cx}" y="${cy-fs*.42}">${esc(label)}</tspan>`:'';
    const areaY=label?cy+fs*.85:cy+fs*.28;
    return `<text x="${cx}" y="${areaY}" text-anchor="middle" dominant-baseline="middle" font-size="${Math.max(8,fs*.86)}" fill="#172554" font-weight="850" pointer-events="none">${first}<tspan x="${cx}" y="${areaY}" font-size="${Math.max(8,fs*.86)}" fill="#334155">${area.toFixed(1)} m²</tspan></text>`;
  }
  function penPathFor(o,includePreview=true){
    let pts=(o.points||[]).map(p=>({x:p.x*o.w,y:p.y*o.h}));
    if(includePreview&&state.pathDraft&&state.pathDraft.id===o.id&&state.pathDraft.preview){const p=state.pathDraft.preview,last=pts[pts.length-1];if(!last||Math.hypot(p.x-o.x-last.x,p.y-o.y-last.y)>2)pts.push({x:p.x-o.x,y:p.y-o.y});}
    pts=pts.filter((p,i)=>!i||Math.hypot(p.x-pts[i-1].x,p.y-pts[i-1].y)>1.2);
    if(pts.length<2)return '';
    let d=`M ${pts[0].x} ${pts[0].y}`;
    if(o.smooth&&pts.length>2){
      const a=pts[0],z=pts[pts.length-1],len=Math.hypot(z.x-a.x,z.y-a.y)||1;
      let maxDev=0;for(let i=1;i<pts.length-1;i++){const cross=Math.abs((z.x-a.x)*(a.y-pts[i].y)-(a.x-pts[i].x)*(z.y-a.y))/len;maxDev=Math.max(maxDev,cross);}
      if(maxDev<=Math.max(3.2,len*.018)){d+=` L ${z.x} ${z.y}`;}
      else{
        for(let i=0;i<pts.length-1;i++){
          const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
          const c1={x:p1.x+(p2.x-p0.x)/6,y:p1.y+(p2.y-p0.y)/6};
          const c2={x:p2.x-(p3.x-p1.x)/6,y:p2.y-(p3.y-p1.y)/6};
          d+=` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
        }
      }
    }else{d+=' '+pts.slice(1).map(p=>`L ${p.x} ${p.y}`).join(' ');}
    if(o.type==='free'&&o.closed)d+=' Z';return d;
  }

  function roadArrowMarkup(o,markerId,fraction,reverse=false,length=24,strokeWidth=2.5){
    const pts=(o.points||[]).map(p=>({x:p.x*o.w,y:p.y*o.h}));if(pts.length<2)return '';
    const segments=[];let total=0;
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],len=Math.hypot(b.x-a.x,b.y-a.y);if(len>.01){segments.push({a,b,len,start:total});total+=len;}}
    if(!total)return '';
    const target=clamp(fraction,0,1)*total;let seg=segments[segments.length-1];
    for(const item of segments){if(target<=item.start+item.len){seg=item;break;}}
    const t=clamp((target-seg.start)/seg.len,0,1),cx=seg.a.x+(seg.b.x-seg.a.x)*t,cy=seg.a.y+(seg.b.y-seg.a.y)*t;
    let ux=(seg.b.x-seg.a.x)/seg.len,uy=(seg.b.y-seg.a.y)/seg.len;if(reverse){ux=-ux;uy=-uy;}
    const half=length/2,x1=cx-ux*half,y1=cy-uy*half,x2=cx+ux*half,y2=cy+uy*half;
    return `<path d="M ${x1} ${y1} L ${x2} ${y2}" fill="none" stroke="#f8fafc" stroke-width="${strokeWidth}" stroke-linecap="round" marker-end="url(#${markerId})"/>`;
  }

  function variablePenOutline(o){
    const pts=(o.points||[]).map((p,i)=>({x:p.x*o.w,y:p.y*o.h,width:clamp(Number(o.widths?.[i])||1,.18,5)}));if(pts.length<2)return '';
    const samples=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];const steps=Math.max(3,Math.min(12,Math.ceil(Math.hypot(c.x-b.x,c.y-b.y)/10)));for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t;const x=.5*((2*b.x)+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3);const y=.5*((2*b.y)+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3);const width=b.width+(c.width-b.width)*t;samples.push({x,y,width});}}samples.push(pts[pts.length-1]);
    const left=[],right=[],base=Math.max(.4,Number(o.strokeWidth)||3);for(let i=0;i<samples.length;i++){const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,r=base*samples[i].width/2;left.push([samples[i].x+nx*r,samples[i].y+ny*r]);right.push([samples[i].x-nx*r,samples[i].y-ny*r]);}
    const head=pts[pts.length-1],prev=pts[pts.length-2],ang=Math.atan2(head.y-prev.y,head.x-prev.x),arrow=o.arrow!==false?Math.max(7,Number(o.arrowSize)||12):0;
    if(arrow){const wing=Math.max(4,arrow*.58),tip={x:head.x+Math.cos(ang)*arrow,y:head.y+Math.sin(ang)*arrow};left.push([head.x+Math.cos(ang+Math.PI/2)*wing,head.y+Math.sin(ang+Math.PI/2)*wing]);right.push([head.x+Math.cos(ang-Math.PI/2)*wing,head.y+Math.sin(ang-Math.PI/2)*wing]);left.push([tip.x,tip.y]);}
    return 'M '+left.map(p=>p.join(' ')).join(' L ')+' L '+right.reverse().map(p=>p.join(' ')).join(' L ')+' Z';
  }
  function objectPoint(o,p){const a=(o.rotation||0)*Math.PI/180,cx=o.x+o.w/2,cy=o.y+o.h/2,dx=p.x-cx,dy=p.y-cy;return{x:(dx*Math.cos(a)+dy*Math.sin(a))+o.w/2,y:(-dx*Math.sin(a)+dy*Math.cos(a))+o.h/2};}
  function snapPenStart(p){let best=null,dist=15;for(const candidate of state.objects){if(candidate.type!=='pen')continue;const points=candidate.points||[];if(!points.length)continue;for(const idx of points.keys()){const q=points[idx],a=candidate.rotation||0,cx=candidate.x+candidate.w/2,cy=candidate.y+candidate.h/2,lx=q.x*candidate.w-candidate.w/2,ly=q.y*candidate.h-candidate.h/2,x=cx+lx*Math.cos(a*Math.PI/180)-ly*Math.sin(a*Math.PI/180),y=cy+lx*Math.sin(a*Math.PI/180)+ly*Math.cos(a*Math.PI/180),d=Math.hypot(p.x-x,p.y-y);if(d<dist){dist=d;best={x,y,group:candidate.linkGroup||candidate.id};}}}return best;}
  function changePenWidthAt(o,p,delta){
    if(!o||o.type!=='pen')return;const local=objectPoint(o,p),pts=o.points||[];if(pts.length<2)return;
    if(!Array.isArray(o.widths)||o.widths.length!==pts.length)o.widths=pts.map(()=>1);
    let best=Infinity,segment=0,ratio=0;
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],ax=a.x*o.w,ay=a.y*o.h,bx=b.x*o.w,by=b.y*o.h,dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy||1;
      const t=clamp(((local.x-ax)*dx+(local.y-ay)*dy)/len2,0,1),qx=ax+t*dx,qy=ay+t*dy,d=Math.hypot(local.x-qx,local.y-qy);
      if(d<best){best=d;segment=i;ratio=t;}
    }
    if(best>56)return;
    let index;
    if(ratio<.08)index=segment;
    else if(ratio>.92)index=segment+1;
    else{const a=pts[segment],b=pts[segment+1],wA=Number(o.widths[segment])||1,wB=Number(o.widths[segment+1])||1;pts.splice(segment+1,0,{x:a.x+(b.x-a.x)*ratio,y:a.y+(b.y-a.y)*ratio});o.widths.splice(segment+1,0,wA+(wB-wA)*ratio);index=segment+1;}
    o.widths[index]=clamp((Number(o.widths[index])||1)+delta,.2,4.8);
    if(index>0)o.widths[index-1]=clamp((Number(o.widths[index-1])||1)+delta*.34,.2,4.8);
    if(index<o.widths.length-1)o.widths[index+1]=clamp((Number(o.widths[index+1])||1)+delta*.34,.2,4.8);
    renderAll();
  }

  function renderObj(o){
    const groupOpacity=isOrganicAreaShape(o)?1:(o.role==='program-room'?1:(o.opacity??1)),common=`data-id="${esc(o.id)}" data-type="${esc(o.type)}" class="dl-shape ${o.locked?'locked':''}" opacity="${groupOpacity}" transform="translate(${o.x} ${o.y}) rotate(${o.rotation||0} ${o.w/2} ${o.h/2})"`,stroke=o.stroke==='none'?'none':(o.stroke||'#2563eb'),sw=o.strokeWidth??1.5,dash=o.dash==='dash'?'8 6':o.dash==='dot'?'2 6':'';let inner='';
    const markerId=`dl-marker-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`,markerStartId=`${markerId}-start`,arrowSize=clamp(Number(o.arrowSize)||12,4,52),hasArrow=!!(o.arrow||o.doubleArrow),arrowDefs=hasArrow?`<defs><marker id="${markerId}" markerWidth="${arrowSize}" markerHeight="${arrowSize}" refX="${arrowSize*.82}" refY="${arrowSize*.5}" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L${arrowSize},${arrowSize*.5} L0,${arrowSize} z" fill="#ffffff" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/></marker><marker id="${markerStartId}" markerWidth="${arrowSize}" markerHeight="${arrowSize}" refX="${arrowSize*.82}" refY="${arrowSize*.5}" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L${arrowSize},${arrowSize*.5} L0,${arrowSize} z" fill="#ffffff" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/></marker></defs>`:'';
    const isSpaceBubble=isOrganicAreaShape(o),bubbleInset=clamp(Math.min(o.w,o.h)*.16,10,22),coreFill='#ffffff',bubbleColor=organicTint(/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:(stroke==='none'?'#64748b':stroke),o.opacity??1),gooArrowWidth=organicArrowWidth(o);
    if(isSpaceBubble){
      inner=organicSpaceCoreMarkup(o,bubbleColor,bubbleInset,coreFill);
    }
    else if(o.type==='rect'){
      inner=`<rect width="${o.w}" height="${o.h}" rx="${o.corner??7}" fill="${o.fill||'none'}" fill-opacity="${o.opacity??.82}" stroke="${stroke}" stroke-width="${sw}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
    }
    else if(o.type==='circle'){
      const r=Math.min(o.w,o.h)/2;
      inner=`<circle cx="${o.w/2}" cy="${o.h/2}" r="${r}" fill="${o.fill||'none'}" fill-opacity="${o.opacity??.82}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    else if(o.type==='ellipse'){
      const rx=o.w/2,ry=o.h/2;
      inner=`<ellipse cx="${rx}" cy="${ry}" rx="${rx}" ry="${ry}" fill="${o.fill||'none'}" fill-opacity="${o.opacity??.82}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    else if(o.type==='triangle'){
      inner=`<path d="M 0 ${o.h} L ${o.w/2} 0 L ${o.w} ${o.h} Z" fill="${o.fill||'none'}" fill-opacity="${o.opacity??.82}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    else if(o.type==='line'){
      const x1=o.reverseX?o.w:0,y1=o.reverseY?o.h:0,x2=o.reverseX?0:o.w,y2=o.reverseY?0:o.h,organic=!!(o.arrow||o.doubleArrow),lineColor=organic?'#ffffff':stroke,lineWidth=organic?gooArrowWidth*.54:sw;
      inner=`${arrowDefs}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" fill="none" stroke="${lineColor}" stroke-width="${lineWidth}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''} ${(o.arrow||o.doubleArrow)?`marker-end="url(#${markerId})"`:''} ${o.doubleArrow?`marker-start="url(#${markerStartId})"`:''}/>`;
      if(o.label&&o.role==='dimension')inner+=`<text x="${o.w/2}" y="-9" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">${esc(o.label)}</text>`;
    }
    else if(o.type==='road'){
      const rw=clamp(Number(o.roadWidth)||42,8,150),dir=o.roadDirection||'two';
      if(Array.isArray(o.points)&&o.points.length>=2){
        const d=penPathFor(o,true),roadMarkerId=`dl-road-marker-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`;
        const markerSize=clamp(rw*.42,8,18),arrowStroke=Math.max(2,rw*.065);
        const arrowDefs=`<defs><marker id="${roadMarkerId}" markerWidth="${markerSize}" markerHeight="${markerSize}" refX="${markerSize*.82}" refY="${markerSize/2}" orient="auto" markerUnits="userSpaceOnUse"><path d="M 0 0 L ${markerSize} ${markerSize/2} L 0 ${markerSize} Z" fill="#f8fafc"/></marker></defs>`;
        const forward=roadArrowMarkup(o,roadMarkerId,.34,false,Math.max(18,rw*.7),arrowStroke);
        const reverse=roadArrowMarkup(o,roadMarkerId,.68,true,Math.max(18,rw*.7),arrowStroke);
        inner=`${arrowDefs}<path d="${d}" fill="none" stroke="#475569" stroke-width="${rw+6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#8b929a" stroke-width="${rw}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#facc15" stroke-width="${Math.max(1.4,rw*.035)}" stroke-dasharray="${Math.max(6,rw*.22)} ${Math.max(5,rw*.18)}" stroke-linecap="butt"/>${dir==='one'?roadArrowMarkup(o,roadMarkerId,.52,false,Math.max(18,rw*.7),arrowStroke):forward+reverse}`;
      }else{
        const x1=o.reverseX?o.w:0,y1=o.reverseY?o.h:0,x2=o.reverseX?0:o.w,y2=o.reverseY?0:o.h,dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
        const arrow=(a,b)=>`<path d="M ${a.x-nx*rw*.19} ${a.y-ny*rw*.19} L ${b.x-nx*rw*.19} ${b.y-ny*rw*.19}" fill="none" stroke="#f8fafc" stroke-width="${Math.max(2,rw*.055)}" marker-end="url(#dl-arrow-gray)"/>`;
        const a={x:x1+dx*.22,y:y1+dy*.22},b={x:x1+dx*.78,y:y1+dy*.78},c={x:x1+dx*.78,y:y1+dy*.78},d={x:x1+dx*.22,y:y1+dy*.22};
        inner=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#475569" stroke-width="${rw+5}" stroke-linecap="butt"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8b929a" stroke-width="${rw}" stroke-linecap="butt"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#facc15" stroke-width="${Math.max(1.4,rw*.035)}" stroke-dasharray="${Math.max(6,rw*.22)} ${Math.max(5,rw*.18)}"/>${dir==='one'?arrow(a,b):arrow(a,b)+`<path d="M ${c.x+nx*rw*.19} ${c.y+ny*rw*.19} L ${d.x+nx*rw*.19} ${d.y+ny*rw*.19}" fill="none" stroke="#f8fafc" stroke-width="${Math.max(2,rw*.055)}" marker-end="url(#dl-arrow-gray)"/>`}`;
      }
    }
    else if(o.type==='pen'||o.type==='free'){
      const d=penPathFor(o,true),variable=o.type==='pen'&&Array.isArray(o.widths)&&o.widths.some(v=>Math.abs((Number(v)||1)-1)>.04),organicArrow=o.type==='pen'&&!!o.arrow;
      if(variable){
        const outline=variablePenOutline(o);
        if(organicArrow){const cx=o.w/2,cy=o.h/2,k=.56;inner=`${arrowDefs}<path d="${outline}" transform="translate(${cx*(1-k)} ${cy*(1-k)}) scale(${k})" fill="#ffffff" fill-rule="evenodd" stroke="none"/>`;
        }else inner=`<path d="${outline}" fill="${stroke}" fill-rule="evenodd" stroke="none"/>`;
        if(o.linkedStart&&!organicArrow){const p=(o.points||[])[0];if(p)inner+=`<circle cx="${p.x*o.w}" cy="${p.y*o.h}" r="${Math.max(2,sw*.9)}" fill="${stroke}"/>`;}
      }
      else {
        const pathColor=organicArrow?'#ffffff':stroke,pathWidth=organicArrow?gooArrowWidth*.54:sw;
        inner=`${arrowDefs}<path d="${d}" fill="${o.type==='free'&&o.closed?(o.fill||'#bfdbfe'):'none'}" fill-opacity="${o.opacity??.9}" stroke="${pathColor}" stroke-width="${pathWidth}" stroke-linecap="round" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash}"`:''} ${organicArrow?`marker-end="url(#${markerId})"`:''}/>`;
      }
    }
    else if(o.type==='text'){const lines=String(o.label||'').split('\n');inner=`<text x="0" y="0" font-size="${o.fontSize||18}" fill="${o.fill||'#0f172a'}" font-weight="800" stroke="none">${lines.map((l,i)=>`<tspan x="0" dy="${i?1.25:0}em">${esc(l)}</tspan>`).join('')}</text>`;}
    else if(o.type==='tree'){
      const cx=o.w/2,cy=o.h/2,r=Math.min(o.w,o.h)*.43,base=o.fill||'#9dbd75';
      if(o.treeStyle==='cluster'){const pts=[[.31,.34,.29],[.67,.30,.30],[.50,.62,.34],[.22,.69,.22],[.78,.68,.22]];inner=pts.map(([x,y,rr],i)=>`<circle cx="${o.w*x}" cy="${o.h*y}" r="${Math.min(o.w,o.h)*rr}" fill="${i%2?'#b7cd8e':base}" stroke="#78965d" stroke-width="${Math.max(.8,sw*.68)}"/>`).join('')+`<circle cx="${cx}" cy="${cy}" r="${r*.34}" fill="none" stroke="#edf5df" stroke-width="1.4"/>`;}
      else if(o.treeStyle==='layered'){inner=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${base}" stroke="#78965d" stroke-width="${sw}"/><circle cx="${cx}" cy="${cy}" r="${r*.72}" fill="none" stroke="#edf5df" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r*.43}" fill="none" stroke="#edf5df" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${r*.12}" fill="#dce9c5"/>`;}
      else{inner=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${base}" stroke="#78965d" stroke-width="${sw}"/><circle cx="${cx}" cy="${cy}" r="${r*.76}" fill="none" stroke="#dce9c5" stroke-width="2"/><path d="M ${cx-r*.58} ${cy-r*.2} Q ${cx} ${cy-r*.72} ${cx+r*.55} ${cy-r*.18}" fill="none" stroke="#edf5df" stroke-width="1.7" opacity=".8"/>`;}
    }
    else if(o.type==='symbol'){
      const cx=o.w/2,cy=o.h/2,k=Math.min(o.w,o.h)/44,commonStroke=stroke||'#475569';
      if(o.symbol==='person')inner=`<circle cx="${cx}" cy="${cy-o.h*.23}" r="${5*k}" fill="#e2e8f0" stroke="${commonStroke}" stroke-width="${1.5*k}"/><path d="M ${cx} ${cy-o.h*.12} L ${cx} ${cy+o.h*.22} M ${cx} ${cy-o.h*.02} L ${cx-o.w*.18} ${cy+o.h*.11} M ${cx} ${cy-o.h*.02} L ${cx+o.w*.18} ${cy+o.h*.11} M ${cx} ${cy+o.h*.2} L ${cx-o.w*.13} ${cy+o.h*.39} M ${cx} ${cy+o.h*.2} L ${cx+o.w*.13} ${cy+o.h*.39}" fill="none" stroke="${commonStroke}" stroke-width="${3*k}" stroke-linecap="round"/>`;
      else if(o.symbol==='car')inner=`<rect x="${cx-o.w*.31}" y="${cy-o.h*.44}" width="${o.w*.62}" height="${o.h*.88}" rx="${7*k}" fill="#dbe3e9" stroke="${commonStroke}" stroke-width="${1.7*k}"/><rect x="${cx-o.w*.22}" y="${cy-o.h*.22}" width="${o.w*.44}" height="${o.h*.34}" rx="${3*k}" fill="#93a9b8"/><rect x="${cx-o.w*.22}" y="${cy+o.h*.18}" width="${o.w*.44}" height="${o.h*.13}" rx="${2*k}" fill="#93a9b8"/><path d="M ${cx-o.w*.34} ${cy-o.h*.24} h ${o.w*.07} M ${cx+o.w*.27} ${cy-o.h*.24} h ${o.w*.07} M ${cx-o.w*.34} ${cy+o.h*.24} h ${o.w*.07} M ${cx+o.w*.27} ${cy+o.h*.24} h ${o.w*.07}" stroke="#1e293b" stroke-width="${3*k}"/>`;
      else if(o.symbol==='bicycle')inner=`<circle cx="${cx-o.w*.28}" cy="${cy+o.h*.18}" r="${o.w*.20}" fill="none" stroke="${commonStroke}" stroke-width="${1.8*k}"/><circle cx="${cx+o.w*.28}" cy="${cy+o.h*.18}" r="${o.w*.20}" fill="none" stroke="${commonStroke}" stroke-width="${1.8*k}"/><path d="M ${cx-o.w*.28} ${cy+o.h*.18} L ${cx-o.w*.05} ${cy-o.h*.2} L ${cx+o.w*.12} ${cy+o.h*.18} L ${cx-o.w*.28} ${cy+o.h*.18} L ${cx+o.w*.28} ${cy+o.h*.18} L ${cx+o.w*.12} ${cy-o.h*.2} L ${cx+o.w*.24} ${cy-o.h*.2}" fill="none" stroke="${commonStroke}" stroke-width="${2*k}" stroke-linejoin="round"/>`;
      else if(o.symbol==='building')inner=`<rect x="${cx-o.w*.34}" y="${cy-o.h*.34}" width="${o.w*.68}" height="${o.h*.68}" fill="#e2e8f0" stroke="${commonStroke}" stroke-width="${1.8*k}"/><path d="M ${cx-o.w*.20} ${cy-o.h*.2} h ${o.w*.1} v ${o.h*.12} h ${-o.w*.1} z M ${cx+o.w*.10} ${cy-o.h*.2} h ${o.w*.1} v ${o.h*.12} h ${-o.w*.1} z M ${cx-o.w*.20} ${cy+o.h*.02} h ${o.w*.1} v ${o.h*.12} h ${-o.w*.1} z M ${cx+o.w*.10} ${cy+o.h*.02} h ${o.w*.1} v ${o.h*.12} h ${-o.w*.1} z" fill="#94a3b8"/>`;
    }
    else if(o.type==='image'){inner=`<rect width="${o.w}" height="${o.h}" rx="6" fill="#dbeafe" stroke="${stroke}" stroke-width="${sw}"/><image href="${esc(o.href||'')}" x="2" y="2" width="${Math.max(1,o.w-4)}" height="${Math.max(1,o.h-4)}" preserveAspectRatio="${o.fit||'xMidYMid meet'}"/><rect width="${o.w}" height="${o.h}" rx="6" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;}
    else if(o.type==='sunArc'){
      // Circular solar compass: a refined, draggable east-to-south-to-west sun path.
      const size=Math.min(o.w,o.h),cx=o.w/2,cy=o.h/2,R=size*.455,innerR=R*.735;
      const bandId=`dl-solar-band-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`;
      const outerBand=`M ${cx-R} ${cy} A ${R} ${R} 0 0 0 ${cx+R} ${cy} L ${cx+innerR} ${cy} A ${innerR} ${innerR} 0 0 1 ${cx-innerR} ${cy} Z`;
      const arcAt=r=>`M ${cx-r} ${cy} A ${r} ${r} 0 0 0 ${cx+r} ${cy}`;
      let ticks='',solarRadials='';
      for(let deg=0;deg<360;deg+=5){
        const a=(deg-90)*Math.PI/180,major=deg%30===0,medium=deg%15===0;
        const r1=R-(major?13:medium?9:5),r2=R+(major?8:medium?5:2);
        const x1=cx+Math.cos(a)*r1,y1=cy+Math.sin(a)*r1,x2=cx+Math.cos(a)*r2,y2=cy+Math.sin(a)*r2;
        ticks+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${major?'#475569': '#94a3b8'}" stroke-width="${major?1.55:medium?1.05:.72}" opacity="${major?.9:medium?.72:.52}" stroke-linecap="round"/>`;
      }
      for(let deg=0;deg<=180;deg+=10){
        const a=deg*Math.PI/180,r1=innerR*.99,r2=R*.985;
        solarRadials+=`<line x1="${(cx+Math.cos(a)*r1).toFixed(2)}" y1="${(cy+Math.sin(a)*r1).toFixed(2)}" x2="${(cx+Math.cos(a)*r2).toFixed(2)}" y2="${(cy+Math.sin(a)*r2).toFixed(2)}" stroke="#64748b" stroke-width=".7" opacity=".28"/>`;
      }
      const directions=`<g font-family="Arial,sans-serif" font-size="13" font-weight="800" fill="#334155"><text x="${cx}" y="${cy-R-22}" text-anchor="middle">N</text><text x="${cx+R+19}" y="${cy+4}" text-anchor="middle">E</text><text x="${cx}" y="${cy+R+25}" text-anchor="middle">S</text><text x="${cx-R-19}" y="${cy+4}" text-anchor="middle">W</text></g>`;
      const cardinal=`<g stroke="#475569" stroke-linecap="round"><path d="M ${cx} ${cy-R-2} V ${cy-R+24} M ${cx+R-24} ${cy} H ${cx+R+2} M ${cx} ${cy+R-2} V ${cy+R+2} M ${cx-R-2} ${cy} H ${cx-R+24}" stroke-width="2.2"/><path d="M ${cx} ${cy-R-9} V ${cy-R-3} M ${cx+R+3} ${cy} H ${cx+R+9} M ${cx} ${cy+R+3} V ${cy+R+9} M ${cx-R-9} ${cy} H ${cx-R-3}" stroke-width="4.4"/></g>`;
      inner=`<defs><linearGradient id="${bandId}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#e6a817" stop-opacity=".96"/><stop offset="34%" stop-color="#f2c23e" stop-opacity=".88"/><stop offset="68%" stop-color="#f8df83" stop-opacity=".72"/><stop offset="100%" stop-color="#fff1bd" stop-opacity=".62"/></linearGradient></defs>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#475569" stroke-width="1.15" opacity=".78"/>
        <path d="${outerBand}" fill="url(#${bandId})" stroke="#d7a62c" stroke-width=".9" opacity=".97"/>
        <path d="${arcAt(R*.91)}" fill="none" stroke="#b88926" stroke-width=".65" opacity=".5"/><path d="${arcAt(R*.82)}" fill="none" stroke="#a88b48" stroke-width=".65" opacity=".42"/><path d="${arcAt(innerR)}" fill="none" stroke="#718096" stroke-width=".85" opacity=".5"/>
        ${solarRadials}${ticks}${cardinal}${directions}
        <circle cx="${cx}" cy="${cy}" r="${R*.055}" fill="#fff" stroke="#d6dee8" stroke-width=".8" opacity=".95"/>`;
    }
    else if(o.type==='sun'){
      const cx=o.w/2,cy=o.h/2,r=Math.min(o.w,o.h)*.225,ray=Math.min(o.w,o.h)*.405;
      const sunFill=/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:'#fbbf24',sunStroke=stroke==='none'?'#d97706':stroke;
      const glowId=`dl-sun-glow-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`,faceId=`dl-sun-face-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`;
      let rays='';for(let i=0;i<16;i++){const a=i*Math.PI/8,x1=cx+Math.cos(a)*r*1.32,y1=cy+Math.sin(a)*r*1.32,x2=cx+Math.cos(a)*ray,y2=cy+Math.sin(a)*ray;rays+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${sunStroke}" stroke-width="${Math.max(1.8,sw)}" stroke-linecap="round"/>`;}
      inner=`<defs><radialGradient id="${glowId}"><stop offset="0" stop-color="${sunFill}" stop-opacity=".38"/><stop offset=".62" stop-color="${sunFill}" stop-opacity=".17"/><stop offset="1" stop-color="${sunFill}" stop-opacity="0"/></radialGradient><linearGradient id="${faceId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4c2"/><stop offset=".48" stop-color="${sunFill}"/><stop offset="1" stop-color="${sunStroke}"/></linearGradient></defs><circle cx="${cx}" cy="${cy}" r="${ray*1.7}" fill="url(#${glowId})"/>${rays}<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${faceId})" stroke="${sunStroke}" stroke-width="${Math.max(1.5,sw)}"/><circle cx="${cx-r*.26}" cy="${cy-r*.28}" r="${r*.25}" fill="#fff" opacity=".44"/>`;
    }
    else if(o.type==='wind'){
      const color=o.stroke||'#0891b2',alpha=clamp(o.intensity??.8,.1,1);inner=`<path d="M 2 ${o.h*.18} C ${o.w*.18} ${-o.h*.04}, ${o.w*.32} ${o.h*.46}, ${o.w*.52} ${o.h*.24} S ${o.w*.82} ${o.h*.02}, ${o.w-5} ${o.h*.20}" fill="none" stroke="url(#dl-wind-gradient)" stroke-width="6" stroke-linecap="round" marker-end="url(#dl-arrow-teal)"/><path d="M 0 ${o.h*.49} C ${o.w*.18} ${o.h*.25}, ${o.w*.38} ${o.h*.73}, ${o.w*.60} ${o.h*.48} S ${o.w*.84} ${o.h*.31}, ${o.w-12} ${o.h*.50}" fill="none" stroke="${color}" stroke-opacity="${alpha*.9}" stroke-width="4.2" stroke-linecap="round" marker-end="url(#dl-arrow-teal)"/><path d="M 12 ${o.h*.81} C ${o.w*.24} ${o.h*.57}, ${o.w*.42} ${o.h*1.01}, ${o.w*.68} ${o.h*.77} S ${o.w*.90} ${o.h*.69}, ${o.w-22} ${o.h*.80}" fill="none" stroke="${color}" stroke-opacity="${alpha*.58}" stroke-width="2.8" stroke-linecap="round" marker-end="url(#dl-arrow-teal)"/>`;
    }
    else if(o.type==='noise'){
      // The visual contours are shared in the background layer. Keep only an invisible hit target here.
      const cx=o.w/2,cy=o.h/2,r=Math.min(o.w,o.h)*.48;
      inner=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="none" pointer-events="all"/>`;
    }
    else if(o.type==='view'){
      const cx=o.w/2,base=o.h*.84,top=o.h*.05,spread=o.w*.48,alpha=clamp(o.intensity??.9,.1,1);
      const viewFill=/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:'#334155';
      const viewStroke=stroke==='none'?viewFill:stroke;
      const viewGradientId=`dl-view-gradient-${String(o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`;
      inner=`<defs><linearGradient id="${viewGradientId}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${viewFill}" stop-opacity=".68"/><stop offset=".28" stop-color="${viewFill}" stop-opacity=".43"/><stop offset=".62" stop-color="${viewFill}" stop-opacity=".18"/><stop offset="1" stop-color="${viewFill}" stop-opacity="0"/></linearGradient></defs><path d="M ${cx} ${base} L ${cx-spread} ${top+o.h*.20} Q ${cx} ${top-o.h*.04} ${cx+spread} ${top+o.h*.20} Z" fill="url(#${viewGradientId})" opacity="${alpha}" stroke="none"/><path d="M ${cx-spread} ${top+o.h*.20} Q ${cx} ${top-o.h*.04} ${cx+spread} ${top+o.h*.20}" fill="none" stroke="${viewStroke}" stroke-opacity=".42" stroke-width="1.6"/><rect x="${cx-o.w*.12}" y="${base-o.h*.09}" width="${o.w*.24}" height="${o.h*.12}" rx="${o.w*.035}" fill="${viewFill}" stroke="${viewStroke}" stroke-width="${Math.max(1,sw)}"/><circle cx="${cx}" cy="${base-o.h*.03}" r="${o.w*.055}" fill="${viewFill}" stroke="#ffffff" stroke-opacity=".88" stroke-width="2"/><circle cx="${cx}" cy="${base-o.h*.03}" r="${o.w*.027}" fill="#ffffff" fill-opacity=".34" stroke="${viewStroke}" stroke-width="1"/>`;
    }
    const selectable=!o.locked?'tabindex="0"':'tabindex="-1"';
    const metricLabel=(o.type!=='text'&&o.type!=='line'&&o.type!=='pen'&&o.type!=='tree'&&o.type!=='wind'&&o.type!=='noise'&&o.type!=='sun'&&o.type!=='sunArc'&&o.type!=='view'&&o.type!=='road'&&o.type!=='symbol'&&o.type!=='image'&&o.role!=='program-room'&&o.role!=='zone-region'&&(o.label||o.showArea!==false&&objectAreaM2(o)>0))?areaLabelMarkup(o):'';
    return `<g ${common} ${selectable}>${inner}${metricLabel}</g>`;
  }
  function isOrganicAreaShape(o){
    return !!o&&['zone-region','program-room','courtyard','space-area'].includes(o.role)&&['rect','circle','ellipse','triangle','free'].includes(o.type)&&(o.type!=='free'||o.closed===true);
  }
  function organicTint(hex,opacity=1){
    const match=String(hex||'').match(/^#([0-9a-f]{6})$/i);if(!match)return '#64748b';
    const a=clamp(Number(opacity),0,1),n=parseInt(match[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    const mix=v=>Math.round(255-(255-v)*a).toString(16).padStart(2,'0');
    return `#${mix(r)}${mix(g)}${mix(b)}`;
  }
  function organicArrowWidth(o){
    return clamp(Math.max(18,(Number(o?.strokeWidth)||3)*4.8),18,36);
  }
  function organicSpaceCoreMarkup(o,color,inset,coreFill='#ffffff'){
    const sw=3.4,innerStroke=`stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"`;
    if(o.type==='rect'){
      const x=inset,y=inset,w=Math.max(8,o.w-inset*2),h=Math.max(8,o.h-inset*2),rx=Math.max(4,(o.corner??8)*.65);
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${coreFill}" ${innerStroke}/><rect x="${x+5}" y="${y+5}" width="${Math.max(2,w-10)}" height="${Math.max(2,h-10)}" rx="${Math.max(3,rx-3)}" fill="none" stroke="${color}" stroke-opacity=".16" stroke-width="1.2"/>`;
    }
    if(o.type==='circle'){
      const r=Math.max(4,Math.min(o.w,o.h)/2-inset),cx=o.w/2,cy=o.h/2;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${coreFill}" ${innerStroke}/><circle cx="${cx}" cy="${cy}" r="${Math.max(2,r-6)}" fill="none" stroke="${color}" stroke-opacity=".16" stroke-width="1.2"/>`;
    }
    if(o.type==='ellipse'){
      const rx=Math.max(4,o.w/2-inset),ry=Math.max(4,o.h/2-inset),cx=o.w/2,cy=o.h/2;
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${coreFill}" ${innerStroke}/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(2,rx-6)}" ry="${Math.max(2,ry-6)}" fill="none" stroke="${color}" stroke-opacity=".16" stroke-width="1.2"/>`;
    }
    if(o.type==='triangle'){
      const d=`M ${o.w/2} ${inset*1.45} L ${o.w-inset*1.25} ${o.h-inset*1.15} L ${inset*1.25} ${o.h-inset*1.15} Z`;
      const d2=`M ${o.w/2} ${inset*1.45+7} L ${o.w-inset*1.25-7} ${o.h-inset*1.15-7} L ${inset*1.25+7} ${o.h-inset*1.15-7} Z`;
      return `<path d="${d}" fill="${coreFill}" ${innerStroke}/><path d="${d2}" fill="none" stroke="${color}" stroke-opacity=".16" stroke-width="1.2"/>`;
    }
    if(o.type==='free'){
      const d=penPathFor(o,false),t=`translate(${o.w*.11} ${o.h*.11}) scale(.78 .78)`;
      return `<path d="${d}" transform="${t}" fill="${coreFill}" ${innerStroke}/>`;
    }
    return '';
  }
  function renderMetaball(o){
    const tr=`translate(${o.x} ${o.y}) rotate(${o.rotation||0} ${o.w/2} ${o.h/2})`,rawColor=/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:(o.stroke&&o.stroke!=='none'?o.stroke:'#8b5cf6'),c=organicTint(rawColor,o.opacity??1);let shape='';
    if(isOrganicAreaShape(o)){
      if(o.type==='rect')shape=`<rect width="${o.w}" height="${o.h}" rx="${o.corner??8}" fill="${c}"/>`;
      else if(o.type==='circle')shape=`<circle cx="${o.w/2}" cy="${o.h/2}" r="${Math.min(o.w,o.h)/2}" fill="${c}"/>`;
      else if(o.type==='ellipse')shape=`<ellipse cx="${o.w/2}" cy="${o.h/2}" rx="${o.w/2}" ry="${o.h/2}" fill="${c}"/>`;
      else if(o.type==='triangle')shape=`<path d="M 0 ${o.h} L ${o.w/2} 0 L ${o.w} ${o.h} Z" fill="${c}"/>`;
      else if(o.type==='free')shape=`<path d="${penPathFor(o,false)}" fill="${c}"/>`;
      return `<g transform="${tr}" opacity=".98">${shape}</g>`;
    }
    // Arrow stems merge organically; arrow heads stay separate crisp symbols.
    if(o.type==='line'&&(o.arrow||o.doubleArrow)){
      const x1=o.reverseX?o.w:0,y1=o.reverseY?o.h:0,x2=o.reverseX?0:o.w,y2=o.reverseY?0:o.h,d=`M ${x1} ${y1} L ${x2} ${y2}`,width=organicArrowWidth(o);
      shape=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }else if(o.type==='pen'&&o.arrow){
      const d=penPathFor(o,true),variable=Array.isArray(o.widths)&&o.widths.some(v=>Math.abs((Number(v)||1)-1)>.04);
      shape=variable?`<path d="${variablePenOutline(o)}" fill="${c}" fill-rule="evenodd"/>`:`<path d="${d}" fill="none" stroke="${c}" stroke-width="${organicArrowWidth(o)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    // Noise contours are generated together in renderNoiseContours() so adjacent rings can merge as lines.
    if(o.type==='noise')return '';
    if(!shape)return '';
    return `<g transform="${tr}" opacity=".98">${shape}</g>`;
  }
  function averageHex(colors){
    const values=colors.map(color=>{const m=String(color||'').match(/^#([0-9a-f]{6})$/i);return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:[217,119,134];});
    const n=Math.max(1,values.length),avg=[0,1,2].map(k=>Math.round(values.reduce((sum,v)=>sum+v[k],0)/n));
    return '#'+avg.map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  function noiseComponents(noises){
    const specs=noises.map(o=>({o,cx:o.x+o.w/2,cy:o.y+o.h/2,r:Math.max(8,Math.min(o.w,o.h)*.46),sigma:Math.max(5,Math.min(o.w,o.h)*.46*.55),weight:.62+.38*clamp(Number(o.intensity??.72),.1,1)}));
    const seen=new Set(),groups=[];
    specs.forEach((seed,index)=>{
      if(seen.has(index))return;const group=[seed];seen.add(index);
      for(let cursor=0;cursor<group.length;cursor++){
        const a=group[cursor];specs.forEach((b,j)=>{if(seen.has(j))return;const d=Math.hypot(a.cx-b.cx,a.cy-b.cy);if(d<(a.r+b.r)*1.72){seen.add(j);group.push(b);}});
      }
      groups.push(group);
    });
    return groups;
  }
  function noiseContourGroupMarkup(group){
    if(!group.length)return '';
    const color=averageHex(group.map(v=>v.o.fill||v.o.stroke||'#d97786'));
    const left=Math.min(...group.map(v=>v.cx-v.r*1.42)),right=Math.max(...group.map(v=>v.cx+v.r*1.42));
    const top=Math.min(...group.map(v=>v.cy-v.r*1.42)),bottom=Math.max(...group.map(v=>v.cy+v.r*1.42));
    const width=Math.max(1,right-left),height=Math.max(1,bottom-top);
    const step=clamp(Math.sqrt(width*height/18500),4.2,8.5),nx=Math.max(2,Math.ceil(width/step)),ny=Math.max(2,Math.ceil(height/step)),dx=width/nx,dy=height/ny,stride=nx+1;
    const values=new Float32Array((nx+1)*(ny+1));
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const x=left+i*dx,y=top+j*dy;let sum=0;
      for(const a of group){const qx=x-a.cx,qy=y-a.cy,dist2=qx*qx+qy*qy,limit=a.r*1.6;if(dist2<limit*limit*1.7)sum+=a.weight*Math.exp(-dist2/(2*a.sigma*a.sigma));}
      values[j*stride+i]=sum;
    }
    const levels=Array.from({length:6},(_,i)=>Math.exp(-.5*Math.pow(((i+1)/6)/.55,2)));
    let markup='<g class="dl-noise-organic-field" pointer-events="none">';
    // A very light tint remains around each source; no blurred solid blob is created.
    group.forEach((a,i)=>{
      const gid=`dl-noise-wash-${String(a.o.id).replace(/[^a-zA-Z0-9_-]/g,'')}`;
      markup+=`<defs><radialGradient id="${gid}"><stop offset="0" stop-color="${color}" stop-opacity=".105"/><stop offset=".55" stop-color="${color}" stop-opacity=".045"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="${a.cx}" cy="${a.cy}" r="${a.r*1.16}" fill="url(#${gid})"/>`;
    });
    const edgeDefs=[[0,1],[1,2],[2,3],[3,0]];
    levels.forEach((level,levelIndex)=>{
      let d='';
      const interp=(a,b)=>{const den=b.v-a.v,t=Math.abs(den)<1e-8?.5:clamp((level-a.v)/den,0,1);return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};};
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const x=left+i*dx,y=top+j*dy;
        const c=[
          {x,y,v:values[j*stride+i]},
          {x:x+dx,y,v:values[j*stride+i+1]},
          {x:x+dx,y:y+dy,v:values[(j+1)*stride+i+1]},
          {x,y:y+dy,v:values[(j+1)*stride+i]}
        ];
        const crossings=[];
        edgeDefs.forEach(([a,b],edge)=>{if((c[a].v>=level)!==(c[b].v>=level))crossings.push({edge,p:interp(c[a],c[b])});});
        if(crossings.length===2){const a=crossings[0].p,b=crossings[1].p;d+=`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;}
        else if(crossings.length===4){
          const byEdge=new Map(crossings.map(v=>[v.edge,v.p])),center=(c[0].v+c[1].v+c[2].v+c[3].v)/4;
          const pairs=center>=level?[[0,1],[2,3]]:[[0,3],[1,2]];
          pairs.forEach(([a,b])=>{const p=byEdge.get(a),q=byEdge.get(b);d+=`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;});
        }
      }
      if(d)markup+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="${Math.max(.85,1.42-levelIndex*.075)}" stroke-opacity="${(.245-levelIndex*.026).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    return markup+'</g>';
  }
  function renderNoiseContours(visible){
    const noises=visible.filter(o=>o.type==='noise');if(!noises.length)return '';
    return noiseComponents(noises).map(noiseContourGroupMarkup).join('');
  }
  function objectAabb(o){
    const a=(Number(o.rotation)||0)*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),hw=o.w/2,hh=o.h/2,ex=c*hw+s*hh,ey=s*hw+c*hh,cx=o.x+hw,cy=o.y+hh;
    return {left:cx-ex,top:cy-ey,right:cx+ex,bottom:cy+ey};
  }
  function marqueeIntersectsObject(box,o){
    const b=objectAabb(o);return b.right>=box.left&&b.left<=box.right&&b.bottom>=box.top&&b.top<=box.bottom;
  }
  function finishSelectionMarquee(evt){
    const m=state.marquee;if(!m||m.pointerId!==evt.pointerId)return;
    try{$('dl-svg').releasePointerCapture(evt.pointerId);}catch(e){}
    state.marquee=null;
    if(evt.type==='pointercancel'){renderAll();return;}
    const a=m.start,b=m.current,box={left:Math.min(a.x,b.x),top:Math.min(a.y,b.y),right:Math.max(a.x,b.x),bottom:Math.max(a.y,b.y)};
    const dragged=(box.right-box.left)+(box.bottom-box.top)>7;
    if(dragged){
      const hits=state.objects.filter(o=>!o.locked&&state.layerVis[o.layer]!==false&&marqueeIntersectsObject(box,o)).map(o=>o.id);
      state.selectedIds=[...new Set([...(m.baseIds||[]),...hits])];state.selectedId=state.selectedIds[state.selectedIds.length-1]||null;
      status(state.selectedIds.length?`تم تحديد ${state.selectedIds.length} عناصر بالسحب مع Shift.`:'لم يتقاطع التحديد مع أي عنصر.');
    }
    renderAll();
  }
  function renderAll(){normalizeSelection();const visible=state.objects.filter(o=>state.layerVis[o.layer]!==false);$('dl-metaball-layer').innerHTML=visible.map(renderMetaball).join('')+renderNoiseContours(visible);$('dl-object-layer').innerHTML=visible.map(renderObj).join('');renderSelection();renderScaleBar();updateInspector();updateStats();$('dl-canvas-empty').classList.toggle('dl-hidden',state.hasGenerated||state.objects.length>0);$('dl-svg').classList.toggle('tool-draw',state.tool!=='select');const ids=selectedObjectIds();$('dl-selection-status').textContent=ids.length>1?`محدد ${ids.length} عناصر`:(ids.length?`محدد: ${(state.objects.find(o=>o.id===state.selectedId)||{}).label||'عنصر'}`:'لا يوجد عنصر محدد');const fin=$('dl-finish-path');if(fin)fin.disabled=!state.pathDraft;}
  function renderSelection(){
    const host=$('dl-selection-layer');host.innerHTML='';const ids=selectedObjectIds(),multi=ids.length>1;
    if(state.marquee){const a=state.marquee.start,b=state.marquee.current;host.appendChild(svgEl('rect',{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.abs(b.x-a.x),height:Math.abs(b.y-a.y),fill:'#60a5fa','fill-opacity':.12,stroke:'#2563eb','stroke-width':1.7,'stroke-dasharray':'6 4','pointer-events':'none'}));}
    if(!ids.length)return;
    ids.forEach(id=>{const o=state.objects.find(x=>x.id===id);if(!o)return;const box=svgEl('g',{transform:`translate(${o.x} ${o.y}) rotate(${o.rotation||0} ${o.w/2} ${o.h/2})`});
      box.appendChild(svgEl('rect',{x:-4,y:-4,width:o.w+8,height:o.h+8,rx:4,class:'dl-selection'}));
      if(!multi&&id===state.selectedId){[['nw',0,0],['ne',o.w,0],['se',o.w,o.h],['sw',0,o.h]].forEach(([corner,x,y])=>box.appendChild(svgEl('rect',{x:x-5,y:y-5,width:10,height:10,rx:2,class:'dl-handle','data-resize':corner})));box.appendChild(svgEl('line',{x1:o.w/2,y1:-7,x2:o.w/2,y2:-25,class:'dl-rotate-stem'}));box.appendChild(svgEl('circle',{cx:o.w/2,cy:-29,r:9,class:'dl-rotate-handle','data-rotate-handle':'1'}));box.appendChild(svgEl('text',{x:o.w/2,y:-25,'text-anchor':'middle','font-size':12,'font-weight':900,fill:'#0369a1','pointer-events':'none'},'↻'));}
      host.appendChild(box);
    });
  }
  function renderScaleBar(){
    const host=$('dl-overlay-layer');if(!host)return;host.innerHTML='';const px=state.pxPerM;const meters=px*5>220?2:px*5<70?10:5;const len=meters*px;const g=svgEl('g',{transform:'translate(42 724)'});g.appendChild(svgEl('rect',{x:-10,y:-24,width:Math.max(112,len+22),height:45,rx:9,fill:'#0b1d3d',opacity:.72}));g.appendChild(svgEl('line',{x1:0,y1:0,x2:len,y2:0,stroke:'#e0f2fe','stroke-width':4}));[0,len].forEach(x=>g.appendChild(svgEl('line',{x1:x,y1:-6,x2:x,y2:6,stroke:'#e0f2fe','stroke-width':2})));g.appendChild(svgEl('text',{x:len/2,y:-8,'text-anchor':'middle','font-size':11,'font-weight':900,fill:'#f8fafc'},`${meters} m`));g.appendChild(svgEl('text',{x:len+13,y:4,'font-size':9,fill:'#bae6fd'},$('dl-scale-select')?.selectedOptions?.[0]?.text||'1:100'));host.appendChild(g);
    const c=svgEl('g',{transform:'translate(1128 84)'});c.appendChild(svgEl('circle',{cx:0,cy:0,r:36,fill:'#ffffff',opacity:.93,stroke:'#94a3b8','stroke-width':1.2}));c.appendChild(svgEl('circle',{cx:0,cy:0,r:29,fill:'none',stroke:'#cbd5e1','stroke-width':.8}));c.appendChild(svgEl('path',{d:'M 0 -30 L 5 -4 L 0 0 L -5 -4 Z',fill:'#0f294f'}));c.appendChild(svgEl('path',{d:'M 0 30 L 5 4 L 0 0 L -5 4 Z',fill:'#cbd5e1',stroke:'#64748b','stroke-width':.65}));c.appendChild(svgEl('path',{d:'M -30 0 L -4 -4 L 0 0 L -4 4 Z M 30 0 L 4 -4 L 0 0 L 4 4 Z',fill:'#94a3b8',opacity:.85}));c.appendChild(svgEl('path',{d:'M 0 -13 L 4 0 L 0 13 L -4 0 Z',fill:'#2563eb',stroke:'#0f294f','stroke-width':.65}));c.appendChild(svgEl('circle',{cx:0,cy:0,r:2.8,fill:'#f8fafc',stroke:'#0f294f','stroke-width':1}));c.appendChild(svgEl('text',{x:0,y:-42,'text-anchor':'middle','font-size':11,'font-weight':900,fill:'#0f294f'},'N'));c.appendChild(svgEl('text',{x:0,y:47,'text-anchor':'middle','font-size':8,'font-weight':800,fill:'#475569'},'S'));c.appendChild(svgEl('text',{x:43,y:3,'text-anchor':'middle','font-size':8,'font-weight':800,fill:'#475569'},'E'));c.appendChild(svgEl('text',{x:-43,y:3,'text-anchor':'middle','font-size':8,'font-weight':800,fill:'#475569'},'W'));host.appendChild(c);
  }
  function updateInspector(){
    const o=state.objects.find(x=>x.id===state.selectedId);$('dl-no-selection').classList.toggle('dl-hidden',!!o);$('dl-selected-fields').classList.toggle('dl-hidden',!o);$('dl-duplicate-object').disabled=!o;$('dl-delete-object').disabled=!o;$('dl-delete').disabled=!o;$('dl-bring-front').disabled=!o||o.role==='site-boundary';
    $('dl-line-options').classList.toggle('dl-hidden',!o||!['line','pen'].includes(o.type));$('dl-road-options').classList.toggle('dl-hidden',!o||o.type!=='road');$('dl-env-options').classList.toggle('dl-hidden',!o||!['noise','wind','sun','view'].includes(o.type));$('dl-image-options').classList.toggle('dl-hidden',!o||o.type!=='image');if(!o)return;
    const set=(key,val)=>{document.querySelectorAll(`[data-prop="${key}"]`).forEach(el=>{el.value=val;});};set('label',o.label||'');set('widthM',(o.w/state.pxPerM).toFixed(1));set('heightM',(o.h/state.pxPerM).toFixed(1));set('areaM2',objectAreaM2(o)>0?objectAreaM2(o).toFixed(1):'—');set('rotation',o.rotation||0);set('fill',/^#[0-9a-f]{6}$/i.test(o.fill||'')?o.fill:'#ffffff');set('stroke',/^#[0-9a-f]{6}$/i.test(o.stroke||'')?o.stroke:'#2563eb');set('opacity',o.opacity??1);set('strokeWidth',o.strokeWidth??1);set('dash',o.dash||'solid');set('xM',(o.x/state.pxPerM).toFixed(1));set('yM',(o.y/state.pxPerM).toFixed(1));set('arrow',String(!!o.arrow));set('doubleArrow',String(!!o.doubleArrow));set('arrowSize',o.arrowSize??12);set('roadWidth',(Number(o.roadWidth)||42)/state.pxPerM);set('roadDirection',o.roadDirection||'two');set('lineLength',['line','road'].includes(o.type)?(Math.hypot(o.w,o.h)/state.pxPerM).toFixed(2):o.type==='pen'?penLength(o).toFixed(2):'');set('showArea',String(o.showArea!==false));set('intensity',o.intensity??.72);if($('dl-env-intensity-value'))$('dl-env-intensity-value').textContent=`${Math.round((o.intensity??.72)*100)}%`;set('marker',o.marker||'dl-arrow-blue');set('fit',o.fit||'xMidYMid meet');$('dl-opacity-value').textContent=`${Math.round((o.opacity??1)*100)}%`;if(o.role==='site-boundary'){$('dl-site-width').value=(o.w/state.pxPerM).toFixed(1);$('dl-site-depth').value=(o.h/state.pxPerM).toFixed(1);}
  }
  function point(evt){const svg=$('dl-svg'),p=svg.createSVGPoint();p.x=evt.clientX;p.y=evt.clientY;const matrix=svg.getScreenCTM();return matrix?p.matrixTransform(matrix.inverse()):{x:0,y:0};}
  function setTool(tool){state.tool=tool;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===tool));$('dl-svg').classList.toggle('tool-draw',tool!=='select');status(tool==='select'?'وضع التحديد والتحريك':tool==='pen'?'قلم الأسهم: انقر نقاطاً متتابعة، اسحب للمنحنى، واضغط مرتين للإنهاء':tool==='free'?'قلم الشكل: انقر نقاطاً واضغط مرتين لإغلاق الشكل':tool==='road'?'الشارع: اسحب لرسم مسار حر يتبع المؤشر، أو انقر نقاطاً متتابعة، واضغط مرتين للإنهاء':tool==='treeBrush'?'فرشاة الأشجار: اسحب فوق اللوحة لرسم مجموعة أشجار من المسقط الأفقي؛ اختر أداة التحديد للخروج من الفرشاة':`أداة الرسم: ${tool}`);}
  document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));
  $('dl-finish-path').addEventListener('click',()=>finishPathTool());
  function stampBrushTree(p,index=0){
    const size=[38,44,41][index%3],style=['canopy','cluster','layered'][index%3];
    const o=makeObject('tree',{x:p.x-size/2,y:p.y-size/2,w:size,h:size,fill:'#9dbd75',stroke:'#6e8e55',strokeWidth:1.35,label:'',layer:'graphics',treeStyle:style,showArea:false,role:'graphic'});
    pushObj(o);return o;
  }
  function startTreeBrush(evt,p){
    pushHistory();state.selectedId=null;state.selectedIds=[];stampBrushTree(p,0);
    state.treeBrushGesture={pointerId:evt.pointerId,last:p,carry:0,count:1};
    try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}
    renderAll();status('فرشاة الأشجار نشطة: اسحب لرسم صفوف ومجموعات أشجار. اختر أداة التحديد لإنهاء الرسم.');evt.preventDefault();
  }
  function updateTreeBrushGesture(p){
    const g=state.treeBrushGesture;if(!g)return;const dx=p.x-g.last.x,dy=p.y-g.last.y,len=Math.hypot(dx,dy),spacing=34;
    if(len>0.01){let next=spacing-g.carry;while(next<=len){const t=next/len;stampBrushTree({x:g.last.x+dx*t,y:g.last.y+dy*t},g.count++);next+=spacing;}g.carry=(g.carry+len)%spacing;g.last=p;renderAll();}
  }
  function createAtPoint(tool,p){
    if(tool==='text'){addManualObject('text',p.x,p.y);return;}if(tool==='tree'){addManualObject('tree',p.x,p.y,{treeStyle:'canopy'});return;}if(tool==='treeCluster'){addManualObject('tree',p.x,p.y,{treeStyle:'cluster'});return;}if(tool==='treeLayered'){addManualObject('tree',p.x,p.y,{treeStyle:'layered'});return;}if(tool==='view'){addManualObject('view',p.x,p.y);return;}
    pushHistory();const isLine=['arrow','dashed','dotted','dimension','road'].includes(tool),type=tool==='road'?'road':(isLine?'line':tool);const fill=type==='line'?'none':tool==='circle'?'#dce8ef':tool==='ellipse'?'#dce8ef':tool==='triangle'?'#dce8ef':'#dce8ef';
    const o=makeObject(type,{x:p.x,y:p.y,w:2,h:2,label:'',fill,stroke:type==='road'?'#475569':'#64748b',strokeWidth:type==='road'?2:2,opacity:.94,arrow:isLine&&tool!=='dotted'&&tool!=='road',arrowSize:14,doubleArrow:tool==='dimension',roadWidth:42,roadDirection:'two',marker:'dl-arrow-blue',dash:tool==='dashed'?'dash':tool==='dotted'?'dot':'solid',layer:isLine?'analysis':'graphics',role:tool==='dimension'?'dimension':tool==='road'?'site-road':['rect','circle','ellipse','triangle'].includes(tool)?'space-area':'graphic',reverseX:false,reverseY:false,showArea:['rect','circle','ellipse','triangle'].includes(type)});
    pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];state.drawing={id:o.id,start:{x:p.x,y:p.y},tool,points:null};renderAll();
  }
  function updateFreeObject(o,points){if(!points||points.length<2)return;const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));o.x=minX;o.y=minY;o.w=Math.max(2,maxX-minX);o.h=Math.max(2,maxY-minY);o.points=points.map(p=>({x:(p.x-minX)/o.w,y:(p.y-minY)/o.h}));}
  function finishDrawing(){if(!state.drawing)return;const o=state.objects.find(x=>x.id===state.drawing.id);if(o){if(o.type==='line'||o.type==='road'){if(Math.hypot(o.w,o.h)<5){state.objects=state.objects.filter(x=>x.id!==o.id);state.selectedId=null;}else if(o.role==='dimension')o.label=`${(Math.hypot(o.w,o.h)/state.pxPerM).toFixed(1)} م`;}else{o.w=Math.max(24,o.w);o.h=Math.max(24,o.h);if(o.type==='circle'){const z=Math.max(o.w,o.h);o.w=z;o.h=z;}}}state.drawing=null;renderAll();setTool('select');}
  function absPathFromDraft(d){return d.absPoints.slice();}
  function stabilizePathPoints(points){
    if(!Array.isArray(points)||points.length<4)return points||[];
    const clean=[points[0]];
    for(let i=1;i<points.length-1;i++){
      const prev=clean[clean.length-1],cur=points[i];
      if(Math.hypot(cur.x-prev.x,cur.y-prev.y)>=3.2)clean.push(cur);
    }
    clean.push(points[points.length-1]);
    if(clean.length<4)return clean;
    let smooth=clean.map(p=>({x:p.x,y:p.y}));
    for(let pass=0;pass<2;pass++){
      const next=[smooth[0]];
      for(let i=1;i<smooth.length-1;i++){
        const a=smooth[i-1],b=smooth[i],c=smooth[i+1];
        next.push({x:a.x*.22+b.x*.56+c.x*.22,y:a.y*.22+b.y*.56+c.y*.22});
      }
      next.push(smooth[smooth.length-1]);smooth=next;
    }
    return smooth;
  }
  function updatePathDraftObject(){
    if(!state.pathDraft)return;const o=state.objects.find(x=>x.id===state.pathDraft.id);if(!o)return;
    const raw=state.pathDraft.absPoints.slice(),pts=state.pathDraft.smooth?stabilizePathPoints(raw):raw;
    updateFreeObject(o,pts);o.smooth=!!state.pathDraft.smooth;o.closed=state.pathDraft.tool==='free';
  }
  let suppressPathDblClickUntil=0;
  function startPathPointer(evt,p){
    const tool=state.tool,now=Date.now();
    if(!state.pathDraft){
      const snap=tool==='pen'?snapPenStart(p):null;if(snap){p={x:snap.x,y:snap.y};}
      const objectType=tool==='pen'?'pen':tool==='free'?'free':'road';
      pushHistory();const o=makeObject(objectType,{x:p.x,y:p.y,w:2,h:2,points:[{x:0,y:0}],widths:[1],fill:tool==='free'?'#dce8ef':'none',stroke:tool==='road'?'#64748b':'#2563eb',strokeWidth:tool==='road'?2:3,arrow:tool==='pen',arrowSize:14,marker:'dl-arrow-blue',roadWidth:42,roadDirection:'two',closed:tool==='free',smooth:false,label:'',layer:tool==='road'?'analysis':tool==='pen'?'annotation':'graphics',role:tool==='road'?'site-road':tool==='free'?'space-area':'graphic',linkGroup:snap?.group,linkedStart:!!snap,showArea:tool==='free'});
      pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];state.pathDraft={id:o.id,tool,absPoints:[p],preview:null,smooth:false,lastClick:{x:p.x,y:p.y,time:now}};
    }else{
      const draft=state.pathDraft,last=draft.absPoints[draft.absPoints.length-1],nearLast=Math.hypot(p.x-last.x,p.y-last.y)<=7;
      const isDouble=draft.lastClick&&now-draft.lastClick.time<=520&&Math.hypot(p.x-draft.lastClick.x,p.y-draft.lastClick.y)<=8;
      if(isDouble){if(!nearLast&&Math.hypot(p.x-last.x,p.y-last.y)>4)draft.absPoints.push(p);draft.preview=null;state.pathGesture=null;suppressPathDblClickUntil=now+650;finishPathTool();return;}
      if(!nearLast&&Math.hypot(p.x-last.x,p.y-last.y)>4)draft.absPoints.push(p);draft.preview=p;draft.lastClick={x:p.x,y:p.y,time:now};
    }
    state.pathGesture={pointerId:evt.pointerId,start:p,last:p,moved:false};try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}updatePathDraftObject();renderAll();
    status(tool==='pen'?'Pen: انقر لإضافة نقطة؛ اسحب لتنعيم المنحنى؛ انقر قرب نهاية سهم سابق لربط فرع جديد؛ Alt + Scroll لتعديل عرض الخط محلياً.':tool==='road'?'الشارع: اسحب بحرية ليتبع المسار حركة المؤشر؛ انقر لإضافة نقاط أو اضغط مرتين للإنهاء، ثم عدّل العرض والاتجاه من الخصائص.':'شكل حر: انقر لإضافة الزوايا، اسحب للمنحنيات، واضغط مرتين لإغلاق الشكل.');
  }
  function updatePathGesture(p){if(!state.pathGesture||!state.pathDraft)return;const g=state.pathGesture;const dist=Math.hypot(p.x-g.last.x,p.y-g.last.y);if(dist>=3.2){g.moved=true;state.pathDraft.smooth=true;state.pathDraft.absPoints.push(p);g.last=p;}state.pathDraft.preview=p;updatePathDraftObject();const po=state.objects.find(x=>x.id===state.pathDraft.id);if(po&&po.type==='pen')po.widths=(po.points||[]).map((_,i)=>Number(po.widths?.[i])||1);renderAll();}
  function finishPathTool(){if(!state.pathDraft)return;const draft=state.pathDraft,o=state.objects.find(x=>x.id===draft.id);if(!o){state.pathDraft=null;state.pathGesture=null;return;}let pts=draft.absPoints.slice();if(pts.length>2&&Math.hypot(pts[pts.length-1].x-pts[pts.length-2].x,pts[pts.length-1].y-pts[pts.length-2].y)<3)pts.pop();if(draft.smooth)pts=stabilizePathPoints(pts);const isFree=draft.tool==='free',isRoad=draft.tool==='road';if(pts.length<(isFree?3:2)){state.objects=state.objects.filter(x=>x.id!==o.id);state.selectedId=null;}else{updateFreeObject(o,pts);o.smooth=!!draft.smooth;o.closed=isFree;o.arrow=draft.tool==='pen';o.label=o.label||'';o.strokeWidth=o.strokeWidth||3;o.arrowSize=o.arrowSize||14;o.widths=(o.points||[]).map((_,i)=>Number(o.widths?.[i])||1);o.opacity=Math.max(.92,o.opacity||.92);if(isFree)o.fill=o.fill||'#dce8ef';if(isRoad){o.roadWidth=clamp(Number(o.roadWidth)||42,8,150);o.roadDirection=o.roadDirection||'two';o.fill='none';o.layer='analysis';o.role='site-road';}}state.pathDraft=null;state.pathGesture=null;suppressPathDblClickUntil=Date.now()+650;renderAll();setTool('select');status(isFree?'تم إغلاق الشكل الحر مع تحديث مساحته.':isRoad?'تم إنهاء مسار الشارع المنحني؛ يمكنك تعديل عرضه واتجاهه من الخصائص.':'تم إنهاء مسار القلم مع رأس سهم.');}
  function pathLen(points){let n=0;for(let i=1;i<points.length;i++)n+=Math.hypot((points[i].x-points[i-1].x)*state.objects.find(o=>o.id===state.selectedId)?.w||0,(points[i].y-points[i-1].y)*state.objects.find(o=>o.id===state.selectedId)?.h||0);return n/state.pxPerM;}
  function penLength(o){const pts=(o.points||[]).map(p=>({x:p.x*o.w,y:p.y*o.h}));let n=0;for(let i=1;i<pts.length;i++)n+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return n/state.pxPerM;}
  function syncSiteBoundary(o){
    if(!o||o.role!=='site-boundary')return;
    state.site.width=clamp(o.w/state.pxPerM,8,300);state.site.depth=clamp(o.h/state.pxPerM,8,300);
    $('dl-site-width').value=state.site.width.toFixed(1);$('dl-site-depth').value=state.site.depth.toFixed(1);
    state.siteBox={x:o.x,y:o.y,w:o.w,h:o.h};
  }
  function captureSiteContents(boundary){
    return state.objects.filter(item=>item.id!==boundary.id).map(item=>({id:item.id,x:item.x,y:item.y,w:item.w,h:item.h,fontSize:item.fontSize,strokeWidth:item.strokeWidth}));
  }
  function applySiteResize(boundary,oldBox,contents){
    if(!boundary||boundary.role!=='site-boundary')return;
    const sx=boundary.w/Math.max(1,oldBox.w),sy=boundary.h/Math.max(1,oldBox.h),sf=Math.sqrt(sx*sy);
    const base=contents||captureSiteContents(boundary),byId=new Map(base.map(v=>[v.id,v]));
    state.objects.forEach(item=>{if(item.id===boundary.id)return;const b=byId.get(item.id);if(!b)return;
      item.x=boundary.x+(b.x-oldBox.x)*sx;item.y=boundary.y+(b.y-oldBox.y)*sy;item.w=Math.max(2,b.w*sx);item.h=Math.max(2,b.h*sy);
      if(item.type==='circle'){const size=Math.max(item.w,item.h);const cx=item.x+item.w/2,cy=item.y+item.h/2;item.w=size;item.h=size;item.x=cx-size/2;item.y=cy-size/2;}
      if(Number.isFinite(b.fontSize))item.fontSize=clamp(b.fontSize*sf,7,160);
      if(Number.isFinite(b.strokeWidth))item.strokeWidth=clamp(b.strokeWidth*sf,.4,24);
      syncRoomArea(item);
    });
    syncSiteBoundary(boundary);
    const dim=state.objects.find(x=>x.role==='site-dim-label');if(dim){dim.x=boundary.x;dim.y=boundary.y-18;dim.label=`قطعة الأرض · ${state.site.width.toFixed(1)} × ${state.site.depth.toFixed(1)} م`;}
  }
  function syncRoomArea(o){
    if(!o||o.role!=='program-room'||!o.roomId)return;
    const room=state.rooms.find(r=>r.id===o.roomId);if(!room)return;
    room.area=Math.max(1,Math.round((o.w*o.h/state.pxPerM**2)*10)/10);o.areaM2=room.area;
    const input=document.querySelector(`[data-room-area="${o.roomId}"]`);if(input)input.value=room.area;
  }
  function scaleObject(o,factor){
    if(!o)return;
    const cx=o.x+o.w/2,cy=o.y+o.h/2,min=(o.type==='line'||o.type==='road')?8:18,old={x:o.x,y:o.y,w:o.w,h:o.h};
    if(o.type==='line'||o.type==='road'){
      const length=Math.max(1,Math.hypot(o.w,o.h)),next=clamp(length*factor,8,1200),rx=o.w/length,ry=o.h/length;
      o.w=next*rx;o.h=next*ry;o.x=cx-o.w/2;o.y=cy-o.h/2;
    }else{
      o.w=clamp(o.w*factor,min,1000);o.h=clamp(o.h*factor,min,760);o.x=cx-o.w/2;o.y=cy-o.h/2;
      if(o.type==='circle'){const size=Math.max(o.w,o.h);o.w=size;o.h=size;o.x=cx-size/2;o.y=cy-size/2;}
    }
    if(o.type==='text')o.fontSize=clamp((o.fontSize||18)*factor,8,160);if(o.type==='road')o.roadWidth=clamp((Number(o.roadWidth)||42)*factor,8,150);
    if(o.type==='sunArc'){const sun=state.objects.find(item=>item.type==='sun'&&item.arcId===o.id);if(sun)placeSunOnCompass(sun,o,clamp(Number(sun.progress??.5),0,1));}
    if(o.role==='site-boundary'){
      const contents=captureSiteContents(o);
      applySiteResize(o,old,contents);
    }
    syncRoomArea(o);renderAll();
    if(o.role==='site-boundary')status(`تم تغيير حجم قطعة الأرض ومحتوياتها: ${state.site.width.toFixed(1)} × ${state.site.depth.toFixed(1)} م.`);
    else if(o.role==='program-room')status(`تم تحديث مساحة ${o.label} إلى ${Number(o.areaM2).toFixed(1)} م².`);
    else status('تم تغيير حجم العنصر المحدد.');
  }
  function drawPointerMove(evt,p){
    const d=state.drawing,o=d&&state.objects.find(x=>x.id===d.id);if(!o)return;
    const dx=p.x-d.start.x,dy=p.y-d.start.y;
    if(o.type==='line'||o.type==='road'){
      o.x=Math.min(d.start.x,p.x);o.y=Math.min(d.start.y,p.y);o.w=Math.abs(dx);o.h=Math.abs(dy);o.reverseX=dx<0;o.reverseY=dy<0;
    }else if(o.type==='free'){
      const pts=d.points,last=pts[pts.length-1];if(Math.hypot(p.x-last.x,p.y-last.y)>=3)pts.push({x:p.x,y:p.y});updateFreeObject(o,pts);
    }else{
      o.x=Math.min(d.start.x,p.x);o.y=Math.min(d.start.y,p.y);o.w=Math.max(2,Math.abs(dx));o.h=Math.max(2,Math.abs(dy));
      if(o.type==='circle'){const size=Math.max(o.w,o.h);o.w=size;o.h=size;if(dx<0)o.x=d.start.x-size;if(dy<0)o.y=d.start.y-size;}
    }
  }
  function minutesToClock(total){const h=Math.floor(total/60)%24,m=Math.round(total%60);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
  $('dl-svg').addEventListener('pointerdown',evt=>{
    if(evt.button!==0)return;
    const p=point(evt);
    // Shift + left-drag draws a marquee selection across the canvas.
    if(evt.shiftKey&&state.tool==='select'){
      state.marquee={pointerId:evt.pointerId,start:p,current:p,baseIds:selectedObjectIds()};
      try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}
      renderAll();evt.preventDefault();return;
    }
    if(state.tool==='treeBrush'){startTreeBrush(evt,p);return;}
    if(state.tool==='pen'||state.tool==='free'||state.tool==='road'){startPathPointer(evt,p);evt.preventDefault();return;}
    const rotateHandle=evt.target.closest('[data-rotate-handle]');if(rotateHandle&&state.selectedId){const ro=state.objects.find(x=>x.id===state.selectedId);if(!ro)return;pushHistory();const cx=ro.x+ro.w/2,cy=ro.y+ro.h/2;state.drag={mode:'rotate',id:ro.id,start:p,center:{x:cx,y:cy},baseRotation:ro.rotation||0,startAngle:Math.atan2(p.y-cy,p.x-cx),pointerId:evt.pointerId};try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}evt.preventDefault();return;}
    const handle=evt.target.closest('[data-resize]'),shape=evt.target.closest('[data-id]');
    if(handle&&state.selectedId){const o=state.objects.find(x=>x.id===state.selectedId);if(!o)return;pushHistory();state.drag={mode:'resize',id:o.id,start:p,base:{w:o.w,h:o.h,x:o.x,y:o.y},center:{x:o.x+o.w/2,y:o.y+o.h/2},rotation:o.rotation||0,contents:o.role==='site-boundary'?captureSiteContents(o):null,corner:handle.dataset.resize,pointerId:evt.pointerId};try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}evt.preventDefault();return;}
    if(shape&&state.tool==='select'){
      const o=state.objects.find(x=>x.id===shape.dataset.id);if(!o||o.locked)return;
      let ids=selectedObjectIds();
      if(evt.ctrlKey||evt.metaKey){
        ids=ids.includes(o.id)?ids.filter(id=>id!==o.id):ids.concat(o.id);
        state.selectedIds=ids;state.selectedId=ids.length?ids[ids.length-1]:null;renderAll();
        status(ids.length>1?`تم تحديد ${ids.length} عناصر. اسحب أحدها لتحريك المجموعة.`:ids.length?'تم تحديد عنصر واحد.':'تم إلغاء التحديد.');evt.preventDefault();return;
      }
      // Alt + drag duplicates the clicked object (or the active selection)
      // and immediately moves the copies, leaving the originals untouched.
      if(evt.altKey){
        const sourceIds=ids.includes(o.id)&&ids.length>1?ids:[o.id];
        pushHistory();
        const idMap=new Map(sourceIds.map(id=>[id,uid('obj')]));
        const linkMap=new Map();
        const copies=[];
        sourceIds.forEach(sourceId=>{
          const source=state.objects.find(item=>item.id===sourceId);if(!source||source.locked)return;
          const copy=clone(source);copy.id=idMap.get(sourceId);
          if(copy.arcId&&idMap.has(copy.arcId))copy.arcId=idMap.get(copy.arcId);
          if(copy.linkGroup){if(!linkMap.has(copy.linkGroup))linkMap.set(copy.linkGroup,uid('link'));copy.linkGroup=linkMap.get(copy.linkGroup);}
          state.objects.push(copy);copies.push(copy);
        });
        if(copies.length){
          const copyIds=copies.map(item=>item.id);state.selectedIds=copyIds;state.selectedId=copyIds[copyIds.length-1];
          state.drag={mode:'move-group',id:state.selectedId,start:p,positions:copies.map(item=>({id:item.id,x:item.x,y:item.y})),pointerId:evt.pointerId};
          try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}
          renderAll();status(copies.length>1?`تم نسخ ${copies.length} عناصر. حرّك المؤشر لوضع النسخ.`:'تم إنشاء نسخة. حرّك المؤشر لوضعها.');evt.preventDefault();return;
        }
      }
      if(!ids.includes(o.id)){state.selectedIds=[o.id];state.selectedId=o.id;}else state.selectedId=o.id;
      ids=selectedObjectIds();
      pushHistory();
      if(o.type==='sun'){const arc=state.objects.find(a=>a.id===o.arcId);state.drag={mode:'sun-compass',id:o.id,start:p,arcId:arc?.id,pointerId:evt.pointerId};}
      else if(o.role==='site-boundary'){state.drag={mode:'move-site',id:o.id,start:p,base:{x:o.x,y:o.y},positions:state.objects.map(item=>({id:item.id,x:item.x,y:item.y})),pointerId:evt.pointerId};}
      else if(ids.length>1){state.drag={mode:'move-group',id:o.id,start:p,positions:ids.map(id=>{const item=state.objects.find(x=>x.id===id);return item?{id,x:item.x,y:item.y}:null;}).filter(Boolean),pointerId:evt.pointerId};}
      else state.drag={mode:'move',id:o.id,start:p,base:{x:o.x,y:o.y},pointerId:evt.pointerId};
      try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}renderAll();return;
    }
    if(state.tool!=='select'){
      createAtPoint(state.tool,p);
      if(state.drawing){state.drag={mode:'draw',id:state.drawing.id,start:p,pointerId:evt.pointerId};try{$('dl-svg').setPointerCapture(evt.pointerId);}catch(e){}}
      return;
    }
    state.selectedId=null;state.selectedIds=[];renderAll();
  });
  $('dl-svg').addEventListener('pointermove',evt=>{
    const p=point(evt);$('dl-coordinate').textContent=`X: ${(p.x/state.pxPerM).toFixed(1)} م • Y: ${(p.y/state.pxPerM).toFixed(1)} م`;
    if(state.marquee&&state.marquee.pointerId===evt.pointerId){state.marquee.current=p;renderAll();return;}
    if(state.treeBrushGesture&&state.treeBrushGesture.pointerId===evt.pointerId){updateTreeBrushGesture(p);return;}
    if(state.pathGesture&&state.pathGesture.pointerId===evt.pointerId){updatePathGesture(p);return;}
    if(state.pathDraft&&!state.pathGesture){state.pathDraft.preview=p;renderAll();}
    if(!state.drag||state.drag.pointerId!==evt.pointerId)return;
    const d=state.drag,o=state.objects.find(x=>x.id===d.id);if(!o)return;
    const dx=p.x-d.start.x,dy=p.y-d.start.y;
    if(d.mode==='rotate'){const a=Math.atan2(p.y-d.center.y,p.x-d.center.x);o.rotation=d.baseRotation+(a-d.startAngle)*180/Math.PI;}
    else if(d.mode==='pen-width'){const local=objectPoint(o,p),idx=d.index,pts=o.points||[];let nearest=idx,best=Infinity;[idx-1,idx,idx+1].forEach(i=>{if(i<0||i>=pts.length)return;const q=pts[i],dist=Math.hypot(q.x*o.w-local.x,q.y*o.h-local.y);if(dist<best){best=dist;nearest=i;}});if(best<55){const distance=Math.hypot(p.x-d.start.x,p.y-d.start.y);o.widths[nearest]=clamp(d.baseWidth+distance/18,.2,4.8);}}
    else if(d.mode==='sun-compass'){const arc=state.objects.find(a=>a.id===d.arcId);if(arc){const dx=p.x-(arc.x+arc.w/2),dy=p.y-(arc.y+arc.h/2);let angle=Math.atan2(dy,dx);if(angle<0)angle+=Math.PI*2;const t=angle<=Math.PI?angle/Math.PI:(dx<0?1:0);o.progress=t;placeSunOnCompass(o,arc,t);o.timeLabel=minutesToClock(360+720*t);o.altitude=Math.round(Math.sin(Math.PI*t)*90);o.azimuth=Math.round(90+180*t);}}
    else if(d.mode==='move'){o.x=d.base.x+dx;o.y=d.base.y+dy;}
    else if(d.mode==='move-group'){const byId=new Map(d.positions.map(item=>[item.id,item]));state.objects.forEach(item=>{const base=byId.get(item.id);if(base){item.x=base.x+dx;item.y=base.y+dy;}});}
    else if(d.mode==='move-site'){
      const byId=new Map(d.positions.map(item=>[item.id,item]));state.objects.forEach(item=>{const base=byId.get(item.id);if(base){item.x=base.x+dx;item.y=base.y+dy;}});state.siteBox={x:o.x,y:o.y,w:o.w,h:o.h};
    }
    else if(d.mode==='resize'){
      const theta=-(d.rotation||0)*Math.PI/180,localDx=dx*Math.cos(theta)-dy*Math.sin(theta),localDy=dx*Math.sin(theta)+dy*Math.cos(theta);
      const sx=d.corner.includes('w')?-1:1,sy=d.corner.includes('n')?-1:1;
      let newW=clamp(d.base.w+localDx*sx,18,1000),newH=clamp(d.base.h+localDy*sy,18,760);
      if(o.type==='circle'){const size=Math.max(newW,newH);newW=size;newH=size;}
      const offX=(d.corner.includes('w')?-1:1)*(newW-d.base.w)/2,offY=(d.corner.includes('n')?-1:1)*(newH-d.base.h)/2;
      const worldCx=offX*Math.cos(d.rotation||0)-offY*Math.sin(d.rotation||0),worldCy=offX*Math.sin(d.rotation||0)+offY*Math.cos(d.rotation||0);
      const center={x:d.center.x+worldCx,y:d.center.y+worldCy};o.w=newW;o.h=newH;o.x=center.x-newW/2;o.y=center.y-newH/2;
      if(o.role==='site-boundary')applySiteResize(o,d.base,d.contents);else syncRoomArea(o);
    }else if(d.mode==='draw')drawPointerMove(evt,p);
    renderAll();
  });
  function stopPointer(evt){if(state.marquee&&state.marquee.pointerId===evt.pointerId){finishSelectionMarquee(evt);return;}if(state.treeBrushGesture&&state.treeBrushGesture.pointerId===evt.pointerId){try{$('dl-svg').releasePointerCapture(evt.pointerId);}catch(e){}state.treeBrushGesture=null;renderAll();return;}if(state.pathGesture&&state.pathGesture.pointerId===evt.pointerId){state.pathGesture=null;if(state.pathDraft)state.pathDraft.preview=null;renderAll();return;}if(!state.drag||state.drag.pointerId!==evt.pointerId)return;try{$('dl-svg').releasePointerCapture(evt.pointerId);}catch(e){}const wasDraw=state.drag.mode==='draw';state.drag=null;if(wasDraw)finishDrawing();else renderAll();}
  $('dl-svg').addEventListener('pointerup',stopPointer);$('dl-svg').addEventListener('pointercancel',stopPointer);$('dl-svg').addEventListener('lostpointercapture',()=>{state.drag=null;state.treeBrushGesture=null;});
  $('dl-svg').addEventListener('dblclick',evt=>{if(evt.ctrlKey||evt.metaKey){evt.preventDefault();return;}if(Date.now()<suppressPathDblClickUntil){evt.preventDefault();evt.stopPropagation();return;}if(state.pathDraft){evt.preventDefault();suppressPathDblClickUntil=Date.now()+650;finishPathTool();return;}const g=evt.target.closest('[data-id]');if(!g||state.tool!=='select')return;const o=state.objects.find(x=>x.id===g.dataset.id);if(!o)return;pushHistory();const n=clone(o);n.id=uid('obj');n.x+=18;n.y+=18;n.label=(o.label||'عنصر')+' – نسخة';state.objects.push(n);state.selectedId=n.id;state.selectedIds=[n.id];renderAll();status('تم تكرار العنصر.');});
  $('dl-svg').addEventListener('contextmenu',evt=>{const g=evt.target.closest('[data-id]');if(g){evt.preventDefault();const o=state.objects.find(x=>x.id===g.dataset.id);if(o&&o.role!=='site-boundary'){pushHistory();state.objects=state.objects.filter(x=>x.id!==o.id);state.selectedId=null;state.selectedIds=[];renderAll();status('تم حذف العنصر بالزر الأيمن.');}}});
  function wheelEvent(evt){
    const g=evt.target.closest('[data-id]');
    if(g){const o=state.objects.find(x=>x.id===g.dataset.id);if(o){if(!selectedObjectIds().includes(o.id)){state.selectedId=o.id;state.selectedIds=[o.id];renderAll();}
      if(evt.altKey&&(o.type==='pen'||o.type==='line')){evt.preventDefault();pushHistory();if(o.type==='pen')changePenWidthAt(o,point(evt),evt.deltaY<0?.16:-.16);else{o.strokeWidth=clamp((Number(o.strokeWidth)||2)+(evt.deltaY<0?.5:-.5),.5,36);renderAll();}return;}
      evt.preventDefault();pushHistory();scaleObject(o,evt.deltaY<0?1.06:.9434);return;}}
    if(evt.ctrlKey){evt.preventDefault();setZoom(state.zoom+(evt.deltaY<0?.08:-.08));}
  }
  $('dl-svg').addEventListener('wheel',wheelEvent,{passive:false});
  function deleteSelected(){const ids=selectedObjectIds();if(!ids.length)return;pushHistory();const removed=new Set(ids);state.objects=state.objects.filter(x=>!removed.has(x.id));state.selectedId=null;state.selectedIds=[];renderAll();status(ids.length>1?`تم حذف ${ids.length} عناصر محددة.`:'تم حذف العنصر المحدد.');}
  function duplicateSelected(){const ids=selectedObjectIds();if(!ids.length)return;pushHistory();const copies=[];ids.forEach((id,i)=>{const o=state.objects.find(x=>x.id===id);if(!o)return;const n=clone(o);n.id=uid('obj');n.x+=20+(i%4)*5;n.y+=20+(i%4)*5;n.label=(o.label||'عنصر')+' – نسخة';state.objects.push(n);copies.push(n.id);});state.selectedIds=copies;state.selectedId=copies[copies.length-1]||null;renderAll();}
  $('dl-delete').addEventListener('click',deleteSelected);$('dl-delete-object').addEventListener('click',deleteSelected);$('dl-duplicate-object').addEventListener('click',duplicateSelected);$('dl-duplicate-object').disabled=true;
  $('dl-bring-front').addEventListener('click',()=>{const ids=selectedObjectIds();if(!ids.length)return;pushHistory();const set=new Set(ids),front=state.objects.filter(o=>set.has(o.id)),rest=state.objects.filter(o=>!set.has(o.id));state.objects=rest.concat(front);renderAll();});
  $('dl-delete-object').addEventListener('click',deleteSelected);
  $('dl-selected-fields').addEventListener('input',evt=>{const input=evt.target.closest('[data-prop]');if(!input)return;const o=state.objects.find(x=>x.id===state.selectedId);if(!o)return;const key=input.dataset.prop;if(!input._historySet){pushHistory();input._historySet=true;}if(key==='label'){o.label=input.value;if(o.roomId){const rr=state.rooms.find(r=>r.id===o.roomId);if(rr)rr.name=input.value;}}else if(key==='widthM'||key==='heightM'){const old={x:o.x,y:o.y,w:o.w,h:o.h},contents=o.role==='site-boundary'?captureSiteContents(o):null;if(key==='widthM')o.w=clamp(Number(input.value)*state.pxPerM,18,1000);else o.h=clamp(Number(input.value)*state.pxPerM,18,760);if(o.role==='site-boundary')applySiteResize(o,old,contents);else syncRoomArea(o);}else if(key==='rotation')o.rotation=Number(input.value)||0;else if(key==='fill'||key==='stroke'||key==='dash'||key==='fit'||key==='marker'||key==='roadDirection')o[key]=input.value;else if(key==='arrow'||key==='doubleArrow'||key==='showArea')o[key]=input.value==='true';else if(key==='intensity')o.intensity=Number(input.value);else if(key==='opacity')o.opacity=Number(input.value);else if(key==='strokeWidth')o.strokeWidth=clamp(Number(input.value)||0,0,36);else if(key==='arrowSize')o.arrowSize=clamp(Number(input.value)||12,4,52);else if(key==='roadWidth')o.roadWidth=clamp((Number(input.value)||4.5)*state.pxPerM,8,150);else if(key==='xM')o.x=Number(input.value)*state.pxPerM;else if(key==='yM')o.y=Number(input.value)*state.pxPerM;else if(key==='areaM2'||key==='lineLength')return;renderAll();});
  $('dl-selected-fields').addEventListener('change',evt=>{const input=evt.target.closest('[data-prop]');if(input)input._historySet=false;if(input?.dataset.prop==='label')renderRoomList();});

  function sunCompassPoint(arc,t){const radius=Math.min(arc.w,arc.h)*.455*.825,angle=Math.PI*clamp(Number(t)||0,0,1);return{x:arc.x+arc.w/2+Math.cos(angle)*radius,y:arc.y+arc.h/2+Math.sin(angle)*radius};}
  function placeSunOnCompass(sun,arc,t){const q=sunCompassPoint(arc,t);sun.x=q.x-sun.w/2;sun.y=q.y-sun.h/2;}
  function addSunElement(){pushHistory();const arc=makeObject('sunArc',{x:385,y:130,w:430,h:430,fill:'none',stroke:'#eab308',strokeWidth:1.4,opacity:1,label:'',layer:'environment',role:'environment-guide',locked:true,showArea:false});pushObj(arc);const t=.5,sun=makeObject('sun',{x:0,y:0,w:54,h:54,fill:'#f9c94c',stroke:'#d99b17',strokeWidth:1.8,opacity:1,label:'',layer:'environment',role:'environment-sun',arcId:arc.id,progress:t,timeLabel:'12:00',altitude:90,azimuth:180,intensity:.9,showArea:false});placeSunOnCompass(sun,arc,t);pushObj(sun);state.selectedId=sun.id;state.selectedIds=[sun.id];renderAll();status('أُضيفت بوصلة المسار الشمسي. اسحب الشمس على النطاق السفلي من الشرق عبر الجنوب إلى الغرب.');}
  function addWindElement(){pushHistory();const o=makeObject('wind',{x:250,y:360,w:330,h:145,fill:'none',stroke:'#1594a8',strokeWidth:2.6,opacity:.9,label:'',layer:'environment',role:'environment-wind',intensity:.8,showArea:false});pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];renderAll();status('أُضيفت ثلاثة مسارات رياح منحنية مع رؤوس أسهم مستقلة.');}
  function addNoiseElement(){pushHistory();const o=makeObject('noise',{x:330,y:285,w:220,h:220,fill:'#d97786',stroke:'#d97786',strokeWidth:1.6,opacity:.86,label:'',layer:'environment',role:'environment-noise',intensity:.8,showArea:false});pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];renderAll();status('أُضيفت حلقات الضوضاء المتراكزة؛ كبّرها أو صغّرها بالتمرير.');}
  $('dl-add-sun').addEventListener('click',addSunElement);$('dl-add-wind').addEventListener('click',addWindElement);$('dl-add-noise').addEventListener('click',addNoiseElement);
  $('dl-add-person').addEventListener('click',()=>addManualObject('symbol',600,390,{symbol:'person'}));$('dl-add-car').addEventListener('click',()=>addManualObject('symbol',600,390,{symbol:'car'}));$('dl-add-bike').addEventListener('click',()=>addManualObject('symbol',600,390,{symbol:'bicycle'}));$('dl-add-building').addEventListener('click',()=>addManualObject('symbol',600,390,{symbol:'building'}));
  $('dl-show-all-layers').addEventListener('click',()=>{Object.keys(state.layerVis).forEach(k=>state.layerVis[k]=true);document.querySelectorAll('[data-layer]').forEach(x=>x.checked=true);renderAll();});
  function applySpatialLayout(mode){const all=state.objects.filter(o=>['rect','circle','ellipse','triangle','free','image'].includes(o.type)&&!o.locked&&!['environment','analysis','site'].includes(o.layer));if(all.length<2){state.layout=mode;document.querySelectorAll('[data-layout]').forEach(x=>x.classList.toggle('active',x.dataset.layout===mode));status('تم اختيار نمط التنظيم. أضف عنصرين أو أكثر لتطبيق الترتيب المكاني.');return;}pushHistory();state.layout=mode;const cx=600,cy=390,area={x:210,y:130,w:780,h:500},n=all.length;const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);all.forEach((o,i)=>{let x,y;if(mode==='linear'){x=area.x+area.w*(i+.5)/n-o.w/2;y=cy-o.h/2;}else if(mode==='sequential'){const col=i%2,row=Math.floor(i/2);x=area.x+80+col*(area.w-160)-o.w/2;y=area.y+45+row*100-o.h/2;}else if(mode==='radial'){const a=-Math.PI/2+2*Math.PI*i/n,r=Math.min(area.w,area.h)*.34;x=cx+Math.cos(a)*r-o.w/2;y=cy+Math.sin(a)*r-o.h/2;}else if(mode==='central'){if(i===0){x=cx-o.w/2;y=cy-o.h/2;}else{const a=-Math.PI/2+2*Math.PI*(i-1)/Math.max(1,n-1),r=205;x=cx+Math.cos(a)*r-o.w/2;y=cy+Math.sin(a)*r-o.h/2;}}else if(mode==='grouped'){const group=i%3;x=area.x+group*260+130-o.w/2;y=area.y+50+Math.floor(i/3)*130-o.h/2;}else{const col=mode==='grid'?i%cols:i%3,row=Math.floor(i/(mode==='grid'?cols:3));const ccount=mode==='grid'?cols:3;x=area.x+(col+.5)*area.w/ccount-o.w/2;y=area.y+(row+.5)*area.h/Math.max(1,Math.ceil(n/ccount))-o.h/2;}o.x=clamp(x,30,1140-o.w);o.y=clamp(y,30,730-o.h);});document.querySelectorAll('[data-layout]').forEach(x=>x.classList.toggle('active',x.dataset.layout===mode));renderAll();status(`تم تطبيق التنظيم المكاني: ${mode}. يمكنك تعديل كل عنصر يدوياً بعد الترتيب.`);}
  $('dl-apply-layout').addEventListener('click',()=>applySpatialLayout(state.layout));
  document.querySelectorAll('[data-layout]').forEach(b=>b.addEventListener('click',()=>{state.layout=b.dataset.layout;document.querySelectorAll('[data-layout]').forEach(x=>x.classList.toggle('active',x===b));status(`تم اختيار نمط ${b.textContent.trim()}. اضغط تطبيق التنظيم لترتيب العناصر.`);}));
  $('dl-scale-select').addEventListener('change',()=>{const next=Number($('dl-scale-select').value)||9,old=state.pxPerM;if(next===old)return;pushHistory();const f=next/old,cx=600,cy=390;state.objects.forEach(o=>{const ox=o.x+o.w/2,oy=o.y+o.h/2;o.x=cx+(ox-cx)*f-o.w*f/2;o.y=cy+(oy-cy)*f-o.h*f/2;o.w*=f;o.h*=f;o.strokeWidth*=f;if(o.fontSize)o.fontSize*=f;});state.pxPerM=next;renderAll();status(`تم تحديث مقياس الرسم إلى ${$('dl-scale-select').selectedOptions[0].text}.`);});
  document.addEventListener('keydown',evt=>{if(!$('view-designlab').classList.contains('active'))return;const tag=evt.target.tagName;if(['INPUT','SELECT','TEXTAREA'].includes(tag))return;if(evt.key==='F2'){const o=state.objects.find(x=>x.id===state.selectedId);if(o){evt.preventDefault();const n=prompt('اكتب الاسم الجديد للعنصر:',o.label||'عنصر');if(n!==null&&n.trim()){pushHistory();o.label=n.trim();renderAll();status('تم تحديث اسم العنصر.');}}return;}if(evt.code==='Space'){const o=state.objects.find(x=>x.id===state.selectedId);if(o){evt.preventDefault();pushHistory();o.rotation=((o.rotation||0)+90)%360;renderAll();status('تم تدوير العنصر 90 درجة.');}return;}if(evt.key==='Enter'&&state.pathDraft){evt.preventDefault();finishPathTool();return;}if(evt.key==='Escape'&&state.pathDraft){state.objects=state.objects.filter(x=>x.id!==state.pathDraft.id);state.pathDraft=null;state.pathGesture=null;renderAll();setTool('select');status('تم إلغاء رسم المسار.');return;}});

  // Image reference: upload from disk or capture a frame from the device camera.
  let dlCameraStream=null;
  function addImageReference(dataUrl,label='صورة مرجعية'){
    pushHistory();const o=makeObject('image',{x:350,y:260,w:260,h:180,fill:'#dbeafe',stroke:'#60a5fa',strokeWidth:2,opacity:1,label,href:dataUrl,fit:'xMidYMid meet',layer:'graphics',role:'reference-image',locked:false});pushObj(o);state.selectedId=o.id;state.selectedIds=[o.id];state.hasGenerated=true;renderAll();setTool('select');status('أُدرجت الصورة المرجعية. اسحبها لتغيير موضعها، وحددها واستخدم Scroll لتغيير حجمها.');
  }
  $('dl-insert-image').addEventListener('click',()=> $('dl-image-file').click());
  $('dl-image-file').addEventListener('change',evt=>{const file=evt.target.files&&evt.target.files[0];evt.target.value='';if(!file)return;if(!file.type.startsWith('image/')||file.type==='image/svg+xml'){status('اختر صورة PNG أو JPG أو WEBP أو GIF لأسباب أمنية.');return;}if(file.size>12*1024*1024){status('حجم الصورة أكبر من 12 MB. اختر صورة أصغر.');return;}const reader=new FileReader();reader.onload=()=>{const image=new Image();image.onload=()=>{const max=1800,scale=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.86);addImageReference(data,file.name.replace(/\.[^.]+$/,'')||'صورة مرجعية');};image.onerror=()=>status('تعذر فتح ملف الصورة.');image.src=String(reader.result);};reader.onerror=()=>status('تعذر قراءة الصورة من الجهاز.');reader.readAsDataURL(file);});
  async function openCamera(){const modal=$('dl-camera-modal'),video=$('dl-camera-video');modal.classList.remove('dl-hidden');$('dl-camera-note').textContent='جارٍ طلب إذن الكاميرا…';try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('secure-context');dlCameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});video.srcObject=dlCameraStream;await video.play();$('dl-camera-note').textContent='حرّك الكاميرا إلى الصورة المطلوبة ثم اضغط «التقاط وإدراج».';}catch(err){closeCamera();const msg=err&&err.name==='NotAllowedError'?'لم تسمح للمتصفح باستخدام الكاميرا. يمكنك إدراج صورة من جهازك بدلاً من ذلك.':err&&err.message==='secure-context'?'الكاميرا تحتاج إلى HTTPS أو localhost. افتح الموقع من رابط آمن ثم جرّب مجدداً.':'تعذّر الوصول إلى الكاميرا. تحقق من توصيلها ومن صلاحيات المتصفح.';status(msg);}}
  function closeCamera(){if(dlCameraStream){dlCameraStream.getTracks().forEach(t=>t.stop());dlCameraStream=null;}$('dl-camera-video').srcObject=null;$('dl-camera-modal').classList.add('dl-hidden');}
  $('dl-open-camera').addEventListener('click',openCamera);$('dl-camera-close').addEventListener('click',closeCamera);$('dl-camera-cancel').addEventListener('click',closeCamera);$('dl-camera-modal').addEventListener('click',e=>{if(e.target===$('dl-camera-modal'))closeCamera();});
  $('dl-camera-capture').addEventListener('click',()=>{const video=$('dl-camera-video');if(!video.videoWidth||!video.videoHeight){status('الكاميرا لم تبدأ بعد.');return;}const canvas=document.createElement('canvas'),max=1800,scale=Math.min(1,max/video.videoWidth);canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.88);closeCamera();addImageReference(data,'صورة من الكاميرا');});
  // Project data and site controls.
  $('dl-project-type').addEventListener('change',()=>{pushHistory();loadProgram($('dl-project-type').value);status('تم تحميل برنامج وظيفي مبدئي. راجع الفراغات والمساحات.');});
  $('dl-space-list').addEventListener('change',evt=>{const check=evt.target.closest('[data-room-check]'),area=evt.target.closest('[data-room-area]');if(check){pushHistory();const r=state.rooms.find(x=>x.id===check.dataset.roomCheck);if(r)r.selected=check.checked;const input=document.querySelector(`[data-room-area="${check.dataset.roomCheck}"]`);if(input)input.disabled=!check.checked;updateStats();return;}if(area){pushHistory();const r=state.rooms.find(x=>x.id===area.dataset.roomArea);if(r)r.area=clamp(Number(area.value)||1,1,AREA_MAX);updateStats();}});
  $('dl-space-list').addEventListener('input',evt=>{const area=evt.target.closest('[data-room-area]');if(area){const r=state.rooms.find(x=>x.id===area.dataset.roomArea);if(r){r.area=clamp(Number(area.value)||1,1,AREA_MAX);updateStats();}}});
  $('dl-select-all').addEventListener('click',()=>{pushHistory();state.rooms.forEach(r=>r.selected=true);renderRoomList();});
  $('dl-add-space').addEventListener('click',()=>{const name=$('dl-new-space-name').value.trim();if(!name){$('dl-new-space-name').focus();return;}pushHistory();state.rooms.push({id:uid('room'),name,area:clamp(Number($('dl-new-space-area').value)||20,1,AREA_MAX),zone:$('dl-new-space-zone').value,selected:true});$('dl-new-space-name').value='';renderRoomList();status('أضيف الفراغ إلى البرنامج الوظيفي.');});
  $('dl-generate-zoning').addEventListener('click',()=>createZoning(state.layout));$('dl-generate-alternatives').addEventListener('click',createAlternatives);
  // Legacy layout buttons remain hidden for backward compatibility; visible workspace layout controls are wired below.
  $('dl-apply-site').addEventListener('click',()=>{readSiteInputs(false);generateSiteLayers();renderAll();status('تم تحديث طبقة التحليل. أضف عناصر الشمس والرياح والضوضاء يدوياً من الشريط.');});
  ['dl-site-width','dl-site-depth'].forEach(id=>$(id).addEventListener('change',()=>updateStats()));['dl-floors','dl-coverage','dl-project-title','dl-road-side','dl-north-side','dl-sun-side','dl-wind-side','dl-noise-side','dl-view-side'].forEach(id=>$(id).addEventListener('change',()=>{readSiteInputs(false);updateStats();}));
  document.querySelectorAll('[data-layer]').forEach(input=>input.addEventListener('change',()=>{state.layerVis[input.dataset.layer]=input.checked;renderAll();}));
  ['dl-layer-access','dl-layer-sun','dl-layer-wind','dl-layer-noise','dl-layer-view'].forEach(id=>$(id).addEventListener('change',()=>{if(state.hasGenerated)$('dl-apply-site').click();}));
  document.querySelectorAll('[data-dl-action]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.dlAction;if(a==='fit')fitZoom();if(a==='clear-selection'){state.selectedId=null;state.selectedIds=[];renderAll();}if(a==='delete')deleteSelected();}));
  $('dl-undo').addEventListener('click',undo);$('dl-redo').addEventListener('click',redo);
  $('dl-svg').addEventListener('wheel',evt=>{if(!evt.ctrlKey)return;evt.preventDefault();setZoom(state.zoom+(evt.deltaY<0?.08:-.08));},{passive:false});
  function setZoom(z){state.zoom=clamp(z,.55,1.8);const w=1200/state.zoom,h=780/state.zoom,x=(1200-w)/2,y=(780-h)/2;$('dl-svg').setAttribute('viewBox',`${x} ${y} ${w} ${h}`);$('dl-zoom-label').textContent=`${Math.round(state.zoom*100)}%`;}
  function fitZoom(){setZoom(1);}
  $('dl-zoom-in').addEventListener('click',()=>setZoom(state.zoom+.12));$('dl-zoom-out').addEventListener('click',()=>setZoom(state.zoom-.12));$('dl-zoom-fit').addEventListener('click',fitZoom);
  $('dl-fullscreen').addEventListener('click',async()=>{const app=$('dl-app');try{if(!document.fullscreenElement){await app.requestFullscreen?.();app.classList.add('dl-screen-full');$('dl-fullscreen').innerHTML='<i class="fa-solid fa-compress"></i>';}else{await document.exitFullscreen();app.classList.remove('dl-screen-full');$('dl-fullscreen').innerHTML='<i class="fa-solid fa-expand"></i>';}}catch(e){app.classList.toggle('dl-screen-full');}});
  document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;$('dl-app').classList.toggle('dl-screen-full',f);$('dl-fullscreen').innerHTML=f?'<i class="fa-solid fa-compress"></i>':'<i class="fa-solid fa-expand"></i>';});
  $('dl-save').addEventListener('click',()=>{try{readSiteInputs();const data=projectPayload();localStorage.setItem('hamido_design_lab_project',JSON.stringify(data));status('تم حفظ المشروع محلياً على هذا الجهاز.');}catch(e){status('تعذر الحفظ المحلي؛ قد تكون مساحة التخزين ممتلئة.');}});
  function normalizeLegacySunCompassObjects(){
    state.objects.filter(o=>o.type==='sunArc').forEach(arc=>{if(Math.abs((Number(arc.w)||0)-(Number(arc.h)||0))>8){const size=Math.max(Number(arc.w)||0,Number(arc.h)||0,320),cx=arc.x+arc.w/2,cy=arc.y+arc.h/2;arc.x=cx-size/2;arc.y=cy-size/2;arc.w=size;arc.h=size;}});
    state.objects.filter(o=>o.type==='sun'&&o.arcId).forEach(sun=>{const arc=state.objects.find(a=>a.id===sun.arcId&&a.type==='sunArc');if(arc)placeSunOnCompass(sun,arc,clamp(Number(sun.progress??.5),0,1));});
  }
  $('dl-load').addEventListener('click',()=>{try{const raw=localStorage.getItem('hamido_design_lab_project');if(!raw){status('لا يوجد مشروع محفوظ على هذا الجهاز بعد.');return;}pushHistory();const d=JSON.parse(raw);state.projectType=d.project?.type||d.projectType||'residential';state.title=d.project?.title||d.title||'مشروع معماري جديد';state.floors=d.project?.floors||d.floors||1;state.coverage=d.project?.coverage||d.coverage||45;state.site=d.site||state.site;state.rooms=d.program||d.rooms||[];state.layout=d.layout||'balanced';state.objects=d.objects||[];normalizeLegacySunCompassObjects();state.layerVis=d.layers||d.layerVis||state.layerVis;state.hasGenerated=state.objects.some(o=>o.role==='program-room');state.selectedId=null;state.selectedIds=[];syncControls();renderAll();status('تم فتح المشروع المحفوظ.');}catch(e){status('تعذر فتح المشروع المحفوظ.');}});
  function projectPayload(){return {schema:'hamido-design-lab-v1',savedAt:new Date().toISOString(),project:{title:state.title,type:state.projectType,floors:state.floors,coverage:state.coverage},site:state.site,program:state.rooms,layout:state.layout,objects:state.objects,selectedIds:state.selectedIds,layers:state.layerVis,zoom:state.zoom,siteBox:state.siteBox,pxPerM:state.pxPerM};}
  const AUTO_KEY='hamido_design_lab_autosave_v1';
  function applyProjectData(d){
    const project=d.project||{};
    state.projectType=project.type||d.projectType||'residential';
    state.title=project.title||d.title||'مشروع معماري جديد';
    state.floors=project.floors||d.floors||1;
    state.coverage=project.coverage||d.coverage||45;
    state.site=d.site||state.site;
    state.rooms=d.program||d.rooms||[];
    state.layout=d.layout||'balanced';
    state.objects=Array.isArray(d.objects)?d.objects:[];
    state.layerVis=d.layers||d.layerVis||state.layerVis;
    state.siteBox=d.siteBox||state.siteBox;
    state.pxPerM=Number(d.pxPerM)||state.pxPerM;
    state.zoom=clamp(Number(d.zoom)||1,.55,1.8);
    normalizeLegacySunCompassObjects();
    state.hasGenerated=state.objects.some(o=>o.role==='program-room');
    state.selectedId=null;state.selectedIds=[];
    syncControls();setZoom(state.zoom);renderAll();
    if(d.drafts){if($('dl-new-space-name'))$('dl-new-space-name').value=d.drafts.newSpaceName||'';if($('dl-new-space-area'))$('dl-new-space-area').value=d.drafts.newSpaceArea||'20';if($('dl-new-space-zone'))$('dl-new-space-zone').value=d.drafts.newSpaceZone||'public';if($('dl-site-shape')&&d.drafts.siteShape)$('dl-site-shape').value=d.drafts.siteShape;if($('dl-scale-select')&&d.drafts.scale)$('dl-scale-select').value=d.drafts.scale;}
  }
  function saveAutoProject(){
    try{readSiteInputs();const data=projectPayload();data.drafts={newSpaceName:$('dl-new-space-name')?.value||'',newSpaceArea:$('dl-new-space-area')?.value||'20',newSpaceZone:$('dl-new-space-zone')?.value||'public',siteShape:$('dl-site-shape')?.value||'rect',scale:$('dl-scale-select')?.value||'9'};localStorage.setItem(AUTO_KEY,JSON.stringify(data));}catch(e){/* يبقى المشروع الحالي في الذاكرة إذا تعذر التخزين */}
  }
  let autoSaveTimer=0;
  function scheduleAutoSave(){clearTimeout(autoSaveTimer);autoSaveTimer=setTimeout(saveAutoProject,450);}
  function restoreAutoProject(){
    try{const raw=localStorage.getItem(AUTO_KEY);if(!raw)return false;const d=JSON.parse(raw);if(!d||!Array.isArray(d.objects)||!Array.isArray(d.program))return false;applyProjectData(d);return true;}catch(e){return false;}
  }
  const autoSaveRoot=$('dl-app');
  ['input','change','click','pointerup','keyup'].forEach(type=>autoSaveRoot.addEventListener(type,scheduleAutoSave,true));
  window.addEventListener('pagehide',saveAutoProject);

  function syncControls(){$('dl-project-title').value=state.title;$('dl-project-type').value=state.projectType;$('dl-floors').value=state.floors;$('dl-coverage').value=state.coverage;$('dl-site-width').value=state.site.width;$('dl-site-depth').value=state.site.depth;$('dl-road-side').value=state.site.road;$('dl-north-side').value=state.site.north;$('dl-sun-side').value=state.site.sun;$('dl-wind-side').value=state.site.wind;$('dl-noise-side').value=state.site.noise;$('dl-view-side').value=state.site.view;document.querySelectorAll('[data-layer]').forEach(input=>{input.checked=!!state.layerVis[input.dataset.layer];});document.querySelectorAll('[data-layout]').forEach(b=>b.classList.toggle('active',b.dataset.layout===state.layout));renderRoomList();}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
  function getSvgString(){const clone=$('dl-svg').cloneNode(true);clone.setAttribute('xmlns',svgNS);clone.setAttribute('width','2400');clone.setAttribute('height','1560');const sel=clone.querySelector('#dl-selection-layer');if(sel)sel.innerHTML='';return new XMLSerializer().serializeToString(clone);}
  $('dl-export-json').addEventListener('click',()=>download(new Blob([JSON.stringify(projectPayload(),null,2)],{type:'application/json;charset=utf-8'}),`hamido-design-lab-${state.projectType}.json`));
  $('dl-export-svg').addEventListener('click',()=>download(new Blob([getSvgString()],{type:'image/svg+xml;charset=utf-8'}),`hamido-design-lab-${state.projectType}.svg`));
  $('dl-export-png').addEventListener('click',()=>{const data=getSvgString(),url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml;charset=utf-8'})),img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1560;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f8fc';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(blob)download(blob,`hamido-design-lab-${state.projectType}.png`);URL.revokeObjectURL(url);},'image/png');};img.onerror=()=>{URL.revokeObjectURL(url);status('تعذر تصدير PNG في هذا المتصفح. استخدم SVG.');};img.src=url;});
  $('dl-export-pdf').addEventListener('click',()=>{const p=projectPayload(),svg=getSvgString();const area=$('dl-print-area');area.innerHTML=`<div class="dl-print-header"><div><h1 style="margin:0;font-size:22px">${esc(state.title)}</h1><div class="dl-print-small">HAMEDO DESIGN LAB • ${esc(PROGRAMS[state.projectType]?.title||'مخطط حر')} • ${new Date().toLocaleDateString('ar')}</div></div><div style="font-weight:900;color:#1e3a8a">اسأل حاميدو</div></div>${svg}<div class="dl-print-grid"><div class="dl-print-card"><b>بيانات الأرض</b><p>الأبعاد: ${state.site.width} × ${state.site.depth} م</p><p>المساحة: ${Math.round(state.site.width*state.site.depth)} م²</p><p>الشارع: ${normSide(state.site.road)}</p></div><div class="dl-print-card"><b>البرنامج الوظيفي</b><p>عدد الفراغات: ${selectedRooms().length}</p><p>المساحة الصافية: ${Math.round(totalArea())} م²</p><p>عدد الطوابق: ${state.floors}</p></div><div class="dl-print-card"><b>الفراغات</b><p>${selectedRooms().map(r=>`${esc(r.name)} (${r.area} م²)`).join(' • ')}</p></div><div class="dl-print-card"><b>ملاحظة منهجية</b><p>هذه لوحة تخطيط مفاهيمي أولي وليست مخططاً تنفيذياً أو تحققاً من الكودات. يجب التحقق من الأبعاد والقيود محلياً.</p></div></div>`;document.body.classList.add('dl-printing');window.print();setTimeout(()=>{document.body.classList.remove('dl-printing');area.innerHTML='';},800);});

  // Keyboard shortcuts and selection safeguards.
  document.addEventListener('keydown',evt=>{if(!$('view-designlab').classList.contains('active'))return;const tag=evt.target.tagName;if(['INPUT','SELECT','TEXTAREA'].includes(tag))return;if((evt.ctrlKey||evt.metaKey)&&evt.key.toLowerCase()==='z'){evt.preventDefault();evt.shiftKey?redo():undo();return;}if((evt.ctrlKey||evt.metaKey)&&evt.key.toLowerCase()==='y'){evt.preventDefault();redo();return;}if(evt.key==='Delete'||evt.key==='Backspace'){deleteSelected();return;}if(evt.key==='Escape'){state.selectedId=null;state.selectedIds=[];setTool('select');renderAll();return;}const keys={v:'select',r:'rect',c:'circle',t:'text',f:'free'};if(keys[evt.key.toLowerCase()])setTool(keys[evt.key.toLowerCase()]);});
  window.addEventListener('beforeunload',()=>{if(dlCameraStream)dlCameraStream.getTracks().forEach(t=>t.stop());});
  $('dl-undo').disabled=true;$('dl-redo').disabled=true;state.rooms=[];state.siteBox={x:170,y:100,w:860,h:560};state.pxPerM=Number($('dl-scale-select').value)||9;readSiteInputs(false);const autoRestored=restoreAutoProject();if(!autoRestored)renderAll();$('dl-canvas-empty').classList.toggle('dl-hidden',!!state.objects.length);updateHistoryButtons();
})();
