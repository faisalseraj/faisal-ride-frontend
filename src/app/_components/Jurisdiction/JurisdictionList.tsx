'use client';

import { Box, ButtonGroup, HStack, IconButton, Text, VStack } from '@chakra-ui/react';
import { Check, Eye, Trash, X } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import {
  IJurisdiction,
  bulkUpdateJurisdictions,
  deleteJurisdiction,
  queryJurisdictions,
} from '@/app/_services/jurisdiction.service';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmationDialog } from '../Shared/Confirmation';
import { CustomTable } from '../Shared/Table';
import { Edit } from 'lucide-react';
import InputComponent from '@/components/Inputs/CustomInputField';
import { JurisdictionForm } from './JurisdictionForm';
import { JurisdictionPreview } from './JurisdictionPreview';
import { jurisdictionFields } from '@/app/_constants/TableFields';
import { toaster } from '@/components/ui/toaster';

export const JurisdictionList = () => {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<IJurisdiction | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Search state
  const [searchValue, setSearchValue] = useState('');

  // Bulk update state
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([]);
  const [filterVerified, setFilterVerified] = useState<boolean | undefined>(undefined);
  const [bulkAction, setBulkAction] = useState<'verify' | 'unverify' | null>(null);
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);

  // Search state
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const { data, isLoading } = useQuery({
    queryKey: ['jurisdictions', filterVerified, debouncedSearch, page, limit],
    queryFn: () =>
      queryJurisdictions({
        page,
        limit,
        ...(filterVerified !== undefined ? { isVerified: filterVerified } : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteJurisdiction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[0] === 'jurisdictions';
        },
      });
      queryClient.invalidateQueries({ queryKey: ['jurisdictions'] });
      toaster.create({ type: 'success', title: 'Jurisdiction deleted successfully' });
      setIsDeleteOpen(false);
    },
    onError: () => {
      toaster.create({ type: 'error', title: 'Failed to delete jurisdiction' });
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: (data: { jurisdictionIds: string[]; updates: Partial<IJurisdiction> }) => bulkUpdateJurisdictions(data),
    onSuccess: (result) => {
      toaster.create({
        type: 'success',
        title: `Successfully updated ${result?.modifiedCount || 0} jurisdictions`,
      });
      setSelectedJurisdictions([]);
      setShowBulkConfirm(false);
      setBulkAction(null);

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[0] === 'jurisdictions';
        },
      });
    },
    onError: () => {
      toaster.create({ type: 'error', title: 'Failed to update jurisdictions' });
    },
  });

  // Bulk update handlers - memoized to prevent infinite rerendering
  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        const allIds = data?.results?.map((item) => item._id || item.id).filter(Boolean) as string[];
        setSelectedJurisdictions(allIds);
      } else {
        setSelectedJurisdictions([]);
      }
    },
    [data?.results]
  );

  const handleSelectJurisdiction = useCallback((id: string, checked: boolean) => {
    if (checked) {
      setSelectedJurisdictions((prev) => [...prev, id]);
    } else {
      setSelectedJurisdictions((prev) => prev.filter((item) => item !== id));
    }
  }, []);

  const handleBulkVerify = () => {
    setBulkAction('verify');
    setShowBulkConfirm(true);
  };

  const handleBulkUnverify = () => {
    setBulkAction('unverify');
    setShowBulkConfirm(true);
  };

  const confirmBulkUpdate = () => {
    if (bulkAction && selectedJurisdictions.length > 0) {
      const updates = bulkAction === 'verify' ? { isVerified: true } : { isVerified: false };
      bulkUpdateMutation.mutate({
        jurisdictionIds: selectedJurisdictions,
        updates,
      });
    }
  };

  const isAllSelected = selectedJurisdictions.length === (data?.results?.length || 0) && selectedJurisdictions.length > 0;

  // Memoized table fields to prevent infinite rerendering
  const tableFields = useMemo(
    () => [
      {
        key: 'select',
        label: '',
        renderValue: (_: any, __: any, item: any) => (
          <InputComponent
            type="checkbox"
            size={'md'}
            checked={item.isVerified || selectedJurisdictions.includes(item._id || item.id)}
            readOnly={item.isVerified}
            onChange={(e: any) => handleSelectJurisdiction(item._id || item.id, e.target.checked)}
          />
        ),
      },
      ...jurisdictionFields()?.[0]?.fields,
    ],
    [selectedJurisdictions, handleSelectJurisdiction]
  );

  // Memoized header action to prevent infinite rerendering
  const headerAction = useMemo(
    () => (
      <HStack>
        <InputComponent
          type="checkbox"
          size={'sm'}
          label="Select All"
          checked={isAllSelected}
          onChange={(e: any) => handleSelectAll(e.target.checked)}
        />
      </HStack>
    ),
    [isAllSelected, handleSelectAll]
  );

  // Memoized action function to prevent infinite rerendering
  const tableAction = useCallback((data: any) => {
    return (
      <ButtonGroup>
        <IconButton
          onClick={() => {
            setSelected(data);
            setIsPreviewOpen(true);
          }}
        >
          <Eye size="sm" />
        </IconButton>
        <IconButton
          onClick={() => {
            setSelected(data);
            setIsEditOpen(true);
          }}
        >
          {' '}
          <Edit size="sm" />
        </IconButton>
        <IconButton
          onClick={() => {
            setSelected(data);
            setIsDeleteOpen(true);
          }}
        >
          <Trash />
        </IconButton>
      </ButtonGroup>
    );
  }, []);

  return (
    <div>
      <VStack gap={4} align="stretch" my={4}>
        {/* Search and Filters */}
        <HStack gap={4} wrap="wrap" alignItems={'flex-end'}>
          <HStack gap={2}>
            <InputComponent
              name="search"
              label="Search Jurisdictions"
              placeholder="Search by name, city, state, county, zip..."
              width="300px"
              value={searchValue}
              onChange={(e: any) => setSearchValue(e.target.value)}
            />
            {searchValue && (
              <IconButton size="sm" variant="outline" onClick={() => setSearchValue('')} mt={6} aria-label="Clear search">
                <X size={16} />
              </IconButton>
            )}
          </HStack>
          <HStack gap={2}>
            <ButtonComponent
              variant="secondary"
              bg={filterVerified === undefined ? 'blue.500' : 'transparent'}
              color={filterVerified === undefined ? 'white' : 'blue.500'}
              borderColor={filterVerified === undefined ? 'blue.500' : 'blue.300'}
              _hover={filterVerified === undefined ? { bg: 'blue.600' } : { bg: 'blue.50', color: 'blue.600' }}
              onClick={() => setFilterVerified(undefined)}
              size="sm"
              fontWeight={filterVerified === undefined ? 'bold' : 'normal'}
            >
              <HStack gap={1}>
                {filterVerified === undefined && <Check size={14} />}
                <Text>All</Text>
              </HStack>
            </ButtonComponent>
            <ButtonComponent
              onClick={() => setFilterVerified(false)}
              size="sm"
              fontWeight={filterVerified === false ? 'bold' : 'normal'}
            >
              <HStack gap={1}>
                {filterVerified === false && <Check size={14} />}
                <Text>Unverified</Text>
              </HStack>
            </ButtonComponent>
            <ButtonComponent
              variant="secondary"
              onClick={() => setFilterVerified(true)}
              size="sm"
              fontWeight={filterVerified === true ? 'bold' : 'normal'}
            >
              <HStack gap={1}>
                {filterVerified === true && <Check size={14} />}
                <Text>Verified</Text>
              </HStack>
            </ButtonComponent>
          </HStack>
        </HStack>

        {/* Search Results and Selection Info */}
        <HStack justify="space-between" wrap="wrap" gap={2}>
          <HStack gap={4}>
            <Text fontSize="sm" color="gray.600">
              {isLoading ? 'Searching...' : `${data?.totalResults || 0} jurisdictions found`}
              {debouncedSearch && ` for "${debouncedSearch}"`}
            </Text>
            <Text fontSize="sm" color="blue.600">
              {selectedJurisdictions.length} selected
            </Text>
          </HStack>

          <HStack gap={2}>
            <ButtonComponent
              variant="secondary"
              onClick={handleBulkVerify}
              disabled={selectedJurisdictions.length === 0}
              size="sm"
            >
              Verify Selected ({selectedJurisdictions.length})
            </ButtonComponent>
            <ButtonComponent
              onClick={handleBulkUnverify}
              disabled={selectedJurisdictions.length === 0}
              size="sm"
            >
              Unverify Selected ({selectedJurisdictions.length})
            </ButtonComponent>
            <ButtonComponent variant="secondary" onClick={() => setIsCreateOpen(true)}>Add Jurisdiction</ButtonComponent>
          </HStack>
        </HStack>
      </VStack>

      <CustomTable
        tableId="jurisdictions-table"
        resizable={true}
        isLoading={isLoading}
        items={data?.results || []}
        fields={tableFields}
        keyField="_id"
        pageSize={limit}
        page={page}
        count={data?.totalResults || 0}
        onPageSizeChange={handlelimitChange}
        onPageChange={handlePageChange}
        headerAction={headerAction}
        action={tableAction}
      />

      {/* Preview Modal */}
      <DialogComponent
        size="lg"
        isOpen={isPreviewOpen}
        onOpenChange={() => setIsPreviewOpen(false)}
        title="Jurisdiction Preview"
      >
        {selected && <JurisdictionPreview jurisdiction={selected} />}
      </DialogComponent>

      {/* Create Modal */}
      <DialogComponent
        size="xl"
        isOpen={isCreateOpen}
        onOpenChange={() => setIsCreateOpen(false)}
        title="Create Jurisdiction"
      >
        <JurisdictionForm
          onSuccess={() => {
            queryClient.invalidateQueries({
              predicate: ({ queryKey }) => {
                return queryKey[0] === 'jurisdictions';
              },
            });
            setIsCreateOpen(false);
          }}
        />
      </DialogComponent>

      {/* Edit Modal */}
      <DialogComponent
        isOpen={isEditOpen || isDeleteOpen}
        onOpenChange={() => {
          setIsEditOpen(false);
          setIsDeleteOpen(false);
        }}
        size="xl"
        title={isEditOpen ? 'Edit Jurisdiction' : 'Delete Jurisdiction'}
      >
        {selected && isEditOpen && (
          <JurisdictionForm
            defaultValues={selected}
            jurisdictionId={selected.id || selected._id!}
            onSuccess={() => {
              queryClient.invalidateQueries({
                predicate: ({ queryKey }) => {
                  return queryKey[0] === 'jurisdictions';
                },
              });
              setIsEditOpen(false);
            }}
          />
        )}

        {selected && isDeleteOpen && (
          <Box>
            <Text>Are you sure you want to delete this jurisdiction?</Text>
            <MainFooter>
              <ButtonComponent variant={'secondary'} onClick={() => deleteMutation.mutate(selected.id || selected._id!)}>
                Cancel
              </ButtonComponent>
              <ButtonComponent
                isLoading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(selected.id || selected._id!)}
              >
                Yes, Delete
              </ButtonComponent>
            </MainFooter>
          </Box>
        )}
      </DialogComponent>

      {/* Bulk Update Confirmation Dialog */}
      {showBulkConfirm && (
        <ConfirmationDialog
          onConfirm={confirmBulkUpdate}
          onReject={() => setShowBulkConfirm(false)}
          onHide={() => setShowBulkConfirm(false)}
          title={`${bulkAction === 'verify' ? 'Verify' : 'Unverify'} Jurisdictions`}
          confirmText={bulkAction === 'verify' ? 'Verify' : 'Unverify'}
          rejectText="Cancel"
          isLoading={bulkUpdateMutation.isPending}
        >
          {`Are you sure you want to ${bulkAction === 'verify' ? 'verify' : 'unverify'} ${
            selectedJurisdictions.length
          } selected jurisdictions?`}
        </ConfirmationDialog>
      )}
    </div>
  );
};
