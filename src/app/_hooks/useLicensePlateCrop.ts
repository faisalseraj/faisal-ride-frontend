import { cropLicensePlate, cropVinNumber } from '../_services/scan-licenses';

import { call } from '../_services';
import imageCompression from 'browser-image-compression';
import { toaster } from '@/components/ui/toaster';
import { useFormContext } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

//
// === Helpers ===
//
const convertToJpeg = (file: File): Promise<File> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const newFile = new File([blob], file.name.replace(/\.[^/.]+$/, '') + '.jpg', {
                type: 'image/jpeg',
              });
              resolve(newFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.9
        );
      };
    };
  });

/**
 * Normalizes any uploaded/captured image:
 * - Converts HEIC/WEBP to JPEG
 * - Compresses large files
 * - Guarantees filename
 */
const normalizeImage = async (file: File): Promise<File> => {
  let image = file;

  // Handle HEIC/WEBP
  if (/heic/i.test(file.type) || file.name.toLowerCase().endsWith('.heic')) {
    image = await convertToJpeg(file);
  } else if (/webp/i.test(file.type)) {
    image = await convertToJpeg(file);
  }

  // Compress (1 MB, max 1280px)
  const compressed = await imageCompression(image, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1280,
  });

  // Ensure filename is valid
  const safeFile = new File([compressed], compressed.name || file.name || `camera_capture_${Date.now()}.jpg`, {
    type: compressed.type || 'image/jpeg',
  });

  return safeFile;
};

//
// === Hooks ===
//

// === API Calls ===

const cropLicensePlateDirect = async (formData: FormData) => {
  const additionalHeaders = (headers: any) => {
    headers.append('serverType', process.env.NEXT_PUBLIC_SERVER_TYPE);
    headers?.append('xApiKey', process.env.NEXT_PUBLIC_API_KEY as string);
  };
  return await call({
    method: 'POST',
    path: `${process.env.NEXT_PUBLIC_CUSTOM_OCR_URL}/alpr?hasCroppedImages=true&hasHighlightedImages=false`,
    formData,
    appendApiKey: true,
    noHeaders: true,
    additionalHeaders,
    isCompletePath: true,
  });
};

// === Hook ===
export const useHandleLicensePlateCrop = () => {
  const { setValue } = useFormContext();
  const [time, setTime] = useState(new Date().toISOString());
  const [signedUrls, setSignedUrls] = useState({ signedCroppedImage: null, signedCompleteImage: null });
  const [file, setFile] = useState<File | null>(null);

  const { mutateAsync: cropWithBackend, isPending } = useMutation({
    mutationFn: cropLicensePlate,
  });

  const { mutateAsync: cropDirect, isPending: isPending2 } = useMutation({
    mutationFn: cropLicensePlateDirect,
  });

  const onFileUploadComplete = async (file: File, useDirectOCR = false) => {
    setFile(file);

    // Convert HEIC/WEBP → JPEG
    let image = file;
    if (/heic|webp/i.test(file.type) || /\.(heic|webp)$/i.test(file.name)) {
      image = await convertToJpeg(file);
    }

    // Compress
    const compressed = await imageCompression(image, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1280,
    });

    // Prepare formData
    const formData = new FormData();
    formData.append('files', compressed, file.name || `camera_capture_${Date.now()}.jpg`);

    try {
      // Try direct first if enabled, fallback to backend
      // const result = useDirectOCR
      //   ? await cropDirect(formData).catch(() => cropWithBackend(formData))
      //   : await cropWithBackend(formData);
      const result = await cropWithBackend(formData);
      const plate = result?.plateText;

      if (plate) {
        toaster.create({ title: 'License Plate Detected', type: 'success' });
        setValue('licensePlates.[0].plateText', plate, {
          shouldDirty: true,
          shouldTouch: true,
        });
        setValue('licensePlates.[0].croppedImage', result?.croppedImage);
        setValue('licensePlates.[0].completeImage', result?.completeImage);
        setSignedUrls(result?.signedUrls);
        setTime(new Date().toISOString());
      } else {
        toaster.create({ title: 'License Plate Not Detected', type: 'error' });
      }
    } catch (err: any) {
      toaster.create({
        title: 'Error',
        description: err.message,
        type: 'error',
      });
    }
  };

  return {
    time,
    onFileUploadComplete,
    file,
    signedUrls,
    isLoading: isPending || isPending2,
    setTime,
  };
};

export const useHandleVINCrop = () => {
  const { setValue } = useFormContext();
  const [time, setTime] = useState(new Date().toISOString());
  const [file, setFile] = useState<File | null>(null);

  // === API Calls ===

  const cropVinDirect = async (formData: FormData) => {
    const additionalHeaders = (headers: any) => {
      headers.append('serverType', process.env.NEXT_PUBLIC_SERVER_TYPE);
      headers?.append('xApiKey', process.env.NEXT_PUBLIC_API_KEY as string);
    };
    return await call({
      method: 'POST',
      path: `${process.env.NEXT_PUBLIC_CUSTOM_OCR_URL}/vin?hasCroppedImages=false&hasHighlightedImages=false`,
      formData,
      appendApiKey: true,
      noHeaders: true,
      additionalHeaders,
      isCompletePath: true,
    });
  };

  // === Mutations ===
  const { mutateAsync: cropWithBackend, isPending } = useMutation({
    mutationFn: cropVinNumber,
  });

  const { mutateAsync: cropDirect, isPending: isPending2 } = useMutation({
    mutationFn: cropVinDirect,
  });

  // === Main handler ===
  const onFileUploadCompleteVin = async (file: File, useDirectOCR = false) => {
    // Normalize image first
    const normalized = await normalizeImage(file);
    setFile(normalized);

    const formData = new FormData();
    formData.append('files', normalized);

    try {
      // Direct OCR first (if enabled), fallback to backend
      const result: any = useDirectOCR
        ? await cropDirect(formData).catch(() => cropWithBackend(formData))
        : await cropWithBackend(formData);

      const vin_text =
        result?.croppedImageResponse?.[0]?.ocr_results?.[0]?.vin_text ?? result?.[0]?.ocr_results?.[0]?.vin_text;

      if (vin_text) {
        toaster.create({ title: 'VIN number extracted', type: 'success' });
        setValue('vin', vin_text, { shouldDirty: true, shouldTouch: true });
        setTime(new Date().toISOString());
      } else {
        toaster.create({ title: 'VIN number extraction failed', type: 'error' });
      }
    } catch (err: any) {
      toaster.create({
        title: 'Error',
        description: err.message,
        type: 'error',
      });
    }
  };

  return {
    time,
    onFileUploadCompleteVin,
    file,
    isExtractingVin: isPending || isPending2,
    setTime,
  };
};
