'use client';

// This component is a placeholder for backwards compatibility
// The original TowCompanySelect was for tow company management which is not used in Faisal Ride

import { Box, Text } from '@chakra-ui/react';

interface SelectTowCompanyProps {
  value?: string;
  onChange?: (value: string) => void;
  isDisabled?: boolean;
  [key: string]: any;
}

const SelectTowCompany: React.FC<SelectTowCompanyProps> = (props) => {
  // This component is deprecated and kept for backwards compatibility
  return null;
};

export default SelectTowCompany;

