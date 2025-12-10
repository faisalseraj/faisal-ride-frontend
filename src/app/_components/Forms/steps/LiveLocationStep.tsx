'use client';

import EnhancedTowRequestMap from '../../maps/EnhancedTowRequestMap';
import { FormSection } from './shared/FormSection';
import { JustDisplayLocationsOnMap } from '../../maps/JustDisplayLocationsForTowOperator';
import { MapPin } from 'lucide-react';
import React from 'react';
import { useFormContext } from 'react-hook-form';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export const LiveLocationStepForTowOperatorStep = React.memo(
  ({ setIsOpenVinStep }: { setIsOpenVinStep: (isOpen: boolean) => void }) => {
    const { watch } = useFormContext();
    const id = useParams()['towRequestId'] as string;
    const { towRequest } = useGetTowRequestById(id === 'new' ? undefined : id!);
    const { self } = useSelf();

    return (
      <>
        <FormSection title={'Live Locations'} icon={MapPin}>
          {id !== 'new' && towRequest ? (
            <EnhancedTowRequestMap
              towRequest={towRequest}
              showLiveLocation={true}
              height="600px"
              setIsOpenVinStep={setIsOpenVinStep}
            />
          ) : (
            <JustDisplayLocationsOnMap />
          )}
        </FormSection>
      </>
    );
  }
);
