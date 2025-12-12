'use client';

import {
  Box,
  Card,
  Flex,
  HStack,
  IconButton,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Spinner,
  Text,
  VStack,
  useBreakpointValue,
  useDisclosure,
} from '@chakra-ui/react';
import { CheckCheck, MessageCircle, UserPlus } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import ChatList from './ChatList';
import { ChatRoom } from '../../_services/chat.service';
import ChatWindow from './ChatWindow';
import EnhancedCreateChatModal from './EnhancedCreateChatModal';
import UserSelectionModal from './UserSelectionModal';
import { toaster } from '@/components/ui/toaster';
import { useChatContext } from '../../_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMarkAllRoomsAsRead } from '../../_hooks/useChatQueries';
import { useRouter } from 'next/navigation';
import { useSelf } from '../../_hooks/useSelf';

interface ChatPageProps {
  onRoomSelect?: (room: ChatRoom) => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ onRoomSelect }) => {
  const { currentRoom, setCurrentRoom, createRoom, createTowRequestChat, isLoading, error, clearError, refetchRooms } = useChatContext();
  const router = useRouter();
  const { self } = useSelf();
  const { open: isUserSelectionOpen, onOpen: onUserSelectionOpen, onClose: onUserSelectionClose } = useDisclosure();
  const { open: isEnhancedCreateOpen, onOpen: onEnhancedCreateOpen, onClose: onEnhancedCreateClose } = useDisclosure();
  const [createContext, setCreateContext] = useState<'general' | 'tow-request'>('general');
  const [towRequestId, setTowRequestId] = useState<string | undefined>();
  const [showChatList, setShowChatList] = useState(true);
  
  // Mark all rooms as read mutation
  const markAllRoomsAsReadMutation = useMarkAllRoomsAsRead();
  // Theme-aware colors
  const pageBg = useColorModeValue('gray.100', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const headerBg = useColorModeValue('white', 'gray.800');
  const headerBorderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.50', 'gray.700');
  const emptyStateTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateIconColor = useColorModeValue('gray.400', 'gray.500');
  const errorBg = useColorModeValue('red.50', 'red.900');
  const errorBorderColor = useColorModeValue('red.200', 'red.700');
  const errorTextColor = useColorModeValue('red.800', 'red.200');
  const errorSubTextColor = useColorModeValue('red.700', 'red.300');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const messagesBg = useColorModeValue('white', 'gray.900');

  // Mobile responsiveness
  const isMobile = useBreakpointValue({ base: true, md: false });

  // On mobile, hide chat list if we have a current room
  useEffect(() => {
    if (isMobile && currentRoom) {
      setShowChatList(false);
    }
  }, [isMobile, currentRoom]);

  const handleRoomSelect = (room: ChatRoom) => {
    console.log('🔍 ChatPage: Room selected', {
      roomId: room.id,
      roomName: room.name,
      roomType: room.type,
      participants: room.participants?.length || 0,
    });

    if (onRoomSelect) {
      onRoomSelect(room);
    } else {
      setCurrentRoom(room);
    }

    // On mobile, hide chat list when room is selected
    if (isMobile) {
      setShowChatList(false);
    }
  };

  const handleBackToList = () => {

    if (isMobile) {
      router.push('/chat');
    } else {
      setShowChatList(true);
      setCurrentRoom(null);
    }
  };

  const handleCreateGeneralChat = () => {
    setCreateContext('general');
    setTowRequestId(undefined);
    onEnhancedCreateOpen();
  };

  const handleCreateTowRequestChat = (requestId?: string) => {
    setCreateContext('tow-request');
    setTowRequestId(requestId);
    onEnhancedCreateOpen();
  };

  const handleChatCreated = (room: ChatRoom) => {
    setCurrentRoom(room);
    if (onRoomSelect) {
      onRoomSelect(room);
    }
  };

  const handleUserSelected = (user: any) => {
    // User selection is handled in the UserSelectionModal
    // This callback can be used for additional actions if needed
    console.log('User selected for chat:', user);
  };

  const handleMarkAllAsRead = () => {
    markAllRoomsAsReadMutation.mutate(undefined, {
      onSuccess: (result) => {
        if (result?.markedRooms) {
          toaster.create({
            title: `Marked ${result.markedRooms} rooms as read`,
            type: 'success'
          });
        }
      },
      onError: (error) => {
        console.error('Error marking all rooms as read:', error);
        toaster.create({
          title: 'Failed to mark all rooms as read',
          type: 'error'
        });
      }
    });
  };

  // Check if user is admin
  const isAdmin = self?.userType?.includes('admin');

  // Loading skeleton component
  const ChatLoadingSkeleton = () => (
    <Box p={{ base: 2, md: 8 }} bg={pageBg} minH="100vh">
      <Card.Root mt={{ base: 2, md: 6 }} shadow="md">
        <Flex
          h={{ base: 'calc(100vh - 80px)', md: 'calc(100vh - 200px)' }}
          bg={cardBg}
          direction={{ base: 'column', lg: 'row' }}
        >
          {/* Left sidebar skeleton - Chat list */}
          <Box
            w={{ base: '100%', lg: '400px' }}
            h={{ base: '100%', lg: 'auto' }}
            borderRight={{ base: 'none', lg: '1px' }}
            borderBottom={{ base: '1px', lg: 'none' }}
            borderColor={headerBorderColor}
            display="flex"
            flexDirection="column"
          >
            {/* Header skeleton */}
            <Box p={{ base: 3, md: 4 }} borderBottom="1px" borderColor={headerBorderColor} bg={headerBg}>
              <Flex align="center" justify="space-between">
                <Skeleton height="20px" width="120px" />
                <HStack gap={1}>
                  <SkeletonCircle size="8" />
                  <SkeletonCircle size="8" />
                </HStack>
              </Flex>
            </Box>

            {/* Chat list skeleton */}
            <Box flex="1" overflowY="auto" p={{ base: 3, md: 4 }}>
              <VStack gap={{ base: 1, md: 2 }} align="stretch">
                {[...Array(5)].map((_, index) => (
                  <Box
                    key={index}
                    p={{ base: 3, md: 4 }}
                    borderRadius={{ base: 'md', md: 'lg' }}
                    bg={cardBg}
                    border="1px solid"
                    borderColor={borderColor}
                  >
                    <Flex alignItems="start" gap={{ base: 2, md: 3 }}>
                      {/* Avatar skeleton */}
                      <SkeletonCircle size={{ base: '10', md: '12' }} />

                      {/* Content skeleton */}
                      <Box flex="1" minW={0}>
                        <Flex align="center" justify="space-between" mb={1}>
                          <Skeleton height="16px" width="120px" />
                          <Skeleton height="12px" width="60px" />
                        </Flex>

                        <SkeletonText noOfLines={2} mb={2} />

                        <Flex align="center" justify="space-between">
                          <Skeleton height="16px" width="40px" />
                          <Skeleton height="16px" width="60px" />
                        </Flex>
                      </Box>
                    </Flex>
                  </Box>
                ))}
              </VStack>
            </Box>
          </Box>

          {/* Right side skeleton - Chat window */}
          <Box flex="1" display="flex" flexDirection="column" h={{ base: '100%', lg: 'auto' }}>
            {/* Chat header skeleton */}
            <Box p={{ base: 3, md: 4 }} borderBottom="1px" borderColor={headerBorderColor} bg={headerBg}>
              <Flex alignItems="center" justifyContent="space-between">
                <Flex alignItems="center" gap={{ base: 2, md: 3 }} flex="1" minW={0}>
                  <SkeletonCircle size={{ base: '8', md: '10' }} />
                  <Box flex="1" minW={0}>
                    <Skeleton height="18px" width="150px" mb={1} />
                    <HStack gap={2}>
                      <Skeleton height="16px" width="60px" />
                      <Skeleton height="14px" width="80px" />
                    </HStack>
                  </Box>
                </Flex>
                <HStack gap={1} display={{ base: 'none', md: 'flex' }}>
                  <SkeletonCircle size="8" />
                  <SkeletonCircle size="8" />
                </HStack>
              </Flex>
            </Box>

            {/* Messages skeleton */}
            <Box flex="1" overflowY="auto" p={{ base: 3, md: 4 }} bg={messagesBg}>
              <VStack gap={4} align="stretch">
                {[...Array(8)].map((_, index) => (
                  <Flex key={index} justify={index % 3 === 0 ? 'flex-end' : 'flex-start'} align="flex-start" gap={2}>
                    {index % 3 !== 0 && <SkeletonCircle size="8" />}
                    <Box maxW="70%" p={3} borderRadius="lg" bg={index % 3 === 0 ? 'blue.500' : 'gray.100'}>
                      <SkeletonText
                        noOfLines={Math.floor(Math.random() * 3) + 1}
                        color={index % 3 === 0 ? 'white' : 'gray.600'}
                      />
                      <Skeleton height="10px" width="60px" mt={2} color={index % 3 === 0 ? 'blue.200' : 'gray.400'} />
                    </Box>
                    {index % 3 === 0 && <SkeletonCircle size="8" />}
                  </Flex>
                ))}
              </VStack>
            </Box>

            {/* Input skeleton */}
            <Box p={{ base: 3, md: 4 }} borderTop="1px" borderColor={headerBorderColor} bg={headerBg}>
              <Flex align="center" gap={2}>
                <Skeleton height="40px" flex="1" borderRadius="full" />
                <SkeletonCircle size="10" />
              </Flex>
            </Box>
          </Box>
        </Flex>
      </Card.Root>
    </Box>
  );

  if (isLoading) {
    return <ChatLoadingSkeleton />;
  }

  return (
    <Box p={{ base: 2, md: 8 }} bg={pageBg} minH="100vh">
      {/* Error Alert */}
      {error && (
        <Box
          position="fixed"
          top={4}
          left={4}
          right={4}
          zIndex={1000}
          p={4}
          bg={errorBg}
          border="1px solid"
          borderColor={errorBorderColor}
          borderRadius="md"
        >
          <Text color={errorTextColor} fontWeight="semibold">
            Error!
          </Text>
          <Text color={errorSubTextColor}>{error}</Text>
        </Box>
      )}

      <Card.Root mt={{ base: 2, md: 6 }} shadow="md">
        <Flex
          h={{ base: 'calc(100vh - 80px)', md: 'calc(100vh - 200px)' }}
          bg={cardBg}
          direction={{ base: 'column', lg: 'row' }}
        >
          {/* Left sidebar - Chat list */}
          <Box
            w={{ base: '100%', lg: '400px' }}
            h={{ base: showChatList ? '100%' : '0', lg: 'auto' }}
            borderRight={{ base: 'none', lg: '1px' }}
            borderBottom={{ base: '1px', lg: 'none' }}
            borderColor={headerBorderColor}
            display={{ base: showChatList ? 'flex' : 'none', lg: 'flex' }}
            flexDirection="column"
            overflow="hidden"
          >
            {/* Header */}
            <Box p={{ base: 3, md: 4 }} borderBottom="1px" borderColor={headerBorderColor} bg={headerBg}>
              <Flex align="center" justify="space-between">
                <Text fontSize={{ base: 'md', md: 'lg' }} fontWeight="semibold" color={textColor}>
                  Conversations
                </Text>
                <HStack gap={1}>
                  <IconButton
                    aria-label="Mark all as read"
                    size="sm"
                    variant="ghost"
                    colorScheme="green"
                    onClick={handleMarkAllAsRead}
                    title="Mark all conversations as read"
                    loading={markAllRoomsAsReadMutation.isPending}
                    disabled={markAllRoomsAsReadMutation.isPending}
                  >
                    {markAllRoomsAsReadMutation.isPending ? (
                      <Spinner size="sm" />
                    ) : (
                      <CheckCheck size={isMobile ? 14 : 16} />
                    )}
                  </IconButton>
                  <IconButton
                    aria-label="Create new chat"
                    size="sm"
                    variant="ghost"
                    colorScheme="blue"
                    onClick={handleCreateGeneralChat}
                    title="Create new chat"
                  >
                    <UserPlus size={isMobile ? 14 : 16} />
                  </IconButton>
                  <IconButton
                    aria-label="Create tow request chat"
                    size="sm"
                    variant="ghost"
                    colorScheme="gray"
                    onClick={() => handleCreateTowRequestChat('sample-tow-request-id')}
                    title="Create tow request chat"
                  >
                    <MessageCircle size={isMobile ? 14 : 16} />
                  </IconButton>
                </HStack>
              </Flex>
            </Box>

            {/* Chat list */}
            <Box flex="1" overflowY="auto" p={{ base: 3, md: 4 }}>
              <ChatList onRoomSelect={handleRoomSelect} />
            </Box>
          </Box>

          {/* Right side - Chat window */}
          <Box
            flex="1"
            display={{ base: showChatList ? 'none' : 'flex', lg: 'flex' }}
            flexDirection="column"
            h={{ base: '100%', lg: 'auto' }}
          >
            {currentRoom ? (
              <ChatWindow roomId={currentRoom.id} onBack={isMobile ? handleBackToList : undefined} />
            ) : isLoading ? (
              <Flex flex="1" align="center" justify="center" bg={emptyStateBg}>
                <VStack gap={4}>
                  <Spinner size="xl" color="blue.500" />
                  <Text color={subTextColor}>Loading chat...</Text>
                </VStack>
              </Flex>
            ) : (
              <Flex flex="1" align="center" justify="center" bg={emptyStateBg}>
                <VStack gap={4}>
                  <Box
                    w="16"
                    h="16"
                    bg={emptyStateIconColor}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <MessageCircle size={32} color={emptyStateIconColor} />
                  </Box>
                  <VStack gap={2}>
                    <Text fontSize="lg" fontWeight="medium" color={textColor}>
                      Welcome to Chat
                    </Text>
                    <Text color={subTextColor} textAlign="center">
                      {isMobile ? 'Select a chat to start messaging' : 'Select a chat from the sidebar to start messaging'}
                    </Text>
                  </VStack>
                </VStack>
              </Flex>
            )}
          </Box>
        </Flex>
      </Card.Root>

      {/* Enhanced Create Chat Modal */}
      <EnhancedCreateChatModal
        isOpen={isEnhancedCreateOpen}
        onClose={onEnhancedCreateClose}
        onChatCreated={handleChatCreated}
        context={createContext}
        towRequestId={towRequestId}
      />

      {/* User Selection Modal for Admin */}
      {isAdmin && (
        <UserSelectionModal
          isOpen={isUserSelectionOpen}
          onClose={onUserSelectionClose}
          onUserSelected={handleUserSelected}
        />
      )}
    </Box>
  );
};

export default ChatPage;
