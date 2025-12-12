import { sendContactSupportEmail } from "../_services/users.service";
import { toaster } from "@/components/ui/toaster";
import { useMutation } from "@tanstack/react-query";

export const useContactSupport = () => {
  const {
    isPending: isLoading,
    data,
    error,
    mutateAsync,
  } = useMutation({
    mutationFn: sendContactSupportEmail,

    onSuccess: async (data: any) => {
      if (data?.code) {
        toaster.create({
          title: data?.multiLangMessage ?? data?.message,
          type: data?.code === 200 ? "success" : "error",
          duration: 4000,
        });
      }
      return data;
    },
    onError: () => {
      toaster.create({
        title: "Oops! Something went wrong while contacting support",
        type: "error",
        duration: 4000,
      });
    },
  });

  return {
    updating: isLoading,
    contactSupport: mutateAsync,
    updatedData: data,
    updatingError: error,
  };
};
