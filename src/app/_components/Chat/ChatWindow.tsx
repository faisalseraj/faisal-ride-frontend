"use client";

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Spinner,
  Text,
  VStack,
  useBreakpointValue,
  useDisclosure,
} from '@chakra-ui/react';
import { ArrowLeft, Edit2, Info, MessageCircle, Settings, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import { ChatMessage as ChatMessageType } from '../../_services/chat.service';
import InputComponent from '@/components/Inputs/CustomInputField';
import { useChatContext } from '../../_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '../../_hooks/useSelf';

interface ChatWindowProps {
  roomId: string;
  onBack?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ roomId, onBack }) => {
  const { 
    currentRoom, 
    messages, 
    onlineUsers, 
    typingUsers, 
    isLoading, 
    error,
    loadMessages,
    markAsRead,
    editMessage,
    deleteMessage,
    updateRoomName
  } = useChatContext();
  
  console.log('🔍 ChatWindow: Component rendered', {
    roomId,
    currentRoomId: currentRoom?.id,
    messagesCount: messages?.length || 0,
    isLoading,
    hasError: !!error,
    onlineUsersCount: onlineUsers?.length || 0,
    typingUsersCount: typingUsers?.length || 0
  });
  
  const { self } = useSelf();
  const [replyTo, setReplyTo] = useState<ChatMessageType | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const loadedRoomRef = useRef<string | null>(null);

  // Handle room name editing
  const handleEditName = () => {
    if (currentRoom) {
      setNewRoomName(currentRoom.name || '');
      setIsEditingName(true);
    }
  };

  const handleSaveName = async () => {
    if (currentRoom && newRoomName.trim() && newRoomName.trim() !== currentRoom.name) {
      try {
        await updateRoomName(currentRoom.id, newRoomName.trim());
        setIsEditingName(false);
      } catch (error) {
        console.error('Error updating room name:', error);
      }
    } else {
      setIsEditingName(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setNewRoomName('');
  };

  // Theme-aware colors
  const headerBg = useColorModeValue('white', 'gray.800');
  const headerBorderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.100', 'gray.700');
  const emptyStateTextColor = useColorModeValue('gray.500', 'gray.400');
  const emptyStateIconColor = useColorModeValue('gray.400', 'gray.500');
  const typingColor = useColorModeValue('gray.500', 'gray.400');
  const typingDotColor = useColorModeValue('gray.400', 'gray.500');
  const messagesBg = useColorModeValue('white', 'gray.900');
  
  // Mobile responsiveness
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Load messages when room changes
  useEffect(() => {
    console.log('🔍 ChatWindow: Load messages effect triggered', {
      roomId,
      previousRoomId: loadedRoomRef.current,
      isNewRoom: roomId !== loadedRoomRef.current
    });

    if (roomId && roomId !== loadedRoomRef.current) {
      console.log('🔍 ChatWindow: Loading messages for new room', roomId);
      loadedRoomRef.current = roomId;
      // loadMessages is now handled by React Query automatically
      // No need to call it manually
    }
  }, [roomId]);

  // Mark as read is now handled by ChatContext only
  // Removed duplicate markAsRead call to prevent unnecessary API calls

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      loadedRoomRef.current = null;
    };
  }, []);

  // Handle message actions
  const handleEditMessage = async (messageId: string, content: string) => {
    try {
      await editMessage(messageId, content);
    } catch (error) {
      console.error('Failed to edit message:', error);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await deleteMessage(messageId);
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  const handleReplyToMessage = (message: ChatMessageType) => {
    setReplyTo(message);
  };

  if (isLoading) {
    return (
      <Flex direction="column" h="full">
        {/* Chat header skeleton */}
        <Box 
          p={{ base: 3, md: 4 }} 
          borderBottom="1px" 
          borderColor={headerBorderColor} 
          bg={headerBg}
        >
          <Flex alignItems="center" justifyContent="space-between">
            <Flex alignItems="center" gap={{ base: 2, md: 3 }} flex="1" minW={0}>
              {isMobile && onBack && <SkeletonCircle size="8" />}
              <SkeletonCircle size={{ base: "8", md: "10" }} />
              <Box flex="1" minW={0}>
                <Skeleton height="18px" width="150px" mb={1} />
                <HStack gap={2}>
                  <Skeleton height="16px" width="60px" />
                  <Skeleton height="14px" width="80px" />
                </HStack>
              </Box>
            </Flex>
            <HStack gap={1} display={{ base: "none", md: "flex" }}>
              <SkeletonCircle size="8" />
              <SkeletonCircle size="8" />
            </HStack>
          </Flex>
        </Box>

        {/* Messages skeleton */}
        <Box 
          flex="1"
          overflowY="auto"
          p={{ base: 3, md: 4 }}
          bg={messagesBg}
        >
          <VStack gap={4} align="stretch">
            {[...Array(8)].map((_, index) => (
              <Flex
                key={index}
                justify={index % 3 === 0 ? "flex-end" : "flex-start"}
                align="flex-start"
                gap={2}
              >
                {index % 3 !== 0 && <SkeletonCircle size="8" />}
                <Box
                  maxW="70%"
                  p={3}
                  borderRadius="lg"
                  bg={index % 3 === 0 ? "blue.500" : "gray.100"}
                >
                  <SkeletonText 
                    noOfLines={Math.floor(Math.random() * 3) + 1} 
                    color={index % 3 === 0 ? "white" : "gray.600"}
                  />
                  <Skeleton 
                    height="10px" 
                    width="60px" 
                    mt={2}
                    color={index % 3 === 0 ? "blue.200" : "gray.400"}
                  />
                </Box>
                {index % 3 === 0 && <SkeletonCircle size="8" />}
              </Flex>
            ))}
          </VStack>
        </Box>

        {/* Input skeleton */}
        <Box 
          p={{ base: 3, md: 4 }} 
          borderTop="1px" 
          borderColor={headerBorderColor} 
          bg={headerBg}
        >
          <Flex align="center" gap={2}>
            <Skeleton height="40px" flex="1" borderRadius="full" />
            <SkeletonCircle size="10" />
          </Flex>
        </Box>
      </Flex>
    );
  }

  if (error) {
    return (
      <Alert.Root status="error" borderRadius="md" m={4}>
        <AlertIndicator />
        <Box>
          <AlertTitle>Error loading messages!</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Box>
      </Alert.Root>
    );
  }

  if (!currentRoom) {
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
        <Text fontSize="lg" fontWeight="medium" color={textColor}>
          Select a chat to start messaging
        </Text>
      </VStack>
    );
  }

  return (
    <Flex direction="column" h="full">
      {/* Chat header */}
      <Box 
        p={{ base: 3, md: 4 }} 
        borderBottom="1px" 
        borderColor={headerBorderColor} 
        bg={headerBg}
        position="sticky"
        top={0}
        zIndex={10}
      >
        <Flex alignItems="center" justifyContent="space-between">
          <Flex alignItems="center" gap={{ base: 2, md: 3 }} flex="1" minW={0}>
            {/* Mobile back button */}
            {isMobile && onBack && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                p={1}
                minW="auto"
                h="auto"
                color={textColor}
                _hover={{ bg: 'transparent' }}
              >
                <ArrowLeft size={20} />
              </Button>
            )}
            
            {/* Room avatar */}
            <Avatar
              size={{ base: "sm", md: "md" }}
              name={currentRoom.type === 'direct' 
                ? currentRoom.participants.find(p => p.id !== self?.id)?.name || 'Unknown User'
                : currentRoom.name || 'Group Chat'
              }
              bg="blue.100"
              color="blue.600"
            />
            
            <Box flex="1" minW={0}>
              {isEditingName ? (
                <HStack gap={2} flex="1">
                  <InputComponent
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="Enter group name"
                    size="sm"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                  />
                  <IconButton
                    aria-label="Save name"
                    size="sm"
                    variant="ghost"
                    colorPalette="green"
                    onClick={handleSaveName}
                  >
                    <Edit2 size={14} />
                  </IconButton>
                  <IconButton
                    aria-label="Cancel edit"
                    size="sm"
                    variant="ghost"
                    colorPalette="red"
                    onClick={handleCancelEdit}
                  >
                    <X size={14} />
                  </IconButton>
                </HStack>
              ) : (
                <HStack gap={2} flex="1" minW={0}>
                  <Text 
                    fontSize={{ base: "md", md: "lg" }} 
                    fontWeight="semibold" 
                    color={textColor} 
                    truncate
                    maxW={{ base: "200px", sm: "300px", md: "none" }}
                  >
                    {currentRoom.name || (currentRoom.type === 'direct' 
                      ? currentRoom.participants.find(p => p.id !== self?.id)?.name || 'Unknown User'
                      : `${currentRoom.participants.length} participants`
                    )}
                  </Text>
                  {currentRoom.type === 'group' && (
                    <IconButton
                      aria-label="Edit group name"
                      size="sm"
                      variant="ghost"
                      colorPalette="gray"
                      onClick={handleEditName}
                    >
                      <Edit2 size={14} />
                    </IconButton>
                  )}
                </HStack>
              )}
              <HStack gap={2} flexWrap="wrap">
                <Badge
                  colorPalette={
                    currentRoom.type === 'direct' 
                      ? 'blue'
                      : currentRoom.type === 'group'
                      ? 'green'
                      : 'purple'
                  }
                  variant="subtle"
                  fontSize="xs"
                >
                  {currentRoom.type === 'direct' ? 'Direct' : currentRoom.type === 'group' ? 'Group' : 'Tow Request'}
                </Badge>
                
                {/* Online status - hide on very small screens */}
                {onlineUsers.length > 0 && (
                  <Text fontSize="xs" color={subTextColor} display={{ base: "none", sm: "block" }}>
                    {onlineUsers.length} online
                  </Text>
                )}
              </HStack>
            </Box>
          </Flex>

          {/* Room actions - hide on mobile to save space */}
          <HStack gap={1} display={{ base: "none", md: "flex" }}>
            <IconButton
              aria-label="Room settings"
              size="sm"
              variant="ghost"
              colorPalette="gray"
            >
              <Settings size={16} />
            </IconButton>
            <IconButton
              aria-label="Room info"
              size="sm"
              variant="ghost"
              colorPalette="gray"
            >
              <Info size={16} />
            </IconButton>
          </HStack>
        </Flex>
      </Box>

      {/* Messages container */}
      <Box 
        ref={messagesContainerRef}
        flex="1"
        overflowY="auto"
        p={{ base: 3, md: 4 }}
        bg={messagesBg}
      >
        <VStack gap={4} align="stretch">
          {messages.length === 0 ? (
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
                  No messages yet
                </Text>
                <Text fontSize="sm" color={subTextColor}>
                  Start the conversation!
                </Text>
              </VStack>
            </VStack>
          ) : (
            messages
              .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
              .map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onEdit={handleEditMessage}
                  onDelete={handleDeleteMessage}
                  onReply={handleReplyToMessage}
                />
              ))
          )}

          {/* Typing indicators */}
          {typingUsers.length > 0 && (
            <HStack gap={2} color={typingColor} alignItems="center">
              <HStack gap={1}>
                <Box
                  w="2"
                  h="2"
                  bg={typingDotColor}
                  borderRadius="full"
                  animation="bounce 1s infinite"
                />
                <Box
                  w="2"
                  h="2"
                  bg={typingDotColor}
                  borderRadius="full"
                  animation="bounce 1s infinite"
                  style={{ animationDelay: '0.1s' }}
                />
                <Box
                  w="2"
                  h="2"
                  bg={typingDotColor}
                  borderRadius="full"
                  animation="bounce 1s infinite"
                  style={{ animationDelay: '0.2s' }}
                />
              </HStack>
              <Text fontSize="sm">
                {typingUsers.map(user => user.name).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
              </Text>
            </HStack>
          )}

          <div ref={messagesEndRef} />
        </VStack>
      </Box>

      {/* Chat input */}
      <ChatInput onReply={setReplyTo} replyTo={replyTo} />
    </Flex>
  );
};

export default ChatWindow;
