'use client';

import { Badge, Box, Flex, HStack, Input, Spinner, Text, VStack, useDisclosure } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, User, Users } from 'lucide-react';

import InputComponent from '@/components/Inputs/CustomInputField';
import { User as UserType } from '../../_services/user.service';
import { toaster } from '@/components/ui/toaster';
import { useAllUsers } from '../../_hooks/useUserQueries';
import { useChatContext } from '../../_context/ChatContext';
import { useSelf } from '../../_hooks/useSelf';

interface UserSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserSelected?: (user: UserType) => void;
}

const UserSelectionModal: React.FC<UserSelectionModalProps> = ({ isOpen, onClose, onUserSelected }) => {
  const { createDirectChat } = useChatContext();
  const { self } = useSelf();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  // Debounce search term
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch users using React Query with search
  const {
    data: usersResponse,
    isLoading,
    error,
    refetch,
  } = useAllUsers(1, 100, debouncedSearchTerm, isOpen && !!self?.id);

  // Filter out current user and handle errors
  const filteredUsers = React.useMemo(() => {
    if (!usersResponse?.results) return [];
    return usersResponse.results.filter((user: UserType) => user._id !== self?.id);
  }, [usersResponse?.results, self?.id]);

  // Handle errors
  React.useEffect(() => {
    if (error) {
      toaster.create({
        title: 'Error',
        description: 'Failed to load users',
        type: 'error',
        duration: 5000,
      });
    }
  }, [error]);

  const handleUserSelect = async (user: UserType) => {
    if (!self?.id) return;

    try {
      setSelectedUser(user);
      // Create a direct chat
      const room = await createDirectChat(user._id);

      if (room) {
        toaster.create({
          title: 'Success',
          description: `Chat created with ${user.fullName}`,
          type: 'success',
          duration: 3000,
        });

        if (onUserSelected) {
          onUserSelected(user);
        }

        onClose();
        setSelectedUser(null);
        setSearchTerm('');
      }
    } catch (error) {
      console.error('Failed to create admin direct chat:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to create chat with user',
        type: 'error',
        duration: 5000,
      });
      setSelectedUser(null);
    }
  };

  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case 'admin':
        return 'red';
      case 'tow-company-owner':
        return 'blue';
      case 'tow-company-manager':
        return 'cyan';
      case 'apartment-complex-owner':
        return 'green';
      case 'renter':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const getUserTypeIcon = (userType: string) => {
    switch (userType) {
      case 'admin':
        return '👑';
      case 'tow-company-owner':
        return '🚛';
      case 'tow-company-manager':
        return '👨‍💼';
      case 'apartment-complex-owner':
        return '🏢';
      case 'renter':
        return '👤';
      default:
        return '👤';
    }
  };

  return (
    <DialogComponent isOpen={isOpen} onOpenChange={onClose} title="Select User to Chat With" size="lg">
      <VStack gap={4} align="stretch">
        {/* Search Input */}
        <Box>
          <Flex justify="space-between" align="center" mb={2}>
            <Text fontSize="sm" fontWeight="medium">
              Search Users
            </Text>
            <Button size="xs" variant="ghost" colorPalette="blue" onClick={() => refetch()} loading={isLoading}>
              <RefreshCw size={12} />
            </Button>
          </Flex>
          <HStack>
            <Search size={16} color="gray" />
            <InputComponent
              label="Search Users"
              placeholder="Search by name, email, or user type..."
              value={searchTerm}
              onChange={(e:any) => setSearchTerm(e.target.value)}
            />
          </HStack>
        </Box>

        {/* Users List */}
        <Box maxH="400px" overflowY="auto" border="1px" borderColor="gray.200" borderRadius="md">
          {isLoading ? (
            <Flex align="center" justify="center" p={8}>
              <VStack gap={2}>
                <Spinner size="lg" color="blue.500" />
                <Text color="gray.500" fontSize="sm">
                  Loading users...
                </Text>
              </VStack>
            </Flex>
          ) : error ? (
            <Flex align="center" justify="center" p={8}>
              <VStack gap={2}>
                <Text color="red.500" fontSize="lg">
                  ⚠️
                </Text>
                <Text color="red.500" fontSize="sm" textAlign="center">
                  Failed to load users
                </Text>
                <Button size="sm" colorPalette="blue" variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </VStack>
            </Flex>
          ) : filteredUsers.length === 0 ? (
            <Flex align="center" justify="center" p={8}>
              <VStack gap={2}>
                <Users size={32} color="gray" />
                <Text color="gray.500">{debouncedSearchTerm ? 'No users match your search' : 'No users found'}</Text>
                {debouncedSearchTerm && (
                  <Button size="sm" variant="ghost" onClick={() => setSearchTerm('')}>
                    Clear search
                  </Button>
                )}
              </VStack>
            </Flex>
          ) : (
            <VStack gap={0} align="stretch">
              {filteredUsers.map((user: UserType) => (
                <Box
                  key={user._id}
                  p={4}
                  borderBottom="1px"
                  borderColor="gray.100"
                  _hover={{ bg: 'gray.50' }}
                  cursor="pointer"
                  onClick={() => handleUserSelect(user)}
                  opacity={selectedUser?._id === user._id ? 0.6 : 1}
                >
                  <HStack justify="space-between" align="center">
                    <HStack gap={3}>
                      <Box
                        w="10"
                        h="10"
                        bg="gray.100"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="lg"
                      >
                        {getUserTypeIcon(user.userType)}
                      </Box>
                      <VStack align="start" gap={1}>
                        <Text fontWeight="medium" fontSize="sm">
                          {user.fullName}
                        </Text>
                        <Text color="gray.500" fontSize="xs">
                          {user.email}
                        </Text>
                      </VStack>
                    </HStack>
                    <VStack align="end" gap={1}>
                      <Badge colorPalette={getUserTypeColor(user.userType)} size="sm">
                        {user.userType.replace('-', ' ').toUpperCase()}
                      </Badge>
                      {user.isSuspended && (
                        <Badge colorPalette="red" size="sm">
                          SUSPENDED
                        </Badge>
                      )}
                    </VStack>
                  </HStack>
                </Box>
              ))}
            </VStack>
          )}
        </Box>

        {/* Info Text */}
        <Text fontSize="xs" color="gray.500" textAlign="center">
          Click on a user to start a direct chat with them
        </Text>
      </VStack>

      <MainFooter mt={6}>
        <HStack gap={3}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </HStack>
      </MainFooter>
    </DialogComponent>
  );
};

export default UserSelectionModal;
