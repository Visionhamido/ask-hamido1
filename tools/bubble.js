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
    $('bd-empty').classList.remove('hidden');
    $('bd-canvas-wrap').classList.add('hidden');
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
    $('bd-node-count').textContent = `${selected.length} فراغات مختارة`;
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
    <rect x="0" y="0" width="${WIDTH}" height="${HEIGHT}" rx="18" fill="#f8fbff"/>
    <g opacity=".55">${Array.from({length:18},(_,i)=>`<line x1="${i*54}" y1="0" x2="${i*54}" y2="${HEIGHT}" stroke="#dbeafe" stroke-width="1"/>`).join('')}${Array.from({length:12},(_,i)=>`<line x1="0" y1="${i*54}" x2="${WIDTH}" y2="${i*54}" stroke="#dbeafe" stroke-width="1"/>`).join('')}</g>
    <g class="bd-metaball-layer" filter="url(#bd-metaball-filter)" opacity=".78" pointer-events="none">${gooMarkup}</g>
    <g>${nodeMarkup}</g>`;

    $('bd-empty').classList.add('hidden');
    $('bd-canvas-wrap').classList.remove('hidden');
    $('bd-reflow').disabled=false; $('bd-export-png').disabled=false; $('bd-export-json').disabled=false;
    $('bd-node-count').textContent=`${nodes.length} فراغات • انقر فقاعة ثم استخدم عجلة الماوس لتغيير مساحتها وحجمها معاً`;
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
      status.textContent=`${nodes.length} فراغات • المحددة: ${selected.name} • عجلة الماوس: تعديل المساحة`;
    } else {
      status.textContent=`${nodes.length} فراغات • حدّد فقاعة لتكرارها أو حذفها أو تعديل مساحتها`;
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
      $('bd-empty').classList.remove('hidden');
      $('bd-canvas-wrap').classList.add('hidden');
      ['bd-reflow','bd-export-png','bd-export-json'].forEach(id => $(id).disabled = true);
      $('bd-node-count').textContent = 'لا توجد فقاعات في المخطط. اختر فراغات ثم ولّد المخطط من جديد.';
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
    clone.setAttribute('width',WIDTH); clone.setAttribute('height',HEIGHT);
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
  $('bd-duplicate-selected').addEventListener('click',()=>{
    if(selectedNodeIndex>=0) duplicateBubble(selectedNodeIndex);
  });
  $('bd-delete-selected').addEventListener('click',()=>{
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
    $('bd-node-count').textContent = `لحذف ${node.name}: انقر بالزر الأيمن مرة ثانية خلال أقل من ثانية`;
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
        $('bd-empty').classList.remove('hidden');$('bd-canvas-wrap').classList.add('hidden');$('bd-rel-panel').classList.add('hidden');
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
