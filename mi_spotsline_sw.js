/* Mi Spotsline: service worker mínimo para que el celular la pueda instalar como app.
   No guarda nada en caché (los datos son personales): todo va siempre a internet. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#111;color:#eee;font-family:sans-serif;padding:24px"><h2>Sin conexión</h2><p>Mi Spotsline necesita internet. Revisá el wifi o los datos del celular y volvé a abrirla.</p></body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});

/* Avisos al celular (push): los manda la función rrhh-push de Supabase cuando un trámite se aprueba,
   se rechaza o se responde. Tocar el aviso abre Mi Spotsline (o la trae al frente si ya está abierta). */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Mi Spotsline', {
    body: d.body || 'Tenés una novedad en Mi Spotsline.', tag: d.tag || undefined, renotify: !!d.tag,
    icon: 'mi_spotsline_192.png', badge: 'mi_spotsline_192.png', lang: 'es-AR',
    data: { url: d.url || new URL('portal_empleado.html', self.registration.scope).href }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || new URL('portal_empleado.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    for (const c of L) if (c.url.includes('portal_empleado') && 'focus' in c) { c.postMessage({ tipo: 'push' }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
