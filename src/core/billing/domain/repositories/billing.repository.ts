import { Id } from '@/shared/domain/vos/id.vo';

export interface BillingRepository {
  establishmentActiveById(establishmentId: Id): Promise<boolean>;
}
