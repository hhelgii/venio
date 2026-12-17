import type { Metadata } from "next";
import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { createEvent } from "@/server/actions/events";

export const metadata: Metadata = { title: "Нова подія" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Планування"
        title="Нова подія"
        description="Усі деталі можна змінити пізніше в налаштуваннях."
      />
      <Card>
        <CardContent>
          <EventForm action={createEvent} submitLabel="Створити подію" />
        </CardContent>
      </Card>
    </div>
  );
}
