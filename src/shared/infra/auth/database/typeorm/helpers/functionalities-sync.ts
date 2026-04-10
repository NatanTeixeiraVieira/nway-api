import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { FUNCTIONALITIES } from '@/shared/domain/auth/permissions/functionalities';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class FunctionalitySync implements OnModuleInit {
  constructor(
    @InjectRepository(FunctionalitySchema)
    private readonly repository: Repository<FunctionalitySchema>,
  ) {}

  async onModuleInit() {
    await this.sync();
  }

  private async sync() {
    await this.repository.upsert(FUNCTIONALITIES, {
      conflictPaths: ['code'],
      skipUpdateIfNoValuesChanged: true,
    });
  }
}
