const multer = require("multer");
const AppError = require("../utils/AppError");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 7 },
  fileFilter: (_req, file, callback) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    callback(
      allowed.includes(file.mimetype)
        ? null
        : new AppError(
            400,
            "INVALID_IMAGE",
            "Choose a JPEG, PNG or WebP image.",
          ),
      true,
    );
  },
});
module.exports = upload.single("profile_picture");
