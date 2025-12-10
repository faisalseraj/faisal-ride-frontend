'use client';

import { Badge, Box, Button, Flex, HStack, IconButton, Input, Spinner, Text, VStack, useDisclosure } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { MessageCircle, RefreshCw, Search, User, UserPlus, Users, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import InputComponent from '@/components/Inputs/CustomInputField';
import { User as UserType } from '../../_services/user.service';
import { toaster } from '@/components/ui/toaster';
import { useAllUsers } from '../../_hooks/useUserQueries';
import { useChatContext } from '../../_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '../../_hooks/useSelf';

interface EnhancedCreateChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChatCreated?: (room: any) => void;
  context?: 'tow-request' | 'general'; // Context from where the modal was opened
  towRequestId?: string; // If opened from tow request context
}

const EnhancedCreateChatModal: React.FC<EnhancedCreateChatModalProps> = ({ 
  isOpen, 
  onClose, 
  onChatCreated,
  context = 'general',
  towRequestId
}) => {
  const { createRoom, createDirectChat, createTowRequestChat } = useChatContext();
  const { self } = useSelf();
const closeButtonColor = useColorModeValue('gray.500', 'gray.400');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<UserType[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  // Debounce search term
  useEffect(() => {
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
  const filteredUsers = useMemo(() => {
    if (!usersResponse?.results) return [];
    return usersResponse.results.filter((user: UserType) => 
      user._id !== self?.id && 
      !selectedUsers.some(selected => selected._id === user._id)
    );
  }, [usersResponse?.results, self?.id, selectedUsers]);

  // Auto-detect chat type based on context and selected users
  const chatType = useMemo(() => {
    if (context === 'tow-request') return 'tow-request';
    if (selectedUsers.length === 1) return 'direct';
    if (selectedUsers.length > 1) return 'group';
    return 'direct';
  }, [context, selectedUsers.length]);

  // Generate chat name based on selected users
  const chatName = useMemo(() => {
    if (context === 'tow-request') return `Tow Request Chat`;
    if (selectedUsers.length === 1) return selectedUsers[0].fullName;
    if (selectedUsers.length > 1) {
      const names = selectedUsers.map(user => user.fullName).join(', ');
      return names.length > 50 ? `${names.substring(0, 47)}...` : names;
    }
    return '';
  }, [context, selectedUsers]);

  const handleUserSelect = (user: UserType) => {
    if (!selectedUsers.some(selected => selected._id === user._id)) {
      setSelectedUsers(prev => [...prev, user]);
    }
  };

  const handleUserRemove = (userId: string) => {
    setSelectedUsers(prev => prev.filter(user => user._id !== userId));
  };

  const handleCreateChat = async () => {
    if (selectedUsers.length === 0) {
      toaster.create({
        title: 'No Users Selected',
        description: 'Please select at least one user to create a chat',
        type: 'warning',
        duration: 3000,
      });
      return;
    }

    setIsCreating(true);

    try {
      let room;

      if (context === 'tow-request' && towRequestId) {
        // Create tow request chat
        room = await createTowRequestChat(towRequestId);
      } else if (selectedUsers.length === 1) {
        // Create direct chat
        room = await createDirectChat(selectedUsers[0]._id);
      } else {
        // Create group chat
        const participantIds = selectedUsers.map(user => user._id);
        room = await createRoom({
          name: chatName,
          type: 'group',
          participants: participantIds,
        });
      }

      if (room) {
        toaster.create({
          title: 'Chat Created',
          description: `Successfully created ${chatType === 'direct' ? 'direct' : chatType === 'group' ? 'group' : 'tow request'} chat`,
          type: 'success',
          duration: 3000,
        });

        if (onChatCreated) {
          onChatCreated(room);
        }

        // Reset form
        setSelectedUsers([]);
        setSearchTerm('');
        onClose();
      }
    } catch (error) {
      console.error('Failed to create chat:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to create chat. Please try again.',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsCreating(false);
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

  const getChatTypeInfo = () => {
    switch (chatType) {
      case 'tow-request':
        return {
          icon: <MessageCircle size={16} />,
          label: 'Tow Request Chat',
          description: 'Chat for tow request participants'
        };
      case 'direct':
        return {
          icon: <User size={16} />,
          label: 'Direct Message',
          description: 'Private chat between two users'
        };
      case 'group':
        return {
          icon: <Users size={16} />,
          label: 'Group Chat',
          description: `Chat with ${selectedUsers.length} participants`
        };
      default:
        return {
          icon: <MessageCircle size={16} />,
          label: 'Chat',
          description: 'New chat'
        };
    }
  };

  const chatTypeInfo = getChatTypeInfo();

  return (
    <DialogComponent 
      isOpen={isOpen} 
      onOpenChange={onClose} 
      title="Create New Chat" 
      size="lg"
    >
      <VStack gap={4} align="stretch">
        {/* Chat Type Preview */}
        <Box p={3} bg="blue.50" borderRadius="md" borderLeft="4px solid" borderLeftColor="blue.500">
          <HStack gap={2}>
            {chatTypeInfo.icon}
            <VStack align="start" gap={0}>
              <Text fontSize="sm" fontWeight="medium" color="blue.900">
                {chatTypeInfo.label}
              </Text>
              <Text fontSize="xs" color="blue.700">
                {chatTypeInfo.description}
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Selected Users */}
        {selectedUsers.length > 0 && (
          <Box>
            <Text mb={2} fontSize="sm" fontWeight="medium">
              Selected Participants ({selectedUsers.length})
            </Text>
            <VStack gap={2} align="stretch">
              {selectedUsers.map((user) => (
                <HStack
                  key={user._id}
                  p={2}
                  bg="gray.50"
                  borderRadius="md"
                  justify="space-between"
                >
                  <HStack gap={2}>
                    <Box
                      w="8"
                      h="8"
                      bg="gray.100"
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontSize="sm"
                    >
                      {getUserTypeIcon(user.userType)}
                    </Box>
                    <VStack align="start" gap={0}>
                      <Text fontSize="sm" fontWeight="medium">
                        {user.fullName}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {user.email}
                      </Text>
                    </VStack>
                  </HStack>
                  <IconButton
                    size="xs"
                    variant="ghost"
                    bg={closeButtonColor}
                    _hover={{
                      bg: closeButtonColor,
                    }}
                    _active={{
                      bg: closeButtonColor,
                    }}
                    onClick={() => handleUserRemove(user._id)}
                  >
                    <X size={12} />
                  </IconButton>
                </HStack>
              ))}
            </VStack>
          </Box>
        )}

        {/* Search Users */}
        {context !== 'tow-request' && (
          <Box>
            <Flex justify="space-between" align="center" mb={2}>
              <Text fontSize="sm" fontWeight="medium">
                Add Participants
              </Text>
              <Button size="xs" variant="ghost" colorScheme="blue" onClick={() => refetch()} loading={isLoading}>
                <RefreshCw size={12} />
              </Button>
            </Flex>
            <HStack>
              <Search size={16} color="gray" />
              <InputComponent
                label="Search Users"
                placeholder="Search by name, email, or user type..."
                value={searchTerm}
                onChange={(e: any) => setSearchTerm(e.target.value)}
              />
            </HStack>
          </Box>
        )}

        {/* Users List */}
        {context !== 'tow-request' && (
          <Box maxH="300px" overflowY="auto" border="1px" borderColor="gray.200" borderRadius="md">
            {isLoading ? (
              <Flex align="center" justify="center" p={6}>
                <VStack gap={2}>
                  <Spinner size="lg" color="blue.500" />
                  <Text color="gray.500" fontSize="sm">
                    Loading users...
                  </Text>
                </VStack>
              </Flex>
            ) : error ? (
              <Flex align="center" justify="center" p={6}>
                <VStack gap={2}>
                  <Text color="red.500" fontSize="lg">
                    ⚠️
                  </Text>
                  <Text color="red.500" fontSize="sm" textAlign="center">
                    Failed to load users
                  </Text>
                  <ButtonComponent size="sm" variant="secondary" onClick={() => refetch()}>
                    Retry
                  </ButtonComponent>
                </VStack>
              </Flex>
            ) : filteredUsers.length === 0 ? (
              <Flex align="center" justify="center" p={6}>
                <VStack gap={2}>
                  <Users size={32} color="gray" />
                  <Text color="gray.500">
                    {debouncedSearchTerm ? 'No users match your search' : 'No users found'}
                  </Text>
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
                    p={3}
                    borderBottom="1px"
                    borderColor="gray.100"
                    _hover={{ bg: 'gray.50' }}
                    cursor="pointer"
                    onClick={() => handleUserSelect(user)}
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
                        <Badge colorScheme={getUserTypeColor(user.userType)} size="sm">
                          {user.userType.replace('-', ' ').toUpperCase()}
                        </Badge>
                        {user.isSuspended && (
                          <Badge colorScheme="red" size="sm">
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
        )}

        {/* Info Text */}
        <Text fontSize="xs" color="gray.500" textAlign="center">
          {context === 'tow-request' 
            ? 'This will create a chat for the tow request participants'
            : 'Click on users to add them to the chat'
          }
        </Text>
      </VStack>

      <MainFooter mt={6}>
        <HStack gap={3}>
          <Button variant="ghost" onClick={onClose} disabled={isCreating}>
            Cancel
          </Button>
          <Button 
            colorScheme="blue" 
            onClick={handleCreateChat}
            loading={isCreating}
            disabled={selectedUsers.length === 0 && context !== 'tow-request'}
          >
            {isCreating ? 'Creating...' : 'Create Chat'}
          </Button>
        </HStack>
      </MainFooter>
    </DialogComponent>
  );
};

export default EnhancedCreateChatModal;
