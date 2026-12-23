/* Ask Hamido visitor guard: 3-day visitors may use every tool, but may not
   export/download/print or upload their own files. Screenshot deterrence is
   best-effort only: browsers cannot stop OS screenshots, screen recording,
   or photographing the screen. */
(function () {
  'use strict';
  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  var KEY = 'hamidoVisitorGuardUntil';

  function active() {
    try {
      var until = Number(localStorage.getItem(KEY) || 0);
      return until > Date.now();
    } catch (e) { return false; }
  }
  if (!active() || window.__hamidoVisitorGuardInstalled) return;
  window.__hamidoVisitorGuardInstalled = true;

  var EXPORT_RE = /(تصدير|تنزيل|تحميل|طباعة|حفظ\s*(ك|بصيغة|صورة|ملف|المشروع)|export|download|print|save\s*(as|image|file|pdf|png)|psd|dxf|dwg|ifc|obj|glb|csv)/i;
  var UPLOAD_RE = /(رفع|استيراد|فتح\s*ملف|upload|import\s*(file|json|dxf|image))/i;
  var FORMAT_RE = /^\s*(pdf|png|jpe?g|svg|dxf|dwg|ifc|obj|psd|csv|json|webp)\s*$/i;

  function topDoc() {
    try { return window.top.document; } catch (e) { return document; }
  }
  function showMessage(kind) {
    var doc = topDoc();
    var old = doc.getElementById('hamidoVisitorGuardModal');
    if (old) old.remove();
    var m = doc.createElement('div');
    m.id = 'hamidoVisitorGuardModal';
    m.setAttribute('dir', 'rtl');
    m.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,9,16,.72);font-family:inherit';
    var text = kind === 'upload'
      ? 'حساب الزائر (3 أيام) بيخليك تجرّب كل الأدوات، بس رفع ملفاتك ومسقطك للمشتركين. اشترك بالموقع لتقدر ترفع شغلك وتصدّره.'
      : 'حساب الزائر (3 أيام) بيخليك تجرّب كل الأدوات، بس التصدير والتنزيل والطباعة للمشتركين. اشترك بالموقع لتقدر تصدّر شغلك.';
    m.innerHTML = '<div style="max-width:400px;width:100%;background:#fff;color:#0f172a;border-radius:24px;padding:28px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45)">'
      + '<div style="font-size:40px;margin-bottom:6px">🔒</div>'
      + '<h2 style="font-size:18px;font-weight:900;margin:0 0 8px">' + (kind === 'upload' ? 'رفع الملفات للمشتركين' : 'التصدير للمشتركين') + '</h2>'
      + '<p style="font-size:13px;line-height:1.9;color:#475569;margin:0 0 18px">' + text + '</p>'
      + '<button type="button" style="border:0;border-radius:14px;padding:10px 22px;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;background:#1d4ed8;color:#fff">تمام، فهمت</button></div>';
    doc.body.appendChild(m);
    m.addEventListener('click', function () { m.remove(); });
  }
  function block(e, kind) {
    if (!active()) return false;
    if (e) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
    showMessage(kind || 'export');
    return true;
  }
  function labelOf(el) {
    return [el.textContent, el.id, el.className, el.title, el.getAttribute && el.getAttribute('aria-label'),
      el.getAttribute && el.getAttribute('onclick'), el.value].join(' ');
  }
  function isExportControl(el) {
    if (!el || !el.closest) return false;
    var a = el.closest('a[download]');
    if (a) return true;
    var c = el.closest('button,input,[role="button"],a,label,select');
    if (!c) return false;
    if (c.tagName === 'SELECT') return false;
    var label = labelOf(c).trim();
    return EXPORT_RE.test(label) || FORMAT_RE.test((c.textContent || '').trim());
  }
  function fileInputFor(el) {
    if (!el || !el.closest) return null;
    var input = el.closest('input[type="file"]');
    if (input) return input;
    var label = el.closest('label[for]');
    if (label) {
      var target = document.getElementById(label.getAttribute('for'));
      if (target && target.type === 'file') return target;
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    if (!active()) return;
    if (fileInputFor(e.target)) return block(e, 'upload');
    var c = e.target.closest && e.target.closest('button,input,[role="button"],a,label');
    if (c && UPLOAD_RE.test(labelOf(c))) return block(e, 'upload');
    if (isExportControl(e.target)) return block(e, 'export');
  }, true);
  document.addEventListener('change', function (e) {
    if (e.target && e.target.type === 'file' && e.target.files && e.target.files.length) {
      e.target.value = '';
      block(e, 'upload');
    }
  }, true);
  ['dragenter', 'dragover', 'drop'].forEach(function (name) {
    document.addEventListener(name, function (e) {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) block(e, 'upload');
    }, true);
  });
  document.addEventListener('paste', function (e) {
    if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) block(e, 'upload');
  }, true);
  document.addEventListener('contextmenu', function (e) { if (active()) e.preventDefault(); }, true);
  document.addEventListener('dragstart', function (e) {
    if (active() && e.target && e.target.tagName === 'IMG') e.preventDefault();
  }, true);

  // Programmatic downloads (created <a download> + click) and print/save pickers.
  var anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (active() && (this.hasAttribute('download') || /^(blob:|data:)/i.test(this.href || ''))) {
      showMessage('export');
      return;
    }
    return anchorClick.apply(this, arguments);
  };
  var nativePrint = window.print.bind(window);
  window.print = function () { if (active()) { showMessage('export'); return; } nativePrint(); };
  if (window.showSaveFilePicker) {
    var nativePicker = window.showSaveFilePicker.bind(window);
    window.showSaveFilePicker = function () {
      if (active()) { showMessage('export'); return Promise.reject(new DOMException('Visitor export is disabled', 'NotAllowedError')); }
      return nativePicker.apply(null, arguments);
    };
  }

  // Screenshot / recording deterrence (best effort, not a guarantee):
  // Browsers cannot stop OS screenshots, external recorders, or a phone
  // camera. What we can do: react the instant a known capture shortcut is
  // pressed, cover the page the moment the window loses focus or is hidden
  // (snipping tools and recorders usually steal focus), block the browser's
  // own screen-sharing API, and watermark everything.
  var cover = document.createElement('div');
  cover.id = 'hamidoVisitorCover';
  cover.setAttribute('dir', 'rtl');
  cover.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.98);color:#fff;font-weight:900;font-size:20px;text-align:center;padding:24px';
  cover.textContent = 'نسخة زائر — Ask Hamido';
  function ensureCover() { if (document.body && !cover.isConnected) document.body.appendChild(cover); }
  var coverTimer = null;
  function setCover(on, holdMs) {
    ensureCover();
    if (coverTimer) { clearTimeout(coverTimer); coverTimer = null; }
    cover.style.display = on && active() ? 'flex' : 'none';
    if (on && holdMs) coverTimer = setTimeout(function () {
      if (document.hasFocus() && !document.hidden) cover.style.display = 'none';
    }, holdMs);
  }
  window.addEventListener('blur', function () { setCover(true); });
  window.addEventListener('focus', function () { setTimeout(function () { if (!document.hidden) setCover(false); }, 400); });
  document.addEventListener('visibilitychange', function () { setCover(document.hidden); });
  document.addEventListener('mouseleave', function () { setCover(true); });
  document.addEventListener('mouseenter', function () { if (document.hasFocus() && !document.hidden) setTimeout(function(){setCover(false);},300); });
  window.addEventListener('pagehide', function () { setCover(true); });
  window.addEventListener('beforeprint', function () { setCover(true); });
  window.addEventListener('afterprint', function () { setCover(false); });
  try {
    var printMq = window.matchMedia('print');
    var onPrintMq = function (e) { setCover(!!e.matches); };
    if (printMq.addEventListener) printMq.addEventListener('change', onPrintMq);
    else if (printMq.addListener) printMq.addListener(onPrintMq);
  } catch (e) {}

  function isCaptureShortcut(e) {
    var key = String(e.key || '').toLowerCase();
    var code = String(e.code || '');
    if (key === 'printscreen' || code === 'PrintScreen') return true; // PrtSc / Alt+PrtSc
    // Windows Snipping Tool / Game Bar, macOS screenshot & recording
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && ['s','3','4','5','6'].includes(key)) return true;
    if (e.metaKey && key === 'g') return true; // Win+G game bar (best effort)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'r') return true; // common record toggle
    return false;
  }
  function captureAttempt(e) {
    if (!active()) return;
    if (e) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
    setCover(true, 2500);
    try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (err) {}
  }
  document.addEventListener('keydown', function (e) {
    if (!active()) return;
    var key = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 's')) return block(e, 'export');
    if (isCaptureShortcut(e)) captureAttempt(e);
  }, true);
  document.addEventListener('keyup', function (e) {
    if (active() && isCaptureShortcut(e)) captureAttempt(e);
  }, true);
  ['copy', 'cut'].forEach(function (name) {
    document.addEventListener(name, function (e) { if (active()) e.preventDefault(); }, true);
  });

  // Block the browser's own screen capture/sharing API for visitors.
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      var nativeDisplayMedia = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getDisplayMedia = function () {
        if (active()) { setCover(true, 2500); return Promise.reject(new DOMException('Screen capture is disabled for visitors', 'NotAllowedError')); }
        return nativeDisplayMedia.apply(null, arguments);
      };
    }
  } catch (e) {}

  function watermark() {
    if (!document.body || document.getElementById('hamidoVisitorWatermark')) return;
    var w = document.createElement('div');
    w.id = 'hamidoVisitorWatermark';
    w.style.cssText = 'position:fixed;inset:-20%;z-index:2147483645;pointer-events:none;overflow:hidden;opacity:.15;transform:rotate(-24deg);display:flex;flex-wrap:wrap;align-content:space-around;justify-content:space-around;color:#0f172a;font-weight:900;font-size:28px;white-space:nowrap';
    w.innerHTML = Array(24).fill('<span style="margin:36px">نسخة زائر • Ask Hamido</span>').join('');
    document.body.appendChild(w);
    ensureCover();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watermark);
  else watermark();

  // Same-origin tool iframes get the same guard.
  function guardFrame(frame) {
    try {
      var doc = frame.contentDocument;
      if (!doc || doc.getElementById('hamidoVisitorGuardScript')) return;
      var s = doc.createElement('script');
      s.id = 'hamidoVisitorGuardScript';
      s.src = SCRIPT_SRC || 'tools/visitor-guard.js';
      (doc.head || doc.documentElement).appendChild(s);
    } catch (e) { /* cross-origin frame: nothing to inject */ }
  }
  function scanFrames() { document.querySelectorAll('iframe').forEach(guardFrame); }
  scanFrames();
  setInterval(function () {
    if (!active()) {
      var w = document.getElementById('hamidoVisitorWatermark'); if (w) w.remove();
      cover.style.display = 'none';
      return;
    }
    scanFrames();
  }, 1500);
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IFRAME') guardFrame(e.target);
  }, true);
})();
