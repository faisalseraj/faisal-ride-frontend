'use client'

import { Box, Text } from '@chakra-ui/react';
import React, { useEffect } from 'react';

import { CheckCircle } from 'lucide-react';
import { setCookie } from 'cookies-next/client';

const SuccessMessage: React.FC<{ token: any, user:any }> = (props) => {
  useEffect(() => {
    // Save the token in the database when the component mounts
    // localStorage.setItem('token', JSON.stringify(props.token));
    // localStorage.setItem('user', JSON.stringify(props.user));

    setCookie('token', JSON.stringify(props.token));
    setCookie('user', JSON.stringify(props.user));
  }, [props]);

  return (
    <Box
      backgroundColor="green.50"
      padding="20px"
      borderRadius="5px"
      display="flex"
      alignItems="center"
    >
      <CheckCircle color="green.500" style={{ marginRight: "10px" }} />
      <Text color="green.700">Your email has been successfully verified!</Text>
    </Box>
  );
};

export default SuccessMessage;

