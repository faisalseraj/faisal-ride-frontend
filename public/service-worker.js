// Service Worker for Push Notifications Only
// Version: 1.0.0
// No caching - always fetch from network for latest updates

console.log('Service Worker loaded - Push Notifications Only');

// Development mode detection
const IS_DEVELOPMENT = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';


// Install event - minimal setup
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");
  // Skip waiting to activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating...");
  
  event.waitUntil(
    // Clear all existing caches to ensure fresh content
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log('Deleting old cache:', cacheName);
          return caches.delete(cacheName);
        })
      );
    }).then(() => {
      console.log('All caches cleared - fresh content guaranteed');
      return self.clients.claim();
    })
  );
});

// Fetch event - always fetch from network (no caching)


// Push event for notifications
self.addEventListener("push", (event) => {
  console.log("Push event received:", event);
  
  if (event.data) {
    const data = event.data.json();
    console.log("Push data:", data);
    
    const notificationOptions = {
      body: data.body || "You have a new notification",
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      data: {
        url: data.url || "/",
        title: data.title || "Hits Towing Manager",
        body: data.body || "You have a new notification"
      },
      tag: data.tag || "hpm-notification",
      requireInteraction: true,
      silent: false,
      vibrate: [200, 100, 200]
    };

    // Add mobile-specific features
    if (data.vibrate !== false) {
      notificationOptions.vibrate = data.vibrate || [200, 100, 200];
    }
    
    if (data.silent) {
      notificationOptions.silent = true;
      delete notificationOptions.vibrate;
    }

    event.waitUntil(
      self.registration.showNotification(data.title || "Hits Towing Manager", notificationOptions)
    );
  }
});

// Notification click event - Direct click handling
self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked:", event);
  
  event.notification.close();
  
  // Always handle the click (no action buttons anymore)
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // Extract URL from notification data
      const notificationData = event.notification.data;
      const url = notificationData?.url || "/";
      
      console.log("Navigating to URL:", url);
      
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          // Focus existing window and navigate to notification URL
          if (client.navigate) {
            client.navigate(url);
          }
          return client.focus();
        }
      }
      
      // Open new window if app is not open
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// Message event for communication with main thread
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    console.log("Skipping waiting - forcing update");
    self.skipWaiting();
  }
});



console.log('Service Worker ready - Push notifications enabled, caching disabled');