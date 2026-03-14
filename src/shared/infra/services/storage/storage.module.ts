import { Providers } from '@/shared/application/constants/providers';
import { StorageSupabaseService } from '@/shared/infra/services/storage/supabase/storage-supabase.service';
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  providers: [
    { provide: Providers.STORAGE_SERVICE, useClass: StorageSupabaseService },
  ],
  exports: [Providers.STORAGE_SERVICE],
})
export class StorageModule {}
