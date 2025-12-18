'use client';

import { Box, Button, DialogTrigger, HStack, IconButton, Input, Text, VStack } from '@chakra-ui/react';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { deletePasskey, getPasskeysForPSP } from '@/app/_services/passkey.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toaster } from '@/components/ui/toaster';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

interface PasskeyRevealProps {
  pspId: string;
  towCompanyId: string;
  companyName?: string;
}

export const PasskeyReveal = ({ pspId, towCompanyId, companyName }: PasskeyRevealProps) => {
  const [open, setOpen] = useState(false);
  const [showPasskey, setShowPasskey] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [passkeyToDelete, setPasskeyToDelete] = useState<{ pspId: string; towCompanyId: string } | null>(null);
  const { self } = useSelf();
  const queryClient = useQueryClient();

  // Fetch passkeys for this PSP
  const { data: passkeys, isLoading } = useQuery({
    queryKey: ['passkeys', pspId],
    queryFn: () => getPasskeysForPSP(pspId),
    enabled: open,
  });

  // Delete passkey mutation
  const deletePasskeyMutation = useMutation({
    mutationFn: ({ pspId, towCompanyId }: { pspId: string; towCompanyId: string }) => deletePasskey(pspId, towCompanyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['passkeys', pspId] });
      toaster.create({
        title: 'Passkey deleted successfully',
        type: 'success',
        duration: 3000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error deleting passkey',
        description: error.message || 'Something went wrong',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleCopyPasskey = async (passkey: string, index: number) => {
    try {
      await navigator.clipboard.writeText(passkey);
      setCopiedIndex(index);
      toaster.create({
        title: 'Passkey copied to clipboard',
        type: 'success',
        duration: 2000,
      });
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      toaster.create({
        title: 'Failed to copy passkey',
        type: 'error',
        duration: 3000,
      });
    }
  };

  const handleDeletePasskey = (pspId: string, towCompanyId: string) => {
    setPasskeyToDelete({ pspId, towCompanyId });
    setIsDeleteOpen(true);
  };

  const confirmDeletePasskey = () => {
    if (passkeyToDelete) {
      deletePasskeyMutation.mutate(passkeyToDelete);
      setIsDeleteOpen(false);
      setPasskeyToDelete(null);
    }
  };

  const onDeleteClose = () => {
    setIsDeleteOpen(false);
    setPasskeyToDelete(null);
  };

  const currentPasskey = passkeys?.find((p) => p.towCompanyId === towCompanyId);

  return (
    <>
      <IconButton size="sm" variant="outline" colorPalette="blue" onClick={() => setOpen(true)}>
        <Eye size={16} style={{ marginRight: '8px' }} />
      </IconButton>
      <DialogComponent
        isOpen={open}
        onOpenChange={() => {
          setOpen(false);
        }}
        title={`Passkeys for ${companyName || 'Parking Space Provider'}`}
        size={'md'}
      >
        {' '}
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <Text>Loading passkeys...</Text>
          ) : passkeys && passkeys.length > 0 ? (
            <VStack gap={4} align="stretch">
              {passkeys.map((passkey, index) => (
                <Box key={passkey._id} p={4} border="1px solid" borderColor="gray.200" borderRadius="md" bg="gray.50">
                  <VStack gap={2} align="stretch">
                    <HStack justify="space-between">
                      <Text fontWeight="medium">Tow Company: {(passkey.towCompanyId as any)?.email}</Text>
                      <HStack gap={2}>
                        <IconButton
                          size="sm"
                          variant="outline"
                          aria-label="Toggle passkey visibility"
                          onClick={() => setShowPasskey(!showPasskey)}
                        >
                          {showPasskey ? <EyeOff size={16} /> : <Eye size={16} />}
                        </IconButton>
                        <IconButton
                          size="sm"
                          variant="outline"
                          aria-label="Copy passkey"
                          onClick={() => handleCopyPasskey(passkey.passkey, index)}
                        >
                          {copiedIndex === index ? <Check size={16} /> : <Copy size={16} />}
                        </IconButton>
                        {self?.userType === 'admin' && passkey.pspId && passkey.towCompanyId && typeof passkey.towCompanyId === 'string' && (
                          <Button
                            size="sm"
                            colorPalette="red"
                            variant="outline"
                            onClick={() => handleDeletePasskey(passkey.pspId!, passkey.towCompanyId as string)}
                            loading={deletePasskeyMutation.isPending}
                          >
                            Delete
                          </Button>
                        )}
                      </HStack>
                    </HStack>

                    <Box position="relative">
                      <Input
                        value={showPasskey ? passkey.passkey : '••••'}
                        readOnly
                        fontFamily="mono"
                        fontSize="lg"
                        textAlign="center"
                        fontWeight="bold"
                        pr="80px"
                      />
                      <Text
                        position="absolute"
                        right="8px"
                        top="50%"
                        transform="translateY(-50%)"
                        fontSize="sm"
                        color="gray.500"
                        onClick={() => setShowPasskey(!showPasskey)}
                      >
                        {showPasskey ? 'Visible' : 'Hidden'}
                      </Text>
                    </Box>

                    <Text fontSize="sm" color="gray.600">
                      Created: {new Date(passkey.createdAt).toLocaleDateString()}
                      {passkey.updatedAt !== passkey.createdAt && (
                        <span> • Updated: {new Date(passkey.updatedAt).toLocaleDateString()}</span>
                      )}
                    </Text>
                  </VStack>
                </Box>
              ))}
            </VStack>
          ) : (
            <Text color="gray.500" textAlign="center" py={8}>
              No passkeys found for this parking space provider.
            </Text>
          )}
        </div>
      </DialogComponent>

      {/* Delete Confirmation Dialog */}
      <DialogComponent
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteClose}
        title="Delete Passkey"
        size="sm"
      >
        <Text>
          Are you sure you want to delete this passkey? This action cannot be undone.
        </Text>

        <MainFooter mt={6}>
          <Button onClick={onDeleteClose}>
            Cancel
          </Button>
          <Button colorPalette="red" onClick={confirmDeletePasskey} ml={3}>
            Delete
          </Button>
        </MainFooter>
      </DialogComponent>
    </>
  );
};
