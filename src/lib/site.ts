export const author = "André Andrade Gonçalves";
export const url = (path = "") =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path;
export const sections = [
  {
    slug: "climbing",
    title: "Climbing",
    summary: "A log of boulders and lead climbs.",
  },
  {
    slug: "projects",
    title: "Projects",
    summary: "Software, experiments and works in progress.",
  },
  {
    slug: "notes",
    title: "Notes",
    summary: "Short pieces on programming, mathematics and science.",
  },
];
