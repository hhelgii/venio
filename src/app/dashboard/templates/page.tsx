import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RsvpForm } from "@/components/invite/rsvp-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { localInputToDate } from "@/lib/dates";
import { audienceFor, invitationGreeting } from "@/lib/greeting";
import { ClassicTemplate, type TemplateEvent } from "@/templates/classic/classic-template";
import { configForAudience, DEFAULT_TEMPLATE, resolveTemplate, templates } from "@/templates/registry";

export const metadata: Metadata = { title: "Шаблони" };

const SAMPLE_GUESTS = [
  { id: "sample-1", firstName: "Олена", lastName: "Коваленко", vocativeName: "Олено", gender: "FEMALE" as const, formality: "VY" as const },
  { id: "sample-2", firstName: "Тарас", lastName: "Шевчук", vocativeName: "Тарасе", gender: "MALE" as const, formality: "VY" as const },
];

/** Демо-подія для превʼю: жодних даних реальних подій користувача. */
const DEMO_TZ = "Europe/Kyiv";
const DEMO_EVENT: TemplateEvent = {
  title: "Анна та Максим",
  type: "WEDDING",
  description: null,
  startsAt: localInputToDate("2027-05-15T15:00", DEMO_TZ),
  endsAt: localInputToDate("2027-05-15T23:00", DEMO_TZ),
  timezone: DEMO_TZ,
  locationName: "Локація вашої події",
  locationAddress: "Адреса буде тут",
  locationUrl: null,
};
const DEMO_DEADLINE = localInputToDate("2027-04-30T23:59", DEMO_TZ);

const TEMPLATE_FEATURES = [
  "Персональне привітання для кожної групи гостей",
  "Окрема відповідь за кожного гостя: присутність, готель, трансфер, коментар",
  "Звертання на «ти» або «Ви» для одиночних запрошень",
  "Мапа, додавання в Google / Apple календар",
  "Оптимізовано для Telegram, Viber та Instagram",
];

export default async function TemplatesPage() {
  // Превʼю — лише демо-дані без даних користувача, тож сторінку можна кешувати (і пререндерити)
  "use cache";
  const config = configForAudience(resolveTemplate(DEFAULT_TEMPLATE), audienceFor(SAMPLE_GUESTS));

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
            return (
              <Card key={template.key}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-2xl">{template.name}</CardTitle>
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
                  <Button asChild className="h-11 w-full sm:h-9">
                    <Link href={`/dashboard/events/new?template=${template.key}`}>
                      Використати шаблон
                      <ArrowRight />
                    </Link>
                  </Button>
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
          <div className="h-[min(760px,80dvh)] overflow-hidden rounded-[2.5rem] border-[10px] border-[#778c64] bg-[#778c64] shadow-soft">
            <div className="h-full overflow-y-auto overscroll-contain rounded-[1.9rem]">
              <ClassicTemplate
                config={config}
                event={DEMO_EVENT}
                greeting={invitationGreeting(null, SAMPLE_GUESTS)}
                calendar={null}
                rsvpDeadline={DEMO_DEADLINE}
                rsvp={
                  <RsvpForm
                    slug={null}
                    guests={SAMPLE_GUESTS.map((g) => ({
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
            Превʼю з демо-даними. Відповіді в превʼю не зберігаються.
          </figcaption>
        </figure>
      </div>
    </>
  );
}
