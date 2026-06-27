import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface PageRepository extends EstablishmentScopedRepository<Page> {
  existsByLabelAndEstablishmentId(
    menuLabel: string,
    establishmentId: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishmentId(establishmentId: Id): Promise<Page | null>;
}
