"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { loginSchema } from "@/features/auth/schemas/auth-schema";
import type { ActionResponse } from "@/types/action-response";
import type { AuthUser } from "@/features/auth/types/auth.types";

export async function loginAction(
  input: unknown
): Promise<ActionResponse<AuthUser>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid login credentials.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const reqHeaders = await headers();
    const res = await auth.api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: reqHeaders,
    });

    if (!res?.user) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }

    return {
      success: true,
      message: "Signed in successfully.",
      data: {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to sign in.";
    return {
      success: false,
      message,
    };
  }
}
