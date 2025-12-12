'use client';

import { Box, Spinner, Text, VStack } from '@chakra-ui/react';
import { useParams, useRouter } from 'next/navigation';

import dynamic from 'next/dynamic';
import { useChatContext } from '../../_context/ChatContext';
import { useEffect } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ChatPage = dynamic(() => import('@/app/_components/Chat/ChatPage'), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Text color="gray.600">Loading chat room...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { rooms, setCurrentRoom, currentRoom, isLoading } = useChatContext();
  
  const roomId = params.roomId as string;

  // Debug logging
  console.log('ChatRoomPage render:', {
    roomId,
    roomsCount: rooms.length,
    currentRoomId: currentRoom?.id,
    isLoading,
    rooms: rooms.map(r => ({ id: r.id, name: r.name }))
  });

  useEffect(() => {
    // Only proceed if we have a roomId and we're not loading
    if (!roomId || isLoading) {
      return;
    }

    // If rooms are loaded and we have rooms
    if (rooms.length > 0) {
      const room = rooms.find(r => r.id === roomId);
      if (room) {
        // Only update if the current room is different
        if (!currentRoom || currentRoom.id !== roomId) {
          console.log('Setting current room to:', room);
          setCurrentRoom(room);
        }
      } else {
        // Room not found, redirect to chat list
        console.log('Room not found, redirecting to chat list');
        router.push('/chat');
      }
    } else {
      // No rooms available, redirect to chat list
      console.log('No rooms available, redirecting to chat list');
      router.push('/chat');
    }
  }, [roomId, rooms, setCurrentRoom, router, currentRoom, isLoading]);

  const handleRoomSelect = (room: any) => {
    // Navigate to the specific room URL
    router.push(`/chat/${room.id}`);
  };

  return (
    <>
      <PageSEO page="chat" noIndex={true} />
      <ChatPage onRoomSelect={handleRoomSelect} />
    </>
  );
}
