import { toPageSlug } from '@/core/personalization/page/application/services/page-slug.util';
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

  async findById(id: Id, establishmentId: Id): Promise<Page | null> {
    const schema = await this.pageRepository.findOne({
      relations: this.getRelations(),
      where: { id: id.value, establishmentId: establishmentId.value },
    });

    if (!schema) return null;

    return PageTypeOrmRepositoryMapper.toEntity(schema);
  }

  async existsByLabelAndEstablishmentId(
    menuLabel: string,
    establishmentId: Id,
  ): Promise<boolean> {
    return await this.pageRepository.existsBy({
      menuLabel,
      establishmentId: establishmentId.value,
    });
  }

  async existsBySlugAndEstablishmentId(
    slug: string,
    establishmentId: Id,
    excludeId?: Id,
  ): Promise<boolean> {
    const pages = await this.pageRepository
      .createQueryBuilder('p')
      .select(['p.id', 'p.title'])
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getMany();

    return pages.some(
      (page) => page.id !== excludeId?.value && toPageSlug(page.title) === slug,
    );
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

  async countByEstablishmentId(establishmentId: Id): Promise<number> {
    return await this.pageRepository.countBy({
      establishmentId: establishmentId.value,
    });
  }

  async create(aggregate: Page): Promise<void> {
    const pageSchema = PageTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.pageRepository.save(pageSchema);
  }

  async update(aggregate: Page): Promise<void> {
    const pageSchema = PageTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.pageRepository.save(pageSchema);
  }

  async delete(aggregate: Page): Promise<void> {
    const pageSchema = PageTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.pageRepository.save(pageSchema);
    await this.pageRepository.softRemove(pageSchema);
  }

  private getRelations(): FindOptionsRelations<PageSchema> {
    return {
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
