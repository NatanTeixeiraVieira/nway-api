import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { PaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/payment-method.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class PaymentMethodTypeOrmRepositoryMapper {
  static toEntity(schema: EstablishmentPaymentMethodsSchema): PaymentMethod {
    return new PaymentMethod({
      id: schema.id,
      name: schema.name,
      active: schema.active,
      code: schema.paymentMethod?.code ?? null,
      establishmentId: Id.ensure(schema.establishmentId),
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
        createdBy: Id.ensure(schema.createdBy!.id),
        updatedBy: Id.ensure(schema.updatedBy!.id),
        deletedBy: schema.deletedBy?.id ? Id.ensure(schema.deletedBy.id) : null,
      },
    });
  }

  static toSchema(
    aggregate: PaymentMethod,
    paymentMethodDefaultId: Id | null,
  ): EstablishmentPaymentMethodsSchema {
    return new EstablishmentPaymentMethodsSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      active: aggregate.active,
      establishmentId: aggregate.establishmentId.value,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
      paymentMethod: paymentMethodDefaultId
        ? PaymentMethodsSchema.from({ id: paymentMethodDefaultId.value })
        : null,
      createdBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.createdBy.value,
      }),
      updatedBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.updatedBy.value,
      }),
      deletedBy: aggregate.audit?.deletedBy
        ? CollaboratorRefSchema.from({ id: aggregate.audit.deletedBy.value })
        : null,
    });
  }
}
