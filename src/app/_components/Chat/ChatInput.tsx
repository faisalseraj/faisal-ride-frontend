'use client';

import { ArrowRight, Paperclip, X } from 'lucide-react';
import { Box, Flex, HStack, IconButton, Input, Text, Textarea, VStack, useBreakpointValue } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import React, { useEffect, useRef, useState } from 'react';

import { ChatMessage as ChatMessageType } from '../../_services/chat.service';
import InputComponent from '@/components/Inputs/CustomInputField';
import { useChatContext } from '../../_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';

interface ChatInputProps {
  onReply?: (message: ChatMessageType | null) => void;
  replyTo?: ChatMessageType | null;
}

const ChatInput: React.FC<ChatInputProps> = ({ onReply, replyTo }) => {
  const { sendMessage, setTyping, currentRoom } = useChatContext();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Theme-aware colors
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const bgColor = useColorModeValue('white', 'gray.800');
  const replyBg = useColorModeValue('blue.50', 'blue.900');
  const replyTextColor = useColorModeValue('blue.900', 'blue.100');
  const replySubTextColor = useColorModeValue('blue.700', 'blue.300');
  const replyBorderColor = useColorModeValue('blue.500', 'blue.400');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const placeholderColor = useColorModeValue('gray.500', 'gray.400');
  const charCountColor = useColorModeValue('gray.400', 'gray.500');
  const typingColor = useColorModeValue('gray.500', 'gray.400');
  const typingDotColor = useColorModeValue('gray.400', 'gray.500');

  // Mobile responsiveness
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  // Reset textarea height when message is cleared
  useEffect(() => {
    if (!message && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [message]);

  // Handle typing indicator
  useEffect(() => {
    if (message.trim() && !isTyping) {
      setIsTyping(true);
      setTyping(true);
    } else if (!message.trim() && isTyping) {
      setIsTyping(false);
      setTyping(false);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    if (message.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        setTyping(false);
      }, 3000);
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [message, isTyping, setTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim() || !currentRoom) return;

    const messageToSend = message.trim();

    // Clear input immediately for better UX
    setMessage('');

    // Clear reply if there was one
    if (onReply) {
      onReply(null);
    }

    try {
      await sendMessage(messageToSend, 'text', replyTo?.id);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Restore message if sending failed
      setMessage(messageToSend);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentRoom) return;

    // For now, we'll just send the file name as text
    // In a real implementation, you'd upload the file to a server first
    const fileMessage = `📎 ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;

    // Clear reply if there was one
    if (onReply) {
      onReply(null);
    }

    try {
      await sendMessage(fileMessage, 'file', replyTo?.id, {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      });
    } catch (error) {
      console.error('Failed to send file message:', error);
    }

    // Clear the file input
    e.target.value = '';
  };

  if (!currentRoom) {
    return null;
  }

  return (
    <Box
      borderTop="1px"
      borderColor={borderColor}
      bg={bgColor}
      p={{ base: 2, md: 4 }}
      position="sticky"
      bottom={0}
      left={0}
      right={0}
      zIndex={10}
    >
      {/* Reply indicator */}
      {replyTo && (
        <Box mb={3} p={3} bg={replyBg} borderLeft="4px solid" borderLeftColor={replyBorderColor} borderRadius="md">
          <Flex align="center" justify="space-between">
            <Box flex="1" minW={0}>
              <Text fontSize="sm" fontWeight="medium" color={replyTextColor}>
                Replying to {replyTo.sender.name}
              </Text>
              <Text fontSize="sm" color={replySubTextColor} truncate>
                {replyTo.content}
              </Text>
            </Box>
            <IconButton
              aria-label="Cancel reply"
              size="sm"
              variant="ghost"
              colorPalette="blue"
              onClick={() => onReply?.(null)}
              ml={2}
            >
              <X size={16} />
            </IconButton>
          </Flex>
        </Box>
      )}

      <Box as="form" onSubmit={handleSubmit}>
        <HStack align="end" gap={{ base: 2, md: 2 }} w="full" px={{ base: 0, md: 0 }}>
          {/* File upload button */}
          <Box flexShrink={0}>
            <InputComponent
              id="file-upload"
              type="file"
              display="none"
              onChange={handleFileUpload as any}
              accept="image/*,.pdf,.doc,.docx,.txt"
            />
            <IconButton
              as="label"
              aria-label="Upload file"
              size={{ base: 'sm', md: 'md' }}
              variant="ghost"
              colorPalette="gray"
              cursor="pointer"
              minW="auto"
            >
              <Paperclip size={isMobile ? 16 : 16} />
            </IconButton>
          </Box>

          {/* Message input */}
          <Box flex="1" position="relative" minW={0}>
            <InputComponent
              type="textarea"
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={`Message ${currentRoom.name || 'this chat'}...`}
              rows={currentRoom.name?.includes('#') ? 2 : 1}
              maxLength={2000}
              resize="none"
              pr={{ base: '45px', md: '60px' }}
              fontSize={{ base: 'sm', md: 'md' }}
              w="full"
              // minH="60px"
              // maxH="120px"
            />
            <Text position="absolute" bottom="6px" right="6px" fontSize="xs" color={charCountColor} pointerEvents="none">
              {message.length}/2000
            </Text>
          </Box>

          {/* Send button */}
          <Box flexShrink={0}>
            <IconButton
              type="submit"
              aria-label="Send message"
              size={{ base: 'sm', md: 'md' }}
              colorPalette="blue"
              disabled={!message.trim()}
              minW="40px"
              h="40px"
            >
              <ArrowRight size={isMobile ? 16 : 16} />
            </IconButton>
          </Box>
        </HStack>
      </Box>

      {/* Typing indicator */}
      {isTyping && (
        <HStack mt={2} gap={2} color={typingColor}>
          <HStack gap={1}>
            <Box w="1" h="1" bg={typingDotColor} borderRadius="full" animation="bounce 1s infinite" />
            <Box
              w="1"
              h="1"
              bg={typingDotColor}
              borderRadius="full"
              animation="bounce 1s infinite"
              style={{ animationDelay: '0.1s' }}
            />
            <Box
              w="1"
              h="1"
              bg={typingDotColor}
              borderRadius="full"
              animation="bounce 1s infinite"
              style={{ animationDelay: '0.2s' }}
            />
          </HStack>
          <Text fontSize="sm">Typing...</Text>
        </HStack>
      )}
    </Box>
  );
};

export default ChatInput;
