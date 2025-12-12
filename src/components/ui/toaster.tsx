'use client';

import { Toaster as ChakraToaster, Portal, Stack, Toast, createToaster } from '@chakra-ui/react';

import LinearDottedLoadingIndicator from '@/app/_components/LinearLoader';
import Link from 'next/link';

export const toaster = createToaster({
  placement: 'bottom-end',
  pauseOnPageIdle: true,
});

export const Toaster = () => {
  return (
    <Portal>
      <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
        {(toast) => {
          type ToastLink = { href: string; label?: string; prefetch?: boolean } | undefined;
          const link = (toast as unknown as { link?: ToastLink }).link;
          return (
            <Toast.Root width={{ md: 'sm' }}>
              {toast.type === 'loading' ? <LinearDottedLoadingIndicator /> : <Toast.Indicator />}
              <Stack gap="1" flex="1" maxWidth="100%">
                {toast.title && <Toast.Title>{toast.title}</Toast.Title>}
                {toast.description && <Toast.Description>{toast.description}</Toast.Description>}
                {link && link.href && (
                  <Link href={link.href} prefetch={link.prefetch ?? true}>
                    {link.label ?? 'Open'}
                  </Link>
                )}
              </Stack>
              {toast.action && <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger>}
              {<Toast.CloseTrigger />}
            </Toast.Root>
          );
        }}
      </ChakraToaster>
    </Portal>
  );
};
