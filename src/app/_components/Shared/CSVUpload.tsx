'use client';

import { Box, FileUpload, Icon } from '@chakra-ui/react';

import React from 'react';
import { Upload } from 'lucide-react';

export const MultipleCSVUpload = ({ handleFileChange }: any) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files?.length === 1) {
      handleFileChange(e);
      e.target.value = ''; // reset the input to prevent firing the event twice
    }
  };
  return (
    <FileUpload.Root maxW="full" alignItems="stretch" maxFiles={10} border={'1px dotted gray'} borderRadius={'8px'}>
      <FileUpload.HiddenInput type="file" name="file" accept=".csv" required onChange={handleChange} />{' '}
      <FileUpload.Dropzone bg="gray.100">
        <Icon size="md" color="fg.muted">
          <Upload />
        </Icon>
        <FileUpload.DropzoneContent>
          <Box>Drag and drop CSV file here</Box>
          <Box color="fg.muted">CSV file</Box>
        </FileUpload.DropzoneContent>
      </FileUpload.Dropzone>
      {/* <FileUpload.List clearable /> */}
    </FileUpload.Root>
  );
};
