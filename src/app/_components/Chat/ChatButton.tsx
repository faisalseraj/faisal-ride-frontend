'use client';

import React, { useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { MessageCircle } from 'lucide-react';
import { useChatContext } from '../../_context/ChatContext';
import { useRouter } from 'next/navigation';

interface ChatButtonProps {
  tripId?: string;
  driverId?: string;
  className?: string;
}

const ChatButton: React.FC<ChatButtonProps> = ({ tripId, driverId, className = '' }) => {
  const { createDirectChat, rooms } = useChatContext();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleOpenChat = async () => {
    if (!driverId) {
      console.error('No driver ID provided');
      return;
    }

    try {
      setIsLoading(true);

      // Check if a direct chat already exists with the driver
      const existingRoom = rooms.find(room => 
        room.type === 'direct' && 
        room.participants?.some(p => p.id === driverId)
      );

      if (existingRoom) {
        // Navigate to existing room
        router.push(`/chat/${existingRoom.id}`);
      } else {
        // Create a new direct chat with the driver
        const newRoom = await createDirectChat(driverId);
        if (newRoom) {
          router.push(`/chat/${newRoom.id}`);
        }
      }
    } catch (error) {
      console.error('Failed to open chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ButtonComponent onClick={handleOpenChat} disabled={isLoading || !driverId} isLoading={isLoading}>
      <MessageCircle /> Open Chat
    </ButtonComponent>
  );
};

export default ChatButton;
