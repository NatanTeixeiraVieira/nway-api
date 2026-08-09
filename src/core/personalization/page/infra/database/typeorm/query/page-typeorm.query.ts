import { PageProviders } from '@/core/personalization/page/application/constants/providers';
import {
  FindPage,
  FindPages,
  FindPublishedPage,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { toPageSlug } from '@/core/personalization/page/application/services/page-slug.util';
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

  async findAllPublishedPagesByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPublishedPage[]> {
    const pages = await this.pageRepository
      .createQueryBuilder('p')
      .select(['p.title', 'p.menuLabel'])
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('p.isActive = :isActive', { isActive: true })
      .orderBy('p.menuPosition', 'ASC')
      .getMany();

    return pages.map((page) => ({
      menuLabel: page.menuLabel,
      slug: toPageSlug(page.title),
    }));
  }

  async findOnePublishedByEstablishmentIdAndSlug(
    establishmentId: Id,
    slug: string,
  ): Promise<FindPage | null> {
    const pages = await this.pageRepository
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
      .andWhere('p.isActive = :isActive', { isActive: true })
      .getMany();

    const match = pages.find((page) => toPageSlug(page.title) === slug);

    if (!match) return null;

    const pageContent = await this.pageContentService.findByContentId(
      Id.ensure(match.contentId),
    );

    return { ...match, content: pageContent ?? {} };
  }
}
