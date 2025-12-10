import { Box, Flex, Text } from "@chakra-ui/react";

interface StepperProps {
  steps: { title: string; description: string }[];
  activeStep: number;
}

const StepperComponent: React.FC<StepperProps> = ({ steps, activeStep }) => {
  return (
    <Flex flexDirection="column" gap={2}>
      {steps.map((step, index) => (
        <Box key={index}>
          <Text
            fontSize="lg"
            fontWeight={index === activeStep ? "bold" : "normal"}
          >
            {step.title}
          </Text>
         
        </Box>
      ))}
    </Flex>
  );
};

export default StepperComponent;

