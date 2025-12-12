'use client';

// Import hooks directly (can't be dynamically imported)
import { AddUpdateLicense, useAddUpdateDeleteLicenseRenter } from '../Shared/AddUpdateDeleteLicense';
import { Badge, Box, Flex, HStack, IconButton, Text, Wrap } from '@chakra-ui/react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import React, { Fragment, useState } from 'react';

import { deleteLicenseFromApartmentComplex } from '@/app/_services/apartmentComplex.service';
import dynamic from 'next/dynamic';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for better performance
const AddUpdateLicenseComponent = dynamic(() => import('../Shared/AddUpdateDeleteLicense').then(mod => ({ default: mod.AddUpdateLicense })), {
  loading: () => (
    <Box h="200px" w="400px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const ConfirmationDialog = dynamic(() => import('../Shared/Confirmation').then(mod => ({ default: mod.ConfirmationDialog })), {
  loading: () => (
    <Box h="200px" w="400px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const InputComponent = dynamic(() => import('@/components/Inputs/CustomInputField'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const LicenseCsvEditor = dynamic(() => import('./LicenseCSVEditor'), {
  loading: () => (
    <Box h="100px" w="400px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const States = dynamic(() => import('../Shared/States').then(mod => ({ default: mod.States })), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const Tooltip = dynamic(() => import('@/components/ui/tooltip').then(mod => ({ default: mod.Tooltip })), {
  loading: () => (
    <Box h="20px" w="100px" bg="gray.50" borderRadius="md" />
  ),
  ssr: false
});

interface FormData {
  formData: {
    [key: string]: any;
  };
  setFormData: any;
  errorField?: string;
  setErrorField?: any;
  halfWidth?: boolean;
}
export const LicenseFormHandler = React.memo(function LicenseFormHandler(props: FormData) {
  const { formData, setFormData, errorField, setErrorField, halfWidth } = props;
  const [state, setState] = useState({ value: '', label: '' });
  const [numberPlate, setNumberPlate] = useState('');

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');
  const plateTextColor = useColorModeValue('gray.700', 'gray.300');
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files) {
      const reader = new FileReader();
      reader.onloadend = async (event) => {
        const csvData = event.target?.result as string;
        const rows = csvData.split('\n');
        const plates: string[] = rows.map((row) => row.trim().split(',')[0]);

        setFormData((prev: any) => ({
          ...prev,
          licensePlates: prev.licensePlates ? [...prev.licensePlates, ...plates] : plates,
        }));
      };
      await reader.readAsText(files[0]);
    }
  };
  const pushToForm = () => {
    if (numberPlate && state) {
      const newLicense = { plate: numberPlate, stateShort: state.value };
      setFormData((prev: any) => ({
        ...prev,
        licensePlates: prev.licensePlates ? [...prev.licensePlates, newLicense] : [newLicense],
      }));
      setNumberPlate('');
    }
  };

  const pushCSVFileToForm = (data: any) => {
    setFormData((prev: any) => ({
      ...prev,
      licensePlates: prev.licensePlates ? [...prev.licensePlates, ...data] : data,
    }));
  };
  return (
    <Flex
      flexDir={{ md: 'row', base: 'column' }}
      justify={{ md: 'space-between', base: 'center' }}
      align={{ md: 'center', base: 'flex-start' }}
      mt={4}
      p={4}
      w={'100%'}
      bg={containerBg} rounded="lg" my={3}
    >
      <Flex
        flexDir={'column'}
        borderTop={`2px solid ${borderColor}`}
        borderRadius={8}
        p={2}
        mb={6}
        flexGrow={1}
        alignItems={'space-between'}
        overflow={'auto'}
        // maxW={{ md: halfWidth ? '50%' : '100%', base: '100%' }}
      >
        <Box>
          <Text fontSize="xl" fontWeight="bold" mb={2}>
            License Plate Number
          </Text>
          <Text fontSize="sm" color={subtitleColor} mb={2}>
            Enter a License plate number and then hit enter or click the button to add more number
          </Text>
          <LicensesView licenses={formData.licensePlates} setFormData={setFormData} />
          <States onChange={setState} />
          <InputComponent
            key={`licenses-${numberPlate}`}
            size="sm"
            autoFocus
            
            label="License Plate Number"
            type="text"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                pushToForm();
              }
            }}
            placeholder="Enter the license number plate number"
            required
            value={numberPlate}
            onChange={(e) => {
              if (e?.target?.value !== undefined) {
                setNumberPlate(e.target.value);
              }
            }}
          />

          <ButtonComponent variant="secondary" bg={'blue.500'} mt={4} onClick={pushToForm} disabled={!numberPlate}>
            Add More
          </ButtonComponent>

          <Box my={8} position={'relative'} borderTop={'1px dotted black'}>
            <Text
              position={'absolute'}
              top={-3}
              bg="gray.100"
              px={1}
              left={'50%'}
              transform={'translateX(-50%)'}
              fontSize="xl"
              textAlign={'center'}
              color={subtitleColor}
              mb={2}
            >
              OR
            </Text>
          </Box>
          <Text fontSize="sm" color={titleColor} mb={2}>
            Add multiple plates by uploading a CSV file each plate in a new line
          </Text>
          <LicenseCsvEditor onChange={pushCSVFileToForm} />
          {/* <MultipleCSVUpload handleFileChange={handleFileChange} /> */}
        </Box>
      </Flex>
    </Flex>
  );
});

export const LicensesView = ({
  licenses,
  setFormData,
  apartmentComplexId,
  colorPalette = 'gray',
}: {
  licenses: any[];
  setFormData?: (data: any) => void;
  colorPalette?: string;
  apartmentComplexId?: string;
}) => {
  // Theme colors
  const plateTextColor = useColorModeValue('gray.700', 'gray.300');
  
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const handleDelete = async () => {
    if (apartmentComplexId) {
      setIsLoading(true);
      try {
        await deleteLicenseFromApartmentComplex({ apartmentComplexId, licensePlate: activeId });
        toaster.create({
          title: 'Success',
          description: 'License plate deleted successfully',
          type: 'success',
          duration: 10000,
        });
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => {
            return queryKey[1] === 'users';
          },
        });
      } finally {
        setActiveId(undefined);
        setIsLoading(false);
      }
    }
  };

  return (
    <Wrap my={4}>
      {activeId && (
        <ConfirmationDialog
          confirmText="Yes, Delete"
          rejectText="Cancel"
          isLoading={isLoading}
          onHide={() => setActiveId(undefined)}
          onConfirm={() => handleDelete()}
          onReject={() => setActiveId(undefined)}
          title="Confirm License Plate Deletion"
        >
          Are you sure you want to permanently delete this license plate?
          <br />
          <br />
          Please note:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>
              This action is <strong>irreversible</strong>
            </li>
            <li>All data linked to this license plate will be removed</li>
            <li>You will need to re-add the plate manually if needed later</li>
          </ul>
          <br />
          Double-check that this is the correct license plate before proceeding.
        </ConfirmationDialog>
      )}

      {licenses?.map((plate, index) =>
        plate.plate ? (
          <Badge
            key={index}
            variant="outline"
            outlineColor={'gray.300'}
            // colorScheme={colorPalette}
            p={{ md: 2, base: 1 }}
            px={{ md: 4, base: 2 }}
            rounded="full"
            fontSize="md"
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Text fontSize={{ md: 'md', base: 'sm' }} color={plateTextColor}>{`${plate.stateShort} ${plate.plate}`}</Text>
            <IconButton
              aria-label="Delete plate"
              size="sm"
              _hover={{ scale: 1.5 }}
              // variant="ghost"
              colorScheme="red"
              onClick={() => {
                if (setFormData) {
                  setFormData((prev: any) => ({
                    ...prev,
                    licensePlates: prev?.licensePlates?.filter((p: any) => p.plate !== plate.plate) || [],
                  }));
                } else {
                  setActiveId(plate._id);
                }
              }}
            >
              {<Trash2 color="red" />}
            </IconButton>
          </Badge>
        ) : null
      )}
    </Wrap>
  );
};

export const ApartmentLicensesView = ({
  licenses,
  apartmentId,
  apartmentComplex,
  renterId,
  mainData,
  disabled,
  limit,
  renterAvailableLicenses,
}: {
  licenses: any[];
  renterId?: string;
  apartmentId?: any;
  apartmentComplex?: any;
  mainData?: any;
  disabled?: boolean;
  limit: number;
  renterAvailableLicenses?: any;
}) => {
  // Theme colors
  const plateTextColor = useColorModeValue('gray.700', 'gray.300');
  
  const { self } = useSelf();
  const { isPending, addUpdateAndDeleteLicense } = useAddUpdateDeleteLicenseRenter({ renterId, mainData });
  const [license, setLicense] = useState<any>({});

  return (
    <Fragment>
      {(license?.status === 'updated' || license?.status === 'new') && (
        <AddUpdateLicense
          license={license}
          renterId={renterId!}
          status={license?.status}
          mainData={mainData}
          renterAvailableLicenses={renterAvailableLicenses?.filter(
            (plate: any) => plate?.apartmentComplex?.toString() === apartmentComplex?.toString()
          )}
          apartmentComplex={apartmentComplex}
          apartmentId={apartmentId}
          afterSubmit={() => {
            setLicense({} as any);
          }}
        />
      )}

      {license?._id && license?.status === 'deleted' && (
        <ConfirmationDialog
          confirmText="Yes, Delete License"
          rejectText="Cancel"
          isLoading={isPending}
          onHide={() => setLicense({} as any)}
          onConfirm={async () => {
            await addUpdateAndDeleteLicense({
              apartmentComplex,
              apartmentId,
              ...license,
              status: 'deleted',
            });
            setLicense({} as any);
          }}
          onReject={() => setLicense({} as any)}
          title="Permanently Delete License"
        >
          Are you sure you want to permanently delete this license?
          <br />
          <br />
          Please note:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>This action is irreversible</li>
            <li>All data associated with this license will be permanently removed</li>
            <li>The license cannot be recovered once deleted</li>
          </ul>
          <br />
          Make sure you’ve reviewed this license before proceeding.
        </ConfirmationDialog>
      )}

      <Wrap my={4}>
        {licenses?.map((plate, index) =>
          plate.plate ? (
            <Wrap my={3} key={plate?._id}>
              <Box position={'relative'}>
                <Badge
                  key={index}
                  variant="outline"
                  outlineColor={'gray.300'}
                  p={3}
                  rounded="full"
                  fontSize="sm"
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Text color={plateTextColor}>{`${plate.stateShort} ${plate.plate}`}</Text>
                </Badge>
                {apartmentComplex && apartmentId && renterId ? (
                  <HStack position={'absolute'} top={'-32px'} right={'0'}>
                    {self?.userType === 'renter' ? (
                      <IconButton
                        p={'2px'}
                        disabled={disabled}
                        fontSize={'12px'}
                        onClick={() => {
                          setLicense({ ...plate, status: 'updated' });
                        }}
                      >
                        <Edit color="green" />
                      </IconButton>
                    ) : null}
                    <IconButton
                      p={'2px'}
                      fontSize={'12px'}
                      onClick={() => {
                        setLicense({ ...plate, status: 'deleted' });
                      }}
                    >
                      <Trash2 color="red" />
                    </IconButton>
                  </HStack>
                ) : null}
              </Box>
            </Wrap>
          ) : null
        )}
        {limit > licenses?.length && apartmentComplex && apartmentId && renterId ? (
          <Tooltip content={disabled ? 'License can only be added to verified Renters' : 'Add New License'}>
            <HStack>
              <ButtonComponent
                bg={'gray.600'}
                onClick={() => {
                  setLicense({ status: 'new' });
                }}
                disabled={disabled}
              >
                <>
                  Add New
                  <Plus />
                </>
              </ButtonComponent>
            </HStack>
          </Tooltip>
        ) : null}
      </Wrap>

      {/* <CustomTable
        fields={licensesTable}
        headerAction={() => {
          limit > licenses?.length && apartmentComplex && apartmentId && renterId ? (
            <Tooltip content={disabled ? 'License can only be added to verified Renters' : 'Add New License'}>
              <HStack>
                <ButtonComponent
                  bg={'gray.600'}
                  onClick={() => {
                    setLicense({ status: 'new' });
                  }}
                  disabled={disabled}
                >
                  <>
                    Add New
                    <Plus />
                  </>
                </ButtonComponent>
              </HStack>
            </Tooltip>
          ) : null;
        }}
        items={licenses ?? []}
        action={(data: any) => {
          return apartmentComplex && apartmentId && renterId ? (
            <HStack position={'absolute'} top={'-32px'} right={'0'}>
              <IconButton
                p={'2px'}
                disabled={disabled}
                fontSize={'12px'}
                onClick={() => {
                  setLicense({ ...data, status: 'updated' });
                }}
              >
                <Edit color="green" />
              </IconButton>
              <IconButton
                p={'2px'}
                fontSize={'12px'}
                onClick={() => {
                  setLicense({ ...data, status: 'deleted' });
                }}
              >
                <Trash2 color="red" />
              </IconButton>
            </HStack>
          ) : null;
        }}
      /> */}
    </Fragment>
  );
};
