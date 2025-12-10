'use client';

import { Box, IconButton, Text } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { IReceiverDetails } from '@/app/_services/logs.service';
import { Mail } from 'lucide-react';

export const EmailView = ({
  recevierDetails,
  extraButton = true,
  defaultOpen = false,
  onClose,
}: {
  recevierDetails: IReceiverDetails;
  defaultOpen?: boolean;
  extraButton?: boolean;
  onClose?: any;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <Fragment>
      {/* {extraButton && ( */}
      <IconButton onClick={() => setIsOpen(!isOpen)}>
        <Mail />
      </IconButton>
      {/* )} */}
      {isOpen && (
        <DialogComponent
          size="xl"
          isOpen={isOpen}
          onOpenChange={() => {
            setIsOpen(!isOpen);
            onClose && onClose();
          }}
          title={'Email Content'}
        >
          <Box>
            {recevierDetails?.name && (
              <Box className="flex items-center justify-between border-b border-gray-300 pb-2 mb-2">
                <Text fontWeight="semibold">Name:</Text>
                <Text textTransform={'capitalize'}>{recevierDetails?.name || 'N/A'}</Text>
              </Box>
            )}
            {recevierDetails?.sentTo && (
              <Box className="flex items-center justify-between border-b border-gray-300 pb-2 mb-2">
                <Text fontWeight="semibold">Sent To:</Text>
                <Text>{recevierDetails?.sentTo}</Text>
              </Box>
            )}
            {recevierDetails?.isFailed !== undefined && (
              <Box className="flex items-center justify-between border-b border-gray-300 pb-2 mb-2">
                <Text fontWeight="semibold">Status:</Text>
                <Text textTransform={'capitalize'} className={recevierDetails?.isFailed ? 'text-red-500' : 'text-green-500'}>
                  {recevierDetails?.isFailed ? 'Failed' : 'Sent'}
                </Text>
              </Box>
            )}

            <Text
              as="p"
              fontSize="md"
              color="gray.600"
              className="block mt-4"
              textAlign="justify"
              dangerouslySetInnerHTML={{
                __html:
                  process.env.NEXT_PUBLIC_SERVER_TYPE === 'DEMO'
                    ? recevierDetails?.content
                    : recevierDetails?.content?.replace(/<a\s+[^>]*href="[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, '$1'),
              }}
            ></Text>
          </Box>
          <MainFooter mt={8}>
            <ButtonComponent w="100%" className="gradient-btn" bg="blue.500 !important" onClick={() => setIsOpen(false)}>
              Close{' '}
            </ButtonComponent>
          </MainFooter>
        </DialogComponent>
      )}
    </Fragment>
  );
};
