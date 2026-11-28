import multer from 'multer';
import { imageSize } from 'image-size';
import { getConfigMap } from '../services/configService.js';
import { AppError } from '../utils/apiResponse.js';

const MAX_BUFFER_CEILING_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const ALLOWED_EXT_REGEX = /\.(jpe?g|png)$/i;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_BUFFER_CEILING_BYTES,
    files: 1,
  },
});

function detectImageSignature(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG magic bytes: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

export function singleImageUpload(fieldName = 'image') {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError(413, 'Uploaded file exceeds the maximum allowed size'));
        }
        return next(new AppError(400, err.message || 'Image upload failed'));
      }
      return next();
    });
  };
}

export async function validateUploadedImage(buffer, originalName, mimetype, { minDimension = 100 } = {}) {
  if (!buffer || buffer.length === 0) {
    throw new AppError(400, 'Uploaded image file is empty');
  }

  if (originalName && !ALLOWED_EXT_REGEX.test(originalName)) {
    throw new AppError(415, 'Only JPG and PNG image formats are supported');
  }

  if (mimetype && !ALLOWED_MIME_TYPES.has(mimetype.toLowerCase())) {
    throw new AppError(415, 'Unsupported image media type. Use JPG or PNG.');
  }

  const signature = detectImageSignature(buffer);
  if (!signature) {
    throw new AppError(415, 'Invalid or corrupted image file content. Only JPG and PNG are allowed.');
  }

  const configs = await getConfigMap();
  const maxBytes = (Number(configs.maxUploadSizeMB) || 10) * 1024 * 1024;
  if (buffer.length > maxBytes) {
    throw new AppError(413, `Image exceeds the configured ${configs.maxUploadSizeMB} MB upload limit`);
  }

  let dimensions;
  try {
    dimensions = imageSize(buffer);
  } catch {
    throw new AppError(415, 'Unable to decode image dimensions. The file may be corrupted.');
  }

  if (!dimensions || !dimensions.width || !dimensions.height) {
    throw new AppError(415, 'Invalid image dimensions');
  }

  if (!['jpg', 'jpeg', 'png'].includes(String(dimensions.type).toLowerCase())) {
    throw new AppError(415, 'Image content does not match supported JPG or PNG formats');
  }

  const maxW = Number(configs.maxImageWidth) || 4096;
  const maxH = Number(configs.maxImageHeight) || 4096;

  if (dimensions.width < minDimension || dimensions.height < minDimension) {
    throw new AppError(422, `Image dimensions must be at least ${minDimension}x${minDimension} pixels`);
  }

  if (dimensions.width > maxW || dimensions.height > maxH) {
    throw new AppError(422, `Image dimensions exceed maximum allowed ${maxW}x${maxH} pixels`);
  }

  return {
    format: signature,
    width: dimensions.width,
    height: dimensions.height,
  };
}
