import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface PageRepository extends EstablishmentScopedRepository<Page> {
  existsByLabelAndEstablishmentId(
    menuLabel: string,
    establishmentId: Id,
  ): Promise<boolean>;

  /**
   * Whether another page of the establishment already resolves to the same
   * public slug. The slug is derived from the title, so two different titles
   * ("Sobre Nós" and "sobre nos") can collide — comparing raw titles would
   * miss it, and a collision makes the published-page lookup ambiguous.
   */
  existsBySlugAndEstablishmentId(
    slug: string,
    establishmentId: Id,
    excludeId?: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishmentId(establishmentId: Id): Promise<Page | null>;

  countByEstablishmentId(establishmentId: Id): Promise<number>;
}
