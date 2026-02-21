'use strict';
const RUNTIME = 'RUNTIMEv044';
const SHARED = 'SHAREDv044';

const OFFLINE_URL = '/shri-gajendra/offline.html';
const ASSETS_TO_CACHE = ["/shri-gajendra/offline.html", "/shri-gajendra/"];

// Helper to manage shared data in a cache, acting as a simple key-value store.
// This is a more robust way to handle data than ephemeral global variables.
const getSharedData = async (key) => {
    const cache = await caches.open(SHARED);
    const response = await cache.match(new Request(key));
    if (response) {
        return response.json();
    }
    return null;
};

const setSharedData = async (key, data) => {
    const cache = await caches.open(SHARED);
    await cache.put(new Request(key), new Response(JSON.stringify(data)));
};

// Helper function to check if a URL ends with any of the suffixes.
const endsWithAny = (suffixes, url) => {
    return suffixes.some(suffix => url.endsWith(suffix));
};

// Reusable caching strategies
const cacheFirst = async (request) => {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }
    try {
        const networkResponse = await fetch(request, {
            credentials: 'include'
        });
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME);
            await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        if (endsWithAny(['.jpg', '.gif', '.png', '.webp', '.avif', '.ico', '.svg', '.pdf', '.heif', ], request.url)) {
            // Serve a placeholder for images if offline
            return new Response('<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M20 20 L492 492 M492 20 L20 492" stroke="black" stroke-width="15"/></svg>', {
                headers: {
                    'Content-Type': 'image/svg+xml',
                    'Cache-Control': 'no-store'
                }
            });
        }
        // Fallback to offline page for other content
        return caches.match(OFFLINE_URL);
    }
};

const networkFirst = async (request) => {
    try {
        const networkResponse = await fetch(request, {
            credentials: 'include'
        });
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME);
            await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        return cachedResponse || caches.match(OFFLINE_URL);
    }
};

// jsonFetch function with proper error handling
const jsonFetch = async (url, data = {}, method = 'POST') => {
    if (!url) return {};
    const config = {
        method: method.toUpperCase(),
        credentials: 'include',
        mode: 'cors',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data)
    };
    try {
        const response = await fetch(url, config);
        if (!response.ok) {
            console.error(`HTTP error! status: ${response.status} for URL: ${url}`);
            return {};
        }
        return await response.json();
    } catch (error) {
        console.error('JSON fetch failed:', error);
        return {};
    }
};

// Activate Event: Clear old caches
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [RUNTIME, SHARED];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (!cacheWhitelist.includes(cacheName)) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Install Event: Pre-cache static assets
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(RUNTIME)
        .then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
});

// Fetch Event: Intercept network requests
self.addEventListener('fetch', (event) => {
    const {
        request
    } = event;
    const url = new URL(request.url);

    // Handle specific routes with dedicated logic
    switch (url.pathname) {
        case '/share/':
            if (request.method === 'POST') {
                event.respondWith(Response.redirect('/share/'));
                event.waitUntil(async () => {
                    const formData = await request.formData();
                    const files = formData.getAll('file');
                    const client = await self.clients.get(event.resultingClientId || event.clientId);
                    if (client) {
                        client.postMessage({
                            files
                        });
                    }
                });
            }
            return;
        case '/user/login':
            if (request.method === 'POST') {
                event.request.json().then(body => {
                    caches.open(SHARED).then((cache) => {
                        cache.put(SHARED, new Response(body));
                    });
                });
            } else {
                event.respondWith(
                    caches.open(SHARED).then((cache) => {
                        return cache.match('/user/login').then(response => {
                            return response
                        });
                    }));
            };
            return;
        default:
            if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) {
                return;
            }

            if (request.url.endsWith('pixel.gif')) {
                return;
            }

            if (ASSETS_TO_CACHE.includes(url.pathname)) {
                event.respondWith(cacheFirst(request));
            } else if (endsWithAny(['.jpg', '.gif', '.png', '.webp', '.avif', '.css', '.js', '.pdf', '.html', '.htm', '.woff2', '.ttf', '.ico', '.svg'], url.pathname)) {
                event.respondWith(cacheFirst(request));
            } else {
                event.respondWith(networkFirst(request));
            }
            return;
    }
});

// Other event handlers
self.addEventListener('push', (event) => {
    if (!('Notification' in self) || self.Notification.permission !== 'granted') return;
    const data = event.data ? .json() || {
        title: 'New Push message',
        options: {}
    };
    const {
        title,
        options
    } = data;

    event.waitUntil(
        self.registration.getNotifications({
            tag: options.tag || 'notify'
        })
        .then((notifications) => {
            let notificationCount = notifications.length;
            notifications.forEach(n => n.close());
            if (notificationCount > 0) {
                self.registration.showNotification(title, {
                    ...options,
                    body: `You have ${notificationCount + 1} messages.`,
                    data: {
                        count: notificationCount + 1
                    }
                });
            } else {
                self.registration.showNotification(title, options);
            }
        })
        .catch(e => console.error('Push notification error:', e))
    );
});

self.addEventListener('pushsubscriptionchange', (event) => {
    event.waitUntil(
        self.registration.pushManager.subscribe({
            userVisibleOnly: true
        })
        .then(async (subscription) => {
            const pushId = await getSharedData('pushId');
            await jsonFetch('/push/', {
                subscription: subscription,
                pushId: pushId
            }, 'PUT');
        })
    );
});

self.addEventListener('cookiechange', (event) => {
    for (const cookie of event.deleted) {
        if (cookie.name === '__Secure-ID') {
            indexedDB.deleteDatabase(RUNTIME);
            break;
        }
    }
});

const appBadge = (count) => {
    if (self.navigator.setAppBadge) {
        const c = parseInt(count, 10);
        if (c && c > 0) self.navigator.setAppBadge(c);
        else self.navigator.clearAppBadge();
    }
};

const sync = async () => {
    const RTCache = await caches.open('RUNTIME');
    await RTCache.add('/');
};

const badge = async () => {
    const count = await jsonFetch('/badge');
    appBadge(count);
};

const push = async () => {
    const pushId = await getSharedData('pushId');
    const notification = await jsonFetch('/push/sync', {
        pushId
    });
    if (notification.title) {
        self.registration.showNotification(notification.title, notification.options);
    }
};

self.addEventListener('sync', (event) => {
    if (event.tag === 'sync') event.waitUntil(sync());
    else if (event.tag === 'badge') event.waitUntil(badge());
    else if (event.tag === 'push') event.waitUntil(push());
    else event.waitUntil(true);
});

self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'sync') event.waitUntil(sync());
    else if (event.tag === 'badge') event.waitUntil(badge());
    else if (event.tag === 'push') event.waitUntil(push());
    else event.waitUntil(true);
});

self.addEventListener('message', (event) => {
    const {
        data
    } = event;
    const clientId = event.source.id;

    if (data.action === 'skipWait') self.skipWaiting();
    if (data.action === 'update') self.registration.update();
    if (data.action === 'logout') indexedDB.deleteDatabase(RUNTIME);
    if (data.badge) appBadge(data.badge);

    // Persist data using the shared cache
    if (data.pushId) setSharedData('pushId', data.pushId);
    if (data.userId) setSharedData('userId', data.userId);
    if (data.tokenId) setSharedData('tokenId', data.tokenId);

    if (data.notify) {
        const {
            title,
            options
        } = data.notify;
        self.clients.get(clientId).then(client => {
            if (client) {
                client.postMessage({
                    notify: [title, options]
                });
            }
        });
    }

    if (data.pay) {
        // Handle payment requests
        payRequest(data.pay);
    }
});

self.addEventListener('notificationclick', (event) => {
    const {
        notification,
        action,
        reply
    } = event;
    const {
        url,
        id,
        action: notificationAction
    } = notification.data || {};
    const defaultAction = action || (url ? 'open' : 'close');

    notification.close();

    event.waitUntil(async function() {
        if (defaultAction === 'close') return;

        // Corrected logic for finding a visible client
        const allClients = await self.clients.matchAll({
            type: 'window'
        });
        const client = allClients.find(c => c.visibilityState === 'visible');

        if (defaultAction === 'open' && url) {
            if (client) {
                await client.focus();
                await client.navigate(url);
            } else {
                await self.clients.openWindow(url);
            }
        } else if (['accept', 'deny', 'reply', 'yes', 'no', 'delete'].includes(defaultAction) && url) {
            const pushId = await getSharedData('pushId');
            const response = await jsonFetch(url, {
                id,
                action: defaultAction,
                reply,
                pushId
            });
            if (response.location) {
                if (client) {
                    await client.focus();
                    await client.navigate(response.location);
                } else {
                    await self.clients.openWindow(response.location);
                }
            }
        }
    }());
});

self.addEventListener('notificationclose', (event) => {
    const {
        data
    } = event.notification || {};
    if (data.action) {
        jsonFetch(data.action, {
            id: data.id,
            action: 'close'
        });
    }
});

self.addEventListener('sharetarget', (event) => {
    const {
        title,
        text,
        url,
        media
    } = event.data;
    console.log(`Shared content: Title - ${title}, Text - ${text}, URL - ${url}, Media - ${media}`);
});

self.addEventListener('error', (event) => {
    console.error('Service Worker Error:', event);
});

// WebPayment Handler
let payEvent;
let payResolver = null;
let payClient;

self.addEventListener('canmakepayment', (event) => {
    event.respondWith(true);
});

self.addEventListener('paymentrequest', (event) => {
    payEvent = event;
    let resolve, reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    payResolver = {
        resolve,
        reject,
        promise
    };
    event.respondWith(payResolver.promise);

    event.openWindow('/pay/')
        .then(client => {
            if (!client) {
                payResolver.reject(new Error('Failed payment request: Window could not be opened.'));
            } else {
                payClient = client;
            }
        })
        .catch(err => payResolver.reject(err));
});

const payMessage = (type, contents = {}) => {
    if (payClient) {
        payClient.postMessage({
            'pay': {
                type,
                ...contents
            }
        });
    }
};

const payRequest = (e) => {
    if (!payResolver) return; // Add a safety check

    switch (e.type) {
        case 'REQUEST':
            const {
                total,
                methodData
            } = payEvent;
            payMessage('RESPONSE', {
                total,
                methodData
            });
            break;
        case 'AUTHORIZED':
            const {
                methodName,
                details
            } = e;
            payResolver.resolve({
                methodName,
                details
            });
            payEvent = null;
            payClient = null;
            payResolver = null;
            break;
        case 'CANCEL':
            payResolver.reject(new Error('Payment was canceled.'));
            payEvent = null;
            payClient = null;
            payResolver = null;
            break;
    }
};

self.addEventListener('online', () => {
    console.log("Service Worker is now online");
});

self.addEventListener('offline', () => {
    console.log("Service Worker is now offline");
});

self.addEventListener('updatefound', (event) => {
    const newWorker = event.target.installing;
    newWorker.onstatechange = () => {
        if (newWorker.state === 'installed' && navigator.onLine) {
            console.log('New content available, please refresh.');
        }
    };
});