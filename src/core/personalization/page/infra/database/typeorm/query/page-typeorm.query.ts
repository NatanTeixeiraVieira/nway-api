import {
  FindPages,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class PageTypeOrmQuery implements PageQuery {
  constructor(
    @InjectRepository(PageSchema)
    private readonly pageRepository: Repository<PageSchema>,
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
      ])
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getManyAndCount();
  }
}
