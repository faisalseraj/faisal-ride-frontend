'use client';

import { useEffect, useState } from 'react';
import { useSelf } from '@/app/_hooks/useSelf';
import { getDraftTrip, TripDraft } from '@/app/_utils/processDraftTrips';
import { DraftTripDialog } from './DraftTripDialog';

/**
 * Component that checks for draft trips after authentication and shows dialog
 * This should be placed in a layout or page that's always rendered after signin
 */
export function DraftTripHandler() {
  const { self } = useSelf();
  const [draftTrip, setDraftTrip] = useState<TripDraft | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    // Only check if user is authenticated and we haven't checked yet
    if (self?.id && !hasChecked) {
      // Small delay to ensure user is fully authenticated
      const timer = setTimeout(() => {
        const draft = getDraftTrip();
        if (draft && draft.userType === 'driver') {
          setDraftTrip(draft);
          setIsDialogOpen(true);
        }
        setHasChecked(true);
      }, 1000); // 1 second delay to ensure auth is complete

      return () => clearTimeout(timer);
    }
  }, [self?.id, hasChecked]);

  const handleClose = () => {
    setIsDialogOpen(false);
    setDraftTrip(null);
  };

  const handleSubmitted = () => {
    setIsDialogOpen(false);
    setDraftTrip(null);
    setHasChecked(true);
  };

  if (!draftTrip) {
    return null;
  }

  return (
    <DraftTripDialog
      isOpen={isDialogOpen}
      onClose={handleClose}
      draft={draftTrip}
    />
  );
}

