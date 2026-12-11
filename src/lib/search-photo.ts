/** Browser-only photo preparation; invoked only after a user selects a file. */
export async function prepareSearchImage(file: File) {
  if (!file.type.startsWith("image/") || file.size > 20_000_000) throw new Error("Invalid image");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Cannot read image");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL("image/jpeg", .8);
    if (result.length > 2_000_000) throw new Error("Image too large");
    return result;
  } finally { URL.revokeObjectURL(url); }
}
