'use client';

import { Badge, Box, IconButton } from '@chakra-ui/react';

import { MessageCircle } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { useChatContext } from '@/app/_context/ChatContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useUnreadMessages } from '@/app/_hooks/useUnreadMessages';

interface ChatIconProps {
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
  onClick?: () => void;
}

export default function ChatIcon({ size = 'md', showCount = true, onClick }: ChatIconProps) {
  const router = useRouter();
  const { refetchRooms } = useChatContext();
  const { unreadCount, isLoading } = useUnreadMessages();
  const queryClient = useQueryClient();
  // Theme-aware colors
  const iconColor = useColorModeValue('gray.600', 'gray.300');
  const hoverColor = useColorModeValue('blue.500', 'blue.400');
  const badgeColor = useColorModeValue('red.500', 'red.400');
  const badgeTextColor = useColorModeValue('white', 'white');
  const iconButtonHoverBg = useColorModeValue('gray.100', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  // Size configurations
  const sizeConfig = {
    sm: { iconSize: 16, buttonSize: 'sm' },
    md: { iconSize: 20, buttonSize: 'md' },
    lg: { iconSize: 24, buttonSize: 'lg' },
  };

  const config = sizeConfig[size];

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      refetchRooms(); // Default behavior: navigate to chat
      router.push('/chat');
    }
  };

  return (
    <Box position="relative">
      <Tooltip content={isLoading ? 'Loading...' : `${unreadCount} unread messages`}>
        <IconButton
          aria-label="Chat"
          size={config.buttonSize as 'sm' | 'md' | 'lg'}
          color={iconColor}
          variant="ghost"
          onClick={handleClick}
          _hover={{
            color: hoverColor,
            bg: iconButtonHoverBg,
          }}
          _active={{
            transform: 'scale(0.95)',
          }}
          transition="all 0.2s ease-in-out"
          loading={isLoading}
        >
          <MessageCircle size={config.iconSize} />
        </IconButton>
      </Tooltip>

      {showCount && unreadCount > 0 && (
        <Badge
          position="absolute"
          top="-1"
          right="-1"
          bg={badgeColor}
          color={badgeTextColor}
          borderRadius="full"
          minW="20px"
          h="20px"
          fontSize="xs"
          fontWeight="bold"
          display="flex"
          alignItems="center"
          justifyContent="center"
          px={1}
          py={0}
          boxShadow="md"
          border="2px solid"
          borderColor={borderColor}
          zIndex={1}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      )}
    </Box>
  );
}
