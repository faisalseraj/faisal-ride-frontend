'use client';

import { Box, Text } from '@chakra-ui/react';

import { ApartmentsTablePage } from '../_components/Shared/ApartmentComplexPage';
import { EmployeesPage } from '../_components/Shared/EmployeesPage';
import { Header } from '../_components/Header';
import { USER_TYPE_ManagerAndEmployees } from '../_types';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function CompaniesContainer() {
  const [isOpen, setIsOpen] = useState(false);
  const params = useParams() as any;

  const getTitleAndDescription = (type: string) => {
    switch (type) {
      case 'apartment-complexes':
        return {
          title: 'All Apartment Complexes',
          description:
            'On this page, you can view and edit the details of your own apartment complexes. You can also manage the licenses managers, and employees associated with your apartment complex, such as adding or removing licenses, managers and employees.',
        };
      case 'apartment-complex-employee':
        return {
          title: 'Employees Directory',
          description:
            'Explore a comprehensive list of all registered employees. Stay informed with the latest updates and details.',
        };
      case 'apartment-complex-manager':
        return {
          title: 'Managers Directory',
          description:
            'Explore a comprehensive list of all registered managers. Stay informed with the latest updates and details.',
        };
      case 'tow-company-manager':
        return {
          title: 'Tow Company Managers',
          description:
            'Explore a comprehensive list of all registered tow company managers. Stay informed with the latest updates and details.',
        };
      case 'tow-company-employee':
        return {
          title: 'Tow Company Employees',
          description:
            'Explore a comprehensive list of all registered tow company employees. Stay informed with the latest updates and details.',
        };
      case 'parking-spaces-provider-owner':
        return {
          title: 'Parking Spaces Providers with Unpaid spaces',
          description:
            'Explore a comprehensive list of all parking spaces providers with unpaid spaces. Stay informed with the latest updates and details.',
        };
      default:
        return {
          title: 'Company Directory',
          description:
            'Explore a comprehensive list of all registered companies. Stay informed with the latest updates and details.',
        };
    }
  };

  const { title, description } = getTitleAndDescription(params?.type);

  const afterSubmit = () => {
    // refetch();
    setIsOpen(false);
  };

  const bgColor = useColorModeValue('gray.50', 'gray.900');
const color = useColorModeValue('gray.600', 'gray.400')
  return (
    <Box bg={bgColor} minH="100vh">
      <Header title={title} />
      <Box p={{ md: 8, base: 2 }} className="font-sans">
        <Text color={color} mb={4} pl={4}>
          {description}
        </Text>
        {(USER_TYPE_ManagerAndEmployees.includes(params.type) || params.type === 'parking-spaces-provider-owner') && (
          <EmployeesPage params={useParams()} />
        )}
        {params.type === 'apartment-complexes' ? <ApartmentsTablePage /> : null}
      </Box>
    </Box>
  );
}
