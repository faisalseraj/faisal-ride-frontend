import { ObjectId } from "mongoose";
import { User } from "@/app/_types";
import { call } from ".";

interface IParams {
  prompt: string;
  model: string;
  maxCharacters: number;
  language: string;
  chatId?: string;
  aiTool?: string;
}

type IAIResponse = {
  prompt: string;
  response: string;
  charactersLength: string;
  model: string;
  tokensUsage: string;
  language: string;
  inputTokens: string;
  outputTokens: string;
  totalTokens: string;
  chatId: string;
  additionalParams: {
    chatId: string;
  };
};

export interface IChatHistory {
  user?: User;
  id?: string;
  userId?: ObjectId;
  chatHistory: IChat[];
}

export interface IChat {
  modelName: string;
  modelChatId: string;
  prompt: string;
  model: string;
  maxCharacters: number;
  type: string;
  language: string;
  additionalParams: Record<string, any>;
  response: string;
  charactersLength: string;
  tokensUsage: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  _id: string;
}

export interface IChatRawResponses {
  user?: User;
  isDeleted?: boolean;
  userId?: ObjectId;
  chatHistoryId?: ObjectId;
  initialClaudeResponse?: GPTDetails;
  initialChatGPTResponse?: GPTDetails;
  initialGeminiResponse?: GPTDetails;
  initialSynthesisUsingChatGpt?: GPTDetails;
  reround1ClaudeResponse?: GPTDetails;
  reround1ChatGPTResponse?: GPTDetails;
  reround1GeminiResponse?: GPTDetails;
  memoryData?: object;
  refinedResponseFromChatGpt?: GPTDetails;
  tokens?: number;
  prompt?: string;
  model?: string;
}

export interface IChatHistoryResponse {
  user?: User;
  id?: string;
  _id?: string;
  userId?: ObjectId;
  chatHistory: IChat;
  chatRawResponse?: IChatRawResponses[] | undefined;
}

export interface GPTDetails {
  prompt?: string;
  keywords?: string[];
  summary?: string;
  roles?: string[];
  response?: any;
  tokensUsage?: string;
  charactersLength?: string;
  model?: string;
  type?: string;
  language?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  isEmpty?: boolean;
  additionalParams?: {
    businessName?: string;
    itemName?: string;
    serviceName?: string;
    previousMessage?: string;
    additionalData?: string;
  };
}
export const queryChatGPT = async (params: IParams) => {
  return await call<IAIResponse>({
    method: "GET",
    path: `v1/chatGPT/queryChatGPT`,
    query: params as any,
  });
};

export const getMyChatHistory = async () => {
  return await call<IChatHistory[]>({
    method: "GET",
    path: `v1/chatHistory/getMyChats`,
  });
};

export const deleteMyChatHistory = async (id: string) => {
  return await call<IChatHistory[]>({
    method: "DELETE",
    path: `v1/chatHistory/delete/${id}`,
  });
};

export const queryClaude = async (params: IParams) => {
  return await call<IAIResponse>({
    method: "GET",
    path: `v1/claude/queryClaude`,
    query: params as any,
  });
};

export const queryGemini = async (params: IParams) => {
  return await call<IAIResponse>({
    method: "GET",
    path: `v1/gemini/queryGemini`,
    query: params as any,
  });
};

export const queryMemporalLight = async (params: IParams) => {
  return await call<IAIResponse>({
    method: "GET",
    path: `v1/memporal/lightMode`,
    query: params as any,
  });
};

export const queryChatHistoryRawResponses = async (id: string) => {
  return await call<IChatHistoryResponse[]>({
    method: "GET",
    path: `v1/chatHistory/getChatById/${id}`,
  });
};
