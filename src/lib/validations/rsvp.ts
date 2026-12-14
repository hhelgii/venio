import { z } from "zod";

export const rsvpSchema = z.object({
  guests: z
    .array(z.object({ id: z.string().min(1).max(40), attendance: z.enum(["CONFIRMED", "DECLINED"]) }))
    .min(1)
    .max(30),
  needsHotel: z.boolean().nullable(),
  needsTransport: z.boolean().nullable(),
  comment: z
    .string()
    .trim()
    .max(1000, "Максимум 1000 символів")
    .transform((v) => (v === "" ? null : v)),
  /** Honeypot: приховане поле, яке заповнюють лише боти */
  website: z.string().max(0).optional(),
});

export type RsvpInput = z.input<typeof rsvpSchema>;
