import { ScrapeRequest, ScrapeResponse, ScrapedVSF, VSF, vsfService } from '@/app/_services/vsf.service';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toaster } from '@/components/ui/toaster';

export function useVSFScraping() {
  const queryClient = useQueryClient();
  const [zipcodes, setZipcodes] = useState<string>('');
  const [carrierType, setCarrierType] = useState<'vsf' | 'tow'>('vsf');
  const [delay, setDelay] = useState<number>(1.0);
  const [scrapedData, setScrapedData] = useState<ScrapeResponse | null>(null);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [showNonExistingOnly, setShowNonExistingOnly] = useState(false);
  const [existingMCRs, setExistingMCRs] = useState<Set<string>>(new Set());

  // Fetch existing VSFs to check for duplicates
  const { data: existingVSFs } = useQuery({
    queryKey: ['existing-vsfs'],
    queryFn: () => vsfService.getVSFs({ limit: 10000 }), // Get all VSFs to check MCR numbers
  });

  // Update existing MCRs when data changes
  useEffect(() => {
    if (existingVSFs?.results) {
      const mcrSet = new Set(existingVSFs.results.map(vsf => vsf.mcrNumber));
      setExistingMCRs(mcrSet);
    }
  }, [existingVSFs?.results]);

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
    mutationFn: (data: { companies: Omit<VSF, '_id' | 'createdAt' | 'updatedAt'>[] }) => 
      vsfService.bulkCreateVSFs(data),
    onSuccess: async (data) => {
      const createdCount = data?.created ?? 0;
      const skippedCount = data?.skipped ?? 0;
      
      toaster.create({
        title: 'VSFs Created',
        description: `Successfully created ${createdCount} VSFs${skippedCount > 0 ? `, skipped ${skippedCount} existing` : ''}`,
        type: 'success',
      });
      setSelectedCompanies([]);
      
      // Invalidate and refetch existing VSFs to get updated data
      await queryClient.invalidateQueries({ queryKey: ['existing-vsfs'] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Creation Failed',
        description: error.message || 'Failed to create VSFs',
        type: 'error',
      });
    },
  });

  // Handle scrape
  const handleScrape = () => {
    const zipcodeList = zipcodes
      .split(',')
      .map((z) => z.trim())
      .filter((z) => z);
    
    if (zipcodeList.length === 0) {
      toaster.create({
        title: 'Invalid Input',
        description: 'Please enter at least one zipcode',
        type: 'error',
      });
      return;
    }

    scrapeMutation.mutate({
      zipcodes: zipcodeList,
      carrierType,
      delay,
    });
  };

  // Get filtered companies based on showNonExistingOnly
  const getFilteredCompanies = () => {
    if (!scrapedData?.companies) return [];
    
    // Add isExisting property to each company
    const companiesWithStatus: ScrapedVSF[] = scrapedData.companies.map(company => ({
      ...company,
      isExisting: existingMCRs.has(company.mcrNumber)
    }));
    
    if (showNonExistingOnly) {
      return companiesWithStatus.filter(company => !company.isExisting);
    }
    
    return companiesWithStatus;
  };

  // Handle select all
  const handleSelectAll = () => {
    const filteredCompanies = getFilteredCompanies();
    const allMCRs = filteredCompanies.map(company => company.mcrNumber);
    setSelectedCompanies(allMCRs);
  };

  // Handle deselect all
  const handleDeselectAll = () => {
    setSelectedCompanies([]);
  };

  // Handle individual selection
  const handleToggleSelection = (mcrNumber: string) => {
    setSelectedCompanies(prev => 
      prev.includes(mcrNumber)
        ? prev.filter(id => id !== mcrNumber)
        : [...prev, mcrNumber]
    );
  };

  // Handle bulk create
  const handleBulkCreate = () => {
    if (selectedCompanies.length === 0) {
      toaster.create({
        title: 'No Selection',
        description: 'Please select companies to create',
        type: 'error',
      });
      return;
    }

    const selectedVSFs = getFilteredCompanies().filter(company => 
      selectedCompanies.includes(company.mcrNumber)
    );

    bulkCreateMutation.mutate({
      companies: selectedVSFs.map(vsf => {
        // Remove isExisting property and add scrapedBy
        const { isExisting, ...vsfData } = vsf;
        return {
          ...vsfData,
          scrapedBy: 'admin', // You might want to get this from user context
        };
      }),
    });
  };

  // Get statistics
  const getStats = () => {
    if (!scrapedData?.companies) return null;
    
    const total = scrapedData.companies.length;
    const nonExisting = scrapedData.companies.filter(company => 
      !existingMCRs.has(company.mcrNumber)
    ).length;
    const existing = total - nonExisting;
    
    return { total, nonExisting, existing };
  };

  return {
    // State
    zipcodes,
    setZipcodes,
    carrierType,
    setCarrierType,
    delay,
    setDelay,
    scrapedData,
    selectedCompanies,
    setSelectedCompanies,
    showNonExistingOnly,
    setShowNonExistingOnly,
    
    // Computed
    filteredCompanies: getFilteredCompanies(),
    stats: getStats(),
    
    // Mutations
    scrapeMutation,
    bulkCreateMutation,
    
    // Actions
    handleScrape,
    handleSelectAll,
    handleDeselectAll,
    handleToggleSelection,
    handleBulkCreate,
  };
}
