'use client';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Box } from '@chakra-ui/react';
import ButtonComponent from '@/components/Buttons/Button';
import { LicensePlateResultAfterScan } from '../Upload/CroppedImage';
import { createTowRequest } from '@/app/_services/tow-requests.service';
import { toaster } from '@/components/ui/toaster';

export function buildLicensePlateFormData(results: LicensePlateResultAfterScan[], location: any): any {
  // const formData = new FormData();
  const licensePlatesPayload: {
    plateText: string;
    croppedImage: string; // filename placeholder for backend
    completeImage: string; // filename placeholder for backend
  }[] = [];

  results.forEach((result, fileIndex) => {
    result.ocr_results.forEach((ocr, ocrIndex) => {
      // const croppedFilename = `cropped_${fileIndex}_${ocrIndex}.jpg`;
      // const completeFilename = `original_${fileIndex}_${ocrIndex}.jpg`;

      licensePlatesPayload.push({
        plateText: ocr.plate_text,
        croppedImage: ocr.cropped_plate_base64,
        completeImage: ocr.original_image_base64,
      });

      // formData.append('files', base64ToBlob(ocr.cropped_plate_base64), croppedFilename);
      // formData.append('files', base64ToBlob(ocr.original_image_base64), completeFilename);
    });
  });

  // Send license plates as JSON
  // formData.append('licensePlates', JSON.stringify(licensePlatesPayload));
  // formData.append('location', location);

  // return formData;
  return {
    licensePlates: licensePlatesPayload,
    location,
  };
}


export const RequestTow = ({
  onClose,
  results,
  // licensePlates,
  // images,
  onSuccess,
}: {
  onClose?: any;
  onSuccess: any;
  results: LicensePlateResultAfterScan[];
  // licensePlates: string[];
  // images: string[];
}) => {
  const queryClient = useQueryClient();
  const [location, setLocation] = useState<{ lat: string; lng: string } | null>(null);

  // ✅ Auto-populate location when component mounts
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude.toString(),
            lng: pos.coords.longitude.toString(),
          });
        },
        (err) => {
          console.error('Failed to get location:', err);
          toaster.create({
            title: 'Location Error',
            description: 'Unable to fetch your location automatically.',
            type: 'error',
            duration: 5000,
          });
        }
      );
    } else {
      console.warn('Geolocation is not supported in this browser.');
    }
  }, []);

  const { mutateAsync: createTow, isPending } = useMutation({
    mutationFn: async () => {
      const payload = buildLicensePlateFormData(results, location);
      if (!location?.lat || !location?.lng) {
        toaster.create({
          title: 'Success',
          description: 'Your location is required for this operation. Please allow location access',
          type: 'success',
          duration: 10000,
        });
        return;
      }
      return await createTowRequest(payload);
    },
    onSuccess: (d: any) => {
      if (d?.towRequest?.id || d?.towRequest?._id) {
        toaster.create({
          title: 'Success',
          description: 'Tow request has been successfully assigned',
          type: 'success',
          duration: 10000,
        });
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] === 'all tow requests' || queryKey[0] === 'self',
        });
        onSuccess();
      }
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
    },
  });

  return (
    <Fragment>
      <DialogComponent isOpen={true} onOpenChange={onClose} title={'Confirm Towing request'}>
        <Box>Are you sure you want to tow this vehicle?</Box>
        <MainFooter mt={8}>
          <ButtonComponent mr={4} onClick={onClose}>
            No
          </ButtonComponent>
          <ButtonComponent
            className="gradient-btn"
            bg="blue.500 !important"
            isLoading={isPending}
            onClick={createTow as any}
            disabled={!location} // disable until location is ready
          >
            Yes
          </ButtonComponent>
        </MainFooter>
      </DialogComponent>
    </Fragment>
  );
};
