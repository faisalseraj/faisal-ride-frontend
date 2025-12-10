#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Create a development-specific service worker
 * This version is more aggressive about clearing caches and always fetching fresh content
 */

const devSwPath = path.join(__dirname, '../public/service-worker-dev.js');
const timestamp = Date.now();

const devServiceWorker = `// Development Service Worker - Auto-generated
// Version: dev-${timestamp}
// Generated: ${new Date().toISOString()}

console.log('🔧 Development Service Worker loaded');

// Clear all caches on install
self.addEventListener('install', (event) => {
  console.log('🔧 Dev SW: Installing and clearing all caches');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log('🗑️ Dev SW: Deleting cache:', cacheName);
          return caches.delete(cacheName);
        })
      );
    }).then(() => {
      console.log('✅ Dev SW: All caches cleared');
      return self.skipWaiting();
    })
  );
});

// Clear caches on activate
self.addEventListener('activate', (event) => {
  console.log('🔧 Dev SW: Activating and clearing caches again');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log('🗑️ Dev SW: Deleting cache on activate:', cacheName);
          return caches.delete(cacheName);
        })
      );
    }).then(() => {
      console.log('✅ Dev SW: Activated with clean caches');
      return self.clients.claim();
    })
  );
});


// Handle push notifications (same as production)
self.addEventListener('push', (event) => {
  console.log('🔔 Dev SW: Push event received:', event);
  
  if (event.data) {
    const data = event.data.json();
    console.log('🔔 Dev SW: Push data:', data);
    
    const notificationOptions = {
      body: data.body || 'You have a new notification',
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      data: {
        url: data.url || '/',
        title: data.title || 'Hits Towing Manager',
        body: data.body || 'You have a new notification'
      },
      tag: data.tag || 'hpm-notification',
      requireInteraction: true,
      silent: false,
      vibrate: [200, 100, 200]
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'Hits Towing Manager', notificationOptions)
    );
  }
});

// Handle notification clicks - Direct click handling
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Dev SW: Notification clicked:', event);
  
  event.notification.close();
  
  // Always handle the click (no action buttons anymore)
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const notificationData = event.notification.data;
      const url = notificationData?.url || '/';
      
      console.log('🔔 Dev SW: Navigating to URL:', url);
      
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          if (client.navigate) {
            client.navigate(url);
          }
          return client.focus();
        }
      }
      
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

console.log('🔧 Development Service Worker ready');
`;

// Write the development service worker
fs.writeFileSync(devSwPath, devServiceWorker);
console.log(`🔧 Development Service Worker created: ${devSwPath}`);
