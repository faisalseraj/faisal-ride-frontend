"use client";

import { IChatHistory, IChatHistoryResponse } from "../_services/AI";
import React, { createContext, useContext, useEffect } from "react";
import {
  useGetChatHistory,
  useGetChatRawResponses,
} from "../_hooks/useQueryAI";

import { useSearchParamsUpdate } from "../_hooks/useQueryParams";

interface ChatHistoryContext {
  isLoading: boolean;
  isFetchinigInitialDetails?: boolean;
  chatHistory?: IChatHistory[] | null;
  fetchChatHistory: any;
  activeChat?: IChatHistoryResponse[] | null | undefined;
}

const ChatHistoryContext = createContext<ChatHistoryContext>({
  isLoading: false,
  isFetchinigInitialDetails: false,
  fetchChatHistory: () => {},
  activeChat: [],
  chatHistory: [],
});

const ChatHistoryContextProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isLoading, chatHistory } = useGetChatHistory();
  const { isLoadingRawResponse, queryChatHistoryRawResponse, data } =
    useGetChatRawResponses();
  const fetchChatHistory = () => {
    if (chatId) {
      queryChatHistoryRawResponse(chatId);
    }
  };
  const { getParam } = useSearchParamsUpdate();
  const chatId = getParam("chat");
  useEffect(() => {
    fetchChatHistory();
  }, [chatId]);

  const activeChat = React.useMemo(() => {
    return data?.[0]?._id === chatId ? data : [];
  }, [data, chatId]);
  return (
    <ChatHistoryContext.Provider
      value={{
        isLoading: isLoading || isLoadingRawResponse,
        isFetchinigInitialDetails: isLoading || isLoadingRawResponse,
        fetchChatHistory,
        chatHistory,
        activeChat,
      }}
    >
      {children}
    </ChatHistoryContext.Provider>
  );
};

const useChatHistoryProvider = () => {
  const context = useContext(ChatHistoryContext);
  if (!context) {
    throw new Error(
      "useChatHistoryProvider must be used within a ChatHistoryContextProvider"
    );
  }
  return context;
};

export { ChatHistoryContextProvider, useChatHistoryProvider };
