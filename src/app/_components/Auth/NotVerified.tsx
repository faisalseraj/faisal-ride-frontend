import { Alert, AlertIndicator, Stack } from "@chakra-ui/react";

import ButtonComponent from "@/components/Buttons/Button";
import { useResendVerificationEmail } from "@/app/_hooks/useResendVerificationEmail";
import { useSelf } from "@/app/_hooks/useSelf";

const AccountVerify = () => {
  const { self, selfLoading } = useSelf();
  const { resendVerificationEmail, updating } = useResendVerificationEmail();
  if (selfLoading) {
    return null;
  }
  return !self?.isVerified ? (
    <Stack gap="4">
      <Alert.Root title="Verify your account" status="warning">
        <Alert.Indicator>
          <AlertIndicator />
        </Alert.Indicator>
        <Alert.Content color="fg">
          <Alert.Title>
            To access all features, please verify your account
          </Alert.Title>
          <Alert.Description>
            We've sent you an email with a verification link. If you didn't
            receive it, click on the button below to resend the email
          </Alert.Description>
        </Alert.Content>
        <ButtonComponent
          className="btn-gray"
          alignSelf="center"
          fontWeight="medium"
          loading={updating}
          onClick={() => resendVerificationEmail()}
        >
          Resend Verification Email
        </ButtonComponent>
      </Alert.Root>
    </Stack>
  ) : null;
};

export default AccountVerify;
