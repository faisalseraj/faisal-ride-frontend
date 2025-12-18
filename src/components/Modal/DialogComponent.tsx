import { CloseButton, DialogCloseTrigger, DialogFooter, Drawer, DrawerFooter, useBreakpointValue } from '@chakra-ui/react';
import { DialogBody, DialogContent, DialogHeader, DialogRoot, DialogTitle } from '@/components/ui/dialog';
import {
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerRoot,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useEffect, useState } from 'react';

import { useColorModeValue } from '@/components/ui/color-mode';

interface DialogProps {
  isOpen: boolean;
  onOpenChange: (details: any) => void;
  title: string | React.ReactNode;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'xs' | 'cover' | 'full';
}

const DialogComponent: React.FC<DialogProps> = ({ isOpen, onOpenChange, title, children, size = 'md' }) => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <DialogRoot open={isOpen} onOpenChange={onOpenChange} size={size}>
      <DialogContent background={bgColor} maxH="90vh" overflow="hidden" display="flex" flexDirection="column">
        <DialogHeader display={'flex'} justifyContent={'space-between'} alignItems={'center'} flexShrink={0}>
          <DialogTitle fontSize={'24px'} fontWeight={'700'} color={textColor}>
            {title}
          </DialogTitle>
          <DialogCloseTrigger mt={-2} asChild>
            <CloseButton />
          </DialogCloseTrigger>
        </DialogHeader>
        <DialogBody overflow="auto" flex="1" minH={0}>{children}</DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

const DrawerComponent: React.FC<DialogProps> = ({ isOpen, onOpenChange, title, children, size = 'md' }) => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <DrawerRoot  open={isOpen} onOpenChange={onOpenChange} placement={'bottom'} >
        <Drawer.Backdrop  />

      <DrawerContent  borderTopRadius={'4xl'} background={bgColor} maxH="90vh" overflow="hidden" display="flex" flexDirection="column">
        <DrawerHeader display={'flex'} justifyContent={'space-between'} alignItems={'center'} flexShrink={0}>
          <DrawerTitle fontSize={{md:'24px', base:'20px'}} fontWeight={'700'} color={textColor}>
            {title}
          </DrawerTitle>
          <DrawerCloseTrigger mt={4}>
            <CloseButton />
          </DrawerCloseTrigger>
        </DrawerHeader>
        <DrawerBody overflow="auto" flex="1" minH={0}>{children}</DrawerBody>
      </DrawerContent>
    </DrawerRoot>
  );
};

const MainDialog: React.FC<DialogProps> = (props) => {
  const isMobile = useBreakpointValue({ base: true, md: false });

  if (isMobile) {
    return <DrawerComponent {...props} />;
  } else {
    return <DialogComponent {...props} />;
  }
};

export const MainFooter = ({ children, ...rest }: any) => {
  const isMobile = useBreakpointValue({ base: true, md: false });

  const [showFooter, setShowFooter] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowFooter(true);
    }, 20);

    return () => clearTimeout(timeout);
  }, []);


  if (isMobile) {
    return showFooter ? <DrawerFooter {...rest}>{children}</DrawerFooter> : <></>;
  } else {
    return showFooter ? <DialogFooter mt={4} {...rest}>{children}</DialogFooter> : <></>;
  }
};
export default MainDialog;
