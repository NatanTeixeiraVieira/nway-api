import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import {
  StorageService,
  UploadFaviconImageResponse,
  UploadLogoImageResponse,
  UploadProductImagesResponse,
} from '@/shared/application/services/storage.service';
import { Id } from '@/shared/domain/vos/id.vo';
import { BadRequestException, Inject } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class StorageSupabaseService implements StorageService {
  private readonly supabase: SupabaseClient;

  constructor(
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
  ) {
    this.supabase = createClient(
      envConfigService.getSupabaseUrl(),
      envConfigService.getSupabaseSecretKey(),
    );
  }

  async uploadProductImages(
    filesList: Buffer[],
    establishmetId: Id,
  ): Promise<UploadProductImagesResponse[]> {
    const settled = await Promise.allSettled(
      filesList.map((file) =>
        this.uploadImage(file, 'product-images', establishmetId.value),
      ),
    );

    const uploaded: UploadProductImagesResponse[] = [];
    let firstError: unknown;

    for (const result of settled) {
      if (result.status === 'fulfilled') {
        uploaded.push(result.value);
      } else if (!firstError) {
        firstError = result.reason;
      }
    }

    if (firstError) {
      if (uploaded.length > 0) {
        await this.deleteProductImages(uploaded.map(({ path }) => path)).catch(
          () => {},
        );
      }

      throw firstError;
    }

    return uploaded;
  }

  async uploadLogo(
    file: Buffer,
    establishmetId: Id,
  ): Promise<UploadLogoImageResponse> {
    return await this.uploadImage(file, 'logos', establishmetId.value);
  }

  async uploadFavicon(
    file: Buffer,
    establishmetId: Id,
  ): Promise<UploadFaviconImageResponse> {
    return await this.uploadImage(file, 'favicons', establishmetId.value);
  }

  async delete(path: string): Promise<void> {
    const { error } = await this.supabase.storage
      .from(path.split('/')[0])
      .remove([path]);

    if (error)
      throw new InternalServerError(
        `Failed to upload images: ${error.message}`,
      );
  }

  async deleteProductImages(filePath: string[]): Promise<void> {
    const { error } = await this.supabase.storage
      .from('product-images')
      .remove(filePath);

    if (error)
      throw new InternalServerError(
        `Failed to upload images: ${error.message}`,
      );
  }

  getUrl(path: string): string {
    return `${this.envConfigService.getSupabaseUrl()}/storage/v1/object/public/${path}`;
  }

  private async uploadImage(
    file: Buffer,
    bucket: string,
    path?: string,
  ): Promise<UploadProductImagesResponse> {
    const contentType = this.getContentTypeFromBuffer(file);
    const extension = this.getExtensionFromContentType(contentType);
    const fileName = `${path ? `${path}/` : ''}${Id.ensure().value}.${extension}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(fileName, file, { contentType, upsert: true });

    if (error)
      throw new InternalServerError(
        `Failed to upload images: ${error.message}`,
      );

    return { path: `${bucket}/${fileName}` };
  }

  private getContentTypeFromBuffer(buffer: Buffer): string {
    const bytes = buffer.subarray(0, 4);

    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return 'image/jpeg';
    }
    if (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    ) {
      return 'image/png';
    }
    // SVG used to be accepted here. See ALLOWED_EXTENSIONS in image.vo.ts for
    // why it no longer is. The old test also matched on a leading '<?xml',
    // which is any XML document, not just SVG.
    throw new BadRequestException('Not supported Media type');
  }

  private getExtensionFromContentType(contentType: string): string {
    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
    };

    return extensions[contentType];
  }
}
