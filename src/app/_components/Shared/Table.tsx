'use client';

import {
  Box,
  Button,
  ButtonGroup,
  Flex,
  HStack,
  Heading,
  IconButton,
  Spinner,
  Stack,
  Text,
  VStack,
  Wrap,
  useBreakpointValue,
} from '@chakra-ui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';

import { FieldVisibilityDropdown } from './FieldVisibilityDropdown';
import { GripVertical } from 'lucide-react';
import { Table as TableIcon } from 'lucide-react';
import { X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const LinearDottedLoadingIndicator = dynamic(() => import('./LinearDottedLoader'), {
  loading: () => (
    <Box minH="200px" display="flex" alignItems="center" justifyContent="center">
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading table...</Text>
      </VStack>
    </Box>
  ),
  ssr: false,
});

const SimpleSelect = dynamic(
  () => import('@/components/Inputs/SelectInput').then((mod) => ({ default: mod.SimpleSelect })),
  {
    loading: () => <Box h="40px" w="120px" bg="gray.100" borderRadius="md" />,
    ssr: false,
  }
);

export const Empty = ({ title = 'No Data Available', description = 'Please add some data to display' }: any) => {
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const iconColor = useColorModeValue('black', 'white');

  return (
    <VStack textAlign="center" gap={2} p={8}>
      <TableIcon size={'40px'} color={iconColor} />
      <Text fontWeight="bold" fontSize="lg" color={textColor}>
        {title}
      </Text>
      <Text fontSize="sm" color={subTextColor}>
        {description}
      </Text>
    </VStack>
  );
};

type TableProps = {
  fields: { key: string; label: string; align?: string; renderValue?: any; action?: any; overflow?: string }[];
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
  accordionDiasbled?: any;
  accordionText?: string;
  getRowStyling?: any;
  onRowClick?: any;
  cardLess?: boolean;
  emptyState?: any;
  subHeader?: string;
  tableId?: string; // Unique identifier for this table instance
  resizable?: boolean; // Enable/disable column resizing
  defaultColumnWidth?: number;
};

export const CustomTable = ({
  fields,
  items,
  header,
  subHeader,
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
  accordionText,
  onRowClick,
  accordionDiasbled,
  emptyState,
  getRowStyling,
  cardLess,
  tableId = 'default',
  resizable = true,
  defaultColumnWidth,
}: TableProps) => {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const [accordion, setAccordion] = useState<any[]>([]);

  // Column resizing state
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [isResizing, setIsResizing] = useState(false);
  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);

  // Refs for measuring action column content
  const actionCellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const actionHeaderRef = useRef<HTMLDivElement | null>(null);
  const [actionColumnMeasured, setActionColumnMeasured] = useState(false);
  const measurementAttemptRef = useRef(0);

  // Field visibility state
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});

  // Dark theme colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const headerBg = useColorModeValue('gray.100', 'gray.700');
  const textColor = useColorModeValue('black', 'white');
  const subTextColor = useColorModeValue('blue.700', 'blue.300');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const cellBg = useColorModeValue('white', 'gray.800');
  const altRowBg = useColorModeValue('gray.50', 'gray.700');
  const hoverBg = useColorModeValue('gray.100', 'gray.600');
  const accordionBg = useColorModeValue('gray.200', 'gray.600');
  const accordionHoverBg = useColorModeValue('gray.300', 'gray.500');
  const closeButtonBg = useColorModeValue('red.500', 'red.600');
  const paginationTextColor = useColorModeValue('gray.700', 'gray.300');
  const headerTextColor = useColorModeValue('gray.600', 'gray.300');
  const fieldLabelColor = useColorModeValue('gray.600', 'gray.400');
  const fieldValueColor = useColorModeValue('gray.800', 'gray.200');
  const cellTextColor = useColorModeValue('gray.700', 'gray.200');

  // Scrollbar colors
  const scrollbarTrackColor = useColorModeValue('#f1f1f1', '#2d3748');
  const scrollbarThumbColor = useColorModeValue('#c1c1c1', '#4a5568');
  const scrollbarThumbHoverColor = useColorModeValue('#a8a8a8', '#718096');

  // Column width management
  const getColumnWidth = useCallback(
    (fieldKey: string) => {
      if (fieldKey === 'action') {
        const storedWidth = columnWidths[fieldKey];
        const defaultWidth = defaultColumnWidth || 120;
        // Return the larger of stored width or default to ensure content fits
        return storedWidth || defaultWidth;
      }
      return columnWidths[fieldKey] || defaultColumnWidth || 200; // Default 200px width for other columns
    },
    [columnWidths, defaultColumnWidth]
  );

  const saveColumnWidths = useCallback(
    (widths: Record<string, number>) => {
      try {
        localStorage.setItem(`table-column-widths-${tableId}`, JSON.stringify(widths));
      } catch (error) {
        console.warn('Failed to save column widths to localStorage:', error);
      }
    },
    [tableId]
  );

  const loadColumnWidths = useCallback(() => {
    try {
      const saved = localStorage.getItem(`table-column-widths-${tableId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Reset measurement flag so action column gets re-measured
        setActionColumnMeasured(false);
        measurementAttemptRef.current = 0;
        setColumnWidths(parsed);
      }
    } catch (error) {
      console.warn('Failed to load column widths from localStorage:', error);
    }
  }, [tableId]);

  // Field visibility management
  const handleFieldsChange = useCallback((newVisibleFields: Record<string, boolean>) => {
    setVisibleFields(newVisibleFields);
  }, []);

  // Get visible fields
  const getVisibleFields = useCallback(() => {
    return fields.filter((field) => visibleFields[field.key] !== false);
  }, [fields, visibleFields]);

  const updateColumnWidth = useCallback(
    (fieldKey: string, newWidth: number) => {
      const minWidth = 100;
      const maxWidth = fieldKey === 'action' ? 600 : 500;
      const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));

      setColumnWidths((prev) => {
        const updated = { ...prev, [fieldKey]: clampedWidth };
        saveColumnWidths(updated);
        return updated;
      });
    },
    [saveColumnWidths]
  );

  // Mouse event handlers for column resizing
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, fieldKey: string) => {
      if (!resizable) return;

      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      setResizingColumn(fieldKey);
      setStartX(e.clientX);
      setStartWidth(getColumnWidth(fieldKey));
    },
    [resizable, getColumnWidth]
  );

  // Handle mouse move during resizing
  useEffect(() => {
    if (!isResizing || !resizingColumn) {
      // Reset cursor when not resizing
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      return;
    }

    // Set cursor and prevent text selection during resize
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const handleMouseMove = (e: MouseEvent) => {
      if (!resizingColumn) return;

      e.preventDefault();
      const diff = e.clientX - startX;
      const newWidth = startWidth + diff;
      updateColumnWidth(resizingColumn, newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizingColumn(null);
      setStartX(0);
      setStartWidth(0);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: false });
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, resizingColumn, startX, startWidth, updateColumnWidth]);

  const onAccordionToggle = (item: any) => {
    setAccordion((prev) =>
      prev.includes(item[keyField]) ? prev.filter((id) => id !== item[keyField]) : [...prev, item[keyField]]
    );
  };

  useEffect(() => {
    if (openAllAccordion && accordion.length < items.length) {
      setAccordion(items.map((item) => item[keyField]));
    }
  }, [openAllAccordion, items]);

  // Load column widths on mount
  useEffect(() => {
    loadColumnWidths();
  }, [loadColumnWidths]);

  // Measure action column content width after render and update if needed
  useEffect(() => {
    if (!action && !renderAccordion) return;
    if (items.length === 0) return;
    if (isLoading) return;

    // Reset refs array to match items length
    actionCellRefs.current = actionCellRefs.current.slice(0, items.length);

    // Use multiple measurement attempts with increasing delays to handle dynamic content
    const measureContent = () => {
      let maxContentWidth = 0;
      let validMeasurements = 0;

      // Measure all action cell contents
      actionCellRefs.current.forEach((ref) => {
        if (ref) {
          validMeasurements++;
          // Get the actual content width including all children
          const contentWidth = ref.scrollWidth;
          // Also check offsetWidth in case scrollWidth is 0
          const offsetWidth = ref.offsetWidth;
          const actualWidth = Math.max(contentWidth, offsetWidth);
          
          if (actualWidth > maxContentWidth) {
            maxContentWidth = actualWidth;
          }
        }
      });

      // If we haven't measured enough cells yet, try again
      if (validMeasurements < items.length && measurementAttemptRef.current < 5) {
        measurementAttemptRef.current++;
        return false;
      }

      // Add padding (px=2 on each side = 16px total, plus buffer for resize handle)
      const requiredWidth = maxContentWidth + 32;

      // Only update if the required width is larger than current and is reasonable
      if (requiredWidth > 0 && requiredWidth < 600) {
        setColumnWidths((prev) => {
          const currentWidth = prev['action'] || defaultColumnWidth || 120;
          // Only update if required width is larger than current
          if (requiredWidth > currentWidth) {
            const updated = { ...prev, action: requiredWidth };
            saveColumnWidths(updated);
            return updated;
          }
          return prev;
        });
      }

      setActionColumnMeasured(true);
      return true;
    };

    // Initial measurement after short delay
    const timeout1 = setTimeout(() => {
      if (!measureContent()) {
        // Retry with longer delay
        const timeout2 = setTimeout(() => {
          if (!measureContent()) {
            // Final retry
            const timeout3 = setTimeout(measureContent, 500);
            return () => clearTimeout(timeout3);
          }
        }, 200);
        return () => clearTimeout(timeout2);
      }
    }, 150);

    return () => clearTimeout(timeout1);
  }, [items, action, renderAccordion, isLoading, defaultColumnWidth, saveColumnWidths]);

  // Reset measurement flag when items change significantly
  useEffect(() => {
    setActionColumnMeasured(false);
    measurementAttemptRef.current = 0;
    actionCellRefs.current = [];
  }, [items.length, tableId]);

  const totalPages = pageSize && count ? Math.ceil(count / pageSize) : 0;

  return (
    <Stack
      width="full"
      {...(cardLess ? {} : { gap: 6, bg: bgColor, borderRadius: 8, mt: 4, p: 4, boxShadow: noSpacing ? 'xl' : 'md' })}
    >
      {filters && filters()}

      <VStack align="stretch" gap={4}>
        <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
          <Stack flex="1" minW={0}>
            {header && (
              <Heading fontSize={{ base: 'md', md: 'xl' }} color={textColor}>
                {header}
              </Heading>
            )}

            {subHeader && (
              <Text fontSize={{ base: 'sm', md: 'xs' }} color={subTextColor}>
                {subHeader}
              </Text>
            )}
          </Stack>

          <HStack gap={2} flexShrink={0}>
            {headerAction}
            <FieldVisibilityDropdown fields={fields} tableId={tableId} onFieldsChange={handleFieldsChange} />
          </HStack>
        </Flex>
      </VStack>

      {isLoading ? (
        <LinearDottedLoadingIndicator />
      ) : items?.length === 0 ? (
        emptyState ?? <Empty />
      ) : isMobile ? (
        <Stack gap={4}>
          {items.map((item, index) => {
            const rowStyling = getRowStyling ? getRowStyling(item) : {};
            return (
              <Box
                borderRadius="lg"
                boxShadow="sm"
                borderWidth="1px"
                borderColor={borderColor}
                bg={cardBg}
                {...rowStyling}
                key={item[keyField] || index}
                p={4}
              >
                {getVisibleFields().map((field) => (
                  <Flex
                    gap={4}
                    key={field.key}
                    justify="space-between"
                    py={1}
                    borderBottom="1px solid"
                    borderColor={borderColor}
                    zIndex={2}
                  >
                    <Text key={`${field.key}-label`} fontWeight="medium" color={fieldLabelColor} fontSize="sm">
                      {field.label}
                    </Text>
                    <Text
                      key={`${field.key}-value`}
                      fontSize="sm"
                      color={fieldValueColor}
                      textAlign="right"
                      // noOfLines={1}
                      overflow={field?.overflow ?? 'hidden'}
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                    >
                      {field.renderValue
                        ? field.renderValue(
                            field.key.split('.').reduce((obj, key) => obj?.[key], item),
                            mainData,
                            item
                          )
                        : field.key.split('.').reduce((obj, key) => obj?.[key], item)}
                      {field?.action && field?.action(item, mainData)}
                    </Text>
                  </Flex>
                ))}
                {(action || renderAccordion) && (
                  <Wrap
                    bg={accordionBg}
                    mt={4}
                    p={2}
                    justifyContent={accordionText ? 'flex-start' : 'center'}
                    alignItems={accordionText ? 'flex-start' : 'center'}
                    flexDir={accordionText ? 'column' : 'row'}
                    overflow={'auto'}
                    zIndex={1}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {action && <Box key="action">{action(item, mainData)}</Box>}
                    {renderAccordion && (
                      <IconButton
                        key="accordion-toggle"
                        aria-label="Toggle accordion"
                        onClick={() => onAccordionToggle(item)}
                        variant="ghost"
                        colorPalette="gray"
                        size="sm"
                        _hover={{
                          bg: accordionHoverBg,
                        }}
                        color={textColor}
                        disabled={accordionDiasbled ? accordionDiasbled(item) : false}
                        className="attention-button animate-glow"
                      >
                        {accordion.includes(item[keyField]) ? (
                          <ChevronUp color={textColor} />
                        ) : (
                          <ChevronDown color={textColor} />
                        )}{' '}
                        {accordionText}
                      </IconButton>
                    )}
                  </Wrap>
                )}
                {renderAccordion && accordion.includes(item[keyField]) && (
                  <Box
                    mt={4}
                    pt={4}
                    borderTop="1px solid"
                    borderColor={borderColor}
                    maxHeight="50vh"
                    overflowY="auto"
                    overflowX="auto"
                    css={{
                      '&::-webkit-scrollbar': {
                        width: '8px',
                        height: '8px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: scrollbarTrackColor,
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: scrollbarThumbColor,
                        borderRadius: '4px',
                        border: '1px solid transparent',
                        backgroundClip: 'content-box',
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        background: scrollbarThumbHoverColor,
                      },
                      scrollbarWidth: 'thin',
                      scrollbarColor: `${scrollbarThumbColor} ${scrollbarTrackColor}`,
                    }}
                  >
                    <IconButton
                      position="sticky"
                      top={2}
                      right={2}
                      float="right"
                      onClick={() => onAccordionToggle(item)}
                      bg={closeButtonBg}
                      size="sm"
                      aria-label="Close"
                      zIndex={999}
                      mb={2}
                    >
                      <X color="white" />
                    </IconButton>
                    {renderAccordion(item)}
                  </Box>
                )}
              </Box>
            );
          })}
        </Stack>
      ) : (
        <Box
          position="relative"
          maxHeight="70vh"
          overflowY="auto"
          border="1px solid"
          borderColor={borderColor}
          borderRadius="lg"
          bg={cardBg}
          css={{
            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-track': {
              background: scrollbarTrackColor,
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: scrollbarThumbColor,
              borderRadius: '4px',
              border: '1px solid transparent',
              backgroundClip: 'content-box',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: scrollbarThumbHoverColor,
            },
            scrollbarWidth: 'thin',
            scrollbarColor: `${scrollbarThumbColor} ${scrollbarTrackColor}`,
          }}
        >
          {/* Background container for horizontal scroll */}
          <Box minW="100%" bg={cardBg} position="relative">
            {/* Header Row */}
            <Flex
              position="sticky"
              top={0}
              zIndex={1}
              bg={headerBg}
              borderBottom="2px solid"
              borderColor={borderColor}
              minH="60px"
              align="center"
              px={4}
              minW="max-content"
            >
              {(action || renderAccordion) && (
                <Box
                  ref={actionHeaderRef}
                  width={actionColumnMeasured ? `${getColumnWidth('action')}px` : 'auto'}
                  minW={actionColumnMeasured ? `${getColumnWidth('action')}px` : 'fit-content'}
                  maxW="600px"
                  textAlign="center"
                  color={headerTextColor}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  px={2}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  minH="40px"
                  position="relative"
                  flexShrink={0}
                  _hover={resizable ? { bg: 'rgba(0,0,0,0.05)' } : {}}
                >
                  <Text flex="1" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                    Action
                  </Text>
                  {resizable && (
                    <Box
                      position="absolute"
                      right={0}
                      top={0}
                      bottom={0}
                      width="4px"
                      cursor="col-resize"
                      bg="transparent"
                      _hover={{ bg: 'blue.400' }}
                      onMouseDown={(e) => handleMouseDown(e, 'action')}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <GripVertical size={12} color="gray" />
                    </Box>
                  )}
                </Box>
              )}
              {getVisibleFields().map((field) => (
                <Box
                  key={field.key}
                  width={`${getColumnWidth(field.key)}px`}
                  minW="100px"
                  maxW="500px"
                  textAlign={field.align || 'left'}
                  color={headerTextColor}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  px={3}
                  overflow="hidden"
                  textOverflow="ellipsis"
                  whiteSpace="nowrap"
                  display="flex"
                  alignItems="center"
                  minH="40px"
                  position="relative"
                  _hover={resizable ? { bg: 'rgba(0,0,0,0.05)' } : {}}
                >
                  <Text flex="1" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                    {field.label}
                  </Text>
                  {resizable && (
                    <Box
                      position="absolute"
                      right={0}
                      top={0}
                      bottom={0}
                      width="4px"
                      cursor="col-resize"
                      bg="transparent"
                      _hover={{ bg: 'blue.400' }}
                      onMouseDown={(e) => handleMouseDown(e, field.key)}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <GripVertical size={12} color="gray" />
                    </Box>
                  )}
                </Box>
              ))}
            </Flex>

            {/* Data Rows */}
            <VStack gap={0} align="stretch" minW="max-content">
              {items.map((item, index) => {
                const rowStyling = getRowStyling ? getRowStyling(item) : {};
                return (
                  <Fragment key={item[keyField] || index}>
                    <Box
                      {...(onRowClick ? { onClick: () => onRowClick(item), cursor: 'pointer' } : {})}
                      bg={index % 2 === 0 ? cellBg : altRowBg}
                      _hover={{ bg: hoverBg }}
                      borderBottom="1px solid"
                      borderColor={borderColor}
                      minH="60px"
                      display="flex"
                      align="center"
                      px={4}
                      py={2}
                      minW="max-content"
                      {...rowStyling}
                    >
                      {(action || renderAccordion) && (
                        <Box
                          width={actionColumnMeasured ? `${getColumnWidth('action')}px` : 'auto'}
                          minW={actionColumnMeasured ? `${getColumnWidth('action')}px` : 'fit-content'}
                          maxW="600px"
                          textAlign="center"
                          px={2}
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          flexShrink={0}
                        >
                          <HStack
                            ref={(el) => {
                              actionCellRefs.current[index] = el;
                            }}
                            justifyContent="center"
                            alignItems="center"
                            flexDir={accordionText ? 'column' : 'row'}
                            gap={2}
                            onClick={(e) => e.stopPropagation()}
                            flexWrap="nowrap"
                            flexShrink={0}
                            whiteSpace="nowrap"
                          >
                            {action && (
                              <Box key="action" maxW={'100%'} overflow={'auto'}>
                                {action(item, mainData)}
                              </Box>
                            )}
                            {renderAccordion && (
                              <IconButton
                                key="accordion-toggle"
                                disabled={accordionDiasbled ? accordionDiasbled(item) : false}
                                aria-label="Toggle accordion"
                                onClick={() => onAccordionToggle(item)}
                                variant="ghost"
                                colorPalette="gray"
                                size="sm"
                                _hover={{
                                  bg: accordionHoverBg,
                                }}
                                color={textColor}
                                className="attention-button animate-pulse"
                              >
                                {accordion.includes(item[keyField]) ? (
                                  <ChevronUp color={textColor} />
                                ) : (
                                  <ChevronDown color={textColor} />
                                )}{' '}
                                {accordionText}
                              </IconButton>
                            )}
                          </HStack>
                        </Box>
                      )}
                      {getVisibleFields().map((field) => (
                        <Box
                          key={`${field.key}-${index}`}
                          width={`${getColumnWidth(field.key)}px`}
                          minW="100px"
                          maxW="500px"
                          textAlign={field.align || 'left'}
                          fontSize="sm"
                          color={cellTextColor}
                          px={3}
                          overflow="hidden"
                          textOverflow="ellipsis"
                          whiteSpace="nowrap"
                          display="flex"
                          alignItems="center"
                          minH="40px"
                        >
                          <Box width="100%" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                            {field.renderValue
                              ? field.renderValue(
                                  field.key.split('.').reduce((obj, key) => obj?.[key], item),
                                  mainData,
                                  item
                                )
                              : field.key.split('.').reduce((obj, key) => obj?.[key], item)}
                            {field?.action && field?.action(item, mainData)}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                    {renderAccordion && accordion.includes(item[keyField]) && (
                      <Box bg={accordionBg} borderBottom="1px solid" borderColor={borderColor} maxW="100%" overflow="auto">
                        <Box maxHeight="50vh" overflowY="auto" overflowX="auto" p={4} position="relative">
                          <IconButton
                            // position="sticky"
                            top={6}
                            // right={2}
                            // float="right"
                            onClick={() => onAccordionToggle(item)}
                            bg={closeButtonBg}
                            size="sm"
                            aria-label="Close"
                            zIndex={999}
                            mb={2}
                          >
                            <X color="white" />
                          </IconButton>
                          {renderAccordion(item)}
                        </Box>
                      </Box>
                    )}
                  </Fragment>
                );
              })}
            </VStack>
          </Box>
        </Box>
      )}

      {count && pageSize && page && onPageChange && onPageSizeChange && totalPages > 1 ? (
        <Flex justify={{ base: 'center', md: 'space-between' }} align="center" flexWrap="wrap" gap={4} py={2}>
          <ButtonGroup variant="outline" size="sm">
            <IconButton aria-label="Previous page" onClick={() => onPageChange(page - 1)} disabled={page === 1}>
              <ChevronLeft />
            </IconButton>
            <Box px={3} py={1} borderY="1px solid" borderColor="inherit">
              <Text fontSize="sm" color={paginationTextColor}>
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
              label: size.toString(),
              key: size,
            }))}
            onChange={(option: any) => onPageSizeChange(Number(option.value))}
            defaultValue={{ value: pageSize, label: pageSize?.toString() }}
          />
        </Flex>
      ) : null}
    </Stack>
  );
};
