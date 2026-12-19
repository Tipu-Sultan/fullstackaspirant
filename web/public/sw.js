"use strict";
const worker = globalThis;
const storeName = 'fullstack-aspirant-shell-v1';
const resources = ['/offline.html', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];
worker.addEventListener('install', event => {
    event.waitUntil(caches.open(storeName).then(cache => cache.addAll(resources)));
});
worker.addEventListener('activate', event => {
    event.waitUntil((async () => {
        for (const key of await caches.keys()) {
            if (key.startsWith('fullstack-aspirant-shell-') && key !== storeName)
                await caches.delete(key);
        }
        await worker.clients.claim();
    })());
});
worker.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== worker.location.origin ||
        url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/') ||
        request.headers.has('authorization') || request.headers.has('rsc'))
        return;
    if (request.mode === 'navigate') {
        event.respondWith(fetch(request).catch(async () => (await caches.open(storeName)).match('/offline.html').then(page => page || Response.error())));
    }
    else if (resources.includes(url.pathname)) {
        event.respondWith(caches.open(storeName).then(async (cache) => (await cache.match(url.pathname)) || fetch(request)));
    }
});
