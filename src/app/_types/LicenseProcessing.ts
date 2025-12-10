
export interface ReasoningTokensSummary {
  tool: 'chatgpt' | 'gemini' | 'xai';
  totalTokens: number;
}

export interface OpenAIOCRSummary {
  ocrType: 'chatgpt' | 'gemini' | 'xai';
  totalImagesProcessed: number;
  totalTokensConsumed: number;
}

export interface CaseSummary {
  positiveCases: number;
  negativeCases: number;
}

export interface ImageProcessingSummary {
  totalPics: number;
  totalLicensesProcessed: number;
}

export interface CompleteDashboardSummary {
  reasoningTokens: ReasoningTokensSummary[];
  openAIOCRSummary: OpenAIOCRSummary[];
  caseSummary: CaseSummary;
  imageProcessingSummary: ImageProcessingSummary;
}


export interface LicenseProcessingExtremes {
  highest: {
    reasoningTool: { tool: 'chatgpt' | 'gemini' | 'xai'; value: number };
    ocr: { ocrType: 'chatgpt' | 'gemini' | 'xai'; value: number };
    positiveCases: { user: string; value: number };
    negativeCases: { user: string; value: number };
  };
  lowest: {
    reasoningTool: { tool: 'chatgpt' | 'gemini' | 'xai'; value: number };
    ocr: { ocrType: 'chatgpt' | 'gemini' | 'xai'; value: number };
    positiveCases: { user: string; value: number };
    negativeCases: { user: string; value: number };
  };
}
