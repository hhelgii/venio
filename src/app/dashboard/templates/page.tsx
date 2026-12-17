import type { Metadata } from "next";
import { NoEvent } from "@/components/events/no-event";
import { RsvpForm } from "@/components/invite/rsvp-form";
import { PageHeader } from "@/components/layout/page-header";
import { SelectTemplateButton } from "@/components/templates/select-template-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveEvent } from "@/lib/active-event";
import { prisma } from "@/lib/db";
import { audienceFor, invitationGreeting } from "@/lib/greeting";
import { effectiveDeadline } from "@/lib/invitations";
import { ClassicTemplate } from "@/templates/classic/classic-template";
import { configForAudience, resolveTemplate, templates } from "@/templates/registry";

export const metadata: Metadata = { title: "Шаблони" };

const SAMPLE_GUESTS = [
  { id: "sample-1", firstName: "Олена", lastName: "Коваленко", vocativeName: "Олено", gender: "FEMALE" as const, formality: "VY" as const },
  { id: "sample-2", firstName: "Тарас", lastName: "Шевчук", vocativeName: "Тарасе", gender: "MALE" as const, formality: "VY" as const },
];

const TEMPLATE_FEATURES = [
  "Персональне привітання для кожної групи гостей",
  "Окрема відповідь за кожного гостя: присутність, готель, трансфер, коментар",
  "Звертання на «ти» або «Ви» для одиночних запрошень",
  "Мапа, додавання в Google / Apple календар",
  "Оптимізовано для Telegram, Viber та Instagram",
];

export default async function TemplatesPage() {
  const active = await getActiveEvent();
  if (!active) {
    return (
      <>
        <PageHeader title="Шаблони" />
        <NoEvent />
      </>
    );
  }
  const { event } = active;

  // Для превʼю беремо реальну групу гостей (якщо є), інакше — приклад
  const group = await prisma.invitationGroup.findFirst({
    where: { eventId: event.id },
    orderBy: { createdAt: "asc" },
    select: {
      salutationPrefix: true,
      customSalutation: true,
      expiresAt: true,
      guests: {
        orderBy: { createdAt: "asc" },
        select: { id: true, firstName: true, lastName: true, vocativeName: true, gender: true, formality: true },
      },
    },
  });
  const realGroup = group?.guests.length ? group : null;
  const previewGuests = realGroup?.guests ?? SAMPLE_GUESTS;
  const config = configForAudience(
    resolveTemplate(event.templateKey, event.templateConfig),
    audienceFor(previewGuests),
  );

  return (
    <>
      <PageHeader
        eyebrow="Оформлення"
        title="Шаблони"
        description="Оформлення сторінки, яку побачать гості за персональним посиланням."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="grid gap-4">
          {Object.values(templates).map((template) => {
            const isActive = template.key === event.templateKey;
            return (
              <Card key={template.key} className={isActive ? "ring-2 ring-sage" : undefined}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-2xl">{template.name}</CardTitle>
                    {isActive ? <Badge>Обрано</Badge> : null}
                  </div>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <ul className="grid gap-2 text-sm text-ink-muted">
                    {TEMPLATE_FEATURES.map((feature) => (
                      <li key={feature} className="flex gap-2.5">
                        <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-sage-light" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <SelectTemplateButton eventId={event.id} templateKey={template.key} active={isActive} />
                </CardContent>
              </Card>
            );
          })}
          <p className="text-sm text-muted-foreground">
            Незабаром: більше шаблонів і редактор текстів, кольорів та питань.
          </p>
        </div>

        {/* Превʼю в рамці телефона */}
        <figure className="mx-auto w-full max-w-[390px]">
          <div className="h-[min(760px,80dvh)] overflow-hidden rounded-[2.5rem] border-[10px] border-[#2e322a] bg-[#2e322a] shadow-soft">
            <div className="h-full overflow-y-auto overscroll-contain rounded-[1.9rem]">
              <ClassicTemplate
                config={config}
                event={event}
                greeting={invitationGreeting(realGroup, previewGuests)}
                calendar={null}
                rsvpDeadline={effectiveDeadline(realGroup?.expiresAt, event.rsvpDeadline)}
                rsvp={
                  <RsvpForm
                    slug={null}
                    guests={previewGuests.map((g) => ({
                      id: g.id,
                      name: [g.firstName, g.lastName].filter(Boolean).join(" "),
                      attendance: "PENDING",
                      needsHotel: null,
                      needsTransport: null,
                      comment: null,
                    }))}
                    responded={false}
                    texts={config.texts}
                    questions={config.questions}
                  />
                }
              />
            </div>
          </div>
          <figcaption className="mt-3 text-center text-xs text-muted-foreground">
            Превʼю з даними вашої події. Відповіді в превʼю не зберігаються.
          </figcaption>
        </figure>
      </div>
    </>
  );
}
