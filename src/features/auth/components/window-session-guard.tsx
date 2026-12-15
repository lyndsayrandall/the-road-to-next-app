"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  clearWindowSessionMarker,
  WINDOW_MARKER_KEY,
} from "../window-session";

export function WindowSessionGuard({ isSignedIn }: { isSignedIn: boolean }) {
  const router = useRouter();
  const isSigningOutRef = useRef(false);

  useEffect(() => {
    if (!isSignedIn) {
      isSigningOutRef.current = false;
      clearWindowSessionMarker();
      return;
    }

    if (window.sessionStorage.getItem(WINDOW_MARKER_KEY) === "1") {
      return;
    }

    if (isSigningOutRef.current) return;
    isSigningOutRef.current = true;

    fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "include",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({}),
    })
      .then((res) => {
        if (!res.ok) {
          isSigningOutRef.current = false;
          return;
        }
        router.refresh();
      })
      .catch(() => {
        isSigningOutRef.current = false;
      });
  }, [isSignedIn, router]);

  return null;
}
