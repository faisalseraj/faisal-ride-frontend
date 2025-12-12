import { generateParkingQRCode } from '../_services/book-parking.service';
import { useQuery } from '@tanstack/react-query';

export const useParkingSpaceProvider = (id: string) => {
  const { isLoading, isFetching, isSuccess, isError, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['psp qr code', id],
    queryFn: async () => await generateParkingQRCode(id),

    staleTime: Infinity,
    enabled: Boolean(id),
  });
  return {
    isLoading,
    isFetching,
    isSuccess,
    isError,
    data,
  };
};


