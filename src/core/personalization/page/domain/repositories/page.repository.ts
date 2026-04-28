import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface PageRepository extends CreateRepository<Page> {
  existsByLabelAndEstablishmentId(
    menuLabel: string,
    establishmentId: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishmentId(establishmentId: Id): Promise<Page | null>;
}
