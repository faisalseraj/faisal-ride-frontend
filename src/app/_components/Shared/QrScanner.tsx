import { Box, Center, IconButton } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import DialogComponent from '@/components/Modal/DialogComponent';
import { QrCode } from 'lucide-react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useColorModeValue } from '@/components/ui/color-mode';

const QrScanner = () => {
  const [showScanner, setShowScanner] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  
  // Theme colors
  const buttonBg = useColorModeValue('white', 'gray.800');
  const buttonHoverBg = useColorModeValue('gray.50', 'gray.700');
  const buttonBorder = useColorModeValue('gray.200', 'gray.600');
  const iconColor = useColorModeValue('gray.700', 'gray.300');
  const shadowColor = useColorModeValue('rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)');
  const scannerBg = useColorModeValue('gray.50', 'gray.900');
  const scannerBoxShadow = useColorModeValue(
    '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
  );
  // Pages where QR scanner should be HIDDEN
  const hiddenPages = [
    '/chat',
    '/tow-requests'
  ];
  
  // Check if current page should hide QR scanner
  useEffect(() => {
    const shouldHideScanner = hiddenPages.some(page => pathname.startsWith(page));
    setShouldShow(!shouldHideScanner);
  }, [pathname]);
  
  const onScan = (result: any) => {
    if (result[0]?.rawValue) {
      router.push(result[0].rawValue);
      //   window.open(result[0].rawValue, '_blank');
    }
    setShowScanner(false);
  };
  
  // Don't render if on hidden pages
  if (!shouldShow) return null;
  
  return (
    <Box>
      {/* QR Scanner Button - Better positioned and styled */}
      <Box 
        position="fixed" 
        bottom={{ base: 20, md: 8 }} 
        right={{ base: 4, md: 8 }} 
        zIndex={1000}
      >
        <IconButton
          aria-label="Scan QR Code"
          onClick={() => setShowScanner(!showScanner)}
          bg={buttonBg}
          color={iconColor}
          border="1px solid"
          borderColor={buttonBorder}
          borderRadius="full"
          size="lg"
          boxShadow={`0 4px 12px ${shadowColor}`}
          _hover={{
            bg: buttonHoverBg,
            transform: 'scale(1.05)',
          }}
          _active={{
            transform: 'scale(0.95)',
          }}
          transition="all 0.2s ease"
          title="Scan QR Code"
        >
          <QrCode size={24} />
        </IconButton>
      </Box>
      {showScanner && (
        <DialogComponent
          size="full"
          isOpen={true}
          onOpenChange={() => {
            setShowScanner(false);
          }}
          title="Scan QR Code"
        >
          <Center bg={scannerBg} minH="100vh">
            <Scanner
              onScan={onScan}
              sound
              styles={{
                container: {
                  width: '95vw',
                  height: '95vh',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: scannerBoxShadow
                },
                video: {
                  borderRadius: '12px',
                },
              }}
            />
          </Center>
        </DialogComponent>
      )}
    </Box>
  );
};

export default QrScanner;
