import { grades, type Climb } from "./climbs";

export function monthlyProgress(entries: Climb[]) {
  const grouped = new Map<number, { count: number; rank: number }>();
  for (const entry of entries) {
    const month =
      Number(entry.date.slice(0, 4)) * 12 + Number(entry.date.slice(5, 7)) - 1;
    const previous = grouped.get(month);
    const this_rank = (entry.ascent === "Stopping" || entry.ascent === undefined) ? -1 : grades.indexOf(entry.grade);
    grouped.set(month, {
      count: (previous?.count ?? 0) + 1,
      rank: Math.max(previous?.rank ?? -1, this_rank),
    });
  }
  const keys = [...grouped.keys()].sort((a, b) => a - b);
  if (!keys.length) return [];
  const labels = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return Array.from({ length: keys[keys.length - 1] - keys[0] + 1 }, (_, i) => {
    const month = keys[0] + i;
    return {
      label: labels[month % 12] + " " + Math.floor(month / 12),
      ...grouped.get(month),
    };
  });
}

function svgNode(
  tag: string,
  attrs: Record<string, string | number>,
  label?: string,
) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs))
    el.setAttribute(key, String(value));
  if (label) el.textContent = label;
  return el;
}

export function showProgress(entries: Climb[], container: HTMLElement) {
  const months = monthlyProgress(entries);
  container.replaceChildren();
  if (!months.length) {
    container.textContent = "Add a climb to see your monthly progression.";
    return;
  }
  const width = Math.max(440, months.length * 86 + 32);
  const x = (index: number) =>
    16 + ((index + 0.5) * (width - 32)) / months.length;
  const maxCount = Math.max(...months.map((m) => m.count ?? 0));
  const ranks = months.flatMap((m) => (m.rank === undefined ? [] : [m.rank]));
  const low = Math.min(...ranks),
    high = Math.max(...ranks);
  for (const mode of ["count", "grade"] as const) {
    const heading = document.createElement("h3");
    heading.textContent =
      mode === "count" ? "Climbs per month" : "Hardest Lead grade";
    const svg = svgNode("svg", {
      viewBox: `0 0 ${width} 148`,
      width,
      role: "img",
      "aria-label":
        heading.textContent +
        ". " +
        months
          .map(
            (m) =>
              m.label +
              ": " +
              (mode === "count"
                ? (m.count ?? 0)
                : m.rank === undefined
                  ? "no ascents"
                  : grades[m.rank]),
          )
          .join(", "),
    });
    svg.append(
      svgNode("path", { d: `M12 114H${width - 12}`, stroke: "var(--line)" }),
    );
    let path = "";
    let connected = false;
    for (const [i, m] of months.entries()) {
      const center = x(i);
      svg.append(svgNode("text", { x: center, y: 137 }, m.label));
      if (mode === "count") {
        const count = m.count ?? 0,
          height = (count / maxCount) * 78;
        svg.append(
          svgNode("rect", {
            x: center - 17,
            y: 114 - height,
            width: 34,
            height,
            rx: 3,
            fill: "var(--accent)",
          }),
          svgNode("text", { x: center, y: 105 - height }, String(count)),
        );
      } else if (m.rank !== undefined) {
        const y =
          high === low ? 70 : 100 - ((m.rank - low) / (high - low)) * 65;
        path += connected ? ` H${center} V${y}` : ` M${center} ${y}`;
        connected = true;
        svg.append(
          svgNode("circle", { cx: center, cy: y, r: 4, fill: "var(--rust)" }),
          svgNode("text", { x: center, y: y - 12 }, grades[m.rank]),
        );
      } else {
        connected = false;
        svg.append(svgNode("text", { x: center, y: 100 }, "—"));
      }
    }
    if (path)
      svg.prepend(
        svgNode("path", {
          d: path,
          stroke: "var(--rust)",
          "stroke-width": 3,
          fill: "none",
        }),
      );
    container.append(heading, svg);
  }
}
