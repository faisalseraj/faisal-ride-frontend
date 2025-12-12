import { Card, Heading, Text, useBreakpointValue } from '@chakra-ui/react';

export const PageHeader = ({ title, description, children }: { title: string; description: string; children?: any }) => {
  const isMobile = useBreakpointValue({ base: true, md: false });

  return (
    <Card.Root bg={'gray.100'} p={isMobile ? 2 : 4} shadow={{ md: 'md', base: 'xs' }}>
      <Heading as="h1" fontSize={isMobile ? 'xl' : '3xl'} color="teal.500" mb={isMobile ? 2 : 4}>
        {title}
      </Heading>

      <Text fontSize={isMobile ? 'sm' : 'lg'} color="gray.600" mt={isMobile ? 1 : 3} pl={isMobile ? 0 : 4}>
        {description}
      </Text>
      {children}
    </Card.Root>
  );
};
