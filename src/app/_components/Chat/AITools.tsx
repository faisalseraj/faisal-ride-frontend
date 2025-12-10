import { Button, HStack, Stack, Text } from "@chakra-ui/react";

import { useSearchParamsUpdate } from "@/app/_hooks/useQueryParams";

const AITools = ({ label }: any) => {
  const { getParam, setParam } = useSearchParamsUpdate();
  const handleModelSelect = (model: string) => {
    setParam("aiModel", model);
  };

  const aiModel = getParam("aiModel") ?? "Chatgpt";
  return (
    <Stack justifyContent={"space-around"}>
      {label && <Text>{label}</Text>}
      <HStack alignItems={"flex-end"} wrap="wrap" gap="4">
        {["Chatgpt", "Gemini", "Claude"].map((item) => (
          <Button
            key={item}
            size={"xs"}
            variant="surface"
            p={2}
            bg={aiModel === item ? "gray.500" : "transparent"}
            color={aiModel === item ? "white" : "black"}
            onClick={() => handleModelSelect(item)}
            _active={{ bg: "gray.500", color: "white" }}
          >
            {item}
          </Button>
        ))}
      </HStack>
    </Stack>
  );
};

export default AITools;
