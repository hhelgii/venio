export type InvitationStatus = "NONE" | "CREATED" | "VIEWED" | "RESPONDED";

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
  NONE: "Не створено",
  CREATED: "Створено",
  VIEWED: "Переглянуто",
  RESPONDED: "Відповідь отримано",
};

/** Статус не зберігається в БД — обчислюється з дат групи запрошення. */
export function getInvitationStatus(
  group: { viewedAt: Date | string | null; respondedAt: Date | string | null } | null | undefined,
): InvitationStatus {
  if (!group) return "NONE";
  if (group.respondedAt) return "RESPONDED";
  if (group.viewedAt) return "VIEWED";
  return "CREATED";
}

export function invitationPath(slug: string) {
  return `/invite/${slug}`;
}
