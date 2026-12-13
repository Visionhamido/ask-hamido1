(function () {
  const ADMIN = 'visionhamido@gmail.com';
  const suggMap = new Map();
  const accountsByUid = new Map();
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
      users.push(data);
      accountsByUid.set(d.id, data);
    });
    adminAccountsLoaded = true;
    users.sort((a, b) => ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0));
    $('adminAccountsList').innerHTML = users.length
      ? users.map((u, i) => `
          <div class="p-3 rounded-xl bg-white border border-slate-200">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-slate-900">${i + 1}. ${escapeHTML(u.name || 'بدون اسم')}</span>
              <span class="text-[10px] text-slate-400">${fmtDate(u.createdAt)}</span>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">${escapeHTML(u.email || '')} • ${escapeHTML(u.specialty || '')}</p>
          </div>`).join('')
      : '<p class="text-xs text-slate-500">لا توجد حسابات مسجلة بعد.</p>';

    const approvedSnap = await getDocs(collection(db, 'approvedTerms'));
    $('adminTotalVisits').textContent = approvedSnap.size;

    const pendSnap = await getDocs(query(collection(db, 'termSuggestions'), where('status', '==', 'pending')));
    suggMap.clear();
    pendSnap.forEach(d => suggMap.set(d.id, { id: d.id, ...d.data() }));
    renderSuggestions();
  }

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
              <button type="button" data-act="approve" data-id="${s.id}" class="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-check ml-1"></i> اعتماد</button>
              <button type="button" data-act="reject" data-id="${s.id}" class="flex-1 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-xmark ml-1"></i> رفض</button>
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
