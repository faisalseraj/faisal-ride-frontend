import { call } from './index';

export interface VSF {
  _id: string;
  companyName: string;
  name: string;
  mcrNumber: string;
  tdlrNumber: string;
  city: string;
  state: string;
  zipcode: string;
  ownerOfficer: string;
  phone: string;
  physicalAddress: string;
  mailingAddress?: string;
  email?: string;
  website?: string;
  status: string;
  carrierType: 'vsf' | 'tow';
  detailUrl: string;
  scrapedBy: string;
  isActive: boolean;
  notes?: string;
  lat?: number;
  lng?: number;
  distance?: number; // Distance in meters for closest VSF queries
  createdAt: string;
  updatedAt: string;
}

export interface ScrapedVSF extends Omit<VSF, '_id' | 'createdAt' | 'updatedAt'> {
  isExisting?: boolean;
}

export interface VSFFilters {
  city?: string;
  state?: string;
  zipcode?: string;
  carrierType?: 'vsf' | 'tow';
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface VSFStats {
  totalVSFs: number;
  activeVSFs: number;
  inactiveVSFs: number;
  vsfTypes: Array<{ _id: string; count: number }>;
}

export interface ScrapeRequest {
  zipcodes: string[];
  carrierType?: 'vsf' | 'tow';
  delay?: number;
  [key: string]: any;
}

export interface ScrapeResponse {
  success: boolean;
  message: string;
  totalCompanies: number;
  zipcodesProcessed: number;
  created: number;
  skipped: number;
  errors: string[];
  companies: ScrapedVSF[];
}

export interface BulkCreateRequest {
  companies: Omit<VSF, '_id' | 'createdAt' | 'updatedAt'>[];
  [key: string]: any;
}

export interface BulkUpdateRequest {
  ids: string[];
  updates: Partial<VSF>;
  [key: string]: any;
}

export interface BulkDeleteRequest {
  ids: string[];
  [key: string]: any;
}

// VSF API Service
export const vsfService = {
  // Get all VSFs with pagination and filters
  getVSFs: async (filters: VSFFilters = {}) => {
    return call<{
      results: VSF[];
      page: number;
      limit: number;
      totalPages: number;
      totalResults: number;
    }>({
      method: 'GET',
      path: 'v1/vsf',
      query: filters as Record<string, string>,
    });
  },

  // Get VSF by ID
  getVSFById: async (id: string) => {
    return call<VSF>({
      method: 'GET',
      path: `v1/vsf/${id}`,
    });
  },

  // Create new VSF
  createVSF: async (data: Omit<VSF, '_id' | 'createdAt' | 'updatedAt'>) => {
    return call<VSF>({
      method: 'POST',
      path: 'v1/vsf',
      data,
    });
  },

  // Update VSF
  updateVSF: async (id: string, data: Partial<VSF>) => {
    return call<VSF>({
      method: 'PATCH',
      path: `v1/vsf/${id}`,
      data,
    });
  },

  // Delete VSF
  deleteVSF: async (id: string) => {
    return call<null>({
      method: 'DELETE',
      path: `v1/vsf/${id}`,
    });
  },

  // Soft delete VSF
  softDeleteVSF: async (id: string) => {
    return call<VSF>({
      method: 'PATCH',
      path: `v1/vsf/${id}/soft-delete`,
    });
  },

  // Scrape VSFs from TDLR
  scrapeVSFs: async (data: ScrapeRequest) => {
    return call<ScrapeResponse>({
      method: 'POST',
      path: 'v1/vsf/scrape',
      data,
    });
  },

  // Bulk create VSFs
  bulkCreateVSFs: async (data: BulkCreateRequest) => {
    return call<{
      created: number;
      skipped: number;
      errors: string[];
      companies: VSF[];
    }>({
      method: 'POST',
      path: 'v1/vsf/bulk',
      data,
    });
  },

  // Bulk update VSFs
  bulkUpdateVSFs: async (data: BulkUpdateRequest) => {
    return call<{
      updated: number;
      errors: number;
    }>({
      method: 'PUT',
      path: 'v1/vsf/bulk',
      data,
    });
  },

  // Bulk delete VSFs
  bulkDeleteVSFs: async (data: BulkDeleteRequest) => {
    return call<{
      deleted: number;
      errors: number;
    }>({
      method: 'DELETE',
      path: 'v1/vsf/bulk',
      data,
    });
  },

  // Get VSF statistics
  getVSFStats: async () => {
    return call<VSFStats>({
      method: 'GET',
      path: 'v1/vsf/stats',
    });
  },

  // Search VSFs by location
  searchVSFsByLocation: async (params: {
    city?: string;
    state?: string;
    zipcode?: string;
    radius?: number;
  }) => {
    return call<VSF[]>({
      method: 'GET',
      path: 'v1/vsf/search',
      query: params as Record<string, string>,
    });
  },

  // Get VSF by MCR number
  getVSFByMCR: async (mcrNumber: string) => {
    return call<VSF>({
      method: 'GET',
      path: 'v1/vsf/mcr',
      query: { mcrNumber },
    });
  },

  // Check if VSF exists
  checkVSFExists: async (mcrNumber: string) => {
    return call<{ exists: boolean }>({
      method: 'GET',
      path: 'v1/vsf/check',
      query: { mcrNumber },
    });
  },

  // Get closest VSFs based on location
  getClosestVSFs: async (params: {
    lat: number;
    lng: number;
    limit?: number;
    carrierType?: 'vsf' | 'tow';
  }) => {
    return call<VSF[]>({
      method: 'GET',
      path: 'v1/vsf/closest',
      query: {
        lat: params.lat.toString(),
        lng: params.lng.toString(),
        limit: params.limit?.toString() || '10',
        carrierType: params.carrierType || 'vsf',
      },
    });
  },
};
