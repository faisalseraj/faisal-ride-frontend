"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { SignUpCompletion } from "@/app/_components/ContactSupport/SignUpCompletion";
import { SuspenseLoading } from "@/app/_components/Shared/Loading";
import { routes } from "@/app/_routes/routes";

const ForgotPassword = () => {
  const router = useRouter();

  return (
    <Suspense fallback={<SuspenseLoading />}>
      <ForgotPasswordInner />
    </Suspense>
  );
};

const ForgotPasswordInner = () => {
  const [tokenObj] = useSearchParams();
  // const [isFirstLogin, setIsFirstLogin] = useSearchParams();
  const token = tokenObj?.[1];
  const router = useRouter();
  useEffect(() => {
    const tokenStr = token as string;

    if (typeof tokenStr !== "string") {
      router.push(routes.admin.login + "?from=reset-password&reason=noToken");
    }
  }, [token, router]);

  return (
    <SignUpCompletion
      token={token}
      title={"Reset password"}
      buttonText={"Submit"}
      redirectTo={routes.admin.login}
    />
  );
};

export default ForgotPassword;
