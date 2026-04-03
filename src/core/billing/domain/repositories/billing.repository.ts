import { Id } from '@/shared/domain/vos/id.vo';

export interface BillingRepository {
  establishmentEmailVerifiedById(establishmentId: Id): Promise<boolean>;
}
