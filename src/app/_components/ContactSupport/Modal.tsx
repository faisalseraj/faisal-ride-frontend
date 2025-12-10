"use client";

import { Button, Center, Text, VStack } from "@chakra-ui/react";

import ButtonComponent from "@/components/Buttons/Button";
import { CheckCircle } from "lucide-react";
import DialogComponent from "@/components/Modal/DialogComponent";

const Success = ({ isOpen, setIsOpen }: any) => {
  return (
    <DialogComponent
      title="Thank you for contacting us "
      isOpen={isOpen}
      
      onOpenChange={() => {
          // if (isLoading) return;

        setIsOpen(false);
      }}
      size="xl"
    >
      <Center>
        <CheckCircle
          color={"rgba(69, 154, 97, 0.4)"}
          size={150}
        />
        <VStack>
          <Text fontSize={24} fontWeight={700}>
            Thank you
          </Text>
          <VStack alignItems={"flex-start"}>
            <Text textAlign={"center"}>
              Thank you for reaching out to us. Your support request has been
              successfully submitted. Our team will review your message and
              respond to you as soon as possible.
            </Text>
            <Text textAlign={"center"} fontSize={16}>
              If you provided your email address, we will keep you updated on
              the progress of your request. Please check your inbox regularly,
              including the spam folder, for any updates.
            </Text>
          </VStack>
        </VStack>

        <ButtonComponent  onClick={() =>setIsOpen(false)} width="100%">
          Okay
        </ButtonComponent>
      </Center>
    </DialogComponent>
  );
};

export default Success;
