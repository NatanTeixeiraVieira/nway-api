import { Id } from '@/shared/domain/vos/id.vo';

export type UploadProductImagesResponse = {
  path: string;
};

export interface StorageService {
  uploadProductImages(
    file: Buffer[],
    establishmetId: Id,
  ): Promise<UploadProductImagesResponse[]>;

  getUrl(path: string): string;
}
