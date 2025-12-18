'use client';

import { Box, Menu, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { ChevronUp, ClosedCaptionIcon, Cross, Settings } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import { useColorModeValue } from '@/components/ui/color-mode';

interface FieldVisibilityDropdownProps {
  fields: { key: string; label: string; align?: string; renderValue?: any; action?: any; overflow?: string }[];
  tableId: string;
  onFieldsChange: (visibleFields: Record<string, boolean>) => void;
}

export const FieldVisibilityDropdown = memo<FieldVisibilityDropdownProps>(({ fields, tableId, onFieldsChange }) => {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const [isOpen, setIsOpen] = useState(false);
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Theme colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBg = useColorModeValue('gray.100', 'gray.600');
  const scrollbarTrackColor = useColorModeValue('#f1f1f1', '#2d3748');
  const scrollbarThumbColor = useColorModeValue('#c1c1c1', '#4a5568');
  const scrollbarThumbHoverColor = useColorModeValue('#a8a8a8', '#718096');

  // Field visibility management with localStorage
  const saveFieldVisibility = useCallback(
    (visibility: Record<string, boolean>) => {
      try {
        localStorage.setItem(`table-field-visibility-${tableId}`, JSON.stringify(visibility));
      } catch (error) {
        console.warn('Failed to save field visibility to localStorage:', error);
      }
    },
    [tableId]
  );

  const loadFieldVisibility = useCallback(() => {
    try {
      const saved = localStorage.getItem(`table-field-visibility-${tableId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        setVisibleFields(parsed);
        onFieldsChange(parsed);
      } else {
        // Initialize all fields as visible by default
        const defaultVisibility: Record<string, boolean> = {};
        fields.forEach((field) => {
          defaultVisibility[field.key] = true;
        });
        setVisibleFields(defaultVisibility);
        onFieldsChange(defaultVisibility);
        saveFieldVisibility(defaultVisibility);
      }
    } catch (error) {
      console.warn('Failed to load field visibility from localStorage:', error);
      // Fallback to all fields visible
      const defaultVisibility: Record<string, boolean> = {};
      fields.forEach((field) => {
        defaultVisibility[field.key] = true;
      });
      setVisibleFields(defaultVisibility);
      onFieldsChange(defaultVisibility);
    }
  }, [tableId, fields, onFieldsChange, saveFieldVisibility]);

  // Load field visibility on mount
  useEffect(() => {
    loadFieldVisibility();
  }, [loadFieldVisibility]);

  // Calculate visible fields count
  const visibleFieldsList = fields.filter((field) => visibleFields[field.key] !== false);
  const allFieldsVisible = visibleFieldsList.length === fields.length;

  // Close dropdown when clicking outside or on escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleShowAll = useCallback(() => {
    const newVisibility: Record<string, boolean> = {};
    fields.forEach((field) => {
      newVisibility[field.key] = true;
    });
    setVisibleFields(newVisibility);
    onFieldsChange(newVisibility);
    saveFieldVisibility(newVisibility);
  }, [fields, onFieldsChange, saveFieldVisibility]);

  const handleHideAll = useCallback(() => {
    const newVisibility: Record<string, boolean> = {};
    fields.forEach((field) => {
      newVisibility[field.key] = false;
    });
    setVisibleFields(newVisibility);
    onFieldsChange(newVisibility);
    saveFieldVisibility(newVisibility);
  }, [fields, onFieldsChange, saveFieldVisibility]);

  const handleToggleField = useCallback(
    (fieldKey: string, event?: React.MouseEvent | React.FormEvent) => {
      // Prevent event propagation to avoid closing the menu
      if (event) {
        event.stopPropagation();
        event.preventDefault();
      }

      setVisibleFields((prev) => {
        const updated = { ...prev, [fieldKey]: !prev[fieldKey] };
        onFieldsChange(updated);
        saveFieldVisibility(updated);
        return updated;
      });
    },
    [onFieldsChange, saveFieldVisibility]
  );

  return (
    <Box position="relative" ref={dropdownRef}>
      <Menu.Root
        open={isOpen}
        onOpenChange={(details) => {
          setIsOpen(details.open);
        }}
        closeOnSelect={false}
      >
        <Menu.Trigger asChild>
          <Button
            onClick={(e) => {
              setIsOpen(!isOpen);
            }}
            size={{ base: 'xs', md: 'sm' }}
            variant="outline"
            colorPalette="gray"
            _hover={{ bg: hoverBg }}
            _active={{ bg: hoverBg }}
            minW={{ base: 'auto', md: '120px' }}
            px={{ base: 2, md: 3 }}
            minH={{ base: '32px', md: '36px' }}
            touchAction="manipulation"
          >
            {isOpen ? <ChevronUp /> : <Settings size={isMobile ? 14 : 16} style={{ marginRight: isMobile ? '4px' : '8px' }} />}

            <Text display={{ base: 'none', sm: 'inline' }}>
              Fields ({visibleFieldsList.length}/{fields.length})
            </Text>
            <Text display={{ base: 'inline', sm: 'none' }}>
              {visibleFieldsList.length}/{fields.length}
            </Text>
          </Button>
        </Menu.Trigger>

        <Menu.Positioner>
          <Menu.Content
            minW={{ base: '100%', md: '200px' }}
            maxW={{ base: '100%', md: '300px' }}
            maxH={{ base: '50vh', md: '300px' }}
            overflowY="auto"
            bg={cardBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            boxShadow="lg"
            zIndex={1000}
            p={{ base: 1, md: 2 }}
            css={{
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: scrollbarTrackColor,
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: scrollbarThumbColor,
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-thumb:hover': {
                background: scrollbarThumbHoverColor,
              },
              scrollbarWidth: 'thin',
              scrollbarColor: `${scrollbarThumbColor} ${scrollbarTrackColor}`,
            }}
          >
            <VStack align="stretch" gap={{ base: 0.5, md: 1 }}>
              <Menu.Item
                value="show-all"
                onSelect={() => {
                  handleShowAll();
                }}
                disabled={allFieldsVisible}
                h={{ base: '36px', md: '40px' }}
                px={{ base: 2, md: 3 }}
                _hover={{ bg: hoverBg }}
                _active={{ bg: hoverBg }}
                touchAction="manipulation"
                justifyContent="flex-start"
                cursor="pointer"
              >
                <Checkbox
                  checked={allFieldsVisible}
                  mr={2}
                  size={{ base: 'sm', md: 'sm' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleShowAll();
                  }}
                />
                <Text fontSize={{ base: 'xs', md: 'sm' }}>Show All</Text>
              </Menu.Item>

              <Menu.Item
                value="hide-all"
                onSelect={() => {
                  handleHideAll();
                }}
                disabled={visibleFieldsList.length === 0}
                h={{ base: '36px', md: '40px' }}
                px={{ base: 2, md: 3 }}
                _hover={{ bg: hoverBg }}
                _active={{ bg: hoverBg }}
                touchAction="manipulation"
                justifyContent="flex-start"
                cursor="pointer"
              >
                <Checkbox
                  checked={false}
                  mr={2}
                  size={{ base: 'sm', md: 'md' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleHideAll();
                  }}
                />
                <Text fontSize={{ base: 'xs', md: 'sm' }}>Hide All</Text>
              </Menu.Item>

              <Menu.Separator borderColor={borderColor} my={{ base: 0.5, md: 1 }} />

              <Menu.ItemGroup>
                {fields.map((field) => (
                  <Menu.CheckboxItem
                    key={field.key}
                    value={field.key}
                    checked={visibleFields[field.key] !== false}
                    // onCheckedChange={() => handleToggleField(field.key)}
                    h={{ base: '36px', md: '40px' }}
                    px={{ base: 2, md: 3 }}
                    _hover={{ bg: hoverBg }}
                    _active={{ bg: hoverBg }}
                    touchAction="manipulation"
                    justifyContent="flex-start"
                  >
                    {/* <Menu.ItemIndicator> */}
                    <Checkbox
                      checked={visibleFields[field.key] !== false}
                      mr={2}
                      size={{ base: 'sm', md: 'md' }}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleToggleField(field.key, e);
                      }}
                    />
                    {/* </Menu.ItemIndicator> */}
                    <Text
                      fontSize={{ base: 'xs', md: 'sm' }}
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                      flex="1"
                      textAlign="left"
                    >
                      {field.label}
                    </Text>
                  </Menu.CheckboxItem>
                ))}
              </Menu.ItemGroup>
            </VStack>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
    </Box>
  );
});

FieldVisibilityDropdown.displayName = 'FieldVisibilityDropdown';
