import { z } from "zod";

/** Відповідь за одного гостя: присутність, готель, трансфер і власний коментар. */
const guestAnswerSchema = z.object({
  id: z.string().min(1).max(40),
  attendance: z.enum(["CONFIRMED", "DECLINED"], "Оберіть відповідь для кожного гостя"),
  needsHotel: z.boolean(),
  needsTransport: z.boolean(),
  comment: z
    .string()
    .trim()
    .max(1000, "Коментар — максимум 1000 символів")
    .transform((v) => (v === "" ? null : v)),
});

export const rsvpSchema = z.object({
  guests: z.array(guestAnswerSchema).min(1).max(30),
  /** Honeypot: приховане поле, яке заповнюють лише боти */
  website: z.string().max(0).optional(),
});

export type RsvpInput = z.input<typeof rsvpSchema>;
export type RsvpGuestAnswer = z.input<typeof guestAnswerSchema>;
