'use client';

import React, { useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { MessageCircle } from 'lucide-react';
import { useChatContext } from '../../_context/ChatContext';
import { useRouter } from 'next/navigation';

interface ChatButtonProps {
  towRequestId: string;
  className?: string;
}

const ChatButton: React.FC<ChatButtonProps> = ({ towRequestId, className = '' }) => {
  const { getTowRequestChatRoom, createTowRequestChat } = useChatContext();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleOpenChat = async () => {
    try {
      setIsLoading(true);

      // First try to get existing chat room
      let room = await getTowRequestChatRoom(towRequestId);

      // If no room exists, create a new one
      if (!room) {
        room = await createTowRequestChat(towRequestId);
      }

      // Navigate to the specific chat room
      if (room) {
        router.push(`/chat/${room.id}`, {});
      }
    } catch (error) {
      console.error('Failed to open chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ButtonComponent onClick={handleOpenChat} disabled={isLoading} isLoading={isLoading}>
      <MessageCircle /> Open Chat
    </ButtonComponent>
  );
};

export default ChatButton;
