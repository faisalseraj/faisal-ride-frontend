'use client';

import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  Check,
  Cigarette,
  Clock,
  DollarSign,
  MapPin,
  Music,
  PawPrint,
  Users,
  X,
  Plus,
  CarFront,
} from 'lucide-react';
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Icon,
  Input,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';
import { CreateTripDTO, ILocation } from '@/app/_services/trips.service';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BaseMap from '../maps/BaseMap';
import CustomInputField from '@/components/Inputs/CustomInputField';
import Link from 'next/link';
import { Marker } from '@react-google-maps/api';
import { SearchBox } from '../maps/SearchBox';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useSelf } from '@/app/_hooks/useSelf';
import { createTrip } from '@/app/_services/trips.service';
import { toaster } from '@/components/ui/toaster';
import { useSocketContext } from '@/app/_context/SocketContext';
import ThemeToggle from '../ThemeToggle';
import { getCurrency } from '@/app/_utils/currency';

// Types
interface VehicleInfo {
  make?: string;
  model?: string;
  year?: number;
  color?: string;
  licensePlate?: string;
  seats?: number;
}

interface TripDraft extends Partial<CreateTripDTO> {
  userType?: 'driver' | 'passenger';
  vehicle?: VehicleInfo;
  vehicleId?: string;
  createdAt?: string;
}

// Constants
const DRAFT_STORAGE_KEY = 'faisal_ride_trip_draft';
const STEPS = [
  { id: 1, title: 'Where are you going?', icon: MapPin },
  { id: 2, title: "What's your role?", icon: Car },
  { id: 3, title: 'Vehicle Details', icon: CarFront },
  { id: 4, title: 'Trip Details', icon: Calendar },
  { id: 5, title: 'Confirm', icon: Check },
];

// Helper to get/set draft from localStorage
const getDraft = (): TripDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const saveDraft = (draft: TripDraft) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ ...draft, createdAt: new Date().toISOString() }));
  } catch (e) {
    console.error('Failed to save draft:', e);
  }
};

const clearDraft = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
};

// Theme hook for the wizard
function useWizardTheme() {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.500', 'gray.400');
  const accentColor = useColorModeValue('teal.500', 'teal.400');
  const stepBg = useColorModeValue('gray.100', 'gray.700');
  const stepActiveBg = useColorModeValue('teal.500', 'teal.400');
  const optionBg = useColorModeValue('gray.50', 'gray.700');
  const optionHoverBg = useColorModeValue('teal.50', 'teal.900');
  const optionSelectedBg = useColorModeValue('teal.100', 'teal.800');
  const inputBg = useColorModeValue('white', 'gray.700');

  return {
    cardBg,
    borderColor,
    mutedColor,
    accentColor,
    stepBg,
    stepActiveBg,
    optionBg,
    optionHoverBg,
    optionSelectedBg,
    inputBg,
  };
}

export function TripScheduleWizard() {
  const router = useRouter();
  const { isLoaded } = useGoogleMaps();
  const theme = useWizardTheme();
  const { self } = useSelf();
  const { socket } = useSocketContext();

  // State
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Location state
  const [origin, setOrigin] = useState<ILocation | null>(null);
  const [destination, setDestination] = useState<ILocation | null>(null);
  const [selectingLocation, setSelectingLocation] = useState<'origin' | 'destination'>('origin');

  // User type state
  const [userType, setUserType] = useState<'driver' | 'passenger' | null>(null);

  // Vehicle state (for drivers only)
  const [vehicleSelection, setVehicleSelection] = useState<'existing' | 'new' | 'skip'>('skip');
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo>({});
  const [showVehicleForm, setShowVehicleForm] = useState(false);

  // Trip details state
  const [departureDateTime, setDepartureDateTime] = useState('');
  const [totalSeats, setTotalSeats] = useState(3);
  const [pricePerSeat, setPricePerSeat] = useState(10);
  const [description, setDescription] = useState('');
  const [smokingAllowed, setSmokingAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [musicAllowed, setMusicAllowed] = useState(true);
  const [luggageSpace, setLuggageSpace] = useState(true);

  // Input refs for sequential Enter key handling
  const originInputRef = useRef<HTMLInputElement>(null);
  const destinationInputRef = useRef<HTMLInputElement>(null);
  const departureDateTimeRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const vehicleMakeRef = useRef<HTMLInputElement>(null);
  const vehicleModelRef = useRef<HTMLInputElement>(null);

  // Load existing draft on mount
  useEffect(() => {
    const draft = getDraft();
    if (draft) {
      if (draft.origin) setOrigin(draft.origin);
      if (draft.destination) setDestination(draft.destination);
      if (draft.userType) setUserType(draft.userType);
      if (draft.departureDate) {
        // Handle both old format (separate date/time) and new format (datetime)
        if (draft.departureDate.includes('T')) {
          setDepartureDateTime(draft.departureDate);
        } else if (draft.departureTime) {
          // Combine old separate date and time
          setDepartureDateTime(`${draft.departureDate}T${draft.departureTime}`);
        } else {
          setDepartureDateTime(draft.departureDate);
        }
      }
      if (draft.totalSeats) setTotalSeats(draft.totalSeats);
      if (draft.pricePerSeat) setPricePerSeat(draft.pricePerSeat);
      if (draft.description) setDescription(draft.description);
      if (draft.smokingAllowed !== undefined) setSmokingAllowed(draft.smokingAllowed);
      if (draft.petsAllowed !== undefined) setPetsAllowed(draft.petsAllowed);
      if (draft.musicAllowed !== undefined) setMusicAllowed(draft.musicAllowed);
      if (draft.luggageSpace !== undefined) setLuggageSpace(draft.luggageSpace);
      if (draft.vehicle) {
        setVehicleInfo(draft.vehicle);
        setVehicleSelection('new');
        setShowVehicleForm(true);
      }
    }
  }, []);

  // Save draft whenever form data changes
  useEffect(() => {
    const draft: TripDraft = {
      origin: origin || undefined,
      destination: destination || undefined,
      userType: userType || undefined,
      departureDate: departureDateTime || undefined,
      totalSeats,
      pricePerSeat,
      description: description || undefined,
      smokingAllowed,
      petsAllowed,
      musicAllowed,
      luggageSpace,
      vehicle: vehicleSelection === 'new' && Object.keys(vehicleInfo).length > 0 ? vehicleInfo : undefined,
      vehicleId: vehicleSelection === 'existing' ? 'existing' : undefined,
    };
    saveDraft(draft);
  }, [
    origin,
    destination,
    userType,
    departureDateTime,
    totalSeats,
    pricePerSeat,
    description,
    smokingAllowed,
    petsAllowed,
    musicAllowed,
    luggageSpace,
    vehicleInfo,
    vehicleSelection,
  ]);

  // Handle place selection from search
  const handlePlaceSelected = useCallback(
    (coords: { lat: number; lng: number }, address?: string) => {
      const location: ILocation = {
        address: address || '',
        latitude: coords.lat,
        longitude: coords.lng,
      };

      if (selectingLocation === 'origin') {
        setOrigin(location);
        setSelectingLocation('destination');
      } else {
        setDestination(location);
      }
    },
    [selectingLocation]
  );

  // Handle map click
  const handleMapClick = useCallback(
    async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;

      const lat = e.latLng.lat();
      const lng = e.latLng.lng();

      // Reverse geocode to get address
      const geocoder = new google.maps.Geocoder();
      try {
        const result = await geocoder.geocode({ location: { lat, lng } });
        const address = result.results[0]?.formatted_address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        const location: ILocation = {
          address,
          latitude: lat,
          longitude: lng,
        };

        if (selectingLocation === 'origin') {
          setOrigin(location);
          setSelectingLocation('destination');
        } else {
          setDestination(location);
        }
      } catch (error) {
        console.error('Geocoding error:', error);
        const location: ILocation = {
          address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          latitude: lat,
          longitude: lng,
        };
        if (selectingLocation === 'origin') {
          setOrigin(location);
          setSelectingLocation('destination');
        } else {
          setDestination(location);
        }
      }
    },
    [selectingLocation]
  );

  // Check if can proceed to next step
  const canProceed = useMemo(() => {
    switch (currentStep) {
      case 1:
        // Only require addresses, coordinates are optional
        return (
          origin?.address &&
          origin.address.trim().length > 0 &&
          destination?.address &&
          destination.address.trim().length > 0
        );
      case 2:
        return userType !== null;
      case 3:
        // Vehicle step is optional for drivers, skip for passengers
        if (userType === 'passenger') return true;
        return vehicleSelection !== 'skip' || true; // Always allow proceeding, vehicle is optional
      case 4:
        return departureDateTime && totalSeats > 0 && pricePerSeat >= 0;
      case 5:
        return true;
      default:
        return false;
    }
  }, [currentStep, origin, destination, userType, departureDateTime, totalSeats, pricePerSeat, vehicleSelection]);

  // Advance to next step if possible
  const advanceStep = useCallback(() => {
    if (!canProceed) return;

    // Skip vehicle step for passengers
    if (currentStep === 2 && userType === 'passenger') {
      setCurrentStep(4); // Skip to trip details
    } else if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  }, [canProceed, currentStep, userType]);

  // Handle going back - skip vehicle step for passengers
  const goBack = useCallback(() => {
    if (currentStep === 1) return;

    // If passenger is on step 4, go back to step 2 (skip step 3)
    if (currentStep === 4 && userType === 'passenger') {
      setCurrentStep(2);
    } else if (currentStep === 5 && userType === 'passenger') {
      // If passenger is on step 5, go back to step 4
      setCurrentStep(4);
    } else {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep, userType]);

  // Handle Enter key press to move to next input or step
  const handleKeyDown = useCallback(
    (
      e: React.KeyboardEvent,
      nextRef?: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
      onEnterWithNoNext?: () => void
    ) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (nextRef?.current) {
          nextRef.current.focus();
        } else if (onEnterWithNoNext) {
          onEnterWithNoNext();
        }
      }
    },
    []
  );

  // Handle submit - create trip directly if authenticated, otherwise save draft and redirect to auth
  const handleSubmit = useCallback(async () => {
    setLoading(true);

    // Validate required fields
    if (!origin || !destination || !departureDateTime || !userType) {
      toaster.create({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        type: 'error',
        duration: 3000,
      });
      setLoading(false);
      return;
    }

    // If user is authenticated, create trip directly
    if (self?.id) {
      // Only drivers can create trips
      if (userType !== 'driver') {
        toaster.create({
          title: 'Feature Coming Soon',
          description: 'Passenger ride requests will be available soon. For now, please search for existing trips.',
          type: 'info',
          duration: 5000,
        });
        setLoading(false);
        return;
      }

      try {
        // Convert departureDateTime to date and time
        const dateObj = new Date(departureDateTime);
        const departureDate = dateObj.toISOString().split('T')[0];
        const departureTime = format(dateObj, 'HH:mm');

        const tripData: CreateTripDTO = {
          origin: origin as ILocation,
          destination: destination as ILocation,
          departureDate,
          departureTime,
          // totalSeats in frontend represents available seats (passenger seats)
          // Backend expects total capacity including driver, so we add 1
          totalSeats: totalSeats + 1,
          pricePerSeat,
          currency: getCurrency(),
          smokingAllowed,
          petsAllowed,
          musicAllowed,
          luggageSpace,
          description: description || undefined,
          vehicleId:
            vehicleSelection === 'existing'
              ? 'existing'
              : vehicleSelection === 'new' && Object.keys(vehicleInfo).length > 0
              ? JSON.stringify(vehicleInfo)
              : undefined,
        };

        const newTrip = await createTrip(tripData);

        // Emit socket event for real-time update
        if (socket && socket.connected) {
          socket.emit('tripEvent', {
            eventType: 'tripCreated',
            trip: newTrip,
            userId: self.id,
          });
        }

        // Clear draft
        clearDraft();

        toaster.create({
          title: 'Trip Published!',
          description: 'Your trip is now live and visible to other travelers.',
          type: 'success',
          duration: 5000,
        });

        // Redirect to trip details or trips page
        router.push(`/trips/${newTrip.id}`);
      } catch (error: any) {
        console.error('Failed to create trip:', error);
        toaster.create({
          title: 'Failed to publish trip',
          description: error.message || 'Please try again later',
          type: 'error',
          duration: 5000,
        });
        setLoading(false);
      }
    } else {
      // User not authenticated - save draft and redirect to auth
      const draft: TripDraft = {
        origin: origin || undefined,
        destination: destination || undefined,
        userType: userType || undefined,
        departureDate: departureDateTime,
        totalSeats,
        pricePerSeat,
        currency: 'PKR',
        description,
        smokingAllowed,
        petsAllowed,
        musicAllowed,
        luggageSpace,
        vehicle: vehicleSelection === 'new' && Object.keys(vehicleInfo).length > 0 ? vehicleInfo : undefined,
        vehicleId: vehicleSelection === 'existing' ? 'existing' : undefined,
      };
      saveDraft(draft);

      // Redirect to sign in page with return URL
      router.push(`/auth/signin?redirectTo=${process.env.NEXT_PUBLIC_FRONTEND_URL}${encodeURIComponent('/complete-trip')}`);
      setLoading(false);
    }
  }, [
    origin,
    destination,
    userType,
    departureDateTime,
    totalSeats,
    pricePerSeat,
    description,
    smokingAllowed,
    petsAllowed,
    musicAllowed,
    luggageSpace,
    router,
    self,
    socket,
  ]);

  // Clear and start over
  const handleClearDraft = () => {
    clearDraft();
    setOrigin(null);
    setDestination(null);
    setUserType(null);
    setVehicleSelection('skip');
    setVehicleInfo({});
    setShowVehicleForm(false);
    setDepartureDateTime('');
    setTotalSeats(3);
    setPricePerSeat(10);
    setDescription('');
    setSmokingAllowed(false);
    setPetsAllowed(false);
    setMusicAllowed(true);
    setLuggageSpace(true);
    setCurrentStep(1);
    setSelectingLocation('origin');
  };

  // Get minimum date (today)
  const minDate = useMemo(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  // Auto-focus first input when step changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentStep === 1 && originInputRef.current) {
        originInputRef.current.focus();
      } else if (currentStep === 4 && departureDateTimeRef.current) {
        departureDateTimeRef.current.focus();
      } else if (currentStep === 3 && showVehicleForm && vehicleMakeRef.current) {
        vehicleMakeRef.current.focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [currentStep, showVehicleForm]);

  // Global keyboard handler for steps without focused inputs
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        const activeElement = document.activeElement;
        const isInputFocused =
          activeElement?.tagName === 'INPUT' ||
          activeElement?.tagName === 'TEXTAREA' ||
          activeElement?.tagName === 'BUTTON' ||
          activeElement?.getAttribute('role') === 'button';

        // Don't handle Enter if user is typing in an input or clicking a button
        if (isInputFocused) return;

        // For Step 2 (selection step), allow Enter to advance if selection is made
        if (currentStep === 2 && userType !== null && canProceed) {
          e.preventDefault();
          advanceStep();
        }

        // For Step 3 (vehicle step), only advance if vehicle form is not shown
        // If form is shown, let the form inputs handle Enter
        if (currentStep === 3 && !showVehicleForm && canProceed) {
          e.preventDefault();
          advanceStep();
        }

        // For Step 4 (trip details), allow Enter to advance if all required fields are filled
        if (currentStep === 4 && canProceed) {
          e.preventDefault();
          advanceStep();
        }

        // For Step 5 (confirmation), allow Enter to submit
        if (currentStep === 5) {
          e.preventDefault();
          handleSubmit();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [currentStep, userType, advanceStep, canProceed, handleSubmit, showVehicleForm]);

  return (
    <Box>
      {/* Header */}
      <Flex justify="space-between" align="center" mb={6}>
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft size={16} />
          <Text ml={2}>Back</Text>
        </Button>
        <ThemeToggle />
        {getDraft()?.createdAt && (
          <Button variant="ghost" size="sm" colorPalette="red" onClick={handleClearDraft}>
            <X size={16} />
            <Text ml={2}>Clear Draft</Text>
          </Button>
        )}
      </Flex>

      {/* Progress Steps */}
      <Box mb={8}>
        <Flex justify="center" gap={{ base: 2, md: 4 }}>
          {STEPS.map((step, index) => (
            <Flex key={step.id} align="center">
              <VStack gap={1}>
                <Center
                  w={{ base: 10, md: 12 }}
                  h={{ base: 10, md: 12 }}
                  borderRadius="full"
                  bg={currentStep >= step.id ? theme.stepActiveBg : theme.stepBg}
                  color={currentStep >= step.id ? 'white' : theme.mutedColor}
                  transition="all 0.3s"
                  cursor={currentStep >= step.id ? 'pointer' : 'default'}
                  onClick={() => {
                    if (currentStep >= step.id) {
                      // Handle step navigation - skip step 3 for passengers
                      if (step.id === 3 && userType === 'passenger') {
                        // If passenger tries to go to step 3, go to step 4 instead
                        setCurrentStep(4);
                      } else if (step.id === 2 && currentStep > 2) {
                        // Always allow going back to step 2 to change selection
                        setCurrentStep(2);
                      } else {
                        setCurrentStep(step.id);
                      }
                    }
                  }}
                  _hover={currentStep >= step.id ? { transform: 'scale(1.05)' } : {}}
                >
                  {currentStep > step.id ? <Check size={20} /> : <Icon as={step.icon} boxSize={5} />}
                </Center>
                <Text
                  fontSize={{ base: 'xs', md: 'sm' }}
                  fontWeight={currentStep === step.id ? '600' : '400'}
                  color={currentStep >= step.id ? theme.accentColor : theme.mutedColor}
                  display={{ base: 'none', md: 'block' }}
                  textAlign="center"
                  maxW="100px"
                >
                  {step.title}
                </Text>
              </VStack>
              {index < STEPS.length - 1 && (
                <Box
                  w={{ base: 6, md: 12 }}
                  h="2px"
                  bg={currentStep > step.id ? theme.accentColor : theme.stepBg}
                  mx={2}
                  transition="all 0.3s"
                />
              )}
            </Flex>
          ))}
        </Flex>
      </Box>

      {/* Navigation Buttons */}
      <Flex justify="space-between" align="center" my={8} gap={4} flexDirection={{ base: 'column', md: 'row' }}>
        <Button
          bg={theme.accentColor}
          color="white"
          onClick={goBack}
          size="lg"
          loading={loading}
          loadingText="Saving..."
          px={8}
          py={6}
          borderRadius="xl"
          fontWeight="700"
          fontSize="md"
          boxShadow="0 4px 14px rgba(0, 128, 128, 0.3)"
          _hover={{
            bg: theme.accentColor,
            transform: 'translateY(-2px)',
            boxShadow: '0 6px 20px rgba(0, 128, 128, 0.4)',
          }}
          _active={{
            transform: 'translateY(0)',
            boxShadow: '0 2px 10px rgba(0, 128, 128, 0.3)',
          }}
          _loading={{
            opacity: 0.8,
            cursor: 'wait',
          }}
          transition="all 0.2s ease"
          minW={{ base: '100%', md: '180px' }}
          disabled={currentStep === 1}
          opacity={currentStep === 1 ? 0.4 : 1}
          cursor={currentStep === 1 ? 'not-allowed' : 'pointer'}
        >
          <ArrowLeft size={18} />
          <Text ml={2} fontSize="md">
            Back
          </Text>
        </Button>
        {currentStep < 5 ? (
          <Button
            bg={theme.accentColor}
            color="white"
            onClick={advanceStep}
            disabled={!canProceed}
            size="lg"
            px={8}
            py={6}
            borderRadius="xl"
            fontWeight="700"
            fontSize="md"
            boxShadow="0 4px 14px rgba(0, 128, 128, 0.3)"
            _hover={{
              bg: theme.accentColor,
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 20px rgba(0, 128, 128, 0.4)',
            }}
            _active={{
              transform: 'translateY(0)',
              boxShadow: '0 2px 10px rgba(0, 128, 128, 0.3)',
            }}
            _disabled={{
              opacity: 0.5,
              cursor: 'not-allowed',
              _hover: {
                transform: 'none',
                boxShadow: '0 4px 14px rgba(0, 128, 128, 0.3)',
              },
            }}
            transition="all 0.2s ease"
            minW={{ base: '100%', md: '180px' }}
          >
            <Text mr={2}>Continue</Text>
            <ArrowRight size={18} />
          </Button>
        ) : (
          <Button
            bg={theme.accentColor}
            color="white"
            onClick={handleSubmit}
            size="lg"
            loading={loading}
            loadingText="Saving..."
            px={8}
            py={6}
            borderRadius="xl"
            fontWeight="700"
            fontSize="md"
            boxShadow="0 4px 14px rgba(0, 128, 128, 0.3)"
            _hover={{
              bg: theme.accentColor,
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 20px rgba(0, 128, 128, 0.4)',
            }}
            _active={{
              transform: 'translateY(0)',
              boxShadow: '0 2px 10px rgba(0, 128, 128, 0.3)',
            }}
            _loading={{
              opacity: 0.8,
              cursor: 'wait',
            }}
            transition="all 0.2s ease"
            minW={{ base: '100%', md: '180px' }}
          >
            <Text mr={2}>Submit Trip</Text>
            <Check size={18} />
          </Button>
        )}
      </Flex>
      {/* Step Content */}
      <Box
        bg={theme.cardBg}
        borderRadius="2xl"
        borderWidth="1px"
        borderColor={theme.borderColor}
        p={{ base: 4, md: 8 }}
        minH="500px"
      >
        {/* Step 1: Location Selection */}
        {currentStep === 1 && (
          <VStack gap={6} align="stretch" h="full">
            <VStack gap={2} textAlign="center">
              <Heading size="lg">Where are you traveling?</Heading>
              <Text color={theme.mutedColor}>Enter your locations manually or use the map below</Text>
            </VStack>

            {/* Manual Address Entry */}
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} maxW="900px" mx="auto" w="full">
              {/* Origin Input */}
              <Box
                p={6}
                borderRadius="xl"
                bg={selectingLocation === 'origin' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={selectingLocation === 'origin' ? theme.accentColor : theme.borderColor}
                boxShadow={selectingLocation === 'origin' ? 'md' : 'sm'}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)', boxShadow: 'md' }}
                transition="all 0.2s"
              >
                <HStack mb={3}>
                  <Center w={10} h={10} borderRadius="lg" bg="green.500" color="white">
                    <Text fontWeight="bold" fontSize="md">
                      A
                    </Text>
                  </Center>
                  <Text fontSize="lg" fontWeight="600">
                    Starting Point
                  </Text>
                  {origin && (
                    <Button
                      size="xs"
                      variant="ghost"
                      colorPalette="red"
                      ml="auto"
                      onClick={() => {
                        setOrigin(null);
                        setSelectingLocation('origin');
                      }}
                    >
                      <X size={12} />
                      <Text ml={1}>Clear</Text>
                    </Button>
                  )}
                </HStack>
                <CustomInputField
                  ref={originInputRef}
                  label=""
                  placeholder="e.g., Saidu Sharif Mingora Swat"
                  value={origin?.address || ''}
                  onChange={(e) => {
                    const address = e.target.value;
                    if (address) {
                      setOrigin({ address, latitude: 0, longitude: 0 });
                    } else {
                      setOrigin(null);
                    }
                  }}
                  onFocus={() => setSelectingLocation('origin')}
                  onKeyDown={(e) => handleKeyDown(e, destinationInputRef)}
                  mt={0}
                />
              </Box>

              {/* Destination Input */}
              <Box
                p={6}
                borderRadius="xl"
                bg={selectingLocation === 'destination' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={selectingLocation === 'destination' ? theme.accentColor : theme.borderColor}
                boxShadow={selectingLocation === 'destination' ? 'md' : 'sm'}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)', boxShadow: 'md' }}
                transition="all 0.2s"
              >
                <HStack mb={3}>
                  <Center w={10} h={10} borderRadius="lg" bg="red.500" color="white">
                    <Text fontWeight="bold" fontSize="md">
                      B
                    </Text>
                  </Center>
                  <Text fontSize="lg" fontWeight="600">
                    Destination
                  </Text>
                  {destination && (
                    <Button size="xs" variant="ghost" colorPalette="red" ml="auto" onClick={() => setDestination(null)}>
                      <X size={12} />
                      <Text ml={1}>Clear</Text>
                    </Button>
                  )}
                </HStack>
                <CustomInputField
                  ref={destinationInputRef}
                  label=""
                  placeholder="e.g., G10 Islamabad"
                  value={destination?.address || ''}
                  onChange={(e) => {
                    const address = e.target.value;
                    if (address) {
                      setDestination({ address, latitude: 0, longitude: 0 });
                    } else {
                      setDestination(null);
                    }
                  }}
                  onFocus={() => setSelectingLocation('destination')}
                  onKeyDown={(e) => handleKeyDown(e, undefined, advanceStep)}
                  mt={0}
                />
              </Box>
            </SimpleGrid>

            {/* Divider with OR */}
            <Flex align="center" maxW="800px" mx="auto" w="full">
              <Box flex={1} h="1px" bg={theme.borderColor} />
              <Text px={4} color={theme.mutedColor} fontSize="sm" fontWeight="500">
                OR use the map
              </Text>
              <Box flex={1} h="1px" bg={theme.borderColor} />
            </Flex>

            {/* Map */}
            <Box borderRadius="xl" overflow="hidden" flex={1} minH="350px">
              {isLoaded ? (
                <BaseMap
                  height="350px"
                  onClick={handleMapClick}
                  current={
                    destination && destination.latitude !== 0
                      ? { lat: destination.latitude, lng: destination.longitude }
                      : origin && origin.latitude !== 0
                      ? { lat: origin.latitude, lng: origin.longitude }
                      : null
                  }
                >
                  <SearchBox
                    placeholder={selectingLocation === 'origin' ? 'Search starting point...' : 'Search destination...'}
                    onPlaceSelected={handlePlaceSelected}
                  />
                  {origin && origin.latitude !== 0 && (
                    <Marker
                      position={{ lat: origin.latitude, lng: origin.longitude }}
                      label={{ text: 'A', color: 'white', fontWeight: 'bold' }}
                    />
                  )}
                  {destination && destination.latitude !== 0 && (
                    <Marker
                      position={{ lat: destination.latitude, lng: destination.longitude }}
                      label={{ text: 'B', color: 'white', fontWeight: 'bold' }}
                    />
                  )}
                </BaseMap>
              ) : (
                <Center h="350px">
                  <Spinner size="xl" color={theme.accentColor} />
                </Center>
              )}
            </Box>

            {/* Helper Text */}
            <Text fontSize="xs" color={theme.mutedColor} textAlign="center">
              💡 Tip: You can type addresses manually above, or click on the map to select precise locations
            </Text>
          </VStack>
        )}

        {/* Step 2: User Type Selection */}
        {currentStep === 2 && (
          <VStack gap={8} align="stretch">
            <VStack gap={2} textAlign="center">
              <Heading size="lg">What&apos;s your role?</Heading>
              <Text color={theme.mutedColor}>Are you offering a ride or looking for one?</Text>
            </VStack>

            <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} maxW="600px" mx="auto">
              {/* Driver Option */}
              <Box
                p={6}
                borderRadius="xl"
                bg={userType === 'driver' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={userType === 'driver' ? theme.accentColor : 'transparent'}
                cursor="pointer"
                onClick={() => setUserType('driver')}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                transition="all 0.2s"
              >
                <VStack gap={4}>
                  <Center
                    w={20}
                    h={20}
                    borderRadius="full"
                    bg={userType === 'driver' ? 'teal.500' : 'gray.200'}
                    color={userType === 'driver' ? 'white' : 'gray.600'}
                  >
                    <Car size={40} />
                  </Center>
                  <VStack gap={1}>
                    <Text fontSize="xl" fontWeight="bold">
                      I&apos;m a Driver
                    </Text>
                    <Text fontSize="sm" color={theme.mutedColor} textAlign="center">
                      I have my own vehicle and want others to join me
                    </Text>
                  </VStack>
                  {userType === 'driver' && (
                    <Badge colorPalette="teal" fontSize="sm" px={3} py={1} borderRadius="full">
                      Selected
                    </Badge>
                  )}
                </VStack>
              </Box>

              {/* Passenger Option */}
              <Box
                p={6}
                borderRadius="xl"
                bg={userType === 'passenger' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={userType === 'passenger' ? theme.accentColor : 'transparent'}
                cursor="pointer"
                onClick={() => setUserType('passenger')}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                transition="all 0.2s"
              >
                <VStack gap={4}>
                  <Center
                    w={20}
                    h={20}
                    borderRadius="full"
                    bg={userType === 'passenger' ? 'teal.500' : 'gray.200'}
                    color={userType === 'passenger' ? 'white' : 'gray.600'}
                  >
                    <Users size={40} />
                  </Center>
                  <VStack gap={1}>
                    <Text fontSize="xl" fontWeight="bold">
                      I&apos;m a Passenger
                    </Text>
                    <Text fontSize="sm" color={theme.mutedColor} textAlign="center">
                      I&apos;m looking for someone to share their ride
                    </Text>
                  </VStack>
                  {userType === 'passenger' && (
                    <Badge colorPalette="teal" fontSize="sm" px={3} py={1} borderRadius="full">
                      Selected
                    </Badge>
                  )}
                </VStack>
              </Box>
            </SimpleGrid>
          </VStack>
        )}

        {/* Step 3: Vehicle Details (Drivers Only) */}
        {currentStep === 3 && userType === 'driver' && (
          <VStack gap={8} align="stretch">
            <VStack gap={2} textAlign="center">
              <Heading size="lg">Vehicle Information</Heading>
              <Text color={theme.mutedColor} fontSize="md">
                Add your vehicle details (optional) - helps passengers identify your car
              </Text>
            </VStack>

            <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} maxW="900px" mx="auto" w="full">
              {/* Use Existing Vehicle */}
              {self?.vehicle && (
                <Box
                  p={6}
                  borderRadius="xl"
                  bg={vehicleSelection === 'existing' ? theme.optionSelectedBg : theme.optionBg}
                  borderWidth="3px"
                  borderColor={vehicleSelection === 'existing' ? theme.accentColor : 'transparent'}
                  cursor="pointer"
                  tabIndex={0}
                  onClick={() => {
                    setVehicleSelection('existing');
                    setShowVehicleForm(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setVehicleSelection('existing');
                      setShowVehicleForm(false);
                    }
                  }}
                  _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                  _focus={{ outline: '2px solid', outlineColor: theme.accentColor, outlineOffset: '2px' }}
                  transition="all 0.2s"
                >
                  <VStack gap={3}>
                    <Center
                      w={16}
                      h={16}
                      borderRadius="full"
                      bg={vehicleSelection === 'existing' ? 'teal.500' : 'gray.200'}
                      color={vehicleSelection === 'existing' ? 'white' : 'gray.600'}
                    >
                      <Car size={32} />
                    </Center>
                    <VStack gap={1}>
                      <Text fontSize="lg" fontWeight="bold">
                        Use My Vehicle
                      </Text>
                      <Text fontSize="sm" color={theme.mutedColor} textAlign="center">
                        {self.vehicle.make && self.vehicle.model
                          ? `${self.vehicle.make} ${self.vehicle.model}${self.vehicle.year ? ` (${self.vehicle.year})` : ''}`
                          : 'Your saved vehicle'}
                      </Text>
                    </VStack>
                    {vehicleSelection === 'existing' && (
                      <Badge colorPalette="teal" fontSize="sm" px={3} py={1} borderRadius="full">
                        Selected
                      </Badge>
                    )}
                  </VStack>
                </Box>
              )}

              {/* Add New Vehicle */}
              <Box
                p={6}
                borderRadius="xl"
                bg={vehicleSelection === 'new' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={vehicleSelection === 'new' ? theme.accentColor : 'transparent'}
                cursor="pointer"
                tabIndex={0}
                onClick={() => {
                  setVehicleSelection('new');
                  setShowVehicleForm(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setVehicleSelection('new');
                    setShowVehicleForm(true);
                  }
                }}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                _focus={{ outline: '2px solid', outlineColor: theme.accentColor, outlineOffset: '2px' }}
                transition="all 0.2s"
              >
                <VStack gap={3}>
                  <Center
                    w={16}
                    h={16}
                    borderRadius="full"
                    bg={vehicleSelection === 'new' ? 'teal.500' : 'gray.200'}
                    color={vehicleSelection === 'new' ? 'white' : 'gray.600'}
                  >
                    <Plus size={32} />
                  </Center>
                  <VStack gap={1}>
                    <Text fontSize="lg" fontWeight="bold">
                      Add New Vehicle
                    </Text>
                    <Text fontSize="sm" color={theme.mutedColor} textAlign="center">
                      Enter details for this trip
                    </Text>
                  </VStack>
                  {vehicleSelection === 'new' && (
                    <Badge colorPalette="teal" fontSize="sm" px={3} py={1} borderRadius="full">
                      Selected
                    </Badge>
                  )}
                </VStack>
              </Box>

              {/* Skip */}
              <Box
                p={6}
                borderRadius="xl"
                bg={vehicleSelection === 'skip' ? theme.optionSelectedBg : theme.optionBg}
                borderWidth="3px"
                borderColor={vehicleSelection === 'skip' ? theme.borderColor : 'transparent'}
                cursor="pointer"
                tabIndex={0}
                onClick={() => {
                  setVehicleSelection('skip');
                  setShowVehicleForm(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setVehicleSelection('skip');
                    setShowVehicleForm(false);
                  }
                }}
                _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                _focus={{ outline: '2px solid', outlineColor: theme.accentColor, outlineOffset: '2px' }}
                transition="all 0.2s"
              >
                <VStack gap={3}>
                  <Center
                    w={16}
                    h={16}
                    borderRadius="full"
                    bg={vehicleSelection === 'skip' ? 'gray.400' : 'gray.200'}
                    color={vehicleSelection === 'skip' ? 'white' : 'gray.600'}
                  >
                    <X size={32} />
                  </Center>
                  <VStack gap={1}>
                    <Text fontSize="lg" fontWeight="bold">
                      Skip for Now
                    </Text>
                    <Text fontSize="sm" color={theme.mutedColor} textAlign="center">
                      Add later if needed
                    </Text>
                  </VStack>
                  {vehicleSelection === 'skip' && (
                    <Badge colorPalette="gray" fontSize="sm" px={3} py={1} borderRadius="full">
                      Selected
                    </Badge>
                  )}
                </VStack>
              </Box>
            </SimpleGrid>

            {/* Vehicle Form */}
            {showVehicleForm && vehicleSelection === 'new' && (
              <Box
                maxW="800px"
                mx="auto"
                w="full"
                p={6}
                borderRadius="xl"
                bg={theme.optionBg}
                borderWidth="2px"
                borderColor={theme.accentColor}
                boxShadow="md"
              >
                <VStack gap={4} align="stretch">
                  <HStack mb={2}>
                    <Center w={10} h={10} borderRadius="lg" bg={theme.accentColor} color="white">
                      <CarFront size={20} />
                    </Center>
                    <Text fontSize="lg" fontWeight="600">
                      Vehicle Details
                    </Text>
                  </HStack>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                    <CustomInputField
                      ref={vehicleMakeRef}
                      label="Make"
                      placeholder="e.g., Toyota"
                      value={vehicleInfo.make || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, make: e.target.value })}
                      onKeyDown={(e) => handleKeyDown(e, vehicleModelRef)}
                    />
                    <CustomInputField
                      ref={vehicleModelRef}
                      label="Model"
                      placeholder="e.g., Corolla"
                      value={vehicleInfo.model || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, model: e.target.value })}
                    />
                    <CustomInputField
                      label="Year"
                      type="number"
                      placeholder="e.g., 2020"
                      value={vehicleInfo.year?.toString() || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, year: parseInt(e.target.value) || undefined })}
                      min={1900}
                      max={new Date().getFullYear() + 1}
                    />
                    <CustomInputField
                      label="Color"
                      placeholder="e.g., White"
                      value={vehicleInfo.color || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, color: e.target.value })}
                    />
                    <CustomInputField
                      label="License Plate"
                      placeholder="e.g., ABC-123"
                      value={vehicleInfo.licensePlate || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, licensePlate: e.target.value })}
                    />
                    <CustomInputField
                      label="Seats"
                      type="number"
                      placeholder="Total seats"
                      value={vehicleInfo.seats?.toString() || ''}
                      onChange={(e) => setVehicleInfo({ ...vehicleInfo, seats: parseInt(e.target.value) || undefined })}
                      min={2}
                      max={50}
                    />
                  </SimpleGrid>
                </VStack>
              </Box>
            )}
          </VStack>
        )}

        {/* Step 4: Trip Details */}
        {currentStep === 4 && (
          <VStack gap={8} align="stretch">
            <VStack gap={2} textAlign="center">
              <Heading size="lg">Trip Details</Heading>
              <Text color={theme.mutedColor} fontSize="md">
                {userType === 'driver' ? "Set when you're leaving and how much per seat" : 'Tell us when you need to travel'}
              </Text>
            </VStack>

            {/* Date & Time Section */}
            <Box
              maxW="900px"
              mx="auto"
              w="full"
              p={8}
              borderRadius="xl"
              bg={theme.optionBg}
              borderWidth="2px"
              borderColor={theme.borderColor}
              boxShadow="md"
              _hover={{ boxShadow: 'lg', transform: 'translateY(-2px)' }}
              transition="all 0.2s"
            >
              <VStack gap={4} align="stretch">
                <HStack mb={2}>
                  <Center w={10} h={10} borderRadius="lg" bg={theme.accentColor} color="white">
                    <Calendar size={20} />
                  </Center>
                  <Text fontSize="lg" fontWeight="600">
                    When are you traveling?
                  </Text>
                </HStack>
                <SimpleGrid columns={{ base: 1 }} gap={4}>
                  <CustomInputField
                    ref={departureDateTimeRef}
                    placeholder="Select departure date and time"
                    label="Departure Date & Time"
                    type="date-time"
                    value={departureDateTime}
                    onChange={(e) => setDepartureDateTime(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, undefined, advanceStep)}
                    min={minDate}
                    helperText={
                      departureDateTime ? format(new Date(departureDateTime), "EEEE, MMMM d, yyyy 'at' h:mm a") : ''
                    }
                    required
                    mt={0}
                  />
                </SimpleGrid>
              </VStack>
            </Box>

            {/* Driver-specific sections */}
            {userType === 'driver' && (
              <>
                {/* Seats & Price Section */}
                <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} maxW="800px" mx="auto" w="full">
                  {/* Available Seats Card */}
                  <Box
                    p={8}
                    borderRadius="xl"
                    bg={theme.optionBg}
                    borderWidth="2px"
                    borderColor={theme.borderColor}
                    boxShadow="md"
                    _hover={{ boxShadow: 'lg', transform: 'translateY(-2px)' }}
                    transition="all 0.2s"
                  >
                    <VStack gap={4} align="stretch">
                      <HStack>
                        <Center w={10} h={10} borderRadius="lg" bg="blue.500" color="white">
                          <Users size={20} />
                        </Center>
                        <Text fontSize="lg" fontWeight="600">
                          Available Seats
                        </Text>
                      </HStack>
                      <HStack justify="center" gap={4} py={2}>
                        <Button
                          size="lg"
                          w={12}
                          h={12}
                          borderRadius="xl"
                          variant="outline"
                          onClick={() => setTotalSeats(Math.max(1, totalSeats - 1))}
                          disabled={totalSeats <= 1}
                          _hover={{ bg: theme.optionHoverBg }}
                          _disabled={{ opacity: 0.4, cursor: 'not-allowed' }}
                        >
                          <Text fontSize="xl" fontWeight="bold">
                            -
                          </Text>
                        </Button>
                        <VStack gap={0} align="center">
                          <Box
                            minW="180px"
                            h={16}
                            borderRadius="xl"
                            bg={theme.accentColor}
                            color="white"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                          >
                            <CustomInputField
                              noBorder
                              type="number"
                              value={totalSeats.toString()}
                              onChange={(e) => {
                                const value = parseInt(e.target.value) || 0;
                                if (value >= 1 && value <= 8) {
                                  setTotalSeats(value);
                                }
                              }}
                              onBlur={(e) => {
                                const value = parseInt(e.target.value) || 1;
                                if (value < 1) setTotalSeats(1);
                                if (value > 8) setTotalSeats(8);
                              }}
                              min={1}
                              max={8}
                              w="150px"
                              textAlign="center"
                              fontSize="3xl"
                              fontWeight="bold"
                              bg="transparent"
                              color="white"
                              border="none"
                              _focus={{
                                bg: 'transparent',
                                border: 'none',
                                boxShadow: 'none',
                              }}
                              _hover={{ bg: 'transparent' }}
                              p={0}
                              mt={0}
                            />
                          </Box>
                        </VStack>
                        <Button
                          size="lg"
                          w={12}
                          h={12}
                          borderRadius="xl"
                          variant="outline"
                          onClick={() => setTotalSeats(Math.min(8, totalSeats + 1))}
                          disabled={totalSeats >= 8}
                          _hover={{ bg: theme.optionHoverBg }}
                          _disabled={{ opacity: 0.4, cursor: 'not-allowed' }}
                        >
                          <Text fontSize="xl" fontWeight="bold">
                            +
                          </Text>
                        </Button>
                      </HStack>
                      <Text fontSize="xs" color={theme.mutedColor} textAlign="center">
                        Maximum 8 seats available
                      </Text>
                    </VStack>
                  </Box>

                  {/* Price per Seat Card */}
                  <Box
                    p={8}
                    borderRadius="xl"
                    bg={theme.optionBg}
                    borderWidth="2px"
                    borderColor={theme.borderColor}
                    boxShadow="md"
                    _hover={{ boxShadow: 'lg', transform: 'translateY(-2px)' }}
                    transition="all 0.2s"
                  >
                    <VStack gap={4} align="stretch">
                      <HStack>
                        <Center w={10} h={10} borderRadius="lg" bg="green.500" color="white">
                          <DollarSign size={20} />
                        </Center>
                        <Text fontSize="lg" fontWeight="600">
                          Price per Seat
                        </Text>
                      </HStack>
                      <HStack justify="center" gap={4} py={2}>
                        <Button
                          size="lg"
                          w={12}
                          h={12}
                          borderRadius="xl"
                          variant="outline"
                          onClick={() => setPricePerSeat(Math.max(0, pricePerSeat - 5))}
                          disabled={pricePerSeat <= 0}
                          _hover={{ bg: theme.optionHoverBg }}
                          _disabled={{ opacity: 0.4, cursor: 'not-allowed' }}
                        >
                          <Text fontSize="xl" fontWeight="bold">
                            -
                          </Text>
                        </Button>
                        <VStack gap={0} align="center">
                          <HStack gap={1} justify="center">
                            <Text fontSize="lg" fontWeight="bold" color={theme.accentColor} pt={1}>
                              PKR
                            </Text>
                            <Box
                              minW="180px"
                              h={16}
                              borderRadius="xl"
                              bg={theme.accentColor}
                              color="white"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              <CustomInputField
                                noBorder
                                type="number"
                                value={pricePerSeat.toString()}
                                onChange={(e) => {
                                  const value = parseInt(e.target.value) || 0;
                                  if (value >= 0) {
                                    setPricePerSeat(value);
                                  }
                                }}
                                onBlur={(e) => {
                                  const value = parseInt(e.target.value) || 0;
                                  if (value < 0) setPricePerSeat(0);
                                  // Round to nearest 5 if user enters a value not divisible by 5
                                  if (value > 0 && value % 5 !== 0) {
                                    setPricePerSeat(Math.round(value / 5) * 5);
                                  }
                                }}
                                min={0}
                                step={50}
                                w="150px"
                                textAlign="center"
                                fontSize="2xl"
                                fontWeight="bold"
                                bg="transparent"
                                color="white"
                                border="none"
                                _focus={{
                                  bg: 'transparent',
                                  border: 'none',
                                  boxShadow: 'none',
                                }}
                                _hover={{ bg: 'transparent' }}
                                p={0}
                                mt={0}
                              />
                            </Box>
                          </HStack>
                        </VStack>
                        <Button
                          size="lg"
                          w={12}
                          h={12}
                          borderRadius="xl"
                          variant="outline"
                          onClick={() => setPricePerSeat(pricePerSeat + 50)}
                          _hover={{ bg: theme.optionHoverBg }}
                        >
                          <Text fontSize="xl" fontWeight="bold">
                            +
                          </Text>
                        </Button>
                      </HStack>
                      <Text fontSize="xs" color={theme.mutedColor} textAlign="center">
                        Adjust in PKR 50 increments
                      </Text>
                    </VStack>
                  </Box>
                </SimpleGrid>

                {/* Preferences Section */}
                <Box
                  maxW="900px"
                  mx="auto"
                  w="full"
                  p={8}
                  borderRadius="xl"
                  bg={theme.optionBg}
                  borderWidth="2px"
                  borderColor={theme.borderColor}
                  boxShadow="md"
                  _hover={{ boxShadow: 'lg', transform: 'translateY(-2px)' }}
                  transition="all 0.2s"
                >
                  <VStack gap={4} align="stretch">
                    <HStack>
                      <Center w={10} h={10} borderRadius="lg" bg="purple.500" color="white">
                        <Music size={20} />
                      </Center>
                      <Text fontSize="lg" fontWeight="600">
                        Trip Preferences
                      </Text>
                    </HStack>
                    <Text fontSize="sm" color={theme.mutedColor} mb={2}>
                      Let passengers know what's allowed in your vehicle
                    </Text>
                    <SimpleGrid columns={{ base: 2, md: 4 }} gap={3}>
                      <Box
                        p={4}
                        borderRadius="xl"
                        bg={musicAllowed ? theme.optionSelectedBg : 'transparent'}
                        borderWidth="2px"
                        borderColor={musicAllowed ? theme.accentColor : theme.borderColor}
                        cursor="pointer"
                        onClick={() => setMusicAllowed(!musicAllowed)}
                        _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                        transition="all 0.2s"
                        textAlign="center"
                      >
                        <VStack gap={2}>
                          <Center
                            w={12}
                            h={12}
                            borderRadius="lg"
                            bg={musicAllowed ? theme.accentColor : 'gray.200'}
                            color={musicAllowed ? 'white' : 'gray.600'}
                          >
                            <Music size={24} />
                          </Center>
                          <Text fontSize="sm" fontWeight={musicAllowed ? '600' : '500'}>
                            Music
                          </Text>
                          {musicAllowed && (
                            <Badge colorPalette="teal" fontSize="xs" borderRadius="full">
                              Allowed
                            </Badge>
                          )}
                        </VStack>
                      </Box>

                      <Box
                        p={4}
                        borderRadius="xl"
                        bg={petsAllowed ? theme.optionSelectedBg : 'transparent'}
                        borderWidth="2px"
                        borderColor={petsAllowed ? theme.accentColor : theme.borderColor}
                        cursor="pointer"
                        onClick={() => setPetsAllowed(!petsAllowed)}
                        _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                        transition="all 0.2s"
                        textAlign="center"
                      >
                        <VStack gap={2}>
                          <Center
                            w={12}
                            h={12}
                            borderRadius="lg"
                            bg={petsAllowed ? theme.accentColor : 'gray.200'}
                            color={petsAllowed ? 'white' : 'gray.600'}
                          >
                            <PawPrint size={24} />
                          </Center>
                          <Text fontSize="sm" fontWeight={petsAllowed ? '600' : '500'}>
                            Pets
                          </Text>
                          {petsAllowed && (
                            <Badge colorPalette="teal" fontSize="xs" borderRadius="full">
                              Allowed
                            </Badge>
                          )}
                        </VStack>
                      </Box>

                      <Box
                        p={4}
                        borderRadius="xl"
                        bg={smokingAllowed ? theme.optionSelectedBg : 'transparent'}
                        borderWidth="2px"
                        borderColor={smokingAllowed ? 'orange.500' : theme.borderColor}
                        cursor="pointer"
                        onClick={() => setSmokingAllowed(!smokingAllowed)}
                        _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                        transition="all 0.2s"
                        textAlign="center"
                      >
                        <VStack gap={2}>
                          <Center
                            w={12}
                            h={12}
                            borderRadius="lg"
                            bg={smokingAllowed ? 'orange.500' : 'gray.200'}
                            color={smokingAllowed ? 'white' : 'gray.600'}
                          >
                            <Cigarette size={24} />
                          </Center>
                          <Text fontSize="sm" fontWeight={smokingAllowed ? '600' : '500'}>
                            Smoking
                          </Text>
                          {smokingAllowed && (
                            <Badge colorPalette="orange" fontSize="xs" borderRadius="full">
                              Allowed
                            </Badge>
                          )}
                        </VStack>
                      </Box>

                      <Box
                        p={4}
                        borderRadius="xl"
                        bg={luggageSpace ? theme.optionSelectedBg : 'transparent'}
                        borderWidth="2px"
                        borderColor={luggageSpace ? theme.accentColor : theme.borderColor}
                        cursor="pointer"
                        onClick={() => setLuggageSpace(!luggageSpace)}
                        _hover={{ bg: theme.optionHoverBg, transform: 'translateY(-2px)' }}
                        transition="all 0.2s"
                        textAlign="center"
                      >
                        <VStack gap={2}>
                          <Center
                            w={12}
                            h={12}
                            borderRadius="lg"
                            bg={luggageSpace ? theme.accentColor : 'gray.200'}
                            color={luggageSpace ? 'white' : 'gray.600'}
                            fontSize="2xl"
                          >
                            🧳
                          </Center>
                          <Text fontSize="sm" fontWeight={luggageSpace ? '600' : '500'}>
                            Luggage
                          </Text>
                          {luggageSpace && (
                            <Badge colorPalette="teal" fontSize="xs" borderRadius="full">
                              Available
                            </Badge>
                          )}
                        </VStack>
                      </Box>
                    </SimpleGrid>
                  </VStack>
                </Box>
              </>
            )}

            {/* Description Section */}
            <Box
              maxW="900px"
              mx="auto"
              w="full"
              p={8}
              borderRadius="xl"
              bg={theme.optionBg}
              borderWidth="2px"
              borderColor={theme.borderColor}
              boxShadow="md"
              _hover={{ boxShadow: 'lg', transform: 'translateY(-2px)' }}
              transition="all 0.2s"
            >
              <VStack gap={3} align="stretch">
                <HStack>
                  <Center w={10} h={10} borderRadius="lg" bg="indigo.500" color="white">
                    <Text fontSize="lg">📝</Text>
                  </Center>
                  <Text fontSize="lg" fontWeight="600">
                    Additional Notes
                  </Text>
                  <Badge colorPalette="gray" fontSize="xs" ml="auto">
                    Optional
                  </Badge>
                </HStack>
                <CustomInputField
                  ref={descriptionRef}
                  label=""
                  type="textarea"
                  placeholder={
                    userType === 'driver'
                      ? 'Add any notes about your trip, vehicle, or pickup details...'
                      : 'Any specific requirements or notes for your travel...'
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onKeyDown={(e) => {
                    // For textarea, only advance on Ctrl+Enter or Cmd+Enter
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      advanceStep();
                    }
                  }}
                  rows={4}
                  mt={0}
                />
                <HStack fontSize="xs" color={theme.mutedColor}>
                  <Text>💡</Text>
                  <Text>
                    Press{' '}
                    <Text as="span" fontWeight="600">
                      Ctrl+Enter
                    </Text>{' '}
                    (or{' '}
                    <Text as="span" fontWeight="600">
                      Cmd+Enter
                    </Text>{' '}
                    on Mac) to continue
                  </Text>
                </HStack>
              </VStack>
            </Box>
          </VStack>
        )}

        {/* Step 5: Confirmation */}
        {currentStep === 5 && (
          <VStack gap={6} align="stretch">
            <VStack gap={2} textAlign="center">
              <Heading size="lg">Confirm Your Trip</Heading>
              <Text color={theme.mutedColor}>Review your trip details before submitting</Text>
            </VStack>

            <Box
              maxW="600px"
              mx="auto"
              w="full"
              p={6}
              borderRadius="xl"
              bg={theme.optionBg}
              borderWidth="1px"
              borderColor={theme.borderColor}
            >
              <VStack align="stretch" gap={4}>
                {/* Route */}
                <Box>
                  <Text fontSize="sm" color={theme.mutedColor} mb={2}>
                    Route
                  </Text>
                  <VStack align="stretch" gap={2}>
                    <HStack>
                      <Center w={6} h={6} borderRadius="full" bg="green.500" color="white" fontSize="xs" fontWeight="bold">
                        A
                      </Center>
                      <Text fontWeight="500">{origin?.address}</Text>
                    </HStack>
                    <Box pl={3} borderLeft="2px dashed" borderColor="gray.300" ml="9px" py={1}>
                      <ArrowRight size={16} color="gray" />
                    </Box>
                    <HStack>
                      <Center w={6} h={6} borderRadius="full" bg="red.500" color="white" fontSize="xs" fontWeight="bold">
                        B
                      </Center>
                      <Text fontWeight="500">{destination?.address}</Text>
                    </HStack>
                  </VStack>
                </Box>

                {/* User Type */}
                <Box>
                  <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                    Role
                  </Text>
                  <Badge colorPalette={userType === 'driver' ? 'green' : 'blue'} fontSize="md" px={3} py={1}>
                    {userType === 'driver' ? '🚗 Driver' : '👤 Passenger'}
                  </Badge>
                </Box>

                {/* Date & Time */}
                <Box>
                  <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                    Departure
                  </Text>
                  <Text fontWeight="500">
                    {departureDateTime
                      ? (() => {
                          try {
                            const date = new Date(departureDateTime);
                            const dateStr = date.toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            });
                            const timeStr = date.toLocaleTimeString('en-GB', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            });
                            return `${dateStr} at ${timeStr}`;
                          } catch {
                            // Fallback to original format if parsing fails
                            if (departureDateTime.includes('T')) {
                              const [datePart, timePart] = departureDateTime.split('T');
                              const [year, month, day] = datePart.split('-');
                              const time = timePart ? timePart.split(':').slice(0, 2).join(':') : '';
                              return time ? `${day}-${month}-${year} at ${time}` : `${day}-${month}-${year}`;
                            }
                            return departureDateTime;
                          }
                        })()
                      : 'Not set'}
                  </Text>
                </Box>

                {userType === 'driver' && (
                  <SimpleGrid columns={2} gap={4}>
                    <Box>
                      <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                        Seats
                      </Text>
                      <Text fontWeight="500">{totalSeats} available</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                        Price
                      </Text>
                      <Text fontWeight="500" color={theme.accentColor}>
                        PKR {pricePerSeat}/seat
                      </Text>
                    </Box>
                  </SimpleGrid>
                )}

                {/* Preferences */}
                {userType === 'driver' && (
                  <Box>
                    <Text fontSize="sm" color={theme.mutedColor} mb={2}>
                      Preferences
                    </Text>
                    <Flex gap={2} flexWrap="wrap">
                      {musicAllowed && <Badge colorPalette="teal">🎵 Music</Badge>}
                      {petsAllowed && <Badge colorPalette="teal">🐾 Pets OK</Badge>}
                      {smokingAllowed && <Badge colorPalette="orange">🚬 Smoking OK</Badge>}
                      {luggageSpace && <Badge colorPalette="teal">🧳 Luggage</Badge>}
                      {!musicAllowed && !petsAllowed && !smokingAllowed && !luggageSpace && (
                        <Text fontSize="sm" color={theme.mutedColor}>
                          None selected
                        </Text>
                      )}
                    </Flex>
                  </Box>
                )}

                {/* Vehicle Info */}
                {userType === 'driver' && vehicleSelection !== 'skip' && (
                  <Box>
                    <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                      Vehicle
                    </Text>
                    {vehicleSelection === 'existing' && self?.vehicle ? (
                      <Text fontWeight="500">
                        {self.vehicle.make} {self.vehicle.model}
                        {self.vehicle.year && ` (${self.vehicle.year})`}
                        {self.vehicle.color && ` - ${self.vehicle.color}`}
                        {self.vehicle.licensePlate && ` [${self.vehicle.licensePlate}]`}
                      </Text>
                    ) : vehicleSelection === 'new' && Object.keys(vehicleInfo).length > 0 ? (
                      <Text fontWeight="500">
                        {vehicleInfo.make} {vehicleInfo.model}
                        {vehicleInfo.year && ` (${vehicleInfo.year})`}
                        {vehicleInfo.color && ` - ${vehicleInfo.color}`}
                        {vehicleInfo.licensePlate && ` [${vehicleInfo.licensePlate}]`}
                      </Text>
                    ) : (
                      <Text fontSize="sm" color={theme.mutedColor}>
                        Not specified
                      </Text>
                    )}
                  </Box>
                )}

                {description && (
                  <Box>
                    <Text fontSize="sm" color={theme.mutedColor} mb={1}>
                      Notes
                    </Text>
                    <Text>{description}</Text>
                  </Box>
                )}
              </VStack>
            </Box>

            {/* Submit Notice */}
            <Box textAlign="center" maxW="500px" mx="auto">
              <Text fontSize="sm" color={theme.mutedColor}>
                By clicking &quot;Submit Trip&quot;, your trip will be saved as a draft. You&apos;ll need to sign in or
                create an account to publish it.
              </Text>
            </Box>
          </VStack>
        )}
      </Box>
    </Box>
  );
}
