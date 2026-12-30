/* Media Hub by Birddrum — service worker สำหรับติดตั้งเป็นแอป
   ไม่เก็บแคช: ทุกหน้าโหลดจากเน็ตเสมอ จึงไม่มีปัญหาหน้าเก่าค้างหลังอัปเดต */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* ผ่านไปที่เน็ตตามปกติ */ });
