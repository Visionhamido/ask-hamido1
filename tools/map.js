(function () {
  // ====== الإعدادات ======
  // ضع هنا رابط الوكيل (Cloudflare Worker) الذي يخدم ملف PMTiles مع دعم CORS.
  const CONFIG = {
    tilesUrl: 'https://syria-tiles.visionhamido.workers.dev/syria.pmtiles',
    bounds: [[35.5, 32.2], [42.5, 37.4]],
    center: [38.5, 35.0]
  };
  const LIB = {
    css: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
    js: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
    pm: 'https://unpkg.com/pmtiles@3.2.0/dist/pmtiles.js'
  };
  const GLYPHS = 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf';
  const FONT = ['Noto Sans Regular'];

  // كل فئة تعرض طبقات الخريطة المسطحة (flat) وطبقات العرض المجسّم (iso)
  const CATEGORIES = [
    { key: 'landcover',  label: 'الغطاء النباتي',       icon: 'fa-tree',           on: true,  flat: ['landcover', 'greenfill'], iso: ['landcover', 'greenfill'] },
    { key: 'landuse',    label: 'استخدامات الأراضي',    icon: 'fa-draw-polygon',   on: true,  flat: ['landuse'],       iso: ['ext-landuse'] },
    { key: 'water',      label: 'المياه',               icon: 'fa-water',          on: true,  flat: ['water'],         iso: ['ext-water'] },
    { key: 'buildings',  label: 'المباني',              icon: 'fa-building',       on: true,  flat: ['buildings'],     iso: ['ext-buildings'] },
    { key: 'roads',      label: 'الطرق',                icon: 'fa-road',           on: true,  flat: ['roads'],         iso: ['roads'] },
    { key: 'boundaries', label: 'الحدود',               icon: 'fa-border-all',     on: true,  flat: ['boundaries'],    iso: ['boundaries'] },
    { key: 'pois',       label: 'نقاط الاهتمام',        icon: 'fa-location-dot',   on: false, flat: ['pois'],          iso: ['pois'] },
    { key: 'labels',     label: 'أسماء المدن والمواقع', icon: 'fa-font',           on: true,  flat: ['places-labels'], iso: ['places-labels'] }
  ];

  let map = null;
  let libsPromise = null;
  let errorShown = false;
  const state = { iso: false, gap: 120, checked: {} };
  CATEGORIES.forEach(c => { state.checked[c.key] = c.on; });

  function showStatus(msg) {
    const el = document.getElementById('mapStatus');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('failed: ' + src));
      document.head.appendChild(s);
    });
  }

  function loadLibs() {
    if (!libsPromise) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LIB.css;
      document.head.appendChild(link);
      libsPromise = loadScript(LIB.js)
        .then(() => loadScript(LIB.pm))
        .then(() => {
          const protocol = new pmtiles.Protocol();
          maplibregl.addProtocol('pmtiles', protocol.tile);
        });
    }
    return libsPromise;
  }

  function buildStyle() {
    const src = 'syria';
    return {
      version: 8,
      glyphs: GLYPHS,
      sources: {
        [src]: {
          type: 'vector',
          url: 'pmtiles://' + CONFIG.tilesUrl,
          attribution: '© OpenStreetMap · Protomaps'
        }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#eef2f7' } },

        { id: 'landcover', type: 'fill', source: src, 'source-layer': 'landcover',
          paint: { 'fill-color': ['match', ['get', 'kind'],
            'forest', '#bcd9ab', 'wood', '#bcd9ab', 'grassland', '#dbe9c6', 'farmland', '#eceed0', '#e4ebd6'],
            'fill-opacity': 0.9 } },

        { id: 'greenfill', type: 'fill', source: src, 'source-layer': 'landuse', filter: ['in', ['get', 'kind'], ['literal', GREEN_KINDS]], paint: { 'fill-color': '#bcd9ab', 'fill-opacity': 0.85 } },
        { id: 'landuse', type: 'fill', source: src, 'source-layer': 'landuse',
          paint: { 'fill-color': ['match', ['get', 'kind'],
            'residential', '#f3ece2', 'commercial', '#f1e4d4', 'industrial', '#e5e0ea', 'cemetery', '#d9e5d0', '#eae4da'],
            'fill-opacity': 0.85 } },

        { id: 'water', type: 'fill', source: src, 'source-layer': 'water',
          paint: { 'fill-color': '#9bd0f2' } },

        { id: 'buildings', type: 'fill', source: src, 'source-layer': 'buildings', minzoom: 12,
          paint: { 'fill-color': '#cdbfae', 'fill-opacity': 0.92 } },

        { id: 'roads', type: 'line', source: src, 'source-layer': 'roads',
          paint: {
            'line-color': ['match', ['get', 'kind'],
              'highway', '#f4a259', 'major_road', '#f9c74f', 'medium_road', '#ffffff', 'minor_road', '#ffffff', 'path', '#b9a88c', '#d4d4d8'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.3, 10, 1, 14, 4],
            'line-opacity': 0.95
          } },

        { id: 'boundaries', type: 'line', source: src, 'source-layer': 'boundaries',
          paint: {
            'line-color': '#6b7280',
            'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 10, 1.6],
            'line-dasharray': [3, 2]
          } },

        { id: 'pois', type: 'circle', source: src, 'source-layer': 'pois', minzoom: 11,
          paint: { 'circle-radius': 3, 'circle-color': '#e11d48', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1 } },

        { id: 'places-labels', type: 'symbol', source: src, 'source-layer': 'places',
          layout: {
            'text-field': ['coalesce', ['get', 'name:ar'], ['get', 'name']],
            'text-font': FONT,
            'text-size': ['interpolate', ['linear'], ['zoom'], 4, 10, 10, 14],
            'text-max-width': 8
          },
          paint: { 'text-color': '#1e293b', 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 } },

        // طبقات العرض المجسّم: كل طبقة على ارتفاع مستقل حسب المسافة المختارة
        { id: 'ext-landuse', type: 'fill-extrusion', source: src, 'source-layer': 'landuse', layout: { visibility: 'none' },
          paint: { 'fill-extrusion-color': '#f3ece2', 'fill-extrusion-opacity': 0.92, 'fill-extrusion-base': 0, 'fill-extrusion-height': 6 } },

        { id: 'ext-water', type: 'fill-extrusion', source: src, 'source-layer': 'water', layout: { visibility: 'none' },
          paint: { 'fill-extrusion-color': '#7cc4ee', 'fill-extrusion-opacity': 0.92, 'fill-extrusion-base': 0, 'fill-extrusion-height': 3 } },

        { id: 'ext-buildings', type: 'fill-extrusion', source: src, 'source-layer': 'buildings', minzoom: 12, layout: { visibility: 'none' },
          paint: { 'fill-extrusion-color': '#b9a792', 'fill-extrusion-opacity': 0.95, 'fill-extrusion-base': 0, 'fill-extrusion-height': 8 } }
      ]
    };
  }

  // المسافة بين الطبقات: الأرضية تبقى عند 0، ثم تطفو كل طبقة فوق السابقة
  function applyExplode(gap) {
    if (!map || !map.getLayer('ext-landuse')) return;
    map.setPaintProperty('ext-landuse', 'fill-extrusion-base', gap * 1);
    map.setPaintProperty('ext-landuse', 'fill-extrusion-height', gap * 1 + 6);
    map.setPaintProperty('ext-water', 'fill-extrusion-base', gap * 2);
    map.setPaintProperty('ext-water', 'fill-extrusion-height', gap * 2 + 3);
    map.setPaintProperty('ext-buildings', 'fill-extrusion-base', gap * 3);
    map.setPaintProperty('ext-buildings', 'fill-extrusion-height',
      ['+', gap * 3, ['coalesce', ['get', 'height'], 15]]);
  }

  function applyVisibility() {
    if (!map || !map.isStyleLoaded()) return;
    const visible = new Set();
    const known = new Set();
    CATEGORIES.forEach(c => {
      c.flat.concat(c.iso).forEach(id => known.add(id));
      if (state.checked[c.key]) {
        (state.iso || (map3dOn && c.key === 'buildings') ? c.iso : c.flat).forEach(id => visible.add(id));
      }
    });
    known.forEach(id => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', visible.has(id) ? 'visible' : 'none');
      }
    });
  }

  function setMode(iso) {
    if (studyActive) stopStudy();
    state.iso = iso;
    const flatBtn = document.getElementById('mapModeFlat');
    const isoBtn = document.getElementById('mapModeIso');
    flatBtn.className = 'px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ' +
      (iso ? 'bg-white text-slate-700 border border-slate-300' : 'bg-blue-600 text-white');
    isoBtn.className = 'px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ' +
      (iso ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300');
    document.getElementById('mapGapBox').classList.toggle('hidden', !iso);
    if (map) {
      map.easeTo({ pitch: iso ? 60 : 0, bearing: iso ? -25 : 0, duration: 700 });
    }
    applyVisibility();
  }

  function buildUI() {
    const list = document.getElementById('mapLayersList');
    list.innerHTML = CATEGORIES.map(c => `
      <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 cursor-pointer">
        <span class="flex items-center gap-2 text-sm font-bold text-slate-800">
          <i class="fa-solid ${c.icon} text-blue-600 w-4 text-center"></i>${c.label}
        </span>
        <input type="checkbox" data-map-layer="${c.key}" ${state.checked[c.key] ? 'checked' : ''} class="w-4 h-4 accent-blue-600 cursor-pointer" />
      </label>`).join('');

    list.addEventListener('change', e => {
      const key = e.target.dataset.mapLayer;
      if (!key) return;
      state.checked[key] = e.target.checked;
      applyVisibility();
    });

    document.getElementById('mapModeFlat').addEventListener('click', () => setMode(false));
    document.getElementById('mapModeIso').addEventListener('click', () => setMode(true));

    const gap = document.getElementById('mapGap');
    const gapVal = document.getElementById('mapGapVal');
    gap.addEventListener('input', () => {
      state.gap = Number(gap.value);
      gapVal.textContent = state.gap + ' م';
      applyExplode(state.gap);
    });

    document.getElementById('mapZoomIn').addEventListener('click', () => map && map.zoomIn());
    document.getElementById('mapZoomOut').addEventListener('click', () => map && map.zoomOut());
    document.getElementById('mapReset').addEventListener('click', () => {
      if (!map) return;
      map.fitBounds(CONFIG.bounds, { padding: 24, duration: 600, pitch: 0, bearing: 0 });
      setMode(false);
      document.getElementById('mapModeFlat').click();
    });
  }

  // ====== البحث، رسم المنطقة، والدراسة ======
  const SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
  const TURF_URL = 'https://cdn.jsdelivr.net/npm/@turf/turf@7.5.1/+esm';
  const LEVELS = [
    { no: '01', label: 'TOPOGRAPHY', color: '#8b6f47', src: null },
    { no: '02', label: 'HYDROLOGY', color: '#4f7cc0', src: 'water' },
    { no: '03', label: 'GREEN CANOPY', color: '#2f9e6a', src: 'green' },
    { no: '04', label: 'URBAN ZONES', color: '#e8a24b', src: 'urban' },
    { no: '05', label: 'BUILT-UP AREAS', color: '#374151', src: 'built' },
    { no: '06', label: 'STREETS & RAIL', color: '#b91c1c', src: 'roads' }
  ];
  const ROAD_WIDTH = { highway: 14, major_road: 10, medium_road: 7, minor_road: 5, path: 2, rail: 3 };
  const HINTS = {
    poly: 'اضغط على كل زاوية من المنطقة. لإغلاق الشكل اضغط على النقطة الأولى أو زر إنهاء الشكل.',
    box: 'اضغط على زاوية، ثم على الزاوية المقابلة لها.',
    circle: 'اضغط على مركز الدائرة، ثم على نقطة على الحافة.'
  };

  let shape = 'poly';
  let drawing = false;
  let drawPts = [];
  let cursorPt = null;
  let studyPoly = null;
  let studyActive = false;
  let studyName = 'منطقة الدراسة';
  let turfLib = null;

  function flash(msg, ms = 3500) {
    const el = document.getElementById('mapStatus');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(flash.t);
    flash.t = setTimeout(() => el.classList.add('hidden'), ms);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function loadTurf() {
    if (!turfLib) turfLib = import(TURF_URL);
    return turfLib;
  }

  function geomBbox(g) {
    const a = [Infinity, Infinity, -Infinity, -Infinity];
    const walk = c => {
      if (typeof c[0] === 'number') {
        a[0] = Math.min(a[0], c[0]); a[1] = Math.min(a[1], c[1]);
        a[2] = Math.max(a[2], c[0]); a[3] = Math.max(a[3], c[1]);
      } else c.forEach(walk);
    };
    walk(g.coordinates);
    return a;
  }

  function intersectsBox(a, b) {
    return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
  }

  function firstPos(c) {
    let x = c;
    while (Array.isArray(x) && Array.isArray(x[0])) x = x[0];
    return x;
  }

  // ---- البحث عن مدينة أو منطقة (انتقال فقط) ----
  async function searchPlaces(q) {
    const box = document.getElementById('mapResults');
    box.innerHTML = '<p class="text-xs text-slate-500 px-2">جاري البحث…</p>';
    const url = `${SEARCH_URL}?format=jsonv2&limit=5&accept-language=ar&countrycodes=sy&q=${encodeURIComponent(q)}`;
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data.length) {
        box.innerHTML = '<p class="text-xs text-slate-500 px-2">لا توجد نتائج. جرّب اسماً آخر.</p>';
        return;
      }
      box.innerHTML = data.map((r, i) => `
        <button type="button" data-idx="${i}" class="w-full text-right px-3 py-2 rounded-xl hover:bg-slate-100 cursor-pointer">
          <b class="block text-xs text-slate-900">${escapeHtml(r.name || r.display_name.split(',')[0])}</b>
          <span class="block text-[11px] text-slate-500">${escapeHtml(r.display_name)}</span>
        </button>`).join('');
      box.querySelectorAll('button[data-idx]').forEach(b =>
        b.addEventListener('click', () => {
          const r = data[Number(b.dataset.idx)];
          const [s, n, w, e] = r.boundingbox.map(Number);
          map.fitBounds([[w, s], [e, n]], { padding: 40, duration: 800 });
          box.innerHTML = '';
        }));
    } catch (err) {
      console.warn('[search]', err);
      box.innerHTML = '<p class="text-xs text-red-600 px-2">تعذّر البحث. حاول مرة ثانية.</p>';
    }
  }

  // ---- أشكال الرسم ----
  function boxRing(a, b) {
    return [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]], [a[0], a[1]]];
  }

  function circleRing(c, e) {
    const lat = c[1] * Math.PI / 180;
    const dy = (e[1] - c[1]) * 110540;
    const dx = (e[0] - c[0]) * 111320 * Math.cos(lat);
    const r = Math.hypot(dx, dy);
    const ring = [];
    for (let k = 0; k <= 72; k++) {
      const t = (2 * Math.PI * k) / 72;
      ring.push([
        c[0] + (r * Math.cos(t)) / (111320 * Math.cos(lat)),
        c[1] + (r * Math.sin(t)) / 110540
      ]);
    }
    return ring;
  }

  function ringFor(pts, cur) {
    if (shape === 'poly') {
      const p = cur ? [...pts, cur] : pts;
      if (p.length < 3) return null;
      return [...p, p[0]];
    }
    const b = pts[1] || cur;
    if (!pts[0] || !b) return null;
    return shape === 'box' ? boxRing(pts[0], b) : circleRing(pts[0], b);
  }

  function ensureDrawLayers() {
    if (map.getSource('draw-src')) return;
    map.addSource('draw-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'draw-fill', type: 'fill', source: 'draw-src', filter: ['==', ['geometry-type'], 'Polygon'],
      paint: { 'fill-color': '#38bdf8', 'fill-opacity': 0.25 } });
    map.addLayer({ id: 'draw-line', type: 'line', source: 'draw-src', filter: ['==', ['geometry-type'], 'LineString'],
      paint: { 'line-color': '#0284c7', 'line-width': 2, 'line-dasharray': [2, 2] } });
    map.addLayer({ id: 'draw-pts', type: 'circle', source: 'draw-src', filter: ['==', ['geometry-type'], 'Point'],
      paint: { 'circle-radius': 4, 'circle-color': '#ffffff', 'circle-stroke-color': '#0284c7', 'circle-stroke-width': 2 } });
  }

  function renderPreview() {
    if (!map || !map.loaded()) return;
    ensureDrawLayers();
    const features = [];
    const ring = ringFor(drawPts, cursorPt);
    if (ring) features.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } });
    if (shape === 'poly') {
      const line = cursorPt ? [...drawPts, cursorPt] : drawPts;
      if (line.length >= 2) features.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } });
    }
    drawPts.forEach(p => features.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: p } }));
    map.getSource('draw-src').setData({ type: 'FeatureCollection', features });
  }

  function clearPreview() {
    if (map && map.getSource('draw-src')) map.getSource('draw-src').setData({ type: 'FeatureCollection', features: [] });
  }

  function showShape() {
    if (!map || !map.loaded() || !studyPoly) return;
    if (!map.getSource('shape-src')) {
      map.addSource('shape-src', { type: 'geojson', data: studyPoly });
      map.addLayer({ id: 'shape-fill', type: 'fill', source: 'shape-src', paint: { 'fill-color': '#38bdf8', 'fill-opacity': 0.12 } });
      map.addLayer({ id: 'shape-line', type: 'line', source: 'shape-src', paint: { 'line-color': '#0284c7', 'line-width': 2.5 } });
    }
    map.getSource('shape-src').setData(studyPoly);
  }

  function removeShape() {
    ['shape-line', 'shape-fill'].forEach(id => { if (map.getLayer(id)) map.removeLayer(id); });
    if (map.getSource('shape-src')) map.removeSource('shape-src');
  }

  function setShapeVisible(v) {
    ['shape-fill', 'shape-line'].forEach(id => {
      if (map && map.getLayer(id)) map.setLayoutProperty(id, 'visibility', v ? 'visible' : 'none');
    });
  }

  function setShape(s) {
    shape = s;
    document.querySelectorAll('.shape-btn').forEach(b => {
      const on = b.dataset.shape === s;
      b.className = 'shape-btn px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ' +
        (on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300');
    });
    if (drawing) cancelDraw();
    updateToolUI();
  }

  function startDraw() {
    if (studyActive) stopStudy();
    drawing = true;
    drawPts = [];
    cursorPt = null;
    if (map) map.getCanvas().style.cursor = 'crosshair';
    updateToolUI();
  }

  function cancelDraw() {
    drawing = false;
    drawPts = [];
    cursorPt = null;
    if (map) map.getCanvas().style.cursor = '';
    clearPreview();
    updateToolUI();
  }

  function finishDraw() {
    const need = shape === 'poly' ? 3 : 2;
    if (drawPts.length < need) {
      flash(shape === 'poly' ? 'أضف 3 نقاط على الأقل قبل الإنهاء.' : 'حدّد نقطتين لإكمال الشكل.');
      return;
    }
    const ring = ringFor(drawPts, null);
    studyPoly = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } };
    drawing = false;
    drawPts = [];
    cursorPt = null;
    if (map) map.getCanvas().style.cursor = '';
    clearPreview();
    showShape();
    updateToolUI();
    flash('تم تحديد المنطقة. اضغط ابدأ الدراسة.');
  }

  function clearShape() {
    if (studyActive) stopStudy();
    cancelDraw();
    studyPoly = null;
    if (map && map.loaded()) removeShape();
    updateToolUI();
  }

  function pxDist(a, b) {
    const pa = map.project(a), pb = map.project(b);
    return Math.hypot(pa.x - pb.x, pa.y - pb.y);
  }

  function onMapClick(e) {
    if (!drawing) return;
    const p = [e.lngLat.lng, e.lngLat.lat];
    if (shape === 'poly') {
      if (drawPts.length >= 3 && pxDist(p, drawPts[0]) < 14) { finishDraw(); return; }
      drawPts.push(p);
    } else {
      drawPts.push(p);
      if (drawPts.length === 2) { finishDraw(); return; }
    }
    renderPreview();
    updateToolUI();
  }

  function onMapMove(e) {
    if (!drawing || !drawPts.length) return;
    cursorPt = [e.lngLat.lng, e.lngLat.lat];
    renderPreview();
  }

  function attachDrawEvents() {
    map.on('click', onMapClick);
    map.on('mousemove', onMapMove);
  }

  function updateToolUI() {
    const startBtn = document.getElementById('drawStart');
    if (!startBtn) return;
    startBtn.innerHTML = drawing
      ? '<i class="fa-solid fa-xmark ml-1"></i> إلغاء الرسم'
      : '<i class="fa-solid fa-pen ml-1"></i> ابدأ الرسم';
    document.getElementById('drawFinish').classList.toggle('hidden', !(drawing && shape === 'poly' && drawPts.length >= 3));
    document.getElementById('studyBtn').disabled = !studyPoly || studyActive;
    const hint = document.getElementById('drawHint');
    hint.textContent = drawing ? HINTS[shape] : 'اختر شكل المنطقة، ثم اضغط ابدأ الرسم وحدد المنطقة على الخريطة.';
  }

  function setupTools() {
    const input = document.getElementById('mapSearch');
    const run = () => { const q = input.value.trim(); if (q.length >= 2) searchPlaces(q); };
    document.getElementById('mapSearchBtn').addEventListener('click', run);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });

    document.querySelectorAll('.shape-btn').forEach(b => b.addEventListener('click', () => setShape(b.dataset.shape)));
    document.getElementById('drawStart').addEventListener('click', () => (drawing ? cancelDraw() : startDraw()));
    document.getElementById('drawFinish').addEventListener('click', finishDraw);
    document.getElementById('drawClear').addEventListener('click', clearShape);
    document.getElementById('studyBtn').addEventListener('click', startStudy);

    const nameInput = document.getElementById('studyName');
    nameInput.addEventListener('input', () => {
      studyName = nameInput.value.trim() || 'منطقة الدراسة';
      if (studyActive) renderStudy();
    });

    document.addEventListener('keydown', e => {
      if (!drawing || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') cancelDraw();
      if (e.key === 'Enter' && shape === 'poly') finishDraw();
    });

    setShape('poly');
  }

  // ====== المحرك: دراسة الطبقات، الأنماط، الشمس، والدبابيس ======
  const C30 = Math.cos(Math.PI / 6);
  const S30 = 0.5;
  const PIN_KEY = 'hamido_map_pins';
  const PIN_SVG = '<svg width="22" height="30" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 0C5.4 0 0 5.4 0 12c0 8.4 12 20 12 20s12-11.6 12-20C24 5.4 18.6 0 12 0z" fill="#e11d48"/><circle cx="12" cy="12" r="4.5" fill="#ffffff"/></svg>';
  const gid = id => document.getElementById(id);

  const STYLES = {
    classic: { label: 'كلاسيكي',
      map: { bg: '#eef2f7', landcover: '#bcd9ab', landuse: '#eae4da', water: '#9bd0f2', buildings: '#cdbfae', roads: '#f9c74f', boundaries: '#6b7280', text: '#1e293b', halo: '#ffffff' },
      plane: { bg: '#f4f6fa', face: '#ffffff', edge: '#cbd5e1', base: '#475569', buildings: '#1f2937', green: '#2f9e6a', urban: '#e8a24b', water: '#2563eb', streets: '#b91c1c', rail: '#7c3aed' } },
    atlas: { label: 'أطلس',
      map: { bg: '#f3ead8', landcover: '#cfd6b0', landuse: '#eadfc9', water: '#a9c6cf', buildings: '#b9a58a', roads: '#b08d5b', boundaries: '#8a6d4b', text: '#4a3b28', halo: '#f3ead8' },
      plane: { bg: '#efe4cf', face: '#fbf5e8', edge: '#d6c4a0', base: '#8a6d4b', buildings: '#4a3b28', green: '#7d8f55', urban: '#c9a46a', water: '#5f8f9c', streets: '#8a5a2b', rail: '#3d2b1f' } },
    blueprint: { label: 'مخطط أزرق',
      map: { bg: '#12395c', landcover: '#1b4a73', landuse: '#174066', water: '#0c2a44', buildings: '#7fb3e0', roads: '#8fc1ee', boundaries: '#cfe6ff', text: '#e6f2ff', halo: '#12395c' },
      plane: { bg: '#0b2a47', face: '#0f3558', edge: '#0a2540', base: '#7fb3e0', buildings: '#9fd0ff', green: '#3fb6a8', urban: '#5ea0e0', water: '#2f80ed', streets: '#e6f2ff', rail: '#ffd166' } },
    night: { label: 'ليلي',
      map: { bg: '#0b1220', landcover: '#14201c', landuse: '#131c2b', water: '#0f2a3d', buildings: '#2a3750', roads: '#4b5b78', boundaries: '#64748b', text: '#e2e8f0', halo: '#0b1220' },
      plane: { bg: '#060b14', face: '#1a2433', edge: '#0f1622', base: '#94a3b8', buildings: '#e2e8f0', green: '#22c55e', urban: '#f59e0b', water: '#38bdf8', streets: '#f8fafc', rail: '#c084fc' } },
    gold: { label: 'ذهبي ليلي',
      map: { bg: '#101010', landcover: '#1d1a12', landuse: '#17140e', water: '#20333a', buildings: '#3a3320', roads: '#d4af37', boundaries: '#8a7a4a', text: '#f5d676', halo: '#0b0b0b' },
      plane: { bg: '#0b0b0b', face: '#141414', edge: '#0a0a0a', base: '#8a7a4a', buildings: '#d4af37', green: '#8a6d1d', urban: '#b8860b', water: '#6b5b20', streets: '#f5d676', rail: '#fff3c4' } },
    paper: { label: 'ورق',
      map: { bg: '#f1ebdd', landcover: '#d6dcc2', landuse: '#e9e1cc', water: '#b9cdd0', buildings: '#cfc4ab', roads: '#8b7d63', boundaries: '#7a6f5b', text: '#3d3528', halo: '#f1ebdd' },
      plane: { bg: '#e9e1cc', face: '#fbf7ee', edge: '#d9d0bc', base: '#c8bda4', buildings: '#4b4438', green: '#8fa67a', urban: '#e6d3a3', water: '#a8c4cc', streets: '#6b5d48', rail: '#2f2a22' } },
    ink: { label: 'حبر',
      map: { bg: '#f5f5f5', landcover: '#e4e4e4', landuse: '#ededed', water: '#cfcfcf', buildings: '#333333', roads: '#111111', boundaries: '#000000', text: '#000000', halo: '#f5f5f5' },
      plane: { bg: '#f5f5f5', face: '#ffffff', edge: '#111111', base: '#222222', buildings: '#111111', green: '#555555', urban: '#999999', water: '#333333', streets: '#000000', rail: '#000000' } },
    watercolor: { label: 'ألوان مائية',
      map: { bg: '#f7f2ea', landcover: '#cfe3c7', landuse: '#f3e6d6', water: '#bfd9ef', buildings: '#e4c3c0', roads: '#e6a88f', boundaries: '#a88f7d', text: '#5b4a3f', halo: '#f7f2ea' },
      plane: { bg: '#f7f2ea', face: '#fdf9f3', edge: '#e6d7c3', base: '#d7cdbf', buildings: '#c58f8f', green: '#9fc5a0', urban: '#f2c79b', water: '#9ec5e8', streets: '#d98a7a', rail: '#a08bc7' } },
    metro: { label: 'مترو',
      map: { bg: '#eef1f5', landcover: '#d4eee0', landuse: '#e4e8ee', water: '#b6dff0', buildings: '#c3cad5', roads: '#ffffff', boundaries: '#94a3b8', text: '#1e293b', halo: '#eef1f5' },
      plane: { bg: '#eef1f5', face: '#ffffff', edge: '#cfd6df', base: '#64748b', buildings: '#8a94a3', green: '#00a86b', urban: '#ffb400', water: '#0096c7', streets: '#e63946', rail: '#1d3557' } },
    desert: { label: 'صحراء',
      map: { bg: '#efdcb4', landcover: '#d8cc9a', landuse: '#e9d2a4', water: '#8fbcd0', buildings: '#c9a27a', roads: '#a0522d', boundaries: '#7a5230', text: '#4e3b28', halo: '#efdcb4' },
      plane: { bg: '#efdcb4', face: '#f6e7c8', edge: '#d9b98a', base: '#b88b5a', buildings: '#7a4e2d', green: '#7d9b5a', urban: '#d89a4a', water: '#4b8fb3', streets: '#9c3d20', rail: '#4e3b2a' } }
  };
  let currentStyle = 'classic';

  const STACK_DEFAULT = [
    { id: 'base', label: 'Base map', on: true },
    { id: 'buildings', label: 'Buildings', on: true },
    { id: 'green', label: 'Green areas', on: true },
    { id: 'streets', label: 'Streets', on: true },
    { id: 'rail', label: 'Railway', on: true },
    { id: 'water', label: 'Hydrology', on: true },
    { id: 'urban', label: 'Urban zones', on: false }
  ];
  const ROAD_PX = { highway: 2.6, major_road: 2.1, medium_road: 1.6, minor_road: 1.1, path: 0.7 };
  const MAP_LAYER_OF = { base: 'base', buildings: 'buildings', green: 'landcover', streets: 'roads', rail: 'roads', water: 'water', urban: 'landuse' };

  // لكل لوحة شكل مستقل في وضع Unfold، ويكون دائرياً افتراضياً.
  let stack = STACK_DEFAULT.map(d => ({ ...d, threeD: d.id === 'buildings', cardShape: 'circle' }));
  let studyMode = 'stack';
  let studyShape = 'plate';
  let studyAlpha = 1;
  let studyGap = 40;
  let studyZoom = 1;
  let studyRot = 0;
  let studyRotOn = false;
  let studyRotSpeed = 10;
  let studyRaf = null;
  let lastFrame = 0;
  let sunHour = 13;
  let map3dOn = false;
  let studySel = null;
  let studyData = null;
  let studyHits = [];
  let studyBusy = false;
  let studyPan = { x: 0, y: 0 };
  let studyElev = 30;
  let studyOff = {};

  const activeLayers = () => stack.filter(l => l.on);
  const colorOf = id => STYLES[currentStyle].plane[id];
  const threeDOn = () => !!stack.find(l => l.id === 'buildings' && l.threeD);

  function isDarkHex(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  }

  function pathPts(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  }
  function fillPts(ctx, pts, color) { pathPts(ctx, pts); ctx.fillStyle = color; ctx.fill(); }
  function pathPolys(ctx, polys) {
    ctx.beginPath();
    polys.forEach(rings => rings.forEach(ring => {
      ring.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
    }));
  }
  function pathLine(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  }
  function inPoly(x, y, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // Preserve every outer polygon ring, including multipart building footprints.
  // The map renderer displays all parts; the plate must do the same.
  const outerRings = geom => geom.type === 'Polygon'
    ? [geom.coordinates[0]]
    : (geom.type === 'MultiPolygon' ? geom.coordinates.map(poly => poly[0]) : []);
  const applyAff = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  const TILE_PX = 512;
  const DATA_ZOOM = 16; // زوم جمع البيانات (مباني/مساحات خضراء) ليطابق الواقع على الخريطة
  const VERT = 5; // تضخيم ارتفاع المباني ليظهر بوضوح في الدراسة
  const GREEN_KINDS = ['park', 'grass', 'forest', 'wood', 'meadow', 'cemetery', 'garden', 'recreation_ground', 'nature_reserve', 'orchard', 'vineyard', 'scrub', 'farmland'];
  let plannerFn = null;

  // تحويل إحداثيات الخريطة (Web Mercator) إلى بكسل عند زوم معيّن
  function mercPx(lng, lat, z) {
    const s = TILE_PX * Math.pow(2, z);
    const x = ((lng + 180) / 360) * s;
    const sinL = Math.sin((lat * Math.PI) / 180);
    const y = (0.5 - Math.log((1 + sinL) / (1 - sinL)) / (4 * Math.PI)) * s;
    return [x, y];
  }

  function projectPoints(coords) { return coords.map(c => plannerFn(c)); }
  function projectPolys(geom) {
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    return polys.map(rings => rings.map(projectPoints));
  }
  function projectLines(geom) {
    const lines = geom.type === 'LineString' ? [geom.coordinates] : geom.coordinates;
    return lines.map(projectPoints);
  }

  // Wait for a fresh idle frame after each camera jump. Checking
  // areTilesLoaded() immediately after jumpTo() can still report the PREVIOUS
  // viewport as loaded, which made the plate sample only a few buildings.
  function waitTiles() {
    return new Promise(resolve => {
      let settled = false;
      let timeoutId = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        map.off('idle', check);
        // A short quiet period lets the source/query cache settle after idle.
        setTimeout(resolve, 120);
      };
      const check = () => {
        if (!map.isMoving() && map.areTilesLoaded()) finish();
        else map.once('idle', check);
      };
      timeoutId = setTimeout(() => {
        if (settled) return;
        settled = true;
        map.off('idle', check);
        console.warn('[study] Timed out waiting for map tiles; collecting available features.');
        resolve();
      }, 15000);
      map.once('idle', check);
      map.triggerRepaint();
    });
  }

  // A feature's properties + first vertex are NOT a unique identity:
  // many neighboring buildings share the same tags and tile-clipped start point.
  // Fingerprint the complete geometry so distinct footprints are never discarded.
  function geometryFingerprint(geometry) {
    let hashA = 2166136261;
    let hashB = 2246822519;
    const feed = value => {
      const str = String(value);
      for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        hashA = Math.imul(hashA ^ code, 16777619);
        hashB = Math.imul(hashB ^ (code + i), 3266489917);
      }
    };
    const walk = value => {
      if (typeof value === 'number') {
        // Quantize floating point noise without merging neighboring footprints.
        feed(Math.round(value * 1e7));
      } else if (Array.isArray(value)) {
        feed('[');
        value.forEach((item, index) => {
          if (index) feed(',');
          walk(item);
        });
        feed(']');
      }
    };
    feed(geometry.type);
    walk(geometry.coordinates);
    return (hashA >>> 0).toString(36) + '-' + (hashB >>> 0).toString(36);
  }

  // seen: Set مشتركة لمنع تكرار نفس العنصر عند تجميع عدة مربعات بيانات (tiles)
  // acc: إذا مُرِّر، يضاف الناتج إليه بدل إرجاع كائن جديد (للاستخدام مع gatherFeaturesTiled)
  function gatherFeatures(bb, seen, acc) {
    seen = seen || new Set();
    const pull = layer => {
      const list = [];
      for (const f of map.querySourceFeatures('syria', { sourceLayer: layer })) {
        if (!f.geometry) continue;
        if (!intersectsBox(geomBbox(f.geometry), bb)) continue;
        const key = layer + '|' + geometryFingerprint(f.geometry);
        if (seen.has(key)) continue;
        seen.add(key);
        list.push(f);
      }
      return list;
    };
    const polys = arr => arr.filter(f => /Polygon/.test(f.geometry.type));
    const lines = arr => arr.filter(f => /LineString/.test(f.geometry.type));
    const roads = lines(pull('roads'));
    const lc = polys(pull('landcover'));
    const lu = polys(pull('landuse'));
    const isGreen = f => GREEN_KINDS.includes(f.properties.kind);
    const chunk = {
      buildings: polys(pull('buildings')),
      green: [...lc, ...lu.filter(isGreen)],
      urban: lu.filter(f => !isGreen(f)),
      water: polys(pull('water')),
      streets: roads.filter(f => f.properties.kind !== 'rail'),
      rail: roads.filter(f => f.properties.kind === 'rail'),
      roadsAll: roads,
      boundaries: lines(pull('boundaries'))
    };
    if (!acc) return chunk;
    Object.keys(chunk).forEach(k => acc[k].push(...chunk[k]));
    return acc;
  }

  // نجمع المباني/المساحات الخضراء... من عدة "تيلات" بيانات بزوم عالٍ وثابت (DATA_ZOOM)
  // تغطي كامل منطقة الدراسة بدون أي تخفيض بالزوم أو قصّ للعدد — لأن المطلوب هو نفس
  // كثافة المباني بالضبط متل ما تبين عالخريطة الحقيقية وقت التكبير، بغض النظر عن حجم
  // المنطقة أو مستوى الزوم بلوحة الطبقات لاحقاً. ما منلمس عرض الخريطة وقت هالعملية
  // (visibility: hidden فقط) حتى ما يحس المستخدم بأي وميض/تعليق أثناء القفز بين المربعات.
  async function gatherFeaturesTiled(bb) {
    const latC = (bb[1] + bb[3]) / 2;
    const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight;
    const dataZoom = DATA_ZOOM;
    const mpp = 156543.03392 * Math.cos(latC * Math.PI / 180) / Math.pow(2, dataZoom);
    // تراكب خفيف بين المربعات (0.92) لضمان عدم ضياع مبنى عند حواف المربع
    const cellLon = (W * mpp * 0.92) / (111320 * Math.cos(latC * Math.PI / 180));
    const cellLat = (H * mpp * 0.92) / 110540;
    const cols = Math.max(1, Math.ceil((bb[2] - bb[0]) / cellLon));
    const rows = Math.max(1, Math.ceil((bb[3] - bb[1]) / cellLat));
    const seen = new Set();
    const acc = { buildings: [], green: [], urban: [], water: [], streets: [], rail: [], roadsAll: [], boundaries: [] };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lon = bb[0] + cellLon * (c + 0.5);
        const lat = bb[1] + cellLat * (r + 0.5);
        map.jumpTo({ center: [lon, lat], zoom: dataZoom, pitch: 0, bearing: 0 });
        await waitTiles();
        gatherFeatures(bb, seen, acc);
      }
    }
    return acc; // بدون أي قصّ لعدد المباني — كلها بتنضم
  }

  function hashU(x, y) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }

  // الارتفاع: إذا الداتا فيها ارتفاع نستخدمه، وإلا نولّد ارتفاع نسبي متوسطه حوالي 15 م
  function buildingHeight(f, geo) {
    const h = Number(f.properties.height);
    if (h > 0) return Math.min(120, h);
    const c = geo[0];
    return 5 + 26 * Math.pow(hashU(c[0], c[1]), 1.5);
  }

  function buildFeat(F) {
    return {
      buildings: F.buildings.flatMap(f => {
        const rings = outerRings(f.geometry).filter(ring => ring && ring.length >= 4);
        if (!rings.length) return [];
        const h = buildingHeight(f, rings[0]);
        return rings.map(geo => ({ ring: projectPoints(geo), h }));
      }),
      green: F.green.flatMap(f => projectPolys(f.geometry)),
      urban: F.urban.flatMap(f => projectPolys(f.geometry)),
      water: F.water.flatMap(f => projectPolys(f.geometry)),
      boundaries: F.boundaries.flatMap(f => projectLines(f.geometry)),
      roadsAll: F.roadsAll.map(f => ({ kind: f.properties.kind, lines: projectLines(f.geometry) })),
      streets: F.streets.map(f => ({ kind: f.properties.kind, lines: projectLines(f.geometry) })),
      rail: F.rail.map(f => ({ kind: f.properties.kind, lines: projectLines(f.geometry) }))
    };
  }

  const CAP_ALL = ['bg', 'landcover', 'greenfill', 'landuse', 'water', 'buildings', 'roads', 'boundaries'];
  const NOT_GREEN = ['!', ['in', ['get', 'kind'], ['literal', GREEN_KINDS]]];
  const IS_RAIL = ['==', ['get', 'kind'], 'rail'];
  const NOT_RAIL = ['!=', ['get', 'kind'], 'rail'];

  function copyCanvas(src) {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  }

  // نلتقط الخريطة نفسها بالضبط، ونخلي ظاهر بس الطبقات المطلوبة
  function captureMap(show, filters) {
    CAP_ALL.forEach(id => { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', show.includes(id) ? 'visible' : 'none'); });
    ['pois', 'places-labels', 'ext-landuse', 'ext-water', 'ext-buildings'].forEach(id => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
    });
    ['landuse', 'roads'].forEach(id => { if (map.getLayer(id)) map.setFilter(id, filters[id] || null); });
    return new Promise(resolve => {
      const t = setTimeout(() => resolve(copyCanvas(map.getCanvas())), 6000);
      map.once('idle', () => { clearTimeout(t); resolve(copyCanvas(map.getCanvas())); });
      map.triggerRepaint();
    });
  }

  function resetCaptureState() {
    ['landuse', 'roads'].forEach(id => { if (map.getLayer(id)) map.setFilter(id, null); });
    applyVisibility();
    map.triggerRepaint();
  }

  async function buildPlanes() {
    const b = geomBbox(studyPoly.geometry);
    const mapBox = gid('mapCanvas');
    const wasHidden = mapBox.classList.contains('hidden');
    if (wasHidden) mapBox.classList.remove('hidden');
    map.resize();
    const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight;
    const fits = z => {
      const a = mercPx(b[0], b[1], z), c = mercPx(b[2], b[3], z);
      return (c[0] - a[0]) <= W * 0.92 && (a[1] - c[1]) <= H * 0.92;
    };
    let Z = 14;
    while (Z > 8 && !fits(Z)) Z -= 0.25;
    setShapeVisible(false);
    const centerPt = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];

    // نخفي عرض الخريطة بصرياً (visibility، مو display) طول فترة التجهيز، حتى ما يحس
    // المستخدم بوميض/تعليق من القفزات المتتالية بين مربعات جمع البيانات — بينما تبقى
    // الخريطة شغالة بالخلفية بنفس القياس تماماً (علشان الإسقاط يطلع مضبوط).
    const prevVisibility = mapBox.style.visibility;
    mapBox.style.visibility = 'hidden';

    // أولاً: نجمع البيانات (مباني، مساحات خضراء...) على زوم عالٍ ومفصّل عبر كامل منطقة
    // الدراسة، بعدين نرجع الكاميرا لزوم التأطير Z لالتقاط لقطات الشاشة وإسقاط الإحداثيات.
    const rawFeat = await gatherFeaturesTiled(b);
    map.jumpTo({ center: centerPt, zoom: Z, pitch: 0, bearing: 0 });
    await waitTiles();
    plannerFn = c => { const p = map.project(c); return [p.x, p.y]; };

    setLoaderText('جاري تحليل المباني والمساحات…');
    const feat = buildFeat(rawFeat);
    const cap = {};
    setLoaderText('جاري التقاط طبقات الخريطة…');
    cap.base = await captureMap(CAP_ALL, {});
    cap.buildings = await captureMap(['buildings'], {});
    cap.green = await captureMap(['landcover', 'greenfill'], {});
    cap.urban = await captureMap(['landuse'], { landuse: NOT_GREEN });
    cap.water = await captureMap(['water'], {});
    cap.streets = await captureMap(['roads'], { roads: NOT_RAIL });
    cap.rail = await captureMap(['roads'], { roads: IS_RAIL });
    resetCaptureState();
    mapBox.style.visibility = prevVisibility;

    const ring = studyPoly.geometry.coordinates[0].slice(0, -1);
    const lon = ring.reduce((s, p) => s + p[0], 0) / ring.length;
    const lat = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    studyData = {
      W, H, lat, lon, Z,
      tex: cap.base.width / W,
      ppm: (TILE_PX * Math.pow(2, Z)) / (40075016.686 * Math.cos((lat * Math.PI) / 180)),
      ringPlate: projectPoints(studyPoly.geometry.coordinates[0]),
      feat, cap, layers: {}, outline: null, cx: 0, cy: 0, pw: W
    };
    setLoaderText('جاري رسم الطبقات…');
    if (wasHidden) mapBox.classList.add('hidden');
    paintPlanes();
  }



  function paintOne(id, cardShape = null) {
    const P = studyData;
    if (!P) return;
    const T = P.tex;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(P.W * T));
    cv.height = Math.max(1, Math.round(P.H * T));
    const ctx = cv.getContext('2d');
    ctx.setTransform(T, 0, 0, T, 0, 0);
    paintLayer(ctx, id, P);
    const mk = document.createElement('canvas');
    mk.width = cv.width; mk.height = cv.height;
    const mctx = mk.getContext('2d');
    mctx.setTransform(T, 0, 0, T, 0, 0);
    mctx.fillStyle = '#ffffff';
    if (cardShape) {
      // لوحات Unfold مستقلة الشكل، مع الإبقاء على قصّها داخل منطقة الدراسة الأصلية.
      mctx.save();
      pathPts(mctx, P.ringPlate);
      mctx.clip();
      pathPts(mctx, makeCardOutline(cardShape));
      mctx.clip();
      mctx.fillRect(0, 0, P.W, P.H);
      mctx.restore();
    } else {
      mctx.filter = studyShape === 'organic' ? `blur(${Math.round(Math.min(P.W, P.H) * 0.035)}px)` : 'none';
      pathPts(mctx, P.outline);
      mctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mk, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    P.layers[cardShape ? `${id}:${cardShape}` : id] = cv;
  }

  function repaintLayerCanvases(id) {
    paintOne(id);
    paintOne(id, 'circle');
    paintOne(id, 'square');
  }

  function getLayerCanvas(def) {
    const P = studyData;
    if (!P) return null;
    if (studyMode !== 'unfold') return P.layers[def.id];
    const shape = def.cardShape || 'circle';
    const key = `${def.id}:${shape}`;
    if (!P.layers[key]) paintOne(def.id, shape);
    return P.layers[key];
  }

  function drawShadows(ctx, P) {
    const { alt, az } = sunPos(sunHour);
    if (alt <= 0.03) return;
    const tanA = Math.tan(alt);
    const dx = -Math.sin(az), dy = Math.cos(az);
    ctx.fillStyle = 'rgba(15,23,42,0.32)';
    P.feat.buildings.forEach(b => {
      const len = (b.h * P.ppm * VERT) / tanA;
      const vx = dx * len, vy = dy * len;
      const r = b.ring, n = r.length;
      for (let i = 0; i < n - 1; i++) {
        const p = r[i], q = r[i + 1];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
        ctx.lineTo(q[0] + vx, q[1] + vy); ctx.lineTo(p[0] + vx, p[1] + vy);
        ctx.closePath(); ctx.fill();
      }
    });
  }

  function paintLayer(ctx, id, P) {
    const st = STYLES[currentStyle];
    const col = st.plane, mp = st.map;
    const F = P.feat;
    const fillList = (list, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      pathPolys(ctx, list);
      ctx.fill('evenodd');
      ctx.globalAlpha = 1;
    };
    if (id === 'base') {
      ctx.fillStyle = mp.bg;
      ctx.fillRect(0, 0, P.W, P.H);
      fillList(F.green, mp.landcover, 1);
      fillList(F.urban, mp.landuse, 1);
      fillList(F.water, mp.water, 1);
      ctx.strokeStyle = mp.boundaries;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3, 2]);
      F.boundaries.forEach(line => { pathLine(ctx, line); ctx.stroke(); });
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
      ctx.strokeStyle = mp.roads;
      F.roadsAll.forEach(r => {
        ctx.lineWidth = (ROAD_PX[r.kind] || 1) * 1.4;
        r.lines.forEach(line => { pathLine(ctx, line); ctx.stroke(); });
      });
      fillList(F.buildings.map(b => [b.ring]), mp.buildings, 0.95);
      return;
    }
    if (id === 'green') return fillList(F.green, col.green, 0.85);
    if (id === 'urban') return fillList(F.urban, col.urban, 0.8);
    if (id === 'water') return fillList(F.water, col.water, 0.85);
    if (id === 'buildings') {
      drawShadows(ctx, P);
      return fillList(F.buildings.map(b => [b.ring]), col.buildings, 0.95);
    }
    if (id === 'streets' || id === 'rail') {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = col[id];
      ctx.setLineDash(id === 'rail' ? [4, 3] : []);
      (id === 'streets' ? F.streets : F.rail).forEach(r => {
        ctx.lineWidth = id === 'rail' ? 1.3 : (ROAD_PX[r.kind] || 1);
        r.lines.forEach(line => { pathLine(ctx, line); ctx.stroke(); });
      });
      ctx.setLineDash([]);
    }
  }

  function drawPrisms(ctx, m, L, col) {
    const P = studyData;
    const { alt, az } = sunPos(sunHour);
    const sunV = [Math.sin(az), -Math.cos(az)];
    const light = Math.max(0, Math.sin(alt));
    const vz = L.S * P.ppm * VERT * 2 * L.sinE;
    const items = P.feat.buildings.map(b => {
      const base = b.ring.map(p => applyAff(m, p[0], p[1]));
      const top = base.map(p => [p[0], p[1] - b.h * vz]);
      const cx = b.ring.reduce((s, p) => s + p[0], 0) / b.ring.length;
      const cy = b.ring.reduce((s, p) => s + p[1], 0) / b.ring.length;
      const depth = base.reduce((s, p) => s + p[1], 0) / base.length;
      return { b, base, top, cx, cy, depth };
    }).sort((a, c) => a.depth - c.depth);
    ctx.save();
    ctx.globalAlpha = studyAlpha;
    items.forEach(it => {
      const { b, base, top } = it;
      const n = b.ring.length;
      for (let i = 0; i < n - 1; i++) {
        const p = b.ring[i], q = b.ring[i + 1];
        let nx = q[1] - p[1], ny = -(q[0] - p[0]);
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        if ((mx - it.cx) * nx + (my - it.cy) * ny < 0) { nx = -nx; ny = -ny; }
        const ln = Math.hypot(nx, ny) || 1;
        nx /= ln; ny /= ln;
        const lam = Math.max(0, nx * sunV[0] + ny * sunV[1]);
        const ov = 0.15 + 0.5 * (1 - light * lam);
        ctx.beginPath();
        ctx.moveTo(base[i][0], base[i][1]); ctx.lineTo(base[i + 1][0], base[i + 1][1]);
        ctx.lineTo(top[i + 1][0], top[i + 1][1]); ctx.lineTo(top[i][0], top[i][1]);
        ctx.closePath();
        ctx.fillStyle = col.buildings; ctx.fill();
        ctx.fillStyle = `rgba(0,0,0,${ov.toFixed(3)})`; ctx.fill();
      }
      fillPts(ctx, top, col.buildings);
      ctx.fillStyle = `rgba(255,255,255,${(0.08 + 0.2 * light).toFixed(3)})`;
      ctx.fill();
    });
    ctx.restore();
  }

  function setupCanvasDrag() {
    const cv = gid('studyCanvas');
    let down = null, timer = null, moved = false, mode = 'pan', dragId = null, lx = 0, ly = 0;
    // زر السكرول (الأوسط) وزر الفأرة اليمين: كلاهما يلفّان الشكل حوالينا بفضاء 3D
    cv.addEventListener('mousedown', e => { if (e.button === 1 || e.button === 2) e.preventDefault(); });
    cv.addEventListener('contextmenu', e => { if (studyActive) e.preventDefault(); });
    cv.addEventListener('pointerdown', e => {
      if (!studyActive) return;
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let hit = null;
      for (let i = studyHits.length - 1; i >= 0; i--) {
        if (inPoly(x, y, studyHits[i].pts)) { hit = studyHits[i].id; break; }
      }
      down = { cx: e.clientX, cy: e.clientY, hit };
      lx = e.clientX; ly = e.clientY;
      moved = false;
      dragId = null;
      clearTimeout(timer);
      if (e.button === 1 || e.button === 2) {
        mode = 'orbit';
        cv.style.cursor = 'move';
      } else if (studyMode === 'unfold' && hit) {
        // في Unfold يبدأ تحريك اللوحة مباشرةً بالسحب، دون انتظار الضغط المطوّل.
        mode = 'layer';
        dragId = hit;
        studySel = dragId;
        cv.style.cursor = 'grabbing';
        renderPanel();
      } else {
        mode = 'pan';
        timer = setTimeout(() => {
          if (down && !moved && down.hit) {
            mode = 'layer';
            dragId = down.hit;
            studySel = dragId;
            cv.style.cursor = 'grabbing';
            renderPanel();
            renderStudy();
          }
        }, 350);
      }
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      if (mode === 'orbit') {
        studyRot += dx * 0.01;
        studyElev = Math.max(10, Math.min(80, studyElev - dy * 0.25));
        renderStudy();
        return;
      }
      if (!moved && Math.hypot(e.clientX - down.cx, e.clientY - down.cy) > 5) { moved = true; clearTimeout(timer); }
      if (mode === 'layer' && dragId) {
        const o = studyOff[dragId] || { x: 0, y: 0 };
        studyOff[dragId] = { x: o.x + dx, y: o.y + dy };
        renderStudy();
      } else if (moved) {
        studyPan.x += dx; studyPan.y += dy;
        renderStudy();
      }
    });
    const end = () => {
      clearTimeout(timer);
      if (down && !moved && down.hit && mode !== 'orbit') { studySel = down.hit; renderPanel(); }
      down = null; mode = 'pan'; dragId = null;
      cv.style.cursor = '';
      renderStudy();
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      studyZoom = Math.max(0.3, Math.min(5, studyZoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
      renderStudy();
    }, { passive: false });
  }

  // ---- الشمس: موقع الشمس حسب الوقت والتاريخ والمكان (توقيت سوريا UTC+3) ----
  function sunPos(hour) {
    const lat = studyData ? studyData.lat : 33.5;
    const lon = studyData ? studyData.lon : 36.3;
    const d = new Date();
    const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
    const decl = (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI * (284 + doy)) / 365);
    const solar = hour + (lon - 45) / 15;
    const H = ((solar - 12) * Math.PI) / 12;
    const phi = (lat * Math.PI) / 180;
    const sinAlt = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(H);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const azS = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));
    let az = azS + Math.PI;
    az = ((az % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return { alt, az };
  }

  function fmtTime(h) {
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return String(hh).padStart(2, '0') + ':' + String(mm === 60 ? 0 : mm).padStart(2, '0');
  }

  function updateMapLight() {
    if (!map || !map.isStyleLoaded()) return;
    const { alt, az } = sunPos(sunHour);
    map.setLight({ anchor: 'map', position: [1.15, (az * 180) / Math.PI, 90 - (alt * 180) / Math.PI], intensity: 0.45 });
  }

  // ---- رسم الطبقات كألواح 2D على مستوى الأرض ----
  const projectLinesFromFeat = f => f.__plan || [];


  function computeOutline() {
    const P = studyData;
    const r = P.ringPlate;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    r.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    P.cx = (x0 + x1) / 2; P.cy = (y0 + y1) / 2;
    P.pw = x1 - x0; P.ph = y1 - y0; P.cardSize = Math.min(P.pw, P.ph);
    P.bounds = { x0, x1, y0, y1 };
    if (studyShape === 'circle') {
      const rad = P.cardSize / 2;
      P.outline = Array.from({ length: 72 }, (_, k) => {
        const t = (2 * Math.PI * k) / 72;
        return [P.cx + rad * Math.cos(t), P.cy + rad * Math.sin(t)];
      });
    } else {
      P.outline = r;
    }
  }

  // شكل اللوحة المستقل في Unfold: دائرة أو مربع حقيقي، متمركز حول منطقة الدراسة.
  function makeCardOutline(shape = 'circle') {
    const P = studyData;
    const half = (P.cardSize || Math.min(P.pw, P.ph)) / 2;
    if (shape === 'square') {
      return [
        [P.cx - half, P.cy - half], [P.cx + half, P.cy - half],
        [P.cx + half, P.cy + half], [P.cx - half, P.cy + half]
      ];
    }
    const rad = half;
    return Array.from({ length: 72 }, (_, k) => {
      const t = (2 * Math.PI * k) / 72;
      return [P.cx + rad * Math.cos(t), P.cy + rad * Math.sin(t)];
    });
  }

  function getLayerOutline(def) {
    if (studyMode === 'unfold') return makeCardOutline(def.cardShape || 'circle');
    return studyData.outline;
  }


  function paintPlanes() {
    computeOutline();
    stack.forEach(def => paintOne(def.id));
  }


  // ---- التحويل: كل طبقة تأخذ ميلاً وموقعاً حسب الوضع ----
  function affineFor(rank, L) {
    if (studyMode === 'unfold') {
      // شبكة من ثلاثة أعمدة؛ يتم توسيط الصف الأخير إذا لم يكتمل بثلاث لوحات.
      const cols = 3;
      const rows = Math.max(1, Math.ceil(L.count / cols));
      const row = Math.floor(rank / cols);
      const itemsInRow = row === rows - 1 ? ((L.count - 1) % cols) + 1 : cols;
      const startCol = row === rows - 1 ? (cols - itemsInRow) / 2 : 0;
      const col = (rank % cols) + startCol;
      const stepX = L.cardSize + L.gridGapX;
      const stepY = L.cardSize + L.gridGapY;
      return [L.S, 0, 0, L.S,
        L.offX + col * stepX * L.S - L.S * L.cx,
        L.offY + row * stepY * L.S - L.S * L.cy];
    }
    const c = Math.cos(L.rot), s = Math.sin(L.rot);
    const a = L.S * C30 * (c - s), cc = -L.S * C30 * (c + s);
    const b = L.S * L.sinE * (c + s), d = L.S * L.sinE * (c - s);
    let e = L.offX - a * L.cx - cc * L.cy;
    let f = L.offY - b * L.cx - d * L.cy;
    if (studyMode === 'stack') f -= rank * L.gap;
    else { e += rank * L.gap * 0.25; f -= rank * L.gap; }
    return [a, b, cc, d, e, f];
  }

  function computeLayout(act, cw, ch) {
    const P = studyData;
    const isUnfold = studyMode === 'unfold';
    const L = {
      rot: isUnfold ? 0 : studyRot, cx: P.cx, cy: P.cy, gap: studyGap,
      pw: P.pw, ph: P.ph, cardSize: P.cardSize, count: act.length,
      gridGapX: 90, gridGapY: 130, S: 1, offX: 0, offY: 0,
      sinE: Math.sin(studyElev * Math.PI / 180)
    };
    const extents = () => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      act.forEach((def, r) => {
        const m = affineFor(r, L);
        getLayerOutline(def).forEach(([x, y]) => {
          const [X, Y] = applyAff(m, x, y);
          if (X < x0) x0 = X; if (X > x1) x1 = X;
          if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
        });
      });
      if (!isFinite(x0)) { x0 = 0; x1 = 1; y0 = 0; y1 = 1; }
      return { x0, x1, y0, y1 };
    };
    const availW = Math.max(200, cw - (isUnfold ? 56 : 300));
    const availH = Math.max(200, ch - (isUnfold ? 145 : 150));
    let ex = extents();
    const w = Math.max(1, ex.x1 - ex.x0), h = Math.max(1, ex.y1 - ex.y0);
    L.S = Math.max(0.02, Math.min(availW / w, availH / h)) * studyZoom;
    ex = extents();
    if (isUnfold) {
      L.offX = cw / 2 - (ex.x0 + ex.x1) / 2;
      L.offY = (ch - 90) / 2 - (ex.y0 + ex.y1) / 2;
    } else {
      L.offX = (cw - 260) / 2 - (ex.x0 + ex.x1) / 2;
      L.offY = (ch - 90) / 2 + 10 - (ex.y0 + ex.y1) / 2;
    }
    L.offX += studyPan.x;
    L.offY += studyPan.y;
    return L;
  }


  function renderStudy() {
    if (!studyActive || !studyData) return;
    const cv = gid('studyCanvas');
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    const dpr = cv.width / cw;
    const ctx = cv.getContext('2d');
    const col = STYLES[currentStyle].plane;
    const P = studyData;
    const textCol = isDarkHex(col.bg) ? '#e2e8f0' : '#0f172a';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = col.bg;
    ctx.fillRect(0, 0, cw, ch);

    const act = activeLayers();
    const L = computeLayout(act, cw, ch);
    const organic = studyMode !== 'unfold' && studyShape === 'organic';
    studyHits = [];
    const anchors = [];

    act.forEach((def, rank) => {
      const m = affineFor(rank, L);
      const off = studyOff[def.id] || { x: 0, y: 0 };
      m[4] += off.x;
      m[5] += off.y;
      const panelOutline = getLayerOutline(def);
      const pts = panelOutline.map(([x, y]) => applyAff(m, x, y));
      if (!organic) {
        if (studyMode !== 'unfold') {
          ctx.save();
          ctx.globalAlpha = studyAlpha;
          fillPts(ctx, pts.map(p => [p[0], p[1] + 5]), col.edge);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = studyAlpha;
        ctx.shadowColor = 'rgba(15,23,42,0.22)';
        ctx.shadowBlur = 16; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 14;
        fillPts(ctx, pts, col.face);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = studyAlpha;
      ctx.setTransform(dpr * m[0], dpr * m[1], dpr * m[2], dpr * m[3], dpr * m[4], dpr * m[5]);
      const layerCanvas = getLayerCanvas(def);
      if (layerCanvas) ctx.drawImage(layerCanvas, 0, 0, P.W, P.H);
      ctx.restore();

      // قصّ مجسّمات المباني على نفس حدود اللوح بعد تطبيق التحويل والإزاحة.
      // يجب أن يطابق هذا القناع حدود البليت المختار (مربع/دائرة/رسم حر)،
      // لأن رسم الـ3D يأتي بعد رسم صورة الطبقة المقصوصة ولا يرث قناعها تلقائياً.
      if (def.id === 'buildings' && def.threeD && studyMode !== 'unfold') {
        ctx.save();
        pathPts(ctx, pts);
        ctx.clip();
        drawPrisms(ctx, m, L, { buildings: STYLES[currentStyle].map.buildings });
        ctx.restore();
      }

      if (!organic) {
        pathPts(ctx, pts);
        ctx.lineWidth = def.id === studySel ? 2.5 : 1;
        ctx.strokeStyle = def.id === studySel ? colorOf(def.id) : 'rgba(71,85,105,0.45)';
        ctx.stroke();
      }

      let ax = pts[0];
      if (studyMode === 'unfold') pts.forEach(p => { if (p[1] > ax[1]) ax = p; });
      else pts.forEach(p => { if (p[0] > ax[0]) ax = p; });
      anchors.push({ def, ax, color: colorOf(def.id) });
      studyHits.push({ id: def.id, pts });
    });

    // الأسماء مرتبطة بأماكن الطبقات، فتتحرك معها
    anchors.forEach((a, i) => {
      const no = String(i + 1).padStart(2, '0');
      if (studyMode === 'unfold') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = '700 11px monospace';
        ctx.fillStyle = a.color;
        ctx.fillText(no, a.ax[0], a.ax[1] + 10);
        ctx.font = '600 12px Cairo, Tajawal, sans-serif';
        ctx.fillStyle = textCol;
        ctx.fillText(a.def.label, a.ax[0], a.ax[1] + 26);
        return;
      }
      const labelX = cw - 210;
      ctx.strokeStyle = a.color;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(a.ax[0] + 4, a.ax[1]); ctx.lineTo(labelX - 14, a.ax[1]); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.arc(a.ax[0], a.ax[1], 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(labelX - 14, a.ax[1], 3, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '700 12px monospace';
      ctx.fillText(no, labelX, a.ax[1]);
      ctx.font = '600 12px Cairo, Tajawal, sans-serif';
      ctx.fillStyle = textCol;
      ctx.fillText(a.def.label, labelX + 28, a.ax[1]);
    });

    // العنوان وإحداثيات المنطقة
    const cxT = studyMode === 'unfold' ? cw / 2 : (cw - 260) / 2;
    const { alt } = sunPos(sunHour);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = textCol;
    ctx.font = '800 20px Cairo, Tajawal, sans-serif';
    ctx.fillText((studyName || 'منطقة الدراسة').toUpperCase(), cxT, ch - 42);
    ctx.globalAlpha = 0.65;
    ctx.font = '500 10px monospace';
    ctx.fillText(`${act.length}-LAYER URBAN ANATOMY · ${P.lat.toFixed(4)}°, ${P.lon.toFixed(4)}° · SUN ${fmtTime(sunHour)}`, cxT, ch - 22);
    ctx.globalAlpha = 1;
  }

  function sizeStage() {
    const cv = gid('studyCanvas');
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(cv.clientWidth * dpr);
    cv.height = Math.round(cv.clientHeight * dpr);
  }

  function renderPanel() {
    const list = gid('studyList');
    if (!list) return;
    const showCardShapes = studyMode === 'unfold';
    const hint = gid('studyUnfoldHint');
    if (hint) hint.classList.toggle('hidden', !showCardShapes);
    list.innerHTML = stack.map((_, i) => i).reverse().map(i => {
      const l = stack[i];
      const sel = l.id === studySel;
      const threeRow = l.id === 'buildings'
        ? `<label class="flex items-center gap-1 text-[10px] font-bold text-slate-600 cursor-pointer"><input type="checkbox" data-3d="${i}" ${l.threeD ? 'checked' : ''} class="w-3.5 h-3.5 accent-blue-600" />3D</label>`
        : '';
      const shapeControls = showCardShapes ? `
        <span class="text-[9px] font-bold text-slate-500">الشكل</span>
        <button type="button" data-card-shape="circle" data-layer-id="${l.id}" title="لوحة دائرية" aria-label="لوحة دائرية" class="w-6 h-6 rounded-md border ${l.cardShape === 'circle' ? 'border-blue-500 bg-blue-100 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500'}"><i class="fa-regular fa-circle text-[11px]"></i></button>
        <button type="button" data-card-shape="square" data-layer-id="${l.id}" title="لوحة مربعة" aria-label="لوحة مربعة" class="w-6 h-6 rounded-md border ${l.cardShape === 'square' ? 'border-blue-500 bg-blue-100 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500'}"><i class="fa-regular fa-square text-[11px]"></i></button>` : '';
      return `
        <div data-row="${i}" class="flex flex-wrap items-center gap-1.5 px-2 py-2 rounded-xl border cursor-pointer ${sel ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'}">
          <input type="checkbox" data-toggle="${i}" ${l.on ? 'checked' : ''} class="w-4 h-4 accent-blue-600 cursor-pointer" />
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${colorOf(l.id)}"></span>
          <span class="flex-1 min-w-[70px] text-xs font-bold text-slate-800">${l.label}</span>
          ${shapeControls}
          ${threeRow}
          <button type="button" data-up="${i}" ${i === stack.length - 1 ? 'disabled' : ''} title="رفع الطبقة" class="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"><i class="fa-solid fa-arrow-up text-[10px]"></i></button>
          <button type="button" data-down="${i}" ${i === 0 ? 'disabled' : ''} title="خفض الطبقة" class="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"><i class="fa-solid fa-arrow-down text-[10px]"></i></button>
        </div>`;
    }).join('');
  }

  function updateSegments() {
    document.querySelectorAll('[data-smode]').forEach(b => {
      const on = b.dataset.smode === studyMode;
      b.className = 'px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ' + (on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300');
    });
    const unfoldHint = gid('studyUnfoldHint');
    if (unfoldHint) unfoldHint.classList.toggle('hidden', studyMode !== 'unfold');
    const stage = gid('studyCanvas');
    if (stage) stage.style.cursor = studyMode === 'unfold' ? 'grab' : '';
    document.querySelectorAll('[data-sshape]').forEach(b => {
      const on = b.dataset.sshape === studyShape;
      b.className = 'px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ' + (on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300');
    });
  }

  function moveLayer(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= stack.length) return;
    [stack[i], stack[j]] = [stack[j], stack[i]];
    renderStudy();
    renderPanel();
  }

  function onStudyClick(e) {
    if (!studyActive) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = null;
    for (let i = studyHits.length - 1; i >= 0; i--) {
      if (inPoly(x, y, studyHits[i].pts)) { hit = studyHits[i].id; break; }
    }
    studySel = hit;
    renderStudy();
    renderPanel();
  }

  function exportStudy() {
    if (!studyActive) return;
    const cv = gid('studyCanvas');
    cv.width = cv.clientWidth * 2;
    cv.height = cv.clientHeight * 2;
    renderStudy();
    cv.toBlob(blob => {
      if (blob) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'urban-anatomy.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      }
      sizeStage();
      renderStudy();
    }, 'image/png');
  }

  function waitIdle() {
    return new Promise(resolve => {
      const t = setTimeout(resolve, 6000);
      map.once('idle', () => { clearTimeout(t); resolve(); });
    });
  }

  // ---- الدوران البطيء ----
  function rotTick(t) {
    if (!studyRotOn) return;
    const dt = lastFrame ? (t - lastFrame) / 1000 : 0;
    lastFrame = t;
    studyRot += (studyRotSpeed * Math.PI / 180) * dt;
    renderStudy();
    studyRaf = requestAnimationFrame(rotTick);
  }

  function setRotating(on) {
    studyRotOn = on;
    lastFrame = 0;
    if (on) studyRaf = requestAnimationFrame(rotTick);
    else if (studyRaf) cancelAnimationFrame(studyRaf);
    const btn = gid('studyRotBtn');
    if (btn) btn.innerHTML = on ? '<i class="fa-solid fa-pause ml-1"></i> إيقاف الدوران' : '<i class="fa-solid fa-rotate ml-1"></i> لفّ ببطء';
  }

  // ---- الشمس: تحديث الخريطة والدراسة معاً ----
  function setSun(h, src) {
    sunHour = h;
    const label = fmtTime(h);
    const sv = gid('studySunVal'), mv = gid('mapSunVal');
    if (sv) sv.textContent = label;
    if (mv) mv.textContent = label;
    if (src !== 'map' && gid('mapSun')) gid('mapSun').value = h;
    if (src !== 'study' && gid('studySun')) gid('studySun').value = h;
    updateMapLight();
    if (studyActive && studyData) repaintLayerCanvases('buildings');
    renderStudy();
  }

  function setMap3D(on) {
    map3dOn = on;
    if (map && map.getLayer('ext-buildings')) {
      map.setPaintProperty('ext-buildings', 'fill-extrusion-base', 0);
      map.setPaintProperty('ext-buildings', 'fill-extrusion-height', ['coalesce', ['get', 'height'], 15]);
      if (on && map.getZoom() < 13) map.easeTo({ zoom: 13.5, pitch: 45, duration: 600 });
      else map.easeTo({ pitch: on ? 45 : 0, duration: 500 });
    }
    applyVisibility();
  }

  function updateMapStyle() {
    if (!map || !map.getLayer('bg')) return;
    const t = STYLES[currentStyle].map;
    map.setPaintProperty('bg', 'background-color', t.bg);
    map.setPaintProperty('landcover', 'fill-color', t.landcover);
    map.setPaintProperty('greenfill', 'fill-color', t.landcover);
    map.setPaintProperty('landuse', 'fill-color', t.landuse);
    map.setPaintProperty('water', 'fill-color', t.water);
    map.setPaintProperty('buildings', 'fill-color', t.buildings);
    map.setPaintProperty('roads', 'line-color', t.roads);
    map.setPaintProperty('boundaries', 'line-color', t.boundaries);
    map.setPaintProperty('places-labels', 'text-color', t.text);
    map.setPaintProperty('places-labels', 'text-halo-color', t.halo);
  }

  async function applyStyle(key) {
    if (!STYLES[key]) return;
    currentStyle = key;
    updateMapStyle();
    if (studyActive && !studyBusy) {
      studyBusy = true;
      try { await buildPlanes(); } catch (e) { console.error('[style]', e); }
      studyBusy = false;
      renderStudy();
      renderPanel();
    }
  }

  function syncStackFromMap() {
    stack.forEach(l => {
      const key = MAP_LAYER_OF[l.id];
      l.on = key === 'base' ? true : !!state.checked[key];
    });
  }

  function setMapBoxesVisible(v) {
    ['mapLayersBox', 'mapControlsBox'].forEach(id => {
      const el = gid(id);
      if (el) el.classList.toggle('hidden', !v);
    });
  }

  function setLoaderText(t) { const el = gid('studyLoaderText'); if (el) el.textContent = t; }
  function showLoader(on, text) {
    const L = gid('studyLoader');
    if (!L) return;
    if (text) setLoaderText(text);
    const tok = (Number(L.dataset.tok) || 0) + 1;
    L.dataset.tok = String(tok);
    if (on) {
      L.classList.remove('hidden');
      void L.offsetWidth;
      L.style.opacity = '1';
    } else {
      L.style.opacity = '0';
      setTimeout(() => { if (L.dataset.tok === String(tok)) L.classList.add('hidden'); }, 520);
    }
  }

  async function startStudy() {
    if (!map || !studyPoly) { flash('ارسم شكل المنطقة أولاً.'); return; }
    if (studyActive || studyBusy) return;
    if (drawing) cancelDraw();
    studyBusy = true;
    const btn = gid('studyBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin ml-1"></i> جاري تجهيز الطبقات…';
    showLoader(true, 'جاري جمع بيانات المنطقة…');
    try {
      if(pendingStudyStack){stack=pendingStudyStack;pendingStudyStack=null;}else{syncStackFromMap();}
      await buildPlanes();
      studyActive = true;
      studySel = null;
      setLoaderText('جاري تجهيز المشهد…');
      const stCv = gid('studyCanvas');
      stCv.style.opacity = '0';
      stCv.classList.remove('hidden');
      gid('studyPanel').classList.remove('hidden');
      setMapBoxesVisible(false);
      sizeStage();
      updateSegments();
      renderPanel();
      renderStudy();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      stCv.style.opacity = '1';
      showLoader(false);
      setTimeout(() => { if (studyActive) gid('mapCanvas').classList.add('hidden'); }, 550);
    } catch (err) {
      showLoader(false);
      console.error('[study]', err);
      flash('تعذّر تجهيز الطبقات. تأكد من اتصال الإنترنت وحاول مرة ثانية.', 6000);
    } finally {
      studyBusy = false;
      btn.innerHTML = '<i class="fa-solid fa-layer-group ml-1"></i> ابدأ الدراسة';
      updateToolUI();
    }
  }

  function stopStudy() {
    if (!studyActive) return;
    setRotating(false);
    studyActive = false;
    studyData = null;
    gid('studyCanvas').classList.add('hidden');
    gid('studyPanel').classList.add('hidden');
    gid('mapCanvas').classList.remove('hidden');
    setMapBoxesVisible(true);
    setShapeVisible(true);
    if (map) { map.resize(); applyVisibility(); }
    updateToolUI();
  }

  function setupStudyPanel() {
    const list = gid('studyList');
    list.addEventListener('click', e => {
      const cardShape = e.target.closest('[data-card-shape]');
      if (cardShape) {
        const layer = stack.find(l => l.id === cardShape.dataset.layerId);
        if (!layer) return;
        layer.cardShape = cardShape.dataset.cardShape;
        if (studyData) paintOne(layer.id, layer.cardShape);
        renderPanel();
        renderStudy();
        return;
      }
      const up = e.target.closest('[data-up]');
      const dn = e.target.closest('[data-down]');
      if (up) { moveLayer(Number(up.dataset.up), 1); return; }
      if (dn) { moveLayer(Number(dn.dataset.down), -1); return; }
      if (e.target.closest('input[type="checkbox"]')) return;
      const row = e.target.closest('[data-row]');
      if (row) {
        studySel = stack[Number(row.dataset.row)].id;
        renderStudy();
        renderPanel();
      }
    });
    list.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.toggle !== undefined) {
        stack[Number(t.dataset.toggle)].on = t.checked;
      } else if (t.dataset['3d'] !== undefined) {
        const l = stack[Number(t.dataset['3d'])];
        l.threeD = t.checked;
        if (studyData) repaintLayerCanvases('buildings');
      } else return;
      renderStudy();
      renderPanel();
    });

    document.querySelectorAll('[data-smode]').forEach(b => b.addEventListener('click', () => {
      studyMode = b.dataset.smode;
      updateSegments();
      renderPanel();
      renderStudy();
    }));
    document.querySelectorAll('[data-sshape]').forEach(b => b.addEventListener('click', () => {
      studyShape = b.dataset.sshape;
      updateSegments();
      if (studyData) paintPlanes();
      renderStudy();
    }));

    gid('studyAlpha').addEventListener('input', e => { studyAlpha = Number(e.target.value) / 100; renderStudy(); });
    gid('studyGap').addEventListener('input', e => {
      studyGap = Number(e.target.value);
      gid('studyGapVal').textContent = studyGap + ' px';
      renderStudy();
    });
    gid('studyRotSpeed').addEventListener('input', e => {
      studyRotSpeed = Number(e.target.value);
      gid('studyRotSpeedVal').textContent = studyRotSpeed + ' °/ث';
    });
    gid('studyRotBtn').addEventListener('click', () => setRotating(!studyRotOn));
    gid('studyZoomIn').addEventListener('click', () => { studyZoom = Math.min(4, studyZoom * 1.2); renderStudy(); });
    gid('studyZoomOut').addEventListener('click', () => { studyZoom = Math.max(0.3, studyZoom / 1.2); renderStudy(); });
    gid('studySun').addEventListener('input', e => setSun(Number(e.target.value), 'study'));
    gid('studyBack').addEventListener('click', stopStudy);
    gid('studyReset').addEventListener('click', () => { studyPan = { x: 0, y: 0 }; studyOff = {}; studyZoom = 1; studyElev = 30; studyRot = 0; renderStudy(); });
    gid('studyExport').addEventListener('click', exportStudy);
    setupCanvasDrag();
    window.addEventListener('resize', () => { if (studyActive) { sizeStage(); renderStudy(); } });
  }

  // ---- الدبابيس ----
  function savePinsStore() {
    try { localStorage.setItem(PIN_KEY, JSON.stringify(pins)); } catch (e) { /* التخزين غير متاح */ }
  }
  function loadPinsStore() {
    try { return JSON.parse(localStorage.getItem(PIN_KEY)) || []; } catch (e) { return []; }
  }
  let pins = [];
  let pinMarkers = [];
  let pinMode = false;
  let pinsVisible = true;

  function updatePinCount() {
    const el = gid('pinCount');
    if (el) el.textContent = pins.length ? `${pins.length} دبوس · زر يمين على الدبوس للحذف` : 'لا توجد دبابيس بعد';
  }

  function makePinMarker(p) {
    const el = document.createElement('div');
    el.title = p.name;
    el.style.cssText = 'cursor:pointer;filter:drop-shadow(0 3px 4px rgba(15,23,42,.35));';
    el.innerHTML = PIN_SVG;
    el.style.display = pinsVisible ? '' : 'none';
    el.addEventListener('click', e => e.stopPropagation());
    el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); removePin(p.id); });
    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map);
    return { id: p.id, marker, el };
  }

  function addPin(lngLat) {
    const p = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: `منطقة مهمة ${pins.length + 1}`,
      lng: lngLat.lng, lat: lngLat.lat
    };
    pins.push(p);
    pinMarkers.push(makePinMarker(p));
    savePinsStore();
    updatePinCount();
  }

  function removePin(id) {
    pins = pins.filter(p => p.id !== id);
    const hit = pinMarkers.find(m => m.id === id);
    if (hit) hit.marker.remove();
    pinMarkers = pinMarkers.filter(m => m.id !== id);
    savePinsStore();
    updatePinCount();
  }

  function setPinsVisible(v) {
    pinsVisible = v;
    pinMarkers.forEach(m => { m.el.style.display = v ? '' : 'none'; });
    const btn = gid('pinsToggle');
    if (btn) btn.innerHTML = v ? '<i class="fa-solid fa-eye ml-1"></i> إخفاء الدبابيس' : '<i class="fa-solid fa-eye-slash ml-1"></i> إظهار الدبابيس';
  }

  function setPinMode(on) {
    if (on && drawing) cancelDraw();
    pinMode = on;
    const btn = gid('pinMode');
    if (btn) btn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ' +
      (on ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-700 border-slate-300');
    if (map) map.getCanvas().style.cursor = on ? 'copy' : '';
  }

  function setupPins() {
    pins = loadPinsStore();
    pinMarkers = pins.map(makePinMarker);
    updatePinCount();
    setPinsVisible(pinsVisible);
    setPinMode(false);

    gid('pinMode').addEventListener('click', () => setPinMode(!pinMode));
    gid('pinsToggle').addEventListener('click', () => setPinsVisible(!pinsVisible));
    gid('mapTheme').addEventListener('change', e => applyStyle(e.target.value));
    gid('map3d').addEventListener('change', e => setMap3D(e.target.checked));
    gid('mapSun').addEventListener('input', e => setSun(Number(e.target.value), 'map'));
    map.on('click', e => {
      if (!pinMode || drawing || studyActive) return;
      addPin(e.lngLat);
    });
    if (map.loaded()) { updateMapStyle(); updateMapLight(); }
    else map.once('load', () => { updateMapStyle(); updateMapLight(); });
  }

  const MAP_AUTO_KEY='hamido_map_autosave_v1';
  let pendingCamera=null, resumeStudyAfterLoad=false, mapAutoRestored=false, pendingStudyStack=null;
  function restoreMapAuto(){
    if(mapAutoRestored)return;mapAutoRestored=true;
    try{
      const d=JSON.parse(localStorage.getItem(MAP_AUTO_KEY)||'null');if(!d)return;
      if(d.state&&typeof d.state==='object'){
        state.iso=!!d.state.iso;state.gap=Number(d.state.gap)||120;
        state.checked={...state.checked,...(d.state.checked||{})};
      }
      if(Array.isArray(d.stack)){stack=d.stack;pendingStudyStack=d.studyActive?d.stack.map(item=>({...item})):null;}
      if(['stack','single'].includes(d.studyMode))studyMode=d.studyMode;
      if(typeof d.studyShape==='string')studyShape=d.studyShape;
      if(Number.isFinite(+d.studyAlpha))studyAlpha=d.studyAlpha;
      if(Number.isFinite(+d.studyGap))studyGap=d.studyGap;
      if(Number.isFinite(+d.studyZoom))studyZoom=d.studyZoom;
      if(Number.isFinite(+d.studyRot))studyRot=d.studyRot;
      if(Number.isFinite(+d.studyRotSpeed))studyRotSpeed=d.studyRotSpeed;
      if(Number.isFinite(+d.sunHour))sunHour=d.sunHour;
      map3dOn=!!d.map3dOn;studyName=String(d.studyName||'منطقة الدراسة');
      if(d.studyPoly&&d.studyPoly.type==='Feature')studyPoly=d.studyPoly;
      if(['poly','box','circle'].includes(d.shape))shape=d.shape;
      if(Array.isArray(d.drawPts))drawPts=d.drawPts;
      drawing=!!d.drawing;
      if(d.camera&&Array.isArray(d.camera.center))pendingCamera=d.camera;
      resumeStudyAfterLoad=!!d.studyActive&&!!studyPoly;
      if(d.studyPan)studyPan=d.studyPan;if(d.studyOff&&typeof d.studyOff==='object')studyOff=d.studyOff;
      if(Number.isFinite(+d.studyElev))studyElev=d.studyElev;
      const theme=d.currentStyle;if(theme&&STYLES[theme])currentStyle=theme;
    }catch(e){/* الإعداد الافتراضي يبقى متاحاً إذا كانت النسخة المحفوظة غير صالحة */}
  }
  function saveMapAuto(){
    if(!mapAutoRestored)return;
    try{
      const camera=map?{center:map.getCenter().toArray(),zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()}:pendingCamera;
      const data={state:{iso:state.iso,gap:state.gap,checked:state.checked},camera,shape,drawing,drawPts,studyPoly,studyActive,studyName,stack,studyMode,studyShape,studyAlpha,studyGap,studyZoom,studyRot,studyRotSpeed,sunHour,map3dOn,studyPan,studyOff,studyElev,currentStyle,pinsVisible:typeof pinsVisible==='boolean'?pinsVisible:true,mapTheme:gid('mapTheme')?.value||'classic'};
      localStorage.setItem(MAP_AUTO_KEY,JSON.stringify(data));
    }catch(e){/* الدبابيس تحفظ في مفتاح مستقل، ولا نوقف الخريطة عند فشل الحفظ */}
  }
  let mapSaveTimer=0;
  function scheduleMapAutoSave(){clearTimeout(mapSaveTimer);mapSaveTimer=setTimeout(saveMapAuto,450);}

  async function initMap() {
    if (map) return;
    restoreMapAuto();
    if (CONFIG.tilesUrl.includes('YOUR-SUBDOMAIN')) {
      showStatus('لم يُضبط رابط ملف الخريطة بعد. راجع إعدادات الوكيل.');
      return;
    }
    buildUI();
    setupTools();
    setupStudyPanel();
    if(gid('mapGap'))gid('mapGap').value=state.gap;
    if(gid('mapGapVal'))gid('mapGapVal').textContent=state.gap+' م';
    if(gid('mapTheme'))gid('mapTheme').value=currentStyle;
    if(gid('mapSun'))gid('mapSun').value=sunHour;
    if(gid('map3d'))gid('map3d').checked=map3dOn;
    if(gid('studyName'))gid('studyName').value=studyName;
    if(gid('studyAlpha'))gid('studyAlpha').value=Math.round(studyAlpha*100);
    if(gid('studyGap')){gid('studyGap').value=studyGap;if(gid('studyGapVal'))gid('studyGapVal').textContent=studyGap+' px';}
    if(gid('studyRotSpeed')){gid('studyRotSpeed').value=studyRotSpeed;if(gid('studyRotSpeedVal'))gid('studyRotSpeedVal').textContent=studyRotSpeed+' °/ث';}
    if(gid('studySun'))gid('studySun').value=sunHour;
    if(gid('studySunVal'))gid('studySunVal').textContent=fmtTime(sunHour);
    if(gid('mapSunVal'))gid('mapSunVal').textContent=fmtTime(sunHour);
    updateSegments();
    document.querySelectorAll('.shape-btn').forEach(b=>{const on=b.dataset.shape===shape;b.className='shape-btn px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border '+(on?'bg-blue-600 text-white border-blue-600':'bg-white text-slate-700 border-slate-300');});
    setMode(state.iso);
    try {
      await loadLibs();
    } catch (err) {
      showStatus('تعذّر تحميل مكتبة الخريطة. تحقق من اتصال الإنترنت.');
      return;
    }

    map = new maplibregl.Map({
      container: 'mapCanvas',
      style: buildStyle(),
      center: CONFIG.center,
      zoom: 5,
      maxPitch: 70,
      attributionControl: { compact: true }
    });
    attachDrawEvents();
    setupPins();
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('moveend', scheduleMapAutoSave);
    map.on('load', () => {
      if(pendingCamera){map.jumpTo(pendingCamera);pendingCamera=null;}
      else map.fitBounds(CONFIG.bounds, { padding: 24, duration: 0 });
      updateMapStyle();
      applyExplode(state.gap);
      applyVisibility();
      updateMapLight();
      if(studyPoly)showShape();
      if(drawing){map.getCanvas().style.cursor='crosshair';renderPreview();updateToolUI();}
      scheduleMapAutoSave();
      if(resumeStudyAfterLoad){resumeStudyAfterLoad=false;setTimeout(()=>startStudy(),250);}
    });

    map.on('error', e => {
      const msg = (e && e.error && e.error.message) || '';
      const fromSyria = e && e.sourceId === 'syria';
      if (!errorShown && (fromSyria || /fetch|pmtiles|range|cors/i.test(msg))) {
        errorShown = true;
        showStatus('تعذّر تحميل بيانات الخريطة. تأكد من إعداد رابط الوكيل (Proxy).');
      }
      console.warn('[map]', e && e.error ? e.error : e);
    });
  }

  // حفظ هادئ بعد التغييرات، مع إيقاف أي كتابة متكررة أثناء السحب.
  const mapSection=document.getElementById('view-map');
  if(mapSection){
    ['input','change','click','pointerup','keyup'].forEach(type=>mapSection.addEventListener(type,scheduleMapAutoSave,true));
    window.addEventListener('pagehide',saveMapAuto);
  }
  // تهيئة الخريطة عند فتح الصفحة لأول مرة، وإعادة حساب المقاس عند كل فتح لاحق
  const section = document.getElementById('view-map');
  if (section) {
    const observer = new MutationObserver(() => {
      if (section.classList.contains('active')) {
        if (!map) initMap();
        else map.resize();
      }
    });
    observer.observe(section, { attributes: true, attributeFilter: ['class'] });
    if (section.classList.contains('active')) initMap();
  }
})();
