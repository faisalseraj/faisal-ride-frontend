'use client';

import React, { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { ITowRequest } from '../_services/tow-requests.service';
import TowRequestAssignmentModal from '../_components/Shared/TowRequestAssignmentModal';
import { usePendingAssignment } from '../_hooks/usePendingAssignment';

interface TowRequestAssignmentContextType {
  showAssignmentModal: (assignment: ITowRequest) => void;
  hideAssignmentModal: () => void;
  currentAssignment: ITowRequest | null;
  isModalOpen: boolean;
}

const TowRequestAssignmentContext = createContext<TowRequestAssignmentContextType | undefined>(undefined);

export const useTowRequestAssignment = () => {
  const context = useContext(TowRequestAssignmentContext);
  if (!context) {
    throw new Error('useTowRequestAssignment must be used within a TowRequestAssignmentProvider');
  }
  return context;
};

interface TowRequestAssignmentProviderProps {
  children: ReactNode;
}

export const TowRequestAssignmentProvider: React.FC<TowRequestAssignmentProviderProps> = ({ children }) => {
  const [currentAssignment, setCurrentAssignment] = useState<ITowRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Integrate pending assignment functionality
  const { pendingAssignment, hasPendingAssignment, isLoading, refetch } = usePendingAssignment();

  const showAssignmentModal = (assignment: ITowRequest) => {
    if (assignment.status !== 'ACCEPTED') {
      setCurrentAssignment(assignment);
      setIsModalOpen(true);
    }
  };

  const hideAssignmentModal = () => {
    setIsModalOpen(false);
    setCurrentAssignment(null);
  };

  // Check for pending assignments on mount and when data changes
  useEffect(() => {
    if (hasPendingAssignment && pendingAssignment && !isModalOpen) {
      console.log('🔔 Pending assignment found via context:', pendingAssignment);
      showAssignmentModal(pendingAssignment);
    }
  }, [hasPendingAssignment, pendingAssignment]); // Removed isModalOpen from dependencies

  const handleAccept = () => {
    refetch();
    hideAssignmentModal();
    // Additional logic can be added here if needed
    console.log('Assignment accepted:', currentAssignment?.id);
  };

  const handleReject = () => {
    refetch();
    hideAssignmentModal();
    // Additional logic can be added here if needed
    console.log('Assignment rejected:', currentAssignment?.id);
  };

  const handleCancel = () => {
    refetch();
    // Additional logic can be added here if needed
    hideAssignmentModal();
    console.log('Assignment modal cancelled');
  };
  return (
    <TowRequestAssignmentContext.Provider
      value={{
        showAssignmentModal,
        hideAssignmentModal,
        currentAssignment,
        isModalOpen,
      }}
    >
      {children}
      {currentAssignment && (
        <TowRequestAssignmentModal
          isOpen={isModalOpen}
          onClose={hideAssignmentModal}
          towRequest={currentAssignment}
          onAccept={handleAccept}
          onReject={handleReject}
          onCancel={handleCancel}
        />
      )}
    </TowRequestAssignmentContext.Provider>
  );
};
