import { API_URL } from './api';

export const photoUrl = (imageId: string | null): string =>
  imageId ? `${API_URL}/images/${imageId}` : 'assets/images/no-image.svg';

/** Shrinks a picked photo to a web-sized JPEG, so uploads are quick on mobile data. */
export async function shrinkPhoto(file: File, maxSide = 1280): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff'; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not read this photo'))), 'image/jpeg', 0.82)
  );
}

/** Picture for a product category: "Herbs & Spices" is photos/categories/herbs-spices.webp. */
export const categoryPhoto = (category: string): string =>
  `photos/categories/${category.toLowerCase().replace(/[^a-z]+/g, '-')}.webp`;
