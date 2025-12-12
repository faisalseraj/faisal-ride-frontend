"use client";

import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";

import ButtonComponent from "@/components/Buttons/Button";
import { Cross } from "lucide-react";
import InputComponent from "@/components/Inputs/CustomInputField";
import { MultipleCSVUpload } from "../Shared/CSVUpload";
import { useColorModeValue } from "@/components/ui/color-mode";
import { useDebounce } from "@/app/_utils/useDebounced";

interface FormData {
  formData: {
    [key: string]: string[];
  };
  setFormData: any;
  errorField?: string;
  setErrorField?: any;
}

export default function AutoLicenseFormHandler(props: FormData) {
  const { formData, setFormData, errorField, setErrorField } = props;
  const [internalFormData, setInternalFormData] = useState<any>({});
  const [fieldGroupsState, setFieldGroupsState] = useState([
    {
      label: "Enter the license number plate number",
      key: "licenseNumber",
      type: "text",
    },
  ]);

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');

  const addNewField = () => {
    setFieldGroupsState((prev) => [
      ...prev,
      {
        label: `Enter the license number plate number ${prev.length + 1}`,
        key: `licenseNumber${prev.length + 1}`,
        type: "text",
      },
    ]);
  };

  const removeField = (index: number) => {
    setFieldGroupsState((prev) => prev.filter((_, i) => i !== index));
  };

  const fieldGroups = {
    label: "Number plate",
    fields: fieldGroupsState,
  };

  // const { formData, setFormData, errorField, setErrorField } = props;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files) {
      const reader = new FileReader();
      reader.onloadend = async (event) => {
        const csvData = event.target?.result as string;
        const rows = csvData.split("\n");
        const plates: string[] = rows.map((row) => row.trim().split(",")[0]);

        setFormData(() => ({
          licenseNumber: plates.join(","),
        }));
      };
      await reader.readAsText(files[0]);
    }
  };

  const debouncedFieldValues = useDebounce(internalFormData, 500);
  useEffect(() => {
    const data = Object.keys(debouncedFieldValues).map((key) => {
      return debouncedFieldValues[key];
    });

    setFormData((prev: any) => ({
      ...prev,
      licenseNumber: data?.join(","),
    }));
  }, [debouncedFieldValues]);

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
            {fieldGroups.label}
          </Text>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fieldGroups.fields.map((field, index) => (
              <Box position={"relative"}>
                <IconButton
                  variant={"solid"}
                  bg="red.400"
                  onClick={() => removeField(index)}
                  position={"absolute"}
                  top={0}
                  right={0}
                  zIndex={1}
                >
                  <Cross color="white" />
                </IconButton>
                <InputComponent
                  key={field.key}
                  size={"sm"}
                  label={field.label}
                  type={field.type}
                  placeholder={field.label}
                  required
                  value={internalFormData[field.key] || ""}
                  onChange={(e) =>
                    setInternalFormData((prev: any) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                />
                {index === fieldGroups.fields.length - 1 && (
                  <ButtonComponent
                    mt={4}
                    onClick={addNewField}
                    bg={"green.600"}
                    size="sm"
                    variant="secondary"
                  >
                    Add new number plate
                  </ButtonComponent>
                )}
              </Box>
            ))}
          </div>

          <Box my={8} position={"relative"} borderTop={`1px dotted ${borderColor}`}>
            <Text
              position={"absolute"}
              top={-3}
              bg={cardBg}
              px={1}
              left={"50%"}
              transform={"translateX(-50%)"}
              fontSize="xl"
              textAlign={"center"}
              color={subtitleColor}
              mb={2}
            >
              OR
            </Text>
          </Box>
          <Text fontSize="sm" color={subtitleColor} mb={2}>
            Add multiple plates by uploading a CSV file each plate in a new line
          </Text>
          <MultipleCSVUpload handleFileChange={handleFileChange} />
        </Box>
      </Flex>
    </Flex>
  );
}
