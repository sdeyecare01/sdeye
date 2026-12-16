const MAX_INPUT_BYTES = 1 * 1024 * 1024;
const TARGET_BYTES = 280 * 1024;
const MAX_OUTPUT_BYTES = 300 * 1024;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not read image: ${file.name}`));
    };
    image.src = url;
  });
}

function canvasToWebp(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Image compression failed.")),
      "image/webp",
      quality
    );
  });
}

async function compressImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error(`${file.name} is not a valid image.`);
  }

  // Keep already-small files unchanged. Never enlarge a small image.
  if (file.size <= TARGET_BYTES) return file;

  const image = await loadImage(file);
  let width = image.naturalWidth;
  let height = image.naturalHeight;

  if (!width || !height) throw new Error(`Invalid image dimensions: ${file.name}`);

  // Try progressively lower quality, then reduce dimensions if needed.
  for (let resizeAttempt = 0; resizeAttempt < 8; resizeAttempt += 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser does not support image compression.");

    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.86, 0.78, 0.70, 0.62, 0.54, 0.46]) {
      const blob = await canvasToWebp(canvas, quality);
      if (blob.size <= TARGET_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "product-image";
        return new File([blob], `${baseName}.webp`, {
          type: "image/webp",
          lastModified: Date.now(),
        });
      }
    }

    width *= 0.82;
    height *= 0.82;
  }

  throw new Error(`Could not compress ${file.name} below 300 KB. Please choose a smaller image.`);
}

/**
 * Rejects original files larger than 1 MB and compresses accepted files
 * to approximately 280 KB (never above the 300 KB Storage bucket limit).
 */
export async function prepareProductImages(fileList) {
  const selected = Array.from(fileList || []);
  const tooLarge = selected.filter((file) => file.size > MAX_INPUT_BYTES);
  const accepted = selected.filter((file) => file.size <= MAX_INPUT_BYTES);

  const prepared = [];
  for (const file of accepted) {
    const result = await compressImage(file);
    if (result.size > MAX_OUTPUT_BYTES) {
      throw new Error(`${file.name} is still larger than 300 KB after compression.`);
    }
    prepared.push(result);
  }

  return {
    files: prepared,
    rejected: tooLarge.map((file) => file.name),
  };
}

export const PRODUCT_IMAGE_LIMITS = {
  maxOriginalBytes: MAX_INPUT_BYTES,
  targetBytes: TARGET_BYTES,
  maxUploadBytes: MAX_OUTPUT_BYTES,
};
