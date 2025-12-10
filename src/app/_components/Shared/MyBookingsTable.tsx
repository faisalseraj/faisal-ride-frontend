'use client';

import 'reactflow/dist/style.css';

import { Badge, Box, HStack, IconButton, SimpleGrid, Stack, Text, Wrap } from '@chakra-ui/react';
import { Card, CardBody, CardFooter, CardHeader } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useEffect, useState } from 'react';
import { IBookParking, queryBookings, updateBooking } from '@/app/_services/book-parking.service';
import ReactFlow, { Background, Controls } from 'reactflow';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { BookingFilter } from '../Forms/Filters';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { IUserType } from '@/app/_types';
import InputComponent from '@/components/Inputs/CustomInputField';
import { bookingFields } from '../constants/TableFields';
import { toaster } from '@/components/ui/toaster';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useSearchParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export function MyBookings() {
  const { self } = useSelf();
  const [page, setPage] = useState(1);
  const [isListView, setIsListView] = useState(true);
  const [filter, setFilter] = useState({});
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(10000);
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const type = searchParams.get('type');
  const [activeBooking, setActiveBooking] = useState<any | null>(null);
  const [modalType, setModalType] = useState<'extend' | 'preview' | null>(null);
  const [hours, setHours] = useState<number>(1);

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading } = useQuery({
    queryKey: ['all bookings companies', 'users', page, limit, filter, debouncedSearch],
    queryFn: async () => {
      const data = await queryBookings({
        page,
        limit,
        ...filter,
        ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
      });
      return data;
    },
  });

  const queryClient = useQueryClient();

  const { mutate: extendBooking, isPending } = useMutation({
    mutationFn: async () => {
      if (!activeBooking) return;

      if (activeBooking.status !== 'ONGOING') {
        toaster.create({
          title: 'Booking Not Ongoing',
          description: 'You can only extend ongoing bookings.',
          type: 'error',
          duration: 4000,
        });
        return;
      }

      if (!hours || hours < 1) {
        toaster.create({
          title: 'Invalid Hours',
          description: 'Please enter a valid number of hours to extend.',
          type: 'error',
          duration: 4000,
        });
        return;
      }

      return await updateBooking(activeBooking.id, { extendedHours: hours });
    },
    onSuccess: () => {
      toaster.create({
        title: 'Booking Extended',
        description: `Your booking has been extended by ${hours} hour(s).`,
        type: 'success',
        duration: 4000,
      });

      handleClose();
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[1] === 'users',
      });
    },
    onError: (error) => {
      toaster.create({
        title: 'Extension Failed',
        description: error.message || 'Something went wrong',
        type: 'error',
        duration: 4000,
      });
    },
  });

  const handleClose = () => {
    setActiveBooking(null);
    setModalType(null);
    setHours(1);
    const newUrl = `${window.location.pathname}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handleExtendClick = (booking: any) => {
    setActiveBooking(booking);
    setModalType('extend');
    const newUrl = `${window.location.pathname}?type=extend&bookingId=${booking.id}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handlePreviewClick = (booking: any) => {
    setActiveBooking(booking);
    setModalType('preview');
    const newUrl = `${window.location.pathname}?type=preview&bookingId=${booking.id}`;
    window.history.replaceState({}, '', newUrl);
  };

  useEffect(() => {
    if (bookingId && type) {
      const booking = data?.results?.find((b: any) => b.id === bookingId);
      if (booking) {
        setActiveBooking(booking);
        setModalType(type as 'extend' | 'preview');
      }
    } else {
      setActiveBooking(null);
      setModalType(null);
    }
  }, [data, bookingId, type]);

  return (
    <Fragment>
      <HStack mb={4} justifyContent={'flex-end'} w="100%">
        <ButtonComponent bg="gray.600" onClick={() => setIsListView(!isListView)} float={'right'}>
          {isListView ? 'Switch to Grid' : 'Switch to List'}
        </ButtonComponent>
      </HStack>
      {isListView ? (
        <CustomTable
          tableId="my-bookings-table"
          resizable={true}
          fields={bookingFields()[0].fields}
          items={data?.results ?? []}
          isLoading={isLoading}
          action={(data: any) => {
            return (
              <HStack>
                {self?.id?.toString() === data?.bookedById.id && data.status === 'ONGOING' && (
                  <ButtonComponent
                    bg="gray.600"
                    color="white"
                    w="100%"
                    onClick={() => handlePreviewClick(data)}
                    _hover={{ bg: 'gray.700' }}
                  >
                    Extend Booking
                  </ButtonComponent>
                )}

                <ButtonComponent
                  bg="gray.600"
                  color="white"
                  w="100%"
                  onClick={() => handleExtendClick(data)}
                  _hover={{ bg: 'gray.700' }}
                >
                  Preview
                </ButtonComponent>
              </HStack>
            );
          }}
        />
      ) : (
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3 }} // responsive column count
          gap={8} // gap between cards
          alignItems="stretch"
        >
          {data?.results?.map((booking: any) => (
            <BookingCard
              key={booking.id}
              data={booking}
              userType={self?.userType as IUserType}
              onExtendClick={() => handleExtendClick(booking)}
              onCardClick={() => handlePreviewClick(booking)}
            />
          ))}
        </SimpleGrid>
      )}

      {/* Shared Modal */}
      {activeBooking && modalType === 'extend' && (
        <DialogComponent size="md" isOpen={true} onOpenChange={handleClose} title="Extend Booking">
          <Text mb={2}>Enter number of hours to extend:</Text>
          <InputComponent
            label="Enter number of hours you want to extend"
            type="number"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
          />
          <MainFooter>
            <ButtonComponent
              className="gradient-btn"
              bg="blue.500 !important"
              onClick={() => extendBooking()}
              disabled={!hours}
              isLoading={isPending}
            >
              Submit
            </ButtonComponent>
          </MainFooter>
        </DialogComponent>
      )}

      {activeBooking && modalType === 'preview' && (
        <DialogComponent size="lg" isOpen={true} onOpenChange={handleClose} title="Booking Preview">
          <Stack gap={3}>
            {bookingFields()[0].fields.map((field) => {
              const rawValue = field.key.split('.').reduce((acc: any, k: string) => acc?.[k], activeBooking);
              const value = field.renderValue ? field.renderValue(rawValue, activeBooking) : rawValue;
              return (
                <HStack key={field.key} justify="space-between" align="center">
                  <Text fontWeight="medium" color="gray.600">
                    {field.label}
                  </Text>
                  {field.key === 'status' ? (
                    <Badge
                      colorPalette={value === 'COMPLETED' ? 'green' : value === 'ONGOING' ? 'yellow' : 'red'}
                      px={2}
                      py={1}
                      borderRadius="md"
                    >
                      {value}
                    </Badge>
                  ) : field.key === 'bookedById' && value ? (
                    <Stack gap={0} align="flex-end">
                      <Text fontWeight="semibold">{value.fullName}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {value.email}
                      </Text>
                    </Stack>
                  ) : (
                    <Text fontWeight="semibold" textAlign="right">
                      {value ?? '-'}
                    </Text>
                  )}{' '}
                </HStack>
              );
            })}

            <Box>
              <Text fontWeight="bold" mb={2}>
                Booking Chain
              </Text>
              <BookingGraph booking={activeBooking} handlePreviewClick={handlePreviewClick} />
            </Box>
          </Stack>
        </DialogComponent>
      )}
    </Fragment>
  );
}

interface BookingCardProps {
  data: IBookParking;
  userType: IUserType;
  onExtendClick: () => void;
  onCardClick: () => void;
}

export const BookingCard = ({ data, userType, onExtendClick, onCardClick }: BookingCardProps) => {
  const fields = bookingFields()[0].fields;
  const { self } = useSelf();
  return (
    <Card.Root
      color="gray.600"
      borderWidth="1px"
      borderRadius="2xl"
      shadow="md"
      p={4}
      bg="white"
      maxW="lg"
      mx="auto"
      // my={4}
      onClick={onCardClick} // whole card clickable
      cursor="pointer"
    >
      <CardHeader>
        <Text fontSize="xl" fontWeight="bold">
          Booking Details{' '}
          <Text as="span" fontSize="sm" color="gray.500">
            (ID: {data?.id})
          </Text>
        </Text>
      </CardHeader>

      <Box mt={2} border={'1px solid lightgray'} />

      <CardBody>
        <Stack gap={3}>
          {fields.map((field) => {
            const rawValue = field.key.split('.').reduce((acc: any, k: string) => acc?.[k], data);
            const value = field.renderValue ? field.renderValue(rawValue, data) : rawValue;

            return (
              <HStack key={field.key} justify="space-between" align="center" alignItems="flex-start">
                <Text fontWeight="medium" color="gray.600" minW="100px">
                  {field.label}
                </Text>

                {field.key === 'status' ? (
                  <Badge
                    colorPalette={value === 'COMPLETED' ? 'green' : value === 'ONGOING' ? 'yellow' : 'red'}
                    px={2}
                    py={1}
                    borderRadius="md"
                  >
                    {value}
                  </Badge>
                ) : field.key === 'bookedById' && value ? (
                  <Stack gap={0} align="flex-end">
                    <Text fontWeight="semibold">{value.fullName}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {value.email}
                    </Text>
                  </Stack>
                ) : (
                  <Text fontWeight="semibold" textAlign="right">
                    {value ?? '-'}
                  </Text>
                )}
              </HStack>
            );
          })}
        </Stack>
      </CardBody>
      {self?.id?.toString() === data?.bookedById.id && (
        <CardFooter justifyContent="flex-end" onClick={(e) => e.stopPropagation()}>
          {data.status === 'ONGOING' && (
            <ButtonComponent bg="gray.600" color="white" w="100%" onClick={onExtendClick} _hover={{ bg: 'gray.700' }}>
              Extend Booking
            </ButtonComponent>
          )}
        </CardFooter>
      )}
    </Card.Root>
  );
};

export function BookingGraph({ booking, handlePreviewClick }: { booking: IBookParking; handlePreviewClick: any }) {
  const nodes = [
    ...(booking.previousBookingIds || []).map((prev, idx) => ({
      id: `prev-${idx}`,
      data: { label: `Prev: ${prev?.id}`, booking: prev },
      position: { x: -200 * (idx + 1), y: 0 },

      style: { border: '1px solid gray', borderRadius: 8, padding: 10, background: '#f9fafb' },
    })),
    {
      id: 'current',
      data: { label: `Booking ${booking?.id}`, booking },
      position: { x: 0, y: 0 },
      style: { border: '2px solid blue', borderRadius: 8, padding: 10, background: '#e0f2fe' },
    },
    booking.nextBookingId && {
      id: 'next',
      data: { label: `Next: ${booking.nextBookingId?.id}`, booking: booking.nextBookingId },
      position: { x: 200, y: 0 },
      style: { border: '1px solid gray', borderRadius: 8, padding: 10, background: '#f9fafb' },
    },
  ].filter((it) => it?.id);

  const edges = [
    ...(booking.previousBookingIds || []).map((prev, idx) => ({
      id: `e-prev-${idx}-current`,
      source: `prev-${idx}`,
      target: 'current',
    })),
    booking.nextBookingId && {
      id: 'e-current-next',
      source: 'current',
      target: 'next',
    },
  ].filter((it) => it?.id);

  return (
    <div style={{ height: 300, width: '100%' }}>
      <ReactFlow
        nodes={nodes as any}
        edges={edges as any}
        fitView
        onNodeClick={(event, node) => {
          console.log('Clicked node:', node.id, node.data);
          // e.g. open modal, set activeBooking, navigate
          handlePreviewClick(node.data?.booking);
        }}
      >
        <Background />
        {/* <Controls /> */}
      </ReactFlow>
    </div>
  );
}
