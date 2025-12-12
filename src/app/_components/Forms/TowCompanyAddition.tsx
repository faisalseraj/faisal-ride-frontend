"use client";

import { Box, Flex, Text } from "@chakra-ui/react";

import InputComponent from "@/components/Inputs/CustomInputField";
import React from "react";
import { useColorModeValue } from "@/components/ui/color-mode";

interface FormData {
  formData: {
    [key: string]: string[];
  };
  setFormData: any;
  errorField?: string;
  setErrorField?: any;
}

export const TowCompanyAdditionForm = React.memo(
  function TowCompanyAdditionForm(props: FormData) {
    const { formData, setFormData, errorField, setErrorField } = props;

    // Theme colors
    const containerBg = useColorModeValue('gray.50', 'gray.800');
    const cardBg = useColorModeValue('white', 'gray.700');
    const borderColor = useColorModeValue('blue.400', 'blue.500');
    const titleColor = useColorModeValue('gray.900', 'gray.100');
    const subtitleColor = useColorModeValue('gray.600', 'gray.400');

    return (
      <Flex mt={4} p={4} bg={containerBg} rounded="lg" my={3}>
        <Flex
          flexDir={"column"}
          borderTop={`2px solid ${borderColor}`}
          borderRadius={8}
          p={2}
          mb={6}
          flexGrow={1}
          alignItems={"space-between"}
          overflow={"auto"}
          bg={cardBg}
          shadow="sm"
        >
          <Box>
            <Text fontSize="xl" fontWeight="bold" mb={2} color={titleColor}>
              Tow Company Details
            </Text>
            <Text fontSize="sm" color={subtitleColor} mb={2}>
              Add a single tow company
            </Text>

            <Flex  flexDir={"column"} gap={4}>
              <InputComponent
                key="id"
                size="sm"
                label="ID"
                type="text"
                placeholder="Company Id * auto generated"
                required
                value={formData["id"] || ""}
                onChange={(e) => {
                }}
                disabled={true}
                helperText="This field is auto-generated and cannot be changed."
              />

              <InputComponent
                key="company name"
                size="sm"
                label="Company Name"
                type="text"
                placeholder="Enter the company name"
                required
                value={formData["companyName"] || ""}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    companyName: e.target.value,
                  }));
                }}
              />

              <InputComponent
                key="name"
                size="sm"
                label="Owner Name"
                type="text"
                placeholder="Enter the name"
                required
                value={formData["name"] || ""}
                onChange={(e) => {
                  console.log("Name changed:", e.target.value);
                  setFormData((prev: any) => ({
                    ...prev,
                    companyName: e.target.value,
                  }));
                }}
              />
              <InputComponent
                key="email"
                size="sm"
                label="Email"
                type="email"
                placeholder="Enter the employee email"
                required
                value={formData["email"] || ""}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    email: e.target.value,
                  }));
                }}
              />
            </Flex>
          </Box>
        </Flex>
      </Flex>
    );
  }
);
