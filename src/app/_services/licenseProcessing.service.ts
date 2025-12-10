import { CaseSummary, CompleteDashboardSummary, ImageProcessingSummary, LicenseProcessingExtremes, OpenAIOCRSummary, ReasoningTokensSummary } from '../_types/LicenseProcessing';

import { call } from '.';

export const getCompleteDashboard = async () => {
  return await call<CompleteDashboardSummary>({
    method: 'GET',
    path: 'v1/license-processing/getCompleteDashboard',
  });
};

export const getDashboardCases = async () => {
  return await call<CaseSummary>({
    method: 'GET',
    path: 'v1/license-processing/getDashboardCases',
  });
};

export const getDashboardImageStats = async () => {
  return await call<ImageProcessingSummary>({
    method: 'GET',
    path: 'v1/license-processing/getDashboardImageStats',
  });
};

export const getDashboardOpenAIOCR = async () => {
  return await call<OpenAIOCRSummary[]>({
    method: 'GET',
    path: 'v1/license-processing/getDashboardOpenAIOCR',
  });
};

export const getDashboardReasoningTokens = async () => {
  return await call<ReasoningTokensSummary[]>({
    method: 'GET',
    path: 'v1/license-processing/getDashboardReasoningTokens',
  });
};


export const getLicenseProcessingExtremes = async () => {
  return await call<LicenseProcessingExtremes>({
    method: 'GET',
    path: 'v1/license-processing/getLicenseProcessingExtremes',
  });
};


