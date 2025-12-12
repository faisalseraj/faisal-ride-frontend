import {
  Badge,
  Box,
  Button,
  Card,
  Grid,
  HStack,
  Heading,
  Image,
  SimpleGrid,
  Stat,
  StatLabel,
  Text,
} from "@chakra-ui/react";

import React from "react";
import { bufferToBase64 } from "@/app/_utils/image";
import dynamic from "next/dynamic";

// Dynamic imports for better performance
const DialogComponent = dynamic(() => import("@/components/Modal/DialogComponent"), {
  loading: () => (
    <Box h="400px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

type LicensePlateResultWithBuffer = {
  image_id: string;
  license_plate: string | null;
  buffer: string;
};

interface OcrResultsGridProps {
  availableNumberPlates: any;
  results: LicensePlateResultWithBuffer[];
}

interface TokenUsageProps {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
}

export const TokenUsageSummary: React.FC<TokenUsageProps> = ({
  inputTokens = 0,
  outputTokens = 0,
  totalTokens = 0,
  model,
}) => {
  return (
    <Box
      p={6}
      m={4}
      borderWidth={1}
      borderRadius="md"
      boxShadow="md"
      maxW="full"
    >
      <Heading fontSize={"lg"} fontWeight={'bolder'}>Token Usage</Heading>
      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={4}>
        <Stat.Root>
          <Stat.Label fontWeight={'bolder'}>Model</Stat.Label>
          <Stat.HelpText fontSize="xl">{model}</Stat.HelpText>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label fontWeight={'bolder'}>Input Token</Stat.Label>
          <Stat.HelpText fontSize="xl">{inputTokens}</Stat.HelpText>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label fontWeight={'bolder'}>Output Tokens</Stat.Label>
          <Stat.HelpText fontSize="xl">{outputTokens}</Stat.HelpText>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label fontWeight={'bolder'}>Total Tokens</Stat.Label>
          <Stat.HelpText fontSize="xl">{totalTokens}</Stat.HelpText>
        </Stat.Root>
      </SimpleGrid>
    </Box>
  );
};

export const CardComponent = ({
  buffer,
  license_plate,
  image_id,
  availableNumberPlates,
}: LicensePlateResultWithBuffer & { availableNumberPlates: any }) => {
  const isAvailable = availableNumberPlates?.find(
    (numberPlate: any) =>
      numberPlate.toLowerCase() === license_plate?.toLowerCase()
  );
  const image = bufferToBase64(buffer as any);
  return (
    <Card.Root
      // outline={isAvailable ? "unset" : "4px solid red "}
      flexDirection="row"
      overflow="hidden"
      maxW="full"
    >
      {/* <Image
        objectFit="cover"
        w="400px"
        h="400px"
        src={`data:image/jpeg;base64,${image}`}
        // src="https://images.unsplash.com/photo-1667489022797-ab608913feeb?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxlZGl0b3JpYWwtZmVlZHw5fHx8ZW58MHx8fHw%3D&auto=format&fit=crop&w=800&q=60"
        alt={image_id}
      /> */}
      <Box>
        <Card.Body>
          <Card.Title mb="2">Scanned License</Card.Title>
          <Card.Description>
            {isAvailable
              ? "This license belongs to this apartment complex"
              : "This license does not belong to this apartment complex"}
          </Card.Description>
          <HStack mt="4">
            <Badge
              variant={"solid"}
              p={4}
              fontSize={"xl"}
              colorPalette={isAvailable ? "green" : "red"}
            >
              {license_plate}
            </Badge>
          </HStack>
        </Card.Body>
        {/* <Card.Footer>
        <Button>Buy Latte</Button>
      </Card.Footer> */}
      </Box>
    </Card.Root>
  );
};

export const OcrResultsGrid: React.FC<OcrResultsGridProps> = ({
  results = [],
  availableNumberPlates,
}) => {
  return (
    <Grid
      // templateColumns={{
      //   base: "1fr",
      //   sm: "repeat(2, 1fr)",
      //   md: "repeat(3, 1fr)",
      // }}
      gap={6}
      p={4}
    >
      {results.map((result) => {
        return (
          <CardComponent
            availableNumberPlates={availableNumberPlates}
            key={result?.image_id}
            {...result}
          />
        );
      })}
    </Grid>
  );
};

export const OcrResultsGridModal = ({
  aiResult,
  onOpenChange,
  availableNumberPlates,
}: any) => {
  return (
    <DialogComponent
      size="lg"
      isOpen={true}
      onOpenChange={() => {
        onOpenChange();
      }}
      title="Scanning result"
    >
      <TokenUsageSummary {...aiResult} />
      <OcrResultsGrid
        results={aiResult?.response}
        availableNumberPlates={availableNumberPlates}
      />
    </DialogComponent>
  );
};
