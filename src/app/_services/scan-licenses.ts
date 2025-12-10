import { call } from '.';

export const scanLicenseAzure = async (formData: any) => {
  return await call<any>({
    method: 'POST',
    noHeaders: true,
    path: `v1/license/scan/azure-ocr`,
    formData,
  });
};

export const scanLicenseGooogle = async (formData: any, id: any) => {
  return await call<any>({
    method: 'POST',
    noHeaders: true,
    path: `v1/license/scan/license-with-ocr?apartmentComplexId=${id}`,

    // path: `v1/license/scan/azure-ocr`,
    formData,
  });
};

export const cropLicensePlate = async (formData: any) => {
  return await call<{ plateText: string; croppedImage: string; completeImage: string; error: string; signedUrls: any }>({
    method: 'POST',
    noHeaders: true,
    path: `v1/license/cropLicensePlate`,

    // path: `v1/license/scan/azure-ocr`,
    formData,
  });
};

export interface VinOcrResult {
  vin_text: string;
  confidence: number;
  box: number[] | null; // [x1, y1, x2, y2] if you ever add bounding boxes
  id: string;
  original_image_base64: string; // full image as base64
  cropped_vin_base64: string | null; // cropped VIN region if available
}
export interface decodedVin {
  vin: string;
  make: string;
  model: string;
  modelYear: number;
  vehicleType: string;
  driveType: string;
  manufacturerName: string;
  fuelTypePrimary: string;
  engineCylinders: string;
}
export interface VinResult {
  filename: string;

  ocr_results: VinOcrResult[];
  annotated_image_base64: string | null; // if you later draw VIN bounding boxes
  error: string | null;
}

export type VinResponse = VinResult[];

export const cropVinNumber = async (formData: any) => {
  return await call<{ croppedImageResponse: VinResult[]; error?: string }>({
    method: 'POST',
    noHeaders: true,
    path: `v1/license/cropVinNumber`,
    formData,
  });
};

export const towVehicle = async (data: any) => {
  return await call<any>({
    method: 'POST',
    noHeaders: true,
    path: `v1/tow-company/towVehicle`,
    data,
  });
};

export const decodeVin = async (vin: any) => {
  return await call<decodedVin>({
    method: 'GET',

    path: `v1/license/decodeVin?vin=${vin}`,
  });
};
