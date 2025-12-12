"use client";

import { Box, Flex, Text } from "@chakra-ui/react";

import { Avatar } from "@/components/ui/avatar";
import { useSelf } from "@/app/_hooks/useSelf";

export const Welcome = (props: any) => {
  const { self } = useSelf();

  return (
    <Box p={4} bg="gray.100" borderRadius="md" boxShadow="md" position="relative" {...props}>
      <Flex align="center" mb={2}>
        <Avatar size="md" name={self?.fullName} />
        <Text color="gray.700" ml={2} fontSize="xs" fontWeight="bold">
          Welcome, {self?.fullName}
        </Text>
      </Flex>
      <Text fontSize="xs" color="gray.500">
        You're logged in as {self?.email}
      </Text>
    </Box>
  );
};
