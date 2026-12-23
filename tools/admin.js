(function () {
  const ADMIN = 'visionhamido@gmail.com';
  const suggMap = new Map();
  const accountsByUid = new Map();
  const approvalsByUid = new Map();
  let approvalsError = false;
  let adminAccountsLoaded = false;
  const $ = id => document.getElementById(id);
  const isAdmin = () => window.hamidoIsAdmin === true;
  const fmtDate = ts => (ts && ts.toDate) ? ts.toDate().toLocaleDateString('ar-EG') : '';

  function timestampMs(value) {
    if (value && typeof value.toDate === 'function') return value.toDate().getTime();
    if (value && typeof value.seconds === 'number') return value.seconds * 1000;
    return 0;
  }

  function siteWeekStart(date = new Date()) {
    // Monday 00:00 by the site's Damascus calendar, represented as a UTC date.
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Damascus', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short'
    }).formatToParts(date);
    const part = type => parts.find(x => x.type === type)?.value || '';
    const year = Number(part('year'));
    const month = Number(part('month'));
    const day = Number(part('day'));
    const weekday = ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 })[part('weekday')];
    const daysSinceMonday = (weekday + 6) % 7;
    return new Date(Date.UTC(year, month - 1, day - daysSinceMonday));
  }

  function siteWeekKey(date = new Date()) {
    return siteWeekStart(date).toISOString().slice(0, 10);
  }

  function formatVisitTime(value) {
    const ms = timestampMs(value);
    if (!ms) return 'وقت غير متاح';
    return new Intl.DateTimeFormat('ar', {
      timeZone: 'Asia/Damascus', weekday: 'short', day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(ms));
  }

  async function loadAdminWeeklyVisits() {
    if (!isAdmin()) {
      showToast('عرض سجل النشاط مخصص لحساب المشرف فقط.', 'error');
      return;
    }

    const button = $('adminLoadWeeklyVisitsBtn');
    const countEl = $('adminWeeklyVisitorsCount');
    const listEl = $('adminWeeklyVisitorsList');
    const updatedEl = $('adminWeeklyVisitsUpdated');
    if (!button || !countEl || !listEl) return;

    button.disabled = true;
    const originalButtonHTML = button.innerHTML;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin ml-1"></i> جارٍ التحميل…';
    countEl.textContent = '…';
    listEl.innerHTML = '<p class="text-xs text-slate-300 md:col-span-3">جارٍ قراءة سجل الأسبوع الحالي…</p>';

    try {
      await whenFirebase();
      if (!adminAccountsLoaded) await loadAdminFirebase();
      const { collection, getDocs, query, where } = window.fb;
      const weekStart = siteWeekStart();
      const weekKey = weekStart.toISOString().slice(0, 10);
      const visitsQuery = query(
        collection(window.db, 'presence'),
        where('weekStart', '==', weekStart)
      );
      const visitsSnap = await getDocs(visitsQuery);
      const visits = visitsSnap.docs.map(d => ({ uid: d.id, data: d.data() }))
        .sort((a, b) => timestampMs(b.data.firstVisitAt) - timestampMs(a.data.firstVisitAt));

      countEl.textContent = visits.length.toLocaleString('en-US');
      if (!visits.length) {
        listEl.innerHTML = '<p class="text-xs text-slate-400 md:col-span-3">لا توجد زيارات مسجّلة لهذا الأسبوع حتى الآن.</p>';
      } else {
        listEl.innerHTML = visits.map(item => {
          const profile = accountsByUid.get(item.uid) || {};
          const name = escapeHTML(profile.name || profile.email || 'مستخدم مسجّل');
          const email = escapeHTML(profile.email || '');
          const specialty = escapeHTML(profile.specialty || '');
          const page = escapeHTML(item.data.page || 'داخل الموقع');
          const time = escapeHTML(formatVisitTime(item.data.firstVisitAt));
          return `
            <article class="rounded-xl border border-slate-700 bg-slate-900/80 p-3 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="inline-block h-2 w-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <strong class="text-sm font-extrabold text-white truncate">${name}</strong>
                  </div>
                  <p class="text-[10px] text-slate-400 mt-1 truncate" dir="ltr">${email}</p>
                  ${specialty ? `<p class="text-[10px] text-slate-500 mt-0.5 truncate">${specialty}</p>` : ''}
                </div>
                <span class="text-[9px] text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2 py-1 shrink-0">زار هذا الأسبوع</span>
              </div>
              <div class="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-700/80">
                <span class="text-[10px] text-sky-300 truncate"><i class="fa-regular fa-compass ml-1"></i>${page}</span>
                <span class="text-[10px] text-slate-300 shrink-0">${time}</span>
              </div>
            </article>`;
        }).join('');
      }
      if (updatedEl) updatedEl.textContent = `تم جلب القائمة عند الطلب • الأسبوع يبدأ يوم الاثنين حسب توقيت دمشق • مفتاح الأسبوع: ${weekKey}.`;
    } catch (error) {
      console.error('تعذّرت قراءة سجل زيارات الأسبوع:', error);
      countEl.textContent = '—';
      listEl.innerHTML = '<p class="text-xs text-rose-300 md:col-span-3">تعذّرت قراءة سجل الأسبوع. تأكد من نشر قواعد Firestore المعدّلة وأن حسابك يملك صلاحية المشرف.</p>';
      if (updatedEl) updatedEl.textContent = 'فشلت قراءة السجل؛ لم يتم إجراء أي كتابة بسبب ضغط الزر.';
    } finally {
      button.disabled = false;
      button.innerHTML = originalButtonHTML;
    }
  }

  window.loadAdminWeeklyVisits = loadAdminWeeklyVisits;

  async function loadAdminFirebase() {
    if (!isAdmin()) return;
    await whenFirebase();
    const { collection, getDocs, query, where } = window.fb;
    const db = window.db;

    const countEl = $('adminVisitorCount');
    countEl.textContent = '…';
    let usersSnap;
    try {
      usersSnap = await getDocs(collection(db, 'users'));
      countEl.textContent = usersSnap.size.toLocaleString('en-US');
      countEl.title = 'عدد مستندات مجموعة users في Firestore';
    } catch (countError) {
      console.error('تعذّر قراءة عدد الحسابات من Firestore:', countError);
      countEl.textContent = '—';
      countEl.title = 'تعذّرت قراءة مجموعة users. تحقق من صلاحيات المشرف في Firestore Rules.';
      throw countError;
    }

    const users = [];
    accountsByUid.clear();
    usersSnap.forEach(d => {
      const data = d.data();
      users.push({ uid: d.id, ...data });
      accountsByUid.set(d.id, data);
    });
    adminAccountsLoaded = true;
    users.sort((a, b) => ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0));
    $('adminAccountsList').innerHTML = users.length
      ? users.map((u, i) => `
          <div class="p-3 rounded-xl bg-white border border-slate-200">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-slate-900">${i + 1}. ${escapeHTML(u.name || 'بدون اسم')}</span>
              <span class="flex items-center gap-1.5 shrink-0"><span class="text-[10px] text-slate-400">${fmtDate(u.createdAt)}</span>${(u.email || '').toLowerCase() !== ADMIN.toLowerCase() ? `<button type="button" data-cancel-sub="${escapeHTML(u.uid || '')}" title="إلغاء الاشتراك فوراً" aria-label="إلغاء الاشتراك" class="w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-black cursor-pointer">✕</button>` : ''}</span>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">${escapeHTML(u.email || '')} • ${escapeHTML(u.specialty || '')}</p>
          </div>`).join('')
      : '<p class="text-xs text-slate-500">لا توجد حسابات مسجلة بعد.</p>';

    await loadApprovals();
    renderAccessPanel();

    const approvedSnap = await getDocs(collection(db, 'approvedTerms'));
    $('adminTotalVisits').textContent = approvedSnap.size;

    const pendSnap = await getDocs(query(collection(db, 'termSuggestions'), where('status', '==', 'pending')));
    suggMap.clear();
    pendSnap.forEach(d => suggMap.set(d.id, { id: d.id, ...d.data() }));
    renderSuggestions();
  }


  /* ===================== طلبات الدخول والموافقات ===================== */
  async function loadApprovals() {
    approvalsByUid.clear();
    approvalsError = false;
    try {
      const { collection, getDocs } = window.fb;
      const snap = await getDocs(collection(window.db, 'approvals'));
      snap.forEach(d => approvalsByUid.set(d.id, d.data()));
    } catch (err) {
      approvalsError = true;
      console.error('تعذّر قراءة مجموعة approvals. انشر قواعد Firestore الجديدة:', err);
    }
  }

  function ensureAccessPanel() {
    let panel = $('adminAccessPanel');
    if (panel) return panel;
    const anchor = $('adminAccountsList');
    if (!anchor) return null;
    panel = document.createElement('div');
    panel.id = 'adminAccessPanel';
    panel.className = 'rounded-2xl border border-amber-300 bg-amber-50 p-3 mb-4 space-y-3';
    let ref = anchor;
    const prev = anchor.previousElementSibling;
    if (prev && /^H[1-6]$/.test(prev.tagName)) ref = prev;
    ref.insertAdjacentElement('beforebegin', panel);
    return panel;
  }

  // Visitor (3 days): every tool opens, but export/download/print and
  // uploading own files are blocked (tools/visitor-guard.js).
  const HX_TOOLS = [
    ['library','المكتبة'],['scale','مقياس الرسم'],['terms','المصطلحات'],['calc','الحاسبات'],
    ['bubble','مخطط العلاقات'],['designlab','مختبر التصميم'],['concept','الكونسبت'],['walls','التنفيذية'],
    ['simulation','المحاكاة'],['map','الخريطة'],['furniture','الأثاث'],['board','Board Composer'],['ai','المساعد الذكي']
  ];
  function subControls(uid) {
    const a = approvalsByUid.get(uid) || {};
    const months = [0,1,2,3].includes(Number(a.subMonths)) && a.subMonths !== undefined ? Number(a.subMonths) : 1;
    const isVisitor = months === 0;
    const plan = isVisitor ? 'visitor' : (a.plan === 'custom' ? 'custom' : 'all');
    const chosen = Array.isArray(a.tools) ? a.tools : [];
    const first = a.firstLoginAt && a.firstLoginAt.toDate ? a.firstLoginAt.toDate() : null;
    const days = isVisitor ? 3 : (Number(a.subDays) || months * 30);
    const left = first ? Math.max(0, Math.ceil((first.getTime() + days * 86400000 - Date.now()) / 86400000)) : null;
    return `<div data-sub-row="${escapeHTML(uid)}" class="flex flex-wrap gap-1.5 items-center">
      <details class="relative"><summary class="py-1.5 px-2.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-extrabold text-slate-700 cursor-pointer list-none">المدة: ${isVisitor ? 'زائر — 3 أيام' : months === 1 ? 'شهر' : months === 2 ? 'شهران' : '3 شهور'} ▾</summary>
        <select data-sub-months class="mt-1 w-full py-1.5 px-2 rounded-lg border border-slate-200 text-xs font-bold bg-white">
          <option value="0" ${months===0?'selected':''}>زائر — 3 أيام (يوم أول كل الأدوات، وبعدها أدوات محدودة، بلا تصدير أو رفع)</option>
          <option value="1" ${months===1?'selected':''}>شهر (30 يوم)</option>
          <option value="2" ${months===2?'selected':''}>شهران (60 يوم)</option>
          <option value="3" ${months===3?'selected':''}>3 شهور (90 يوم)</option>
        </select></details>
      <details class="relative flex-1 min-w-[140px]"><summary class="py-1.5 px-2.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-extrabold text-slate-700 cursor-pointer list-none">الأدوات: ${plan === 'all' ? 'الباقة الشاملة' : plan === 'visitor' ? 'كل الأدوات — بلا تصدير (زائر)' : chosen.length + ' أداة'} ▾</summary>
        <div class="mt-1 p-2 rounded-lg border border-slate-200 bg-white space-y-1">
          <label class="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-800"><input type="radio" name="plan-${escapeHTML(uid)}" data-sub-plan value="all" ${plan==='all'?'checked':''}> الباقة الشاملة</label>
          <label class="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-800"><input type="radio" name="plan-${escapeHTML(uid)}" data-sub-plan value="custom" ${plan==='custom'?'checked':''}> أدوات محددة</label>
          <div class="grid grid-cols-2 gap-x-2">${HX_TOOLS.map(([v,l]) => `<label class="flex items-center gap-1 text-[11px] text-slate-700"><input type="checkbox" data-sub-tool value="${v}" ${chosen.includes(v)?'checked':''}> ${l}</label>`).join('')}</div>
        </div></details>
      ${left !== null ? `<span class="text-[10px] font-extrabold ${left ? 'text-emerald-700' : 'text-rose-700'}">${left ? 'المتبقي ' + left + ' يوم' : 'منتهي — احفظ للتجديد بعداد جديد'}</span>` : '<span class="text-[10px] text-slate-400">يبدأ العداد عند أول دخول</span>'}
      <span class="text-[10px] text-slate-500">الأجهزة: موبايل ${a.mobileDeviceId ? 'مسجّل' : '—'} • لابتوب ${a.desktopDeviceId ? 'مسجّل' : '—'}</span>
      ${(a.mobileDeviceId || a.desktopDeviceId) ? `<button type="button" data-release-devices="${escapeHTML(uid)}" class="py-1 px-2 rounded-lg bg-slate-700 text-white text-[10px] font-extrabold cursor-pointer">تحرير الأجهزة</button>` : ''}
    </div>`;
  }
  function accessRow(r, actions) {
    const u = r.u;
    return `
      <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-black text-slate-900 truncate">${escapeHTML(u.name || 'بدون اسم')}</span>
          <span class="flex items-center gap-1.5 shrink-0"><span class="text-[10px] text-slate-400">${fmtDate(u.createdAt)}</span><button type="button" data-cancel-sub="${escapeHTML(r.uid)}" title="إلغاء الاشتراك فوراً" aria-label="إلغاء الاشتراك" class="w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-black cursor-pointer">✕</button></span>
        </div>
        <p class="text-[11px] text-slate-500 truncate" dir="ltr" style="text-align:right">${escapeHTML(u.email || '')}</p>
        <p class="text-[11px] text-slate-500">${escapeHTML(u.specialty || '')}</p>
        ${subControls(r.uid)}<div class="flex gap-2">${actions}</div>
      </div>`;
  }

  function accessBtn(uid, act, label, cls) {
    return `<button type="button" data-access="${act}" data-uid="${escapeHTML(uid)}" class="flex-1 py-1.5 rounded-lg ${cls} text-white text-xs font-extrabold cursor-pointer">${label}</button>`;
  }

  function renderAccessPanel() {
    const panel = ensureAccessPanel();
    if (!panel) return;
    if (approvalsError) {
      panel.innerHTML = '<p class="text-xs text-rose-700 font-bold">تعذّرت قراءة الموافقات. انشر ملف قواعد Firestore الجديد (firestore.rules) ثم حدّث اللوحة.</p>';
      return;
    }
    const adminEmail = ADMIN.toLowerCase();
    const rows = [];
    accountsByUid.forEach((u, uid) => {
      if ((u.email || '').toLowerCase() === adminEmail) return;
      rows.push({ uid, u, status: (approvalsByUid.get(uid) || {}).status || 'pending' });
    });
    rows.sort((a, b) => timestampMs(b.u.createdAt) - timestampMs(a.u.createdAt));
    const pending = rows.filter(r => r.status === 'pending' || r.status === 'cancelled');
    const approved = rows.filter(r => r.status === 'approved');
    const rejected = rows.filter(r => r.status === 'rejected');

    const approveBtn = uid => accessBtn(uid, 'approved', '<i class="fa-solid fa-check ml-1"></i> موافقة', 'bg-emerald-600');
    const rejectBtn = uid => accessBtn(uid, 'rejected', '<i class="fa-solid fa-xmark ml-1"></i> رفض', 'bg-rose-600');
    const revokeBtn = uid => accessBtn(uid, 'rejected', '<i class="fa-solid fa-user-slash ml-1"></i> سحب الموافقة', 'bg-rose-600');

    panel.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <h3 class="text-sm font-black text-slate-900"><i class="fa-solid fa-user-check ml-1"></i> طلبات الدخول
          <span class="mr-1 inline-block min-w-[1.5rem] text-center rounded-full bg-amber-500 text-white text-[11px] px-2 py-0.5">${pending.length}</span>
        </h3>
        ${pending.length ? '<button type="button" data-access-all="1" class="py-1.5 px-3 rounded-lg bg-blue-700 text-white text-[11px] font-extrabold cursor-pointer">اعتماد كل الحسابات الحالية</button>' : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
        ${pending.length
          ? pending.map(r => accessRow(r, approveBtn(r.uid) + rejectBtn(r.uid))).join('')
          : '<p class="text-xs text-slate-500">لا توجد طلبات بانتظار الموافقة.</p>'}
      </div>
      <details class="rounded-xl bg-white border border-slate-200 p-2">
        <summary class="text-xs font-extrabold text-slate-700 cursor-pointer">الحسابات الموافَق عليها (${approved.length})</summary>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 mt-2">${approved.length ? approved.map(r => accessRow(r, accessBtn(r.uid, 'approved', '<i class="fa-solid fa-floppy-disk ml-1"></i> حفظ الاشتراك', 'bg-blue-700') + revokeBtn(r.uid))).join('') : '<p class="text-xs text-slate-500">لا يوجد.</p>'}</div>
      </details>
      <details class="rounded-xl bg-white border border-slate-200 p-2">
        <summary class="text-xs font-extrabold text-slate-700 cursor-pointer">الحسابات المرفوضة (${rejected.length})</summary>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 mt-2">${rejected.length ? rejected.map(r => accessRow(r, approveBtn(r.uid))).join('') : '<p class="text-xs text-slate-500">لا يوجد.</p>'}</div>
      </details>
      <p class="text-[10px] text-slate-500">الحساب غير المذكور بالموافقة لا يستطيع دخول المنصة. زر «اعتماد كل الحسابات الحالية» يوافق على كل الطلبات المعلّقة دفعة واحدة (استعمله مرة واحدة لطلاب موجودين مسبقاً).</p>`;
  }

  async function writeAccess(uid, status) {
    const { doc, setDoc, serverTimestamp, Timestamp } = window.fb;
    const u = accountsByUid.get(uid) || {};
    const prev = approvalsByUid.get(uid) || {};
    const row = document.querySelector(`[data-sub-row="${CSS.escape(uid)}"]`);
    const months = row ? Number(row.querySelector('[data-sub-months]').value) : ([0,1,2,3].includes(Number(prev.subMonths)) && prev.subMonths !== undefined ? Number(prev.subMonths) : 1);
    const isVisitor = months === 0;
    const subDays = isVisitor ? 3 : months * 30;
    const planEl = row ? row.querySelector('[data-sub-plan]:checked') : null;
    const plan = isVisitor ? 'visitor' : (planEl ? planEl.value : (prev.plan === 'custom' ? 'custom' : 'all'));
    const tools = row ? [...row.querySelectorAll('[data-sub-tool]:checked')].map(x => x.value)
      : (Array.isArray(prev.tools) ? prev.tools : []);
    const data = {
      status,
      email: String(u.email || '').toLowerCase(),
      name: String(u.name || '').slice(0, 100),
      decidedAt: serverTimestamp(),
      subMonths: months,
      subDays,
      plan,
      tools: plan === 'custom' ? tools : []
    };
    if (status === 'approved') {
      if (prev.mobileDeviceId) data.mobileDeviceId = prev.mobileDeviceId;
      if (prev.desktopDeviceId) data.desktopDeviceId = prev.desktopDeviceId;
    }
    if (prev.firstLoginAt && status === 'approved') {
      const firstMs = prev.firstLoginAt.toDate ? prev.firstLoginAt.toDate().getTime() : 0;
      const prevDays = Number(prev.subDays) || (Number(prev.subMonths) ? Number(prev.subMonths) * 30 : 0);
      const alreadyExpired = firstMs && prevDays && Date.now() >= firstMs + prevDays * 86400000;
      const wasVisitor = Number(prev.subMonths) === 0 || prev.plan === 'visitor';
      if (alreadyExpired || wasVisitor !== isVisitor) {
        // Renewal after expiry: omit firstLoginAt/expiresAt so the counter
        // resets and starts again at the student's next first entry.
        // (Not a ban — the same account signs in again with a fresh period.)
      } else {
        data.firstLoginAt = prev.firstLoginAt;
        if (firstMs && Timestamp) data.expiresAt = Timestamp.fromMillis(firstMs + subDays * 86400000);
      }
    }
    await setDoc(doc(window.db, 'approvals', uid), data);
    approvalsByUid.set(uid, { ...prev, ...data });
  }

  async function cancelSubscription(uid) {
    const u = accountsByUid.get(uid) || {};
    if (!window.confirm(`إلغاء اشتراك ${u.name || u.email || 'هذا الحساب'} فوراً؟ سيُسجَّل خروجه من كل الجلسات ولن يدخل إلا بقبول جديد منك.`)) return;
    const { doc, setDoc, serverTimestamp } = window.fb;
    await setDoc(doc(window.db, 'approvals', uid), {
      status: 'cancelled',
      email: String(u.email || '').toLowerCase(),
      name: String(u.name || '').slice(0, 100),
      decidedAt: serverTimestamp()
    });
    approvalsByUid.set(uid, { status: 'cancelled', email: u.email || '', name: u.name || '' });
    showToast('أُلغي الاشتراك، وسيُسجَّل خروج الحساب من كل الجلسات', 'info');
    renderAccessPanel();
  }
  async function releaseDevices(uid) {
    const u = accountsByUid.get(uid) || {};
    if (!window.confirm(`تحرير أجهزة ${u.name || u.email || 'هذا الحساب'}؟ سيستطيع تسجيل موبايل ولابتوب جديدين عند دخوله التالي.`)) return;
    const prev = approvalsByUid.get(uid) || {};
    const { doc, setDoc } = window.fb;
    const data = { ...prev };
    delete data.mobileDeviceId;
    delete data.desktopDeviceId;
    await setDoc(doc(window.db, 'approvals', uid), data);
    approvalsByUid.set(uid, data);
    showToast('حُرّرت أجهزة الحساب', 'success');
    renderAccessPanel();
  }

  document.addEventListener('click', async e => {
    const cancelBtn = e.target.closest('[data-cancel-sub]');
    const releaseBtn = e.target.closest('[data-release-devices]');
    if (cancelBtn || releaseBtn) {
      if (!isAdmin()) return;
      const btn = cancelBtn || releaseBtn;
      btn.disabled = true;
      try {
        if (cancelBtn) await cancelSubscription(cancelBtn.dataset.cancelSub);
        else await releaseDevices(releaseBtn.dataset.releaseDevices);
      } catch (err) {
        console.error('تعذّر تنفيذ إجراء الحساب:', err);
        btn.disabled = false;
        showToast('تعذّر التنفيذ، تحقق من قواعد Firestore', 'error');
      }
      return;
    }
    const single = e.target.closest('#adminAccessPanel [data-access]');
    const all = e.target.closest('#adminAccessPanel [data-access-all]');
    if (!single && !all) return;
    if (!isAdmin()) return;

    if (single) {
      const { uid, access } = single.dataset;
      single.disabled = true;
      try {
        await writeAccess(uid, access);
        showToast(access === 'approved' ? 'تمت الموافقة على الحساب' : 'تم رفض الحساب / سحب الموافقة', access === 'approved' ? 'success' : 'info');
        renderAccessPanel();
      } catch (err) {
        console.error('تعذّر حفظ قرار الموافقة:', err);
        single.disabled = false;
        showToast('تعذّر الحفظ، تحقق من قواعد Firestore', 'error');
      }
      return;
    }

    const pendingUids = [];
    accountsByUid.forEach((u, uid) => {
      if ((u.email || '').toLowerCase() === ADMIN.toLowerCase()) return;
      if (!(approvalsByUid.get(uid) || {}).status) pendingUids.push(uid);
    });
    if (!pendingUids.length) return;
    if (!window.confirm(`سيتم قبول ${pendingUids.length} حساب دفعة واحدة. متابعة؟`)) return;
    all.disabled = true;
    let done = 0;
    try {
      for (let i = 0; i < pendingUids.length; i += 10) {
        const chunk = pendingUids.slice(i, i + 10);
        await Promise.all(chunk.map(uid => writeAccess(uid, 'approved')));
        done += chunk.length;
      }
      showToast(`تمت الموافقة على ${done} حساب`, 'success');
    } catch (err) {
      console.error('تعذّر اعتماد كل الحسابات:', err);
      showToast(`توقف عند ${done} حساب، تحقق من قواعد Firestore`, 'error');
    }
    renderAccessPanel();
  });

  function renderSuggestions() {
    const list = [...suggMap.values()];
    $('adminSuggCount').textContent = list.length;
    $('adminSuggestionsList').innerHTML = list.length
      ? list.map(s => `
          <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-2" data-sugg="${s.id}">
            <div>
              <p class="text-sm font-black text-slate-900">${escapeHTML(s.ar)} <span dir="ltr" class="text-blue-700">${escapeHTML(s.en)}</span></p>
              <p class="text-[11px] text-slate-500">${escapeHTML(s.cat || '')} • من: ${escapeHTML(s.byName || '')}${s.note ? ' • ' + escapeHTML(s.note) : ''}</p>
            </div>
            <div class="flex gap-2">
              <button type="button" data-act="approve" data-id="${s.id}" class="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-check ml-1"></i> اعتماد</button>
              <button type="button" data-act="reject" data-id="${s.id}" class="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-xmark ml-1"></i> رفض</button>
            </div>
          </div>`).join('')
      : '<p class="text-xs text-slate-500">لا توجد مقترحات بانتظار المراجعة.</p>';
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('#adminSuggestionsList [data-act]');
    if (!b) return;
    const { addDoc, collection, updateDoc, doc, serverTimestamp } = window.fb;
    const id = b.dataset.id, s = suggMap.get(id);
    if (!s) return;
    b.disabled = true;
    try {
      if (b.dataset.act === 'approve') {
        await addDoc(collection(window.db, 'approvedTerms'), {
          ar: s.ar, en: s.en, cat: s.cat || 'أخرى',
          suggestionId: id, approvedAt: serverTimestamp()
        });
        await updateDoc(doc(window.db, 'termSuggestions', id), { status: 'approved' });
        showToast('تم اعتماد المصطلح وإضافته للقاموس', 'success');
      } else {
        await updateDoc(doc(window.db, 'termSuggestions', id), { status: 'rejected' });
        showToast('تم رفض الاقتراح', 'info');
      }
      suggMap.delete(id);
      renderSuggestions();
    } catch (err) {
      b.disabled = false;
      showToast('تعذّر التنفيذ، تحقق من قواعد Firestore', 'error');
    }
  });

  const oldRefresh = window.refreshAdminAnalytics;
  window.refreshAdminAnalytics = function () {
    if (typeof oldRefresh === 'function') oldRefresh();
    loadAdminFirebase().catch(() => {});
  };
})();
