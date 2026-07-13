import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface PaymentMethodRepository extends EstablishmentScopedRepository<PaymentMethod> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;
}
