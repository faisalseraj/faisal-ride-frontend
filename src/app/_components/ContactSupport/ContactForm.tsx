"use client";

import * as yup from "yup";

import { Box, Button } from "@chakra-ui/react";
import { FormProvider, useForm } from "react-hook-form";
import React, { useEffect, useRef, useState } from "react";

import ButtonComponent from "@/components/Buttons/Button";
import { IContactSupportEmail } from "@/app/_types/Email";
import InputComponent from "@/components/Inputs/CustomInputField";
import InputComponentControlled from "@/components/Inputs/CustomInputFieldControlled";
import SuccessModal from "./Modal";
import { useContactSupport } from "@/app/_hooks/useContactSupport";
import { yupResolver } from "@hookform/resolvers/yup";

const ContactSupportForm = ({
  isPartner,
  setIsSuccess,
}: {
  isPartner?: boolean;
  setIsSuccess?: any;
}) => {
  const { contactSupport, updating } = useContactSupport();
  const [isOpen, setIsOpen] = useState(false);

  const successModal = useRef<{ showModal: any }>(null);
  const schema = yup.object({
    email: yup.string().required().label("Email"),
    phoneNumber: yup.string(),
    name: yup.string().required("Name is required").label("Email"),
    subject: yup.string().required("Subject is required").label("Email"),
    description: yup
      .string()
      .required("description is required")
      .label("Email"),
  });
  const form = useForm({ resolver: yupResolver(schema) });
  const [error, setError] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    let erTimeout: any = null;
    if (error) {
      erTimeout = setTimeout(() => {
        setError(null);
      }, 5000);
    }
    return () => clearTimeout(erTimeout);
  }, [error]);

  const onSubmit = async () => {
    setError(null);
    // queryClient.setQueryData(['hasAlreadyBeenShown'], true);

    try {
      const data = form.getValues() as IContactSupportEmail;
      const emailSent = await contactSupport({
        ...data,
        preferredLanguage: "english",
      });
      if (emailSent?.code === 200) {
        if (isPartner) {
          setIsSuccess(true);
        } else {
          successModal.current?.showModal();
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Box maxH={"90%"} overflow={"auto"} maxW={"100%"} >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Box overflowY={"auto"}  w={'100%'}>
            <InputComponentControlled
              name="name"
              label={"Name"}
              placeholder={"Enter your name"}
              width="100%"
            />
            <Box mt={4} />
            <InputComponentControlled
              name="email"
              label={"Email"}
              placeholder={"Enter your email"}
              width="100%"
            />

            <Box mt={4} />
            {isPartner ? (
              <>
                {" "}
                <InputComponentControlled
                  name="phoneNumber"
                  label={"Phone number"}
                  placeholder={"Enter your phone number"}
                  width="100%"
                />
                <Box mt={4} />
              </>
            ) : (
              <></>
            )}

            <InputComponentControlled
              name="subject"
              label={"Subject"}
              placeholder={"Enter subject you want to discuss"}
              width="100%"
            />
            <Box mt={4} />

            <InputComponentControlled
              type="textarea"
              name="description"
              label={"Description"}
              placeholder={"A brief disucssion of your issue"}
              width="100%"
              max={500}
            />
            <Box mt={12} />

            <Box mt={12} />
            <ButtonComponent
              w={"100%"}
              type="submit"
              loading={form.formState.isSubmitting}
            >
              {"Submit"}
            </ButtonComponent>
          </Box>
        </form>
      </FormProvider>
      <SuccessModal {...{ isOpen, setIsOpen }} />
    </Box>
  );
};

export default ContactSupportForm;
