'use client';

import { Box, Center, Flex, HStack, Icon, IconButton, Image, Wrap } from '@chakra-ui/react';
import { Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import dynamic from 'next/dynamic';

// Dynamic imports for better performance
const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const DialogComponent = dynamic(() => import('@/components/Modal/DialogComponent'), {
  loading: () => (
    <Box h="400px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const DialogBody = dynamic(() => import('@/components/ui/dialog').then(mod => ({ default: mod.DialogBody })), {
  loading: () => (
    <Box h="300px" w="500px" bg="gray.50" borderRadius="md" />
  ),
  ssr: false
});

const UploadPage = ({ handleFormSubmit, isLoading, single, onFileUploadComplete }: any) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const preview = useMemo(() => {
    return files.map((file) => URL.createObjectURL(file));
  }, [files]);

  const [previewContent, setPreviewContent] = useState<string | undefined>(undefined);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const fileArray = Array.from(selected);
    // if (single && files.length + fileArray.length > 1) {
    //   toaster.create({
    //     title: 'Only one image is allowed',
    //     type: 'error',
    //   });
    //   return;
    // }
    if (single) {
      setFiles((prev) => [...fileArray]);
      onFileUploadComplete && onFileUploadComplete(fileArray[0]); // Call the callback with the single file
    } else {
      setFiles((prev) => [...prev, ...fileArray]);
    }
    e.target.value = ''; // clear input to allow re-uploading same file
  };

  const removeFile = (index: number) => {
    const updated = [...files];
    updated.splice(index, 1);
    setFiles(updated);
  };

  const handleFormSubmitIntenal = async (e: any) => {
    await handleFormSubmit(e, 'default', files);
  };
  return (
    <Box p={6}>
      <HStack alignItems="flex-start" justifyContent="space-between" spaceX={8}>
        <DialogComponent
          size="md"
          isOpen={previewContent !== undefined}
          onOpenChange={() => {
            setPreviewContent(undefined);
          }}
          title={'Image Preview'}
        >
          <DialogBody>
            <Image src={previewContent} alt="Preview" border="1px solid" borderColor="gray.300" borderRadius="lg" />
          </DialogBody>
        </DialogComponent>
        {/* Left Column: Upload & Buttons */}
        <Flex flex={1} flexDirection="column" position={'relative'}>
          <form encType="multipart/form-data">
            <Box
              border="2px dashed"
              borderColor="gray.300"
              p={8}
              borderRadius="md"
              textAlign="center"
              cursor="pointer"
              onClick={() => inputRef.current?.click()}
              bg="gray.50"
            >
              <Box mb={4}>
                {preview.length > 0 && (
                  <Wrap justifyContent={single ? 'center' : 'flex-start'}>
                    {preview.map((url, index) => (
                      <Box key={index} position="relative">
                        <IconButton
                          size="sm"
                          position="absolute"
                          top="-8"
                          _hover={{
                            transform: 'scale(1.5)',
                          }}
                          borderRadius={'50%'}
                          right="-2"
                          zIndex="2"
                          aria-label="Remove image"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeFile(index);
                          }}
                        >
                          <Trash2 color="red" size={12} />
                        </IconButton>
                        <Image
                          onClick={(event) => {
                            event.stopPropagation();
                            setPreviewContent(url);
                          }}
                          src={url}
                          alt={`Preview ${index}`}
                          maxW={single ? 300 : '100px'}
                          // h={'100px'}
                          border="1px solid"
                          borderColor="gray.300"
                          borderRadius="lg"
                        />
                      </Box>
                    ))}
                  </Wrap>
                )}
              </Box>
              <Center>
                <Box p={single && preview ? 4 : 20}>
                  <Icon justifySelf={'center'} boxSize={6} color="gray.400">
                    <Upload />
                  </Icon>
                  <Box mt={2}>Click or drag to upload image{single ? '' : 's'}</Box>
                  <Box fontSize="sm" color="gray.500">
                    .png, .jpg up to 5MB
                  </Box>
                </Box>
              </Center>
            </Box>
            {/* <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple={single ? false : true}
              hidden
              capture="environment" // opens camera directly on mobile
              onChange={handleFileChange}
              // disabled={availableNumberPlates?.length === 0}
            /> */}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple={single ? false : true}
              hidden
              onChange={handleFileChange}
            />
            {handleFormSubmit && (
              <Wrap justifyContent={'center'} mt={4}>
                <ButtonComponent
                  type="submit"
                  colorPalette="blue"
                  isLoading={isLoading}
                  onClick={(e) => handleFormSubmitIntenal(e)}
                  // disabled={availableNumberPlates?.length === 0}
                >
                  {!single ? 'Upload & Parse (Default)' : 'Crop License plate'}
                </ButtonComponent>
              </Wrap>
            )}
          </form>
        </Flex>

        {/* Right Column: Image Previews */}
      </HStack>
    </Box>
  );
};

export default UploadPage;
