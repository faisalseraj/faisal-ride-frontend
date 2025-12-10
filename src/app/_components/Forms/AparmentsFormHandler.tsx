'use client';

import { Badge, Box, Flex, HStack, IconButton, Stack, Text, VStack, Wrap } from '@chakra-ui/react';
import { Edit, Trash2 } from 'lucide-react';
import React, { Fragment, useMemo, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import ButtonComponent from '@/components/Buttons/Button';
import { CustomAlert } from '@/components/ui/CustomAlert';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks/useSelf';

interface FormData {
  formData: {
    [key: string]: any;
  };
  setFormData: any;
  errorField?: string;
  setErrorField?: any;
}

export const Apartments = ({ apartment, apartmentIndex, control, remove, watch, noLicenses = true }: any) => {
  const [expand, setExpand] = useState(false);
  const licensePlateFieldArray = useFieldArray({
    control,
    name: `apartments.${apartmentIndex}.licensePlates`,
  });

  const form = useFormContext();
  const error = form?.formState?.errors?.apartments?.message;
  const licensePlateLimitPerRenter = watch('licensePlateLimitPerRenter');
  const allowedToAddNew = licensePlateFieldArray.fields.length <= Number(licensePlateLimitPerRenter);
  return (
    <Box p={4} borderWidth={1} borderRadius="md">
      <HStack alignItems={'center'} justifyContent={'space-between'}>
        <Text fontWeight="bold" fontSize={'lg'}>
          Apartment Details
        </Text>
        <ButtonComponent size="sm" colorScheme="red" onClick={() => remove(apartmentIndex)}>
          <Trash2 />
          Remove Apartment
        </ButtonComponent>
      </HStack>
      <InputComponentControlled
        label="Apartment Number"
        key={`apartments.${apartmentIndex}.apartmentNumber`}
        name={`apartments.${apartmentIndex}.apartmentNumber`}
        size="sm"
        type="text"
        placeholder="Apartment Number"
      />

      {error && <CustomAlert {...{ mt: 4 }} status="error" title={error as string} description="" />}
      {noLicenses ? null : (
        <Fragment>
          <ButtonComponent my={4} alignSelf={'flex-end'} size={'sm'} bg={'green.600'} onClick={() => setExpand(!expand)}>
            {expand ? 'Collapse Licenses' : 'Expand Licenses'}
          </ButtonComponent>
          <Box display={expand ? 'block' : 'none'} p={4} mt={4} borderWidth={1} borderRadius="md">
            {licensePlateFieldArray.fields.map((plate: any, plateIndex: any) => (
              <Fragment>
                <HStack mt={4} alignItems={'center'} justifyContent={'space-between'}>
                  <Text fontWeight="bold" fontSize={'lg'}>
                    License Plate #{plateIndex + 1}
                  </Text>
                  <ButtonComponent size="sm" colorScheme="red" onClick={() => licensePlateFieldArray.remove(plateIndex)}>
                    <Trash2 />
                    Remove
                  </ButtonComponent>
                </HStack>
                <Flex key={plate.id} gap={2} align="flex-end">
                  <InputComponentControlled
                    label="Plate"
                    name={`apartments.${apartmentIndex}.licensePlates.${plateIndex}.plate`}
                    size="sm"
                    type="text"
                    placeholder="Plate Number"
                  />

                  <InputComponentControlled
                    label="State Short"
                    name={`apartments.${apartmentIndex}.licensePlates.${plateIndex}.stateShort`}
                    size="sm"
                    type="text"
                    placeholder="State Short"
                  />
                </Flex>
              </Fragment>
            ))}
            {/* {allowedToAddNew && ( */}
            <VStack alignItems={'flex-end'}>
              <ButtonComponent
                mt={3}
                size="sm"
                variant="secondary"
                bg="blue.600"
                onClick={() =>
                  licensePlateFieldArray.append({
                    plate: '',
                    stateShort: '',
                  })
                }
              >
                Add another License Plate
              </ButtonComponent>
            </VStack>
            {/* )} */}
          </Box>
        </Fragment>
      )}
    </Box>
  );
};

export const SingleApartment = () => {
  const { self } = useSelf();

  const [expand, setExpand] = useState(true);
  const { control, watch, setValue } = useFormContext();
  const licensePlateFieldArray = useFieldArray({
    control,
    name: `licensePlates`,
  });
  const licensePlateLimitPerRenter = watch('licensePlateLimitPerRenter');
  const allowedToAddNew = licensePlateFieldArray.fields.length <= Number(licensePlateLimitPerRenter);
  return (
    <Box p={4} borderWidth={1} borderRadius="md">
      {self?.userType === 'admin' && (
        <Fragment>
          <HStack alignItems={'center'} justifyContent={'space-between'}>
            <Text fontWeight="bold" fontSize={'lg'}>
              Apartment Details
            </Text>
            {/* <ButtonComponent size="sm" colorScheme="red">
              <Trash2 />
              Remove Apartment
            </ButtonComponent> */}
          </HStack>

          <InputComponentControlled
            label="Apartment Number"
            name={`apartmentNumber`}
            size="sm"
            type="text"
            placeholder="Apartment Number"
          />
        </Fragment>
      )}

      {/* <ButtonComponent my={4} alignSelf={'flex-end'} size={'sm'} bg={'green.600'} onClick={() => setExpand(!expand)}>
        {expand ? 'Collapse Licenses' : 'Expand Licenses'}
      </ButtonComponent> */}
      {/* <Box display={expand ? 'block' : 'none'} p={4} mt={4} borderWidth={1} borderRadius="md"> */}
      <InputComponentControlled
        label="Maximum number of occupants allowed"
        name={`maxOccupantsAllowed`}
        size="sm"
        type="number"
        min={1}
        placeholder="Maximum number of occupants allowed"
      />
      <InputComponentControlled
        label="Maximum number of renters allowed"
        name={`maxRentersAllowed`}
        size="sm"
        type="number"
        min={1}
        placeholder="Maximum number of renters allowed"
      />

      {/* {licensePlateFieldArray.fields.map((plate: any, plateIndex: any) => (
          <Fragment>
            <HStack mt={4} alignItems={'center'} justifyContent={'space-between'}>
              <Text fontWeight="bold" fontSize={'lg'}>
                License Plate #{plateIndex + 1}
              </Text>
              <ButtonComponent size="sm" colorScheme="red" onClick={() => licensePlateFieldArray.remove(plateIndex)}>
                <Trash2 />
                Remove
              </ButtonComponent>
            </HStack>
            <Flex key={plate.id} gap={2} align="flex-end">
              <Box w="50%">
                <States
                  label="State"
                  defaultValue={{ value: plate.stateShort, label: plate.stateShort }}
                  onChange={(event: any) => {
                    setValue(`licensePlates.${plateIndex}.stateShort`, event.value);
                  }}
                />
              </Box>

              <InputComponentControlled
                label="Plate"
                name={`licensePlates.${plateIndex}.plate`}
                size="xs"
                type="text"
                placeholder="Plate Number"
              />
  
            </Flex>
          </Fragment>
        ))} */}
      {/* {allowedToAddNew && (
          <VStack alignItems={'flex-end'}>
            <ButtonComponent
              mt={3}
              size="sm"
              bg="blue.600"
              onClick={() =>
                licensePlateFieldArray.append({
                  plate: '',
                  stateShort: '',
                })
              }
            >
              Add another License Plate
            </ButtonComponent>
          </VStack>
        )} */}
      {/* </Box> */}
    </Box>
  );
};
export const ApartmentDetailsForm = React.memo(function ApartmentDetailsForm({ showApartments }: any) {
  const { self } = useSelf();
  const { control, watch, formState, trigger } = useFormContext();
  const [editableIndex, setEditableIndex] = useState(0);
  const apartmentFields = watch('apartments');

  // Theme colors
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const iconColor = useColorModeValue('gray', 'gray.400');
  const {
    // fields: apartmentFieldsData,
    append,

    remove,
  } = useFieldArray({
    control,
    name: 'apartments',
  });

  const { licensePlateLimitPerRenter, maxApartments = 1 } = watch();

  // useEffect(() => {
  //   if (apartmentFields.length > maxApartments) {
  //     for (let i = apartmentFields.length; i > maxApartments; i--) {
  //       remove(i - 1);
  //     }
  //   }
  // }, [maxApartments, apartmentFields]);
  const licenses = useMemo(() => {
    return new Array(Number(licensePlateLimitPerRenter) || 0).fill(null).map(() => ({ plate: '', stateShort: '' }));
  }, [licensePlateLimitPerRenter]);
  // const lastIndex = apartmentFields?.length === 0 ? 0 : apartmentFields?.length - 1;

  return (
    <Stack width={'100%'}>
      <Fragment>
        <InputComponentControlled
          label="Max Apartments"
          name="maxApartments"
          size="sm"
          {...((apartmentFields?.[0] as any)?._id ? { forceMin: apartmentFields.length } : {})}
          type="number"
          placeholder="Maximum number of apartments allowed in this complex"
        />
        <InputComponentControlled
          label="License Plate Limit Per Renter"
          name="licensePlateLimitPerRenter"
          size="sm"
          type="number"
          placeholder="Enter license plate limit"
        />

        <InputComponentControlled
          label="Renewal Contract Time (in hours)"
          name="renewalContractTime"
          size="sm"
          type="text"
          placeholder="Renewal Contract Time in hours"
        />
        <Fragment>
          <Text fontWeight={'bold'}>Apartments:</Text>
          <Wrap>
            {apartmentFields.map((apartment: any, apartmentIndex: number) =>
              apartment.apartmentNumber ? (
                <Badge
                  key={`${apartment.apartmentNumber}  + ${apartmentIndex}`}
                  variant="outline"
                  outlineColor={'gray.300'}
                  bg={'yellow.100'}
                  p={2}
                  px={4}
                  rounded="full"
                  fontSize="md"
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Text color={textColor}>{`${apartment.apartmentNumber}`}</Text>
                  <IconButton
                    aria-label="Delete plate"
                    size="sm"
                    _hover={{ scale: 1.5 }}
                    // variant="ghost"
                    colorScheme="red"
                    onClick={() => {
                      setEditableIndex(apartmentIndex);
                    }}
                  >
                    {<Edit color={iconColor} />}
                  </IconButton>
                  <IconButton
                    aria-label="Delete plate"
                    size="sm"
                    _hover={{ scale: 1.5 }}
                    // variant="ghost"
                    colorScheme="red"
                    onClick={() => {
                      remove(apartmentIndex);
                    }}
                  >
                    {<Trash2 color="red" />}
                  </IconButton>
                </Badge>
              ) : null
            )}
          </Wrap>

          {/* {apartmentFields.map((apartment, apartmentIndex) => ( */}

          {/* ))} */}

          {maxApartments && maxApartments >= apartmentFields.length && editableIndex < maxApartments ? (
            <Fragment>
              <Apartments
                // key={`${apartment.id}-${apartmentIndex}`}
                {...{
                  apartment: apartmentFields[editableIndex],
                  apartmentIndex: editableIndex,
                  control,
                  remove,
                  watch,
                  maxApartments,
                }}
              />
              <ButtonComponent
                bg="blue.600"
                size={'sm'}
                variant="secondary"
                type="button"
                disabled={!(apartmentFields[editableIndex] as any)?.apartmentNumber}
                onClick={() => {
                  setEditableIndex(editableIndex + 1);

                  if (apartmentFields.length < maxApartments) {
                    append({
                      apartmentNumber: '',
                      licensePlates: licenses,
                    });
                  } else {
                    trigger();
                  }
                }}
              >
                Submit this apartment
              </ButtonComponent>
            </Fragment>
          ) : null}
        </Fragment>
      </Fragment>

      {/* )} */}
    </Stack>
  );
});

export const ApartmentLicensesView = ({
  licenses,
}: // setFormData,
// apartmentComplexId,
// colorPalette = 'gray',
{
  licenses: any[];
  // setFormData?: (data: any) => void;
  // colorPalette?: string;
  // apartmentComplexId?: string;
}) => {
  // Theme colors
  const textColor = useColorModeValue('gray.700', 'gray.300');
  
  // const [activeId, setActiveId] = useState<string | undefined>(undefined);
  // const [isLoading, setIsLoading] = useState(false);
  // const queryClient = useQueryClient();
  // const handleDelete = async () => {
  //   if (apartmentComplexId) {
  //     setIsLoading(true);
  //     try {
  //       await deleteLicenseFromApartmentComplex({ apartmentComplexId, licensePlate: activeId });
  //       toaster.create({
  //         title: 'Success',
  //         description: 'License plate deleted successfully',
  //         type: 'success',
  //         duration: 10000,
  //       });
  //       queryClient.invalidateQueries({
  //         predicate: ({ queryKey }) => {
  //           return queryKey[1] === 'users';
  //         },
  //       });
  //     } finally {
  //       setActiveId(undefined);
  //       setIsLoading(false);
  //     }
  //   }
  // };

  return (
    <Wrap my={4}>
      {licenses?.map((plate, index) =>
        plate.plate ? (
          <Badge
            key={index}
            variant="outline"
            outlineColor={'gray.300'}
            // colorScheme={colorPalette}
            p={2}
            px={4}
            rounded="full"
            fontSize="md"
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Text color={textColor}>{`${plate.stateShort} ${plate.plate}`}</Text>
            <IconButton
              aria-label="Delete plate"
              size="sm"
              _hover={{ scale: 1.5 }}
              // variant="ghost"
              colorScheme="red"
            >
              {<Trash2 color="red" />}
            </IconButton>
          </Badge>
        ) : null
      )}
    </Wrap>
  );
};
