/* Media Hub by Birddrum — แอปผู้ดูแล "ส่งลิงก์ภาพ" v0.7
   ค้นหาอัลบั้มบุคคล อาคาร ผลิตภัณฑ์ แล้วแชร์ / คัดลอก / แสดง QR ลิงก์ส่วนตัว
   และตอบคำขอ "ขอรับไฟล์ภาพ" ได้จากมือถือ */
(function () {
  'use strict';
  var C = window.APP_CONFIG || {};
  var DEMO = !C.API_URL || C.API_URL === 'demo';
  var SITE = location.origin + location.pathname.replace(/admin\/?(index\.html)?$/, '');
  var app = document.getElementById('app');
  var KEY_STORE = 'mh_admin_key';
  var state = { key: '', tab: 'links', q: '', group: '', links: null, reqs: null, pkgLinks: {} };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function thumb(id) { return id ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w240' : ''; }
  var TH_MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function thDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? (+m[3]) + ' ' + TH_MONTH[+m[2] - 1] + ' ' + m[1] : ''; }
  function getKey() { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE) || ''; } catch (e) { return state.key; } }
  function setKey(k, remember) {
    state.key = k;
    try { (remember ? localStorage : sessionStorage).setItem(KEY_STORE, k); if (!remember) localStorage.removeItem(KEY_STORE); } catch (e) {}
  }
  function clearKey() { state.key = ''; try { localStorage.removeItem(KEY_STORE); sessionStorage.removeItem(KEY_STORE); } catch (e) {} }

  var I = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2M18 14h2M14 18h2v2M18 18v2h2"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'
  };

  // ---------- เรียกหลังบ้าน ----------
  function post(op, extra) {
    if (DEMO) return demo(op, extra);
    var body = { action: 'adm', op: op, key: state.key };
    Object.keys(extra || {}).forEach(function (k) { body[k] = extra[k]; });
    return fetch(C.API_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('เชื่อมต่อไม่ได้ (HTTP ' + r.status + ')'); return r.json(); })
      .then(function (j) {
        if (j.auth === false) { clearKey(); viewLogin('รหัสผู้ดูแลไม่ถูกต้อง หรือถูกเปลี่ยนแล้ว'); throw new Error('auth'); }
        if (!j.ok) throw new Error(j.error || 'ทำไม่สำเร็จ');
        return j;
      });
  }

  // ---------- แจ้งเตือน / QR ----------
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function showQR(title, url) {
    document.getElementById('qrm-t').textContent = title;
    document.getElementById('qrm-q').innerHTML = window.QR ? window.QR.svg(url) : '';
    document.getElementById('qrm-u').textContent = url;
    document.getElementById('qrm').hidden = false;
  }
  document.getElementById('qrm-x').addEventListener('click', function () { document.getElementById('qrm').hidden = true; });
  document.getElementById('qrm').addEventListener('click', function (e) { if (e.target.id === 'qrm') e.currentTarget.hidden = true; });

  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } finally { ta.remove(); }
    });
  }
  function shareMsg(it, url) { return 'ภาพของคุณ: ' + it.title + '\n' + url + '\n— Media Hub by Birddrum'; }
  function shareLink(it, url) {
    if (navigator.share) {
      return navigator.share({ title: it.title, text: 'ภาพของคุณ: ' + it.title + ' — Media Hub by Birddrum', url: url })
        .catch(function (e) { if (e && e.name !== 'AbortError') copyLink(it, url); });
    }
    return copyLink(it, url);
  }
  function copyLink(it, url) {
    return copyText(shareMsg(it, url)).then(function () { toast('คัดลอกแล้ว วางใน LINE ได้เลย'); }, function () { prompt('คัดลอกลิงก์นี้', url); });
  }

  // ---------- เข้าสู่ระบบ ----------
  function viewLogin(err) {
    app.innerHTML = '<div class="login"><img src="icon-192.png" alt=""><h1>ส่งลิงก์ภาพ</h1>' +
      '<p>สำหรับผู้ดูแล Media Hub by Birddrum<br>ใส่รหัสผู้ดูแล (ดูได้ในชีต: เมนู Media Hub → แอปส่งลิงก์ภาพบนมือถือ)</p>' +
      '<input id="k" type="password" autocomplete="current-password" inputmode="text" placeholder="รหัสผู้ดูแล 16 ตัว">' +
      '<label><input type="checkbox" id="rm" checked> จำรหัสไว้ในเครื่องนี้</label>' +
      '<button type="button" class="btn main wide" id="go">เข้าใช้งาน</button><div class="err" id="err">' + esc(err || '') + '</div>' +
      '<div class="foot">เครื่องของคนอื่นไม่ควรติ๊ก "จำรหัส"</div></div>';
    var k = document.getElementById('k'), go = document.getElementById('go');
    function submit() {
      var v = k.value.trim(); if (!v) return;
      go.disabled = true; go.textContent = 'กำลังตรวจ…'; state.key = v;
      post('check').then(function () { setKey(v, document.getElementById('rm').checked); state.links = state.reqs = null; viewMain(); })
        .catch(function (e) { if (e.message !== 'auth') { go.disabled = false; go.textContent = 'เข้าใช้งาน'; document.getElementById('err').textContent = e.message; } });
    }
    go.addEventListener('click', submit);
    k.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    setTimeout(function () { k.focus(); }, 100);
  }

  // ---------- หน้าหลัก ----------
  function viewMain() {
    var pend = state.reqs ? state.reqs.filter(function (r) { return r.type === 'ขอรับไฟล์ภาพ'; }).length : 0;
    app.innerHTML = '<div class="top"><h1><img src="icon-192.png" alt="">ส่งลิงก์ภาพ<small>Media Hub</small></h1>' +
      '<div class="tabs"><button type="button" class="tab" data-t="links" aria-pressed="' + (state.tab === 'links') + '">ส่งลิงก์</button>' +
      '<button type="button" class="tab" data-t="reqs" aria-pressed="' + (state.tab === 'reqs') + '">คำขอที่รอ' + (pend ? '<span class="n">' + pend + '</span>' : '') + '</button></div>' +
      (state.tab === 'links' ? '<label class="search">' + I.search + '<input id="q" type="search" placeholder="ค้นหาชื่อ สาขา หรือผลิตภัณฑ์" value="' + esc(state.q) + '"></label><div class="chips" id="chips"></div>' : '') +
      '</div><main id="list"><div class="load">กำลังโหลด…</div></main>';
    app.querySelectorAll('.tab').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-t'); viewMain(); });
    });
    if (state.tab === 'links') {
      document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; renderLinks(); });
      loadLinks();
    } else loadReqs();
    if (!state.reqs) post('reqs').then(function (j) { state.reqs = j.data; if (state.tab === 'links') updateBadge(); }).catch(function () {});
  }
  function updateBadge() {
    var t = app.querySelector('.tab[data-t="reqs"]'); if (!t || !state.reqs) return;
    var n = state.reqs.filter(function (r) { return r.type === 'ขอรับไฟล์ภาพ'; }).length;
    t.innerHTML = 'คำขอที่รอ' + (n ? '<span class="n">' + n + '</span>' : '');
  }

  function loadLinks() {
    if (state.links) return renderLinks();
    post('links').then(function (j) { state.links = j.data; renderLinks(); })
      .catch(function (e) { if (e.message !== 'auth') document.getElementById('list').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function renderLinks() {
    var list = document.getElementById('list'), chips = document.getElementById('chips');
    if (!list || !state.links) return;
    var groups = [];
    state.links.forEach(function (x) { if (groups.indexOf(x.group) < 0) groups.push(x.group); });
    chips.innerHTML = [''].concat(groups).map(function (g) {
      return '<button type="button" class="chip" data-g="' + esc(g) + '" aria-pressed="' + (state.group === g) + '">' + (g ? esc(g) : 'ทั้งหมด') + '</button>';
    }).join('');
    chips.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { state.group = b.getAttribute('data-g'); renderLinks(); }); });
    var q = state.q.trim().toLowerCase();
    var items = state.links.filter(function (x) {
      return (!state.group || x.group === state.group) && (!q || (x.title + ' ' + x.group + ' ' + (x.owner || '')).toLowerCase().indexOf(q) >= 0);
    });
    if (!items.length) { list.innerHTML = '<div class="empty">ไม่พบรายการ' + (q ? ' "' + esc(state.q) + '"' : '') + '</div>'; return; }
    list.innerHTML = items.slice(0, 200).map(function (x, i) {
      return '<div class="item" data-i="' + state.links.indexOf(x) + '">' + (x.thumb ? '<img loading="lazy" src="' + thumb(x.thumb) + '" alt="">' : '<div class="ph"></div>') +
        '<div class="b"><b>' + esc(x.title) + '</b><div class="m">' + esc(x.group) + (x.owner ? ' · ' + esc(x.owner) : '') + ' · ' + x.count + ' รูป' +
        (x.private ? '<span class="lock">ลิงก์ส่วนตัว</span>' : '') + '</div>' +
        '<div class="acts"><button type="button" class="btn main" data-a="share">' + I.share + 'แชร์</button>' +
        '<button type="button" class="btn" data-a="copy" aria-label="คัดลอก">' + I.copy + '</button>' +
        '<button type="button" class="btn" data-a="qr" aria-label="QR">' + I.qr + '</button></div></div></div>';
    }).join('') + (items.length > 200 ? '<div class="empty">แสดง 200 รายการแรก พิมพ์ค้นหาเพื่อหาคนที่ต้องการ</div>' : '');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.item [data-a]'); if (!b) return;
    var it = state.links[+b.closest('.item').getAttribute('data-i')], a = b.getAttribute('data-a');
    withLink(it, b).then(function (url) {
      if (a === 'share') return shareLink(it, url);
      if (a === 'copy') return copyLink(it, url);
      showQR(it.title, url);
    }).catch(function (err) { if (err && err.message !== 'auth') toast(err.message); });
  });
  function withLink(it, btn) {
    if (it.kind !== 'pkg') return Promise.resolve(it.link);
    if (state.pkgLinks[it.id]) return Promise.resolve(state.pkgLinks[it.id]);
    btn.disabled = true;
    return post('pkglink', { id: it.id }).then(function (j) { state.pkgLinks[it.id] = j.url; btn.disabled = false; return j.url; },
      function (e) { btn.disabled = false; throw e; });
  }

  // ---------- คำขอที่รอ ----------
  function loadReqs() {
    post('reqs').then(function (j) { state.reqs = j.data; renderReqs(); updateBadge(); })
      .catch(function (e) { if (e.message !== 'auth') document.getElementById('list').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function renderReqs() {
    var list = document.getElementById('list'); if (!list) return;
    if (!state.reqs.length) { list.innerHTML = '<div class="empty">ไม่มีคำขอที่รอ</div>'; return; }
    list.innerHTML = state.reqs.map(function (r, i) {
      return '<div class="req" data-r="' + i + '"><div class="h"><span>' + esc(r.code) + '</span><span class="st">' + esc(r.status) + '</span></div>' +
        '<b>' + esc(r.type) + ' · ' + esc(r.name) + '</b><div class="note">' + esc(r.unit) + (r.need ? ' · ต้องการ ' + esc(thDate(r.need)) : '') + ' · ส่งเมื่อ ' + esc(r.sent) + '</div>' +
        (r.detail ? '<p>' + esc(r.detail) + '</p>' : '') +
        (r.auto ? '<button type="button" class="btn main wide" data-send="' + i + '">' + I.send + 'ส่งลิงก์ให้ผู้ขอ' + (r.hasEmail ? ' (อีเมล)' : '') + '</button>' +
          (r.hasEmail ? '' : '<div class="note">ผู้ขอไม่ได้กรอกอีเมล: ระบบจะใส่ลิงก์ในชีตให้ แล้วเปิดหน้าแชร์ให้ส่งเอง</div>')
          : '<div class="note">คำขอนี้ไม่ได้แนบอัลบั้ม · จัดการในชีต (ใส่ลิงก์ผลงาน แล้วเลือกสถานะ)</div>') + '</div>';
    }).join('');
    list.querySelectorAll('[data-send]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = state.reqs[+b.getAttribute('data-send')];
        if (!confirm('ส่งลิงก์ดาวน์โหลดให้ ' + r.name + '?\n\nระบบจะใส่ลิงก์ เปลี่ยนสถานะเป็น "เสร็จแล้ว"' + (r.hasEmail ? ' และส่งอีเมลให้ผู้ขอ' : ''))) return;
        b.disabled = true; b.textContent = 'กำลังส่ง…';
        post('send', { code: r.code }).then(function (j) {
          state.reqs = state.reqs.filter(function (x) { return x.code !== r.code; });
          renderReqs(); updateBadge();
          if (j.sent) toast('ส่งอีเมลพร้อมลิงก์ให้ ' + r.name + ' แล้ว');
          else { toast('ใส่ลิงก์ในชีตแล้ว ส่งต่อให้ผู้ขอเองได้เลย'); shareLink({ title: r.name }, j.url); }
        }).catch(function (e) { if (e.message !== 'auth') { b.disabled = false; b.textContent = 'ส่งลิงก์ให้ผู้ขอ'; toast(e.message); } });
      });
    });
  }

  // ---------- โหมดตัวอย่าง (ไม่มี config) ----------
  function demo(op, x) {
    var d = {
      check: { ok: true },
      links: { ok: true, data: [
        { kind: 'album', id: 'a1', group: 'อาจารย์และบุคลากร', title: 'ผศ.ดร.นัสทยา ชุ่มบุญชู', count: 150, thumb: '', private: true, link: SITE + '#/album/a1?k=demo' },
        { kind: 'album', id: 'a2', group: 'อาจารย์และบุคลากร', title: 'ดร.ณัฐวุฒิ วิทา', count: 11, thumb: '', private: true, link: SITE + '#/album/a2?k=demo' },
        { kind: 'album', id: 'a3', group: 'นักศึกษา', title: 'สาขาวิชาการจัดการ', count: 93, thumb: '', private: true, link: SITE + '#/album/a3?k=demo' },
        { kind: 'album', id: 'a4', group: 'ภาพอาคารสถานที่', title: 'มุมกว้างมหาวิทยาลัย', count: 16, thumb: '', private: true, link: SITE + '#/album/a4?k=demo' },
        { kind: 'pkg', id: 'p1', group: 'ผลิตภัณฑ์', title: 'Serum', owner: 'วิสาหกิจชุมชน', count: 24, thumb: '', private: true, link: '' }] },
      reqs: { ok: true, data: [
        { code: 'REQ-270101-AB12C', sent: '2027-01-01 09:12', type: 'ขอรับไฟล์ภาพ', name: 'อ.ตัวอย่าง', unit: 'สาขาการจัดการ', hasEmail: true, need: '2027-01-02', detail: 'อัลบั้ม: ผศ.ดร.นัสทยา ชุ่มบุญชู', status: 'รับเรื่องแล้ว', auto: true },
        { code: 'REQ-261230-ZZ9Q1', sent: '2026-12-30 14:20', type: 'ถ่ายภาพกิจกรรม', name: 'งานกิจการนักศึกษา', unit: 'คณะวิทยาการจัดการ', hasEmail: true, need: '2027-01-10', detail: 'ถ่ายภาพงานไหว้ครู', status: 'รับเรื่องแล้ว', auto: false }] },
      pkglink: { ok: true, url: 'https://drive.google.com/drive/folders/demo' },
      send: { ok: true, url: SITE + '#/album/a1?k=demo', sent: true }
    };
    return new Promise(function (res) { setTimeout(function () { res(d[op]); }, 250); });
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('../sw.js').catch(function () {}); } catch (e) {} }
  state.key = getKey();
  if (DEMO && !state.key) state.key = 'demo';
  state.key ? viewMain() : viewLogin();
})();
