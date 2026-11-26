"use client";

import { useEffect } from "react";
import { initAccount } from "@/lib/account";

/** Starts the login check + account sync once per page load (renders nothing). */
export function AccountBoot() {
  useEffect(() => {
    initAccount();
  }, []);
  return null;
}
