(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('view-calc');
  if (!root) return;

  /* ---------- أدوات عامة ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toast = (m, t) => { if (typeof showToast === 'function') showToast(m, t || 'info'); };
  const click = () => { try { soundEngine.playClick(); } catch (e) {} };
  // يقبل الأرقام العربية والفاصلة العشرية العربية/الإنجليزية
  function parseNum(v) {
    if (v == null) return NaN;
    let s = String(v).trim(); if (!s) return NaN;
    s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
         .replace(/[٫,،]/g, '.').replace(/\s/g, '');
    const n = parseFloat(s); return isFinite(n) ? n : NaN;
  }
  const val = (id, def) => { const el = $(id); const n = parseNum(el && el.value); return isNaN(n) ? (def == null ? 0 : def) : n; };
  const fmt = (n, d) => { if (!isFinite(n)) return '—'; d = d == null ? 2 : d; return Number(n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }); };
  function copyText(text, okMsg) {
    const done = () => toast(okMsg || 'تم النسخ', 'success');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fb());
    else fb();
    function fb() {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('تعذّر النسخ', 'error'); }
      ta.remove();
    }
  }

  /* ---------- مولّدات الواجهة ---------- */
  const fld = (id, label, v, unit, ph) =>
    '<label class="block"><span class="block text-[11px] font-extrabold text-slate-500 mb-1">' + label + '</span>' +
    '<div class="flex items-center rounded-xl border-2 border-slate-200 bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition">' +
    '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(v) + '"' + (ph ? ' placeholder="' + ph + '"' : '') +
    ' class="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-base font-bold text-slate-900 outline-none" />' +
    (unit ? '<span class="px-3 text-xs font-extrabold text-slate-400">' + unit + '</span>' : '') + '</div></label>';
  const sel = (id, label, opts, cur) =>
    '<label class="block"><span class="block text-[11px] font-extrabold text-slate-500 mb-1">' + label + '</span>' +
    '<select id="' + id + '" class="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500">' +
    opts.map(o => '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>';
  const chk = (id, label, on) =>
    '<label class="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' class="w-4 h-4 accent-blue-600" />' + label + '</label>';
  const res = (label, value, unit, hot) =>
    '<div class="cc-res"' + (hot ? ' style="background:#1d4ed8;border-color:#1e40af"' : '') + '><b' + (hot ? ' style="color:#fff"' : '') + '><span class="cc-num">' + value + '</span>' +
    (unit ? ' <small style="font-size:12px;font-weight:800;opacity:.75">' + unit + '</small>' : '') + '</b><span' + (hot ? ' style="color:#bfdbfe"' : '') + '>' + label + '</span></div>';
  const check = (ok, text) =>
    '<li class="flex items-start gap-2 ' + (ok === true ? 'cc-ok' : ok === false ? 'cc-bad' : 'cc-warn') + '"><i class="fa-solid ' +
    (ok === true ? 'fa-circle-check' : 'fa-triangle-exclamation') + ' mt-0.5"></i><span>' + text + '</span></li>';
  const note = t => '<p class="text-[11px] text-slate-500 leading-relaxed mt-3"><i class="fa-solid fa-circle-info ml-1"></i>' + t + '</p>';
  const copyBtn = id =>
    '<div class="flex flex-wrap gap-2 mt-4">' +
    '<button type="button" data-copyres="' + id + '" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-extrabold transition cursor-pointer"><i class="fa-regular fa-copy ml-1.5"></i> نسخ ملخص النتائج</button>' +
    '<button type="button" data-pdfres="' + id + '" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition cursor-pointer"><i class="fa-solid fa-file-pdf ml-1.5"></i> تصدير PDF</button>' +
    '</div>';
  const summaries = {};

  /* =====================================================================
     1) حاسبة الدرج
     ===================================================================== */
  function buildStairs() {
    $('cc-pane-stairs').innerHTML =
      '<div class="grid lg:grid-cols-[340px_1fr] gap-6"><div class="space-y-3.5">' +
      fld('st-h', 'ارتفاع الطابق (من وجه البلاطة إلى وجه البلاطة)', 300, 'سم') +
      fld('st-t', 'سماكة البلاطة العلوية مع التشطيب', 25, 'سم') +
      fld('st-rp', 'ارتفاع القائمة المفضّل', 17, 'سم') +
      fld('st-g', 'عرض النائمة (اتركه فارغاً للحساب التلقائي)', '', 'سم', 'تلقائي') +
      fld('st-w', 'عرض الشاحط الصافي', 120, 'سم') +
      sel('st-type', 'نوع الدرج', [['straight', 'مستقيم (شاحط واحد)'], ['u', 'شاحطان مع بسطة وسطية (U)']], 'straight') +
      '</div><div id="st-out"></div></div>';
  }
  function stairSVG(type, d) {
    const pts = [[0, 0]]; let x = 0, y = 0, landingFrom = -1, landingTo = -1;
    const flight = (cnt, y0) => { for (let k = 1; k <= cnt; k++) { y = y0 + k * d.R; pts.push([x, y]); if (k < cnt) { x += d.G; pts.push([x, y]); } } };
    if (type === 'straight') { flight(d.n, 0); }
    else {
      flight(d.n1, 0); landingFrom = x; x += d.W; landingTo = x; pts.push([x, y]);
      flight(d.n2, d.n1 * d.R);
    }
    const xEnd = x, xmin = -60, xmax = xEnd + 90, H = d.H;
    const s = Math.min(560 / (xmax - xmin), 230 / (H + 20));
    const X = v => 30 + (v - xmin) * s, Y = v => 20 + (H + 10) * s - v * s;
    const poly = pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
    const solid = poly + ' ' + X(xEnd).toFixed(1) + ',' + Y(0).toFixed(1);
    const width = 30 + (xmax - xmin) * s + 30, height = 20 + (H + 10) * s + 34;
    let svg = '<svg viewBox="0 0 ' + width.toFixed(0) + ' ' + height.toFixed(0) + '" class="w-full rounded-2xl bg-slate-50 border border-slate-200" style="direction:ltr" font-family="Cairo,sans-serif">';
    svg += '<line x1="' + X(xmin) + '" y1="' + Y(0) + '" x2="' + X(xmax) + '" y2="' + Y(0) + '" stroke="#94a3b8" stroke-width="2"/>';
    svg += '<polygon points="' + solid + '" fill="#dbeafe" stroke="none"/>';
    svg += '<polyline points="' + poly + '" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linejoin="round"/>';
    if (type === 'straight') {
      svg += '<rect x="' + X(xEnd) + '" y="' + Y(H) + '" width="' + (X(xmax) - X(xEnd)) + '" height="' + Math.max(3, d.t * s) + '" fill="#94a3b8"/>';
      if (d.openStart > 0) svg += '<rect x="' + X(xmin) + '" y="' + Y(H) + '" width="' + (X(d.openStart) - X(xmin)) + '" height="' + Math.max(3, d.t * s) + '" fill="#94a3b8"/>';
      svg += '<line x1="' + X(Math.max(d.openStart, 0)) + '" y1="' + (Y(H) - 8) + '" x2="' + X(xEnd) + '" y2="' + (Y(H) - 8) + '" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="4 3"/>';
      svg += '<text x="' + ((X(Math.max(d.openStart, 0)) + X(xEnd)) / 2) + '" y="' + (Y(H) - 12) + '" font-size="11" text-anchor="middle" fill="#e11d48" font-weight="700">opening ≥ ' + fmt(d.openLen, 0) + ' cm</text>';
    } else {
      svg += '<rect x="' + X(landingFrom) + '" y="' + (Y(d.n1 * d.R) - 3) + '" width="' + (X(landingTo) - X(landingFrom)) + '" height="3" fill="#f59e0b"/>';
      svg += '<text x="' + ((X(landingFrom) + X(landingTo)) / 2) + '" y="' + (Y(d.n1 * d.R) - 8) + '" font-size="11" text-anchor="middle" fill="#b45309" font-weight="700">landing</text>';
    }
    svg += '<text x="' + (X(xmin) + 4) + '" y="' + (Y(H / 2)) + '" font-size="12" fill="#334155" font-weight="800">H = ' + fmt(H, 0) + ' cm</text>';
    svg += '<text x="' + ((X(0) + X(xEnd)) / 2) + '" y="' + (Y(0) + 20) + '" font-size="12" text-anchor="middle" fill="#334155" font-weight="800">' + (type === 'straight' ? 'run' : 'run (unrolled)') + ' = ' + fmt(xEnd, 0) + ' cm</text>';
    return svg + '</svg>';
  }
  function calcStairs() {
    const out = $('st-out'); if (!out) return;
    const H = val('st-h', 0), t = val('st-t', 25), rp = val('st-rp', 17) || 17, W = val('st-w', 120);
    const gIn = parseNum($('st-g').value), type = $('st-type').value;
    if (H < 50) { out.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">أدخل ارتفاع الطابق لبدء الحساب.</p>'; return; }
    const n = Math.max(2, Math.round(H / rp)), R = H / n;
    const autoG = isNaN(gIn) || gIn <= 0;
    const G = autoG ? Math.min(32, Math.max(25, Math.round((63 - 2 * R) * 2) / 2)) : gIn;
    const blondel = 2 * R + G, angle = Math.atan(R / G) * 180 / Math.PI;
    const d = { H: H, t: t, R: R, G: G, W: W, n: n };
    const lines = [], checks = [];
    let cards = '', run, wellL, wellW, openLen = 0;

    if (type === 'straight') {
      run = (n - 1) * G;
      const clear = H - t - 200, kSafe = clear < 0 ? -1 : Math.floor(clear / R + 1e-9);
      openLen = kSafe < 0 ? run : Math.max(0, (n - 1 - kSafe) * G);
      openLen = Math.ceil(openLen / 5) * 5;
      d.openLen = openLen; d.openStart = (n - 1) * G - openLen;
      wellL = run; wellW = W;
      cards += res('عدد القوائم (الارتفاعات)', n, '', true) + res('عدد النائمات', n - 1, '') +
        res('ارتفاع القائمة', fmt(R, 1), 'سم') + res('عرض النائمة', fmt(G, 1), 'سم') +
        res('الطول الأفقي للدرج', fmt(run, 0), 'سم') + res('أقل طول لفتحة الدرج بالبلاطة العلوية', fmt(openLen, 0), 'سم');
      lines.push('درج مستقيم', 'عدد القوائم: ' + n, 'عدد النائمات: ' + (n - 1), 'ارتفاع القائمة: ' + fmt(R, 1) + ' سم', 'عرض النائمة: ' + fmt(G, 1) + ' سم', 'الطول الأفقي: ' + fmt(run, 0) + ' سم', 'أقل فتحة بالبلاطة العلوية: ' + fmt(openLen, 0) + ' سم');
      if (H - t < 200) checks.push(check(false, 'ارتفاع الطابق بعد خصم البلاطة أقل من 2.00 م، لا يتحقق ارتفاع الرأس.'));
      else checks.push(check(true, 'ارتفاع الرأس 2.00 م محقّق إذا كانت فتحة الدرج ≥ ' + fmt(openLen, 0) + ' سم.'));
    } else {
      const n1 = Math.ceil(n / 2), n2 = n - n1, t1 = n1 - 1, t2 = n2 - 1;
      d.n1 = n1; d.n2 = n2;
      run = Math.max(t1, t2) * G; wellL = run + W; wellW = 2 * W + 10;
      cards += res('عدد القوائم الكلي', n, '', true) + res('الشاحط الأول (قوائم / نائمات)', n1 + ' / ' + t1, '') +
        res('الشاحط الثاني (قوائم / نائمات)', n2 + ' / ' + t2, '') + res('ارتفاع القائمة', fmt(R, 1), 'سم') +
        res('عرض النائمة', fmt(G, 1), 'سم') + res('منسوب البسطة', fmt(n1 * R, 1), 'سم') +
        res('البسطة (عمق × عرض)', fmt(W, 0) + ' × ' + fmt(W, 0), 'سم');
      lines.push('درج U بشاحطين وبسطة', 'عدد القوائم: ' + n + ' (' + n1 + ' + ' + n2 + ')', 'ارتفاع القائمة: ' + fmt(R, 1) + ' سم', 'عرض النائمة: ' + fmt(G, 1) + ' سم', 'منسوب البسطة: ' + fmt(n1 * R, 1) + ' سم');
      checks.push(check(true, 'في درج U يقع الشاحطان جنباً إلى جنب، فتكون فتحة البلاطة هي كامل بيت الدرج.'));
    }
    cards += res('أبعاد بيت الدرج (طول × عرض)', fmt(wellL, 0) + ' × ' + fmt(wellW, 0), 'سم') +
      res('زاوية الميل', fmt(angle, 1), '°') + res('معادلة بلونديل 2R+G', fmt(blondel, 1), 'سم');
    lines.push('أبعاد بيت الدرج: ' + fmt(wellL, 0) + ' × ' + fmt(wellW, 0) + ' سم', 'بلونديل: ' + fmt(blondel, 1) + ' سم');

    checks.push(check(R >= 15 && R <= 17.5, 'ارتفاع القائمة ' + fmt(R, 1) + ' سم (المعتمد 15 – 17.5 سم).'));
    checks.push(check(G >= 27 && G <= 30, 'عرض النائمة ' + fmt(G, 1) + ' سم (المعتمد 27 – 30 سم).'));
    checks.push(check(blondel >= 60 && blondel <= 64, 'قاعدة بلونديل 2R + G = ' + fmt(blondel, 1) + ' سم (المعتمد 60 – 64 سم).'));
    checks.push(check(angle >= 25 && angle <= 40, 'زاوية الميل ' + fmt(angle, 1) + '° (المريح 25° – 40°).'));
    checks.push(check(W >= 110, 'عرض الشاحط ' + fmt(W, 0) + ' سم (الأدنى للسكني 110 – 120 سم).'));
    const spanM = run / 100;
    const th1 = run / 25, th2 = run / 20;

    out.innerHTML = stairSVG(type, d) +
      '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">' + cards + '</div>' +
      '<ul class="mt-4 space-y-1.5 text-xs font-bold">' + checks.join('') + '</ul>' +
      note('سماكة بلاطة الشاحط التقريبية ≈ ' + fmt(th1, 0) + ' – ' + fmt(th2, 0) + ' سم (الطول الأفقي ÷ 25 إلى ÷ 20)، وتُعتمد من المهندس الإنشائي. ارتفاع الدرابزين 90 – 100 سم. الحسابات للتصميم الأولي فقط.') +
      copyBtn('stairs');
    summaries.stairs = 'حاسبة الدرج — اسأل حاميدو\nارتفاع الطابق: ' + fmt(H, 0) + ' سم\n' + lines.join('\n');
  }

  /* =====================================================================
     2) حاسبة الكميات
     ===================================================================== */
  const BLOCKS = {
    b10: { name: 'بلوك 40×20×10', l: 40, h: 20, t: 10 }, b15: { name: 'بلوك 40×20×15', l: 40, h: 20, t: 15 },
    b20: { name: 'بلوك 40×20×20', l: 40, h: 20, t: 20 }, b25: { name: 'بلوك 40×20×25', l: 40, h: 20, t: 25 }
  };
  const OPEN_PRESETS = { door: ['باب', 0.9, 2.1], window: ['شباك', 1.2, 1.2], balcony: ['باب بلكون', 1.0, 2.2], other: ['فتحة أخرى', 1, 1] };
  let openings = [{ k: 'door', w: 0.9, h: 2.1, n: 1 }, { k: 'window', w: 1.2, h: 1.2, n: 1 }];
  const ELEMS = {
    slab: ['بلاطة', 5, 4, 0.2, 100], beam: ['جسر', 4, 0.25, 0.5, 140], column: ['عمود', 0.3, 0.3, 3, 180],
    footing: ['أساس منفرد', 1.5, 1.5, 0.5, 70], strip: ['أساس شريطي', 10, 0.6, 0.4, 60], raft: ['لبشة', 10, 8, 0.5, 90]
  };
  let qtab = 'block';

  function openingRows() {
    return openings.map((o, i) =>
      '<div class="grid grid-cols-2 sm:grid-cols-[1.3fr_1fr_1fr_.8fr_auto] gap-2 items-end p-2.5 rounded-xl bg-slate-50 border border-slate-200">' +
      '<label><span class="block text-[10px] font-extrabold text-slate-500 mb-1">النوع</span><select data-oi="' + i + '" data-of="k" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-bold">' +
      Object.keys(OPEN_PRESETS).map(k => '<option value="' + k + '"' + (k === o.k ? ' selected' : '') + '>' + OPEN_PRESETS[k][0] + '</option>').join('') + '</select></label>' +
      ['w', 'h', 'n'].map(f => '<label><span class="block text-[10px] font-extrabold text-slate-500 mb-1">' + (f === 'w' ? 'العرض (م)' : f === 'h' ? 'الارتفاع (م)' : 'العدد') +
        '</span><input type="text" inputmode="decimal" data-oi="' + i + '" data-of="' + f + '" value="' + o[f] + '" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-bold outline-none focus:border-blue-500" /></label>').join('') +
      '<button type="button" data-delopen="' + i + '" class="h-9 px-3 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white text-xs cursor-pointer" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></div>').join('');
  }
  function buildQty() {
    const tabs = [['block', 'البلوك (جدران)', 'fa-border-all'], ['conc', 'خرسانة وحديد', 'fa-industry'], ['tile', 'بلاط / سيراميك', 'fa-table-cells'], ['paint', 'دهان', 'fa-paint-roller']];
    $('cc-pane-qty').innerHTML =
      '<div class="flex flex-wrap gap-2 mb-6">' + tabs.map(t => '<button type="button" data-qtab="' + t[0] + '" class="px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer"><i class="fa-solid ' + t[2] + ' ml-1.5"></i>' + t[1] + '</button>').join('') + '</div>' +

      /* --- البلوك --- */
      '<div id="qp-block"><div class="grid lg:grid-cols-[400px_1fr] gap-6"><div class="space-y-3.5">' +
      '<p class="font-black text-slate-800 text-sm"><i class="fa-solid fa-vector-square text-blue-600 ml-1.5"></i> أبعاد الفراغ</p>' +
      '<div class="grid grid-cols-2 gap-3">' + fld('bk-l', 'طول الفراغ', 4, 'م') + fld('bk-w', 'عرض الفراغ', 3, 'م') + '</div>' +
      fld('bk-a', 'مساحة الفراغ (تُحسب تلقائياً، أو أدخلها ويُحسب البعد الآخر)', 12, 'م²') +
      '<div class="grid grid-cols-2 gap-3">' + fld('bk-h', 'ارتفاع الجدار', 3, 'م') + fld('bk-beam', 'ارتفاع الجسر العلوي المخصوم', 0, 'م') + '</div>' +
      '<p class="font-black text-slate-800 text-sm pt-1">الجدران المطلوب بناؤها</p>' +
      '<div class="grid grid-cols-2 gap-2">' + chk('bk-c1', 'جدار الطول ١', true) + chk('bk-c2', 'جدار الطول ٢', true) + chk('bk-c3', 'جدار العرض ١', true) + chk('bk-c4', 'جدار العرض ٢', true) + '</div>' +
      sel('bk-type', 'نوع البلوك', Object.keys(BLOCKS).map(k => [k, BLOCKS[k].name + ' سم']).concat([['custom', 'مقاس مخصص']]), 'b20') +
      '<div id="bk-custom" class="hidden grid grid-cols-3 gap-2">' + fld('bk-cl', 'الطول', 40, 'سم') + fld('bk-ch', 'الارتفاع', 20, 'سم') + fld('bk-ct', 'السماكة', 20, 'سم') + '</div>' +
      '<div class="grid grid-cols-2 gap-3">' + fld('bk-joint', 'سماكة الفاصل (المونة)', 1, 'سم') + fld('bk-waste', 'نسبة الهدر', 5, '%') + '</div>' +
      '<div class="flex items-center justify-between pt-1"><p class="font-black text-slate-800 text-sm"><i class="fa-solid fa-door-open text-blue-600 ml-1.5"></i> الفتحات (أبواب ونوافذ)</p>' +
      '<button type="button" data-addopen="1" class="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-plus ml-1"></i> إضافة فتحة</button></div>' +
      '<div id="bk-open" class="space-y-2">' + openingRows() + '</div>' +
      '</div><div id="bk-out"></div></div></div>' +

      /* --- الخرسانة --- */
      '<div id="qp-conc" class="hidden"><div class="grid lg:grid-cols-[360px_1fr] gap-6"><div class="space-y-3.5">' +
      sel('cn-type', 'العنصر الإنشائي', Object.keys(ELEMS).map(k => [k, ELEMS[k][0]]), 'slab') +
      fld('cn-a', 'الطول', 5, 'م') + fld('cn-b', 'العرض', 4, 'م') + fld('cn-c', 'السماكة / الارتفاع', 0.2, 'م') + fld('cn-n', 'العدد', 1, '') +
      fld('cn-steel', 'نسبة التسليح التقديرية', 100, 'كغ/م³') + fld('cn-cem', 'كمية الإسمنت للمتر المكعب', 350, 'كغ') + fld('cn-waste', 'نسبة الهدر', 5, '%') +
      '</div><div id="cn-out"></div></div></div>' +

      /* --- البلاط --- */
      '<div id="qp-tile" class="hidden"><div class="grid lg:grid-cols-[360px_1fr] gap-6"><div class="space-y-3.5">' +
      '<div class="grid grid-cols-2 gap-3">' + fld('tl-l', 'طول الأرضية', 5, 'م') + fld('tl-w', 'عرض الأرضية', 4, 'م') + '</div>' +
      '<div class="grid grid-cols-2 gap-3">' + fld('tl-a', 'طول البلاطة', 60, 'سم') + fld('tl-b', 'عرض البلاطة', 60, 'سم') + '</div>' +
      fld('tl-sub', 'مساحة مخصومة (أعمدة، مناور…)', 0, 'م²') + fld('tl-waste', 'نسبة الهدر والقص', 10, '%') + fld('tl-box', 'عدد البلاطات بالصندوق (اختياري)', '', '', 'اختياري') +
      '</div><div id="tl-out"></div></div></div>' +

      /* --- الدهان --- */
      '<div id="qp-paint" class="hidden"><div class="grid lg:grid-cols-[360px_1fr] gap-6"><div class="space-y-3.5">' +
      '<div class="grid grid-cols-2 gap-3">' + fld('pt-l', 'طول الغرفة', 4, 'م') + fld('pt-w', 'عرض الغرفة', 3, 'م') + '</div>' +
      fld('pt-h', 'ارتفاع الغرفة', 3, 'م') + fld('pt-open', 'مساحة الفتحات المخصومة', 4, 'م²') +
      chk('pt-ceil', 'احسب السقف أيضاً', true) +
      '<div class="grid grid-cols-2 gap-3">' + fld('pt-coats', 'عدد الأوجه', 2, '') + fld('pt-cov', 'تغطية اللتر الواحد', 10, 'م²') + '</div>' +
      '</div><div id="pt-out"></div></div></div>';
    syncQtab();
    toggleCustom();
  }
  function syncQtab() {
    ['block', 'conc', 'tile', 'paint'].forEach(k => { const p = $('qp-' + k); if (p) p.classList.toggle('hidden', k !== qtab); });
    root.querySelectorAll('[data-qtab]').forEach(b => {
      const on = b.dataset.qtab === qtab;
      b.className = 'px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer ' + (on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400');
    });
  }
  function toggleCustom() { const c = $('bk-custom'); if (c) c.classList.toggle('hidden', $('bk-type').value !== 'custom'); }

  function calcBlocks() {
    const out = $('bk-out'); if (!out) return;
    const L = val('bk-l'), Wd = val('bk-w'), Hh = val('bk-h'), beam = val('bk-beam'), Hn = Math.max(0, Hh - beam);
    const joint = val('bk-joint', 1) / 100, waste = val('bk-waste', 0);
    let bl, bh, bt;
    if ($('bk-type').value === 'custom') { bl = val('bk-cl', 40) / 100; bh = val('bk-ch', 20) / 100; bt = val('bk-ct', 20) / 100; }
    else { const b = BLOCKS[$('bk-type').value]; bl = b.l / 100; bh = b.h / 100; bt = b.t / 100; }
    const perim = ($('bk-c1').checked ? L : 0) + ($('bk-c2').checked ? L : 0) + ($('bk-c3').checked ? Wd : 0) + ($('bk-c4').checked ? Wd : 0);
    const gross = perim * Hn;
    let openArea = 0; openings.forEach(o => { openArea += (parseNum(o.w) || 0) * (parseNum(o.h) || 0) * (parseNum(o.n) || 0); });
    const net = Math.max(0, gross - openArea);
    const face = (bl + joint) * (bh + joint);
    if (!(face > 0) || !(Hn > 0) || !(perim > 0)) {
      out.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">أدخل أبعاد الفراغ وارتفاعه، واختر جداراً واحداً على الأقل.</p>'; return;
    }
    const perM2 = 1 / face, raw = net * perM2, total = Math.ceil(raw * (1 + waste / 100));
    const mortar = Math.max(0, net * bt - raw * bl * bh * bt);
    const warns = [];
    if (openArea > gross) warns.push(check(false, 'مساحة الفتحات أكبر من مساحة الجدران المحسوبة، راجع أبعاد الفتحات أو الجدران المختارة.'));
    if (beam >= Hh && Hh > 0) warns.push(check(false, 'ارتفاع الجسر المخصوم يساوي ارتفاع الجدار أو يزيد عنه.'));
    out.innerHTML =
      '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">' +
      res('عدد البلوك مع الهدر', fmt(total, 0), 'قطعة', true) + res('عدد البلوك بدون هدر', fmt(Math.ceil(raw), 0), 'قطعة') + res('بلوك لكل م²', fmt(perM2, 2), 'قطعة') +
      res('مساحة أرضية الفراغ', fmt(L * Wd, 2), 'م²') + res('طول الجدران المبنية', fmt(perim, 2), 'م') + res('ارتفاع الجدار الصافي', fmt(Hn, 2), 'م') +
      res('مساحة الجدران الإجمالية', fmt(gross, 2), 'م²') + res('مساحة الفتحات المخصومة', fmt(openArea, 2), 'م²') + res('صافي مساحة البناء', fmt(net, 2), 'م²') +
      res('حجم المونة التقريبي', fmt(mortar, 3), 'م³') +
      '</div>' + (warns.length ? '<ul class="mt-4 space-y-1.5 text-xs font-bold">' + warns.join('') + '</ul>' : '') +
      '<div class="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 leading-7 font-bold">' +
      '<p class="font-black text-slate-800 mb-1"><i class="fa-solid fa-list-ol text-blue-600 ml-1.5"></i> كيف حُسبت؟</p>' +
      '<p>١) طول الجدران = <span class="cc-num">' + fmt(perim, 2) + '</span> م &nbsp;←&nbsp; مساحة الجدران = الطول × الارتفاع = <span class="cc-num">' + fmt(perim, 2) + ' × ' + fmt(Hn, 2) + ' = ' + fmt(gross, 2) + '</span> م²</p>' +
      '<p>٢) صافي المساحة = المساحة − الفتحات = <span class="cc-num">' + fmt(gross, 2) + ' − ' + fmt(openArea, 2) + ' = ' + fmt(net, 2) + '</span> م²</p>' +
      '<p>٣) مساحة وجه البلوكة مع الفاصل = <span class="cc-num">(' + fmt(bl * 100, 1) + ' + ' + fmt(joint * 100, 1) + ') × (' + fmt(bh * 100, 1) + ' + ' + fmt(joint * 100, 1) + ') = ' + fmt(face * 10000, 1) + '</span> سم²</p>' +
      '<p>٤) عدد البلوك = صافي المساحة ÷ مساحة الوجه = <span class="cc-num">' + fmt(net, 2) + ' ÷ ' + fmt(face, 4) + ' = ' + fmt(raw, 1) + '</span> ← مع هدر ' + fmt(waste, 1) + '% = <span class="cc-num">' + fmt(total, 0) + '</span></p></div>' +
      note('الأبعاد المدخلة تُعامل كأبعاد داخلية للفراغ ولا يُخصم تداخل زوايا الجدران. الفتحات تُخصم كلها من الجدران المحدّدة. للجدران الخارجية أو غير المستطيلة أدخل أبعاداً مكافئة.') +
      copyBtn('block');
    summaries.block = 'حساب البلوك — اسأل حاميدو\nالفراغ: ' + fmt(L, 2) + ' × ' + fmt(Wd, 2) + ' م، الارتفاع الصافي: ' + fmt(Hn, 2) + ' م\nنوع البلوك: ' + fmt(bl * 100, 0) + '×' + fmt(bh * 100, 0) + '×' + fmt(bt * 100, 0) + ' سم\nمساحة الجدران: ' + fmt(gross, 2) + ' م²، الفتحات: ' + fmt(openArea, 2) + ' م²، الصافي: ' + fmt(net, 2) + ' م²\nعدد البلوك بدون هدر: ' + fmt(Math.ceil(raw), 0) + '\nعدد البلوك مع هدر ' + fmt(waste, 1) + '%: ' + fmt(total, 0);
  }
  function calcConcrete() {
    const out = $('cn-out'); if (!out) return;
    const a = val('cn-a'), b = val('cn-b'), c = val('cn-c'), n = val('cn-n', 1), steelR = val('cn-steel'), cem = val('cn-cem'), w = val('cn-waste');
    const vol = a * b * c * n;
    if (!(vol > 0)) { out.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">أدخل أبعاد العنصر.</p>'; return; }
    const vw = vol * (1 + w / 100), steel = vol * steelR, cement = vw * cem;
    out.innerHTML = '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">' +
      res('حجم الخرسانة مع الهدر', fmt(vw, 2), 'م³', true) + res('حجم الخرسانة الصافي', fmt(vol, 2), 'م³') + res('وزن حديد التسليح', fmt(steel, 0), 'كغ') +
      res('حديد التسليح', fmt(steel / 1000, 2), 'طن') + res('الإسمنت', fmt(cement, 0), 'كغ') + res('أكياس إسمنت (50 كغ)', fmt(Math.ceil(cement / 50), 0), 'كيس') +
      res('رمل تقديري', fmt(vw * 0.45, 2), 'م³') + res('حصى / بحص تقديري', fmt(vw * 0.85, 2), 'م³') + '</div>' +
      note('نسب التسليح والمواد تقديرية (بلاطة ≈ 100، جسر ≈ 140، عمود ≈ 180 كغ/م³) وتختلف حسب التصميم الإنشائي؛ اعتمد جدول التسليح الفعلي عند التنفيذ.') + copyBtn('conc');
    summaries.conc = 'حساب خرسانة — اسأل حاميدو\n' + ELEMS[$('cn-type').value][0] + ': ' + fmt(a, 2) + ' × ' + fmt(b, 2) + ' × ' + fmt(c, 2) + ' م × ' + fmt(n, 0) + '\nالخرسانة مع هدر: ' + fmt(vw, 2) + ' م³\nحديد التسليح: ' + fmt(steel, 0) + ' كغ\nالإسمنت: ' + fmt(cement, 0) + ' كغ (' + fmt(Math.ceil(cement / 50), 0) + ' كيس)';
  }
  function calcTiles() {
    const out = $('tl-out'); if (!out) return;
    const L = val('tl-l'), W = val('tl-w'), a = val('tl-a') / 100, b = val('tl-b') / 100, sub = val('tl-sub'), w = val('tl-waste'), box = val('tl-box');
    const area = Math.max(0, L * W - sub);
    if (!(area > 0) || !(a > 0) || !(b > 0)) { out.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">أدخل أبعاد الأرضية والبلاطة.</p>'; return; }
    const count = Math.ceil(area / (a * b) * (1 + w / 100));
    out.innerHTML = '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">' +
      res('عدد البلاطات مع الهدر', fmt(count, 0), 'بلاطة', true) + res('مساحة التبليط', fmt(area, 2), 'م²') + res('مساحة البلاطة', fmt(a * b * 10000, 0), 'سم²') +
      res('مساحة مع الهدر', fmt(area * (1 + w / 100), 2), 'م²') + (box > 0 ? res('عدد الصناديق', fmt(Math.ceil(count / box), 0), 'صندوق') : '') + '</div>' +
      note('يُنصح بزيادة الهدر إلى 15% للتركيب المائل أو القياسات المعقّدة، وبشراء كمية إضافية من نفس الدفعة (Batch) لتفادي اختلاف اللون.') + copyBtn('tile');
    summaries.tile = 'حساب البلاط — اسأل حاميدو\nالأرضية: ' + fmt(L, 2) + ' × ' + fmt(W, 2) + ' م (صافي ' + fmt(area, 2) + ' م²)\nمقاس البلاطة: ' + fmt(a * 100, 0) + '×' + fmt(b * 100, 0) + ' سم\nالعدد مع هدر ' + fmt(w, 0) + '%: ' + fmt(count, 0) + ' بلاطة';
  }
  function calcPaint() {
    const out = $('pt-out'); if (!out) return;
    const L = val('pt-l'), W = val('pt-w'), H = val('pt-h'), open = val('pt-open'), coats = val('pt-coats', 2), cov = val('pt-cov', 10);
    const walls = 2 * (L + W) * H, ceil = $('pt-ceil').checked ? L * W : 0, area = Math.max(0, walls + ceil - open);
    if (!(area > 0) || !(cov > 0)) { out.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">أدخل أبعاد الغرفة.</p>'; return; }
    const liters = area * coats / cov;
    out.innerHTML = '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">' +
      res('كمية الدهان', fmt(liters, 1), 'لتر', true) + res('مساحة الدهان', fmt(area, 2), 'م²') + res('مساحة الجدران', fmt(walls, 2), 'م²') +
      res('مساحة السقف', fmt(ceil, 2), 'م²') + res('علب 18 لتر', fmt(Math.ceil(liters / 18), 0), 'علبة') + res('علب 4 لتر', fmt(Math.ceil(liters / 4), 0), 'علبة') + '</div>' +
      note('التغطية تختلف حسب نوع الدهان وخشونة السطح (غالباً 8 – 12 م²/لتر للوجه الواحد). أضف كمية للمعجون والأساس إن لزم.') + copyBtn('paint');
    summaries.paint = 'حساب الدهان — اسأل حاميدو\nمساحة الدهان: ' + fmt(area, 2) + ' م² × ' + fmt(coats, 0) + ' أوجه\nالكمية: ' + fmt(liters, 1) + ' لتر';
  }
  function calcQty() { ({ block: calcBlocks, conc: calcConcrete, tile: calcTiles, paint: calcPaint })[qtab](); }

  /* =====================================================================
     3) محوّل الوحدات
     ===================================================================== */
  const UNITS = {
    length: { n: 'الطول', def: 'm', u: [['mm', 'مليمتر', 0.001], ['cm', 'سنتيمتر', 0.01], ['m', 'متر', 1], ['km', 'كيلومتر', 1000], ['in', 'إنش (بوصة)', 0.0254], ['ft', 'قدم', 0.3048], ['yd', 'ياردة', 0.9144], ['mi', 'ميل', 1609.344]] },
    area: { n: 'المساحة', def: 'm2', u: [['cm2', 'سم²', 1e-4], ['m2', 'م²', 1], ['ha', 'هكتار', 1e4], ['km2', 'كم²', 1e6], ['in2', 'إنش²', 0.00064516], ['ft2', 'قدم²', 0.09290304], ['yd2', 'ياردة²', 0.83612736], ['ac', 'إيكر (أكر)', 4046.8564224]] },
    volume: { n: 'الحجم', def: 'm3', u: [['cm3', 'سم³', 1e-6], ['l', 'لتر', 1e-3], ['m3', 'م³', 1], ['in3', 'إنش³', 1.6387064e-5], ['ft3', 'قدم³', 0.028316846592], ['yd3', 'ياردة³', 0.764554857984], ['gal', 'غالون أمريكي', 0.003785411784]] },
    weight: { n: 'الوزن', def: 'kg', u: [['g', 'غرام', 0.001], ['kg', 'كيلوغرام', 1], ['t', 'طن متري', 1000], ['lb', 'باوند', 0.45359237], ['oz', 'أونصة', 0.028349523125]] },
    force: { n: 'القوة / الحمل', def: 'kn', u: [['n', 'نيوتن (N)', 1], ['kn', 'كيلونيوتن (kN)', 1000], ['kgf', 'كغ.قوة (kgf)', 9.80665], ['tf', 'طن.قوة (tf)', 9806.65], ['lbf', 'باوند.قوة (lbf)', 4.4482216152605]] },
    pressure: { n: 'الإجهاد / الضغط', def: 'mpa', u: [['pa', 'باسكال (Pa)', 1], ['kpa', 'kPa = kN/m²', 1000], ['mpa', 'MPa = N/mm²', 1e6], ['bar', 'بار (bar)', 1e5], ['kgcm2', 'كغ/سم² (kgf/cm²)', 98066.5], ['tm2', 'طن/م² (tf/m²)', 9806.65], ['psi', 'psi', 6894.757293168], ['ksi', 'ksi', 6894757.293168]] },
    density: { n: 'الكثافة', def: 'kgm3', u: [['kgm3', 'كغ/م³', 1], ['tm3', 'طن/م³', 1000], ['gcm3', 'غ/سم³', 1000], ['knm3', 'kN/م³ (وزن نوعي)', 101.9716213], ['lbft3', 'lb/ft³', 16.01846337]] },
    slope: { n: 'الميل', def: 'pct', special: true, u: [['deg', 'درجة (°)'], ['pct', 'نسبة مئوية (%)'], ['ratio', 'نسبة 1 : n']] }
  };
  let ucat = 'length';
  function fmtU(v) {
    if (!isFinite(v)) return '—'; if (v === 0) return '0';
    const a = Math.abs(v); if (a >= 1e9 || a < 1e-5) return v.toExponential(4);
    return Number(v.toPrecision(7)).toLocaleString('en-US', { maximumFractionDigits: 8 });
  }
  const rawU = v => (!isFinite(v) ? '' : (Math.abs(v) >= 1e9 || (v !== 0 && Math.abs(v) < 1e-5)) ? v.toExponential(4) : String(Number(v.toPrecision(7))));
  function buildUnits() {
    $('cc-pane-units').innerHTML =
      '<div class="flex flex-wrap gap-2 mb-5" id="un-cats">' + Object.keys(UNITS).map(k => '<button type="button" data-ucat="' + k + '" class="px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer">' + UNITS[k].n + '</button>').join('') + '</div>' +
      '<div class="grid sm:grid-cols-[1fr_1fr] gap-3 max-w-2xl mb-5">' + fld('un-v', 'القيمة', 1, '') + '<label class="block"><span class="block text-[11px] font-extrabold text-slate-500 mb-1">من وحدة</span><select id="un-from" class="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"></select></label></div>' +
      '<div id="un-out"></div>';
    fillUnitSelect();
  }
  function fillUnitSelect() {
    const c = UNITS[ucat], s = $('un-from');
    s.innerHTML = c.u.map(x => '<option value="' + x[0] + '"' + (x[0] === c.def ? ' selected' : '') + '>' + x[1] + '</option>').join('');
    root.querySelectorAll('[data-ucat]').forEach(b => {
      const on = b.dataset.ucat === ucat;
      b.className = 'px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer ' + (on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400');
    });
  }
  function calcUnits() {
    const out = $('un-out'); if (!out) return;
    const c = UNITS[ucat], from = $('un-from').value, v = parseNum($('un-v').value);
    if (isNaN(v)) { out.innerHTML = '<p class="text-slate-500 text-sm py-6">أدخل قيمة رقمية.</p>'; return; }
    let rows = [], extra = '';
    if (c.special) {
      let tan;
      if (from === 'deg') tan = Math.tan(v * Math.PI / 180); else if (from === 'pct') tan = v / 100; else tan = v === 0 ? Infinity : 1 / v;
      const deg = Math.atan(tan) * 180 / Math.PI;
      rows = [['deg', 'درجة (°)', fmtU(deg), rawU(deg)], ['pct', 'نسبة مئوية (%)', fmtU(tan * 100), rawU(tan * 100)],
              ['ratio', 'نسبة 1 : n', tan === 0 ? '∞' : '1 : ' + fmtU(1 / tan), tan === 0 ? '' : rawU(1 / tan)]];
      if (v < 0 || deg > 90) extra = '<p class="cc-bad text-xs font-bold mt-3">القيمة المدخلة خارج المجال المنطقي للميل.</p>';
    } else {
      const f = c.u.find(x => x[0] === from)[2], base = v * f;
      rows = c.u.map(x => [x[0], x[1], fmtU(base / x[2]), rawU(base / x[2])]);
      if (ucat === 'length') {
        const inches = base / 0.0254, ft = Math.floor(inches / 12 + 1e-9), inch = inches - ft * 12;
        extra = '<div class="cc-res mt-3 inline-block"><b><span class="cc-num">' + ft + '′ ' + fmt(inch, 2) + '″</span></b><span>قدم وإنش</span></div>';
      }
    }
    out.innerHTML = '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">' +
      rows.map(r => '<button type="button" data-copyval="' + esc(r[3]) + '" title="اضغط للنسخ" class="text-right cc-res hover:border-blue-500 transition cursor-pointer' + (r[0] === from ? ' ring-2 ring-blue-400' : '') + '"><b><span class="cc-num">' + r[2] + '</span></b><span>' + r[1] + '</span></button>').join('') +
      '</div>' + extra + note('اضغط على أي نتيجة لنسخ قيمتها. 1 kgf = 9.80665 N، و 1 كغ/سم² ≈ 0.0981 MPa.');
  }

  /* =====================================================================
     التبويبات والأحداث
     ===================================================================== */
  function showTab(name) {
    ['stairs', 'qty', 'units'].forEach(k => $('cc-pane-' + k).classList.toggle('hidden', k !== name));
    root.querySelectorAll('[data-ctab]').forEach(b => {
      const on = b.dataset.ctab === name;
      b.className = 'py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ' + (on ? 'cc-tab-on' : 'cc-tab-off');
    });
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ctab) { click(); showTab(b.dataset.ctab); }
    else if (b.dataset.qtab) { click(); qtab = b.dataset.qtab; syncQtab(); calcQty(); }
    else if (b.dataset.ucat) { click(); ucat = b.dataset.ucat; fillUnitSelect(); calcUnits(); }
    else if (b.dataset.addopen) { click(); openings.push({ k: 'door', w: 0.9, h: 2.1, n: 1 }); $('bk-open').innerHTML = openingRows(); calcBlocks(); }
    else if (b.dataset.delopen !== undefined) { click(); openings.splice(+b.dataset.delopen, 1); $('bk-open').innerHTML = openingRows(); calcBlocks(); }
    else if (b.dataset.copyres) { click(); copyText(summaries[b.dataset.copyres] || '', 'تم نسخ ملخص النتائج'); }
    else if (b.dataset.copyval !== undefined) { if (b.dataset.copyval) { click(); copyText(b.dataset.copyval, 'تم نسخ القيمة: ' + b.dataset.copyval); } }
  });

  function onInput(e) {
    const t = e.target, id = t.id || '';
    if (t.dataset && t.dataset.oi !== undefined) {                       // صفوف الفتحات
      const o = openings[+t.dataset.oi], f = t.dataset.of; if (!o) return;
      if (f === 'k') { o.k = t.value; o.w = OPEN_PRESETS[o.k][1]; o.h = OPEN_PRESETS[o.k][2]; $('bk-open').innerHTML = openingRows(); }
      else o[f] = t.value;
      calcBlocks(); return;
    }
    if (id === 'bk-l' || id === 'bk-w') { const l = val('bk-l'), w = val('bk-w'); if (l > 0 && w > 0) $('bk-a').value = fmt(l * w, 3).replace(/,/g, ''); }
    else if (id === 'bk-a') {
      const a = val('bk-a'), l = val('bk-l'), w = val('bk-w');
      if (a > 0 && l > 0) $('bk-w').value = fmt(a / l, 3).replace(/,/g, '');
      else if (a > 0 && w > 0) $('bk-l').value = fmt(a / w, 3).replace(/,/g, '');
    }
    else if (id === 'bk-type') toggleCustom();
    else if (id === 'cn-type') {
      const d = ELEMS[t.value]; $('cn-a').value = d[1]; $('cn-b').value = d[2]; $('cn-c').value = d[3]; $('cn-steel').value = d[4];
    }
    if (root.contains(t)) {
      if ($('cc-pane-stairs').contains(t)) calcStairs();
      else if ($('cc-pane-qty').contains(t)) calcQty();
      else if ($('cc-pane-units').contains(t)) calcUnits();
    }
  }
  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);

/* ---- تصدير نتائج الحاسبة كملف PDF (حفظ الطباعة في المتصفح) ---- */
const PDF_SRC = { stairs: 'st-out', block: 'bk-out', conc: 'cn-out', tile: 'tl-out', paint: 'pt-out' };
const PDF_TITLE = { stairs: 'حاسبة الدرج', block: 'حاسبة البلوك', conc: 'حاسبة الخرسانة', tile: 'حاسبة البلاط', paint: 'حاسبة الدهان' };

root.addEventListener('click', e => {
  const b = e.target.closest('[data-pdfres]');
  if (!b) return;
  click();
  const key = b.dataset.pdfres;
  const src = $(PDF_SRC[key]);
  if (!src) return;
  const clone = src.cloneNode(true);
  clone.querySelectorAll('button').forEach(x => x.remove());
  const area = $('printArea');
  area.innerHTML =
    '<h1>' + PDF_TITLE[key] + ' — اسأل حاميدو</h1>' +
    '<p style="font-size:11px;color:#475569">تاريخ الإصدار: ' + new Date().toLocaleDateString('ar-EG') + '</p>' +
    clone.innerHTML +
    '<p style="font-size:10px;color:#64748b;margin-top:18px">النتائج تقديرية للتصميم الأولي، ويجب اعتماد الأرقام من المهندس المختص قبل التنفيذ.</p>';
  window.print();
});

  buildStairs(); buildQty(); buildUnits();
  const CALC_AUTO_KEY='hamido_calc_autosave_v1';
  function saveCalcState(){
    try{
      const fields=[...root.querySelectorAll('input,select,textarea')].filter(el=>el.id&&el.type!=='file').map(el=>({id:el.id,value:el.value,checked:!!el.checked}));
      localStorage.setItem(CALC_AUTO_KEY,JSON.stringify({fields,openings,tab:root.querySelector('[data-ctab].cc-tab-on')?.dataset.ctab||'stairs',qtab,ucat}));
    }catch(e){}
  }
  try{
    const saved=JSON.parse(localStorage.getItem(CALC_AUTO_KEY)||'null');
    if(saved){
      if(Array.isArray(saved.fields))saved.fields.forEach(f=>{const el=$(f.id);if(!el)return;if(el.type==='checkbox')el.checked=!!f.checked;else el.value=f.value;});
      if(Array.isArray(saved.openings))openings=saved.openings;
      if(['block','conc','tile','paint'].includes(saved.qtab))qtab=saved.qtab;
      if(saved.ucat)ucat=saved.ucat;
      if(Array.isArray(openings)&&$('bk-open'))$('bk-open').innerHTML=openingRows();
      showTab(['stairs','qty','units'].includes(saved.tab)?saved.tab:'stairs');
    }else showTab('stairs');
  }catch(e){showTab('stairs');}
  syncQtab();toggleCustom();fillUnitSelect();
  calcStairs(); calcBlocks(); calcConcrete(); calcTiles(); calcPaint(); calcUnits();
  let calcSaveTimer=0;
  const scheduleCalcSave=()=>{clearTimeout(calcSaveTimer);calcSaveTimer=setTimeout(saveCalcState,350);};
  ['input','change','click','pointerup'].forEach(type=>root.addEventListener(type,scheduleCalcSave,true));
  window.addEventListener('pagehide',saveCalcState);

  window.HamidoCalc = { parseNum: parseNum, UNITS: UNITS, calcStairs: calcStairs, calcBlocks: calcBlocks };
})();
