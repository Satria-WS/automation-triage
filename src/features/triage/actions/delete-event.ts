"use server";

import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import type { ActionResponse } from "@/types/action-response";

export async function deleteEventAction(
  eventId: string
): Promise<ActionResponse<null>> {
  const session = await getServerSession();
  if (!session?.user) {
    return { success: false, message: "Unauthorized." };
  }

  const existing = await db.triageEvent.findFirst({
    where: { id: eventId, userId: session.user.id },
  });

  if (!existing) {
    return { success: false, message: "Triage event not found." };
  }

  await db.triageEvent.delete({ where: { id: existing.id } });

  return {
    success: true,
    message: "Triage event deleted.",
    data: null,
  };
}
