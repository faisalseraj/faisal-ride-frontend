import { FormProvider, useForm } from 'react-hook-form';
import { FormSection, towRequestSchema } from '../Forms/TowVehicleForm.helper';
import React, { useEffect } from 'react';

import DialogComponent from '@/components/Modal/DialogComponent';
import { ITowRequest } from '@/app/_services/tow-requests.service';
import { JustDisplayLocationsOnMap } from '../maps/JustDisplayLocationsForTowOperator';
import { MapPin } from 'lucide-react';
import { yupResolver } from '@hookform/resolvers/yup';

export const LiveLocationOfTowingOnMap = React.memo(({data, onClose}: { data: ITowRequest, onClose: () => void }) => {
  const methods = useForm({
    resolver: yupResolver(towRequestSchema),
  });

  useEffect(() => {
    methods.reset(data as any);
  }, [data]);
  return (
    <>
 <DialogComponent
      size="full"
      isOpen={true}
      onOpenChange={() => onClose()}
      title="Towing Location"
    >
      <FormProvider {...methods}>
        <FormSection title={'Live Locations'} icon={MapPin}>
          <JustDisplayLocationsOnMap />
        </FormSection>
      </FormProvider>
      </DialogComponent>
    </>
  );
});
