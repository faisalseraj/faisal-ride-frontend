import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

export const useRefreshContent = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = (url: string) => {
      // Invalidate specific queries
      if (url.includes("logs")) {
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => {
            return queryKey[0] === "Admin get all logs";
          },
        });
        
      }
    };

    // Listen to route change events
    router.events.on("routeChangeStart", handleRouteChange);

    return () => {
      // Clean up event listener when the component unmounts
      router.events.off("routeChangeStart", handleRouteChange);
    };
  }, [queryClient, router.events]);
};
