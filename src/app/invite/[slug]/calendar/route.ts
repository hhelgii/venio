import { buildIcs } from "@/lib/calendar";
import { getInvitation } from "@/lib/invitation-data";
import { absoluteUrl } from "@/lib/site";

export async function GET(_request: Request, { params }: RouteContext<"/invite/[slug]/calendar">) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  const event = invitation?.event;
  if (!invitation || !event?.startsAt) return new Response("Not found", { status: 404 });
  const ics = buildIcs({
    title: event.title,
    description: event.description,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    location: [event.locationName, event.locationAddress].filter(Boolean).join(", ") || null,
    url: absoluteUrl(`/invite/${slug}`),
    uid: invitation.id,
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="venio-event.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
