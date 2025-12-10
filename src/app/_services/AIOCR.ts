import { call } from ".";

export const ocrScanningForLicensePlateWithChatGpt = async (formData: any) => {
  return await call({
    method: "POST",
    path: `v1/chatGPT/ocrScanningForLicensePlate`,
    formData,
    noHeaders: true,
  });
};

export const ocrScanningForLicensePlateWithGemini = async (formData: any) => {
  return await call({
    method: "POST",
    path: `v1/gemini/ocrScanningForLicensePlate`,
    formData,
    noHeaders: true,
  });
};


export const ocrScanningForLicensePlateWithxAI = async (formData: any) => {
  return await call({
    method: "POST",
    path: `v1/xAI/ocrScanningForLicensePlate`,
    formData,
    noHeaders: true,
  });
};
