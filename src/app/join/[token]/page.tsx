import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CalendarHeart, CircleAlert } from "lucide-react";
import { Logo } from "@/components/logo";
import { AcceptInviteButton } from "@/components/members/accept-invite-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { hashToken } from "@/lib/tokens";
import { signOutAction } from "@/server/actions/auth";

export const metadata: Metadata = {
  title: "Запрошення до події",
  robots: { index: false, follow: false },
};

export default function JoinPage({ params }: PageProps<"/join/[token]">) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <Logo className="mb-8 text-3xl" />
      <div className="w-full max-w-sm">
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
          <JoinContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

/** "olena.k@gmail.com" → "ol•••@gmail.com" */
function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  return `${local.slice(0, 2)}•••@${domain}`;
}

async function JoinContent({ params }: Pick<PageProps<"/join/[token]">, "params">) {
  const { token } = await params;
  const [invite, session] = await Promise.all([
    prisma.eventInvite.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        event: { select: { title: true } },
        invitedBy: { select: { name: true, email: true } },
      },
    }),
    getSession(),
  ]);

  if (!invite || invite.status === "REVOKED") {
    return <Problem title="Запрошення недійсне" text="Можливо, його скасували. Попросіть організатора надіслати нове." />;
  }

  const user = session?.user;
  const isExpired = invite.status === "EXPIRED" || (invite.status === "PENDING" && invite.expiresAt < new Date());

  if (invite.status === "ACCEPTED") {
    return (
      <Problem
        title="Запрошення вже прийнято"
        text="Перейдіть до дашборду, щоб керувати подією."
        action={
          <Button asChild className="h-11 w-full">
            <Link href={user ? "/dashboard/events" : "/login?callbackUrl=/dashboard/events"}>До дашборду</Link>
          </Button>
        }
      />
    );
  }

  if (isExpired) {
    return <Problem title="Термін дії минув" text="Попросіть організатора надіслати запрошення повторно." />;
  }

  const inviter = invite.invitedBy.name || invite.invitedBy.email;
  const emailMatches = user?.email?.toLowerCase() === invite.email;

  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CalendarHeart className="size-6" />
        </div>
        <CardTitle className="text-xl text-balance">«{invite.event.title}»</CardTitle>
        <CardDescription>
          {inviter} запрошує вас стати співорганізатором цієї події у Venio.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {!user ? (
          <>
            <Button asChild className="h-11 w-full">
              <Link href={`/login?callbackUrl=${encodeURIComponent(`/join/${token}`)}`}>
                Увійти, щоб прийняти
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 w-full">
              <Link href={`/register?callbackUrl=${encodeURIComponent(`/join/${token}`)}`}>
                Зареєструватися
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Використайте адресу {maskEmail(invite.email)} — запрошення надіслано саме на неї.
            </p>
          </>
        ) : emailMatches ? (
          <AcceptInviteButton token={token} />
        ) : (
          <>
            <p className="rounded-2xl bg-blush/50 px-4 py-3 text-sm text-[#6e343c]">
              Запрошення надіслано на {maskEmail(invite.email)}, а ви увійшли як {user.email}.
            </p>
            <form action={signOutAction}>
              <input type="hidden" name="callbackUrl" value={`/login?callbackUrl=${encodeURIComponent(`/join/${token}`)}`} />
              <Button type="submit" variant="outline" className="h-11 w-full">
                Вийти та увійти з іншою адресою
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Problem({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <CircleAlert className="size-6" />
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>{text}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {action ?? (
          <Button asChild variant="outline" className="h-11 w-full">
            <Link href="/">На головну</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
