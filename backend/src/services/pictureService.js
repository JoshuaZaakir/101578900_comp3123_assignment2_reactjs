const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const AppError = require("../utils/AppError");
const uploadDirectory = path.join(__dirname, "../../uploads");

async function savePicture(file) {
  if (!file) return undefined;
  const { fileTypeFromBuffer } = await import("file-type");
  const type = await fileTypeFromBuffer(file.buffer);
  if (!type || !["image/jpeg", "image/png", "image/webp"].includes(type.mime)) {
    throw new AppError(
      400,
      "INVALID_IMAGE",
      "Choose a JPEG, PNG or WebP image.",
    );
  }
  const filename = randomUUID() + "." + type.ext;
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(path.join(uploadDirectory, filename), file.buffer);
  return "/uploads/" + filename;
}
async function removePicture(picture) {
  if (!picture) return;
  // Only server-generated filenames may be removed.
  const filename = path.basename(picture);
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(filename)) return;
  await fs.unlink(path.join(uploadDirectory, filename)).catch(() => {});
}
module.exports = { savePicture, removePicture };
