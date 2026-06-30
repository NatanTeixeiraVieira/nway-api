import { Id } from '@/shared/domain/vos/id.vo';

type UploadResponse = {
  path: string;
};

export type UploadProductImagesResponse = UploadResponse;

export type UploadLogoImageResponse = UploadResponse;

export type UploadFaviconImageResponse = UploadResponse;

export interface StorageService {
  uploadProductImages(
    file: Buffer[],
    establishmetId: Id,
  ): Promise<UploadProductImagesResponse[]>;

  deleteProductImages(path: string[]): Promise<void>;

  uploadLogo(
    file: Buffer,
    establishmetId: Id,
  ): Promise<UploadLogoImageResponse>;

  uploadFavicon(
    file: Buffer,
    establishmetId: Id,
  ): Promise<UploadFaviconImageResponse>;

  delete(path: string): Promise<void>;

  getUrl(path: string): string;
}
