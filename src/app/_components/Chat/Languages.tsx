import { Box, Text } from "@chakra-ui/react";

import { SelectAsync } from "@/components/Inputs/SelectInput";

export const Languages = ({ onChange, label }: any) => {
  const options = [
    { value: "english", label: "English" },
    { value: "french", label: "French" },
    { value: "spanish", label: "Spanish" },
    { value: "german", label: "German" },
  ];

  const promiseOptions = () =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve(options);
      }, 1000);
    });

  return (
    <SelectAsync label={label} options={promiseOptions} onChange={onChange}  />
  );
};
