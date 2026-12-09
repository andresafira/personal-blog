/** Resize on the device so the log and its JSON backup stay portable. */
async function encodePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d")!;
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    bitmap.close();
  }
}

export function setupPhoto(form: HTMLFormElement) {
  const zone = form.querySelector<HTMLElement>("#photo-zone")!;
  const picker = zone.querySelector("input")!;
  const preview = form.querySelector<HTMLImageElement>("#photo-preview")!;
  const clear = form.querySelector<HTMLButtonElement>("#clear-photo")!;
  const status = form.querySelector<HTMLElement>("#photo-status")!;
  const submit = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  let version = 0;
  let photo: string | undefined;

  function reset() {
    version++;
    picker.value = "";
    photo = undefined;
    preview.hidden = clear.hidden = true;
    preview.removeAttribute("src");
    submit.disabled = false;
    status.textContent = "";
  }
  async function select(file?: File) {
    if (!file) return;
    reset();
    const current = version;
    clear.hidden = false;
    submit.disabled = true;
    status.textContent = "Preparing photo…";
    try {
      if (!picker.accept.split(",").includes(file.type)) throw Error();
      const encoded = await encodePhoto(file);
      if (current !== version) return;
      photo = preview.src = encoded;
      preview.hidden = false;
      status.textContent = file.name;
      submit.disabled = false;
    } catch {
      if (current === version)
        status.textContent =
          "Choose a readable JPEG, PNG, WebP or AVIF image, or remove the attachment.";
    }
  }
  picker.onchange = () => select(picker.files?.[0]);
  zone.ondragover = (event) => {
    event.preventDefault();
    zone.classList.add("dragging");
  };
  zone.ondragleave = () => zone.classList.remove("dragging");
  zone.ondrop = (event) => {
    event.preventDefault();
    zone.classList.remove("dragging");
    void select(event.dataTransfer?.files[0]);
  };
  clear.onclick = reset;
  form.addEventListener("reset", reset);
  return {
    value: () => photo,
    load(saved: string, previewUrl: string) {
      photo = saved;
      preview.src = previewUrl;
      preview.hidden = clear.hidden = false;
    },
  };
}
