import {
  cropLicensePlate,
  cropVinNumber,
  decodeVin,
  decodedVin,
  scanLicenseAzure,
  scanLicenseGooogle,
  towVehicle,
} from '../_services/scan-licenses';
import {
  ocrScanningForLicensePlateWithChatGpt,
  ocrScanningForLicensePlateWithGemini,
  ocrScanningForLicensePlateWithxAI,
} from '../_services/AIOCR';
import { useEffect, useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

import { decodeVinHelper } from '../_utils/decodeVinHelper';
import { getNextInvoiceNumber } from '../_services/tow-requests.service';
import { toaster } from '@/components/ui/toaster';
import { useParams } from 'next/navigation';

export const useScanOCRChatGPT = () => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: ocrScanningForLicensePlateWithChatGpt,
    onSuccess: () => {
      toaster.create({
        title: 'Scanning with ChatGPT OCR is successful',
        type: 'success',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
    onError: (error) => {
      console.log(error, 'error is here');
      toaster.create({
        title: 'Scanning with ChatGPT OCR is failed',
        type: 'error',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
  });
  return {
    isLoadingChatGpt: isPending,
    isSuccess,
    isError,
    ocrScanningForLicensePlateWithCHATGPT: mutateAsync,
    data,
    error,
  };
};

export const useScanOCRGemini = () => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: ocrScanningForLicensePlateWithGemini,
    onSuccess: () => {
      toaster.create({
        title: 'Scanning with Gemini OCR is successful',
        type: 'success',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
    onError: (error) => {
      console.log(error, 'error is here');
      toaster.create({
        title: 'Scanning with Gemini OCR is failed',
        type: 'error',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
  });
  return {
    isLoadingGemini: isPending,
    isSuccess,
    isError,
    ocrScanningForLicensePlateWithGemini: mutateAsync,
    data,
    error,
  };
};

export const useScanOCRxAI = () => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: ocrScanningForLicensePlateWithxAI,
    onSuccess: () => {
      toaster.create({
        title: 'Scanning with xAI OCR is successful',
        type: 'success',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
    onError: (error) => {
      console.log(error, 'error is here');
      toaster.create({
        title: 'Scanning with xAI OCR is failed',
        type: 'error',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
  });
  return {
    isLoadingxAI: isPending,
    isSuccess,
    isError,
    ocrScanningForLicensePlateWithxAI: mutateAsync,
    data,
    error,
  };
};

export const useScanOCRAzure = (setResult: any) => {
  const { mutateAsync: handleUploadLicencesImages, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await scanLicenseAzure(formData);
      const plates = response?.plates?.map(({ plate }: any) => ({ plate }));
      setResult({ plates });

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      // toaster.create({
      //   title: 'Success',
      //   description: 'Images are successfully parsed',
      //   type: 'success',
      //   duration: 10000,
      // });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: `Something went wrong while scanning license plates: ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleUploadLicencesImages,
    isLoadingAzure: isPending,
  };
};

export const useScanOCRGoogle = () => {
  const {
    mutateAsync: handleUploadLicencesImages,
    isPending,
    data,
  } = useMutation({
    mutationFn: async ({ formData, id }: { formData: FormData; id: any }) => {
      const response = await scanLicenseGooogle(formData, id);
      // const plates = response?.plates?.map(({ plate }: any) => ({ plate }));

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      // toaster.create({
      //   title: 'Success',
      //   description: 'Images are successfully parsed',
      //   type: 'success',
      //   duration: 10000,
      // });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: `Something went wrong while scanning license plates: ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleUploadLicencesImages,
    isLoading: isPending,
    result: data,
  };
};

export const useCropImages = () => {
  const {
    mutateAsync: handleCropLicencesImages,
    isPending,
    data,
  } = useMutation({
    mutationFn: async (formData: FormData) => {
      console.log(formData, 'form data is herexxx');
      const response = await cropLicensePlate(formData);
      // const plates = response?.plates?.map(({ plate }: any) => ({ plate }));
      console.log(response, 'response is herexxx');

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      // toaster.create({
      //   title: 'Success',
      //   description: 'Images are successfully cropped',
      //   type: 'success',
      //   duration: 10000,
      // });
    },
    onError: (error: any) => {
      console.log(error, 'error is here');

      toaster.create({
        title: 'Error',
        description: `Something went wrong while croping images: ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleCropLicencesImages,
    isLoading: isPending,
    result: data,
  };
};

export const useCropVINNumber = () => {
  const {
    mutateAsync: handleCropVinNumber,
    isPending,
    data,
  } = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await cropVinNumber(formData);
      // const plates = response?.plates?.map(({ plate }: any) => ({ plate }));

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      // toaster.create({
      //   title: 'Success',
      //   description: 'Images are successfully cropped',
      //   type: 'success',
      //   duration: 10000,
      // });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: `Something went wrong while croping images: ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleCropVinNumber,
    isLoading: isPending,
    result: data,
  };
};

export const useDecodeVINNumberMutation = () => {
  const {
    mutateAsync: handleDecodeVinNumber,
    isPending,
    data,
  } = useMutation({
    mutationFn: async (vin: string) => {
      const response: any = await decodeVin(vin);
      // const plates = response?.plates?.map(({ plate }: any) => ({ plate }));

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Failed to decode VIn',
        type: 'success',
        duration: 10000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: `Something went wrong while Decoding Vin:  ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleDecodeVinNumber,
    isDecoding: isPending,
    decodedVin: data,
  };
};

export const useDecodeVINNumber = (
  vin: string,
  setTime: (val: string) => void,
  setValue: (field: string, value: any, options?: any) => void,
  enabled?: boolean
) => {
  const id = useParams()['towRequestId'] as string;
  // Primary decode attempt
  const { isLoading: primaryLoading, data: primaryData } = useQuery<any>({
    queryKey: ['vin-decode', vin],
    queryFn: async () => await decodeVin(vin),
    staleTime: Infinity,
    enabled: !!vin && (enabled || id === 'new'),
  });

  // Fallback decode if primary fails
  const { isLoading: fallbackLoading, data: fallbackData } = useQuery<any>({
    queryKey: ['vin-decode-fallback', vin],
    queryFn: () => decodeVinHelper(vin),
    staleTime: Infinity,
    enabled: !!vin && !!primaryData?.error && (enabled || id === 'new'),
  });

  // Choose final data (fallback if primary errored)
  const finalData = useMemo<any | undefined>(() => {
    if (!vin) return undefined;
    if (primaryData && !primaryData.error) return primaryData;
    if (fallbackData && !fallbackData.error) return fallbackData;
    return primaryData; // if only error exists
  }, [vin, primaryData, fallbackData]);

  // Populate form values when we have valid decoded data
  useEffect(() => {
    if (!finalData || finalData.error) return;

    setTime(new Date().toISOString());

    if (finalData.modelYear) {
      setValue('vehicleYear', finalData.modelYear.toString(), { shouldDirty: true, shouldTouch: true });
    }
    if (finalData.driveType) {
      setValue('driveType', finalData.driveType, { shouldDirty: true, shouldTouch: true });
    }
    if (finalData.make) {
      setValue('vehicleMake', finalData.make, { shouldDirty: true, shouldTouch: true });
    }
    if (finalData.model) {
      setValue('vehicleModel', finalData.model, { shouldDirty: true, shouldTouch: true });
    }
    if (finalData.vehicleType) {
      setValue('vehicleType', finalData.vehicleType, { shouldDirty: true, shouldTouch: true });
    }
  }, [finalData, setTime, setValue]);

  return {
    isDecoding: primaryLoading || fallbackLoading,
    decodedVin: finalData,
    hasError: finalData?.error ?? false,
  };
};

export const useGetNextInvoiceNumber = (
  setValue: (field: string, value: any, options?: any) => void,
  invoiceNumber?: string
) => {
  const id = useParams()['towRequestId'] as string;
  // Primary decode attempt
  const { isLoading: primaryLoading, data } = useQuery<any>({
    queryKey: ['next-invoice-numer'],
    queryFn: async () => await getNextInvoiceNumber(),
    staleTime: Infinity,
    enabled: id === 'new' || !invoiceNumber,
  });

  // Fallback decode if primary fails

  // Choose final data (fallback if primary errored)

  // Populate form values when we have valid decoded data
  useEffect(() => {
    if (!data) return;

    setValue('invoiceNumber', data?.invoiceNumber);
  }, [data, setValue]);

  return {
    isFetchingInvoiceNumber: primaryLoading,
    invoiceNumber: data,
  };
};

export const useTowVehicle = () => {
  const {
    mutateAsync: handleTowVehicle,
    isPending,
    data,
  } = useMutation({
    mutationFn: async (data) => {
      const response = await towVehicle(data);
      // const plates = response?.plates?.map(({ plate }: any) => ({ plate }));

      if (response?.error) {
        toaster.create({
          title: 'Error',
          description: response?.error,
          type: 'error',
          duration: 10000,
        });
      }
      return response;
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tow request sent',
        type: 'success',
        duration: 10000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: `Something went wrong while towing this vehicle: ${error.message}`,
        type: 'error',
        duration: 10000,
      });
      console.error('Upload error:', error);
    },
  });
  return {
    handleTowVehicle,
    isLoading: isPending,
    result: data,
  };
};
