import ReCAPTCHA from 'react-google-recaptcha';
import { useState } from 'react';

export const RecaptchaV2 = ({
  handleRecaptchaChange,
  size = 'normal',
}: {
  handleRecaptchaChange: (value?: string | null | undefined) => void;
  size?: 'normal' | 'compact' | 'invisible';
}) => {
  return (
    <ReCAPTCHA
      onExpired={handleRecaptchaChange}
      size={size ?? 'normal'}
      sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
      onChange={handleRecaptchaChange}
    />
  );
};

export const useRecaptcha = () => {
  const [recaptchaValue, setRecaptchaValue] = useState<string | null | undefined>(
    process.env.NEXT_PUBLIC_SERVER_TYPE === 'LOCAL' ? 'true' : 'false'
  );
  const [tries, setTries] = useState(0);
  const handleRecaptchaChange = (value?: string | null) => {
    setRecaptchaValue(value);
    if (!value) {
      setTries(tries + 1);
    }
  };

  return { recaptchaValue, handleRecaptchaChange, tries } as any;
};
