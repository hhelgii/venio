import { Mail } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatEventDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { MEMBER_ROLE_LABELS } from "@/lib/events";
import { inviteCoHost } from "@/server/actions/members";
import { InviteForm } from "./invite-form";
import { InviteActions, RemoveMemberButton } from "./member-actions";

export async function MembersCard({ eventId, currentUserId }: { eventId: string; currentUserId: string }) {
  const [members, invites] = await Promise.all([
    prisma.eventMember.findMany({
      where: { eventId },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      include: { user: { select: { name: true, email: true, image: true } } },
    }),
    prisma.eventInvite.findMany({
      where: { eventId, status: { in: ["PENDING", "EXPIRED"] } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const now = new Date();

  return (
    <Card id="members" className="scroll-mt-20">
      <CardHeader>
        <CardTitle>Організатори</CardTitle>
        <CardDescription>Усі організатори мають повні права керування подією.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <ul className="grid grid-cols-[minmax(0,1fr)] divide-y divide-hairline">
          {members.map((member) => {
            const label = member.user.name || member.user.email;
            const isSelf = member.userId === currentUserId;
            return (
              <li key={member.id} className="flex items-center gap-3 py-3">
                <Avatar className="size-9">
                  {member.user.image ? <AvatarImage src={member.user.image} alt="" /> : null}
                  <AvatarFallback className="bg-blush/55 text-xs font-medium text-[#784950]">{label.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {label}
                    {isSelf ? <span className="text-muted-foreground"> (ви)</span> : null}
                  </div>
                  {member.user.name ? (
                    <div className="truncate text-xs text-muted-foreground">{member.user.email}</div>
                  ) : null}
                </div>
                <Badge variant={member.role === "OWNER" ? "default" : "secondary"} className="shrink-0">
                  {MEMBER_ROLE_LABELS[member.role]}
                </Badge>
                {member.role !== "OWNER" ? (
                  <RemoveMemberButton memberId={member.id} name={label} isSelf={isSelf} />
                ) : (
                  <span className="hidden w-8 sm:block" />
                )}
              </li>
            );
          })}
        </ul>

        {invites.length > 0 ? (
          <div className="grid gap-2">
            <h3 className="eyebrow">Очікують підтвердження</h3>
            <ul className="grid grid-cols-[minmax(0,1fr)] divide-y divide-hairline">
              {invites.map((invite) => {
                const expired = invite.status === "EXPIRED" || invite.expiresAt < now;
                return (
                  <li key={invite.id} className="flex items-center gap-3 py-1.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage-light/30 text-sage-deep">
                      <Mail className="size-4" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm">{invite.email}</div>
                      <div className="text-xs text-muted-foreground">
                        {expired
                          ? "Термін дії минув"
                          : `Дійсне до ${formatEventDate(invite.expiresAt, "Europe/Kyiv", false)}`}
                      </div>
                    </div>
                    {expired ? (
                      <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                        Прострочене
                      </Badge>
                    ) : null}
                    <InviteActions inviteId={invite.id} />
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <Separator />
        <InviteForm action={inviteCoHost.bind(null, eventId)} />
      </CardContent>
    </Card>
  );
}
