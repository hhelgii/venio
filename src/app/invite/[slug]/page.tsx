import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { RsvpForm } from "@/components/invite/rsvp-form";
import { ViewTracker } from "@/components/invite/view-tracker";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatEventDate } from "@/lib/dates";
import { getInvitation, type InvitationData } from "@/lib/invitation-data";
import { isRsvpClosed } from "@/lib/invitations";
import { absoluteUrl } from "@/lib/site";
import { ClassicTemplate } from "@/templates/classic/classic-template";

/**
 * Блокувальний маршрут: запрошення рендериться на кожен запит, корисної статичної
 * оболонки немає. Дані вантажаться до початку стрімінгу — тож неіснуюче посилання
 * отримує справжній HTTP 404, а боти превʼю (Telegram, Viber) — повний HTML з OG-тегами.
 */
export const instant = false;

export const viewport: Viewport = {
  themeColor: "#f8f4ee",
  viewportFit: "cover",
};

export async function generateMetadata({ params }: PageProps<"/invite/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) return { title: "Запрошення не знайдено", robots: { index: false } };

  const { event, greeting } = invitation;
  const when = event.startsAt ? formatEventDate(event.startsAt, event.timezone) : null;
  const description = [greeting, when, event.locationName].filter(Boolean).join(" · ");

  return {
    title: { absolute: `${event.title} — запрошення` },
    description,
    // Персональні посилання не індексуються, але превʼю в месенджерах — так
    robots: { index: false, follow: false },
    openGraph: { title: event.title, description, type: "website", locale: "uk_UA", siteName: "Venio" },
    twitter: { card: "summary", title: event.title, description },
  };
}

export default async function InvitePage({ params }: PageProps<"/invite/[slug]">) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) notFound();

  // Час запиту (а не збірки): чи минув дедлайн, перевіряється на кожен перегляд
  await connection();
  const { event, config, greeting, deadline } = invitation;
  const closed = isRsvpClosed(deadline);
  const inviteUrl = absoluteUrl(`/invite/${slug}`);
  const calendar = event.startsAt
    ? {
        googleUrl: googleCalendarUrl({
          title: event.title,
          description: event.description,
          startsAt: event.startsAt,
          endsAt: event.endsAt,
          location: [event.locationName, event.locationAddress].filter(Boolean).join(", ") || null,
          url: inviteUrl,
          uid: invitation.id,
        }),
        icsUrl: `/invite/${slug}/calendar`,
      }
    : null;

  return (
    <>
      <ViewTracker slug={slug} />
      <ClassicTemplate
        config={config}
        event={event}
        greeting={greeting}
        calendar={calendar}
        rsvpDeadline={deadline}
        rsvpClosed={closed}
        rsvp={
          <RsvpForm
            slug={slug}
            {...rsvpProps(invitation)}
            closed={closed}
            texts={config.texts}
            questions={config.questions}
          />
        }
      />
    </>
  );
}

/** Поточні відповіді кожного гостя (окремо: присутність, готель, трансфер, коментар). */
function rsvpProps(invitation: InvitationData) {
  return {
    responded: Boolean(invitation.respondedAt),
    guests: invitation.guests.map((g) => ({
      id: g.id,
      name: [g.firstName, g.lastName].filter(Boolean).join(" "),
      attendance: g.attendance,
      needsHotel: g.needsHotel,
      needsTransport: g.needsTransport,
      comment: g.comment,
    })),
  };
}

