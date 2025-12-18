'use client';

import {
  Box,
  ButtonGroup,
  Flex,
  HStack,
  Heading,
  IconButton,
  Select,
  Stack,
  Table,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Cross, TableIcon } from 'lucide-react';
import { EmptyState, VStack } from '@chakra-ui/react';
import { Fragment, useEffect, useState } from 'react';

import LinearDottedLoadingIndicator from './LinearDottedLoader';
import { SimpleSelect } from '@/components/Inputs/SelectInput';

// import { Table } from "@tanstack/react-table"; // Assuming this is for Table.Root, Table.Header, etc. If not, please specify the correct import.

export const Empty = ({ title = 'No Data Available', description = 'Please add some data to display' }: any) => {
  return (
    <EmptyState.Root>
      <EmptyState.Content>
        <EmptyState.Indicator>
          <TableIcon />
        </EmptyState.Indicator>
        <VStack textAlign="center">
          <EmptyState.Title>{title}</EmptyState.Title>
          <EmptyState.Description>{description}</EmptyState.Description>
        </VStack>
      </EmptyState.Content>
    </EmptyState.Root>
  );
};

type TableProps = {
  fields: { key: string; label: string; align?: string; renderValue?: any; action?: any }[];
  items: Record<string, any>[];
  header?: string;
  pageSize?: number;
  page?: number;
  count?: number;
  isLoading?: boolean;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  action?: any;
  noSpacing?: boolean;
  renderAccordion?: (data: any) => any;
  borderLess?: boolean;
  headerAction?: any;
  keyField?: string;
  mainData?: any;
  filters?: any;
  openAllAccordion?: boolean;
};
export const CustomTable = ({
  fields,
  items,
  header,
  headerAction,
  pageSize,
  page,
  count,
  isLoading,
  onPageChange,
  onPageSizeChange,
  action,
  keyField = '_id',
  noSpacing,
  borderLess,
  mainData,
  openAllAccordion,
  renderAccordion,
  filters,
}: TableProps) => {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const [accordion, setAccordion] = useState<any>([]);

  const onAccordionToggle = (item: any) => {
    setAccordion((prev: any) => {
      if (prev.includes(item[keyField])) {
        return prev.filter((id: any) => id !== item[keyField]);
      } else {
        return [...prev, item[keyField]];
      }
    });
  };

  useEffect(() => {
    if (openAllAccordion && accordion.length < items.length) {
      setAccordion(items.map((item: any) => item[keyField]));
    }
  }, [openAllAccordion, items]);
  const totalPages = pageSize && count ? Math.ceil(count / pageSize) : 0;

  return (
    <Stack
      width="full"
      gap="8"
      bg="gray.50"
      borderRadius={8}
      {...(noSpacing ? { mt: 4, p: 4, boxShadow: 'xl' } : { mt: 4, p: 4, boxShadow: 'md' })}
    >
      {filters && filters()}
      <HStack p={2} justifyContent={'space-between'} width="full">
        <Heading fontSize="xl" color="black">
          {header}
        </Heading>{' '}
        {headerAction}
      </HStack>

      {isLoading ? (
        <LinearDottedLoadingIndicator />
      ) : items?.length === 0 ? (
        <Empty />
      ) : isMobile ? (
        // MOBILE VIEW (CARDS)
        <Stack gap={3}>
          {items.map((item, index) => (
            <Box key={index} bg="white" p={4} borderRadius="lg" boxShadow="sm" borderWidth="1px" borderColor="gray.200">
              {fields.map((field) => (
                <Flex
                  key={field.key}
                  justifyContent="space-between"
                  alignItems="center"
                  py={1}
                  borderBottom="1px solid"
                  borderColor="gray.100"
                  _last={{ borderBottom: 'none' }}
                >
                  <Text fontWeight="medium" color="gray.600" flexShrink={0} mr={2}>
                    {field.label}:
                  </Text>
                  <Text textAlign="right" flexGrow={1} color="gray.800">
                    {field.key.split('.').reduce((obj, key) => obj?.[key], item) as any}
                  </Text>
                </Flex>
              ))}
              {action || renderAccordion ? (
                <HStack mt={3} spaceX={2} justifyContent="flex-end">
                  {action && action(item, mainData)}
                  {renderAccordion && (
                    <IconButton
                      onClick={onAccordionToggle.bind(null, item)}
                      aria-label="Toggle details"
                      variant="ghost"
                      colorPalette="gray"
                      size="sm"
                    >
                      {accordion.includes((item as any)[keyField]) ? <ChevronUp /> : <ChevronDown />}
                    </IconButton>
                  )}
                </HStack>
              ) : null}
              {renderAccordion
                ? accordion.includes((item as any)[keyField]) && (
                    <Box mt={4} pt={4} borderTop="1px solid" borderColor="gray.200">
                      <Cross />
                      {renderAccordion(item)}
                    </Box>
                  )
                : null}
            </Box>
          ))}
        </Stack>
      ) : (
        // DESKTOP VIEW (TABLE)
        <Table.Root
          overflow={'hidden'}
          size="sm"
          // variant="outline"
          bg="white"
          color="black"
          outline={'unset'}
          border={'none !important'}
          borderRadius={8}
        >
          <Table.Header color="black">
            <Table.Row bg="gray.50 !important">
              {fields.map((field) => (
                <Table.ColumnHeader
                  key={field.key + field.label}
                  textAlign={field.align}
                  bg="transparent"
                  color="gray.600"
                  fontWeight={'bold'}
                  fontSize={'xs'}
                  textTransform="uppercase"
                  py={3}
                  px={4}
                >
                  {field.label}
                </Table.ColumnHeader>
              ))}
              {(action || renderAccordion) && (
                <Table.ColumnHeader
                  bg="transparent"
                  color="gray.600"
                  fontWeight={'bold'}
                  fontSize={'xs'}
                  textTransform="uppercase"
                  py={3}
                  px={4}
                >
                  Action
                </Table.ColumnHeader>
              )}
            </Table.Row>
          </Table.Header>
          <Table.Body color="black">
            {items.map((item, index) => (
              <Fragment key={index}>
                <Table.Row
                  {...(index % 2 === 0 ? { bg: 'white' } : { bg: 'gray.50' })}
                  _hover={{ bg: 'gray.100' }}
                  {...(accordion.includes((item as any)[keyField])
                    ? {
                        borderBottom: 'none !important',
                      }
                    : {})}
                >
                  {fields.map((field) => (
                    <Table.Cell
                      key={`${field.key}-${item[field.key]}-${field.label}`}
                      textAlign={field.align}
                      py={3}
                      px={4}
                      fontSize="sm"
                      color="gray.700"
                    >
                      <HStack>
                        {field?.renderValue
                          ? field.renderValue(field.key.split('.').reduce((obj, key) => obj?.[key], item) as any)
                          : (field.key.split('.').reduce((obj, key) => obj?.[key], item) as any)}
                        {field?.action && field?.action(item, mainData)}
                      </HStack>
                    </Table.Cell>
                  ))}
                  {(action || renderAccordion) && (
                    <Table.Cell py={3} px={4}>
                      <HStack spaceX={2}>
                        {action && action(item, mainData)}
                        {renderAccordion && (
                          <IconButton
                            onClick={onAccordionToggle.bind(null, item)}
                            aria-label="Toggle accordion"
                            variant="ghost"
                            colorPalette="gray"
                            size="sm"
                          >
                            {accordion.includes((item as any)[keyField]) ? <ChevronUp /> : <ChevronDown />}
                          </IconButton>
                        )}
                      </HStack>
                    </Table.Cell>
                  )}
                </Table.Row>
                {renderAccordion && accordion.includes((item as any)[keyField]) && (
                  <Table.Row bg="gray.100">
                    <Table.Cell colSpan={fields.length + 1} py={4} px={4} position={'relative'}>
                      <IconButton
                        position={'sticky'}
                        top={'0'}
                        right="0"
                        onClick={onAccordionToggle.bind(null, item)}
                        bg="red"
                        // float={'right'}
                        borderRadius={'50%'}
                      >
                        <Cross color="white" />
                      </IconButton>
                      {renderAccordion(item)}
                    </Table.Cell>
                  </Table.Row>
                )}
              </Fragment>
            ))}
          </Table.Body>
        </Table.Root>
      )}

      {count && pageSize && page && onPageChange && onPageSizeChange ? (
        <Flex justifyContent={{ base: 'center', md: 'space-between' }} alignItems="center" flexWrap="wrap" gap={4} py={2}>
          <ButtonGroup variant="outline" size="sm">
            <IconButton aria-label="Previous page" onClick={() => onPageChange(page - 1)} disabled={page === 1}>
              <ChevronLeft />
            </IconButton>
            <Box px={3} py={1} borderY="1px solid" borderColor="inherit">
              <Text fontSize="sm" color="gray.700">
                Page {page} of {totalPages}
              </Text>
            </Box>
            <IconButton aria-label="Next page" onClick={() => onPageChange(page + 1)} disabled={page === totalPages}>
              <ChevronRight />
            </IconButton>
          </ButtonGroup>
          <SimpleSelect
            options={[10, 20, 50, 100, 200].map((size) => ({
              value: size,
              label: size.toString(), // Ensure label is a string
            }))}
            // value={pageSize}
            onChange={(selectedOption: any) => onPageSizeChange(Number(selectedOption.value))}
          />
        </Flex>
      ) : null}
    </Stack>
  );
};
