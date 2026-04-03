import { Id } from '@/shared/domain/vos/id.vo';

export type UploadProductImagesResponse = {
  path: string;
};

export interface StorageService {
  uploadProductImages(
    file: Buffer[],
    establishmetId: Id,
  ): Promise<UploadProductImagesResponse[]>;

  deleteProductImages(path: string[]): Promise<void>;

  getUrl(path: string): string;
}
