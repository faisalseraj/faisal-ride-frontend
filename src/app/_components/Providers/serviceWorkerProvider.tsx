"use client";

import {
  checkServerHealth,
  registerServiceWorker,
  setUpdateCallback,
  startHealthChecks
} from "@/app/_utils/serviceWorkerUtils";
import { useEffect, useRef, useState } from "react";

import { ServiceWorkerUpdateModal } from "../ServiceWorkerUpdateModal";

export function ServiceWorkerProvider() {
  const hasRegistered = useRef(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  useEffect(() => {
    // Only register once
    if (!hasRegistered.current) {
      hasRegistered.current = true;
      
      // Set up update callback
      setUpdateCallback(setShowUpdateModal);
      
      // Register service worker
      registerServiceWorker().then(() => {
        // Start health checks after successful registration
        startHealthChecks();
        
        // Perform initial health check after a longer delay
        setTimeout(() => {
          checkServerHealth();
        }, 10000); // Wait 10 seconds after registration
      });
    }
  }, []);

  const handleUpdate = () => {
    setShowUpdateModal(false);
    window.location.reload();
  };

  const handleDismiss = () => {
    setShowUpdateModal(false);
  };

  return (
    <>
      <ServiceWorkerUpdateModal
        isOpen={showUpdateModal}
        onUpdate={handleUpdate}
        onDismiss={handleDismiss}
      />
    </>
  );
}
