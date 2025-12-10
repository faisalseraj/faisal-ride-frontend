'use client';

import { AiToolSelect, OcrModalSelect } from './SystemSettingsSelects';
import { Box, Card, Flex, Text } from '@chakra-ui/react';
import { FormProvider, useForm } from 'react-hook-form';
import { Fragment, useState } from 'react';
import { getSystemSettings, updateSystemSettings } from '@/app/_services/systemSettings.service';

import ButtonComponent from '@/components/Buttons/Button';
import { toaster } from '@/components/ui/toaster';
import { useQuery } from '@tanstack/react-query';

const RenderSettingRow = ({
  label,
  registerName,
  apiValue,
  SelectComponent,
  dataFromAPI,
  setValue,
}: {
  label: string;
  apiValue: string;
  registerName: string;
  SelectComponent: any;
  dataFromAPI: any;
  setValue: any;
}) => {
  return (
    <Flex flexDirection="row" gap={4} w={'100%'} alignItems={'flex-end'}>
      <Box flexBasis="33.33%">
        <Text>{label}</Text>
      </Box>
      <Box flexBasis="33.33%" textAlign="center">
        <Text textTransform={'capitalize'}>{apiValue}</Text>
      </Box>
      <Box flexBasis="33.33%">
        <SelectComponent
          label={`Select ${label}`}
          key={dataFromAPI?.[registerName]}
          onChange={(value: any) => setValue(registerName as any, value)}
          defaultValue={{ label: dataFromAPI?.[registerName]?.toUpperCase(), value: dataFromAPI?.[registerName] }}
        />
      </Box>
    </Flex>
  );
};
export function SystemSettingsPreview() {
  const form = useForm({
    defaultValues: {
      mainOCRTool: {} as any,
      reasoningTool: {} as any,
      secondaryOCRTool: {} as any,
    },
  });
  const { handleSubmit, setValue, getValues } = form;
  const [isLoading, setIsLoading] = useState(false);
  const {
    data: dataFromAPI,
    refetch,
    error,
  } = useQuery({
    queryKey: ['all settings', 'users'],
    queryFn: async () => {
      const data = await getSystemSettings();
      setValue('mainOCRTool', { label: data?.mainOCRTool?.toUpperCase(), value: data?.mainOCRTool });
      setValue('reasoningTool', { label: data?.reasoningTool?.toUpperCase(), value: data?.reasoningTool });
      setValue('secondaryOCRTool', { label: data?.secondaryOCRTool?.toUpperCase(), value: data?.secondaryOCRTool });
      return data;
    },
  });

  const onSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const formValues = getValues();
      const payload = {
        mainOCRTool: formValues?.mainOCRTool?.value,
        reasoningTool: formValues?.reasoningTool?.value,
        secondaryOCRTool: formValues?.secondaryOCRTool?.value,
      };
      const response = (await updateSystemSettings(payload)) as any;

      if (response?.id) {
        toaster.create({
          title: 'Success!',
          description: 'System settings updated successfully',
          type: 'success',
          duration: 9000,
        });
      } else {
        toaster.create({
          title: 'Error!',
          description: 'System settings update failed',
          type: 'error',
          duration: 9000,
        });
      }
      refetch();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Fragment>
      <Box
        my={8}
        boxShadow={'md'}
        as={Card.Root}
        bg="gray.100"
        color="gray.700"
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        p={4}
      >
        <FormProvider {...form}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Flex flexDirection="column" gap={8} key={JSON.stringify(dataFromAPI || {})}>
              <RenderSettingRow
                label="Main OCR Tool"
                registerName="mainOCRTool"
                apiValue={dataFromAPI?.mainOCRTool}
                SelectComponent={OcrModalSelect}
                dataFromAPI={dataFromAPI}
                setValue={setValue}
              />

              <RenderSettingRow
                label="Reasoning Tool"
                registerName="reasoningTool"
                apiValue={dataFromAPI?.reasoningTool}
                SelectComponent={AiToolSelect}
                dataFromAPI={dataFromAPI}
                setValue={setValue}
              />

              <RenderSettingRow
                label="Secondary OCR Tool"
                registerName="secondaryOCRTool"
                apiValue={dataFromAPI?.secondaryOCRTool}
                SelectComponent={AiToolSelect}
                dataFromAPI={dataFromAPI}
                setValue={setValue}
              />

              <ButtonComponent type="submit" isLoading={isLoading} alignSelf={'flex-end'} float={'right'} w={'300px'}>
                Submit
              </ButtonComponent>
            </Flex>
          </form>
        </FormProvider>
      </Box>
    </Fragment>
  );
}
