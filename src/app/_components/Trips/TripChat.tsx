'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  VStack,
  HStack,
  Text,
  Textarea,
  Flex,
  Spinner,
} from '@chakra-ui/react';
import { Send, MessageCircle } from 'lucide-react';
import DialogComponent from '@/components/Modal/DialogComponent';
import { useChatContext } from '../../_context/ChatContext';
import { ITrip } from '../../_services/trips.service';
import { useSelf } from '../../_hooks/useSelf';
import { format } from 'date-fns';
import { useColorModeValue } from '@/components/ui/color-mode';
import { Avatar } from '@/components/ui/avatar';
import InputComponent from '@/components/Inputs/CustomInputField';

interface TripChatProps {
  trip: ITrip;
  isOpen: boolean;
  onClose: () => void;
}

export const TripChat = ({ trip, isOpen, onClose }: TripChatProps) => {
  const { rooms, currentRoom, setCurrentRoom, sendMessage, messages,isLoading: isLoadingMessages } = useChatContext();
  const { self } = useSelf();
  const [message, setMessage] = useState('');
  const [tripRoom, setTripRoom] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const inputBg = useColorModeValue('gray.50', 'gray.700');

  // Find or create trip chat room
  useEffect(() => {
    if (!isOpen || !trip || !self?.id) return;

    const findOrCreateTripRoom = async () => {
      // Look for existing trip room
      const existingRoom = rooms?.find(
        (room) => room.type === 'trip' && room.tripId === trip.id
      );

      if (existingRoom) {
        setTripRoom(existingRoom);
        setCurrentRoom(existingRoom);
        return;
      }

      // Create new trip chat room
      try {
        const driverId = typeof trip.driverId === 'object' ? trip.driverId.id : trip.driverId;
        const participants = [driverId, self.id].filter(Boolean);

        // Create room via API
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/chat/rooms`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            type: 'trip',
            tripId: trip.id,
            participants,
            name: `Trip Chat - ${trip.origin.city || trip.origin.address} to ${trip.destination.city || trip.destination.address}`,
          }),
        });

        if (response.ok) {
          const newRoom = await response.json();
          setTripRoom(newRoom);
          setCurrentRoom(newRoom);
        }
      } catch (error) {
        console.error('Error creating trip chat room:', error);
      }
    };

    findOrCreateTripRoom();
  }, [isOpen, trip, self?.id, rooms, setCurrentRoom]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!message.trim() || !tripRoom) return;

    await sendMessage(message.trim(), 'text');
    setMessage('');
  };

  const driver = typeof trip.driverId === 'object' ? trip.driverId : null;
  const driverName = driver ? `${driver.firstName} ${driver.lastName || ''}`.trim() : 'Unknown Driver';
  const isDriver = self?.id === (driver?.id || trip.driverId);

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setCurrentRoom(null);
        }
      }}
      title={
        <HStack gap={2}>
          <MessageCircle size={18} />
          <Text>Trip Chat</Text>
        </HStack>
      }
      size="lg"
    >
      <VStack align="stretch" gap={0} h="500px">
        {/* Messages Area */}
        <Box
          flex={1}
          overflowY="auto"
          p={4}
          bg={cardBg}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={borderColor}
          minH="400px"
          maxH="400px"
        >
          {isLoadingMessages ? (
            <Flex justify="center" align="center" h="100%">
              <Spinner />
            </Flex>
          ) : messages && messages.length > 0 ? (
            <VStack align="stretch" gap={3}>
              {messages.map((msg: any) => {
                const isOwnMessage = msg.sender?.id === self?.id || msg.senderId === self?.id;
                return (
                  <Flex
                    key={msg.id}
                    justify={isOwnMessage ? 'flex-end' : 'flex-start'}
                    gap={2}
                  >
                    {!isOwnMessage && (
                      <Avatar
                        src={msg.sender?.image}
                        name={msg.sender?.firstName || 'User'}
                        size="sm"
                      />
                    )}
                    <VStack align={isOwnMessage ? 'flex-end' : 'flex-start'} gap={0}>
                      <Box
                        p={3}
                        borderRadius="lg"
                        bg={isOwnMessage ? 'teal.500' : inputBg}
                        color={isOwnMessage ? 'white' : 'inherit'}
                        maxW="70%"
                      >
                        <Text fontSize="sm">{msg.content}</Text>
                      </Box>
                      <Text fontSize="xs" color={mutedColor} mt={1}>
                        {format(new Date(msg.createdAt), 'HH:mm')}
                      </Text>
                    </VStack>
                    {isOwnMessage && (
                      <Avatar
                        src={self?.image}
                        name={self?.firstName || 'You'}
                        size="sm"
                      />
                    )}
                  </Flex>
                );
              })}
              <div ref={messagesEndRef} />
            </VStack>
          ) : (
            <Flex justify="center" align="center" h="100%" color={mutedColor}>
              <VStack gap={2}>
                <MessageCircle size={32} />
                <Text>No messages yet. Start the conversation!</Text>
              </VStack>
            </Flex>
          )}
        </Box>

        {/* Message Input */}
        <HStack gap={2} mt={4}>
          <InputComponent
            label="Message"
            type="textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message ${isDriver ? 'passengers' : driverName}...`}
            rows={2}
            resize="vertical"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim()}
            colorPalette="teal"
          >
            <Send size={16} />
            Send
          </Button>
        </HStack>
      </VStack>
    </DialogComponent>
  );
};

