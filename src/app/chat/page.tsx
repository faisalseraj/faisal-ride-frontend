"use client";

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
// Import hooks separately since they can't be dynamically imported
import { useChatContext } from '../_context/ChatContext';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ChatPage = dynamic(() => import('../_components/Chat').then(mod => ({ default: mod.ChatPage })), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading chat...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const ChatProvider = dynamic(() => import('../_context/ChatContext').then(mod => ({ default: mod.ChatProvider })), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Initializing chat...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});


function ChatContent() {
  const router = useRouter();
  const { rooms, isLoading } = useChatContext();

  const handleRoomSelect = (room: any) => {
    router.push(`/chat/${room.id}`);
  };

  return <ChatPage onRoomSelect={handleRoomSelect} />;
}

const Chat = () => {
  return (
    <>
      <PageSEO page="chat" />
      <ChatProvider>
        <ChatContent />
      </ChatProvider>
    </>
  );
};

export default Chat;
