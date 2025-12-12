import {
  deleteMyChatHistory,
  getMyChatHistory,
  queryChatGPT,
  queryChatHistoryRawResponses,
  queryClaude,
  queryGemini,
  queryMemporalLight,
} from "../_services/AI";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { useChatHistoryProvider } from "../_context/ChatHistoryContext";
import { useSearchParamsUpdate } from "./useQueryParams";
import { useSelf } from "./useSelf";

export const useGetChatHistory = () => {
  const { self } = useSelf();
  const {
    isLoading,
    isFetching,
    isSuccess,
    isError,
    data,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["my chat history"],
    queryFn: async () => await getMyChatHistory(),

    staleTime: Infinity,
    enabled: self?.id !== undefined,
  });
  return {
    isLoading,
    isFetching,
    isSuccess,
    isError,
    chatHistory: data,
    error,
    refetch,
    isRefetching,
  };
};

export const useDeleteChatHistory = () => {
  const queryClient = useQueryClient();

  const { isPending, isSuccess, isError, data, error, mutateAsync } =
    useMutation({
      mutationFn: deleteMyChatHistory,
      onSuccess: () => {
        toaster.create({
          title: "Chat history deleted successfully",
          type: "success",
          duration: 4000,
        });
        queryClient?.refetchQueries({ queryKey: ["my chat history"] });
      },
    });
  return {
    isLoading: isPending,
    isSuccess,
    isError,
    deleteHistory: mutateAsync,
    chatHistory: data,
    error,
  };
};
const useOnSuccess = () => {
  const { getParam, setParam } = useSearchParamsUpdate();
  const queryClient = useQueryClient();
  const { fetchChatHistory } = useChatHistoryProvider();

  const onSuccess = (data: any) => {
    try {
      if (queryClient.refetchQueries) {
        if (getParam("chat") !== data?.mainChatId) {
          setParam("chat", data?.mainChatId!);
        }
        fetchChatHistory();
        queryClient?.refetchQueries({ queryKey: ["my chat history"] });
      }
    } catch (error) {
      console.error("TypeError: Cannot read properties of undefined", error);
    }
    return data;
  };
  return {
    onSuccess,
  };
};
export const useQueryChatGPT = () => {
  const { self } = useSelf();
  const { onSuccess } = useOnSuccess();
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: queryChatGPT,
    onSuccess,
    onError: (error) => {
      console.log(error, "error is here");
      toaster.create({
        title: "Oops! Something went wrong while query chat gpt",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    isLoadingChatGpt: isPending,
    queryChatGPT: mutate,
    data,
    error,
  };
};

export const useQueryGemini = () => {
  const { self } = useSelf();
  const { onSuccess } = useOnSuccess();
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: queryGemini,
    onSuccess,
    onError: (error) => {
      console.log(error, "error is here");
      toaster.create({
        title: "Oops! Something went wrong while query Gemini",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    isLoadingGemini: isPending,
    queryGemini: mutate,
    data,
    error,
  };
};

export const useQueryClaude = () => {
  const { onSuccess } = useOnSuccess();

  const { mutate, isPending, data, error } = useMutation({
    mutationFn: queryClaude,
    onSuccess,
    onError: () => {
      toaster.create({
        title: "Oops! Something went wrong while query claude",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    isLoadingClaude: isPending,
    queryClaude: mutate,
    data,
    error,
  };
};

export const useGetChatRawResponses = () => {
  const { self } = useSelf();
  // const { onSuccess } = useOnSuccess();
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: queryChatHistoryRawResponses,
    // onSuccess,
    onError: (error) => {
      console.log(error, "error is here");
      toaster.create({
        title: "Oops! Something went wrong while query chat gpt",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    isLoadingRawResponse: isPending,
    queryChatHistoryRawResponse: mutate,
    data,
    error,
  };
};

export const useQueryMemporal = () => {
  const { self } = useSelf();
  const { onSuccess } = useOnSuccess();
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: queryMemporalLight,
    onSuccess,
    onError: (error) => {
      console.log(error, "error is here");
      toaster.create({
        title: "Oops! Something went wrong while query Gemini",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    isLoadingMemporal: isPending,
    queryMemporal: mutate,
    data,
    error,
  };
};
