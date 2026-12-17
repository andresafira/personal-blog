import { setupPhoto } from "./photo";
import { readClimbs, writeClimb } from "./climb-storage";
import { showProgress } from "./progression";
import { climb, log, compare, type Climb } from "./climbs";

const list = document.querySelector<HTMLElement>("#entries")!;
const sort = document.querySelector<HTMLSelectElement>("#sort")!;
const progression = document.querySelector<HTMLDialogElement>("#progress")!;
const charts = document.querySelector<HTMLElement>("#charts")!;
document.querySelector("#progress-open")!.addEventListener("click", () => {
  showProgress(all(), charts);
  progression.showModal();
});
const published = log.parse(JSON.parse(list.dataset.entries!));
const ids = new Set(published.map((c) => c.id));
let local = new Map<string, Climb>();
let editingId: string | undefined;
const photoUrl = (value: string) =>
  /^(https:|data:)/i.test(value) ? value : list.dataset.images + value;
async function refreshLocal() {
  const stored = await readClimbs();
  local = new Map();
  for (const { publishedEdit, ...entry } of stored) {
    if (publishedEdit || !ids.has(entry.id)) local.set(entry.id, entry);
  }
  render();
}
const all = () => [
  ...published.filter((entry) => !local.has(entry.id)),
  ...local.values(),
];

let openEditor: (entry?: Climb) => void;

function render() {
  const entries = all().sort((a, b) => compare(a, b, sort.value));
  const totals = [
    entries.reduce((sum, c) => sum + (c.meters ?? 0), 0),
    entries.filter((c) => c.type === "Boulder").length,
    entries.filter((c) => c.type === "Lead").length,
  ];
  document.querySelectorAll(".stats strong").forEach((el, i) => {
    el.textContent = totals[i].toLocaleString("en-US");
  });
  list.replaceChildren();
  if (!entries.length)
    list.textContent = import.meta.env.DEV
      ? "No ascents yet. Add your first climb to start the log."
      : "No ascents yet.";
  for (const c of entries) {
    const item = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = c.grade;
    if (c.name) {
      const name = document.createElement("span");
      name.className = "climb-name";
      name.textContent = c.name;
      title.append(" · ", name);
    }
    title.append(" · " + c.place);
    const details = document.createElement("div");
    details.className = "muted";
    details.textContent = [
      c.date,
      c.type,
      c.ascent,
      c.styles,
      c.meters && c.meters + " m",
      import.meta.env.DEV && local.has(c.id) && (ids.has(c.id) ? "Edited locally" : "Local"),
    ]
      .filter(Boolean)
      .join(" · ");
    item.append(title, details);
    if (c.comment) {
      const p = document.createElement("p");
      p.textContent = c.comment;
      item.append(p);
    }
    if (c.photo) {
      const img = document.createElement("img");
      img.alt = c.type + " at " + c.place;
      img.loading = "lazy";
      img.src = photoUrl(c.photo);
      item.append(img);
    }
    if (import.meta.env.DEV) {
      const edit = document.createElement("button");
      edit.textContent = "Edit climb";
      edit.onclick = () => openEditor(c);
      item.append(edit);
      if (local.has(c.id)) {
        const remove = document.createElement("button");
        remove.textContent = ids.has(c.id)
          ? "Restore published version"
          : "Remove local entry";
        remove.onclick = async () => {
          if (
            confirm(
              ids.has(c.id)
                ? "Discard local edits and restore the published climb?"
                : "Remove this climb from this browser?",
            )
          ) {
            try {
              await writeClimb(c.id);
              await refreshLocal();
            } catch {
              alert("Could not update browser storage.");
            }
          }
        };
        item.append(remove);
      }
    }
    list.append(item);
  }
}
sort.onchange = render;

if (import.meta.env.DEV) {
  const dialog = document.querySelector<HTMLDialogElement>("#add-dialog")!;
  const form = dialog.querySelector("form")!;
  const selectedPhoto = setupPhoto(form);
  openEditor = (entry) => {
    form.reset();
    editingId = entry?.id;
    form.querySelector("#editor-title")!.textContent = entry
      ? "Edit climb"
      : "Add a climb";
    form.querySelector("[role=alert]")!.textContent = "";
    if (entry) {
      for (const [field, value] of Object.entries(entry)) {
        const control = form.elements.namedItem(field);
        if (
          control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement
        ) {
          control.value = String(value);
        }
      }
      if (entry.photo) selectedPhoto.load(entry.photo, photoUrl(entry.photo));
    }
    dialog.showModal();
  };
  document.querySelector("#add")!.addEventListener("click", () => openEditor());
  document
    .querySelector("#close")!
    .addEventListener("click", () => dialog.close());
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(
      [...new FormData(form)].filter(([, v]) => String(v).trim()),
    );
    const result = climb.safeParse({
      ...fields,
      photo: selectedPhoto.value(),
      id: editingId ?? crypto.randomUUID(),
      meters: fields.meters ? Number(fields.meters) : undefined,
    });
    const error = form.querySelector("[role=alert]")!;
    if (!result.success) {
      error.textContent = result.error.issues
        .map((i) => i.path.join(".") + " — " + i.message)
        .join(" · ");
      return;
    }
    const submit = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await writeClimb(
        ids.has(result.data.id)
          ? { ...result.data, publishedEdit: true }
          : result.data,
      );
      await refreshLocal();
    } catch {
      error.textContent =
        "Could not save. Check browser storage permissions and available space.";
      submit.disabled = false;
      return;
    }
    error.textContent = "";
    form.reset();
    dialog.close();
  };
  document.querySelector("#export")!.addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(all(), null, 2) + "\n"], {
        type: "application/json",
      }),
    );
    link.download = "climbs.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  void refreshLocal().catch(() => {
    list.before("Could not load browser storage. Showing published climbs.");
  });
}
render();
