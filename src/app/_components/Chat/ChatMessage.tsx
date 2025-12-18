"use client";

import {
  Avatar,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Image,
  Text,
  Textarea,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import { Check, Edit, Reply, Trash2, X } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import React, { useEffect, useState } from 'react';

import { ChatMessage as ChatMessageType } from '../../_services/chat.service';
import InputComponent from '@/components/Inputs/CustomInputField';
import { formatDistanceToNow } from 'date-fns';
import { useSelf } from '../../_hooks/useSelf';

interface ChatMessageProps {
  message: ChatMessageType;
  onEdit?: (messageId: string, content: string) => void;
  onDelete?: (messageId: string) => void;
  onReply?: (message: ChatMessageType) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  onEdit, 
  onDelete, 
  onReply 
}) => {
  const { self } = useSelf();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showActions, setShowActions] = useState(false);
  const [formattedTime, setFormattedTime] = useState(() => 
    formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })
  );
  const { open: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  const isOwnMessage = message.sender.id === self?.id || message.sender.id === self?._id;
  const isDeleted = message.isDeleted;
  const isSystemMessage = message.messageType === 'system' || message?.sender?.id === 'system';

  // Update time display at regular intervals
  useEffect(() => {
    const updateTime = () => {
      setFormattedTime(formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }));
    };

    // Update immediately
    updateTime();

    // Calculate appropriate interval based on message age
    const messageAge = Date.now() - new Date(message.createdAt).getTime();
    const ageInMinutes = messageAge / (1000 * 60);
    
    let intervalMs = 30000; // Default: 30 seconds
    
    if (ageInMinutes < 1) {
      intervalMs = 10000; // 10 seconds for messages less than 1 minute old
    } else if (ageInMinutes < 60) {
      intervalMs = 30000; // 30 seconds for messages less than 1 hour old
    } else if (ageInMinutes < 1440) {
      intervalMs = 300000; // 5 minutes for messages less than 1 day old
    } else {
      intervalMs = 3600000; // 1 hour for older messages
    }

    // Set up interval to update at calculated interval
    const interval = setInterval(updateTime, intervalMs);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [message.createdAt]);

  const handleEdit = () => {
    if (onEdit && editContent.trim() && editContent !== message.content) {
      onEdit(message.id, editContent);
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(message.id);
      onDeleteClose();
    }
  };

  const handleReply = () => {
    if (onReply) {
      onReply(message);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditContent(message.content);
    }
  };

  if (isDeleted) {
    return (
      <Flex justify={isOwnMessage ? 'flex-end' : 'flex-start'} mb={4}>
        <Box maxW="xs" lg={{ maxW: 'md' }} px={4} py={2} bg="gray.100" borderRadius="lg">
          <Text fontSize="sm" color="gray.500" fontStyle="italic">
            This message was deleted
          </Text>
        </Box>
      </Flex>
    );
  }

  if (isSystemMessage) {
    return (
      <Flex justify="center" mb={4}>
        <Box maxW="md" px={4} py={2} bg="blue.50" borderRadius="lg" border="1px solid" borderColor="blue.200">
          <Text fontSize="sm" color="blue.700" textAlign="center" fontWeight="medium">
            {message.content}
          </Text>
          <Text fontSize="xs" color="blue.500" textAlign="center" mt={1}>
            {formattedTime}
          </Text>
        </Box>
      </Flex>
    );
  }

  return (
    <Flex 
      justify={isOwnMessage ? 'flex-end' : 'flex-start'} 
      mb={4}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      position="relative"
    >
      <Box maxW="xs" lg={{ maxW: 'md' }} order={isOwnMessage ? 2 : 1}>
        {/* Reply to message */}
        {message.replyTo && (
          <Box mb={2} p={2} bg="gray.50" borderRadius="md" borderLeft="4px solid" borderLeftColor="blue.500">
            <Text fontSize="xs" color="gray.600" fontWeight="medium">
              {message.replyTo.senderName}
            </Text>
              <Text fontSize="xs" color="gray.500" truncate>
              {message.replyTo.content}
            </Text>
          </Box>
        )}

        {/* Message content */}
        <Box
          px={4}
          py={2}
          borderRadius="lg"
          bg={isOwnMessage ? 'blue.500' : 'white'}
          color={isOwnMessage ? 'white' : 'gray.900'}
          border={isOwnMessage ? 'none' : '1px solid'}
          borderColor={isOwnMessage ? 'transparent' : 'gray.200'}
        >
          {isEditing ? (
            <VStack gap={2} align="stretch">
              <InputComponent
                type="textarea"
                value={editContent}
                onChange={(e:any) => setEditContent(e.target.value)}
                onKeyDown={handleKeyPress}
                rows={2}
                autoFocus
                bg="white"
                color="gray.900"
                resize="none"
              />
              <HStack gap={2}>
                <Button
                  size="xs"
                  colorPalette="blue"
                  onClick={handleEdit}
                >
                  <Check size={12} style={{ marginRight: '4px' }} />
                  Save
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(message.content);
                  }}
                >
                  <X size={12} style={{ marginRight: '4px' }} />
                  Cancel
                </Button>
              </HStack>
            </VStack>
          ) : (
            <Box>
              <Text fontSize="sm" whiteSpace="pre-wrap">
                {message.content}
              </Text>
              {message.isEdited && (
                <Text fontSize="xs" opacity={0.75} mt={1}>
                  (edited)
                </Text>
              )}
            </Box>
          )}

          {/* Message metadata */}
          {message.metadata && (
            <Box mt={2}>
              {message.metadata.imageUrl && (
                <Image 
                  src={message.metadata.imageUrl} 
                  alt="Shared image" 
                  maxW="full"
                  h="auto"
                  borderRadius="md"
                />
              )}
              {message.metadata.fileName && (
                <HStack gap={2} p={2} bg="gray.100" borderRadius="md">
                  <Edit size={16} />
                  <Text fontSize="xs">{message.metadata.fileName}</Text>
                </HStack>
              )}
            </Box>
          )}
        </Box>

        {/* Message info */}
        <HStack 
          gap={2} 
          mt={1} 
          justify={isOwnMessage ? 'flex-end' : 'flex-start'}
        >
          <Text fontSize="xs" color="gray.500">
            {formattedTime}
          </Text>
          {message.readBy.length > 0 && (
            <HStack gap={1}>
              <Check size={12} color="blue" />
              <Text fontSize="xs" color="gray.500">
                {message.readBy.length} read
              </Text>
            </HStack>
          )}
        </HStack>
      </Box>

      {/* Sender info */}
      {!isOwnMessage && (
        <Box order={2} ml={2}>
          <Avatar.Root size="sm">
            <Avatar.Fallback bg="gray.200" color="gray.600">
              {message.sender.name.charAt(0).toUpperCase()}
            </Avatar.Fallback>
          </Avatar.Root>
        </Box>
      )}

      {/* Message actions */}
      {isOwnMessage && showActions && !isEditing && (
        <HStack gap={1} order={1} mr={2}>
          <IconButton
            aria-label="Edit message"
            size="xs"
            variant="ghost"
            colorPalette="gray"
            onClick={() => setIsEditing(true)}
          >
            <Edit size={12} />
          </IconButton>
          <IconButton
            aria-label="Delete message"
            size="xs"
            variant="ghost"
            colorPalette="red"
            onClick={onDeleteOpen}
          >
            <Trash2 size={12} />
          </IconButton>
          <IconButton
            aria-label="Reply to message"
            size="xs"
            variant="ghost"
            colorPalette="gray"
            onClick={handleReply}
          />
        </HStack>
      )}

      {/* Delete confirmation dialog */}
      <DialogComponent
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteClose}
        title="Delete Message"
        size="sm"
      >
        <Text>
          Are you sure you want to delete this message? This action cannot be undone.
        </Text>

        <MainFooter mt={6}>
          <Button onClick={onDeleteClose}>
            Cancel
          </Button>
          <Button colorPalette="red" onClick={handleDelete} ml={3}>
            Delete
          </Button>
        </MainFooter>
      </DialogComponent>
    </Flex>
  );
};

export default ChatMessage;
