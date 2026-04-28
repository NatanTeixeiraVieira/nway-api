import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import { PageTypeOrmRepositoryMapper } from '@/core/personalization/page/infra/database/typeorm/repositories/page-typeorm-repository.mapper';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class PageTypeOrmRepository implements PageRepository {
  constructor(
    @InjectRepository(PageSchema)
    private readonly pageRepository: Repository<PageSchema>,
  ) {}

  async existsByLabelAndEstablishmentId(
    menuLabel: string,
    establishmentId: Id,
  ): Promise<boolean> {
    return await this.pageRepository.existsBy({
      menuLabel,
      establishmentId: establishmentId.value,
    });
  }

  async findLastPositionByEstablishmentId(
    establishmentId: Id,
  ): Promise<Page | null> {
    const pageSchema = await this.pageRepository.findOne({
      relations: this.getRelations(),
      where: { establishmentId: establishmentId.value },
      order: { menuPosition: 'DESC' },
    });

    if (!pageSchema) return null;

    return PageTypeOrmRepositoryMapper.toEntity(pageSchema);
  }

  async create(aggregate: Page): Promise<void> {
    const pageSchema = PageTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.pageRepository.save(pageSchema);
  }

  private getRelations(): FindOptionsRelations<PageSchema> {
    return {
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
