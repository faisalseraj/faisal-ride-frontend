'use client';

import { Alert, AlertIndicator } from '@chakra-ui/react'; // or use your own UI system

import { ReactNode } from 'react';

type CustomAlertProps = {
  title: string;
  description: string;
  status?: 'info' | 'warning' | 'success' | 'error';
  children?: ReactNode; // Action slot (button, link, etc.)
};

export const CustomAlert = ({ title, description, status = 'info', children, ...rest }: CustomAlertProps) => {
  return (
    <Alert.Root title={title} status={status} {...rest}>
      <Alert.Indicator>
        <AlertIndicator />
      </Alert.Indicator>
      <Alert.Content color="fg">
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>{description}</Alert.Description>
      </Alert.Content>
      {children && <div style={{ alignSelf: 'center' }}>{children}</div>}
    </Alert.Root>
  );
};
