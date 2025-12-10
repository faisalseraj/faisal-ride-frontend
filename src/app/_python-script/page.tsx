'use client';

import { Box, Button, Flex, HStack, Heading, IconButton, Image, Input, Spinner, Text, VStack, Wrap } from '@chakra-ui/react';
import { useMemo, useRef, useState } from 'react';

import { Trash2 } from 'lucide-react';
import { Upload } from 'lucide-react';
import dynamic from 'next/dynamic';
import { toaster } from '@/components/ui/toaster';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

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

const InputComponent = dynamic(() => import('@/components/Inputs/CustomInputField'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const DialogBody = dynamic(() => import('@/components/ui/dialog').then(mod => ({ default: mod.DialogBody })), {
  loading: () => (
    <Box h="300px" w="500px" bg="gray.50" borderRadius="md" />
  ),
  ssr: false
});

const API_URL = 'http://127.0.0.1:8000/alpr'; // Change as needed
const API_KEY = 'my-secret-api-key';

const UploadPage = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [previewContent, setPreviewContent] = useState<boolean>(false);
  const [options, setOptions] = useState<any>({
    hasCroppedImages: false,
    hasHighlightedImages: false,
  });

  const previews = useMemo(() => {
    return files.map((file) => URL.createObjectURL(file));
  }, [files]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const fileArray = Array.from(selected);
    setFiles((prev) => [...prev, ...fileArray]);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    const updated = [...files];
    updated.splice(index, 1);
    setFiles(updated);
  };

  const handleSubmit = async () => {
    if (!files.length) {
      toaster.create({ title: 'Please upload at least one image.', type: 'warning' });
      return;
    }

    setIsLoading(true);
    setResults([]);

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    // formData.append('hasCroppedImages', options.hasCroppedImages);
    // formData.append('hasHighlightedImages', options.hasHighlightedImages);

    try {
      const res = await fetch(
        `${API_URL}?hasCroppedImages=${options.hasCroppedImages}&hasHighlightedImages=${options.hasHighlightedImages}`,
        {
          method: 'POST',
          headers: {
            'x-api-key': API_KEY,
          },
          body: formData,
        }
      );

      if (!res.ok) throw new Error('Server Error');

      const data = await res.json();
      setPreviewContent(true);
      setResults(data);
    } catch (err: any) {
      toaster.create({
        title: 'Upload failed',
        description: err.message,
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (  
    <>
      <PageSEO page="_python-script" />
      
    <Box p={6}>
      <Heading mb={6}>Upload License Plate Images</Heading>
      <HStack gap={8} justifyContent={'flex-start'} alignItems={'flex-start'}>
        <Box>
          <InputComponent
            label="Show croped images"
            type="switch"
            value={options.hasCroppedImages}
            onChange={() => setOptions((opt: any) => ({ ...opt, hasCroppedImages: !opt.hasCroppedImages }))}
          />
        </Box>
        <Box>
          <InputComponent
            label="Show highlighted images"
            type="switch"
            value={options.hasHighlightedImages}
            onChange={() => setOptions((opt: any) => ({ ...opt, hasHighlightedImages: !opt.hasHighlightedImages }))}
          />
        </Box>
      </HStack>
      {/* Upload Section */}
      <Box
        border="2px dashed"
        borderColor="gray.300"
        p={6}
        borderRadius="md"
        textAlign="center"
        cursor="pointer"
        onClick={() => inputRef.current?.click()}
        bg="gray.50"
      >
        <Wrap justify="center" gap={8} mb={8}>
          {previews.map((url, index) => (
            <Box key={index} position="relative">
              <IconButton
                size="sm"
                position="absolute"
                top="-8"
                right="-2"
                zIndex="2"
                borderRadius="full"
                aria-label="Remove"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
              >
                <Trash2 color="red" fontSize="xs" />
              </IconButton>
              <Image
                src={url}
                alt={`Preview ${index}`}
                maxW="100px"
                h="100px"
                border="1px solid"
                borderColor="gray.300"
                borderRadius="lg"
              />
            </Box>
          ))}
        </Wrap>

        <VStack>
          <Upload size={32} color="gray" />
          <Text>Click or drag to upload</Text>
          <Text fontSize="sm" color="gray.500">
            PNG, JPG up to 5MB
          </Text>
        </VStack>

        <Input type="file" accept="image/*" multiple hidden ref={inputRef} onChange={handleFileChange} />
      </Box>

      <Flex justify="center" mt={4} gap={8}>
        <ButtonComponent disabled={files.length === 0} onClick={handleSubmit} isLoading={isLoading}>
          Submit to ALPR API
        </ButtonComponent>
        {results?.length > 0 && (
          <ButtonComponent bg='green.600' onClick={() => setPreviewContent(true)} isLoading={isLoading}>
            Show Previous Result
          </ButtonComponent>
        )}
      </Flex>

      {/* Results Display */}
      <Box mt={10}>
        <DialogComponent
          size="xl"
          isOpen={previewContent}
          onOpenChange={() => {
            setPreviewContent(false);
          }}
          title={'Image Preview'}
        >
          <DialogBody>
            {results.map((res, idx) => (
              <Box key={idx} borderWidth="1px" p={4} borderRadius="lg" mb={6}>
                <Text fontWeight="bold">File: {res.filename}</Text>
                {res.error ? (
                  <Text color="red.500">Error: {res.error}</Text>
                ) : (
                  <>
                    <HStack gap={4} mt={4} wrap="wrap">
                      {res.annotated_image_base64 && (
                        <VStack>
                          <Text fontSize="sm">Highlighted</Text>
                          <Image
                            src={`data:image/png;base64,${res.annotated_image_base64}`}
                            alt="Annotated"
                            maxW="700px"
                            border="1px solid"
                            borderColor="gray.300"
                          />
                        </VStack>
                      )}
                    </HStack>

                    <Box mt={4}>
                      {res.ocr_results?.length > 0 ? (
                        res.ocr_results.map((ocr: any, i: number) => (
                          <HStack key={i} gap={6}>
                            {ocr.cropped_plate_base64 && (
                              <VStack>
                                <Text fontSize="sm">Cropped Plate</Text>
                                <Image
                                  src={`data:image/png;base64,${ocr.cropped_plate_base64}`}
                                  alt="Cropped"
                                  w="200px"
                                  border="1px solid"
                                  borderColor="gray.300"
                                />
                              </VStack>
                            )}
                            <VStack>
                              <Text>
                                Plate: <strong>{ocr.plate_text}</strong>
                              </Text>
                              <Text color="gray.600">Confidence: {ocr.confidence.toFixed(2)}</Text>
                            </VStack>{' '}
                          </HStack>
                        ))
                      ) : (
                        <Text>No license plate detected.</Text>
                      )}
                    </Box>
                  </>
                )}
              </Box>
            ))}
          </DialogBody>
        </DialogComponent>
      </Box>
    </Box>
    </>
  );
};

export default UploadPage;
