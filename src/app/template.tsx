"use server";

import { Suspense } from "react";
import { RedirectToast } from "@/components/redirect-toast";

type RootTemplateProps = {
  children: React.ReactNode;
};

export default function RootTemplate({ children }: RootTemplateProps) {
  return (
    <>
      <>{children}</>
       <Suspense fallback={null}>
        <RedirectToast />
       </Suspense>
    </>
  );
}