/* Media Hub by Birddrum v0.4 — หน้าเว็บ (ทำงานบน GitHub Pages) */
(function () {
  'use strict';
  var C = window.APP_CONFIG || {};
  var DEMO = !C.API_URL || C.API_URL === 'demo';
  C.VERSION = '0.8.1'; // เวอร์ชันมากับไฟล์นี้ ไม่ต้องแก้ใน config.js
  // แบรนด์ (ตั้งในไฟล์นี้ ไม่ต้องแก้ config.js)
  var DEFAULT_LINKS = [{ title: 'จองห้องประชุม MSKRU Meeting Room', sub: 'เลือกห้องที่เหมาะกับงาน ตรวจสอบตาราง และส่งคำขอออนไลน์', url: 'https://script.google.com/macros/s/AKfycbz5PArF1o8uDCakgmSWFdq8f-vnGw9oOmlRZ4MXeHXV9hUybBjExxCTPzd-5wpexHp6NA/exec' }];
  var BRAND = {
    name: 'Media Hub', by: 'by Birddrum',
    sub: 'ภาพกิจกรรม ภาพบุคคล และสื่อประชาสัมพันธ์ มหาวิทยาลัยราชภัฏกาญจนบุรี',
    credit: 'ถ่ายภาพและผลิตสื่อโดย พรสันติ์ พูลสวัสดิ์ (Birddrum)'
  };
  var app = document.getElementById('app');
  var memo = {};
  var faceHits = {};   // ผลค้นหาใบหน้า เก็บในหน่วยความจำเท่านั้น (หายเมื่อปิดหน้า)
  var PR_ORDER = ['แบนเนอร์คณะ', 'ยินดีกับอาจารย์', 'ยินดีกับนักศึกษา'];
  var PR_SHORT = { 'แบนเนอร์คณะ': 'แบนเนอร์คณะ', 'ยินดีกับอาจารย์': 'ยินดีกับอาจารย์', 'ยินดีกับนักศึกษา': 'ยินดีกับนักศึกษา' };
  var ALBUM_SETS = { campus: 'ภาพอาคารสถานที่ (Drone Shot)', rooms: 'ภาพห้องเรียน ห้องปฏิบัติการ', staff: 'ภาพบุคคล · อาจารย์และบุคลากร', students: 'ภาพบุคคล · นักศึกษา' };
  var MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  // ---------- ไอคอน ----------
  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    mega: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l6 4V6L7 10H4z"/><path d="M17 9a4 4 0 010 6"/></svg>',
    drone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6M9 11h.01M15 11h.01"/></svg>',
    room: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="11" rx="1"/><path d="M7 19l2-4M17 19l-2-4M12 15v5"/></svg>',
    door: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 14h3v3H8z"/></svg>',
    ext: '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>',
    spot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M8 20l2-7M16 20l-2-7"/><rect x="7" y="4" width="10" height="9" rx="2"/><path d="M10 8.5h4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3M12 7v6M9.5 10.5L12 13l2.5-2.5"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 21h8M9 17h6"/></svg>',
    next: '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/></svg>',
    form: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
    folder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    face: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><circle cx="9.5" cy="10" r=".6"/><circle cx="14.5" cy="10" r=".6"/><path d="M9 15c1.6 1.3 4.4 1.3 6 0"/></svg>'
  };

  // ---------- เครื่องมือ ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function thaiDate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    if (!m) return d || '';
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }
  function thumb(id, w) {
    if (DEMO) return demoImg(id, w);
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 600);
  }
  function original(id) {
    if (DEMO) return demoImg(id, 1600);
    return 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id);
  }
  var SPORT_TAG = 'Sports', BTS_TAG = 'KRU Event Production Crew';
  function isSport(e) { return (e.tags || []).indexOf(SPORT_TAG) >= 0; }
  function isBts(e) { return (e.tags || []).indexOf(BTS_TAG) >= 0; }
  function sportType(e) { return (e.tags || []).filter(function (t) { return t !== SPORT_TAG && t !== BTS_TAG && t.indexOf('มหาวิทยาลัย') < 0; })[0] || ''; }
  function isUni(e) { return !isSport(e) && !isBts(e) && (e.tags || []).some(function (t) { return t.indexOf('มหาวิทยาลัย') >= 0; }); }
  function orgOf(e) { return isSport(e) ? 'sport' : isBts(e) ? 'bts' : isUni(e) ? 'uni' : 'fac'; }
  function orgBadge(e) {
    if (isSport(e)) return '<span class="tag sport">Sports' + (sportType(e) ? ' · ' + esc(sportType(e)) : '') + '</span>';
    if (isBts(e)) return '<span class="tag bts">Production Crew</span>';
    return isUni(e) ? '<span class="tag uni">งานมหาวิทยาลัย</span>' : '<span class="tag fac">งานคณะ</span>';
  }
  function otherTags(e) { var hide = isSport(e) || isBts(e) ? [SPORT_TAG, BTS_TAG, sportType(e)] : []; return _otherTags(e).filter(function (t) { return hide.indexOf(t) < 0; }); }
  function _otherTags(e) { return (e.tags || []).filter(function (t) { return t.indexOf('มหาวิทยาลัย') < 0 && t !== 'งานคณะ'; }); }
  function folderUrl(id) { return 'https://drive.google.com/drive/folders/' + encodeURIComponent(id); }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var q = '';
    var qi = h.indexOf('?');
    if (qi >= 0) { q = h.slice(qi + 1); h = h.slice(0, qi); }
    var params = {};
    q.split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); params[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); });
    return { parts: h.split('/').filter(Boolean).map(decodeURIComponent), params: params };
  }
  function go(hash) { location.hash = hash; }

  // ---------- เรียกข้อมูล ----------
  // ป้องกันหน้าเก่าที่ยังโหลดไม่เสร็จ มาเขียนทับหน้าใหม่หลังผู้ใช้กดไปหน้าอื่นแล้ว
  var navSeq = 0;
  function guard(seq, p) {
    return p.then(function (d) { if (seq !== navSeq) return new Promise(function () {}); return d; },
      function (e) { if (seq !== navSeq) return new Promise(function () {}); throw e; });
  }
  function api(action, params) {
    var seq = navSeq;
    return guard(seq, apiRaw(action, params));
  }
  function apiRaw(action, params) {
    var key = action + JSON.stringify(params || {});
    if (memo[key]) return Promise.resolve(memo[key]);
    var p;
    if (DEMO) {
      p = new Promise(function (res) { setTimeout(function () { res(demoApi(action, params)); }, 250); });
    } else {
      var url = C.API_URL + '?action=' + encodeURIComponent(action);
      Object.keys(params || {}).forEach(function (k) { url += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); });
      p = fetch(url, { redirect: 'follow' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }
    return p.then(function (json) {
      if (!json || !json.ok) throw new Error((json && json.error) || 'โหลดข้อมูลไม่สำเร็จ');
      memo[key] = json.data;
      return json.data;
    });
  }

  function loading(dark) {
    app.innerHTML = (DEMO ? demoBar() : '') + '<div class="' + (dark ? 'home' : '') + '"><div class="state"><div class="spinner"></div><p>กำลังโหลด…</p></div></div>';
  }
  function failed(err) {
    app.innerHTML = '<div class="wrap state"><h2>โหลดข้อมูลไม่สำเร็จ</h2><p>' + esc(err.message || err) +
      '</p><p>ลองรีเฟรชหน้าอีกครั้ง หรือตรวจลิงก์ API_URL ในไฟล์ config.js</p><p><a class="btn primary" href="#/">กลับหน้าแรก</a></p></div>';
  }
  function demoBar() { return '<div class="demo-bar">โหมดตัวอย่าง: ยังไม่ได้เชื่อม Google Drive (ตั้งค่า API_URL ใน config.js)</div>'; }
  // ---------- ติดตั้งเป็นแอป ----------
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; var b = document.getElementById('inst-btn'); if (b) b.style.display = ''; });
  function isStandalone() { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function osKind() { var u = navigator.userAgent || ''; if (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && 'ontouchend' in document)) return 'ios'; if (/Android/.test(u)) return 'android'; return 'desktop'; }
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }

  function viewInstall() {
    var os = osKind(), site = location.origin + location.pathname;
    var steps = {
      ios: ['เปิดหน้านี้ด้วย <b>Safari</b> (ถ้าเปิดจาก LINE หรือ Facebook ให้กด ⋯ แล้วเลือก เปิดใน Safari)', 'กดปุ่ม <b>แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ด้านล่างจอ', 'เลื่อนลงแล้วเลือก <b>เพิ่มไปยังหน้าจอโฮม</b>', 'กด <b>เพิ่ม</b> มุมขวาบน · ไอคอน Media Hub จะอยู่บนหน้าจอโฮม'],
      android: ['เปิดหน้านี้ด้วย <b>Chrome</b> (ถ้าเปิดจาก LINE หรือ Facebook ให้กด ⋮ แล้วเลือก เปิดในเบราว์เซอร์)', 'กดปุ่ม <b>ติดตั้งแอป</b> ด้านบน หรือกด <b>⋮</b> มุมขวาบน', 'เลือก <b>ติดตั้งแอป</b> หรือ <b>เพิ่มลงในหน้าจอหลัก</b>', 'กด <b>ติดตั้ง</b> · ไอคอน Media Hub จะอยู่ในหน้าจอหลัก'],
      desktop: ['เปิดหน้านี้ด้วย <b>Chrome</b> หรือ <b>Edge</b>', 'กดไอคอน <b>ติดตั้ง</b> (จอมีลูกศร) ท้ายช่องที่อยู่เว็บ หรือปุ่ม ติดตั้งแอป ด้านบน', 'กด <b>ติดตั้ง</b> · Media Hub จะเปิดเป็นหน้าต่างแอปแยก']
    };
    var names = { ios: 'iPhone / iPad', android: 'Android', desktop: 'คอมพิวเตอร์' };
    function block(k, open) {
      return '<details class="inst-os"' + (open ? ' open' : '') + '><summary>' + names[k] + (k === os ? ' <span class="tag fac">เครื่องนี้</span>' : '') + '</summary><ol>' +
        steps[k].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></details>';
    }
    app.innerHTML = pageHead('ติดตั้ง Media Hub เป็นแอป', 'มีไอคอนบนหน้าจอ เปิดได้ในแตะเดียว ไม่ต้องโหลดจาก App Store', '#/') +
      '<main class="wrap inst">' +
      (isStandalone() ? '<div class="lock-note">ติดตั้งแล้ว · คุณกำลังใช้ Media Hub แบบแอปอยู่</div>' : '') +
      '<div class="inst-card"><img src="assets/bd-icon-192.png" alt="" width="96" height="96"><div><b>Media Hub</b><small>by Birddrum · ภาพกิจกรรม ภาพบุคคล และสื่อประชาสัมพันธ์</small>' +
      '<button type="button" class="btn primary" id="inst-btn"' + (installEvt ? '' : ' style="display:none"') + '>ติดตั้งแอป</button></div></div>' +
      '<h2 class="tg-title">วิธีติดตั้ง</h2>' + block(os, true) + ['ios', 'android', 'desktop'].filter(function (k) { return k !== os; }).map(function (k) { return block(k, false); }).join('') +
      '<h2 class="tg-title">ส่งต่อให้คนอื่น</h2><div class="inst-share"><div class="inst-qr">' + (window.QR ? window.QR.svg(site + '#/install') : '') + '</div>' +
      '<p>ให้สแกน QR นี้ หรือส่งลิงก์<br><code>' + esc(site + '#/install') + '</code></p></div>' +
      '<p class="inst-note">เป็นแอปแบบเว็บ ใช้งานต้องต่ออินเทอร์เน็ต · ลบได้เหมือนแอปทั่วไป</p></main>' + footer(true);
    var b = document.getElementById('inst-btn');
    if (b) b.addEventListener('click', function () {
      if (!installEvt) return; installEvt.prompt();
      installEvt.userChoice.then(function () { installEvt = null; b.style.display = 'none'; });
    });
  }

  function footer(light) {
    return '<footer class="foot' + (light ? ' light' : '') + '"><img class="foot-logo" src="assets/' + (light ? 'bd-logo-deep.png' : 'bd-logo-white.png') + '" alt="Birddrum Photography">' +
      esc(BRAND.credit) + '<br>' + esc(BRAND.name + ' ' + BRAND.by) + ' v' + esc(C.VERSION || '') +
      (isStandalone() ? '' : '<br><a class="foot-inst" href="#/install">ติดตั้งเป็นแอปบนมือถือ</a>') + '</footer>';
  }
  function pageHead(title, sub, backHref, extra) {
    return (DEMO ? demoBar() : '') + '<header class="page-head"><div class="wrap"><div class="row">' +
      '<a class="icon-btn light back" href="' + (backHref || '#/') + '" aria-label="ย้อนกลับ">' + I.back + '</a>' +
      '<div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>' + (extra || '') + '</div></header>';
  }

  // ---------- หน้าแรก ----------
  function viewHome() {
    loading(true);
    api('home').then(function (d) {
      var f = d.featured;
      var heroStyle = f && f.cover ? ' style="background-image:url(\'' + esc(thumb(f.cover, 1600)) + '\')"' : '';
      var latest = (d.latest || []).map(function (x) {
        var href = x.type === 'event' ? '#/event/' + encodeURIComponent(x.id) : '#/pr?tab=' + encodeURIComponent(x.cat || '');
        var org = x.type === 'event' ? (x.tags ? orgOf(x) : x.uni ? 'uni' : 'fac') : '';
        var type = x.type === 'event' ? ({ sport: 'Sports' + (x.tags && sportType(x) ? ' · ' + sportType(x) : ''), bts: 'Production Crew', uni: 'งานมหาวิทยาลัย', fac: 'งานคณะ' })[org] : (x.cat || 'สื่อประชาสัมพันธ์');
        var img = x.cover ? '<img src="' + esc(thumb(x.cover, 200)) + '" alt="" loading="lazy">' : '<span class="ph"></span>';
        return '<a href="' + href + '">' + img + '<span><span class="type' + (org ? ' ' + org : '') + '">' + esc(type) + '</span><span class="t">' + esc(x.title) +
          '</span><span class="d">' + esc(thaiDate(x.date)) + '</span></span></a>';
      }).join('');
      var PIN_TYPE = { event: 'กิจกรรม', album: 'อัลบั้ม', pkg: 'ผลิตภัณฑ์' };
      var pinned = (d.pinned || []).map(function (x) {
        var href = '#/' + x.type + '/' + encodeURIComponent(x.id);
        var label = x.type === 'event' ? (x.sport ? 'Sports' : x.bts ? 'Production Crew' : x.uni ? 'งานมหาวิทยาลัย' : 'งานคณะ') : x.type === 'album' ? (ALBUM_SETS[x.set] || 'อัลบั้ม').replace(/ \(.*\)$/, '') : PIN_TYPE[x.type];
        return '<a class="pin-card" href="' + href + '">' + (x.cover ? '<img src="' + esc(thumb(x.cover, 600)) + '" alt="" loading="lazy">' : '<span class="ph"></span>') +
          '<span class="pin-body"><span class="type' + (x.type === 'event' ? (x.sport ? ' sport' : x.bts ? ' bts' : x.uni ? ' uni' : ' fac') : '') + '">' + esc(label) + '</span><b>' + esc(x.title) + '</b>' +
          '<small>' + esc(thaiDate(x.date)) + (x.count ? ' · ' + x.count + ' รูป' : '') + '</small></span></a>';
      }).join('');
      app.innerHTML = (DEMO ? demoBar() : '') + '<div class="home">' +
        '<section class="hero"' + heroStyle + '><div class="wrap hero-top">' +
          '<a class="brand" href="#/" aria-label="' + esc(BRAND.name + ' ' + BRAND.by) + '"><img class="brand-sign" src="assets/bd-logo-white.png" alt="Birddrum Photography"></a>' +
          (f ? '<a class="badge" href="#/event/' + encodeURIComponent(f.id) + '">ล่าสุด: ' + esc(f.title) + '</a>' : '') +
        '</div><div class="hero-band"><div class="wrap"><h1 class="brand-title">' + esc(BRAND.name) + ' <span>' + esc(BRAND.by) + '</span>' +
          '</h1><p>' + esc(BRAND.sub) + '</p></div></div></section>' +
        '<div class="wrap home-body">' +
          '<form class="search" id="home-search" role="search"><span aria-hidden="true">' + I.search + '</span>' +
            '<input type="search" name="q" placeholder="ค้นหางาน หรือแบนเนอร์" aria-label="ค้นหาทุกหมวด"></form>' +
          (pinned ? '<section class="pins" aria-label="งานปักหมุด"><div class="sec-title"><h2>📌 แนะนำ</h2></div><div class="pin-row">' + pinned + '</div></section>' : '') +
          '<nav class="tile-groups" aria-label="หมวดหลัก">' +
            '<div class="tg tg-wide"><h2 class="tg-title">ภาพกิจกรรม</h2><div class="tiles">' +
              '<a class="tile main" href="#/events?org=fac">' + I.camera + '<span><b>ภาพกิจกรรมคณะ</b><small id="cnt-fac">คณะวิทยาการจัดการ</small></span></a>' +
              '<a class="tile uni" href="#/events?org=uni">' + I.camera + '<span><b>ภาพกิจกรรมมหาวิทยาลัย</b><small id="cnt-uni">มรภ.กาญจนบุรี</small></span></a>' +
            '</div></div>' +
            '<div class="tg tg-wide"><h2 class="tg-title">อาคารและสถานที่</h2><div class="tiles">' +
              '<a class="tile" href="#/albums/campus">' + I.drone + '<span><b>ภาพอาคารสถานที่</b><small>Drone Shot มหาวิทยาลัย</small></span></a>' +
              '<a class="tile" href="#/albums/rooms">' + I.room + '<span><b>ภาพห้องเรียน</b><small>ห้องเรียนและห้องปฏิบัติการ</small></span></a>' +
            '</div></div>' +
            '<div class="tg tg-wide"><h2 class="tg-title">บุคคล ผลิตภัณฑ์ และสื่อ</h2><div class="tiles three">' +
              '<a class="tile" href="#/portraits">' + I.person + '<span><b>ภาพบุคคล</b><small>อาจารย์ บุคลากร และนักศึกษา</small></span></a>' +
              '<a class="tile" href="#/pkgs">' + I.box + '<span><b>ภาพถ่ายผลิตภัณฑ์</b><small>ภาพผลิตภัณฑ์ชุมชนและผู้ประกอบการ' + (d.counts && d.counts.pkg ? ' · ' + d.counts.pkg + ' ผลิตภัณฑ์' : '') + '</small></span></a>' +
              '<a class="tile" href="#/pr">' + I.mega + '<span><b>สื่อประชาสัมพันธ์</b><small>แบนเนอร์ · แสดงความยินดี</small></span></a>' +
            '</div></div>' +
            '<div class="svc-row">' +
              '<a class="tile req wide-req" href="#/request">' + I.form + '<span><b>ขอใช้บริการ</b><small>จองถ่ายภาพ · ขอทำสื่อ · ขอรับไฟล์ภาพ · ติดตามสถานะ</small></span>' + I.next + '</a>' +
              (d.links || DEFAULT_LINKS).map(function (l) {
                return '<a class="tile ext wide-req" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + I.door + '<span><b>' + esc(l.title) + '</b>' + (l.sub ? '<small>' + esc(l.sub) + '</small>' : '') + '</span>' + I.ext + '</a>';
              }).join('') +
              (isStandalone() ? '' : '<a class="tile inst wide-req" href="#/install">' + I.phone + '<span><b>ติดตั้ง Media Hub เป็นแอป</b><small>มีไอคอนบนหน้าจอมือถือ เปิดได้ในแตะเดียว</small></span>' + I.next + '</a>') +
            '</div>' +
            '<div class="tg tg-wide"><h2 class="tg-title">กีฬาและเบื้องหลังงาน</h2><div class="tiles">' +
              '<a class="tile sport" href="#/events?org=sport">' + I.trophy + '<span><b>Sports Photography</b><small id="cnt-sport">ภาพกีฬาและการแข่งขัน</small></span></a>' +
              '<a class="tile bts" id="tile-bts" href="#/events?org=bts">' + I.spot + '<span><b>KRU Event Production Crew</b><small id="cnt-bts">เบื้องหลังงานอีเวนต์ · แสง สี เสียง และมีเดีย</small></span></a>' +
            '</div></div>' +
          '</nav>' +
          '<section><div class="sec-title"><h2>อัปเดตล่าสุด</h2><a href="#/events">ดูกิจกรรมทั้งหมด</a></div>' +
            (latest ? '<div class="latest">' + latest + '</div>' : '<p class="d">ยังไม่มีรายการที่เผยแพร่</p>') + '</section>' +
        '</div>' + footer() + '</div>';
      api('events').then(function (list) {
        var u = list.filter(isUni).length, sp = list.filter(isSport).length, bt = list.filter(isBts).length, f = list.length - u - sp - bt;
        var btsEv = list.filter(isBts)[0], tb = document.getElementById('tile-bts'), dEl = document.getElementById('cnt-bts');
        if (btsEv && tb) tb.setAttribute('href', '#/event/' + encodeURIComponent(btsEv.id)); // เข้าแท็บแล้วเจอรูปเลย
        if (btsEv && dEl) dEl.textContent = 'เบื้องหลังงานอีเวนต์ · ' + btsEv.count + ' ภาพ';
        var a = document.getElementById('cnt-fac'), b = document.getElementById('cnt-uni'), c = document.getElementById('cnt-sport');
        if (a) a.textContent = f + ' งาน'; if (b) b.textContent = u + ' งาน'; if (c && sp) c.textContent = 'ภาพกีฬาและการแข่งขัน · ' + sp + ' งาน';
      }).catch(function () {});
      document.getElementById('home-search').addEventListener('submit', function (e) {
        e.preventDefault();
        var q = e.target.q.value.trim();
        if (q) go('#/search?q=' + encodeURIComponent(q));
      });
    }).catch(failed);
  }

  // ---------- รายการกิจกรรม ----------
  function viewEvents(params) {
    loading();
    api('events').then(function (all) {
      // Sports Photography = หน้าแยกของตัวเอง · หน้าภาพกิจกรรมไม่รวมกีฬาและ Production Crew
      if (params.org === 'bts') { // Production Crew = อัลบั้มเดียว: พาเข้าหน้ารูปเลย
        var crew = all.filter(isBts)[0];
        if (crew) { location.replace('#/event/' + encodeURIComponent(crew.id)); return; }
        app.innerHTML = pageHead('KRU Event Production Crew', 'เบื้องหลังงานอีเวนต์ · แสง สี เสียง และมีเดีย', '#/') +
          '<main class="wrap"><div class="state"><h2>ยังไม่มีภาพเบื้องหลังงานที่เผยแพร่</h2><p>เร็ว ๆ นี้</p></div></main>' + footer(true);
        return;
      }
      var sportMode = params.org === 'sport';
      var list = all.filter(function (e) { return sportMode ? isSport(e) : !isSport(e) && !isBts(e); });
      var years = [];
      list.forEach(function (e) { if (e.year && years.indexOf(e.year) < 0) years.push(e.year); });
      years.sort().reverse();
      var state = { year: params.year || '', q: params.q || '', org: params.org || '', type: params.type || '' };
      var types = [];
      list.forEach(function (e) { var t = (isSport(e) || isBts(e)) && sportType(e); if (t && types.indexOf(t) < 0) types.push(t); });
      types.sort();
      app.innerHTML = pageHead(sportMode ? 'Sports Photography' : 'ภาพกิจกรรม', sportMode ? 'ภาพกีฬาและการแข่งขัน เลือกประเภทกีฬาหรือปี' : 'ค้นจากชื่องานหรือปีการศึกษา', '#/',
        '<label class="search">' + I.search + '<input type="search" id="ev-q" placeholder="' + (sportMode ? 'ค้นหาชื่องาน เช่น ฟุตบอล' : 'ค้นหาชื่องาน เช่น ไหว้ครู') + '" aria-label="ค้นหาชื่องาน" value="' + esc(state.q) + '"></label>') +
        '<main class="wrap"><div class="chips" id="ev-org" style="padding-top:14px"></div><div class="chips" id="ev-types"></div><div class="chips" id="ev-years"></div><div class="list" id="ev-list"></div></main>' + footer(true);
      function render() {
        document.getElementById('ev-years').innerHTML = [''].concat(years).map(function (y) {
          return '<button type="button" class="chip" data-y="' + esc(y) + '" aria-pressed="' + (state.year === y) + '">' + (y ? 'ปี ' + esc(y) : 'ทั้งหมด') + '</button>';
        }).join('');
        var h1 = document.querySelector('.page-head h1');
        if (h1) h1.textContent = state.org === 'sport' ? 'Sports Photography' : state.org === 'bts' ? 'KRU Event Production Crew' : state.org === 'uni' ? 'ภาพกิจกรรมของมหาวิทยาลัย' : state.org === 'fac' ? 'ภาพกิจกรรมของคณะ' : 'ภาพกิจกรรมทั้งหมด';
        var tlist = types.filter(function (t) { return list.some(function (e) { return orgOf(e) === state.org && sportType(e) === t; }); });
        document.getElementById('ev-types').innerHTML = (state.org === 'sport' || state.org === 'bts') && tlist.length ? [''].concat(tlist).map(function (t) {
          return '<button type="button" class="chip" data-t="' + esc(t) + '" aria-pressed="' + (state.type === t) + '">' + (t ? esc(t) : 'ทุกประเภท') + '</button>';
        }).join('') : '';
        document.getElementById('ev-org').innerHTML = sportMode ? '' : [['', 'ทั้งหมด', ''], ['fac', 'งานคณะ', ' fac'], ['uni', 'งานมหาวิทยาลัย', ' uni']].map(function (o) {
          return '<button type="button" class="chip org' + o[2] + '" data-o="' + o[0] + '" aria-pressed="' + (state.org === o[0]) + '">' + o[1] + '</button>';
        }).join('');
        var q = state.q.toLowerCase();
        var items = list.filter(function (e) {
          var org = orgOf(e);
          return (!state.year || e.year === state.year) && (!state.org || state.org === org) &&
            ((state.org !== 'sport' && state.org !== 'bts') || !state.type || sportType(e) === state.type) &&
            (!q || (e.title + ' ' + e.tags.join(' ')).toLowerCase().indexOf(q) >= 0);
        });
        document.getElementById('ev-list').innerHTML = items.length ? items.map(eventCard).join('') :
          '<div class="state" style="grid-column:1/-1"><h2>' + (sportMode && !list.length ? 'ยังไม่มีภาพกีฬาที่เผยแพร่' : 'ไม่พบงาน') + '</h2><p>' + (sportMode && !list.length ? 'เร็ว ๆ นี้' : 'ลองเปลี่ยนคำค้นหรือปีการศึกษา') + '</p></div>';
      }
      render();
      document.getElementById('ev-types').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-t]'); if (!b) return;
        state.type = b.getAttribute('data-t'); render();
      });
      document.getElementById('ev-years').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state.year = b.getAttribute('data-y'); render();
      });
      document.getElementById('ev-org').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state.org = b.getAttribute('data-o'); render();
      });
      document.getElementById('ev-q').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });
    }).catch(failed);
  }

  function eventCard(e) {
    return '<a class="card" href="#/event/' + encodeURIComponent(e.id) + '">' +
      (e.cover ? '<img class="cover" src="' + esc(thumb(e.cover, 800)) + '" alt="" loading="lazy">' : '<div class="cover"></div>') +
      '<div class="body"><h3>' + esc(e.title) + '</h3><div class="meta"><span>' + esc(thaiDate(e.date)) + '</span><span>' + e.count + ' รูป</span></div>' +
      '<div class="tags">' + orgBadge(e) + otherTags(e).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</div></a>';
  }

  // ---------- หน้างาน ----------
  function viewEvent(id, kind, params) {
    var isAlb = kind === 'album';
    var k = params && params.k;
    loading();
    api(isAlb ? 'album' : 'event', k ? { id: id, k: k } : { id: id }).then(function (ev) {
      // อัลบั้มแบบดูได้อย่างเดียว: ไม่มีกุญแจในลิงก์ = เห็นรูปเล็ก ขยาย/ดาวน์โหลดไม่ได้
      var locked = isAlb && ev.full === false;
      var cats = ev.categories || [];
      var all = [];
      cats.forEach(function (c) { c.key = c.key || c.name; c.photos.forEach(function (p) { all.push({ id: p.id, name: p.name, cat: c.key }); }); });
      var isPortrait = isAlb && (ev.set === 'staff' || ev.set === 'students');
      var crew = !isAlb && isBts(ev);
      var named = isPortrait || crew || (isAlb && (ev.set === 'campus' || ev.set === 'rooms'));
      function catLabel(c) { return c.date ? thaiDate(c.date) + (c.name ? ' · ' + c.name : '') : c.name; }
      function baseName(n) {
        var b = String(n || '').replace(/\.[^.]+$/, '');
        var m = b.match(/^(\d{4})[-.]?(\d{2})[-.]?(\d{2})(?!\d)[_\s-]*(.*)$/);
        if (m && +m[2] >= 1 && +m[2] <= 12) {
          var y = +m[1] < 2400 ? +m[1] + 543 : +m[1];
          return thaiDate(y + '-' + m[2] + '-' + m[3]) + (m[4] ? ' · ' + m[4].replace(/_/g, ' ') : '');
        }
        return b.replace(/_/g, ' ');
      }
      var state = { cat: '', q: '', face: !isAlb && !!faceHits[id] };
      app.innerHTML = (DEMO ? demoBar() : '') +
        '<header class="ev-head"><div class="wrap"><div class="row">' +
          '<a class="icon-btn back" href="' + (isAlb ? (ev.set === 'staff' || ev.set === 'students' ? '#/portraits?tab=' + ev.set : '#/albums/' + encodeURIComponent(ev.set)) : '#/events') + '" aria-label="ย้อนกลับ" style="margin-left:-10px">' + I.back + '</a>' +
          '<span><button type="button" class="icon-btn" id="ev-qr" aria-label="แสดง QR ของงานนี้">' + I.qr + '</button><button type="button" class="icon-btn" id="ev-share" aria-label="แชร์ลิงก์งานนี้">' + I.share + '</button></span></div>' +
          '<div class="tags" style="margin:2px 0 4px">' + (isAlb ? '<span class="tag">' + esc(ALBUM_SETS[ev.set] || 'อัลบั้ม') + '</span>' : orgBadge(ev)) + '</div><h1>' + esc(ev.title) + '</h1><div class="meta">' + (ev.date ? '<span>' + esc(thaiDate(ev.date)) + '</span>' : '') + '<span>' + all.length + ' รูป</span>' +
          (cats.length > 1 ? '<span>' + cats.length + ' หมวด</span>' : '') + '</div>' +
          (cats.length > 1 ? '<div class="chips" id="ev-cats" style="margin-top:12px"></div>' : '') +
        '</div></header>' +
        '<main class="wrap"><div id="ev-face"></div>' +
          (named ? '<div class="alb-search">' + I.search + '<input type="search" id="ev-q" placeholder="' + (crew ? 'ค้นหาชื่องาน หรือวันที่' : ev.set === 'students' ? 'ค้นหาชื่อ หรือรหัสนักศึกษา' : ev.set === 'staff' ? 'ค้นหาชื่อ หรือวันที่ถ่าย' : 'ค้นหาชื่ออาคาร สถานที่ หรือห้อง') + '" aria-label="ค้นหาชื่อไฟล์ในอัลบั้ม"></div>' : '') +
          (locked ? '<div class="lock-note">' + I.lock + '<span><b>ภาพตัวอย่าง</b> ขยายและดาวน์โหลดได้เฉพาะผู้ที่ได้รับลิงก์จากผู้ดูแล · <a href="#/getfile?album=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(ev.title || '') + '">ขอรับไฟล์ภาพ</a></span></div>' : '') +
          '<div class="toolbar"' + (locked ? ' style="display:none"' : '') + '><span class="hint" id="ev-hint">แตะรูปเพื่อดูขนาดเต็มและดาวน์โหลด</span>' +
          '<button type="button" class="btn outline sm" id="ev-sel">เลือกหลายรูป</button></div><div class="grid' + (locked ? ' locked' : '') + '" id="ev-grid"></div></main>' +
          (locked ? '' : '<div class="dock"><div class="wrap" id="ev-dock"></div></div>');
      var shown = all, picked = {};
      function pickedIds() { return all.filter(function (p) { return picked[p.id]; }).map(function (p) { return p.id; }); }
      function renderDock() {
        if (locked) return;
        var n = pickedIds().length;
        document.getElementById('ev-dock').innerHTML = state.sel ?
          '<button type="button" class="btn ghost-dark" data-d="all">' + (n && n === shown.length ? 'ไม่เลือกทั้งหมด' : 'เลือกทั้งหมด') + '</button>' +
          '<button type="button" class="btn gold" data-d="get"' + (n ? '' : ' disabled') + '>' + I.down + ' ดาวน์โหลด ' + n + ' รูป</button>' :
          '<a class="btn primary" href="' + esc(DEMO ? '#/' + (isAlb ? 'album' : 'event') + '/' + id : folderUrl(ev.id)) + '" target="_blank" rel="noopener">' + I.folder + ' ดาวน์โหลดทั้งหมด (เปิดใน Google Drive)</a>';
      }
      function render() {
        if (cats.length > 1) {
          document.getElementById('ev-cats').innerHTML = '<button type="button" class="chip" data-c="" aria-pressed="' + (state.cat === '') + '">ทั้งหมด</button>' +
            cats.map(function (c) {
              return '<button type="button" class="chip" data-c="' + esc(c.key) + '" aria-pressed="' + (state.cat === c.key) + '">' + esc(catLabel(c)) + '</button>';
            }).join('');
        }
        shown = state.cat ? all.filter(function (p) { return p.cat === state.cat; }) : all;
        if (state.q) { var qq = state.q.toLowerCase(); shown = shown.filter(function (p) { return (baseName(p.name) + ' ' + p.name).toLowerCase().indexOf(qq) >= 0; }); }
        if (state.face && faceHits[id]) {
          var rank = {}; faceHits[id].forEach(function (pid, k) { rank[pid] = k; });
          shown = shown.filter(function (p) { return rank[p.id] !== undefined; }).sort(function (a, b) { return rank[a.id] - rank[b.id]; });
        }
        renderFace();
        if (locked) {
          document.getElementById('ev-grid').innerHTML = shown.length ? shown.map(function (p) {
            return '<div class="tile-lock"><img src="' + esc(thumb(p.id, 300)) + '" alt="" loading="lazy" draggable="false">' + (named ? '<span class="cap">' + esc(baseName(p.name)) + '</span>' : '') + '</div>';
          }).join('') : '<p class="state" style="grid-column:1/-1">' + (state.q ? 'ไม่พบรูปที่ตรงกับ "' + esc(state.q) + '"' : 'ยังไม่มีรูป') + '</p>';
          return;
        }
        document.getElementById('ev-grid').innerHTML = shown.length ? shown.map(function (p, i) {
          return '<button type="button" data-i="' + i + '"' + (state.sel ? ' class="pick' + (picked[p.id] ? ' on' : '') + '" aria-pressed="' + !!picked[p.id] + '" aria-label="เลือกรูปที่ ' + (i + 1) + '"' : ' aria-label="เปิดรูปที่ ' + (i + 1) + '"') +
            '><img src="' + esc(thumb(p.id, 400)) + '" alt="" loading="lazy">' + (named ? '<span class="cap">' + esc(baseName(p.name)) + '</span>' : '') + '</button>';
        }).join('') : '<p class="state" style="grid-column:1/-1">' + (state.q ? 'ไม่พบรูปที่ตรงกับ "' + esc(state.q) + '"' : 'ยังไม่มีรูปในงานนี้') + '</p>';
        document.getElementById('ev-hint').textContent = state.sel ? 'แตะรูปเพื่อเลือก (สูงสุดครั้งละ 50 รูป)' : 'แตะรูปเพื่อดูขนาดเต็มและดาวน์โหลด';
        document.getElementById('ev-sel').textContent = state.sel ? 'ยกเลิก' : 'เลือกหลายรูป';
        renderDock();
      }
      function renderFace() {
        var box = document.getElementById('ev-face');
        if (faceHits[id]) {
          box.innerHTML = '<div class="face-bar' + (state.face ? ' on' : '') + '">' + I.face + '<span>' + (state.face ?
            'แสดงเฉพาะรูปที่น่าจะมีคุณ <b>' + faceHits[id].length + ' รูป</b>' : 'พบรูปที่น่าจะมีคุณ ' + faceHits[id].length + ' รูป') + '</span>' +
            '<button type="button" class="btn outline sm" data-f="toggle">' + (state.face ? 'ดูทั้งหมด' : 'ดูเฉพาะรูปของฉัน') + '</button>' +
            '<button type="button" class="btn ghost sm" data-f="clear" aria-label="ล้างผลค้นหาใบหน้า">ล้างผล</button></div>';
        } else if (state.faceOk) {
          box.innerHTML = '<a class="face-cta" href="#/face/' + encodeURIComponent(id) + '">' + I.face +
            '<span><b>หารูปของฉันด้วยใบหน้า</b><small>ถ่ายเซลฟี่ 1 รูป ระบบคัดเฉพาะรูปที่มีคุณ · เซลฟี่ไม่ถูกอัปโหลด</small></span></a>';
        } else box.innerHTML = '';
      }
      render();
      document.getElementById('ev-face').addEventListener('click', function (e) {
        var b = e.target.closest('[data-f]'); if (!b) return;
        if (b.getAttribute('data-f') === 'toggle') state.face = !state.face;
        else { delete faceHits[id]; state.face = false; }
        render();
      });
      if (!isAlb) faceInfo(id).then(function (fi) { if (fi.on && fi.has) { state.faceOk = true; renderFace(); } }).catch(function () {});
      var qEl = document.getElementById('ev-q');
      if (qEl) qEl.addEventListener('input', function () { state.q = qEl.value.trim(); render(); });
      var catsEl = document.getElementById('ev-cats');
      if (catsEl) catsEl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state.cat = b.getAttribute('data-c'); render();
      });
      if (!locked) document.getElementById('ev-sel').addEventListener('click', function () { state.sel = !state.sel; if (!state.sel) picked = {}; render(); });
      if (!locked) document.getElementById('ev-dock').addEventListener('click', function (e) {
        var b = e.target.closest('[data-d]'); if (!b) return;
        if (b.getAttribute('data-d') === 'all') {
          var allOn = shown.length && shown.every(function (p) { return picked[p.id]; });
          shown.forEach(function (p) { if (allOn) delete picked[p.id]; else if (pickedIds().length < 50) picked[p.id] = true; });
          render();
        } else downloadMany(pickedIds());
      });
      document.getElementById('ev-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        if (state.sel) {
          var pid = shown[Number(b.getAttribute('data-i'))].id;
          if (picked[pid]) delete picked[pid]; else if (pickedIds().length < 50) picked[pid] = true; else toast('เลือกได้ครั้งละไม่เกิน 50 รูป');
          b.classList.toggle('on', !!picked[pid]); b.setAttribute('aria-pressed', !!picked[pid]); renderDock();
          return;
        }
        openViewer(shown.map(function (p) { return { id: p.id, caption: ev.title + (p.cat && cats.length > 1 ? ' · ' + p.cat : '') }; }), Number(b.getAttribute('data-i')));
      });
      document.getElementById('ev-share').addEventListener('click', function () { shareLink(ev.title); });
      document.getElementById('ev-qr').addEventListener('click', function () { openQR(ev.title, ev.date ? thaiDate(ev.date) : ''); });
    }).catch(failed);
  }

  // ---------- ลิงก์เลือกรูป #/s/รหัส (ผู้ดูแลส่งเฉพาะบางรูป มีวันหมดอายุ) ----------
  function viewShare(code) {
    loading();
    api('share', { code: code }).then(function (sh) {
      var list = sh.photos || [];
      var exp = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(sh.expires || '');
      var expTxt = exp ? thaiDate((+exp[1] < 2400 ? +exp[1] + 543 : +exp[1]) + '-' + exp[2] + '-' + exp[3]) + ' เวลา ' + exp[4] + ' น.' : '';
      app.innerHTML = (DEMO ? demoBar() : '') +
        '<header class="ev-head"><div class="wrap"><div class="tags" style="margin:10px 0 4px"><span class="tag">' + I.lock + ' ลิงก์ส่วนตัว</span></div>' +
        '<h1>' + esc(sh.title) + '</h1><div class="meta"><span>' + list.length + ' รูป</span>' + (expTxt ? '<span>ใช้ได้ถึง ' + esc(expTxt) + '</span>' : '') + '</div></div></header>' +
        '<main class="wrap"><div class="toolbar"><span class="hint">แตะรูปเพื่อดูขนาดเต็มและดาวน์โหลด · ลิงก์นี้ส่งถึงคุณโดยเฉพาะ</span></div>' +
        '<div class="grid" id="sh-grid">' + list.map(function (p, i) {
          return '<button type="button" data-i="' + i + '" aria-label="เปิดรูปที่ ' + (i + 1) + '"><img src="' + esc(thumb(p.id, 400)) + '" alt="" loading="lazy"></button>';
        }).join('') + '</div></main>' +
        '<div class="dock"><div class="wrap"><button type="button" class="btn gold" id="sh-all">' + I.down + ' ดาวน์โหลดทั้งหมด ' + list.length + ' รูป</button></div></div>' + footer(true);
      document.getElementById('sh-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        openViewer(list.map(function (p) { return { id: p.id, caption: sh.title }; }), Number(b.getAttribute('data-i')));
      });
      document.getElementById('sh-all').addEventListener('click', function () { downloadMany(list.map(function (p) { return p.id; })); });
    }).catch(function (err) {
      var gone = /หมดอายุ|ยกเลิก|ไม่พบ|ไม่ถูกต้อง/.test(err.message || '');
      app.innerHTML = '<div class="wrap state">' + I.lock + '<h2>' + esc(gone ? err.message : 'เชื่อมต่อไม่สำเร็จ') + '</h2>' +
        (gone ? '<p>ลิงก์เลือกรูปมีอายุจำกัด ถ้ายังต้องการภาพ ติดต่อผู้ส่งเพื่อขอลิงก์ใหม่<br>หรือกด "ขอรับไฟล์ภาพ" ในหน้าเว็บ</p>' : '<p>ลองรีเฟรชหน้าอีกครั้ง หรือเปิดลิงก์ใน Safari / Chrome</p><p><button type="button" class="btn outline" onclick="location.reload()">ลองอีกครั้ง</button></p>') + +
        '<p><a class="btn primary" href="#/">ไปหน้าแรก Media Hub</a></p></div>' + footer(true);
    });
  }

  // ---------- ค้นหาด้วยใบหน้า ----------
  // ภาพเซลฟี่ประมวลผลในเครื่องของผู้ใช้เท่านั้น ส่งไปแค่ตัวเลขลักษณะใบหน้า 128 ค่าเพื่อเทียบ แล้วไม่บันทึก
  var FACE_BASE = 'face/';
  function faceInfo(id) {
    if (DEMO) return Promise.resolve({ on: true, has: true, made: '2569-12-12' });
    return fetch(C.API_URL + '?action=faceinfo&id=' + encodeURIComponent(id) + '&t=' + Date.now(), { redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error); return j.data; });
  }
  var faceLib = null;
  function loadFace(full) {
    if (!faceLib) faceLib = new Promise(function (res, rej) {
      if (window.faceapi) return res(window.faceapi);
      var sc = document.createElement('script'); sc.src = FACE_BASE + 'face-api.js?v=1.7.15';
      sc.onload = function () { res(window.faceapi); }; sc.onerror = function () { faceLib = null; rej(new Error('โหลดตัวช่วยจดจำใบหน้าไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่')); };
      document.head.appendChild(sc);
    }).then(function (fa) {
      var m = FACE_BASE + 'model';
      return Promise.all([fa.nets.tinyFaceDetector.loadFromUri(m), fa.nets.faceLandmark68Net.loadFromUri(m), fa.nets.faceRecognitionNet.loadFromUri(m)]).then(function () { return fa; });
    });
    return faceLib.then(function (fa) {
      if (!full || fa.nets.ssdMobilenetv1.isLoaded) return fa;
      return fa.nets.ssdMobilenetv1.loadFromUri(FACE_BASE + 'model').then(function () { return fa; });
    });
  }
  function fileToCanvas(file, max) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); res(cv);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('เปิดรูปนี้ไม่ได้ ลองถ่ายใหม่')); };
      img.src = url;
    });
  }
  function selfieDescriptor(fa, cv) {
    return fa.detectAllFaces(cv, new fa.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptors()
      .then(function (list) {
        if (!list.length) throw new Error('ไม่พบใบหน้าในรูป ลองถ่ายใหม่ให้เห็นหน้าชัด ๆ หน้าตรง แสงพอ');
        list.sort(function (a, b) { return b.detection.box.area - a.detection.box.area; });
        return Array.prototype.map.call(list[0].descriptor, function (v) { return Math.round(v * 1000) / 1000; });
      });
  }
  function viewFace(id) {
    loading();
    Promise.all([api('event', { id: id }), faceInfo(id)]).then(function (r) {
      var ev = r[0], fi = r[1];
      var head = pageHead('หารูปของฉันด้วยใบหน้า', ev.title, '#/event/' + encodeURIComponent(id));
      if (!fi.on || !fi.has) {
        app.innerHTML = head + '<main class="wrap"><div class="state"><h2>งานนี้ยังไม่เปิดให้ค้นหาด้วยใบหน้า</h2><p><a class="btn primary" href="#/event/' + encodeURIComponent(id) + '">กลับไปดูรูปทั้งหมด</a></p></div></main>' + footer(true);
        return;
      }
      app.innerHTML = head + '<main class="wrap face-wrap" id="fc">' +
        '<div class="face-card">' + I.face + '<h2>ก่อนเริ่ม โปรดอ่าน</h2><ul class="face-points">' +
          '<li>ระบบจะใช้<b>รูปเซลฟี่ 1 รูป</b>เพื่อหารูปที่มีคุณในงานนี้เท่านั้น</li>' +
          '<li><b>เซลฟี่ไม่ถูกอัปโหลด</b> ประมวลผลในเครื่องของคุณ แล้วส่งเฉพาะตัวเลขลักษณะใบหน้าไปเทียบ ระบบไม่บันทึกตัวเลขนี้</li>' +
          '<li>ผลค้นหาอยู่ในหน้าจอนี้เท่านั้น ปิดหน้าแล้วผลจะหายไป</li>' +
          '<li>ผลลัพธ์อาจไม่ครบหรือมีรูปของคนหน้าคล้าย ควรดูรูปทั้งหมดของงานประกอบด้วย</li></ul>' +
          '<label class="face-consent"><input type="checkbox" id="fc-ok"> ฉันยินยอมให้ใช้ใบหน้าของฉันเพื่อค้นหารูปในงานนี้</label>' +
          '<label class="btn gold block" id="fc-go" aria-disabled="true">' + I.camera + ' ถ่ายเซลฟี่ / เลือกรูปหน้าตรง' +
          '<input type="file" accept="image/*" capture="user" id="fc-file" disabled hidden></label>' +
          '<p class="face-small">ใช้รูปที่เห็นหน้าชัด ไม่ใส่แว่นกันแดดหรือหน้ากาก · ข้อมูลใบหน้าในรูปของงานถูกลบอัตโนมัติภายใน 90 วัน</p></div>' +
        '<div id="fc-status"></div></main>' + footer(true);
      var ok = document.getElementById('fc-ok'), file = document.getElementById('fc-file'), go2 = document.getElementById('fc-go'), st = document.getElementById('fc-status');
      ok.addEventListener('change', function () { file.disabled = !ok.checked; go2.setAttribute('aria-disabled', String(!ok.checked)); });
      go2.addEventListener('click', function (e) { if (!ok.checked) { e.preventDefault(); toast('กรุณาติ๊กยินยอมก่อน'); } });
      file.addEventListener('change', function () {
        var f = file.files[0]; if (!f) return;
        st.innerHTML = '<div class="state"><div class="spinner"></div><p id="fc-msg">กำลังเตรียมตัวช่วยจดจำใบหน้า…<br><small>ครั้งแรกใช้เวลาสักครู่ (ประมาณ 7 MB)</small></p></div>';
        var msg = function (t) { var m = document.getElementById('fc-msg'); if (m) m.innerHTML = t; };
        (DEMO ? Promise.resolve(null) : loadFace(false)).then(function (fa) {
          msg('กำลังอ่านใบหน้าจากรูปของคุณ…');
          if (DEMO) return [0];
          return fileToCanvas(f, 800).then(function (cv) { return selfieDescriptor(fa, cv); });
        }).then(function (d) {
          file.value = '';
          msg('กำลังหารูปของคุณในงานนี้…');
          if (DEMO) { var ps = []; (ev.categories || []).forEach(function (c) { c.photos.forEach(function (p, i) { if (i % 3 === 0) ps.push(p.id); }); }); return { data: { photos: ps } }; }
          return postApi({ action: 'facematch', id: id, d: d });
        }).then(function (j) {
          var photos = j.data.photos || [];
          if (!photos.length) {
            st.innerHTML = '<div class="state"><h2>ยังไม่พบรูปที่มีคุณ</h2><p>ลองถ่ายเซลฟี่ใหม่ หน้าตรง แสงสว่าง หรือดูรูปทั้งหมดของงาน</p><p><a class="btn primary" href="#/event/' + encodeURIComponent(id) + '">ดูรูปทั้งหมด</a></p></div>';
            return;
          }
          faceHits[id] = photos;
          go('#/event/' + encodeURIComponent(id));
        }).catch(function (err) {
          file.value = '';
          st.innerHTML = '<div class="state"><h2>ค้นหาไม่สำเร็จ</h2><p>' + esc(err.message || err) + '</p></div>';
        });
      });
    }).catch(failed);
  }

  // หน้าผู้ดูแล: สร้างดัชนีใบหน้าของงาน (ต้องใช้รหัสผู้ดูแลจากเมนูในชีต)
  function viewFaceAdmin() {
    var key = ''; try { key = sessionStorage.getItem('msh_key') || ''; } catch (e) {}
    app.innerHTML = pageHead('สร้างดัชนีใบหน้า', 'สำหรับผู้ดูแลระบบ', '#/') +
      '<main class="wrap face-wrap"><div class="face-card admin"><label class="fld"><span>รหัสผู้ดูแล</span>' +
      '<input type="password" id="fa-key" autocomplete="off" value="' + esc(key) + '" placeholder="ดูได้จากเมนูในชีต: ค้นหาด้วยใบหน้า → ดูรหัสผู้ดูแล"></label>' +
      '<p class="face-small">เปิดหน้านี้บนคอมพิวเตอร์ แล้วเปิดหน้าทิ้งไว้จนเสร็จ ระบบประมวลผลรูปในเครื่องนี้ ใช้เวลาประมาณ 1–2 วินาทีต่อรูป · ดัชนีเก็บในโฟลเดอร์ส่วนตัว ลบอัตโนมัติเมื่อครบ 90 วัน</p></div>' +
      '<div id="fa-list"><div class="state"><div class="spinner"></div></div></div></main>' + footer(true);
    var keyEl = document.getElementById('fa-key');
    keyEl.addEventListener('change', function () { try { sessionStorage.setItem('msh_key', keyEl.value.trim()); } catch (e) {} });
    var busy = false;
    api('events').then(function (list) {
      var box = document.getElementById('fa-list');
      box.innerHTML = list.length ? list.map(function (e) {
        return '<div class="fa-row" data-id="' + esc(e.id) + '"><div><b>' + esc(e.title) + '</b><small>' + esc(thaiDate(e.date)) + ' · ' + (e.count || 0) + ' รูป · <span class="fa-st">กำลังตรวจ…</span></small>' +
          '<div class="fa-bar" hidden><i></i></div></div><button type="button" class="btn outline sm" data-a="make">สร้างดัชนี</button></div>';
      }).join('') : '<div class="state"><h2>ยังไม่มีงานที่เผยแพร่</h2></div>';
      Array.prototype.forEach.call(box.querySelectorAll('.fa-row'), function (row) {
        faceInfo(row.getAttribute('data-id')).then(function (fi) {
          row.querySelector('.fa-st').textContent = fi.has ? 'มีดัชนีแล้ว (' + thaiDate(fi.made) + ')' : 'ยังไม่มีดัชนี';
          if (fi.has) row.querySelector('[data-a]').textContent = 'สร้างใหม่';
        }).catch(function () { row.querySelector('.fa-st').textContent = '—'; });
      });
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a="make"]'); if (!b) return;
        var k = keyEl.value.trim();
        if (!k) { toast('กรุณากรอกรหัสผู้ดูแล'); keyEl.focus(); return; }
        if (busy) { toast('รอให้งานที่กำลังทำเสร็จก่อน'); return; }
        try { sessionStorage.setItem('msh_key', k); } catch (e2) {}
        busy = true; b.disabled = true;
        buildIndex(b.closest('.fa-row'), k).then(function () { busy = false; b.disabled = false; }, function () { busy = false; b.disabled = false; });
      });
    }).catch(failed);
  }
  function buildIndex(row, key) {
    var id = row.getAttribute('data-id'), st = row.querySelector('.fa-st'), bar = row.querySelector('.fa-bar'), fill = bar.querySelector('i');
    var say = function (t) { st.textContent = t; };
    bar.hidden = false; fill.style.width = '0%';
    say('กำลังโหลดตัวช่วยจดจำใบหน้า…');
    var photos = [], faces = [], done = 0, skipped = 0;
    return Promise.all([loadFace(true), api('event', { id: id })]).then(function (r) {
      var fa = r[0];
      (r[1].categories || []).forEach(function (c) { c.photos.forEach(function (p) { photos.push(p.id); }); });
      if (!photos.length) throw new Error('งานนี้ยังไม่มีรูป');
      var next = 0;
      function fetchImg(pid) {
        return fetch(C.API_URL + '?action=img&id=' + encodeURIComponent(pid) + '&key=' + encodeURIComponent(key), { redirect: 'follow' })
          .then(function (x) { return x.json(); }).then(function (j) {
            if (!j.ok) { var er = new Error(j.error); er.fatal = /รหัส/.test(j.error || ''); throw er; }
            return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('อ่านรูปไม่ได้')); }; im.src = 'data:' + j.data.mime + ';base64,' + j.data.b64; });
          });
      }
      // โหลดรูปล่วงหน้า 3 รูปพร้อมกัน แต่ตรวจใบหน้าทีละรูป
      var queue = [];
      function pump() { while (queue.length < 3 && next < photos.length) { var pid = photos[next++]; queue.push({ pid: pid, p: fetchImg(pid).catch(function (e) { return e; }) }); } }
      function step() {
        pump();
        if (!queue.length) return Promise.resolve();
        var it = queue.shift();
        return it.p.then(function (im) {
          if (im instanceof Error) { if (im.fatal) throw im; skipped++; return; }
          return fa.detectAllFaces(im, new fa.SsdMobilenetv1Options({ minConfidence: 0.45 })).withFaceLandmarks().withFaceDescriptors().then(function (list) {
            list.forEach(function (x) { if (x.detection.box.width >= 40) faces.push({ p: it.pid, d: Array.prototype.map.call(x.descriptor, function (v) { return Math.round(v * 1000) / 1000; }) }); });
          });
        }).then(function () {
          done++; fill.style.width = Math.round(done / photos.length * 100) + '%';
          say('ตรวจแล้ว ' + done + '/' + photos.length + ' รูป · พบ ' + faces.length + ' ใบหน้า');
          return step();
        });
      }
      return step();
    }).then(function () {
      say('กำลังบันทึกดัชนี…');
      return postApi({ action: 'facesave', id: id, key: key, faces: faces });
    }).then(function (j) {
      say('เสร็จแล้ว ✓ ' + j.data.faces + ' ใบหน้าจาก ' + photos.length + ' รูป' + (skipped ? ' (ข้าม ' + skipped + ' รูปที่โหลดไม่ได้)' : ''));
      row.querySelector('[data-a]').textContent = 'สร้างใหม่';
    }).catch(function (err) { say('ไม่สำเร็จ: ' + (err.message || err)); bar.hidden = true; throw err; });
  }

  // ดาวน์โหลดหลายไฟล์: ทยอยโหลดทีละไฟล์ (เบราว์เซอร์อาจถามอนุญาตให้ดาวน์โหลดหลายไฟล์ครั้งแรก)
  function downloadMany(ids) {
    if (!ids.length) return;
    if (DEMO) { toast('โหมดตัวอย่าง: จะดาวน์โหลด ' + ids.length + ' รูป'); return; }
    var i = 0;
    toast('กำลังดาวน์โหลด ' + ids.length + ' รูป… ถ้าเบราว์เซอร์ถาม ให้กดอนุญาต');
    (function next() {
      if (i >= ids.length) { toast('ส่งคำสั่งดาวน์โหลดครบ ' + ids.length + ' รูปแล้ว'); return; }
      var f = document.createElement('iframe'); f.style.display = 'none'; f.src = original(ids[i]);
      document.body.appendChild(f); setTimeout(function () { f.remove(); }, 60000);
      i++; setTimeout(next, 900);
    })();
  }

  function shareLink(title) {
    var url = location.href;
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('คัดลอกลิงก์แล้ว'); }, function () { prompt('คัดลอกลิงก์นี้', url); });
    else prompt('คัดลอกลิงก์นี้', url);
  }

  // ---------- สื่อประชาสัมพันธ์ ----------
  function viewPR(params) {
    loading();
    api('pr').then(function (list) {
      var cats = PR_ORDER.slice();
      list.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
      var state = { tab: cats.indexOf(params.tab) >= 0 ? params.tab : cats[0] };
      app.innerHTML = pageHead('สื่อประชาสัมพันธ์', 'โหลดไปใช้ต่อได้', '#/',
        '<div class="tabs" role="tablist" aria-label="หมวดสื่อ" id="pr-tabs" style="grid-template-columns:repeat(' + Math.min(cats.length, 3) + ',minmax(0,1fr))"></div>') +
        '<main class="wrap"><div class="pr-grid" id="pr-grid"></div></main>' + footer(true);
      var items = [];
      function render() {
        document.getElementById('pr-tabs').innerHTML = cats.map(function (c) {
          return '<button type="button" role="tab" data-t="' + esc(c) + '" aria-selected="' + (state.tab === c) + '">' + esc(PR_SHORT[c] || c) + '</button>';
        }).join('');
        items = list.filter(function (x) { return x.cat === state.tab; });
        document.getElementById('pr-grid').innerHTML = items.length ? items.map(function (x, i) {
          return '<article class="pr-card"><button type="button" class="img" data-i="' + i + '" aria-label="ดูภาพ ' + esc(x.title) + '"><img src="' + esc(thumb(x.id, 600)) + '" alt="" loading="lazy"></button>' +
            '<div class="body"><h3>' + esc(x.title) + '</h3><div class="meta">' + esc(thaiDate(x.date)) + '</div>' +
            '<a class="btn outline" href="' + esc(original(x.id)) + '" target="_blank" rel="noopener">' + I.down + ' ดาวน์โหลด</a></div></article>';
        }).join('') : '<div class="state" style="grid-column:1/-1"><h2>ยังไม่มีสื่อในหมวดนี้</h2></div>';
      }
      render();
      document.getElementById('pr-tabs').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state.tab = b.getAttribute('data-t'); render();
        history.replaceState(null, '', '#/pr?tab=' + encodeURIComponent(state.tab));
      });
      document.getElementById('pr-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        openViewer(items.map(function (x) { return { id: x.id, caption: x.title + ' · ' + thaiDate(x.date) }; }), Number(b.getAttribute('data-i')));
      });
    }).catch(failed);
  }

  // ---------- ค้นหา ----------
  function viewSearch(params) {
    var q = (params.q || '').trim();
    loading();
    Promise.all([api('events'), api('pr')]).then(function (r) {
      var lq = q.toLowerCase();
      var ev = r[0].filter(function (e) { return (e.title + ' ' + e.tags.join(' ')).toLowerCase().indexOf(lq) >= 0; });
      var pr = r[1].filter(function (x) { return (x.title + ' ' + x.cat).toLowerCase().indexOf(lq) >= 0; });
      app.innerHTML = pageHead('ผลการค้นหา', '"' + q + '" · พบ ' + (ev.length + pr.length) + ' รายการ', '#/') +
        '<main class="wrap">' +
        (ev.length ? '<p class="label">กิจกรรม</p><div class="list">' + ev.map(eventCard).join('') + '</div>' : '') +
        (pr.length ? '<p class="label">สื่อประชาสัมพันธ์</p><div class="pr-grid">' + pr.map(function (x) {
          return '<article class="pr-card"><a class="img" href="#/pr?tab=' + encodeURIComponent(x.cat) + '" style="display:block;aspect-ratio:1;background:var(--tint)"><img src="' + esc(thumb(x.id, 600)) +
            '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></a><div class="body"><h3>' + esc(x.title) + '</h3><div class="meta">' + esc(x.cat) + '</div></div></article>';
        }).join('') + '</div>' : '') +
        (!ev.length && !pr.length ? '<div class="state"><h2>ไม่พบรายการ</h2><p>ลองใช้คำที่สั้นลง เช่น ชื่องานบางส่วน</p></div>' : '') +
        '</main>' + footer(true);
    }).catch(failed);
  }

  // ---------- อัลบั้ม (อาคารสถานที่ / ห้องเรียน) ----------
  function viewAlbums(set) {
    loading();
    api('albums').then(function (all) {
      var list = all.filter(function (x) { return x.set === set; });
      var title = ALBUM_SETS[set] || 'อัลบั้ม';
      app.innerHTML = pageHead(title, list.length + ' อัลบั้ม · ดาวน์โหลดไปใช้งานได้', '#/',
        '<label class="search">' + I.search + '<input type="search" id="al-q" placeholder="ค้นหาชื่ออาคาร ห้อง หรือสถานที่" aria-label="ค้นหาอัลบั้ม"></label>') +
        '<main class="wrap"><div class="list" id="al-list"></div></main>' + footer(true);
      function render(q) {
        q = (q || '').toLowerCase();
        var items = list.filter(function (x) { return !q || (x.title + ' ' + x.tags.join(' ')).toLowerCase().indexOf(q) >= 0; });
        document.getElementById('al-list').innerHTML = items.length ? items.map(function (x) {
          return '<a class="card" href="#/album/' + encodeURIComponent(x.id) + '">' +
            (x.cover ? '<img class="cover" src="' + esc(thumb(x.cover, 800)) + '" alt="" loading="lazy">' : '<div class="cover"></div>') +
            '<div class="body"><h3>' + esc(x.title) + '</h3><div class="meta">' + (x.date ? '<span>ถ่ายเมื่อ ' + esc(thaiDate(x.date)) + '</span>' : '') + '<span>' + x.count + ' รูป</span></div>' +
            (x.tags.length ? '<div class="tags">' + x.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div></a>';
        }).join('') : '<div class="state" style="grid-column:1/-1"><h2>ยังไม่มีอัลบั้ม</h2></div>';
      }
      render('');
      document.getElementById('al-q').addEventListener('input', function (e) { render(e.target.value.trim()); });
    }).catch(failed);
  }

  // ---------- ผลงานแพ็กเกจจิ้ง ----------
  function viewPkgs(params) {
    loading();
    api('pkgs').then(function (list) {
      var state = { q: params.q || '' };
      app.innerHTML = pageHead('ภาพถ่ายผลิตภัณฑ์', 'ภาพผลิตภัณฑ์ชุมชนและผู้ประกอบการ', '#/',
        '<label class="search">' + I.search + '<input type="search" id="pk-q" placeholder="ค้นหาชื่อผลิตภัณฑ์หรือชุมชน" aria-label="ค้นหาผลิตภัณฑ์" value="' + esc(state.q) + '"></label>') +
        '<main class="wrap"><div class="pk-grid" id="pk-list"></div></main>' + footer(true);
      function render() {
        var q = state.q.toLowerCase();
        var items = list.filter(function (x) { return !q || (x.title + ' ' + x.owner + ' ' + x.tags.join(' ')).toLowerCase().indexOf(q) >= 0; });
        document.getElementById('pk-list').innerHTML = items.length ? items.map(function (x) {
          return '<a class="pk-card" href="#/pkg/' + encodeURIComponent(x.id) + '">' +
            (x.cover ? '<img src="' + esc(thumb(x.cover, 700)) + '" alt="" loading="lazy">' : '<span class="ph"></span>') +
            '<span class="body"><b>' + esc(x.title) + '</b>' + (x.owner ? '<small>' + esc(x.owner) + '</small>' : '') +
            '<small class="d">' + esc(thaiDate(x.date)) + ' · ' + x.count + ' ภาพ</small></span></a>';
        }).join('') : '<div class="state" style="grid-column:1/-1"><h2>ยังไม่มีผลงาน</h2></div>';
      }
      render();
      document.getElementById('pk-q').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });
    }).catch(failed);
  }

  function viewPkg(id) {
    loading();
    api('pkg', { id: id }).then(function (x) {
      app.innerHTML = pageHead(x.title, (x.owner ? x.owner + ' · ' : '') + thaiDate(x.date), '#/pkgs') +
        '<main class="wrap"><div class="lock-note">' + I.lock + '<span><b>ภาพตัวอย่างผลงาน</b> ขยายและดาวน์โหลดได้เฉพาะผู้ที่ได้รับลิงก์จากผู้ดูแล · <a href="#/getfile?pkg=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(x.title + (x.owner ? ' · ' + x.owner : '')) + '">ขอรับไฟล์ภาพ</a></span></div>' +
        '<div class="grid pk" id="pk-grid">' + x.photos.map(function (p, i) {
          return '<div class="tile-lock"><img src="' + esc(thumb(p.id, 400)) + '" alt="" loading="lazy" draggable="false"></div>';
        }).join('') + '</div>' +
        '<div class="pk-cta"><b>สนใจให้ถ่ายภาพผลิตภัณฑ์ของคุณ?</b><span><a href="#/request">ขอใช้บริการ</a> หรือติดต่อ ' + esc(BRAND.credit.replace('ถ่ายภาพและผลิตสื่อโดย ', '')) + '</span></div></main>' + footer(true);
      var hr = document.querySelector('.page-head .row');
      if (hr) {
        var qb = document.createElement('button'); qb.type = 'button'; qb.className = 'icon-btn light'; qb.style.marginLeft = 'auto';
        qb.setAttribute('aria-label', 'แสดง QR ของผลิตภัณฑ์นี้'); qb.innerHTML = I.qr; hr.appendChild(qb);
        qb.addEventListener('click', function () { openQR(x.title, x.owner || ''); });
      }

    }).catch(failed);
  }

  // ---------- ภาพบุคคล ----------
  function viewPortraits(params) {
    var tab = params.tab === 'students' ? 'students' : 'staff';
    app.innerHTML = pageHead('ภาพบุคคล', 'ถ่ายในสตูดิโอและนอกสถานที่', '#/',
      '<div class="tabs two" role="tablist" aria-label="กลุ่มบุคคล" id="pt-tabs">' +
      '<button type="button" role="tab" data-t="staff" aria-selected="' + (tab === 'staff') + '">อาจารย์และบุคลากร</button>' +
      '<button type="button" role="tab" data-t="students" aria-selected="' + (tab === 'students') + '">นักศึกษา</button></div>') +
      '<main class="wrap" id="pt-body"></main>' + footer(true);
    document.getElementById('pt-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]'); if (b) go('#/portraits?tab=' + b.getAttribute('data-t'));
    });
    var body = document.getElementById('pt-body');
    body.innerHTML = '<div class="state"><div class="spinner"></div></div>';
    api('portraits').then(function (all) {
      var list = all.filter(function (x) { return x.set === tab; });
      body.innerHTML = '<p class="pt-note">ภาพตัวอย่างของแต่ละชุด · ต้องการไฟล์ภาพ <a href="#/request">ขอรับลิงก์ได้ที่นี่</a> ผู้ดูแลจะส่งลิงก์ดาวน์โหลดให้</p>' +
        '<label class="search light">' + I.search + '<input type="search" id="pt-q" placeholder="ค้นหาชุดภาพ เช่น สาขาหรือชื่อหน่วยงาน" aria-label="ค้นหาชุดภาพ"></label><div class="pt-list" id="pt-list"></div>';
      function render(q) {
        q = (q || '').toLowerCase();
        var items = list.filter(function (x) { return !q || x.title.toLowerCase().indexOf(q) >= 0; });
        document.getElementById('pt-list').innerHTML = items.length ? items.map(function (x) {
          return '<a class="pt-card" href="#/album/' + encodeURIComponent(x.id) + '"><div class="pt-thumbs">' + x.previews.map(function (id) {
              return '<img src="' + esc(thumb(id, 220)) + '" alt="" loading="lazy" draggable="false">';
            }).join('') + '</div><div class="body"><h3>' + esc(x.title) + '</h3><div class="meta">' +
            (x.date ? '<span>ถ่ายเมื่อ ' + esc(thaiDate(x.date)) + '</span>' : '') + '<span>' + x.count + ' รูป</span></div></div></a>';
        }).join('') : '<div class="state"><h2>ยังไม่มีชุดภาพ</h2></div>';
      }
      render('');
      document.getElementById('pt-q').addEventListener('input', function (e) { render(e.target.value.trim()); });
    }).catch(failed);
  }

  // ---------- ขอใช้บริการ ----------
  var REQ_TYPES = [
    { name: 'ถ่ายภาพกิจกรรม', date: 'วันที่จัดงาน', hint: 'ชื่องาน สถานที่ เวลาเริ่ม–เลิก จำนวนผู้ร่วมงานโดยประมาณ' },
    { name: 'ถ่ายภาพบุคคล', date: 'วันที่สะดวกถ่าย', hint: 'ถ่ายในสตูดิโอหรือนอกสถานที่ จำนวนคน และนำภาพไปใช้ทำอะไร' },
    { name: 'แบนเนอร์ประชาสัมพันธ์', date: 'วันที่ต้องใช้', hint: 'หัวข้อ ข้อความที่ต้องการ ขนาดที่ใช้ (โพสต์ / Story / ไวนิล)' },
    { name: 'ภาพแสดงความยินดี', date: 'วันที่ต้องใช้', hint: 'ชื่อผู้ได้รับ ความสำเร็จ และแนบลิงก์รูปบุคคล' },
    { name: 'ขอรับไฟล์ภาพ', date: 'ต้องการรับภายในวันที่', hint: 'อัลบั้มหรือชุดภาพที่ต้องการ และนำไปใช้ทำอะไร (เช่น ทำโปรไฟล์ ผลงานวิชาการ ประชาสัมพันธ์)', lead: 0 }
  ];
  var LEAD_HOURS = Number(C.REQUEST_LEAD_HOURS || 24);
  function isoDay(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function beDate(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return iso || ''; var y = Number(m[1]); return thaiDate((y < 2400 ? y + 543 : y) + '-' + m[2] + '-' + m[3]); }
  function myCodes() { try { return JSON.parse(localStorage.getItem('msh_req') || '[]'); } catch (e) { return []; } }
  function saveCode(c) { try { var a = myCodes().filter(function (x) { return x !== c; }); a.unshift(c); localStorage.setItem('msh_req', JSON.stringify(a.slice(0, 10))); } catch (e) {} }

  function doneHtml(code, title) {
    return '<div class="rq-done">' + I.check + '<h2>' + esc(title || 'ส่งคำขอเรียบร้อย') + '</h2><p>รหัสคำขอของคุณ</p>' +
      '<div class="rq-code">' + esc(code) + '</div>' +
      '<button type="button" class="btn outline" data-copy="' + esc(code) + '">คัดลอกรหัส</button>' +
      '<p>เก็บรหัสนี้ไว้ใช้ติดตามสถานะ ผู้ดูแลจะติดต่อกลับตามช่องทางที่ให้ไว้</p>' +
      '<a class="btn primary wide" href="#/request?tab=track&code=' + encodeURIComponent(code) + '">ติดตามสถานะ</a></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { toast('คัดลอกรหัสแล้ว'); });
  });

  // หน้าขอรับไฟล์ภาพ (แยกจากคำขอใช้บริการ) กรอกแค่ 4 ช่อง
  function viewGetFile(params) {
    var src = params.album ? 'album/' + params.album : params.pkg ? 'pkg/' + params.pkg : '';
    var hasAlbum = !!src;
    var albumLink = hasAlbum ? location.href.split('#')[0] + '#/' + src : '';
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    app.innerHTML = pageHead('ขอรับไฟล์ภาพ', 'รับลิงก์ไฟล์ขนาดเต็มทางอีเมล', hasAlbum ? '#/' + src : '#/') +
      '<main class="wrap" id="gf-body"><form class="rq-form" id="gf-form" novalidate>' +
      (hasAlbum ? '<div class="gf-album">' + I.folder + '<span>' + (params.pkg ? 'ผลิตภัณฑ์ที่ขอ' : 'อัลบั้มที่ขอ') + '<b>' + esc(params.title || 'อัลบั้มนี้') + '</b></span></div>' : '') +
      '<label class="fld">ชื่อ-สกุลผู้ขอ *<input name="name" required maxlength="120" autocomplete="name"></label>' +
      '<label class="fld">อีเมล *<input name="email" type="email" required maxlength="160" autocomplete="email" inputmode="email" placeholder="name@example.com">' +
        '<small class="fld-hint">ผู้ดูแลจะส่งลิงก์ไฟล์ขนาดเต็มไปที่อีเมลนี้</small></label>' +
      '<label class="fld">' + (hasAlbum ? 'ภาพที่ต้องการ / นำไปใช้ทำอะไร (ไม่บังคับ)' : 'อัลบั้มหรือภาพที่ต้องการ *') +
        '<textarea name="note" rows="3" maxlength="2000"' + (hasAlbum ? '' : ' required') + ' placeholder="' + (hasAlbum ? 'เช่น ขอเฉพาะรูปรหัส 6801001 · ใช้ทำโปรไฟล์' : 'ชื่ออัลบั้ม หรือชื่อ/รหัสในภาพ และนำไปใช้ทำอะไร') + '"></textarea></label>' +
      '<label class="hp" aria-hidden="true">เว็บไซต์<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="rq-note">ผู้ดูแลจะตรวจคำขอแล้วส่งลิงก์ไปทางอีเมล · ได้รหัสคำขอไว้ติดตามสถานะทันทีหลังส่ง</p>' +
      '<p class="rq-err" id="gf-err" role="alert"></p>' +
      '<button type="submit" class="btn primary wide" id="gf-send">ส่งคำขอรับไฟล์</button></form></main>' + footer(true);
    var form = document.getElementById('gf-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, err = document.getElementById('gf-err');
      var name = f.name.value.trim(), email = f.email.value.trim(), note = f.note.value.trim();
      if (!name || !email) { err.textContent = 'กรุณากรอกชื่อและอีเมล'; return; }
      if (!EMAIL.test(email)) { err.textContent = 'รูปแบบอีเมลไม่ถูกต้อง'; f.email.focus(); return; }
      if (!hasAlbum && !note) { err.textContent = 'กรุณาระบุอัลบั้มหรือภาพที่ต้องการ'; return; }
      var detail = (hasAlbum ? (params.pkg ? 'ผลิตภัณฑ์: ' : 'อัลบั้ม: ') + (params.title || params.album || params.pkg) : '') + (note ? (hasAlbum ? '\n' : '') + note : '');
      var data = { action: 'request', type: 'ขอรับไฟล์ภาพ', name: name, unit: '', contact: email,
        need: isoDay(new Date()), detail: detail, link: albumLink.indexOf('https://') === 0 ? albumLink : '', website: f.website.value };
      err.textContent = '';
      var btn = document.getElementById('gf-send'); btn.disabled = true; btn.textContent = 'กำลังส่ง…';
      postApi(data).then(function (res) {
        saveCode(res.code);
        document.getElementById('gf-body').innerHTML = doneHtml(res.code, 'ส่งคำขอรับไฟล์เรียบร้อย');
      }).catch(function (x) { err.textContent = x.message || 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง'; btn.disabled = false; btn.textContent = 'ส่งคำขอรับไฟล์'; });
    });
  }

  function viewRequest(params) {
    var tab = params.tab === 'track' ? 'track' : 'form';
    app.innerHTML = pageHead('ขอใช้บริการ', 'จองถ่ายภาพ · ขอทำสื่อประชาสัมพันธ์', '#/',
      '<div class="tabs two" role="tablist" aria-label="เมนูคำขอ" id="rq-tabs">' +
      '<button type="button" role="tab" data-t="form" aria-selected="' + (tab === 'form') + '">ส่งคำขอ</button>' +
      '<button type="button" role="tab" data-t="track" aria-selected="' + (tab === 'track') + '">ติดตามสถานะ</button></div>') +
      '<main class="wrap" id="rq-body"></main>' + footer(true);
    document.getElementById('rq-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]'); if (b) go('#/request?tab=' + b.getAttribute('data-t'));
    });
    if (tab === 'track') return renderTrack(params.code || '');
    var preIdx = 0;
    if (params.type === 'file') REQ_TYPES.forEach(function (t, i) { if (t.lead === 0) preIdx = i; });
    var leadOf = function (t) { return t.lead === 0 ? 0 : LEAD_HOURS; };
    var minFor = function (t) { return isoDay(new Date(Date.now() + leadOf(t) * 3600000)); };
    var minDay = minFor(REQ_TYPES[preIdx]);
    var preDetail = params.title ? 'ขอรับไฟล์ภาพจาก: ' + params.title + '\nนำไปใช้: ' : '';
    var preLink = params.album ? location.href.split('#')[0] + '#/album/' + params.album : '';
    var body = document.getElementById('rq-body');
    body.innerHTML = '<form class="rq-form" id="rq-form" novalidate>' +
      '<fieldset class="rq-types"><legend>ต้องการให้ช่วยเรื่องอะไร *</legend>' + REQ_TYPES.map(function (t, i) {
        if (t.lead === 0) return '';
        return '<label class="rq-type"><input type="radio" name="type" value="' + esc(t.name) + '"' + (i === preIdx ? ' checked' : '') + '><span>' + esc(t.name) + '</span></label>';
      }).join('') + '</fieldset>' +
      '<label class="fld">ชื่อ-สกุลผู้ขอ *<input name="name" required maxlength="120" autocomplete="name"></label>' +
      '<div class="two-col"><label class="fld">สาขา / หน่วยงาน<input name="unit" maxlength="120"></label>' +
      '<label class="fld"><span><span id="rq-date-label">' + REQ_TYPES[preIdx].date + '</span> *</span><input type="date" name="need" required min="' + minDay + '"></label></div>' +
      '<label class="fld">ช่องทางติดต่อกลับ (อีเมลหรือเบอร์โทร) *<input name="contact" required maxlength="160" autocomplete="email"><small class="fld-hint">กรอกอีเมลเพื่อรับแจ้งเมื่อสถานะคำขอเปลี่ยน</small></label>' +
      '<label class="fld">รายละเอียด *<textarea name="detail" rows="4" required maxlength="3000" id="rq-detail" placeholder="' + esc(REQ_TYPES[preIdx].hint) + '">' + esc(preDetail) + '</textarea></label>' +
      '<label class="fld">ลิงก์ไฟล์ประกอบ (ถ้ามี)<input name="link" type="url" maxlength="500" value="' + esc(preLink) + '" placeholder="ลิงก์ Google Drive ของรูป โลโก้ หรือข้อความ"></label>' +
      '<label class="hp" aria-hidden="true">เว็บไซต์<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="rq-note">โปรดส่งคำขอล่วงหน้าอย่างน้อย ' + (LEAD_HOURS % 24 ? LEAD_HOURS + ' ชั่วโมง' : (LEAD_HOURS / 24 === 1 ? '24 ชั่วโมง' : LEAD_HOURS / 24 + ' วัน')) + ' · ได้รหัสคำขอไว้ติดตามสถานะทันทีหลังส่ง</p>' +
      '<p class="rq-err" id="rq-err" role="alert"></p>' +
      '<button type="submit" class="btn primary wide" id="rq-send">ส่งคำขอ</button></form>';
    var form = document.getElementById('rq-form');
    form.addEventListener('change', function (e) {
      if (e.target.name !== 'type') return;
      var t = REQ_TYPES.filter(function (x) { return x.name === e.target.value; })[0];
      document.getElementById('rq-date-label').textContent = t.date;
      minDay = minFor(t); form.elements.need.min = minDay;
      document.getElementById('rq-detail').placeholder = t.hint;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, err = document.getElementById('rq-err');
      var data = { action: 'request', type: (form.querySelector('input[name=type]:checked') || {}).value, name: f.name.value.trim(), unit: f.unit.value.trim(),
        contact: f.contact.value.trim(), need: f.need.value, detail: f.detail.value.trim(), link: f.link.value.trim(), website: f.website.value };
      if (!data.name || !data.contact || !data.need || !data.detail) { err.textContent = 'กรุณากรอกช่องที่มีเครื่องหมาย * ให้ครบ'; return; }
      if (data.need < minDay) { err.textContent = minDay === isoDay(new Date()) ? 'เลือกวันที่ตั้งแต่วันนี้เป็นต้นไป' : 'วันที่ต้องการต้องห่างจากวันนี้อย่างน้อย ' + LEAD_HOURS + ' ชั่วโมง'; return; }
      if (data.link && !/^https?:\/\//.test(data.link)) { err.textContent = 'ลิงก์ไฟล์ประกอบต้องขึ้นต้นด้วย https://'; return; }
      err.textContent = '';
      var btn = document.getElementById('rq-send'); btn.disabled = true; btn.textContent = 'กำลังส่ง…';
      postApi(data).then(function (res) {
        saveCode(res.code);
        body.innerHTML = '<div class="rq-done">' + I.check + '<h2>ส่งคำขอเรียบร้อย</h2><p>รหัสคำขอของคุณ</p>' +
          '<div class="rq-code" id="rq-code">' + esc(res.code) + '</div>' +
          '<button type="button" class="btn outline" id="rq-copy">คัดลอกรหัส</button>' +
          '<p>เก็บรหัสนี้ไว้ใช้ติดตามสถานะ ผู้ดูแลจะติดต่อกลับตามช่องทางที่ให้ไว้</p>' +
          '<a class="btn primary wide" href="#/request?tab=track&code=' + encodeURIComponent(res.code) + '">ติดตามสถานะ</a></div>';
        document.getElementById('rq-copy').addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(res.code).then(function () { toast('คัดลอกรหัสแล้ว'); });
        });
      }).catch(function (x) { err.textContent = x.message || 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง'; btn.disabled = false; btn.textContent = 'ส่งคำขอ'; });
    });
  }

  function renderTrack(code) {
    var body = document.getElementById('rq-body'), mine = myCodes();
    body.innerHTML = '<form class="rq-form" id="tr-form"><label class="fld">รหัสคำขอ<input name="code" id="tr-code" placeholder="REQ-261212-XXXXX" value="' + esc(code) + '" autocapitalize="characters"></label>' +
      '<button type="submit" class="btn primary wide">ตรวจสถานะ</button></form>' +
      (mine.length ? '<p class="label">คำขอที่ส่งจากเครื่องนี้</p><div class="chips" id="tr-mine">' + mine.map(function (c) { return '<button type="button" class="chip" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' : '') +
      '<div id="tr-out"></div>';
    function check(c) {
      c = (c || '').trim().toUpperCase(); if (!c) return;
      var out = document.getElementById('tr-out'); out.innerHTML = '<div class="state"><div class="spinner"></div></div>';
      trackApi(c).then(function (r) {
        var steps = ['รับเรื่องแล้ว', 'กำลังทำ', 'เสร็จแล้ว'], cancelled = r.status === 'ยกเลิก';
        out.innerHTML = '<div class="tr-card"><div class="tr-top"><span><small>' + esc(r.type) + '</small><b>' + esc(r.code) + '</b></span><span class="tr-badge s' + (cancelled ? 'x' : r.step) + '">' + esc(r.status) + '</span></div>' +
          (cancelled ? '' : '<div class="tr-steps">' + steps.map(function (st, i) { return '<span class="' + (i <= r.step ? 'on' : '') + '">' + st + '</span>'; }).join('') + '</div>') +
          '<div class="meta"><span>ส่งเมื่อ ' + esc(beDate(r.sent)) + '</span><span>ต้องการ ' + esc(beDate(r.need)) + '</span></div>' +
          (r.note ? '<p class="tr-note">' + esc(r.note) + '</p>' : '') +
          (r.link ? '<a class="btn gold wide" href="' + esc(r.link) + '" target="_blank" rel="noopener">' + I.down + ' เปิดไฟล์งาน</a>' : '') + '</div>';
      }).catch(function (x) { out.innerHTML = '<p class="rq-err">' + esc(x.message) + '</p>'; });
    }
    document.getElementById('tr-form').addEventListener('submit', function (e) { e.preventDefault(); check(document.getElementById('tr-code').value); });
    var m = document.getElementById('tr-mine');
    if (m) m.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { document.getElementById('tr-code').value = b.getAttribute('data-c'); check(b.getAttribute('data-c')); } });
    if (code) check(code);
  }

  function postApi(data) {
    if (DEMO) return new Promise(function (res) { setTimeout(function () { res({ ok: true, code: 'REQ-261212-DEMO1' }); }, 400); });
    return fetch(C.API_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error('ส่งไม่สำเร็จ (HTTP ' + r.status + ')'); return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'ส่งไม่สำเร็จ'); return j; });
  }
  function trackApi(code) {
    if (DEMO) return Promise.resolve({ code: code, type: 'ถ่ายภาพบุคคล', sent: '2026-12-12', need: '2026-12-20', status: 'กำลังทำ', step: 1, link: '', note: 'นัดถ่ายที่สตูดิโอคณะ 10:00 น.' });
    return fetch(C.API_URL + '?action=track&code=' + encodeURIComponent(code), { redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'ตรวจสถานะไม่สำเร็จ'); return j.data; });
  }

  function viewSoon(which) {
    var t = which === 'portraits' ? 'ภาพบุคคล' : 'ขอใช้บริการ';
    app.innerHTML = pageHead(t, 'อยู่ระหว่างพัฒนา', '#/') +
      '<main class="wrap state"><h2>เปิดให้ใช้งานเร็ว ๆ นี้</h2><p>' +
      (which === 'portraits' ? 'ภาพตัวอย่างของอาจารย์ บุคลากร และนักศึกษา' : 'จองคิวถ่ายภาพ ขอทำแบนเนอร์ และติดตามสถานะคำขอ') +
      '</p><p><a class="btn primary" href="#/">กลับหน้าแรก</a></p></main>' + footer(true);
  }

  // ---------- QR ของงาน ----------
  var QB = document.getElementById('qrbox');
  function openQR(title, sub) {
    if (!window.QR) { toast('โหลดตัวสร้าง QR ไม่สำเร็จ'); return; }
    var url = location.href;
    document.getElementById('qr-title').textContent = title;
    document.getElementById('qr-sub').textContent = sub || '';
    document.getElementById('qr-img').innerHTML = window.QR.svg(url);
    document.getElementById('qr-url').textContent = url.replace(/^https?:\/\//, '');
    QB.hidden = false; document.body.style.overflow = 'hidden';
    QB.querySelector('[data-q="close"]').focus();
  }
  function closeQR() { QB.hidden = true; document.body.style.overflow = ''; }
  function saveQR() {
    var svgEl = document.querySelector('#qr-img svg'); if (!svgEl) return;
    var img = new Image(), blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml' }), u = URL.createObjectURL(blob);
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = c.height = 1200;
      var g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, 1200, 1200); URL.revokeObjectURL(u);
      var a = document.createElement('a'); a.download = 'QR-' + document.getElementById('qr-title').textContent.replace(/[\\/:*?"<>|]/g, '').slice(0, 60) + '.png';
      a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
    };
    img.src = u;
  }
  QB.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) { if (e.target === QB) closeQR(); return; }
    var q = b.getAttribute('data-q');
    if (q === 'close') closeQR(); else if (q === 'print') window.print(); else if (q === 'save') saveQR();
  });
  QB.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeQR(); });

  // ---------- ดูรูปเต็ม ----------
  var V = { list: [], i: 0, el: document.getElementById('viewer'), img: document.getElementById('viewer-img') };
  function openViewer(list, i, opt) {
    V.list = list; V.i = i; V.el.hidden = false; document.body.style.overflow = 'hidden';
    V.el.querySelector('.viewer-actions').style.display = opt && opt.noDownload ? 'none' : '';
    V.el.querySelector('.viewer-hint').style.display = opt && opt.noDownload ? 'none' : '';
    showPhoto();
    V.el.querySelector('[data-act="close"]').focus();
  }
  function closeViewer() { V.el.hidden = true; document.body.style.overflow = ''; V.img.removeAttribute('src'); }
  function showPhoto() {
    var p = V.list[V.i];
    V.img.src = thumb(p.id, 1600);
    document.getElementById('viewer-count').textContent = (V.i + 1) + ' / ' + V.list.length;
    document.getElementById('viewer-caption').textContent = p.caption || '';
    document.getElementById('viewer-social').href = thumb(p.id, 2048);
    document.getElementById('viewer-full').href = original(p.id);
    V.el.querySelector('.prev').style.visibility = V.i > 0 ? 'visible' : 'hidden';
    V.el.querySelector('.next').style.visibility = V.i < V.list.length - 1 ? 'visible' : 'hidden';
    if (V.list[V.i + 1]) { var pre = new Image(); pre.src = thumb(V.list[V.i + 1].id, 1600); }
  }
  function step(d) { var n = V.i + d; if (n >= 0 && n < V.list.length) { V.i = n; showPhoto(); } }
  V.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'close') closeViewer(); else if (a === 'prev') step(-1); else if (a === 'next') step(1);
  });
  V.el.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });
  var tx = null;
  V.el.querySelector('.viewer-stage').addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  V.el.querySelector('.viewer-stage').addEventListener('touchend', function (e) {
    if (tx == null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  // ---------- โหลดรูปย่อ: ค่อย ๆ แสดง และลองใหม่เมื่อ Drive ตอบไม่ทัน ----------
  document.addEventListener('load', function (e) {
    var t = e.target; if (t && t.tagName === 'IMG') t.classList.add('ok');
  }, true);
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || !t.src || t.src.indexOf('drive.google.com/thumbnail') < 0) return;
    var n = Number(t.getAttribute('data-retry') || 0);
    if (n >= 4) return;
    t.setAttribute('data-retry', n + 1);
    setTimeout(function () { t.src = t.src.replace(/&r=\d+$/, '') + '&r=' + (n + 1); }, 700 * (n + 1) + Math.random() * 600);
  }, true);

  // ---------- เส้นทาง ----------
  function route() {
    navSeq++;
    if (!V.el.hidden) closeViewer();
    if (!QB.hidden) closeQR();
    var r = parseHash();
    var p = r.parts;
    window.scrollTo(0, 0);
    if (!p.length) viewHome();
    else if (p[0] === 'events') viewEvents(r.params);
    else if (p[0] === 'event' && p[1]) viewEvent(p[1]);
    else if (p[0] === 'pr') viewPR(r.params);
    else if (p[0] === 'pkgs') viewPkgs(r.params);
    else if (p[0] === 'albums' && p[1]) viewAlbums(p[1]);
    else if (p[0] === 'album' && p[1]) viewEvent(p[1], 'album', r.params);
    else if (p[0] === 'pkg' && p[1]) viewPkg(p[1]);
    else if (p[0] === 'search') viewSearch(r.params);
    else if (p[0] === 'soon') viewSoon(p[1]);
    else if (p[0] === 'portraits') viewPortraits(r.params);
    else if (p[0] === 'request') viewRequest(r.params);
    else if (p[0] === 'getfile') viewGetFile(r.params);
    else if (p[0] === 'install') viewInstall();
    else if (p[0] === 's' && p[1]) viewShare(p[1]);
    else if (p[0] === 'face' && p[1]) viewFace(p[1]);
    else if (p[0] === 'admin' && p[1] === 'face') viewFaceAdmin();
    else viewHome();
  }
  window.addEventListener('hashchange', route);
  route();

  // ================= ข้อมูลตัวอย่าง (โหมด demo) =================
  function demoImg(id, w) {
    var palette = ['#8A73B4', '#B9A68A', '#9DB5A0', '#C7A0A0', '#A3A9C7', '#C9B98F', '#94AFAF', '#B7A3BE', '#A9B8C9'];
    var n = 0; for (var i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) % 997;
    var c = palette[n % palette.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="267" viewBox="0 0 400 300" preserveAspectRatio="none"><rect width="400" height="300" fill="' + c + '"/>' +
      '<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6"><rect x="150" y="105" width="100" height="80" rx="10"/><circle cx="182" cy="135" r="11"/><path d="M250 165l-30-28-48 48"/></g></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function demoApi(action, params) {
    if (action === 'share') {
      if (params.code === 'EXPIRED1') return { ok: false, error: 'ลิงก์นี้หมดอายุแล้ว' };
      return { ok: true, data: { title: 'ผศ.ดร.นัสทยา ชุ่มบุญชู', count: 3, expires: '2027-01-02 15:30', photos: [{ id: 'p1', name: 'a.jpg' }, { id: 'p2', name: 'b.jpg' }, { id: 'p3', name: 'c.jpg' }] } };
    }
    var events = [
      { id: 'ev1', year: '2569', date: '2569-12-05', title: 'พิธีไหว้ครู ปีการศึกษา 2569', count: 24, tags: ['พิธีการ'], cover: 'p1' },
      { id: 'ev2', year: '2569', date: '2569-11-20', title: 'ปฐมนิเทศนักศึกษาใหม่ 2569', count: 18, tags: ['พิธีการ'], cover: 'p7' },
      { id: 'ev3', year: '2569', date: '2569-11-08', title: 'พิธีพระราชทานปริญญาบัตร มรภ.กาญจนบุรี', count: 12, tags: ['งานมหาวิทยาลัย'], cover: 'p3' },
      { id: 'ev9', year: '2569', date: '2569-11-05', title: 'ฟุตบอลประเพณี MS Cup 2569', count: 40, tags: ['Sports', 'Football'], cover: 'p4' },
      { id: 'ev10', year: '2569', date: '2569-10-20', title: 'KRU Mini Marathon', count: 60, tags: ['Sports', 'Running'], cover: 'p5' },
      { id: 'ev11', year: '2569', date: '2569-11-20', title: 'KRU Event Production Crew', count: 6, tags: ['KRU Event Production Crew'], cover: 'p2' },
      { id: 'ev4', year: '2568', date: '2568-10-25', title: 'กีฬาสีคณะวิทยาการจัดการ', count: 30, tags: ['กีฬา'], cover: 'p5' }
    ];
    var pr = [
      { id: 'b1', cat: 'แบนเนอร์คณะ', date: '2569-11-28', title: 'รับสมัครนักศึกษาใหม่ รอบ 1', tags: [] },
      { id: 'b2', cat: 'แบนเนอร์คณะ', date: '2569-11-01', title: 'เชิญร่วมสัมมนาวิชาการ', tags: [] },
      { id: 't1', cat: 'ยินดีกับอาจารย์', date: '2569-11-25', title: '[ชื่ออาจารย์] ได้รับตำแหน่งผู้ช่วยศาสตราจารย์', tags: [] },
      { id: 's1', cat: 'ยินดีกับนักศึกษา', date: '2569-12-02', title: '[ชื่อนักศึกษา] รางวัลชนะเลิศแผนธุรกิจ', tags: [] }
    ];
    var pkgs = [
      { id: 'k1', year: '2569', date: '2569-10-02', title: 'น้ำพริกตาแดง', owner: 'วิสาหกิจชุมชน[ชื่อชุมชน]', count: 6, tags: [], cover: 'k1a' },
      { id: 'k2', year: '2569', date: '2569-09-15', title: 'สบู่สมุนไพร', owner: '[ชื่อผู้ประกอบการ]', count: 5, tags: [], cover: 'k2a' }
    ];
    var albums = [
      { id: 'a1', set: 'campus', date: '2569-08-10', title: 'ภาพมุมสูงทั้งมหาวิทยาลัย', count: 12, tags: [], cover: 'a1c' },
      { id: 'a2', set: 'campus', date: '2569-08-10', title: 'อาคารคณะวิทยาการจัดการ', count: 9, tags: [], cover: 'a2c' },
      { id: 'a3', set: 'rooms', date: '2569-06-01', title: 'ห้องปฏิบัติการคอมพิวเตอร์', count: 8, tags: [], cover: 'a3c' },
      { id: 'a4', set: 'staff', date: '2569-09-30', title: 'ภาพโปรไฟล์อาจารย์ สาขาการตลาด', count: 10, tags: [], cover: 'a4c' },
      { id: 'a5', set: 'students', date: '2569-09-30', title: 'ภาพถ่ายนักศึกษาการจัดการ', count: 12, tags: [], cover: 'a5c' }
    ];
    if (action === 'albums') return { ok: true, data: albums.filter(function (x) { return x.set !== 'students' && x.set !== 'staff'; }) };
    if (action === 'portraits') return { ok: true, data: [
      { id: 'a4', set: 'staff', date: '2569-09-30', title: 'ภาพโปรไฟล์อาจารย์ สาขาการตลาด', count: 10, previews: ['s1', 's2', 's3', 's4'] },
      { id: 'a4', set: 'staff', date: '2569-08-15', title: 'ภาพบุคลากร สำนักงานคณบดี', count: 6, previews: ['s5', 's6', 's7', 's8'] },
      { id: 'a5', set: 'students', date: '2569-09-30', title: 'ภาพถ่ายนักศึกษาการจัดการ', count: 12, previews: ['t1', 't2', 't3', 't4'] }] };
    if (action === 'album') {
      var al = albums.filter(function (x) { return x.id === params.id; })[0];
      if (!al) return { ok: false, error: 'not found' };
      var ps = []; for (var q2 = 1; q2 <= al.count; q2++) ps.push({ id: al.id + 'x' + q2, name: q2 + '.jpg' });
      if (al.set === 'campus' || al.set === 'rooms') {
        var cn = ['2569-06-10_อาคารคณะวิทยาการจัดการ', '2569-03-02_หอประชุม', '2568-11-02_อาคารคณะวิทยาการจัดการ มุมสูง', '2568-08-15_ลานกิจกรรม'];
        return { ok: true, data: { full: ['campus', 'staff', 'students'].indexOf(al.set) < 0 || !!params.k, id: al.id, set: al.set, title: al.title, date: al.date, tags: [], categories: [{ key: '_loose', name: 'รูปทั้งหมด', photos: cn.map(function (n, i) { return { id: al.id + 'c' + i, name: n + '.jpg' }; }) }] } };
      }
      if (al.set === 'staff') {
        var sn = ['2569-06-10_อ.จิ้ง-1', '2569-06-10_อ.จิ้ง-2', '2569-06-10_อ.จิ้ง-3', '2568-05-02_อ.จิ้ง-1', '2568-05-02_อ.จิ้ง-2', '2567-08-15_อ.จิ้ง-1'];
        return { ok: true, data: { full: !!params.k, id: al.id, set: al.set, title: 'อ.จิ้ง', date: al.date, tags: [], categories: [{ key: '_loose', name: 'รูปทั้งหมด', photos: sn.map(function (n, i) { return { id: al.id + 's' + i, name: n + '.jpg' }; }) }] } };
      }
      if (al.set === 'students' || al.set === 'staff') {
        var mk = function (pre, names) { return names.map(function (n, i) { return { id: al.id + pre + i, name: n + '.jpg' }; }); };
        return { ok: true, data: { full: ['campus', 'staff', 'students'].indexOf(al.set) < 0 || !!params.k, id: al.id, set: al.set, title: al.title, date: al.date, tags: [], categories: [
          { key: '2569-05-10_นศ ปี1', name: 'นศ ปี1', date: '2569-05-10', photos: mk('n', ['6901001_นายเอ ตั้งใจเรียน', '6901002_นางสาวบี ขยันดี', '6901003_นายซี ใฝ่รู้']) },
          { key: '2568-05-02_นศ ปี1', name: 'นศ ปี1', date: '2568-05-02', photos: mk('o', ['6801001_นายดี มีสุข-1', '6801001_นายดี มีสุข-2']) }] } };
      }
      return { ok: true, data: { full: ['campus', 'staff', 'students'].indexOf(al.set) < 0 || !!params.k, id: al.id, set: al.set, title: al.title, date: al.date, tags: [], categories: [{ name: 'รูปทั้งหมด', photos: ps }] } };
    }
    if (action === 'pkgs') return { ok: true, data: pkgs };
    if (action === 'pkg') {
      var k = pkgs.filter(function (x) { return x.id === params.id; })[0];
      if (!k) return { ok: false, error: 'not found' };
      var ph = []; for (var j = 1; j <= k.count; j++) ph.push({ id: k.id + 'p' + j, name: j + '.jpg' });
      return { ok: true, data: { id: k.id, title: k.title, owner: k.owner, date: k.date, year: k.year, tags: [], photos: ph } };
    }
    if (action === 'events') return { ok: true, data: events };
    if (action === 'pr') return { ok: true, data: pr };
    if (action === 'event') {
      var e = events.filter(function (x) { return x.id === params.id; })[0];
      if (!e) return { ok: false, error: 'not found' };
      var mk = function (prefix, n) { var a = []; for (var i = 1; i <= n; i++) a.push({ id: e.id + prefix + i, name: prefix + i + '.jpg' }); return a; };
      if (isBts(e)) return { ok: true, data: { id: e.id, title: e.title, date: e.date, year: e.year, tags: e.tags, count: 6,
        categories: [{ key: '_loose', name: 'รูปทั้งหมด', photos: ['2569-11-20_คอนเสิร์ตรับน้อง', '2569-11-20_คอนเสิร์ตรับน้อง (2)', '2569-11-08_พิธีพระราชทานปริญญาบัตร', '2569-10-12_งานเกษียณ', '2569-09-30_เวทีกีฬาสี', '2569-08-15_ไหว้ครู'].map(function (n, i) { return { id: e.id + 'c' + i, name: n + '.jpg' }; }) }] } };
      return { ok: true, data: { id: e.id, title: e.title, date: e.date, year: e.year, tags: e.tags, count: e.count,
        categories: [{ name: 'พิธีเปิด', photos: mk('a', 9) }, { name: 'กิจกรรม', photos: mk('b', 9) }, { name: 'ถ่ายรวม', photos: mk('c', 6) }] } };
    }
    if (action === 'home') {
      var latest = events.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6).map(function (x) { return { type: 'event', id: x.id, title: x.title, date: x.date, cover: x.cover, tags: x.tags, uni: isUni(x) }; })
        .concat(pr.map(function (x) { return { type: 'pr', id: x.id, title: x.title, date: x.date, cat: x.cat, cover: x.id }; }));
      latest.sort(function (a, b) { return b.date.localeCompare(a.date); });
      var pinnedDemo = [{ type: 'event', id: events[1].id, title: events[1].title, date: events[1].date, count: 24, cover: events[1].cover, uni: isUni(events[1]) },
        { type: 'album', id: 'a2', set: 'campus', title: 'อาคารคณะวิทยาการจัดการ', date: '2569-08-10', count: 9, cover: 'a2c' },
        { type: 'event', id: events[0].id, title: events[0].title, date: events[0].date, count: 30, cover: events[0].cover, uni: isUni(events[0]) }];
      return { ok: true, data: { pinned: pinnedDemo, featured: events[0], latest: latest.slice(0, 6), counts: { events: events.length, pr: pr.length, pkg: 2 } } };
    }
    return { ok: false, error: 'unknown action' };
  }
})();
