import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { PaymentMethodTypeOrmRepositoryMapper } from '@/core/order/payment-method/infra/database/typeorm/repositories/payment-method-typeorm-repository.mapper';
import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { PaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/payment-method.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class PaymentMethodTypeOrmRepository implements PaymentMethodRepository {
  constructor(
    @InjectRepository(EstablishmentPaymentMethodsSchema)
    private readonly establishmentPaymentMethodRepository: Repository<EstablishmentPaymentMethodsSchema>,
    @InjectRepository(PaymentMethodsSchema)
    private readonly paymentMethodRepository: Repository<PaymentMethodsSchema>,
  ) {}

  async findById(id: Id, establishmentId: Id): Promise<PaymentMethod | null> {
    const EstablishmentPaymentMethodsSchema =
      await this.establishmentPaymentMethodRepository.findOne({
        where: { id: id.value, establishmentId: establishmentId.value },
        relations: this.getRelations(),
      });

    if (!EstablishmentPaymentMethodsSchema) return null;

    return PaymentMethodTypeOrmRepositoryMapper.toEntity(
      EstablishmentPaymentMethodsSchema,
    );
  }

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeProductId?: Id,
  ): Promise<boolean> {
    const queryBuilder = this.establishmentPaymentMethodRepository
      .createQueryBuilder('s')
      .where('s.name = :name', { name })
      .andWhere('s.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (excludeProductId) {
      queryBuilder.andWhere('s.id != :excludeProductId', {
        excludeProductId: excludeProductId.value,
      });
    }

    return queryBuilder.getExists();
  }

  async create(aggregate: PaymentMethod): Promise<void> {
    const paymentMethodDefaultId = await this.getPaymentMethodDefaultId(
      aggregate.code,
    );
    const EstablishmentPaymentMethodsSchema =
      PaymentMethodTypeOrmRepositoryMapper.toSchema(
        aggregate,
        paymentMethodDefaultId,
      );

    await this.establishmentPaymentMethodRepository.save(
      EstablishmentPaymentMethodsSchema,
    );
  }

  async update(aggregate: PaymentMethod): Promise<void> {
    const paymentMethodDefaultId = await this.getPaymentMethodDefaultId(
      aggregate.code,
    );
    const EstablishmentPaymentMethodsSchema =
      PaymentMethodTypeOrmRepositoryMapper.toSchema(
        aggregate,
        paymentMethodDefaultId,
      );

    await this.establishmentPaymentMethodRepository.save(
      EstablishmentPaymentMethodsSchema,
    );
  }

  async delete(aggregate: PaymentMethod): Promise<void> {
    const paymentMethodDefaultId = await this.getPaymentMethodDefaultId(
      aggregate.code,
    );
    const EstablishmentPaymentMethodsSchema =
      PaymentMethodTypeOrmRepositoryMapper.toSchema(
        aggregate,
        paymentMethodDefaultId,
      );

    await this.establishmentPaymentMethodRepository.update(
      { id: EstablishmentPaymentMethodsSchema.id },
      { deletedBy: EstablishmentPaymentMethodsSchema.deletedBy },
    );

    await this.establishmentPaymentMethodRepository.softRemove(
      EstablishmentPaymentMethodsSchema,
    );
  }

  private getRelations(): FindOptionsRelations<EstablishmentPaymentMethodsSchema> {
    return {
      paymentMethod: true,
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }

  private async getPaymentMethodDefaultId(
    code: string | null,
  ): Promise<Id | null> {
    if (!code) return null;

    const paymentMethod = await this.paymentMethodRepository.findOne({
      select: ['id'],
      where: { code },
    });

    return Id.ensure(paymentMethod?.id);
  }
}
