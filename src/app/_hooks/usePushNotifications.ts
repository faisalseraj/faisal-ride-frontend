'use client';

import { subscribeToPushNotiification } from '../_services/subscribeToPushNotifications';
import { toaster } from '@/components/ui/toaster';
import { useEffect } from 'react';
import { useSelf } from './useSelf';

async function askNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  return permission;
}

// Detect mobile device and browser
function getMobileInfo() {
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
  const isChrome = /Chrome/.test(userAgent);

  return {
    isIOS,
    isAndroid,
    isSafari,
    isChrome,
    isMobile: isIOS || isAndroid,
  };
}

async function subscribeUserToPush() {
  if (typeof window === 'undefined') return null;

  const mobileInfo = getMobileInfo();

  if (!('serviceWorker' in navigator)) {
    console.warn('Service workers are not supported');
    if (mobileInfo.isMobile) {
      toaster.create({
        title: 'Push notifications not supported',
        description: 'Your browser does not support push notifications. Please use Chrome on Android or Safari on iOS.',
        type: 'warning',
        duration: 10000,
      } as any);
    }
    return null;
  }

  if (!('PushManager' in window)) {
    console.warn('PushManager is not supported in this browser');
    if (mobileInfo.isMobile) {
      toaster.create({
        title: 'Push notifications not supported',
        description: 'Your browser does not support push notifications. Please use Chrome on Android or Safari on iOS.',
        type: 'warning',
        duration: 10000,
      } as any);
    }
    return null;
  }

  try {
    // ✅ Ensure service-worker.js is registered
    const registration = await navigator.serviceWorker.register('/service-worker.js');

    // Wait until ready
    const readyRegistration = await navigator.serviceWorker.ready;

    const subscription = await readyRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY as string) as any,
    });

    // Send to backend
    const res = await subscribeToPushNotiification(subscription);

    console.log('Push subscription successful:', res);

    return res;
  } catch (error) {
    console.error('Push subscription failed:', error);

    let message = 'Failed to enable push notifications. Please try again.';
    if (mobileInfo.isIOS && mobileInfo.isSafari) {
      message = 'For iOS Safari: Please "Add to Home Screen" and reopen the app to enable notifications.';
    } else if (mobileInfo.isAndroid) {
      message = "For Android: Please ensure you're using Chrome and have granted notification permissions.";
    }

    // toaster.create({
    //   title: 'Push subscription failed',
    //   description: message,
    //   type: 'error',
    //   duration: 12000,
    // } as any);

    return null;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export const usePushNotifications = () => {
  const { self } = useSelf();

  useEffect(() => {
    const initNotifications = async () => {
      const mobileInfo = getMobileInfo();
      const permission = await askNotificationPermission();

      if (permission === 'granted') {
        setTimeout(async () => {
          await subscribeUserToPush();
        }, 5000);
        // await subscribeUserToPush();
      } else if (permission === 'denied') {
        let message = 'Enable push notifications in your browser settings to receive tow updates.';

        if (mobileInfo.isIOS && mobileInfo.isSafari) {
          message =
            'For iOS Safari: Go to Settings > Safari > Advanced > Experimental Features > Push Notifications, then "Add to Home Screen" and reopen the app.';
        } else if (mobileInfo.isAndroid) {
          message =
            'For Android: Go to Chrome Settings > Site Settings > Notifications and allow notifications for this site.';
        } else if (mobileInfo.isIOS) {
          message = 'For iOS: "Add to Home Screen" from Safari menu, then reopen the app to enable notifications.';
        }

        toaster.create({
          title: 'Notifications blocked',
          description: message,
          type: 'warning',
          duration: 15000,
        } as any);
      } else {
        let message = "Please allow notifications so you don't miss important tow updates.";

        if (mobileInfo.isIOS) {
          message = 'For iOS: Tap "Allow" when prompted, or "Add to Home Screen" for full PWA features.';
        } else if (mobileInfo.isAndroid) {
          message = 'For Android: Tap "Allow" when prompted to enable push notifications.';
        }

        toaster.create({
          title: 'Enable notifications',
          description: message,
          type: 'info',
          duration: 12000,
        } as any);
      }
    };
    if (self?.id || self?._id) {
      initNotifications();
    }
  }, [self]);

  return {};
};
