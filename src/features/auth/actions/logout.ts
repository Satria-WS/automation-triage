"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types/action-response";

export async function logoutAction(): Promise<ActionResponse<null>> {
  try {
    const reqHeaders = await headers();
    await auth.api.signOut({
      headers: reqHeaders,
    });
    return {
      success: true,
      message: "Signed out.",
      data: null,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to sign out.";
    return {
      success: false,
      message,
    };
  }
}
