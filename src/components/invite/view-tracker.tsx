"use client";

import { useEffect } from "react";
import { recordInvitationView } from "@/server/actions/rsvp";

/** Фіксує перегляд після гідрації (раз на сесію вкладки). Боти превʼю посилань JS не виконують. */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `venio:viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage може бути недоступний у деяких in-app браузерах — рахуємо перегляд
    }
    void recordInvitationView(slug);
  }, [slug]);
  return null;
}
