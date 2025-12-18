'use client'

import { Box, Text } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { useMemo, useState } from 'react';

import { AdminAuthScreen } from '../Signin/CentralizedSignIn';
import ContactSupportForm from './ContactForm';
import dynamic from 'next/dynamic';

const ConsistentFooter = dynamic(() => import('../ConsistentFooter'), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" />
  ),
  ssr: false
});

const ContactSupportPage = () => {
 
  return (
    <Box maxW={'100%'} mx="auto" minH="100vh" display="flex" flexDirection="column">
      <Box flex="1">
        { (
          <AdminAuthScreen
            noWelcome
            hidePartnerLogin
            title={"Contact Support"}
            subTitle={"We're here to assist you with reactivating your account. Please provide us with some details so we can better help you"}
            cardTitle={"Contact Support"}
          >
            <ContactSupportForm />
          </AdminAuthScreen>
        )}
      </Box>
    </Box>
  );
};


export default ContactSupportPage;
