/* MS Media Hub v0.1 — หน้าเว็บ (ทำงานบน GitHub Pages) */
(function () {
  'use strict';
  var C = window.APP_CONFIG || {};
  var DEMO = !C.API_URL || C.API_URL === 'demo';
  var app = document.getElementById('app');
  var memo = {};
  var PR_ORDER = ['แบนเนอร์คณะ', 'ยินดีกับอาจารย์', 'ยินดีกับนักศึกษา'];
  var PR_SHORT = { 'แบนเนอร์คณะ': 'แบนเนอร์คณะ', 'ยินดีกับอาจารย์': 'ยินดีกับอาจารย์', 'ยินดีกับนักศึกษา': 'ยินดีกับนักศึกษา' };
  var ALBUM_SETS = { campus: 'ภาพอาคารสถานที่ (Drone Shot)', rooms: 'ภาพห้องเรียน ห้องปฏิบัติการ' };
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
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/></svg>',
    form: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
    folder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>'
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
  function isUni(e) { return (e.tags || []).some(function (t) { return t.indexOf('มหาวิทยาลัย') >= 0; }); }
  function orgBadge(e) { return isUni(e) ? '<span class="tag uni">งานมหาวิทยาลัย</span>' : '<span class="tag fac">งานคณะ</span>'; }
  function otherTags(e) { return (e.tags || []).filter(function (t) { return t.indexOf('มหาวิทยาลัย') < 0 && t !== 'งานคณะ'; }); }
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
  function api(action, params) {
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
  function footer(light) {
    return '<footer class="foot' + (light ? ' light' : '') + '">' + esc(C.FACULTY || '') +
      (C.CREDIT ? '<br>' + esc(C.CREDIT) : '') + '<br>' + esc(C.SITE_NAME || '') + ' v' + esc(C.VERSION || '') + '</footer>';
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
        var type = x.type === 'event' ? (x.uni ? 'งานมหาวิทยาลัย' : 'งานคณะ') : (x.cat || 'สื่อประชาสัมพันธ์');
        var img = x.cover ? '<img src="' + esc(thumb(x.cover, 200)) + '" alt="" loading="lazy">' : '<span class="ph"></span>';
        return '<a href="' + href + '">' + img + '<span><span class="type' + (x.type === 'event' ? (x.uni ? ' uni' : ' fac') : '') + '">' + esc(type) + '</span><span class="t">' + esc(x.title) +
          '</span><span class="d">' + esc(thaiDate(x.date)) + '</span></span></a>';
      }).join('');
      app.innerHTML = (DEMO ? demoBar() : '') + '<div class="home">' +
        '<section class="hero"' + heroStyle + '><div class="wrap hero-top">' +
          '<a class="brand" href="#/"><img src="assets/logo.png" alt="โลโก้คณะวิทยาการจัดการ"><span>คณะวิทยาการจัดการ</span></a>' +
          (f ? '<a class="badge" href="#/event/' + encodeURIComponent(f.id) + '">ล่าสุด: ' + esc(f.title) + '</a>' : '') +
        '</div><div class="hero-band"><div class="wrap"><div class="eyebrow">MS MEDIA HUB</div><h1>' + esc(C.SITE_TITLE) +
          '</h1><p>ภาพกิจกรรม ภาพบุคคล และสื่อประชาสัมพันธ์ ในที่เดียว</p></div></div></section>' +
        '<div class="wrap home-body">' +
          '<form class="search" id="home-search" role="search"><span aria-hidden="true">' + I.search + '</span>' +
            '<input type="search" name="q" placeholder="ค้นหางาน หรือแบนเนอร์" aria-label="ค้นหาทุกหมวด"></form>' +
          '<nav class="tiles" aria-label="หมวดหลัก">' +
            '<a class="tile main" href="#/events?org=fac">' + I.camera + '<span><b>ภาพกิจกรรมของคณะ</b><small id="cnt-fac">คณะวิทยาการจัดการ</small></span></a>' +
            '<a class="tile uni" href="#/events?org=uni">' + I.camera + '<span><b>ภาพกิจกรรมของมหาวิทยาลัย</b><small id="cnt-uni">มรภ.กาญจนบุรี</small></span></a>' +
            '<a class="tile" href="#/pr">' + I.mega + '<span><b>สื่อประชาสัมพันธ์</b><small>แบนเนอร์ · แสดงความยินดี</small></span></a>' +
            '<a class="tile" href="#/pkgs">' + I.box + '<span><b>ภาพถ่ายผลิตภัณฑ์</b><small>ภาพผลิตภัณฑ์ชุมชนและผู้ประกอบการ' + (d.counts && d.counts.pkg ? ' · ' + d.counts.pkg + ' ผลิตภัณฑ์' : '') + '</small></span></a>' +
            '<a class="tile" href="#/albums/campus">' + I.drone + '<span><b>ภาพอาคารสถานที่</b><small>Drone Shot มหาวิทยาลัย</small></span></a>' +
            '<a class="tile" href="#/albums/rooms">' + I.room + '<span><b>ภาพห้องเรียน ห้องปฏิบัติการ</b><small>ห้องเรียนและห้องแล็บ</small></span></a>' +
            '<a class="tile soon" href="#/soon/portraits"><span class="soon-tag">เร็ว ๆ นี้</span>' + I.person + '<span><b>ภาพบุคคล</b><small>อาจารย์และนักศึกษา</small></span></a>' +
            '<a class="tile soon" href="#/soon/request"><span class="soon-tag">เร็ว ๆ นี้</span>' + I.form + '<span><b>ขอใช้บริการ</b><small>จองถ่ายภาพ · ขอทำสื่อ</small></span></a>' +
          '</nav>' +
          '<section><div class="sec-title"><h2>อัปเดตล่าสุด</h2><a href="#/events">ดูกิจกรรมทั้งหมด</a></div>' +
            (latest ? '<div class="latest">' + latest + '</div>' : '<p class="d">ยังไม่มีรายการที่เผยแพร่</p>') + '</section>' +
        '</div>' + footer() + '</div>';
      api('events').then(function (list) {
        var u = list.filter(isUni).length, f = list.length - u;
        var a = document.getElementById('cnt-fac'), b = document.getElementById('cnt-uni');
        if (a) a.textContent = f + ' งาน'; if (b) b.textContent = u + ' งาน';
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
    api('events').then(function (list) {
      var years = [];
      list.forEach(function (e) { if (e.year && years.indexOf(e.year) < 0) years.push(e.year); });
      years.sort().reverse();
      var state = { year: params.year || '', q: params.q || '', org: params.org || '' };
      app.innerHTML = pageHead('ภาพกิจกรรม', 'ค้นจากชื่องานหรือปีการศึกษา', '#/',
        '<label class="search">' + I.search + '<input type="search" id="ev-q" placeholder="ค้นหาชื่องาน เช่น ไหว้ครู" aria-label="ค้นหาชื่องาน" value="' + esc(state.q) + '"></label>') +
        '<main class="wrap"><div class="chips" id="ev-org" style="padding-top:14px"></div><div class="chips" id="ev-years"></div><div class="list" id="ev-list"></div></main>' + footer(true);
      function render() {
        document.getElementById('ev-years').innerHTML = [''].concat(years).map(function (y) {
          return '<button type="button" class="chip" data-y="' + esc(y) + '" aria-pressed="' + (state.year === y) + '">' + (y ? 'ปี ' + esc(y) : 'ทั้งหมด') + '</button>';
        }).join('');
        var h1 = document.querySelector('.page-head h1');
        if (h1) h1.textContent = state.org === 'uni' ? 'ภาพกิจกรรมของมหาวิทยาลัย' : state.org === 'fac' ? 'ภาพกิจกรรมของคณะ' : 'ภาพกิจกรรมทั้งหมด';
        document.getElementById('ev-org').innerHTML = [['', 'ทั้งหมด', ''], ['fac', 'งานคณะ', ' fac'], ['uni', 'งานมหาวิทยาลัย', ' uni']].map(function (o) {
          return '<button type="button" class="chip org' + o[2] + '" data-o="' + o[0] + '" aria-pressed="' + (state.org === o[0]) + '">' + o[1] + '</button>';
        }).join('');
        var q = state.q.toLowerCase();
        var items = list.filter(function (e) {
          var org = isUni(e) ? 'uni' : 'fac';
          return (!state.year || e.year === state.year) && (!state.org || state.org === org) &&
            (!q || (e.title + ' ' + e.tags.join(' ')).toLowerCase().indexOf(q) >= 0);
        });
        document.getElementById('ev-list').innerHTML = items.length ? items.map(eventCard).join('') :
          '<div class="state" style="grid-column:1/-1"><h2>ไม่พบงาน</h2><p>ลองเปลี่ยนคำค้นหรือปีการศึกษา</p></div>';
      }
      render();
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
  function viewEvent(id, kind) {
    var isAlb = kind === 'album';
    loading();
    api(isAlb ? 'album' : 'event', { id: id }).then(function (ev) {
      var cats = ev.categories || [];
      var all = [];
      cats.forEach(function (c) { c.photos.forEach(function (p) { all.push({ id: p.id, name: p.name, cat: c.name }); }); });
      var state = { cat: '' };
      app.innerHTML = (DEMO ? demoBar() : '') +
        '<header class="ev-head"><div class="wrap"><div class="row">' +
          '<a class="icon-btn back" href="' + (isAlb ? '#/albums/' + encodeURIComponent(ev.set) : '#/events') + '" aria-label="ย้อนกลับ" style="margin-left:-10px">' + I.back + '</a>' +
          '<span><button type="button" class="icon-btn" id="ev-qr" aria-label="แสดง QR ของงานนี้">' + I.qr + '</button><button type="button" class="icon-btn" id="ev-share" aria-label="แชร์ลิงก์งานนี้">' + I.share + '</button></span></div>' +
          '<div class="tags" style="margin:2px 0 4px">' + (isAlb ? '<span class="tag">' + esc(ALBUM_SETS[ev.set] || 'อัลบั้ม') + '</span>' : orgBadge(ev)) + '</div><h1>' + esc(ev.title) + '</h1><div class="meta">' + (ev.date ? '<span>' + esc(thaiDate(ev.date)) + '</span>' : '') + '<span>' + all.length + ' รูป</span>' +
          (cats.length > 1 ? '<span>' + cats.length + ' หมวด</span>' : '') + '</div>' +
          (cats.length > 1 ? '<div class="chips" id="ev-cats" style="margin-top:12px"></div>' : '') +
        '</div></header>' +
        '<main class="wrap"><div class="toolbar"><span class="hint">แตะรูปเพื่อดูขนาดเต็มและดาวน์โหลด</span></div><div class="grid" id="ev-grid"></div></main>' +
        '<div class="dock"><div class="wrap"><a class="btn primary" href="' + esc(DEMO ? '#/event/' + id : folderUrl(ev.id)) + '" target="_blank" rel="noopener">' + I.folder +
          ' ดาวน์โหลดทั้งหมด (เปิดใน Google Drive)</a></div></div>';
      var shown = all;
      function render() {
        if (cats.length > 1) {
          document.getElementById('ev-cats').innerHTML = [''].concat(cats.map(function (c) { return c.name; })).map(function (n) {
            return '<button type="button" class="chip" data-c="' + esc(n) + '" aria-pressed="' + (state.cat === n) + '">' + (n ? esc(n) : 'ทั้งหมด') + '</button>';
          }).join('');
        }
        shown = state.cat ? all.filter(function (p) { return p.cat === state.cat; }) : all;
        document.getElementById('ev-grid').innerHTML = shown.length ? shown.map(function (p, i) {
          return '<button type="button" data-i="' + i + '" aria-label="เปิดรูปที่ ' + (i + 1) + '"><img src="' + esc(thumb(p.id, 400)) + '" alt="" loading="lazy"></button>';
        }).join('') : '<p class="state" style="grid-column:1/-1">ยังไม่มีรูปในงานนี้</p>';
      }
      render();
      var catsEl = document.getElementById('ev-cats');
      if (catsEl) catsEl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state.cat = b.getAttribute('data-c'); render();
      });
      document.getElementById('ev-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        openViewer(shown.map(function (p) { return { id: p.id, caption: ev.title + (p.cat && cats.length > 1 ? ' · ' + p.cat : '') }; }), Number(b.getAttribute('data-i')));
      });
      document.getElementById('ev-share').addEventListener('click', function () { shareLink(ev.title); });
      document.getElementById('ev-qr').addEventListener('click', function () { openQR(ev.title, ev.date ? thaiDate(ev.date) : ''); });
    }).catch(failed);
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
        '<main class="wrap"><p class="pk-note">ภาพตัวอย่างผลงาน · ไฟล์ความละเอียดสูงส่งให้เจ้าของผลิตภัณฑ์โดยตรง</p>' +
        '<div class="grid pk" id="pk-grid">' + x.photos.map(function (p, i) {
          return '<button type="button" data-i="' + i + '" aria-label="ดูภาพที่ ' + (i + 1) + '"><img src="' + esc(thumb(p.id, 700)) + '" alt="" loading="lazy"></button>';
        }).join('') + '</div>' +
        '<div class="pk-cta"><b>สนใจให้ถ่ายภาพผลิตภัณฑ์ของคุณ?</b><span>ติดต่อคณะวิทยาการจัดการ มหาวิทยาลัยราชภัฏกาญจนบุรี</span></div></main>' + footer(true);
      var hr = document.querySelector('.page-head .row');
      if (hr) {
        var qb = document.createElement('button'); qb.type = 'button'; qb.className = 'icon-btn light'; qb.style.marginLeft = 'auto';
        qb.setAttribute('aria-label', 'แสดง QR ของผลิตภัณฑ์นี้'); qb.innerHTML = I.qr; hr.appendChild(qb);
        qb.addEventListener('click', function () { openQR(x.title, x.owner || ''); });
      }
      document.getElementById('pk-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        openViewer(x.photos.map(function (p) { return { id: p.id, caption: x.title + (x.owner ? ' · ' + x.owner : '') }; }), Number(b.getAttribute('data-i')), { noDownload: true });
      });
    }).catch(failed);
  }

  function viewSoon(which) {
    var t = which === 'portraits' ? 'ภาพบุคคล' : 'ขอใช้บริการ';
    app.innerHTML = pageHead(t, 'อยู่ระหว่างพัฒนา', '#/') +
      '<main class="wrap state"><h2>เปิดให้ใช้งานเร็ว ๆ นี้</h2><p>' +
      (which === 'portraits' ? 'ทำเนียบภาพอาจารย์และบุคลากร และภาพส่วนตัวของนักศึกษา' : 'จองคิวถ่ายภาพ ขอทำแบนเนอร์ และติดตามสถานะคำขอ') +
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
    else if (p[0] === 'album' && p[1]) viewEvent(p[1], 'album');
    else if (p[0] === 'pkg' && p[1]) viewPkg(p[1]);
    else if (p[0] === 'search') viewSearch(r.params);
    else if (p[0] === 'soon') viewSoon(p[1]);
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
    var events = [
      { id: 'ev1', year: '2569', date: '2569-12-05', title: 'พิธีไหว้ครู ปีการศึกษา 2569', count: 24, tags: ['พิธีการ'], cover: 'p1' },
      { id: 'ev2', year: '2569', date: '2569-11-20', title: 'ปฐมนิเทศนักศึกษาใหม่ 2569', count: 18, tags: ['พิธีการ'], cover: 'p7' },
      { id: 'ev3', year: '2569', date: '2569-11-08', title: 'พิธีพระราชทานปริญญาบัตร มรภ.กาญจนบุรี', count: 12, tags: ['งานมหาวิทยาลัย'], cover: 'p3' },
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
      { id: 'a3', set: 'rooms', date: '2569-06-01', title: 'ห้องปฏิบัติการคอมพิวเตอร์', count: 8, tags: [], cover: 'a3c' }
    ];
    if (action === 'albums') return { ok: true, data: albums };
    if (action === 'album') {
      var al = albums.filter(function (x) { return x.id === params.id; })[0];
      if (!al) return { ok: false, error: 'not found' };
      var ps = []; for (var q2 = 1; q2 <= al.count; q2++) ps.push({ id: al.id + 'x' + q2, name: q2 + '.jpg' });
      return { ok: true, data: { id: al.id, set: al.set, title: al.title, date: al.date, tags: [], categories: [{ name: 'รูปทั้งหมด', photos: ps }] } };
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
      return { ok: true, data: { id: e.id, title: e.title, date: e.date, year: e.year, tags: e.tags, count: e.count,
        categories: [{ name: 'พิธีเปิด', photos: mk('a', 9) }, { name: 'กิจกรรม', photos: mk('b', 9) }, { name: 'ถ่ายรวม', photos: mk('c', 6) }] } };
    }
    if (action === 'home') {
      var latest = events.slice(0, 3).map(function (x) { return { type: 'event', id: x.id, title: x.title, date: x.date, cover: x.cover, uni: isUni(x) }; })
        .concat(pr.map(function (x) { return { type: 'pr', id: x.id, title: x.title, date: x.date, cat: x.cat, cover: x.id }; }));
      latest.sort(function (a, b) { return b.date.localeCompare(a.date); });
      return { ok: true, data: { featured: events[0], latest: latest.slice(0, 6), counts: { events: events.length, pr: pr.length, pkg: 2 } } };
    }
    return { ok: false, error: 'unknown action' };
  }
})();
