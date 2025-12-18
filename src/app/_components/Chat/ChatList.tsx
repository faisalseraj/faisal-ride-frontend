'use client';

import {
  Badge,
  Box,
  Flex,
  HStack,
  Icon,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Spinner,
  Text,
  Tooltip,
  VStack,
  useBreakpointValue,
} from '@chakra-ui/react';
import { MessageCircle, User, Users } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { useChatContext } from '../../_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '../../_hooks/useSelf';
import { useSocketContext } from '../../_context/SocketContext';

interface ChatListProps {
  onRoomSelect: (room: any) => void;
}

const ChatList: React.FC<ChatListProps> = ({ onRoomSelect }) => {
  const { rooms, currentRoom, isLoading, error } = useChatContext();
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const [isJoiningRooms, setIsJoiningRooms] = useState(false);
  
  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const unreadBg = useColorModeValue('blue.25', 'blue.800');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const selectedBorderColor = useColorModeValue('blue.500', 'blue.400');
  const unreadBorderColor = useColorModeValue('blue.300', 'blue.500');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.100', 'gray.700');
  const emptyStateTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateIconColor = useColorModeValue('gray.400', 'gray.500');
  const errorBg = useColorModeValue('red.50', 'red.900');
  const errorBorderColor = useColorModeValue('red.200', 'red.700');
  const errorTextColor = useColorModeValue('red.800', 'red.200');
  const errorSubTextColor = useColorModeValue('red.700', 'red.300');
  
  // Mobile responsiveness
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Join all chat rooms via socket
  const joinAllRooms = useCallback(async () => {
    if (!socket || !self?.id || !rooms || rooms.length === 0) {
      console.log('🔔 ChatList: Cannot join rooms - missing socket, self, or rooms');
      return;
    }

    console.log('🔔 ChatList: Joining all chat rooms via socket', { roomCount: rooms.length });
    setIsJoiningRooms(true);
    
    try {
      // Join all rooms with a small delay between each to avoid overwhelming the server
      for (let i = 0; i < rooms.length; i++) {
        const room = rooms[i];
        console.log(`🔔 ChatList: Joining room ${room.id} (${room.name || 'Unnamed'})`);
        socket.emit('joinChatRoom', { roomId: room.id });
        
        // Small delay between joins
        if (i < rooms.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      console.log('🔔 ChatList: Successfully joined all rooms');
    } catch (error) {
      console.error('🔔 ChatList: Error joining rooms:', error);
    } finally {
      setIsJoiningRooms(false);
    }
  }, [socket, self?.id, rooms]);

  // Join all rooms when component mounts or rooms change
  useEffect(() => {
    if (rooms && rooms.length > 0 && socket && self?.id) {
      console.log('🔔 ChatList: Rooms loaded, joining all rooms');
      joinAllRooms();
    }
  }, [rooms, socket, self?.id, joinAllRooms]);

  // Cleanup: Leave all rooms when component unmounts
  useEffect(() => {
    return () => {
      if (socket && rooms && rooms.length > 0) {
        console.log('🔔 ChatList: Component unmounting, leaving all rooms');
        rooms.forEach((room) => {
          socket.emit('leaveChatRoom', { roomId: room.id });
        });
      }
    };
  }, [socket, rooms]);
  

  if (isLoading) {
    return (
      <VStack gap={{ base: 1, md: 2 }} align="stretch">
        {[...Array(5)].map((_, index) => (
          <Box
            key={index}
            p={{ base: 3, md: 4 }}
            borderRadius={{ base: "md", md: "lg" }}
            bg={cardBg}
            border="1px solid"
            borderColor={borderColor}
          >
            <Flex alignItems="start" gap={{ base: 2, md: 3 }}>
              {/* Avatar skeleton */}
              <SkeletonCircle size={{ base: "10", md: "12" }} />
              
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
    );
  }

  if (error) {
    return (
      <Box p={4} bg={errorBg} border="1px solid" borderColor={errorBorderColor} borderRadius="md">
        <Text color={errorTextColor} fontWeight="semibold" mb={2}>Error loading chats!</Text>
        <Text color={errorSubTextColor}>{error}</Text>
      </Box>
    );
  }

  if (!rooms || rooms.length === 0) {
    return (
      <VStack gap={4} align="center" justify="center" h="64" color={emptyStateTextColor}>
        <Box 
          w="16" 
          h="16" 
          bg={emptyStateBg} 
          borderRadius="full" 
          display="flex" 
          alignItems="center" 
          justifyContent="center"
        >
          <MessageCircle size={32} color={emptyStateIconColor} />
        </Box>
        <VStack gap={2}>
          <Text fontSize="lg" fontWeight="medium" color={textColor}>
            No chats yet
          </Text>
          <Text fontSize="sm" color={subTextColor}>
            Start a conversation or create a group chat
          </Text>
        </VStack>
      </VStack>
    );
  }

  return (
    <VStack gap={{ base: 1, md: 2 }} align="stretch">
      {/* Joining rooms indicator */}
      {isJoiningRooms && (
        <Box
          p={2}
          bg={cardBg}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="md"
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap={2}
        >
          <Spinner size="sm" color="blue.500" />
          <Text fontSize="sm" color={subTextColor}>
            Connecting to conversations...
          </Text>
        </Box>
      )}
      
      {rooms?.map((room) => (
        <Box
          key={room.id}
          p={{ base: 3, md: 4 }}
          borderRadius={{ base: "md", md: "lg" }}
          cursor="pointer"
          transition="all 0.2s"
          bg={currentRoom?.id === room.id ? selectedBg : room.unreadCount > 0 ? unreadBg : cardBg}
          borderLeft={currentRoom?.id === room.id ? '4px solid' : room.unreadCount > 0 ? '4px solid' : '1px solid'}
          borderLeftColor={currentRoom?.id === room.id ? selectedBorderColor : room.unreadCount > 0 ? unreadBorderColor : borderColor}
          borderColor={borderColor}
          _hover={{ bg: currentRoom?.id === room.id ? selectedBg : hoverBg }}
          onClick={() => onRoomSelect(room)}
        >
          <Flex alignItems="start" gap={{ base: 2, md: 3 }}>
            {/* Room Avatar */}
            <Box flexShrink={0}>
              {room.type === 'direct' ? (
                <Avatar 
                  size={{ base: "sm", md: "md" }} 
                  bg="blue.100" 
                  color="blue.600"
                >
                  {room.participants[0]?.name?.charAt(0) || 'U'}
                </Avatar>
              ) : (
                <Box 
                  w={{ base: "10", md: "12" }} 
                  h={{ base: "10", md: "12" }} 
                  bg="green.100" 
                  borderRadius="full" 
                  display="flex" 
                  alignItems="center" 
                  justifyContent="center"
                >
                  <Users size={isMobile ? 16 : 20} color="green" />
                </Box>
              )}
            </Box>

            {/* Room Info */}
            <Box flex="1" minW={0}>
              <Flex align="center" justify="space-between" mb={1}>
                <Text 
                  fontSize={{ base: "sm", md: "md" }} 
                  fontWeight="semibold" 
                  color={textColor} 
                  truncate
                  maxW={{ base: "150px", sm: "200px", md: "none" }}
                >
                  {room.name ||
                    (room.type === 'direct'
                      ? room.participants.find((p) => p.id !== currentRoom?.participants[0]?.id)?.name || 'Unknown User'
                      : `${room.participants.length} participants`)}
                </Text>
                {room.unreadCount > 0 && (
                  <Badge 
                    colorPalette="blue" 
                    variant="solid" 
                    fontSize="xs"
                    borderRadius="full"
                    px={2}
                    py={1}
                    fontWeight="bold"
                    animation="pulse 2s infinite"
                    minW="20px"
                    textAlign="center"
                  >
                    {room.unreadCount}
                  </Badge>
                )}
              </Flex>

              <Flex alignItems="center" justifyContent="space-between" mb={2}>
                <Text 
                  fontSize={{ base: "xs", md: "sm" }} 
                  color={subTextColor} 
                  truncate 
                  flex="1"
                  maxW={{ base: "200px", sm: "300px", md: "none" }}
                >
                  {room.lastMessage ? (
                    <>
                      <Text as="span" fontWeight="medium">
                        {room.lastMessage.senderName}:
                      </Text>{' '}
                      {room.lastMessage.content}
                    </>
                  ) : (
                    'No messages yet'
                  )}
                </Text>
                {room?.lastMessage && room?.lastMessage?.createdAt && (
                  <Text 
                    fontSize="xs" 
                    color={subTextColor} 
                    marginLeft={2}
                    display={{ base: "none", sm: "block" }}
                  >
                    {formatDistanceToNow(new Date(room?.lastMessage?.createdAt ?? ''), { addSuffix: true })}
                  </Text>
                )}
              </Flex>

              {/* Room Type Badge */}
              <Badge
                colorPalette={
                  room.type === 'direct' ? 'blue' : 
                  room.type === 'group' ? 'green' : 'orange'
                }
                variant="subtle"
                fontSize="xs"
              >
                {room.type === 'direct' ? 'Direct' : 
                 room.type === 'group' ? 'Group' : 'Tow'}
              </Badge>
            </Box>
          </Flex>
        </Box>
      ))}
    </VStack>
  );
};

export default ChatList;
