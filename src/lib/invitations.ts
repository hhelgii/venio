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

/** Дедлайн відповіді запрошення: власний (InvitationGroup.expiresAt) або загальний для події. */
export function effectiveDeadline(
  groupExpiresAt: Date | string | null | undefined,
  eventDeadline: Date | string | null | undefined,
): Date | null {
  const value = groupExpiresAt ?? eventDeadline;
  return value ? new Date(value) : null;
}

/** Після дедлайну запрошення доступне лише для перегляду. */
export function isRsvpClosed(deadline: Date | null, now: Date = new Date()) {
  return deadline !== null && now.getTime() >= deadline.getTime();
}
