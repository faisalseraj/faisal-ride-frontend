'use client';

import { Box, Stack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';
import { useChangeEmail, useRequestOTP } from '@/app/_hooks/useChangeEmail';

import ButtonComponent from '@/components/Buttons/Button';
import { DialogBody } from '@/components/ui/dialog';
import { Field } from '@chakra-ui/react';
import InputComponent from '@/components/Inputs/CustomInputField';
import { NewInputComponent } from '@/components/Inputs/OtpInputs';
import { useQueryClient } from '@tanstack/react-query';

const ChangeEmailOtpDialog = ({ onHide }: any) => {
  const [isOtpRequested, setIsOtpRequested] = useState(false);
  const onSuccess = () => {
    setIsOtpRequested(true);
  };
  const queryClient = useQueryClient();
  const { requestOTPForEmailChange, isLoading } = useRequestOTP(onSuccess);
  const { changeEmail, isLoading: isLoading2 } = useChangeEmail();
  //   const [isVisible, setIsVisible] = useState(false);
  // to re render the OTP input after incorrect attempt of otp
  const [otps, setOtps] = useState({ otpOld: '', otpNew: '' });

  //   const form = useForm({ resolver: yupResolver(schema) });
  //   const [error, setError] = useState<React.ReactNode | null>(null);
  //   const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    try {
      const { otpOld, otpNew } = otps;
      await changeEmail({ otpOld, otpNew, email: newEmail });
      onHide();
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[0] === 'self' || queryKey[1] === 'users';
        },
      });
    } catch (err) {
      console.log(err);
    }
  };
  const [newEmail, setNewEmail] = useState('');

  return (
    <Box maxW={'100%'} mx="auto">
      <DialogComponent
        size="md"
        isOpen={true}
        onOpenChange={() => {
          if (isLoading) return;
          onHide();
        }}
        title={'Enter the OTP sent to your email - in order to change your email'}
      >
        <DialogBody>
          <Stack gap={8} justifyContent={'flex-start'} alignItems={'flex-start'}>
            <Stack alignItems={'flex-end'} w={'100%'}>
              <InputComponent
                //   size={'sm'}
                label={'New Email'}
                type={'Please Enter your new Email'}
                placeholder={'Please Enter your new Email'}
                required
                disabled={isOtpRequested}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <ButtonComponent
                onClick={() => requestOTPForEmailChange({ email: newEmail })}
                isLoading={isLoading}
                disabled={!newEmail || isOtpRequested}
              >
                Request OTP
              </ButtonComponent>
            </Stack>

            {isOtpRequested && (
              <Fragment>
                <Field.Root>
                  <Field.Label color={'black'} fontWeight={'700'}>
                    Enter the OTP received on your old email
                  </Field.Label>

                  <NewInputComponent
                    // key={time}

                    //   isLoading={isLoading}
                    width={{ base: '60px', md: '65px', lg: '86px' }}
                    height={{ base: '60px', md: '65px', lg: '86px' }}
                    fontSize={{
                      base: 'large',
                      md: 'x-large',
                      lg: 'xxx-large',
                      xl: 'xxx-large',
                    }}
                    skipReset
                    otpColor="#ff6b6b"
                    onComplete={(details: any) => {
                      setOtps((prev) => ({
                        ...prev,
                        otpOld: details.valueAsString,
                      }));
                    }}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label color={'black'} fontWeight={'700'}>
                    Enter the OTP received on your new email
                  </Field.Label>

                  <NewInputComponent
                    // key={time}

                    //   isLoading={isLoading}
                    width={{ base: '60px', md: '65px', lg: '86px' }}
                    height={{ base: '60px', md: '65px', lg: '86px' }}
                    fontSize={{
                      base: 'large',
                      md: 'x-large',
                      lg: 'xxx-large',
                      xl: 'xxx-large',
                    }}
                    skipReset
                    otpColor="#ff6b6b"
                    onComplete={(details: any) => {
                      setOtps((prev) => ({
                        ...prev,
                        otpNew: details.valueAsString,
                      }));
                    }}
                  />
                </Field.Root>
              </Fragment>
            )}
          </Stack>
        </DialogBody>
        {otps.otpNew && otps.otpOld && (
          <MainFooter>
            <ButtonComponent  variant="secondary" onClick={onSubmit} isLoading={isLoading2}>
              Submit
            </ButtonComponent>
          </MainFooter>
        )}
      </DialogComponent>
    </Box>
  );
};

export default ChangeEmailOtpDialog;
