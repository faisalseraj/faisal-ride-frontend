import { Box, Center, Image, Text } from '@chakra-ui/react';

import { BeatLoader } from 'react-spinners';
import ButtonComponent from '@/components/Buttons/Button';
import { saveAs } from 'file-saver';
import { useParkingSpaceProvider } from '@/app/_hooks/useParkingSpaceProvider';
import { useState } from 'react';

export const ParkingSpaceProviderQrCode = ({ id }: { id: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { data, isLoading: isFetching } = useParkingSpaceProvider(id);

  const downloadQrCode = async () => {
    setIsLoading(true);
    if (data?.qrcode) {
      try {
        const response = await fetch(data?.qrcode);
        const blob = await response.blob();
        saveAs(blob, id + '_qrcode.png');
      } catch (error) {
        console.error('Failed to download QR code:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Box
      borderWidth="2px"
      borderStyle="dashed"
      borderColor="gray.400"
      borderRadius="2xl"
      p={6}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      shadow="md"
      bg="white"
      maxW="sm"
      mx="auto"
    >
      <Text fontSize="lg" fontWeight="semibold" mb={4}>
        Scan to Access Parking
      </Text>

      <Box bg="white" borderRadius="xl" p={4} borderWidth="1px" borderColor="gray.200" shadow="sm" mb={4}>
        {isFetching ? (
          <Center boxSize={'200px'}>
            <BeatLoader />
          </Center>
        ) : (
          <Image src={data?.qrcode} alt="Qr code not available" boxSize="200px" objectFit="contain" />
        )}
      </Box>

      <ButtonComponent isLoading={isLoading} onClick={downloadQrCode} variant="secondary">
        Download QR Code
      </ButtonComponent>
    </Box>
  );
};
