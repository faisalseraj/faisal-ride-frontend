'use client';

import { Alert, AlertIndicator, Box, Flex, HStack, Icon, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import { FormProvider, useForm } from 'react-hook-form';
import { Radio, RadioGroup } from '@/components/ui/radio';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { IUserType } from '@/app/_types';
import InputComponent from '@/components/Inputs/CustomInputField';
import { PasskeyInput } from '../PasskeyInput';
import { Search } from 'lucide-react';
import { UserAdditionForm } from '../Forms/UserAddition';
import { checkPasskeyRequirement } from '@/app/_services/passkey.service';
import { newUserSchema } from './AddNewUserUnApproved';
import { oneTimeLink } from '@/app/_services/tow-requests.service';
import { pick } from 'lodash';
import { searchUsers } from '@/app/_services/users.service';
import { searchUsersTable } from '../constants/TableFields';
import { toaster } from '@/components/ui/toaster';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useSelf } from '@/app/_hooks/useSelf';
import { yupResolver } from '@hookform/resolvers/yup';

export const SearchExistingUsers = ({
  onClose,
  onLimitReached,
  onSubscriptionRequired,
}: {
  onClose: () => void;
  onLimitReached?: () => void;
  onSubscriptionRequired?: () => void;
}) => {
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [creatingOwner, setCreatingOwner] = useState(false);
  const [creatingEmployee, setCreatingEmployee] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [userTypeFilter, setUserTypeFilter] = useState<
    | 'all'
    | 'tow-requester'
    | 'parking-spaces-provider-owner'
    | 'parking-spaces-provider-manager'
    | 'parking-spaces-provider-employee'
  >('tow-requester');
  const [isOtherUser, setIsOtherUser] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [passkey, setPasskey] = useState('');
  const [requiresPasskey, setRequiresPasskey] = useState<boolean | undefined>(undefined);
  const { self } = useSelf();

  // Constants for dummy values
  const DUMMY_PHONE_PREFIX = '+1000000'; // Dummy phone numbers start with this prefix
  const isDummyPhone = (phone?: string) => phone?.startsWith(DUMMY_PHONE_PREFIX) ?? false;
  const getDummyEmail = (phoneNumber: string) => `dummyemail${phoneNumber.replace(/\D/g, '')}@gmail.com`;

  // Phone number validation regex for Pakistan and US
  // Pakistan: +92XXXXXXXXXX or 92XXXXXXXXXX or 03XXXXXXXXX (10-12 digits)
  // US: +1XXXXXXXXXX or 1XXXXXXXXXX (10-11 digits with country code)
  const PAKISTAN_PHONE_REGEX = /^(\+92|92|0)?3[0-9]{9}$/;
  const US_PHONE_REGEX = /^(\+1|1)?[2-9][0-9]{9}$/;

  // Validate phone number - returns true if valid or empty, false if invalid
  const isValidPhoneNumber = (phone?: string): boolean => {
    if (!phone || phone.length === 0) return true; // Optional - empty is valid
    // Clean the phone number (remove spaces, dashes, parentheses)
    const cleanedPhone = phone.replace(/[\s\-\(\)]/g, '');
    // Check if it matches Pakistan or US format
    return PAKISTAN_PHONE_REGEX.test(cleanedPhone) || US_PHONE_REGEX.test(cleanedPhone);
  };

  // Check if phone is invalid (has content but doesn't match regex)
  const isInvalidPhoneNumber = (phone?: string): boolean => {
    if (!phone || phone.length === 0) return false; // Empty is not invalid
    return !isValidPhoneNumber(phone);
  };

  // Helper to check if email is a dummy email
  const isDummyEmail = (email?: string) => email?.startsWith('dummyemail') ?? false;
  const [searchQuery, setSearchQuery] = useState(''); // Actual query used for API call
  const previousSearchRef = useRef<string>('');

  // Mobile responsiveness

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['search users', searchQuery, userTypeFilter],
    queryFn: () => searchUsers(searchQuery, userTypeFilter),
  });

  const handleSearch = () => {
    setSearchQuery(search.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Clear selected user when search query changes
  useEffect(() => {
    // Only clear if searchQuery has actually changed (not on initial mount or when search is cleared)
    if (previousSearchRef.current !== '' && searchQuery !== previousSearchRef.current) {
      if (selectedCompany || creatingOwner || creatingEmployee) {
        setSelectedCompany(null);
        setCreatingOwner(false);
        setCreatingEmployee(false);
        setIsValid(false);
        setIsOtherUser(false);
        setIsAgreed(false);
        setPasskey('');
        setRequiresPasskey(undefined);
      }
    }
    previousSearchRef.current = searchQuery;
  }, [searchQuery, selectedCompany, creatingOwner, creatingEmployee]);

  const form = useForm({
    resolver: yupResolver(newUserSchema),
    defaultValues: {
      userType: 'parking-spaces-provider-owner',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
    },
  });

  // Check if PSP requires passkey
  const checkPasskeyRequirementForPSP = async (pspId: string) => {
    try {
      const towcompanyid = self?.userType === 'tow-company-owner' ? self?.id : self?.towCompanyId;
      const result = await checkPasskeyRequirement(pspId, towcompanyid!);
      return result.requiresPasskey;
    } catch (error) {
      console.error('Error checking passkey requirement:', error);
      return false;
    }
  };

  // Helper function to prepare contact info with dummy values
  const prepareContactInfo = (email?: string, phoneNumber?: string) => {
    // Require at least one contact method
    if (!email && !phoneNumber) {
      throw Error('Either email or phone number is required');
    }

    // Check if phone is a dummy phone (backend generates unique ones, but old users might have them)
    const isPhoneDummy = isDummyPhone(phoneNumber);

    // If only email, let backend generate dummy phone
    if (email && !phoneNumber) {
      return {
        email,
        phoneNumber: undefined, // Backend will generate unique dummy phone
        isDummyPhone: true,
      };
    }

    // If only phone, use dummy email
    if (phoneNumber && !email) {
      return {
        email: getDummyEmail(phoneNumber),
        phoneNumber,
        isDummyEmail: true,
        isDummyPhone: false,
      };
    }

    // Both provided
    return {
      email: email!,
      phoneNumber: phoneNumber!,
      isDummyPhone: isPhoneDummy,
      isDummyEmail: email?.startsWith('dummyemail') ?? false,
    };
  };

  const { mutateAsync: onOneTimeLinkFunc, isPending: isPendingEmail } = useMutation({
    mutationFn: async ({ email, phoneNumber, otherInfo, passkey }: any) => {
      const contactInfo = prepareContactInfo(email, phoneNumber);
      if (!contactInfo.email || contactInfo.email?.startsWith('dummyemail')) {
        toaster.create({
          title: 'Error',
          description: 'Email is required to send invitation',
          type: 'error',
          duration: 10000,
        });
        return;
      }
      // Ensure otherInfo contains both email and phone number
      const validatedOtherInfo = {
        ...otherInfo,
        email: contactInfo.email,
        phoneNumber: contactInfo.phoneNumber,
      };

      return await oneTimeLink({
        email: contactInfo.email,
        phoneNumber: contactInfo.phoneNumber!,
        otherInfo: validatedOtherInfo,
        passkey,
        contactMethod: 'email',
      });
    },
    onSuccess: (d: any) => {
      toaster.create({
        title: 'Success',
        description: d.message,
        type: 'success',
        duration: 10000,
      });
      onClose();
    },
    onError: (error: any) => {
      // Check for specific error codes from backend
      const errorCode = error?.error || error?.response?.data?.error;
      const errorMessage = error?.message || error?.response?.data?.message || error?.error;

      if (errorCode === 'NO_SUBSCRIPTION' && onSubscriptionRequired) {
        onSubscriptionRequired();
        return;
      }

      if (errorCode === 'LIMIT_REACHED' && onLimitReached) {
        onLimitReached();
        return;
      }

      // For other errors, show toast
      toaster.create({
        title: 'Error',
        description: errorMessage,
        type: 'error',
        duration: 10000,
      });
    },
  });

  const { mutateAsync: onOneTimeLinkFuncPhone, isPending: isPendingPhone } = useMutation({
    mutationFn: async ({ email, phoneNumber, otherInfo, passkey }: any) => {
      const contactInfo = prepareContactInfo(email, phoneNumber);
      if (!contactInfo.phoneNumber || isDummyPhone(contactInfo.phoneNumber)) {
        toaster.create({
          title: 'Error',
          description: 'Phone number is required to send invitation',
          type: 'error',
          duration: 10000,
        });
        return;
      }

      // Validate phone number format (Pakistan or US)
      if (!isValidPhoneNumber(contactInfo.phoneNumber)) {
        toaster.create({
          title: 'Invalid Phone Number',
          description: 'Please enter a valid Pakistan (+92/03XX) or US (+1) phone number',
          type: 'error',
          duration: 10000,
        });
        return;
      }

      // Ensure otherInfo contains both email and phone number
      const validatedOtherInfo = {
        ...otherInfo,
        email: contactInfo.email,
        phoneNumber: contactInfo.phoneNumber,
      };

      return await oneTimeLink({
        email: contactInfo.email,
        phoneNumber: contactInfo.phoneNumber,
        otherInfo: validatedOtherInfo,
        passkey,
        contactMethod: 'phone',
      });
    },
    onSuccess: (d: any) => {
      toaster.create({
        title: 'Success',
        description: d.message,
        type: 'success',
        duration: 10000,
      });
      onClose();
    },
    onError: (error: any) => {
      // Check for specific error codes from backend
      const errorCode = error?.error || error?.response?.data?.error;
      const errorMessage = error?.message || error?.response?.data?.message || error?.error;

      if (errorCode === 'NO_SUBSCRIPTION' && onSubscriptionRequired) {
        onSubscriptionRequired();
        return;
      }

      if (errorCode === 'LIMIT_REACHED' && onLimitReached) {
        onLimitReached();
        return;
      }

      // For other errors, show toast
      toaster.create({
        title: 'Error',
        description: errorMessage,
        type: 'error',
        duration: 10000,
      });
    },
  });

  // Helper to detect if search is email or phone
  const detectContactType = (searchValue: string): 'email' | 'phone' | 'unknown' => {
    if (!searchValue) return 'unknown';
    // Check if it looks like an email
    if (/\S+@\S+\.\S+/.test(searchValue)) {
      return 'email';
    }
    // Check if it looks like a phone number (contains digits)
    if (/\d/.test(searchValue)) {
      return 'phone';
    }
    return 'unknown';
  };

  const handleCreateOwner = () => {
    // Clear selected user when creating new
    setSelectedCompany(null);
    setIsOtherUser(false);
    setIsAgreed(false);
    setPasskey('');
    setRequiresPasskey(undefined);

    setCreatingOwner(true);
    setCreatingEmployee(false);
    const contactType = detectContactType(search);
    form.reset({
      ...form.getValues(),
      userType: 'parking-spaces-provider-owner',
      email: contactType === 'email' ? search : '',
      phoneNumber: contactType === 'phone' ? search : '',
    });
  };

  const handleCreateTowRequester = () => {
    // Clear selected user when creating new
    setSelectedCompany(null);
    setIsOtherUser(false);
    setIsAgreed(false);
    setPasskey('');
    setRequiresPasskey(undefined);

    setCreatingOwner(true);
    setCreatingEmployee(false);
    const contactType = detectContactType(search);
    form.reset({
      ...form.getValues(),
      userType: 'tow-requester',
      email: contactType === 'email' ? search : '',
      phoneNumber: contactType === 'phone' ? search : '',
    });
  };

  const handleCreateEmployee = () => {
    setCreatingEmployee(true);
    setCreatingOwner(false);
    const contactType = detectContactType(search);
    form.reset({
      ...form.getValues(),
      userType: 'parking-spaces-provider-employee',
      email: contactType === 'email' ? search : '',
      phoneNumber: contactType === 'phone' ? search : '',
    });
  };

  // Handle company selection and check for passkey requirement
  const handleCompanySelect = async (company: any) => {
    setSelectedCompany(company);
    setPasskey('');

    // Tow-requester users don't require passkey validation
    if (company.userType === 'tow-requester') {
      setRequiresPasskey(false);
      setIsValid(true); // No passkey validation needed, so set as valid
      return;
    }

    // Check if this is a PSP owner and if they require a passkey
    // if (company.userType === 'parking-spaces-provider-owner') {
    const pspId = company.userType === 'parking-spaces-provider-owner' ? company.id : company.pspCompanyId?.id;
    const requiresPasskey = await checkPasskeyRequirementForPSP(pspId);
    setRequiresPasskey(requiresPasskey);
    // Reset isValid when checking passkey requirement (will be set by PasskeyInput if needed)
    if (!requiresPasskey) {
      setIsValid(true);
    } else {
      setIsValid(false);
    }
    // } else {
    // setRequiresPasskey(false);
    // }
  };

  const handleSelectCompany = (company: any, isOther: boolean) => {
    handleCompanySelect(company);
    setIsOtherUser(isOther);
    setCreatingOwner(false);
    setCreatingEmployee(false);
  };

  return (
    <FormProvider {...form}>
      <VStack gap={6} align="stretch">
        {/* Search Section - hidden when user is selected or creating */}
        <Box display={selectedCompany || creatingOwner || creatingEmployee ? 'none' : 'block'}>
          <HStack justify="flex-end" mt={2} gap={2} flexWrap="wrap">
            {/* <ButtonComponent
                      bg="green.500"
                      isLoading={isPendingEmail || isPendingPhone}
                      onClick={handleCreateOwner}
                      size={{ base: 'sm', md: 'md' }}
                    >
                      Create New PSP Owner
                    </ButtonComponent> */}
            <ButtonComponent
              bg="blue.500"
              isLoading={isPendingEmail || isPendingPhone}
              onClick={handleCreateTowRequester}
              size={{ base: 'sm', md: 'md' }}
            >
              Create New Tow Requester
            </ButtonComponent>
          </HStack>
          <CustomTable
            tableId="search-users-table"
            resizable={true}
            cardLess
            header={data?.myUsers?.length ? 'Search result' : 'User not found, please create a new one. '}
            subHeader="Search by user email, phone number, name or company"
            filters={() => (
              <VStack align="stretch" gap={3}>
                <HStack alignItems="flex-end" flexDir={{ base: 'column', md: 'row' }} gap={2}>
                  <InputComponent
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Search by email, phone number, name or company"
                    width={{ base: '100%', md: '100%' }}
                  />
                  <ButtonComponent
                    bg="blue.500"
                    onClick={handleSearch}
                    isLoading={isLoading}
                    size={{ base: 'md', md: 'md' }}
                    minW={{ base: '100%', md: '120px' }}
                    leftIcon={<Icon as={Search} boxSize={4} />}
                  >
                    Search
                  </ButtonComponent>
                </HStack>

                {/* <Box borderWidth="1px" p={{ base: 3, md: 4 }} rounded="md">
                  <Text fontSize="sm" fontWeight="medium" mb={2}>
                    Filter by user type:
                  </Text>
                  <RadioGroup
                    colorPalette={'blue'}
                    onChange={(event: any) => setUserTypeFilter(event.target.value as 'all' | 'tow-requester' | 'parking-spaces-provider-owner' | 'parking-spaces-provider-manager' | 'parking-spaces-provider-employee')}
                    value={userTypeFilter}
                  >
                    <HStack gap={4}>
                      <Radio value="all">All</Radio>
                      <Radio value="tow-requester">Tow Requester</Radio>
                      <Radio value="parking-spaces-provider-owner">Parking Spaces Provider Owner</Radio>
                      <Radio value="parking-spaces-provider-manager">Parking Spaces Provider Manager</Radio>
                      <Radio value="parking-spaces-provider-employee">Parking Spaces Provider Employee</Radio>
                    </HStack>
                  </RadioGroup>
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    Note: Filter by user type will be applied to the search results
                  </Text>
                </Box> */}
              </VStack>
            )}
            fields={searchUsersTable}
            items={data?.myUsers?.length ? data.myUsers : data?.otherUsers?.length ? data.otherUsers : []}
            isLoading={isLoading}
            action={(company: any) => (
              <HStack justify="flex-end">
                <ButtonComponent
                  bg="blue.500"
                  size={{ base: 'sm', md: 'md' }}
                  onClick={() =>
                    handleSelectCompany(
                      company,
                      company.userType === 'parking-spaces-provider-owner' &&
                        !data?.myUsers?.some((u: any) => u.id === company.id)
                    )
                  }
                >
                  Select
                </ButtonComponent>
              </HStack>
            )}
          />
        </Box>

        {/* Actions Section */}
        <Box>
          {/* Select Another User Button - shown when a user is selected or creating */}
          {(selectedCompany || creatingOwner || creatingEmployee) && (
            <ButtonComponent
              mb={4}
              variant="outline"
              colorScheme="gray"
              size={{ base: 'sm', md: 'md' }}
              onClick={() => {
                setSelectedCompany(null);
                setCreatingOwner(false);
                setCreatingEmployee(false);
                setIsValid(false);
                setIsOtherUser(false);
                setIsAgreed(false);
                setPasskey('');
                setRequiresPasskey(undefined);
              }}
            >
              ← Select Another User
            </ButtonComponent>
          )}

          {/* NEW OWNER/TOW REQUESTER CREATION */}
          {creatingOwner && (
            <VStack align="stretch" gap={4}>
              <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">
                {form.watch('userType') === 'tow-requester' ? 'Create New Tow Requester' : 'Create New PSP Owner'}
              </Text>
              <UserAdditionForm
                userType={(form.watch('userType') as IUserType) || 'parking-spaces-provider-owner'}
                // showUserTypeSelector={true}
                noRoleSelect={true}
              />
              <HStack gap={2} w="100%">
                <ButtonComponent
                  flex={1}
                  bg="green.500"
                  isLoading={isPendingEmail}
                  disabled={
                    form.watch('email')?.length === 0 || form.watch('email')?.startsWith('dummyemail') || isPendingPhone
                  }
                  size={{ base: 'md', md: 'lg' }}
                  onClick={() => {
                    const formValues = form.getValues();
                    const formData = formValues as any;
                    onOneTimeLinkFunc({
                      email: formValues.email,
                      phoneNumber: formValues.phoneNumber,
                      otherInfo: {
                        ...pick(formValues, 'firstName', 'lastName', 'phoneNumber', 'userType', 'email'),
                        ...(formData.companyName ? { companyName: formData.companyName } : {}),
                        ...(formData.passkey ? { passkey: formData.passkey } : {}),
                      },
                      passkey: formData.passkey || undefined,
                    });
                  }}
                >
                  Send via Email
                </ButtonComponent>
                <ButtonComponent
                  flex={1}
                  bg="blue.500"
                  isLoading={isPendingPhone}
                  disabled={
                    form.watch('phoneNumber')?.length === 0 ||
                    isDummyPhone(form.watch('phoneNumber')) ||
                    isInvalidPhoneNumber(form.watch('phoneNumber')) ||
                    isPendingEmail
                  }
                  title={
                    isInvalidPhoneNumber(form.watch('phoneNumber'))
                      ? 'Please enter a valid Pakistan (+92/03XX) or US (+1) phone number'
                      : undefined
                  }
                  size={{ base: 'md', md: 'lg' }}
                  onClick={() => {
                    const formValues = form.getValues();
                    const formData = formValues as any;
                    onOneTimeLinkFuncPhone({
                      email: formValues.email,
                      phoneNumber: formValues.phoneNumber,
                      otherInfo: {
                        ...pick(formValues, 'firstName', 'lastName', 'phoneNumber', 'userType', 'email'),
                        ...(formData.companyName ? { companyName: formData.companyName } : {}),
                        ...(formData.passkey ? { passkey: formData.passkey } : {}),
                      },
                      passkey: formData.passkey || undefined,
                    });
                  }}
                >
                  Send via Phone
                </ButtonComponent>
              </HStack>
            </VStack>
          )}

          {/* EXISTING COMPANY (OWN OR OTHER) */}
          {selectedCompany && !creatingEmployee && (
            <VStack align="stretch" gap={4}>
              <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">
                {selectedCompany?.companyName ? `Company: ${selectedCompany.companyName}` : 'User'}
              </Text>

              {/* Extra Warning if belongs to Other Company */}
              {isOtherUser && (
                <Alert.Root title="Verify your account" status="warning">
                  <Alert.Indicator>
                    <AlertIndicator />
                  </Alert.Indicator>
                  <Alert.Content color="fg">
                    <Alert.Title fontSize={{ base: 'sm', md: 'md' }}>Important Note !!</Alert.Title>
                    <Alert.Description fontSize={{ base: 'xs', md: 'sm' }}>
                      This parking space is managed by some other company. If you send a link and the user accepts, we will
                      transfer ownership of the entire Parking Space (including owner, managers, and employees) to your Tow
                      Company. Please verify liabilities before proceeding.
                      <Box w={{ base: '100%', md: '400px' }} mt={2}>
                        <InputComponent
                          onChange={(event) => {
                            setIsAgreed(Boolean(event?.target?.value) ?? false);
                          }}
                          checked={isAgreed}
                          labelColor="white"
                          size={'xs'}
                          type="checkbox"
                          label="I understand"
                        />
                      </Box>
                    </Alert.Description>
                  </Alert.Content>
                </Alert.Root>
              )}

              {/* Existing user link */}
              <VStack key={selectedCompany.id} borderWidth="1px" p={{ base: 3, md: 4 }} rounded="md" gap={3} align="stretch">
                <VStack align="stretch" gap={1}>
                  {selectedCompany.email && (
                    <HStack>
                      <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="medium">
                        Email: {selectedCompany.email}
                      </Text>
                      {selectedCompany.email?.startsWith('dummyemail') && (
                        <Text fontSize="xs" color="orange.500">
                          (Unverified)
                        </Text>
                      )}
                    </HStack>
                  )}
                  {selectedCompany.phoneNumber && (
                    <HStack>
                      <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="medium">
                        Phone: {isDummyPhone(selectedCompany.phoneNumber) ? 'Not provided' : selectedCompany.phoneNumber}
                      </Text>
                      {isDummyPhone(selectedCompany.phoneNumber) && (
                        <Text fontSize="xs" color="orange.500">
                          (Unverified)
                        </Text>
                      )}
                    </HStack>
                  )}
                  {!selectedCompany.email && !selectedCompany.phoneNumber && (
                    <Text fontSize={{ base: 'sm', md: 'md' }} color="red.500">
                      No contact information available
                    </Text>
                  )}
                </VStack>

                {/* Passkey input field - only show if PSP requires passkey and user is not tow-requester */}
                {requiresPasskey !== undefined && requiresPasskey && selectedCompany.userType !== 'tow-requester' && (
                  <PasskeyInput
                    key={requiresPasskey ? 'true' : 'false'}
                    pspId={
                      selectedCompany.userType === 'parking-spaces-provider-owner'
                        ? selectedCompany.id
                        : selectedCompany.pspCompanyId?.id
                    }
                    towCompanyId={self?.userType === 'tow-company-owner' ? self.id || '' : self?.towCompanyId || ''}
                    value={passkey}
                    onChange={setPasskey}
                    onValidationChange={(isValid) => {
                      setIsValid(isValid);
                      // Optional: handle validation state if needed
                    }}
                    required={true}
                  />
                )}

                <HStack gap={2} w="100%">
                  <ButtonComponent
                    flex={1}
                    bg="green.500"
                    isLoading={isPendingEmail}
                    disabled={
                      !selectedCompany.email ||
                      isPendingPhone ||
                      // For tow-requester, skip passkey validation
                      (selectedCompany.userType === 'tow-requester'
                        ? isOtherUser && !isAgreed
                        : !isValid ||
                          requiresPasskey === undefined ||
                          (isOtherUser && !isAgreed) ||
                          (requiresPasskey && !passkey))
                    }
                    size={{ base: 'md', md: 'lg' }}
                    onClick={() => {
                      // Validate that at least one contact method is available
                      if (!selectedCompany.email && !selectedCompany.phoneNumber) {
                        toaster.create({
                          title: 'Validation Error',
                          description: 'User must have either email or phone number to send invitation',
                          type: 'error',
                          duration: 5000,
                        });
                        return;
                      }

                      onOneTimeLinkFunc({
                        email: selectedCompany.email,
                        phoneNumber: selectedCompany.phoneNumber,
                        otherInfo: {
                          firstName: selectedCompany.firstName,
                          lastName: selectedCompany.lastName,
                          email: selectedCompany.email,
                          phoneNumber: selectedCompany.phoneNumber,
                          userType: selectedCompany.userType,
                          companyName: selectedCompany.companyName,
                        },
                        passkey: requiresPasskey ? passkey : undefined,
                      });
                    }}
                  >
                    Send via Email
                  </ButtonComponent>
                  <ButtonComponent
                    flex={1}
                    bg="blue.500"
                    isLoading={isPendingPhone}
                    disabled={
                      !selectedCompany.phoneNumber ||
                      isDummyPhone(selectedCompany.phoneNumber) || // Disable for dummy phone numbers
                      isInvalidPhoneNumber(selectedCompany.phoneNumber) || // Disable for invalid phone numbers
                      isPendingEmail ||
                      // For tow-requester, skip passkey validation
                      (selectedCompany.userType === 'tow-requester'
                        ? isOtherUser && !isAgreed
                        : !isValid ||
                          requiresPasskey === undefined ||
                          (isOtherUser && !isAgreed) ||
                          (requiresPasskey && !passkey))
                    }
                    size={{ base: 'md', md: 'lg' }}
                    title={
                      isDummyPhone(selectedCompany.phoneNumber)
                        ? 'User has an unverified phone number'
                        : isInvalidPhoneNumber(selectedCompany.phoneNumber)
                          ? 'Invalid phone number format. Use Pakistan (+92/03XX) or US (+1) format'
                          : undefined
                    }
                    onClick={() => {
                      // Validate that at least one contact method is available
                      if (!selectedCompany.email && !selectedCompany.phoneNumber) {
                        toaster.create({
                          title: 'Validation Error',
                          description: 'User must have either email or phone number to send invitation',
                          type: 'error',
                          duration: 5000,
                        });
                        return;
                      }

                      onOneTimeLinkFuncPhone({
                        email: selectedCompany.email,
                        phoneNumber: selectedCompany.phoneNumber,
                        otherInfo: {
                          firstName: selectedCompany.firstName,
                          lastName: selectedCompany.lastName,
                          email: selectedCompany.email,
                          phoneNumber: selectedCompany.phoneNumber,
                          userType: selectedCompany.userType,
                          companyName: selectedCompany.companyName,
                        },
                        passkey: requiresPasskey ? passkey : undefined,
                      });
                    }}
                  >
                    Send via Phone
                  </ButtonComponent>
                </HStack>
              </VStack>

              {/* Allow Employee creation only if it's MY company */}
              {!isOtherUser && selectedCompany?.userType === 'parking-spaces-provider-owner' && (
                <ButtonComponent w="100%" bg="blue.600" size={{ base: 'md', md: 'lg' }} onClick={handleCreateEmployee}>
                  Create New Employee
                </ButtonComponent>
              )}
            </VStack>
          )}

          {/* CREATE EMPLOYEE FORM */}
          {creatingEmployee && (
            <VStack align="stretch" gap={4}>
              <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">
                Create New Employee for {selectedCompany?.companyName}
              </Text>
              <UserAdditionForm
                userType="parking-spaces-provider-employee"
                passKeyProps={{
                  onValidationChange: (isValid) => {
                    setIsValid(isValid);
                  },
                  pspId:
                    selectedCompany.userType === 'parking-spaces-provider-owner'
                      ? selectedCompany.id
                      : selectedCompany.pspCompanyId?.id,
                  towCompanyId: self?.userType === 'tow-company-owner' ? self.id || '' : self?.towCompanyId || '',
                }}
              />
              <HStack gap={2} w="100%">
                <ButtonComponent
                  flex={1}
                  bg="green.500"
                  isLoading={isPendingEmail}
                  disabled={!isValid || isPendingPhone}
                  size={{ base: 'md', md: 'lg' }}
                  onClick={() => {
                    const formValues = form.getValues();

                    // Validate that at least one contact method is provided
                    if (!formValues.email && !formValues.phoneNumber) {
                      toaster.create({
                        title: 'Validation Error',
                        description: 'Either email or phone number is required',
                        type: 'error',
                        duration: 5000,
                      });
                      return;
                    }

                    onOneTimeLinkFunc({
                      email: formValues.email,
                      phoneNumber: formValues.phoneNumber,
                      otherInfo: {
                        ...pick(formValues, 'firstName', 'lastName', 'phoneNumber', 'userType', 'passkey', 'email'),
                        pspCompanyId: selectedCompany?.id,
                        userType: 'parking-spaces-provider-employee',
                      },
                    });
                  }}
                >
                  Send via Email
                </ButtonComponent>
                <ButtonComponent
                  flex={1}
                  bg="blue.500"
                  isLoading={isPendingPhone}
                  disabled={
                    !isValid ||
                    isPendingEmail ||
                    isInvalidPhoneNumber(form.watch('phoneNumber'))
                  }
                  title={
                    isInvalidPhoneNumber(form.watch('phoneNumber'))
                      ? 'Please enter a valid Pakistan (+92/03XX) or US (+1) phone number'
                      : undefined
                  }
                  size={{ base: 'md', md: 'lg' }}
                  onClick={() => {
                    const formValues = form.getValues();

                    // Validate that at least one contact method is provided
                    if (!formValues.email && !formValues.phoneNumber) {
                      toaster.create({
                        title: 'Validation Error',
                        description: 'Either email or phone number is required',
                        type: 'error',
                        duration: 5000,
                      });
                      return;
                    }

                    onOneTimeLinkFuncPhone({
                      email: formValues.email,
                      phoneNumber: formValues.phoneNumber,
                      otherInfo: {
                        ...pick(formValues, 'firstName', 'lastName', 'phoneNumber', 'userType', 'passkey', 'email'),
                        pspCompanyId: selectedCompany?.id,
                        userType: 'parking-spaces-provider-employee',
                      },
                    });
                  }}
                >
                  Send via Phone
                </ButtonComponent>
              </HStack>
            </VStack>
          )}
        </Box>
      </VStack>
    </FormProvider>
  );
};
