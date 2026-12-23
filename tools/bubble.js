(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const programSelect = $('bd-program');
  if (!programSelect) return;

  // Default areas are preliminary programming placeholders (m²), not code minima.
  const PROGRAMS = {
    residential: {
      title: 'سكني',
      description: 'نموذج لمسكن عائلي: يفصل نسبياً بين الحركة العامة والخاصة، ويقرّب المعيشة والطعام والمطبخ، ويربط غرفة النوم الرئيسية بحمامها الخاص.',
      rooms: [
        ['entry','مدخل رئيسي',8,'transition',1],['living','صالة معيشة',28,'public',1],['dining','منطقة طعام',14,'public',1],['kitchen','مطبخ',15,'service',1],['master','غرفة نوم رئيسية',18,'private',1],['masterBath','حمام رئيسي',6,'private',1],['bedrooms','غرف نوم إضافية',28,'private',1],['sharedBath','حمام مشترك',6,'private',1],['guest','غرفة ضيوف',14,'public',1],['laundry','غسيل وكي',5,'service',0],['storage','مخزن منزلي',4,'service',0],['balcony','شرفة / تراس',8,'outdoor',1],['stair','درج / مصعد',10,'transition',0]
      ],
      rules: [['entry','living',5],['entry','guest',4],['entry','stair',4],['living','dining',5],['dining','kitchen',5],['kitchen','storage',4],['master','masterBath',5],['bedrooms','sharedBath',4],['guest','living',4],['living','balcony',4],['master','living',2],['bedrooms','living',2],['kitchen','bedrooms',1],['guest','master',1],['laundry','kitchen',3],['laundry','sharedBath',3],['entry','kitchen',2],['stair','bedrooms',3]]
    },
    commercial: {
      title: 'تجاري / محلات',
      description: 'نموذج لمحل أو مساحة بيع: يربط المدخل بمنطقة العرض والكاشير، ويقرب التخزين من الاستلام والخدمات مع فصل نسبي عن مسار الزبائن.',
      rooms: [
        ['entry','مدخل وواجهة',12,'public',1],['sales','منطقة بيع وعرض',75,'public',1],['cashier','كاشير / دفع',8,'public',1],['stock','مخزن بضائع',20,'support',1],['loading','استلام وتحميل',14,'service',0],['admin','إدارة / مكتب',12,'staff',0],['staff','استراحة موظفين',12,'staff',0],['toilets','دورات مياه',10,'service',1],['fitting','غرف قياس / تجربة',12,'public',0],['security','أمن ومراقبة',5,'staff',0]
      ],
      rules: [['entry','sales',5],['sales','cashier',5],['sales','fitting',5],['stock','loading',5],['sales','stock',4],['admin','staff',4],['staff','toilets',3],['sales','toilets',2],['entry','cashier',3],['loading','sales',2],['loading','entry',1],['admin','sales',2],['security','entry',4],['security','sales',3]]
    },
    cultural: {
      title: 'ثقافي ومركز ثقافي',
      description: 'يربط الاستقبال بالفعاليات والمعارض، ويقرب الورش من التخزين والتحضير، مع فصل حركة الخدمات عن الجمهور قدر الإمكان.',
      rooms: [
        ['entry','مدخل رئيسي',20,'transition',1],['lobby','بهو واستقبال',55,'public',1],['gallery','معرض / مساحة عرض',100,'display',1],['hall','قاعة متعددة الاستخدام',120,'display',1],['workshop','ورش تعليمية',45,'learning',1],['library','مكتبة / موارد',50,'learning',0],['admin','إدارة وموظفون',30,'staff',0],['storage','مخازن وتجهيزات',22,'support',1],['loading','تحميل وخدمة',18,'service',0],['cafe','مقهى / ضيافة',35,'public',0],['toilets','خدمات ودورات مياه',22,'service',1],['courtyard','فناء / ساحة خارجية',70,'outdoor',0]
      ],
      rules: [['entry','lobby',5],['lobby','gallery',5],['lobby','hall',5],['gallery','hall',3],['workshop','storage',5],['workshop','library',4],['loading','storage',5],['loading','gallery',2],['admin','lobby',3],['cafe','lobby',4],['cafe','courtyard',4],['toilets','lobby',3],['toilets','hall',3],['workshop','hall',3],['loading','entry',1]]
    },
    social: {
      title: 'اجتماعي / مجتمعي',
      description: 'نموذج لمركز مجتمعي: يجعل الاستقبال نقطة توزيع، ويربط القاعات والأنشطة بالخدمات، مع وصول واضح وآمن للفراغات العامة.',
      rooms: [
        ['entry','مدخل',14,'transition',1],['reception','استقبال وانتظار',28,'public',1],['hall','قاعة مجتمعية',100,'display',1],['activities','غرف أنشطة',55,'learning',1],['meeting','غرف اجتماعات',30,'staff',0],['training','قاعة تدريب',55,'learning',1],['admin','إدارة',18,'staff',0],['kitchen','مطبخ تحضيري / ضيافة',14,'service',0],['storage','مخزن',12,'support',0],['toilets','دورات مياه',20,'service',1],['courtyard','ساحة خارجية',65,'outdoor',0]
      ],
      rules: [['entry','reception',5],['reception','hall',5],['hall','activities',4],['activities','training',4],['meeting','admin',4],['kitchen','hall',4],['storage','hall',2],['toilets','hall',3],['toilets','activities',3],['reception','admin',3],['hall','courtyard',5],['entry','courtyard',3],['kitchen','storage',4]]
    },
    mixed: {
      title: 'متعدد الاستخدامات',
      description: 'نموذج يجمع أنشطة عامة وتجارية ومكاتب أو سكن: يركز على وضوح المداخل والنوى الرأسية، ويقلل التعارض بين الخدمة والحركة الخاصة.',
      rooms: [
        ['mainEntry','مدخل / بهو مركزي',35,'transition',1],['retail','محلات ومنطقة تجارية',110,'public',1],['office','مكاتب',80,'staff',1],['resLobby','بهو سكني خاص',28,'private',1],['residential','وحدات سكنية',160,'private',1],['core','نواة حركة رأسية',35,'transition',1],['shared','مرافق مشتركة',55,'public',0],['loading','تحميل وخدمات',25,'service',1],['storage','مخازن',24,'support',0],['toilets','دورات مياه عامة',20,'service',1],['plant','غرف ميكانيك وكهرباء',18,'service',0]
      ],
      rules: [['mainEntry','retail',5],['mainEntry','office',4],['mainEntry','resLobby',4],['resLobby','core',5],['residential','core',5],['retail','loading',4],['loading','storage',5],['office','core',4],['shared','resLobby',3],['shared','office',3],['toilets','retail',3],['toilets','office',3],['loading','resLobby',0],['loading','residential',0],['plant','core',4],['plant','loading',3]]
    },
    administrative: {
      title: 'إداري ومكاتب',
      description: 'نموذج لمبنى إداري: يربط الاستقبال بخدمات الجمهور والاجتماعات، ويجمع المكاتب ومساندتها، ويحد من مرور الزوار داخل مناطق الموظفين.',
      rooms: [
        ['entry','مدخل رئيسي',15,'transition',1],['reception','استقبال وانتظار',35,'public',1],['openOffice','مكاتب مفتوحة',95,'staff',1],['privateOffice','مكاتب إدارية',45,'staff',1],['meeting','قاعات اجتماعات',40,'staff',1],['records','أرشيف وسجلات',24,'support',0],['it','غرفة تقنية / خوادم',12,'service',0],['pantry','استراحة موظفين',18,'staff',0],['toilets','دورات مياه',20,'service',1],['copy','طباعة ونسخ',12,'support',0],['security','أمن وتحكم',8,'staff',0]
      ],
      rules: [['entry','reception',5],['reception','meeting',4],['reception','openOffice',3],['openOffice','privateOffice',4],['openOffice','copy',4],['privateOffice','meeting',4],['records','privateOffice',4],['records','openOffice',2],['it','openOffice',3],['it','security',3],['pantry','openOffice',4],['pantry','toilets',3],['toilets','reception',3],['entry','openOffice',2],['security','entry',4]]
    },
    museum: {
      title: 'متحف',
      description: 'نموذج متحف: يربط المدخل والتذاكر بمسار العرض العام، بينما ترتبط المخازن والتحضير والترميم بمسار خدمة ومناولة منفصل.',
      rooms: [
        ['entry','مدخل رئيسي',30,'transition',1],['lobby','بهو وتذاكر',65,'public',1],['permanent','معرض دائم',180,'display',1],['temporary','معرض مؤقت',110,'display',1],['education','تعليم وورش',55,'learning',0],['collection','مخزن مقتنيات',45,'support',0],['conservation','ترميم وتحضير',35,'service',0],['loading','استلام أعمال فنية',22,'service',0],['admin','إدارة وموظفون',28,'staff',0],['shop','متجر متحف',25,'public',0],['cafe','مقهى',45,'public',0],['toilets','دورات مياه',25,'service',1],['courtyard','فناء',70,'outdoor',0]
      ],
      rules: [['entry','lobby',5],['lobby','permanent',5],['lobby','temporary',5],['permanent','temporary',3],['education','permanent',4],['collection','conservation',5],['loading','collection',5],['conservation','permanent',3],['admin','lobby',2],['shop','lobby',4],['cafe','lobby',4],['toilets','lobby',3],['loading','lobby',1],['loading','entry',1],['courtyard','cafe',4]]
    },
    exhibition: {
      title: 'معارض وقاعات عرض',
      description: 'نموذج مركز معارض: يربط التسجيل والبهو بقاعات العرض، ويجعل التحميل والمخازن والخدمات قريبة من مناطق التجهيز لا من مسارات الزوار.',
      rooms: [
        ['entry','مدخل وتسجيل',24,'transition',1],['foyer','بهو تمهيدي',55,'public',1],['hallA','قاعة عرض رئيسية',180,'display',1],['hallB','قاعة عرض مرنة',130,'display',0],['conference','قاعة مؤتمرات',90,'display',0],['storage','مخزن تجهيزات',35,'support',1],['loading','تحميل وتنزيل',28,'service',1],['technical','خدمات تقنية',20,'service',0],['admin','إدارة وتنظيم',24,'staff',0],['cafe','مقهى واستراحة',40,'public',0],['toilets','دورات مياه',24,'service',1],['security','أمن',10,'staff',0]
      ],
      rules: [['entry','foyer',5],['foyer','hallA',5],['foyer','hallB',4],['hallA','hallB',4],['hallA','storage',3],['storage','loading',5],['technical','hallA',5],['technical','hallB',5],['admin','entry',3],['admin','foyer',3],['cafe','foyer',4],['toilets','foyer',3],['security','entry',4],['loading','foyer',1],['loading','entry',1]]
    },
    education: {
      title: 'تعليمي',
      description: 'نموذج مدرسة أو مركز تعلم: يربط المدخل بالاستقبال، ويجمع الصفوف والمكتبة والمختبرات ضمن مناطق تعلم واضحة، مع خدمات مساندة قريبة.',
      rooms: [
        ['entry','مدخل',20,'transition',1],['reception','استقبال وإدارة',30,'public',1],['classrooms','صفوف تعليمية',150,'learning',1],['labs','مختبرات',70,'learning',1],['prep','تحضير ومخازن مختبر',22,'support',0],['library','مكتبة',55,'learning',1],['staff','غرف المدرسين',35,'staff',0],['hall','قاعة متعددة',90,'display',0],['cafeteria','كافتيريا',50,'public',0],['toilets','دورات مياه',30,'service',1],['courtyard','ساحة / ملعب',120,'outdoor',0],['plant','خدمات تقنية',15,'service',0]
      ],
      rules: [['entry','reception',5],['reception','classrooms',4],['classrooms','library',4],['classrooms','labs',3],['labs','prep',5],['staff','classrooms',4],['staff','labs',3],['hall','courtyard',4],['cafeteria','courtyard',4],['toilets','classrooms',3],['toilets','hall',3],['plant','labs',4],['entry','courtyard',3],['reception','staff',4]]
    },
    hotel: {
      title: 'فندقي وضيافة',
      description: 'نموذج فندق: يربط الاستقبال بالردهة والخدمات العامة، ويجمع غرف النزلاء مع الحركة الرأسية وخدمات الطوابق، ويفصل مسارات الخدمة قدر الإمكان.',
      rooms: [
        ['entry','مدخل',18,'transition',1],['lobby','ردهة واستقبال',75,'public',1],['rooms','غرف النزلاء',180,'private',1],['corridor','ممرات ونواة حركة',65,'transition',1],['restaurant','مطعم',85,'public',1],['kitchen','مطبخ',45,'service',1],['housekeeping','خدمات الطوابق',25,'support',0],['laundry','مغسلة',24,'service',0],['admin','إدارة',25,'staff',0],['loading','تحميل وخدمة',20,'service',0],['gym','نادي / مرافق',65,'public',0],['toilets','دورات مياه عامة',25,'service',1]
      ],
      rules: [['entry','lobby',5],['lobby','restaurant',4],['lobby','rooms',3],['rooms','corridor',5],['rooms','housekeeping',4],['housekeeping','laundry',4],['kitchen','restaurant',5],['kitchen','loading',4],['admin','lobby',3],['gym','lobby',4],['toilets','lobby',3],['loading','lobby',1],['loading','rooms',0],['laundry','rooms',2]]
    }
  };

  const ZONE_COLORS = {
    public:'#2563eb', private:'#7c3aed', service:'#d97706', staff:'#0d9488',
    transition:'#64748b', display:'#0891b2', learning:'#4f46e5', support:'#b45309', outdoor:'#16a34a'
  };
  const ZONE_LABELS = {public:'عام',private:'خاص',service:'خدمي',staff:'موظفون',transition:'حركة',display:'عرض / نشاط',learning:'تعلم',support:'دعم',outdoor:'خارجي'};
  const SCORE_LABELS = ['فصل مفضّل','ضعيفة جداً','ضعيفة','متوسطة','قوية','أساسية'];
  const SCORE_COLORS = ['#e11d48','#fb7185','#94a3b8','#60a5fa','#06b6d4','#1e3a8a'];
  const WIDTH = 900, HEIGHT = 590;

  let choices = [];
  let rooms = [];
  let relations = new Map();
  let nodes = [];
  let hasDiagram = false;
  let dragging = null;
  let selectedNodeIndex = -1;

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function pairKey(a,b) { return [a,b].sort().join('::'); }
  function getRelation(a,b) { return relations.get(pairKey(a.id,b.id)) ?? 2; }
  function relationDefault(programId,a,b) {
    const p = PROGRAMS[programId];
    const explicit = (p.rules || []).find(r => pairKey(r[0],r[1]) === pairKey(a.id,b.id));
    if (explicit) return explicit[2];
    if (a.zone === b.zone) {
      if (['public','display','learning','outdoor'].includes(a.zone)) return 3;
      if (['private','staff'].includes(a.zone)) return 3;
      if (['service','support'].includes(a.zone)) return 3;
      return 2;
    }
    const combo = [a.zone,b.zone].sort().join('::');
    const generic = {
      'public::transition':4,'display::public':4,'learning::public':3,'outdoor::public':4,
      'private::transition':2,'private::public':2,'private::service':2,'private::support':2,
      'service::support':4,'service::transition':2,'service::public':2,'public::staff':2,
      'staff::support':3,'display::service':2,'display::support':2,'learning::support':4,
      'outdoor::transition':3,'private::staff':2,'learning::staff':3,'service::staff':2,
      'display::transition':3,'outdoor::display':3,'learning::transition':3
    };
    return generic[combo] ?? 2;
  }

  function loadProgram(programId) {
    const p = PROGRAMS[programId] || PROGRAMS.residential;
    choices = p.rooms.map(([id,name,area,zone,on]) => ({id,name,area,zone,selected:!!on,custom:false}));
    $('bd-program-description').textContent = p.description;
    hasDiagram = false;
    nodes = [];
    selectedNodeIndex = -1;
    $('bd-empty').classList.add('hidden');
    $('bd-canvas-wrap').classList.remove('hidden');
    $('bd-rel-panel').classList.add('hidden');
    ['bd-reflow','bd-export-png','bd-export-json'].forEach(id => $(id).disabled = true);
    if ($('bd-duplicate-selected')) $('bd-duplicate-selected').disabled = true;
    if ($('bd-delete-selected')) $('bd-delete-selected').disabled = true;
    renderChoices();
  }

  function renderChoices() {
    $('bd-room-list').innerHTML = choices.map(room => `
      <label class="bd-room-row">
        <input type="checkbox" data-bd-choose="${esc(room.id)}" ${room.selected?'checked':''} class="w-4 h-4 accent-blue-700 cursor-pointer" />
        <span class="min-w-0"><span class="block text-xs font-extrabold text-slate-800">${esc(room.name)}</span><span class="block text-[9px] text-slate-400 mt-0.5">${ZONE_LABELS[room.zone] || 'مخصص'}${room.custom?' • مخصص':''}</span></span>
        <span class="flex items-center gap-1"><input class="bd-room-area" type="number" min="1" max="10000" step="0.1" value="${Number(room.area)||1}" data-bd-area="${esc(room.id)}" aria-label="مساحة ${esc(room.name)} بالمتر المربع" ${room.selected?'':'disabled'} /><span class="text-[9px] text-slate-400">م²</span></span>
      </label>`).join('');
    updateAreaSummary();
  }

  function updateAreaSummary() {
    const selected = choices.filter(r => r.selected);
    const total = selected.reduce((sum,r) => sum + (Number(r.area)||0),0);
    $('bd-total-area').textContent = `${Math.round(total*10)/10} m²`;
    (()=>{const e=$('bd-node-count');if(e)e.textContent = `${selected.length} فراغات مختارة`})();
  }

  function selectedRooms() {
    return choices.filter(r => r.selected).map(r => ({...r, area:Math.max(1,Math.min(10000,Number(r.area)||1))}));
  }

  function buildRelations(programId,selected) {
    relations = new Map();
    for (let i=0;i<selected.length;i++) for (let j=i+1;j<selected.length;j++) {
      relations.set(pairKey(selected[i].id,selected[j].id), relationDefault(programId,selected[i],selected[j]));
    }
  }

  // Bubble radius and programmed area are two views of the same value.
  // A logarithmic mapping keeps small rooms readable and supports large halls up to 10,000 m².
  const AREA_MIN = 1;
  const AREA_MAX = 10000;
  const RADIUS_MIN = 24;
  const RADIUS_MAX = 125;
  const LOG_AREA_MAX = Math.log(AREA_MAX);

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function nodeRadius(area) {
    const safeArea = clamp(Number(area) || AREA_MIN, AREA_MIN, AREA_MAX);
    return RADIUS_MIN + (RADIUS_MAX - RADIUS_MIN) * Math.log(safeArea) / LOG_AREA_MAX;
  }
  function areaFromRadius(radius) {
    const safeRadius = clamp(Number(radius) || RADIUS_MIN, RADIUS_MIN, RADIUS_MAX);
    return clamp(Math.exp(((safeRadius - RADIUS_MIN) / (RADIUS_MAX - RADIUS_MIN)) * LOG_AREA_MAX), AREA_MIN, AREA_MAX);
  }
  function formatArea(area) {
    const value = Math.round((Number(area) || 0) * 10) / 10;
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
  }
  function displayRadius(node) { return node.r; }
  function labelScale(node) { return clamp(displayRadius(node) / 64, .72, 1.4); }
  function clampNodeToCanvas(node) {
    if(typeof bdZoom!=='undefined'&&bdZoom<1){const w=WIDTH/bdZoom,h=HEIGHT/bdZoom,x0=(WIDTH-w)/2,y0=(HEIGHT-h)/2;node.x=Math.max(x0+node.r+6,Math.min(x0+w-node.r-6,node.x));node.y=Math.max(y0+node.r+6,Math.min(y0+h-node.r-6,node.y));return;}
    const r = displayRadius(node);
    node.x = Math.max(r + 8, Math.min(WIDTH - r - 8, node.x));
    node.y = Math.max(r + 8, Math.min(HEIGHT - r - 8, node.y));
  }

  function calculatePositions(selected,preserve=false) {
    const old = new Map(nodes.map(n => [n.id,n]));
    const count = selected.length;
    nodes = selected.map((room,i) => {
      const previous = old.get(room.id);
      const angle = (2*Math.PI*i/Math.max(1,count)) - Math.PI/2;
      const ring = count > 10 ? 210 : 185;
      return {id:room.id,name:room.name,area:room.area,zone:room.zone,r:nodeRadius(room.area),
        x:(preserve ? previous?.x : null) ?? WIDTH/2 + Math.cos(angle)*ring + (Math.random()-.5)*24,
        y:(preserve ? previous?.y : null) ?? HEIGHT/2 + Math.sin(angle)*ring + (Math.random()-.5)*24};
    });
    if (preserve) return;
    const cx=WIDTH/2, cy=HEIGHT/2;
    for(let iter=0;iter<240;iter++){
      const fx=nodes.map(()=>0), fy=nodes.map(()=>0);
      for(let i=0;i<count;i++){
        for(let j=i+1;j<count;j++){
          const a=nodes[i],b=nodes[j];
          let dx=a.x-b.x,dy=a.y-b.y;
          let d=Math.max(1,Math.hypot(dx,dy));
          const ux=dx/d,uy=dy/d;
          const score=getRelation(a,b);
          const repel=1500/(d*d);
          let force=repel;
          if(score>0){
            const target=a.r+b.r+10+(5-score)*19;
            force += (d-target)*0.0017*score;
          } else {
            force += 0.045;
          }
          force=Math.max(-2.2,Math.min(2.2,force));
          fx[i]+=ux*force; fy[i]+=uy*force;
          fx[j]-=ux*force; fy[j]-=uy*force;
        }
      }
      for(let i=0;i<count;i++){
        const n=nodes[i];
        fx[i]+=(cx-n.x)*0.0016;
        fy[i]+=(cy-n.y)*0.0016;
        const dx=Math.max(-4,Math.min(4,fx[i]*0.82));
        const dy=Math.max(-4,Math.min(4,fy[i]*0.82));
        n.x=Math.max(n.r+12,Math.min(WIDTH-n.r-12,n.x+dx));
        n.y=Math.max(n.r+12,Math.min(HEIGHT-n.r-12,n.y+dy));
      }
    }
  }

  function svgLabelLines(label,maxChars=13) {
    const words=String(label).split(/\s+/);
    const lines=[]; let current='';
    words.forEach(word=>{
      const next=current ? current+' '+word : word;
      if(next.length>maxChars && current){lines.push(current);current=word;} else current=next;
    });
    if(current)lines.push(current);
    return lines.slice(0,3);
  }

  function drawDiagram() {
    const svg=$('bd-svg');
    const gooMarkup=nodes.map((n,i)=>{
      const color=ZONE_COLORS[n.zone] || '#64748b';
      return `<circle data-bd-goo="${i}" cx="${n.x}" cy="${n.y}" r="${displayRadius(n)+14}" fill="${color}" fill-opacity=".96"/>`;
    }).join('');
    const nodeMarkup=nodes.map((n,i)=>{
      const color=ZONE_COLORS[n.zone] || '#475569';
      const visualR=displayRadius(n);
      const scale=labelScale(n);
      const lines=svgLabelLines(n.name);
      const lineH=15*scale;
      const startY=-(lines.length-1)*lineH/2+4*scale;
      const text=lines.map((line,k)=>`<tspan x="0" dy="${k===0?0:lineH}">${esc(line)}</tspan>`).join('');
      const selected=selectedNodeIndex===i?' is-selected':'';
      return `<g class="bd-node${selected}" data-bd-node="${i}" tabindex="0" role="button" aria-label="${esc(n.name)} — انقر للتحديد، اسحب للتحريك، واستخدم عجلة الماوس لتغيير الحجم والمساحة" transform="translate(${n.x},${n.y})"><circle class="bd-node-circle" data-bd-main-circle="${i}" r="${Math.max(18,visualR-3)}" fill="#ffffff" fill-opacity=".985" stroke="${color}" stroke-width="3.5"/><circle data-bd-inner-circle="${i}" r="${Math.max(4,visualR-11)}" fill="none" stroke="${color}" stroke-opacity=".13" stroke-width="1.5"/><text data-bd-label="${i}" x="0" y="${startY}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="#0f172a" font-family="Cairo,Tajawal,sans-serif" font-size="${Math.max(10,Math.min(16,13*scale))}" font-weight="800">${text}</text><text data-bd-area="${i}" x="0" y="${visualR-17*scale}" text-anchor="middle" fill="${color}" font-family="Cairo,Tajawal,sans-serif" font-size="${Math.max(8,Math.min(12,9*scale))}" font-weight="900">${formatArea(n.area)} م²</text></g>`;
    }).join('');

    svg.innerHTML = `<defs>
      <filter id="bd-metaball-filter" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="bd-blur"/>
        <feColorMatrix in="bd-blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -7.8" result="bd-goo"/>
      </filter>
      <filter id="bd-soft-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0f172a" flood-opacity=".12"/></filter>
      <linearGradient id="bd-goo-tint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#818cf8"/></linearGradient>
    </defs>
    <rect x="-2700" y="-1770" width="6300" height="4130" fill="#f8fbff"/>
    <g opacity=".55">${Array.from({length:117},(_,i)=>`<line x1="${-2700+i*54}" y1="-1770" x2="${-2700+i*54}" y2="2360" stroke="#dbeafe" stroke-width="1"/>`).join('')}${Array.from({length:77},(_,i)=>`<line x1="-2700" y1="${-1770+i*54}" x2="3600" y2="${-1770+i*54}" stroke="#dbeafe" stroke-width="1"/>`).join('')}</g>
    <g class="bd-metaball-layer" filter="url(#bd-metaball-filter)" opacity=".78" pointer-events="none">${gooMarkup}</g>
    <g>${nodeMarkup}</g>`;

    $('bd-empty').classList.add('hidden');
    $('bd-canvas-wrap').classList.remove('hidden');
    $('bd-reflow').disabled=false; $('bd-export-png').disabled=false; $('bd-export-json').disabled=false;
    const _nc=$('bd-node-count'); if(_nc)_nc.textContent=`${nodes.length} فراغات • انقر فقاعة ثم استخدم عجلة الماوس لتغيير مساحتها وحجمها معاً`;
    if(selectedNodeIndex>=nodes.length)selectedNodeIndex=-1;
    updateSelectedNodeStyle();
  }

  function updateSelectedNodeStyle() {
    const svg=$('bd-svg');
    svg.querySelectorAll('[data-bd-node]').forEach((el,index)=>el.classList.toggle('is-selected',index===selectedNodeIndex));
    const status=$('bd-node-count');
    const selected = selectedNodeIndex >= 0 ? nodes[selectedNodeIndex] : null;
    const duplicateButton = $('bd-duplicate-selected');
    const deleteButton = $('bd-delete-selected');
    if (duplicateButton) duplicateButton.disabled = !selected || nodes.length >= 22;
    if (deleteButton) deleteButton.disabled = !selected;
    if(selected){
      if(status)status.textContent=`${nodes.length} فراغات • المحددة: ${selected.name} • عجلة الماوس: تعديل المساحة`;
    } else {
      if(status)status.textContent=`${nodes.length} فراغات • حدّد فقاعة لتكرارها أو حذفها أو تعديل مساحتها`;
    }
  }

  function selectBubble(index) {
    if(!Number.isInteger(index)||!nodes[index])return;
    selectedNodeIndex=index;
    updateSelectedNodeStyle();
  }

  function updateBubbleVisual(index) {
    const n=nodes[index]; if(!n)return;
    const svg=$('bd-svg');
    const visualR=displayRadius(n),scale=labelScale(n);
    const main=svg.querySelector(`[data-bd-main-circle="${index}"]`);
    const inner=svg.querySelector(`[data-bd-inner-circle="${index}"]`);
    const label=svg.querySelector(`[data-bd-label="${index}"]`);
    const area=svg.querySelector(`[data-bd-area="${index}"]`);
    const goo=svg.querySelector(`[data-bd-goo="${index}"]`);
    if(main)main.setAttribute('r',Math.max(18,visualR-3));
    if(inner)inner.setAttribute('r',Math.max(4,visualR-11));
    if(label){
      const lineCount=label.querySelectorAll('tspan').length||1;
      label.setAttribute('font-size',Math.max(10,Math.min(16,13*scale)));
      label.setAttribute('y',-(lineCount-1)*15*scale/2+4*scale);
      label.querySelectorAll('tspan').forEach((span,i)=>span.setAttribute('dy',i===0?0:15*scale));
    }
    if(area){area.setAttribute('y',visualR-17*scale);area.setAttribute('font-size',Math.max(8,Math.min(12,9*scale)));area.textContent=`${formatArea(n.area)} م²`;}
    if(goo)goo.setAttribute('r',visualR+14);
    clampNodeToCanvas(n);
    updateDiagramPositionsOnly();
    updateSelectedNodeStyle();
  }

  function syncRoomArea(roomId, rawArea, updateInput = false) {
    const parsed = Number(rawArea);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const area = Math.round(clamp(parsed, AREA_MIN, AREA_MAX) * 10) / 10;

    const choice = choices.find(room => room.id === roomId);
    const room = rooms.find(item => item.id === roomId);
    if (choice) choice.area = area;
    if (room) room.area = area;

    const nodeIndex = nodes.findIndex(node => node.id === roomId);
    if (nodeIndex >= 0) {
      const node = nodes[nodeIndex];
      node.area = area;
      node.r = nodeRadius(area);
      clampNodeToCanvas(node);
      updateBubbleVisual(nodeIndex);
    }

    const input = $('bd-room-list').querySelector(`[data-bd-area="${CSS.escape(roomId)}"]`);
    if (input && updateInput) input.value = formatArea(area);
    updateAreaSummary();
  }

  function changeBubbleRadius(index, delta) {
    const node = nodes[index];
    if (!node) return;
    const nextRadius = clamp(node.r + delta, RADIUS_MIN, RADIUS_MAX);
    if (Math.abs(nextRadius - node.r) < 0.001) return;
    syncRoomArea(node.id, areaFromRadius(nextRadius), true);
  }

  const RELATION_OPTIONS = [
    {score:0,label:'يفضّل الفصل',detail:'لا يُنصح بالتجاور المباشر بين الفراغين.'},
    {score:1,label:'ضعيفة جداً',detail:'يكفي وجود علاقة غير مباشرة أو بعيدة.'},
    {score:2,label:'ضعيفة',detail:'يمكن أن يكونا ضمن المنطقة نفسها دون تجاور.'},
    {score:3,label:'متوسطة',detail:'يفضّل قربهما النسبي مع بقاء قدر من الاستقلال.'},
    {score:4,label:'قوية',detail:'من الأفضل أن يكون الوصول بينهما سهلاً وقريباً.'},
    {score:5,label:'قرب أساسي',detail:'يُفضّل تجاور مباشر أو اتصال وظيفي واضح.'}
  ];

  function renderRelationEditor() {
    const panel=$('bd-rel-panel');
    const aSelect=$('bd-rel-a');
    const bSelect=$('bd-rel-b');
    if(!rooms || rooms.length<2){panel.classList.add('hidden');return;}

    const oldA=aSelect.value, oldB=bSelect.value;
    const options=rooms.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
    aSelect.innerHTML=options;
    bSelect.innerHTML=options;
    aSelect.value=rooms.some(r=>r.id===oldA)?oldA:rooms[0].id;
    bSelect.value=rooms.some(r=>r.id===oldB && oldB!==aSelect.value)?oldB:rooms.find(r=>r.id!==aSelect.value).id;
    panel.classList.remove('hidden');
    updateRelationEditorState();
  }

  function updateRelationEditorState() {
    const a=rooms.find(r=>r.id===$('bd-rel-a').value);
    const b=rooms.find(r=>r.id===$('bd-rel-b').value);
    const summary=$('bd-rel-summary');
    const buttons=$('bd-rel-score-options').querySelectorAll('[data-bd-score]');
    if(!a || !b || a.id===b.id){summary.textContent='اختر فراغين مختلفين لعرض العلاقة بينهما.';buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'));return;}
    const score=getRelation(a,b);
    const item=RELATION_OPTIONS[score];
    summary.innerHTML=`العلاقة الحالية بين <strong>${esc(a.name)}</strong> و<strong>${esc(b.name)}</strong>: <strong>${item.label}</strong> — ${item.detail}`;
    buttons.forEach(btn=>{
      const active=Number(btn.dataset.bdScore)===score;
      btn.setAttribute('aria-pressed',active?'true':'false');
    });
  }

  function applyRelationScore(score) {
    const a=rooms.find(r=>r.id===$('bd-rel-a').value);
    const b=rooms.find(r=>r.id===$('bd-rel-b').value);
    if(!a || !b || a.id===b.id || !Number.isInteger(score) || score<0 || score>5)return;
    relations.set(pairKey(a.id,b.id),score);
    calculatePositions(rooms,false);
    drawDiagram();
    updateRelationEditorState();
  }


  function makeUniqueCopyName(baseName) {
    let number = 2;
    let candidate = `${baseName} (نسخة ${number})`;
    while (rooms.some(room => room.name === candidate)) {
      number += 1;
      candidate = `${baseName} (نسخة ${number})`;
    }
    return candidate;
  }

  function duplicateBubble(index) {
    const sourceNode = nodes[index];
    if (!sourceNode) return;
    if (nodes.length >= 22) {
      alert('وصل المخطط إلى الحد الأقصى وهو 22 فراغاً. احذف فقاعات غير ضرورية قبل التكرار.');
      return;
    }

    const sourceRoom = rooms.find(room => room.id === sourceNode.id);
    if (!sourceRoom) return;

    const baseName = sourceNode.originalName || sourceNode.name;
    const newId = `copy_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const newName = makeUniqueCopyName(baseName);
    const copiedChoice = choices.find(room => room.id === sourceNode.id);
    const newRoom = {
      ...(copiedChoice || sourceRoom),
      id: newId,
      name: newName,
      originalName: baseName,
      area: sourceNode.area,
      zone: sourceNode.zone,
      selected: true,
      custom: !!(sourceRoom.custom || (copiedChoice && copiedChoice.custom))
    };

    // Copy the selected room's current relationship profile to every existing room.
    rooms.forEach(room => {
      const score = room.id === sourceRoom.id ? 5 : getRelation(sourceRoom, room);
      relations.set(pairKey(newId, room.id), score);
    });

    rooms.push({...newRoom});
    const existingChoiceIndex = choices.findIndex(room => room.id === newId);
    if (existingChoiceIndex < 0) choices.push({...newRoom});

    const copyRadius = nodeRadius(newRoom.area);
    const familyRoot = sourceNode.sourceId || sourceNode.id;
    const familyCount = nodes.filter(node => node.id === familyRoot || node.sourceId === familyRoot).length;
    const angle = (familyCount * 0.85) + 0.45;
    const offset = (displayRadius(sourceNode) + copyRadius) * 0.72;
    const newNode = {
      id: newId,
      name: newName,
      originalName: baseName,
      sourceId: sourceNode.sourceId || sourceNode.id,
      area: sourceNode.area,
      zone: sourceNode.zone,
      r: copyRadius,
      x: sourceNode.x + Math.cos(angle) * offset,
      y: sourceNode.y + Math.sin(angle) * offset
    };
    clampNodeToCanvas(newNode);
    nodes.push(newNode);
    selectedNodeIndex = nodes.length - 1;

    renderChoices();
    renderRelationEditor();
    drawDiagram();
    updateSelectedNodeStyle();
  }

  function deleteBubble(index) {
    const node = nodes[index];
    if (!node) return;
    const roomId = node.id;

    nodes.splice(index, 1);
    rooms = rooms.filter(room => room.id !== roomId);
    const choice = choices.find(room => room.id === roomId);
    if (choice) choice.selected = false;

    // Remove only relationships that include the deleted bubble.
    for (const key of [...relations.keys()]) {
      if (key.split('::').includes(roomId)) relations.delete(key);
    }

    selectedNodeIndex = -1;
    renderChoices();
    renderRelationEditor();

    if (nodes.length === 0) {
      hasDiagram = false;
      $('bd-empty').classList.add('hidden');
      $('bd-canvas-wrap').classList.remove('hidden');
      ['bd-reflow','bd-export-png','bd-export-json'].forEach(id => $(id).disabled = true);
      (()=>{const e=$('bd-node-count');if(e)e.textContent = 'لا توجد فقاعات في المخطط. اختر فراغات ثم ولّد المخطط من جديد.'})();
      if ($('bd-duplicate-selected')) $('bd-duplicate-selected').disabled = true;
      if ($('bd-delete-selected')) $('bd-delete-selected').disabled = true;
      return;
    }

    hasDiagram = true;
    drawDiagram();
    updateSelectedNodeStyle();
  }

  function generate() {
    const selected=selectedRooms();
    if(selected.length<2){alert('اختر فراغين على الأقل لتوليد مخطط العلاقات.');return;}
    if(selected.length>22){alert('النسخة الأولى تدعم حتى 22 فراغاً في المخطط الواحد حتى تبقى المصفوفة واضحة.');return;}
    rooms=selected;
    selectedNodeIndex=-1;
    buildRelations(programSelect.value,rooms);
    calculatePositions(rooms,false);
    hasDiagram=true;
    renderRelationEditor(); drawDiagram();
  }

  function updateDiagramPositionsOnly() {
    const svg=$('bd-svg');
    nodes.forEach((n,i)=>{
      const group=svg.querySelector(`[data-bd-node="${i}"]`);
      if(group)group.setAttribute('transform',`translate(${n.x},${n.y})`);
      const goo=svg.querySelector(`[data-bd-goo="${i}"]`);
      if(goo){goo.setAttribute('cx',n.x);goo.setAttribute('cy',n.y);goo.setAttribute('r',displayRadius(n)+14);}
    });
  }

  function pointerToSvg(event) {
    const svg=$('bd-svg');
    const point=svg.createSVGPoint(); point.x=event.clientX; point.y=event.clientY;
    const ctm=svg.getScreenCTM();
    return ctm ? point.matrixTransform(ctm.inverse()) : {x:WIDTH/2,y:HEIGHT/2};
  }

  function exportJson() {
    const payload={schema:'hamedo-bubble-v1',projectType:programSelect.value,projectTitle:PROGRAMS[programSelect.value].title,createdAt:new Date().toISOString(),note:'العلاقات قيم برمجية إرشادية وليست اشتراطات كودية.',spaces:rooms.map(r=>({id:r.id,name:r.name,areaM2:r.area,zone:r.zone})),relationships:rooms.flatMap((a,i)=>rooms.slice(i+1).map(b=>({from:a.name,to:b.name,score:getRelation(a,b),label:SCORE_LABELS[getRelation(a,b)]})))};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
    downloadBlob(blob,`hamedo-bubble-${programSelect.value}.json`);
  }

  function downloadBlob(blob,filename) {
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1200);
  }

  function exportPng() {
    const svg=$('bd-svg');
    const clone=svg.cloneNode(true);
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    clone.setAttribute('width',WIDTH); clone.setAttribute('height',HEIGHT); clone.setAttribute('viewBox',`0 0 ${WIDTH} ${HEIGHT}`);
    const source=new XMLSerializer().serializeToString(clone);
    const blob=new Blob([source],{type:'image/svg+xml;charset=utf-8'});
    const url=URL.createObjectURL(blob); const image=new Image();
    image.onload=()=>{
      try{
        const canvas=document.createElement('canvas');canvas.width=WIDTH*2;canvas.height=HEIGHT*2;
        const ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.drawImage(image,0,0,WIDTH,HEIGHT);
        canvas.toBlob(png=>{if(png)downloadBlob(png,`hamedo-bubble-${programSelect.value}.png`);else alert('تعذر تجهيز صورة PNG في هذا المتصفح.');},'image/png');
      }catch(err){console.error(err);alert('تعذر تصدير الصورة. يمكنك استخدام تصدير JSON بدلاً من ذلك.');}
      URL.revokeObjectURL(url);
    };
    image.onerror=()=>{URL.revokeObjectURL(url);alert('تعذر تصدير الصورة. جرّب مرة أخرى.');};
    image.src=url;
  }

  $('bd-room-list').addEventListener('input',event=>{
    const areaInput=event.target.closest('[data-bd-area]');
    if(areaInput && areaInput.value.trim()!=='') syncRoomArea(areaInput.dataset.bdArea, areaInput.value, false);
  });
  $('bd-room-list').addEventListener('change',event=>{
    const choose=event.target.closest('[data-bd-choose]');
    if(choose){const room=choices.find(r=>r.id===choose.dataset.bdChoose);if(room)room.selected=choose.checked;const area=$('bd-room-list').querySelector(`[data-bd-area="${choose.dataset.bdChoose}"]`);if(area)area.disabled=!choose.checked;updateAreaSummary();return;}
    const areaInput=event.target.closest('[data-bd-area]');
    if(areaInput){
      const safeArea=clamp(Number(areaInput.value)||AREA_MIN,AREA_MIN,AREA_MAX);
      syncRoomArea(areaInput.dataset.bdArea,safeArea,true);
    }
  });
  $('bd-room-list').addEventListener('click',event=>{
    const remove=event.target.closest('[data-bd-remove]');
    if(remove){choices=choices.filter(r=>r.id!==remove.dataset.bdRemove);renderChoices();}
  });
  $('bd-program').addEventListener('change',()=>loadProgram(programSelect.value));
  $('bd-select-all').addEventListener('click',()=>{choices.forEach(r=>r.selected=true);renderChoices();});
  $('bd-clear-all').addEventListener('click',()=>{choices.forEach(r=>r.selected=false);renderChoices();});
  $('bd-add-custom').addEventListener('click',()=>{
    const name=$('bd-custom-name').value.trim();
    const area=Math.max(1,Math.min(10000,Number($('bd-custom-area').value)||20));
    const zone=$('bd-custom-zone').value;
    if(!name){alert('اكتب اسم الفراغ أولاً.');$('bd-custom-name').focus();return;}
    if(choices.some(r=>r.name.trim().toLowerCase()===name.toLowerCase())){alert('هذا الفراغ موجود بالفعل في القائمة.');return;}
    choices.push({id:`custom_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,name,area,zone,selected:true,custom:true});
    $('bd-custom-name').value='';renderChoices();
  });
  $('bd-generate').addEventListener('click',generate);
  $('bd-reflow').addEventListener('click',()=>{if(!hasDiagram)return;calculatePositions(rooms,false);drawDiagram();});
  $('bd-export-png').addEventListener('click',()=>{if(hasDiagram)exportPng();});
  $('bd-export-json').addEventListener('click',()=>{if(hasDiagram)exportJson();});
  $('bd-duplicate-selected')?.addEventListener('click',()=>{
    if(selectedNodeIndex>=0) duplicateBubble(selectedNodeIndex);
  });
  $('bd-delete-selected')?.addEventListener('click',()=>{
    if(selectedNodeIndex>=0) deleteBubble(selectedNodeIndex);
  });
  $('bd-rel-a').addEventListener('change',()=>{
    if($('bd-rel-a').value===$('bd-rel-b').value){
      const alternative=rooms.find(r=>r.id!==$('bd-rel-a').value);
      if(alternative)$('bd-rel-b').value=alternative.id;
    }
    updateRelationEditorState();
  });
  $('bd-rel-b').addEventListener('change',()=>{
    if($('bd-rel-a').value===$('bd-rel-b').value){
      const alternative=rooms.find(r=>r.id!==$('bd-rel-b').value);
      if(alternative)$('bd-rel-a').value=alternative.id;
    }
    updateRelationEditorState();
  });
  $('bd-rel-score-options').addEventListener('click',event=>{
    const button=event.target.closest('[data-bd-score]');
    if(!button)return;
    applyRelationScore(Number(button.dataset.bdScore));
  });

  const svg=$('bd-svg');
  svg.addEventListener('pointerdown',event=>{
    if (event.button !== 0) return;
    const nodeEl=event.target.closest('[data-bd-node]');if(!nodeEl)return;
    const index=Number(nodeEl.dataset.bdNode);if(!nodes[index])return;
    selectBubble(index);
    dragging={index,pointerId:event.pointerId};
    try{svg.setPointerCapture(event.pointerId);}catch(e){}
  });

  // Double left-click on a bubble creates an in-place copy of that space.
  svg.addEventListener('dblclick', event => {
    const nodeEl = event.target.closest('[data-bd-node]');
    if (!nodeEl) return;
    const index = Number(nodeEl.dataset.bdNode);
    if (!nodes[index]) return;
    event.preventDefault();
    event.stopPropagation();
    selectBubble(index);
    duplicateBubble(index);
  });

  // Browsers show the native context menu on right-click. Suppress it on the canvas
  // and treat two right-clicks on the same bubble within 700 ms as a delete gesture.
  let lastRightClick = null;
  svg.addEventListener('contextmenu', event => {
    event.preventDefault();
    const nodeEl = event.target.closest('[data-bd-node]');
    if (!nodeEl) { lastRightClick = null; return; }
    const index = Number(nodeEl.dataset.bdNode);
    const node = nodes[index];
    if (!node) return;
    const now = Date.now();
    if (lastRightClick && lastRightClick.id === node.id && now - lastRightClick.time <= 700) {
      lastRightClick = null;
      deleteBubble(index);
      return;
    }
    lastRightClick = {id: node.id, time: now};
    selectBubble(index);
    (()=>{const e=$('bd-node-count');if(e)e.textContent = `لحذف ${node.name}: انقر بالزر الأيمن مرة ثانية خلال أقل من ثانية`})();
  });

  // Mouse wheel changes the actual room area; the bubble and the m² field stay synchronized.
  svg.addEventListener('wheel',event=>{
    const nodeEl=event.target.closest('[data-bd-node]');
    if(!nodeEl)return;
    const index=Number(nodeEl.dataset.bdNode);
    if(!nodes[index] || selectedNodeIndex!==index)return;
    event.preventDefault();
    changeBubbleRadius(index,event.deltaY<0?1.8:-1.8);
  },{passive:false});
  svg.addEventListener('pointermove',event=>{
    if(!dragging||dragging.pointerId!==event.pointerId)return;
    const p=pointerToSvg(event),n=nodes[dragging.index],r=displayRadius(n);
    n.x=Math.max(r+8,Math.min(WIDTH-r-8,p.x));
    n.y=Math.max(r+8,Math.min(HEIGHT-r-8,p.y));
    updateDiagramPositionsOnly();
  });
  function stopDragging(event){if(dragging&&(!event||dragging.pointerId===event.pointerId)){try{svg.releasePointerCapture(dragging.pointerId);}catch(e){}dragging=null;}}
  svg.addEventListener('pointerup',stopDragging);svg.addEventListener('pointercancel',stopDragging);svg.addEventListener('lostpointercapture',()=>{dragging=null;});
  svg.addEventListener('keydown',event=>{
    const el=event.target.closest('[data-bd-node]');if(!el)return;
    const index=Number(el.dataset.bdNode),n=nodes[index];if(!n)return;
    if(event.key==='Enter'||event.key===' '){selectBubble(index);event.preventDefault();return;}
    if(event.key==='+'||event.key==='='){selectBubble(index);changeBubbleRadius(index,1.8);event.preventDefault();return;}
    if(event.key==='-'||event.key==='_'){selectBubble(index);changeBubbleRadius(index,-1.8);event.preventDefault();return;}
    const step=event.shiftKey?18:7;
    if(event.key==='ArrowLeft')n.x-=step;else if(event.key==='ArrowRight')n.x+=step;else if(event.key==='ArrowUp')n.y-=step;else if(event.key==='ArrowDown')n.y+=step;else return;
    clampNodeToCanvas(n);updateDiagramPositionsOnly();event.preventDefault();
  });



  // Zoom بصري فقط: يغيّر viewBox ولا يغيّر مساحات الفراغات الفعلية.
  let bdZoom=1;
  function bdApplyZoom(){
    const svg=$('bd-svg'); if(!svg)return;
    bdZoom=Math.max(.35,Math.min(2.5,bdZoom));
    const w=WIDTH/bdZoom,h=HEIGHT/bdZoom,x=(WIDTH-w)/2,y=(HEIGHT-h)/2;
    svg.setAttribute('viewBox',`${x} ${y} ${w} ${h}`);
    const label=$('bd-zoom-label'); if(label)label.textContent=Math.round(bdZoom*100)+'%';
  }
  $('bd-zoom-in').addEventListener('click',()=>{bdZoom*=1.2;bdApplyZoom();});
  $('bd-zoom-out').addEventListener('click',()=>{bdZoom/=1.2;bdApplyZoom();});
  $('bd-zoom-fit').addEventListener('click',()=>{bdZoom=1;bdApplyZoom();});

  // ===== اقتراح البرنامج الوظيفي (إضافة فقط — نظام الدوائر القديم كما هو) =====
  const BD_IDEAS = [{"id":"single-family-house","name":"بيت مستقل","cat":"سكني","fn":"سكن أسرة واحدة","status":"taxonomy_only","spaces":[{"n":"معيشة","req":"required","why":"يدعم نشاط «تجمع الأسرة» وهو جزء مباشر من وظيفة المشروع: سكن أسرة واحدة."},{"n":"مطبخ وطعام","req":"required","why":"يدعم نشاط «إعداد وتناول الطعام» وهو جزء مباشر من وظيفة المشروع: سكن أسرة واحدة."},{"n":"غرف نوم","req":"required","why":"يدعم نشاط «نوم وخصوصية» وهو جزء مباشر من وظيفة المشروع: سكن أسرة واحدة."},{"n":"حمامات","req":"required","why":"يدعم نشاط «نظافة شخصية» وهو جزء مباشر من وظيفة المشروع: سكن أسرة واحدة."},{"n":"حديقة/فناء","req":"required","why":"يدعم نشاط «نشاط خارجي خاص» وهو جزء مباشر من وظيفة المشروع: سكن أسرة واحدة."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"apartment-building","name":"مبنى سكني/شقق","cat":"سكني","fn":"سكن متعدد الوحدات","status":"taxonomy_only","spaces":[{"n":"وحدات سكنية","req":"required","why":"يدعم نشاط «سكن يومي» وهو جزء مباشر من وظيفة المشروع: سكن متعدد الوحدات."},{"n":"بهو ومدخل","req":"required","why":"يدعم نشاط «وصول وتوزيع» وهو جزء مباشر من وظيفة المشروع: سكن متعدد الوحدات."},{"n":"مصاعد وسلالم","req":"required","why":"يدعم نشاط «حركة عمودية» وهو جزء مباشر من وظيفة المشروع: سكن متعدد الوحدات."},{"n":"مواقف","req":"required","why":"يدعم نشاط «إيقاف سيارات السكان» وهو جزء مباشر من وظيفة المشروع: سكن متعدد الوحدات."},{"n":"غرفة خدمات/نفايات","req":"required","why":"يدعم نشاط «تشغيل المبنى» وهو جزء مباشر من وظيفة المشروع: سكن متعدد الوحدات."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"student-housing","name":"سكن طلاب","cat":"سكني","fn":"إقامة ودراسة طلاب","status":"taxonomy_only","spaces":[{"n":"غرف إقامة","req":"required","why":"يدعم نشاط «نوم ودراسة فردية» وهو جزء مباشر من وظيفة المشروع: إقامة ودراسة طلاب."},{"n":"قاعة دراسة مشتركة","req":"required","why":"يدعم نشاط «مذاكرة جماعية» وهو جزء مباشر من وظيفة المشروع: إقامة ودراسة طلاب."},{"n":"مطبخ مشترك","req":"required","why":"يدعم نشاط «إعداد طعام» وهو جزء مباشر من وظيفة المشروع: إقامة ودراسة طلاب."},{"n":"غسيل","req":"required","why":"يدعم نشاط «خدمة يومية» وهو جزء مباشر من وظيفة المشروع: إقامة ودراسة طلاب."},{"n":"صالة اجتماعية","req":"required","why":"يدعم نشاط «تفاعل الطلاب» وهو جزء مباشر من وظيفة المشروع: إقامة ودراسة طلاب."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"elderly-housing","name":"سكن مسنين/رعاية","cat":"سكني","fn":"سكن مدعوم لكبار السن","status":"taxonomy_only","spaces":[{"n":"وحدات إقامة ميسّرة","req":"required","why":"يدعم نشاط «سكن آمن» وهو جزء مباشر من وظيفة المشروع: سكن مدعوم لكبار السن."},{"n":"قاعة أنشطة","req":"required","why":"يدعم نشاط «نشاط اجتماعي وعلاجي» وهو جزء مباشر من وظيفة المشروع: سكن مدعوم لكبار السن."},{"n":"عيادة/تمريض","req":"required","why":"يدعم نشاط «متابعة صحية» وهو جزء مباشر من وظيفة المشروع: سكن مدعوم لكبار السن."},{"n":"طعام مشترك","req":"required","why":"يدعم نشاط «وجبات جماعية» وهو جزء مباشر من وظيفة المشروع: سكن مدعوم لكبار السن."},{"n":"حديقة علاجية","req":"required","why":"يدعم نشاط «حركة وهواء طلق» وهو جزء مباشر من وظيفة المشروع: سكن مدعوم لكبار السن."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"cohousing","name":"سكن تشاركي","cat":"سكني","fn":"مساكن خاصة بمرافق مشتركة","status":"idea_needs_documentation","spaces":[{"n":"وحدات سكنية","req":"required","why":"يدعم نشاط «خصوصية الأسرة» وهو جزء مباشر من وظيفة المشروع: مساكن خاصة بمرافق مشتركة."},{"n":"بيت مشترك","req":"required","why":"يدعم نشاط «طبخ وتجمع» وهو جزء مباشر من وظيفة المشروع: مساكن خاصة بمرافق مشتركة."},{"n":"ورشة مشتركة","req":"required","why":"يدعم نشاط «صيانة وهوايات» وهو جزء مباشر من وظيفة المشروع: مساكن خاصة بمرافق مشتركة."},{"n":"فناء مشترك","req":"required","why":"يدعم نشاط «لعب وتفاعل» وهو جزء مباشر من وظيفة المشروع: مساكن خاصة بمرافق مشتركة."},{"n":"غرف ضيوف","req":"required","why":"يدعم نشاط «استضافة مؤقتة» وهو جزء مباشر من وظيفة المشروع: مساكن خاصة بمرافق مشتركة."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"affordable-housing","name":"إسكان ميسّر","cat":"سكني","fn":"سكن منخفض الكلفة قابل للتوسع","status":"idea_needs_documentation","spaces":[{"n":"وحدات نمطية","req":"required","why":"يدعم نشاط «سكن اقتصادي» وهو جزء مباشر من وظيفة المشروع: سكن منخفض الكلفة قابل للتوسع."},{"n":"مساحات مشتركة","req":"required","why":"يدعم نشاط «خدمات جماعية» وهو جزء مباشر من وظيفة المشروع: سكن منخفض الكلفة قابل للتوسع."},{"n":"محلات صغيرة","req":"required","why":"يدعم نشاط «دخل وخدمة حي» وهو جزء مباشر من وظيفة المشروع: سكن منخفض الكلفة قابل للتوسع."},{"n":"فناء آمن","req":"required","why":"يدعم نشاط «لعب أطفال» وهو جزء مباشر من وظيفة المشروع: سكن منخفض الكلفة قابل للتوسع."},{"n":"مكتب إدارة سكان","req":"required","why":"يدعم نشاط «تشغيل وصيانة» وهو جزء مباشر من وظيفة المشروع: سكن منخفض الكلفة قابل للتوسع."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"emergency-shelter","name":"ملجأ طوارئ/إيواء مؤقت","cat":"سكني","fn":"إيواء آمن بعد كارثة أو نزوح","status":"idea_needs_documentation","spaces":[{"n":"قاعات نوم مقسمة","req":"required","why":"يدعم نشاط «إيواء مؤقت بخصوصية» وهو جزء مباشر من وظيفة المشروع: إيواء آمن بعد كارثة أو نزوح."},{"n":"مطبخ جماعي","req":"required","why":"يدعم نشاط «إطعام» وهو جزء مباشر من وظيفة المشروع: إيواء آمن بعد كارثة أو نزوح."},{"n":"حمامات وغسيل","req":"required","why":"يدعم نشاط «نظافة» وهو جزء مباشر من وظيفة المشروع: إيواء آمن بعد كارثة أو نزوح."},{"n":"نقطة طبية ونفسية","req":"required","why":"يدعم نشاط «دعم فوري» وهو جزء مباشر من وظيفة المشروع: إيواء آمن بعد كارثة أو نزوح."},{"n":"مستودع إغاثة","req":"required","why":"يدعم نشاط «توزيع مساعدات» وهو جزء مباشر من وظيفة المشروع: إيواء آمن بعد كارثة أو نزوح."}],"excluded":["غرف فندقية فاخرة","قاعة عمليات","مختبر صناعي"]},{"id":"mixed-use-residential","name":"مبنى سكني مختلط الاستعمال","cat":"سكني","fn":"سكن فوق خدمات حي","status":"idea_needs_documentation","spaces":[{"n":"وحدات سكنية","req":"required","why":"يدعم نشاط «سكن» وهو جزء مباشر من وظيفة المشروع: سكن فوق خدمات حي."},{"n":"محلات أرضية","req":"required","why":"يدعم نشاط «خدمة الشارع» وهو جزء مباشر من وظيفة المشروع: سكن فوق خدمات حي."},{"n":"مكاتب صغيرة","req":"required","why":"يدعم نشاط «عمل قريب» وهو جزء مباشر من وظيفة المشروع: سكن فوق خدمات حي."},{"n":"فناء داخلي","req":"required","why":"يدعم نشاط «إضاءة وتهوية» وهو جزء مباشر من وظيفة المشروع: سكن فوق خدمات حي."},{"n":"مواقف وخدمات","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: سكن فوق خدمات حي."}],"excluded":["قاعة عمليات","مختبر صناعي"]},{"id":"kindergarten","name":"روضة أطفال","cat":"تعليمي","fn":"تعليم ورعاية مبكرة","status":"taxonomy_only","spaces":[{"n":"فصول نشاط","req":"required","why":"يدعم نشاط «لعب وتعلم» وهو جزء مباشر من وظيفة المشروع: تعليم ورعاية مبكرة."},{"n":"قاعة حركة","req":"required","why":"يدعم نشاط «نشاط حركي» وهو جزء مباشر من وظيفة المشروع: تعليم ورعاية مبكرة."},{"n":"ساحة لعب آمنة","req":"required","why":"يدعم نشاط «لعب خارجي» وهو جزء مباشر من وظيفة المشروع: تعليم ورعاية مبكرة."},{"n":"غرفة نوم/راحة","req":"required","why":"يدعم نشاط «راحة الأطفال» وهو جزء مباشر من وظيفة المشروع: تعليم ورعاية مبكرة."},{"n":"مطبخ صغير","req":"required","why":"يدعم نشاط «وجبات» وهو جزء مباشر من وظيفة المشروع: تعليم ورعاية مبكرة."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"school","name":"مدرسة","cat":"تعليمي","fn":"تعليم عام","status":"documented_core","spaces":[{"n":"فصول دراسية","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: تعليم عام."},{"n":"مختبرات علوم","req":"required","why":"يدعم نشاط «تجارب» وهو جزء مباشر من وظيفة المشروع: تعليم عام."},{"n":"مكتبة مدرسية","req":"required","why":"يدعم نشاط «قراءة وبحث» وهو جزء مباشر من وظيفة المشروع: تعليم عام."},{"n":"قاعة طعام","req":"required","why":"يدعم نشاط «وجبات» وهو جزء مباشر من وظيفة المشروع: تعليم عام."},{"n":"ساحة وملاعب","req":"required","why":"يدعم نشاط «رياضة واستراحة» وهو جزء مباشر من وظيفة المشروع: تعليم عام."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"university-building","name":"مبنى جامعي","cat":"تعليمي","fn":"تعليم عالٍ وبحث","status":"taxonomy_only","spaces":[{"n":"قاعات محاضرات","req":"required","why":"يدعم نشاط «تدريس جماعي» وهو جزء مباشر من وظيفة المشروع: تعليم عالٍ وبحث."},{"n":"فصول/استوديوهات","req":"required","why":"يدعم نشاط «تعليم تطبيقي» وهو جزء مباشر من وظيفة المشروع: تعليم عالٍ وبحث."},{"n":"مختبرات","req":"required","why":"يدعم نشاط «بحث وتجريب» وهو جزء مباشر من وظيفة المشروع: تعليم عالٍ وبحث."},{"n":"مكتبة/دراسة","req":"required","why":"يدعم نشاط «بحث ذاتي» وهو جزء مباشر من وظيفة المشروع: تعليم عالٍ وبحث."},{"n":"مكاتب أساتذة","req":"required","why":"يدعم نشاط «إشراف أكاديمي» وهو جزء مباشر من وظيفة المشروع: تعليم عالٍ وبحث."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"training-centre","name":"مركز تدريب مهني","cat":"تعليمي","fn":"تدريب مهارات مهنية","status":"taxonomy_only","spaces":[{"n":"ورش تدريب","req":"required","why":"يدعم نشاط «ممارسة مهنية» وهو جزء مباشر من وظيفة المشروع: تدريب مهارات مهنية."},{"n":"فصول نظرية","req":"required","why":"يدعم نشاط «شرح» وهو جزء مباشر من وظيفة المشروع: تدريب مهارات مهنية."},{"n":"مخزن أدوات ومواد","req":"required","why":"يدعم نشاط «تجهيز تدريب» وهو جزء مباشر من وظيفة المشروع: تدريب مهارات مهنية."},{"n":"قاعة تقييم","req":"required","why":"يدعم نشاط «اختبار مهارات» وهو جزء مباشر من وظيفة المشروع: تدريب مهارات مهنية."},{"n":"مكاتب إرشاد مهني","req":"required","why":"يدعم نشاط «توجيه للعمل» وهو جزء مباشر من وظيفة المشروع: تدريب مهارات مهنية."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"public-library","name":"مكتبة عامة","cat":"تعليمي","fn":"قراءة ومعرفة مجتمعية","status":"documented_core","spaces":[{"n":"قاعات قراءة","req":"required","why":"يدعم نشاط «مطالعة» وهو جزء مباشر من وظيفة المشروع: قراءة ومعرفة مجتمعية."},{"n":"رفوف مجموعات","req":"required","why":"يدعم نشاط «حفظ وعرض كتب» وهو جزء مباشر من وظيفة المشروع: قراءة ومعرفة مجتمعية."},{"n":"قسم أطفال","req":"required","why":"يدعم نشاط «قراءة مبكرة» وهو جزء مباشر من وظيفة المشروع: قراءة ومعرفة مجتمعية."},{"n":"حواسيب ودراسة","req":"required","why":"يدعم نشاط «بحث رقمي» وهو جزء مباشر من وظيفة المشروع: قراءة ومعرفة مجتمعية."},{"n":"قاعة فعاليات","req":"required","why":"يدعم نشاط «أنشطة ثقافية» وهو جزء مباشر من وظيفة المشروع: قراءة ومعرفة مجتمعية."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"architecture-school","name":"كلية/مدرسة عمارة","cat":"تعليمي","fn":"تعليم تصميم معماري","status":"idea_needs_documentation","spaces":[{"n":"استوديوهات تصميم","req":"required","why":"يدعم نشاط «رسم ونمذجة» وهو جزء مباشر من وظيفة المشروع: تعليم تصميم معماري."},{"n":"ورشة نماذج","req":"required","why":"يدعم نشاط «تصنيع نماذج» وهو جزء مباشر من وظيفة المشروع: تعليم تصميم معماري."},{"n":"قاعة نقد وعرض","req":"required","why":"يدعم نشاط «تحكيم مشاريع» وهو جزء مباشر من وظيفة المشروع: تعليم تصميم معماري."},{"n":"أرشيف مواد","req":"required","why":"يدعم نشاط «دراسة خامات» وهو جزء مباشر من وظيفة المشروع: تعليم تصميم معماري."},{"n":"مكتبة بصرية","req":"required","why":"يدعم نشاط «مراجع تصميم» وهو جزء مباشر من وظيفة المشروع: تعليم تصميم معماري."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"stem-centre","name":"مركز علوم وتقنية للأطفال","cat":"تعليمي","fn":"تعلم تفاعلي STEM","status":"idea_needs_documentation","spaces":[{"n":"معارض تفاعلية","req":"required","why":"يدعم نشاط «اكتشاف علمي» وهو جزء مباشر من وظيفة المشروع: تعلم تفاعلي STEM."},{"n":"مختبرات أطفال","req":"required","why":"يدعم نشاط «تجارب آمنة» وهو جزء مباشر من وظيفة المشروع: تعلم تفاعلي STEM."},{"n":"ورش روبوتات","req":"required","why":"يدعم نشاط «برمجة وبناء» وهو جزء مباشر من وظيفة المشروع: تعلم تفاعلي STEM."},{"n":"قاعة عروض علمية","req":"required","why":"يدعم نشاط «تجارب حية» وهو جزء مباشر من وظيفة المشروع: تعلم تفاعلي STEM."},{"n":"منطقة عائلات","req":"required","why":"يدعم نشاط «استراحة ومرافقة» وهو جزء مباشر من وظيفة المشروع: تعلم تفاعلي STEM."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"special-needs-school","name":"مدرسة احتياجات خاصة","cat":"تعليمي","fn":"تعليم داعم ميسّر","status":"idea_needs_documentation","spaces":[{"n":"فصول صغيرة ميسّرة","req":"required","why":"يدعم نشاط «تعليم فردي» وهو جزء مباشر من وظيفة المشروع: تعليم داعم ميسّر."},{"n":"غرف علاج وظيفي ونطق","req":"required","why":"يدعم نشاط «تأهيل» وهو جزء مباشر من وظيفة المشروع: تعليم داعم ميسّر."},{"n":"غرفة حسية","req":"required","why":"يدعم نشاط «تنظيم حسي» وهو جزء مباشر من وظيفة المشروع: تعليم داعم ميسّر."},{"n":"ساحة لعب ميسّرة","req":"required","why":"يدعم نشاط «حركة آمنة» وهو جزء مباشر من وظيفة المشروع: تعليم داعم ميسّر."},{"n":"غرف أولياء ومعلمين","req":"required","why":"يدعم نشاط «تنسيق رعاية» وهو جزء مباشر من وظيفة المشروع: تعليم داعم ميسّر."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"adult-learning-centre","name":"مركز تعليم كبار ومحو أمية","cat":"تعليمي","fn":"تعليم مستمر للمجتمع","status":"idea_needs_documentation","spaces":[{"n":"فصول مرنة","req":"required","why":"يدعم نشاط «دروس مسائية» وهو جزء مباشر من وظيفة المشروع: تعليم مستمر للمجتمع."},{"n":"مختبر حاسوب","req":"required","why":"يدعم نشاط «مهارات رقمية» وهو جزء مباشر من وظيفة المشروع: تعليم مستمر للمجتمع."},{"n":"مكتبة صغيرة","req":"required","why":"يدعم نشاط «قراءة» وهو جزء مباشر من وظيفة المشروع: تعليم مستمر للمجتمع."},{"n":"حضانة مرافقة","req":"required","why":"يدعم نشاط «رعاية أطفال المتعلمين» وهو جزء مباشر من وظيفة المشروع: تعليم مستمر للمجتمع."},{"n":"قاعة مجتمع","req":"required","why":"يدعم نشاط «لقاءات» وهو جزء مباشر من وظيفة المشروع: تعليم مستمر للمجتمع."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"language-centre","name":"مركز لغات وثقافات","cat":"تعليمي","fn":"تعليم لغات وتبادل ثقافي","status":"idea_needs_documentation","spaces":[{"n":"فصول لغات","req":"required","why":"يدعم نشاط «محادثة وتدريس» وهو جزء مباشر من وظيفة المشروع: تعليم لغات وتبادل ثقافي."},{"n":"مختبر صوتيات","req":"required","why":"يدعم نشاط «استماع ونطق» وهو جزء مباشر من وظيفة المشروع: تعليم لغات وتبادل ثقافي."},{"n":"مقهى ثقافي","req":"required","why":"يدعم نشاط «ممارسة اجتماعية» وهو جزء مباشر من وظيفة المشروع: تعليم لغات وتبادل ثقافي."},{"n":"مكتبة لغات","req":"required","why":"يدعم نشاط «مواد تعلم» وهو جزء مباشر من وظيفة المشروع: تعليم لغات وتبادل ثقافي."},{"n":"قاعة فعاليات","req":"required","why":"يدعم نشاط «أمسيات ثقافية» وهو جزء مباشر من وظيفة المشروع: تعليم لغات وتبادل ثقافي."}],"excluded":["غرف فندقية","ورشة سيارات"]},{"id":"primary-health-centre","name":"مركز صحي/عيادات","cat":"صحي","fn":"رعاية صحية أولية","status":"documented_core","spaces":[{"n":"غرف كشف واستشارة","req":"required","why":"يدعم نشاط «فحص وعلاج» وهو جزء مباشر من وظيفة المشروع: رعاية صحية أولية."},{"n":"انتظار","req":"required","why":"يدعم نشاط «استقبال مراجعين» وهو جزء مباشر من وظيفة المشروع: رعاية صحية أولية."},{"n":"صيدلية","req":"required","why":"يدعم نشاط «صرف أدوية» وهو جزء مباشر من وظيفة المشروع: رعاية صحية أولية."},{"n":"مختبر/أشعة","req":"required","why":"يدعم نشاط «تشخيص» وهو جزء مباشر من وظيفة المشروع: رعاية صحية أولية."},{"n":"غرف كادر","req":"required","why":"يدعم نشاط «عمل طبي» وهو جزء مباشر من وظيفة المشروع: رعاية صحية أولية."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"hospital","name":"مستشفى","cat":"صحي","fn":"علاج وإقامة طبية","status":"taxonomy_only","spaces":[{"n":"طوارئ","req":"required","why":"يدعم نشاط «استقبال حالات عاجلة» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."},{"n":"عيادات خارجية","req":"required","why":"يدعم نشاط «كشف» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."},{"n":"غرف عمليات","req":"required","why":"يدعم نشاط «جراحة» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."},{"n":"أجنحة إقامة","req":"required","why":"يدعم نشاط «رعاية مرضى» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."},{"n":"عناية مركزة","req":"required","why":"يدعم نشاط «حالات حرجة» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."},{"n":"مختبرات وأشعة","req":"required","why":"يدعم نشاط «تشخيص» وهو جزء مباشر من وظيفة المشروع: علاج وإقامة طبية."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"dental-clinic","name":"عيادة أسنان","cat":"صحي","fn":"طب أسنان","status":"taxonomy_only","spaces":[{"n":"غرف علاج أسنان","req":"required","why":"يدعم نشاط «علاج» وهو جزء مباشر من وظيفة المشروع: طب أسنان."},{"n":"تعقيم","req":"required","why":"يدعم نشاط «سلامة أدوات» وهو جزء مباشر من وظيفة المشروع: طب أسنان."},{"n":"أشعة أسنان","req":"required","why":"يدعم نشاط «تشخيص» وهو جزء مباشر من وظيفة المشروع: طب أسنان."},{"n":"انتظار","req":"required","why":"يدعم نشاط «مراجعون» وهو جزء مباشر من وظيفة المشروع: طب أسنان."},{"n":"مختبر تركيبات","req":"required","why":"يدعم نشاط «أعمال سنية» وهو جزء مباشر من وظيفة المشروع: طب أسنان."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"pharmacy","name":"صيدلية","cat":"صحي","fn":"صرف أدوية وإرشاد","status":"taxonomy_only","spaces":[{"n":"منطقة عرض وبيع","req":"required","why":"يدعم نشاط «اختيار منتجات» وهو جزء مباشر من وظيفة المشروع: صرف أدوية وإرشاد."},{"n":"منضدة صرف","req":"required","why":"يدعم نشاط «تسليم أدوية» وهو جزء مباشر من وظيفة المشروع: صرف أدوية وإرشاد."},{"n":"مستودع أدوية مضبوط","req":"required","why":"يدعم نشاط «حفظ آمن» وهو جزء مباشر من وظيفة المشروع: صرف أدوية وإرشاد."},{"n":"غرفة استشارة","req":"required","why":"يدعم نشاط «خصوصية» وهو جزء مباشر من وظيفة المشروع: صرف أدوية وإرشاد."},{"n":"ثلاجات طبية","req":"required","why":"يدعم نشاط «سلسلة تبريد» وهو جزء مباشر من وظيفة المشروع: صرف أدوية وإرشاد."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"mental-health-centre","name":"مركز صحة نفسية","cat":"صحي","fn":"علاج ودعم نفسي","status":"idea_needs_documentation","spaces":[{"n":"غرف علاج فردي","req":"required","why":"يدعم نشاط «جلسات سرية» وهو جزء مباشر من وظيفة المشروع: علاج ودعم نفسي."},{"n":"قاعة علاج جماعي","req":"required","why":"يدعم نشاط «مجموعات دعم» وهو جزء مباشر من وظيفة المشروع: علاج ودعم نفسي."},{"n":"حديقة هادئة","req":"required","why":"يدعم نشاط «تهدئة وتأمل» وهو جزء مباشر من وظيفة المشروع: علاج ودعم نفسي."},{"n":"انتظار منفصل هادئ","req":"required","why":"يدعم نشاط «خصوصية» وهو جزء مباشر من وظيفة المشروع: علاج ودعم نفسي."},{"n":"مكاتب معالجين","req":"required","why":"يدعم نشاط «متابعة حالات» وهو جزء مباشر من وظيفة المشروع: علاج ودعم نفسي."}],"excluded":["طوارئ جراحية","قاعة معارض تجارية","مستودع صناعي"]},{"id":"rehabilitation-centre","name":"مركز تأهيل حركي","cat":"صحي","fn":"علاج طبيعي ووظيفي","status":"idea_needs_documentation","spaces":[{"n":"صالة علاج طبيعي","req":"required","why":"يدعم نشاط «تمارين تأهيل» وهو جزء مباشر من وظيفة المشروع: علاج طبيعي ووظيفي."},{"n":"مسبح علاجي","req":"required","why":"يدعم نشاط «علاج بالماء» وهو جزء مباشر من وظيفة المشروع: علاج طبيعي ووظيفي."},{"n":"غرف علاج وظيفي","req":"required","why":"يدعم نشاط «استعادة مهارات» وهو جزء مباشر من وظيفة المشروع: علاج طبيعي ووظيفي."},{"n":"عيادات تقييم","req":"required","why":"يدعم نشاط «قياس تقدم» وهو جزء مباشر من وظيفة المشروع: علاج طبيعي ووظيفي."},{"n":"منحدرات تدريب","req":"required","why":"يدعم نشاط «حركة ميسّرة» وهو جزء مباشر من وظيفة المشروع: علاج طبيعي ووظيفي."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"maternity-child-centre","name":"مركز أمومة وطفولة","cat":"صحي","fn":"رعاية أمهات وأطفال","status":"idea_needs_documentation","spaces":[{"n":"عيادات نسائية وأطفال","req":"required","why":"يدعم نشاط «متابعة» وهو جزء مباشر من وظيفة المشروع: رعاية أمهات وأطفال."},{"n":"غرف ولادة/ملاحظة","req":"required","why":"يدعم نشاط «رعاية أمومة» وهو جزء مباشر من وظيفة المشروع: رعاية أمهات وأطفال."},{"n":"حضانة حديثي ولادة","req":"required","why":"يدعم نشاط «عناية رضّع» وهو جزء مباشر من وظيفة المشروع: رعاية أمهات وأطفال."},{"n":"قاعة تثقيف أمهات","req":"required","why":"يدعم نشاط «إرشاد» وهو جزء مباشر من وظيفة المشروع: رعاية أمهات وأطفال."},{"n":"منطقة لعب أطفال","req":"required","why":"يدعم نشاط «انتظار آمن» وهو جزء مباشر من وظيفة المشروع: رعاية أمهات وأطفال."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"elderly-day-care","name":"مركز رعاية نهارية للمسنين","cat":"صحي","fn":"رعاية وأنشطة نهارية","status":"idea_needs_documentation","spaces":[{"n":"قاعة أنشطة","req":"required","why":"يدعم نشاط «تفاعل وترفيه» وهو جزء مباشر من وظيفة المشروع: رعاية وأنشطة نهارية."},{"n":"غرف علاج وفحص","req":"required","why":"يدعم نشاط «متابعة صحية» وهو جزء مباشر من وظيفة المشروع: رعاية وأنشطة نهارية."},{"n":"طعام مشترك","req":"required","why":"يدعم نشاط «وجبات» وهو جزء مباشر من وظيفة المشروع: رعاية وأنشطة نهارية."},{"n":"حديقة ميسّرة","req":"required","why":"يدعم نشاط «مشي وجلوس» وهو جزء مباشر من وظيفة المشروع: رعاية وأنشطة نهارية."},{"n":"غرفة راحة","req":"required","why":"يدعم نشاط «استرخاء» وهو جزء مباشر من وظيفة المشروع: رعاية وأنشطة نهارية."}],"excluded":["قاعة معارض تجارية","مستودع صناعي"]},{"id":"community-cultural-centre","name":"مركز مجتمعي/ثقافي","cat":"ثقافي","fn":"أنشطة ثقافية ومجتمعية","status":"documented_core","spaces":[{"n":"قاعة متعددة","req":"required","why":"يدعم نشاط «فعاليات» وهو جزء مباشر من وظيفة المشروع: أنشطة ثقافية ومجتمعية."},{"n":"فصول أنشطة","req":"required","why":"يدعم نشاط «ورش ودورات» وهو جزء مباشر من وظيفة المشروع: أنشطة ثقافية ومجتمعية."},{"n":"معرض صغير","req":"required","why":"يدعم نشاط «عرض أعمال» وهو جزء مباشر من وظيفة المشروع: أنشطة ثقافية ومجتمعية."},{"n":"مكتبة/قراءة","req":"required","why":"يدعم نشاط «معرفة» وهو جزء مباشر من وظيفة المشروع: أنشطة ثقافية ومجتمعية."},{"n":"فناء مجتمعي","req":"required","why":"يدعم نشاط «تجمع خارجي» وهو جزء مباشر من وظيفة المشروع: أنشطة ثقافية ومجتمعية."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"museum","name":"متحف","cat":"ثقافي","fn":"حفظ وعرض تراث وفن","status":"taxonomy_only","spaces":[{"n":"قاعات عرض","req":"required","why":"يدعم نشاط «عرض مقتنيات» وهو جزء مباشر من وظيفة المشروع: حفظ وعرض تراث وفن."},{"n":"مستودع مقتنيات مضبوط","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: حفظ وعرض تراث وفن."},{"n":"ورشة ترميم","req":"required","why":"يدعم نشاط «صيانة قطع» وهو جزء مباشر من وظيفة المشروع: حفظ وعرض تراث وفن."},{"n":"قاعة محاضرات","req":"required","why":"يدعم نشاط «تفسير وتثقيف» وهو جزء مباشر من وظيفة المشروع: حفظ وعرض تراث وفن."},{"n":"متجر/مقهى","req":"required","why":"يدعم نشاط «خدمة زوار» وهو جزء مباشر من وظيفة المشروع: حفظ وعرض تراث وفن."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"theatre","name":"مسرح/قاعة عروض","cat":"ثقافي","fn":"عروض مسرحية وموسيقية","status":"taxonomy_only","spaces":[{"n":"قاعة جمهور","req":"required","why":"يدعم نشاط «مشاهدة» وهو جزء مباشر من وظيفة المشروع: عروض مسرحية وموسيقية."},{"n":"خشبة مسرح","req":"required","why":"يدعم نشاط «أداء» وهو جزء مباشر من وظيفة المشروع: عروض مسرحية وموسيقية."},{"n":"كواليس وغرف تبديل","req":"required","why":"يدعم نشاط «تحضير فنانون» وهو جزء مباشر من وظيفة المشروع: عروض مسرحية وموسيقية."},{"n":"ورش ديكور","req":"required","why":"يدعم نشاط «إنتاج عروض» وهو جزء مباشر من وظيفة المشروع: عروض مسرحية وموسيقية."},{"n":"بهو وتذاكر","req":"required","why":"يدعم نشاط «استقبال جمهور» وهو جزء مباشر من وظيفة المشروع: عروض مسرحية وموسيقية."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"exhibition-centre","name":"مركز معارض","cat":"ثقافي","fn":"معارض وفعاليات","status":"taxonomy_only","spaces":[{"n":"صالات عرض مرنة","req":"required","why":"يدعم نشاط «عرض» وهو جزء مباشر من وظيفة المشروع: معارض وفعاليات."},{"n":"منطقة تحميل وتخزين","req":"required","why":"يدعم نشاط «تجهيز معارض» وهو جزء مباشر من وظيفة المشروع: معارض وفعاليات."},{"n":"قاعات مؤتمرات","req":"required","why":"يدعم نشاط «ندوات» وهو جزء مباشر من وظيفة المشروع: معارض وفعاليات."},{"n":"تسجيل وبهو","req":"required","why":"يدعم نشاط «استقبال» وهو جزء مباشر من وظيفة المشروع: معارض وفعاليات."},{"n":"مقاهي وخدمات","req":"required","why":"يدعم نشاط «زوار» وهو جزء مباشر من وظيفة المشروع: معارض وفعاليات."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"cinema","name":"سينما/مركز أفلام","cat":"ثقافي","fn":"عرض وإنتاج سينمائي","status":"idea_needs_documentation","spaces":[{"n":"قاعات عرض","req":"required","why":"يدعم نشاط «مشاهدة أفلام» وهو جزء مباشر من وظيفة المشروع: عرض وإنتاج سينمائي."},{"n":"استوديو مونتاج/صوت","req":"required","why":"يدعم نشاط «إنتاج» وهو جزء مباشر من وظيفة المشروع: عرض وإنتاج سينمائي."},{"n":"أرشيف أفلام","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: عرض وإنتاج سينمائي."},{"n":"بهو وتذاكر","req":"required","why":"يدعم نشاط «جمهور» وهو جزء مباشر من وظيفة المشروع: عرض وإنتاج سينمائي."},{"n":"ورشة سينما شباب","req":"required","why":"يدعم نشاط «تدريب» وهو جزء مباشر من وظيفة المشروع: عرض وإنتاج سينمائي."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"music-centre","name":"مركز موسيقى","cat":"ثقافي","fn":"تعليم وأداء موسيقي","status":"idea_needs_documentation","spaces":[{"n":"قاعة حفلات","req":"required","why":"يدعم نشاط «أداء» وهو جزء مباشر من وظيفة المشروع: تعليم وأداء موسيقي."},{"n":"غرف تدريب معزولة صوتياً","req":"required","why":"يدعم نشاط «تمرين» وهو جزء مباشر من وظيفة المشروع: تعليم وأداء موسيقي."},{"n":"استوديو تسجيل","req":"required","why":"يدعم نشاط «إنتاج صوتي» وهو جزء مباشر من وظيفة المشروع: تعليم وأداء موسيقي."},{"n":"مكتبة نوتات وآلات","req":"required","why":"يدعم نشاط «حفظ وإعارة» وهو جزء مباشر من وظيفة المشروع: تعليم وأداء موسيقي."},{"n":"فصول نظرية","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: تعليم وأداء موسيقي."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"digital-arts-centre","name":"مركز فنون رقمية","cat":"ثقافي","fn":"فن تفاعلي ووسائط جديدة","status":"idea_needs_documentation","spaces":[{"n":"معرض تفاعلي","req":"required","why":"يدعم نشاط «عرض رقمي» وهو جزء مباشر من وظيفة المشروع: فن تفاعلي ووسائط جديدة."},{"n":"مختبر وسائط","req":"required","why":"يدعم نشاط «إنتاج فني» وهو جزء مباشر من وظيفة المشروع: فن تفاعلي ووسائط جديدة."},{"n":"غرفة واقع افتراضي","req":"required","why":"يدعم نشاط «تجربة غامرة» وهو جزء مباشر من وظيفة المشروع: فن تفاعلي ووسائط جديدة."},{"n":"ورش برمجة إبداعية","req":"required","why":"يدعم نشاط «تعلم» وهو جزء مباشر من وظيفة المشروع: فن تفاعلي ووسائط جديدة."},{"n":"أرشيف رقمي","req":"required","why":"يدعم نشاط «حفظ أعمال» وهو جزء مباشر من وظيفة المشروع: فن تفاعلي ووسائط جديدة."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"cultural-pavilion","name":"جناح ثقافي/مهرجانات","cat":"ثقافي","fn":"فعاليات مؤقتة وموسمية","status":"idea_needs_documentation","spaces":[{"n":"ساحة فعاليات","req":"required","why":"يدعم نشاط «تجمع» وهو جزء مباشر من وظيفة المشروع: فعاليات مؤقتة وموسمية."},{"n":"منصة عرض","req":"required","why":"يدعم نشاط «أداء» وهو جزء مباشر من وظيفة المشروع: فعاليات مؤقتة وموسمية."},{"n":"أجنحة مشاركين","req":"required","why":"يدعم نشاط «عرض وبيع» وهو جزء مباشر من وظيفة المشروع: فعاليات مؤقتة وموسمية."},{"n":"مناطق ظل وجلوس","req":"required","why":"يدعم نشاط «راحة» وهو جزء مباشر من وظيفة المشروع: فعاليات مؤقتة وموسمية."},{"n":"خدمات مؤقتة","req":"required","why":"يدعم نشاط «تشغيل مهرجان» وهو جزء مباشر من وظيفة المشروع: فعاليات مؤقتة وموسمية."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"childrens-museum","name":"متحف أطفال تفاعلي","cat":"ثقافي","fn":"لعب وتعلم للأطفال","status":"idea_needs_documentation","spaces":[{"n":"مناطق لعب تعليمي","req":"required","why":"يدعم نشاط «اكتشاف» وهو جزء مباشر من وظيفة المشروع: لعب وتعلم للأطفال."},{"n":"ورش فنية","req":"required","why":"يدعم نشاط «صناعة» وهو جزء مباشر من وظيفة المشروع: لعب وتعلم للأطفال."},{"n":"مسرح قصص","req":"required","why":"يدعم نشاط «حكاية» وهو جزء مباشر من وظيفة المشروع: لعب وتعلم للأطفال."},{"n":"منطقة رضّع آمنة","req":"required","why":"يدعم نشاط «لعب مبكر» وهو جزء مباشر من وظيفة المشروع: لعب وتعلم للأطفال."},{"n":"غرف عائلات","req":"required","why":"يدعم نشاط «رعاية واستراحة» وهو جزء مباشر من وظيفة المشروع: لعب وتعلم للأطفال."}],"excluded":["خط إنتاج","غرف عمليات"]},{"id":"mosque","name":"مسجد","cat":"ديني","fn":"عبادة وتعليم ديني","status":"taxonomy_only","spaces":[{"n":"قاعة صلاة","req":"required","why":"يدعم نشاط «عبادة جماعية» وهو جزء مباشر من وظيفة المشروع: عبادة وتعليم ديني."},{"n":"ميضأة","req":"required","why":"يدعم نشاط «وضوء» وهو جزء مباشر من وظيفة المشروع: عبادة وتعليم ديني."},{"n":"قاعة دروس","req":"required","why":"يدعم نشاط «تعليم ديني» وهو جزء مباشر من وظيفة المشروع: عبادة وتعليم ديني."},{"n":"مكتبة صغيرة","req":"required","why":"يدعم نشاط «قراءة» وهو جزء مباشر من وظيفة المشروع: عبادة وتعليم ديني."},{"n":"ساحة/فناء","req":"required","why":"يدعم نشاط «تجمع وانتظار» وهو جزء مباشر من وظيفة المشروع: عبادة وتعليم ديني."}],"excluded":["مصنع","ملهى ليلي"]},{"id":"church","name":"كنيسة","cat":"ديني","fn":"عبادة وخدمة مجتمع","status":"taxonomy_only","spaces":[{"n":"قاعة عبادة","req":"required","why":"يدعم نشاط «صلوات» وهو جزء مباشر من وظيفة المشروع: عبادة وخدمة مجتمع."},{"n":"قاعة مجتمع","req":"required","why":"يدعم نشاط «أنشطة رعوية» وهو جزء مباشر من وظيفة المشروع: عبادة وخدمة مجتمع."},{"n":"فصول تعليم ديني","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: عبادة وخدمة مجتمع."},{"n":"مكاتب كهنوت","req":"required","why":"يدعم نشاط «إدارة رعوية» وهو جزء مباشر من وظيفة المشروع: عبادة وخدمة مجتمع."},{"n":"فناء","req":"required","why":"يدعم نشاط «تجمع» وهو جزء مباشر من وظيفة المشروع: عبادة وخدمة مجتمع."}],"excluded":["مصنع","ملهى ليلي"]},{"id":"interfaith-centre","name":"مركز حوار أديان وثقافات","cat":"ديني","fn":"حوار وتعليم مشترك","status":"idea_needs_documentation","spaces":[{"n":"قاعة حوار","req":"required","why":"يدعم نشاط «لقاءات» وهو جزء مباشر من وظيفة المشروع: حوار وتعليم مشترك."},{"n":"معرض ثقافات","req":"required","why":"يدعم نشاط «تعريف» وهو جزء مباشر من وظيفة المشروع: حوار وتعليم مشترك."},{"n":"مكتبة مقارنة أديان","req":"required","why":"يدعم نشاط «بحث» وهو جزء مباشر من وظيفة المشروع: حوار وتعليم مشترك."},{"n":"قاعات تأمل هادئة","req":"required","why":"يدعم نشاط «خصوصية روحية» وهو جزء مباشر من وظيفة المشروع: حوار وتعليم مشترك."},{"n":"فناء مشترك","req":"required","why":"يدعم نشاط «تواصل» وهو جزء مباشر من وظيفة المشروع: حوار وتعليم مشترك."}],"excluded":["قاعة صلاة مخصصة لدين واحد فقط","مصنع","ملهى ليلي"]},{"id":"retail-shop","name":"محل تجاري","cat":"تجاري","fn":"بيع تجزئة","status":"taxonomy_only","spaces":[{"n":"منطقة بيع وعرض","req":"required","why":"يدعم نشاط «تسوق» وهو جزء مباشر من وظيفة المشروع: بيع تجزئة."},{"n":"كاشير","req":"required","why":"يدعم نشاط «دفع» وهو جزء مباشر من وظيفة المشروع: بيع تجزئة."},{"n":"مخزن بضاعة","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: بيع تجزئة."},{"n":"غرفة موظفين","req":"required","why":"يدعم نشاط «استراحة» وهو جزء مباشر من وظيفة المشروع: بيع تجزئة."},{"n":"واجهة عرض","req":"required","why":"يدعم نشاط «جذب زبائن» وهو جزء مباشر من وظيفة المشروع: بيع تجزئة."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"shopping-centre","name":"مركز تسوق","cat":"تجاري","fn":"تجارة وترفيه","status":"taxonomy_only","spaces":[{"n":"محلات","req":"required","why":"يدعم نشاط «بيع» وهو جزء مباشر من وظيفة المشروع: تجارة وترفيه."},{"n":"ممرات وبهو","req":"required","why":"يدعم نشاط «حركة وتجمع» وهو جزء مباشر من وظيفة المشروع: تجارة وترفيه."},{"n":"منطقة طعام","req":"required","why":"يدعم نشاط «وجبات» وهو جزء مباشر من وظيفة المشروع: تجارة وترفيه."},{"n":"مواقف","req":"required","why":"يدعم نشاط «وصول» وهو جزء مباشر من وظيفة المشروع: تجارة وترفيه."},{"n":"إدارة وخدمات","req":"required","why":"يدعم نشاط «تشغيل مركز» وهو جزء مباشر من وظيفة المشروع: تجارة وترفيه."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"market","name":"سوق/بازار","cat":"تجاري","fn":"بيع منتجات محلية","status":"taxonomy_only","spaces":[{"n":"أكشاك بيع","req":"required","why":"يدعم نشاط «عرض منتجات» وهو جزء مباشر من وظيفة المشروع: بيع منتجات محلية."},{"n":"ممرات مظللة","req":"required","why":"يدعم نشاط «تسوق» وهو جزء مباشر من وظيفة المشروع: بيع منتجات محلية."},{"n":"مخازن باردة","req":"required","why":"يدعم نشاط «حفظ أغذية» وهو جزء مباشر من وظيفة المشروع: بيع منتجات محلية."},{"n":"منطقة تحميل","req":"required","why":"يدعم نشاط «توريد» وهو جزء مباشر من وظيفة المشروع: بيع منتجات محلية."},{"n":"ساحة تجمع","req":"required","why":"يدعم نشاط «فعاليات سوق» وهو جزء مباشر من وظيفة المشروع: بيع منتجات محلية."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"restaurant-cafe","name":"مطعم/مقهى","cat":"تجاري","fn":"طعام وضيافة","status":"taxonomy_only","spaces":[{"n":"قاعة طعام","req":"required","why":"يدعم نشاط «تناول طعام» وهو جزء مباشر من وظيفة المشروع: طعام وضيافة."},{"n":"مطبخ","req":"required","why":"يدعم نشاط «تحضير» وهو جزء مباشر من وظيفة المشروع: طعام وضيافة."},{"n":"مخزن وتبريد","req":"required","why":"يدعم نشاط «حفظ مواد» وهو جزء مباشر من وظيفة المشروع: طعام وضيافة."},{"n":"منطقة خدمة وغسيل","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: طعام وضيافة."},{"n":"جلسات خارجية","req":"required","why":"يدعم نشاط «طعام بالهواء الطلق» وهو جزء مباشر من وظيفة المشروع: طعام وضيافة."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"food-hall","name":"قاعة طعام/سوق أغذية","cat":"تجاري","fn":"أكشاك طعام متنوعة","status":"idea_needs_documentation","spaces":[{"n":"أكشاك طعام","req":"required","why":"يدعم نشاط «تحضير وبيع» وهو جزء مباشر من وظيفة المشروع: أكشاك طعام متنوعة."},{"n":"قاعة جلوس مشتركة","req":"required","why":"يدعم نشاط «تناول» وهو جزء مباشر من وظيفة المشروع: أكشاك طعام متنوعة."},{"n":"مطبخ تحضير مركزي","req":"required","why":"يدعم نشاط «دعم باعة» وهو جزء مباشر من وظيفة المشروع: أكشاك طعام متنوعة."},{"n":"مخازن مبردة","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: أكشاك طعام متنوعة."},{"n":"منطقة فعاليات طعام","req":"required","why":"يدعم نشاط «تذوق وعروض» وهو جزء مباشر من وظيفة المشروع: أكشاك طعام متنوعة."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"artisan-shops","name":"مجمع حرف ومحلات حرفية","cat":"تجاري","fn":"إنتاج وبيع حرفي","status":"idea_needs_documentation","spaces":[{"n":"ورش حرفية","req":"required","why":"يدعم نشاط «صناعة» وهو جزء مباشر من وظيفة المشروع: إنتاج وبيع حرفي."},{"n":"محلات عرض وبيع","req":"required","why":"يدعم نشاط «تسويق منتجات» وهو جزء مباشر من وظيفة المشروع: إنتاج وبيع حرفي."},{"n":"قاعة تدريب حرفي","req":"required","why":"يدعم نشاط «نقل مهارة» وهو جزء مباشر من وظيفة المشروع: إنتاج وبيع حرفي."},{"n":"مخزن مواد","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: إنتاج وبيع حرفي."},{"n":"فناء عرض","req":"required","why":"يدعم نشاط «فعاليات حرفية» وهو جزء مباشر من وظيفة المشروع: إنتاج وبيع حرفي."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"showroom","name":"معرض منتجات/صالة عرض","cat":"تجاري","fn":"عرض وبيع متخصص","status":"idea_needs_documentation","spaces":[{"n":"صالة عرض","req":"required","why":"يدعم نشاط «مشاهدة منتجات» وهو جزء مباشر من وظيفة المشروع: عرض وبيع متخصص."},{"n":"غرف استشارة","req":"required","why":"يدعم نشاط «بيع متخصص» وهو جزء مباشر من وظيفة المشروع: عرض وبيع متخصص."},{"n":"مخزن عينات","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: عرض وبيع متخصص."},{"n":"منطقة تجربة","req":"required","why":"يدعم نشاط «اختبار منتج» وهو جزء مباشر من وظيفة المشروع: عرض وبيع متخصص."},{"n":"مكاتب مبيعات","req":"required","why":"يدعم نشاط «إدارة» وهو جزء مباشر من وظيفة المشروع: عرض وبيع متخصص."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات"]},{"id":"neighbourhood-centre","name":"مركز حي تجاري خدمي","cat":"تجاري","fn":"خدمات يومية للحي","status":"idea_needs_documentation","spaces":[{"n":"محلات يومية","req":"required","why":"يدعم نشاط «تسوق قريب» وهو جزء مباشر من وظيفة المشروع: خدمات يومية للحي."},{"n":"مقهى حي","req":"required","why":"يدعم نشاط «لقاء اجتماعي» وهو جزء مباشر من وظيفة المشروع: خدمات يومية للحي."},{"n":"خدمات بريد/دفع","req":"required","why":"يدعم نشاط «معاملات» وهو جزء مباشر من وظيفة المشروع: خدمات يومية للحي."},{"n":"عيادة/صيدلية صغيرة","req":"required","why":"يدعم نشاط «خدمة صحية» وهو جزء مباشر من وظيفة المشروع: خدمات يومية للحي."},{"n":"ساحة حي","req":"required","why":"يدعم نشاط «تجمع» وهو جزء مباشر من وظيفة المشروع: خدمات يومية للحي."}],"excluded":["صفوف مدرسية نظامية","غرف عمليات","مركز تسوق إقليمي ضخم"]},{"id":"office-building","name":"مبنى مكاتب","cat":"إداري/مكاتب","fn":"عمل إداري","status":"documented_core","spaces":[{"n":"مساحات عمل","req":"required","why":"يدعم نشاط «عمل يومي» وهو جزء مباشر من وظيفة المشروع: عمل إداري."},{"n":"غرف اجتماعات","req":"required","why":"يدعم نشاط «اجتماع» وهو جزء مباشر من وظيفة المشروع: عمل إداري."},{"n":"استقبال","req":"required","why":"يدعم نشاط «زوار» وهو جزء مباشر من وظيفة المشروع: عمل إداري."},{"n":"مناطق تركيز/اتصال","req":"required","why":"يدعم نشاط «عمل هادئ» وهو جزء مباشر من وظيفة المشروع: عمل إداري."},{"n":"مطبخ واستراحة","req":"required","why":"يدعم نشاط «راحة موظفين» وهو جزء مباشر من وظيفة المشروع: عمل إداري."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"municipal-building","name":"مبنى بلدية/خدمات حكومية","cat":"إداري/مكاتب","fn":"خدمات مواطنين وإدارة","status":"taxonomy_only","spaces":[{"n":"قاعة خدمات جمهور","req":"required","why":"يدعم نشاط «معاملات» وهو جزء مباشر من وظيفة المشروع: خدمات مواطنين وإدارة."},{"n":"مكاتب إدارية","req":"required","why":"يدعم نشاط «عمل حكومي» وهو جزء مباشر من وظيفة المشروع: خدمات مواطنين وإدارة."},{"n":"قاعة مجلس/اجتماعات","req":"required","why":"يدعم نشاط «قرارات» وهو جزء مباشر من وظيفة المشروع: خدمات مواطنين وإدارة."},{"n":"أرشيف معاملات","req":"required","why":"يدعم نشاط «حفظ ملفات» وهو جزء مباشر من وظيفة المشروع: خدمات مواطنين وإدارة."},{"n":"انتظار منظم","req":"required","why":"يدعم نشاط «مراجعون» وهو جزء مباشر من وظيفة المشروع: خدمات مواطنين وإدارة."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"coworking","name":"مساحة عمل مشتركة","cat":"إداري/مكاتب","fn":"عمل مرن وريادة","status":"taxonomy_only","spaces":[{"n":"مكاتب مشتركة","req":"required","why":"يدعم نشاط «عمل يومي» وهو جزء مباشر من وظيفة المشروع: عمل مرن وريادة."},{"n":"غرف اجتماعات","req":"required","why":"يدعم نشاط «لقاء عملاء» وهو جزء مباشر من وظيفة المشروع: عمل مرن وريادة."},{"n":"كبائن اتصال","req":"required","why":"يدعم نشاط «مكالمات خاصة» وهو جزء مباشر من وظيفة المشروع: عمل مرن وريادة."},{"n":"قاعة فعاليات","req":"required","why":"يدعم نشاط «تشبيك» وهو جزء مباشر من وظيفة المشروع: عمل مرن وريادة."},{"n":"مقهى واستراحة","req":"required","why":"يدعم نشاط «تفاعل» وهو جزء مباشر من وظيفة المشروع: عمل مرن وريادة."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"startup-hub","name":"حاضنة شركات ناشئة","cat":"إداري/مكاتب","fn":"دعم ريادة أعمال","status":"idea_needs_documentation","spaces":[{"n":"مكاتب فرق","req":"required","why":"يدعم نشاط «بناء شركات» وهو جزء مباشر من وظيفة المشروع: دعم ريادة أعمال."},{"n":"قاعة عرض للمستثمرين","req":"required","why":"يدعم نشاط «تقديم أفكار» وهو جزء مباشر من وظيفة المشروع: دعم ريادة أعمال."},{"n":"غرف إرشاد","req":"required","why":"يدعم نشاط «استشارات» وهو جزء مباشر من وظيفة المشروع: دعم ريادة أعمال."},{"n":"مختبر نماذج أولية","req":"required","why":"يدعم نشاط «تطوير منتج» وهو جزء مباشر من وظيفة المشروع: دعم ريادة أعمال."},{"n":"مساحة تشبيك","req":"required","why":"يدعم نشاط «علاقات مهنية» وهو جزء مباشر من وظيفة المشروع: دعم ريادة أعمال."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"archive-records-centre","name":"مركز أرشيف ووثائق","cat":"إداري/مكاتب","fn":"حفظ وبحث وثائقي","status":"idea_needs_documentation","spaces":[{"n":"مخازن أرشيف مضبوطة المناخ","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: حفظ وبحث وثائقي."},{"n":"قاعة بحث","req":"required","why":"يدعم نشاط «اطلاع» وهو جزء مباشر من وظيفة المشروع: حفظ وبحث وثائقي."},{"n":"مختبر رقمنة","req":"required","why":"يدعم نشاط «مسح وثائق» وهو جزء مباشر من وظيفة المشروع: حفظ وبحث وثائقي."},{"n":"ورشة ترميم ورق","req":"required","why":"يدعم نشاط «صيانة» وهو جزء مباشر من وظيفة المشروع: حفظ وبحث وثائقي."},{"n":"معرض وثائق","req":"required","why":"يدعم نشاط «عرض عام» وهو جزء مباشر من وظيفة المشروع: حفظ وبحث وثائقي."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"civic-service-centre","name":"مركز خدمات مدنية موحد","cat":"إداري/مكاتب","fn":"معاملات حكومية متعددة","status":"idea_needs_documentation","spaces":[{"n":"بهو انتظار وتوجيه","req":"required","why":"يدعم نشاط «فرز مراجعين» وهو جزء مباشر من وظيفة المشروع: معاملات حكومية متعددة."},{"n":"مناضد خدمات","req":"required","why":"يدعم نشاط «إنجاز معاملات» وهو جزء مباشر من وظيفة المشروع: معاملات حكومية متعددة."},{"n":"غرف مقابلة خاصة","req":"required","why":"يدعم نشاط «حالات حساسة» وهو جزء مباشر من وظيفة المشروع: معاملات حكومية متعددة."},{"n":"مركز اتصال","req":"required","why":"يدعم نشاط «دعم هاتفي» وهو جزء مباشر من وظيفة المشروع: معاملات حكومية متعددة."},{"n":"أرشيف رقمي/ورقي","req":"required","why":"يدعم نشاط «ملفات» وهو جزء مباشر من وظيفة المشروع: معاملات حكومية متعددة."}],"excluded":["غرف نوم فندقية","مختبر كيميائي ثقيل"]},{"id":"small-hotel","name":"فندق صغير","cat":"ضيافة","fn":"إقامة وخدمة ضيوف","status":"documented_core","spaces":[{"n":"غرف نزلاء","req":"required","why":"يدعم نشاط «إقامة» وهو جزء مباشر من وظيفة المشروع: إقامة وخدمة ضيوف."},{"n":"استقبال وبهو","req":"required","why":"يدعم نشاط «وصول ضيوف» وهو جزء مباشر من وظيفة المشروع: إقامة وخدمة ضيوف."},{"n":"مطعم/فطور","req":"required","why":"يدعم نشاط «طعام» وهو جزء مباشر من وظيفة المشروع: إقامة وخدمة ضيوف."},{"n":"خدمة غرف وغسيل","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: إقامة وخدمة ضيوف."},{"n":"مناطق كادر","req":"required","why":"يدعم نشاط «إدارة فندق» وهو جزء مباشر من وظيفة المشروع: إقامة وخدمة ضيوف."}],"excluded":["صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"hostel","name":"نزل/بيت شباب","cat":"ضيافة","fn":"إقامة اقتصادية مشتركة","status":"taxonomy_only","spaces":[{"n":"مهاجع نوم","req":"required","why":"يدعم نشاط «إقامة مشتركة» وهو جزء مباشر من وظيفة المشروع: إقامة اقتصادية مشتركة."},{"n":"غرف خاصة صغيرة","req":"required","why":"يدعم نشاط «خصوصية» وهو جزء مباشر من وظيفة المشروع: إقامة اقتصادية مشتركة."},{"n":"مطبخ مشترك","req":"required","why":"يدعم نشاط «طهي ذاتي» وهو جزء مباشر من وظيفة المشروع: إقامة اقتصادية مشتركة."},{"n":"صالة اجتماعية","req":"required","why":"يدعم نشاط «تعارف مسافرين» وهو جزء مباشر من وظيفة المشروع: إقامة اقتصادية مشتركة."},{"n":"خزائن وحمامات مشتركة","req":"required","why":"يدعم نشاط «خدمات» وهو جزء مباشر من وظيفة المشروع: إقامة اقتصادية مشتركة."}],"excluded":["صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"resort","name":"منتجع","cat":"ضيافة","fn":"إقامة وترفيه طبيعي","status":"taxonomy_only","spaces":[{"n":"وحدات إقامة","req":"required","why":"يدعم نشاط «سكن ضيوف» وهو جزء مباشر من وظيفة المشروع: إقامة وترفيه طبيعي."},{"n":"مطاعم","req":"required","why":"يدعم نشاط «طعام» وهو جزء مباشر من وظيفة المشروع: إقامة وترفيه طبيعي."},{"n":"مسبح وسبا","req":"required","why":"يدعم نشاط «ترفيه وعافية» وهو جزء مباشر من وظيفة المشروع: إقامة وترفيه طبيعي."},{"n":"أنشطة خارجية","req":"required","why":"يدعم نشاط «رياضة وطبيعة» وهو جزء مباشر من وظيفة المشروع: إقامة وترفيه طبيعي."},{"n":"خدمات تشغيل","req":"required","why":"يدعم نشاط «صيانة وضيافة» وهو جزء مباشر من وظيفة المشروع: إقامة وترفيه طبيعي."}],"excluded":["صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"eco-lodge","name":"نزل بيئي","cat":"ضيافة","fn":"سياحة طبيعية مستدامة","status":"idea_needs_documentation","spaces":[{"n":"أكواخ/وحدات خفيفة","req":"required","why":"يدعم نشاط «إقامة منخفضة الأثر» وهو جزء مباشر من وظيفة المشروع: سياحة طبيعية مستدامة."},{"n":"مركز زوار بيئي","req":"required","why":"يدعم نشاط «تفسير طبيعة» وهو جزء مباشر من وظيفة المشروع: سياحة طبيعية مستدامة."},{"n":"مطعم محلي","req":"required","why":"يدعم نشاط «طعام موسمي» وهو جزء مباشر من وظيفة المشروع: سياحة طبيعية مستدامة."},{"n":"مسارات ومراقبة","req":"required","why":"يدعم نشاط «تجربة طبيعية» وهو جزء مباشر من وظيفة المشروع: سياحة طبيعية مستدامة."},{"n":"أنظمة طاقة ومياه","req":"required","why":"يدعم نشاط «تشغيل مستدام» وهو جزء مباشر من وظيفة المشروع: سياحة طبيعية مستدامة."}],"excluded":["برج فندقي","صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"heritage-guesthouse","name":"بيت ضيافة تراثي","cat":"ضيافة","fn":"إقامة في مبنى تاريخي","status":"idea_needs_documentation","spaces":[{"n":"غرف ضيوف تراثية","req":"required","why":"يدعم نشاط «إقامة» وهو جزء مباشر من وظيفة المشروع: إقامة في مبنى تاريخي."},{"n":"فناء تاريخي","req":"required","why":"يدعم نشاط «تجمع» وهو جزء مباشر من وظيفة المشروع: إقامة في مبنى تاريخي."},{"n":"قاعة حكاية/معرض صغير","req":"required","why":"يدعم نشاط «تفسير تراث» وهو جزء مباشر من وظيفة المشروع: إقامة في مبنى تاريخي."},{"n":"مطبخ تقليدي","req":"required","why":"يدعم نشاط «طعام محلي» وهو جزء مباشر من وظيفة المشروع: إقامة في مبنى تاريخي."},{"n":"ورشة صيانة تراث","req":"required","why":"يدعم نشاط «حفظ مبنى» وهو جزء مباشر من وظيفة المشروع: إقامة في مبنى تاريخي."}],"excluded":["صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"conference-hotel","name":"فندق مؤتمرات","cat":"ضيافة","fn":"إقامة وفعاليات أعمال","status":"idea_needs_documentation","spaces":[{"n":"غرف نزلاء","req":"required","why":"يدعم نشاط «إقامة» وهو جزء مباشر من وظيفة المشروع: إقامة وفعاليات أعمال."},{"n":"قاعات مؤتمرات","req":"required","why":"يدعم نشاط «اجتماعات كبرى» وهو جزء مباشر من وظيفة المشروع: إقامة وفعاليات أعمال."},{"n":"غرف اجتماعات صغيرة","req":"required","why":"يدعم نشاط «ورش» وهو جزء مباشر من وظيفة المشروع: إقامة وفعاليات أعمال."},{"n":"منطقة معرض مصاحب","req":"required","why":"يدعم نشاط «عرض شركات» وهو جزء مباشر من وظيفة المشروع: إقامة وفعاليات أعمال."},{"n":"مطاعم واستراحات","req":"required","why":"يدعم نشاط «ضيافة مشاركين» وهو جزء مباشر من وظيفة المشروع: إقامة وفعاليات أعمال."}],"excluded":["صفوف مدرسية","ورشة صناعية ثقيلة"]},{"id":"sports-hall","name":"صالة رياضية مغلقة","cat":"رياضي","fn":"رياضات داخلية جماعية","status":"taxonomy_only","spaces":[{"n":"ملعب داخلي","req":"required","why":"يدعم نشاط «لعب» وهو جزء مباشر من وظيفة المشروع: رياضات داخلية جماعية."},{"n":"غرف تبديل ودش","req":"required","why":"يدعم نشاط «تجهيز لاعبين» وهو جزء مباشر من وظيفة المشروع: رياضات داخلية جماعية."},{"n":"مدرجات","req":"required","why":"يدعم نشاط «جمهور» وهو جزء مباشر من وظيفة المشروع: رياضات داخلية جماعية."},{"n":"مخزن معدات","req":"required","why":"يدعم نشاط «حفظ أدوات» وهو جزء مباشر من وظيفة المشروع: رياضات داخلية جماعية."},{"n":"غرفة إسعاف/علاج","req":"required","why":"يدعم نشاط «سلامة» وهو جزء مباشر من وظيفة المشروع: رياضات داخلية جماعية."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"swimming-pool","name":"مسبح","cat":"رياضي","fn":"سباحة وتدريب مائي","status":"taxonomy_only","spaces":[{"n":"حوض سباحة","req":"required","why":"يدعم نشاط «سباحة» وهو جزء مباشر من وظيفة المشروع: سباحة وتدريب مائي."},{"n":"منطقة تعليم أطفال","req":"required","why":"يدعم نشاط «تدريب آمن» وهو جزء مباشر من وظيفة المشروع: سباحة وتدريب مائي."},{"n":"غرف تبديل ودش","req":"required","why":"يدعم نشاط «تجهيز» وهو جزء مباشر من وظيفة المشروع: سباحة وتدريب مائي."},{"n":"مدرجات/مرافقة","req":"required","why":"يدعم نشاط «مشاهدة» وهو جزء مباشر من وظيفة المشروع: سباحة وتدريب مائي."},{"n":"غرفة معدات ومعالجة مياه","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: سباحة وتدريب مائي."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"gym","name":"نادٍ رياضي/لياقة","cat":"رياضي","fn":"تمرين بدني","status":"taxonomy_only","spaces":[{"n":"منطقة أجهزة قوة","req":"required","why":"يدعم نشاط «تمرين مقاومة» وهو جزء مباشر من وظيفة المشروع: تمرين بدني."},{"n":"منطقة كارديو","req":"required","why":"يدعم نشاط «تمرين هوائي» وهو جزء مباشر من وظيفة المشروع: تمرين بدني."},{"n":"استوديو حصص","req":"required","why":"يدعم نشاط «تمرين جماعي» وهو جزء مباشر من وظيفة المشروع: تمرين بدني."},{"n":"غرف تبديل","req":"required","why":"يدعم نشاط «خدمة أعضاء» وهو جزء مباشر من وظيفة المشروع: تمرين بدني."},{"n":"غرفة تقييم بدني","req":"required","why":"يدعم نشاط «قياس لياقة» وهو جزء مباشر من وظيفة المشروع: تمرين بدني."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"stadium","name":"ملعب/استاد","cat":"رياضي","fn":"مباريات جماهيرية","status":"taxonomy_only","spaces":[{"n":"أرضية لعب","req":"required","why":"يدعم نشاط «مباريات» وهو جزء مباشر من وظيفة المشروع: مباريات جماهيرية."},{"n":"مدرجات","req":"required","why":"يدعم نشاط «جمهور» وهو جزء مباشر من وظيفة المشروع: مباريات جماهيرية."},{"n":"غرف فرق وحكام","req":"required","why":"يدعم نشاط «تحضير» وهو جزء مباشر من وظيفة المشروع: مباريات جماهيرية."},{"n":"مناطق إعلام","req":"required","why":"يدعم نشاط «بث وصحافة» وهو جزء مباشر من وظيفة المشروع: مباريات جماهيرية."},{"n":"مداخل وخدمات جمهور","req":"required","why":"يدعم نشاط «سلامة وتشغيل» وهو جزء مباشر من وظيفة المشروع: مباريات جماهيرية."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"climbing-centre","name":"مركز تسلق","cat":"رياضي","fn":"تسلق داخلي وخارجي","status":"idea_needs_documentation","spaces":[{"n":"جدران تسلق","req":"required","why":"يدعم نشاط «تسلق» وهو جزء مباشر من وظيفة المشروع: تسلق داخلي وخارجي."},{"n":"منطقة بولدرينغ","req":"required","why":"يدعم نشاط «تسلق قصير» وهو جزء مباشر من وظيفة المشروع: تسلق داخلي وخارجي."},{"n":"تدريب أطفال","req":"required","why":"يدعم نشاط «تعليم آمن» وهو جزء مباشر من وظيفة المشروع: تسلق داخلي وخارجي."},{"n":"مخزن معدات سلامة","req":"required","why":"يدعم نشاط «حبال وأحذية» وهو جزء مباشر من وظيفة المشروع: تسلق داخلي وخارجي."},{"n":"مقهى واستراحة","req":"required","why":"يدعم نشاط «مجتمع متسلقين» وهو جزء مباشر من وظيفة المشروع: تسلق داخلي وخارجي."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"martial-arts-centre","name":"مركز فنون قتالية","cat":"رياضي","fn":"تدريب قتالي وانضباط","status":"idea_needs_documentation","spaces":[{"n":"صالة تدريب مبطنة","req":"required","why":"يدعم نشاط «تمرين» وهو جزء مباشر من وظيفة المشروع: تدريب قتالي وانضباط."},{"n":"غرف تبديل","req":"required","why":"يدعم نشاط «تجهيز» وهو جزء مباشر من وظيفة المشروع: تدريب قتالي وانضباط."},{"n":"قاعة منافسات صغيرة","req":"required","why":"يدعم نشاط «بطولات» وهو جزء مباشر من وظيفة المشروع: تدريب قتالي وانضباط."},{"n":"غرفة علاج/إصابات","req":"required","why":"يدعم نشاط «سلامة» وهو جزء مباشر من وظيفة المشروع: تدريب قتالي وانضباط."},{"n":"منطقة مشاهدة أهل","req":"required","why":"يدعم نشاط «مرافقة» وهو جزء مباشر من وظيفة المشروع: تدريب قتالي وانضباط."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"equestrian-centre","name":"مركز فروسية","cat":"رياضي","fn":"ركوب وتدريب خيل","status":"idea_needs_documentation","spaces":[{"n":"إسطبلات","req":"required","why":"يدعم نشاط «إيواء خيل» وهو جزء مباشر من وظيفة المشروع: ركوب وتدريب خيل."},{"n":"ساحة ركوب","req":"required","why":"يدعم نشاط «تدريب» وهو جزء مباشر من وظيفة المشروع: ركوب وتدريب خيل."},{"n":"مضمار خارجي","req":"required","why":"يدعم نشاط «تمرين» وهو جزء مباشر من وظيفة المشروع: ركوب وتدريب خيل."},{"n":"غرف سرج ومعدات","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: ركوب وتدريب خيل."},{"n":"عيادة بيطرية صغيرة","req":"required","why":"يدعم نشاط «رعاية خيل» وهو جزء مباشر من وظيفة المشروع: ركوب وتدريب خيل."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"youth-sports-park","name":"حديقة رياضات شبابية","cat":"رياضي","fn":"رياضات شارع وشباب","status":"idea_needs_documentation","spaces":[{"n":"ملاعب صغيرة","req":"required","why":"يدعم نشاط «كرة ورياضات جماعية» وهو جزء مباشر من وظيفة المشروع: رياضات شارع وشباب."},{"n":"سكيت بارك","req":"required","why":"يدعم نشاط «تزلج» وهو جزء مباشر من وظيفة المشروع: رياضات شارع وشباب."},{"n":"مسار جري/دراجات","req":"required","why":"يدعم نشاط «حركة» وهو جزء مباشر من وظيفة المشروع: رياضات شارع وشباب."},{"n":"مناطق جلوس وظل","req":"required","why":"يدعم نشاط «اجتماع شباب» وهو جزء مباشر من وظيفة المشروع: رياضات شارع وشباب."},{"n":"خدمات وتبديل","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: رياضات شارع وشباب."}],"excluded":["غرف عمليات","مكتبة أرشيف"]},{"id":"bus-station","name":"محطة حافلات","cat":"نقل","fn":"نقل عام بري","status":"taxonomy_only","spaces":[{"n":"أرصفة حافلات","req":"required","why":"يدعم نشاط «صعود ونزول» وهو جزء مباشر من وظيفة المشروع: نقل عام بري."},{"n":"قاعة انتظار وتذاكر","req":"required","why":"يدعم نشاط «ركاب» وهو جزء مباشر من وظيفة المشروع: نقل عام بري."},{"n":"مواقف حافلات","req":"required","why":"يدعم نشاط «تشغيل أسطول» وهو جزء مباشر من وظيفة المشروع: نقل عام بري."},{"n":"غرف سائقين","req":"required","why":"يدعم نشاط «راحة طواقم» وهو جزء مباشر من وظيفة المشروع: نقل عام بري."},{"n":"محلات وخدمات","req":"required","why":"يدعم نشاط «احتياجات مسافرين» وهو جزء مباشر من وظيفة المشروع: نقل عام بري."}],"excluded":["غرف نوم","قاعة دروس نظامية"]},{"id":"parking-building","name":"مبنى مواقف سيارات","cat":"نقل","fn":"إيقاف مركبات","status":"taxonomy_only","spaces":[{"n":"طوابق مواقف","req":"required","why":"يدعم نشاط «إيقاف» وهو جزء مباشر من وظيفة المشروع: إيقاف مركبات."},{"n":"منحدرات حركة","req":"required","why":"يدعم نشاط «تنقل مركبات» وهو جزء مباشر من وظيفة المشروع: إيقاف مركبات."},{"n":"مداخل دفع","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: إيقاف مركبات."},{"n":"شحن كهربائي","req":"required","why":"يدعم نشاط «مركبات كهربائية» وهو جزء مباشر من وظيفة المشروع: إيقاف مركبات."},{"n":"غرفة تحكم وأمن","req":"required","why":"يدعم نشاط «سلامة» وهو جزء مباشر من وظيفة المشروع: إيقاف مركبات."}],"excluded":["غرف نوم","قاعة دروس نظامية"]},{"id":"fuel-station","name":"محطة وقود وخدمات","cat":"نقل","fn":"وقود وخدمة طريق","status":"taxonomy_only","spaces":[{"n":"مظلة مضخات","req":"required","why":"يدعم نشاط «تعبئة وقود» وهو جزء مباشر من وظيفة المشروع: وقود وخدمة طريق."},{"n":"متجر صغير","req":"required","why":"يدعم نشاط «احتياجات سفر» وهو جزء مباشر من وظيفة المشروع: وقود وخدمة طريق."},{"n":"غسيل/صيانة خفيفة","req":"required","why":"يدعم نشاط «خدمة مركبة» وهو جزء مباشر من وظيفة المشروع: وقود وخدمة طريق."},{"n":"استراحة سائقين","req":"required","why":"يدعم نشاط «راحة» وهو جزء مباشر من وظيفة المشروع: وقود وخدمة طريق."},{"n":"مخزن وقود آمن","req":"required","why":"يدعم نشاط «سلامة» وهو جزء مباشر من وظيفة المشروع: وقود وخدمة طريق."}],"excluded":["غرف نوم","قاعة دروس نظامية"]},{"id":"rail-metro-station","name":"محطة قطار/مترو","cat":"نقل","fn":"نقل سككي حضري","status":"idea_needs_documentation","spaces":[{"n":"أرصفة قطارات","req":"required","why":"يدعم نشاط «صعود ونزول» وهو جزء مباشر من وظيفة المشروع: نقل سككي حضري."},{"n":"بهو تذاكر وبوابات","req":"required","why":"يدعم نشاط «عبور ركاب» وهو جزء مباشر من وظيفة المشروع: نقل سككي حضري."},{"n":"ممرات تحويل","req":"required","why":"يدعم نشاط «ربط خطوط» وهو جزء مباشر من وظيفة المشروع: نقل سككي حضري."},{"n":"محلات وخدمات","req":"required","why":"يدعم نشاط «مسافرون» وهو جزء مباشر من وظيفة المشروع: نقل سككي حضري."},{"n":"غرف تحكم وأمن","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: نقل سككي حضري."}],"excluded":["غرف نوم","قاعة دروس نظامية"]},{"id":"bicycle-hub","name":"مركز دراجات","cat":"نقل","fn":"تنقل نشط وصيانة","status":"idea_needs_documentation","spaces":[{"n":"مواقف دراجات آمنة","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: تنقل نشط وصيانة."},{"n":"ورشة إصلاح","req":"required","why":"يدعم نشاط «صيانة» وهو جزء مباشر من وظيفة المشروع: تنقل نشط وصيانة."},{"n":"غرف تبديل ودش","req":"required","why":"يدعم نشاط «ركاب يوميون» وهو جزء مباشر من وظيفة المشروع: تنقل نشط وصيانة."},{"n":"تأجير دراجات","req":"required","why":"يدعم نشاط «خدمة زوار» وهو جزء مباشر من وظيفة المشروع: تنقل نشط وصيانة."},{"n":"مقهى ونقطة معلومات","req":"required","why":"يدعم نشاط «مجتمع دراجات» وهو جزء مباشر من وظيفة المشروع: تنقل نشط وصيانة."}],"excluded":["غرف نوم","قاعة دروس نظامية","محطة وقود"]},{"id":"ferry-terminal","name":"محطة عبّارات/ميناء ركاب","cat":"نقل","fn":"نقل مائي","status":"idea_needs_documentation","spaces":[{"n":"أرصفة رسو","req":"required","why":"يدعم نشاط «صعود سفن» وهو جزء مباشر من وظيفة المشروع: نقل مائي."},{"n":"قاعة انتظار وتذاكر","req":"required","why":"يدعم نشاط «مسافرون» وهو جزء مباشر من وظيفة المشروع: نقل مائي."},{"n":"فحص أمني/جوازات","req":"required","why":"يدعم نشاط «عبور» وهو جزء مباشر من وظيفة المشروع: نقل مائي."},{"n":"منطقة أمتعة","req":"required","why":"يدعم نشاط «مناولة» وهو جزء مباشر من وظيفة المشروع: نقل مائي."},{"n":"خدمات طواقم","req":"required","why":"يدعم نشاط «تشغيل بحري» وهو جزء مباشر من وظيفة المشروع: نقل مائي."}],"excluded":["غرف نوم","قاعة دروس نظامية"]},{"id":"workshop","name":"ورشة/مشغل","cat":"صناعي/لوجستي","fn":"تصنيع وإصلاح صغير","status":"taxonomy_only","spaces":[{"n":"منطقة عمل","req":"required","why":"يدعم نشاط «تصنيع وإصلاح» وهو جزء مباشر من وظيفة المشروع: تصنيع وإصلاح صغير."},{"n":"مخزن مواد وأدوات","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: تصنيع وإصلاح صغير."},{"n":"استقبال عملاء","req":"required","why":"يدعم نشاط «طلبات» وهو جزء مباشر من وظيفة المشروع: تصنيع وإصلاح صغير."},{"n":"منطقة تشطيب","req":"required","why":"يدعم نشاط «جودة منتج» وهو جزء مباشر من وظيفة المشروع: تصنيع وإصلاح صغير."},{"n":"خدمات سلامة","req":"required","why":"يدعم نشاط «حماية عمال» وهو جزء مباشر من وظيفة المشروع: تصنيع وإصلاح صغير."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"factory","name":"مصنع","cat":"صناعي/لوجستي","fn":"إنتاج صناعي","status":"taxonomy_only","spaces":[{"n":"صالة إنتاج","req":"required","why":"يدعم نشاط «تصنيع» وهو جزء مباشر من وظيفة المشروع: إنتاج صناعي."},{"n":"مستودعات مواد ومنتجات","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: إنتاج صناعي."},{"n":"مختبر جودة","req":"required","why":"يدعم نشاط «فحص» وهو جزء مباشر من وظيفة المشروع: إنتاج صناعي."},{"n":"مكاتب وإدارة","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: إنتاج صناعي."},{"n":"خدمات عمال","req":"required","why":"يدعم نشاط «طعام وتبديل» وهو جزء مباشر من وظيفة المشروع: إنتاج صناعي."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"warehouse","name":"مستودع","cat":"صناعي/لوجستي","fn":"تخزين وتوزيع","status":"taxonomy_only","spaces":[{"n":"منطقة تخزين رفوف","req":"required","why":"يدعم نشاط «حفظ بضائع» وهو جزء مباشر من وظيفة المشروع: تخزين وتوزيع."},{"n":"أرصفة تحميل","req":"required","why":"يدعم نشاط «شحن واستلام» وهو جزء مباشر من وظيفة المشروع: تخزين وتوزيع."},{"n":"منطقة فرز وتغليف","req":"required","why":"يدعم نشاط «تجهيز طلبات» وهو جزء مباشر من وظيفة المشروع: تخزين وتوزيع."},{"n":"مكاتب لوجستية","req":"required","why":"يدعم نشاط «إدارة مخزون» وهو جزء مباشر من وظيفة المشروع: تخزين وتوزيع."},{"n":"غرف معدات وسلامة","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: تخزين وتوزيع."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"maker-factory","name":"مصنع صغير/مساحة صنّاع","cat":"صناعي/لوجستي","fn":"نماذج أولية وإنتاج محدود","status":"idea_needs_documentation","spaces":[{"n":"ورش تصنيع رقمي","req":"required","why":"يدعم نشاط «نماذج أولية» وهو جزء مباشر من وظيفة المشروع: نماذج أولية وإنتاج محدود."},{"n":"ورش نجارة/معادن","req":"required","why":"يدعم نشاط «إنتاج» وهو جزء مباشر من وظيفة المشروع: نماذج أولية وإنتاج محدود."},{"n":"مختبر إلكترونيات","req":"required","why":"يدعم نشاط «دوائر وتحكم» وهو جزء مباشر من وظيفة المشروع: نماذج أولية وإنتاج محدود."},{"n":"مساحة عرض منتجات","req":"required","why":"يدعم نشاط «تسويق» وهو جزء مباشر من وظيفة المشروع: نماذج أولية وإنتاج محدود."},{"n":"مخزن مواد مشترك","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: نماذج أولية وإنتاج محدود."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"recycling-plant","name":"منشأة فرز وإعادة تدوير","cat":"صناعي/لوجستي","fn":"معالجة نفايات قابلة للتدوير","status":"idea_needs_documentation","spaces":[{"n":"منطقة استلام وفرز","req":"required","why":"يدعم نشاط «فصل مواد» وهو جزء مباشر من وظيفة المشروع: معالجة نفايات قابلة للتدوير."},{"n":"خطوط معالجة","req":"required","why":"يدعم نشاط «تدوير» وهو جزء مباشر من وظيفة المشروع: معالجة نفايات قابلة للتدوير."},{"n":"مخازن مواد معاد تدويرها","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: معالجة نفايات قابلة للتدوير."},{"n":"مركز زوار تعليمي","req":"required","why":"يدعم نشاط «توعية» وهو جزء مباشر من وظيفة المشروع: معالجة نفايات قابلة للتدوير."},{"n":"خدمات سلامة عمال","req":"required","why":"يدعم نشاط «حماية» وهو جزء مباشر من وظيفة المشروع: معالجة نفايات قابلة للتدوير."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"food-production-unit","name":"وحدة إنتاج أغذية","cat":"صناعي/لوجستي","fn":"تصنيع غذائي آمن","status":"idea_needs_documentation","spaces":[{"n":"منطقة تحضير نظيفة","req":"required","why":"يدعم نشاط «إنتاج غذائي» وهو جزء مباشر من وظيفة المشروع: تصنيع غذائي آمن."},{"n":"غرف تبريد وتجميد","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: تصنيع غذائي آمن."},{"n":"مختبر سلامة غذاء","req":"required","why":"يدعم نشاط «فحص» وهو جزء مباشر من وظيفة المشروع: تصنيع غذائي آمن."},{"n":"تغليف وتوزيع","req":"required","why":"يدعم نشاط «شحن» وهو جزء مباشر من وظيفة المشروع: تصنيع غذائي آمن."},{"n":"تبديل وتعقيم عمال","req":"required","why":"يدعم نشاط «سلامة غذائية» وهو جزء مباشر من وظيفة المشروع: تصنيع غذائي آمن."}],"excluded":["غرف فندقية","قاعة عروض مسرحية"]},{"id":"youth-centre","name":"مركز شباب","cat":"مجتمعي/خدمي","fn":"أنشطة شبابية","status":"taxonomy_only","spaces":[{"n":"قاعة أنشطة","req":"required","why":"يدعم نشاط «فعاليات شبابية» وهو جزء مباشر من وظيفة المشروع: أنشطة شبابية."},{"n":"ورش مهارات","req":"required","why":"يدعم نشاط «تعلم عملي» وهو جزء مباشر من وظيفة المشروع: أنشطة شبابية."},{"n":"مساحة دراسة/حواسيب","req":"required","why":"يدعم نشاط «دعم دراسي» وهو جزء مباشر من وظيفة المشروع: أنشطة شبابية."},{"n":"ملعب صغير","req":"required","why":"يدعم نشاط «رياضة» وهو جزء مباشر من وظيفة المشروع: أنشطة شبابية."},{"n":"مقهى شبابي","req":"required","why":"يدعم نشاط «تواصل اجتماعي» وهو جزء مباشر من وظيفة المشروع: أنشطة شبابية."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"women-centre","name":"مركز نسائي/أسرة","cat":"مجتمعي/خدمي","fn":"دعم وتمكين نساء وأسر","status":"taxonomy_only","spaces":[{"n":"قاعات تدريب","req":"required","why":"يدعم نشاط «تمكين مهني» وهو جزء مباشر من وظيفة المشروع: دعم وتمكين نساء وأسر."},{"n":"غرف استشارة سرية","req":"required","why":"يدعم نشاط «دعم نفسي وقانوني» وهو جزء مباشر من وظيفة المشروع: دعم وتمكين نساء وأسر."},{"n":"حضانة مرافقة","req":"required","why":"يدعم نشاط «رعاية أطفال» وهو جزء مباشر من وظيفة المشروع: دعم وتمكين نساء وأسر."},{"n":"ورش إنتاج","req":"required","why":"يدعم نشاط «دخل أسر» وهو جزء مباشر من وظيفة المشروع: دعم وتمكين نساء وأسر."},{"n":"قاعة مجتمع","req":"required","why":"يدعم نشاط «لقاءات» وهو جزء مباشر من وظيفة المشروع: دعم وتمكين نساء وأسر."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"fire-station","name":"مركز إطفاء","cat":"مجتمعي/خدمي","fn":"استجابة طوارئ حريق","status":"taxonomy_only","spaces":[{"n":"مرآب مركبات إطفاء","req":"required","why":"يدعم نشاط «جاهزية انطلاق» وهو جزء مباشر من وظيفة المشروع: استجابة طوارئ حريق."},{"n":"غرف طواقم ونوم","req":"required","why":"يدعم نشاط «مناوبة» وهو جزء مباشر من وظيفة المشروع: استجابة طوارئ حريق."},{"n":"برج تدريب","req":"required","why":"يدعم نشاط «محاكاة» وهو جزء مباشر من وظيفة المشروع: استجابة طوارئ حريق."},{"n":"مخزن معدات","req":"required","why":"يدعم نشاط «حفظ تجهيزات» وهو جزء مباشر من وظيفة المشروع: استجابة طوارئ حريق."},{"n":"غرفة عمليات","req":"required","why":"يدعم نشاط «تنسيق طوارئ» وهو جزء مباشر من وظيفة المشروع: استجابة طوارئ حريق."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"police-station","name":"مركز شرطة","cat":"مجتمعي/خدمي","fn":"أمن وخدمة مواطنين","status":"taxonomy_only","spaces":[{"n":"استقبال جمهور","req":"required","why":"يدعم نشاط «بلاغات» وهو جزء مباشر من وظيفة المشروع: أمن وخدمة مواطنين."},{"n":"مكاتب تحقيق","req":"required","why":"يدعم نشاط «عمل أمني» وهو جزء مباشر من وظيفة المشروع: أمن وخدمة مواطنين."},{"n":"غرف مقابلة","req":"required","why":"يدعم نشاط «تحقيق بخصوصية» وهو جزء مباشر من وظيفة المشروع: أمن وخدمة مواطنين."},{"n":"منطقة احتجاز آمنة","req":"required","why":"يدعم نشاط «إجراءات قانونية» وهو جزء مباشر من وظيفة المشروع: أمن وخدمة مواطنين."},{"n":"مواقف دوريات","req":"required","why":"يدعم نشاط «جاهزية» وهو جزء مباشر من وظيفة المشروع: أمن وخدمة مواطنين."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"disability-centre","name":"مركز دعم ذوي الإعاقة","cat":"مجتمعي/خدمي","fn":"تأهيل ودمج","status":"idea_needs_documentation","spaces":[{"n":"قاعات تأهيل","req":"required","why":"يدعم نشاط «علاج وظيفي» وهو جزء مباشر من وظيفة المشروع: تأهيل ودمج."},{"n":"ورش مهارات حياتية","req":"required","why":"يدعم نشاط «استقلالية» وهو جزء مباشر من وظيفة المشروع: تأهيل ودمج."},{"n":"مكتبة وسائط ميسّرة","req":"required","why":"يدعم نشاط «معرفة» وهو جزء مباشر من وظيفة المشروع: تأهيل ودمج."},{"n":"حديقة حسية ميسّرة","req":"required","why":"يدعم نشاط «نشاط خارجي» وهو جزء مباشر من وظيفة المشروع: تأهيل ودمج."},{"n":"غرف دعم أسر","req":"required","why":"يدعم نشاط «إرشاد» وهو جزء مباشر من وظيفة المشروع: تأهيل ودمج."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"refugee-support-centre","name":"مركز دعم لاجئين ونازحين","cat":"مجتمعي/خدمي","fn":"خدمات إنسانية واندماج","status":"idea_needs_documentation","spaces":[{"n":"استقبال وتسجيل","req":"required","why":"يدعم نشاط «تقييم احتياج» وهو جزء مباشر من وظيفة المشروع: خدمات إنسانية واندماج."},{"n":"فصول لغة واندماج","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: خدمات إنسانية واندماج."},{"n":"غرف دعم نفسي وقانوني","req":"required","why":"يدعم نشاط «حماية» وهو جزء مباشر من وظيفة المشروع: خدمات إنسانية واندماج."},{"n":"توزيع مساعدات","req":"required","why":"يدعم نشاط «احتياجات أساسية» وهو جزء مباشر من وظيفة المشروع: خدمات إنسانية واندماج."},{"n":"مساحة أطفال آمنة","req":"required","why":"يدعم نشاط «لعب وحماية» وهو جزء مباشر من وظيفة المشروع: خدمات إنسانية واندماج."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"community-kitchen","name":"مطبخ مجتمعي","cat":"مجتمعي/خدمي","fn":"طعام جماعي وتدريب طهي","status":"idea_needs_documentation","spaces":[{"n":"مطبخ إنتاج","req":"required","why":"يدعم نشاط «طبخ جماعي» وهو جزء مباشر من وظيفة المشروع: طعام جماعي وتدريب طهي."},{"n":"قاعة طعام","req":"required","why":"يدعم نشاط «وجبات مجتمع» وهو جزء مباشر من وظيفة المشروع: طعام جماعي وتدريب طهي."},{"n":"مخزن وتبريد","req":"required","why":"يدعم نشاط «مواد غذائية» وهو جزء مباشر من وظيفة المشروع: طعام جماعي وتدريب طهي."},{"n":"ورش طهي وتغذية","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: طعام جماعي وتدريب طهي."},{"n":"حديقة أعشاب","req":"required","why":"يدعم نشاط «مكونات محلية» وهو جزء مباشر من وظيفة المشروع: طعام جماعي وتدريب طهي."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"disaster-relief-centre","name":"مركز إدارة كوارث وإغاثة","cat":"مجتمعي/خدمي","fn":"تنسيق استجابة طارئة","status":"idea_needs_documentation","spaces":[{"n":"غرفة عمليات","req":"required","why":"يدعم نشاط «تنسيق طوارئ» وهو جزء مباشر من وظيفة المشروع: تنسيق استجابة طارئة."},{"n":"مستودع إغاثة","req":"required","why":"يدعم نشاط «تخزين سريع» وهو جزء مباشر من وظيفة المشروع: تنسيق استجابة طارئة."},{"n":"قاعة تدريب متطوعين","req":"required","why":"يدعم نشاط «جاهزية» وهو جزء مباشر من وظيفة المشروع: تنسيق استجابة طارئة."},{"n":"نقطة طبية","req":"required","why":"يدعم نشاط «إسعاف أولي» وهو جزء مباشر من وظيفة المشروع: تنسيق استجابة طارئة."},{"n":"مرآب مركبات إغاثة","req":"required","why":"يدعم نشاط «انطلاق» وهو جزء مباشر من وظيفة المشروع: تنسيق استجابة طارئة."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"ai-centre","name":"مركز ذكاء اصطناعي","cat":"بحث وابتكار","fn":"بحث وتطوير ذكاء اصطناعي","status":"idea_needs_documentation","spaces":[{"n":"مختبرات أبحاث ذكاء اصطناعي","req":"required","why":"يدعم نشاط «تطوير نماذج» وهو جزء مباشر من وظيفة المشروع: بحث وتطوير ذكاء اصطناعي."},{"n":"مختبر بيانات","req":"required","why":"يدعم نشاط «معالجة بيانات» وهو جزء مباشر من وظيفة المشروع: بحث وتطوير ذكاء اصطناعي."},{"n":"غرفة خوادم/حوسبة","req":"required","why":"يدعم نشاط «تدريب نماذج» وهو جزء مباشر من وظيفة المشروع: بحث وتطوير ذكاء اصطناعي."},{"n":"قاعات تدريب","req":"required","why":"يدعم نشاط «تعليم تقني» وهو جزء مباشر من وظيفة المشروع: بحث وتطوير ذكاء اصطناعي."},{"n":"مساحات تعاون","req":"required","why":"يدعم نشاط «فرق بحث» وهو جزء مباشر من وظيفة المشروع: بحث وتطوير ذكاء اصطناعي."}],"excluded":["عيادات","غرف فندقية","محلات تجارية عامة"]},{"id":"ai-architecture-centre","name":"مركز ذكاء اصطناعي للعمارة","cat":"بحث وابتكار","fn":"ذكاء اصطناعي في التصميم المعماري","status":"idea_needs_documentation","spaces":[{"n":"مختبر تصميم توليدي","req":"required","why":"يدعم نشاط «توليد بدائل تصميم» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."},{"n":"نمذجة وتصنيع رقمي","req":"required","why":"يدعم نشاط «نماذج مادية» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."},{"n":"عرض مشاريع ونماذج","req":"required","why":"يدعم نشاط «تقديم نتائج» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."},{"n":"أرشيف بيانات معمارية","req":"required","why":"يدعم نشاط «تدريب وبحث» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."},{"n":"ورش BIM ومحاكاة","req":"required","why":"يدعم نشاط «تحليل أداء» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."},{"n":"قاعة نقد تصميم","req":"required","why":"يدعم نشاط «مراجعة جماعية» وهو جزء مباشر من وظيفة المشروع: ذكاء اصطناعي في التصميم المعماري."}],"excluded":["صفوف مدرسية عامة","عمليات جراحية","غرف فندقية","محلات تجارية عامة"]},{"id":"robotics-centre","name":"مركز روبوتات وأتمتة","cat":"بحث وابتكار","fn":"بحث وتدريب روبوتات","status":"idea_needs_documentation","spaces":[{"n":"مختبر روبوتات","req":"required","why":"يدعم نشاط «بناء واختبار» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب روبوتات."},{"n":"ساحة تجارب حركة","req":"required","why":"يدعم نشاط «اختبار آمن» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب روبوتات."},{"n":"ورش إلكترونيات وميكانيك","req":"required","why":"يدعم نشاط «تصنيع» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب روبوتات."},{"n":"فصول برمجة","req":"required","why":"يدعم نشاط «تحكم وذكاء» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب روبوتات."},{"n":"مخزن قطع وبطاريات","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب روبوتات."}],"excluded":["غرف فندقية","محلات تجارية عامة"]},{"id":"biotech-lab","name":"مختبر تقنية حيوية","cat":"بحث وابتكار","fn":"بحث بيولوجي تطبيقي","status":"idea_needs_documentation","spaces":[{"n":"مختبرات رطبة","req":"required","why":"يدعم نشاط «تجارب حيوية» وهو جزء مباشر من وظيفة المشروع: بحث بيولوجي تطبيقي."},{"n":"غرف زراعة أنسجة","req":"required","why":"يدعم نشاط «نمو عينات» وهو جزء مباشر من وظيفة المشروع: بحث بيولوجي تطبيقي."},{"n":"مخزن عينات مبرد","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: بحث بيولوجي تطبيقي."},{"n":"منطقة تعقيم ونفايات خطرة","req":"required","why":"يدعم نشاط «سلامة» وهو جزء مباشر من وظيفة المشروع: بحث بيولوجي تطبيقي."},{"n":"مكاتب باحثين","req":"required","why":"يدعم نشاط «تحليل وكتابة» وهو جزء مباشر من وظيفة المشروع: بحث بيولوجي تطبيقي."}],"excluded":["غرف فندقية","قاعة طعام داخل المختبر","محلات تجارية عامة"]},{"id":"climate-research-centre","name":"مركز أبحاث مناخ وبيئة مبنية","cat":"بحث وابتكار","fn":"بحث مناخي وعمراني","status":"idea_needs_documentation","spaces":[{"n":"مختبر محاكاة مناخ","req":"required","why":"يدعم نشاط «نمذجة بيئية» وهو جزء مباشر من وظيفة المشروع: بحث مناخي وعمراني."},{"n":"محطة رصد جوية","req":"required","why":"يدعم نشاط «قياس مناخ» وهو جزء مباشر من وظيفة المشروع: بحث مناخي وعمراني."},{"n":"مختبر مواد مستدامة","req":"required","why":"يدعم نشاط «اختبار خامات» وهو جزء مباشر من وظيفة المشروع: بحث مناخي وعمراني."},{"n":"قاعة ندوات","req":"required","why":"يدعم نشاط «نشر نتائج» وهو جزء مباشر من وظيفة المشروع: بحث مناخي وعمراني."},{"n":"حديقة تجارب","req":"required","why":"يدعم نشاط «اختبار نباتات وظل» وهو جزء مباشر من وظيفة المشروع: بحث مناخي وعمراني."}],"excluded":["غرف فندقية","محلات تجارية عامة"]},{"id":"materials-lab","name":"مختبر مواد بناء","cat":"بحث وابتكار","fn":"اختبار وتطوير خامات","status":"idea_needs_documentation","spaces":[{"n":"صالة اختبار إنشائي","req":"required","why":"يدعم نشاط «فحص عينات» وهو جزء مباشر من وظيفة المشروع: اختبار وتطوير خامات."},{"n":"مختبر كيمياء مواد","req":"required","why":"يدعم نشاط «تحليل» وهو جزء مباشر من وظيفة المشروع: اختبار وتطوير خامات."},{"n":"ورشة عينات ونماذج","req":"required","why":"يدعم نشاط «تحضير» وهو جزء مباشر من وظيفة المشروع: اختبار وتطوير خامات."},{"n":"مكتبة مواد","req":"required","why":"يدعم نشاط «مقارنة خامات» وهو جزء مباشر من وظيفة المشروع: اختبار وتطوير خامات."},{"n":"مخزن عينات","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: اختبار وتطوير خامات."}],"excluded":["غرف فندقية","محلات تجارية عامة"]},{"id":"astronomy-centre","name":"مركز فلك وفضاء","cat":"بحث وابتكار","fn":"تعليم وبحث فلكي","status":"idea_needs_documentation","spaces":[{"n":"قبة سماوية","req":"required","why":"يدعم نشاط «عرض فلكي» وهو جزء مباشر من وظيفة المشروع: تعليم وبحث فلكي."},{"n":"مرصد تلسكوب","req":"required","why":"يدعم نشاط «رصد» وهو جزء مباشر من وظيفة المشروع: تعليم وبحث فلكي."},{"n":"معرض فضاء","req":"required","why":"يدعم نشاط «تفسير علمي» وهو جزء مباشر من وظيفة المشروع: تعليم وبحث فلكي."},{"n":"فصول علوم","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: تعليم وبحث فلكي."},{"n":"سطح رصد ليلي","req":"required","why":"يدعم نشاط «مشاهدة سماء» وهو جزء مباشر من وظيفة المشروع: تعليم وبحث فلكي."}],"excluded":["غرف فندقية","محلات تجارية عامة"]},{"id":"data-centre-visitor","name":"مركز بيانات مع جناح زوار","cat":"بحث وابتكار","fn":"حوسبة سحابية وتوعية رقمية","status":"idea_needs_documentation","spaces":[{"n":"قاعات خوادم آمنة","req":"required","why":"يدعم نشاط «حوسبة» وهو جزء مباشر من وظيفة المشروع: حوسبة سحابية وتوعية رقمية."},{"n":"غرف طاقة وتبريد","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: حوسبة سحابية وتوعية رقمية."},{"n":"مركز تحكم","req":"required","why":"يدعم نشاط «مراقبة» وهو جزء مباشر من وظيفة المشروع: حوسبة سحابية وتوعية رقمية."},{"n":"معرض زوار منفصل","req":"required","why":"يدعم نشاط «شرح تقنية» وهو جزء مباشر من وظيفة المشروع: حوسبة سحابية وتوعية رقمية."},{"n":"مكاتب مهندسين","req":"required","why":"يدعم نشاط «صيانة وتشغيل» وهو جزء مباشر من وظيفة المشروع: حوسبة سحابية وتوعية رقمية."}],"excluded":["دخول جمهور لقاعات الخوادم","غرف فندقية","محلات تجارية عامة"]},{"id":"sustainability-centre","name":"مركز استدامة وبيئة","cat":"بيئة وطاقة ومياه","fn":"توعية وتطبيق مستدام","status":"idea_needs_documentation","spaces":[{"n":"معرض استدامة","req":"required","why":"يدعم نشاط «توعية» وهو جزء مباشر من وظيفة المشروع: توعية وتطبيق مستدام."},{"n":"ورش إعادة استخدام","req":"required","why":"يدعم نشاط «ممارسة» وهو جزء مباشر من وظيفة المشروع: توعية وتطبيق مستدام."},{"n":"حديقة تعليمية","req":"required","why":"يدعم نشاط «زراعة ومياه» وهو جزء مباشر من وظيفة المشروع: توعية وتطبيق مستدام."},{"n":"مختبر طاقة متجددة","req":"required","why":"يدعم نشاط «تجريب» وهو جزء مباشر من وظيفة المشروع: توعية وتطبيق مستدام."},{"n":"قاعة مجتمع","req":"required","why":"يدعم نشاط «مبادرات بيئية» وهو جزء مباشر من وظيفة المشروع: توعية وتطبيق مستدام."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"solar-energy-centre","name":"مركز طاقة شمسية","cat":"بيئة وطاقة ومياه","fn":"بحث وتدريب طاقة متجددة","status":"idea_needs_documentation","spaces":[{"n":"حقل ألواح تجريبي","req":"required","why":"يدعم نشاط «اختبار شمسي» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب طاقة متجددة."},{"n":"مختبر بطاريات وعواكس","req":"required","why":"يدعم نشاط «تخزين طاقة» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب طاقة متجددة."},{"n":"ورش تركيب وصيانة","req":"required","why":"يدعم نشاط «تدريب فني» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب طاقة متجددة."},{"n":"قاعة تدريب","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب طاقة متجددة."},{"n":"غرفة مراقبة أداء","req":"required","why":"يدعم نشاط «قياس إنتاج» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب طاقة متجددة."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"water-education-centre","name":"مركز مياه ومعالجة تعليمي","cat":"بيئة وطاقة ومياه","fn":"توعية وبحث مياه","status":"idea_needs_documentation","spaces":[{"n":"معرض دورة المياه","req":"required","why":"يدعم نشاط «تفسير» وهو جزء مباشر من وظيفة المشروع: توعية وبحث مياه."},{"n":"مختبر جودة مياه","req":"required","why":"يدعم نشاط «فحص عينات» وهو جزء مباشر من وظيفة المشروع: توعية وبحث مياه."},{"n":"أحواض معالجة نباتية","req":"required","why":"يدعم نشاط «تنقية تجريبية» وهو جزء مباشر من وظيفة المشروع: توعية وبحث مياه."},{"n":"قاعة تدريب","req":"required","why":"يدعم نشاط «إدارة مياه» وهو جزء مباشر من وظيفة المشروع: توعية وبحث مياه."},{"n":"حديقة مطرية","req":"required","why":"يدعم نشاط «حصاد مياه أمطار» وهو جزء مباشر من وظيفة المشروع: توعية وبحث مياه."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"wetland-visitor-centre","name":"مركز زوار أراضٍ رطبة","cat":"بيئة وطاقة ومياه","fn":"حماية طبيعة وسياحة بيئية","status":"idea_needs_documentation","spaces":[{"n":"مركز تفسير طبيعة","req":"required","why":"يدعم نشاط «تعريف بالنظام البيئي» وهو جزء مباشر من وظيفة المشروع: حماية طبيعة وسياحة بيئية."},{"n":"أبراج مراقبة طيور","req":"required","why":"يدعم نشاط «رصد» وهو جزء مباشر من وظيفة المشروع: حماية طبيعة وسياحة بيئية."},{"n":"مسارات خشبية","req":"required","why":"يدعم نشاط «زيارة منخفضة الأثر» وهو جزء مباشر من وظيفة المشروع: حماية طبيعة وسياحة بيئية."},{"n":"مختبر بيئي صغير","req":"required","why":"يدعم نشاط «مراقبة مياه وحياة برية» وهو جزء مباشر من وظيفة المشروع: حماية طبيعة وسياحة بيئية."},{"n":"قاعة تعليم","req":"required","why":"يدعم نشاط «برامج مدارس» وهو جزء مباشر من وظيفة المشروع: حماية طبيعة وسياحة بيئية."}],"excluded":["غرف عمليات","فندق كبير داخل المحمية","مركز تسوق"]},{"id":"waste-education-centre","name":"مركز نفايات واقتصاد دائري","cat":"بيئة وطاقة ومياه","fn":"فرز وتوعية وإعادة استخدام","status":"idea_needs_documentation","spaces":[{"n":"منطقة فرز تعليمية","req":"required","why":"يدعم نشاط «فصل نفايات» وهو جزء مباشر من وظيفة المشروع: فرز وتوعية وإعادة استخدام."},{"n":"ورش إصلاح وإعادة استخدام","req":"required","why":"يدعم نشاط «إطالة عمر منتجات» وهو جزء مباشر من وظيفة المشروع: فرز وتوعية وإعادة استخدام."},{"n":"متجر مواد معاد تدويرها","req":"required","why":"يدعم نشاط «بيع» وهو جزء مباشر من وظيفة المشروع: فرز وتوعية وإعادة استخدام."},{"n":"معرض اقتصاد دائري","req":"required","why":"يدعم نشاط «توعية» وهو جزء مباشر من وظيفة المشروع: فرز وتوعية وإعادة استخدام."},{"n":"مخزن مواد آمن","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: فرز وتوعية وإعادة استخدام."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"environmental-monitoring-station","name":"محطة رصد بيئي","cat":"بيئة وطاقة ومياه","fn":"قياس هواء ومياه ومناخ","status":"idea_needs_documentation","spaces":[{"n":"مختبر تحليل عينات","req":"required","why":"يدعم نشاط «فحص بيئي» وهو جزء مباشر من وظيفة المشروع: قياس هواء ومياه ومناخ."},{"n":"غرفة أجهزة رصد","req":"required","why":"يدعم نشاط «قياس مستمر» وهو جزء مباشر من وظيفة المشروع: قياس هواء ومياه ومناخ."},{"n":"سطح/برج قياس","req":"required","why":"يدعم نشاط «أجهزة جوية» وهو جزء مباشر من وظيفة المشروع: قياس هواء ومياه ومناخ."},{"n":"مكاتب باحثين","req":"required","why":"يدعم نشاط «تحليل بيانات» وهو جزء مباشر من وظيفة المشروع: قياس هواء ومياه ومناخ."},{"n":"مخزن معدات ميدانية","req":"required","why":"يدعم نشاط «مسح» وهو جزء مباشر من وظيفة المشروع: قياس هواء ومياه ومناخ."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"urban-greenhouse","name":"بيت زجاجي حضري تعليمي","cat":"بيئة وطاقة ومياه","fn":"زراعة حضرية وبحث نبات","status":"idea_needs_documentation","spaces":[{"n":"صالة زراعة زجاجية","req":"required","why":"يدعم نشاط «نمو نباتات» وهو جزء مباشر من وظيفة المشروع: زراعة حضرية وبحث نبات."},{"n":"مختبر بذور وشتلات","req":"required","why":"يدعم نشاط «إكثار» وهو جزء مباشر من وظيفة المشروع: زراعة حضرية وبحث نبات."},{"n":"منطقة ري وتسميد","req":"required","why":"يدعم نشاط «تشغيل زراعي» وهو جزء مباشر من وظيفة المشروع: زراعة حضرية وبحث نبات."},{"n":"ورش زراعة منزلية","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: زراعة حضرية وبحث نبات."},{"n":"مقهى/متجر منتجات","req":"required","why":"يدعم نشاط «بيع محلي» وهو جزء مباشر من وظيفة المشروع: زراعة حضرية وبحث نبات."}],"excluded":["غرف عمليات","مركز تسوق"]},{"id":"heritage-conservation-centre","name":"مركز حفظ وترميم تراث","cat":"تراث وإعادة تأهيل","fn":"توثيق وترميم آثار ومبانٍ","status":"idea_needs_documentation","spaces":[{"n":"ورشة ترميم","req":"required","why":"يدعم نشاط «معالجة قطع ومبانٍ» وهو جزء مباشر من وظيفة المشروع: توثيق وترميم آثار ومبانٍ."},{"n":"مختبر مواد أثرية","req":"required","why":"يدعم نشاط «تحليل» وهو جزء مباشر من وظيفة المشروع: توثيق وترميم آثار ومبانٍ."},{"n":"أرشيف توثيق رقمي","req":"required","why":"يدعم نشاط «مسح وتصوير» وهو جزء مباشر من وظيفة المشروع: توثيق وترميم آثار ومبانٍ."},{"n":"مخزن مقتنيات مضبوط","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: توثيق وترميم آثار ومبانٍ."},{"n":"معرض ترميم","req":"required","why":"يدعم نشاط «عرض عمليات» وهو جزء مباشر من وظيفة المشروع: توثيق وترميم آثار ومبانٍ."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"adaptive-reuse-hub","name":"مركز إعادة تأهيل مبنى تاريخي","cat":"تراث وإعادة تأهيل","fn":"إحياء مبنى قائم بوظائف جديدة","status":"idea_needs_documentation","spaces":[{"n":"قاعات فعاليات داخل النسيج التاريخي","req":"required","why":"يدعم نشاط «استخدام جديد» وهو جزء مباشر من وظيفة المشروع: إحياء مبنى قائم بوظائف جديدة."},{"n":"ورش إبداعية","req":"required","why":"يدعم نشاط «إنتاج معاصر» وهو جزء مباشر من وظيفة المشروع: إحياء مبنى قائم بوظائف جديدة."},{"n":"معرض ذاكرة المكان","req":"required","why":"يدعم نشاط «تفسير تاريخ» وهو جزء مباشر من وظيفة المشروع: إحياء مبنى قائم بوظائف جديدة."},{"n":"مقهى فناء","req":"required","why":"يدعم نشاط «حياة اجتماعية» وهو جزء مباشر من وظيفة المشروع: إحياء مبنى قائم بوظائف جديدة."},{"n":"مكاتب إدارة تراث","req":"required","why":"يدعم نشاط «تشغيل وحفظ» وهو جزء مباشر من وظيفة المشروع: إحياء مبنى قائم بوظائف جديدة."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"archaeology-centre","name":"مركز آثار وتنقيب","cat":"تراث وإعادة تأهيل","fn":"بحث وحفظ آثار","status":"idea_needs_documentation","spaces":[{"n":"مختبر فرز ودراسة لقًى","req":"required","why":"يدعم نشاط «تحليل آثار» وهو جزء مباشر من وظيفة المشروع: بحث وحفظ آثار."},{"n":"مخزن قطع أثرية","req":"required","why":"يدعم نشاط «حفظ» وهو جزء مباشر من وظيفة المشروع: بحث وحفظ آثار."},{"n":"قاعة محاضرات","req":"required","why":"يدعم نشاط «نتائج بحث» وهو جزء مباشر من وظيفة المشروع: بحث وحفظ آثار."},{"n":"معرض اكتشافات","req":"required","why":"يدعم نشاط «عرض عام» وهو جزء مباشر من وظيفة المشروع: بحث وحفظ آثار."},{"n":"مخزن معدات ميدانية","req":"required","why":"يدعم نشاط «تنقيب» وهو جزء مباشر من وظيفة المشروع: بحث وحفظ آثار."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"old-city-visitor-centre","name":"مركز زوار مدينة قديمة","cat":"تراث وإعادة تأهيل","fn":"إرشاد سياحي وتراثي","status":"idea_needs_documentation","spaces":[{"n":"بهو إرشاد وخرائط","req":"required","why":"يدعم نشاط «توجيه زوار» وهو جزء مباشر من وظيفة المشروع: إرشاد سياحي وتراثي."},{"n":"معرض تاريخ المدينة","req":"required","why":"يدعم نشاط «تفسير» وهو جزء مباشر من وظيفة المشروع: إرشاد سياحي وتراثي."},{"n":"قاعة جولات ومحاضرات","req":"required","why":"يدعم نشاط «برامج» وهو جزء مباشر من وظيفة المشروع: إرشاد سياحي وتراثي."},{"n":"متجر حرف محلية","req":"required","why":"يدعم نشاط «دعم حرفيين» وهو جزء مباشر من وظيفة المشروع: إرشاد سياحي وتراثي."},{"n":"نقطة خدمات سكان","req":"required","why":"يدعم نشاط «ربط مجتمع محلي» وهو جزء مباشر من وظيفة المشروع: إرشاد سياحي وتراثي."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"traditional-architecture-centre","name":"مركز عمارة تقليدية وبناء بالطين","cat":"تراث وإعادة تأهيل","fn":"بحث وتدريب بناء محلي","status":"idea_needs_documentation","spaces":[{"n":"ورشة بناء طيني/حجري","req":"required","why":"يدعم نشاط «تجريب تقنيات» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب بناء محلي."},{"n":"ساحة نماذج جدران وأقبية","req":"required","why":"يدعم نشاط «اختبار إنشائي» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب بناء محلي."},{"n":"أرشيف عمارة محلية","req":"required","why":"يدعم نشاط «توثيق» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب بناء محلي."},{"n":"فصول تدريب حرفيين","req":"required","why":"يدعم نشاط «نقل مهارة» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب بناء محلي."},{"n":"معرض مواد محلية","req":"required","why":"يدعم نشاط «عرض خامات» وهو جزء مباشر من وظيفة المشروع: بحث وتدريب بناء محلي."}],"excluded":["خط إنتاج ثقيل","غرف عمليات"]},{"id":"urban-agriculture-centre","name":"مركز زراعة حضرية","cat":"غذاء وزراعة وحرف","fn":"إنتاج غذاء داخل المدينة","status":"idea_needs_documentation","spaces":[{"n":"أحواض زراعة وأسطح خضراء","req":"required","why":"يدعم نشاط «إنتاج» وهو جزء مباشر من وظيفة المشروع: إنتاج غذاء داخل المدينة."},{"n":"بيت شتلات","req":"required","why":"يدعم نشاط «إكثار» وهو جزء مباشر من وظيفة المشروع: إنتاج غذاء داخل المدينة."},{"n":"مخزن بذور وأدوات","req":"required","why":"يدعم نشاط «تشغيل» وهو جزء مباشر من وظيفة المشروع: إنتاج غذاء داخل المدينة."},{"n":"ورش زراعة مجتمعية","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: إنتاج غذاء داخل المدينة."},{"n":"سوق منتجات محلية","req":"required","why":"يدعم نشاط «بيع» وهو جزء مباشر من وظيفة المشروع: إنتاج غذاء داخل المدينة."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]},{"id":"culinary-school","name":"مدرسة طهي","cat":"غذاء وزراعة وحرف","fn":"تعليم طبخ احترافي","status":"idea_needs_documentation","spaces":[{"n":"مطابخ تدريب","req":"required","why":"يدعم نشاط «ممارسة طهي» وهو جزء مباشر من وظيفة المشروع: تعليم طبخ احترافي."},{"n":"قاعة تذوق وعرض","req":"required","why":"يدعم نشاط «تقييم أطباق» وهو جزء مباشر من وظيفة المشروع: تعليم طبخ احترافي."},{"n":"مخازن وتبريد","req":"required","why":"يدعم نشاط «مواد غذائية» وهو جزء مباشر من وظيفة المشروع: تعليم طبخ احترافي."},{"n":"فصول تغذية وسلامة غذاء","req":"required","why":"يدعم نشاط «نظرية» وهو جزء مباشر من وظيفة المشروع: تعليم طبخ احترافي."},{"n":"مطعم تدريبي","req":"required","why":"يدعم نشاط «خدمة زبائن» وهو جزء مباشر من وظيفة المشروع: تعليم طبخ احترافي."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]},{"id":"farmers-market-hall","name":"قاعة سوق مزارعين","cat":"غذاء وزراعة وحرف","fn":"بيع منتجات زراعية محلية","status":"idea_needs_documentation","spaces":[{"n":"أكشاك مزارعين","req":"required","why":"يدعم نشاط «بيع مباشر» وهو جزء مباشر من وظيفة المشروع: بيع منتجات زراعية محلية."},{"n":"منطقة فرز وتبريد","req":"required","why":"يدعم نشاط «حفظ محصول» وهو جزء مباشر من وظيفة المشروع: بيع منتجات زراعية محلية."},{"n":"ساحة تذوق وفعاليات","req":"required","why":"يدعم نشاط «ترويج غذائي» وهو جزء مباشر من وظيفة المشروع: بيع منتجات زراعية محلية."},{"n":"مخزن صناديق","req":"required","why":"يدعم نشاط «لوجستيات» وهو جزء مباشر من وظيفة المشروع: بيع منتجات زراعية محلية."},{"n":"مكاتب تعاونية مزارعين","req":"required","why":"يدعم نشاط «تنظيم» وهو جزء مباشر من وظيفة المشروع: بيع منتجات زراعية محلية."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]},{"id":"craft-workshops-centre","name":"مركز ورش حرفية","cat":"غذاء وزراعة وحرف","fn":"حرف تقليدية ومعاصرة","status":"idea_needs_documentation","spaces":[{"n":"ورش خشب ومعدن ونسيج","req":"required","why":"يدعم نشاط «صناعة» وهو جزء مباشر من وظيفة المشروع: حرف تقليدية ومعاصرة."},{"n":"قاعة تدريب حرفي","req":"required","why":"يدعم نشاط «تعليم» وهو جزء مباشر من وظيفة المشروع: حرف تقليدية ومعاصرة."},{"n":"معرض وبيع منتجات","req":"required","why":"يدعم نشاط «تسويق» وهو جزء مباشر من وظيفة المشروع: حرف تقليدية ومعاصرة."},{"n":"مخزن مواد خام","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: حرف تقليدية ومعاصرة."},{"n":"فناء عمل خارجي","req":"required","why":"يدعم نشاط «أعمال كبيرة» وهو جزء مباشر من وظيفة المشروع: حرف تقليدية ومعاصرة."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]},{"id":"pottery-centre","name":"مركز خزف وفخار","cat":"غذاء وزراعة وحرف","fn":"صناعة وتعليم خزف","status":"idea_needs_documentation","spaces":[{"n":"ورشة تشكيل وعجلات","req":"required","why":"يدعم نشاط «صناعة خزف» وهو جزء مباشر من وظيفة المشروع: صناعة وتعليم خزف."},{"n":"غرفة أفران","req":"required","why":"يدعم نشاط «حرق آمن» وهو جزء مباشر من وظيفة المشروع: صناعة وتعليم خزف."},{"n":"منطقة تزجيج وتجفيف","req":"required","why":"يدعم نشاط «تشطيب» وهو جزء مباشر من وظيفة المشروع: صناعة وتعليم خزف."},{"n":"معرض خزف","req":"required","why":"يدعم نشاط «عرض وبيع» وهو جزء مباشر من وظيفة المشروع: صناعة وتعليم خزف."},{"n":"مخزن طين ومواد","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: صناعة وتعليم خزف."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]},{"id":"textile-fashion-centre","name":"مركز نسيج وأزياء محلية","cat":"غذاء وزراعة وحرف","fn":"تصميم وإنتاج ملابس","status":"idea_needs_documentation","spaces":[{"n":"ورشة قص وخياطة","req":"required","why":"يدعم نشاط «إنتاج» وهو جزء مباشر من وظيفة المشروع: تصميم وإنتاج ملابس."},{"n":"استوديو تصميم أزياء","req":"required","why":"يدعم نشاط «ابتكار» وهو جزء مباشر من وظيفة المشروع: تصميم وإنتاج ملابس."},{"n":"قاعة عرض أزياء صغيرة","req":"required","why":"يدعم نشاط «تقديم مجموعات» وهو جزء مباشر من وظيفة المشروع: تصميم وإنتاج ملابس."},{"n":"مخزن أقمشة","req":"required","why":"يدعم نشاط «تخزين» وهو جزء مباشر من وظيفة المشروع: تصميم وإنتاج ملابس."},{"n":"ورش تطريز تراثي","req":"required","why":"يدعم نشاط «حرفة محلية» وهو جزء مباشر من وظيفة المشروع: تصميم وإنتاج ملابس."}],"excluded":["غرف عمليات","مكاتب إدارية عامة"]}];
  let bdSuggestion = null;
  const bdNorm = s => String(s||'').toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
  function bdZoneFor(name){
    const n=bdNorm(name);
    if(/حديقه|فناء|ساحه|خارجي|ملعب|تراس|شرفه|موقف|مواقف/.test(n))return 'outdoor';
    if(/ادار|مكتب|موظف|كادر|مدرسين|طاقم/.test(n))return 'staff';
    if(/مخزن|تخزين|ارشيف|دعم|تحضير|صيانه/.test(n))return 'support';
    if(/حمام|دورات مياه|مطبخ|غسيل|خدم|تقني|نظافه/.test(n))return 'service';
    if(/مدخل|استقبال|ردهه|ممر|درج|مصعد|حركه|انتظار/.test(n))return 'transition';
    if(/عرض|معرض|قاعه|مسرح|سينما|نشاط/.test(n))return 'display';
    if(/صف|تعليم|مختبر|مكتبه|دراس|تدريب|ورشه|بحث/.test(n))return 'learning';
    if(/غرفه|نوم|خاص|عياده|كشف|علاج|سكن/.test(n))return 'private';
    return 'public';
  }
  function bdWeight(name,req){
    const n=bdNorm(name); let w=req==='required'?10:6;
    if(/قاعه|صاله|ملعب|ساحه|حديقه|معرض|مسرح|مسبح|صفوف|غرف|قاعات/.test(n))w*=2.2;
    if(/مكتبه|مختبر|مطعم|كافتيريا|ردهه|استقبال/.test(n))w*=1.6;
    if(/حمام|دورات|مخزن|ارشيف|غسيل|تقني/.test(n))w*=.45;
    return w;
  }
  function bdMatchIdea(query){
    const q=bdNorm(query); if(!q)return null;
    const words=q.split(/\s+/).filter(w=>w.length>2);
    let best=null,bestScore=-1;
    BD_IDEAS.forEach(idea=>{
      const hay=bdNorm(idea.name+' '+idea.fn+' '+idea.cat+' '+idea.spaces.map(s=>s.n).join(' '));
      let score=0;
      if(hay.includes(q))score+=50;
      words.forEach(w=>{if(hay.includes(w))score+=8;});
      if(bdNorm(idea.name)===q)score+=80;
      if(score>bestScore){bestScore=score;best=idea;}
    });
    return bestScore>0?best:null;
  }
  function bdEstimateUsers(idea,land,location){
    const urban=/دمشق|حلب|حمص|اللاذقيه|مدينه|حي|جامع/.test(bdNorm(location));
    const base=Math.max(10,Math.round(Math.sqrt(Math.max(land,10))*(urban?4:2.5)));
    return {low:Math.round(base*.6),expected:base,high:Math.round(base*1.6)};
  }
  const BD_PROGRAM_IDEA={residential:'single-family-house',commercial:'retail-shop',cultural:'community-cultural-centre',social:'youth-centre',mixed:'mixed-use-residential',administrative:'office-building',museum:'museum',exhibition:'exhibition-centre',education:'school',hotel:'small-hotel'};
  function bdGenerateSuggestion(){
    const query=$('bd-sug-query').value.trim();
    const fallback=BD_IDEAS.find(i=>i.id===BD_PROGRAM_IDEA[programSelect.value])||BD_IDEAS[0];
    // الاسم/التخصص اختياري: فارغاً يُعتمد نوع المشروع المختار، وقصيراً يُعامل كتخصص له.
    let idea=fallback;
    if(query){const m=query.split(/\s+/).length<=2?bdMatchIdea(query+' '+fallback.name):bdMatchIdea(query);
      // تخصص قصير لا يبدّل نوع المشروع المختار لفئة أخرى
      idea=(m&&(query.split(/\s+/).length>2||m.cat===fallback.cat))?m:fallback;}
    const result=$('bd-sug-result');
    const land=Math.max(10,Number($('bd-sug-land').value)||1000);
    const location=$('bd-sug-location').value.trim();
    const level=Number($('bd-sug-level').value)||1;
    let users=Number($('bd-sug-users').value)||0; let estimate=null;
    if(!users){estimate=bdEstimateUsers(idea,land,location);users=estimate.expected;$('bd-sug-users').value=users;$('bd-sug-users').dataset.bdAuto='1';}
    const target=Math.max(60,Math.round(land*.55*level));
    const weights=idea.spaces.map(s=>bdWeight(s.n,s.req));
    const sumW=weights.reduce((a,b)=>a+b,0)||1;
    let rawSpaces=idea.spaces.slice();
    [['مدخل واستقبال','transition'],['إدارة وتشغيل','staff'],['دورات مياه','service'],['حركة وانتقال','transition'],['مخزن ودعم','support']].forEach(([n,z])=>{if(!rawSpaces.some(s=>bdNorm(s.n).includes(bdNorm(n.split(' ')[0]))))rawSpaces.push({n,req:'required',why:'فراغ داعم أساسي لتشغيل المشروع وخدمة مستخدميه.'});});
    const w2=rawSpaces.map(s=>bdWeight(s.n,s.req));const sum2=w2.reduce((a,b)=>a+b,0)||1;
    const spaces=rawSpaces.map((s,i)=>({id:'sug_'+idea.id+'_'+i,name:s.n,area:Math.max(4,Math.round(target*w2[i]/sum2)),zone:bdZoneFor(s.n),selected:true,custom:true,why:s.why,req:s.req}));
    bdSuggestion={idea,query,land,location,users,estimate,target,spaces};
    const rows=spaces.map((s,i)=>`<tr><td><input type="checkbox" data-bd-sug-check="${i}" checked class="accent-blue-700"></td><td><strong>${esc(s.name)}</strong><br><small>${esc(s.why)}</small></td><td>${esc(ZONE_LABELS[s.zone]||s.zone)}</td><td><input class="bd-sug-area" data-bd-sug-area="${i}" type="number" min="1" max="10000" value="${s.area}"> م²</td></tr>`).join('');
    result.innerHTML=`<div class="p-3 rounded-xl bg-blue-50 border border-blue-100 mb-2"><strong>${esc(idea.name)}</strong> — ${esc(idea.fn)}<br>المكان: ${esc(location||'غير محدد')} • الأرض: ${land} م² • المستخدمون: ${users}${estimate?` (تقدير قابل للتعديل: ${estimate.low}–${estimate.high})`:''}<br>إجمالي مستهدف تقريبي: ${target} م² • حالة التوثيق: ${idea.status==='documented_core'?'موثق بعمق في المكتبة':'تقدير أولي موسوم، يحتاج توثيق مصدر'}${idea.excluded&&idea.excluded.length?`<br>مستبعد لعدم العلاقة: ${esc(idea.excluded.join('، '))}`:''}</div><div style="overflow:auto;max-height:420px"><table class="bd-sug-table"><thead><tr><th></th><th>الفراغ وسبب إدراجه</th><th>الفئة</th><th>المساحة</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    $('bd-sug-actions').classList.remove('hidden');
    const card=$('bd-sug-card'); if(card)card.classList.remove('hidden');
  }
  function bdReadSuggestion(){
    if(!bdSuggestion)return null;
    const spaces=bdSuggestion.spaces.map((s,i)=>{
      const check=document.querySelector(`[data-bd-sug-check="${i}"]`);
      const area=document.querySelector(`[data-bd-sug-area="${i}"]`);
      return {...s,selected:check?check.checked:true,area:Math.max(1,Math.min(10000,Number(area&&area.value)||s.area))};
    });
    return {...bdSuggestion,spaces};
  }
  function bdApplySuggestion(silent){
    const sug=bdReadSuggestion(); if(!sug)return;
    const selected=sug.spaces.filter(s=>s.selected);
    if(selected.length<2){if(!silent)alert('اختر فراغين على الأقل.');return;}
    choices=sug.spaces.map(s=>({...s}));
    const forDiagram=selected.slice(0,22);
    if(selected.length>22&&!silent)alert('الجدول كامل، لكن المخطط القديم يدعم 22 دائرة كحد أقصى؛ ستظهر أول 22 فراغاً مختاراً في المخطط.');
    rooms=forDiagram.map(s=>({...s}));
    selectedNodeIndex=-1;
    buildRelations(programSelect.value,rooms);
    calculatePositions(rooms,false);
    hasDiagram=true;
    renderChoices();renderRelationEditor();drawDiagram();updateSelectedNodeStyle();
  }
  function bdBoardSvg(){
    const sug=bdReadSuggestion(); if(!sug)return '';
    const rows=sug.spaces.filter(s=>s.selected);
    const total=rows.reduce((a,s)=>a+s.area,0);
    const h=150+rows.length*34+60;
    const body=rows.map((s,i)=>`<g font-family="Cairo,Tajawal,sans-serif" font-size="15" fill="#0f172a"><rect x="40" y="${140+i*34}" width="820" height="34" fill="${i%2?'#f8fbff':'#ffffff'}" stroke="#e2e8f0"/><text x="845" y="${162+i*34}" text-anchor="end" font-weight="800">${esc(s.name)}</text><text x="520" y="${162+i*34}" text-anchor="middle">${esc(ZONE_LABELS[s.zone]||s.zone)}</text><text x="300" y="${162+i*34}" text-anchor="middle" font-weight="900" fill="#1d4ed8">${s.area} م²</text><text x="150" y="${162+i*34}" text-anchor="middle">${Math.round(s.area/total*1000)/10}%</text></g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${h}" viewBox="0 0 900 ${h}"><rect width="900" height="${h}" fill="#ffffff"/><rect width="900" height="110" fill="#0f2964"/><text x="860" y="48" text-anchor="end" font-family="Cairo,Tajawal,sans-serif" font-size="26" font-weight="900" fill="#ffffff">البرنامج الوظيفي — ${esc(sug.idea.name)}</text><text x="860" y="82" text-anchor="end" font-family="Cairo,Tajawal,sans-serif" font-size="15" fill="#bfdbfe">${esc(sug.location||'')} • الأرض ${sug.land} م² • المستخدمون ${sug.users} • المجموع ${total} م²</text><g font-family="Cairo,Tajawal,sans-serif" font-size="14" font-weight="900" fill="#1e3a8a"><rect x="40" y="110" width="820" height="30" fill="#eff6ff" stroke="#dbeafe"/><text x="845" y="131" text-anchor="end">الفراغ</text><text x="520" y="131" text-anchor="middle">الفئة</text><text x="300" y="131" text-anchor="middle">المساحة</text><text x="150" y="131" text-anchor="middle">النسبة</text></g>${body}<text x="860" y="${h-22}" text-anchor="end" font-family="Cairo,Tajawal,sans-serif" font-size="12" fill="#64748b">Ask Hamido — مساحات أولية قابلة للمراجعة والتوثيق بالمصادر</text></svg>`;
  }
  function bdExportBoard(kind){
    const svg=bdBoardSvg(); if(!svg)return;
    if(kind==='svg'){downloadBlob(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),'functional-programme.svg');return;}
    if(kind==='csv'){
      const sug=bdReadSuggestion();const rows=sug.spaces.filter(s=>s.selected);
      const csv='\ufeffالفراغ,الفئة,المساحة م²,سبب الإدراج\n'+rows.map(s=>[s.name,ZONE_LABELS[s.zone]||s.zone,s.area,'"'+String(s.why).replace(/"/g,'""')+'"'].join(',')).join('\n');
      downloadBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}),'functional-programme.csv');return;
    }
    if(kind==='pdf'){
      const w=window.open('','_blank'); if(!w){alert('اسمح بالنوافذ المنبثقة لتصدير PDF.');return;}
      w.document.write('<html dir="rtl"><head><title>البرنامج الوظيفي</title></head><body style="margin:0">'+svg+'<script>window.onload=()=>window.print()<\/script></body></html>');w.document.close();return;
    }
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    const img=new Image();img.onload=()=>{const m=svg.match(/height="(\d+)"/);const h=m?Number(m[1]):800;const c=document.createElement('canvas');c.width=1800;c.height=h*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,1800,h*2);c.toBlob(b=>{if(b)downloadBlob(b,'functional-programme.png');URL.revokeObjectURL(url);},'image/png');};img.src=url;
  }
  const bdList=$('bd-sug-list'); if(bdList)bdList.innerHTML=BD_IDEAS.map(i=>`<option value="${esc(i.name)}">${esc(i.fn)}</option>`).join('');
  // كبسة واحدة: يحدد الطالب النوع والإعدادات ويكبس فيظهر البرنامج تحت المخطط،
  // وبعدها أي تعديل أثناء الكتابة يحدّث البرنامج مباشرة دون كبسة ثانية.
  let bdSugLive=false, bdSugTimer=null;
  $('bd-suggest-open').addEventListener('click',()=>{bdSugLive=true;bdGenerateSuggestion();bdApplySuggestion(true);});
  ['bd-sug-query','bd-sug-land','bd-sug-location','bd-sug-users','bd-sug-level','bd-program'].forEach(id=>{
    const el=$(id); if(!el)return;
    el.addEventListener('input',()=>{
      if(id==='bd-sug-users')el.dataset.bdAuto='';
      if(!bdSugLive)return;
      clearTimeout(bdSugTimer);
      bdSugTimer=setTimeout(()=>{
        const u=$('bd-sug-users');
        if(u&&u.dataset.bdAuto==='1'&&id!=='bd-sug-users')u.value='';
        bdGenerateSuggestion();bdApplySuggestion(true);
      },350);
    });
    el.addEventListener('change',()=>{if(bdSugLive&&id!=='bd-sug-users'){const u=$('bd-sug-users');if(u&&u.dataset.bdAuto==='1')u.value='';bdGenerateSuggestion();bdApplySuggestion(true);}});
  });
  $('bd-sug-result').addEventListener('change',()=>bdApplySuggestion(true));
  $('bd-sug-png').addEventListener('click',()=>bdExportBoard('png'));
  $('bd-sug-svg').addEventListener('click',()=>bdExportBoard('svg'));
  $('bd-sug-pdf').addEventListener('click',()=>bdExportBoard('pdf'));
  $('bd-sug-csv').addEventListener('click',()=>bdExportBoard('csv'));

  // حفظ تلقائي للمخطط كاملاً: الفراغات والعلاقات ومواقع الفقاعات.
  const AUTO_KEY='hamido_bubble_autosave_v1';
  function saveBubbleState(){
    try{
      const payload={schema:'hamedo-bubble-autosave-v1',program:programSelect.value,choices,rooms,nodes,relations:[...relations.entries()],hasDiagram,selectedNodeIndex,relA:$('bd-rel-a').value,relB:$('bd-rel-b').value,drafts:{name:$('bd-custom-name')?.value||'',area:$('bd-custom-area')?.value||'20',zone:$('bd-custom-zone')?.value||'public'}};
      localStorage.setItem(AUTO_KEY,JSON.stringify(payload));
    }catch(e){/* يبقى المخطط الحالي متاحاً في الذاكرة */}
  }
  function restoreBubbleState(){
    try{
      const raw=localStorage.getItem(AUTO_KEY);if(!raw)return false;
      const d=JSON.parse(raw);
      if(!d||!Array.isArray(d.choices)||!Array.isArray(d.nodes)||!Array.isArray(d.rooms))return false;
      if(!PROGRAMS[d.program])return false;
      programSelect.value=d.program;
      choices=d.choices;rooms=d.rooms;nodes=d.nodes;
      relations=new Map(Array.isArray(d.relations)?d.relations:[]);
      hasDiagram=!!d.hasDiagram;
      selectedNodeIndex=Number.isInteger(d.selectedNodeIndex)?d.selectedNodeIndex:-1;
      renderChoices();
      if(hasDiagram&&nodes.length){
        $('bd-empty').classList.add('hidden');$('bd-canvas-wrap').classList.remove('hidden');
        renderRelationEditor();
        if(d.relA)$('bd-rel-a').value=d.relA;
        if(d.relB)$('bd-rel-b').value=d.relB;
        updateRelationEditorState();drawDiagram();updateSelectedNodeStyle();
        ['bd-reflow','bd-export-png','bd-export-json'].forEach(id=>$(id).disabled=false);
      }else{
        hasDiagram=false;nodes=[];rooms=[];
        $('bd-empty').classList.add('hidden');$('bd-canvas-wrap').classList.remove('hidden');$('bd-rel-panel').classList.add('hidden');
      }
      if(d.drafts){if($('bd-custom-name'))$('bd-custom-name').value=d.drafts.name||'';if($('bd-custom-area'))$('bd-custom-area').value=d.drafts.area||'20';if($('bd-custom-zone'))$('bd-custom-zone').value=d.drafts.zone||'public';}
      return true;
    }catch(e){return false;}
  }
  let autoSaveTimer=0;
  function scheduleBubbleSave(){clearTimeout(autoSaveTimer);autoSaveTimer=setTimeout(saveBubbleState,400);}
  const saveRoot=$('view-bubble');
  ['input','change','click','pointerup','keyup'].forEach(type=>saveRoot.addEventListener(type,scheduleBubbleSave,true));
  window.addEventListener('pagehide',saveBubbleState);
  if(!restoreBubbleState())loadProgram('residential');
})();
