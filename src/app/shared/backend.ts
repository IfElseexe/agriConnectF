import { environment } from '../../environments/environment';

export const API_URL = `${environment.backendUrl}/api`;

export const PLACEHOLDER_IMAGE = 'assets/images/no-image.svg';

/** Address of a product's first photo, or a placeholder when it has none. */
export function productImage(product: { images?: string[] } | null | undefined): string {
  const image = product?.images?.[0];
  if (!image) return PLACEHOLDER_IMAGE;
  return `${environment.backendUrl}/uploads/${encodeURIComponent(image)}`;
}
