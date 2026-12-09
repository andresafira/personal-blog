import { z } from "astro/zod";

export const grades = Array.from({ length: 5 }, (_, i) => {
  const n = String(i + 5);
  return [
    ...["A", "B", "C"].flatMap((letter) => [n + letter, n + letter + "+"]),
  ];
}).flat();

export const climb = z.object({
  id: z.string().min(1),
  name: z.string().trim().optional(),
  grade: z
    .string()
    .trim()
    .toUpperCase()
    .refine((g) => grades.includes(g), "Use a Font grade such as 6A+"),
  type: z.enum(["Lead", "Boulder"]),
  date: z.iso.date(),
  place: z.string().trim().min(1),
  ascent: z.enum(["Flash", "Onsight", "Worked", "Stopping"]).optional(),
  styles: z.string().optional(),
  meters: z.number().positive().optional(),
  comment: z.string().optional(),
  photo: z
    .string()
    .regex(
      /^(https:\/\/\S+|data:image\/jpeg;base64,[A-Za-z0-9+/]+=*|[\w.-]+\.(jpg|jpeg|webp|png|avif))$/i,
      "Enter a photo filename or HTTPS URL",
    )
    .optional(),
});
export const log = z.array(climb);
export type Climb = z.infer<typeof climb>;
export function compare(a: Climb, b: Climb, order: string) {
  const date = b.date.localeCompare(a.date);
  const rank = grades.indexOf(b.grade) - grades.indexOf(a.grade);
  if (order === "hard") return rank || date;
  if (order === "easy") return -rank || date;
  return order === "old" ? -date : date;
}
