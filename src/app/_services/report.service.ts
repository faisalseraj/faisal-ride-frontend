import { call } from '.';

export type ReportSpan = 'weekly' | 'monthly' | 'yearly';

export interface ReportResult {
  subject: string;
  recipients: string[];
  html: string;
  data: Record<string, any>;
  emailSent?: boolean;
}

/**
 * Generate admin report
 */
export const generateAdminReport = async (span: ReportSpan = 'weekly'): Promise<ReportResult | null> => {
  return await call<ReportResult>({
    method: 'GET',
    path: 'v1/admin/reports',
    query: { span },
  });
};

/**
 * Generate company report for tow company owner/manager
 */
export const generateCompanyReport = async (span: ReportSpan = 'weekly'): Promise<ReportResult | null> => {
  return await call<ReportResult>({
    method: 'GET',
    path: 'v1/reports/company',
    query: { span },
  });
};

