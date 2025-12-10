import { ScrapeRequest, ScrapeResponse, VSF, VSFFilters, vsfService } from '@/app/_services/vsf.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toaster } from '@/components/ui/toaster';
import { useState } from 'react';

export function useVSFManagement() {
  const [filters, setFilters] = useState<VSFFilters>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [selectedVSFs, setSelectedVSFs] = useState<string[]>([]);
  const [scrapedData, setScrapedData] = useState<ScrapeResponse | null>(null);
  const [nonExistingVSFs, setNonExistingVSFs] = useState<VSF[]>([]);
  const [selectedNonExisting, setSelectedNonExisting] = useState<string[]>([]);

  const queryClient = useQueryClient();

  // Fetch VSFs
  const { data: vsfData, isLoading: vsfLoading, refetch: refetchVSFs } = useQuery({
    queryKey: ['vsfs', filters],
    queryFn: () => vsfService.getVSFs(filters),
  });

  // Fetch VSF stats
  const { data: statsData } = useQuery({
    queryKey: ['vsf-stats'],
    queryFn: () => vsfService.getVSFStats(),
  });

  // Scrape VSFs mutation
  const scrapeMutation = useMutation({
    mutationFn: (data: ScrapeRequest) => vsfService.scrapeVSFs(data),
    onSuccess: (data) => {
      setScrapedData(data);
      const totalCompanies = data?.totalCompanies ?? 0;
      const created = data?.created ?? 0;
      const skipped = data?.skipped ?? 0;
      
      toaster.create({
        title: 'Scraping Completed',
        description: `Found ${totalCompanies} companies. Created: ${created}, Skipped: ${skipped}`,
        type: 'success',
      });
      refetchVSFs();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Scraping Failed',
        description: error.message || 'Failed to scrape VSFs',
        type: 'error',
      });
    },
  });

  // Bulk create mutation
  const bulkCreateMutation = useMutation({
    mutationFn: (data: { companies: VSF[] }) => 
      vsfService.bulkCreateVSFs(data),
    onSuccess: (data) => {
      const createdCount = data?.created ?? 0;
      const skippedCount = data?.skipped ?? 0;
      
      toaster.create({
        title: 'VSFs Created',
        description: `Successfully created ${createdCount} VSFs${skippedCount > 0 ? `, skipped ${skippedCount} existing` : ''}`,
        type: 'success',
      });
      setSelectedNonExisting([]);
      refetchVSFs();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Creation Failed',
        description: error.message || 'Failed to create VSFs',
        type: 'error',
      });
    },
  });

  // Delete VSF mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => vsfService.deleteVSF(id),
    onSuccess: () => {
      toaster.create({
        title: 'VSF Deleted',
        description: 'VSF has been successfully deleted',
        type: 'success',
      });
      refetchVSFs();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Delete Failed',
        description: error.message || 'Failed to delete VSF',
        type: 'error',
      });
    },
  });

  // Update VSF mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<VSF> }) => 
      vsfService.updateVSF(id, data),
    onSuccess: () => {
      toaster.create({
        title: 'VSF Updated',
        description: 'VSF has been successfully updated',
        type: 'success',
      });
      refetchVSFs();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Update Failed',
        description: error.message || 'Failed to update VSF',
        type: 'error',
      });
    },
  });

  // Handle check non-existing VSFs
  const handleCheckNonExisting = () => {
    if (!scrapedData?.companies) return;

    const existingMCRs = new Set(vsfData?.results.map(vsf => vsf.mcrNumber) || []);
    const nonExisting = scrapedData.companies.filter(company => 
      !existingMCRs.has(company.mcrNumber)
    );
    setNonExistingVSFs(nonExisting as VSF[]);
  };

  // Handle bulk create non-existing VSFs
  const handleBulkCreateNonExisting = () => {
    if (selectedNonExisting.length === 0) {
      toaster.create({
        title: 'No Selection',
        description: 'Please select VSFs to create',
        type: 'error',
      });
      return;
    }

    const selectedVSFs = nonExistingVSFs.filter(vsf => 
      selectedNonExisting.includes(vsf.mcrNumber)
    );

    bulkCreateMutation.mutate({
      companies: selectedVSFs.map(vsf => ({
        ...vsf,
        scrapedBy: 'admin', // You might want to get this from user context
      })),
    });
  };

  return {
    // State
    filters,
    setFilters,
    selectedVSFs,
    setSelectedVSFs,
    scrapedData,
    setScrapedData,
    nonExistingVSFs,
    setNonExistingVSFs,
    selectedNonExisting,
    setSelectedNonExisting,
    
    // Data
    vsfData,
    vsfLoading,
    statsData,
    
    // Mutations
    scrapeMutation,
    bulkCreateMutation,
    deleteMutation,
    updateMutation,
    
    // Actions
    refetchVSFs,
    handleCheckNonExisting,
    handleBulkCreateNonExisting,
  };
}
