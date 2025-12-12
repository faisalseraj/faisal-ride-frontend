"use client";

import { Center, Progress } from "@chakra-ui/react";

import { Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { useSelf } from "@/app/_hooks/useSelf";

export const SuspenseLoading = () => {
  // const { self, selfOnlyLoading } = useSelf();

  const Loading = (
    <Center w={"100vw"} h="100vh">
      {/* <Progress.Root maxW="240px" w={"240px"} value={null}>
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root> */}
    </Center>
  );
  return Loading;
  // return (
  //   <Suspense fallback={Loading}>
  //     <Toaster />
  //     {children}
  //   </Suspense>
  // );
};
