// 離線支援：沒有網路時也能開啟頁面打卡
const CACHE = 'daka-v1';
const PREFIX = 'daka-';
const TIMEOUT = 3000; // 網路太慢時改用暫存

// 自己的檔案：有網路拿最新版，沒網路用暫存
const SHELL = ['./', 'index.html', 'app.js', 'output.css']
  .map(path => new URL(path, self.location).href);

// Firebase SDK：網址帶版本號，內容不會變，直接用暫存
// 升級版本時，這裡、index.html 和上面的 CACHE 要一起改
const SDK = ['app', 'auth', 'database']
  .map(name => `https://www.gstatic.com/firebasejs/10.12.0/firebase-${name}-compat.js`);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([...SHELL, ...SDK].map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(PREFIX) && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = request.url.split(/[?#]/)[0];

  if (SDK.includes(request.url)) {
    event.respondWith(caches.match(request.url).then(hit => hit || fetch(request)));
  } else if (SHELL.includes(url)) {
    event.respondWith(networkFirst(event, url));
  }
});

async function networkFirst(event, url) {
  const cache = await caches.open(CACHE);
  const network = fetch(url, { cache: 'no-cache' }).then(async response => {
    if (response.ok && !response.redirected) await cache.put(url, response.clone());
    return response;
  });
  event.waitUntil(network.catch(() => {})); // 逾時改用暫存後，仍在背景更新

  const cached = await cache.match(url);
  if (!cached) return network;
  const timeout = new Promise(resolve => setTimeout(resolve, TIMEOUT, cached));
  return Promise.race([
    network.then(response => response.ok ? response : cached, () => cached),
    timeout
  ]);
}
