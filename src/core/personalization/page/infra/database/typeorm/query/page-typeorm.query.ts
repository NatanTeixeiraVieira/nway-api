import { PageProviders } from '@/core/personalization/page/application/constants/providers';
import {
  FindPage,
  FindPages,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class PageTypeOrmQuery implements PageQuery {
  constructor(
    @InjectRepository(PageSchema)
    private readonly pageRepository: Repository<PageSchema>,
    @Inject(PageProviders.PAGE_CONTENT_SERVICE)
    private readonly pageContentService: PageContentService,
  ) {}

  async findAllPagesByEstablishmentId(
    establishmentId: Id,
  ): Promise<[FindPages[], number]> {
    return await this.pageRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.title',
        'p.menuLabel',
        'p.menuPosition',
        'p.templateCode',
        'p.isActive',
      ])
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getManyAndCount();
  }

  async findOneByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<FindPage | null> {
    const page = await this.pageRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.title',
        'p.menuLabel',
        'p.menuPosition',
        'p.templateCode',
        'p.contentId',
      ])
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('p.id = :id', { id: id.value })
      .getOne();

    if (!page) return null;

    const pageContent = await this.pageContentService.findByContentId(
      Id.ensure(page.contentId),
    );

    return { ...page, content: pageContent ?? {} };
  }
}
